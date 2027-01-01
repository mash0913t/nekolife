// まちの こまかい つくりこみ：まどわく・あまどい・かんばんの わく・いけがきの は・みちの あと、ものの あしもとの かげの 地図
// 見た目だけ（あたり判定は ふやさない）。町の 乱数を ずらさないよう、じぶんの 乱数を つかう
import * as THREE from './three.js';
import { rgb, mat4 } from './geom.js';
import { rng } from './util.js';

export function dressKit({ bt: bt0, wq, sideLen, C, unitCyl, hcyl, cyl, wireBar, group }) {
  const bt = (k) => bt0(k === 'plain' || k === 'metal' ? k + '_' : k); // こまかい ものは かげを おとさない（かるくする）
  const Q = rng(4242), q2 = (a, b) => a + (b - a) * Q(), NC = { col: false };
  const WHITE = rgb('#f4f6f8'), SILVER = rgb('#c4ccd6'), BRONZE = rgb('#6a5648'), FR = [WHITE, WHITE, SILVER, BRONZE];
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  // かべの 面に そった はこ。a: ひだりからの きょり、d: かべからの でっぱり
  const wbox = (side, b, a0, a1, y0, y1, d0, d1, k, c, tu = 1) => { const p = wq(side, b, a0, a1, y0, y1, d0)[0], r = wq(side, b, a0, a1, y0, y1, d1)[2]; bt(k).box(Math.min(p[0], r[0]), Math.min(p[1], r[1]), Math.min(p[2], r[2]), Math.max(p[0], r[0]), Math.max(p[1], r[1]), Math.max(p[2], r[2]), { c, tu, skip: { s: 'z-', n: 'z+', e: 'x-', w: 'x+' }[side] }); };
  const hash = (b, side) => Math.abs(Math.round(b.x0 * 13 + b.z0 * 7 + b.x1 * 3)) + { s: 0, n: 1, e: 2, w: 3 }[side];

  const D = { wbox, mul };
  // ---- まど：ガラス・わく・まどだい・ひさし ----
  D.window = (side, b, cx, ww, y0, wh, lit, o = {}) => {
    const v = Math.floor(Q() * 4), u0 = (v % 2) * 0.5, v0 = v > 1 ? 0 : 0.5, a0 = cx - ww / 2, a1 = cx + ww / 2, y1 = y0 + wh, c = o.frame || FR[hash(b, side) % 4], f = 0.05;
    bt(lit ? 'hwinL' : 'hwin').quad(...wq(side, b, a0, a1, y0, y1, 0.012), { uv: [u0 + 0.004, v0 + 0.004, u0 + 0.496, v0 + 0.496] });
    wbox(side, b, a0 - f, a0, y0 - f, y1 + f, 0, 0.06, 'metal', c); wbox(side, b, a1, a1 + f, y0 - f, y1 + f, 0, 0.06, 'metal', c); wbox(side, b, a0, a1, y1, y1 + f, 0, 0.06, 'metal', c); wbox(side, b, a0 - f - 0.04, a1 + f + 0.04, y0 - f - 0.02, y0, 0, 0.12, 'metal', c);
    if (o.lite) return;
    wbox(side, b, cx - 0.022, cx + 0.022, y0, y1, 0.012, 0.045, 'metal', c);
    if (o.hood) { wbox(side, b, a0 - 0.14, a1 + 0.14, y1 + 0.12, y1 + 0.16, 0, 0.32, 'metal', o.hood); if (Q() < 0.45) { const L = Q() < 0.5, p = L ? a0 - f - 0.52 : a1 + f; if (p > 0.1 && p + 0.52 < sideLen(side, b) - 0.1) { wbox(side, b, p, p + 0.52, y0 - f, y1 + f, 0, 0.09, 'shutter', mul(c, 0.95)); } } }
    if (o.rail) { for (let a = a0 - 0.05; a <= a1 + 0.06; a += 0.13) wbox(side, b, a - 0.008, a + 0.008, y0 - 0.02, y0 + 0.42, 0.2, 0.216, 'metal', c); for (const y of [y0 - 0.02, y0 + 0.42]) wbox(side, b, a0 - 0.06, a1 + 0.07, y, y + 0.025, 0.19, 0.225, 'metal', c); for (const a of [a0 - 0.06, a1 + 0.05]) wbox(side, b, a, a + 0.02, y0 + 0.4, y0 + 0.425, 0, 0.21, 'metal', c); }
  };

  // ---- やね：のき先の かわら・あまどい・はふ板 ----
  D.eaves = (g) => {
    const { x0, z0, x1, z1, over, side, ey, ry, ridge, c, mat, wall } = g, base = c || [0.3, 0.35, 0.45], edge = mul(base, 0.72), gut = wall === 'boards' ? BRONZE : WHITE, H = g.h, brd = wall === 'boards' ? C.woodDark : WHITE;
    const lo = ridge === 'x' ? [x0 - side, x1 + side] : [z0 - side, z1 + side], ax = ridge === 'x' ? 'x' : 'z', L = lo[1] - lo[0], mid = (lo[0] + lo[1]) / 2;
    for (const s of [-1, 1]) {
      const e = ridge === 'x' ? (s < 0 ? z0 - over : z1 + over) : s < 0 ? x0 - over : x1 + over, at = (u, y, off) => (ridge === 'x' ? [u, y, e + s * off] : [e + s * off, y, u]);
      if (mat === 'kawara') { const n = Math.round(L / 0.3); for (let i = 0; i < n; i++) { const p = at(lo[0] + ((i + 0.5) / n) * L, ey - 0.035, 0.012); hcyl('plain', p[0], p[1], p[2], 0.062, 0.05, ridge === 'x' ? 'z' : 'x', edge, { seg: 10 }); } }
      if (over > 0.15) {
        const p = at(mid, ey - 0.17, 0.05); hcyl('metal', p[0], p[1], p[2], 0.058, L, ax, gut, { seg: 10 });
        // たてどい（のきから かべへ）
        const u = s < 0 ? lo[1] - side - 0.14 : lo[0] + side + 0.14, w = ridge === 'x' ? (s < 0 ? z0 - 0.055 : z1 + 0.055) : s < 0 ? x0 - 0.055 : x1 + 0.055, a = at(u, ey - 0.2, 0.05), y2 = ey - 0.42, d = ridge === 'x' ? [u, y2, w] : [w, y2, u];
        wireBar(a, d, 0.03, gut); cyl('metal', d[0], 0.05, d[2], 0.032, y2 - 0.03, gut, { seg: 8, col: false }); for (let y = 0.8; y < y2; y += 1.4) cyl('metal', d[0], y, d[2], 0.04, 0.04, mul(gut, 0.8), { seg: 8, col: false });
      }
    }
    // はふ板
    if (side > 0.05) for (const u of [lo[0] - 0.035, lo[1]]) {
      const t = 0.035, y = 0.015;
      if (ridge === 'x') { const zm = (z0 + z1) / 2; bt('plain').slab([u, ey - y, z1 + over], [u + t, ey - y, z1 + over], [u + t, ry - y, zm], [u, ry - y, zm], 0.2, { c: brd }); bt('plain').slab([u, ry - y, zm], [u + t, ry - y, zm], [u + t, ey - y, z0 - over], [u, ey - y, z0 - over], 0.2, { c: brd }); }
      else { const xm = (x0 + x1) / 2; bt('plain').slab([x0 - over, ey - y, u + t], [xm, ry - y, u + t], [xm, ry - y, u], [x0 - over, ey - y, u], 0.2, { c: brd }); bt('plain').slab([xm, ry - y, u + t], [x1 + over, ey - y, u + t], [x1 + over, ey - y, u], [xm, ry - y, u], 0.2, { c: brd }); }
      if (mat === 'kawara') { const p = ridge === 'x' ? [u + t / 2, ry + 0.05, (z0 + z1) / 2] : [(x0 + x1) / 2, ry + 0.05, u + t / 2]; hcyl('plain', p[0], p[1], p[2], 0.17, 0.09, ax, edge, { seg: 14 }); hcyl('plain', p[0], p[1], p[2], 0.1, 0.12, ax, mul(base, 0.95), { seg: 12 }); }
    }
  };

  // ---- いえ ----
  D.house = (o, tint) => {
    const fh = o.fh || 2.6, fl = o.floors || 2, trim = mul(tint, 0.78), b = o, h = 0.35 + fl * fh, wood = o.wallMat === 'boards';
    for (const s of ['s', 'n', 'e', 'w']) {
      const L = sideLen(s, b); if (fl > 1) wbox(s, b, 0, L, 0.35 + fh - 0.05, 0.35 + fh + 0.06, 0, 0.035, 'plain', wood ? C.woodDark : WHITE);
      if (o.wallMat) for (const a of [0, L - 0.09]) wbox(s, b, a, a + 0.09, 0.35, h, 0, 0.03, 'plain', wood ? C.woodDark : WHITE);
      for (let a = 0.6; a < L - 0.6; a += 1.9) wbox(s, b, a, a + 0.36, 0.1, 0.24, 0.031, 0.038, 'plain', rgb('#4a5058')); // ゆかしたの かぜとおし
    }
    if (o.door) {
      const s = o.door.side, L = sideLen(s, b), c = o.door.at * L, y = 0.37;
      for (const a of [c - 0.57, c + 0.5]) wbox(s, b, a, a + 0.07, 0.35, y + 2.0, 0, 0.09, 'plain', wood ? C.woodDark : WHITE); wbox(s, b, c - 0.57, c + 0.57, y + 1.98, y + 2.06, 0, 0.09, 'plain', wood ? C.woodDark : WHITE);
      wbox(s, b, c - 0.95, c + 0.95, y + 2.16, y + 2.23, 0, 0.85, 'glossy', trim); wbox(s, b, c - 0.9, c + 0.9, y + 2.1, y + 2.16, 0, 0.78, 'plain', WHITE);
      wbox(s, b, c + 0.72, c + 0.84, y + 1.5, y + 1.74, 0, 0.1, 'glow', C.lampWarm); wbox(s, b, c + 0.7, c + 0.86, y + 1.74, y + 1.78, 0, 0.12, 'metal', C.dark);
      wbox(s, b, c + 0.66, c + 0.94, y + 0.98, y + 1.12, 0, 0.03, 'plain', WHITE); wbox(s, b, c - 1.02, c - 0.7, y + 0.8, y + 1.05, 0, 0.16, 'glossy', [rgb('#f03a2e'), rgb('#2f80f0'), SILVER][hash(b, s) % 3]); wbox(s, b, c - 0.99, c - 0.73, y + 0.98, y + 1.0, 0.16, 0.165, 'plain', C.dark);
      wbox(s, b, c + 0.36, c + 0.42, y + 0.85, y + 1.12, 0.03, 0.09, 'chrome', [1, 1, 1]);
    }
    const ms = o.door && o.door.side === 'e' ? 'n' : 'e', L = sideLen(ms, b); wbox(ms, b, L - 0.72, L - 0.42, 1.55, 1.95, 0, 0.14, 'plain', rgb('#d8dde2')); wbox(ms, b, L - 0.67, L - 0.47, 1.72, 1.9, 0.14, 0.15, 'carg', C.dark); wbox(ms, b, L - 0.585, L - 0.555, 1.95, h - 0.1, 0, 0.03, 'metal', SILVER);
  };

  // ---- ビル：どだい・かいの おび・はしの はしら・おくじょうの もの ----
  D.block = (b, h, c, o = {}) => {
    const base = mul(c, 0.55), band = mul(c, 0.84), W = b.x1 - b.x0, L = b.z1 - b.z0, y0 = o.y0 ?? 1.2, fh = o.fh || 2.8, off = o.off || 1.85;
    for (const s of o.sides || ['s', 'n', 'e', 'w']) {
      const l = sideLen(s, b); if (!o.noBase) wbox(s, b, 0, l, 0, 0.55, 0, 0.05, 'stone', base, 1.2); for (let y = y0 + off; y < h - 0.8; y += fh) wbox(s, b, 0, l, y, y + 0.1, 0, 0.05, 'plain', band);
      for (const a of [0, l - 0.28]) wbox(s, b, a, a + 0.28, 0.55, h, 0, 0.06, 'plain', band); wbox(s, b, -0.08, l + 0.08, h - 0.22, h + 0.02, 0, 0.1, 'plain', WHITE);
      cyl('metal_', ...(() => { const p = wq(s, b, l - 0.42, l - 0.41, 0, 1, 0.07)[0]; return [p[0], 0.1, p[2]]; })(), 0.04, h - 0.3, SILVER, { seg: 6, col: false });
    }
    const x = b.x0 + W * q2(0.3, 0.6), z = b.z0 + L * q2(0.3, 0.6);
    if (W > 3.5 && L > 3.5 && !o.noTop) { if (Q() < 0.5) { for (const [i, j] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) cyl('metal_', x + i, h, z + j, 0.04, 0.8, SILVER, { seg: 5, col: false }); cyl('metal_', x, h + 0.8, z, 0.95, 1.3, rgb('#d8e4ec'), { seg: 18, col: false }); cyl('metal_', x, h + 2.1, z, 0.98, 0.12, SILVER, { seg: 18, col: false }); } else bt0('stucco').box(x - 1.2, h, z - 1.2, x + 1.2, h + 2.1, z + 1.2, { tu: 2, c: mul(c, 0.95), skip: 'y-' }); }
  };
  // ---- じてんしゃの こまかい もの ----
  D.bicycle = (x, z, axis, c) => {
    const P = (l, y, w) => (axis === 'x' ? [x + l, y, z + w] : [x + w, y, z + l]), ry = axis === 'x' ? 0 : Math.PI / 2, S = [0.55, 0.58, 0.62];
    for (const s of [-0.5, 0.5]) { bt('metal').add(new THREE.TorusGeometry(0.284, 0.012, 5, 24), mat4(...P(s, 0.33, 0), 0, ry, 0), { c: SILVER }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; bt('metal').add(new THREE.BoxGeometry(0.28, 0.004, 0.004), mat4(...P(s + Math.cos(a) * 0.14, 0.33 + Math.sin(a) * 0.14, 0), 0, ry, axis === 'x' ? a : Math.PI - a), { c: S }); } bt('metal').add(new THREE.TorusGeometry(0.35, 0.02, 4, 14, 2.3), mat4(...P(s, 0.33, 0), 0, ry, 0.45), { c }); hcyl('metal_', ...P(s, 0.33, 0), 0.03, 0.12, axis === 'x' ? 'z' : 'x', SILVER, { seg: 8 }); }
    // かご・ペダル・にだい
    const bx = (l0, l1, y0, y1, w0, w1, k, col) => { const a = P(l0, y0, w0), b = P(l1, y1, w1); bt(k).box(Math.min(a[0], b[0]), y0, Math.min(a[2], b[2]), Math.max(a[0], b[0]), y1, Math.max(a[2], b[2]), { c: col }); };
    for (const y of [0.72, 0.8, 0.88, 0.96]) { bx(0.36, 0.64, y, y + 0.01, -0.16, -0.15, 'metal', SILVER); bx(0.36, 0.64, y, y + 0.01, 0.15, 0.16, 'metal', SILVER); bx(0.63, 0.64, y, y + 0.01, -0.16, 0.16, 'metal', SILVER); bx(0.36, 0.37, y, y + 0.01, -0.16, 0.16, 'metal', SILVER); } for (let i = 0; i < 6; i++) { const w = -0.15 + i * 0.06; bx(0.63, 0.64, 0.72, 0.97, w, w + 0.008, 'metal', SILVER); bx(0.38 + i * 0.05, 0.388 + i * 0.05, 0.72, 0.97, -0.16, -0.152, 'metal', SILVER); bx(0.38 + i * 0.05, 0.388 + i * 0.05, 0.72, 0.97, 0.152, 0.16, 'metal', SILVER); } bx(0.36, 0.64, 0.715, 0.722, -0.16, 0.16, 'metal', SILVER);
    bx(-0.72, -0.32, 0.72, 0.74, -0.07, 0.07, 'metal', SILVER); hcyl('metal_', ...P(-0.1, 0.33, 0.05), 0.09, 0.012, axis === 'x' ? 'z' : 'x', SILVER, { seg: 14 }); bx(-0.02, 0.08, 0.2, 0.22, 0.09, 0.17, 'plain', C.dark); bx(-0.28, -0.18, 0.44, 0.46, -0.17, -0.09, 'plain', C.dark); for (const w of [-0.27, 0.19]) bx(0.26, 0.31, 0.965, 1.005, w, w + 0.08, 'plain', C.dark); bx(0.4, 0.46, 0.62, 0.69, -0.03, 0.03, 'lampW', [0.9, 0.95, 1]); bx(-0.86, -0.84, 0.44, 0.5, -0.03, 0.03, 'lampR', rgb('#e01818'));
  };

  // ---- みせ ----
  D.shop = (o, h, tint) => {
    const f = o.face, L = sideLen(f, o), base = mul(tint, 0.62), room = o.kind === 'room';
    for (const s of ['s', 'n', 'e', 'w']) {
      const l = sideLen(s, o), front = s === f; if (!front) wbox(s, o, 0, l, 0, 0.32, 0, 0.025, 'stone', base, 1.2);
      wbox(s, o, -0.04, l + 0.04, h - 0.1, h + 0.02, 0, 0.06, 'plain', WHITE); if (h > 5) wbox(s, o, 0, l, 3.3, 3.42, 0, 0.05, 'plain', WHITE);
    }
    if (!room) for (const s of ['e', 'w']) { const l = sideLen(s, o), a = s === (f === 's' ? 'e' : 'w') ? l * 0.35 : l * 0.65; D.window(s, o, a, 0.9, 1.35, 0.85, Q() < 0.5, { rail: true }); wbox(s, o, a + (a > l / 2 ? -1.6 : 1.2), a + (a > l / 2 ? -1.3 : 1.5), 2.2, 2.5, 0, 0.16, 'metal', SILVER); }
    for (const a of [0, L - 0.16]) wbox(f, o, a, a + 0.16, 0, Math.min(h, 3.3), 0, 0.045, 'plain', mul(tint, 0.86));
    if (o.sign) {
      const c = SILVER; wbox(f, o, 0.28, L - 0.28, 3.2, 3.26, 0, 0.12, 'metal', c); wbox(f, o, 0.28, L - 0.28, 2.52, 2.58, 0, 0.12, 'metal', c); for (const a of [0.28, L - 0.35]) wbox(f, o, a, a + 0.07, 2.52, 3.26, 0, 0.12, 'metal', c);
      const n = Math.max(2, Math.round(L / 2.4)); if (h > 3.5) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * L; wbox(f, o, a - 0.015, a + 0.015, 3.42, 3.45, 0, 0.42, 'metal', C.dark); wbox(f, o, a - 0.1, a + 0.1, 3.36, 3.43, 0.34, 0.5, 'metal', C.dark); wbox(f, o, a - 0.08, a + 0.08, 3.345, 3.36, 0.36, 0.48, 'glow', C.lampWarm); }
    }
    if (o.kind !== 'open' && !room && o.kind !== 'shutter') { for (const a of [L - 1.68, L - 0.6]) wbox(f, o, a, a + 0.08, 0, 2.28, 0, 0.08, 'metal', SILVER); wbox(f, o, L - 1.68, L - 0.52, 2.2, 2.28, 0, 0.08, 'metal', SILVER); for (const a of [0.42, L - 1.9]) wbox(f, o, a, a + 0.08, 0.42, 2.38, 0, 0.08, 'metal', SILVER); wbox(f, o, 0.42, L - 1.82, 2.3, 2.38, 0, 0.08, 'metal', SILVER); wbox(f, o, 0.38, L - 1.78, 0.42, 0.5, 0, 0.16, 'metal', SILVER); }
    if (o.kind === 'shutter') { for (const a of [0.36, L - 0.45]) wbox(f, o, a, a + 0.09, 0, 2.52, 0, 0.08, 'metal', SILVER); }
    if (o.awn) { const n = Math.round(L / 0.22), c = rgb(o.awn), d = o.awnD || 1.15; for (let i = 0; i < n; i++) wbox(f, o, (i / n) * L + 0.004, ((i + 1) / n) * L - 0.004, 1.93 + (i % 2) * 0.02, 2.1, d - 0.02, d, 'plain', i % 2 ? c : WHITE); for (const a of [0.05, L - 0.08]) wbox(f, o, a, a + 0.03, 2.08, 2.11, 0, d, 'metal', SILVER); }
  };

  // ---- いけがき：は ----
  D.hedge = (x0, z0, x1, z1, h) => {
    const leaf = (x, y, z, n) => { const s = q2(0.3, 0.44), a = Q() * 3.14, hx = (Math.cos(a) * s) / 2, hz = (Math.sin(a) * s) / 2, t = q2(-0.5, 0.5) * s, c = rgb(['#5cc84a', '#46b848', '#74d850'][(Q() * 3) | 0], q2(0.72, 1.02) * (0.7 + 0.3 * Math.min(1, y / h))); bt('leaves').quad([x - hx, y - s / 2, z - hz], [x + hx, y - s / 2, z + hz], [x + hx + n[0] * t, y + s / 2, z + hz + n[2] * t], [x - hx + n[0] * t, y + s / 2, z - hz + n[2] * t], { uv: [0, 0, 1, 1], two: true, c, n }); };
    const run = (len, f) => { const m = Math.round(len * h * 13); for (let i = 0; i < m; i++) f(Q(), Q()); };
    run(x1 - x0, (a, b) => leaf(x0 + a * (x1 - x0), 0.1 + b * (h - 0.1), z1 + 0.01, [0, 0.4, 0.9])); run(x1 - x0, (a, b) => leaf(x0 + a * (x1 - x0), 0.1 + b * (h - 0.1), z0 - 0.01, [0, 0.4, -0.9])); run(z1 - z0, (a, b) => leaf(x1 + 0.01, 0.1 + b * (h - 0.1), z0 + a * (z1 - z0), [0.9, 0.4, 0])); run(z1 - z0, (a, b) => leaf(x0 - 0.01, 0.1 + b * (h - 0.1), z0 + a * (z1 - z0), [-0.9, 0.4, 0]));
    const m = Math.round((x1 - x0) * (z1 - z0) * 20); for (let i = 0; i < m; i++) leaf(x0 + Q() * (x1 - x0), h + 0.02, z0 + Q() * (z1 - z0), [0, 1, 0]);
  };

  // ---- みち：つぎはぎ・ひび・マンホール ----
  D.road = (x0, z0, x1, z1, n) => {
    for (let i = 0; i < n; i++) { const x = q2(x0, x1), z = q2(z0, z1), w = q2(0.5, 1.3), d = q2(0.4, 1.1), v = q2(0.86, 0.94), y = 0.0025; bt('asphalt').quad([x - w, y, z + d], [x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d], { c: [v, v, v], tu: 2.7 }); }
    for (let i = 0; i < n; i++) { let x = q2(x0, x1), z = q2(z0, z1), a = Q() * 6.28; for (let k = 0; k < 9; k++) { const l = q2(0.1, 0.3), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, w = 0.004 * (1 - k / 11), nx = -Math.sin(a) * w, nz = Math.cos(a) * w; if (X > x0 && X < x1 && Z > z0 && Z < z1) bt('paint').quad([x + nx, 0.0035, z + nz], [X + nx, 0.0035, Z + nz], [X - nx, 0.0035, Z - nz], [x - nx, 0.0035, z - nz], { c: [0.16, 0.175, 0.215], n: [0, 1, 0], two: true }); x = X; z = Z; a += q2(-0.8, 0.8); } }
  };
  D.manhole = (x, z, r = 0.34) => bt('manhole').quad([x - r, 0.006, z + r], [x + r, 0.006, z + r], [x + r, 0.006, z - r], [x - r, 0.006, z - r], { uv: [0, 0, 1, 1] });
  // みちの もじ。dir: よむ 人の すすむ むき（+1 = 南へ）
  let txt = null;
  D.roadText = (text, x, z, dir, w = 1.5, l = 2.6) => {
    if (!txt) txt = {};
    if (!txt[text]) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const g = cv.getContext('2d'), ch = [...text]; g.fillStyle = '#f6f6f0'; g.textAlign = 'center'; g.textBaseline = 'middle'; const st = 512 / ch.length; g.font = '900 200px "Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'; ch.forEach((c, i) => { g.save(); g.translate(128, st * (i + 0.5)); g.scale(1, st / 215); g.fillText(c, 0, 0); g.restore(); }); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${Q() * 0.7})`; g.fillRect(Q() * 256, Q() * 512, 1 + Q() * 3, 1 + Q() * 4); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; txt[text] = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), txt[text]); m.rotation.set(-Math.PI / 2, 0, dir > 0 ? Math.PI : 0); m.position.set(x, 0.007, z); m.receiveShadow = true; m.updateMatrix(); m.matrixAutoUpdate = false; group().add(m);
  };
  // でんちゅうの こまかい もの
  D.pole = (x, z) => {
    for (const [y, w] of [[7.7, 0.8], [7.0, 0.6]]) for (const s of [-1, 0, 1]) if (s || y > 7.5) { cyl('glossy', x + s * w, y, z, 0.035, 0.12, WHITE, { seg: 8, col: false }); cyl('glossy', x + s * w, y + 0.04, z, 0.055, 0.03, WHITE, { seg: 8, col: false }); }
    for (let y = 2.2; y < 6.6; y += 0.45) { const s = Math.round(y / 0.45) % 2 ? 1 : -1; hcyl('metal', x + s * 0.17, y, z, 0.01, 0.16, 'x', SILVER, { seg: 5 }); }
    for (let i = 0; i < 5; i++) cyl('plain', x, 0.55 + i * 0.2, z, 0.158 - i * 0.0008, 0.2, i % 2 ? rgb('#2a2c30') : rgb('#ffc820'), { seg: 12, col: false, rt: 0.995 });
    cyl('metal', x + 0.13, 0.1, z + 0.09, 0.022, 6.4, SILVER, { seg: 6, col: false });
  };
  return D;
}

// あたり判定の はこから、ものの あしもとの かげの 地図を つくる（R: せまい、G: ひろい）
export function groundShade(list, x0, z0, x1, z1, res = 8) {
  const W = Math.round((x1 - x0) * res), H = Math.round((z1 - z0) * res), A = new Float32Array(W * H);
  for (const c of list) {
    if (c.ramp || c.y0 > 0.5 || c.y1 < 0.24 || c.y1 > 30 || c.x1 - c.x0 > 60 || c.y0 < -0.3) continue;
    const v = Math.min(1, c.y1 / 0.7), a = Math.max(0, Math.floor((c.x0 - x0) * res)), b = Math.min(W, Math.ceil((c.x1 - x0) * res)), d = Math.max(0, Math.floor((c.z0 - z0) * res)), e = Math.min(H, Math.ceil((c.z1 - z0) * res));
    for (let z = d; z < e; z++) for (let x = a; x < b; x++) if (A[z * W + x] < v) A[z * W + x] = v;
  }
  const blur = (S, r) => { const T = new Float32Array(W * H), k = 1 / (2 * r + 1); for (let n = 0; n < 2; n++) { for (let z = 0; z < H; z++) { const o = z * W; let s = 0; for (let i = -r; i <= r; i++) s += S[o + Math.min(W - 1, Math.max(0, i))]; for (let x = 0; x < W; x++) { T[o + x] = s * k; s += S[o + Math.min(W - 1, x + r + 1)] - S[o + Math.max(0, x - r)]; } } for (let x = 0; x < W; x++) { let s = 0; for (let i = -r; i <= r; i++) s += T[Math.min(H - 1, Math.max(0, i)) * W + x]; for (let z = 0; z < H; z++) { S[z * W + x] = s * k; s += T[Math.min(H - 1, z + r + 1) * W + x] - T[Math.max(0, z - r) * W + x]; } } } return S; };
  const n = blur(A.slice(), 1), w = blur(A.slice(), 6), P = new Uint8Array(W * H * 2); for (let i = 0; i < W * H; i++) { P[i * 2] = n[i] * 255; P[i * 2 + 1] = w[i] * 255; }
  const t = new THREE.DataTexture(P, W, H, THREE.RGFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return { tex: t, rect: new THREE.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)) };
}
