// Caja de cambios de seis marchas, a mano o automática.
// TOPES: velocidad máxima de cada marcha, en fracción de la punta de la moto.
export const TOPES = [0.18, 0.33, 0.49, 0.66, 0.83, 1.08];
// Cuánto empuja el motor según lo revolucionado que va (r = 1 es el corte): flojo muy abajo, lleno de la mitad hacia arriba.
export const empuje = (r) => { if (r >= 1) return 0; const k = Math.min(1, Math.max(0, r / 0.55)); return 0.16 + 0.9 * k * k * (3 - 2 * k); };

export function crearCaja() {
  const k = { marcha: 1, rev: 0.15, corte: 0, manual: true, pide: 0 }; let espera = 0, v0 = 0, punta0 = 41, late = 0;
  const en = (m) => v0 / (punta0 * TOPES[m - 1]);
  k.nueva = () => { k.marcha = 1; k.corte = espera = v0 = 0; };
  // Devuelve 1 si entra, 0 si ya está en el tope y -1 si se pasaría de vueltas.
  k.pon = (m) => {
    if (m < 1 || m > 6 || m === k.marcha) return 0; if (m < k.marcha && en(m) > 1.12) return -1;
    k.corte = m > k.marcha ? 0.11 : 0.07; k.marcha = m; return 1;
  };
  k.paso = (v, punta, gas, dt) => {
    v0 = v; punta0 = punta; espera -= dt; k.corte = Math.max(0, k.corte - dt); late += dt;
    if (v < 0.5) k.marcha = 1;
    else if (!k.manual && espera <= 0) {
      // Acelerando se apura más; a velocidad mantenida se busca una marcha larga, que suena tranquila.
      if (k.marcha < 6 && en(k.marcha) > (gas ? 0.9 : 0.72)) { k.marcha++; espera = 0.16; k.corte = 0.12; }
      else if (k.marcha > 1 && en(k.marcha - 1) < (gas ? 0.68 : 0.6)) { k.marcha--; espera = 0.12; }
    }
    const r = en(k.marcha); k.pide = !k.manual ? 0 : r > 0.9 && k.marcha < 6 ? 1 : r < 0.42 && k.marcha > 1 ? -1 : 0;
    // Parado patina el embrague; en el corte la aguja rebota.
    let meta = Math.max(0.15, v < 5 && gas ? 0.15 + 0.3 * gas : 0, r); if (meta > 0.98) meta = gas ? 0.95 + 0.05 * Math.sin(late * 75) : 1;
    k.rev += (meta - k.rev) * Math.min(1, dt * 14);
  };
  return k;
}
