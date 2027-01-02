// 当たり判定：箱と斜めの屋根だけで街を表す。猫は円柱として動かす。
export class Colliders {
  constructor() { this.list = []; this.grid = new Map(); this.cell = 4; this.floor = null; this.ox = 0; this.oz = 0; }

  // ox, oz：べつの まちを つくる ときの ずれ
  box(x0, y0, z0, x1, y1, z1, o = {}) {
    x0 += this.ox; x1 += this.ox; z0 += this.oz; z1 += this.oz;
    const c = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), ramp: null, tag: o.tag || null, soft: !!o.soft, nocam: !!o.nocam };
    this.list.push(c); return c;
  }
  // 斜面：axis の小さい側で高さ h0、大きい側で h1。th は厚み
  ramp(x0, z0, x1, z1, axis, h0, h1, th = 0.15, o = {}) {
    x0 += this.ox; x1 += this.ox; z0 += this.oz; z1 += this.oz;
    const c = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0: Math.min(h0, h1) - th, y1: Math.max(h0, h1), ramp: { axis, h0, h1, th }, tag: o.tag || null, nocam: true };
    this.list.push(c); return c;
  }
  // まるい いわの うえ：みための まるみに あわせて、ひくい だんを かさねる（はこだけだと からだが いわに うまる）
  dome(x, y, z, rx, h, rz) {
    const n = Math.max(1, Math.ceil(h / 0.12));
    for (let k = 1; k <= n; k++) { const f = Math.sqrt(1 - ((k - 0.5) / n) ** 2) * 0.84; this.box(x - rx * f, y, z - rz * f, x + rx * f, y + (h * k) / n, z + rz * f, { nocam: true }); }
  }
  finalize() {
    this.grid.clear();
    const cs = this.cell;
    for (const c of this.list) {
      for (let i = Math.floor(c.x0 / cs); i <= Math.floor(c.x1 / cs); i++) for (let k = Math.floor(c.z0 / cs); k <= Math.floor(c.z1 / cs); k++) {
        const key = i * 4096 + k; let a = this.grid.get(key); if (!a) this.grid.set(key, (a = [])); a.push(c);
      }
    }
  }
  // あとから ひとつだけ いれる・はずす（list には よぶ がわで いれる）
  cells(c, fn) { const cs = this.cell; for (let i = Math.floor(c.x0 / cs); i <= Math.floor(c.x1 / cs); i++) for (let k = Math.floor(c.z0 / cs); k <= Math.floor(c.z1 / cs); k++) fn(i * 4096 + k); }
  link(c) { this.cells(c, (key) => { let a = this.grid.get(key); if (!a) this.grid.set(key, (a = [])); a.push(c); }); }
  add(c) { this.list.push(c); this.link(c); return c; }
  drop(c) { const i = this.list.indexOf(c); if (i >= 0) this.list.splice(i, 1); this.cells(c, (key) => { const a = this.grid.get(key), j = a ? a.indexOf(c) : -1; if (j >= 0) a.splice(j, 1); }); }
  near(x, z) { return this.grid.get(Math.floor(x / this.cell) * 4096 + Math.floor(z / this.cell)) || EMPTY; }

  topAt(c, x, z) {
    if (!c.ramp) return c.y1;
    const r = c.ramp;
    const t = r.axis === 'x' ? (x - c.x0) / (c.x1 - c.x0) : (z - c.z0) / (c.z1 - c.z0);
    return r.h0 + (r.h1 - r.h0) * (t < 0 ? 0 : t > 1 ? 1 : t);
  }
  botAt(c, x, z) { return c.ramp ? this.topAt(c, x, z) - c.ramp.th : c.y0; }

  // 足もとの高さ。yFeet + step より高い面には乗らない
  ground(x, z, yFeet, step = 0.2, margin = 0.06, out) {
    let best = this.floor ? this.floor(x, z) : 0, sup = null;
    const a = this.near(x, z);
    for (let i = 0; i < a.length; i++) {
      const c = a[i];
      if (x < c.x0 - margin || x > c.x1 + margin || z < c.z0 - margin || z > c.z1 + margin) continue;
      const cx = x < c.x0 ? c.x0 : x > c.x1 ? c.x1 : x, cz = z < c.z0 ? c.z0 : z > c.z1 ? c.z1 : z;
      const t = this.topAt(c, cx, cz);
      if (t <= yFeet + step && t > best) { best = t; sup = c; }
    }
    if (out) out.sup = sup;
    return best;
  }
  // ふたりの あいだに せの たかい かべが あるか（かべごしに はなせないように）
  walled(ax, ay, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, y = ay + 0.4;
    for (const [px, pz] of [[ax, az], [bx, bz]]) for (const c of this.near(px, pz)) {
      if (c.ramp || c.y1 - c.y0 < 1.5 || y < c.y0 || y > c.y1) continue;
      let t0 = 0.02, t1 = 0.98;
      for (const [o, d, lo, hi] of [[ax, dx, c.x0, c.x1], [az, dz, c.z0, c.z1]]) {
        if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { t1 = -1; break; } continue; }
        const u = (lo - o) / d, v = (hi - o) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
      }
      if (t0 < t1) return true;
    }
    return false;
  }
  // 屋根の うらがわを みあげる 線（カメラが 屋根を つきぬけないように）
  roofRay(x, y, z, dx, dy, dz, max) {
    const N = 14; let list = null;
    for (let i = 1; i <= N; i++) {
      const t = (max * i) / N, px = x + dx * t, py = y + dy * t, pz = z + dz * t, a = this.near(px, pz);
      for (const c of a) {
        if (!c.ramp || px < c.x0 || px > c.x1 || pz < c.z0 || pz > c.z1 || py < this.botAt(c, px, pz) - 0.12) continue;
        // はじめの 点が その 屋根より 下に いる ときだけ
        const sx = x < c.x0 ? c.x0 : x > c.x1 ? c.x1 : x, sz = z < c.z0 ? c.z0 : z > c.z1 ? c.z1 : z;
        if (y < this.botAt(c, sx, sz) && (list || (list = this.near(x, z))).some((q) => q.ramp && x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1 && y < this.botAt(q, x, z))) return (max * (i - 1)) / N;
      }
    }
    return max;
  }
  // 頭の上にある面の、いちばん低い下面
  ceiling(x, z, yFrom) {
    let best = 1e9;
    const a = this.near(x, z);
    for (let i = 0; i < a.length; i++) {
      const c = a[i];
      if (x < c.x0 || x > c.x1 || z < c.z0 || z > c.z1) continue;
      const b = this.botAt(c, x, z);
      if (b >= yFrom && b < best) best = b;
    }
    return best;
  }

  // 円（半径 r、足の高さ y、身長 h）を横に動かす。壁に当たったら滑る。hit に当たった相手を入れる
  move(p, r, h, dx, dz, step, hit) {
    let x = p.x + dx, z = p.z + dz;
    if (hit) { hit.c = null; hit.nx = 0; hit.nz = 0; }
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      const i0 = Math.floor((x - r) / this.cell), i1 = Math.floor((x + r) / this.cell), k0 = Math.floor((z - r) / this.cell), k1 = Math.floor((z + r) / this.cell);
      for (let gi = i0; gi <= i1; gi++) for (let gk = k0; gk <= k1; gk++) {
        const a = this.grid.get(gi * 4096 + gk); if (!a) continue;
        for (let i = 0; i < a.length; i++) {
          const c = a[i];
          if (x + r <= c.x0 || x - r >= c.x1 || z + r <= c.z0 || z - r >= c.z1) continue;
          const cx = x < c.x0 ? c.x0 : x > c.x1 ? c.x1 : x, cz = z < c.z0 ? c.z0 : z > c.z1 ? c.z1 : z;
          const top = this.topAt(c, cx, cz), bot = c.ramp ? top - c.ramp.th : c.y0;
          if (top <= p.y + step || bot >= p.y + h) continue;
          let ex = x - cx, ez = z - cz;
          const d2 = ex * ex + ez * ez;
          if (d2 >= r * r) continue;
          let nx, nz, pen;
          if (d2 > 1e-10) { const d = Math.sqrt(d2); nx = ex / d; nz = ez / d; pen = r - d; }
          else {
            const l = x - c.x0, rr = c.x1 - x, f = z - c.z0, b = c.z1 - z, m = Math.min(l, rr, f, b);
            if (m === l) { nx = -1; nz = 0; pen = l + r; } else if (m === rr) { nx = 1; nz = 0; pen = rr + r; }
            else if (m === f) { nx = 0; nz = -1; pen = f + r; } else { nx = 0; nz = 1; pen = b + r; }
          }
          x += nx * pen; z += nz * pen; moved = true;
          if (hit && (!hit.c || top > hit.top)) { hit.c = c; hit.nx = nx; hit.nz = nz; hit.top = top; }
        }
      }
      if (!moved) break;
    }
    p.x = x; p.z = z;
  }

  // 光線と箱の当たり（カメラ用）。当たった距離を返す。なければ maxT
  ray(ox, oy, oz, dx, dy, dz, maxT, all) {
    let best = maxT;
    const steps = Math.ceil(maxT / this.cell) + 1;
    const seen = this._seen || (this._seen = new Set()); seen.clear();
    for (let s = 0; s <= steps; s++) {
      const t = Math.min(maxT, s * this.cell);
      const a = this.near(ox + dx * t, oz + dz * t);
      for (let i = 0; i < a.length; i++) {
        const c = a[i];
        if ((c.nocam && !all) || seen.has(c)) continue; seen.add(c);
        let t0 = 0, t1 = best;
        const ax = [[ox, dx, c.x0, c.x1], [oy, dy, c.y0, c.y1], [oz, dz, c.z0, c.z1]];
        let ok = true;
        for (let k = 0; k < 3; k++) {
          const o = ax[k][0], d = ax[k][1], mn = ax[k][2], mx = ax[k][3];
          if (Math.abs(d) < 1e-9) { if (o < mn || o > mx) { ok = false; break; } }
          else { let ta = (mn - o) / d, tb = (mx - o) / d; if (ta > tb) { const q = ta; ta = tb; tb = q; } if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; if (t0 > t1) { ok = false; break; } }
        }
        if (ok && t0 < best) best = t0;
      }
    }
    return best;
  }
}
const EMPTY = [];
