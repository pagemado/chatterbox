// Circuito y física. Sin nada de pantalla: se puede ejecutar también en Node.
import { CatmullRomCurve3, Vector3 } from 'three';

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
  const n = def.radios.length;
  const curva = new CatmullRomCurve3(def.radios.map((r, i) => {
    const a = (i / n) * Math.PI * 2;
    return new Vector3(Math.cos(a) * r * 1.15, def.alturas[i], Math.sin(a) * r);
  }), true, 'centripetal');
  const N = 700;
  const p = curva.getSpacedPoints(N).slice(0, N);
  const largo = curva.getLength(), paso = largo / N;
  // Saltos: rampa larga de subida y caída corta.
  for (const f of def.saltos ?? []) {
    const i0 = Math.round(f * N), sube = Math.round(16 / paso), baja = Math.round(5 / paso);
    for (let k = 0; k <= sube + baja; k++) p[(i0 + k) % N].y += 1.9 * (k <= sube ? (k / sube) ** 1.5 : 1 - (k - sube) / baja);
  }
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
  const locales = (def.locales ?? []).map((l) => { const n = Math.round(28 / paso); return { ...l, i0: Math.round(l.en * N), n, largo: n * paso, puertas: [[1, 5], [n - 5, n - 1]] }; });
  const relativo = (l, idx, s = 0) => { let k = idx - l.i0; if (k < -N / 2) k += N; if (k > N / 2) k -= N; return k * paso + s; };
  const localEn = (idx, lado) => locales.find((l) => { const k = relativo(l, idx); return l.lado === lado && k > -1 && k < l.largo + 1; });
  const acera = (i, d) => enCasas(i) && d < hw + 12.6;

  const casas = [], rc = azar(31);
  for (const [a, b] of def.casas ?? []) for (const lado of [1, -1]) for (let m = a * largo + 5; m < b * largo - 5;) {
    const w = 7.5 + rc() * 3, i = Math.round((m + w / 2) / paso) % N, r = rumbo[i], lat = lado * (hw + 3 + 4.5);
    if (locales.some((l) => l.lado === lado && m + w + 0.4 > l.i0 * paso && m < l.i0 * paso + l.largo)) { m += 0.8; continue; }
    casas.push({ x: p[i].x + Math.cos(r) * lat, y: p[i].y, z: p[i].z - Math.sin(r) * lat, w: w + 0.5, pisos: rc() > 0.45 ? 2 : 1, g: Math.atan2(-lado * Math.cos(r), lado * Math.sin(r)), v: rc() });
    m += w; if (rc() > 0.86) m += 3;
  }

  // Terreno: colinas que se funden con la pista al acercarse y sierra caliza alrededor.
  const alto = new Float32Array((MALLA + 1) ** 2), dist = new Float32Array((MALLA + 1) ** 2);
  const colina = (x, z) => def.relieve * (0.5 * Math.sin(x * 0.021 + 1) * Math.cos(z * 0.018) + 0.3 * Math.sin(x * 0.043 - z * 0.037) + 0.15 * Math.cos(z * 0.09 + x * 0.05));
  const ruido = (x, z) => { const i = Math.floor(x), j = Math.floor(z), h = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7 + n) * 43758.5453; return q - Math.floor(q); }, u = suave(0, 1, x - i), v = suave(0, 1, z - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  const sierra = (x, z, r) => { let s = 0, a = 0.55, f = 0.009; for (let o = 0; o < 5; o++) { s += a * (1 - Math.abs(2 * ruido(x * f + o * 9, z * f) - 1)); a *= 0.48; f *= 2.1; } return def.sierra * s * s * suave(245, 440, r + 45 * Math.sin(Math.atan2(z, x) * 3 + n)); };
  for (let j = 0; j <= MALLA; j++) for (let i = 0; i <= MALLA; i++) {
    const x = (i / MALLA - 0.5) * LADO, z = (j / MALLA - 0.5) * LADO, r = Math.hypot(x, z), k = j * (MALLA + 1) + i;
    if (r > 300) { alto[k] = colina(x, z) + sierra(x, z, r); dist[k] = 999; continue; }
    let sw = 0, sy = 0, m = 1e9;
    for (let k = 0; k < N; k += 2) {
      const d2 = (p[k].x - x) ** 2 + (p[k].z - z) ** 2 + 0.5, w = 1 / (d2 * d2);
      sw += w; sy += w * p[k].y; if (d2 < m) m = d2;
    }
    const d = Math.sqrt(m), q = suave(hw + 7, hw + 50, d);
    alto[k] = (sy / sw - 0.7) * (1 - q) + (colina(x, z) + sierra(x, z, r)) * q; dist[k] = d;
  }
  const enMalla = (datos, x, z) => {
    const u = clamp((x / LADO + 0.5) * MALLA, 0, MALLA - 0.001), v = clamp((z / LADO + 0.5) * MALLA, 0, MALLA - 0.001);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (MALLA + 1) + i;
    return (datos[k] * (1 - a) + datos[k + 1] * a) * (1 - b) + (datos[k + MALLA + 1] * (1 - a) + datos[k + MALLA + 2] * a) * b;
  };

  // Los árboles cercanos chocan; los lejanos (sin r) solo visten la sierra.
  const rnd = azar(def.id.length * 977 + n), objetos = [], lejanos = [];
  for (let t = 0; t < 30000 && (objetos.length < def.arboles || lejanos.length < def.arboles * 2); t++) {
    const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * 430, x = Math.cos(a) * rr, z = Math.sin(a) * rr, d = enMalla(dist, x, z), y = enMalla(alto, x, z);
    if (d < hw + 7 || Math.abs(enMalla(alto, x + 4, z) - y) + Math.abs(enMalla(alto, x, z + 4) - y) > 5) continue;
    if (def.agua !== undefined && y < def.agua + 0.5) continue;
    if (locales.some((l) => [0, 0.25, 0.5, 0.75, 1].some((t) => { const k = (l.i0 + Math.round(t * l.n)) % N, v = l.lado * (hw + 8); return Math.hypot(p[k].x + Math.cos(rumbo[k]) * v - x, p[k].z - Math.sin(rumbo[k]) * v - z) < 11; }))) continue;
    if (casas.some((k) => Math.abs(k.x - x) < 12 && Math.abs(k.z - z) < 12)) continue;
    const o = { x, y, z, e: 0.75 + rnd() * 0.6, g: rnd() * 6.28 };
    if (d < 42) { if (objetos.length < def.arboles) objetos.push(o); } else if (lejanos.length < def.arboles * 2) lejanos.push(o);
  }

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
  return { def, p, N, paso, largo, rumbo, curvatura, hw, alto, dist, MALLA, LADO, objetos, lejanos, casas, locales, localEn, relativo, valla, enCasas, muros, enMalla, cerca, suelo };
}

// Muebles de cada venta: [metros desde la entrada, metros desde la calzada, radio]
export const MESAS = [[15.5, 9.6, 1.25], [19.3, 9.6, 1.25], [23.1, 9.6, 1.25], [11.2, 4.9, 0.9], [14, 4.9, 0.9], [16.8, 4.9, 0.9], ...[2, 3.5, 5, 6.5, 8, 9.5, 11, 12.2].map((s) => [s, 10, 1.05])];
const G = 20, V_MAX = 47;

export function crearMoto(c) {
  const m = { x: 0, y: 0, z: 0, h: 0, vx: 0, vy: 0, vz: 0, idx: 0, avance: 0, suelo: true, fuera: false, incl: 0, cabeceo: 0, vel: 0, lateral: 0, carga: 0, impulso: 0, golpe: 0, caida: 0, rueda: 0, manillar: 0 };
  m.colocar = (metros) => {
    const i = ((Math.round(metros / c.paso) % c.N) + c.N) % c.N;
    Object.assign(m, { x: c.p[i].x, y: c.p[i].y, z: c.p[i].z, h: c.rumbo[i], vx: 0, vy: 0, vz: 0, idx: i, avance: metros, vel: 0, lateral: 0, suelo: true, carga: 0, impulso: 0, incl: 0, dentro: null, premio: false });
  };
  m.paso = (dt, e) => {
    const sh = Math.sin(m.h), ch = Math.cos(m.h);
    let vf = m.vx * sh + m.vz * ch, vl = m.vx * ch - m.vz * sh;
    const agarre = c.def.agarre * (m.fuera ? 0.7 : 1);
    m.golpe = 0; m.caida = 0;
    let gir = 0;
    if (m.suelo) {
      vf += e.gas * 17 * Math.max(0, 1 - (vf / V_MAX) ** 2) * (0.55 + 0.45 * agarre) * dt;
      if (e.freno) vf = vf > 0.5 ? Math.max(0, vf - 30 * (0.35 + 0.65 * agarre) * dt) : Math.max(-6, vf - 8 * dt);
      vf -= vf * (m.fuera ? 0.75 : 0.06) * dt;
      const derrapa = e.derrape && Math.abs(vf) > 9;
      gir = e.giro * Math.min(2.5, (25 * agarre) / Math.max(Math.abs(vf), 5)) * (derrapa ? 1.55 : 1) * clamp(vf / 5, -1, 1);
      if (derrapa) {
        vf -= Math.min(Math.abs(vl), 12) * 0.55 * dt;
        if (Math.abs(vl) > 2.5) m.carga = Math.min(1, m.carga + dt * 0.9);
      } else { if (m.carga > 0.35) m.impulso = m.carga; m.carga = 0; }
      vl *= Math.exp(-(derrapa ? 1.9 : 8 * agarre) * dt);
    } else gir = e.giro * 0.6;
    if (m.impulso > 0) { vf += 11 * dt; m.impulso = Math.max(0, m.impulso - dt * 1.3); }
    m.vx = vf * sh + vl * ch; m.vz = vf * ch - vl * sh;
    m.h += gir * dt;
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
      const a = c.relativo(local, q.idx, q.s), puerta = local.puertas.findIndex(([u, v]) => a > u * c.paso + 0.3 && a < v * c.paso - 0.3);
      if (f > 2.5 && f < 3.7 && puerta < 0) m.dentro ? choca(fx, fz, 3.7 - f) : choca(-fx, -fz, f - 2.5);
      else if (f >= 3.7 && !m.dentro) { m.dentro = local; m.entrada = puerta; }
      else if (f <= 2.5 && m.dentro) { if (puerta >= 0 && puerta !== m.entrada) { m.premio = true; m.impulso = 1; } m.dentro = null; }
      if (m.dentro) {
        if (f > 11.2) choca(-fx, -fz, f - 11.2);
        if (a < 0.7) choca(tx, tz, 0.7 - a); if (a > local.largo - 0.7) choca(-tx, -tz, a - local.largo + 0.7);
        for (const [s, h, R] of MESAS) { const ds = a - s, df = f - h, d = Math.hypot(ds, df); if (d < R + 0.4 && d > 0.01) choca((tx * ds + fx * df) / d, (tz * ds + fz * df) / d, R + 0.4 - d); }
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
      if (sube < m.vy - G * dt - 0.9 && vf > 14) { m.suelo = false; m.vy -= G * dt; m.y += m.vy * dt; }
      else { m.vy = clamp(sube, -25, q.acera || Math.abs(q.lat) > c.hw ? 1 : 14); m.y = ySuelo; }
    } else {
      m.vy -= G * dt; m.y += m.vy * dt;
      if (m.y <= ySuelo) { m.caida = -m.vy; m.y = ySuelo; m.vy = 0; m.suelo = true; }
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
    const v = Math.sqrt((17 * c.def.agarre) / Math.max(Math.abs(c.curvatura[i(d)]), 0.002));
    limite = Math.min(limite, Math.sqrt(v * v + 2 * 13 * c.def.agarre * d));
  }
  return { gas: m.vel < limite ? 1 : 0, freno: m.vel > limite + 1.5, giro: clamp(dif * 3.2, -1, 1), derrape: false };
}
