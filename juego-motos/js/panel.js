// Cuadro de instrumentos: aguja de velocidad, revoluciones, marcha e impulso.
let TOPE = 180; const INI = Math.PI * 0.75, ARCO = Math.PI * 1.5;
export const ajustarPanel = (mod) => { TOPE = mod.tope; };
export function crearPanel(k) {
  const g = k.getContext('2d'), L = k.width = k.height = 480, c = L / 2, fondo = document.createElement('canvas'); fondo.width = fondo.height = L;
  const ang = (v) => INI + (Math.min(v, TOPE) / TOPE) * ARCO; let aguja = 0, hecho = '';
  const pinta = (acento) => {
    hecho = acento + TOPE; const rojo = TOPE * 0.8, f = fondo.getContext('2d'); f.clearRect(0, 0, L, L); f.textAlign = 'center'; f.textBaseline = 'middle';
    let q = f.createLinearGradient(0, 0, 0, L); q.addColorStop(0, '#d9dee0'); q.addColorStop(0.45, '#5b6264'); q.addColorStop(0.55, '#33393b'); q.addColorStop(1, '#a9b0b2'); f.fillStyle = q; f.beginPath(); f.arc(c, c, 232, 0, 7); f.fill();
    q = f.createRadialGradient(c, c * 0.8, 20, c, c, 222); q.addColorStop(0, '#27383a'); q.addColorStop(1, '#0c1314'); f.fillStyle = q; f.beginPath(); f.arc(c, c, 220, 0, 7); f.fill();
    for (let v = 0; v <= TOPE; v += 5) { const a = ang(v), m = v % 20 === 0, r = v % 10 === 0 ? 182 : 190; f.strokeStyle = v >= rojo ? '#ff5a3c' : '#fff4dc'; f.globalAlpha = m ? 1 : 0.55; f.lineWidth = m ? 6 : 3; f.beginPath(); f.moveTo(c + Math.cos(a) * 204, c + Math.sin(a) * 204); f.lineTo(c + Math.cos(a) * (m ? 176 : r), c + Math.sin(a) * (m ? 176 : r)); f.stroke(); if (m) { f.globalAlpha = 1; f.fillStyle = v >= rojo ? '#ff8a72' : '#fff4dc'; f.font = '500 31px Saira'; f.fillText(v, c + Math.cos(a) * 149, c + Math.sin(a) * 149 + 2); } }
    f.globalAlpha = 1; f.fillStyle = '#b9c6c3'; f.font = '500 27px Saira'; f.fillText('km/h', c, 326);
  };
  return (ms, caja, carga, acento, dt) => {
    if (hecho !== acento + TOPE) pinta(acento); const v = ms * 3.6; aguja += (v - aguja) * Math.min(1, dt * 12); g.clearRect(0, 0, L, L); g.drawImage(fondo, 0, 0); g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const m = caja.marcha, rev = caja.rev, arco = (r, a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(c, c, r, a, b); g.stroke(); };
    arco(112, INI, INI + ARCO, '#ffffff1c', 9); arco(112, INI, INI + ARCO * rev, rev > 0.9 ? '#ff5a3c' : acento, 9);
    arco(212, Math.PI * 0.32, Math.PI * 0.68, '#ffffff22', 10); if (carga > 0.01) arco(212, Math.PI * (0.68 - 0.36 * carga), Math.PI * 0.68, acento, 10);
    const a = ang(aguja); g.save(); g.translate(c, c); g.rotate(a); g.shadowColor = '#000a'; g.shadowBlur = 10; g.fillStyle = '#ff5a3c'; g.beginPath(); g.moveTo(100, -7); g.lineTo(196, -2); g.lineTo(196, 2); g.lineTo(100, 7); g.fill(); g.restore();
    g.fillStyle = '#fff4dc'; g.font = '800 116px Saira'; g.fillText(Math.round(v), c, c + 6); g.fillStyle = acento;
    if (caja.manual) { // marcha en grande y flecha cuando toca cambiar
      const p = caja.pide; g.font = '800 92px Saira'; if (p) g.fillStyle = p > 0 ? '#ff5a3c' : '#8fd0ff'; g.fillText(m, c, 396); if (p) { g.beginPath(); g.moveTo(c + 46, 396 + p * 12); g.lineTo(c + 82, 396 + p * 12); g.lineTo(c + 64, 396 - p * 18); g.fill(); }
    } else { g.font = '800 58px Saira'; g.fillText(ms < 0.5 ? 'N' : m, c, 388); }
  };
}
