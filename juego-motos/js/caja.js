// Caja de cambios de seis marchas. Sube al apurar y baja al frenar, con margen entre ambas
// para que nunca se quede dudando entre dos marchas ni clavada en una.
const TOPES = [0.18, 0.33, 0.49, 0.66, 0.83, 1.08]; // velocidad máxima de cada marcha, en fracción de la punta
export function crearCaja() {
  const k = { marcha: 1, rev: 0.15, corte: 0 }; let espera = 0;
  k.paso = (v, punta, gas, dt) => {
    const en = (m) => v / (punta * TOPES[m - 1]); espera -= dt; k.corte = Math.max(0, k.corte - dt);
    if (v < 0.5) k.marcha = 1;
    else if (espera <= 0) {
      // Acelerando se apura más; a velocidad mantenida se busca una marcha larga, que suena tranquila.
      if (k.marcha < 6 && en(k.marcha) > (gas ? 0.9 : 0.72)) { k.marcha++; espera = 0.16; k.corte = 0.12; }
      else if (k.marcha > 1 && en(k.marcha - 1) < (gas ? 0.68 : 0.6)) { k.marcha--; espera = 0.12; }
    }
    k.rev += (Math.max(0.15, Math.min(1, en(k.marcha))) - k.rev) * Math.min(1, dt * 14);
  };
  return k;
}
