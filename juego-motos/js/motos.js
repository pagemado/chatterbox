// Las motos de marchas: trail, naked y deportiva. Diseños propios, sin marcas. Medidas en metros: [z hacia delante, y hacia arriba].
import * as T from 'three';
import { relieve, lienzo } from './texturas.js';
import { fundir, tripa, plastico, casco as curva } from './moto3d.js';
import { libreria, prenda, mono, franja, letras } from './pintura.js';

const FICHA = {
  trail: { color: '#e3a70f', segundo: '#23272a', llanta: '#c08a1c', R: [0.325, 0.345], ancho: [0.14, 0.105], radios: 16, eje: [-0.72, 0.76], pipa: [0.4, 1.06], chaqueta: '#3c4038', banda: '#e3a70f', pantalon: '#33363a', casco: '#e9e7df', cadera: [0.97, -0.24], hombro: [1.47, -0.1], mano: [0.35, 1.2, 0.34], rodilla: [0.22, 0.86, 0.2], pie: [0.19, 0.42, -0.03] },
  naked: { color: '#d8481c', segundo: '#1d2022', llanta: '#202325', R: [0.315, 0.305], ancho: [0.18, 0.12], radios: 5, eje: [-0.69, 0.71], pipa: [0.37, 0.95], chaqueta: '#22262a', banda: '#d8481c', pantalon: '#39495e', casco: '#26292c', cadera: [0.87, -0.3], hombro: [1.31, 0.02], mano: [0.33, 1.04, 0.36], rodilla: [0.2, 0.78, 0.1], pie: [0.17, 0.4, -0.2] },
  deportiva: { color: '#eef0f2', segundo: '#15181b', llanta: '#191b1d', R: [0.318, 0.305], ancho: [0.19, 0.12], radios: 5, eje: [-0.69, 0.7], pipa: [0.38, 0.9], chaqueta: '#e9ecef', banda: '#1d5fc0', claro: '#d01f2d', pantalon: '#17191b', casco: '#f2f4f5', cadera: [0.9, -0.36], hombro: [1.19, 0.06], mano: [0.25, 0.88, 0.38], rodilla: [0.21, 0.74, 0.03], pie: [0.16, 0.44, -0.33] },
};

const sombra = (g, Y, a, b) => { const q = g.createLinearGradient(0, Y(1.1), 0, Y(0.2)); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 1024, 1144); };
const DIBUJO = {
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

export function marchas(tipo, k) {
  const { raiz, cuerpo, aire, m, lacado, pon, tubo, recta, ambos, caja, cil, rueda, goma, metal, acero, fundido, negro, mate, asiento, roja, luz, vidrio, cristal, ambar, matricula } = k, F = FICHA[tipo];
  const tubos = lacado(F.color), pinta = aire || libreria(DIBUJO[tipo], F.color), dos = lacado(F.segundo, 0.1), oro = m('#b98d3a', { metalness: 0.9, roughness: 0.35 }), llanta = F.radios > 9 ? m(F.llanta, { metalness: 0.8, roughness: 0.35 }) : lacado(F.llanta, 0.4), titanio = m('#8f8a84', { metalness: 0.95, roughness: 0.3 });
  const trail = tipo === 'trail', sport = tipo === 'deportiva', [Rt, Rd] = F.R, [zt, zd] = F.eje, [zp, yp] = F.pipa;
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
  if (trail) { bulto([[0, 0.93, -0.1, 0.12, 0.05], [0, 0.94, -0.3, 0.15, 0.06], [0, 0.99, -0.48, 0.14, 0.06], [0, 1.0, -0.68, 0.11, 0.045]], asiento); placa([[-0.12, 0.86], [-0.3, 0.84], [-0.72, 0.95], [-0.8, 0.93], [-0.7, 0.86], [-0.3, 0.7], [-0.12, 0.66]], 0.2, dos, 0.02); }
  else { bulto([[0, 0.81, -0.14, 0.1, 0.045], [0, 0.8, -0.28, 0.135, 0.05], [0, 0.83, -0.42, 0.13, 0.05], [0, 0.875, -0.5, 0.1, 0.03]], asiento); const afina = (z) => 0.34 + 0.66 * paso(z, sport ? -0.96 : -0.82, -0.34);
    if (sport) { placa([[-0.14, 0.69], [-0.16, 0.79], [-0.34, 0.815], [-0.5, 0.9], [-0.72, 1.0], [-0.95, 1.06], [-0.965, 1.035], [-0.84, 0.965], [-0.6, 0.84], [-0.38, 0.72]], 0.25, pinta, 0.03, afina); placa([[-0.3, 0.73], [-0.62, 0.845], [-0.86, 0.965], [-0.8, 0.915], [-0.56, 0.79], [-0.34, 0.69]], 0.2, mate, 0.01, afina); }
    else { placa([[-0.14, 0.68], [-0.16, 0.775], [-0.4, 0.805], [-0.56, 0.87], [-0.78, 0.955], [-0.84, 0.95], [-0.8, 0.9], [-0.58, 0.79], [-0.36, 0.71]], 0.24, pinta, 0.025, afina); placa([[-0.3, 0.72], [-0.6, 0.79], [-0.78, 0.885], [-0.72, 0.83], [-0.5, 0.73], [-0.32, 0.67]], 0.19, mate, 0.01, afina); }
    bulto([[0, sport ? 0.94 : 0.9, -0.5, 0.1, 0.03], [0, sport ? 0.985 : 0.935, -0.68, 0.08, 0.03], [0, sport ? 1.01 : 0.95, -0.82, 0.05, 0.02]], sport ? dos : asiento); }
  const zc = trail ? -0.82 : sport ? -0.93 : -0.86, yc = trail ? 0.91 : sport ? 1.01 : 0.925; ambos((s) => { pon(cuerpo, caja(0.065, 0.014, 0.02), roja, s * 0.032, yc + 0.012, zc - 0.012, 0, s * 0.3, s * 0.3); pon(cuerpo, caja(0.04, 0.01, 0.02), roja, s * 0.03, yc - 0.012, zc - 0.006, 0, s * 0.3, s * 0.3); }); recta(cuerpo, [0, yc - 0.03, zc + 0.05], [0, yc - 0.3, zc - 0.06], 0.014, negro); const mat = pon(cuerpo, caja(0.2, 0.15, 0.006), mate, 0, yc - 0.34, zc - 0.07); mat.rotation.x = 0.25; const pla = pon(cuerpo, new T.PlaneGeometry(0.19, 0.14).rotateY(Math.PI), matricula(), 0, yc - 0.341, zc - 0.0745); pla.rotation.x = 0.25; ambos((s) => pon(cuerpo, caja(0.05, 0.018, 0.03), ambar, s * 0.12, yc - 0.17, zc - 0.02));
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
    const ey = sport ? 1.03 : hy + 0.17, ez = sport ? 0.5 : hz + 0.06, ex = sport ? 0.3 : hx - 0.02; tubo(dir, [sport ? Q(s * 0.16, 0.96, 0.55) : Q(s * (hx - 0.1), hy, hz), Q(s * (ex - 0.03), ey - 0.05, ez), Q(s * ex, ey, ez)], 0.006, negro); const esp = pon(dir, tripa([[-0.06, 0, 0, 0.012, 0.026], [0, 0.005, 0, 0.016, 0.036], [0.07, 0, 0, 0.012, 0.024]], 16, 10), negro, ...Q(s * (ex + 0.03), ey, ez)); void esp;
    if (trail) pon(dir, tripa([[s * 0.24, hy - yp, hz - zp + 0.1, 0.02, 0.05], [s * 0.34, hy - yp + 0.01, hz - zp + 0.12, 0.022, 0.06], [s * 0.44, hy - yp, hz - zp + 0.04, 0.016, 0.04]], 14, 12), negro);
  });
  for (const y of [yp + 0.04, yp - 0.13]) pon(dir, caja(0.25, 0.035, 0.08), negro, ...Q(0, y, kx(y))); pon(dir, caja(0.13, 0.07, 0.02), vidrio, ...Q(0, yp + 0.1, zp + 0.06), 0.9);
  { const y0 = trail ? Rd + Rd + 0.09 : Rd + Rd + 0.025, a = trail ? 0.02 : 0; pon(dir, tripa([[...Q(0, y0 - 0.12 - a, zd - 0.24), 0.07, 0.008], [...Q(0, y0 - 0.01, zd - 0.1), 0.075, 0.018], [...Q(0, y0 + 0.005, zd + 0.03), 0.078, 0.02], [...Q(0, y0 - 0.05, zd + 0.17), 0.06, 0.012], [...Q(0, y0 - 0.13, zd + 0.25), 0.035, 0.005]], 18, 16), pinta); }
  fundir(dir); const delantera = rueda(dir, Rd - yp, zd - zp, F.ancho[1], 0.14, { R: Rd, r: Rd - (trail ? 0.075 : 0.07), color: llanta, taco: trail, radios: F.radios });

  // Piloto: la postura sale de dónde están el asiento, el manillar y las estriberas
  const p = new T.Group(); cuerpo.add(p); const traje = (c) => aire || prenda(mono(F.banda, sport ? '#14171b' : '#1b1e20', F.claro ?? '#eceded'), c, F.cadera, F.hombro, { roughness: sport ? 0.38 : 0.7 }), tela = (c, r = 0.85) => m(c, { roughness: r, normalMap: relieve }), ch = traje(F.chaqueta), ba = m(F.banda, { roughness: 0.6 }), pa = sport ? m(F.pantalon, { roughness: 0.45 }) : tela(F.pantalon, 0.95), gu = m('#17191a', { roughness: 0.7 }), casco = (() => { const k = lacado(aire ? '#fff' : '#ffffff', 0.05); if (!aire) k.map = lienzo(512, 256, (g) => { g.fillStyle = F.casco; g.fillRect(0, 0, 512, 256); for (const c of [0, 256]) { g.fillStyle = F.banda; g.beginPath(); for (const q of [[20, 60], [150, 20], [236, 60], [160, 52], [60, 110]]) g.lineTo(c + q[0], q[1]); g.fill(); g.fillStyle = '#15181a'; g.beginPath(); for (const q of [[20, 150], [110, 118], [236, 150], [236, 256], [20, 256]]) g.lineTo(c + q[0], q[1]); g.fill(); } }); return k; })(), tinte = lacado(F.banda), visor = m('#0d1013', { roughness: 0.05, metalness: 0.8 });
  const G = (pts, mt, l = 20, n) => pon(p, tripa(pts, l, n), mt), [cy, cz] = F.cadera, [oy, oz] = F.hombro, mez = (t, dy = 0, dz = 0) => [0, cy + (oy - cy) * t + dy, cz + (oz - cz) * t + dz], arco = sport ? 0.07 : 0.03, giro = Math.atan2(oz - cz, oy - cy);
  G([[...mez(-0.14), 0.16, 0.12], [...mez(0.1), 0.155, 0.12], [...mez(0.5, arco, -arco), 0.17, 0.12], [...mez(0.88, arco * 0.5, -arco * 0.5), 0.19, 0.11], [...mez(1.05), 0.08, 0.075]], ch, 26, 26); G([[...mez(-0.2), 0.165, 0.13], [...mez(0.02), 0.162, 0.125]], pa, 24, 5); if (sport) G([[...mez(0.72, 0.13, -0.13), 0.06, 0.045], [...mez(0.98, 0.1, -0.13), 0.07, 0.06], [...mez(1.12, 0.06, -0.1), 0.05, 0.03]], ch);
  const [rx, ry, rz] = F.rodilla, [px, py, pz] = F.pie;
  ambos((s) => {
    G([[s * 0.09, cy - 0.03, cz + 0.02, 0.09, 0.1], [s * (rx + 0.08) * 0.62, (cy + ry) / 2 + 0.02, (cz + rz) / 2, 0.084, 0.088], [s * rx, ry, rz, 0.062, 0.066]], pa); G([[s * rx, ry + 0.01, rz - 0.01, 0.063, 0.066], [s * (rx + px) / 2, (ry + py) / 2, (rz + pz) / 2 - 0.02, 0.06, 0.064], [s * px, py + 0.06, pz - 0.03, 0.047, 0.05]], pa); G([[s * rx, ry + 0.06, rz + 0.035, 0.045, 0.02], [s * rx, ry - 0.05, rz + 0.045, 0.045, 0.02]], sport ? ba : gu, 14, 6);
    G([[s * (rx + 2 * px) / 3, py + 0.2, pz + (rz - pz) * 0.3, 0.054, 0.058], [s * px, py + 0.07, pz - 0.03, 0.048, 0.052]], gu, 16, 8); G([[s * px, py + 0.05, pz - 0.06, 0.042, 0.04], [s * (px + 0.005), py + 0.035, pz + 0.04, 0.046, 0.036], [s * (px + 0.01), py + 0.02, pz + 0.16, 0.038, 0.024]], gu); pon(p, caja(0.085, 0.018, 0.25), negro, s * (px + 0.005), py - 0.002, pz + 0.05);
    const hom = [s * 0.17, oy - 0.05, oz - 0.02], ma = [s * hx, hy + 0.03, hz - 0.05], co = [s * (hx + 0.06), (hom[1] + ma[1]) / 2 - (sport ? 0.05 : 0.1), (hom[2] + ma[2]) / 2 - 0.07];
    G([[...hom, 0.078, 0.08], [(hom[0] + co[0]) / 2 + s * 0.01, (hom[1] + co[1]) / 2, (hom[2] + co[2]) / 2, 0.066, 0.068], [...co, 0.054, 0.056]], ch); G([[...co, 0.055, 0.057], [(co[0] + ma[0]) / 2, (co[1] + ma[1]) / 2, (co[2] + ma[2]) / 2, 0.048, 0.048], [...ma, 0.037, 0.037]], ch);
    G([[ma[0], ma[1], ma[2] - 0.03, 0.04, 0.036], [s * hx, hy + 0.025, hz - 0.01, 0.048, 0.036], [s * hx, hy + 0.005, hz + 0.03, 0.042, 0.028]], gu, 14, 8);
  });
  const cabeza = new T.Group(); cabeza.position.set(0, oy + 0.2 - giro * 0.06, oz + 0.06 + Math.max(0, giro) * 0.1); p.add(cabeza); const K = (geo, mt, x, y, z, a, b, c) => { const o = pon(cabeza, geo, mt, x, y, z); o.scale.set(a, b, c); };
  K(new T.SphereGeometry(0.145, 36, 28), casco, 0, 0, 0, 0.9, 1.02, 1.1); K(new T.SphereGeometry(0.13, 32, 22), casco, 0, -0.06, 0.035, 0.9, 0.78, 1.1); K(new T.SphereGeometry(0.1465, 40, 18, Math.PI * 0.08, Math.PI * 0.84, 1.12, 0.62), visor, 0, 0.005, 0.006, 0.92, 1.02, 1.11);
  for (const x of [-0.035, 0.035]) pon(cabeza, new T.TorusGeometry(0.147, 0.008, 8, 40, Math.PI * 0.72).rotateZ(0.5).rotateY(Math.PI / 2), tinte, x, 0.004, 0).scale.set(1, 1, 1.05); pon(cabeza, caja(0.07, 0.014, 0.01), negro, 0, -0.1, 0.158); pon(cabeza, new T.CylinderGeometry(0.095, 0.085, 0.06, 24), negro, 0, -0.14, -0.02);
  if (trail) { const v = pon(cabeza, plastico([[0, 0.1], [0.12, 0.12], [0.26, 0.095], [0.13, 0.085], [0, 0.07]], 0.19, true, 0.01), casco); void v; } if (sport) pon(cabeza, tripa([[0, 0.1, -0.08, 0.04, 0.02], [0, 0.07, -0.16, 0.05, 0.025], [0, 0.03, -0.2, 0.03, 0.01]], 14, 10), casco); fundir(cabeza); fundir(p);

  raiz.ver = (e) => {
    raiz.position.set(e.x, e.y, e.z); raiz.rotation.y = e.h; raiz.rotation.x = e.cabeceo ?? 0; cuerpo.rotation.z = e.incl; cuerpo.position.y = Math.abs(Math.sin(e.incl)) * 0.06 + 0.008;
    trasera.rotation.x = delantera.rotation.x = (e.rueda ?? 0) * 0.82; dir.rotation.y = e.manillar ?? 0; p.position.x = -e.incl * (sport ? 0.2 : 0.1); p.rotation.z = e.incl * (sport ? 0.2 : 0.1); cabeza.rotation.set(sport ? -0.12 : 0, -e.incl * 0.35, -e.incl * 0.55);
  };
  return raiz;
}
