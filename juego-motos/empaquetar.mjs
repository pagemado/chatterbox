// Mete toda la web dentro de un único Worker (dist/worker.js), sin ficheros aparte.
//   node empaquetar.mjs && npx wrangler deploy --config dist/wrangler.json
// Necesita esbuild, que ya viene con wrangler.
import { readFileSync as lee, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
const { build } = createRequire(process.env.MODULOS ?? import.meta.url)('esbuild');

const aqui = new URL('.', import.meta.url).pathname, comun = { bundle: true, format: 'esm', target: 'es2022', minify: true, write: false, absWorkingDir: aqui, legalComments: 'inline' };
const web = {}, alias = {};
for (const [pagina, guion, estilo, rutas] of [['index.html', 'juego', 'estilo.css', ['/', '/index.html']], ['mundo.html', 'mundo', 'mundo.css', ['/mundo.html', '/mundo']]]) {
  const js = (await build({ ...comun, entryPoints: [`js/${guion}.js`], alias: { three: './vendor/three.module.min.js' } })).outputFiles[0].text, nombre = `js/${guion}-${createHash('sha256').update(js).digest('hex').slice(0, 10)}.js`;
  const html = lee(aqui + pagina, 'utf8').replace(/<script type="importmap">.*?<\/script>\n/, '').replace(`<link rel="stylesheet" href="${estilo}">`, () => `<style>${lee(aqui + estilo, 'utf8')}</style>`).replace(`js/${guion}.js`, nombre);
  web[rutas[0]] = ['text/html; charset=utf-8', html]; alias[rutas[1]] = rutas[0]; web['/' + nombre] = ['text/javascript; charset=utf-8', js];
}
for (const f of ['saira-500.woff2', 'saira-800.woff2']) web['/vendor/' + f] = ['font/woff2', lee(aqui + 'vendor/' + f).toString('base64'), 1];
const entrada = `import juego from './worker.js';
const web = ${JSON.stringify(web)}, alias = ${JSON.stringify(alias)};
const sirve = ({ url, method }) => {
  const ruta = new URL(url).pathname, f = web[alias[ruta] ?? ruta]; if (!f) return new Response('No encontrado', { status: 404 });
  if (method !== 'GET' && method !== 'HEAD') return new Response(null, { status: 405 });
  return new Response(method === 'HEAD' ? null : f[2] ? Uint8Array.from(atob(f[1]), (c) => c.charCodeAt(0)) : f[1], { headers: { 'content-type': f[0], 'x-content-type-options': 'nosniff', 'cache-control': f[0].startsWith('text/html') ? 'no-cache' : 'public, max-age=31536000, immutable' } });
};
export default { fetch: (request, env) => juego.fetch(request, { DB: env.DB, ASSETS: { fetch: sirve } }) };`;
const w = (await build({ ...comun, stdin: { contents: entrada, resolveDir: aqui } })).outputFiles[0].text;
mkdirSync(aqui + 'dist', { recursive: true }); writeFileSync(aqui + 'dist/worker.js', w);
const { assets, $schema, ...conf } = JSON.parse(lee(aqui + 'wrangler.jsonc', 'utf8').replace(/^\s*\/\/.*$/gm, '')); writeFileSync(aqui + 'dist/wrangler.json', JSON.stringify({ ...conf, main: 'worker.js', no_bundle: true }, null, 2));
console.log('dist/worker.js', (w.length / 1024).toFixed(0), 'KB');
