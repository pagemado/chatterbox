// Todo lo que querrás cambiar sin tocar el motor del juego.
export const NOMBRE = 'RASANTE';

// Texto de las vallas del circuito: aquí van los patrocinadores.
export const PATROCINADORES = [
  { texto: 'TU MARCA AQUÍ', fondo: '#fff4dc', tinta: '#14201f' },
  { texto: NOMBRE, fondo: '#14201f', tinta: '#fff4dc' },
];

// punta: velocidad máxima (m/s). tira: aceleración. agarre y tierra: cuánto se pega en asfalto y en pista de tierra.
export const MOTOS = [
  { id: 'scooter', nombre: 'Lince', clase: 'Scooter', punta: 41, tira: 14.5, agarre: 1, tierra: 1, tope: 180, lema: 'Fácil y noble. Para aprenderse el circuito.' },
  { id: 'trail', nombre: 'Cabra', clase: 'Trail', punta: 48, tira: 17, agarre: 1.03, tierra: 1.2, tope: 200, lema: 'Cómoda en todas partes.' },
  { id: 'naked', nombre: 'Tábano', clase: 'Naked', punta: 54, tira: 20, agarre: 1.1, tierra: 0.98, tope: 220, lema: 'Nervio puro al salir de las curvas.' },
  { id: 'deportiva', nombre: 'Mil R', clase: 'Deportiva', punta: 62, tira: 22.5, agarre: 1.17, tierra: 0.9, tope: 260, lema: 'La más rápida en asfalto.' },
  { id: 'rally', nombre: 'Fénec', clase: 'Rally', punta: 51, tira: 20.5, agarre: 0.97, tierra: 1.32, tope: 210, lema: 'La reina de la arena y los saltos.' },
];

// trazo: vértices del recorrido [x, z, altura, radio de la curva], en metros. salida: dónde está la meta (0 a 1).
// locales: sitios abiertos en los que se puede entrar (en: posición de 0 a 1; lado: 1 izquierda, -1 derecha; tipo: venta, casa o mercado).
// casas: tramos del circuito (0 a 1) con casas a los lados. Si cambias un trazo, cambia también el id: así no se mezclan los tiempos.
// Los recorridos son inventados; se inspiran en el paisaje de cada pueblo.
export const CIRCUITOS = [
  {
    id: 'ubrique2', nombre: 'Ubrique', firme: 'Callejeo por el pueblo',
    lema: 'Esquinas cerradas entre calles blancas.',
    trazo: [[-165, 115, 3, 30], [55, 105, 3, 22], [72, 36, 6, 22], [168, 48, 9, 24], [152, -70, 12, 30], [48, -55, 10, 22], [30, -142, 8, 24], [-78, -128, 6, 24], [-55, -15, 5, 22], [-162, -32, 3, 26]], salida: 0.06,
    ancho: 6, agarre: 1, relieve: 9, sierra: 150, casas: [[0, 0.44], [0.6, 1]], pueblo: [-20, 45],
    // hitos: lo más conocido de cada sitio. r: espacio libre que se deja alrededor.
    penones: [{ x: -14, z: -78, rx: 40, rz: 34, h: 34 }], // la peña que hay detrás de San Antonio
    hitos: [{ tipo: 'sanjuan', x: 74, z: 94, r: 8.5, nombre: 'SAN JUAN DE LETRÁN' }, { tipo: 'sanantonio', x: 26, z: -72, r: 7.5, nombre: 'ERMITA DE SAN ANTONIO' }, { tipo: 'cruz', x: 240, z: -240, r: 5, cima: true }],
    locales: [{ en: 0.03, lado: 1, tipo: 'venta', nombre: 'VENTA LA PEÑA' }, { en: 0.07, lado: -1, tipo: 'casa', nombre: 'CASA DE LA ABUELA' }, { en: 0.106, lado: 1, tipo: 'mercado', nombre: 'FRUTAS EL HUERTO' },
      { en: 0.338, lado: -1, tipo: 'venta', nombre: 'CASA CURRA' }, { en: 0.694, lado: 1, tipo: 'casa', nombre: 'CASA DEL PATIO' }, { en: 0.89, lado: -1, tipo: 'mercado', nombre: 'MERCADO VIEJO' }],
    acento: '#f4b76c', cielo: ['#2f6fb5', '#cfe0ea'], nubes: 0.42, sol: '#ffe2b4', luz: 3.6, niebla: '#c3d3dc',
    hierba: ['#7d8a45', '#b5a566'], roca: '#a7a298', pista: 'asfalto', arbol: 'olivo', arboles: 300,
  },
  {
    id: 'grazalema2', nombre: 'Grazalema', firme: 'Puerto con horquillas',
    lema: 'Subida en zigzag y bajada larga, con lluvia.',
    trazo: [[-205, 140, 6, 34], [165, 152, 8, 25], [165, 98, 14, 25], [-25, 90, 23, 24], [-22, 40, 29, 24], [152, 34, 37, 25], [150, -18, 43, 25], [-35, -32, 51, 40], [20, -140, 56, 45], [-140, -170, 50, 50], [-140, -60, 36, 40], [-228, -15, 21, 45]], salida: 0.07,
    ancho: 6, agarre: 0.78, relieve: 24, sierra: 210, casas: [[0, 0.17], [0.95, 1]], pueblo: [30, 190], lluvia: true,
    hitos: [{ tipo: 'aurora', x: 171, z: 155, r: 9, nombre: 'IGLESIA DE LA AURORA' }, { tipo: 'fuente', x: -182, z: 158, r: 7, nombre: 'LA FUENTE' }, { tipo: 'ovejas', x: 93, z: 78, r: 13 }],
    locales: [{ en: 0.025, lado: 1, tipo: 'venta', nombre: 'MESÓN EL PINSAPO' }, { en: 0.058, lado: -1, tipo: 'casa', nombre: 'CASA DEL PASTOR' }, { en: 0.092, lado: 1, tipo: 'mercado', genero: 'queso', nombre: 'QUESOS DE LA SIERRA' }, { en: 0.13, lado: -1, tipo: 'venta', nombre: 'BAR LA LLUVIA' }],
    acento: '#93cbe6', cielo: ['#66788a', '#b3bec5'], nubes: 0.95, sol: '#dfe8ee', luz: 1.5, niebla: '#a5b1b8',
    hierba: ['#4f6b3a', '#76834d'], roca: '#8f9290', pista: 'mojado', arbol: 'pinsapo', arboles: 420,
  },
  {
    id: 'elbosque2', nombre: 'El Bosque', firme: 'Pista de tierra rápida',
    lema: 'Curvones entre pinos y cuatro saltos.',
    trazo: [[-215, 60, 4, 60], [-60, 160, 5, 75], [62, 84, 9, 50], [185, 160, 6, 55], [238, 0, 10, 60], [122, -28, 5, 42], [95, -160, 9, 55], [-95, -170, 7, 50], [-80, -35, 12, 38], [-195, -75, 5, 40]], salida: 0.03,
    ancho: 6.5, agarre: 0.82, relieve: 17, sierra: 100, saltos: [0.175, 0.265, 0.545, 0.945], agua: -3.5, casas: [[0.028, 0.095], [0.642, 0.697]],
    hitos: [{ tipo: 'molino', x: -22, z: 155, r: 7.5, nombre: 'MOLINO DEL MAJACEITE' }, { tipo: 'parapente', x: 30, z: 20, r: 0 }],
    locales: [{ en: 0.045, lado: -1, tipo: 'mercado', genero: 'setas', nombre: 'SETAS Y MIEL' }, { en: 0.655, lado: 1, tipo: 'venta', nombre: 'VENTA EL PINAR' }, { en: 0.662, lado: -1, tipo: 'casa', nombre: 'CASA FORESTAL' }],
    acento: '#b4d67c', cielo: ['#3d7dbb', '#dbe6e2'], nubes: 0.5, sol: '#fff0cf', luz: 3.3, niebla: '#bfcfcb',
    hierba: ['#566f33', '#8b8848'], roca: '#98917f', pista: 'tierra', arbol: 'pino', arboles: 520,
  },
  {
    // Tramo de rally. mar: a partir de qué z baja la playa. badenes: tramos con olas de arena. rally: arcos, público, banderas y notas del copiloto.
    id: 'bolonia1', nombre: 'Bolonia', firme: 'Rally por las dunas',
    lema: 'Playa a fondo, dunas, seis saltos y notas de copiloto.',
    trazo: [[-225, -128, 2.2, 42], [222, -132, 2.2, 40], [240, -12, 9, 42], [135, 22, 15, 30], [172, 118, 22, 36], [62, 168, 28, 42], [8, 62, 19, 30], [-62, 142, 13, 36], [-182, 148, 9, 46], [-128, 32, 8, 34], [-232, -22, 5, 38]], salida: 0.055,
    ancho: 7, agarre: 0.84, relieve: 15, sierra: 95, saltos: [0.118, 0.178, 0.303, 0.508, 0.655, 0.919], badenes: [[0.208, 0.238], [0.846, 0.878]], casas: [[0.046, 0.0685]],
    agua: 0, mar: -158, arena: true, rally: true,
    hitos: [{ tipo: 'ruinas', x: 78, z: -93, r: 15, nombre: 'RUINAS ROMANAS' }, { tipo: 'campamento', x: -118, z: -98, r: 14, nombre: 'ASISTENCIA' }, { tipo: 'parapente', x: 20, z: 40, r: 0 }],
    locales: [{ en: 0.0475, lado: 1, tipo: 'venta', nombre: 'CHIRINGUITO LEVANTE' }, { en: 0.0475, lado: -1, tipo: 'mercado', nombre: 'FRUTA FRESCA' }],
    acento: '#f2a53c', cielo: ['#2a78c2', '#d5e6ee'], nubes: 0.3, sol: '#fff0cf', luz: 3.7, niebla: '#cfdde0',
    hierba: ['#cdb17c', '#dcc595'], mata: ['#7f8a4a', '#a99c5a'], roca: '#d8bd8a', pista: 'tierra', arbol: 'pino', arboles: 190,
  },
];
