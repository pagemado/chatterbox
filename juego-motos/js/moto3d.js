// Scooter de aventura y piloto, modelados por código. Sin marcas ni logotipos.
import * as T from 'three';
import { relieve } from './texturas.js';
import { marchas } from './motos.js';
import { libreria, prenda, mono, matricula, franja, letras } from './pintura.js';

// Junta todas las piezas de un grupo que comparten material en una sola malla.
export function fundir(grupo) {
  const por = new Map();
  for (const o of [...grupo.children]) if (o.isMesh) {
    o.updateMatrix(); let g = o.geometry; if (g.index) g = g.toNonIndexed(); else g = g.clone(); g.applyMatrix4(o.matrix);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!por.has(o.material)) por.set(o.material, []); por.get(o.material).push(g); grupo.remove(o);
  }
  for (const [m, l] of por) { const o = new T.Mesh(T.mergeGeometries(l), m); o.castShadow = o.receiveShadow = !m.transparent; grupo.add(o); }
  return grupo;
}

// Forma orgánica: anillos elípticos a lo largo de una línea. puntos: [x, y, z, medio ancho, medio grueso]
export function tripa(puntos, lados = 16, pasos = 20) {
  const c = new T.CatmullRomCurve3(puntos.map((p) => new T.Vector3(p[0], p[1], p[2]))), pos = [], uv = [], idx = [], n = puntos.length - 1;
  const t = new T.Vector3(), s = new T.Vector3(), q = new T.Vector3(), ult = pasos + 6;
  for (let j = 0; j <= ult; j++) {
    const tapa = j < 3 ? 1 - j / 3 : j > ult - 3 ? 1 - (ult - j) / 3 : 0, u = T.MathUtils.clamp((j - 3) / pasos, 0, 1), f = u * n, i = Math.min(n - 1, f | 0), k = (f - i) ** 2 * (3 - 2 * (f - i));
    const a = puntos[i][3] * (1 - k) + puntos[i + 1][3] * k, b = puntos[i][4] * (1 - k) + puntos[i + 1][4] * k, p = c.getPoint(u);
    c.getTangent(u, t); s.set(1, 0, 0).addScaledVector(t, -t.x).normalize(); q.crossVectors(t, s);
    const e = Math.sqrt(Math.max(0, 1 - tapa * tapa)), fuera = tapa * Math.min(a, b) * 0.7 * (j < 3 ? -1 : 1);
    for (let l = 0; l <= lados; l++) { const g = (l / lados) * Math.PI * 2, x = Math.cos(g) * a * e, y = Math.sin(g) * b * e; pos.push(p.x + s.x * x + q.x * y + t.x * fuera, p.y + s.y * x + q.y * y + t.y * fuera, p.z + s.z * x + q.z * y + t.z * fuera); uv.push(l / lados, j / ult); }
  }
  for (let j = 0; j < ult; j++) for (let l = 0; l < lados; l++) { const a = j * (lados + 1) + l, b = a + lados + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Carrocería curva: secciones [z, y de abajo, y de arriba, medio ancho abajo, medio ancho arriba, desvío lateral],
// unidas con suavidad. p da la forma del corte: 2 es redondo, 4 casi cuadrado.
export function casco(sec, p = 2.6, lados = 24, pasos = 20) {
  const pos = [], uv = [], idx = [], n = sec.length - 1, cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))), pot = (v) => Math.sign(v) * Math.abs(v) ** (2 / p);
  const S = sec[0][0] < sec[n][0] ? sec : [...sec].reverse(), en = (k, u) => { const f = u * n, i = Math.min(n - 1, f | 0), g = (q) => S[Math.max(0, Math.min(n, q))][k] ?? 0; return cr(g(i - 1), g(i), g(i + 1), g(i + 2), f - i); };
  for (let j = -2; j <= pasos + 2; j++) { const u = Math.min(1, Math.max(0, j / pasos)), e = j < 0 ? (j + 2) / 2 : j > pasos ? (pasos + 2 - j) / 2 : 1, [z, a, b, wa, wb, x0] = [0, 1, 2, 3, 4, 5].map((k) => en(k, u)), q = 0.75 * e + 0.25 * Math.sqrt(e);
    for (let i = 0; i <= lados; i++) { const t = (i / lados) * Math.PI * 2, sy = pot(Math.sin(t)); pos.push(x0 + pot(Math.cos(t)) * (wa + (wb - wa) * (sy + 1) / 2) * q, (a + b) / 2 + (sy * (b - a) / 2) * q, z); uv.push(i / lados, u); } }
  for (let j = 0; j < pasos + 4; j++) for (let i = 0; i < lados; i++) { const a = j * (lados + 1) + i, c = a + lados + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j < pasos + 5; j++) { const a = j * (lados + 1), b = a + lados, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) N.setXYZ(k, x / l, y / l, z / l); } return g;
}
// Redondea las esquinas de una silueta.
function redonda(v) { const f = new T.Shape(), n = v.length; for (let i = 0; i < n; i++) { const a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n], da = Math.min(0.03, a.distanceTo(b) * 0.35) / (a.distanceTo(b) || 1), dc = Math.min(0.03, c.distanceTo(b) * 0.35) / (c.distanceTo(b) || 1), p = b.clone().lerp(a, da), q = b.clone().lerp(c, dc); f[i ? 'lineTo' : 'moveTo'](p.x, p.y); f.quadraticCurveTo(b.x, b.y, q.x, q.y); } f.closePath(); return f; }
// Plástico: silueta lateral [z, y] con grosor y cantos redondeados.
export function plastico(puntos, grosor, recto, bisel = 0.014, ancho) {
  const v = puntos.map((p) => new T.Vector2(...p)), f = recto ? redonda(v) : new T.Shape(new T.SplineCurve([...v, v[0]]).getPoints(40));
  const r = Math.min(bisel, grosor * 0.4), g = new T.ExtrudeGeometry(f, { depth: grosor - r * 2, bevelSize: r, bevelOffset: -r, bevelThickness: r, bevelSegments: 2, curveSegments: 3 });
  g.translate(0, 0, -(grosor - r * 2) / 2); g.rotateY(-Math.PI / 2);
  if (ancho) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * ancho(a.getZ(i), a.getY(i))); g.computeVertexNormals(); }
  return g;
}


// Las siluetas están medidas en píxeles sobre una vista lateral: P las pasa a metros (z hacia delante, y hacia arriba).
const P = (x, y) => [(x - 1000) * 0.0012, (1130 - y) * 0.0012], PP = (l) => l.map((p) => P(...p));

export function crearModelo(tipo = 'scooter', fantasma = false) {
  const raiz = new T.Group(), cuerpo = new T.Group(); raiz.add(cuerpo); raiz.rotation.order = 'YXZ';
  const aire = fantasma && new T.MeshBasicMaterial({ color: '#dff3ff', transparent: true, opacity: 0.16, depthWrite: false });
  const m = (color, o = {}) => aire || new T.MeshStandardMaterial({ color, roughness: 0.6, normalScale: new T.Vector2(0.22, 0.22), ...o });
  const lacado = (color, metalness = 0) => aire || new T.MeshPhysicalMaterial({ color, metalness, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.6 });
  const plata = aire || (tipo === 'scooter' ? libreria((g, X, Y) => { const q = g.createLinearGradient(0, Y(1.1), 0, Y(0.2)); q.addColorStop(0, '#d3d6d8'); q.addColorStop(0.5, '#b2b6b9'); q.addColorStop(1, '#868b8f'); g.fillStyle = q; g.fillRect(0, 0, 1024, 1144); franja(g, X, Y, [[-0.62, 0.72], [-0.1, 0.63], [-0.12, 0.6], [-0.62, 0.69]], '#24282a'); letras(g, 'LINCE', X(-0.33), Y(0.655), 30, '#24282a'); franja(g, X, Y, [[0.3, 0.9], [0.62, 0.7], [0.66, 0.72], [0.34, 0.94]], '#a9cf0c'); }, '#b4b6b8', { metalness: 0.5 }) : null), lima = lacado('#a9cf0c'), negro = m('#1b1d1f', { roughness: 0.55 }), mate = m('#26292b', { roughness: 0.75 }), asiento = m('#2e3032', { roughness: 0.85, normalMap: relieve }), goma = m('#141516', { roughness: 0.93 }),
    metal = m('#c2c6c8', { metalness: 1, roughness: 0.28 }), acero = m('#9a9ea0', { metalness: 0.9, roughness: 0.4 }), fundido = m('#6f7375', { metalness: 0.6, roughness: 0.55 }), ambar = m('#e07a12', { roughness: 0.3, metalness: 0.3, emissive: '#7a3500', emissiveIntensity: 0.4 }),
    roja = m('#c3121c', { emissive: '#ff1a14', emissiveIntensity: 0.8, roughness: 0.2 }), luz = m('#f4f8fa', { emissive: '#eef6ff', emissiveIntensity: 1.5, roughness: 0.1 }), vidrio = m('#20272b', { roughness: 0.08, metalness: 0.4 }),
    cristal = aire || new T.MeshPhysicalMaterial({ color: '#aebcc2', transparent: true, opacity: 0.34, roughness: 0.05, side: T.DoubleSide, depthWrite: false });
  const pon = (padre, geo, mt, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, mt); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); padre.add(o); return o; };
  const tubo = (padre, pts, r, mt) => pon(padre, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), pts.length * 8, r, 10), mt);
  const recta = (padre, a, b, r, mt, r2 = r) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B), o = pon(padre, new T.CylinderGeometry(r2, r, l, 18), mt); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return o; };
  const ambos = (f) => { f(1); f(-1); }, caja = (a, b, c) => new T.BoxGeometry(a, b, c), cil = (r, l, n = 28) => new T.CylinderGeometry(r, r, l, n).rotateZ(Math.PI / 2);
  const chapa = (pts, w, mt, bisel = 0.03, ancho) => pon(cuerpo, plastico(PP(pts), w, true, bisel, ancho), mt);
  const V = (px, py, x) => { const [z, y] = P(px, py); return [x, y, z]; };

  // Rueda de aleación con cinco radios dobles y disco lobulado
  const rueda = (padre, y, z, ancho, disco, { R = 0.258, r = 0.176, color = lima, taco = true, radios = 5 } = {}) => {
    const w = new T.Group(); w.position.set(0, y, z); padre.add(w); const a = ancho / 2, larga = r - 0.036;
    pon(w, new T.LatheGeometry([[r, -a * 0.82], [r + 0.02, -a * 0.96], [R - 0.03, -a], [R - 0.01, -a * 0.72], [R, -a * 0.3], [R, a * 0.3], [R - 0.01, a * 0.72], [R - 0.03, a], [r + 0.02, a * 0.96], [r, a * 0.82]].map((p) => new T.Vector2(...p)), 56).rotateZ(Math.PI / 2), goma);
    if (taco) for (let i = 0; i < 38; i++) { const g = (i / 38) * Math.PI * 2; for (const k of [-1, 1]) { const t = pon(w, caja(ancho * 0.36, 0.007, 0.026), goma, k * ancho * 0.22, Math.cos(g + k * 0.04) * (R + 0.001), Math.sin(g + k * 0.04) * (R + 0.001)); t.rotation.set(g + k * 0.04, k * 0.35, 0, 'XYZ'); } }
    pon(w, new T.LatheGeometry([[r + 0.006, -a * 0.86], [r - 0.012, -a * 0.8], [r - 0.024, -a * 0.5], [r - 0.024, a * 0.5], [r - 0.012, a * 0.8], [r + 0.006, a * 0.86]].map((p) => new T.Vector2(...p)), 56).rotateZ(Math.PI / 2), color).material.side = T.DoubleSide;
    pon(w, cil(0.036, 0.09), color);
    const hilo = radios > 9; for (let i = 0; i < radios; i++) for (const k of [-1, 1]) { const b = new T.Group(); b.rotation.x = (i / radios) * Math.PI * 2; const o = new T.Mesh(hilo ? new T.CylinderGeometry(0.0028, 0.0028, larga, 5) : new T.CylinderGeometry(0.011, 0.016, larga, 8).scale(1.5, 1, 0.8), hilo ? metal : color); o.position.set(hilo ? k * 0.014 : 0, 0.022 + larga / 2, k * 0.021); o.rotation.x = k * (hilo ? 0.3 : 0.16); b.add(o); b.updateMatrixWorld(true); o.applyMatrix4(b.matrix); w.add(o); }
    const f = new T.Shape(); for (let i = 0; i <= 96; i++) { const g = (i / 96) * Math.PI * 2, d = disco + Math.sin(g * 12) * 0.004; f[i ? 'lineTo' : 'moveTo'](Math.cos(g) * d, Math.sin(g) * d); } const h = new T.Path(); h.absarc(0, 0, disco * 0.6, 0, 7, true); f.holes.push(h);
    for (let i = 0; i < 24; i++) { const g = (i / 24) * 6.283, q = new T.Path(), d = disco * (i % 2 ? 0.74 : 0.88); q.absarc(Math.cos(g) * d, Math.sin(g) * d, 0.005, 0, 7, true); f.holes.push(q); }
    pon(w, new T.ExtrudeGeometry(f, { depth: 0.004, bevelEnabled: false, curveSegments: 20 }).rotateY(Math.PI / 2), metal, -0.058); for (let i = 0; i < 5; i++) pon(w, caja(0.006, disco * 1.25, 0.013), negro, -0.055, 0, 0, (i / 5) * Math.PI);
    return fundir(w);
  };
  if (tipo !== 'scooter') return marchas(tipo, { raiz, cuerpo, aire, m, lacado, pon, tubo, recta, ambos, caja, cil, rueda, goma, metal, acero, fundido, negro, mate, asiento, roja, luz, vidrio, cristal, ambar, matricula: () => m('#fff', { roughness: 0.35, map: matricula() }) });
  const [zt, yt] = P(430, 915), trasera = rueda(cuerpo, yt, zt, 0.13, 0.098);

  // Motor, basculante y escape
  chapa([[650, 725], [800, 715], [845, 960], [760, 1000], [650, 975], [610, 900]], 0.25, fundido); chapa([[520, 700], [690, 725], [700, 870], [560, 960], [420, 965], [400, 890], [560, 850]], 0.07, negro).position.x = 0.12;
  pon(cuerpo, plastico(PP([[680, 835], [800, 835], [835, 905], [800, 970], [690, 965], [665, 905]]), 0.02, true, 0.006), mate, -0.135); for (let i = 0; i < 7; i++) pon(cuerpo, caja(0.014, 0.008, 0.14), negro, -0.15, P(0, 850 + i * 17)[1], P(752, 0)[0]);
  pon(cuerpo, plastico(PP([[385, 860], [450, 880], [500, 940], [560, 975], [545, 1000], [430, 985], [370, 930]]), 0.03, true, 0.008), acero, -0.095); pon(cuerpo, cil(0.022, 0.03), metal, -0.115, yt, zt);
  tubo(cuerpo, [V(880, 950, -0.05), V(790, 1012, -0.1), V(680, 1012, -0.13), V(610, 975, -0.15), V(560, 930, -0.17)], 0.018, negro);
  pon(cuerpo, tripa([[...V(560, 935, -0.175), 0.045, 0.06], [...V(500, 880, -0.185), 0.056, 0.08], [...V(400, 775, -0.195), 0.058, 0.09], [...V(345, 715, -0.2), 0.055, 0.086]], 18, 14), acero); pon(cuerpo, tripa([[...V(365, 737, -0.2), 0.058, 0.09], [...V(318, 690, -0.203), 0.05, 0.072], [...V(300, 672, -0.204), 0.034, 0.05]], 18, 8), negro);
  pon(cuerpo, plastico(PP([[440, 700], [545, 760], [620, 960], [560, 985], [470, 940], [520, 880], [430, 770]]), 0.016, true, 0.005), negro, -0.245);
  ambos((s) => { recta(cuerpo, V(445, 590, s * 0.115), V(425, 760, s * 0.115), 0.012, metal); for (let i = 0; i < 10; i++) pon(cuerpo, new T.TorusGeometry(0.03, 0.006, 8, 18).rotateX(Math.PI / 2), negro, s * 0.115, P(0, 608 + i * 12)[1], P(443 - i * 1.3, 0)[0]); recta(cuerpo, V(408, 590, s * 0.13), V(396, 655, s * 0.13), 0.02, ambar); });

  // Carrocería: de dentro afuera
  const fino = (z) => 0.62 + 0.38 * T.MathUtils.smoothstep(z, -0.75, -0.25);
  chapa([[760, 690], [905, 655], [1010, 628], [1060, 640], [1140, 590], [1225, 540], [1300, 585], [1440, 645], [1400, 690], [1380, 760], [1340, 900], [1275, 992], [930, 995], [870, 935], [800, 830]], 0.31, negro);
  chapa([[930, 750], [1100, 722], [1285, 768], [1250, 872], [1010, 862], [970, 832]], 0.335, mate, 0.012);
  chapa([[1278, 632], [1330, 634], [1425, 650], [1442, 722], [1408, 820], [1345, 942], [1272, 990], [1040, 962], [935, 928], [1015, 916], [1228, 938], [1285, 905], [1368, 742]], 0.335, plata, 0.018);
  chapa([[758, 702], [912, 748], [930, 788], [872, 786], [948, 932], [888, 912], [780, 812]], 0.34, plata, 0.014);
  chapa([[480, 562], [620, 520], [800, 556], [915, 640], [810, 690], [690, 692], [620, 640]], 0.33, plata, 0.03, fino);
  chapa([[325, 425], [420, 425], [600, 495], [600, 535], [480, 558], [375, 520]], 0.27, negro, 0.025, fino); chapa([[368, 475], [520, 510], [480, 530], [410, 518]], 0.282, acero, 0.008, fino);
  chapa([[305, 385], [330, 370], [580, 394], [640, 425], [720, 458], [820, 468], [925, 460], [985, 505], [1036, 590], [1010, 628], [930, 606], [850, 560], [720, 520], [625, 502], [560, 452], [400, 412]], 0.3, asiento, 0.045, (z) => 0.66 + 0.34 * T.MathUtils.smoothstep(z, -0.8, -0.3) - 0.2 * T.MathUtils.smoothstep(z, -0.12, 0.05));
  ambos((s) => tubo(cuerpo, [V(250, 368, s * 0.07), V(330, 385, s * 0.12), V(440, 425, s * 0.15), V(540, 455, s * 0.16), V(572, 485, s * 0.155), V(500, 480, s * 0.15)], 0.014, plata));
  chapa([[283, 420], [328, 428], [352, 498], [318, 486]], 0.17, roja, 0.01);
  chapa([[410, 512], [158, 562], [158, 578], [232, 580], [198, 650], [130, 812], [150, 800], [248, 650], [268, 582], [420, 545]], 0.09, negro, 0.006); const matri = pon(cuerpo, caja(0.19, 0.13, 0.006), mate, ...V(168, 690, 0)); matri.rotation.x = -0.4; const pla = pon(cuerpo, new T.PlaneGeometry(0.18, 0.12).rotateY(Math.PI), m('#fff', { roughness: 0.35, map: matricula() }), ...V(163, 691, 0)); pla.rotation.x = -0.4;

  // Frontal, faros, pico y pantalla
  const morro = (z) => 1 - 0.5 * T.MathUtils.smoothstep(z, 0.3, 0.72);
  chapa([[1142, 335], [1215, 290], [1340, 300], [1450, 378], [1560, 468], [1584, 525], [1510, 606], [1420, 572], [1290, 500], [1200, 440], [1146, 405]], 0.44, plata, 0.055, morro);
  chapa([[1146, 400], [1200, 438], [1290, 498], [1420, 570], [1508, 606], [1440, 655], [1300, 588], [1215, 545]], 0.37, negro, 0.03, morro); chapa([[1135, 345], [1180, 318], [1205, 345], [1170, 400], [1150, 400]], 0.36, negro, 0.02);
  chapa([[1500, 575], [1560, 556], [1612, 572], [1604, 582], [1530, 592]], 0.2, negro, 0.006);
  ambos((s) => { pon(cuerpo, plastico(PP([[1470, 450], [1545, 462], [1592, 520], [1560, 545], [1505, 528]]), 0.05, true, 0.012), vidrio, s * 0.098, 0, 0, 0, -s * 0.34); pon(cuerpo, plastico(PP([[1496, 462], [1508, 462], [1535, 524], [1565, 522], [1562, 532], [1524, 534]]), 0.012, true, 0.003), luz, s * 0.124, 0, 0.012, 0, -s * 0.34); pon(cuerpo, cil(0.05, 0.02), metal, s * 0.195, ...P(1308, 508).reverse()); pon(cuerpo, cil(0.04, 0.026), negro, s * 0.197, ...P(1308, 508).reverse()); });
  const pan = new T.PlaneGeometry(1, 1, 14, 12), pv = pan.attributes.position; for (let i = 0; i < pv.count; i++) { const u = pv.getX(i) * 2, v = pv.getY(i) + 0.5, [z, y] = P(1572 - 222 * v - 30 * v * (1 - v), 440 - 335 * v); pv.setXYZ(i, u * (0.14 + 0.05 * Math.sin(v * 2.6)) * (1 - 0.25 * Math.max(0, v - 0.75) * 4 * Math.abs(u)), y, z - u * u * 0.085); } pan.computeVertexNormals(); const pant = pon(cuerpo, pan, cristal);
  chapa([[1352, 208], [1400, 240], [1490, 385], [1470, 392], [1400, 320], [1378, 330], [1385, 262]], 0.15, negro, 0.008);

  // Cofre trasero
  chapa([[115, 345], [300, 340], [304, 362], [420, 410], [390, 420], [280, 388], [140, 368]], 0.15, acero, 0.01);
  const C = (pts, w, mt, b) => chapa(pts, w, mt, b, (z) => 0.86 + 0.14 * T.MathUtils.smoothstep(z, -1.2, -1.02)); C([[0, 205], [330, 222], [326, 275], [304, 338], [270, 345], [90, 325], [40, 295], [8, 250]], 0.42, mate, 0.045); C([[2, 205], [8, 160], [32, 108], [80, 90], [262, 84], [306, 104], [328, 150], [333, 218]], 0.42, negro, 0.05); C([[10, 158], [36, 112], [82, 94], [255, 88], [284, 100], [205, 205], [110, 180]], 0.428, acero, 0.04); C([[0, 198], [336, 214], [336, 226], [0, 210]], 0.436, negro, 0.006);

  // Filetes lima sobre los paneles
  const filete = (pts, x) => ambos((s) => { const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...V(...p, s * x))), false, 'catmullrom', 0.1); pon(cuerpo, new T.TubeGeometry(c, 30, 0.0048, 6), lima); });
  filete([[805, 690], [930, 726], [1010, 720], [1090, 707]], 0.158); filete([[1355, 672], [1392, 710], [1390, 765], [1350, 840], [1318, 868]], 0.17); filete([[640, 594], [690, 640], [735, 668], [775, 674]], 0.163); filete([[1215, 432], [1262, 438], [1285, 462]], 0.217); fundir(cuerpo); if (!aire) for (const o of cuerpo.children) if (o.material === cristal) o.castShadow = false; void pant;

  // Dirección: manillar, espejos, horquilla, guardabarros y rueda
  const [zd, yd] = P(1330, 420), dir = new T.Group(); dir.position.set(0, yd, zd); cuerpo.add(dir); const D = (px, py, x) => { const v = V(px, py, x); return [v[0], v[1] - yd, v[2] - zd]; };
  tubo(dir, [D(1140, 246, -0.34), D(1160, 243, -0.22), D(1225, 285, -0.09), D(1235, 292, 0), D(1225, 285, 0.09), D(1160, 243, 0.22), D(1140, 246, 0.34)], 0.011, negro);
  ambos((s) => {
    recta(dir, D(1138, 246, s * 0.25), D(1134, 246, s * 0.37), 0.018, goma); pon(dir, caja(0.05, 0.035, 0.04), negro, ...D(1150, 242, s * 0.22)); tubo(dir, [D(1168, 240, s * 0.2), D(1180, 232, s * 0.28), D(1172, 238, s * 0.35)], 0.006, acero);
    tubo(dir, [D(1180, 235, s * 0.21), D(1172, 180, s * 0.25), D(1140, 120, s * 0.31)], 0.006, negro); const e = pon(dir, tripa([[...D(1152, 118, s * 0.3), 0.02, 0.01], [...D(1136, 92, s * 0.33), 0.062, 0.016], [...D(1115, 50, s * 0.34), 0.07, 0.014], [...D(1100, 20, s * 0.33), 0.035, 0.008]], 18, 14), negro); void e;
    recta(dir, D(1440, 690, s * 0.085), D(1478, 765, s * 0.085), 0.017, negro); recta(dir, D(1468, 745, s * 0.085), D(1578, 975, s * 0.085), 0.023, acero); pon(dir, cil(0.02, 0.03), metal, ...D(1562, 905, s * 0.085));
    pon(dir, plastico(PP([[1452, 712], [1560, 760], [1570, 850], [1550, 870], [1520, 800]]).map(([z, y]) => [z - zd, y - yd]), 0.012, true, 0.004), plata, s * 0.082); pon(dir, caja(0.008, 0.07, 0.02), ambar, ...D(1511, 786, s * 0.112)).rotation.x = -0.45;
  });
  pon(dir, tripa([[...D(1415, 745, 0), 0.07, 0.01], [...D(1470, 695, 0), 0.085, 0.022], [...D(1550, 678, 0), 0.085, 0.024], [...D(1630, 690, 0), 0.075, 0.016], [...D(1680, 714, 0), 0.05, 0.006]]), plata); pon(dir, caja(0.03, 0.06, 0.05), negro, ...D(1478, 890, -0.07));
  fundir(dir); const delantera = rueda(dir, P(0, 905)[1] - yd, P(1562, 0)[0] - zd, 0.11, 0.108);

  // Piloto: ropa de calle, chaqueta de protección y casco integral
  const p = new T.Group(); cuerpo.add(p);
  const chaq = aire || prenda(mono('#a9cf0c', '#202426', '#dfe2e2'), '#3a4043', [0.83, -0.25], [1.35, -0.11], { roughness: 0.75 }), vaq = m('#35506f', { roughness: 0.95, normalMap: relieve }), guante = m('#17191a', { roughness: 0.8 }), bota = m('#dcdad2', { roughness: 0.7 }), limaT = m('#a9cf0c', { roughness: 0.8 }), casc = lacado('#d9dbdc', 0.1), visor = m('#101418', { roughness: 0.06, metalness: 0.7 });
  const G = (pts, mt, l, n) => pon(p, tripa(pts, l, n), mt);
  G([[0, 0.83, -0.25, 0.165, 0.13], [0, 0.95, -0.25, 0.15, 0.115], [0, 1.15, -0.2, 0.18, 0.12], [0, 1.3, -0.13, 0.185, 0.105], [0, 1.39, -0.1, 0.075, 0.07]], chaq, 24, 26); G([[0, 0.8, -0.25, 0.168, 0.13], [0, 0.86, -0.25, 0.166, 0.13]], vaq, 22, 5);
  ambos((s) => {
    G([[s * 0.09, 0.84, -0.22, 0.09, 0.1], [s * 0.15, 0.86, 0, 0.085, 0.088], [s * 0.19, 0.82, 0.19, 0.063, 0.068]], vaq); G([[s * 0.19, 0.83, 0.18, 0.064, 0.068], [s * 0.2, 0.66, 0.21, 0.06, 0.063], [s * 0.205, 0.44, 0.19, 0.052, 0.056]], vaq);
    G([[s * 0.205, 0.47, 0.18, 0.046, 0.05], [s * 0.205, 0.4, 0.18, 0.045, 0.05]], bota, 14, 6); G([[s * 0.205, 0.385, 0.14, 0.042, 0.036], [s * 0.208, 0.385, 0.24, 0.048, 0.036], [s * 0.21, 0.372, 0.35, 0.04, 0.025]], bota); pon(p, caja(0.088, 0.018, 0.27), guante, s * 0.207, 0.35, 0.24);
    G([[s * 0.16, 1.3, -0.13, 0.075, 0.08], [s * 0.26, 1.18, -0.08, 0.063, 0.065], [s * 0.315, 1.07, 0.0, 0.053, 0.055]], chaq); G([[s * 0.315, 1.075, -0.01, 0.054, 0.056], [s * 0.315, 1.065, 0.08, 0.046, 0.046], [s * 0.31, 1.075, 0.13, 0.036, 0.036]], chaq);
    G([[s * 0.31, 1.075, 0.115, 0.037, 0.034], [s * 0.308, 1.08, 0.165, 0.047, 0.036], [s * 0.305, 1.062, 0.195, 0.042, 0.03]], guante, 14, 8);
  });
  const cabeza = new T.Group(); cabeza.position.set(0, 1.53, -0.06); p.add(cabeza);
  const K = (geo, mt, x, y, z, a, b, c) => { const o = pon(cabeza, geo, mt, x, y, z); o.scale.set(a, b, c); };
  K(new T.SphereGeometry(0.145, 36, 28), casc, 0, 0, 0, 0.9, 1.02, 1.08); K(new T.SphereGeometry(0.13, 32, 22), casc, 0, -0.06, 0.03, 0.9, 0.78, 1.08); K(new T.SphereGeometry(0.1465, 40, 18, Math.PI * 0.08, Math.PI * 0.84, 1.12, 0.62), visor, 0, 0.005, 0.006, 0.92, 1.02, 1.09);
  K(new T.TorusGeometry(0.1455, 0.006, 8, 48, Math.PI).rotateY(Math.PI / 2), limaT, 0, 0.003, 0, 1, 1.02, 1.08); pon(cabeza, caja(0.07, 0.014, 0.01), negro, 0, -0.1, 0.153); pon(cabeza, new T.CylinderGeometry(0.095, 0.085, 0.05, 24), negro, 0, -0.135, 0.0); fundir(cabeza); fundir(p);

  raiz.ver = (e) => {
    raiz.position.set(e.x, e.y, e.z); raiz.rotation.y = e.h; raiz.rotation.x = e.cabeceo ?? 0; cuerpo.rotation.z = e.incl; cuerpo.position.y = Math.abs(Math.sin(e.incl)) * 0.05 + 0.012;
    trasera.rotation.x = delantera.rotation.x = e.rueda ?? 0; dir.rotation.y = e.manillar ?? 0; p.position.x = -e.incl * 0.08; p.rotation.z = e.incl * 0.1; cabeza.rotation.z = -e.incl * 0.55; cabeza.rotation.y = -e.incl * 0.35;
  };
  return raiz;
}
