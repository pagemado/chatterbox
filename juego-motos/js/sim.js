// Circuito y física. Sin nada de pantalla: se puede ejecutar también en Node.
import { TOPES, empuje } from './caja.js';
import { trazar } from './trazo.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const suave = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function azar(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const MALLA = 290, LADO = 1260;

export function crearCircuito(def) {
  const n = def.trazo.length, { p, N, largo, paso } = trazar(def);
  // Saltos: rampa larga de subida y caída corta.
  for (const f of def.saltos ?? []) {
    const i0 = Math.round(f * N), sube = Math.round(16 / paso), baja = Math.round(5 / paso);
    for (let k = 0; k <= sube + baja; k++) p[(i0 + k) % N].y += 1.9 * (k <= sube ? (k / sube) ** 1.5 : 1 - (k - sube) / baja);
  }
  // Badenes: olas seguidas de arena que entran y salen con suavidad.
  for (const [a, b] of def.badenes ?? []) { const i0 = Math.round(a * N), n = Math.round((b - a) * N); for (let k = 0; k <= n; k++) p[(i0 + k) % N].y += 0.34 * (1 - Math.cos((k * paso * 6.2832) / 13)) * Math.min(1, k / 6, (n - k) / 6); }
  const rumbo = p.map((_, i) => { const a = p[(i + N - 1) % N], b = p[(i + 1) % N]; return Math.atan2(b.x - a.x, b.z - a.z); });
  const curvatura = p.map((_, i) => giro(rumbo[(i + 3) % N] - rumbo[(i + N - 3) % N]) / (6 * paso));
  const hw = def.ancho;

  // Hasta dónde se puede llegar a cada lado: quitamiedos por fuera de las curvas y fachadas en el pueblo.
  // muros[0] es el lado derecho y muros[1] el izquierdo.
  const muros = [new Float32Array(N).fill(1e3), new Float32Array(N).fill(1e3)], valla = [new Uint8Array(N), new Uint8Array(N)];
  for (let i = 0; i < N; i++) if (Math.abs(curvatura[i]) > 1 / 80) for (let k = -7; k <= 7; k++) valla[curvatura[i] > 0 ? 0 : 1][(i + k + N) % N] = 1;
  const enCasas = (i) => (def.casas ?? []).some(([a, b]) => i / N >= a && i / N <= b);
  for (let i = 0; i < N; i++) for (const l of [0, 1]) { if (enCasas(i)) { valla[l][i] = 0; muros[l][i] = hw + 2.5; } else if (valla[l][i]) muros[l][i] = hw + 1; }

  // Ventas: locales abiertos en los que se puede entrar con la moto. Medidas en tramos de pista.
  const locales = (def.locales ?? []).map((l) => { const n = Math.round(28 / paso), L = n * paso; return { tipo: 'venta', ...l, k: 0, i0: Math.round(l.en * N), n, largo: L, puertas: [[1, 8.2], [L - 8.2, L - 1]] }; }); locales.forEach((l, k) => { l.k = k; });
  const relativo = (l, idx, s = 0) => { let k = idx - l.i0; if (k < -N / 2) k += N; if (k > N / 2) k -= N; return k * paso + s; };
  const localEn = (idx, lado) => locales.find((l) => { const k = relativo(l, idx); return l.lado === lado && k > -1 && k < l.largo + 1; });
  const acera = (i, d) => enCasas(i) && d < hw + 12.6;

  const casas = [], rc = azar(31), tapado = [new Uint8Array(N), new Uint8Array(N)];
  for (const l of locales) for (let k = 0; k <= l.n; k++) tapado[l.lado > 0 ? 1 : 0][(l.i0 + k) % N] = 1;
  const choque = (x, z, r, w) => { for (const a of [-w / 2, 0, w / 2]) for (const b of [-4.5, 0, 4.5]) { const X = x + Math.sin(r) * a + Math.cos(r) * b, Z = z + Math.cos(r) * a - Math.sin(r) * b; for (let k = 0; k < N; k += 2) if ((p[k].x - X) ** 2 + (p[k].z - Z) ** 2 < (hw + 2.4) ** 2) return true; } return false; };
  for (const [a, b] of def.casas ?? []) for (const lado of [1, -1]) for (let m = a * largo + 5; m < b * largo - 5;) {
    const w = 7.5 + rc() * 3, i = Math.round((m + w / 2) / paso) % N, r = rumbo[i], lat = lado * (hw + 3 + 4.5), cx = p[i].x + Math.cos(r) * lat, cz = p[i].z - Math.sin(r) * lat;
    if (locales.some((l) => l.lado === lado && m + w + 0.4 > l.i0 * paso && m < l.i0 * paso + l.largo)) { m += 0.8; continue; }
    // Ni encima de otra calle ni de otra casa
    if (choque(cx, cz, r, w) || casas.some((k) => Math.hypot(k.x - cx, k.z - cz) < (Math.abs(giro(k.r - r)) < 0.3 ? 7 : 11.5))) { m += 1; continue; }
    for (let k = Math.floor(m / paso); k <= (m + w) / paso; k++) tapado[lado > 0 ? 1 : 0][k % N] = 1;
    casas.push({ x: cx, y: p[i].y, z: cz, r, k: i, lado, w: w + 0.5, pisos: rc() > 0.45 ? 2 : 1, g: Math.atan2(-lado * Math.cos(r), lado * Math.sin(r)), v: rc() });
    m += w; if (rc() > 0.86) m += 3;
  }

  // Terreno: colinas que se funden con la pista al acercarse y sierra caliza alrededor.
  const alto = new Float32Array((MALLA + 1) ** 2), dist = new Float32Array((MALLA + 1) ** 2);
  const colina = (x, z) => def.relieve * (0.5 * Math.sin(x * 0.021 + 1) * Math.cos(z * 0.018) + 0.3 * Math.sin(x * 0.043 - z * 0.037) + 0.15 * Math.cos(z * 0.09 + x * 0.05));
  const ruido = (x, z) => { const i = Math.floor(x), j = Math.floor(z), h = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7 + n) * 43758.5453; return q - Math.floor(q); }, u = suave(0, 1, x - i), v = suave(0, 1, z - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  const sierra = (x, z, d) => { let s = 0, a = 0.55, f = 0.009; for (let o = 0; o < 5; o++) { s += a * (1.06 - Math.sqrt((2 * ruido(x * f + o * 9, z * f) - 1) ** 2 + 0.014)); a *= 0.42; f *= 2.1; } return def.sierra * 1.12 * s ** 1.8 * suave(70, 290, d + 30 * Math.sin(Math.atan2(z, x) * 3 + n) * suave(60, 140, d)); };
  for (let j = 0; j <= MALLA; j++) for (let i = 0; i <= MALLA; i++) {
    const x = (i / MALLA - 0.5) * LADO, z = (j / MALLA - 0.5) * LADO, k = j * (MALLA + 1) + i;
    let sw = 0, sy = 0, m = 1e9;
    for (let k = 0; k < N; k += 2) {
      const d2 = (p[k].x - x) ** 2 + (p[k].z - z) ** 2 + 0.5, w = 1 / (d2 * d2);
      sw += w; sy += w * p[k].y; if (d2 < m) m = d2;
    }
    const d = Math.sqrt(m), q = suave(hw + 7, hw + 50, d);
    if (def.mar === undefined) alto[k] = (sy / sw - 0.7) * (1 - q) + (colina(x, z) + sierra(x, z, d)) * q;
    else { // dunas de cresta afilada tierra adentro y playa que baja al mar
      const w = x * 0.021 + z * 0.034 + 1.3 * Math.sin(x * 0.013 - z * 0.008), cresta = 1 - Math.abs(Math.sin(w + 0.35 * Math.sin(w * 2))), tierra = suave(def.mar + 15, def.mar + 95, z), duna = 2 + tierra * (def.relieve * cresta ** 1.5 * (0.35 + 0.9 * ruido(x * 0.014, z * 0.014)) + suave(-40, 160, z) * 9 + sierra(x, z, d) * suave(0, 200, z + 60));
      alto[k] = ((sy / sw - 0.7) * (1 - q) + duna * q) * (1 - suave(def.mar + 12, def.mar - 34, z)) - 7 * suave(def.mar + 4, def.mar - 60, z);
    }
    dist[k] = d;
    for (const e of def.penones ?? []) { const u = Math.hypot((x - e.x) / e.rx, (z - e.z) / e.rz) + (ruido(x * 0.07, z * 0.07) - 0.5) * 0.5; alto[k] += e.h * suave(1, 0.38, u) * suave(hw + 9, hw + 20, d) * (0.72 + 0.5 * ruido(x * 0.13 + 5, z * 0.13)); }
  }
  const enMalla = (datos, x, z) => {
    const u = clamp((x / LADO + 0.5) * MALLA, 0, MALLA - 0.001), v = clamp((z / LADO + 0.5) * MALLA, 0, MALLA - 0.001);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (MALLA + 1) + i;
    return (datos[k] * (1 - a) + datos[k + 1] * a) * (1 - b) + (datos[k + MALLA + 1] * (1 - a) + datos[k + MALLA + 2] * a) * b;
  };

  // Los árboles cercanos chocan; los lejanos (sin r) solo visten la sierra.
  const rnd = azar(def.id.length * 977 + n), objetos = [], lejanos = [];
  for (let t = 0; t < 30000 && (objetos.length < def.arboles || lejanos.length < def.arboles * 2); t++) {
    const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * 480, x = Math.cos(a) * rr, z = Math.sin(a) * rr, d = enMalla(dist, x, z), y = enMalla(alto, x, z);
    if (d < hw + 7 || Math.abs(enMalla(alto, x + 4, z) - y) + Math.abs(enMalla(alto, x, z + 4) - y) > 5) continue;
    if ((def.agua !== undefined && y < def.agua + 0.5) || (def.mar !== undefined && z < def.mar + 62)) continue;
    if (locales.some((l) => [0, 0.25, 0.5, 0.75, 1].some((t) => { const k = (l.i0 + Math.round(t * l.n)) % N, v = l.lado * (hw + 8); return Math.hypot(p[k].x + Math.cos(rumbo[k]) * v - x, p[k].z - Math.sin(rumbo[k]) * v - z) < 11; }))) continue;
    if (casas.some((k) => Math.abs(k.x - x) < 12 && Math.abs(k.z - z) < 12)) continue;
    const o = { x, y, z, e: 0.75 + rnd() * 0.6, g: rnd() * 6.28 };
    if (d < 42) { if (objetos.length < def.arboles) objetos.push(o); } else if (lejanos.length < def.arboles * 2) lejanos.push(o);
  }

  // Hitos del pueblo: se les hace sitio quitando las casas y los árboles que estorban, y chocan como un bulto redondo.
  const hitos = (def.hitos ?? []).map((h) => {
    let { x, z } = h, d = 1e9, k = 0; if (h.cima) for (let a = -30; a <= 30; a += 3) for (let b = -30; b <= 30; b += 3) if (enMalla(alto, h.x + a, h.z + b) > enMalla(alto, x, z)) { x = h.x + a; z = h.z + b; }
    p.forEach((o, i) => { const q = Math.hypot(o.x - x, o.z - z); if (q < d) { d = q; k = i; } });
    const g = Math.atan2(p[k].x - x, p[k].z - z), yp = p[k].y, y = h.cima ? enMalla(alto, x, z) : enCasas(k) ? yp + 0.15 : Math.max(enMalla(alto, x, z), enMalla(alto, x + Math.sin(g) * h.r, z + Math.cos(g) * h.r)) + 0.1;
    return { ...h, x, z, y, yp, d, g, k };
  });
  const firmes = hitos.filter((h) => h.r && !h.cima), libre = (o, m) => !firmes.some((h) => Math.hypot(h.x - o.x, h.z - o.z) < h.r + m || (h.nombre && Math.hypot(h.x + Math.sin(h.g) * h.r - o.x, h.z + Math.cos(h.g) * h.r - o.z) < h.r + m - 1));
  for (const [l, m] of [[casas, 5], [objetos, 3], [lejanos, 3]]) l.splice(0, l.length, ...l.filter((o) => libre(o, m)));
  for (const h of firmes) if (h.tipo !== 'ovejas') objetos.push({ x: h.x, y: h.y, z: h.z, e: (h.r - 1) / 0.35, g: 0, hito: true });

  // Punto más cercano de la pista buscando solo alrededor del índice conocido.
  const cerca = (x, z, idx) => {
    let mejor = idx, m = 1e9;
    for (let k = -14; k <= 14; k++) { const i = (idx + k + N) % N, d = (p[i].x - x) ** 2 + (p[i].z - z) ** 2; if (d < m) { m = d; mejor = i; } }
    const r = rumbo[mejor], dx = x - p[mejor].x, dz = z - p[mejor].z;
    const s = dx * Math.sin(r) + dz * Math.cos(r), lat = dx * Math.cos(r) - dz * Math.sin(r);
    const o = p[(mejor + (s > 0 ? 1 : N - 1)) % N];
    const yPista = p[mejor].y + (o.y - p[mejor].y) * clamp(Math.abs(s) / paso, 0, 1);
    return { idx: mejor, s, lat, acera: acera(mejor, Math.abs(lat)), d: Math.max(Math.abs(lat), Math.sqrt(m) - paso), yPista };
  };
  // Misma sección que se dibuja: bordillo y acera en el pueblo, arcén y cuneta fuera. Así las ruedas nunca se hunden.
  const suelo = (x, z, c) => {
    const f = Math.abs(c.lat) - hw;
    if (c.acera) return c.yPista + 0.15 * clamp(f / 0.3, 0, 1);
    if (f < 0) return c.yPista;
    return Math.max(c.yPista + (f < 1.6 ? -0.045 * f : -0.072 - (f - 1.6) * 0.25), enMalla(alto, x, z));
  };
  return { def, p, N, paso, largo, rumbo, curvatura, hw, alto, dist, MALLA, LADO, objetos, lejanos, casas, hitos, tapado, locales, localEn, relativo, valla, enCasas, muros, enMalla, cerca, suelo };
}

// Muebles de cada local: [metros desde la entrada, metros desde la calzada, radio, ¿sale volando?]
const fila = (a0, a1, f, R, salto = 1.5) => { const l = []; for (let a = a0; a <= a1; a += salto) l.push([a, f, R, 0]); return l; };
export const MUEBLES = {
  venta: [[15.5, 9.6, 1.1, 1], [19.3, 9.6, 1.1, 1], [23.1, 9.6, 1.1, 1], [11, 5.6, 0.75, 1], [14, 5.6, 0.75, 1], [17, 5.6, 0.75, 1], ...fila(2, 12.2, 10, 1.05)],
  casa: [[14, 7.2, 1.3, 1], [20.6, 8.2, 0.7, 1], [9, 4.9, 0.5, 1], [19, 4.8, 0.5, 1], [7.6, 7.4, 0.7, 1], ...fila(2, 9, 11, 0.9), ...fila(19, 23, 10.9, 0.8), ...fila(13, 15, 11.5, 0.5)],
  mercado: [[9.5, 5.6, 1, 1], [14, 5.6, 1, 1], [18.5, 5.6, 1, 1], [7, 9, 1, 1], [11.7, 9, 1, 1], [16.3, 9, 1, 1], [21, 9, 1, 1], ...fila(2, 26, 11.6, 0.6)],
};
const G = 20;

export function crearMoto(c, mod) {
  const pega = mod.agarre * (c.def.pista === 'tierra' ? mod.tierra / mod.agarre : 1);
  const m = { x: 0, y: 0, z: 0, h: 0, vx: 0, vy: 0, vz: 0, idx: 0, avance: 0, suelo: true, fuera: false, incl: 0, cabeceo: 0, vel: 0, mod, pega, tirados: new Set(), tira: [], lateral: 0, impulso: 0, golpe: 0, caida: 0, rueda: 0, manillar: 0 };
  m.colocar = (metros) => {
    const i = ((Math.round(metros / c.paso) % c.N) + c.N) % c.N;
    Object.assign(m, { x: c.p[i].x, y: c.p[i].y, z: c.p[i].z, h: c.rumbo[i], vx: 0, vy: 0, vz: 0, idx: i, avance: metros, vel: 0, lateral: 0, suelo: true, impulso: 0, incl: 0, dentro: null, premio: false });
  };
  m.paso = (dt, e) => {
    const sh = Math.sin(m.h), ch = Math.cos(m.h);
    let vf = m.vx * sh + m.vz * ch, vl = m.vx * ch - m.vz * sh;
    const agarre = c.def.agarre * pega * (m.fuera ? 0.7 : 1);
    m.golpe = 0; m.caida = 0;
    let gir = 0;
    if (m.suelo) {
      const pisa = mod.tira * Math.min(1.1, 0.55 + 0.45 * agarre) * dt, aire = (vf / mod.punta) ** 2;
      if (!e.marcha) vf += e.gas === 1 ? pisa * Math.max(0, 1 - aire) : e.gas > 0 ? pisa * (e.gas ** 1.3 - aire) : 0;
      else {
        // A mano: la marcha decide cuánto empuja y hasta dónde llega. Con poco gas se mantiene una velocidad; sin gas, retiene el motor.
        const r = Math.max(0, vf) / (mod.punta * TOPES[e.marcha - 1]);
        if (e.gas > 0 && !e.corte && r < 1) vf += pisa * (e.gas ** 1.3 * empuje(r) - aire); else if (vf > 1) vf -= (1 + 5 * Math.min(1, r) * (8 - e.marcha) / 7) * dt;
        if (r > 1) vf -= Math.min(9, 4 + (r - 1) * 40) * dt;
      }
      if (e.freno) vf = vf > 0.5 ? Math.max(0, vf - 30 * (0.35 + 0.65 * agarre) * dt) : Math.max(-6, vf - 8 * dt);
      vf -= vf * (m.fuera ? 0.4 : 0.06) * dt;
      gir = e.giro * Math.min(2.5, (25 * agarre) / Math.max(Math.abs(vf), 5)) * clamp(vf / 5, -1, 1);
      vl *= Math.exp(-22 * dt); vf -= (vf * gir * gir * dt) / (13 * agarre);
    } else gir = e.giro * 0.6;
    if (m.impulso > 0) { vf += 11 * dt; m.impulso = Math.max(0, m.impulso - dt * 1.3); }
    // La moto va siempre hacia donde apunta: la velocidad gira con ella y no hay derrape.
    m.h += gir * dt; { const s1 = m.suelo ? Math.sin(m.h) : sh, c1 = m.suelo ? Math.cos(m.h) : ch; m.vx = vf * s1 + vl * c1; m.vz = vf * c1 - vl * s1; }
    m.x += m.vx * dt; m.z += m.vz * dt;

    for (const o of c.objetos) {
      const dx = m.x - o.x, dz = m.z - o.z, r = 0.35 * o.e + 0.45, d2 = dx * dx + dz * dz;
      if (d2 < r * r) {
        const d = Math.sqrt(d2) || 1, nx = dx / d, nz = dz / d, vn = m.vx * nx + m.vz * nz;
        m.x = o.x + nx * r; m.z = o.z + nz * r;
        if (vn < 0) { m.golpe = -vn; m.vx = (m.vx - 1.4 * vn * nx) * 0.6; m.vz = (m.vz - 1.4 * vn * nz) * 0.6; }
      }
    }

    let q = c.cerca(m.x, m.z, m.idx);
    const lado = Math.sign(q.lat) || 1, f = Math.abs(q.lat) - c.hw, r0 = c.rumbo[q.idx];
    const choca = (nx, nz, hondo) => {
      const vn = m.vx * nx + m.vz * nz; m.x += nx * hondo; m.z += nz * hondo;
      if (vn < 0) { m.golpe = Math.max(m.golpe, -vn); const k = Math.max(0.5, 1 + vn * 0.035) * (1 - 0.5 * dt); m.vx = (m.vx - 1.25 * vn * nx) * k; m.vz = (m.vz - 1.25 * vn * nz) * k; }
    };
    const fx = lado * Math.cos(r0), fz = -lado * Math.sin(r0), tx = Math.sin(r0), tz = Math.cos(r0), local = c.localEn(q.idx, lado);
    if (local && f < 12) {
      const a = c.relativo(local, q.idx, q.s), puerta = local.puertas.findIndex(([u, v]) => a > u + 0.3 && a < v - 0.3);
      if (f > 2.5 && f < 3.7 && puerta < 0) m.dentro ? choca(fx, fz, 3.7 - f) : choca(-fx, -fz, f - 2.5);
      else if (f >= 3.7 && !m.dentro) { m.dentro = local; m.entrada = puerta; }
      else if (f <= 2.5 && m.dentro) { if (puerta >= 0 && puerta !== m.entrada) { m.premio = true; m.impulso = 1; } m.dentro = null; }
      if (m.dentro) {
        if (f > 11.2) choca(-fx, -fz, f - 11.2);
        if (a < 0.7) choca(tx, tz, 0.7 - a); if (a > local.largo - 0.7) choca(-tx, -tz, a - local.largo + 0.7);
        MUEBLES[local.tipo].forEach(([s, h, R, vuela], k) => {
          const ds = a - s, df = f - h, d = Math.hypot(ds, df), id = local.k * 100 + k; if (d > R + 0.4 || d < 0.01 || m.tirados.has(id)) return;
          if (vuela) { m.tirados.add(id); m.tira.push({ local, k, vx: m.vx, vz: m.vz }); m.vx *= 0.9; m.vz *= 0.9; } else choca((tx * ds + fx * df) / d, (tz * ds + fz * df) / d, R + 0.4 - d);
        });
      }
      q = c.cerca(m.x, m.z, m.idx);
    } else {
      m.dentro = null; const pasa = f + c.hw - c.muros[lado > 0 ? 1 : 0][q.idx];
      if (pasa > 0 && pasa < 2.5) { choca(-fx, -fz, pasa); q = c.cerca(m.x, m.z, m.idx); }
    }
    m.idx = q.idx;
    const vueltas = Math.round((m.avance - q.idx * c.paso) / c.largo);
    m.avance = vueltas * c.largo + q.idx * c.paso + q.s;
    m.fuera = q.d > c.hw + 0.8 && !q.acera; m.lejos = q.d > c.hw + 32; m.lat = q.lat;

    const ySuelo = c.suelo(m.x, m.z, q);
    if (m.suelo) {
      const sube = (ySuelo - m.y) / dt;
      if (sube < m.vy - G * dt - 1.6 && vf > 14) { m.suelo = false; m.vy -= G * dt; m.y += m.vy * dt; }
      else { m.vy = clamp(sube, -25, q.acera || Math.abs(q.lat) > c.hw ? 1 : 14); m.y = ySuelo; }
    } else {
      m.vy -= G * dt; m.y += m.vy * dt;
      if (m.y <= ySuelo) { m.caida = -m.vy; m.y = ySuelo; m.suelo = true; } // conserva la caída: así no rebota cuesta abajo
    }
    m.vel = Math.hypot(m.vx, m.vz); m.lateral = vl; m.rueda += vf * dt / 0.26;
    const k = 1 - Math.exp(-9 * dt);
    m.incl += (clamp(-gir * vf / 26, -0.85, 0.85) - m.incl) * k;
    m.cabeceo += ((m.suelo ? clamp(-m.vy / Math.max(vf, 8), -0.5, 0.5) : 0.12) - e.gas * 0.03 * (vf < 15 ? 2 : 1) - m.cabeceo) * k;
    m.manillar += (e.giro * 0.35 / (1 + vf * 0.05) - m.manillar) * k;
  };
  return m;
}

// Conduce sola: se usa en el fondo del menú y en las pruebas.
export function piloto(c, m) {
  const i = (metros) => (m.idx + Math.round(metros / c.paso)) % c.N;
  const o = c.p[i(7 + m.vel * 0.42)];
  const dif = giro(Math.atan2(o.x - m.x, o.z - m.z) - m.h);
  let limite = 99;
  for (let d = 0; d < m.vel * 2 + 10; d += 4) {
    const v = Math.sqrt((18 * c.def.agarre * m.pega) / Math.max(Math.abs(c.curvatura[i(d)]), 0.002));
    limite = Math.min(limite, Math.sqrt(v * v + 2 * 13 * c.def.agarre * m.pega * d));
  }
  return { gas: m.vel < limite ? 1 : 0, freno: m.vel > limite + 1.5, giro: clamp(dif * 3.2, -1, 1) };
}
