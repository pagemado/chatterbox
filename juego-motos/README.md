# Rasante

Juego 3D de motos para navegador: carreras contra el reloj (`index.html`) y mundo abierto (`mundo.html`). Es una web estática: no necesita servidor propio, base de datos ni compilación.

- `js/config.js`: nombre, motos, circuitos y textos de las vallas (patrocinadores). Si cambias un recorrido, cambia también su `id` para no mezclar tiempos.
- `js/trazo.js`, `js/sim.js`: recorrido y física.
- `js/escena.js`, `js/texturas.js`, `js/material.js`, `js/cine.js`: paisaje, texturas y acabado de imagen, todo generado por código.
- `js/moto3d.js`, `js/motos.js`, `js/pintura.js`: las cinco motos y su decoración.
- `js/pilotos.js`: quien pilota, con esqueleto: se pone de pie, se descuelga y se agacha según la conducción.
- `js/rally.js`: arcos, público, banderas y notas del copiloto de los circuitos con `rally: true`.
- `js/motor.js`, `js/caja.js`: sonido del motor y cambio automático.
- `js/hitos.js`: los monumentos de cada pueblo (versiones libres). Se colocan en `hitos`, en `js/config.js`.
- `js/venta.js`: bares, casas y mercados en los que se entra, su gente y los muebles que salen volando.
- `js/panel.js`, `js/caja.js`: velocímetro y cambio automático.
- `js/juego.js`: controles, cámara, récords y sonido.

## Mundo abierto

- `js/mundo.js`: bucle, conducción, paseo a pie, encargos, retos, tienda, mapas y partida guardada (`rasante:mundo`).
- `js/plano.js`: el plano de la ciudad: calles, manzanas, alturas, rampas y choques. `js/ciudad.js` y `js/obra.js` la dibujan.
- `js/trafico.js`: coches, peatones y cosas sueltas. `js/garaje.js`: el garaje y el montaje pieza a pieza.
- `js/catalogo.js`: las quince motos, con precio, velocidad y si llegan en piezas. `js/ciclos.js`: modelos pequeños y orden de montaje.
- `js/ropa.js`: prendas, cascos, peinados y conjuntos.

Cada jugador tiene su garaje en su propio dispositivo; no hay partida compartida en directo.

El récord y el fantasma se guardan en el navegador de cada jugador.

## Clasificación online

`worker.js` y `functions/api/tiempos.js` funcionan en Cloudflare Workers con una base de datos D1, según `wrangler.jsonc`. En otro alojamiento el juego va igual, pero sin clasificación. La tabla `vueltas` se crea sola (`tiempos` es la de los recorridos antiguos).

Para publicar los cambios:

    npx wrangler deploy

Si la subida de ficheros falla con un 401 (pasa detrás de un proxy que pone la clave), empaquétalo todo en un solo Worker:

    node empaquetar.mjs && npx wrangler deploy --config dist/wrangler.json

Para borrar un tiempo, desde la consola de D1:

    DELETE FROM vueltas WHERE circuito = 'ubrique2' AND nombre = 'Fulano';

El servidor descarta los tiempos imposibles, pero no es un sistema antitrampas infalible.

Para probarlo en local:

    npx wrangler dev

Terceros incluidos en `vendor/`: Three.js (MIT) y Saira Extra Condensed (OFL), con sus licencias.
