// Todo lo que se dibuja: terreno, pista, objetos y moto. Hecho por código, sin modelos de terceros.
import * as T from 'three';
import { PATROCINADORES } from './config.js';
import { azar } from './sim.js';

const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.75, ...o });

function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function grano(color, fuerza, rodadas) {
  const t = lienzo(256, 256, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); const r = azar(7);
    for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * fuerza})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 3); }
    if (rodadas) for (const x of [70, 96, 150, 182]) { g.fillStyle = `rgba(0,0,0,${rodadas})`; for (let y = 0; y < h; y += 4) g.fillRect(x + Math.sin((y / h) * 6.283) * 4, y, 9, 3); }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

function cinta(c, x0, y0, x1, y1, color) {
  const pos = [], uv = [], col = [], idx = [];
  for (let i = 0; i < c.N; i++) {
    const q = color && color(i), b = pos.length / 3;
    for (const k of [i, (i + 1) % c.N]) for (const [x, y] of [[x0, y0], [x1, y1]]) {
      const r = c.rumbo[k], o = c.p[k];
      pos.push(o.x + Math.cos(r) * x, o.y + y, o.z - Math.sin(r) * x);
      uv.push(x === x0 ? 0 : 1, ((k === i ? i : i + 1) * c.paso) / 12);
      if (q) col.push(q.r, q.g, q.b);
    }
    idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (color) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

const PIEZAS = {
  sal: () => [[new T.ConeGeometry(1.5, 1.7, 9), '#fff6f0', 0.7], [new T.ConeGeometry(0.9, 1, 7), '#ffe3de', 0.4, 1.3]],
  cactus: () => [[new T.CapsuleGeometry(0.32, 2.6, 4, 9), '#4f7a46', 1.5], [new T.CapsuleGeometry(0.2, 0.9, 4, 8), '#5b8a50', 2.1, 0.62], [new T.CapsuleGeometry(0.2, 0.6, 4, 8), '#5b8a50', 1.7, -0.6]],
  pinos: () => [[new T.CylinderGeometry(0.2, 0.3, 1.4, 6), '#5a4334', 0.6], [new T.ConeGeometry(1.9, 2.6, 8), '#2f5a4c', 2.3], [new T.ConeGeometry(1.45, 2.2, 8), '#3d6d5b', 3.7], [new T.ConeGeometry(0.95, 1.8, 8), '#f2f8fb', 5]],
};

export function crearMundo(c) {
  const d = c.def, g = new T.Group(), rnd = azar(5);
  g.add(new T.Mesh(new T.SphereGeometry(900, 24, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(d.cielo[0]) }, b: { value: new T.Color(d.cielo[1]) } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 v;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(.0,.5,v.y)),1.);\n#include <colorspace_fragment>\n}',
  })));

  // Terreno en triángulos sueltos: cada cara lleva su tono.
  const M = c.MALLA, pos = [], col = [], a = new T.Color(d.suelo), b = new T.Color(d.suelo2), q = new T.Color();
  const v = (i, j) => [(i / M - 0.5) * c.LADO, c.alto[j * (M + 1) + i], (j / M - 0.5) * c.LADO];
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) for (const t of [[v(i, j), v(i, j + 1), v(i + 1, j)], [v(i + 1, j), v(i, j + 1), v(i + 1, j + 1)]]) {
    const dy = Math.max(t[0][1], t[1][1], t[2][1]) - Math.min(t[0][1], t[1][1], t[2][1]);
    q.copy(a).lerp(b, Math.min(1, dy / 3.2 + rnd() * 0.16));
    for (const x of t) { pos.push(...x); col.push(q.r, q.g, q.b); }
  }
  const tg = new T.BufferGeometry();
  tg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); tg.computeVertexNormals();
  const tierra = new T.Mesh(tg, mat('#fff', { vertexColors: true, roughness: 1 })); tierra.receiveShadow = true; g.add(tierra);

  const hw = c.hw, recibe = (geo, m) => { const o = new T.Mesh(geo, m); o.receiveShadow = true; g.add(o); return o; };
  recibe(cinta(c, -hw, 0.02, hw, 0.02), mat('#fff', { map: grano(d.pista, 0.13, d.id === 'salinar' ? 0.018 : 0.07), roughness: 0.95 }));
  const bordes = d.borde.map((x) => new T.Color(x)), tono = (i) => bordes[Math.floor((i * c.paso) / 4) % 2];
  const mb = mat('#fff', { vertexColors: true }), mh = mat(d.suelo, { roughness: 1 });
  recibe(cinta(c, -hw - 0.7, 0.07, -hw, 0.03, tono), mb); recibe(cinta(c, hw, 0.03, hw + 0.7, 0.07, tono), mb);
  recibe(cinta(c, -hw - 6, -1.1, -hw - 0.7, 0.05), mh); recibe(cinta(c, hw + 0.7, 0.05, hw + 6, -1.1), mh);

  if (d.agua !== undefined) {
    const w = new T.Mesh(new T.PlaneGeometry(1600, 1600), mat('#f08fa6', { roughness: 0.16, metalness: 0.25 }));
    w.rotation.x = -Math.PI / 2; w.position.y = d.agua; g.add(w);
  }

  const o = new T.Object3D();
  for (const [geo, color, y, x = 0] of PIEZAS[d.objetos]()) {
    const m = new T.InstancedMesh(geo, mat(color, { flatShading: true }), c.objetos.length);
    c.objetos.forEach((k, i) => {
      o.position.set(k.x + Math.cos(k.g) * x * k.e, k.y + y * k.e, k.z - Math.sin(k.g) * x * k.e); o.rotation.y = k.g; o.scale.setScalar(k.e); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.castShadow = true; m.frustumCulled = false; g.add(m);
  }

  // Sitúa algo junto a la pista mirando a quien llega.
  const junto = (obj, metros, lado) => {
    const i = Math.round(metros / c.paso) % c.N, r = c.rumbo[i];
    obj.position.set(c.p[i].x + Math.cos(r) * lado, c.p[i].y, c.p[i].z - Math.sin(r) * lado); obj.rotation.y = r + Math.PI; g.add(obj);
  };
  const poste = mat('#2b3534');
  const caja = (w, h, p, m, x, y, z, padre) => { const k = new T.Mesh(new T.BoxGeometry(w, h, p), m); k.position.set(x, y, z); k.castShadow = true; padre.add(k); return k; };
  PATROCINADORES.forEach((s) => {
    s.mat = mat('#fff', { map: lienzo(1024, 256, (x, w, h) => {
      x.fillStyle = s.fondo; x.fillRect(0, 0, w, h); x.fillStyle = s.tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
      let t = 190; do { x.font = `800 ${t}px Saira, sans-serif`; t -= 8; } while (x.measureText(s.texto).width > w * 0.9); x.fillText(s.texto, w / 2, h / 2 + 8);
    }) });
  });
  for (let k = 0; k < 10; k++) {
    const s = PATROCINADORES[k % PATROCINADORES.length], V = new T.Group(), lado = k % 4 < 2 ? 1 : -1;
    caja(7, 1.75, 0.15, s.mat, 0, 2, 0, V); for (const x of [-2.8, 2.8]) caja(0.16, 3, 0.16, poste, x, 0.4, -0.1, V);
    junto(V, 60 + (k * (c.largo - 90)) / 10, lado * (hw + 5.2)); V.rotation.y += lado * 0.35;
  }
  const arco = new T.Group(), ac = mat(d.acento);
  for (const x of [-hw - 1.3, hw + 1.3]) caja(0.7, 7, 0.7, ac, x, 2.6, 0, arco);
  caja(hw * 2 + 3.3, 1.5, 0.6, ac, 0, 6, 0, arco);
  const rotulo = new T.Mesh(new T.PlaneGeometry(6, 1.5), PATROCINADORES[PATROCINADORES.length - 1].mat); rotulo.position.set(0, 6, 0.32); arco.add(rotulo);
  junto(arco, 0, 0);
  const meta = new T.Mesh(new T.PlaneGeometry(hw * 2, 1.6), mat('#fff', { map: lienzo(256, 32, (x) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#14201f' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); } }) }));
  meta.rotation.set(-Math.PI / 2, c.rumbo[0], 0, 'YXZ'); meta.position.set(c.p[0].x, c.p[0].y + 0.05, c.p[0].z); g.add(meta);
  g.traverse((x) => { if (x.isMesh && !x.isInstancedMesh) x.updateMatrix(); });
  return g;
}

export function crearModelo(color, fantasma) {
  const raiz = new T.Group(), cuerpo = new T.Group(); raiz.add(cuerpo); raiz.rotation.order = 'YXZ';
  const m = (k, o) => fantasma ? new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false }) : mat(k, o);
  const goma = m('#1c1e20', { roughness: 0.95 }), metal = m('#b9c0c2', { metalness: 0.8, roughness: 0.3 }), negro = m('#23282a', { roughness: 0.5 }),
    pintura = m(color, { roughness: 0.32 }), blanco = m('#fff4dc', { roughness: 0.5 }), traje = m('#274a4b'), visor = m('#0d1517', { roughness: 0.1, metalness: 0.6 });
  const pon = (padre, geo, mt, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, mt); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = !fantasma; padre.add(o); return o; };
  const tubo = (padre, a, b, r, mt, r2 = r) => {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B);
    const o = new T.Mesh(r > 0.045 ? new T.CapsuleGeometry(r, l, 4, 10) : new T.CylinderGeometry(r2, r, l, 8), mt);
    o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); o.castShadow = !fantasma; padre.add(o); return o;
  };
  const rueda = (padre, y, z) => {
    const w = new T.Group(); w.position.set(0, y, z); padre.add(w);
    pon(w, new T.TorusGeometry(0.29, 0.065, 10, 28), goma, 0, 0, 0, 0, Math.PI / 2); pon(w, new T.TorusGeometry(0.225, 0.018, 6, 28), pintura, 0, 0, 0, 0, Math.PI / 2);
    pon(w, new T.CylinderGeometry(0.05, 0.05, 0.16, 10), metal, 0, 0, 0, 0, 0, Math.PI / 2); pon(w, new T.CylinderGeometry(0.12, 0.12, 0.012, 18), metal, 0.07, 0, 0, 0, 0, Math.PI / 2);
    if (!fantasma) for (let i = 0; i < 9; i++) { const r = (i / 9) * Math.PI; pon(w, new T.BoxGeometry(0.01, 0.45, 0.01), metal, 0, 0, 0, r); }
    return w;
  };
  const espejo = (f) => { f(1); f(-1); };
  const trasera = rueda(cuerpo, 0.35, -0.7);
  espejo((s) => tubo(cuerpo, [s * 0.1, 0.36, -0.7], [s * 0.1, 0.45, -0.12], 0.032, metal));
  pon(cuerpo, new T.BoxGeometry(0.26, 0.3, 0.42), negro, 0, 0.45, 0.06); pon(cuerpo, new T.CylinderGeometry(0.11, 0.12, 0.26, 12), metal, 0, 0.66, 0.14, 0.35);
  tubo(cuerpo, [0, 0.98, 0.42], [0, 0.36, 0.32], 0.03, pintura); tubo(cuerpo, [0, 0.95, 0.4], [0, 0.72, -0.4], 0.03, pintura);
  const dep = pon(cuerpo, new T.SphereGeometry(0.2, 18, 12), pintura, 0, 0.9, 0.17); dep.scale.set(0.8, 0.72, 1.35);
  espejo((s) => { const k = pon(cuerpo, new T.BoxGeometry(0.03, 0.26, 0.36), blanco, s * 0.16, 0.8, 0.3, 0.3, s * 0.18); k.scale.y = 0.9; });
  const asiento = pon(cuerpo, new T.CapsuleGeometry(0.1, 0.5, 4, 10), negro, 0, 0.9, -0.3, Math.PI / 2 - 0.08); asiento.scale.set(1.05, 1, 0.7);
  pon(cuerpo, new T.BoxGeometry(0.2, 0.05, 0.5), pintura, 0, 0.93, -0.72, 0.2); pon(cuerpo, new T.BoxGeometry(0.15, 0.05, 0.03), m('#ff3b30', { emissive: '#ff2a1a', emissiveIntensity: 1 }), 0, 0.97, -0.98);
  tubo(cuerpo, [0.15, 0.5, 0.1], [0.17, 0.62, -0.35], 0.028, metal); tubo(cuerpo, [0.18, 0.66, -0.4], [0.19, 0.78, -0.72], 0.055, metal);

  const dir = new T.Group(); dir.position.set(0, 1, 0.42); cuerpo.add(dir);
  espejo((s) => { tubo(dir, [s * 0.09, 0.05, 0], [s * 0.09, -0.4, 0.2], 0.03, pintura); tubo(dir, [s * 0.09, -0.35, 0.18], [s * 0.09, -0.65, 0.32], 0.02, metal); pon(dir, new T.CylinderGeometry(0.024, 0.024, 0.14, 8), goma, s * 0.34, 0.15, -0.06, 0, 0, Math.PI / 2); });
  tubo(dir, [-0.36, 0.15, -0.06], [0.36, 0.15, -0.06], 0.014, metal);
  const faro = pon(dir, new T.SphereGeometry(0.11, 14, 10), m('#fff8dc', { emissive: '#ffe9a8', emissiveIntensity: 0.7 }), 0, 0, 0.12); faro.scale.z = 0.55;
  const guarda = pon(dir, new T.TorusGeometry(0.38, 0.05, 6, 14, 1.5), pintura, 0, -0.65, 0.32, 0, Math.PI / 2, 0); guarda.rotation.set(0, -Math.PI / 2, 0); guarda.geometry.rotateZ(0.75); guarda.scale.z = 1.3;
  const delantera = rueda(dir, -0.65, 0.32);

  const piloto = new T.Group(); cuerpo.add(piloto);
  tubo(piloto, [0, 1.04, -0.26], [0, 1.42, 0.02], 0.15, traje); tubo(piloto, [0, 1.24, -0.14], [0, 1.4, 0], 0.158, pintura);
  espejo((s) => {
    tubo(piloto, [s * 0.1, 1, -0.24], [s * 0.2, 0.86, 0.16], 0.083, traje); tubo(piloto, [s * 0.2, 0.84, 0.16], [s * 0.17, 0.48, -0.06], 0.062, blanco); tubo(piloto, [s * 0.17, 0.42, -0.08], [s * 0.17, 0.4, 0.1], 0.052, negro);
    tubo(piloto, [s * 0.19, 1.44, 0.03], [s * 0.36, 1.24, 0.18], 0.06, pintura); tubo(piloto, [s * 0.36, 1.24, 0.18], [s * 0.33, 1.17, 0.36], 0.048, traje);
  });
  const casco = pon(piloto, new T.SphereGeometry(0.155, 20, 14), blanco, 0, 1.68, 0.12); casco.scale.set(0.92, 1.05, 1.1);
  const vis = pon(piloto, new T.SphereGeometry(0.14, 18, 10), visor, 0, 1.68, 0.17); vis.scale.set(0.9, 0.55, 1.02);
  pon(piloto, new T.BoxGeometry(0.05, 0.025, 0.3), pintura, 0, 1.845, 0.1);

  raiz.ver = (e) => {
    raiz.position.set(e.x, e.y, e.z); raiz.rotation.y = e.h; raiz.rotation.x = e.cabeceo ?? 0; cuerpo.rotation.z = e.incl;
    trasera.rotation.x = delantera.rotation.x = e.rueda ?? 0; dir.rotation.y = e.manillar ?? 0; piloto.position.x = -e.incl * 0.12; piloto.rotation.z = e.incl * 0.12;
  };
  return raiz;
}

export function crearPolvo(escena) {
  const N = 90, geo = new T.BufferGeometry(), pos = new Float32Array(N * 3).fill(-999), v = [], vida = new Float32Array(N); let n = 0;
  for (let i = 0; i < N; i++) v.push([0, 0, 0]);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const m = new T.PointsMaterial({ size: 1.1, transparent: true, opacity: 0.45, depthWrite: false, map: lienzo(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }) });
  const p = new T.Points(geo, m); p.frustumCulled = false; escena.add(p);
  return {
    color: (c) => m.color.set(c),
    echa: (x, y, z) => { const i = n++ % N; pos.set([x, y + 0.2, z], i * 3); v[i] = [(Math.random() - 0.5) * 3, 1 + Math.random() * 1.6, (Math.random() - 0.5) * 3]; vida[i] = 0.7; },
    paso: (dt) => { for (let i = 0; i < N; i++) { if ((vida[i] -= dt) < 0) { pos[i * 3 + 1] = -999; continue; } for (let k = 0; k < 3; k++) pos[i * 3 + k] += v[i][k] * dt; } geo.attributes.position.needsUpdate = true; },
  };
}
