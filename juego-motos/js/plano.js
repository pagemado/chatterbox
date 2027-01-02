// El plano del mundo abierto: dónde está cada cosa, qué altura tiene el suelo y contra qué se choca. No dibuja nada.
// Medidas en metros. x crece hacia el este, z hacia el sur (la playa). El norte es la sierra.
import { azar } from './sim.js';

const ss = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mez = (a, b, t) => a + (b - a) * t;
export const CX = [-240, -160, -80, 0, 80, 160, 240], CZ = [-160, -80, 0, 80, 160, 240], ANCHO = 12, MAR = -1.3;
// Una letra por manzana, de oeste a este; cada fila más al sur.
// b: barrio blanco, i: iglesia, p: parque, c: chalets, e: centro, g: tu garaje, n: naves, m: plaza mayor, f: fútbol, s: gasolinera, t: tienda de motos, k: skate, a: pisos, u: puerto, r: feria, h: hotel
export const MANZANAS = ['bbipcc', 'bbeegc', 'nemefc', 'nsteka', 'unhaar'];
export const centro = (i, j) => [-200 + i * 80, -120 + j * 80];
export const GARAJE = { x: 120, z: -13.2, w: 12, d: 11.6, alto: 3.7 };
export const LIMITE = { x: 462, z0: -462, z1: 322 };

// Carreteras del campo: [puntos, medio ancho, firme]
export const CARRETERAS = [
  { n: 'Sierra norte', hw: 4.5, p: [[-160, -166], [-162, -205], [-205, -250], [-290, -318], [-268, -392], [-160, -408], [-66, -362], [-4, -300], [-3, -226], [0, -166]] },
  { n: 'Camino de los molinos', hw: 4.5, p: [[-4, -300], [70, -352], [190, -392], [296, -372], [346, -292], [336, -190], [304, -112], [246, -80]] },
  { n: 'Carretera del pinar', hw: 4.5, p: [[-246, 0], [-310, 8], [-372, -42], [-392, -132], [-352, -236], [-290, -318]] },
  { n: 'Aeródromo', hw: 4.5, p: [[246, 80], [292, 84], [336, 88], [372, 90]] },
  { n: 'Cala', hw: 4.5, p: [[-246, 160], [-312, 172], [-384, 136], [-396, 44], [-372, -42]] },
];
export const CROSS = { x: 180, z: -258, rx: 112, rz: 60, hw: 4.5, p: [[96, -232], [150, -214], [226, -214], [272, -236], [264, -272], [214, -268], [196, -246], [160, -250], [168, -286], [224, -300], [206, -318], [120, -306], [84, -272]] };
export const PISTA = { x0: 372, x1: 404, z0: -60, z1: 215 };

function suave(p, cerrada, paso = 3) {
  const n = p.length, l = [], e = (i) => (cerrada ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]), cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  for (let i = 0; i < n - (cerrada ? 0 : 1); i++) { const [a, b, c, d] = [e(i - 1), e(i), e(i + 1), e(i + 2)], k = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso)); for (let q = 0; q < k; q++) l.push({ x: cr(a[0], b[0], c[0], d[0], q / k), z: cr(a[1], b[1], c[1], d[1], q / k) }); }
  if (!cerrada) l.push({ x: p[n - 1][0], z: p[n - 1][1] }); l.forEach((q, i) => { const a = l[cerrada ? (i + l.length - 1) % l.length : Math.max(0, i - 1)], b = l[cerrada ? (i + 1) % l.length : Math.min(l.length - 1, i + 1)]; q.h = Math.atan2(b.x - a.x, b.z - a.z); }); return l;
}

export function crearPlano() {
  const c = { cajas: [], palos: [], rampas: [], puertas: [], arboles: [], farolas: [], sueltos: [], parkings: [], tejados: [] };
  const urbe = (x, z) => Math.hypot(Math.max(Math.abs(x) - 250, 0), Math.max(-170 - z, z - 250, 0));
  const cerro = (x, z) => {
    const m = ss(urbe(x, z), 6, 120), s = 1 - ss(z, 150, 256), b = Math.max(0.4, 5.5 + 5 * Math.sin(x * 0.017 + 1.3) * Math.cos(z * 0.015) + 3.5 * Math.sin(x * 0.031 + z * 0.023)), n = 40 * ss(-z, 235, 440) * (0.6 + 0.4 * Math.sin(x * 0.013 + 0.6)), bor = 62 * ss(Math.max(Math.abs(x) - 412, -z - 425), 0, 75);
    let y = (m * (b + n) + bor) * s + (z > 255 ? -(z - 255) * 0.05 : 0); const q = Math.hypot((x - CROSS.x) / CROSS.rx, (z - CROSS.z) / CROSS.rz); y = mez(5, y, ss(q, 1.05, 1.5)); const r = Math.hypot(Math.max(PISTA.x0 - 14 - x, x - PISTA.x1 - 14, 0), Math.max(PISTA.z0 - 10 - z, z - PISTA.z1 - 10, 0)); return mez(2, y, ss(r, 0, 40));
  };
  // Malla del terreno: cada 4 m, con las carreteras ya allanadas
  const M = 4, X0 = -500, Z0 = -500, NX = 251, NZ = 216, alto = new Float32Array(NX * NZ), cerca = new Float32Array(NX * NZ).fill(99), yCam = new Float32Array(NX * NZ);
  c.vias = [...CARRETERAS.map((v) => ({ ...v, l: suave(v.p, false) })), { n: 'Motocross', hw: CROSS.hw, tierra: true, l: suave(CROSS.p, true), cerrada: true }];
  // Cuestas suaves, y donde se juntan dos carreteras, las dos a la misma altura.
  const hechas = [];
  for (const v of c.vias) {
    let y = v.l.map((q) => cerro(q.x, q.z)); const N = y.length, fijo = (q) => { if (urbe(q.x, q.z) < 4) return 0; let m = null, d = 12; for (const o of hechas) for (const p of o.l) { const e = Math.hypot(p.x - q.x, p.z - q.z); if (e < d) { d = e; m = p.y; } } return m; }, a = v.cerrada ? null : fijo(v.l[0]), b = v.cerrada ? null : fijo(v.l[N - 1]);
    for (let t = 0; t < 5; t++) { y = y.map((_, i) => { let s = 0, n = 0; for (let k = -9; k <= 9; k++) { const j = v.cerrada ? (i + k + N) % N : Math.max(0, Math.min(N - 1, i + k)); s += y[j]; n++; } return s / n; }); if (a !== null) for (let i = 0; i < 4; i++) y[i] = a; if (b !== null) for (let i = 1; i < 5; i++) y[N - i] = b; }
    // Ninguna carretera sube más de un 17 por ciento
    for (let t = 0; t < 60; t++) for (const s of [1, -1]) for (let i = s > 0 ? 1 : N - 2; i >= 0 && i < N; i += s) { if ((a !== null && i < 4) || (b !== null && i > N - 5)) continue; const o = y[i - s], m = 0.17 * Math.hypot(v.l[i].x - v.l[i - s].x, v.l[i].z - v.l[i - s].z); y[i] = Math.max(o - m, Math.min(o + m, y[i])); }
    v.l.forEach((q, i) => { q.y = y[i]; }); hechas.push(v);
  }
  for (const v of c.vias) for (const q of v.l) { const i0 = Math.round((q.x - X0) / M), j0 = Math.round((q.z - Z0) / M); for (let j = j0 - 5; j <= j0 + 5; j++) for (let i = i0 - 5; i <= i0 + 5; i++) { if (i < 0 || j < 0 || i >= NX || j >= NZ) continue; const k = j * NX + i, d = Math.hypot(X0 + i * M - q.x, Z0 + j * M - q.z); if (d < cerca[k]) { cerca[k] = d; yCam[k] = q.y; } } }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = X0 + i * M, z = Z0 + j * M; let y = mez(yCam[k], cerro(x, z), ss(cerca[k], 7.5, 19)); if (urbe(x, z) < 3.9) y = -0.02; alto[k] = y; }
  const enMalla = (t, x, z) => { const u = Math.min(NX - 1.001, Math.max(0, (x - X0) / M)), v = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / M)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i; return a + b < 1 ? t[k] + (t[k + 1] - t[k]) * a + (t[k + NX] - t[k]) * b : t[k + NX + 1] + (t[k + NX] - t[k + NX + 1]) * (1 - a) + (t[k + 1] - t[k + NX + 1]) * (1 - b); };
  Object.assign(c, { M, X0, Z0, NX, NZ, alto, enMalla: (x, z) => enMalla(alto, x, z), aVia: (x, z) => enMalla(cerca, x, z), urbe });

  c.enCiudad = (x, z) => x > -246 && x < 246 && z > -166 && z < 246;
  // Cuánto hay dentro de una manzana: 0 en la calzada, 1 en la acera.
  const acera = (x, z) => { const a = ((((x + 240) % 80) + 80) % 80), b = ((((z + 160) % 80) + 80) % 80), d = Math.min(a, 80 - a, b, 80 - b) - ANCHO / 2; return ss(d, -0.35, 0.25); };
  c.muelle = { x0: -44, x1: -36, z0: 262, z1: 342, y: 0.9 };
  c.altura = (x, z) => {
    let y = c.enCiudad(x, z) ? 0.15 * acera(x, z) : enMalla(alto, x, z); const m = c.muelle; if (x > m.x0 && x < m.x1 && z > m.z0 - 16 && z < m.z1) y = Math.max(y, Math.min(m.y, m.y + (z - m.z0) * 0.08));
    for (const r of c.rampas) { const dx = x - r.x, dz = z - r.z; if (Math.abs(dx) > r.R || Math.abs(dz) > r.R) continue; const u = (dx * r.s + dz * r.c) / r.l, v = (dx * r.c - dz * r.s) / r.w; if (u < 0 || u > 1 || v < -0.5 || v > 0.5) continue; y = Math.max(y, r.y + r.h * (r.t === 'monton' ? Math.sin(u * Math.PI) ** 1.5 : r.t === 'mesa' ? Math.min(1, u * 3.2, (1 - u) * 3.2) : r.t === 'curva' ? u * u : u)); }
    return y;
  };
  c.firme = (x, z) => { if (c.enCiudad(x, z)) return 'asfalto'; if (x > PISTA.x0 && x < PISTA.x1 && z > PISTA.z0 && z < PISTA.z1) return 'asfalto'; if (Math.hypot((x - CROSS.x) / (CROSS.rx + 8), (z - CROSS.z) / (CROSS.rz + 8)) < 1) return 'tierra'; if (x > c.muelle.x0 && x < c.muelle.x1 && z > 246 && z < c.muelle.z1) return 'asfalto'; if (c.aVia(x, z) < 5.2) return 'asfalto'; return z > 250 ? 'arena' : 'campo'; };
  // a: hacia dónde sube la rampa (0 es el sur). x, z: centro del borde de abajo.
  c.rampa = (x, z, a, l, w, h, t = 'cuna', y) => c.rampas.push({ x, z, a, s: Math.sin(a), c: Math.cos(a), l, w, h, t, R: l + w, y: y ?? (c.enCiudad(x, z) ? 0.15 * acera(x, z) : enMalla(alto, x, z)) });

  // Choques: cajas alineadas con los ejes y postes redondos, repartidos en una rejilla
  const G = 16, celdas = new Map(), ck = (i, j) => i * 1000 + j; let sucia = true;
  c.caja = (x0, x1, z0, z1, alto = 99, bajo = -9) => { const o = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), alto, bajo }; c.cajas.push(o); sucia = true; return o; };
  c.palo = (x, z, r = 0.25, alto = 99) => { c.palos.push({ x, z, r, alto, palo: true }); sucia = true; };
  const mete = (o, x0, x1, z0, z1) => { for (let i = Math.floor(x0 / G); i <= Math.floor(x1 / G); i++) for (let j = Math.floor(z0 / G); j <= Math.floor(z1 / G); j++) { const k = ck(i, j); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(o); } };
  const indexa = () => { celdas.clear(); for (const o of c.cajas) mete(o, o.x0 - 1, o.x1 + 1, o.z0 - 1, o.z1 + 1); for (const o of c.palos) mete(o, o.x - o.r - 1, o.x + o.r + 1, o.z - o.r - 1, o.z + o.r + 1); sucia = false; };
  // Saca un círculo de radio r de dentro de las paredes. toca(nx, nz, hondo) se llama por cada choque.
  c.choques = (x, z, y, r, toca) => {
    if (sucia) indexa(); for (const o of celdas.get(ck(Math.floor(x / G), Math.floor(z / G))) ?? []) {
      if (o.fuera || y > o.alto - 0.1 || y + 1.2 < o.bajo) continue; if (o.palo) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), R = r + o.r; if (d < R && d > 1e-4) toca(dx / d, dz / d, R - d, o); continue; }
      const px = Math.max(o.x0, Math.min(x, o.x1)), pz = Math.max(o.z0, Math.min(z, o.z1)), dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
      if (d > r) continue; if (d > 1e-4) { toca(dx / d, dz / d, r - d, o); continue; }
      const q = [x - o.x0, o.x1 - x, z - o.z0, o.z1 - z], k = q.indexOf(Math.min(...q)); toca(k === 0 ? -1 : k === 1 ? 1 : 0, k === 2 ? -1 : k === 3 ? 1 : 0, q[k] + r, o);
    }
  };
  // ¿Hay pared en este punto? Para que la cámara no se meta en las casas.
  c.tapa = (x, z, y, e = 0.3) => { if (sucia) indexa(); for (const o of celdas.get(ck(Math.floor(x / G), Math.floor(z / G))) ?? []) if (!o.palo && !o.fuera && y < o.alto && y > o.bajo && x > o.x0 - e && x < o.x1 + e && z > o.z0 - e && z < o.z1 + e) return true; return false; };
  c.libre = (x, z, r = 1) => { let b = true; c.choques(x, z, 0, r, () => { b = false; }); return b; };
  c.r = azar(77); return c;
}
