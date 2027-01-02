// Quien pilota: un cuerpo con esqueleto que se agarra al manillar, pisa las estriberas y se mueve con la moto.
// Cada moto pone las medidas (asiento, manos, pies) y el estilo de ropa: calle, campo (con casco de visera y gafas) o circuito.
import * as T from 'three';
import { lienzo, relieve } from './texturas.js';
import { prenda, mono, letras } from './pintura.js';
import { tripa, plastico } from './moto3d.js';
import { cabeza } from './ropa.js';

const V = (a) => new T.Vector3(...a), paso = T.MathUtils.smoothstep, lim = T.MathUtils.clamp;
const BRAZO = 0.285, ANTE = 0.265, MUSLO = 0.425, PIERNA = 0.415;

// Codo o rodilla: el punto que deja los dos huesos con su largo, doblando hacia donde apunta «polo».
const eje = new T.Vector3(), orto = new T.Vector3();
function articula(a, c, l1, l2, polo, sale) {
  eje.subVectors(c, a); const d = lim(eje.length(), 0.08, (l1 + l2) * 0.998); eje.normalize();
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d); orto.copy(polo).addScaledVector(eje, -polo.dot(eje)).normalize();
  return sale.copy(a).addScaledVector(eje, k).addScaledVector(orto, Math.sqrt(Math.max(0, l1 * l1 - k * k)));
}

// Superficie del casco. az: 0 delante; el: altura del ángulo. campo: mentonera larga de moto de tierra.
function punto(az, el, campo, e = 1) {
  const ce = Math.cos(el), x = Math.sin(az) * ce, y = Math.sin(el), z = Math.cos(az) * ce, f = Math.max(0, z);
  let X = x * 0.131, Y = y * 0.152, Z = z * (z > 0 ? 0.156 : 0.166);
  const baja = paso(-y, 0.02, 0.62), menton = baja * f ** 1.6; Z += menton * (campo ? 0.088 : 0.034); X *= 1 - menton * (campo ? 0.34 : 0.12) - 0.07 * paso(-y, 0.45, 0.9); Y = Math.max(Y - menton * 0.012, -0.128 - 0.02 * f);
  const s = 1 + 0.018 * Math.exp(-(((y - 0.3) / 0.1) ** 2)) * paso(-z, -0.5, 0.4); return [X * s * e, Y * e, Z * s * e];
}
function cascara(campo, e = 1, a0 = -Math.PI, a1 = Math.PI, e0 = -Math.PI / 2, e1 = Math.PI / 2, n = 44, m = 30, redondo = 0) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / m, q = (2 * u - 1), cierra = redondo ? 1 - redondo * Math.abs(q) ** 5 : 1, c = (e0 + e1) / 2, az = a0 + (a1 - a0) * u, el = c + (e0 + (e1 - e0) * v - c) * cierra; pos.push(...punto(az, el, campo, e)); uv.push(az / 6.2832 + 0.5, el / Math.PI + 0.5); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (!redondo) { const N = g.attributes.normal; for (let j = 0; j <= m; j++) { const a = j * (n + 1), b = a + n, v = new T.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); for (const k of [a, b]) N.setXYZ(k, v.x, v.y, v.z); } } return g;
}
const dibujoCasco = (F, campo) => lienzo(1024, 512, (g) => {
  const X = (a) => (a / 360 + 0.5) * 1024, Y = (e) => (0.5 - e / 180) * 512, z = (p, c) => { g.fillStyle = c; for (const s of [1, -1]) { g.beginPath(); for (const [a, e] of p) g.lineTo(X(a * s), Y(e)); g.closePath(); g.fill(); } };
  const osc = F.cascoOscuro ?? '#16191b', cla = F.cascoClaro ?? '#f1efe8'; g.fillStyle = F.casco; g.fillRect(0, 0, 1024, 512);
  const ban = F.banda2 ?? F.banda; z([[0, 78], [40, 64], [95, 40], [180, 26], [180, 12], [100, 24], [52, 44], [0, 54]], ban); z([[30, 48], [100, 20], [180, 6], [180, 0], [100, 12], [40, 38]], osc);
  z([[62, 10], [110, 6], [180, -14], [180, -90], [0, -90], [0, -52], [40, -40], [70, -22]], osc); z([[70, -14], [118, -4], [165, -18], [120, -30], [88, -40]], ban); z([[76, -10], [120, 0], [180, -11], [180, -15], [120, -6]], cla); z([[0, -36], [30, -32], [44, -40], [20, -50], [0, -52]], campo ? ban : cla);
  for (const s of [1, -1]) letras(g, 'RASANTE', X(98 * s), Y(33), 30, cla, osc, s * 0.16); for (const x of [0, 1024]) letras(g, F.dorsal ?? '7', x, Y(-2), 54, cla, osc);
});

// k: herramientas del modelo. F: medidas y colores. eje: punto y altura sobre los que gira el manillar.
export function crearPiloto(k, F, giroM) {
  const { aire, m, lacado, negro } = k, estilo = F.estilo, campo = estilo === 'campo', circuito = estilo === 'circuito', viste = F.viste ?? estilo, deCampo = viste === 'campo', deCuero = viste === 'circuito', tc = F.tipoCasco ?? estilo, cCampo = tc === 'campo', jet = tc === 'jet', g = new T.Group(), piezas = new Map();
  const tela = (c, r = 0.85) => m(c, { roughness: r, normalMap: relieve, normalScale: new T.Vector2(0.4, 0.4) });
  const ch = aire || prenda(F.dibujo ?? mono(F.banda, F.ropaOscura ?? '#1b1e20', F.claro ?? '#eceded', F.dorsal), F.chaqueta, F.cadera, F.hombro, { roughness: deCuero || F.brilla ? 0.4 : 0.72 }), pi = m(F.piel ?? '#d9a07a', { roughness: 0.62 }), pa = deCuero ? m(F.pantalon, { roughness: 0.42 }) : tela(F.pantalon, 0.94), ba = m(F.banda, { roughness: 0.6 }), gu = F.sinGuantes ? pi : m(F.guante ?? '#1a1c1e', { roughness: 0.75 }), pr = m('#202326', { roughness: 0.5 }), bo = m(F.bota ?? '#1b1d1f', { roughness: 0.55 }), suela = m('#0f1011', { roughness: 0.95 });
  const pintado = lacado('#ffffff', 0.05), espejo = m(F.lente ?? '#10151a', { roughness: 0.04, metalness: 0.85, envMapIntensity: 1.8 }); if (!aire) pintado.map = dibujoCasco(F, cCampo);

  // Huesos: todos cuelgan del grupo y se colocan uno a uno en cada fotograma.
  const H = {}, huesos = []; for (const n of ['fijo', 'cadera', 'torso', 'cabeza', 'brazo1', 'ante1', 'mano1', 'muslo1', 'pierna1', 'pie1', 'brazo-1', 'ante-1', 'mano-1', 'muslo-1', 'pierna-1', 'pie-1']) { const b = new T.Bone(); b.matrixAutoUpdate = false; H[n] = huesos.length; huesos.push(b); g.add(b); }
  // peso: nombre de hueso, o [hueso, hueso, dónde empieza, dónde acaba la mezcla] a lo largo de la pieza.
  const pon = (geo, mt, peso, M) => {
    if (M) geo.applyMatrix4(M); const uv = geo.attributes.uv, n = geo.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), P = typeof peso === 'string' ? null : peso;
    for (let i = 0; i < n; i++) { if (!P) { si[i * 4] = H[peso]; sw[i * 4] = 1; continue; } const q = paso(lim((uv.getY(i) * (P[4] + 6) - 3) / P[4], 0, 1), P[2], P[3]); si[i * 4] = H[P[0]]; si[i * 4 + 1] = H[P[1]]; sw[i * 4] = 1 - q; sw[i * 4 + 1] = q; }
    geo.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); if (geo.index) geo = geo.toNonIndexed(); if (!piezas.has(mt)) piezas.set(mt, []); piezas.get(mt).push(geo);
  };
  const mueve = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s)), caja = (a, b, c) => new T.BoxGeometry(a, b, c);

  // Postura de partida
  const ca = V([0, ...F.cadera]), ho = V([0, ...F.hombro]), tr = new T.Vector3().subVectors(ho, ca), largoT = tr.length(); tr.normalize(); const atras = new T.Vector3(0, tr.z, -tr.y), incl0 = Math.atan2(tr.z, tr.y);
  const T_ = (t, b = 0, x = 0) => [x, ca.y + tr.y * t * largoT + atras.y * b, ca.z + tr.z * t * largoT + atras.z * b];
  const cuello = V(T_(1.16, -0.015)), nuca = [0, cuello.y + 0.1, cuello.z + 0.035 + Math.max(0, incl0) * 0.03], lado = (s) => ({ hombro: V(F.aPie || F.blanda ? T_(0.86, 0.005, s * 0.152) : T_(0.93, 0.005, s * 0.172)), muneca: V([s * F.mano[0], F.mano[1] + 0.028, F.mano[2] - 0.085]), ing: V([s * 0.088, ca.y - 0.035, ca.z + 0.02]), tobillo: V([s * F.pie[0], F.pie[1] + 0.085, F.pie[2] - 0.045]), poloB: V([s * (circuito ? 0.55 : 0.8), circuito ? -0.55 : -0.5, -0.35]), poloP: V([s * (F.abre ?? 0.22), 0.45, 1]) });
  const L = { 1: lado(1), '-1': lado(-1) }; for (const s of [1, -1]) { const q = L[s]; q.codo = articula(q.hombro, q.muneca, BRAZO, ANTE, q.poloB, new T.Vector3()); q.rodilla = articula(q.ing, q.tobillo, MUSLO, PIERNA, q.poloP, new T.Vector3()); }

  // Torso y cadera: hombros marcados, cintura, cuello y cinturón
  const arco = circuito ? 0.05 : 0.02;
  pon(tripa([[...T_(-0.08), 0.152, 0.116], [...T_(0.16, 0.004), 0.145, 0.112], [...T_(0.42, arco), 0.158, 0.12], [...T_(0.7, arco * 1.1), 0.186, 0.128], ...(F.aPie || F.blanda ? [[...T_(0.88, arco * 0.5), 0.188, 0.11], [...T_(0.97, arco * 0.3), 0.152, 0.098], [...T_(1.04, 0), 0.088, 0.078]] : [[...T_(0.9, arco * 0.5), 0.178, 0.108], [...T_(1.02, 0), 0.098, 0.082]]), [...T_(1.1, -0.01), 0.066, 0.066]], 30, 34), ch, ['cadera', 'torso', 0.02, 0.3, 34]);
  pon(tripa([[...T_(-0.2, 0.02), 0.15, 0.125], [...T_(-0.06, 0.006), 0.161, 0.126], [...T_(0.05), 0.15, 0.117]], 26, 9), pa, 'cadera'); pon(tripa([[...T_(-0.015), 0.161, 0.126], [...T_(0.05), 0.154, 0.121]], 26, 3), pr, 'cadera'); if (F.falda) pon(tripa([[...T_(0.26), 0.16, 0.124], [...T_(0.1), 0.168, 0.133], [...T_(0.01), 0.174, 0.14]], 26, 8), ch, 'cadera');
  pon(tripa([[...T_(1.05, -0.006), 0.07, 0.068], [...T_(1.17, -0.012), 0.062, 0.062]], 18, 4), F.cabeza ? pi : pr, 'torso');
  if (F.capucha) pon(tripa([[...T_(1.06, 0.07), 0.1, 0.05], [...T_(0.97, 0.125), 0.115, 0.045], [...T_(0.84, 0.14), 0.07, 0.025]], 18, 10), ch, 'torso');
  if (deCuero) pon(tripa([[...T_(0.74, 0.11), 0.055, 0.03], [...T_(0.92, 0.125), 0.072, 0.052], [...T_(1.1, 0.1), 0.055, 0.03]], 16, 12), ch, 'torso');
  if (F.mochila ?? deCampo) { // mochila de agua con su tubo y collarín
    pon(tripa([[...T_(0.3, 0.14), 0.095, 0.03], [...T_(0.5, 0.165), 0.115, 0.055], [...T_(0.78, 0.155), 0.11, 0.05], [...T_(0.95, 0.125), 0.07, 0.022]], 20, 14), pr, 'torso'); pon(caja(0.12, 0.12, 0.012), ba, 'torso', mueve(...T_(0.62, 0.222), -Math.PI / 2 + incl0 + 1.57));
    for (const s of [1, -1]) pon(tripa([[...T_(0.97, 0.06, s * 0.09), 0.02, 0.008], [...T_(0.98, -0.045, s * 0.095), 0.021, 0.008], [...T_(0.78, -0.118, s * 0.098), 0.021, 0.008], [...T_(0.5, -0.1, s * 0.125), 0.018, 0.008]], 8, 16), pr, 'torso');
    if (deCampo) pon(new T.TorusGeometry(0.098, 0.022, 10, 28).rotateX(Math.PI / 2), ba, 'torso', mueve(...T_(1.1, 0), incl0 + 0.1));
  }

  for (const s of [1, -1]) {
    const q = L[s], a = (A, B, t, d = [0, 0, 0]) => [A.x + (B.x - A.x) * t + d[0], A.y + (B.y - A.y) * t + d[1], A.z + (B.z - A.z) * t + d[2]];
    // Brazo entero de una pieza que dobla por el codo, con hombrera y puño
    pon(tripa([[...a(q.hombro, q.codo, F.aPie || F.blanda ? 0.02 : -0.1), F.aPie || F.blanda ? 0.05 : 0.066, F.aPie || F.blanda ? 0.056 : 0.07], [...a(q.hombro, q.codo, 0.45), 0.06, 0.064], [...q.codo.toArray(), 0.05, 0.053], [...a(q.codo, q.muneca, 0.42), 0.05, 0.05], [...a(q.codo, q.muneca, 0.96), 0.034, 0.036]].map((p) => (F.corta ? [p[0], p[1], p[2], p[3] * 0.84, p[4] * 0.84] : p)), 18, 28), F.corta ? pi : ch, ['brazo' + s, 'ante' + s, 0.38, 0.62, 28]);
    if (F.corta) pon(tripa([[...a(q.hombro, q.codo, F.aPie || F.blanda ? 0.03 : -0.1), F.aPie || F.blanda ? 0.055 : 0.068, F.aPie || F.blanda ? 0.06 : 0.072], [...a(q.hombro, q.codo, 0.3), 0.068, 0.072], [...a(q.hombro, q.codo, 0.62), 0.067, 0.07]], 18, 8), ch, 'brazo' + s);
    pon(new T.SphereGeometry(F.aPie || F.blanda ? 0.055 : 0.075, 18, 12), ch, 'brazo' + s, mueve(...a(q.hombro, q.codo, 0.02))); if (!F.blanda) pon(tripa([[...a(q.hombro, q.codo, F.aPie ? 0.06 : -0.16, [s * 0.016, 0.03, 0]), 0.045, 0.014], [...a(q.hombro, q.codo, 0.22, [s * 0.035, 0.022, 0]), 0.055, 0.02], [...a(q.hombro, q.codo, 0.5, [s * 0.03, 0.014, 0]), 0.035, 0.01]], 12, 9), deCuero ? ba : pr, 'brazo' + s);
    if (!F.blanda) { const c = new T.Vector3().subVectors(q.codo, new T.Vector3().addVectors(q.hombro, q.muneca).multiplyScalar(0.5)).normalize().multiplyScalar(0.036), d = c.toArray(); pon(tripa([[...a(q.codo, q.muneca, -0.06, d), 0.034, 0.018], [...a(q.codo, q.muneca, 0.12, d), 0.038, 0.022], [...a(q.codo, q.muneca, 0.4, d.map((v) => v * 0.7)), 0.024, 0.01]], 12, 9), pr, 'ante' + s); }
    // Guante: muñequera, dorso con protección y cuatro dedos cerrados sobre el puño, uno de ellos en la maneta
    const [hx, hy, hz] = F.mano, mano = 'mano' + s; pon(tripa([[...a(q.codo, q.muneca, 0.72), 0.046, 0.045], [...a(q.codo, q.muneca, 0.98), 0.039, 0.037]].map((p) => (F.sinGuantes ? [p[0], p[1], p[2], p[3] * 0.7, p[4] * 0.7] : p)), 16, 5), gu, 'ante' + s);
    pon(tripa([[q.muneca.x, q.muneca.y, q.muneca.z - 0.015, 0.035, 0.029], [s * hx, hy + 0.034, hz - 0.045, 0.043, 0.026], [s * hx, hy + 0.031, hz - 0.002, 0.043, 0.017]], 16, 9), gu, mano); pon(tripa([[s * hx, hy + 0.055, hz - 0.055, 0.026, 0.009], [s * hx, hy + 0.052, hz - 0.012, 0.034, 0.012]], 12, 6), F.sinGuantes ? pi : deCuero || deCampo ? ba : pr, mano);
    for (let i = 0; i < 4; i++) { const x = s * (hx - 0.032 + i * 0.0215), lev = i === 1 ? 0.03 : 0; pon(tripa([[x, hy + 0.032, hz - 0.008, 0.0105, 0.0115], [x, hy + 0.02, hz + 0.027 + lev, 0.0105, 0.011], [x, hy - 0.008, hz + 0.029 + lev * 1.2, 0.0095, 0.01], [x, hy - 0.025, hz + 0.008 + lev * 1.4, 0.0085, 0.009]], 8, 9), gu, mano); }
    pon(tripa([[s * (hx - 0.042), hy + 0.018, hz - 0.045, 0.014, 0.014], [s * (hx - 0.05), hy - 0.008, hz - 0.022, 0.012, 0.012], [s * (hx - 0.04), hy - 0.024, hz + 0.004, 0.01, 0.01]], 9, 7), gu, mano);
    // Pierna entera, rodillera y bota
    pon(tripa([[...a(q.ing, q.rodilla, -0.06), 0.088, 0.096], [...a(q.ing, q.rodilla, 0.45, [s * 0.004, 0.004, 0]), 0.08, 0.084], [...a(q.rodilla, q.rodilla, 0), 0.06, 0.064], [...a(q.rodilla, q.tobillo, 0.35, [0, 0, -0.016]), 0.062, 0.066], [...a(q.rodilla, q.tobillo, 1), 0.043, 0.047]], 20, 30), pa, ['muslo' + s, 'pierna' + s, 0.4, 0.6, 30]);
    if (!F.blanda) { const fr = new T.Vector3().subVectors(q.rodilla, new T.Vector3().addVectors(q.ing, q.tobillo).multiplyScalar(0.5)).normalize().multiplyScalar(0.05).toArray(); pon(tripa([[...a(q.rodilla, q.tobillo, -0.08, fr), 0.038, 0.014], [...a(q.rodilla, q.tobillo, 0.08, fr), 0.047, 0.022], [...a(q.rodilla, q.tobillo, 0.3, fr.map((v) => v * 0.9)), 0.034, 0.012]], 14, 10), deCuero ? pr : deCampo ? ba : pr, 'pierna' + s); }
    if (deCuero) pon(tripa([[...a(q.rodilla, q.tobillo, -0.12, [s * 0.05, 0.015, 0]), 0.03, 0.012], [...a(q.rodilla, q.tobillo, 0.16, [s * 0.056, 0, 0]), 0.036, 0.02]], 12, 8), ba, 'pierna' + s);
    const [px, py, pz] = F.pie, x = s * px, baja = F.zapatilla, alta = baja ? 0.94 : F.calle || viste === 'calle' ? 0.72 : 0.46; if (!baja) pon(tripa([[...a(q.rodilla, q.tobillo, alta, [0, 0, -0.008]), 0.073, 0.078], [...a(q.rodilla, q.tobillo, (1 + alta) / 2, [0, 0, -0.006]), 0.064, 0.069], [...a(q.rodilla, q.tobillo, 1.04), 0.049, 0.054]], 18, 10), bo, 'pierna' + s);
    if (!baja) for (const t of F.calle || viste === 'calle' ? [0.86] : [0.58, 0.72, 0.86]) { const c = a(q.rodilla, q.tobillo, t); pon(tripa([[c[0], c[1] + 0.012, c[2], 0.092 - t * 0.032, 0.096 - t * 0.032], [c[0], c[1] - 0.012, c[2], 0.09 - t * 0.032, 0.094 - t * 0.032]], 16, 2), deCampo ? ba : pr, 'pierna' + s); }
    pon(tripa([[x, py + 0.045, pz - 0.085, 0.032, 0.034], [x, py + 0.05, pz - 0.03, 0.043, 0.045], [x + s * 0.004, py + 0.038, pz + 0.06, 0.046, 0.033], [x + s * 0.006, py + 0.03, pz + 0.14, 0.041, 0.024], [x + s * 0.004, py + 0.026, pz + 0.175, 0.028, 0.017]], 18, 16), bo, 'pie' + s); pon(plastico([[pz - 0.115, py + 0.018], [pz - 0.115, py - 0.006], [pz - 0.04, py - 0.006], [pz - 0.03, py + 0.002], [pz + 0.16, py], [pz + 0.19, py + 0.016], [pz + 0.1, py + 0.016]], 0.088, true, 0.006), baja ? m('#eceae4', { roughness: 0.8 }) : suela, 'pie' + s, mueve(x, 0, 0));
  }

  // Casco: cáscara, hueco de la cara, pantalla o gafas, tomas de aire y visera
  const C = (geo, mt, M = mueve(0, 0, 0)) => pon(geo, mt, 'cabeza', mueve(...nuca).multiply(M)), G = Math.PI / 180, sobre = (az, el, e = 1) => mueve(...punto(az * G, el * G, cCampo, e), -el * G * 0.4, az * G, 0);
  if (F.cabeza || jet) cabeza(C, mueve, m, F, pi, jet);
  if (jet) { C(cascara(false, 1.01, -Math.PI, Math.PI, 20 * G, 90 * G, 44, 14), pintado); C(cascara(false, 1.01, 62 * G, 298 * G, -42 * G, 20 * G, 34, 12), pintado); C(cascara(false, 1.06, -62 * G, 62 * G, -6 * G, 26 * G, 26, 10, 0.3), espejo); }
  else if (!F.cabeza) { C(cascara(cCampo), pintado); C(tripa([[0, -0.118, -0.02, 0.095, 0.108], [0, -0.14, -0.018, 0.084, 0.094]], 20, 3), pr);
  if (cCampo) {
    C(cascara(true, 1.004, -70 * G, 70 * G, -21 * G, 25 * G, 26, 12, 0.5), suela); C(cascara(true, 1.035, -60 * G, 60 * G, -19 * G, 20 * G, 26, 12, 0.45), pr); C(cascara(true, 1.062, -52 * G, 52 * G, -13 * G, 15 * G, 26, 12, 0.5), espejo);
    for (const s of [1, -1]) C(cascara(true, 1.022, s > 0 ? 58 * G : -180 * G, s > 0 ? 180 * G : -58 * G, -7 * G, 7 * G, 18, 3), ba);
    C(plastico([[0.02, 0.135], [0.12, 0.128], [0.25, 0.1], [0.262, 0.088], [0.14, 0.108], [0.06, 0.112]], 0.19, true, 0.006, (z) => 1 - 0.28 * paso(z, 0.12, 0.26)), pintado); C(plastico([[0.1, 0.139], [0.235, 0.11], [0.235, 0.104], [0.1, 0.132]], 0.05, true, 0.002), pr); for (const s of [1, -1]) C(new T.CylinderGeometry(0.012, 0.012, 0.012, 12).rotateZ(Math.PI / 2), pr, mueve(s * 0.112, 0.08, 0.07));
    for (const y of [-29, -35, -41]) C(caja(0.05, 0.006, 0.012), suela, sobre(0, y)); for (const s of [1, -1]) for (const y of [-31, -39]) C(caja(0.032, 0.008, 0.01), suela, sobre(s * 34, y));
  } else {
    C(cascara(false, 1.003, -80 * G, 80 * G, -15 * G, 29 * G, 30, 12, 0.42), suela); C(cascara(false, 1.016, -76 * G, 76 * G, -12.5 * G, 27 * G, 32, 12, 0.42), espejo);
    for (const s of [1, -1]) { C(new T.CylinderGeometry(0.017, 0.019, 0.01, 18).rotateZ(Math.PI / 2), pr, mueve(s * 0.131, 0.015, 0.018)); C(tripa([[s * 0.045, 0.145, 0.055, 0.014, 0.006], [s * 0.05, 0.152, -0.01, 0.017, 0.009], [s * 0.05, 0.138, -0.07, 0.012, 0.005]], 9, 8), pr); C(caja(0.03, 0.009, 0.01), suela, sobre(s * 26, -33)); }
    C(caja(0.05, 0.01, 0.01), suela, sobre(0, -31)); if (tc === 'circuito') C(tripa([[0, 0.125, -0.085, 0.06, 0.014], [0, 0.095, -0.155, 0.066, 0.016], [0, 0.07, -0.205, 0.05, 0.006]], 16, 12), pintado); else C(tripa([[0, 0.11, -0.11, 0.05, 0.012], [0, 0.085, -0.17, 0.045, 0.006]], 14, 8), pr);
  } }

  const esq = new T.Skeleton(huesos, huesos.map(() => new T.Matrix4()));
  for (const [mt, l] of piezas) { const o = new T.SkinnedMesh(T.mergeGeometries(l), mt); o.bind(esq, new T.Matrix4()); o.frustumCulled = false; o.castShadow = o.receiveShadow = !mt.transparent; g.add(o); }
  g.dispose = () => esq.dispose();

  // Colocar un hueso: llevar el segmento A0→B0 de partida a A→B.
  const q1 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), uno = new T.Vector3(1, 1, 1), M1 = new T.Matrix4();
  const coloca = (n, A0, quat, A) => { const b = huesos[H[n]]; b.matrix.compose(A, quat, uno).multiply(M1.makeTranslation(-A0.x, -A0.y, -A0.z)); b.matrixWorldNeedsUpdate = true; };
  const hueso = (n, A0, B0, A, B) => coloca(n, A0, q1.setFromUnitVectors(v1.subVectors(B0, A0).normalize(), v2.subVectors(B, A).normalize()), A);
  const c1 = new T.Vector3(), h1 = new T.Vector3(), giroT = new T.Quaternion(), eu = new T.Euler(), p = {}, polo = new T.Vector3(); for (const n of ['hombro', 'ing', 'muneca', 'codo', 'rodilla']) p[n] = new T.Vector3();
  const nucaV = V(nuca), qM = new T.Quaternion(), arr = new T.Vector3(0, 1, 0), pivote = V(giroM);
  for (const n of ['fijo', 'pie1', 'pie-1']) coloca(n, c1.set(0, 0, 0), q1.identity(), h1.set(0, 0, 0));

  // e: incl, manillar, alza (0 sentado, 1 de pie), echado (-1 atrás, 1 tumbado sobre el depósito), bote (metros)
  g.ver = (e) => {
    const i = lim(e.incl ?? 0, -0.9, 0.9), al = (e.alza ?? 0) * (F.alza ?? 0), ec = e.echado ?? 0, bo1 = e.bote ?? 0, cuelga = -i * (circuito ? 0.17 : campo ? -0.05 : 0.05);
    c1.set(cuelga, ca.y + al + bo1 * 0.5 - Math.abs(i) * (circuito ? 0.03 : 0), ca.z + al * 0.1 - Math.max(0, -ec) * 0.05);
    // El torso se inclina desde la cadera; de pie se echa adelante para llegar al manillar.
    const ang = al * (F.echaAlza ?? 1.1) + (ec > 0 ? ec * (F.tumba ?? 0.12) : ec * 0.1) - bo1 * 1.5; eu.set(ang, i * (circuito ? 0.22 : 0.06), i * (circuito ? 0.16 : campo ? -0.22 : 0.06)); giroT.setFromEuler(eu);
    coloca('cadera', ca, q1.setFromEuler(eu.set(ang * 0.3, 0, i * 0.08)), c1); coloca('torso', ca, giroT, c1);
    const cu = h1.copy(cuello).sub(ca).applyQuaternion(giroT).add(c1); q1.setFromEuler(eu.set(-ang * 0.15 + (ec > 0 ? -0.1 * ec : 0) + (circuito ? -0.1 : 0), -i * 0.42 + (e.manillar ?? 0) * 0.3, -i * 0.6, 'YXZ')); eu.order = 'XYZ'; v1.copy(nucaV).sub(cuello); huesos[H.cabeza].matrix.compose(cu, q1, uno).multiply(M1.makeTranslation(-cuello.x, -cuello.y, -cuello.z)); huesos[H.cabeza].matrixWorldNeedsUpdate = true;
    qM.setFromAxisAngle(arr, e.manillar ?? 0);
    for (const s of [1, -1]) {
      const q = L[s], dentro = Math.max(0, -i * s);
      p.hombro.copy(q.hombro).sub(ca).applyQuaternion(giroT).add(c1); p.muneca.copy(q.muneca).sub(pivote).applyQuaternion(qM).add(pivote); articula(p.hombro, p.muneca, BRAZO, ANTE, polo.copy(q.poloB).setX(q.poloB.x * (1 + (e.alza ?? 0) * 0.8)), p.codo);
      hueso('brazo' + s, q.hombro, q.codo, p.hombro, p.codo); hueso('ante' + s, q.codo, q.muneca, p.codo, p.muneca); coloca('mano' + s, q.muneca, qM, p.muneca);
      p.ing.copy(q.ing).sub(ca).add(c1); articula(p.ing, q.tobillo, MUSLO, PIERNA, polo.copy(q.poloP).setX(q.poloP.x + s * dentro * (circuito ? 2.2 : 0.5)), p.rodilla);
      hueso('muslo' + s, q.ing, q.rodilla, p.ing, p.rodilla); hueso('pierna' + s, q.rodilla, q.tobillo, p.rodilla, q.tobillo);
    }
  };
  // A pie. f: fase del paso; v: de 0 (quieto) a 1 (corriendo); t: tiempo, para respirar.
  const tob = new T.Vector3(), qP = new T.Quaternion(), qC = new T.Quaternion(), aire1 = new T.Vector3();
  g.anda = (f, v, t = 0) => {
    const a = Math.min(1, v * 1.6), bot = Math.abs(Math.sin(f)) * 0.045 * a * (0.4 + v) + Math.sin(t * 1.7) * 0.003; c1.set(Math.sin(f) * 0.012 * a, ca.y - 0.02 * a + bot - 0.03 * v, ca.z); giroT.setFromEuler(eu.set(0.03 + v * 0.16, Math.sin(f) * 0.1 * a, 0)); coloca('cadera', ca, q1.setFromEuler(eu.set(v * 0.06, -Math.sin(f) * 0.08 * a, 0)), c1); coloca('torso', ca, giroT, c1);
    h1.copy(cuello).sub(ca).applyQuaternion(giroT).add(c1); q1.setFromEuler(eu.set(v * 0.02 + Math.sin(t * 0.9) * 0.02, Math.sin(t * 0.43) * 0.16 * (1 - a), 0)); huesos[H.cabeza].matrix.compose(h1, q1, uno).multiply(M1.makeTranslation(-cuello.x, -cuello.y, -cuello.z)); huesos[H.cabeza].matrixWorldNeedsUpdate = true;
    for (const s of [1, -1]) {
      const q = L[s], k = f + (s > 0 ? 0 : Math.PI), za = Math.sin(k), sube = Math.max(0, Math.cos(k)), largo = (0.2 + 0.2 * v) * a; tob.copy(q.tobillo); tob.z += za * largo - 0.02 * v; tob.y += sube * (0.05 + 0.15 * v) * a; const pit = (za < 0 ? -za * 0.55 : -za * 0.22) * a + sube * 0.3 * v;
      coloca('pie' + s, q.tobillo, qP.setFromEuler(eu.set(pit, 0, 0)), tob); p.ing.copy(q.ing).sub(ca).add(c1); articula(p.ing, tob, MUSLO, PIERNA, polo.set(s * 0.08, 0.1, 1), p.rodilla); hueso('muslo' + s, q.ing, q.rodilla, p.ing, p.rodilla); hueso('pierna' + s, q.rodilla, q.tobillo, p.rodilla, tob);
      p.hombro.copy(q.hombro).sub(ca).applyQuaternion(giroT).add(c1); aire1.set(s * (0.245 + 0.02 * v), p.hombro.y - 0.5 + 0.17 * v + Math.max(0, -za) * 0.1 * a * (0.4 + v), p.hombro.z + 0.05 + 0.08 * v - za * (0.2 + 0.1 * v) * a); articula(p.hombro, aire1, BRAZO, ANTE, polo.set(s * 0.35, -0.2, -1), p.codo);
      hueso('brazo' + s, q.hombro, q.codo, p.hombro, p.codo); hueso('ante' + s, q.codo, q.muneca, p.codo, aire1); v1.subVectors(aire1, p.codo).normalize(); coloca('mano' + s, q.muneca, qC.setFromUnitVectors(v2.set(0, 0, 1), v1), aire1);
    }
  };
  if (F.aPie) g.anda(0, 0); else g.ver({}); return g;
}
