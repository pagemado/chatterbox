#!/usr/bin/env node
/**
 * exchange_token.mjs  (versión en repo)
 * ------------------------------------------------------------
 * Convierte el "code" de autorización en un TOKEN DE LARGA DURACIÓN (60 días)
 * y lo guarda en tu archivo .env EXTERNO (fuera del repositorio). También lo
 * refresca.
 *
 * IMPORTANTE: el token NUNCA se escribe dentro del repo. El script escribe en
 * la ruta que indique la variable IG_ENV_FILE (debe apuntar a tu .env externo,
 * p. ej. /home/user/instagram-meta/.env). Esa variable va dentro del propio
 * .env, así que se carga sola con --env-file.
 *
 * Uso (siempre cargando el .env externo con --env-file):
 *   # 1) Primer intercambio (code -> token corto -> token largo):
 *   node --env-file=/ruta/externa/.env exchange_token.mjs code <CODE> <REDIRECT_URI>
 *
 *   # 2) Refrescar el token largo (otros 60 días):
 *   node --env-file=/ruta/externa/.env exchange_token.mjs refresh
 *
 * Nunca imprime el token completo: solo los últimos 4 caracteres.
 * ------------------------------------------------------------
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const ENV_PATH = process.env.IG_ENV_FILE;
if (!ENV_PATH) {
  console.error(
    "Falta IG_ENV_FILE. Debe apuntar a tu .env EXTERNO (fuera del repo), p. ej.\n" +
    "  IG_ENV_FILE=/home/user/instagram-meta/.env\n" +
    "Añádelo dentro de ese .env y ejecuta con: node --env-file=<ese .env> exchange_token.mjs ..."
  );
  process.exit(1);
}
if (!existsSync(ENV_PATH)) {
  console.error(`El archivo IG_ENV_FILE no existe: ${ENV_PATH}`);
  process.exit(1);
}

const APP_ID = must("IG_APP_ID");
const APP_SECRET = must("IG_APP_SECRET");

function must(name) {
  const v = process.env[name];
  if (!v) { console.error(`Falta ${name} en el .env.`); process.exit(1); }
  return v;
}

/** Escribe/actualiza una clave en el .env externo sin tocar el resto. */
function setEnv(key, value) {
  let text = readFileSync(ENV_PATH, "utf8");
  const line = `${key}=${value}`;
  const re = new RegExp(`^${key}=.*$`, "m");
  text = re.test(text) ? text.replace(re, line) : text.trimEnd() + "\n" + line + "\n";
  writeFileSync(ENV_PATH, text, { mode: 0o600 });
}

const mask = (t) => (t ? `…${String(t).slice(-4)} (longitud ${String(t).length})` : "(vacío)");

async function getJson(url, init) {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

async function exchangeCode(code, redirectUri) {
  if (!code || !redirectUri) {
    console.error("Uso: exchange_token.mjs code <CODE> <REDIRECT_URI>");
    process.exit(1);
  }
  // Paso A: code -> token CORTO (1 hora)
  const form = new URLSearchParams({
    client_id: APP_ID,
    client_secret: APP_SECRET,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
    code: code.replace(/#_$/, ""),
  });
  const short = await getJson("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  console.log("Token corto obtenido:", mask(short.access_token), "| user_id:", short.user_id);

  // Paso B: token corto -> token LARGO (60 días)
  const longUrl = new URL("https://graph.instagram.com/access_token");
  longUrl.searchParams.set("grant_type", "ig_exchange_token");
  longUrl.searchParams.set("client_secret", APP_SECRET);
  longUrl.searchParams.set("access_token", short.access_token);
  const long = await getJson(longUrl);

  const expiresAt = new Date(Date.now() + (long.expires_in ?? 0) * 1000).toISOString();
  setEnv("IG_ACCESS_TOKEN", long.access_token);
  setEnv("IG_USER_ID", String(short.user_id));
  setEnv("IG_TOKEN_EXPIRES_AT", expiresAt);

  console.log("\n✅ Token de larga duración guardado en", ENV_PATH, ":", mask(long.access_token));
  console.log("   IG_USER_ID =", short.user_id);
  console.log("   Caduca el  =", expiresAt, `(en ~${Math.round((long.expires_in ?? 0) / 86400)} días)`);
}

async function refresh() {
  const token = must("IG_ACCESS_TOKEN");
  const url = new URL("https://graph.instagram.com/refresh_access_token");
  url.searchParams.set("grant_type", "ig_refresh_token");
  url.searchParams.set("access_token", token);
  const data = await getJson(url);

  const expiresAt = new Date(Date.now() + (data.expires_in ?? 0) * 1000).toISOString();
  setEnv("IG_ACCESS_TOKEN", data.access_token);
  setEnv("IG_TOKEN_EXPIRES_AT", expiresAt);
  console.log("♻️  Token refrescado:", mask(data.access_token));
  console.log("   Nueva caducidad =", expiresAt, `(en ~${Math.round((data.expires_in ?? 0) / 86400)} días)`);
}

const [cmd, ...rest] = process.argv.slice(2);
try {
  if (cmd === "code") await exchangeCode(rest[0], rest[1]);
  else if (cmd === "refresh") await refresh();
  else { console.error("Comando no reconocido. Usa 'code' o 'refresh'."); process.exit(1); }
} catch (e) {
  console.error("\n❌ Error:", e.message);
  process.exit(1);
}
