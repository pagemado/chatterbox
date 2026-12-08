#!/usr/bin/env node
/**
 * publish_reel.mjs
 * ------------------------------------------------------------
 * Publica UN reel en Instagram usando la Graph API.
 *
 * SEGURIDAD: por defecto este script NO publica. Solo crea el
 * "contenedor" del reel (equivale a dejarlo preparado / borrador) y se
 * detiene. Para publicar de verdad hay que añadir la palabra  publica
 * como último argumento. Sin esa palabra, nunca sale nada a tu perfil.
 *
 * La API de Instagram exige que el vídeo esté en una URL PÚBLICA (https),
 * porque son los servidores de Meta quienes lo descargan. No se sube el
 * archivo directamente desde tu disco.
 *
 * Uso:
 *   # Solo preparar (borrador) — NO publica:
 *   node --env-file=.env publish_reel.mjs \
 *        --video-url="https://tudominio.com/reel.mp4" \
 *        --caption="Mi primer reel 🎬 #prueba"
 *
 *   # Publicar de verdad (requiere la palabra 'publica' al final):
 *   node --env-file=.env publish_reel.mjs \
 *        --video-url="https://tudominio.com/reel.mp4" \
 *        --caption="Mi primer reel 🎬 #prueba" \
 *        publica
 *
 * Opciones extra:
 *   --cover-url="https://.../portada.jpg"   portada del reel (opcional)
 *   --share-to-feed=true|false              mostrar también en el feed (def. true)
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

// --- Parseo de argumentos ---
const args = process.argv.slice(2);
const CONFIRM = args.includes("publica"); // gatillo explícito de publicación
const opts = Object.fromEntries(
  args.filter(a => a.startsWith("--")).map(a => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=")];
  })
);

const videoUrl = opts["video-url"];
const caption = opts["caption"] ?? "";
const coverUrl = opts["cover-url"];
const shareToFeed = opts["share-to-feed"] !== "false";

if (!videoUrl) {
  console.error('Falta --video-url="https://... .mp4" (debe ser una URL pública https).');
  process.exit(1);
}

async function api(path, params, method = "GET") {
  const url = new URL(`${BASE}/${path}`);
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  let res;
  if (method === "GET") { for (const [k, v] of body) url.searchParams.set(k, v); res = await fetch(url); }
  else res = await fetch(url, { method, headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status} en ${path}: ${JSON.stringify(data)}`);
  return data;
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
  // 1) Crear el contenedor del reel
  console.log("1/3 Creando el contenedor del reel…");
  const container = await api(`${USER_ID}/media`, {
    media_type: "REELS",
    video_url: videoUrl,
    caption,
    share_to_feed: String(shareToFeed),
    ...(coverUrl ? { cover_url: coverUrl } : {}),
  }, "POST");
  const creationId = container.id;
  console.log("    Contenedor creado. creation_id =", creationId);

  // 2) Esperar a que Meta termine de procesar el vídeo
  console.log("2/3 Procesando el vídeo en los servidores de Meta (puede tardar)…");
  let status = "IN_PROGRESS";
  for (let i = 0; i < 60 && status === "IN_PROGRESS"; i++) {
    await sleep(5000);
    const s = await api(`${creationId}`, { fields: "status_code,status" });
    status = s.status_code;
    process.stdout.write(`    [${i + 1}] estado: ${status}\n`);
  }
  if (status !== "FINISHED") {
    throw new Error(`El contenedor no quedó listo (estado: ${status}). No se publica nada.`);
  }
  console.log("    ✅ Vídeo procesado y listo (FINISHED).");

  // 3) Publicar SOLO si se dio la confirmación 'publica'
  if (!CONFIRM) {
    console.log("\n⏸️  MODO BORRADOR: no se ha publicado nada (no diste la palabra 'publica').");
    console.log("    El reel está preparado. Para publicarlo, repite el comando añadiendo 'publica' al final:");
    console.log(`\n    node --env-file=.env publish_reel.mjs --video-url="${videoUrl}" --caption="${caption}" publica\n`);
    console.log("    Nota: un contenedor sin publicar caduca a las ~24 h; pasado ese tiempo habría que crearlo de nuevo.");
    return;
  }

  console.log('3/3 Confirmación "publica" recibida. Publicando…');
  const published = await api(`${USER_ID}/media_publish`, { creation_id: creationId }, "POST");
  console.log("🎉 Publicado. media_id =", published.id);
  const info = await api(`${published.id}`, { fields: "permalink,media_type,timestamp" });
  console.log("    Enlace:", info.permalink);
}

main().catch(e => { console.error("\n❌ Error:", e.message); process.exit(1); });
