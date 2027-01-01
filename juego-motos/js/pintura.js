// Decoración de las motos y ropa de quien pilota: un dibujo proyectado sobre todas las piezas a la vez,
// para que las franjas y las letras sigan de un panel a otro como en una moto de verdad.
import * as T from 'three';
import { lienzo, relieve } from './texturas.js';

const Z0 = -1.05, ZL = 2.15, Y0 = 0.1, YL = 1.2, W = 1024, H = 1144;
// dibuja(g, X, Y, lado): X e Y pasan de metros a píxeles; se llama una vez por costado.
export function libreria(dibuja, base, o = {}) {
  const mapa = lienzo(W, H, (g) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (const l of [0, 1]) { g.save(); g.beginPath(); g.rect(0, (l * H) / 2, W, H / 2); g.clip(); dibuja(g, (z) => (l ? (z - Z0) / ZL : 1 - (z - Z0) / ZL) * W, (y) => (l * H) / 2 + (1 - (y - Y0) / YL) * (H / 2), l); g.restore(); } });
  const m = new T.MeshPhysicalMaterial({ color: '#fff', roughness: 0.34, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.7, ...o });
  m.userData.mapa = mapa;
  m.onBeforeCompile = (s) => {
    s.uniforms.uL = { value: mapa }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;').replace('#include <begin_vertex>', '#include <begin_vertex>\noP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;uniform sampler2D uL;').replace('#include <map_fragment>', `vec2 k=vec2((oP.z-(${Z0}))/${ZL},(oP.y-${Y0})/${YL}*.5);vec2 dx=dFdx(k),dy=dFdy(k);
diffuseColor.rgb*=textureGrad(uL,oP.x>0.?vec2(1.-k.x,.5+clamp(k.y,.002,.498)):vec2(k.x,clamp(k.y,.002,.498)),dx,dy).rgb;`);
  };
  m.customProgramCacheKey = () => 'libreria'; return m;
}

// Mono o chaqueta: espalda y pecho en un mismo dibujo, orientado según la inclinación del torso.
export function prenda(dibuja, base, [cy, cz], [oy, oz], o = {}) {
  const A = 512, B = 1024, mapa = lienzo(A, B, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, A, B);
    for (const l of [0, 1]) {
      g.save(); g.translate(0, l * 512); g.beginPath(); g.rect(0, 0, A, 512); g.clip(); dibuja(g, (x) => A / 2 + (x / 0.84) * A, (s) => (1 - (s + 0.3) / 1.7) * 512, l === 0);
      // Arrugas y costuras
      for (let i = 0; i < 26; i++) { const x = (Math.sin(i * 12.9) * 0.5 + 0.5) * A, y = (Math.sin(i * 78.2) * 0.5 + 0.5) * 512, q = g.createLinearGradient(0, y, 0, y + 16); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, 'rgba(0,0,0,.2)'); q.addColorStop(0.62, 'rgba(255,255,255,.1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, 0); g.transform(1, Math.sin(i * 5) * 0.35, 0, 1, 0, 0); g.fillStyle = q; g.fillRect(-45, y, 90, 16); g.restore(); }
      g.restore();
    }
  });
  const m = new T.MeshStandardMaterial({ color: '#fff', roughness: 0.55, normalMap: relieve, normalScale: new T.Vector2(0.3, 0.3), ...o }), L = Math.hypot(oy - cy, oz - cz);
  m.onBeforeCompile = (s) => {
    s.uniforms.uL = { value: mapa }; s.uniforms.uC = { value: new T.Vector2(cy, cz) }; s.uniforms.uE = { value: new T.Vector3((oy - cy) / L, (oz - cz) / L, L) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 oP,oN;').replace('#include <begin_vertex>', '#include <begin_vertex>\noP=position;oN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 oP,oN;uniform sampler2D uL;uniform vec2 uC;uniform vec3 uE;').replace('#include <map_fragment>', `float e=dot(oP.yz-uC,uE.xy)/uE.z;vec2 k=vec2(oP.x/.84,clamp((e+.3)/1.7,.003,.997)*.5),dx=dFdx(k),dy=dFdy(k);
diffuseColor.rgb*=textureGrad(uL,dot(oN.yz,vec2(uE.y,-uE.x))>-.05?vec2(.5-k.x,.5+k.y):vec2(.5+k.x,k.y),dx,dy).rgb;`);
  };
  m.customProgramCacheKey = () => 'prenda'; m.userData.mapa = mapa; return m;
}

// Franja poligonal en metros y letras inclinadas de competición
export const franja = (g, X, Y, pts, color) => { g.fillStyle = color; g.beginPath(); for (const [z, y] of pts) g.lineTo(X(z), Y(y)); g.closePath(); g.fill(); };
export const letras = (g, txt, x, y, alto, color, borde, giro = 0) => { g.save(); g.translate(x, y); g.rotate(giro); g.transform(1, 0, -0.18, 1, 0, 0); g.font = `800 ${alto}px Saira,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (borde) { g.lineWidth = alto * 0.16; g.lineJoin = 'round'; g.strokeStyle = borde; g.strokeText(txt, 0, 0); } g.fillStyle = color; g.fillText(txt, 0, 0); g.restore(); };
export const matricula = () => lienzo(256, 192, (g) => { g.fillStyle = '#efeee8'; g.fillRect(0, 0, 256, 192); g.strokeStyle = '#222'; g.lineWidth = 7; g.strokeRect(6, 6, 244, 180); g.fillStyle = '#1b4aa0'; g.fillRect(10, 10, 34, 172); g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.font = '800 74px Saira,sans-serif'; g.fillText('0956', 148, 86); g.fillText('RST', 148, 162); });
const costura = (g, X, Y, pts, c = 'rgba(0,0,0,.5)') => { g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.stroke(); };
// Diseño de la ropa: base, color de hombros y franjas.
export const mono = (banda, oscuro, claro, dorsal = '7') => (g, X, Y, espalda) => {
  const zona = (p, c) => { g.fillStyle = c; for (const s of [1, -1]) { g.beginPath(); for (const [x, y] of p) g.lineTo(X(x * s), Y(y)); g.closePath(); g.fill(); } };
  zona([[0.1, 1.5], [0.42, 1.5], [0.42, 0.62], [0.2, 0.78], [0.12, 1.02]], oscuro); zona([[0.42, 0.62], [0.2, 0.78], [0.12, 1.02], [0.1, 1.02], [0.185, 0.72], [0.42, 0.54]], banda); zona([[0.42, 0.5], [0.19, 0.66], [0.19, 0.63], [0.42, 0.46]], claro);
  zona([[0.13, -0.3], [0.2, -0.3], [0.2, 0.55], [0.15, 0.5]], oscuro); zona([[0.125, -0.3], [0.135, -0.3], [0.155, 0.5], [0.147, 0.5]], banda);
  if (espalda) { letras(g, 'RASANTE', X(0), Y(0.66), 44, claro, oscuro); letras(g, dorsal, X(0), Y(0.33), 118, banda, claro); costura(g, X, Y, [[-0.17, 0.1], [0, 0.06], [0.17, 0.1]]); } else { costura(g, X, Y, [[0, -0.3], [0, 1.1]], 'rgba(200,200,200,.5)'); letras(g, 'RASANTE', X(0), Y(0.72), 26, claro); }
  for (const s of [1, -1]) costura(g, X, Y, [[0.1 * s, 1], [0.12 * s, 0.7], [0.19 * s, 0.56]]);
};
