// Locales abiertos: ventas, casas y mercados. Se entra con la moto por una puerta y se sale por la otra.
// Los muebles salen volando y la gente se aparta de un salto.
import * as T from 'three';
import { azar, MUEBLES } from './sim.js';
import { tripa as forma, fundir } from './moto3d.js';
import { lienzo, fachada, encalado, tejas, una, relieveDe, relieve } from './texturas.js';
import { mural } from './material.js';

const ALTO = 3.5, TOTAL = 6.9, _c = new T.Color();
const tinta = (g, color) => { if (g.index) g = g.toNonIndexed(); _c.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([_c.r, _c.g, _c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const mueve = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s)));
// Detalle de las formas: lo pequeño lleva menos caras, y en el móvil todo lleva menos.
let fino = 1;
export const afinar = (v) => { fino = v; };
const caras = (n, min) => Math.max(min, Math.round(n * fino)), tripa = (p, l = 16, n = 20) => forma(p, caras(l, 5), caras(n, 4));
const bola = (r, a = 1, b = 1, c = 1) => new T.SphereGeometry(r, caras(r < 0.03 ? 6 : r < 0.09 ? 10 : 14, 5), caras(r < 0.03 ? 4 : r < 0.09 ? 7 : 10, 3)).scale(a, b, c), caja = (a, b, c) => new T.BoxGeometry(a, b, c), cil = (r, h, r2 = r, n = 16) => new T.CylinderGeometry(r2, r, h, caras(n, 5));

const PIEL = ['#e0ac86', '#c98d66', '#f0c6a4', '#a56c48', '#d9a07a'], PELO = ['#2a1b13', '#15110f', '#6a4526', '#8d8a86', '#b98a4a', '#3b2418'], ROPA = ['#b8392c', '#2f5d8c', '#e8e2d2', '#3f7a53', '#d9a033', '#6a4a7c', '#22282c', '#c9738a', '#7fa7c4'], BAJO = ['#2c3b55', '#3b3532', '#5d5748', '#1f2326'];
// Persona mirando a +z. Devuelve el cuerpo y, aparte, el brazo que se mueve.
export function persona(r, { pie = false, mandil = false } = {}) {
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
// Cada mueble es una lista de trozos [forma, x, y, z]: enteros mientras nadie los toca, sueltos al chocar.
const junta = (f) => { const k = []; f((g, c) => k.push(tinta(g, c))); return T.mergeGeometries(k); };
function mesa(R, r, platos = 4, mantel = '#a93226') {
  const l = [[junta((add) => { add(mueve(cil(0.05, 0.74, 0.04), 0, -0.01, 0), '#3b2415'); add(mueve(cil(0.28, 0.04), 0, -0.36, 0), '#3b2415'); add(mueve(cil(R, 0.035, R, 30), 0, 0.372, 0), '#efe9db'); add(mueve(new T.CylinderGeometry(R, R * 1.03, 0.2, 30, 1, true), 0, 0.27, 0), mantel); }), 0, 0.38, 0]];
  for (let i = 0; i < platos; i++) {
    const a = (i / platos) * 6.283 + 0.785, x = Math.sin(a) * R * 0.66, z = Math.cos(a) * R * 0.66, q = r();
    l.push([junta((add) => { add(cil(0.085, 0.015, 0.115, 22), '#f7f6f2'); if (q > 0.66) for (let j = 0; j < 5; j++) add(mueve(caja(0.055, 0.008, 0.035), (r() - 0.5) * 0.11, 0.012 + j * 0.003, (r() - 0.5) * 0.11, 0, r() * 3), '#8f2230'); else if (q > 0.33) { add(mueve(cil(0.07, 0.035), 0, 0.025, 0), '#e3b23c'); add(mueve(cil(0.071, 0.008), 0, 0.042, 0), '#b97a22'); } else for (let j = 0; j < 7; j++) add(mueve(bola(0.022), (r() - 0.5) * 0.1, 0.022, (r() - 0.5) * 0.1), '#b8702c'); }), x, 0.778, z]);
    l.push([tinta(cil(0.03, 0.1, 0.034), q > 0.5 ? '#dba336' : '#7c1626'), x * 1.2 + z * 0.3, 0.82, z * 1.2 - x * 0.3]);
  }
  l.push([junta((add) => { add(cil(0.036, 0.2), '#1d3a24'); add(mueve(cil(0.036, 0.07, 0.012), 0, 0.135, 0), '#1d3a24'); add(mueve(cil(0.013, 0.06), 0, 0.19, 0), '#7c1626'); }), 0.04, 0.87, 0.02], [tinta(bola(0.07, 1.5, 0.7, 0.9), '#b9813f'), -0.09, 0.815, -0.04]); return l;
}
const maceta = (r) => [[junta((add) => { add(mueve(cil(0.17, 0.4, 0.24), 0, -0.2, 0), '#a8603c'); add(mueve(cil(0.25, 0.05), 0, 0, 0), '#b56b44'); for (let i = 0; i < 16; i++) { const a = r() * 6.3, h = 0.4 + r() * 0.6, d = 0.15 + r() * 0.3; add(tripa([[0, 0, 0, 0.012, 0.008], [Math.cos(a) * d * 0.5, h * 0.7, Math.sin(a) * d * 0.5, 0.05, 0.008], [Math.cos(a) * d, h, Math.sin(a) * d, 0.008, 0.004]], 6, 6), ['#2f5f2a', '#3f7a35', '#28502a'][(r() * 3) | 0]); } }), 0, 0.42, 0]];
// Puesto de mercado: mesa de tablas con tres cajas llenas
const GENERO = { fruta: ['#d9731a', '#c22a24', '#e0b02a', '#6f9a33', '#7a2b57'], queso: ['#e5c063', '#c99a3c', '#eadfb8'], setas: ['#a9773e', '#d8a24a', '#c9b79a', '#b5651d'] };
function puesto(r, clase) {
  const l = [[junta((add) => { add(mueve(caja(1.7, 0.05, 0.95), 0, 0.32, 0), '#9a7448'); for (const x of [-0.75, 0.75]) for (const z of [-0.4, 0.4]) add(mueve(caja(0.07, 0.66, 0.07), x, 0, z), '#7d5b36'); add(mueve(caja(1.6, 0.06, 0.05), 0, -0.1, 0.4), '#7d5b36'); }), 0, 0.34, 0]];
  for (const x of [-0.55, 0, 0.55]) {
    l.push([junta((add) => { add(caja(0.48, 0.02, 0.72), '#c9a470'); for (const s of [-1, 1]) { add(mueve(caja(0.02, 0.15, 0.72), s * 0.24, 0.07, 0), '#b98f58'); add(mueve(caja(0.48, 0.15, 0.02), 0, 0.07, s * 0.36), '#c9a470'); } }), x, 0.71, 0]);
    const lista = GENERO[clase], color = lista[(r() * lista.length) | 0]; for (let i = 0; i < (clase === 'queso' ? 5 : 15); i++) { const c = new T.Color(color).offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.1), k = i % 15, u = ((k % 3) - 1) * 0.145 + (k > 11 ? 0.07 : 0), v = (Math.floor(k / 3) - 1.5) * 0.16; l.push([tinta(clase === 'queso' ? cil(0.13, 0.11, 0.13, 20) : clase === 'setas' ? junta((add) => { add(mueve(bola(0.075, 1, 0.6, 1), 0, 0.03, 0), c); add(mueve(cil(0.025, 0.08, 0.02, 8), 0, -0.03, 0), '#efe4cc'); }) : bola(0.07), c), ...(clase === 'queso' ? [x + (i % 2 ? 0.1 : -0.1), 0.78 + (i > 3 ? 0.11 : 0), (i % 4 < 2 ? -0.17 : 0.17) * (i > 3 ? 0 : 1)] : [x + u, 0.79 + (k > 11 ? 0.1 : 0), k > 11 ? (k - 13) * 0.16 : v])]); }
  }
  return l;
}

const azulejo = () => lienzo(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64, y = j * 64; g.fillStyle = '#f1ede0'; g.fillRect(x, y, 64, 64); g.save(); g.translate(x + 32, y + 32); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = '#1f4e96'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(17, -14, 0, -27); g.quadraticCurveTo(-17, -14, 0, 0); g.fill(); g.fillStyle = '#d99a22'; g.beginPath(); g.arc(23, 23, 8, 0, 7); g.fill(); } g.fillStyle = '#2f7d5a'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#b9b2a0'; g.lineWidth = 2; g.strokeRect(x, y, 64, 64); } }, { repite: true });
const baldosa = () => lienzo(256, 256, (g) => { const r = azar(3); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const l = 36 + r() * 9; g.fillStyle = `hsl(${15 + r() * 7},45%,${l}%)`; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = '#4a2a1c'; g.lineWidth = 3; g.strokeRect(i * 64, j * 64, 64, 64); } }, { repite: true });

export function crearVenta(c, l, ligero) {
  fino = ligero ? 0.6 : 1;
  const g = new T.Group(), dentro = new T.Group(), r = azar(l.i0 + 5), L = l.largo, s = l.lado, bar = l.tipo === 'venta', casa = l.tipo === 'casa', M = MUEBLES[l.tipo]; g.add(dentro);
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
  const cT = una('cal', encalado), cN = una('calN', () => relieveDe(cT, 5)), tT = una('teja', tejas), tN = una('tejaN', () => relieveDe(tT, 3)), aT = una('azulejo', azulejo), bT = una('baldosa', baldosa), cal = mural(claro({ map: cT, normalMap: relieve, normalScale: new T.Vector2(0.35, 0.35) })), calD = brilla(cT, 0.34, { color: '#f3e3c4', normalMap: cN }), teja = claro({ map: tT, normalMap: tN }), zoc = brilla(aT, 0.3, { roughness: 0.22, normalMap: una('azulejoN', () => relieveDe(aT, 1)), envMapIntensity: 0.7 }), sol = brilla(bT, 0.2, { roughness: 0.34, normalMap: una('baldosaN', () => relieveDe(bT, 2)), envMapIntensity: 0.7 }), viga = claro({ color: '#4b2e1b', emissive: '#4b2e1b', emissiveIntensity: 0.3 }), ocre = claro({ color: bar ? '#b58a50' : casa ? '#3f6f95' : '#8a4a35' });
  const mAlta = mural(claro({ map: una('alta', () => { const t = fachada(true); t.wrapS = T.RepeatWrapping; return t; }) }));

  // Fachada abierta: dos puertas anchas y un ventanal corrido entre ellas, planta alta, testeros y tejado
  const huecos = l.puertas, v0 = huecos[0][1] + 0.9, v1 = huecos[1][0] - 0.9, macizos = [[0, huecos[0][0]], [huecos[0][1], v0], [v1, huecos[1][0]], [huecos[1][1], L]];
  for (const [a, b] of macizos) { pared(g, cal, a, b, [3, 0], [3, ALTO], 3, 3); pared(g, ocre, a, b, [2.97, -0.1], [2.97, 0.75], 3, 3, false); pared(dentro, calD, a, b, [3.35, 1.15], [3.35, ALTO], 3, 3, false); pared(dentro, zoc, a, b, [3.34, 0], [3.34, 1.15], 1, 1, false); for (const x of [a, b]) testero(cal, x, 3, 3.35, 0, ALTO); }
  for (const [a, b] of [...huecos, [v0, v1]]) { pared(g, cal, a, b, [3, 3], [3, ALTO], 3, 3); pared(g, cal, a, b, [3.35, 3], [3.35, ALTO], 3, 3); pared(g, cal, a, b, [3, 3], [3.35, 3], 3, 3); }
  for (const [a, b] of huecos) { pared(g, ocre, a - 0.25, b + 0.25, [2.96, 3], [2.96, 3.25], 3, 3, false); for (const [x, y] of [[a - 0.25, a], [b, b + 0.25]]) pared(g, ocre, x, y, [2.96, 0], [2.96, 3.25], 3, 3, false); }
  pared(g, cal, v0, v1, [3, 0], [3, 0.9], 3, 3); pared(g, ocre, v0, v1, [2.97, -0.1], [2.97, 0.75], 3, 3, false); pared(g, zoc, v0, v1, [3.35, 0], [3.35, 0.9], 1, 1); pared(g, claro({ color: '#6b4225', roughness: 0.5 }), v0, v1, [2.85, 0.92], [3.5, 0.92], 3, 3);
  pared(g, mAlta, 0, L, [3, ALTO], [3, TOTAL], L / Math.round(L / 7), 0); pared(g, cal, 0, L, [12.1, -3], [12.1, TOTAL], 3, 3); for (const a of [0, L]) { testero(cal, a, 3, 12.1, -3, TOTAL); testero(cal, a, 5.3, 9.8, TOTAL, TOTAL + 1.0); testero(cal, a, 7, 8.1, TOTAL + 1, TOTAL + 1.55); }
  pared(g, teja, -0.3, L + 0.3, [2.6, TOTAL - 0.1], [7.55, TOTAL + 1.75], 2.6, 2.6); pared(g, teja, -0.3, L + 0.3, [12.5, TOTAL - 0.1], [7.55, TOTAL + 1.75], 2.6, 2.6);

  // Interior: suelo, zócalo de azulejo, techo con vigas
  pared(dentro, sol, 0, L, [3, 0.012], [12.05, 0.012], 1.6, 1.6, false); pared(dentro, calD, 0, L, [12.05, 1.15], [12.05, ALTO], 3, 3, false); pared(dentro, zoc, 0, L, [12.03, 0], [12.03, 1.15], 1, 1, false); pared(dentro, calD, 0, L, [3.35, ALTO - 0.02], [12.05, ALTO - 0.02], 3, 3, false);
  for (const a of [0.03, L - 0.03]) { testero(calD, a, 3.35, 12.05, 1.15, ALTO); testero(zoc, a, 3.35, 12.05, 0, 1.15, 1); }
  const pz = [], coloca = (geo, a, f, giro = 0, y = 0) => { const p = punto(a, f); return mueve(geo, p.x, p.y + y, p.z, 0, p.r + giro); }, mete = (geo, color, a, f, y, giro = 0) => pz.push(coloca(tinta(geo, color), a, f, giro, y));
  for (let a = 1; a < L; a += 1.7) { const p = punto(a, 7.7); pz.push(mueve(tinta(caja(8.7, 0.18, 0.16), '#4b2e1b'), p.x, p.y + ALTO - 0.12, p.z, 0, p.r)); }

  // Lo que no se mueve: barra y botellas, cocina y chimenea, o mostrador de mercado
  const vidrios = ['#1d3a24', '#6b3a14', '#a7c3b2', '#7c1626', '#d4a437'], madera = '#6b4225';
  if (bar) {
    for (let a = 1.6; a < 12.6; a += 0.8) { mete(caja(0.55, 1.05, 0.82), '#5a3720', a, 10.1, 0.53); mete(caja(0.74, 0.06, 0.82), '#d9d4c8', a, 10.05, 1.08); }
    for (const y of [1.45, 1.95, 2.45]) { for (let a = 1.8; a < 12.4; a += 0.8) mete(caja(0.26, 0.04, 0.82), madera, a, 11.88, y); for (let a = 1.7; a < 12.4; a += 0.17) if (r() > 0.18) { const h = 0.2 + r() * 0.1, v = vidrios[(r() * 5) | 0]; mete(cil(0.035, h, 0.035, 9), v, a, 11.88, y + 0.02 + h / 2); mete(cil(0.013, 0.09, 0.011, 7), v, a, 11.88, y + h + 0.06); } }
    for (let a = 2.2; a < 12.2; a += 0.85) mete(tripa([[0, 0.34, 0, 0.022, 0.022], [0, 0.16, 0, 0.05, 0.045], [0, -0.06, 0, 0.115, 0.08], [0, -0.24, 0, 0.07, 0.055]], 10, 8), '#7a3a22', a, 10.9, 2.95);
  } else if (casa) {
    for (let a = 1.6; a < 9.4; a += 0.75) { const nev = a < 2; mete(caja(0.62, nev ? 1.9 : 0.86, 0.73), nev ? '#dfe3e4' : '#e9e2cf', a, 11.6, nev ? 0.95 : 0.43); if (!nev) { mete(caja(0.68, 0.05, 0.75), '#54504a', a, 11.58, 0.89); mete(caja(0.02, 0.7, 0.66), '#3f6f95', a, 11.28, 0.43); if (a > 3) { mete(caja(0.36, 0.7, 0.73), '#e9e2cf', a, 11.8, 1.95); mete(caja(0.02, 0.62, 0.66), '#3f6f95', a, 11.61, 1.95); } } }
    for (const d of [-0.16, 0.16]) for (const e of [-0.15, 0.15]) mete(cil(0.1, 0.02), '#151515', 5.35 + d, 11.55 + e, 0.925); mete(cil(0.13, 0.16), '#8d9395', 5.2, 11.4, 1.01); mete(cil(0.11, 0.2), '#b23325', 5.5, 11.7, 1.03); mete(caja(0.36, 0.06, 0.5), '#b9bfc1', 7.3, 11.55, 0.9); for (let i = 0; i < 5; i++) mete(bola(0.06), ['#d9731a', '#c22a24', '#6f9a33'][i % 3], 8.4 + (i % 3) * 0.1, 11.5 + (i > 2 ? 0.1 : 0), 0.97);
    mete(caja(0.8, 2.3, 2.2), '#ece4d2', 14, 11.9, 1.15); mete(caja(0.5, 0.95, 1.2), '#16110e', 14, 11.73, 0.5); mete(caja(0.75, 0.1, 2.4), madera, 14, 11.65, 1.3); for (let i = 0; i < 4; i++) mete(cil(0.06, 0.8, 0.06, 9).rotateX(Math.PI / 2), '#4a2e1b', 14, 11.5 + (i % 2) * 0.13, 0.08 + (i > 1 ? 0.12 : 0)); for (let i = 0; i < 5; i++) mete(cil(0.05, 0.16, 0.07), ['#1f4e96', '#d99a22', '#e9e2cf'][i % 3], 13.2 + i * 0.4, 11.5, 1.43);
    for (const y of [0.3, 0.75, 1.2, 1.65, 2.1]) { mete(caja(0.28, 0.03, 1.8), madera, 11, 11.85, y); for (let a = 10.2; a < 11.8; a += 0.055) if (r() > 0.12) mete(caja(0.18, 0.24 + r() * 0.1, 0.042), ['#7a2b22', '#274a6b', '#c9b184', '#3e5f3b', '#55304f', '#1f2326'][(r() * 6) | 0], a, 11.83, y + 0.16); }
    mete(caja(0.85, 0.3, 2.9), '#5c6f5a', 21, 10.9, 0.27); mete(caja(0.25, 0.62, 2.9), '#667a63', 21, 11.3, 0.62); for (const a of [19.5, 22.5]) mete(caja(0.9, 0.5, 0.22), '#55674f', a, 10.9, 0.4); for (const a of [20.25, 21, 21.75]) mete(caja(0.7, 0.14, 0.7), '#748a70', a, 10.85, 0.47); mete(caja(0.12, 0.34, 0.36), '#c98a2b', 19.9, 11.1, 0.7); mete(caja(0.12, 0.34, 0.36), '#a93226', 22.1, 11.1, 0.7);
    mete(caja(4.2, 0.02, 4.6), '#8a2f2a', 14, 7.2, 0.02); mete(caja(3.6, 0.022, 4), '#d9c9a2', 14, 7.2, 0.022); mete(caja(3.2, 0.024, 3.6), '#8a2f2a', 14, 7.2, 0.024);
  } else {
    for (let a = 1.6; a < 26.4; a += 0.8) { mete(caja(0.5, 0.95, 0.82), '#e8e3d6', a, 11.6, 0.48); mete(caja(0.62, 0.05, 0.82), '#8c9092', a, 11.56, 0.97); } const q = GENERO[l.genero ?? 'fruta'];
    for (const y of [1.5, 2.1]) for (let a = 2; a < 26; a += 0.8) { mete(caja(0.28, 0.04, 0.82), madera, a, 11.88, y); for (let i = 0; i < 3; i++) if (r() > 0.2) mete(r() > 0.5 ? cil(0.08, 0.16, 0.08, 12) : bola(0.085), q[(r() * q.length) | 0], a - 0.25 + i * 0.25, 11.86, y + 0.1); }
    for (let a = 2.5; a < 26; a += 1.1) for (let i = 0; i < 6; i++) mete(bola(0.05), i % 2 ? '#efe9dc' : '#dccdb4', a + (i % 2) * 0.05, 11.2, 2.9 - i * 0.075);
  }
  const bombilla = new T.MeshStandardMaterial({ color: '#ffe9bd', emissive: '#ffcf80', emissiveIntensity: 2.6 }), luces = []; for (const [a, f] of [...(bar ? [[3, 9.8], [7, 9.8], [11, 9.8]] : casa ? [[5, 9], [21, 9]] : []), ...M.filter((q) => q[3] && q[1] > 5)]) { mete(cil(0.01, 0.7, 0.01, 5), '#1a1a1a', a, f, 3.0); mete(new T.CylinderGeometry(0.05, 0.24, 0.2, 20, 1, true), casa ? '#d9c9a2' : '#a93226', a, f, 2.55); luces.push(coloca(bola(0.07), a, f, 0, 2.48)); } dentro.add(new T.Mesh(T.mergeGeometries(luces), bombilla));
  let fuego; if (casa) { const p = punto(14, 11.42); fuego = new T.Mesh(T.mergeGeometries([-0.3, -0.1, 0.12, 0.32].map((x, i) => new T.ConeGeometry(0.11, 0.34 + (i % 2) * 0.16, 7).translate(x, 0.2, 0))), new T.MeshBasicMaterial({ color: '#ff9a2e' })); fuego.position.set(p.x, p.y + 0.15, p.z); fuego.rotation.y = p.r + Math.PI / 2; dentro.add(fuego); }
  // Cuadros en la pared del comedor
  for (let i = 0; i < 4; i++) { const a = 14.6 + i * 3.4; if (a > L - 1) break; const p = punto(a, 11.98), w = 1.5, q = new T.Mesh(new T.PlaneGeometry(w, 0.95), brilla(lienzo(192, 120, (x) => { const k = x.createLinearGradient(0, 0, 0, 120); k.addColorStop(0, ['#6fa3cf', '#e9a55c', '#8fb4c9', '#d77b57'][i]); k.addColorStop(1, '#f0e2bf'); x.fillStyle = k; x.fillRect(0, 0, 192, 120); for (let n = 0; n < 3; n++) { x.fillStyle = ['#8d99a0', '#6b8459', '#4b683b'][n]; x.beginPath(); x.moveTo(0, 120); for (let u = 0; u <= 192; u += 16) x.lineTo(u, 52 + n * 20 - r() * 26); x.lineTo(192, 120); x.fill(); } x.fillStyle = '#fbf8ef'; for (let n = 0; n < 16; n++) x.fillRect(40 + r() * 110, 72 + r() * 26, 9, 8); x.strokeStyle = '#3b2415'; x.lineWidth = 10; x.strokeRect(0, 0, 192, 120); }), 0.3)); q.position.set(p.x, p.y + 2.1, p.z); q.rotation.y = p.r - s * Math.PI / 2; dentro.add(q); }

  // Gente. "sienta" la coloca; si va en un conjunto, se levanta de un salto cuando pasa la moto.
  const brazos = [], mg = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: '#3a2a1a', emissiveIntensity: 0.5, side: T.DoubleSide, normalMap: null });
  const sienta = (a, f, giro, o = {}, grupo) => {
    const q = persona(r, o), p = punto(a, f), y = p.r + giro, e = new T.Group(), b = new T.Mesh(q.brazo, mg), al = o.alza ?? 0; e.position.set(p.x, p.y + al, p.z); e.rotation.y = y; b.position.set(...q.codo); b.rotation.order = 'YXZ'; b.userData = { t: r() * 9, v: 0.7 + r() * 0.6 }; e.add(b); dentro.add(e); brazos.push(b);
    if (grupo) grupo.push({ geo: q.cuerpo, x: p.x, y: p.y + al, z: p.z, r: y, gente: e, baja: o.pie ? 0 : -0.4 }); else pz.push(mueve(q.cuerpo, p.x, p.y + al, p.z, 0, y));
  };
  const arriba = s > 0 ? -Math.PI / 2 : Math.PI / 2; // de espaldas a la pared del fondo, mirando a la calle
  const conjuntos = M.map(([a, f, R, vuela], k) => {
    if (!vuela) return null; const t = [], p0 = punto(a, f);
    const pieza = (lista, da = 0, df = 0, giro = 0) => { const p = punto(a + da, f + df), y = p.r + giro, c = Math.cos(y), n = Math.sin(y); for (const [geo, x, h, z] of lista) t.push({ geo, x: p.x + x * c + z * n, y: p.y + h, z: p.z - x * n + z * c, r: y, suelo: p.y }); };
    const corro = (n, d, ini, o) => { for (let i = 0; i < n; i++) { const y = ini + (i / n) * Math.PI * 2, da = Math.cos(y) * d, df = Math.sin(y) * d, giro = Math.atan2(-df * s, -da); pieza([[silla().translate(0, -0.45, 0), 0, 0.45, 0]], da, df, giro); if (r() > 0.12 || i < 2) sienta(a + da, f + df, giro, o, t); } };
    if (bar) { const grande = R > 1; pieza(mesa(grande ? 0.62 : 0.44, r)); corro(grande ? 4 : 2, grande ? 0.88 : 0.7, grande ? Math.PI / 4 : 0); }
    else if (casa) { if (k === 0) { pieza(mesa(0.85, r, 6, '#d9cfae')); corro(6, 1.1, 0.3); } else if (k === 1) pieza(mesa(0.42, r, 2, '#5b3a22').map(([q, x, y, z]) => [q, x, y * 0.62, z]).map((q, i) => (i ? q : [q[0].scale(1, 0.62, 1), 0, 0.235, 0]))); else if (k === 4) { pieza(mesa(0.4, r, 2, '#3f6f95')); corro(2, 0.66, 0.5); } else pieza(maceta(r)); }
    else { pieza(puesto(r, l.genero ?? 'fruta'), 0, 0, Math.PI / 2 * 0); for (const q of [1, -1]) if (r() > 0.35) sienta(a + (r() - 0.5) * 0.9, f + q * 0.95, q > 0 ? arriba : -arriba, { pie: true, mandil: q > 0 && f > 7 }, t); }
    const entero = new T.Mesh(T.mergeGeometries(t.map((q) => mueve(q.geo.clone(), q.x, q.y, q.z, 0, q.r))), mg); entero.receiveShadow = true; entero.castShadow = !ligero; dentro.add(entero); return { t, entero, x: p0.x, z: p0.z };
  });
  if (bar) {
    for (const a of [2.6, 4.1, 7.1, 8.4, 11.3]) { mete(cil(0.02, 0.7, 0.02, 8), '#8c9092', a, 9.45, 0.35); mete(cil(0.17, 0.05), '#7a2a20', a, 9.45, 0.72); mete(cil(0.15, 0.03), '#8c9092', a, 9.45, 0.02); if (r() > 0.15) sienta(a, 9.45, -arriba, { alza: 0.29 }); }
    for (const a of [3.4, 9]) sienta(a, 11.1, arriba, { pie: true, mandil: true });
    for (let a = 2; a < 12.3; a += 0.7) { if (r() > 0.45) mete(cil(0.1, 0.02, 0.12), '#f6f4ee', a, 10.05, 1.12); if (r() > 0.4) mete(cil(0.028, 0.11, 0.033, 10), r() > 0.5 ? '#dba336' : '#7c1626', a + 0.25, 9.95, 1.165); }
  } else if (casa) { sienta(20.3, 10.75, arriba); sienta(21.7, 10.75, arriba); sienta(5.3, 10.9, -arriba, { pie: true, mandil: true }); } else for (const a of [5, 12, 19]) sienta(a, 11.95 - 0.7 + 0.72, arriba, { pie: true, mandil: true });
  const todo = new T.Mesh(T.mergeGeometries(pz), mg); todo.castShadow = false; todo.receiveShadow = true; dentro.add(todo);

  // Rótulo de la casa, entre las dos puertas
  const am = (huecos[0][1] + huecos[1][0]) / 2, p = punto(am, 2.9), rot = new T.Mesh(new T.PlaneGeometry(6.4, 0.95), claro({ side: T.FrontSide, map: lienzo(1024, 152, (x, w, h) => { x.fillStyle = '#1f4a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e6c878'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#fff4dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 104px Saira,sans-serif'; x.fillText(l.nombre, w / 2, h / 2 + 6); }) })); rot.position.set(p.x, p.y + 3.42, p.z); rot.rotation.y = p.r - s * Math.PI / 2; g.add(rot);
  // Junta las piezas fijas que comparten material: muchas menos órdenes de dibujo
  fundir(g); const quieto = new T.Group(); for (const o of [...dentro.children]) if (o.isMesh && o !== fuego && !o.geometry.attributes.color) quieto.add(o); fundir(quieto); for (const o of quieto.children) o.castShadow = false; dentro.add(quieto);
  const medio = punto(L / 2, 7.6), centro = new T.Vector3(medio.x, medio.y, medio.z), sh = Math.sin(medio.r), ch = Math.cos(medio.r), sueltos = [];
  // La moto se lleva por delante un conjunto: cada trozo sale por su lado.
  g.tira = (k, vx, vz) => {
    const c = conjuntos[k]; if (!c || !c.entero.visible) return; c.entero.visible = false; const v = Math.max(5, Math.min(17, Math.hypot(vx, vz))), dx = vx / (Math.hypot(vx, vz) || 1), dz = vz / (Math.hypot(vx, vz) || 1);
    c.t.forEach((q, i) => {
      const o = new T.Mesh(q.geo, mg), a = Math.random, lado = Math.sign((q.x - c.x) * dz - (q.z - c.z) * dx) || (i % 2 ? 1 : -1); o.castShadow = !ligero; o.position.set(q.x, q.y, q.z); o.rotation.y = q.r; dentro.add(o);
      if (q.gente) sueltos.push({ o, q, c, vx: dx * 1.5 + dz * lado * 2.6, vz: dz * 1.5 - dx * lado * 2.6, vy: 3.6 + a(), w: [0, 0, 0], fin: q.y + q.baja, t: 0 });
      else { const f = 0.35 + a() * 0.6; sueltos.push({ o, q, c, vx: dx * v * f + dz * lado * a() * 4, vz: dz * v * f - dx * lado * a() * 4, vy: 2.2 + a() * 4.2, w: [(a() - 0.5) * 14, (a() - 0.5) * 9, (a() - 0.5) * 14], fin: q.suelo + (q.y - q.suelo > 0.6 ? 0.06 : 0.28), t: 0 }); }
    });
  };
  g.recoge = () => { for (const u of sueltos) { dentro.remove(u.o); u.c.entero.visible = true; if (u.q.gente) u.q.gente.position.set(u.q.x, u.q.y, u.q.z); } sueltos.length = 0; };
  g.paso = (t, camara, dt) => {
    const lejos = camara.position.distanceTo(centro); dentro.visible = lejos < (ligero ? 62 : 95); if (!dentro.visible) return;
    const mueve = lejos < (ligero ? 24 : 60); for (const b of brazos) { b.visible = mueve || !ligero; if (!mueve) continue; const u = b.userData, k = Math.max(0, Math.sin(t * u.v + u.t)) ** 2; b.rotation.x = -0.15 - k * 1.25; b.rotation.y = 0.35 + k * 0.25; }
    if (fuego) fuego.scale.set(1, 0.85 + 0.25 * Math.sin(t * 11) * Math.sin(t * 7.3), 1);
    for (const u of sueltos) {
      if (u.t > 6) continue; u.t += dt; const p = u.o.position; u.vy -= 13 * dt; p.x += u.vx * dt; p.y += u.vy * dt; p.z += u.vz * dt; u.o.rotation.x += u.w[0] * dt; u.o.rotation.y += u.w[1] * dt; u.o.rotation.z += u.w[2] * dt;
      if (p.y < u.fin) { p.y = u.fin; const k = u.q.gente ? 0 : 0.5; u.vy = -u.vy > 1.2 ? -u.vy * 0.38 * (k * 2) : 0; u.vx *= k; u.vz *= k; u.w = u.w.map((w) => w * (u.vy ? 0.55 : 0)); } if (p.y > centro.y + 3.2) { p.y = centro.y + 3.2; u.vy = -Math.abs(u.vy) * 0.4; }
      const x = p.x - centro.x, z = p.z - centro.z, A = x * sh + z * ch, F = x * ch - z * sh, A2 = T.MathUtils.clamp(A, -L / 2 + 0.5, L / 2 - 0.5), F2 = T.MathUtils.clamp(F, -4.1, 4.1); if (A !== A2 || F !== F2) { p.x += (A2 - A) * sh + (F2 - F) * ch; p.z += (A2 - A) * ch - (F2 - F) * sh; u.vx *= -0.35; u.vz *= -0.35; }
      if (u.q.gente) { u.q.gente.position.copy(p); }
    }
  };
  return g;
}
