// Albañilería: junta miles de piezas sueltas en unas pocas mallas grandes, repartidas por zonas del mapa.
import * as T from 'three';

const Z = 120, col = new T.Color();
export class Obra {
  constructor() { this.t = new Map(); }
  buf(mat, x, z) { const k = mat + '|' + Math.floor((x + 480) / Z) + ',' + Math.floor((z + 480) / Z); let b = this.t.get(k); if (!b) this.t.set(k, b = { mat, p: [], n: [], c: [], u: [], i: [] }); return b; }
  cara(b, v, n, c, uv) { const o = b.p.length / 3; for (let k = 0; k < 4; k++) { b.p.push(v[k][0], v[k][1], v[k][2]); b.n.push(n[0], n[1], n[2]); b.c.push(c.r, c.g, c.b); b.u.push(uv[k][0], uv[k][1]); } b.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  geo(mat, g, M, color) { const p = new T.Vector3(), N = new T.Matrix3().getNormalMatrix(M), P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv, K = g.attributes.color, b = this.buf(mat, M.elements[12], M.elements[14]), o = b.p.length / 3; col.set(color); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(M); b.p.push(p.x, p.y, p.z); p.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); b.n.push(p.x, p.y, p.z); if (K) b.c.push(col.r * K.getX(i), col.g * K.getY(i), col.b * K.getZ(i)); else b.c.push(col.r, col.g, col.b); b.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); } if (g.index) for (const i of g.index.array) b.i.push(o + i); else for (let i = 0; i < P.count; i++) b.i.push(o + i); }
  // Marco de trabajo: origen en (x, z), girado en cuartos de vuelta. El frente mira a +z del marco.
  marco(x, z, rot = 0, y0 = 0) {
    const ob = this, s = Math.sin(rot * Math.PI / 2), c = Math.cos(rot * Math.PI / 2), g = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], n3 = (nx, ny, nz) => [nx * c + nz * s, ny, -nx * s + nz * c];
    return {
      x, z, rot, y0, g, lado: (k) => ob.marco(x, z, rot + k, y0), en: (lx, lz, r = 0, y = 0) => ob.marco(...g(lx, lz), rot + r, y0 + y),
      // y: base de la caja. uv en metros.
      caja(mat, lx, y, lz, w, h, d, color, rep, abajo = y > 0.6) { // rep: [ancho, alto] de la textura, para que entre un número entero de veces
        const [X, W] = g(lx, lz), b = ob.buf(mat, X, W), a = w / 2, e = d / 2, Y = y0 + y, t = Y + h, v = (i, j, k) => { const [p, q] = g(lx + i * a, lz + k * e); return [p, j ? t : Y, q]; }; col.set(color);
        const ve = (u, k) => (rep ? Math.max(1, Math.round(u / rep[k])) : u), f = (A, B, C, D, n, u, q) => ob.cara(b, [A, B, C, D], n3(...n), col, [[0, 0], [u, 0], [u, q], [0, q]]);
        f(v(-1, 0, 1), v(1, 0, 1), v(1, 1, 1), v(-1, 1, 1), [0, 0, 1], ve(w, 0), ve(h, 1)); f(v(1, 0, -1), v(-1, 0, -1), v(-1, 1, -1), v(1, 1, -1), [0, 0, -1], ve(w, 0), ve(h, 1)); f(v(1, 0, 1), v(1, 0, -1), v(1, 1, -1), v(1, 1, 1), [1, 0, 0], ve(d, 0), ve(h, 1)); f(v(-1, 0, -1), v(-1, 0, 1), v(-1, 1, 1), v(-1, 1, -1), [-1, 0, 0], ve(d, 0), ve(h, 1));
        if (!rep) f(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), [0, 1, 0], w, d); if (abajo && !rep) f(v(-1, 0, -1), v(1, 0, -1), v(1, 0, 1), v(-1, 0, 1), [0, -1, 0], w, d);
      },
      // Rectángulo que mira al frente
      plano(mat, lx, y, lz, w, h, color, uv = [0, 0, 1, 1]) { const [X, W] = g(lx, lz), b = ob.buf(mat, X, W), P = (i, j) => { const [p, q] = g(lx + i * w / 2, lz); return [p, y0 + y + j * h, q]; }; col.set(color); ob.cara(b, [P(-1, 0), P(1, 0), P(1, 1), P(-1, 1)], n3(0, 0, 1), col, [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]); },
      // Rectángulo tumbado en el suelo
      suelo(mat, lx, y, lz, w, d, color, esc = 1) { const [X, W] = g(lx, lz), b = ob.buf(mat, X, W), P = (i, k) => { const [p, q] = g(lx + i * w / 2, lz + k * d / 2); return [p, y0 + y, q]; }; col.set(color); ob.cara(b, [P(-1, 1), P(1, 1), P(1, -1), P(-1, -1)], [0, 1, 0], col, [[0, 0], [w * esc, 0], [w * esc, d * esc], [0, d * esc]]); },
      geo(mat, ge, lx, y, lz, color, rx = 0, ry = 0, rz = 0, e = 1) { const [X, W] = g(lx, lz), M = new T.Matrix4().compose(new T.Vector3(X, y0 + y, W), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), rot * Math.PI / 2 + ry)), typeof e === 'number' ? new T.Vector3(e, e, e) : new T.Vector3(...e)); ob.geo(mat, ge, M, color); },
      // Tejado a dos aguas con la cumbrera a lo largo de x
      tejado(w, d, y, h, color, pared, vuelo = 0.45) {
        const [X, W] = g(0, 0), b = ob.buf('teja', X, W), q = ob.buf('pared', X, W), a = w / 2 + vuelo * 0.6, e = d / 2 + vuelo, baja = h * vuelo / (d / 2), P = (i, j, k) => { const [p, r] = g(i, k); return [p, y0 + y + j, r]; }, l = Math.hypot(e, h + baja), n = Math.hypot(h, d / 2); col.set(color);
        for (const s2 of [1, -1]) { ob.cara(b, [P(-a * s2, -baja, e * s2), P(a * s2, -baja, e * s2), P(a * s2, h, 0), P(-a * s2, h, 0)], n3(0, (d / 2) / n, s2 * h / n), col, [[0, 0], [w / 2.2, 0], [w / 2.2, l / 2.2], [0, l / 2.2]]); ob.cara(b, [P(a * s2, -baja - 0.1, e * s2), P(-a * s2, -baja - 0.1, e * s2), P(-a * s2, h - 0.1, 0), P(a * s2, h - 0.1, 0)], n3(0, -1, 0), col, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
        col.set(pared); for (const s2 of [1, -1]) { const x1 = s2 * w / 2; ob.cara(q, [P(x1, 0, s2 * d / 2), P(x1, 0, -s2 * d / 2), P(x1, h, 0), P(x1, h, 0)], n3(s2, 0, 0), col, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
      },
    };
  }
  mallas(mats, grupo) { const l = []; for (const b of this.t.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i); g.computeBoundingSphere(); const m = mats[b.mat]; if (!m) throw new Error('Falta el material ' + b.mat); const o = new T.Mesh(g, m); o.castShadow = !m.transparent && !m.userData.plano; o.receiveShadow = true; o.matrixAutoUpdate = false; grupo.add(o); l.push(o); } this.t.clear(); return l; }
}
