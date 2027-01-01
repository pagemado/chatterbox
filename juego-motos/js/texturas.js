// Texturas pintadas por código: ninguna imagen viene de fuera.
import * as T from 'three';
import { azar } from './sim.js';

export function lienzo(w, h, pinta, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (!o.datos) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (o.repite) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

// Ruido fractal que encaja consigo mismo. rgb = tres escalas distintas.
const LADO = 256;
function fractal(semilla, celdas, octavas) {
  const r = azar(semilla), f = new Float32Array(LADO * LADO); let amp = 0.5, tot = 0;
  for (let o = 0; o < octavas; o++, celdas *= 2, amp *= 0.55) {
    const g = Float32Array.from({ length: celdas * celdas }, r); tot += amp;
    for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
      const u = (x / LADO) * celdas, v = (y / LADO) * celdas, i = u | 0, j = v | 0, a = (u - i) ** 2 * (3 - 2 * (u - i)), b = (v - j) ** 2 * (3 - 2 * (v - j)), i1 = (i + 1) % celdas, j1 = (j + 1) % celdas;
      f[y * LADO + x] += amp * ((g[j * celdas + i] * (1 - a) + g[j * celdas + i1] * a) * (1 - b) + (g[j1 * celdas + i] * (1 - a) + g[j1 * celdas + i1] * a) * b);
    }
  }
  return f.map((v) => v / tot);
}
function datos(px) { const t = new T.DataTexture(px, LADO, LADO); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }
const A = fractal(3, 4, 6), B = fractal(9, 16, 4), C = fractal(5, 64, 2);
export const ruido = (() => { const px = new Uint8Array(LADO * LADO * 4); for (let i = 0; i < A.length; i++) px.set([A[i] * 255, B[i] * 255, C[i] * 255, 255], i * 4); return datos(px); })();
function normales(f, fuerza) {
  const px = new Uint8Array(LADO * LADO * 4), v = (x, y) => f[((y + LADO) % LADO) * LADO + ((x + LADO) % LADO)];
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
    const a = (v(x - 1, y) - v(x + 1, y)) * fuerza, b = (v(x, y - 1) - v(x, y + 1)) * fuerza, l = Math.hypot(a, b, 1);
    px.set([(a / l * 0.5 + 0.5) * 255, (b / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255, 255], (y * LADO + x) * 4);
  }
  return datos(px);
}
export const relieve = normales(B.map((v, i) => v * 0.5 + C[i] * 0.5), 4), ondas = normales(A, 7);

// Una sola copia de cada textura, compartida por todas las casas.
const hechas = new Map();
export const una = (clave, f) => { if (!hechas.has(clave)) hechas.set(clave, f()); return hechas.get(clave); };
// Saca el relieve del propio dibujo: lo oscuro queda hundido y lo claro sobresale.
export function relieveDe(tex, fuerza = 2) {
  const c = tex.image, w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
  const t = lienzo(w, h, (g) => { const im = g.createImageData(w, h), o = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (L[y * w + ((x + w - 1) % w)] - L[y * w + ((x + 1) % w)]) * fuerza, b = (L[((y + 1) % h) * w + x] - L[((y + h - 1) % h) * w + x]) * fuerza, q = 127.5 / Math.hypot(a, b, 1), k = (y * w + x) * 4; o[k] = a * q + 127.5; o[k + 1] = b * q + 127.5; o[k + 2] = q + 127.5; o[k + 3] = 255; } g.putImageData(im, 0, 0); }, { datos: true });
  t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; return t;
}

export function pista(tipo) {
  const r = azar(7), K = 1024;
  const dibuja = (g, color) => {
    const tierra = tipo === 'tierra', base = tierra ? [150, 112, 74] : tipo === 'mojado' ? [62, 65, 69] : [104, 103, 102];
    const im = g.createImageData(K, K);
    for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) {
      const n = A[((y >> 2) % LADO) * LADO + ((x >> 2) % LADO)], f = B[((y >> 1) % LADO) * LADO + ((x >> 1) % LADO)], u = x / K;
      // Rodadas: dos carriles con dos huellas cada uno.
      let h = 0; for (const c of [0.17, 0.34, 0.66, 0.83]) h += Math.exp(-(((u - c - (n - 0.5) * 0.03) / 0.04) ** 2));
      const k = 0.72 + n * 0.34 + (f - 0.5) * 0.3 + (r() - 0.5) * (tierra ? 0.16 : 0.24) - h * (tierra ? 0.13 : 0.09), o = (y * K + x) * 4;
      im.data[o] = base[0] * k; im.data[o + 1] = base[1] * k; im.data[o + 2] = base[2] * k; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    if (tierra) {
      for (let i = 0; i < 1500; i++) { const x = r() * K, y = r() * K, s = 0.8 + r() * r() * 6; g.fillStyle = `rgba(70,48,30,.45)`; g.beginPath(); g.ellipse(x + 1, y + 1.5, s, s * 0.7, r() * 3, 0, 7); g.fill(); const q = 130 + r() * 70; g.fillStyle = `rgb(${q},${q * 0.86},${q * 0.68})`; g.beginPath(); g.ellipse(x, y, s, s * 0.65, r() * 3, 0, 7); g.fill(); }
      return;
    }
    g.lineWidth = 1.3; for (let i = 0; i < 7; i++) { let x = r() * K, y = r() * K; g.strokeStyle = 'rgba(18,18,20,.42)'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) g.lineTo(x += (r() - 0.5) * 38, y += r() * 24); g.stroke(); }
    const raya = (x, y, w, h) => { for (let i = 0; i < w * h * 0.16; i++) { g.fillStyle = `rgba(236,233,222,${0.5 + r() * 0.45})`; g.fillRect(x + r() * (w - 3), y + r() * (h - 4), 4, 5); } };
    for (let i = 0; i < 26; i++) { const x = r() * K, y = r() * K, s = 14 + r() * 46, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgba(14,14,16,${0.1 + r() * 0.2})`); q.addColorStop(1, 'rgba(14,14,16,0)'); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); }
    raya(52, 0, 15, K); raya(K - 67, 0, 15, K); raya(K / 2 - 7, 0, 14, 420);
  };
  return lienzo(K, K, dibuja, { repite: true });
}

// Árido del firme visto de cerca: piedrecitas apretadas sobre betún oscuro.
export const arido = (tierra) => lienzo(512, 512, (g) => {
  const r = azar(41); g.fillStyle = tierra ? '#8a8a8a' : '#4c4c4c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < (tierra ? 1500 : 7000); i++) { const x = r() * 512, y = r() * 512, s = tierra ? 1 + r() ** 3 * 9 : 1.4 + r() * 3.4, l = (tierra ? 110 : 78) + r() * (tierra ? 90 : 120), a = r() * 3, e = 0.6 + r() * 0.4; for (const [u, v] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { if (x + u < -12 || x + u > 524 || y + v < -12 || y + v > 524) continue; g.fillStyle = 'rgba(20,20,20,.5)'; g.beginPath(); g.ellipse(x + u + 0.8, y + v + 1, s, s * e, a, 0, 7); g.fill(); g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.ellipse(x + u, y + v, s * 0.92, s * e * 0.92, a, 0, 7); g.fill(); } }
}, { repite: true, datos: true });
// Brillo de las fachadas: verde = rugosidad, azul = metal. Solo el cristal refleja.
export const brillo = (alta) => lienzo(512, 320, (g, w, h) => {
  g.fillStyle = 'rgb(0,232,0)'; g.fillRect(0, 0, w, h);
  const vidrio = (x, y, a, b) => { g.fillStyle = 'rgb(0,140,0)'; g.fillRect(x, y, a, b); g.fillStyle = 'rgb(0,14,175)'; for (const k of [0, 1]) g.fillRect(x + 7 + k * (a / 2 - 2), y + 12, a / 2 - 12, b - 20); };
  if (alta) { vidrio(70, 78, 96, 190); vidrio(340, 78, 96, 190); } else { g.fillStyle = 'rgb(0,125,0)'; g.fillRect(214, 84, 96, 236); vidrio(54, 110, 96, 124); vidrio(372, 110, 96, 124); }
}, { datos: true, repite: true });

const tono = (r, h, s, l) => `hsl(${h + (r() - 0.5) * 22},${s + (r() - 0.5) * 14}%,${l + (r() - 0.5) * 16}%)`;
export const hojas = {
  olivo: () => lienzo(256, 256, (g) => { const r = azar(4); for (let i = 0; i < 620; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 104; g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d * 0.85); g.rotate(r() * 6.3); g.fillStyle = tono(r, 82, 20, 24 + (i / 620) * 22); g.beginPath(); g.ellipse(0, 0, 13, 3.4, 0, 0, 7); g.fill(); g.restore(); } }),
  pino: () => lienzo(256, 256, (g) => { const r = azar(6); for (let k = 0; k < 64; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * 90, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.8; g.lineWidth = 1.9; for (let i = 0; i < 26; i++) { const b = r() * 6.283, l = 13 + r() * 15; g.strokeStyle = tono(r, 92, 34, 17 + (k / 64) * 17); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); } } }),
  // Rama de pinsapo: crece de izquierda a derecha.
  pinsapo: () => lienzo(256, 128, (g) => { const r = azar(8), rama = (x, y, a, l, p) => { for (let t = 0; t < l; t += 2.4) { const px = x + Math.cos(a) * t, py = y + Math.sin(a) * t; for (const s of [1, -1]) { const b = a + s * (1 + r() * 0.4), q = 8 * (1 - (t / l) * 0.5); g.lineWidth = 2.1; g.strokeStyle = tono(r, 128, 24, 19 + r() * 15); g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * q, py + Math.sin(b) * q); g.stroke(); } if (p && t > 18 && Math.floor(t / 2.4) % 7 === 0) for (const s of [1, -1]) rama(px, py, a + s * 0.85, (l - t) * 0.42 + 6, 0); } }; rama(4, 64, 0, 236, 1); }),
  hierba: () => lienzo(128, 128, (g) => { const r = azar(2); for (let i = 0; i < 46; i++) { const x = 12 + r() * 104, h = 40 + r() * 80, d = (r() - 0.5) * 46; g.fillStyle = tono(r, 66, 32, 34 + r() * 16); g.beginPath(); g.moveTo(x - 2.4, 128); g.quadraticCurveTo(x, 128 - h * 0.6, x + d, 128 - h); g.quadraticCurveTo(x + 2, 128 - h * 0.5, x + 2.4, 128); g.fill(); } }),
};

// Fachadas encaladas. Una planta por textura: baja (puerta y reja) y alta (balcón).
export function fachada(alta) {
  return lienzo(512, 320, (g, w, h) => {
    const r = azar(alta ? 12 : 11); cal(g, w, h, r);
    const hueco = (x, y, a, b, color) => { g.fillStyle = 'rgba(90,86,80,.35)'; g.fillRect(x - 9, y - 9, a + 18, b + 16); g.fillStyle = '#f3efe6'; g.fillRect(x - 7, y - 9, a + 14, b + 14); g.fillStyle = '#2b2622'; g.fillRect(x, y, a, b); g.fillStyle = color; g.fillRect(x + 3, y + 5, a - 6, b - 5); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, y, a, 9); g.fillRect(x, y, 5, b); };
    const ventana = (x, y, a, b) => { hueco(x, y, a, b, '#4a3626'); for (const k of [0, 1]) { const q = x + 7 + k * (a / 2 - 2), l = g.createLinearGradient(q, y, q + 30, y + b); l.addColorStop(0, '#9fb0b8'); l.addColorStop(0.5, '#6f8089'); l.addColorStop(1, '#55646c'); g.fillStyle = l; g.fillRect(q, y + 12, a / 2 - 12, b - 20); } };
    if (alta) { ventana(70, 78, 96, 190); ventana(340, 78, 96, 190); }
    else {
      hueco(214, 84, 96, 236, '#5f3b22'); g.strokeStyle = '#2f1c10'; g.lineWidth = 3; for (let i = 0; i < 4; i++) for (const k of [0, 1]) g.strokeRect(223 + k * 42, 96 + i * 56, 34, 46); g.fillStyle = '#c29b4b'; g.beginPath(); g.arc(270, 210, 5, 0, 7); g.fill();
      ventana(54, 110, 96, 124); ventana(372, 110, 96, 124);
      const z = g.createLinearGradient(0, 262, 0, 320); z.addColorStop(0, 'rgba(160,128,84,.9)'); z.addColorStop(1, 'rgba(112,90,62,.95)'); g.fillStyle = z; g.fillRect(0, 264, 204, 56); g.fillRect(320, 264, 192, 56);
      const b = g.createLinearGradient(0, 250, 0, 320); b.addColorStop(0, 'rgba(50,42,30,0)'); b.addColorStop(1, 'rgba(50,42,30,.5)'); g.fillStyle = b; g.fillRect(0, 250, w, 70);
    }
    // Sombra suave bajo el alero o el balcón
    const s = g.createLinearGradient(0, 0, 0, 84); s.addColorStop(0, 'rgba(52,54,66,.55)'); s.addColorStop(0.35, 'rgba(60,62,74,.22)'); s.addColorStop(1, 'rgba(60,62,74,0)'); g.fillStyle = s; g.fillRect(0, 0, w, 84);
  }, { repite: true });
}
function cal(g, w, h, r) {
  g.fillStyle = '#f6f3eb'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 10 + r() * 50, q = g.createRadialGradient(x, y, 0, x, y, s), c = r() > 0.5 ? '255,253,246' : '196,188,172'; q.addColorStop(0, `rgba(${c},.11)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); }
  for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(120,112,98,${r() * 0.05})`; g.fillRect(r() * w, 0, 2 + r() * 7, h * (0.2 + r() * 0.5)); }
}
export const encalado = () => lienzo(256, 256, (g, w, h) => cal(g, w, h, azar(14)), { repite: true });
export const tejas = () => lienzo(512, 512, (g) => { const r = azar(15); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const a = x * 64, b = y * 64, l = 33 + r() * 17, h = 13 + r() * 13, q = g.createLinearGradient(a, 0, a + 64, 0); for (let k = 0; k <= 8; k++) q.addColorStop(k / 8, `hsl(${h},${34 + r() * 5}%,${l * (0.3 + 0.95 * Math.sin((k / 8) * Math.PI) ** 0.8)}%)`); g.fillStyle = q; g.fillRect(a, b, 64, 64); const s = g.createLinearGradient(0, b, 0, b + 64); s.addColorStop(0, 'rgba(18,8,4,.75)'); s.addColorStop(0.14, 'rgba(18,8,4,.1)'); s.addColorStop(1, 'rgba(255,230,200,.12)'); g.fillStyle = s; g.fillRect(a, b, 64, 64); for (let k = 0; k < 16; k++) { g.fillStyle = r() > 0.7 ? 'rgba(196,190,150,.28)' : 'rgba(40,28,20,.2)'; g.fillRect(a + 8 + r() * 46, b + r() * 60, 2 + r() * 5, 2 + r() * 4); } } }, { repite: true });
export const corteza = () => lienzo(64, 128, (g, w, h) => { const r = azar(16); g.fillStyle = '#6a5847'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '34,25,18' : '150,128,106'},.4)`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 6 + r() * 22); } }, { repite: true });
export const losas = () => lienzo(256, 256, (g) => { const r = azar(18); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const l = 60 + r() * 13; g.fillStyle = `hsl(${34 + r() * 8},12%,${l}%)`; g.fillRect(i * 64, j * 64, 64, 64); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,250,240' : '70,64,56'},.13)`; g.fillRect(i * 64 + r() * 60, j * 64 + r() * 60, 3, 3); } g.strokeStyle = '#6f6a60'; g.lineWidth = 3; g.strokeRect(i * 64, j * 64, 64, 64); } }, { repite: true });
