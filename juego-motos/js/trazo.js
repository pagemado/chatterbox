// Recorrido de un circuito: rectas entre vértices unidas por curvas de radio fijo.
// Lo usan el juego y el servidor de la clasificación. Sin dependencias.
export function trazar(def) {
  const V = def.trazo, n = V.length, pts = [], alt = [];
  for (let i = 0; i < n; i++) {
    const a = V[(i + n - 1) % n], b = V[i], d = V[(i + 1) % n], ux = b[0] - a[0], uz = b[1] - a[1], vx = d[0] - b[0], vz = d[1] - b[1], lu = Math.hypot(ux, uz), lv = Math.hypot(vx, vz);
    const g = Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz), t = b[3] * Math.tan(Math.abs(g) / 2), s = Math.sign(g), h0 = Math.atan2(uz, ux), x0 = b[0] - (ux / lu) * t, z0 = b[1] - (uz / lu) * t, cx = x0 - Math.sin(h0) * s * b[3], cz = z0 + Math.cos(h0) * s * b[3], m = Math.max(4, Math.ceil(Math.abs(g) * b[3] / 1.5));
    for (let k = 0; k <= m; k++) { const h = h0 + (g * k) / m; pts.push([cx + Math.sin(h) * s * b[3], cz - Math.cos(h) * s * b[3]]); alt.push(k === m >> 1 ? b[2] : null); }
    void lv;
  }
  const M = pts.length, ac = [0]; for (let i = 0; i < M; i++) { const a = pts[i], b = pts[(i + 1) % M]; ac.push(ac[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const total = ac[M], N = Math.round(total / 1.5), cotas = alt.flatMap((y, i) => (y === null ? [] : [[ac[i], y]])), p = [];
  for (let i = 0, j = 0; i < N; i++) {
    const s = (i * total) / N; while (ac[j + 1] < s) j++;
    const k = (s - ac[j]) / (ac[j + 1] - ac[j] || 1), a = pts[j], b = pts[(j + 1) % M];
    let q = cotas.findIndex((v) => v[0] > s); const B = cotas[q < 0 ? 0 : q], A = cotas[(q < 0 ? cotas.length : q || cotas.length) - 1], sa = A[0] > s ? A[0] - total : A[0], sb = B[0] <= s ? B[0] + total : B[0];
    p.push({ x: a[0] + (b[0] - a[0]) * k, y: A[1] + ((B[1] - A[1]) * (s - sa)) / (sb - sa), z: a[1] + (b[1] - a[1]) * k });
  }
  // La media suaviza la entrada en las curvas y los cambios de rasante.
  const media = (v, r) => v.map((_, i) => { let t = 0; for (let k = -r; k <= r; k++) t += v[(i + k + N) % N]; return t / (2 * r + 1); });
  const eje = (k, r) => media(media(p.map((q) => q[k]), r), r), X = eje('x', 3), Y = eje('y', 12), Z = eje('z', 3), ini = Math.round((def.salida ?? 0) * N);
  const f = X.map((_, i) => { const k = (i + ini) % N; return { x: X[k], y: Y[k], z: Z[k] }; });
  let largo = 0; for (let i = 0; i < N; i++) { const a = f[i], b = f[(i + 1) % N]; largo += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); }
  return { p: f, N, largo, paso: largo / N };
}
