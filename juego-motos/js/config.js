// Todo lo que querrás cambiar sin tocar el motor del juego.
export const NOMBRE = 'RASANTE';

// Texto de las vallas del circuito: aquí van los patrocinadores.
export const PATROCINADORES = [
  { texto: 'TU MARCA AQUÍ', fondo: '#fff4dc', tinta: '#14201f' },
  { texto: NOMBRE, fondo: '#14201f', tinta: '#fff4dc' },
];

// radios: forma del circuito (distancia al centro, en metros, en ángulos iguales).
// alturas: metros sobre el suelo, mismo número de valores que radios.
export const CIRCUITOS = [
  {
    id: 'salinar', nombre: 'El Salinar', firme: 'Asfalto seco',
    lema: 'Curvas rápidas entre balsas de sal rosa.',
    radios: [170, 185, 150, 118, 150, 190, 175, 128, 112, 150, 182, 168, 125, 140],
    alturas: [2, 2, 3, 5, 4, 2, 2, 3, 6, 4, 2, 2, 3, 2],
    ancho: 6, agarre: 1, relieve: 5, agua: -1.2, acento: '#ff8fa3',
    cielo: ['#3c5f8f', '#ffc2a1'], sol: '#ffd9ae', suelo: '#c9a58e', suelo2: '#a9806f',
    pista: '#4b4a50', borde: ['#fff4ea', '#e0526b'], objetos: 'sal',
  },
  {
    id: 'barranco', nombre: 'Barranco Rojo', firme: 'Tierra',
    lema: 'Rasantes que te levantan del suelo.',
    radios: [165, 140, 110, 138, 178, 188, 150, 112, 120, 165, 190, 160, 118, 128, 170, 182],
    alturas: [4, 9, 4, 12, 5, 11, 6, 14, 8, 15, 7, 12, 5, 10, 4, 7],
    ancho: 6.5, agarre: 0.78, relieve: 22, saltos: [0.2, 0.46, 0.8], acento: '#ffb13d',
    cielo: ['#2f86c4', '#f6dcae'], sol: '#fff0d2', suelo: '#b9562f', suelo2: '#8c3b22',
    pista: '#d08a55', borde: ['#e9c08f', '#9a4a2a'], objetos: 'cactus',
  },
  {
    id: 'puerto', nombre: 'Puerto Blanco', firme: 'Nieve',
    lema: 'Poco agarre y mucha paciencia.',
    radios: [175, 150, 125, 150, 185, 172, 130, 115, 145, 180, 188, 150, 120, 142],
    alturas: [6, 10, 15, 20, 24, 21, 17, 14, 18, 22, 17, 12, 8, 6],
    ancho: 7, agarre: 0.6, relieve: 30, saltos: [0.62], acento: '#7fd4f2',
    cielo: ['#56779a', '#dfeaf2'], sol: '#fff7ea', suelo: '#eef4f8', suelo2: '#b9cbd8',
    pista: '#c3d1dc', borde: ['#ffffff', '#3d6f96'], objetos: 'pinos',
  },
];
