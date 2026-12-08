# Instagram Graph API — publicar reels y leer estadísticas

Scripts versionados en el repo. Funcionan con **Node ≥ 20** y `fetch` nativo: **sin dependencias**.

> 🔐 **El token NUNCA va en el repo.** El `.env` real vive **fuera** del repositorio
> (p. ej. `/home/user/instagram-meta/.env`). Aquí solo se versiona `.env.example`.
> El `.gitignore` del repo ignora cualquier `.env` por seguridad.

## Archivos
- `exchange_token.mjs` — canjea el `code` del login por un token de 60 días y lo refresca. Escribe el token en el `.env` externo que indique `IG_ENV_FILE`.
- `publish_reel.mjs` — prepara/publica un reel. **No publica salvo que añadas `publica`.**
- `read_reel_stats.mjs` — lee vistas, alcance, likes, guardados y comentarios (solo lectura).
- `.env.example` — plantilla de credenciales (cópiala fuera del repo).

## Puesta en marcha

### 0) Crea tu `.env` externo (una sola vez)
```bash
cp scripts/instagram/.env.example /home/user/instagram-meta/.env
chmod 600 /home/user/instagram-meta/.env
# edita /home/user/instagram-meta/.env y deja IG_ENV_FILE apuntando a esa misma ruta
```

### 1) App en developers.facebook.com (resumen)
1. **Create App** → caso **Other** → tipo **Business**.
2. Añade el caso de uso **"Administrar mensajes y contenido en Instagram"**.
3. En **Permisos**, deja en "Listo para la prueba": `instagram_business_basic`,
   `instagram_business_content_publish`, `instagram_business_manage_comments`,
   `instagram_business_manage_insights`.
4. En **API setup with Unified login**: conecta un **Portfolio comercial**,
   configura el **redirect URI** `https://localhost/` y copia **App ID** + **App Secret**.
5. Añade tu cuenta de Instagram (profesional) como **tester** y acéptalo desde Instagram.

Pon `IG_APP_ID` e `IG_APP_SECRET` en tu `.env` externo.

### 2) Consigue el token (sin pegar nada en el chat)
Abre en el navegador (sustituye `IG_APP_ID`):
```
https://www.instagram.com/oauth/authorize?client_id=IG_APP_ID&redirect_uri=https://localhost/&response_type=code&scope=instagram_business_basic,instagram_business_content_publish,instagram_business_manage_comments,instagram_business_manage_insights
```
Copia el `code` de la URL de redirección (sin el `#_`) y canjéalo:
```bash
node --env-file=/home/user/instagram-meta/.env scripts/instagram/exchange_token.mjs code <CODE> https://localhost/
```
Esto guarda `IG_ACCESS_TOKEN`, `IG_USER_ID` y la caducidad en tu `.env` externo.

Refrescar el token (cada <60 días):
```bash
node --env-file=/home/user/instagram-meta/.env scripts/instagram/exchange_token.mjs refresh
```

### 3) Publicar un reel (con confirmación)
El vídeo debe estar en una **URL pública https** (Meta lo descarga; no se sube desde el disco).
```bash
# Solo PREPARAR (borrador) — no publica:
node --env-file=/home/user/instagram-meta/.env scripts/instagram/publish_reel.mjs \
     --video-url="https://TU-DOMINIO/reel.mp4" --caption="Prueba 🎬"

# PUBLICAR de verdad — requiere la palabra 'publica' al final:
node --env-file=/home/user/instagram-meta/.env scripts/instagram/publish_reel.mjs \
     --video-url="https://TU-DOMINIO/reel.mp4" --caption="Prueba 🎬" publica
```

### 4) Leer estadísticas
```bash
node --env-file=/home/user/instagram-meta/.env scripts/instagram/read_reel_stats.mjs --list
node --env-file=/home/user/instagram-meta/.env scripts/instagram/read_reel_stats.mjs --media-id=<ID>
```

## Caducidad del token
- Token corto: **1 hora**. Token largo: **60 días** (el que usan los scripts).
- Refréscalo con `exchange_token.mjs refresh` (con ≥24 h de antigüedad) para renovar 60 días más.
- Si caduca del todo, repite el paso 2.
