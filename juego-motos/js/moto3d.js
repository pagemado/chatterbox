// Moto de enduro y piloto, modelados por código.
import * as T from 'three';
import { lienzo, relieve } from './texturas.js';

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
function tripa(puntos, lados = 16, pasos = 20) {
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
// Plástico: silueta lateral [z, y] con grosor y cantos redondeados.
function plastico(puntos, grosor, recto) {
  const v = puntos.map((p) => new T.Vector2(...p)), f = recto ? new T.Shape(v) : new T.Shape(new T.SplineCurve([...v, v[0]]).getPoints(40));
  const r = Math.min(0.014, grosor * 0.4), g = new T.ExtrudeGeometry(f, { depth: grosor - r * 2, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(grosor - r * 2) / 2); g.rotateY(-Math.PI / 2); return g;
}

export function crearModelo(fantasma) {
  const raiz = new T.Group(), cuerpo = new T.Group(); raiz.add(cuerpo); raiz.rotation.order = 'YXZ';
  const aire = fantasma && new T.MeshBasicMaterial({ color: '#dff3ff', transparent: true, opacity: 0.16, depthWrite: false });
  const m = (color, o = {}) => aire || new T.MeshStandardMaterial({ color, roughness: 0.6, normalScale: new T.Vector2(0.22, 0.22), ...o });
  const lacado = (color) => aire || new T.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.16 });
  const goma = m('#17181a', { roughness: 0.92, normalMap: relieve }), metal = m('#c4c8ca', { metalness: 1, roughness: 0.28 }), fundido = m('#8b8f90', { metalness: 0.75, roughness: 0.5 }),
    negro = m('#1b1d1f', { roughness: 0.5 }), cuero = m('#15171a', { roughness: 0.82, normalMap: relieve }), rojo = lacado('#e2401f'), blanco = lacado('#eeece4'), oro = m('#b98a32', { metalness: 0.95, roughness: 0.3 }), titanio = m('#a58f83', { metalness: 1, roughness: 0.3 }),
    tela = m('#1d3c40', { roughness: 0.9, normalMap: relieve }), telaR = m('#cf3d20', { roughness: 0.9, normalMap: relieve }), telaB = m('#dedbd1', { roughness: 0.9, normalMap: relieve }), espejo = m('#7a2c12', { metalness: 1, roughness: 0.08 });
  const pon = (padre, geo, mt, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, mt); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); padre.add(o); return o; };
  const tubo = (padre, pts, r, mt) => pon(padre, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), pts.length * 8, r, 10), mt);
  const ambos = (f) => { f(1); f(-1); };
  const caja = (a, b, c) => new T.BoxGeometry(a, b, c), cil = (r, l, n = 20) => new T.CylinderGeometry(r, r, l, n).rotateZ(Math.PI / 2);

  const rueda = (padre, y, z, disco, ancho) => {
    const w = new T.Group(); w.position.set(0, y, z); padre.add(w);
    const cub = new T.TorusGeometry(0.283, 0.058, 14, 48).rotateY(Math.PI / 2); cub.scale(ancho, 1, 1); pon(w, cub, goma);
    for (let i = 0; i < 46; i++) { const a = (i / 46) * Math.PI * 2; for (const k of i % 2 ? [-0.7, 0.7] : [0, -1.25, 1.25]) { const r = 0.341 - Math.abs(k) * 0.017, b = pon(w, caja(0.027 * ancho, 0.02, 0.024), goma, k * 0.033 * ancho, Math.cos(a) * r, Math.sin(a) * r); b.rotation.x = a; b.rotation.z = -k * 0.5; } }
    pon(w, new T.CylinderGeometry(0.236, 0.236, 0.05 * ancho, 48, 1, true).rotateZ(Math.PI / 2), oro); ambos((s) => pon(w, new T.TorusGeometry(0.234, 0.008, 8, 48).rotateY(Math.PI / 2), oro, s * 0.026 * ancho));
    pon(w, cil(0.036, 0.15), fundido); ambos((s) => pon(w, cil(0.055, 0.012), fundido, s * 0.045));
    for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, s = i % 2 ? 1 : -1; tuboRecto(w, [s * 0.045, Math.cos(a) * 0.05, Math.sin(a) * 0.05], [0, Math.cos(a + (i % 4 < 2 ? 0.35 : -0.35)) * 0.235, Math.sin(a + (i % 4 < 2 ? 0.35 : -0.35)) * 0.235], 0.0022, metal); }
    const anillo = new T.Shape(); anillo.absarc(0, 0, disco, 0, 7); const hu = new T.Path(); hu.absarc(0, 0, disco * 0.68, 0, 7, true); anillo.holes.push(hu);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, h = new T.Path(); h.absarc(Math.cos(a) * disco * 0.84, Math.sin(a) * disco * 0.84, 0.007, 0, 7, true); anillo.holes.push(h); }
    pon(w, new T.ExtrudeGeometry(anillo, { depth: 0.004, bevelEnabled: false, curveSegments: 28 }).rotateY(Math.PI / 2), metal, 0.066); for (let i = 0; i < 5; i++) pon(w, caja(0.005, disco * 0.72, 0.014), negro, 0.066, 0, 0, (i / 5) * Math.PI);
    return fundir(w);
  };
  function tuboRecto(padre, a, b, r, mt) { const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B), o = pon(padre, new T.CylinderGeometry(r, r, l, r > 0.01 ? 16 : 4), mt); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return o; }

  // Chasis, motor y transmisión
  const trasera = rueda(cuerpo, 0.35, -0.72, 0.11, 1.15);
  ambos((s) => { pon(cuerpo, plastico([[-0.8, 0.33], [-0.8, 0.385], [-0.3, 0.47], [-0.02, 0.5], [-0.02, 0.4], [-0.3, 0.385]], 0.034), fundido, s * 0.1); pon(cuerpo, cil(0.022, 0.03), metal, s * 0.125, 0.35, -0.72); });
  ambos((s) => { tubo(cuerpo, [[s * 0.03, 1.0, 0.36], [s * 0.11, 0.84, 0.16], [s * 0.12, 0.7, -0.1], [s * 0.1, 0.42, -0.08]], 0.021, rojo); tubo(cuerpo, [[s * 0.02, 0.95, 0.38], [s * 0.06, 0.6, 0.36], [s * 0.1, 0.33, 0.24], [s * 0.1, 0.29, 0], [s * 0.1, 0.42, -0.08]], 0.017, rojo); tubo(cuerpo, [[s * 0.11, 0.74, -0.06], [s * 0.09, 0.84, -0.4], [s * 0.06, 0.88, -0.68]], 0.013, rojo); });
  pon(cuerpo, tripa([[0, 0.42, -0.1, 0.1, 0.09], [0, 0.42, 0.04, 0.125, 0.13], [0, 0.42, 0.2, 0.11, 0.1]]), fundido);
  ambos((s) => { pon(cuerpo, cil(0.092, 0.03, 30), fundido, s * 0.13, 0.42, 0.05); pon(cuerpo, cil(0.07, 0.012, 30), titanio, s * 0.148, 0.42, 0.05); for (let i = 0; i < 6; i++) pon(cuerpo, cil(0.008, 0.012, 6), metal, s * 0.148, 0.42 + Math.cos(i * 1.047) * 0.081, 0.05 + Math.sin(i * 1.047) * 0.081); });
  for (let i = 0; i < 7; i++) pon(cuerpo, caja(0.17, 0.008, 0.17), fundido, 0, 0.53 + i * 0.022, 0.12 + i * 0.005, -0.2); pon(cuerpo, caja(0.12, 0.2, 0.12), fundido, 0, 0.6, 0.135, -0.2); pon(cuerpo, caja(0.15, 0.06, 0.15), negro, 0, 0.72, 0.155, -0.2);
  pon(cuerpo, plastico([[0.34, 0.34], [0.2, 0.25], [-0.02, 0.25], [-0.04, 0.27], [0.18, 0.28], [0.32, 0.37]], 0.2, true), negro);
  for (const y of [0.027, -0.03]) tuboRecto(cuerpo, [-0.1, 0.35 + y * 2.6, -0.72], [-0.1, 0.43 + y, -0.02], 0.007, negro); pon(cuerpo, cil(0.082, 0.007, 36), oro, -0.1, 0.35, -0.72);
  tubo(cuerpo, [[0.03, 0.66, 0.24], [0.07, 0.56, 0.36], [0.13, 0.42, 0.3], [0.15, 0.5, 0.08], [0.15, 0.66, -0.2], [0.15, 0.73, -0.36]], 0.021, titanio);
  pon(cuerpo, tripa([[0.155, 0.73, -0.36, 0.04, 0.045], [0.16, 0.77, -0.5, 0.055, 0.066], [0.155, 0.82, -0.74, 0.05, 0.06]]), titanio); tuboRecto(cuerpo, [0.155, 0.82, -0.74], [0.153, 0.832, -0.8], 0.026, negro); pon(cuerpo, tripa([[0.158, 0.805, -0.68, 0.055, 0.065], [0.156, 0.822, -0.755, 0.053, 0.063]], 16, 4), negro);
  tuboRecto(cuerpo, [0, 0.72, -0.2], [0, 0.45, -0.27], 0.018, metal); for (let i = 0; i < 9; i++) pon(cuerpo, new T.TorusGeometry(0.037, 0.0065, 8, 18).rotateX(Math.PI / 2), blanco, 0, 0.48 + i * 0.025, -0.263 + i * 0.006, 0.24);
  ambos((s) => { pon(cuerpo, caja(0.09, 0.014, 0.05), metal, s * 0.17, 0.37, -0.04); tuboRecto(cuerpo, [s * 0.14, 0.38, 0], [s * 0.15, 0.37, 0.16], 0.007, metal); });

  // Plásticos
  pon(cuerpo, tripa([[0, 0.93, 0.34, 0.06, 0.05], [0, 0.93, 0.22, 0.125, 0.1], [0, 0.9, 0.06, 0.115, 0.085], [0, 0.87, -0.06, 0.085, 0.06]]), rojo); pon(cuerpo, cil(0.03, 0.02), negro, 0, 1.03, 0.2, 0, 0, Math.PI / 2);
  ambos((s) => {
    const a = pon(cuerpo, plastico([[0.5, 0.93], [0.36, 1.0], [0.12, 0.97], [0.0, 0.84], [0.14, 0.73], [0.3, 0.64], [0.4, 0.7]], 0.02), rojo, s * 0.155, 0, 0); a.rotation.y = s * 0.12;
    const b = pon(cuerpo, plastico([[0.43, 0.88], [0.3, 0.93], [0.15, 0.84], [0.27, 0.74]], 0.01), blanco, s * 0.172, 0, 0); b.rotation.y = s * 0.12;
    const d = pon(cuerpo, plastico([[-0.08, 0.84], [-0.3, 0.88], [-0.66, 0.93], [-0.62, 0.85], [-0.36, 0.7], [-0.14, 0.68]], 0.016), blanco, s * 0.12, 0, 0); d.rotation.y = s * -0.03;
    for (let i = 0; i < 6; i++) pon(cuerpo, caja(0.012, 0.016, 0.1), negro, s * 0.125, 0.68 + i * 0.04, 0.3, 0.35);
  });
  pon(cuerpo, tripa([[0, 0.97, 0.16, 0.055, 0.03], [0, 0.955, -0.02, 0.085, 0.045], [0, 0.94, -0.25, 0.105, 0.045], [0, 0.97, -0.5, 0.09, 0.035], [0, 0.98, -0.62, 0.06, 0.02]]), cuero);
  pon(cuerpo, tripa([[0, 0.94, -0.48, 0.1, 0.016], [0, 0.965, -0.7, 0.095, 0.014], [0, 0.985, -0.9, 0.08, 0.011], [0, 0.98, -1.03, 0.055, 0.008]]), rojo);
  pon(cuerpo, caja(0.08, 0.022, 0.02), m('#d5150c', { emissive: '#ff1a0a', emissiveIntensity: 1.4 }), 0, 0.955, -1.0);
  const dorsal = aire || new T.MeshStandardMaterial({ roughness: 0.4, map: lienzo(128, 128, (g) => { g.fillStyle = '#f4f2ea'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#16191a'; g.font = '800 120px Saira,sans-serif'; g.textAlign = 'center'; g.fillText('11', 64, 106); }) });
  ambos((s) => pon(cuerpo, new T.PlaneGeometry(0.17, 0.13), dorsal, s * 0.137, 0.81, -0.33, 0, s * (Math.PI / 2 - 0.03), 0));
  fundir(cuerpo);

  // Dirección: horquilla, manillar, guardabarros y faro
  const dir = new T.Group(); dir.position.set(0, 1, 0.4); cuerpo.add(dir);
  ambos((s) => {
    tuboRecto(dir, [s * 0.095, 0.07, -0.02], [s * 0.095, -0.34, 0.16], 0.027, oro); tuboRecto(dir, [s * 0.095, -0.3, 0.145], [s * 0.095, -0.66, 0.31], 0.021, metal); pon(dir, plastico([[0.37, -0.69], [0.28, -0.69], [0.14, -0.38], [0.22, -0.36]], 0.03), blanco, s * 0.105);
    tuboRecto(dir, [s * 0.26, 0.175, -0.07], [s * 0.38, 0.17, -0.1], 0.017, goma); tubo(dir, [[s * 0.25, 0.18, -0.06], [s * 0.3, 0.17, -0.01], [s * 0.38, 0.16, -0.03]], 0.005, metal);
    pon(dir, tripa([[s * 0.25, 0.17, 0.01, 0.035, 0.008], [s * 0.34, 0.17, 0.03, 0.05, 0.008], [s * 0.41, 0.165, -0.04, 0.03, 0.008]].map((p) => [p[0], p[1], p[2], p[4] * 1.5, p[3]]), 10, 10), rojo);
  });
  tubo(dir, [[-0.38, 0.17, -0.1], [-0.2, 0.18, -0.05], [-0.1, 0.11, 0], [0.1, 0.11, 0], [0.2, 0.18, -0.05], [0.38, 0.17, -0.1]], 0.012, negro); for (const [y, z] of [[0.07, 0], [-0.12, 0.07]]) pon(dir, caja(0.25, 0.03, 0.07), negro, 0, y, z, 0.4);
  pon(dir, tripa([[0, -0.2, -0.16, 0.05, 0.008], [0, -0.15, 0.08, 0.09, 0.018], [0, -0.17, 0.34, 0.085, 0.016], [0, -0.27, 0.6, 0.055, 0.01]]), rojo);
  pon(dir, plastico([[0.07, 0.13], [0.15, 0.06], [0.2, -0.1], [0.12, -0.13], [0.05, 0]], 0.2), blanco); const faro = pon(dir, new T.SphereGeometry(0.06, 20, 14), m('#fff', { emissive: '#fff3cf', emissiveIntensity: 1.6, roughness: 0.1 }), 0, -0.02, 0.165); faro.scale.set(1.15, 0.85, 0.5);
  tubo(dir, [[0.1, 0.14, 0], [0.16, 0, 0.16], [0.13, -0.35, 0.22], [0.11, -0.6, 0.3]], 0.005, negro); pon(dir, caja(0.03, 0.09, 0.05), negro, 0.075, -0.56, 0.2);
  fundir(dir); const delantera = rueda(dir, -0.65, 0.34, 0.135, 0.92);

  // Piloto
  const p = new T.Group(); cuerpo.add(p);
  pon(p, tripa([[0, 1.02, -0.3, 0.14, 0.12], [0, 1.16, -0.24, 0.135, 0.105], [0, 1.34, -0.1, 0.165, 0.115], [0, 1.47, 0.02, 0.17, 0.1], [0, 1.55, 0.08, 0.07, 0.065]], 22, 26), telaR);
  pon(p, tripa([[0, 1.3, -0.19, 0.11, 0.03], [0, 1.42, -0.1, 0.12, 0.035], [0, 1.5, -0.01, 0.09, 0.025]]), negro); pon(p, tripa([[0, 1.03, -0.3, 0.147, 0.127], [0, 1.09, -0.275, 0.14, 0.118]], 20, 4), negro);
  ambos((s) => {
    pon(p, tripa([[s * 0.08, 1.02, -0.27, 0.085, 0.095], [s * 0.15, 0.98, -0.06, 0.082, 0.088], [s * 0.19, 0.9, 0.15, 0.06, 0.066]]), tela); pon(p, tripa([[s * 0.19, 0.91, 0.14, 0.062, 0.068], [s * 0.185, 0.75, 0.07, 0.066, 0.07], [s * 0.17, 0.55, -0.05, 0.05, 0.054]]), tela);
    pon(p, tripa([[s * 0.197, 0.95, 0.17, 0.05, 0.03], [s * 0.2, 0.87, 0.19, 0.055, 0.036], [s * 0.19, 0.78, 0.13, 0.04, 0.025]]), telaB);
    pon(p, tripa([[s * 0.178, 0.68, 0.03, 0.064, 0.07], [s * 0.172, 0.5, -0.06, 0.053, 0.06], [s * 0.17, 0.42, -0.06, 0.05, 0.06]]), blanco); pon(p, tripa([[s * 0.17, 0.43, -0.1, 0.047, 0.042], [s * 0.172, 0.425, 0.02, 0.05, 0.04], [s * 0.172, 0.41, 0.13, 0.04, 0.026]]), negro); for (const y of [0.5, 0.57, 0.64]) pon(p, caja(0.014, 0.022, 0.07), negro, s * 0.235, y, -0.02 + (y - 0.5) * 0.4);
    pon(p, tripa([[s * 0.15, 1.46, 0.02, 0.075, 0.075], [s * 0.27, 1.36, 0.06, 0.06, 0.06], [s * 0.37, 1.25, 0.14, 0.048, 0.05]]), telaR); pon(p, tripa([[s * 0.37, 1.255, 0.13, 0.05, 0.05], [s * 0.36, 1.21, 0.22, 0.043, 0.043], [s * 0.34, 1.18, 0.3, 0.031, 0.031]]), telaB);
    pon(p, tripa([[s * 0.34, 1.185, 0.28, 0.034, 0.03], [s * 0.335, 1.185, 0.34, 0.046, 0.034], [s * 0.33, 1.165, 0.365, 0.04, 0.03]], 12, 8), negro);
  });
  const cabeza = new T.Group(); cabeza.position.set(0, 1.68, 0.13); p.add(cabeza);
  const ESC = (o, x, y, z) => o.scale.set(x, y, z);
  ESC(pon(cabeza, new T.SphereGeometry(0.15, 36, 26), blanco), 0.9, 1, 1.08); ESC(pon(cabeza, new T.SphereGeometry(0.1535, 36, 26, 0, 6.3, 0, 0.8), rojo), 0.9, 1, 1.08);
  // Mentonera: arco ancho que envuelve la cara
  pon(cabeza, new T.TubeGeometry(new T.CatmullRomCurve3([[-0.118, -0.06, 0.02], [-0.11, -0.082, 0.085], [-0.055, -0.092, 0.135], [0.055, -0.092, 0.135], [0.11, -0.082, 0.085], [0.118, -0.06, 0.02]].map((v) => new T.Vector3(...v))), 30, 0.036, 12), blanco);
  for (const x of [-0.03, 0, 0.03]) pon(cabeza, caja(0.016, 0.03, 0.012), negro, x, -0.092, 0.168);
  ESC(pon(cabeza, new T.SphereGeometry(0.13, 30, 20), negro, 0, 0.0, 0.05), 0.98, 0.66, 0.98); ESC(pon(cabeza, new T.SphereGeometry(0.125, 30, 20), espejo, 0, 0.004, 0.06), 0.9, 0.52, 0.99);
  ESC(pon(cabeza, new T.TorusGeometry(0.147, 0.012, 8, 40).rotateX(Math.PI / 2), negro, 0, 0.008, -0.004), 0.93, 1.9, 1.09);
  pon(cabeza, tripa([[0, 0.118, 0.06, 0.1, 0.014], [0, 0.118, 0.14, 0.1, 0.009], [0, 0.095, 0.225, 0.08, 0.006]]), rojo); fundir(cabeza); fundir(p);

  raiz.ver = (e) => {
    raiz.position.set(e.x, e.y, e.z); raiz.rotation.y = e.h; raiz.rotation.x = e.cabeceo ?? 0; cuerpo.rotation.z = e.incl;
    trasera.rotation.x = delantera.rotation.x = e.rueda ?? 0; dir.rotation.y = e.manillar ?? 0; p.position.x = -e.incl * 0.1; p.rotation.z = e.incl * 0.1; cabeza.rotation.z = -e.incl * 0.55; cabeza.rotation.y = -e.incl * 0.35;
  };
  return raiz;
}
