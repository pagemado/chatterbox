// Clasificación online. Cloudflare Pages Function + base de datos D1 enlazada con el nombre DB.
//   GET  /api/tiempos?circuito=salinar  -> { tiempos: [{ nombre, t }] }   (t en milisegundos)
//   POST /api/tiempos { circuito, nombre, jugador, t, traza } -> { puesto, tiempos }
import { CIRCUITOS } from '../../js/config.js';

const json = (datos, status = 200) => Response.json(datos, { status, headers: { 'cache-control': 'no-store' } });
const mal = (error, status = 400) => json({ error }, status);

let lista;
function preparar(db) {
  lista ??= db.prepare('CREATE TABLE IF NOT EXISTS tiempos (circuito TEXT NOT NULL, jugador TEXT NOT NULL, nombre TEXT NOT NULL, t INTEGER NOT NULL, fecha INTEGER NOT NULL, PRIMARY KEY (circuito, jugador))').run()
    .then(() => db.prepare('CREATE INDEX IF NOT EXISTS orden ON tiempos (circuito, t, fecha)').run())
    .catch((e) => { lista = undefined; throw e; });
  return lista;
}
const mejores = async (db, circuito) => (await db.prepare('SELECT nombre, t FROM tiempos WHERE circuito = ? ORDER BY t, fecha LIMIT 10').bind(circuito).all()).results;

// Descarta tiempos inventados a mano: la traza debe durar lo que dice, no ir más rápido
// de lo que puede la moto y pasar en orden por todo el circuito. No es infalible.
export function creible(def, t, traza) {
  if (!Array.isArray(traza) || Math.abs(traza.length - t * 10) > 3) return false;
  const n = def.radios.length, hitos = def.radios.map((r, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r * 1.15, Math.sin(a) * r]; });
  hitos.push(hitos[0]);
  let hito = 0, saltos = 0;
  for (let i = 0; i < traza.length; i++) {
    const p = traza[i]; if (!Array.isArray(p) || p.length !== 5 || !p.every(Number.isFinite)) return false;
    // Solo volver a la pista tras salirse mueve la moto de golpe.
    if (i && Math.hypot(p[0] - traza[i - 1][0], p[2] - traza[i - 1][2]) > 7 && ++saltos > 2 + t / 8) return false;
    if (hito < hitos.length && Math.hypot(p[0] - hitos[hito][0], p[2] - hitos[hito][1]) < def.ancho + 34) hito++;
  }
  const largo = hitos.slice(1).reduce((s, h, i) => s + Math.hypot(h[0] - hitos[i][0], h[1] - hitos[i][1]), 0);
  return hito === hitos.length && t > largo / 55;
}

export async function onRequestGet({ request, env }) {
  const circuito = new URL(request.url).searchParams.get('circuito');
  if (!CIRCUITOS.some((d) => d.id === circuito)) return mal('Circuito desconocido.');
  if (!env.DB) return mal('Falta enlazar la base de datos.', 503);
  await preparar(env.DB);
  return json({ tiempos: await mejores(env.DB, circuito) });
}

export async function onRequestPost({ request, env }) {
  const origen = request.headers.get('origin');
  if (origen && origen !== new URL(request.url).origin) return mal('Origen no permitido.', 403);
  if (!env.DB) return mal('Falta enlazar la base de datos.', 503);
  let d;
  try { const txt = await request.text(); if (txt.length > 200000) return mal('Demasiado grande.', 413); d = JSON.parse(txt); } catch { return mal('Datos no válidos.'); }
  const def = CIRCUITOS.find((x) => x.id === d?.circuito);
  const nombre = typeof d?.nombre === 'string' ? d.nombre.normalize('NFC').replace(/\s+/g, ' ').trim() : '';
  if (!def) return mal('Circuito desconocido.');
  if (!/^[\p{L}\p{N} ._-]{2,14}$/u.test(nombre)) return mal('El nombre debe tener entre 2 y 14 letras o números.');
  if (typeof d.jugador !== 'string' || !/^[0-9a-f]{32}$/.test(d.jugador)) return mal('Jugador no válido.');
  if (!Number.isFinite(d.t) || d.t <= 0 || d.t > 300 || !creible(def, d.t, d.traza)) return mal('No hemos podido comprobar ese tiempo.', 422);

  // La clave del jugador es secreta: solo se guarda su huella.
  const huella = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(d.jugador)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  await preparar(env.DB);
  await env.DB.prepare(`INSERT INTO tiempos (circuito, jugador, nombre, t, fecha) VALUES (?1, ?2, ?3, ?4, ?5)
    ON CONFLICT (circuito, jugador) DO UPDATE SET nombre = excluded.nombre, fecha = CASE WHEN excluded.t < t THEN excluded.fecha ELSE fecha END, t = MIN(t, excluded.t)`)
    .bind(def.id, huella, nombre, Math.round(d.t * 1000), Date.now()).run();
  const p = await env.DB.prepare(`SELECT COUNT(*) + 1 AS puesto FROM tiempos o, (SELECT t, fecha FROM tiempos WHERE circuito = ?1 AND jugador = ?2) y
    WHERE o.circuito = ?1 AND (o.t < y.t OR (o.t = y.t AND o.fecha < y.fecha))`).bind(def.id, huella).first();
  return json({ puesto: p.puesto, tiempos: await mejores(env.DB, def.id) });
}
