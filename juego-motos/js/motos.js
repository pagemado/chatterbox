// Las motos de marchas: trail, naked y deportiva. Diseños propios, sin marcas. Medidas en metros: [z hacia delante, y hacia arriba].
import * as T from 'three';
import { fundir, tripa, plastico, casco as curva } from './moto3d.js';
import { lienzo } from './texturas.js';
import { crearPiloto } from './pilotos.js';
import { libreria, franja, letras } from './pintura.js';

const FICHA = {
  rally: { estilo: 'campo', dorsal: '27', alza: 0.15, lente: '#d8761c', guante: '#e8e4d8', color: '#0e8a93', segundo: '#1c2124', llanta: '#1a1c1e', R: [0.33, 0.355], ancho: [0.14, 0.1], radios: 18, eje: [-0.74, 0.78], pipa: [0.42, 1.09], chaqueta: '#e9e4d6', ropaOscura: '#0d5d66', banda: '#f07a1e', claro: '#f4f1e8', pantalon: '#1f4f58', casco: '#0e8a93', bota: '#ece8dc', cadera: [1.05, -0.27], hombro: [1.535, -0.12], mano: [0.37, 1.235, 0.35], pie: [0.19, 0.45, -0.05] },
  trail: { estilo: 'campo', dorsal: '27', alza: 0.17, lente: '#b5651d', guante: '#2a2c2e', color: '#e3a70f', segundo: '#23272a', llanta: '#c08a1c', R: [0.325, 0.345], ancho: [0.14, 0.105], radios: 16, eje: [-0.72, 0.76], pipa: [0.4, 1.06], chaqueta: '#3c4038', banda: '#e3a70f', pantalon: '#33363a', casco: '#e9e7df', cadera: [0.97, -0.24], hombro: [1.47, -0.1], mano: [0.35, 1.2, 0.34], pie: [0.19, 0.42, -0.03] },
  naked: { estilo: 'calle', dorsal: '81', claro: '#e9e4da', tumba: 0.2, color: '#d8481c', segundo: '#1d2022', llanta: '#202325', R: [0.315, 0.305], ancho: [0.18, 0.12], radios: 5, eje: [-0.69, 0.71], pipa: [0.37, 0.95], chaqueta: '#22262a', banda: '#d8481c', pantalon: '#39495e', casco: '#26292c', cadera: [0.87, -0.3], hombro: [1.31, 0.02], mano: [0.33, 1.04, 0.36], pie: [0.17, 0.4, -0.2] },
  deportiva: { estilo: 'circuito', dorsal: '10', bota: '#e9ecef', abre: 0.3, tumba: 0.24, ropaOscura: '#14171b', lente: '#2b3f66', color: '#eef0f2', segundo: '#15181b', llanta: '#191b1d', R: [0.318, 0.305], ancho: [0.19, 0.12], radios: 5, eje: [-0.69, 0.7], pipa: [0.38, 0.9], chaqueta: '#e9ecef', banda: '#1d5fc0', claro: '#d01f2d', pantalon: '#17191b', casco: '#f2f4f5', cadera: [0.9, -0.36], hombro: [1.19, 0.06], mano: [0.25, 0.88, 0.38], pie: [0.16, 0.44, -0.33] },
};

const sombra = (g, Y, a, b) => { const q = g.createLinearGradient(0, Y(1.1), 0, Y(0.2)); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 1024, 1144); };
const DIBUJO = {
  rally(g, X, Y) {
    const NA = '#f07a1e', CR = '#f2eee2', OS = '#14252a'; sombra(g, Y, '#12a0a9', '#0a6e77');
    franja(g, X, Y, [[0.56, 1.12], [0.3, 1.12], [0.02, 0.98], [0.12, 0.84], [0.3, 1.0], [0.56, 1.0]], CR); franja(g, X, Y, [[0.56, 0.99], [0.3, 0.99], [0.13, 0.83], [0.16, 0.79], [0.33, 0.94], [0.56, 0.94]], NA); franja(g, X, Y, [[0.6, 0.7], [0.1, 0.7], [0.1, 0.5], [0.6, 0.5]], OS);
    franja(g, X, Y, [[0.8, 1.08], [0.44, 1.02], [0.44, 0.9], [0.8, 0.9]], OS); letras(g, 'FÉNEC', X(0.3), Y(1.05), 38, OS);
    // Placa de dorsal en la torre y en la cola
    franja(g, X, Y, [[0.69, 1.13], [0.69, 1.285], [0.5, 1.285], [0.5, 1.13]], CR); letras(g, '27', X(0.595), Y(1.205), 66, OS);
    franja(g, X, Y, [[-0.36, 0.99], [-0.36, 0.83], [-0.56, 0.9], [-0.64, 1.0]], CR); letras(g, '27', X(-0.465), Y(0.93), 46, OS); franja(g, X, Y, [[-0.66, 1.1], [-1, 1.1], [-1, 1], [-0.66, 0.96]], NA); franja(g, X, Y, [[0.82, 1.1], [1.2, 1.1], [1.2, 0.9], [0.9, 0.9]], NA);
  },
  trail(g, X, Y) {
    sombra(g, Y, '#f2b61b', '#d8960a'); franja(g, X, Y, [[0.5, 1.2], [0.2, 1.2], [-0.02, 0.9], [-0.2, 0.9], [-0.2, 0.84], [0.06, 0.84], [0.3, 1.1], [0.5, 1.1]], '#23272a'); franja(g, X, Y, [[0.5, 1.08], [0.32, 1.08], [0.1, 0.82], [0.14, 0.82], [0.35, 1.05], [0.5, 1.05]], '#f4f2ea');
    letras(g, 'CABRA', X(0.26), Y(0.865), 46, '#23272a'); franja(g, X, Y, [[0.6, 0.98], [1.04, 0.92], [1.04, 0.9], [0.6, 0.94]], '#23272a');
  },
  naked(g, X, Y) {
    sombra(g, Y, '#f0601f', '#c23c10'); franja(g, X, Y, [[0.5, 0.76], [0.28, 0.8], [0.06, 0.87], [-0.06, 0.83], [0.2, 0.74], [0.3, 0.58], [0.5, 0.58]], '#15181a'); franja(g, X, Y, [[0.5, 0.785], [0.28, 0.825], [0.08, 0.89], [0.06, 0.87], [0.28, 0.8], [0.5, 0.76]], '#f1ede4');
    letras(g, 'TÁBANO', X(0.24), Y(0.905), 40, '#f1ede4'); franja(g, X, Y, [[-0.3, 0.76], [-0.9, 0.94], [-0.9, 0.9], [-0.3, 0.7]], '#15181a');
  },
  deportiva(g, X, Y) {
    const AZ = '#2b8fe0', OS = '#173a86', RO = '#d41f2c', NE = '#121417'; sombra(g, Y, '#f8f9fa', '#dfe3e6');
    franja(g, X, Y, [[1, 0.1], [0.5, 0.1], [0.42, 0.37], [0.2, 0.42], [-0.12, 0.3], [-0.45, 0.28], [-0.45, 0.1]], NE);
    // Tres bandas en diagonal del frontal a la quilla
    for (const [k, c] of [[0, AZ], [0.065, OS], [0.13, RO]]) franja(g, X, Y, [[0.66 - k, 0.79], [0.61 - k, 0.79], [0.27 - k, 0.36], [0.32 - k, 0.36]], c);
    for (const [k, c] of [[0, AZ], [0.022, OS], [0.044, RO]]) franja(g, X, Y, [[0.84, 0.9 - k * 0.5], [0.3, 0.965 - k], [0.3, 0.945 - k], [0.84, 0.888 - k * 0.5]], c);
    letras(g, '1000', X(0.135), Y(0.5), 40, NE); letras(g, 'MIL R', X(0.16), Y(0.275), 34, '#f2f4f5');
    franja(g, X, Y, [[0.06, 0.78], [-0.2, 0.7], [-0.2, 0.9], [0.0, 0.93]], NE); for (const [k, c] of [[0, AZ], [0.03, OS], [0.06, RO]]) franja(g, X, Y, [[-0.5 - k, 0.8], [-0.53 - k, 0.8], [-0.63 - k, 1.05], [-0.6 - k, 1.05]], c);
  },
};

export function marchas(tipo, k, op = {}) {
  const { raiz, cuerpo, aire, m, lacado, pon, tubo, recta, ambos, caja, cil, rueda, goma, metal, acero, fundido, negro, mate, asiento, roja, luz, vidrio, cristal, ambar, matricula } = k, F = FICHA[tipo];
  const tubos = lacado(F.color), pinta = aire || libreria(DIBUJO[tipo], F.color), dos = lacado(F.segundo, 0.1), oro = m('#b98d3a', { metalness: 0.9, roughness: 0.35 }), llanta = F.radios > 9 ? m(F.llanta, { metalness: 0.8, roughness: 0.35 }) : lacado(F.llanta, 0.4), titanio = m('#8f8a84', { metalness: 0.95, roughness: 0.3 });
  const rally = tipo === 'rally', trail = tipo === 'trail' || rally, sport = tipo === 'deportiva', [Rt, Rd] = F.R, [zt, zd] = F.eje, [zp, yp] = F.pipa;
  const placa = (pts, w, mt, bisel = 0.02, ancho, recto = true) => pon(cuerpo, plastico(pts, w, recto, bisel, ancho), mt), paso = T.MathUtils.smoothstep;
  const bulto = (pts, mt, l = 26, n = 22) => pon(cuerpo, tripa(pts, l, n), mt);

  const trasera = rueda(cuerpo, Rt, zt, F.ancho[0], 0.11, { R: Rt, r: Rt - (trail ? 0.085 : 0.085), color: llanta, taco: trail, radios: F.radios });
  // Chasis, basculante y cadena
  ambos((s) => {
    recta(cuerpo, [s * 0.05, yp - 0.05, zp - 0.02], [s * 0.15, 0.56, -0.16], 0.024, trail ? negro : acero); recta(cuerpo, [s * 0.05, yp - 0.14, zp + 0.02], [s * 0.14, 0.62, 0.02], 0.02, trail ? negro : acero); recta(cuerpo, [s * 0.15, 0.6, -0.15], [s * 0.13, 0.4, -0.16], 0.028, acero);
    pon(cuerpo, plastico([[-0.1, 0.36], [-0.1, 0.46], [-0.3, 0.47], [zt + 0.03, Rt + 0.045], [zt - 0.05, Rt + 0.03], [zt - 0.05, Rt - 0.025], [-0.34, 0.35]], 0.035, true, 0.01), sport ? acero : negro, s * (F.ancho[0] / 2 + 0.04)); pon(cuerpo, cil(0.022, 0.03), metal, s * (F.ancho[0] / 2 + 0.065), Rt, zt);
    recta(cuerpo, [s * 0.16, F.pie[1] - 0.02, F.pie[2]], [s * 0.26, F.pie[1] - 0.02, F.pie[2]], 0.011, metal); pon(cuerpo, plastico([[F.pie[2] - 0.03, F.pie[1] - 0.05], [F.pie[2] + 0.03, F.pie[1] - 0.05], [-0.08, 0.56], [-0.14, 0.56]], 0.01, true, 0.003), acero, s * 0.165);
  });
  for (const y of [0.05, -0.05]) recta(cuerpo, [0.085, 0.41 + y * 0.6, -0.14], [0.085, Rt + y * 1.5, zt], 0.007, oro); pon(cuerpo, cil(0.085, 0.006), oro, 0.085, Rt, zt); recta(cuerpo, [0, 0.72, -0.24], [0, 0.45, -0.3], 0.03, pinta);
  // Motor: cárter, cilindros con aletas, tapas y radiador
  placa([[-0.2, 0.3], [0.2, 0.26], [0.3, 0.38], [0.24, 0.52], [-0.04, 0.58], [-0.22, 0.5]], 0.27, fundido, 0.03); ambos((s) => { pon(cuerpo, cil(0.095, 0.05), fundido, s * 0.15, 0.4, 0.08); pon(cuerpo, cil(0.07, 0.03), acero, s * 0.175, 0.4, 0.08); pon(cuerpo, cil(0.06, 0.05), fundido, s * 0.145, 0.42, -0.1); for (let i = 0; i < 8; i++) { const a = i * 0.785; pon(cuerpo, cil(0.006, 0.012, 8), metal, s * 0.178, 0.4 + Math.cos(a) * 0.083, 0.08 + Math.sin(a) * 0.083); } });
  for (let i = 0; i < 8; i++) { const o = pon(cuerpo, caja(0.3 - (i % 2) * 0.012, 0.014, 0.19), i % 2 ? mate : fundido, 0, 0.55 + i * 0.019, 0.13 + i * 0.006); o.rotation.x = 0.3; } placa([[0.06, 0.69], [0.26, 0.64], [0.29, 0.72], [0.1, 0.78]], 0.29, acero, 0.02);
  const rad = pon(cuerpo, caja(0.3, 0.27, 0.03), mate, 0, 0.64, 0.345); rad.rotation.x = 0.22; for (let i = 0; i < 11; i++) { const o = pon(cuerpo, caja(0.28, 0.004, 0.01), acero, 0, 0.53 + i * 0.022, 0.338 + i * 0.005); o.rotation.x = 0.22; }
  for (const x of sport || !trail ? [-0.09, -0.03, 0.03, 0.09] : [-0.06, 0.06]) tubo(cuerpo, [[x, 0.62, 0.27], [x, 0.56, 0.37], [x * 0.9, 0.38, 0.38], [x * 0.5, 0.25, 0.24], [-0.03 + x * 0.25, 0.225, 0.02], [-0.06, 0.24, -0.14]], 0.017, titanio);
  // Escape
  const esc = trail ? [[-0.06, 0.24, -0.12], [-0.15, 0.36, -0.28], [-0.2, 0.55, -0.42], [-0.21, 0.66, -0.52]] : sport ? [[-0.06, 0.24, -0.12], [-0.14, 0.29, -0.26], [-0.19, 0.36, -0.36]] : [[-0.06, 0.24, -0.12], [-0.13, 0.26, -0.24], [-0.18, 0.31, -0.32]]; tubo(cuerpo, esc, 0.023, titanio);
  const e0 = esc.at(-1), e1 = trail ? [-0.215, 0.8, -0.88] : sport ? [-0.235, 0.47, -0.62] : [-0.235, 0.42, -0.6], ee = (t) => e0.map((v, i) => v + (e1[i] - v) * t); bulto([[...ee(-0.06), 0.03, 0.03], [...ee(0.15), 0.056, 0.062], [...ee(0.85), 0.06, 0.068], [...ee(1), 0.045, 0.05]], sport ? titanio : mate, 20, 14); recta(cuerpo, ee(0.97), ee(1.05), 0.032, negro);

  // Depósito y asiento
  const alza = trail ? 0.13 : 0, D = (z, y, a, b) => [0, y + alza, z, a, b];
  const chapa = (sec, mt = pinta, p) => pon(cuerpo, curva(sec, p), mt);
  chapa(trail ? [[0.4, 0.92, 1.07, 0.09, 0.07], [0.28, 0.88, 1.165, 0.17, 0.12], [0.1, 0.85, 1.18, 0.195, 0.13], [-0.06, 0.85, 1.08, 0.14, 0.09], [-0.18, 0.84, 0.97, 0.09, 0.06]] : sport ? [[0.38, 0.8, 0.93, 0.08, 0.06], [0.27, 0.77, 1.03, 0.16, 0.115], [0.1, 0.755, 1.045, 0.185, 0.125], [-0.04, 0.755, 0.985, 0.14, 0.095], [-0.18, 0.75, 0.865, 0.085, 0.06]] : [[0.4, 0.8, 0.93, 0.1, 0.07], [0.29, 0.76, 1.03, 0.19, 0.125], [0.12, 0.75, 1.05, 0.205, 0.13], [-0.04, 0.755, 0.97, 0.135, 0.09], [-0.18, 0.75, 0.86, 0.085, 0.06]], pinta, 2.9); pon(cuerpo, new T.CylinderGeometry(0.04, 0.042, 0.02, 24), metal, 0, (sport ? 1.045 : 1.05) + alza, 0.11).rotation.x = 0.1;
  if (rally) { bulto([[0, 1.03, 0.02, 0.085, 0.05], [0, 1.01, -0.2, 0.115, 0.05], [0, 1.015, -0.45, 0.125, 0.045], [0, 1.045, -0.72, 0.1, 0.035]], asiento); const cola = (z) => 0.55 + 0.45 * paso(z, -0.95, -0.4);
    placa([[-0.08, 1.0], [-0.3, 0.985], [-0.72, 1.03], [-1.0, 1.085], [-1.01, 1.065], [-0.84, 0.985], [-0.6, 0.87], [-0.34, 0.76], [-0.14, 0.8]], 0.25, pinta, 0.02, cola); placa([[-0.16, 0.8], [-0.5, 0.86], [-0.5, 0.72], [-0.3, 0.64], [-0.16, 0.66]], 0.2, dos, 0.02); }
  else if (trail) { bulto([[0, 0.93, -0.1, 0.12, 0.05], [0, 0.94, -0.3, 0.15, 0.06], [0, 0.99, -0.48, 0.14, 0.06], [0, 1.0, -0.68, 0.11, 0.045]], asiento); placa([[-0.12, 0.86], [-0.3, 0.84], [-0.72, 0.95], [-0.8, 0.93], [-0.7, 0.86], [-0.3, 0.7], [-0.12, 0.66]], 0.2, dos, 0.02); }
  else { bulto([[0, 0.81, -0.14, 0.1, 0.045], [0, 0.8, -0.28, 0.135, 0.05], [0, 0.83, -0.42, 0.13, 0.05], [0, 0.875, -0.5, 0.1, 0.03]], asiento); const afina = (z) => 0.34 + 0.66 * paso(z, sport ? -0.96 : -0.82, -0.34);
    if (sport) { placa([[-0.14, 0.69], [-0.16, 0.79], [-0.34, 0.815], [-0.5, 0.9], [-0.72, 1.0], [-0.95, 1.06], [-0.965, 1.035], [-0.84, 0.965], [-0.6, 0.84], [-0.38, 0.72]], 0.25, pinta, 0.03, afina); placa([[-0.3, 0.73], [-0.62, 0.845], [-0.86, 0.965], [-0.8, 0.915], [-0.56, 0.79], [-0.34, 0.69]], 0.2, mate, 0.01, afina); }
    else { placa([[-0.14, 0.68], [-0.16, 0.775], [-0.4, 0.805], [-0.56, 0.87], [-0.78, 0.955], [-0.84, 0.95], [-0.8, 0.9], [-0.58, 0.79], [-0.36, 0.71]], 0.24, pinta, 0.025, afina); placa([[-0.3, 0.72], [-0.6, 0.79], [-0.78, 0.885], [-0.72, 0.83], [-0.5, 0.73], [-0.32, 0.67]], 0.19, mate, 0.01, afina); }
    bulto([[0, sport ? 0.94 : 0.9, -0.5, 0.1, 0.03], [0, sport ? 0.985 : 0.935, -0.68, 0.08, 0.03], [0, sport ? 1.01 : 0.95, -0.82, 0.05, 0.02]], sport ? dos : asiento); }
  const zc = rally ? -0.97 : trail ? -0.82 : sport ? -0.93 : -0.86, yc = rally ? 1.035 : trail ? 0.91 : sport ? 1.01 : 0.925; ambos((s) => { pon(cuerpo, caja(0.065, 0.014, 0.02), roja, s * 0.032, yc + 0.012, zc - 0.012, 0, s * 0.3, s * 0.3); pon(cuerpo, caja(0.04, 0.01, 0.02), roja, s * 0.03, yc - 0.012, zc - 0.006, 0, s * 0.3, s * 0.3); }); recta(cuerpo, [0, yc - 0.03, zc + 0.05], [0, yc - 0.3, zc - 0.06], 0.014, negro); const mat = pon(cuerpo, caja(0.2, 0.15, 0.006), mate, 0, yc - 0.34, zc - 0.07); mat.rotation.x = 0.25; const pla = pon(cuerpo, new T.PlaneGeometry(0.19, 0.14).rotateY(Math.PI), matricula(), 0, yc - 0.341, zc - 0.0745); pla.rotation.x = 0.25; ambos((s) => pon(cuerpo, caja(0.05, 0.018, 0.03), ambar, s * 0.12, yc - 0.17, zc - 0.02));
  bulto([[0, Rt + 0.3, zt + 0.25, 0.08, 0.008], [0, Rt + Rt + 0.03, zt + 0.06, 0.1, 0.01], [0, Rt * 2 + 0.01, zt - 0.1, 0.085, 0.006]], negro, 16, 10);

  // Carenados
  const pantalla = (za, ya, zb, yb, w) => { const g = new T.PlaneGeometry(1, 1, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + 0.5; p.setXYZ(i, u * w * (1 - 0.3 * v * v), ya + (yb - ya) * v - u * u * 0.02, za + (zb - za) * v + 0.03 * Math.sin(v * 3) - u * u * 0.1); } g.computeVertexNormals(); pon(cuerpo, g, cristal); };
  const faro = (pts, x, g, gira, m2 = vidrio) => ambos((q) => pon(cuerpo, plastico(pts, g, true, 0.006), m2, q * x, 0, 0, 0, -q * gira));
  if (sport) {
    const morro = (z, y) => (1 - 0.66 * paso(z, 0.3, 0.86)) * (1 - 0.34 * paso(y, 0.86, 1.03)), vientre = (z, y) => 0.55 + 0.45 * paso(y, 0.13, 0.4);
    // Chasis de doble viga, quilla y carenado por capas, con huecos negros entre ellas
    placa([[0.36, 0.86], [0.2, 0.88], [-0.14, 0.64], [-0.2, 0.42], [-0.1, 0.42], [-0.05, 0.57], [0.26, 0.74]], 0.3, acero, 0.02); placa([[0.54, 0.74], [0.02, 0.7], [-0.06, 0.5], [0.1, 0.3], [0.36, 0.36], [0.5, 0.52]], 0.335, mate, 0.02);
    placa([[0.8, 0.815], [0.72, 0.9], [0.58, 0.985], [0.38, 1.0], [0.26, 0.93], [0.2, 0.82], [0.32, 0.77], [0.52, 0.755], [0.66, 0.735], [0.79, 0.765]], 0.42, pinta, 0.035, morro);
    placa([[0.63, 0.745], [0.5, 0.765], [0.3, 0.775], [0.1, 0.74], [-0.03, 0.66], [0.08, 0.63], [0.2, 0.64], [0.32, 0.56], [0.44, 0.5], [0.54, 0.54], [0.61, 0.64]], 0.43, pinta, 0.028, (z) => 1 - 0.3 * paso(z, 0.42, 0.66));
    placa([[0.46, 0.5], [0.34, 0.545], [0.2, 0.61], [0.06, 0.58], [-0.03, 0.45], [-0.2, 0.36], [-0.36, 0.3], [-0.37, 0.2], [-0.24, 0.15], [0.14, 0.14], [0.3, 0.22], [0.42, 0.37]], 0.4, pinta, 0.028, vientre);
    // Gran toma de aire central, ópticas finas y luz diurna en forma de U
    placa([[0.812, 0.805], [0.78, 0.815], [0.68, 0.74], [0.56, 0.7], [0.66, 0.685], [0.79, 0.725]], 0.17, negro, 0.01); pon(cuerpo, caja(0.1, 0.062, 0.02), negro, 0, 0.775, 0.808, -0.22); for (const y of [0.76, 0.778, 0.796]) pon(cuerpo, caja(0.092, 0.004, 0.02), acero, 0, y, 0.814 - (y - 0.76) * 0.2);
    faro([[0.58, 0.868], [0.745, 0.848], [0.8, 0.812], [0.77, 0.796], [0.62, 0.818]], 0.094, 0.034, 0.44); faro([[0.6, 0.866], [0.745, 0.847], [0.795, 0.814], [0.785, 0.808], [0.738, 0.838], [0.6, 0.857]], 0.112, 0.01, 0.44, luz); faro([[0.64, 0.822], [0.765, 0.8], [0.765, 0.795], [0.64, 0.815]], 0.112, 0.01, 0.44, luz);
    // Alerones dobles, branquias y salida de aire del lateral
    ambos((q) => {
      for (const [y, z, w] of [[0.765, 0.52, 0.15], [0.7, 0.5, 0.13]]) { const o = pon(cuerpo, plastico([[z + 0.08, 0], [z - 0.06, 0.012], [z - 0.07, 0.006], [z + 0.07, -0.006]], w, true, 0.002), negro, q * (0.2 + w / 2), y, 0); o.rotation.z = -q * 0.12; } pon(cuerpo, plastico([[0.58, 0.7], [0.56, 0.755], [0.45, 0.765], [0.46, 0.695]], 0.008, true, 0.002), negro, q * 0.345, -0.01, 0);
      for (let n = 0; n < 4; n++) { const o = pon(cuerpo, caja(0.016, 0.088 - n * 0.008, 0.017), negro, q * 0.213, 0.69 - n * 0.006, 0.27 - n * 0.045); o.rotation.x = 0.55; }
      pon(cuerpo, plastico([[0.1, 0.655], [-0.03, 0.64], [-0.1, 0.55], [-0.02, 0.56], [0.06, 0.6]], 0.014, true, 0.004), negro, q * 0.196);
    }); placa([[0.34, 0.93], [0.22, 1.035], [0.04, 1.05], [0.02, 1.03], [0.2, 0.99], [0.3, 0.88]], 0.13, dos, 0.015); pantalla(0.6, 0.985, 0.3, 1.16, 0.13);
  } else if (rally) {
    // Torre de navegación alta con faros y dorsal, guardabarros largo, depósitos laterales y cubrecárter con caja de herramienta
    const alta = (z, y) => (1 - 0.3 * paso(y, 1.15, 1.44)) * (1 - 0.32 * paso(z, 0.62, 0.8));
    placa([[0.73, 1.0], [0.775, 1.1], [0.745, 1.27], [0.66, 1.41], [0.56, 1.45], [0.47, 1.42], [0.45, 1.16], [0.5, 0.98], [0.6, 0.94]], 0.33, pinta, 0.035, alta); placa([[0.5, 1.4], [0.43, 1.38], [0.4, 1.12], [0.48, 1.0]], 0.24, negro, 0.02);
    for (const [y, z] of [[1.06, 0.772], [1.115, 0.776]]) { const o = pon(cuerpo, caja(0.15, 0.046, 0.03), vidrio, 0, y, z); o.rotation.x = y > 1.1 ? -0.12 : 0.1; for (const x of [-0.05, 0, 0.05]) pon(cuerpo, new T.CylinderGeometry(0.016, 0.016, 0.01, 14).rotateX(Math.PI / 2), luz, x, y, z + 0.014); }
    const pd = pon(cuerpo, caja(0.15, 0.15, 0.008), m('#ffffff', { roughness: 0.4, map: aire ? null : lienzo(256, 256, (g) => { g.fillStyle = '#f2eee2'; g.fillRect(0, 0, 256, 256); letras(g, '27', 128, 138, 200, '#14252a'); }) }), 0, 1.235, 0.752, -0.27); void pd; pantalla(0.7, 1.4, 0.56, 1.62, 0.125);
    // Libro de ruta y aparatos, de cara a quien conduce
    const rb = (o) => { o.rotation.x = 0.45; return o; }; rb(pon(cuerpo, caja(0.17, 0.11, 0.05), mate, 0, 1.395, 0.44)); rb(pon(cuerpo, caja(0.13, 0.075, 0.006), m('#f3efdf', { roughness: 0.9 }), 0, 1.397, 0.413)); for (const s of [1, -1]) rb(pon(cuerpo, cil(0.012, 0.03, 12), metal, s * 0.1, 1.4, 0.435)); rb(pon(cuerpo, caja(0.12, 0.05, 0.03), vidrio, 0, 1.305, 0.415));
    placa([[1.13, 0.915], [1.0, 0.985], [0.8, 1.02], [0.52, 1.0], [0.5, 0.965], [0.8, 0.985], [1.0, 0.955], [1.12, 0.9]], 0.19, pinta, 0.01, (z) => 1 - 0.45 * paso(z, 0.75, 1.14)); placa([[0.52, 0.99], [0.44, 1.15], [0.2, 1.165], [0.0, 1.06], [0.02, 0.97], [0.14, 0.84], [0.2, 0.6], [0.34, 0.56], [0.46, 0.68], [0.53, 0.84]], 0.44, pinta, 0.035, (z, y) => (1 - 0.36 * paso(y, 1.0, 1.17)) * (1 - 0.15 * paso(z, 0.4, 0.55))); placa([[0.14, 0.9], [-0.06, 0.97], [-0.12, 0.84], [0.0, 0.66], [0.16, 0.6]], 0.34, mate, 0.02);
    ambos((s) => { pon(cuerpo, cil(0.03, 0.02, 20), metal, s * 0.15, 1.1, 0.3); pon(cuerpo, plastico([[0.36, 0.88], [0.44, 0.9], [0.42, 0.74], [0.34, 0.72]], 0.012, true, 0.004), negro, s * 0.222); });
    placa([[0.4, 0.36], [0.4, 0.5], [0.32, 0.52], [0.26, 0.34], [0.14, 0.285], [-0.2, 0.285], [-0.24, 0.24], [-0.18, 0.205], [0.2, 0.205], [0.32, 0.25]], 0.3, acero, 0.015); placa([[0.415, 0.38], [0.415, 0.48], [0.36, 0.48], [0.36, 0.36]], 0.2, dos, 0.01);
  } else if (trail) {
    const pico = (z) => 1 - 0.62 * paso(z, 0.6, 1.0);
    placa([[0.99, 0.905], [0.84, 0.965], [0.66, 1.0], [0.46, 1.06], [0.42, 0.98], [0.56, 0.915], [0.76, 0.91]], 0.25, pinta, 0.02, pico); placa([[0.9, 0.9], [0.7, 0.915], [0.5, 0.89], [0.62, 0.86], [0.8, 0.88]], 0.18, negro, 0.01, pico);
    placa([[0.7, 1.0], [0.66, 1.1], [0.55, 1.2], [0.44, 1.2], [0.4, 1.06], [0.5, 0.97]], 0.29, negro, 0.03, (z, y) => 1 - 0.3 * paso(y, 1.08, 1.2)); faro([[0.56, 1.13], [0.675, 1.105], [0.7, 1.04], [0.6, 1.03]], 0.085, 0.045, 0.3); for (const y of [1.055, 1.09]) pon(cuerpo, caja(0.16, 0.014, 0.02), luz, 0, y, 0.7 - (y - 1.055) * 0.5, -0.3);
    // Aletas del depósito por capas
    placa([[0.52, 0.95], [0.43, 1.13], [0.2, 1.17], [-0.04, 1.04], [0.0, 0.96], [0.18, 0.93], [0.26, 0.8], [0.36, 0.69], [0.45, 0.72], [0.52, 0.84]], 0.45, pinta, 0.03, (z, y) => 1 - 0.34 * paso(y, 1.0, 1.18)); placa([[0.3, 0.9], [0.06, 0.95], [-0.08, 0.9], [0.0, 0.8], [0.2, 0.74], [0.32, 0.7]], 0.37, mate, 0.02);
    ambos((s) => {
      pon(cuerpo, plastico([[-0.36, 0.95], [-0.8, 0.95], [-0.8, 0.62], [-0.46, 0.6], [-0.36, 0.7]], 0.17, true, 0.015), acero, s * 0.31); pon(cuerpo, caja(0.18, 0.02, 0.46), mate, s * 0.31, 0.955, -0.58); for (const z of [-0.45, -0.7]) pon(cuerpo, caja(0.012, 0.3, 0.025), mate, s * 0.4, 0.78, z); tubo(cuerpo, [[s * 0.13, 0.78, 0.36], [s * 0.25, 0.66, 0.36], [s * 0.25, 0.42, 0.28], [s * 0.14, 0.3, 0.12]], 0.013, negro); });
    placa([[0.3, 0.3], [0.38, 0.4], [0.35, 0.28], [0.18, 0.215], [-0.16, 0.215], [-0.18, 0.25]], 0.26, acero, 0.008); placa([[-0.62, 1.01], [-0.95, 1.03], [-0.95, 1.01], [-0.62, 0.99]], 0.24, negro, 0.006); pantalla(0.62, 1.17, 0.42, 1.52, 0.17);
  } else {
    // Máscara afilada con doble óptica, aletas de depósito y chasis multitubular a la vista
    placa([[0.68, 0.8], [0.69, 0.87], [0.6, 0.985], [0.5, 1.03], [0.43, 1.0], [0.46, 0.86], [0.56, 0.765]], 0.25, negro, 0.025, (z, y) => (1 - 0.3 * paso(z, 0.55, 0.7)) * (1 - 0.35 * paso(y, 0.9, 1.03))); placa([[0.645, 0.95], [0.52, 1.06], [0.44, 1.07], [0.43, 1.03], [0.54, 0.99]], 0.17, pinta, 0.012);
    faro([[0.58, 0.915], [0.675, 0.885], [0.695, 0.84], [0.62, 0.85]], 0.066, 0.035, 0.3); ambos((q) => { const o = pon(cuerpo, caja(0.07, 0.011, 0.02), luz, q * 0.058, 0.905, 0.678, -0.4); o.rotation.z = q * 0.42; }); pon(cuerpo, caja(0.07, 0.04, 0.02), luz, 0, 0.82, 0.692, -0.1);
    placa([[0.47, 0.82], [0.41, 0.95], [0.2, 0.985], [-0.02, 0.87], [0.04, 0.8], [0.2, 0.785], [0.3, 0.68], [0.38, 0.6], [0.45, 0.66]], 0.44, pinta, 0.028, (z, y) => 1 - 0.3 * paso(y, 0.84, 1.0)); placa([[0.33, 0.76], [0.1, 0.8], [-0.08, 0.76], [-0.02, 0.69], [0.2, 0.66], [0.3, 0.58]], 0.36, mate, 0.02);
    ambos((q) => { const t = (a, b) => recta(cuerpo, [q * 0.155, a[1], a[0]], [q * 0.165, b[1], b[0]], 0.014, tubos); const A = [[0.3, 0.84], [0.12, 0.79], [-0.04, 0.72], [-0.17, 0.62]], Z = [[0.26, 0.66], [0.1, 0.61], [-0.06, 0.56], [-0.17, 0.44]]; for (let n = 0; n < 3; n++) { t(A[n], A[n + 1]); t(Z[n], Z[n + 1]); t(A[n], Z[n]); t(Z[n], A[n + 1]); } t(A[3], Z[3]); });
    placa([[0.3, 0.3], [0.2, 0.2], [-0.16, 0.19], [-0.22, 0.27], [0.02, 0.31]], 0.28, dos, 0.02);
  }
  fundir(cuerpo); if (!aire) for (const o of cuerpo.children) if (o.material === cristal) o.castShadow = false;

  // Dirección
  const dir = new T.Group(); dir.position.set(0, yp, zp); cuerpo.add(dir); const Q = (x, y, z) => [x, y - yp, z - zp], [hx, hy, hz] = F.mano, kx = (y) => zp + ((yp - y) / (yp - Rd)) * (zd - zp);
  ambos((s) => {
    recta(dir, Q(s * 0.1, yp + 0.05, kx(yp + 0.05)), Q(s * 0.1, 0.62, kx(0.62)), 0.027, oro); recta(dir, Q(s * 0.1, 0.64, kx(0.64)), Q(s * 0.1, Rd, zd), 0.02, trail ? metal : acero); pon(dir, caja(0.03, 0.09, 0.06), negro, ...Q(s * 0.1, Rd + 0.01, zd - 0.01)); pon(dir, caja(0.045, 0.1, 0.06), oro, ...Q(s * 0.085, Rd + 0.1, zd - 0.07));
    recta(dir, Q(s * (hx - 0.05), hy, hz), Q(s * (hx + 0.07), hy, hz - 0.02), 0.018, goma); tubo(dir, [Q(s * (hx - 0.06), hy, hz + 0.01), Q(s * (hx - 0.01), hy, hz + 0.065), Q(s * (hx + 0.06), hy, hz + 0.05)], 0.006, acero); pon(dir, caja(0.05, 0.04, 0.045), negro, ...Q(s * (hx - 0.08), hy, hz + 0.01));
    if (sport) recta(dir, Q(s * 0.1, hy, kx(hy)), Q(s * (hx - 0.04), hy, hz), 0.014, negro); else tubo(dir, [Q(0, yp + 0.08, zp), Q(s * 0.1, yp + 0.08, zp), Q(s * 0.18, hy - 0.01, hz + 0.02), Q(s * (hx - 0.04), hy, hz)], 0.013, negro);
    if (!rally) { const ey = sport ? 1.03 : hy + 0.17, ez = sport ? 0.5 : hz + 0.06, ex = sport ? 0.3 : hx - 0.02; tubo(dir, [sport ? Q(s * 0.16, 0.96, 0.55) : Q(s * (hx - 0.1), hy, hz), Q(s * (ex - 0.03), ey - 0.05, ez), Q(s * ex, ey, ez)], 0.006, negro); const esp = pon(dir, tripa([[-0.06, 0, 0, 0.012, 0.026], [0, 0.005, 0, 0.016, 0.036], [0.07, 0, 0, 0.012, 0.024]], 16, 10), negro, ...Q(s * (ex + 0.03), ey, ez)); void esp; }
    if (trail) pon(dir, tripa([[s * 0.24, hy - yp, hz - zp + 0.1, 0.02, 0.05], [s * 0.34, hy - yp + 0.01, hz - zp + 0.12, 0.022, 0.06], [s * 0.44, hy - yp, hz - zp + 0.04, 0.016, 0.04]], 14, 12), rally ? tubos : negro);
  });
  for (const y of [yp + 0.04, yp - 0.13]) pon(dir, caja(0.25, 0.035, 0.08), negro, ...Q(0, y, kx(y))); pon(dir, caja(0.13, 0.07, 0.02), vidrio, ...Q(0, yp + 0.1, zp + 0.06), 0.9);
  if (rally) { ambos((s) => pon(dir, plastico([[zd + 0.03 - zp, Rd + 0.02 - yp], [zd - 0.02 - zp, Rd + 0.3 - yp], [zd - 0.09 - zp, Rd + 0.3 - yp], [zd - 0.05 - zp, Rd - yp]], 0.014, true, 0.004), tubos, s * 0.132)); } else { const y0 = trail ? Rd + Rd + 0.09 : Rd + Rd + 0.025, a = trail ? 0.02 : 0; pon(dir, tripa([[...Q(0, y0 - 0.12 - a, zd - 0.24), 0.07, 0.008], [...Q(0, y0 - 0.01, zd - 0.1), 0.075, 0.018], [...Q(0, y0 + 0.005, zd + 0.03), 0.078, 0.02], [...Q(0, y0 - 0.05, zd + 0.17), 0.06, 0.012], [...Q(0, y0 - 0.13, zd + 0.25), 0.035, 0.005]], 18, 16), pinta); }
  fundir(dir); const delantera = rueda(dir, Rd - yp, zd - zp, F.ancho[1], 0.14, { R: Rd, r: Rd - (trail ? 0.075 : 0.07), color: llanta, taco: trail, radios: F.radios });

  const piloto = op.solo ? null : crearPiloto(k, { ...F, ...op.ropa }, [0, yp, zp]); if (piloto) cuerpo.add(piloto); raiz.conductor = piloto; raiz.campo = trail;

  raiz.ver = (e) => {
    raiz.position.set(e.x, e.y, e.z); raiz.rotation.y = e.h; raiz.rotation.x = e.cabeceo ?? 0; cuerpo.rotation.z = e.incl; cuerpo.position.y = Math.abs(Math.sin(e.incl)) * 0.06 + 0.008;
    trasera.rotation.x = delantera.rotation.x = (e.rueda ?? 0) * 0.82; dir.rotation.y = e.manillar ?? 0; piloto?.ver(e);
  };
  return raiz;
}
