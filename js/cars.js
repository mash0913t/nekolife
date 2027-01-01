// くるま：よこから 見た りんかくを まるみの ある 車体に ふくらませ、まど・ライト・ドアの せんを 車体の 面に そわせて はる
// 車の 座標：まえが +x、うえが +y、まんなかが 0。実在の 車種は つかわない
import * as THREE from './three.js';
import { Batch, rgb, mat4 } from './geom.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DARK = rgb('#17191c'), LINE = rgb('#22262b'), RUB = rgb('#1d1f22');

// かどを まるめた 線。pts: [x, y, まるみ]
function rounded(pts, closed, seg = 5, dl = 0.1) {
  const n = pts.length, out = [], mark = [];
  const corner = (i) => {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], r = p[2] || 0;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), t = Math.min(r, la * 0.48, lb * 0.48);
    if (t < 1e-4) return [[p[0], p[1]]];
    const q0 = [p[0] + ((a[0] - p[0]) / la) * t, p[1] + ((a[1] - p[1]) / la) * t], q1 = [p[0] + ((b[0] - p[0]) / lb) * t, p[1] + ((b[1] - p[1]) / lb) * t], o = [];
    for (let k = 0; k <= seg; k++) { const u = k / seg, v = 1 - u; o.push([v * v * q0[0] + 2 * u * v * p[0] + u * u * q1[0], v * v * q0[1] + 2 * u * v * p[1] + u * u * q1[1]]); }
    return o;
  };
  const push = (p) => { const l = out[out.length - 1]; if (l) { const d = Math.hypot(p[0] - l[0], p[1] - l[1]); if (d < 1e-4) return; const m = Math.floor(d / dl); for (let k = 1; k <= m; k++) { const u = k / (m + 1); out.push([l[0] + (p[0] - l[0]) * u, l[1] + (p[1] - l[1]) * u]); } } out.push(p); };
  for (let i = 0; i < n; i++) {
    const c = !closed && (i === 0 || i === n - 1) ? [[pts[i][0], pts[i][1]]] : corner(i);
    c.forEach((p, k) => { push(p); if (k === c.length >> 1) mark[i] = out.length - 1; });
  }
  if (closed) { push(out[0]); out.pop(); } // とじる辺も こまかく わける
  return { pts: out, mark };
}
const rrect = (a0, b0, a1, b1, r) => rounded([[a0, b0, r], [a1, b0, r], [a1, b1, r], [a0, b1, r]], true, 4, 0.13).pts;
const disc = (a, b, ra, rb = ra, n = 20) => Array.from({ length: n }, (_, i) => [a + Math.cos((i / n) * 6.2832) * ra, b + Math.sin((i / n) * 6.2832) * rb]);

const KINDS = {
  // せの たかい 軽
  wagon: {
    W: 1.48, R: 0.13, crown: 0.02, yw: 0.98, yr: 1.6, tum: 0.13, wheels: [1.06, -1.06],
    sil: [[1.64, 0.2, 0], [1.7, 0.42, 0.1], [1.68, 0.78, 0.12], [1.52, 0.93, 0.14], [1.06, 1.02, 0.09], [0.46, 1.57, 0.26], [-0.6, 1.61, 0.6], [-1.52, 1.57, 0.16], [-1.68, 0.92, 0.2], [-1.7, 0.42, 0.1], [-1.64, 0.2, 0]],
    shield: [4, 5], rear: [7, 8], roof: 6, cowl: 4,
    win: [[[0.92, 1.03, 0.03], [0.4, 1.5, 0.08], [0.02, 1.5, 0.03], [0.02, 1.03, 0.03]], [[-0.06, 1.03, 0.03], [-0.06, 1.5, 0.03], [-0.86, 1.5, 0.03], [-0.86, 1.03, 0.03]], [[-0.95, 1.05, 0.03], [-0.95, 1.5, 0.03], [-1.4, 1.48, 0.08], [-1.5, 1.05, 0.05]]],
    doors: [[0.98, 0.3], [-0.02, 0.24], [-0.9, 0.62]], lamp: 'square',
  },
  // まるっこい こがた
  hatch: {
    W: 1.48, R: 0.19, crown: 0.045, yw: 0.86, yr: 1.46, tum: 0.2, wheels: [1.08, -1.04],
    sil: [[1.6, 0.2, 0], [1.7, 0.4, 0.14], [1.68, 0.66, 0.2], [1.42, 0.87, 0.3], [0.86, 0.95, 0.1], [0.24, 1.42, 0.36], [-0.5, 1.48, 0.6], [-1.12, 1.36, 0.4], [-1.56, 0.92, 0.26], [-1.7, 0.56, 0.24], [-1.62, 0.2, 0]],
    shield: [4, 5], rear: [7, 8], roof: 6, cowl: 4,
    win: [[[0.72, 0.95, 0.04], [0.2, 1.36, 0.12], [-0.2, 1.37, 0.03], [-0.2, 0.95, 0.03]], [[-0.29, 0.95, 0.03], [-0.29, 1.37, 0.03], [-0.86, 1.32, 0.14], [-1.2, 0.95, 0.08]]],
    doors: [[0.86, 0.32], [-0.25, 0.24]], lamp: 'round', chrome: true,
  },
  // はこがたの ワゴン
  van: {
    W: 1.48, R: 0.12, crown: 0.02, yw: 1.0, yr: 1.76, tum: 0.1, wheels: [1.12, -1.02],
    sil: [[1.65, 0.2, 0], [1.7, 0.42, 0.1], [1.69, 0.84, 0.14], [1.58, 1.0, 0.1], [1.5, 1.04, 0.05], [1.02, 1.72, 0.2], [-0.4, 1.77, 0.6], [-1.6, 1.74, 0.12], [-1.69, 0.95, 0.3], [-1.7, 0.42, 0.1], [-1.65, 0.2, 0]],
    shield: [4, 5], rear: [7, 8], roof: 6, cowl: 4,
    win: [[[1.36, 1.06, 0.03], [0.96, 1.62, 0.07], [0.5, 1.63, 0.03], [0.5, 1.06, 0.03]], [[0.4, 1.06, 0.03], [0.4, 1.63, 0.03], [-0.5, 1.63, 0.03], [-0.5, 1.06, 0.03]], [[-0.6, 1.06, 0.03], [-0.6, 1.63, 0.03], [-1.48, 1.62, 0.06], [-1.54, 1.06, 0.05]]],
    doors: [[1.42, 0.62], [0.45, 0.24], [-0.55, 0.24]], lamp: 'square', slide: true,
  },
  // けいトラの うんてんせき
  truck: {
    W: 1.44, R: 0.11, crown: 0.02, yw: 1.02, yr: 1.74, tum: 0.09, wheels: [1.12, -1.02], cab: 0.42,
    sil: [[1.65, 0.2, 0], [1.7, 0.42, 0.1], [1.69, 0.86, 0.12], [1.62, 1.02, 0.08], [1.56, 1.06, 0.04], [1.24, 1.7, 0.18], [0.85, 1.74, 0.3], [0.5, 1.72, 0.09], [0.43, 1.05, 0.05], [0.42, 0.42, 0.04], [0.42, 0.2, 0]],
    shield: [4, 5], rear: [7, 8], roof: 6, cowl: 4,
    win: [[[1.44, 1.08, 0.03], [1.16, 1.6, 0.06], [0.62, 1.6, 0.05], [0.62, 1.08, 0.04]]],
    doors: [[1.5, 0.62], [0.54, 0.34]], lamp: 'square',
  },
};
export const CAR_KINDS = ['wagon', 'hatch', 'van'];

const WR = 0.275, WY = 0.275, AR = 0.335; // タイヤと、タイヤの あなの 大きさ
let wheelGeo = null;
function wheels() {
  if (wheelGeo) return wheelGeo;
  const V = (a) => a.map(([r, z]) => new THREE.Vector2(r, z)), rot = (g) => g.rotateX(Math.PI / 2);
  return (wheelGeo = {
    tyre: rot(new THREE.LatheGeometry(V([[0.165, -0.085], [0.235, -0.09], [0.262, -0.078], [WR, -0.05], [WR, 0.05], [0.262, 0.078], [0.235, 0.09], [0.178, 0.084], [0.168, 0.06]]), 24)),
    rim: rot(new THREE.LatheGeometry(V([[0.182, 0.05], [0.18, 0.086], [0.166, 0.084], [0.158, 0.05], [0.135, 0.062], [0.075, 0.066], [0.058, 0.05], [0.05, 0.078], [0.03, 0.084], [0.0005, 0.085]]), 24)),
    hole: new THREE.CircleGeometry(1, 12),
  });
}

export function buildCar(kind, color) {
  const D = KINDS[kind], B = {}, bt = (k) => B[k] || (B[k] = new Batch()), body = rgb(color), hw = D.W / 2, DR = D.R + D.crown;
  // ---- りんかく ----
  const { pts: S, mark } = rounded(D.sil, false, 5, 0.17), N = S.length, len = [0];
  for (let i = 1; i < N; i++) len[i] = len[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]);
  const nin = S.map((_, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const at = (s) => { let i = 1; while (i < N - 1 && len[i] < s) i++; const t = clamp((s - len[i - 1]) / (len[i] - len[i - 1]), 0, 1), m = (a, b) => a + (b - a) * t; return [m(S[i - 1][0], S[i][0]), m(S[i - 1][1], S[i][1]), m(nin[i - 1][0], nin[i][0]), m(nin[i - 1][1], nin[i][1])]; };
  const mk = (k) => len[mark[k]], xf = S[0][0] > 0 ? 1.7 : 0, xr = D.cab !== undefined ? D.cab : -1.7;
  // ばしょごとの はば（うえほど せまく、まえうしろも すこし せまい）
  const k = (x, y) => {
    let v = 1; { const d = y - D.yw, e = 0.05, h = d <= -e ? 0 : d < e ? ((d + e) * (d + e)) / (4 * e) : d; v = 1 - D.tum * Math.min(h / (D.yr - D.yw), 1.15); }
    v *= 1 - 0.1 * Math.pow(step(xf - 0.62, xf, x), 1.4); if (D.cab === undefined) v *= 1 - 0.075 * Math.pow(step(-xr - 0.6, -xr, -x), 1.4);
    v *= 1 - 0.05 * step(0.5, 0.2, y);
    if (y < D.yw) { const q = 1 - Math.abs(y - 0.62) / 0.4; if (q > 0) v *= 1 + 0.012 * q; }
    return v;
  };
  // 上・まえ・うしろの 面。s: りんかくに そった 長さ、z: よこ
  const topP = (s, z, off = 0) => {
    const [x, y, nx, ny] = at(s), a = Math.abs(z), e = a - (hw - D.R), d = (e > 0 ? D.R - Math.sqrt(Math.max(0, D.R * D.R - e * e)) : 0) + D.crown * (a / hw) ** 2;
    const X = x + nx * (d - off), Y = y + ny * (d - off); return [X, Y, z * k(X, Y)];
  };
  const topN = (s, z) => { const e = 0.012, a = topP(s - e, z), b = topP(s + e, z), z1 = clamp(z - e, -hw, hw), z2 = clamp(z + e, -hw, hw), c = topP(s, z1), d = topP(s, z2); return norm(cross(sub(b, a), sub(d, c))); };
  const topM = (s, z, off) => ({ p: topP(s, z, off), n: topN(s, z) });
  // よこの 面
  const sideM = (sg) => (x, y, off = 0) => { const e = 0.01, z = hw * k(x, y), zx = (hw * k(x + e, y) - hw * k(x - e, y)) / (2 * e), zy = (hw * k(x, y + e) - hw * k(x, y - e)) / (2 * e), n = norm([-zx, -zy, 1]); return { p: [x + n[0] * off, y + n[1] * off, sg * (z + n[2] * off)], n: [n[0], n[1], sg * n[2]] }; };

  // ---- 面を つくる ----
  const vert = (b, p, n, c) => { b.pos.push(p[0], p[1], p[2]); b.nor.push(n[0], n[1], n[2]); b.uv.push(0, 0); b.col.push(c[0], c[1], c[2]); return b.pos.length / 3 - 1; };
  const triN = (b, i, j, l) => { // 面の むきを 法線に あわせる
    const g = (q) => [b.pos[q * 3], b.pos[q * 3 + 1], b.pos[q * 3 + 2]], f = cross(sub(g(j), g(i)), sub(g(l), g(i))), o = i * 3;
    if (f[0] * b.nor[o] + f[1] * b.nor[o + 1] + f[2] * b.nor[o + 2] >= 0) b.idx.push(i, j, l); else b.idx.push(i, l, j);
  };
  const grid = (key, c, nu, nv, fn) => { const b = bt(key), id = []; for (let i = 0; i <= nu; i++) { id[i] = []; for (let j = 0; j <= nv; j++) { const q = fn(i, j); id[i][j] = vert(b, q.p, q.n, c); } } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { triN(b, id[i][j], id[i + 1][j], id[i + 1][j + 1]); triN(b, id[i][j], id[i + 1][j + 1], id[i][j + 1]); } };
  // 面に そって はる 形（ふちの 点を わたす。とつの 形だけ）
  const decal = (key, c, map, pts, off, rings = 3) => {
    const b = bt(key), n = pts.length; let cx = 0, cy = 0; for (const p of pts) { cx += p[0] / n; cy += p[1] / n; }
    const m0 = map(cx, cy, off), id = [vert(b, m0.p, m0.n, c)], R = [];
    for (let r = 1; r <= rings; r++) R.push(pts.map((p) => { const q = map(cx + ((p[0] - cx) * r) / rings, cy + ((p[1] - cy) * r) / rings, off); return vert(b, q.p, q.n, c); }));
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; triN(b, id[0], R[0][i], R[0][j]); for (let r = 1; r < rings; r++) { triN(b, R[r - 1][i], R[r][i], R[r][j]); triN(b, R[r - 1][i], R[r][j], R[r - 1][j]); } }
  };
  const grow = (pts, w) => { const n = pts.length; let A = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const g = A > 0 ? 1 : -1; return pts.map((p, i) => { const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + ((b[1] - a[1]) / l) * w * g, p[1] - ((b[0] - a[0]) / l) * w * g]; }); };
  const strip = (key, c, map, pts, w, off) => { const n = pts.length; grid(key, c, n - 1, 1, (i, j) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = (j - 0.5) * w; return map(pts[i][0] - ((b[1] - a[1]) / l) * s, pts[i][1] + ((b[0] - a[0]) / l) * s, off); }); };
  const seg = (a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);

  // ---- 車体 ----
  const NV = 5, zs = []; for (let i = 0; i <= NV; i++) zs.push(hw - D.R + D.R * Math.sin((i / NV) * Math.PI / 2)); const Z = [...zs.map((v) => -v).reverse(), -0.3, 0, 0.3, ...zs];
  grid('carp', body, N - 1, Z.length - 1, (i, j) => topM(len[i], Z[j], 0));
  const E = S.map((p, i) => [p[0] + nin[i][0] * DR, p[1] + nin[i][1] * DR]); // よこの 面の ふち
  const topY = (x) => { let y = -1; for (let i = 1; i < N; i++) { const a = E[i - 1], b = E[i], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (x < lo - 1e-6 || x > hi + 1e-6) continue; const t = hi - lo < 1e-6 ? 0 : (x - a[0]) / (b[0] - a[0]); y = Math.max(y, hi - lo < 1e-6 ? Math.max(a[1], b[1]) : a[1] + (b[1] - a[1]) * t); } return y; };
  const exs = E.map((p) => p[0]), x1 = Math.max(...exs), x0 = Math.min(...exs), arches = D.wheels.filter((w) => w - AR > x0 - 0.4 && w > xr);
  const loY = (x) => { if (x <= E[0][0] && x >= E[N - 1][0]) return x > (xf + xr) / 2 ? E[0][1] : E[N - 1][1]; let y = 9; for (let i = 1; i < N; i++) { const a = E[i - 1], b = E[i], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (x < lo - 1e-6 || x > hi + 1e-6) continue; y = Math.min(y, hi - lo < 1e-6 ? Math.min(a[1], b[1]) : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])); } return y > 8 ? 0.2 : y; };
  const botY = (x) => { let y = loY(x); for (const w of arches) { const d = Math.abs(x - w); if (d < AR) y = Math.max(y, WY + Math.sqrt(AR * AR - d * d)); } return y; };
  let cols = [x0, x1]; for (const w of arches) { for (let i = 0; i <= 14; i++) cols.push(w + Math.cos((i / 14) * Math.PI) * AR * 0.9995); cols.push(w - AR * 1.002, w + AR * 1.002); } cols = cols.filter((x) => x >= x0 && x <= x1);
  const more = (x, gap) => { if (x > x0 && x < x1 && cols.every((q) => Math.abs(q - x) > gap)) cols.push(x); }; for (const x of exs) more(x, x > x1 - 0.16 || x < x0 + 0.16 ? 0.003 : 0.02); for (let x = x0; x < x1; x += 0.15) more(x, 0.06); cols.sort((a, b) => a - b);
  for (const sg of [1, -1]) {
    const M = sideM(sg), T = cols.map((x) => [botY(x), topY(x)]);
    const HR = [D.yw - 0.24, D.yw - 0.04, D.yw + 0.04];
    grid('carp', body, cols.length - 1, 10, (i, j) => { const [a, b0] = T[i], b = Math.max(a + 0.005, b0), c = (v) => clamp(v, a, b); return M(cols[i], j <= 4 ? a + (c(HR[0]) - a) * (j / 4) : j === 5 ? c(HR[1]) : j === 6 ? c(D.yw) : j === 7 ? c(HR[2]) : c(HR[2]) + (b - c(HR[2])) * ((j - 7) / 3), 0); });
    // タイヤの あなの ふち
    for (const w of arches) grid('carp', body, 14, 1, (i, j) => { const a = (i / 14) * Math.PI, x = w + Math.cos(a) * AR, y = WY + Math.sin(a) * AR, q = M(x, y, 0); return { p: [x, y, q.p[2] - sg * j * 0.07], n: [-Math.cos(a), -Math.sin(a), 0] }; });
    // まど
    for (const w of D.win) { const p = rounded(w, true, 5, 0.12).pts; decal('plain', RUB, M, grow(p, 0.02), 0.006, 3); decal('carg', DARK, M, p, 0.011, 3); }
    // ドアの せん・とって・すその くろい おび
    const sill = 0.27; for (const [x, y] of D.doors) strip('plain', LINE, M, seg([x, Math.max(y, botY(x) + 0.01)], [x, x === D.doors[0][0] ? D.yw : D.yr - 0.12], 12), 0.009, 0.002);
    const xd0 = D.doors[D.doors.length - 1][0], xd1 = D.doors[0][0], lo = Math.max(xd0, (arches[1] ?? -9) + AR + 0.02), hi = Math.min(xd1, arches[0] - AR - 0.02); if (hi > lo) strip('plain', LINE, M, seg([lo, sill], [hi, sill], 8), 0.009, 0.002);
    const s0 = (arches[1] ?? xr - AR + 0.03) + AR, s1 = arches[0] - AR; strip('plain', RUB, M, seg([s0, 0.225], [s1, 0.225], 8), 0.055, 0.003);
    for (let i = 0; i < D.doors.length - 1; i++) { const slide = D.slide && i === 1, x = slide ? D.doors[i][0] - 0.12 : D.doors[i + 1][0] + 0.17, y = D.yw - 0.1, q = M(x, y, 0.012); bt(D.chrome ? 'chrome' : 'plain').box(x - 0.07, y - 0.016, Math.min(q.p[2], q.p[2] - sg * 0.03), x + 0.07, y + 0.016, Math.max(q.p[2], q.p[2] - sg * 0.03), { c: D.chrome ? [1, 1, 1] : RUB }); }
    if (D.slide) strip('plain', LINE, M, seg([-0.6, D.yw - 0.03], [-1.45, D.yw - 0.03], 6), 0.016, 0.002);
    if (D.chrome) strip('chrome', [1, 1, 1], M, seg([-1.38, 0.62], [1.42, 0.62], 24), 0.018, 0.006);
    // かがみ
    const mx = D.win[0][0][0] - 0.05, my = D.yw + 0.13, mz = hw * k(mx, my); bt('plain').box(mx - 0.02, my - 0.06, sg > 0 ? mz - 0.03 : -mz - 0.08, mx + 0.02, my - 0.03, sg > 0 ? mz + 0.08 : -mz + 0.03, { c: RUB });
    bt('carp').add(new THREE.SphereGeometry(1, 12, 8), mat4(mx + 0.01, my, sg * (mz + 0.12), 0, 0, 0, 0.042, 0.06, 0.08), { c: body }); bt('chrome').add(new THREE.CircleGeometry(1, 14), mat4(mx - 0.033, my, sg * (mz + 0.12), 0, -Math.PI / 2, 0, 0.062, 0.046, 1), { c: [0.9, 0.95, 1] });
    // うしろの ライト（よこまで まわりこむ）
    if (D.cab === undefined && D.lamp === 'square') { const x = xr + DR + 0.055; decal('lampR', rgb('#e01818'), M, rrect(x - 0.075, 0.8, x + 0.0, 1.1, 0.025), 0.006, 2); }
  }
  // ---- ガラス（まえ・うしろ） ----
  const winTop = (s0, s1, w, r) => { const p = rrect(s0, -w, s1, w, r); decal('plain', RUB, topM, grow(p, 0.022), 0.006, 6); decal('carg', DARK, topM, p, 0.012, 6); };
  const ws0 = mk(D.shield[0]) + 0.07, ws1 = mk(D.shield[1]) - 0.06; winTop(ws0, ws1, hw - 0.13, 0.07);
  for (const [a, b] of [[-0.5, 0.02], [0.04, 0.56]]) strip('plain', RUB, topM, seg([ws0 + 0.02, a], [ws0 + 0.09, b], 6), 0.018, 0.016);
  winTop(mk(D.rear[0]) + (D.cab !== undefined ? 0.1 : 0.09), mk(D.rear[1]) - (D.cab !== undefined ? 0.06 : 0.05), hw - (D.cab !== undefined ? 0.2 : 0.17), 0.06);
  // ボンネットの せん
  const sF = (y, front) => { let best = 0, bd = 9; for (let i = 0; i < N; i++) if ((S[i][0] > (xf + xr) / 2) === front) { const d = Math.abs(S[i][1] - y); if (d < bd) { bd = d; best = len[i]; } } return best; };
  const h0 = mk(3) - 0.05, h1 = mk(4) - 0.05; if (h1 - h0 > 0.2) for (const z of [-1, 1]) strip('plain', LINE, topM, seg([h0, z * (hw - 0.17)], [h1, z * (hw - 0.14)], 8), 0.008, 0.002); strip('plain', LINE, topM, seg([h0, -(hw - 0.17)], [h0, hw - 0.17], 12), 0.008, 0.002);
  // ---- かお ----
  const fy = (y) => sF(y, true), ly = D.lamp === 'round' ? 0.66 : 0.72;
  for (const z of [-1, 1]) {
    if (D.lamp === 'round') { const c = [fy(ly), z * (hw - 0.27)]; decal('chrome', [1, 1, 1], topM, disc(c[0], c[1], 0.125), 0.008, 3); decal('lampW', [0.92, 0.97, 1], topM, disc(c[0], c[1], 0.1), 0.02, 3); decal('lampR', rgb('#ff8a1a'), topM, disc(fy(0.47), z * (hw - 0.27), 0.03, 0.055), 0.007, 2); }
    else { decal('plain', RUB, topM, grow(rrect(fy(ly) - 0.075, z * (hw - 0.27) - 0.17, fy(ly) + 0.085, z * (hw - 0.27) + 0.17, 0.045), 0.012), 0.004, 3); decal('lampW', [0.9, 0.95, 1], topM, rrect(fy(ly) - 0.075, z * (hw - 0.27) - 0.17, fy(ly) + 0.085, z * (hw - 0.27) + 0.17, 0.045), 0.009, 3); decal('chrome', [1, 1, 1], topM, disc(fy(ly) + 0.005, z * (hw - 0.24), 0.052), 0.014, 2); decal('lampR', rgb('#ff8a1a'), topM, rrect(fy(ly) - 0.055, z * (hw - 0.115) - 0.025, fy(ly) + 0.065, z * (hw - 0.115) + 0.025, 0.02), 0.013, 2); decal('chrome', [1, 1, 1], topM, disc(fy(0.36), z * (hw - 0.26), 0.036), 0.007, 2); }
  }
  const gr = (y0, y1, w, key, c, off) => decal(key, c, topM, rrect(fy(y0), -w, fy(y1), w, 0.025), off, 3);
  if (D.lamp === 'round') { gr(0.6, 0.72, 0.24, 'chrome', [1, 1, 1], 0.004); gr(0.615, 0.705, 0.225, 'plain', DARK, 0.008); for (const y of [0.645, 0.675]) strip('chrome', [1, 1, 1], topM, seg([fy(y), -0.22], [fy(y), 0.22], 8), 0.008, 0.011); }
  else { gr(0.68, 0.76, 0.24, 'plain', DARK, 0.005); strip('chrome', [1, 1, 1], topM, seg([fy(0.72), -0.23], [fy(0.72), 0.23], 8), 0.014, 0.009); }
  gr(0.27, 0.37, 0.34, 'plain', DARK, 0.005); for (const y of [0.3, 0.335]) strip('plain', rgb('#3a3f45'), topM, seg([fy(y), -0.33], [fy(y), 0.33], 8), 0.008, 0.009);
  strip('plain', LINE, topM, seg([fy(0.56), -(hw - 0.14)], [fy(0.56), hw - 0.14], 16), 0.009, 0.002);
  const plate = (s, w = 0.165, h = 0.0825) => { const m = topM(s, 0, 0.022), f = m.n[0] > 0 ? 1 : -1, X = m.p[0], Y = m.p[1]; bt('plate').quad([X, Y - h, f * w], [X, Y - h, -f * w], [X, Y + h, -f * w], [X, Y + h, f * w], { uv: [0, 0, 1, 1] }); bt('plain').box(X + (f > 0 ? -0.03 : 0.004), Y - h - 0.008, -w - 0.008, X + (f > 0 ? -0.004 : 0.03), Y + h + 0.008, w + 0.008, { c: RUB }); };
  plate(fy(0.465));
  // ---- うしろ ----
  const T = wheels(), HULL = rgb('#0e1012');
  if (D.cab === undefined) {
    const by = (y) => sF(y, false), tl = D.lamp === 'round' ? 0.72 : 0.94;
    for (const z of [-1, 1]) {
      if (D.lamp === 'round') { decal('chrome', [1, 1, 1], topM, disc(by(tl), z * (hw - 0.25), 0.085, 0.085), 0.005, 2); decal('lampR', rgb('#e01818'), topM, disc(by(tl), z * (hw - 0.25), 0.07), 0.012, 2); decal('lampR', rgb('#ff8a1a'), topM, disc(by(0.56), z * (hw - 0.25), 0.045), 0.01, 2); }
      else { decal('lampR', rgb('#e01818'), topM, rrect(by(1.12), z * (hw - 0.09) - 0.06, by(0.78), z * (hw - 0.09) + 0.06, 0.03), 0.006, 3); decal('lampR', rgb('#ff8a1a'), topM, rrect(by(0.92), z * (hw - 0.09) - 0.045, by(0.85), z * (hw - 0.09) + 0.045, 0.015), 0.01, 2); }
    }
    strip('plain', LINE, topM, seg([by(0.56), -(hw - 0.14)], [by(0.56), hw - 0.14], 16), 0.009, 0.002); for (const z of [-1, 1]) strip('plain', LINE, topM, seg([mk(7) + 0.09, z * (hw - 0.14)], [by(0.56), z * (hw - 0.19)], 10), 0.008, 0.002);
    decal(D.chrome ? 'chrome' : 'plain', D.chrome ? [1, 1, 1] : RUB, topM, rrect(by(0.8), -0.12, by(0.765), 0.12, 0.012), 0.012, 2); plate(by(D.lamp === 'round' ? 0.62 : 0.66)); decal('plain', RUB, topM, rrect(by(0.34), -0.5, by(0.25), 0.5, 0.03), 0.004, 3);
    bt('metal').add(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 10), mat4(-1.68, 0.215, -0.42, 0, 0, Math.PI / 2), { c: rgb('#8a8f94') });
    bt('plain').box(-1.5, 0.17, -hw + 0.24, 1.5, 0.66, hw - 0.24, { c: HULL }); bt('plain').box(-1.5, 0.19, -hw + 0.17, 1.48, 0.21, hw - 0.17, { c: HULL });
  } else {
    // ---- にだい ----
    const g = rgb(color === '#ffffff' ? '#e8ecee' : color), X0 = -1.7, X1 = 0.37, F = 0.94, w = hw + 0.02, H = 1.22;
    bt('plain').box(-1.5, 0.17, -hw + 0.26, 1.5, 0.66, hw - 0.26, { c: HULL }); bt('metal').box(-1.6, 0.6, -0.42, 0.44, 0.72, 0.42, { c: rgb('#2a2d30') }); bt('carp').box(X0, F - 0.1, -w, X1, F - 0.03, w, { c: g }); bt('tin').box(X0 + 0.03, F - 0.03, -w + 0.03, X1 - 0.03, F, w - 0.03, { c: rgb('#aeb6ba'), tu: 0.8 });
    for (const s of [-1, 1]) { const a = s > 0 ? w - 0.035 : -w, b = s > 0 ? w : -w + 0.035; bt('carp').box(X0, F - 0.03, a, X1, H, b, { c: g }); bt('carp').box(X0, H, a - 0.012, X1, H + 0.03, b + 0.012, { c: g }); for (let x = X0 + 0.16; x < X1 - 0.1; x += 0.22) bt('carp').box(x, F, s > 0 ? b : a - 0.014, x + 0.09, H - 0.05, s > 0 ? b + 0.014 : a, { c: g }); for (const x of [X0 + 0.02, X1 - 0.06]) bt('chrome').box(x, F + 0.12, s > 0 ? b : a - 0.022, x + 0.04, F + 0.17, s > 0 ? b + 0.022 : a, { c: [0.8, 0.82, 0.85] }); }
    bt('carp').box(X0, F - 0.03, -w + 0.035, X0 + 0.035, H, w - 0.035, { c: g }); bt('carp').box(X0 - 0.012, H, -w, X0 + 0.047, H + 0.03, w, { c: g }); for (let z = -w + 0.18; z < w - 0.2; z += 0.22) bt('carp').box(X0 - 0.014, F, z, X0, H - 0.05, z + 0.09, { c: g }); bt('carp').box(X1 - 0.04, F - 0.03, -w + 0.035, X1, H + 0.02, w - 0.035, { c: g });
    for (const s of [-1, 1]) bt('metal').add(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), mat4(X1 + 0.02, 1.52, s * (hw - 0.1)), { c: g }); bt('metal').add(new THREE.CylinderGeometry(0.018, 0.018, hw * 2 - 0.2, 8), mat4(X1 + 0.02, 1.83, 0, Math.PI / 2), { c: g }); bt('metal').box(X1 + 0.01, 1.55, -hw + 0.1, X1 + 0.03, 1.58, hw - 0.1, { c: g });
    bt('plain').box(X0 + 0.0, 0.6, -w + 0.05, X0 + 0.06, 0.82, w - 0.05, { c: rgb('#33373b') }); for (const s of [-1, 1]) { const z = s * (w - 0.24); bt('lampR').box(X0 - 0.02, 0.66, z - 0.14, X0, 0.77, z + 0.14, { c: rgb('#e01818') }); bt('lampR').box(X0 - 0.024, 0.67, z + s * 0.05, X0, 0.76, z + s * 0.13, { c: rgb('#ff8a1a') }); bt('plain').box(-1.38, 0.1, s * (hw - 0.16) - 0.1, -1.36, 0.6, s * (hw - 0.16) + 0.1, { c: RUB }); }
    bt('plate').quad([X0 - 0.024, 0.52, -0.165], [X0 - 0.024, 0.52, 0.165], [X0 - 0.024, 0.685, 0.165], [X0 - 0.024, 0.685, -0.165], { uv: [0, 0, 1, 1] });
  }
  // ---- タイヤ ----
  for (const x of D.wheels) for (const s of [-1, 1]) {
    const z = s * (hw - 0.115), m = mat4(x, WY, z, 0, s > 0 ? 0 : Math.PI, 0);
    bt('plain').add(T.tyre, m, { c: rgb('#1b1c1e') }); bt('chrome').add(T.rim, m, { c: D.cab !== undefined ? [0.75, 0.77, 0.8] : [0.92, 0.94, 0.97] });
    const n = D.chrome ? 12 : 9; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; bt('plain').add(T.hole, mat4(x + Math.cos(a) * 0.112, WY + Math.sin(a) * 0.112, z + s * 0.0672, 0, s > 0 ? 0 : Math.PI, s > 0 ? a : -a + Math.PI, D.chrome ? 0.018 : 0.026, D.chrome ? 0.018 : 0.016, 1), { c: DARK }); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.2832 + 0.4; bt('plain').add(T.hole, mat4(x + Math.cos(a) * 0.038, WY + Math.sin(a) * 0.038, z + s * 0.0845, 0, s > 0 ? 0 : Math.PI, 0, 0.006), { c: LINE }); }
  }
  // のぼれる 高さ（まえから 0.17m ごと）
  const tops = []; for (let x = xr + 0.03; x < xf - 0.05; x += 0.17) { let y = 0; for (const p of S) if (Math.abs(p[0] - x - 0.085) < 0.11) y = Math.max(y, p[1]); const a = S.findIndex((p) => p[0] < x + 0.085); if (a > 0) { const p = S[a - 1], q = S[a], t = (p[0] - x - 0.085) / (p[0] - q[0] || 1); y = p[1] + (q[1] - p[1]) * clamp(t, 0, 1); } tops.push([x, Math.min(x + 0.17, xf - 0.03), y - 0.01]); }
  return { parts: B, tops, bed: D.cab !== undefined, hw };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
