// Todo lo que querrás cambiar sin tocar el motor del juego.
export const NOMBRE = 'RASANTE';

// Texto de las vallas del circuito: aquí van los patrocinadores.
export const PATROCINADORES = [
  { texto: 'TU MARCA AQUÍ', fondo: '#fff4dc', tinta: '#14201f' },
  { texto: NOMBRE, fondo: '#14201f', tinta: '#fff4dc' },
];

// radios: forma del circuito (distancia al centro, en metros, en ángulos iguales).
// alturas: metros sobre el suelo, mismo número de valores que radios.
// locales: ventas abiertas en las que se puede entrar (en: posición de 0 a 1; lado: 1 izquierda, -1 derecha).
// casas: tramos del circuito (0 a 1) con casas a los lados.
// Los trazados son inventados; se inspiran en el paisaje de cada pueblo.
export const CIRCUITOS = [
  {
    id: 'ubrique', nombre: 'Ubrique', firme: 'Asfalto seco',
    lema: 'Calles blancas al pie de las peñas.',
    radios: [170, 185, 150, 118, 150, 190, 175, 128, 112, 150, 182, 168, 125, 140],
    alturas: [3, 3, 5, 8, 7, 4, 3, 5, 9, 7, 4, 3, 4, 3],
    ancho: 6, agarre: 1, relieve: 9, sierra: 130, casas: [[0, 0.13], [0.4, 0.5], [0.92, 1]], pueblo: true,
    locales: [{ en: 0.05, lado: 1, nombre: 'VENTA LA PEÑA' }, { en: 0.435, lado: -1, nombre: 'CASA CURRA' }],
    acento: '#f4b76c', cielo: ['#2f6fb5', '#cfe0ea'], nubes: 0.42, sol: '#ffe2b4', luz: 3.4, niebla: '#c3d3dc',
    hierba: ['#7d8a45', '#b5a566'], roca: '#a7a298', pista: 'asfalto', arbol: 'olivo', arboles: 300,
  },
  {
    id: 'grazalema', nombre: 'Grazalema', firme: 'Asfalto mojado',
    lema: 'Un puerto entre pinsapos, con lluvia.',
    radios: [175, 150, 125, 150, 185, 172, 130, 115, 145, 180, 188, 150, 120, 142],
    alturas: [6, 10, 15, 20, 24, 21, 17, 14, 18, 22, 17, 12, 8, 6],
    ancho: 6, agarre: 0.74, relieve: 28, sierra: 190, casas: [[0.95, 1], [0, 0.05]], pueblo: true, lluvia: true,
    locales: [{ en: 0.014, lado: 1, nombre: 'MESÓN EL PINSAPO' }],
    acento: '#93cbe6', cielo: ['#66788a', '#b3bec5'], nubes: 0.95, sol: '#dfe8ee', luz: 1.5, niebla: '#a5b1b8',
    hierba: ['#4f6b3a', '#76834d'], roca: '#8f9290', pista: 'mojado', arbol: 'pinsapo', arboles: 380,
  },
  {
    id: 'elbosque', nombre: 'El Bosque', firme: 'Tierra',
    lema: 'Pista entre pinos, con saltos.',
    radios: [165, 140, 110, 138, 178, 188, 150, 112, 120, 165, 190, 160, 118, 128, 170, 182],
    alturas: [4, 8, 4, 10, 5, 9, 6, 12, 8, 13, 7, 10, 5, 8, 4, 6],
    ancho: 6, agarre: 0.8, relieve: 17, sierra: 90, saltos: [0.2, 0.46, 0.8], agua: -3.5, casas: [[0.735, 0.79]],
    locales: [{ en: 0.75, lado: 1, nombre: 'VENTA EL PINAR' }],
    acento: '#b4d67c', cielo: ['#3d7dbb', '#dbe6e2'], nubes: 0.5, sol: '#fff0cf', luz: 3.1, niebla: '#bfcfcb',
    hierba: ['#566f33', '#8b8848'], roca: '#98917f', pista: 'tierra', arbol: 'pino', arboles: 440,
  },
];
