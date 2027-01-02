// Sonido del motor: se fabrica explosión a explosión, con el orden de encendido de cada tipo de moto.
const MOTOR = {
  mini: { golpes: [0], tono: 165, cola: 0.13, ralenti: 1900, corte: 9200, brillo: 1500, peso: 0.8 },
  dost: { golpes: [0, 0.5], tono: 210, cola: 0.085, ralenti: 1700, corte: 11500, brillo: 2900, peso: 0.85 },
  mono: { golpes: [0], tono: 132, cola: 0.17, ralenti: 1500, corte: 10200, brillo: 1900, peso: 0.95 },
  scooter: { golpes: [0], tono: 120, cola: 0.2, ralenti: 1700, corte: 8800, brillo: 1500, peso: 1 },
  trail: { golpes: [0, 0.375], tono: 88, cola: 0.19, ralenti: 1400, corte: 8600, brillo: 1700, peso: 1 },
  rally: { golpes: [0], tono: 96, cola: 0.15, ralenti: 1600, corte: 9800, brillo: 2100, peso: 1.05 },
  naked: { golpes: [0, 0.25, 0.375, 0.625], tono: 105, cola: 0.12, ralenti: 1400, corte: 10800, brillo: 2300, peso: 0.95 },
  deportiva: { golpes: [0, 0.25, 0.5, 0.75], tono: 140, cola: 0.1, ralenti: 1700, corte: 13800, brillo: 3200, peso: 0.9 },
};
const BASE = 3000, CICLOS = 24; // rpm a las que está grabado el bucle

function bucle(x, f) {
  const hz = x.sampleRate, L = Math.round((hz * 120 * CICLOS) / BASE), b = x.createBuffer(1, L, hz), d = b.getChannelData(0), ciclo = L / CICLOS; let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let c = 0; c < CICLOS; c++) f.golpes.forEach((g, j) => {
    const i0 = Math.round((c + g) * ciclo + r() * ciclo * 0.004), a = (1 - j * 0.07) * (1 + r() * 0.13), n = Math.round(hz * f.cola * 0.55); let ru = 0;
    for (let k = 0; k < n; k++) { const t = k / hz, e = Math.exp(-t / (f.cola * 0.11)), q = Math.min(1, k / 20); ru += (r() - ru) * 0.35; d[(i0 + k) % L] += a * q * (e * Math.sin(6.283 * f.tono * t * (1 + 1.4 * Math.exp(-t * 90))) + 0.42 * Math.exp(-t / (f.cola * 0.06)) * Math.sin(6.283 * f.tono * 3.1 * t) + 0.5 * ru * Math.exp(-t / (f.cola * 0.05))); }
  });
  let m = 0, p = 0; for (const v of d) m += v / L; for (let i = 0; i < L; i++) p = Math.max(p, Math.abs((d[i] -= m))); for (let i = 0; i < L; i++) d[i] /= p; return b;
}

export function crearMotor(x, salida) {
  const sube = x.createGain(), cuerpo = x.createBiquadFilter(), voz = x.createBiquadFilter(), sucio = x.createWaveShaper(), paso = x.createBiquadFilter(), vol = x.createGain(), curva = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) { const v = i / 511.5 - 1; curva[i] = Math.tanh(v * 3.2 + 0.25) - Math.tanh(0.25); } sucio.curve = curva; sucio.oversample = '2x';
  cuerpo.type = 'peaking'; cuerpo.frequency.value = 190; cuerpo.gain.value = 7; cuerpo.Q.value = 0.9; voz.type = 'peaking'; voz.frequency.value = 620; voz.gain.value = 6; voz.Q.value = 0.8; paso.type = 'lowpass'; paso.Q.value = 0.7; vol.gain.value = 0;
  sube.connect(cuerpo).connect(voz).connect(sucio).connect(paso).connect(vol).connect(salida); let f, s, antes = false, petar = 0;
  const ruido = x.createBuffer(1, x.sampleRate * 0.12, x.sampleRate); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (x.sampleRate * 0.018)); }
  return {
    tipo(t) { f = MOTOR[t] ?? MOTOR.naked; s?.stop(); s = x.createBufferSource(); s.buffer = bucle(x, f); s.loop = true; s.connect(sube); s.start(); },
    // rev: 0 a 1. gas: 0 o 1. corte: cambio de marcha en curso
    pon(suena, rev, gas, corte) {
      const n = x.currentTime, rpm = f.ralenti + (f.corte - f.ralenti) * Math.max(0, rev - 0.1) / 0.9;
      s.playbackRate.setTargetAtTime(rpm / BASE, n, 0.025); sube.gain.setTargetAtTime(0.75 + 0.75 * gas, n, 0.05); paso.frequency.setTargetAtTime((0.5 + 0.5 * gas) * f.brillo * (0.7 + rev * 1.5), n, 0.05);
      vol.gain.setTargetAtTime(suena ? f.peso * (0.5 + rev * 0.3) * (0.68 + 0.32 * gas) * (corte ? 0.3 : 1) : 0, n, corte ? 0.012 : 0.04);
      // Petardeo del escape al cortar gas o cambiar arriba
      if (suena && antes && (!gas || corte) && rev > 0.5) petar = corte ? 1 : 3; antes = !!gas && !corte;
      if (petar > 0 && suena) for (; petar > 0; petar--) { const p = x.createBufferSource(), g = x.createGain(), b = x.createBiquadFilter(); p.buffer = ruido; b.type = 'lowpass'; b.frequency.value = 900; g.gain.value = 0.7 + Math.random() * 0.5; p.connect(b).connect(g).connect(salida); p.start(n + 0.03 + petar * (0.05 + Math.random() * 0.06)); }
    },
  };
}
