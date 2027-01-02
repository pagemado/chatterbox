// El mundo: cielo, sierra, carretera, pueblo y vegetación.
import * as T from 'three';
import { NOMBRE, PATROCINADORES } from './config.js';
import { azar } from './sim.js';
import { lienzo, ruido, relieve, ondas, pista, hojas, fachada, encalado, losas, tejas, corteza, una, relieveDe, arido, brillo } from './texturas.js';
import { fundir } from './moto3d.js';
import { crearVenta } from './venta.js';
import { crearHitos } from './hitos.js';
import { crearRally } from './rally.js';
import { mural, reloj, VIENTO } from './material.js';
export { crearModelo } from './moto3d.js';

const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.8, ...o });
export const SOL = new T.Vector3(0.58, 0.62, -0.42).normalize();

export function crearCielo(d) {
  const o = new T.Mesh(new T.SphereGeometry(1100, 32, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(d.cielo[0]) }, b: { value: new T.Color(d.cielo[1]) }, n: { value: ruido }, q: { value: d.nubes }, s: { value: SOL }, cs: { value: new T.Color(d.sol) }, t: { value: 0 } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,b,s,cs;uniform sampler2D n;uniform float q,t;
void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 c=mix(b,a,pow(smoothstep(0.,.65,h),.7));float k=max(dot(d,s),0.),claro=1.-smoothstep(.6,.95,q);
c+=cs*(pow(k,7.)*.16+pow(k,900.)*9.)*claro;
vec2 u=d.xz/(d.y+.13)*.075+t*.0012;float f=texture2D(n,u).r*.62+texture2D(n,u*2.7+.3).r*.26+texture2D(n,u*7.).g*.12;float f2=texture2D(n,u+s.xz*.018).r;
float m=smoothstep(.66-q*.34,.86-q*.3,f)*smoothstep(.015,.16,d.y);vec3 nube=mix(mix(a,b,.55)*.8,vec3(1.)*mix(.72,1.06,claro),clamp(.55+(f-f2)*2.6+(.62-f)*.9,0.,1.));
c=mix(c,nube,m*.94);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  o.frustumCulled = false; return o;
}

// Arena: rizos del viento que se pierden con la distancia, y orilla mojada con espuma que va y viene.
const RIZOS = 'float rz=(wP.x*.45+wP.z*.9)*9.+texture2D(uN,wP.xz*.03).r*26.;w+=vec3(.45,0.,.9)*cos(rz)*.3*exp(-distance(cameraPosition,wP)*.045)*(1.-roca);';
const ORILLA = (y) => `float ho=wP.y-(${y.toFixed(2)})+(g2.r-.5)*.5,ola=sin(uT*.55+g1.g*9.)*.22;diffuseColor.rgb*=mix(1.,.5,smoothstep(1.,.25,ho-ola));
float esp=smoothstep(.2,.0,abs(ho-.28-ola))*smoothstep(.35,.62,g3.g*.6+g2.b*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,.95),clamp(esp*1.5,0.,.95));`;
// Terreno con hierba, tierra y roca caliza según la pendiente, mezcladas en el sombreador.
export function materialTerreno(d) {
  const m = mat('#fff', { roughness: 0.96 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: reloj, uN: { value: ruido }, uR: { value: relieve }, h1: { value: new T.Color(d.hierba[0]) }, h2: { value: new T.Color(d.hierba[1]) }, ro: { value: new T.Color(d.roca) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP,wN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n#define SOLXZ vec2(.81,-.586)\nvarying vec3 wP,wN;uniform float uT;uniform sampler2D uN,uR;uniform vec3 h1,h2,ro;float roca;')
      .replace('#include <color_fragment>', `vec3 g1=texture2D(uN,wP.xz*.006).rgb,g2=texture2D(uN,wP.xz*.045).rgb,g3=texture2D(uN,wP.xz*.35).rgb;
vec3 an=abs(normalize(wN));vec2 pv=an.x>an.z?wP.zy:wP.xy;vec3 rk=texture2D(uN,pv*vec2(.02,.05)).rgb,rk2=texture2D(uN,pv*.16).rgb;
roca=smoothstep(.2,.42,1.-normalize(wN).y+(g2.r-.5)*.34+max(0.,wP.y-60.)*.0016);
vec3 hi=mix(h1,h2,smoothstep(.34,.66,g1.r*.55+g2.r*.45));hi=mix(hi,vec3(.33,.25,.16),smoothstep(.56,.72,g2.g)*.45);hi*=.5+g3.r*.55+g3.b*.42;hi=mix(vec3(dot(hi,vec3(.3,.6,.1))),hi,.84)*vec3(1.04,.98,.9);
vec3 pi=ro*(.42+rk.r*.55+rk2.g*.5);pi=mix(pi,ro*.36,smoothstep(.57,.68,rk2.r)*.6);pi=mix(pi,h1*.8,smoothstep(.54,.68,g2.r)*.5*an.y);
float gr=smoothstep(.52,.62,texture2D(uN,pv*vec2(.085,.02)).g);pi*=1.-.42*gr*roca;
// Matorral en rodales, con una cara al sol y otra en sombra para que tenga bulto
vec2 mq=wP.xz*.05+wP.y*.01;float ma1=texture2D(uN,wP.xz*.0045).g,mb=texture2D(uN,mq).g,mc=texture2D(uN,mq+SOLXZ*.012).g,mt=smoothstep(.535,.6,mb*.72+ma1*.3)*smoothstep(.25,.5,abs(normalize(wN).y))*smoothstep(.998,.95,normalize(wN).y);
float luz=clamp(.5+(mb-mc)*5.,0.,1.);diffuseColor.rgb=mix(mix(hi,pi,roca),mix(vec3(.022,.036,.016),vec3(.115,.14,.062),luz)*(.7+g3.r*.6),mt*.9);`)
      .replace('roca=smoothstep(', d.arena ? 'roca=.3*smoothstep(' : 'roca=smoothstep(').replace('mt*.9);', d.arena ? `mt*.5);${ORILLA(d.agua)}` : 'mt*.9);' + (d.playa ? `vec3 are=vec3(.72,.56,.34)*(.8+g3.b*.24+g2.r*.16);diffuseColor.rgb=mix(diffuseColor.rgb,are,smoothstep(245.,251.,wP.z+(g2.g-.5)*9.));vec2 cq=(wP.xz-vec2(180.,-258.))/vec2(122.,70.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.22,.12)*(.7+g3.r*.5),smoothstep(1.06,.94,length(cq)+(g2.r-.5)*.2)*.8);${ORILLA(d.agua)}` : ''))
      .replace('#include <normal_fragment_maps>', `vec3 e=texture2D(uR,wP.xz*.3).xyz*2.-1.;vec3 e2=texture2D(uR,pv*.045).xyz*2.-1.;vec3 w=vec3(e.x,0.,e.y)*.5*(1.-roca)+(an.x>an.z?vec3(0.,e2.y,e2.x):vec3(e2.x,e2.y,0.))*1.1*roca;${d.arena ? RIZOS : ''}normal=normalize(normal+(viewMatrix*vec4(w,0.)).xyz);`);
  };
  return m;
}

// Sección transversal llevada a lo largo de la pista. filtro(i) decide dónde hay tramo.
function perfil(c, seccion, filtro, largoUv = 12) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i < c.N; i++) {
    if (filtro && !(filtro(i) && filtro((i + 1) % c.N))) continue;
    for (let j = 0; j < seccion.length - 1; j++) {
      const b = pos.length / 3;
      for (const k of [i, i + 1]) for (const [x, y, u] of [seccion[j], seccion[j + 1]]) { const q = k % c.N, r = c.rumbo[q], o = c.p[q]; pos.push(o.x + Math.cos(r) * x, o.y + y, o.z - Math.sin(r) * x); uv.push(u ?? x / largoUv, (k * c.paso) / largoUv); }
      idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // Suaviza la unión entre tramos: sin esto el asfalto mojado brilla a franjas.
  const n = g.attributes.normal, P = g.attributes.position, tr = (seccion.length - 1) * 4, a = new T.Vector3(), b = new T.Vector3(), tot = P.count / tr;
  for (let s = 0; s < tot; s++) for (let j = 0; j < tr; j += 4) for (const k of [0, 1]) { const u = s * tr + j + 2 + k, w = ((s + 1) % tot) * tr + j + k; if (Math.abs(P.getX(u) - P.getX(w)) + Math.abs(P.getZ(u) - P.getZ(w)) > 0.01) continue; a.fromBufferAttribute(n, u).add(b.fromBufferAttribute(n, w)).normalize(); n.setXYZ(u, a.x, a.y, a.z); n.setXYZ(w, a.x, a.y, a.z); }
  return g;
}

// Copa de árbol hecha con láminas de hojas. La luz se calcula como si fuera un volumen redondo.
export function copa(laminas, centro) {
  const l = laminas.map(({ w, h, p, r, dx = 0 }) => { const g = new T.PlaneGeometry(w, h); g.translate(dx, 0, 0); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r, 'YXZ')), new T.Vector3(1, 1, 1))); return g; });
  const g = T.mergeGeometries(l), a = g.attributes.position, n = g.attributes.normal, col = new Float32Array(a.count * 3), v = new T.Vector3(), c = new T.Vector3(...centro); g.computeBoundingBox(); const { min, max } = g.boundingBox;
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const y = (v.y - min.y) / (max.y - min.y); v.sub(c).normalize(); n.setXYZ(i, v.x, v.y + 0.25, v.z); col.fill(0.5 + 0.6 * y, i * 3, i * 3 + 3); }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); return g;
}
export function materialHojas(mapa, color = '#fff') {
  const m = new T.MeshStandardMaterial({ map: mapa, color, alphaTest: 0.4, alphaToCoverage: true, side: T.DoubleSide, roughness: 0.85, vertexColors: true, envMapIntensity: 0.6 });
  m.color.multiplyScalar(1.3); m.onBeforeCompile = (s) => { s.uniforms.uT = reloj; s.uniforms.uV = { value: 1 }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT,uV;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${VIENTO}`); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 tx=vMapUv*vec2(textureSize(map,0)),a=dFdx(tx),b=dFdy(tx);diffuseColor.a*=1.+max(0.,.5*log2(max(dot(a,a),dot(b,b))))*.45;} // de lejos las copas no se clarean').replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing\s*\?\s*1\.0\s*:\s*-\s*1\.0/, '1.0')); };
  return m;
}
export const ARBOLES = {
  olivo() {
    const r = azar(3), l = []; for (let i = 0; i < 24; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.35, y = 2.5 + (r() - 0.4) * 1.7; l.push({ w: 1.9, h: 1.7, p: [Math.cos(a) * d, y, Math.sin(a) * d], r: [(r() - 0.5) * 1.2, r() * 6.3, r()] }); }
    return { copa: copa(l, [0, 1.9, 0]), tronco: [[0.27, 0.2, 1.1, 0, 0.5, 0, 0, 0.1], [0.14, 0.08, 1.4, 0.28, 1.5, 0, 0, -0.45], [0.14, 0.08, 1.4, -0.3, 1.5, 0.1, 0.2, 0.45]] };
  },
  pino() {
    const r = azar(5), l = []; for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 2.3; l.push({ w: 2.3, h: 1.7, p: [Math.cos(a) * d, 7.2 + (1 - d / 2.5) * 1.5 + (r() - 0.5) * 0.9, Math.sin(a) * d], r: [(r() - 0.5) * 1.5, r() * 6.3, r() * 0.6] }); }
    return { copa: copa(l, [0, 6.2, 0]), tronco: [[0.27, 0.15, 7.2, 0, 3.5, 0, 0, 0.03], [0.09, 0.04, 2.2, 0.7, 6.4, 0, 0, -0.9], [0.09, 0.04, 2.2, -0.7, 6.6, 0.2, 0.2, 0.9]] };
  },
  pinsapo() {
    const r = azar(7), l = []; for (let k = 0; k < 11; k++) { const t = k / 11, largo = 2.5 * (1 - t) ** 0.85 + 0.35, n = k > 8 ? 4 : 6; for (let i = 0; i < n; i++) l.push({ w: largo, h: largo * 0.56 + 0.25, dx: largo / 2, p: [0, 0.9 + t * 6.8, 0], r: [(r() - 0.5) * 0.5 - 1.15, ((i + (k % 2) / 2) / n) * 6.283 + r() * 0.3, -0.12 - r() * 0.12] }); }
    for (let i = 0; i < 3; i++) l.push({ w: 1.7, h: 0.8, dx: 0.6, p: [0, 7.1, 0], r: [0, i * 2.1, 1.5] });
    return { copa: copa(l, [0, 2.5, 0]), tronco: [[0.22, 0.05, 7.6, 0, 3.7, 0, 0, 0]] };
  },
};

// Reparte copias iguales por zonas del mapa: las que quedan fuera de la vista no se dibujan.
export function repartir(g, geo, m, puestos, { sombra = false, recibe = true, zona = 260 } = {}) {
  const por = new Map(); for (const p of puestos) { const e = p.m.elements, k = Math.floor(e[12] / zona) + ',' + Math.floor(e[14] / zona); if (!por.has(k)) por.set(k, []); por.get(k).push(p); }
  for (const l of por.values()) { const k = new T.InstancedMesh(geo, m, l.length); l.forEach((p, i) => { k.setMatrixAt(i, p.m); if (p.c) k.setColorAt(i, p.c); }); k.castShadow = sombra; k.receiveShadow = recibe; g.add(k); }
}

function plantar(g, c, tipo, tactil) {
  const a = ARBOLES[tipo](), tr = new T.Group(), mt = mat('#fff', { map: corteza(), roughness: 1 }), o = new T.Object3D();
  for (const [r1, r2, h, x, y, z, rx, rz] of a.tronco) { const k = new T.Mesh(new T.CylinderGeometry(r2, r1, h, 9), mt); k.position.set(x, y, z); k.rotation.set(rx, 0, rz); tr.add(k); } fundir(tr);
  const mh = materialHojas(hojas[tipo]()), r = azar(9), q = new T.Color();
  for (const [lista, sombra] of [[c.objetos.filter((e) => !e.hito), true], [tactil ? c.lejanos.slice(0, c.lejanos.length / 2) : c.lejanos, false]]) for (const [geo, m] of [[a.copa, mh], [tr.children[0].geometry, mt]]) {
    repartir(g, geo, m, lista.map((e) => { o.position.set(e.x, e.y - 0.1, e.z); o.rotation.y = e.g; o.scale.setScalar(e.e); o.updateMatrix(); return { m: o.matrix.clone(), c: m === mh ? q.setHSL(0.13 + r() * 0.08, 0.25, 0.66 + r() * 0.24).clone() : null }; }), { sombra, recibe: sombra });
  }
  // Hierba y piedras junto a la carretera
  const mata = T.mergeGeometries([0, 1.05, 2.1].map((a) => new T.PlaneGeometry(1, 0.62).translate(0, 0.27, 0).rotateY(a))), col = [], pos = mata.attributes.position; for (let i = 0; i < pos.count; i++) { const v = pos.getY(i) > 0.2 ? 1.1 : 0.5; col.push(v, v, v); mata.attributes.normal.setXYZ(i, 0, 1, 0); } mata.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const piedra = new T.IcosahedronGeometry(0.3, 1), pp = piedra.attributes.position; for (let i = 0; i < pp.count; i++) { const h = Math.sin(pp.getX(i) * 31 + pp.getY(i) * 47 + pp.getZ(i) * 23) * 0.14 + 0.95; pp.setXYZ(i, pp.getX(i) * h, pp.getY(i) * h * 0.65, pp.getZ(i) * h); } piedra.computeVertexNormals();
  const suelto = (geo, m, n, ini, fin, e0, e1, tinte) => {
    const k = []; let u = 0;
    for (let t = 0; t < n * 4 && u < n; t++) { const i = (r() * c.N) | 0, lado = r() > 0.5 ? 1 : -1, lat = lado * (c.hw + ini + r() ** 1.7 * fin), s = c.rumbo[i], x = c.p[i].x + Math.cos(s) * lat, z = c.p[i].z - Math.sin(s) * lat; if (c.enCasas(i) || c.hitos.some((h) => h.nombre && Math.hypot(x - h.x, z - h.z) < h.r + 1) || c.enMalla(c.dist, x, z) < c.hw + ini - 1.2) continue;
      const w = c.cerca(x, z, i); o.position.set(x, c.suelo(x, z, w), z); if (c.def.agua !== undefined && o.position.y < c.def.agua) continue; o.rotation.set(0, r() * 6.3, 0); o.scale.setScalar(e0 + r() * (e1 - e0)); o.updateMatrix(); u++; k.push({ m: o.matrix.clone(), c: tinte(q).clone() }); }
    repartir(g, geo, m, k, { zona: 90 });
  };
  const h1 = new T.Color((c.def.mata ?? c.def.hierba)[0]), h2 = new T.Color((c.def.mata ?? c.def.hierba)[1]), seca = new T.Color(c.def.lluvia ? '#5d6a3c' : '#8d8052');
  suelto(mata, materialHojas(hojas.hierba()), (tactil ? 2400 : 11000) * (c.def.arena ? 0.4 : 1), c.def.arena ? 2.6 : 1.3, c.def.arena ? 30 : 20, 0.5, 1.5, (q) => q.copy(h1).lerp(h2, r()).lerp(seca, 0.25 + r() * 0.4).multiplyScalar(1.5));
  suelto(piedra, mat(c.def.roca, { normalMap: relieve, roughness: 0.95 }), c.def.arena ? 120 : 420, 1.3, 14, 0.25, 1.9, (q) => q.setScalar(0.65 + r() * 0.4));
}

function pueblo(g, c, tactil) {
  let V = new T.Group(); const fb = fachada(false), fa = fachada(true), bb = brillo(false), ba = brillo(true), ct = una('cal', encalado), tt = una('teja', tejas), baja = mural(mat('#fff', { map: fb, normalMap: relieveDe(fb, 1.6), roughness: 1, metalness: 1, roughnessMap: bb, metalnessMap: bb, envMapIntensity: 1.5 })), alta = mural(mat('#fff', { map: fa, normalMap: relieveDe(fa, 1.6), roughness: 1, metalness: 1, roughnessMap: ba, metalnessMap: ba, envMapIntensity: 1.5 })), cal = mural(mat('#fff', { map: ct, normalMap: una('calN', () => relieveDe(ct, 5)) })), teja = mat('#fff', { map: tt, normalMap: una('tejaN', () => relieveDe(tt, 3)), roughness: 0.9 }), luzF = mat('#fff3d6', { emissive: '#ffd58a', emissiveIntensity: 1.2, roughness: 0.3 }), hierro = mat('#1a1c1d', { metalness: 0.6, roughness: 0.5 }), flor = mat('#c22a3c'), hoja = mat('#3f6a2f'), barro = mat('#a8603c'), zinc = mat('#8f9496', { metalness: 0.7, roughness: 0.45 });
  const casa = (k, torre) => {
    const M = new T.Matrix4().makeRotationY(k.g).setPosition(k.x, k.y, k.z), P = 3.1, H = k.pisos * P, D = 9;
    const pon = (geo, m, x, y, z, rx = 0) => { const o = new T.Mesh(geo.applyMatrix4(new T.Matrix4().makeRotationX(rx).setPosition(x, y, z)).applyMatrix4(M), m); V.add(o); };
    const cuerpo = new T.BoxGeometry(k.w, H + 3, D); pon(cuerpo, cal, 0, H / 2 - 1.5, 0);
    for (let p = 0; p < k.pisos; p++) pon(new T.PlaneGeometry(k.w - 0.02, P), p ? alta : baja, 0, P * (p + 0.5), D / 2 + 0.012);
    const a = 0.36, l = (D / 2 + 0.35) / Math.cos(a), cima = H + Math.tan(a) * (D / 2);
    for (const s of [1, -1]) { const q = new T.BoxGeometry(k.w + 0.1, 0.14, l), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 2.4); pon(q, teja, 0, H + (cima - H) / 2 - 0.02, s * (D / 4 + 0.15), s * a); }
    const t = new T.Shape([new T.Vector2(-D / 2, 0), new T.Vector2(D / 2, 0), new T.Vector2(0, cima - H)]); pon(new T.ExtrudeGeometry(t, { depth: k.w - 0.1, bevelEnabled: false }).translate(0, 0, -(k.w - 0.1) / 2).rotateY(Math.PI / 2), cal, 0, H, 0);
    for (const s of [1, -1]) {
      if (k.pisos > 1) { const x = s * k.w * 0.265; pon(new T.BoxGeometry(1.9, 0.1, 0.55), cal, x, P + 0.42, D / 2 + 0.27); for (let i = 0; i < 9; i++) pon(new T.BoxGeometry(0.025, 0.85, 0.025), hierro, x - 0.9 + i * 0.225, P + 0.88, D / 2 + 0.52); pon(new T.BoxGeometry(1.9, 0.04, 0.04), hierro, x, P + 1.3, D / 2 + 0.52); }
      if ((k.v * 10) % 1 > 0.35) for (let i = 0; i < 3; i++) { const x = s * k.w * 0.31 + (i - 1) * 0.5; pon(new T.CylinderGeometry(0.12, 0.08, 0.2, 9), barro, x, 1.0, D / 2 + 0.16); pon(new T.IcosahedronGeometry(0.19, 1), hoja, x, 1.2, D / 2 + 0.17); for (let f = 0; f < 4; f++) pon(new T.IcosahedronGeometry(0.06, 0), flor, x + Math.cos(f * 1.7) * 0.14, 1.28 + (f % 2) * 0.07, D / 2 + 0.22 + Math.sin(f * 1.7) * 0.1); }
    }
    // Huecos con bulto: recercado, alféizar y reja de forja volada
    const palo = (a, b, e, m, x, y, z) => pon(new T.BoxGeometry(a, b, e), m, x, y, z);
    for (let p = 0; p < k.pisos; p++) for (const u of p ? [-0.2695, 0.2578] : [-0.3008, 0.3203]) {
      const x = u * k.w, a = 0.1875 * k.w, b = p ? 1.84 : 1.2, y = p * P + (p ? 1.424 : 1.434), z = D / 2 + 0.04;
      for (const s of [1, -1]) palo(0.1, b + 0.2, 0.09, cal, x + s * (a / 2 + 0.05), y, z); palo(a + 0.3, 0.12, 0.13, cal, x, y + b / 2 + 0.05, z); if (!p) palo(a + 0.34, 0.07, 0.26, cal, x, y - b / 2 - 0.04, z + 0.07);
      if (!p) { const q = z + 0.19, n = tactil ? 4 : 7; for (let i = 0; i <= n; i++) palo(0.018, b + 0.16, 0.018, hierro, x - a / 2 - 0.03 + (i * (a + 0.06)) / n, y + 0.02, q); for (const v of [-0.48, 0.02, 0.5]) palo(a + 0.1, 0.028, 0.022, hierro, x, y + v * b, q); if (!tactil) for (const s of [1, -1]) for (const v of [-0.48, 0.5]) palo(0.02, 0.028, 0.2, hierro, x + s * (a / 2 + 0.03), y + v * b, q - 0.1); }
    }
    // Bajante, cables por la fachada y antena
    pon(new T.CylinderGeometry(0.045, 0.045, H - 0.2, 7), zinc, k.w / 2 - 0.14, H / 2, D / 2 + 0.07); for (const [y, e] of tactil ? [[H - 0.42, 0.026]] : [[H - 0.42, 0.022], [H - 0.47, 0.016]]) palo(k.w, e, e, hierro, 0, y, D / 2 + 0.05);
    if ((k.v * 7) % 1 > 0.45) { const x = -k.w * 0.3, y = cima + 0.7; palo(0.03, 1.9, 0.03, zinc, x, y, 0.3); palo(0.02, 0.02, 0.9, zinc, x, y + 0.85, 0.3); for (let i = 0; i < (tactil ? 3 : 6); i++) palo(0.5 - i * 0.05, 0.014, 0.014, zinc, x, y + 0.85, -0.1 + i * 0.16); }
    // Cornisa y farol de forja
    pon(new T.BoxGeometry(k.w, 0.16, 0.34), cal, 0, H - 0.1, D / 2 + 0.14);
    if (k.v > 0.45) { const y = 2.95, z = D / 2; pon(new T.BoxGeometry(0.035, 0.035, 0.62), hierro, 0, y + 0.32, z + 0.3); pon(new T.BoxGeometry(0.03, 0.5, 0.03), hierro, 0, y + 0.1, z + 0.03); pon(new T.CylinderGeometry(0.11, 0.065, 0.26, 6), luzF, 0, y, z + 0.56); pon(new T.ConeGeometry(0.15, 0.13, 6), hierro, 0, y + 0.2, z + 0.56); pon(new T.CylinderGeometry(0.07, 0.05, 0.04, 6), hierro, 0, y - 0.15, z + 0.56); }
    pon(new T.BoxGeometry(0.7, 1.2, 0.7), cal, k.w * 0.28, cima - 0.1, -1.4);
  };
  // Por grupos de casas vecinas, para no dibujar el pueblo entero a la vez
  const barrio = new Map(); for (const k of c.casas) { const z = Math.floor(k.x / 130) + ',' + Math.floor(k.z / 130); if (!barrio.has(z)) barrio.set(z, []); barrio.get(z).push(k); }
  for (const l of barrio.values()) { V = new T.Group(); l.forEach(casa); fundir(V); g.add(V); }
  if (!c.def.pueblo) return; const [ix, iz] = c.def.pueblo;

  // Casas blancas trepando por la ladera
  const rnd = azar(77), o = new T.Object3D(), puestos = [];
  for (let t = 0; t < 3000 && puestos.length < 170; t++) { const k = c.casas[(rnd() * c.casas.length) | 0], b = rnd() * 6.283, R = 22 + rnd() * 95, x = k.x + Math.cos(b) * R, z = k.z + Math.sin(b) * R, a = Math.atan2(z - iz, x - ix); if (c.enMalla(c.dist, x, z) < 25 || c.hitos.some((h) => Math.hypot(x - h.x, z - h.z) < h.r + 12) || (c.def.penones ?? []).some((e) => Math.hypot((x - e.x) / e.rx, (z - e.z) / e.rz) < 1) || c.casas.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < 90) || puestos.some((p) => (p[0] - x) ** 2 + (p[2] - z) ** 2 < 60)) continue; puestos.push([x, c.enMalla(c.alto, x, z), z, a]); }
  const techo = new T.CylinderGeometry(0.01, 5.1, 1.9, 4, 1).rotateY(Math.PI / 4); const cubo = new T.BoxGeometry(7, 9, 7); for (let i = 0, u = cubo.attributes.uv; i < u.count; i++) u.setY(i, u.getY(i) * 3); [[cubo, [alta, alta, cal, cal, alta, alta], 1.5], [techo, teja, 6.9]].forEach(([geo, m, y]) => { repartir(g, geo, m, puestos.map((p, j) => { o.position.set(p[0], p[1] + y, p[2]); o.rotation.y = -p[3] - Math.PI / 2 + (Math.sin(j * 7) * 0.4); o.scale.set(0.85 + (j % 5) * 0.09, 1, 1); o.updateMatrix(); return { m: o.matrix.clone() }; }), { recibe: false, zona: 600 }); });
}

// Sombra de contacto de las fachadas sobre la acera
function junto0(m, hw) { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
float ff=abs(vMapUv.x)*2.-${(hw + 3).toFixed(2)};diffuseColor.rgb*=1.-.5*exp(-abs(ff)*1.7);`); }; return m; }

// Ajustes de imagen que valen para todo y casi no cuestan: contraste y color de película, y bruma que se enciende hacia el sol.
const CH = T.ShaderChunk, V3 = (v) => `vec3(${v.toArray().map((n) => n.toFixed(4))})`;
CH.tonemapping_pars_fragment = CH.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
color=ACESFilmicToneMapping(color);float l=dot(color,vec3(.2126,.7152,.0722));color=mix(vec3(l),color,1.05);color=mix(color,color*color*(3.-2.*color),.24);
return clamp(color*mix(vec3(.95,1.,1.06),vec3(1.035,1.005,.95),smoothstep(.05,.6,l)),0.,1.); }`);
CH.fog_pars_vertex = CH.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth;varying vec3 vFogP;'); CH.fog_vertex = CH.fog_vertex.replace('vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;vFogP=mvPosition.xyz;');
CH.fog_pars_fragment = CH.fog_pars_fragment.replace('varying float vFogDepth;', 'varying float vFogDepth;varying vec3 vFogP;'); CH.fog_fragment = CH.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `float alSol=max(dot(normalize(vFogP),(viewMatrix*vec4(${V3(SOL)},0.)).xyz),0.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(1.+vec3(.3,.2,.06)*pow(alSol,5.)),fogFactor);`);

export function crearMundo(c, tactil) {
  const d = c.def, g = new T.Group(), hw = c.hw; g.cielo = crearCielo(d); g.add(g.cielo);
  const tg = new T.PlaneGeometry(c.LADO, c.LADO, c.MALLA, c.MALLA).rotateX(-Math.PI / 2), y = tg.attributes.position; for (let i = 0; i < y.count; i++) y.setY(i, c.alto[i]); tg.computeVertexNormals();
  const recibe = (geo, m, sombra) => { const o = new T.Mesh(geo, m); o.receiveShadow = true; o.castShadow = !!sombra; g.add(o); return o; };
  // El terreno va en losetas que comparten vértices: solo se dibujan las que se ven.
  const mt = materialTerreno(d), ix = tg.index.array, P = tg.attributes.position, LO = 58, n1 = c.MALLA + 1;
  for (let a = 0; a < c.MALLA; a += LO) for (let b = 0; b < c.MALLA; b += LO) {
    const idx = [], q = new T.BufferGeometry(), caja = new T.Box3(), v = new T.Vector3(); for (let j = a; j < a + LO; j++) { const k = (j * c.MALLA + b) * 6; for (let u = k; u < k + LO * 6; u++) idx.push(ix[u]); }
    for (let j = a; j <= a + LO; j++) for (let i = b; i <= b + LO; i++) caja.expandByPoint(v.fromBufferAttribute(P, j * n1 + i));
    for (const k of ['position', 'normal', 'uv']) q.setAttribute(k, tg.attributes[k]); q.setIndex(idx); q.boundingBox = caja; q.boundingSphere = caja.getBoundingSphere(new T.Sphere()); recibe(q, mt);
  }

  const moja = d.pista === 'mojado', tierra = d.pista === 'tierra';
  const ar = arido(tierra), arN = relieveDe(ar, 1.5); arN.wrapS = arN.wrapT = T.RepeatWrapping;
  const mp = pista(d.pista), ma = mat('#fff', { map: mp, normalMap: relieveDe(mp, moja ? 1 : 3), normalScale: new T.Vector2(moja ? 0.12 : 0.8, moja ? 0.12 : 0.8), roughness: moja ? 1 : 0.93, roughnessMap: null, envMapIntensity: moja ? 1.5 : 0.6 });
  ma.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uN: { value: ruido }, uA: { value: ar }, uB: { value: arN } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwM=position;');
    // Rodadas, parches y zonas gastadas que no se repiten a lo largo de la vuelta
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uN,uA,uB;varying vec3 wM;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec2 gn=texture2D(uB,wM.xz*GR).xy*2.-1.;normal=normalize(normal+(viewMatrix*vec4(gn.x,0.,-gn.y,0.)).xyz*${moja ? '.22' : '.6'});`).replaceAll('GR', '.62').replace('#include <map_fragment>', `#include <map_fragment>
diffuseColor.rgb*=mix(1.,texture2D(uA,wM.xz*.62).g/textureLod(uA,vec2(.5),9.).g,${tierra ? '.55' : '.75'});
float a1=texture2D(uN,wM.xz*.017).r,a2=texture2D(uN,wM.xz*.083).g,a3=texture2D(uN,wM.xz*.9).b,x1=(vMapUv.x-.27)*13.,x2=(vMapUv.x-.73)*13.,rod=exp(-x1*x1)+exp(-x2*x2);
diffuseColor.rgb*=.66+a1*.36+a2*.22+a3*.12;diffuseColor.rgb*=1.-rod*${tierra ? '.2' : '.13'}*(.5+a2);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.02,.86),smoothstep(.47,.5,abs(vMapUv.x-.5))*.8);${d.arena ? 'vec3 are=vec3(.61,.44,.2)*(.74+a3*.3+a2*.22);float orl=abs(vMapUv.x-.5)+(a2-.5)*.22+(a3-.5)*.08;diffuseColor.rgb=mix(diffuseColor.rgb,are,clamp(.3+.35*smoothstep(.45,.62,a1)+smoothstep(.34,.47,orl)-rod*.18,0.,1.));' : ''}`);
    if (moja) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float charco=smoothstep(.44,.6,texture2D(uN,vMapUv*.37).r);float roughnessFactor=mix(.5,.07,charco);diffuseColor.rgb*=mix(.85,.5,charco);');
  };
  if (d.arena) ma.color.setRGB(1.5, 1.6, 1.75);
  recibe(perfil(c, [[-hw, 0.02, 0], [hw, 0.02, 1]]), ma); ma.userData.grano = [ar, arN];
  // Parches de asfalto y tapas de registro, cada uno en su sitio y sin repetirse
  if (!tierra) {
    const r = azar(52), mp2 = mat('#17181a', { transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, roughness: 0.95 });
    for (const [x0, x1] of [[-hw + 0.9, -hw + 2.5], [0.5, 2.2], [hw - 2, hw - 0.9]]) { const pone = new Uint8Array(c.N); for (let k = 0; k < c.largo / 170; k++) { const a = (r() * c.N) | 0, n = 2 + ((r() * 9) / c.paso | 0); for (let i = 0; i < n; i++) pone[(a + i) % c.N] = 1; } recibe(perfil(c, [[x0, 0.026], [x1, 0.026]], (i) => pone[i]), mp2); }
    const tapas = []; for (let i = 9; i < c.N; i += Math.round((38 + r() * 30) / c.paso)) if (c.enCasas(i)) tapas.push([i, (r() - 0.5) * hw]);
    if (tapas.length) { const q = new T.Object3D(), dib = lienzo(128, 128, (g) => { g.fillStyle = '#4b4c4d'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#737475'; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { g.save(); g.translate(8 + x * 14, 8 + y * 14); g.rotate((x + y) % 2 ? 0.8 : -0.8); g.fillRect(-5, -1.6, 10, 3.2); g.restore(); } g.lineWidth = 7; g.strokeStyle = '#2b2c2d'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); }), mm = new T.InstancedMesh(new T.CircleGeometry(0.36, 24).rotateX(-Math.PI / 2), mat('#fff', { map: dib, normalMap: relieveDe(dib, 2), metalness: 0.55, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }), tapas.length);
      tapas.forEach(([i, x], k) => { const a = c.p[i], b = c.p[(i + 1) % c.N], h = c.rumbo[i]; q.position.set(a.x + Math.cos(h) * x, a.y + 0.03, a.z - Math.sin(h) * x); q.rotation.set(-Math.atan2(b.y - a.y, c.paso), h, 0, 'YXZ'); q.updateMatrix(); mm.setMatrixAt(k, q.matrix); }); mm.receiveShadow = true; mm.frustumCulled = false; g.add(mm); }
  }
  const arcen = mat(d.arena ? '#cdb17c' : tierra ? '#8b6a47' : '#85765f', { map: null, normalMap: relieve, roughness: 1 });
  recibe(perfil(c, [[-hw - 6, -1.15], [-hw - 1.6, -0.06], [-hw, 0.012]], null, 3), arcen); recibe(perfil(c, [[hw, 0.012], [hw + 1.6, -0.06], [hw + 6, -1.15]], null, 3), arcen);

  // Aceras, quitamiedos (o cerca de madera en tierra) y sus postes
  const acera = junto0(mat(d.arena ? '#c9a273' : '#fff', { map: losas() }), hw), bordillo = mat('#cfcbc0', { normalMap: relieve, normalScale: new T.Vector2(0.2, 0.2) }), chapa = mat('#aab0b3', { metalness: 0.85, roughness: 0.42, side: T.DoubleSide, normalMap: relieve, normalScale: new T.Vector2(0.15, 0.15) }), palo = mat('#8a6a4c', { map: corteza(), roughness: 1, side: T.DoubleSide });
  if (d.casas?.length) { recibe(perfil(c, [[hw + 0.45, 0.15], [hw + 12.6, 0.15], [hw + 12.7, -4]], c.enCasas, 2), acera); recibe(perfil(c, [[hw - 0.02, -0.02], [hw + 0.3, 0.15], [hw + 0.45, 0.155]], c.enCasas, 2), bordillo); recibe(perfil(c, [[-hw - 12.7, -4], [-hw - 12.6, 0.15], [-hw - 0.45, 0.15]], c.enCasas, 2), acera); recibe(perfil(c, [[-hw - 0.45, 0.155], [-hw - 0.3, 0.15], [-hw + 0.02, -0.02]], c.enCasas, 2), bordillo); }
  const postes = [];
  for (const l of [0, 1]) {
    const s = l ? 1 : -1, x = hw + 1.45, hay = (i) => c.valla[l][i], orden = (v) => (l ? v : v.reverse());
    if (tierra) for (const y of [0.45, 0.9]) recibe(perfil(c, orden([[s * x, y - 0.06], [s * (x - 0.07), y], [s * x, y + 0.06], [s * (x + 0.07), y], [s * x, y - 0.06]]), hay, 1), palo, true);
    else recibe(perfil(c, orden([[s * x, 0.42], [s * (x - 0.08), 0.48], [s * (x - 0.08), 0.54], [s * x, 0.59], [s * (x - 0.08), 0.64], [s * (x - 0.08), 0.7], [s * x, 0.76]]), hay, 3), chapa, true);
    for (let i = 0; i < c.N; i += 2) if (hay(i)) postes.push([i, s * (x + 0.07)]);
  }
  const o = new T.Object3D(), pk = new T.InstancedMesh(tierra ? new T.CylinderGeometry(0.07, 0.08, 1.9, 8) : new T.BoxGeometry(0.1, 1.5, 0.06), tierra ? palo : chapa, postes.length); postes.forEach(([i, x], k) => { const r = c.rumbo[i]; o.position.set(c.p[i].x + Math.cos(r) * x, c.p[i].y + (tierra ? 0.12 : 0), c.p[i].z - Math.sin(r) * x); o.rotation.y = r; o.updateMatrix(); pk.setMatrixAt(k, o.matrix); }); pk.castShadow = true; pk.frustumCulled = false; g.add(pk);

  if (d.agua !== undefined) { const n = ondas.clone(); n.repeat.set(d.mar ? 300 : 150, d.mar ? 300 : 150); n.needsUpdate = true; const w = recibe(new T.PlaneGeometry(d.mar ? 2400 : 700, d.mar ? 2400 : 700).rotateX(-Math.PI / 2), mat(d.mar ? '#12708a' : '#21443f', { roughness: 0.06, metalness: 0.1, normalMap: n, normalScale: new T.Vector2(0.35, 0.35), envMapIntensity: 1.4 })); w.position.y = d.agua; g.agua = n; }
  if (c.casas.length) pueblo(g, c, tactil);
  g.ventas = c.locales.map((l) => crearVenta(c, l, tactil)); g.add(...g.ventas);
  if (d.rally) g.add(g.rally = crearRally(c, tactil));
  g.hitos = crearHitos(c, tactil); g.add(g.hitos); plantar(g, c, d.arbol, tactil);

  // Vallas publicitarias, paneles de curva, cartel del pueblo y salida
  const fijo = new T.Group(), acero = mat('#5c6264', { metalness: 0.7, roughness: 0.45 });
  const junto = (piezas, metros, lat, gira = 0) => { const i = ((Math.round(metros / c.paso) % c.N) + c.N) % c.N, r = c.rumbo[i], M = new T.Matrix4().makeRotationY(r + Math.PI + gira).setPosition(c.p[i].x + Math.cos(r) * lat, c.p[i].y, c.p[i].z - Math.sin(r) * lat); for (const [geo, m, x, y, z] of piezas) fijo.add(new T.Mesh(geo.translate(x, y, z).applyMatrix4(M), m)); };
  const rotulo = (w, h, txt, fondo, tinta, borde) => mat('#fff', { roughness: 0.5, map: lienzo(w, h, (x) => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); if (borde) { x.strokeStyle = borde; x.lineWidth = h * 0.07; x.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84); } x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; let t = h * 0.74; do { x.font = `800 ${t}px Saira,sans-serif`; t -= 6; } while (x.measureText(txt).width > w * 0.86); x.fillText(txt, w / 2, h / 2 + h * 0.03); }) });
  const marcas = PATROCINADORES.map((s) => rotulo(1024, 256, s.texto, s.fondo, s.tinta));
  for (let k = 0, puestas = 0; k < 24 && puestas < 10; k++) { const metros = 50 + (k * (c.largo - 80)) / 24, i = Math.round(metros / c.paso) % c.N, lado = k % 2 ? 1 : -1; if (c.enCasas(i) || c.hitos.some((h) => h.nombre && Math.hypot(c.p[i].x - h.x, c.p[i].z - h.z) < 42)) continue; const m = marcas[puestas++ % marcas.length];
    junto([[new T.BoxGeometry(7.2, 1.95, 0.08), acero, 0, 2.05, -0.06], [new T.PlaneGeometry(7, 1.75), m, 0, 2.05, 0], ...[-2.6, 2.6].flatMap((x) => [[new T.BoxGeometry(0.14, 3.6, 0.14), acero, x, 0.4, -0.18]])], metros, lado * (hw + 5.4), lado * 0.35); }
  const flecha = mat('#fff', { map: lienzo(128, 128, (x) => { x.fillStyle = '#14294a'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#f4f4f0'; x.beginPath(); for (const p of [[28, 14], [64, 14], [102, 64], [64, 114], [28, 114], [64, 64]]) x.lineTo(...p); x.fill(); }), roughness: 0.45 });
  for (let i = 0, ult = -99; i < c.N; i++) for (const l of [0, 1]) if (c.valla[l][i] && Math.abs(c.curvatura[i]) > 1 / 62 && i - ult > 8) { ult = i; const s = l ? 1 : -1, p = new T.PlaneGeometry(0.85, 0.85); if (s > 0) { /* curva a la derecha */ } else for (let k = 0; k < 4; k++) p.attributes.uv.setX(k, 1 - p.attributes.uv.getX(k)); junto([[new T.BoxGeometry(0.06, 1.8, 0.06), acero, 0, 0.8, -0.05], [p, flecha, 0, 1.45, 0]], i * c.paso, s * (hw + 2.1), s * 0.3); }
  junto([[new T.PlaneGeometry(2.6, 0.85), rotulo(512, 168, d.nombre, '#f6f5ef', '#111', '#c3201d'), 0, 2, 0], [new T.BoxGeometry(2.6, 0.85, 0.04), acero, 0, 2, -0.04], ...[-0.9, 0.9].map((x) => [new T.BoxGeometry(0.07, 2.6, 0.07), acero, x, 0.9, -0.07])], 22, -(hw + 1.6), -0.15);
  const ac = mat(d.acento, { roughness: 0.5 }), largo = hw * 2 + 3.4, viga = []; for (const s of [1, -1]) { for (const [x, z] of [[0, 0.25], [0, -0.25], [0.5, 0.25], [0.5, -0.25]]) viga.push([new T.CylinderGeometry(0.04, 0.04, 7.2, 8), acero, s * (hw + 1 + x), 3.2, z]); for (let i = 0; i < 9; i++) viga.push([new T.BoxGeometry(0.62, 0.03, 0.03).rotateZ(i % 2 ? 0.9 : -0.9), acero, s * (hw + 1.25), 0.4 + i * 0.75, 0.25]); }
  junto([...viga, [new T.BoxGeometry(largo, 1.3, 0.55), ac, 0, 6.3, 0], [new T.PlaneGeometry(5.4, 1.3), rotulo(1024, 246, NOMBRE, '#14201f', '#fff4dc'), 0, 6.3, 0.285]], 0, 0);
  fundir(fijo); g.add(fijo);
  const meta = recibe(new T.PlaneGeometry(hw * 2, 1.4), mat('#fff', { polygonOffset: true, polygonOffsetFactor: -2, map: lienzo(512, 64, (x) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#1b1d1e' : '#e9e7df'; x.fillRect(i * 32, j * 32, 32, 32); } }) })); meta.rotation.set(-Math.PI / 2, c.rumbo[0], 0, 'YXZ'); meta.position.set(c.p[0].x, c.p[0].y + 0.035, c.p[0].z);

  if (d.lluvia) { const n = tactil ? 700 : 1500, p = new Float32Array(n * 6), r = azar(1), geo = new T.BufferGeometry(); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 34, yy = r() * 18, z = (r() - 0.5) * 34; p.set([x, yy, z, x + 0.03, yy + 0.55, z], i * 6); } geo.setAttribute('position', new T.BufferAttribute(p, 3)); const a = new T.LineSegments(geo, new T.LineBasicMaterial({ color: '#dbe7ee', transparent: true, opacity: 0.3, depthWrite: false })), b = a.clone(); a.frustumCulled = b.frustumCulled = false; g.lluvia = [a, b]; g.add(a, b); }
  let t = 0, vista = 1e9; const trozos = []; g.updateMatrixWorld(true);
  for (const o of g.children) if (o.isInstancedMesh && o.frustumCulled) { o.computeBoundingSphere(); trozos.push([o, o.boundingSphere, o.geometry.attributes.position.count < 20 ? 110 : 1e9]); }
  // Lo que la niebla ya tapa no se dibuja; las matas de hierba, solo cerca.
  g.alcance = (k) => { vista = (d.lluvia ? 480 : 900) * k; };
  g.paso = (dt, camara) => { t += dt; for (const [o, e, max] of trozos) o.visible = e.center.distanceTo(camara.position) - e.radius < Math.min(max, vista); reloj.value = t; g.ventas.forEach((v) => v.paso(t, camara, dt)); g.hitos.paso?.(t); g.rally?.paso(t); g.cielo.position.copy(camara.position); g.cielo.material.uniforms.t.value = t; if (g.agua) g.agua.offset.set(t * 0.03, t * 0.05); g.lluvia?.forEach((l, i) => l.position.set(camara.position.x, camara.position.y - 6 - ((t * 19 + i * 18) % 36) + 18, camara.position.z)); };
  return g;
}

export function crearPolvo(escena) {
  const N = 110, geo = new T.BufferGeometry(), pos = new Float32Array(N * 3).fill(-999), v = [], vida = new Float32Array(N); let n = 0;
  for (let i = 0; i < N; i++) v.push([0, 0, 0]);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const m = new T.PointsMaterial({ size: 1.3, transparent: true, opacity: 0.3, depthWrite: false, map: lienzo(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }) });
  const p = new T.Points(geo, m); p.frustumCulled = false; escena.add(p);
  return {
    color: (c) => m.color.set(c),
    echa: (x, y, z) => { const i = n++ % N; pos.set([x, y + 0.2, z], i * 3); v[i] = [(Math.random() - 0.5) * 2.5, 0.8 + Math.random() * 1.5, (Math.random() - 0.5) * 2.5]; vida[i] = 0.8; },
    paso: (dt) => { for (let i = 0; i < N; i++) { if ((vida[i] -= dt) < 0) { pos[i * 3 + 1] = -999; continue; } for (let k = 0; k < 3; k++) pos[i * 3 + k] += v[i][k] * dt; } geo.attributes.position.needsUpdate = true; },
  };
}
