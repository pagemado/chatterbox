// Habla con /api/tiempos. Si la web está en un alojamiento sin esa función, falla con un mensaje claro.
async function pedir(url, opciones) {
  let r, d;
  try { r = await fetch(url, { signal: AbortSignal.timeout(10000), ...opciones }); d = await r.json(); } catch { throw new Error('La clasificación no está disponible ahora mismo.'); }
  if (!r.ok) throw new Error(d?.error ?? 'La clasificación no está disponible ahora mismo.');
  return d;
}
export const mejores = (circuito) => pedir('api/tiempos?circuito=' + encodeURIComponent(circuito));
export const publicar = (datos) => pedir('api/tiempos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos) });
export const nuevaClave = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
