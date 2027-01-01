# Rasante

Juego 3D de motos contra el reloj para navegador. Es una web estática: no necesita servidor propio, base de datos ni compilación.

- `js/config.js`: nombre, circuitos y textos de las vallas (patrocinadores).
- `js/sim.js`: trazado y física.
- `js/escena.js`, `js/moto3d.js`, `js/texturas.js`: paisaje, moto y texturas, todo generado por código.
- `js/venta.js`: ventas en las que se puede entrar y su gente.
- `js/panel.js`: velocímetro.
- `js/juego.js`: controles, cámara, récords y sonido.

El récord y el fantasma se guardan en el navegador de cada jugador.

## Clasificación online

`functions/api/tiempos.js` funciona en Cloudflare Pages con una base de datos D1. En otro alojamiento el juego va igual, pero sin clasificación.

1. En Cloudflare, crea un proyecto de Pages conectado a este repositorio. Directorio raíz: `juego-motos`. Sin comando de compilación; directorio de salida: `/`.
2. Crea una base de datos D1 (por ejemplo `rasante`).
3. En los ajustes del proyecto, añade un enlace (binding) D1 con el nombre de variable `DB` apuntando a esa base de datos, y vuelve a desplegar. La tabla se crea sola.

Para borrar un tiempo, desde la consola de D1:

    DELETE FROM tiempos WHERE circuito = 'ubrique' AND nombre = 'Fulano';

El servidor descarta los tiempos imposibles, pero no es un sistema antitrampas infalible.

Para probarlo en local:

    npx wrangler pages dev . --d1 DB

Terceros incluidos en `vendor/`: Three.js (MIT) y Saira Extra Condensed (OFL), con sus licencias.
