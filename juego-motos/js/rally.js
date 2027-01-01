// Lo que viste un tramo de rally: arcos de control hinchables, banderolas, balizas, público y pacas de paja.
import * as T from 'three';
import { azar } from './sim.js';
import { lienzo, relieve } from './texturas.js';
import { fundir } from './moto3d.js';
import { persona } from './venta.js';

const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const rotulo = (w, h, txt, fondo, tinta) => lienzo(w, h, (g) => { g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; let t = h * 0.8; do { g.font = `800 ${t}px Saira,sans-serif`; t -= 4; } while (g.measureText(txt).width > w * 0.88); g.fillText(txt, w / 2, h * 0.53); });

// Notas del copiloto: cada curva con su lado y su dureza (1 cerradísima, 6 casi a fondo), y los saltos.
export function notas(c) {
  const l = [], k = c.curvatura, N = c.N; let i = 0;
  while (i < N) {
    if (Math.abs(k[i]) < 1 / 110) { i++; continue; }
    const s = Math.sign(k[i]), a = i; let m = 0, giro = 0; while (i < N && k[i] * s > 1 / 140) { m = Math.max(m, k[i] * s); giro += k[i] * s * c.paso; i++; }
    if (giro > 0.3) { const R = 1 / m; l.push({ en: a * c.paso, hasta: i * c.paso, tipo: s > 0 ? 'izq' : 'der', n: R < 20 ? 1 : R < 27 ? 2 : R < 35 ? 3 : R < 45 ? 4 : R < 65 ? 5 : 6, horquilla: giro > 2.3 }); } i++;
  }
  for (const f of c.def.saltos ?? []) l.push({ en: f * c.largo + 12, hasta: f * c.largo + 17, tipo: 'salto' });
  for (const [a, b] of c.def.badenes ?? []) l.push({ en: a * c.largo, hasta: b * c.largo, tipo: 'badenes' });
  return l.sort((a, b) => a.en - b.en);
}

export function crearRally(c, tactil) {
  const g = new T.Group(), hw = c.hw, r = azar(64), o = new T.Object3D(), fijo = new T.Group();
  const sitio = (i, lat) => { i = ((Math.round(i) % c.N) + c.N) % c.N; const q = c.rumbo[i], x = c.p[i].x + Math.cos(q) * lat, z = c.p[i].z - Math.sin(q) * lat; return { x, z, y: c.suelo(x, z, c.cerca(x, z, i)), r: q, i }; };

  // Arcos de control en los parciales
  const lona = mat('#f07a1e', { roughness: 0.45 }), crema = mat('#f2eee2', { roughness: 0.5 }), cinta = mat('#1a1c1e');
  [1, 2, 3].forEach((n) => {
    const p = sitio((n * c.N) / 4, 0), y = c.p[p.i].y, M = new T.Matrix4().makeRotationY(p.r + Math.PI).setPosition(p.x, y, p.z), R = hw + 1.7, pon = (geo, m) => fijo.add(new T.Mesh(geo.applyMatrix4(M), m));
    const curva = new T.CatmullRomCurve3([[-R, -0.6], [-R, 2.6], [-R + 1.3, 5.3], [-R + 4, 6.3], [0, 6.5], [R - 4, 6.3], [R - 1.3, 5.3], [R, 2.6], [R, -0.6]].map(([x, yy]) => new T.Vector3(x, yy, 0)));
    pon(new T.TubeGeometry(curva, 48, 0.72, 14), lona); for (const t of [0.14, 0.26, 0.74, 0.86]) { const q = curva.getPointAt(t), d = curva.getTangentAt(t), a = new T.TorusGeometry(0.72, 0.035, 6, 20).lookAt(d).translate(q.x, q.y, q.z); pon(a, cinta); }
    pon(new T.PlaneGeometry(7.4, 1.15).translate(0, 6.5, 0.78), mat('#fff', { roughness: 0.5, map: rotulo(1024, 160, 'CONTROL ' + n, '#14252a', '#f4f1e8') })); pon(new T.PlaneGeometry(7.4, 1.15).rotateY(Math.PI).translate(0, 6.5, -0.78), crema);
    for (const s of [1, -1]) pon(new T.BoxGeometry(1.7, 0.5, 1.7).translate(s * R, 0.1, 0), cinta);
  });
  // Pacas de paja en la parte de fuera de las curvas duras
  const pacas = []; for (let i = 0; i < c.N; i += 2) for (const l of [0, 1]) if (c.valla[l][i] && Math.abs(c.curvatura[i]) > 1 / 48) pacas.push(sitio(i, (l ? 1 : -1) * (hw + 2.15)));
  const paja = lienzo(256, 128, (x) => { x.fillStyle = '#b8964c'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 2600; i++) { x.strokeStyle = `hsl(${40 + r() * 8},${45 + r() * 20}%,${38 + r() * 36}%)`; x.lineWidth = 0.8 + r(); const a = r() * 256, b = r() * 128; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - 0.5) * 26, b + (r() - 0.5) * 9); x.stroke(); } x.fillStyle = '#4b3a22'; for (const y of [38, 90]) x.fillRect(0, y, 256, 2.5); });
  if (pacas.length) { const k = new T.InstancedMesh(new T.BoxGeometry(0.62, 0.62, 2.5), mat('#fff', { map: paja, normalMap: relieve, roughness: 1 }), pacas.length); pacas.forEach((p, i) => { o.position.set(p.x, p.y + 0.27, p.z); o.rotation.set(0, p.r + (r() - 0.5) * 0.16, 0); o.scale.setScalar(0.94 + r() * 0.1); o.updateMatrix(); k.setMatrixAt(i, o.matrix); }); o.scale.setScalar(1); k.castShadow = k.receiveShadow = true; k.frustumCulled = false; g.add(k); }
  // Balizas con cinta a lo largo del tramo
  const est = []; for (let i = 6; i < c.N; i += Math.round(21 / c.paso)) for (const l of [0, 1]) if (!c.valla[l][i] && !c.localEn(i, l ? 1 : -1)) est.push(sitio(i, (l ? 1 : -1) * (hw + 1.1)));
  const col = (geo, color) => { const q = geo.index ? geo.toNonIndexed() : geo, n = q.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(color); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); q.setAttribute('color', new T.BufferAttribute(a, 3)); return q; };
  const bal = T.mergeGeometries([col(new T.CylinderGeometry(0.022, 0.022, 1.5, 6).translate(0, 0.6, 0), '#e9e5d8'), col(new T.BoxGeometry(0.2, 0.34, 0.012).translate(0, 1.16, 0), '#f07a1e'), col(new T.BoxGeometry(0.2, 0.07, 0.016).translate(0, 1.16, 0), '#f4f1e8')]), kb = new T.InstancedMesh(bal, mat('#fff', { vertexColors: true }), est.length);
  est.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set((r() - 0.5) * 0.12, p.r, (r() - 0.5) * 0.12); o.updateMatrix(); kb.setMatrixAt(i, o.matrix); }); kb.castShadow = true; kb.frustumCulled = false; g.add(kb);
  // Banderolas de pluma que se mueven con el levante
  const pluma = new T.PlaneGeometry(0.85, 3.4, 5, 14), pp = pluma.attributes.position; for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) / 0.85 + 0.5, v = pp.getY(i) / 3.4 + 0.5; pp.setX(i, u * 0.85 * Math.min(1, Math.sqrt(Math.max(0, 1 - v ** 5)) + 0.12) * (0.72 + 0.28 * v)); pp.setY(i, v * 3.4 + 1); } pluma.computeVertexNormals();
  const t = { value: 0 }, band = ['#0e8a93', '#f07a1e', '#d9b32a'].map((f, i) => { const m = mat('#fff', { side: T.DoubleSide, roughness: 0.7, map: lienzo(128, 512, (x) => { x.fillStyle = f; x.fillRect(0, 0, 128, 512); x.fillStyle = '#f6f2e6'; x.fillRect(0, 440, 128, 20); x.save(); x.translate(60, 260); x.rotate(-Math.PI / 2); x.font = '800 92px Saira,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['RASANTE', 'RALLY', 'LEVANTE'][i], 0, 4); x.restore(); }) }); m.onBeforeCompile = (s) => { s.uniforms.uT = t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fa=instanceMatrix[3].x;transformed.z+=sin(uT*6.+position.x*4.+position.y*1.6+fa)*.16*position.x;'); }; return m; });
  const pal = [], sit = [[], [], []]; let n = 0; const planta = (i, lat) => { const p = sitio(i, lat); if (c.def.agua !== undefined && p.y < c.def.agua + 0.3) return; pal.push(p); sit[n++ % 3].push(p); };
  for (const s of [1, -1]) for (let k = -3; k <= 5; k++) planta(k * 6 + 3, s * (hw + 3.2)); for (const q of [1, 2, 3]) for (const s of [1, -1]) for (const k of [-5, 5]) planta((q * c.N) / 4 + k, s * (hw + 3.4)); for (const f of c.def.saltos ?? []) for (const s of [1, -1]) planta(f * c.N + 16 / c.paso, s * (hw + 2.4));
  const pone = (k, l) => { l.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.r + Math.PI - 0.5, 0); o.updateMatrix(); k.setMatrixAt(i, o.matrix); }); k.castShadow = true; k.frustumCulled = false; g.add(k); };
  sit.forEach((l, i) => pone(new T.InstancedMesh(pluma, band[i], l.length), l)); pone(new T.InstancedMesh(new T.CylinderGeometry(0.018, 0.03, 4.6, 6).translate(0, 2.2, 0), mat('#d8dadb', { metalness: 0.6, roughness: 0.4 }), pal.length), pal);

  // Público: unas pocas figuras distintas, repetidas en grupos junto a los saltos y la salida
  const mg = mat('#fff', { vertexColors: true }), tipos = [0, 1, 2, 3, 4].map(() => { const q = persona(r, { pie: true }), b = q.brazo.clone().rotateX(-1.9).translate(...q.codo); return T.mergeGeometries([q.cuerpo, b].map((x) => (x.index ? x.toNonIndexed() : x))); }), gente = tipos.map(() => []), saltan = [];
  const corro = (i, lado, cuantos) => { for (let k = 0; k < cuantos; k++) { const p = sitio(i + (r() * 13) / c.paso, lado * (hw + 4.4 + r() * 3)); if (p.y < (c.def.agua ?? -99) + 0.3 || c.objetos.some((h) => Math.hypot(h.x - p.x, h.z - p.z) < 1.5 * h.e)) continue; p.g = p.r - (lado * Math.PI) / 2 + (r() - 0.5) * 0.9; p.e = 0.93 + r() * 0.14; p.f = r() * 6; gente[(r() * 5) | 0].push(p); } };
  const m = tactil ? 5 : 11; corro(4, -1, m); corro(-14, 1, m); (c.def.saltos ?? []).forEach((f, k) => corro(f * c.N + 10 / c.paso, k % 2 ? 1 : -1, m)); corro(c.N / 2 - 10, 1, m);
  tipos.forEach((geo, j) => { const l = gente[j]; if (!l.length) return; const k = new T.InstancedMesh(geo, mg, l.length); k.castShadow = !tactil; k.receiveShadow = true; k.frustumCulled = false; g.add(k); saltan.push([k, l]); });
  const anima = () => { for (const [k, l] of saltan) { l.forEach((p, i) => { o.position.set(p.x, p.y + Math.max(0, Math.sin(t.value * 5 + p.f)) ** 2 * 0.13, p.z); o.rotation.set(0, p.g, 0); o.scale.setScalar(p.e); o.updateMatrix(); k.setMatrixAt(i, o.matrix); }); k.instanceMatrix.needsUpdate = true; } o.scale.setScalar(1); }; anima();

  fundir(fijo); g.add(fijo); let cada = 0;
  g.paso = (ahora) => { t.value = ahora; if (++cada % (tactil ? 3 : 1) === 0) anima(); }; return g;
}
