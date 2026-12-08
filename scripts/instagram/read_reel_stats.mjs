#!/usr/bin/env node
/**
 * read_reel_stats.mjs
 * ------------------------------------------------------------
 * Lee las estadísticas (vistas, alcance, likes, guardados, compartidos) y
 * los comentarios de un reel. Es de solo lectura: no modifica nada.
 *
 * Uso:
 *   # Listar tus publicaciones recientes para encontrar el media-id:
 *   node --env-file=.env read_reel_stats.mjs --list
 *
 *   # Ver métricas + comentarios de un reel concreto:
 *   node --env-file=.env read_reel_stats.mjs --media-id=<ID>
 *
 * Opciones:
 *   --max-comments=50   cuántos comentarios traer (def. 50)
 * ------------------------------------------------------------
 */
const GRAPH = process.env.GRAPH_VERSION || "v23.0";
const USER_ID = must("IG_USER_ID");
const TOKEN = must("IG_ACCESS_TOKEN");
const BASE = `https://graph.instagram.com/${GRAPH}`;

function must(name) {
  const v = process.env[name];
  if (!v) { console.error(`Falta ${name} en el .env.`); process.exit(1); }
  return v;
}

const opts = Object.fromEntries(
  process.argv.slice(2).filter(a => a.startsWith("--")).map(a => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=") || true];
  })
);

async function api(path, params = {}) {
  const url = new URL(`${BASE}/${path}`);
  for (const [k, v] of Object.entries({ ...params, access_token: TOKEN })) url.searchParams.set(k, v);
  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status} en ${path}: ${JSON.stringify(data)}`);
  return data;
}

async function list() {
  const data = await api(`${USER_ID}/media`, {
    fields: "id,caption,media_type,media_product_type,permalink,timestamp",
    limit: "15",
  });
  console.log("Publicaciones recientes:\n");
  for (const m of data.data ?? []) {
    const cap = (m.caption ?? "").replace(/\s+/g, " ").slice(0, 50);
    console.log(`• ${m.id}  [${m.media_product_type || m.media_type}]  ${m.timestamp}`);
    console.log(`    "${cap}${cap.length >= 50 ? "…" : ""}"  ${m.permalink}`);
  }
  console.log("\nCopia el id del reel y úsalo con --media-id=<ID>.");
}

async function stats(mediaId) {
  // Datos básicos
  const info = await api(`${mediaId}`, {
    fields: "caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count",
  });
  console.log("=== REEL ===");
  console.log("id:        ", mediaId);
  console.log("tipo:      ", info.media_product_type || info.media_type);
  console.log("publicado: ", info.timestamp);
  console.log("enlace:    ", info.permalink);
  console.log("caption:   ", (info.caption ?? "").replace(/\s+/g, " ").slice(0, 120));
  console.log("likes:     ", info.like_count ?? "—");
  console.log("comentarios:", info.comments_count ?? "—");

  // Insights (métricas). Pedimos las típicas de reel; si alguna no aplica, Meta devuelve error,
  // así que probamos y mostramos lo que haya.
  console.log("\n=== MÉTRICAS (insights) ===");
  const metrics = ["views", "reach", "likes", "comments", "saved", "shares", "total_interactions"];
  try {
    const ins = await api(`${mediaId}/insights`, { metric: metrics.join(",") });
    for (const m of ins.data ?? []) {
      const val = m.values?.[0]?.value ?? m.total_value?.value ?? "—";
      console.log(`${m.name.padEnd(20)} ${val}`);
    }
  } catch (e) {
    console.log("(No se pudieron leer algunas métricas:", e.message, ")");
  }

  // Comentarios
  const max = Number(opts["max-comments"] || 50);
  console.log(`\n=== COMENTARIOS (hasta ${max}) ===`);
  try {
    const c = await api(`${mediaId}/comments`, {
      fields: "id,username,text,timestamp,like_count",
      limit: String(max),
    });
    const list = c.data ?? [];
    if (!list.length) console.log("(sin comentarios)");
    for (const com of list) {
      console.log(`@${com.username} (${com.timestamp}) ♥${com.like_count ?? 0}: ${com.text}`);
    }
  } catch (e) {
    console.log("(No se pudieron leer los comentarios:", e.message, ")");
  }
}

try {
  if (opts.list) await list();
  else if (opts["media-id"]) await stats(opts["media-id"]);
  else {
    console.error('Indica --list  o  --media-id=<ID>. Mira la cabecera del archivo.');
    process.exit(1);
  }
} catch (e) {
  console.error("\n❌ Error:", e.message);
  process.exit(1);
}
