// Ropa, cascos y caras del mundo abierto. Cada prenda es un dibujo por código: para añadir una, copia una línea y cámbiale los colores.
import * as T from 'three';
import { mono, letras } from './pintura.js';
import { tripa } from './moto3d.js';
import { crearPiloto } from './pilotos.js';

// Dibujos: X va de lado a lado (metros) y Y de la cintura (0) al hombro (1).
const caja = (g, X, Y, x0, x1, y0, y1, c) => { g.fillStyle = c; g.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); };
const lisa = (txt, tinta, cre) => (g, X, Y, esp) => { if (!esp) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(-0.08), Y(1.02)); g.quadraticCurveTo(X(0), Y(0.9), X(0.08), Y(1.02)); g.stroke(); } if (cre) { g.strokeStyle = tinta; g.lineWidth = 5; g.beginPath(); g.moveTo(X(0), Y(1)); g.lineTo(X(0), Y(-0.2)); g.stroke(); } if (txt) letras(g, txt, X(cre && !esp ? 0.08 : 0), Y(0.66), esp ? 54 : cre ? 20 : 38, tinta); caja(g, X, Y, -0.42, 0.42, -0.1, 0, 'rgba(0,0,0,.18)'); };
const rayas = (a, n = 9) => (g, X, Y) => { for (let i = 0; i < n * 2; i += 2) caja(g, X, Y, -0.42, 0.42, -0.3 + (i * 1.7) / (n * 2), -0.3 + ((i + 1) * 1.7) / (n * 2), a); };
const cuadros = (a, b) => (g, X, Y) => { g.globalAlpha = 0.55; for (let x = -0.42; x < 0.42; x += 0.084) caja(g, X, Y, x, x + 0.042, -0.3, 1.4, a); for (let y = -0.3; y < 1.4; y += 0.17) caja(g, X, Y, -0.42, 0.42, y, y + 0.085, a); g.globalAlpha = 0.8; for (let x = -0.42; x < 0.42; x += 0.084) caja(g, X, Y, x + 0.06, x + 0.066, -0.3, 1.4, b); for (let y = -0.3; y < 1.4; y += 0.17) caja(g, X, Y, -0.42, 0.42, y + 0.12, y + 0.132, b); g.globalAlpha = 1; caja(g, X, Y, -0.004, 0.004, -0.3, 1, '#0006'); };
const flores = (a, b, c) => (g, X, Y) => { for (let i = 0; i < 46; i++) { const x = X(-0.4 + ((i * 0.317) % 0.8)), y = Y(-0.25 + ((i * 0.223) % 1.6)), q = i % 3; if (q === 2) { g.strokeStyle = c; g.lineWidth = 7; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(k + i) * 30, y + Math.sin(k + i) * 30); g.stroke(); } } else { g.fillStyle = q ? a : b; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.257 + i) * 13, y + Math.sin(k * 1.257 + i) * 13, 13, 8, k * 1.257 + i, 0, 7); g.fill(); } g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } } };
const traje = (camisa, corbata) => (g, X, Y, esp) => { if (esp) return; g.fillStyle = camisa; g.beginPath(); g.moveTo(X(-0.07), Y(1.05)); g.lineTo(X(0.07), Y(1.05)); g.lineTo(X(0), Y(0.42)); g.fill(); g.fillStyle = corbata; g.beginPath(); for (const [x, y] of [[-0.016, 1], [0.016, 1], [0.024, 0.55], [0, 0.46], [-0.024, 0.55]]) g.lineTo(X(x), Y(y)); g.fill(); g.strokeStyle = '#0009'; g.lineWidth = 5; for (const s of [1, -1]) { g.beginPath(); g.moveTo(X(s * 0.075), Y(1.04)); g.lineTo(X(0), Y(0.4)); g.stroke(); } caja(g, X, Y, -0.003, 0.003, -0.2, 0.4, '#0008'); caja(g, X, Y, -0.13, -0.08, 0.68, 0.71, camisa); };
const chaleco = (a, b) => (g, X, Y) => { for (const y of [0.18, 0.5]) { caja(g, X, Y, -0.42, 0.42, y, y + 0.1, a); caja(g, X, Y, -0.42, 0.42, y + 0.025, y + 0.075, b); } for (const s of [1, -1]) caja(g, X, Y, s * 0.11 - 0.025, s * 0.11 + 0.025, 0.55, 1.4, b); caja(g, X, Y, -0.004, 0.004, -0.3, 1, '#0006'); };
const chandal = (a) => (g, X, Y, esp) => { for (const s of [1, -1]) for (const k of [0, 0.03]) caja(g, X, Y, s * (0.19 + k) - 0.008, s * (0.19 + k) + 0.008, -0.3, 1.4, a); caja(g, X, Y, -0.42, 0.42, 0.72, 0.78, a); if (!esp) caja(g, X, Y, -0.005, 0.005, -0.3, 1.05, a); else letras(g, 'RASANTE', X(0), Y(0.5), 44, a); };
const equipo = (a, n, b) => (g, X, Y, esp) => { for (let x = -0.42; x < 0.42; x += 0.14) caja(g, X, Y, x, x + 0.07, -0.3, 1.4, a); letras(g, n, X(0), Y(esp ? 0.45 : 0.66), esp ? 150 : 52, b, '#0008'); };
const cuero = (a) => (g, X, Y, esp) => { g.strokeStyle = a; g.lineWidth = 6; g.beginPath(); g.moveTo(X(esp ? -0.2 : 0.05), Y(esp ? 0.8 : 1.05)); g.lineTo(X(esp ? 0.2 : 0.02), Y(esp ? 0.8 : -0.1)); g.stroke(); if (esp) letras(g, 'RASANTE', X(0), Y(0.55), 50, a); else for (const s of [1, -1]) { g.lineWidth = 4; g.beginPath(); g.moveTo(X(s * 0.06), Y(0.5)); g.lineTo(X(s * 0.14), Y(0.56)); g.stroke(); } };

const B = { blanda: true, viste: 'calle' }, C = { ...B, corta: true };
export const ARRIBA = [
  { id: 'proteccion', nombre: 'Chaqueta con protecciones', v: { viste: 'calle', chaqueta: '#3a4043', ropaOscura: '#202426', banda: '#a9cf0c', claro: '#dfe2e2', dorsal: '12' } },
  { id: 'sudadera', nombre: 'Sudadera gris', v: { ...B, capucha: true, falda: true, chaqueta: '#8f979b', dibujo: lisa('RASANTE', '#14201f') } },
  { id: 'sudaderaroja', nombre: 'Sudadera roja', v: { ...B, capucha: true, falda: true, chaqueta: '#b9322b', dibujo: lisa('49 CC', '#fff4dc') } },
  { id: 'camiseta', nombre: 'Camiseta blanca', v: { ...C, falda: true, chaqueta: '#f1eee6', dibujo: lisa('RASANTE', '#ff5a3c') } },
  { id: 'negra', nombre: 'Camiseta negra', v: { ...C, falda: true, chaqueta: '#1e2224', dibujo: lisa('GAS', '#f4b76c') } },
  { id: 'rayas', nombre: 'Marinera de rayas', v: { ...C, falda: true, chaqueta: '#f4f1e8', dibujo: rayas('#1f3f74') } },
  { id: 'equipo', nombre: 'Camiseta de fútbol', v: { ...C, falda: true, chaqueta: '#f3f3ef', dibujo: equipo('#2b8a57', '10', '#fff') } },
  { id: 'playa', nombre: 'Camisa de flores', v: { ...C, falda: true, chaqueta: '#2390a8', dibujo: flores('#ff7a5f', '#fff4dc', '#14564f') } },
  { id: 'cuadros', nombre: 'Camisa de cuadros', v: { ...B, falda: true, chaqueta: '#c7402f', dibujo: cuadros('#4b1410', '#f0e0c0') } },
  { id: 'chandal', nombre: 'Chándal azul', v: { ...B, chaqueta: '#1f4fa8', dibujo: chandal('#f4f5f6') } },
  { id: 'vaquera', nombre: 'Cazadora vaquera', v: { ...B, chaqueta: '#4d76a8', dibujo: lisa('', '#d8c08a', true) } },
  { id: 'cuero', nombre: 'Chupa de cuero', v: { ...B, brilla: true, chaqueta: '#1a1a1c', dibujo: cuero('#c9ccce') } },
  { id: 'marron', nombre: 'Cuero marrón clásico', v: { ...B, brilla: true, chaqueta: '#6b3f22', dibujo: cuero('#d6b27a') } },
  { id: 'reparto', nombre: 'Reparto a domicilio', v: { ...B, mochila: true, banda: '#ffd23c', chaqueta: '#f0641e', dibujo: lisa('A TODO GAS', '#fff', true) } },
  { id: 'mecanica', nombre: 'Mono de taller', v: { ...B, falda: true, chaqueta: '#31528a', dibujo: lisa('TALLER', '#f4b76c', true) } },
  { id: 'reflectante', nombre: 'Chaleco reflectante', v: { ...B, chaqueta: '#d6ef22', dibujo: chaleco('#f0641e', '#eef2f2') } },
  { id: 'traje', nombre: 'Traje con corbata', v: { ...B, falda: true, chaqueta: '#22262e', dibujo: traje('#f4f5f6', '#b8292f') } },
  { id: 'crosrojo', nombre: 'Motocross rojo', v: { viste: 'campo', chaqueta: '#d3263c', ropaOscura: '#1c1f22', banda: '#ffd23c', claro: '#fff', dorsal: '22', guante: '#d3263c' } },
  { id: 'crosverde', nombre: 'Motocross lima', v: { viste: 'campo', chaqueta: '#f1f3ee', ropaOscura: '#22292c', banda: '#8fd022', claro: '#14201f', dorsal: '18', guante: '#8fd022' } },
  { id: 'rally', nombre: 'Rally del desierto', v: { viste: 'campo', chaqueta: '#e9e4d6', ropaOscura: '#0d5d66', banda: '#f07a1e', claro: '#f4f1e8', dorsal: '27', guante: '#e8e4d8' } },
  { id: 'pistaazul', nombre: 'Mono de circuito azul', v: { viste: 'circuito', chaqueta: '#e9ecef', ropaOscura: '#14171b', banda: '#1d5fc0', claro: '#d01f2d', dorsal: '10' } },
  { id: 'pistanegro', nombre: 'Mono de circuito negro', v: { viste: 'circuito', chaqueta: '#17191b', ropaOscura: '#2a2d31', banda: '#ff5a3c', claro: '#f4f1e8', dorsal: '7' } },
  { id: 'pistarosa', nombre: 'Mono de circuito rosa', v: { viste: 'circuito', chaqueta: '#f4f1f2', ropaOscura: '#3a2146', banda: '#ef4f93', claro: '#37c2c9', dorsal: '5' } },
];
export const PANTALON = [
  { id: 'vaquero', nombre: 'Vaquero', v: { pantalon: '#35506f' } }, { id: 'claro', nombre: 'Vaquero claro', v: { pantalon: '#7f9dbb' } }, { id: 'negro', nombre: 'Negro', v: { pantalon: '#1c1f21' } }, { id: 'beis', nombre: 'Beis', v: { pantalon: '#b39b74' } }, { id: 'verde', nombre: 'Militar', v: { pantalon: '#55603f' } },
  { id: 'gris', nombre: 'Gris chándal', v: { pantalon: '#80868a' } }, { id: 'azul', nombre: 'Azul chándal', v: { pantalon: '#1f4fa8' } }, { id: 'taller', nombre: 'Taller', v: { pantalon: '#31528a' } }, { id: 'rojo', nombre: 'Rojo', v: { pantalon: '#a72b28' } }, { id: 'blanco', nombre: 'Blanco', v: { pantalon: '#e7e7e3' } }, { id: 'turquesa', nombre: 'Turquesa', v: { pantalon: '#1f4f58' } },
];
export const CALZADO = [
  { id: 'bota', nombre: 'Botas negras', v: { bota: '#1b1d1f' } }, { id: 'botablanca', nombre: 'Botas blancas', v: { bota: '#ece8dc' } }, { id: 'botamarron', nombre: 'Botas marrones', v: { bota: '#6b4426' } },
  { id: 'zapatilla', nombre: 'Zapatillas blancas', v: { bota: '#eceef0', zapatilla: true } }, { id: 'zapanegra', nombre: 'Zapatillas negras', v: { bota: '#202326', zapatilla: true } }, { id: 'zaparoja', nombre: 'Zapatillas rojas', v: { bota: '#d8332a', zapatilla: true } },
];
const K = (casco, cascoOscuro, cascoClaro, banda2, lente, tipoCasco = 'calle') => ({ casco, cascoOscuro, cascoClaro, banda2, lente, tipoCasco });
export const CASCO = [
  { id: 'gris', nombre: 'Integral gris', v: K('#d9dbdc', '#16191b', '#f1efe8', '#a9cf0c', '#10151a') }, { id: 'negro', nombre: 'Integral negro', v: K('#1b1d20', '#0f1113', '#c9ccce', '#4a4f54', '#10151a') }, { id: 'rojo', nombre: 'Integral rojo', v: K('#c9252b', '#16191b', '#ffffff', '#ffd23c', '#2b3f66') }, { id: 'azul', nombre: 'Integral azul', v: K('#1f5fc4', '#0f1e3c', '#ffffff', '#ff7a2f', '#7a4a1a') },
  { id: 'rosa', nombre: 'Integral rosa', v: K('#f2a5c4', '#3a2146', '#ffffff', '#37c2c9', '#3a2a66') }, { id: 'carreras', nombre: 'De circuito', v: K('#f2f4f5', '#14171b', '#d01f2d', '#1d5fc0', '#2b3f66', 'circuito') }, { id: 'cross', nombre: 'De motocross', v: K('#f1f3ee', '#22292c', '#fff', '#8fd022', '#d8761c', 'campo') }, { id: 'crossrojo', nombre: 'De motocross rojo', v: K('#d3263c', '#1c1f22', '#fff', '#ffd23c', '#2b3f66', 'campo') },
  { id: 'jet', nombre: 'Abierto crema', v: K('#efe3c6', '#7a4a2c', '#fff', '#b8332c', '#5a4a36', 'jet') }, { id: 'jetverde', nombre: 'Abierto menta', v: K('#a9d3c8', '#2c3f38', '#fff', '#efe3c6', '#26302e', 'jet') },
];
export const PELO = [{ id: 'corto', nombre: 'Corto' }, { id: 'largo', nombre: 'Melena' }, { id: 'rizado', nombre: 'Rizado' }, { id: 'mono', nombre: 'Moño' }, { id: 'rapado', nombre: 'Rapado' }, { id: 'cresta', nombre: 'Cresta' }, { id: 'gorra', nombre: 'Gorra' }, { id: 'gorro', nombre: 'Gorro de lana' }];
export const TONO = [['castano', 'Castaño', '#3b2418'], ['negro', 'Negro', '#15110f'], ['rubio', 'Rubio', '#c59a52'], ['pelirrojo', 'Pelirrojo', '#a4481f'], ['cano', 'Canoso', '#a9a7a3'], ['azul', 'Azul', '#2b6fd0'], ['rosa', 'Rosa', '#e0588f']].map(([id, nombre, color]) => ({ id, nombre, color }));
export const PIEL = ['#f3cfae', '#e0ac86', '#c98d66', '#a56c48', '#7a4b2f', '#56331f'].map((color, i) => ({ id: 'p' + i, nombre: 'Tono ' + (i + 1), color }));
// Conjuntos completos: un toque y te cambias de arriba abajo.
export const CONJUNTOS = [
  ['barrio', 'De barrio', 'sudadera', 'vaquero', 'zapatilla', 'gris'], ['verano', 'Verano', 'camiseta', 'claro', 'zaparoja', 'jet'], ['rockera', 'Cuero y carretera', 'cuero', 'negro', 'bota', 'negro'], ['clasico', 'Clásico', 'marron', 'beis', 'botamarron', 'jet'], ['playero', 'Playa', 'playa', 'beis', 'zapatilla', 'jetverde'], ['deporte', 'Chándal', 'chandal', 'azul', 'zapatilla', 'azul'],
  ['motocross', 'Motocross', 'crosrojo', 'negro', 'botablanca', 'crossrojo'], ['lima', 'Motocross lima', 'crosverde', 'negro', 'botablanca', 'cross'], ['desierto', 'Rally', 'rally', 'turquesa', 'botablanca', 'cross'], ['circuito', 'Circuito', 'pistaazul', 'blanco', 'botablanca', 'carreras'], ['noche', 'Circuito negro', 'pistanegro', 'negro', 'bota', 'negro'], ['rosa', 'Circuito rosa', 'pistarosa', 'blanco', 'botablanca', 'rosa'],
  ['taller', 'Taller', 'mecanica', 'taller', 'bota', 'gris'], ['repartidor', 'Reparto', 'reparto', 'negro', 'zapanegra', 'rojo'], ['oficina', 'De traje', 'traje', 'negro', 'bota', 'negro'], ['obra', 'Reflectante', 'reflectante', 'azul', 'botamarron', 'gris'], ['leñador', 'Campo', 'cuadros', 'vaquero', 'botamarron', 'jet'], ['futbol', 'Fútbol', 'equipo', 'blanco', 'zapanegra', 'azul'],
].map(([id, nombre, arriba, pantalon, calzado, casco]) => ({ id, nombre, look: { arriba, pantalon, calzado, casco } }));

export const INICIAL = { arriba: 'sudadera', pantalon: 'vaquero', calzado: 'zapatilla', casco: 'gris', pelo: 'corto', tono: 'castano', piel: 'p1' };
const busca = (l, id) => l.find((x) => x.id === id) ?? l[0];
// Traduce lo elegido a las opciones de crearPiloto.
export function montarRopa(look = {}, aPie = false) {
  const l = { ...INICIAL, ...look }, a = busca(ARRIBA, l.arriba).v, c = busca(CASCO, l.casco).v;
  return { calle: false, zapatilla: false, corta: false, mochila: a.viste === 'campo', guante: '#1a1c1e', ...a, ...busca(PANTALON, l.pantalon).v, ...busca(CALZADO, l.calzado).v, ...c, piel: busca(PIEL, l.piel).color, colorPelo: busca(TONO, l.tono).color, pelo: l.pelo, sinGuantes: !!a.corta || (aPie && !!a.blanda) };
}

// Cara y pelo. C coloca una forma en la cabeza; M fabrica la posición.
export function cabeza(C, M, m, F, piel, conCasco) {
  const pelo = m(F.colorPelo ?? '#3b2418', { roughness: 0.8 }), bl = m('#f5f2ec', { roughness: 0.3 }), iris = m('#3a2416', { roughness: 0.2 }), boca = m('#a4544a', { roughness: 0.6 }), tela = m(F.banda2 ?? '#b8332c', { roughness: 0.9 }), B = (r, a, b, c, n = 22) => new T.SphereGeometry(r, n, Math.round(n * 0.7)).scale(a, b, c), e = conCasco ? 0.92 : 1;
  C(tripa([[0, -0.15, -0.02, 0.05, 0.054], [0, -0.07, -0.01, 0.05, 0.056]], 16, 4), piel); C(B(0.1 * e, 0.84, 1.12, 0.98), piel, M(0, 0.01, 0.0)); C(tripa([[0, -0.1 * e, 0.045, 0.02, 0.022], [0, -0.07, 0.035, 0.056, 0.05], [0, -0.02, 0.02, 0.074, 0.07]], 20, 8), piel);
  C(tripa([[0, 0.022, 0.09, 0.008, 0.008], [0, -0.006, 0.106, 0.012, 0.012], [0, -0.018, 0.103, 0.016, 0.009]], 10, 8), piel); C(tripa([[-0.024, -0.052, 0.084, 0.003, 0.003], [0, -0.055, 0.094, 0.006, 0.006], [0.024, -0.052, 0.084, 0.003, 0.003]], 8, 8), boca);
  for (const s of [1, -1]) { C(B(0.0145, 1.1, 0.75, 0.7, 12), bl, M(s * 0.032, 0.022, 0.082)); C(B(0.0075, 1, 1, 0.6, 10), iris, M(s * 0.032, 0.022, 0.0915)); C(tripa([[s * 0.016, 0.043, 0.095, 0.003, 0.004], [s * 0.033, 0.049, 0.091, 0.005, 0.005], [s * 0.052, 0.043, 0.077, 0.002, 0.003]], 8, 6), pelo); C(B(0.022, 0.4, 1, 0.7, 12), piel, M(s * 0.083, 0.0, -0.005)); }
  if (conCasco) return; const t = F.pelo ?? 'corto', gorra = t === 'gorra', gorro = t === 'gorro';
  const gorro0 = (r, mt, y = 0.03, z = -0.012, sx = 0.88, sy = 1.06, sz = 1.0, hasta = 1.75) => C(new T.SphereGeometry(r, 26, 16, 0, 6.2832, 0, hasta).scale(sx, sy, sz).rotateX(-0.32), mt, M(0, y, z));
  if (t !== 'rapado') gorro0(0.1075, pelo); else gorro0(0.1025, pelo, 0.022, -0.006);
  if (t === 'corto' || gorra) C(tripa([[0, -0.07, -0.075, 0.05, 0.02], [0, -0.01, -0.092, 0.075, 0.025]], 14, 6), pelo); if (t === 'corto') C(tripa([[-0.06, 0.085, 0.06, 0.02, 0.014], [0, 0.103, 0.075, 0.03, 0.02], [0.062, 0.08, 0.058, 0.018, 0.012]], 12, 8), pelo);
  if (t === 'largo') { C(tripa([[0, 0.05, -0.085, 0.085, 0.035], [0, -0.08, -0.095, 0.1, 0.035], [0, -0.2, -0.1, 0.085, 0.024]], 18, 12), pelo); for (const s of [1, -1]) C(tripa([[s * 0.055, 0.09, 0.05, 0.02, 0.02], [s * 0.09, 0.02, 0.02, 0.018, 0.035], [s * 0.088, -0.12, -0.02, 0.016, 0.03]], 12, 10), pelo); }
  if (t === 'rizado') for (let i = 0; i < 60; i++) { const a = i * 2.4, v = 1 - (i / 60) * 1.25, q = Math.sqrt(Math.max(0, 1 - v * v)), z = Math.sin(a) * q; if (z > 0.55 && v < 0.55) continue; C(B(0.032, 1, 1, 1, 9), pelo, M(Math.cos(a) * q * 0.1, 0.035 + v * 0.1, z * 0.098 - 0.015)); }
  if (t === 'mono') { C(B(0.046, 1, 0.95, 1, 16), pelo, M(0, 0.115, -0.085)); C(new T.TorusGeometry(0.03, 0.008, 8, 18), tela, M(0, 0.095, -0.065, 0.9)); }
  if (t === 'cresta') for (let i = 0; i < 9; i++) { const a = -0.55 + i * 0.3; C(new T.ConeGeometry(0.022, 0.1, 7).scale(0.7, 1, 1.3), pelo, M(0, 0.03 + Math.cos(a) * 0.145, 0.0 - Math.sin(a) * 0.135, -a)); }
  if (gorra || gorro) { gorro0(0.1145, tela, 0.034, -0.01, 0.88, gorro ? 1.14 : 1.02, 1.0, gorro ? 1.6 : 1.5); if (gorra) { C(tripa([[0, 0.07, 0.07, 0.07, 0.006], [0, 0.066, 0.13, 0.066, 0.006], [0, 0.056, 0.17, 0.045, 0.004]], 18, 8), tela); C(B(0.01, 1, 0.6, 1, 8), tela, M(0, 0.146, -0.045)); } else { C(new T.TorusGeometry(0.1, 0.018, 8, 28).scale(0.9, 1, 1).rotateX(Math.PI / 2 - 0.3), tela, M(0, 0.052, -0.008)); C(B(0.03, 1, 1, 1, 12), m('#f1eee6', { roughness: 1 }), M(0, 0.165, -0.05)); } }
}

// Personaje a pie. raiz.ver({x,y,z,h,fase,v,t})
export function crearPersonaje(ropa, conCasco = false) {
  const m = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.6, normalScale: new T.Vector2(0.22, 0.22), ...o }), lacado = (color, metalness = 0) => new T.MeshPhysicalMaterial({ color, metalness, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.6 });
  const g = new T.Group(), p = crearPiloto({ aire: null, m, lacado, negro: m('#1b1d1f') }, { estilo: 'calle', banda: '#a9cf0c', ...ropa, aPie: true, cabeza: !conCasco, cadera: [0.93, 0], hombro: [1.405, 0.0], mano: [0.25, 0.92, 0.3], pie: [0.1, 0.006, 0.045], abre: 0.05 }, [0, 1, 0]); g.add(p);
  g.ver = (e) => { g.position.set(e.x, e.y, e.z); g.rotation.y = e.h; p.anda(e.fase ?? 0, e.v ?? 0, e.t ?? 0); }; g.dispose = p.dispose; return g;
}
