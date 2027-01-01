# Rasante

Juego 3D de motos contra el reloj para navegador. Es una web estática: no necesita servidor propio, base de datos ni compilación.

- `js/config.js`: nombre, circuitos y textos de las vallas (patrocinadores).
- `js/sim.js`: trazado y física.
- `js/escena.js`: gráficos.
- `js/juego.js`: controles, cámara, récords y sonido.

Los récords se guardan en el navegador de cada jugador; no hay clasificación online.

Para probarlo en local:

    python3 -m http.server 8123

Terceros incluidos en `vendor/`: Three.js (MIT) y Saira Extra Condensed (OFL), con sus licencias.
