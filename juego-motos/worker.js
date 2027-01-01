// Entrada para Cloudflare Workers: la clasificación va a la función y el resto son archivos estáticos.
import { onRequestGet, onRequestPost } from './functions/api/tiempos.js';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/tiempos') return env.ASSETS.fetch(request);
    try {
      if (request.method === 'GET') return await onRequestGet({ request, env });
      if (request.method === 'POST') return await onRequestPost({ request, env });
      return new Response(null, { status: 405, headers: { allow: 'GET, POST' } });
    } catch (e) {
      console.error(e);
      return Response.json({ error: 'La clasificación no está disponible ahora mismo.' }, { status: 500 });
    }
  },
};
