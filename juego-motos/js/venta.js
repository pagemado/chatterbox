// Ventas abiertas: se entra con la moto por una puerta y se sale por la otra. Dentro hay gente comiendo y en la barra.
import * as T from 'three';
import { azar, MESAS } from './sim.js';
import { tripa } from './moto3d.js';
import { lienzo, fachada, encalado, tejas } from './texturas.js';

const ALTO = 3.5, TOTAL = 6.9, _c = new T.Color();
const tinta = (g, color) => { if (g.index) g = g.toNonIndexed(); _c.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([_c.r, _c.g, _c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const mueve = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s)));
const bola = (r, a = 1, b = 1, c = 1) => new T.SphereGeometry(r, 14, 10).scale(a, b, c), caja = (a, b, c) => new T.BoxGeometry(a, b, c), cil = (r, h, r2 = r, n = 16) => new T.CylinderGeometry(r2, r, h, n);

const PIEL = ['#e0ac86', '#c98d66', '#f0c6a4', '#a56c48', '#d9a07a'], PELO = ['#2a1b13', '#15110f', '#6a4526', '#8d8a86', '#b98a4a', '#3b2418'], ROPA = ['#b8392c', '#2f5d8c', '#e8e2d2', '#3f7a53', '#d9a033', '#6a4a7c', '#22282c', '#c9738a', '#7fa7c4'], BAJO = ['#2c3b55', '#3b3532', '#5d5748', '#1f2326'];
// Persona mirando a +z. Devuelve el cuerpo y, aparte, el brazo que se mueve.
function persona(r, { pie = false, mandil = false } = {}) {
  const de = (l) => l[(r() * l.length) | 0], piel = de(PIEL), pelo = de(PELO), ropa = mandil ? '#f1eee6' : de(ROPA), bajo = de(BAJO), largo = r() > 0.5, k = [], h = pie ? 0.42 : 0, add = (g, c) => k.push(tinta(g, c)), t = (p, c, l = 10, n = 8) => add(tripa(p, l, n), c);
  t([[0, 0.5 + h, 0, 0.15, 0.115], [0, 0.66 + h, -0.01, 0.135, 0.1], [0, 0.86 + h, 0.01, 0.165, 0.105], [0, 0.98 + h, 0, 0.16, 0.085], [0, 1.03 + h, 0, 0.06, 0.055]], ropa, 14, 12); t([[0, 1.0 + h, 0, 0.05, 0.05], [0, 1.1 + h, 0.01, 0.047, 0.048]], piel, 10, 4);
  const y = 1.21 + h; add(mueve(bola(0.105, 0.86, 1.12, 0.98), 0, y, 0.015), piel); add(mueve(bola(0.112, 0.9, 1.02, 0.98), 0, y + 0.035, -0.018), pelo); add(mueve(bola(0.018, 0.8, 1.1, 1), 0, y - 0.01, 0.12), piel); add(mueve(caja(0.045, 0.01, 0.01), 0, y - 0.055, 0.107), '#9c4a42');
  for (const s of [1, -1]) { add(mueve(bola(0.014), s * 0.034, y + 0.018, 0.106), '#f5f2ec'); add(mueve(bola(0.008), s * 0.034, y + 0.018, 0.118), '#20140e'); add(mueve(caja(0.034, 0.007, 0.01), s * 0.035, y + 0.045, 0.108), pelo); add(mueve(bola(0.02, 0.5, 1, 0.8), s * 0.092, y, 0.01), piel); }
  if (largo) t([[0, y + 0.03, -0.07, 0.085, 0.045], [0, y - 0.1, -0.085, 0.09, 0.04], [0, y - 0.22, -0.08, 0.06, 0.03]], pelo, 10, 6);
  for (const s of [1, -1]) {
    if (pie) { t([[s * 0.08, 0.92, 0, 0.085, 0.09], [s * 0.09, 0.5, 0.01, 0.062, 0.066], [s * 0.09, 0.1, 0, 0.048, 0.05]], bajo); add(mueve(caja(0.09, 0.08, 0.24), s * 0.09, 0.04, 0.04), '#1b1a19'); }
    else { t([[s * 0.085, 0.5, 0.02, 0.085, 0.08], [s * 0.1, 0.5, 0.24, 0.072, 0.07], [s * 0.1, 0.47, 0.42, 0.058, 0.06]], bajo); t([[s * 0.1, 0.48, 0.41, 0.057, 0.058], [s * 0.1, 0.27, 0.43, 0.05, 0.052], [s * 0.1, 0.08, 0.41, 0.04, 0.042]], bajo); add(mueve(caja(0.085, 0.07, 0.23), s * 0.1, 0.04, 0.46), '#2a211b'); }
  }
  t([[0.17, 0.95 + h, 0, 0.056, 0.056], [0.225, 0.78 + h, 0.06, 0.048, 0.048], [0.215, 0.73 + h, 0.16, 0.042, 0.042]], ropa); t([[0.215, 0.735 + h, 0.15, 0.036, 0.036], [0.16, 0.78 + h, 0.33, 0.028, 0.028], [0.145, 0.78 + h, 0.39, 0.034, 0.022]], piel);
  if (mandil) add(mueve(caja(0.27, 0.62, 0.02), 0, 1.0, 0.11), '#1f4a3a');
  t([[-0.17, 0.95 + h, 0, 0.056, 0.056], [-0.225, 0.78 + h, 0.06, 0.048, 0.048], [-0.22, 0.74 + h, 0.1, 0.044, 0.044]], ropa);
  // Antebrazo derecho con tenedor o vaso; gira en el codo
  const b = [], ab = (g, c) => b.push(tinta(g, c)); ab(tripa([[0, 0, 0, 0.042, 0.042], [0.03, 0.02, 0.13, 0.032, 0.032], [0.06, 0.03, 0.24, 0.027, 0.027]], 10, 6), piel); ab(mueve(bola(0.036, 1, 0.8, 1.2), 0.065, 0.032, 0.275), piel);
  if (r() > 0.45) ab(mueve(cil(0.005, 0.17, 0.005, 6), 0.075, 0.05, 0.33, 1.2), '#d5d8d8'); else { ab(mueve(cil(0.026, 0.1, 0.031), 0.07, 0.07, 0.3), r() > 0.5 ? '#d99b25' : '#7c1626'); ab(mueve(cil(0.0315, 0.02), 0.07, 0.125, 0.3), '#f3eee0'); }
  return { cuerpo: T.mergeGeometries(k), brazo: T.mergeGeometries(b), codo: [-0.22, 0.745 + h, 0.1] };
}

function silla() { const k = [], m = '#6b4225'; for (const x of [-0.19, 0.19]) for (const z of [-0.19, 0.19]) k.push(tinta(mueve(cil(0.018, z < 0 ? 0.95 : 0.44, 0.018, 7), x, z < 0 ? 0.475 : 0.22, z), m)); k.push(tinta(mueve(caja(0.44, 0.04, 0.44), 0, 0.44, 0), '#c8a566')); for (const y of [0.66, 0.78, 0.9]) k.push(tinta(mueve(caja(0.38, 0.05, 0.02), 0, y, -0.19), m)); return T.mergeGeometries(k); }
function mesa(R, r) {
  const k = [], add = (g, c) => k.push(tinta(g, c)), y = 0.77; add(mueve(cil(0.05, 0.74, 0.04), 0, 0.37, 0), '#3b2415'); add(mueve(cil(0.28, 0.04), 0, 0.02, 0), '#3b2415'); add(mueve(cil(R, 0.035, R, 30), 0, y - 0.018, 0), '#efe9db'); add(mueve(new T.CylinderGeometry(R, R * 1.03, 0.2, 30, 1, true), 0, y - 0.12, 0), '#a93226');
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.785, x = Math.sin(a) * R * 0.62, z = Math.cos(a) * R * 0.62; add(mueve(cil(0.085, 0.015, 0.115, 22), x, y + 0.008, z), '#f7f6f2'); const q = r(); if (q > 0.66) for (let j = 0; j < 5; j++) add(mueve(caja(0.055, 0.008, 0.035), x + (r() - 0.5) * 0.11, y + 0.02 + j * 0.003, z + (r() - 0.5) * 0.11, 0, r() * 3), '#8f2230'); else if (q > 0.33) { add(mueve(cil(0.07, 0.035), x, y + 0.033, z), '#e3b23c'); add(mueve(cil(0.071, 0.008), x, y + 0.05, z), '#b97a22'); } else for (let j = 0; j < 7; j++) add(mueve(bola(0.022), x + (r() - 0.5) * 0.1, y + 0.03, z + (r() - 0.5) * 0.1), '#b8702c'); add(mueve(cil(0.03, 0.1, 0.034), x * 1.25 + z * 0.3, y + 0.05, z * 1.25 - x * 0.3), q > 0.5 ? '#dba336' : '#7c1626'); }
  add(mueve(cil(0.036, 0.2), 0.04, y + 0.1, 0.02), '#1d3a24'); add(mueve(cil(0.036, 0.07, 0.012), 0.04, y + 0.235, 0.02), '#1d3a24'); add(mueve(cil(0.013, 0.06), 0.04, y + 0.29, 0.02), '#7c1626'); add(mueve(bola(0.07, 1.5, 0.7, 0.9), -0.09, y + 0.045, -0.04), '#b9813f'); return T.mergeGeometries(k);
}

const azulejo = () => lienzo(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64, y = j * 64; g.fillStyle = '#f1ede0'; g.fillRect(x, y, 64, 64); g.save(); g.translate(x + 32, y + 32); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = '#1f4e96'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(17, -14, 0, -27); g.quadraticCurveTo(-17, -14, 0, 0); g.fill(); g.fillStyle = '#d99a22'; g.beginPath(); g.arc(23, 23, 8, 0, 7); g.fill(); } g.fillStyle = '#2f7d5a'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#b9b2a0'; g.lineWidth = 2; g.strokeRect(x, y, 64, 64); } }, { repite: true });
const baldosa = () => lienzo(256, 256, (g) => { const r = azar(3); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const l = 36 + r() * 9; g.fillStyle = `hsl(${15 + r() * 7},45%,${l}%)`; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = '#4a2a1c'; g.lineWidth = 3; g.strokeRect(i * 64, j * 64, 64, 64); } }, { repite: true });

export function crearVenta(c, l) {
  const g = new T.Group(), dentro = new T.Group(), r = azar(l.i0 + 5), L = l.largo, s = l.lado; g.add(dentro);
  const claro = (o) => new T.MeshStandardMaterial({ roughness: 0.85, side: T.DoubleSide, ...o }), brilla = (map, k, o = {}) => claro({ map, emissive: '#ffdfb0', emissiveMap: map, emissiveIntensity: k, ...o });
  // Punto a "a" metros de la entrada y "f" metros de la calzada, siguiendo la curva de la pista.
  const punto = (a, f) => { const u = a / c.paso, i = Math.floor(u), k = u - i, A = (l.i0 + i + c.N) % c.N, B = (A + 1) % c.N, x = s * (c.hw + f), q = (I) => [c.p[I].x + Math.cos(c.rumbo[I]) * x, c.p[I].y + 0.15, c.p[I].z - Math.sin(c.rumbo[I]) * x], P = q(A), Q = q(B); return { x: P[0] + (Q[0] - P[0]) * k, y: P[1] + (Q[1] - P[1]) * k, z: P[2] + (Q[2] - P[2]) * k, r: c.rumbo[A] }; };
  // Superficie barrida entre dos líneas [f, y] a lo largo del local
  const pared = (padre, m, a0, a1, [f0, y0], [f1, y1], du, dv, sombra = true) => {
    const pos = [], uv = [], idx = [], n = Math.max(1, Math.round((a1 - a0) / c.paso)), alto = Math.hypot(f1 - f0, y1 - y0);
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; for (const [f, y, v] of [[f0, y0, 0], [f1, y1, dv ? alto / dv : 1]]) { const p = punto(a, f); pos.push(p.x, p.y + y, p.z); uv.push((-s * a) / du, v); } if (i < n) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); const o = new T.Mesh(q, m); o.castShadow = sombra; o.receiveShadow = true; padre.add(o);
  };
  const testero = (m, a, f0, f1, y0, y1, du = 3) => { const A = punto(a, f0), B = punto(a, f1), q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([A.x, A.y + y0, A.z, B.x, B.y + y0, B.z, A.x, A.y + y1, A.z, B.x, B.y + y1, B.z], 3)); q.setAttribute('uv', new T.Float32BufferAttribute([0, 0, (f1 - f0) / du, 0, 0, (y1 - y0) / du, (f1 - f0) / du, (y1 - y0) / du], 2)); q.setIndex([0, 1, 2, 2, 1, 3]); q.computeVertexNormals(); const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; g.add(o); };
  const cal = claro({ map: encalado() }), calD = brilla(encalado(), 0.34, { color: '#f3e3c4' }), teja = claro({ map: tejas() }), zoc = brilla(azulejo(), 0.3, { roughness: 0.35 }), sol = brilla(baldosa(), 0.22, { roughness: 0.45 }), viga = claro({ color: '#4b2e1b', emissive: '#4b2e1b', emissiveIntensity: 0.3 }), ocre = claro({ color: '#b58a50' });
  const alta = fachada(true); alta.wrapS = T.RepeatWrapping; const mAlta = claro({ map: alta });

  // Fachada con dos puertas anchas, planta alta, testeros y tejado
  const huecos = l.puertas.map(([a, b]) => [a * c.paso, b * c.paso]), macizos = [[0, huecos[0][0]], [huecos[0][1], huecos[1][0]], [huecos[1][1], L]];
  for (const [a, b] of macizos) { pared(g, cal, a, b, [3, 0], [3, ALTO], 3, 3); pared(g, ocre, a, b, [2.97, -0.1], [2.97, 0.75], 3, 3, false); pared(dentro, calD, a, b, [3.35, 1.15], [3.35, ALTO], 3, 3, false); pared(dentro, zoc, a, b, [3.34, 0], [3.34, 1.15], 1, 1, false); for (const x of [a, b]) testero(cal, x, 3, 3.35, 0, ALTO); }
  for (const [a, b] of huecos) { pared(g, cal, a, b, [3, 3], [3, ALTO], 3, 3); pared(g, cal, a, b, [3.35, 3], [3.35, ALTO], 3, 3); pared(g, cal, a, b, [3, 3], [3.35, 3], 3, 3); pared(g, ocre, a - 0.25, b + 0.25, [2.96, 3], [2.96, 3.25], 3, 3, false); for (const [x, y] of [[a - 0.25, a], [b, b + 0.25]]) pared(g, ocre, x, y, [2.96, 0], [2.96, 3.25], 3, 3, false); }
  pared(g, mAlta, 0, L, [3, ALTO], [3, TOTAL], L / Math.round(L / 7), 0); pared(g, cal, 0, L, [12.1, -3], [12.1, TOTAL], 3, 3); for (const a of [0, L]) { testero(cal, a, 3, 12.1, -3, TOTAL); testero(cal, a, 5.3, 9.8, TOTAL, TOTAL + 1.0); testero(cal, a, 7, 8.1, TOTAL + 1, TOTAL + 1.55); }
  pared(g, teja, -0.3, L + 0.3, [2.6, TOTAL - 0.1], [7.55, TOTAL + 1.75], 2.6, 2.6); pared(g, teja, -0.3, L + 0.3, [12.5, TOTAL - 0.1], [7.55, TOTAL + 1.75], 2.6, 2.6);

  // Interior: suelo, zócalo de azulejo, techo con vigas
  pared(dentro, sol, 0, L, [3, 0.012], [12.05, 0.012], 1.6, 1.6, false); pared(dentro, calD, 0, L, [12.05, 1.15], [12.05, ALTO], 3, 3, false); pared(dentro, zoc, 0, L, [12.03, 0], [12.03, 1.15], 1, 1, false); pared(dentro, calD, 0, L, [3.35, ALTO - 0.02], [12.05, ALTO - 0.02], 3, 3, false);
  for (const a of [0.03, L - 0.03]) { testero(calD, a, 3.35, 12.05, 1.15, ALTO); testero(zoc, a, 3.35, 12.05, 0, 1.15, 1); }
  const pz = [], coloca = (geo, a, f, giro = 0, y = 0) => { const p = punto(a, f); return mueve(geo, p.x, p.y + y, p.z, 0, p.r + giro); }, mete = (geo, color, a, f, y, giro = 0) => pz.push(coloca(tinta(geo, color), a, f, giro, y));
  for (let a = 1; a < L; a += 1.7) { const p = punto(a, 7.7); pz.push(mueve(tinta(caja(8.7, 0.18, 0.16), '#4b2e1b'), p.x, p.y + ALTO - 0.12, p.z, 0, p.r)); }

  // Barra, estantes, jamones y lámparas
  for (let a = 1.6; a < 12.6; a += 0.8) { mete(caja(0.55, 1.05, 0.82), '#5a3720', a, 10.1, 0.53); mete(caja(0.74, 0.06, 0.82), '#d9d4c8', a, 10.05, 1.08); }
  const vidrios = ['#1d3a24', '#6b3a14', '#a7c3b2', '#7c1626', '#d4a437'];
  for (const y of [1.45, 1.95, 2.45]) { for (let a = 1.8; a < 12.4; a += 0.8) mete(caja(0.26, 0.04, 0.82), '#6b4225', a, 11.88, y); for (let a = 1.7; a < 12.4; a += 0.17) if (r() > 0.18) { const h = 0.2 + r() * 0.1, v = vidrios[(r() * 5) | 0]; mete(cil(0.035, h, 0.035, 9), v, a, 11.88, y + 0.02 + h / 2); mete(cil(0.013, 0.09, 0.011, 7), v, a, 11.88, y + h + 0.06); } }
  for (let a = 2.2; a < 12.2; a += 0.85) { mete(tripa([[0, 0.34, 0, 0.022, 0.022], [0, 0.16, 0, 0.05, 0.045], [0, -0.06, 0, 0.115, 0.08], [0, -0.24, 0, 0.07, 0.055]], 10, 8), '#7a3a22', a, 10.9, 2.95); }
  const bombilla = new T.MeshStandardMaterial({ color: '#ffe9bd', emissive: '#ffcf80', emissiveIntensity: 2.2 }), luces = []; for (const [a, f] of [[3, 9.8], [7, 9.8], [11, 9.8], ...MESAS.slice(0, 6)]) { mete(cil(0.01, 0.7, 0.01, 5), '#1a1a1a', a, f, 3.0); mete(new T.CylinderGeometry(0.05, 0.24, 0.2, 20, 1, true), '#a93226', a, f, 2.55); luces.push(coloca(bola(0.07), a, f, 0, 2.48)); } dentro.add(new T.Mesh(T.mergeGeometries(luces), bombilla));
  // Cuadros en la pared del comedor
  for (let i = 0; i < 4; i++) { const a = 14.6 + i * 3.4; if (a > L - 1) break; const p = punto(a, 11.98), w = 1.5, q = new T.Mesh(new T.PlaneGeometry(w, 0.95), brilla(lienzo(192, 120, (x) => { const k = x.createLinearGradient(0, 0, 0, 120); k.addColorStop(0, ['#6fa3cf', '#e9a55c', '#8fb4c9', '#d77b57'][i]); k.addColorStop(1, '#f0e2bf'); x.fillStyle = k; x.fillRect(0, 0, 192, 120); for (let n = 0; n < 3; n++) { x.fillStyle = ['#8d99a0', '#6b8459', '#4b683b'][n]; x.beginPath(); x.moveTo(0, 120); for (let u = 0; u <= 192; u += 16) x.lineTo(u, 52 + n * 20 - r() * 26); x.lineTo(192, 120); x.fill(); } x.fillStyle = '#fbf8ef'; for (let n = 0; n < 16; n++) x.fillRect(40 + r() * 110, 72 + r() * 26, 9, 8); x.strokeStyle = '#3b2415'; x.lineWidth = 10; x.strokeRect(0, 0, 192, 120); }), 0.3)); q.position.set(p.x, p.y + 2.1, p.z); q.rotation.y = p.r - s * Math.PI / 2; dentro.add(q); }

  // Gente
  const brazos = [], mg = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: '#3a2a1a', emissiveIntensity: 0.5, side: T.DoubleSide });
  const sienta = (a, f, giro, o = {}) => { const q = persona(r, o), p = punto(a, f), y = p.r + giro; pz.push(mueve(q.cuerpo, p.x, p.y + (o.alza ?? 0), p.z, 0, y)); const e = new T.Group(), b = new T.Mesh(q.brazo, mg); e.position.set(p.x, p.y + (o.alza ?? 0), p.z); e.rotation.y = y; b.position.set(...q.codo); b.rotation.order = 'YXZ'; b.userData = { t: r() * 9, v: 0.7 + r() * 0.6 }; e.add(b); dentro.add(e); brazos.push(b); };
  const arriba = s > 0 ? -Math.PI / 2 : Math.PI / 2; // de espaldas a la pared del fondo, mirando a la calle
  MESAS.slice(0, 6).forEach(([a, f, R], i) => {
    const t = R > 1 ? 0.62 : 0.44, n = R > 1 ? 4 : 2, d = t + 0.26; pz.push(coloca(mesa(t, r), a, f));
    for (let k = 0; k < n; k++) { const y = (n === 4 ? Math.PI / 4 : 0) + (k / n) * Math.PI * 2, da = Math.cos(y) * d, df = Math.sin(y) * d, giro = Math.atan2(-df * s, -da); pz.push(coloca(silla(), a + da, f + df, giro)); if (r() > 0.1 || i < 2) sienta(a + da, f + df, giro); }
  });
  for (const a of [2.6, 4.1, 7.1, 8.4, 11.3]) { mete(cil(0.02, 0.7, 0.02, 8), '#8c9092', a, 9.45, 0.35); mete(cil(0.17, 0.05), '#7a2a20', a, 9.45, 0.72); mete(cil(0.15, 0.03), '#8c9092', a, 9.45, 0.02); if (r() > 0.15) sienta(a, 9.45, -arriba, { alza: 0.29 }); }
  for (const a of [3.4, 9]) sienta(a, 11.1, arriba, { pie: true, mandil: true });
  for (let a = 2; a < 12.3; a += 0.7) { if (r() > 0.45) mete(cil(0.1, 0.02, 0.12), '#f6f4ee', a, 10.05, 1.12); if (r() > 0.4) mete(cil(0.028, 0.11, 0.033, 10), r() > 0.5 ? '#dba336' : '#7c1626', a + 0.25, 9.95, 1.165); }
  const todo = new T.Mesh(T.mergeGeometries(pz), mg); todo.castShadow = false; todo.receiveShadow = true; dentro.add(todo);

  // Rótulo de la casa, entre las dos puertas
  const am = (huecos[0][1] + huecos[1][0]) / 2, p = punto(am, 2.93), rot = new T.Mesh(new T.PlaneGeometry(6.4, 0.95), claro({ side: T.FrontSide, map: lienzo(1024, 152, (x, w, h) => { x.fillStyle = '#1f4a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e6c878'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#fff4dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 104px Saira,sans-serif'; x.fillText(l.nombre, w / 2, h / 2 + 6); }) })); rot.position.set(p.x, p.y + 2.35, p.z); rot.rotation.y = p.r - s * Math.PI / 2; g.add(rot);
  const medio = punto(L / 2, 7), centro = new T.Vector3(medio.x, medio.y, medio.z);
  g.paso = (t, camara) => { dentro.visible = camara.position.distanceToSquared(centro) < 95 ** 2; if (!dentro.visible) return; for (const b of brazos) { const u = b.userData, k = Math.max(0, Math.sin(t * u.v + u.t)) ** 2; b.rotation.x = -0.15 - k * 1.25; b.rotation.y = 0.35 + k * 0.25; } };
  return g;
}
