// 街の形をまとめて1つのメッシュにするための入れ物
import * as THREE from './three.js';

const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3();

export class Batch {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.idx = []; }

  _face(a, b, c, d, n, uvs, col) {
    const base = this.pos.length / 3;
    const pts = [a, b, c, d];
    for (let i = 0; i < 4; i++) {
      this.pos.push(pts[i][0], pts[i][1], pts[i][2]);
      this.nor.push(n[0], n[1], n[2]);
      this.uv.push(uvs[i][0], uvs[i][1]);
      if (col) this.col.push(col[0], col[1], col[2]); else this.col.push(1, 1, 1);
    }
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  // 軸に沿った箱。模様は世界の座標から決める（tu, tv = 模様1枚の大きさ[m]）
  box(x0, y0, z0, x1, y1, z1, o = {}) {
    const tu = o.tu || 1, tv = o.tv || tu, sk = o.skip || '', c = o.c;
    if (!sk.includes('x+')) this._face([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [[-z1 / tu, y0 / tv], [-z0 / tu, y0 / tv], [-z0 / tu, y1 / tv], [-z1 / tu, y1 / tv]], c);
    if (!sk.includes('x-')) this._face([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [[z0 / tu, y0 / tv], [z1 / tu, y0 / tv], [z1 / tu, y1 / tv], [z0 / tu, y1 / tv]], c);
    if (!sk.includes('z+')) this._face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [[x0 / tu, y0 / tv], [x1 / tu, y0 / tv], [x1 / tu, y1 / tv], [x0 / tu, y1 / tv]], c);
    if (!sk.includes('z-')) this._face([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [[-x1 / tu, y0 / tv], [-x0 / tu, y0 / tv], [-x0 / tu, y1 / tv], [-x1 / tu, y1 / tv]], c);
    if (!sk.includes('y+')) this._face([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [[x0 / tu, -z1 / tv], [x1 / tu, -z1 / tv], [x1 / tu, -z0 / tv], [x0 / tu, -z0 / tv]], c);
    if (!sk.includes('y-')) this._face([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], [[x0 / tu, z0 / tv], [x1 / tu, z0 / tv], [x1 / tu, z1 / tv], [x0 / tu, z1 / tv]], c);
    return this;
  }

  // 4点の板（外から見て反時計回り）。uv: [u0,v0,u1,v1] か、tu/tv で実寸から
  quad(a, b, c, d, o = {}) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    let uvs;
    if (o.uv) { const [u0, v0, u1, v1] = o.uv; uvs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; }
    else {
      const tu = o.tu || 1, tv = o.tv || tu, lu = Math.hypot(e1[0], e1[1], e1[2]) / tu, lv = Math.hypot(e2[0], e2[1], e2[2]) / tv;
      const ou = o.ou || 0, ov = o.ov || 0;
      uvs = [[ou, ov], [ou + lu, ov], [ou + lu, ov + lv], [ou, ov + lv]];
    }
    this._face(a, b, c, d, o.n || n, uvs, o.c);
    if (o.two) this._face(b, a, d, c, o.n || [-n[0], -n[1], -n[2]], [uvs[1], uvs[0], uvs[3], uvs[2]], o.c);
    return this;
  }

  tri(a, b, c, o = {}) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    const tu = o.tu || 1, tv = o.tv || tu;
    const base = this.pos.length / 3;
    for (const p of [a, b, c]) {
      this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0], n[1], n[2]);
      const u = Math.abs(n[0]) > 0.5 ? p[2] : p[0];
      this.uv.push(u / tu, p[1] / tv);
      if (o.c) this.col.push(o.c[0], o.c[1], o.c[2]); else this.col.push(1, 1, 1);
    }
    this.idx.push(base, base + 1, base + 2);
    return this;
  }

  // 上面の4点（上から見て反時計回り）から、厚みのある板を作る（屋根・ひさし）
  slab(p0, p1, p2, p3, th, o = {}) {
    const dn = (p) => [p[0], p[1] - th, p[2]];
    const q0 = dn(p0), q1 = dn(p1), q2 = dn(p2), q3 = dn(p3);
    this.quad(p0, p1, p2, p3, o);
    this.quad(q1, q0, q3, q2, { c: o.cu || o.c, tu: o.tu, tv: o.tv });
    const e = { c: o.ce || o.c, tu: o.tu, tv: o.tv };
    this.quad(q0, q1, p1, p0, e); this.quad(q1, q2, p2, p1, e); this.quad(q2, q3, p3, p2, e); this.quad(q3, q0, p0, p3, e);
    return this;
  }

  // three.js の形をそのまま足す
  add(geo, m, o = {}) {
    const g = geo.index ? geo : geo;
    const p = g.attributes.position, nrm = g.attributes.normal, uv = g.attributes.uv;
    const base = this.pos.length / 3;
    if (m) _nm.getNormalMatrix(m);
    const su = o.su || 1, sv = o.sv || su;
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i); if (m) _v.applyMatrix4(m);
      this.pos.push(_v.x, _v.y, _v.z);
      if (o.n) this.nor.push(o.n[0], o.n[1], o.n[2]);
      else if (o.center) { _n.set(_v.x - o.center[0], _v.y - o.center[1], _v.z - o.center[2]).normalize(); this.nor.push(_n.x, _n.y, _n.z); }
      else { _n.fromBufferAttribute(nrm, i); if (m) _n.applyMatrix3(_nm).normalize(); this.nor.push(_n.x, _n.y, _n.z); }
      if (uv) this.uv.push(uv.getX(i) * su, uv.getY(i) * sv); else this.uv.push(0, 0);
      if (o.c) this.col.push(o.c[0], o.c[1], o.c[2]); else this.col.push(1, 1, 1);
    }
    if (g.index) { const ix = g.index; for (let i = 0; i < ix.count; i++) this.idx.push(base + ix.getX(i)); }
    else for (let i = 0; i < p.count; i++) this.idx.push(base + i);
    return this;
  }

  // ほかの まとまりを、いちと むきを かえて たす
  append(src, m) {
    const base = this.pos.length / 3; _nm.getNormalMatrix(m);
    for (let i = 0; i < src.pos.length; i += 3) { _v.set(src.pos[i], src.pos[i + 1], src.pos[i + 2]).applyMatrix4(m); this.pos.push(_v.x, _v.y, _v.z); _n.set(src.nor[i], src.nor[i + 1], src.nor[i + 2]).applyMatrix3(_nm).normalize(); this.nor.push(_n.x, _n.y, _n.z); }
    for (const v of src.uv) this.uv.push(v); for (const v of src.col) this.col.push(v); for (const v of src.idx) this.idx.push(base + v);
    return this;
  }

  build(mat, o = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    g.computeBoundingSphere(); g.computeBoundingBox();
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.receive !== false;
    mesh.matrixAutoUpdate = false;
    return mesh;
  }
  get empty() { return this.idx.length === 0; }
}

// 色を [r,g,b]（線形）に
const _c = new THREE.Color(), _h = {};
// くすみを とって、あかるく あざやかに する
export function vivid(c) {
  c.getHSL(_h, THREE.SRGBColorSpace);
  let { h, s, l } = _h;
  if (s > 0.035) {
    const beige = h > 0.07 && h < 0.2 && l > 0.6 && s < 0.6;
    s = Math.min(1, s * (l > 0.8 ? 1.25 : 1.5) + 0.05);
    l = l < 0.5 ? l * 1.14 + 0.03 : l + (1 - l) * 0.12;
    if (beige) { l = Math.min(0.9, l + 0.05); h += (0.138 - h) * 0.45; s = Math.min(1, s + 0.12); }
  } else if (l > 0.3) l = Math.min(1, l * 1.08 + 0.02);
  return c.setHSL(h, s, l, THREE.SRGBColorSpace);
}
export function rgb(hex, mul = 1) { vivid(_c.set(hex)); return [_c.r * mul, _c.g * mul, _c.b * mul]; }

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _eu = new THREE.Euler();
export function mat4(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  _eu.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_eu); _p.set(x, y, z); _s.set(sx, sy, sz);
  return _m.compose(_p, _q, _s).clone();
}
