// たてものの なか：家・ビル・お店。ぜんぶ まちと じめんつづきで、そのまま あるいて はいれる
// 部品は town.js から K で うけとる。a, b は せかいの座標（x か z）
import * as THREE from './three.js';
import { rgb, mat4 } from './geom.js';

const T = 0.16; // かべの あつさ

export function insideKit(K) {
  const { bt, box, flat, cyl, hcyl, sph, C, TU, col, info, group, sign, pot, card, wireBar, paperLantern } = K;
  const P = info.points, NC = { col: false };
  info.rooms = info.rooms || [];

  // ---- かべ（あな つき） ----
  // axis 'x'：x に そって のびる かべ（z = p0..p1）。holes: [a0, a1, y0, y1]。lin: うちがわの 色 {k, c, side}
  function wallRun(axis, p0, p1, u0, u1, y0, y1, holes, k, c, lin) {
    const ub = [u0, u1];
    for (const h of holes) for (const u of [h[0], h[1]]) if (u > u0 && u < u1) ub.push(u);
    ub.sort((a, b) => a - b);
    for (let i = 0; i < ub.length - 1; i++) {
      const a = ub[i], b = ub[i + 1]; if (b - a < 1e-4) continue;
      const m = (a + b) / 2; let segs = [[y0, y1]];
      for (const h of holes) if (m > h[0] && m < h[1]) segs = segs.flatMap(([s, e]) => (h[3] <= s || h[2] >= e ? [[s, e]] : [[s, h[2]], [h[3], e]].filter(([q, r]) => r - q > 1e-4)));
      for (const [s, e] of segs) {
        if (axis === 'x') box(k, a, s, p0, b, e, p1, c); else box(k, p0, s, a, p1, e, b, c);
        if (lin) for (const sd of lin.both ? [1, -1] : [lin.side]) {
          const p = sd > 0 ? p1 + 0.004 : p0 - 0.004, tu = TU[lin.k] || 1, l = sd > 0 === (axis === 'x') ? a : b, r = l === a ? b : a;
          const q = axis === 'x' ? [[l, s, p], [r, s, p], [r, e, p], [l, e, p]] : [[p, s, l], [p, s, r], [p, e, r], [p, e, l]];
          bt(lin.k).quad(...q, { tu, ou: l / tu, ov: s / tu, c: lin.c });
        }
      }
    }
  }
  // 4めんの かべ
  function shell(b, o) {
    const y0 = o.y0 || 0, y1 = o.h, H = o.holes || {}, ln = (side) => ({ k: o.inK || 'wallp', c: o.inC || C.cream, side });
    wallRun('x', b.z0, b.z0 + T, b.x0, b.x1, y0, y1, H.n || [], o.k, o.c, ln(1));
    wallRun('x', b.z1 - T, b.z1, b.x0, b.x1, y0, y1, H.s || [], o.k, o.c, ln(-1));
    wallRun('z', b.x0, b.x0 + T, b.z0 + T, b.z1 - T, y0, y1, H.w || [], o.k, o.c, ln(1));
    wallRun('z', b.x1 - T, b.x1, b.z0 + T, b.z1 - T, y0, y1, H.e || [], o.k, o.c, ln(-1));
  }
  // なかの しきり
  const part = (axis, p, u0, u1, y0, y1, holes, c = C.cream) => wallRun(axis, p - 0.05, p + 0.05, u0, u1, y0, y1, holes, 'wallp', c);
  // ゆか・てんじょうの いた。hole: [x0, z0, x1, z1]
  function slab(k, x0, y0, z0, x1, y1, z1, c, hole, o) {
    if (!hole) { box(k, x0, y0, z0, x1, y1, z1, c, o); return; }
    const [a0, b0, a1, b1] = hole;
    if (b0 > z0) box(k, x0, y0, z0, x1, y1, b0, c, o); if (b1 < z1) box(k, x0, y0, b1, x1, y1, z1, c, o);
    if (a0 > x0) box(k, x0, y0, b0, a0, y1, b1, c, o); if (a1 < x1) box(k, a1, y0, b0, x1, y1, b1, c, o);
  }
  // すきとおる まど。out: そとの むき（+1 / -1）
  function win(axis, p, u0, u1, y0, y1, out, o = {}) {
    const fc = o.c || C.white, n = o.n ?? Math.max(1, Math.round((u1 - u0) / 1.5));
    const Q = (z, sd, k) => { const l = sd > 0 === (axis === 'x') ? u0 : u1, r = l === u0 ? u1 : u0; bt(k).quad(...(axis === 'x' ? [[l, y0, z], [r, y0, z], [r, y1, z], [l, y1, z]] : [[z, y0, l], [z, y0, r], [z, y1, r], [z, y1, l]]), { uv: [0, 0, 1, 1] }); };
    Q(p + out * 0.012, out, 'clearO'); Q(p - out * 0.012, -out, 'clear');
    const bar = (a, b, s, e) => (axis === 'x' ? bt('metal').box(a, s, p - 0.035, b, e, p + 0.035, { c: fc }) : bt('metal').box(p - 0.035, s, a, p + 0.035, e, b, { c: fc }));
    bar(u0, u1, y0, y0 + 0.05); bar(u0, u1, y1 - 0.05, y1); for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n; bar(Math.max(u0, u - 0.025), Math.min(u1, u + 0.025), y0, y1); }
    if (axis === 'x') col.box(u0, y0, p - 0.04, u1, y1, p + 0.04, { nocam: true }); else col.box(p - 0.04, y0, u0, p + 0.04, y1, u1, { nocam: true });
  }
  // ---- いりぐち（わく・ひらいた とびら・マット・「いりぐち」の ふだ） ----
  // side: そとの むき。face: かべの そとの めん。[u0, u1]：あな。gy: そとの じめん
  // o.swing: { hinge: 0 / 1（u0 / u1 の がわ）, deg, c, flap }　o.slide: [[ua, ub], ...]（ひきど・じどうドア）
  const DOOR = new THREE.BoxGeometry(1, 1, 1);
  function entry(side, face, u0, u1, y0, y1, o = {}) {
    const alongX = side === 's' || side === 'n', out = side === 's' || side === 'e' ? 1 : -1, gy = o.gy || 0, fc = o.frame || C.woodDark;
    const W = (u, y, w) => (alongX ? [u, y, face + out * w] : [face + out * w, y, u]);
    // ひだりから みぎへ（そとから みて）ならぶ 4てん
    const lr = side === 's' || side === 'w' ? 1 : -1;
    const bx = (k, ua, ub, ya, yb, wa, wb, c) => { const a = W(ua, ya, wa), b = W(ub, yb, wb); bt(k).box(Math.min(a[0], b[0]), ya, Math.min(a[2], b[2]), Math.max(a[0], b[0]), yb, Math.max(a[2], b[2]), { c, tu: 1 }); };
    const plate = (text, ua, ub, ya, yb, w, st) => { const l = lr > 0 ? ua : ub, r = lr > 0 ? ub : ua; sign(text, [W(l, ya, w), W(r, ya, w), W(r, yb, w), W(l, yb, w)], st); };
    bx('plain', u0 - 0.09, u0, y0, y1 + 0.09, -T - 0.02, 0.06, fc); bx('plain', u1, u1 + 0.09, y0, y1 + 0.09, -T - 0.02, 0.06, fc); bx('plain', u0, u1, y1, y1 + 0.09, -T - 0.02, 0.06, fc);
    const m = (u0 + u1) / 2, st = { bg: o.bg || '#ffffff', fg: o.fg || '#1f5fb8', w: 256, h: 72 };
    if (o.plate !== false) { const py = o.py ?? y1 + 0.12; bx('plain', m - 0.42, m + 0.42, py - 0.015, py + 0.235, 0, 0.07, fc); plate('いりぐち', m - 0.4, m + 0.4, py, py + 0.22, 0.076, st); }
    // マット
    const mw = Math.min(0.6, (u1 - u0) / 2 - 0.06), mc = o.mat || rgb('#c8503c'), w0 = o.mw ?? 0.12; bx('cloth', m - mw, m + mw, gy, gy + 0.014, w0, w0 + 0.5, mc); bx('cloth', m - mw + 0.05, m + mw - 0.05, gy + 0.014, gy + 0.017, w0 + 0.05, w0 + 0.45, rgb('#ffe9b8'));
    { const q = (u, w, r) => { const p = W(u, gy + 0.019, w0 + w); cyl('plain', p[0], p[1], p[2], r, 0.002, mc, { seg: 12, col: false }); }; q(m, 0.19, 0.07); for (const [a, b] of [[-0.1, 0.28], [-0.035, 0.33], [0.035, 0.33], [0.1, 0.28]]) q(m + a, b, 0.027); } // にくきゅう
    // ひらきど
    if (o.swing) {
      const s = o.swing, L = u1 - u0 - 0.04, h = s.hinge ? u1 : u0, su = s.hinge ? -1 : 1, a = (s.deg * Math.PI) / 180, H = y1 - y0 - 0.03;
      const P0 = W(h, 0, 0.05), P1 = W(h + su * Math.cos(a), 0, 0.05 + Math.sin(a)), dx = P1[0] - P0[0], dz = P1[2] - P0[2], ry = Math.atan2(-dz, dx);
      const lb = (k, l0, l1, ya, yb, th, c) => bt(k).add(DOOR, mat4(P0[0] + (dx * (l0 + l1)) / 2, (ya + yb) / 2, P0[2] + (dz * (l0 + l1)) / 2, 0, ry, 0, l1 - l0, yb - ya, th), { c });
      const Y = y0 + 0.02, top = Y + H, f = s.flap ? 0.46 : 0, dc = s.c;
      lb('plain', 0, 0.12, Y, top, 0.05, dc); lb('plain', L - 0.12, L, Y, top, 0.05, dc); lb('plain', 0.12, L - 0.12, top - 0.13, top, 0.05, dc); lb('plain', 0.12, L - 0.12, Y + H * 0.42, Y + H * 0.48, 0.05, dc);
      if (f) { lb('plain', 0.12, L / 2 - 0.2, Y, Y + H * 0.42, 0.045, dc); lb('plain', L / 2 + 0.2, L - 0.12, Y, Y + H * 0.42, 0.045, dc); lb('plain', L / 2 - 0.2, L / 2 + 0.2, Y + f, Y + H * 0.42, 0.045, dc); lb('plain', L / 2 - 0.2, L / 2 + 0.2, Y + 0.04, Y + f - 0.02, 0.015, C.white); } else lb('plain', 0.12, L - 0.12, Y, Y + H * 0.42, 0.045, dc);
      { const y2 = Y + H * 0.48, y3 = top - 0.13, A = (l, y) => [P0[0] + dx * l, y, P0[2] + dz * l]; bt('clearO').quad(A(0.12, y2), A(L - 0.12, y2), A(L - 0.12, y3), A(0.12, y3), { uv: [0, 0, 1, 1], two: true }); }
      for (const d of [-1, 1]) bt('metal').add(DOOR, mat4(P0[0] + dx * (L - 0.07) - dz * d * 0.045, Y + H * 0.47, P0[2] + dz * (L - 0.07) + dx * d * 0.045, 0, ry, 0, 0.03, 0.2, 0.03), { c: C.steel });
      for (let i = 0; i < 6; i++) { const l = (L * (i + 0.5)) / 6, x = P0[0] + dx * l, z = P0[2] + dz * l; col.box(x - 0.06, gy, z - 0.06, x + 0.06, top, z + 0.06, { nocam: true }); }
    }
    // ひきど（ひらいた ところで とまっている）
    for (const [ua, ub] of o.slide || []) {
      const c = o.c || C.steel, w = 0.07, Y = y0 + 0.02, top = y1 - 0.01; for (const [a, b, ya, yb] of [[ua, ua + 0.07, Y, top], [ub - 0.07, ub, Y, top], [ua, ub, Y, Y + (o.lat ? 0.55 : 0.1)], [ua, ub, top - 0.08, top]]) bx('plain', a, b, ya, yb, w, w + 0.045, c);
      if (o.lat) { const n = Math.max(2, Math.round((ub - ua) / 0.16)); for (let i = 1; i < n; i++) { const u = ua + ((ub - ua) * i) / n; bx('plain', u - 0.012, u + 0.012, Y + 0.55, top, w + 0.005, w + 0.04, c); } }
      const l = lr > 0 ? ua : ub, r = lr > 0 ? ub : ua; if (o.lat) bx('plain', ua + 0.07, ub - 0.07, Y + 0.55, top - 0.08, w + 0.015, w + 0.025, rgb('#fff6dc')); else bt('clearO').quad(W(l, Y + 0.1, w + 0.02), W(r, Y + 0.1, w + 0.02), W(r, top - 0.08, w + 0.02), W(l, top - 0.08, w + 0.02), { uv: [0, 0, 1, 1], two: true });
      if (!o.lat) bx('plain', ua + 0.07, ub - 0.07, Y + 0.95, Y + 1.03, w + 0.01, w + 0.035, o.band || rgb('#ff8a28'));
      const p = W(ua, 0, w - 0.03), q = W(ub, 0, w + 0.07); col.box(Math.min(p[0], q[0]), gy, Math.min(p[2], q[2]), Math.max(p[0], q[0]), top, Math.max(p[2], q[2]), { nocam: true });
    }
    if (o.slide) bx('metal', Math.min(u0, ...o.slide.map((s) => s[0])), Math.max(u1, ...o.slide.map((s) => s[1])), y1 - 0.01, y1 + 0.05, 0.05, 0.13, o.lat ? fc : C.steel);
  }
  const lantern2 = (x, y, z) => { bt('plain').box(x - 0.12, y + 0.17, z - 0.02, x + 0.02, y + 0.2, z + 0.02, { c: C.dark }); sph('glow', x, y, z, 0.1, 0.14, 0.1, C.lampWarm); };
  // え（キャンバスに かく）
  function picture(pts, w, h, draw, o = {}) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const g = new THREE.BufferGeometry(), a = pts;
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a[0], ...a[1], ...a[2], ...a[3]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7, transparent: !!o.alpha })); m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); return m;
  }

  // ---- かぐ ----
  const table = (x0, z0, x1, z1, y, h, c = C.wood, o = {}) => {
    box(o.k || 'planks', x0, y + h - 0.05, z0, x1, y + h, z1, c);
    if (!o.noleg) for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [z0 + 0.05, z1 - 0.05]) bt('planks').box(x - 0.025, y, z - 0.025, x + 0.025, y + h - 0.05, z + 0.025, { c: o.lc || C.woodDark });
  };
  const rtable = (x, z, y, h = 0.66, r = 0.42, c = C.wood) => { cyl('planks', x, y + h - 0.04, z, r, 0.04, c, { seg: 18 }); cyl('metal', x, y, z, 0.035, h - 0.04, C.dark, { seg: 8, col: false }); cyl('metal', x, y, z, 0.2, 0.025, C.dark, { seg: 12, col: false }); };
  // いす（face: せもたれの はんたいの むき）
  const chair = (x, z, y, face, c = C.wood, h = 0.42) => {
    box('planks', x - 0.2, y + h - 0.05, z - 0.2, x + 0.2, y + h, z + 0.2, c);
    for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) bt('planks').box(x + a - 0.018, y, z + b - 0.018, x + a + 0.018, y + h - 0.05, z + b + 0.018, { c: C.woodDark });
    const d = { n: [0, 1], s: [0, -1], e: [-1, 0], w: [1, 0] }[face], bx = x + d[0] * 0.18, bz = z + d[1] * 0.18, w = d[0] ? 0.02 : 0.2, t = d[1] ? 0.02 : 0.2;
    box('planks', bx - w, y + h, bz - t, bx + w, y + h + 0.42, bz + t, c, { nocam: true });
  };
  const stool = (x, z, y, h = 0.55, c = C.red) => { cyl('glossy', x, y + h - 0.07, z, 0.17, 0.07, c, { seg: 14 }); cyl('metal', x, y, z, 0.03, h - 0.07, C.steel, { seg: 8, col: false }); cyl('metal', x, y, z, 0.15, 0.02, C.steel, { seg: 12, col: false }); };
  const cushion = (x, z, y, c, r = 0.24) => sph('plain', x, y + 0.035, z, r, 0.05, r, c);
  // かさつきの あかり
  const lamp = (x, y, z, top, c = C.orange, r = 0.2) => { bt('plain').box(x - 0.008, y, z - 0.008, x + 0.008, top, z + 0.008, { c: C.dark }); bt('glossy').add(new THREE.CylinderGeometry(r * 0.35, r, r * 0.8, 16, 1, false), new THREE.Matrix4().makeTranslation(x, y, z), { c }); sph('glow', x, y - r * 0.42, z, r * 0.5, r * 0.32, r * 0.5, C.lampWarm); };
  const tube = (x, y, z, axis, L = 1.2) => { const a = axis === 'x' ? L / 2 : 0.07, b = axis === 'x' ? 0.07 : L / 2; bt('glow').box(x - a, y - 0.05, z - b, x + a, y, z + b, { c: C.white }); };
  // かいだん。dir +1/-1、n だん
  const stairs = (x0, z0, z1, y0, y1, run, dir, c = C.woodLight, k = 'planks') => { const n = Math.ceil((y1 - y0) / 0.194), rise = (y1 - y0) / n; for (let i = 0; i < n; i++) { const a = x0 + dir * run * i, b = x0 + dir * run * (i + 1); box(k, a, y0, z0, b, y0 + rise * (i + 1), z1, c); bt('plain').box(Math.min(a, b), y0 + rise * (i + 1) - 0.03, z0 + 0.002, Math.max(a, b), y0 + rise * (i + 1) + 0.003, z1 - 0.002, { c: i % 2 ? c : rgb('#fff0c8') }); } return x0 + dir * run * n; };
  const rail = (x0, z0, x1, z1, y, h = 0.8, c = C.white) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.35)); for (let i = 0; i <= n; i++) { const t = i / n; cyl('metal', x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, 0.012, h, c, { seg: 5, col: false }); } wireBar([x0, y + h, z0], [x1, y + h, z1], 0.022, c); };
  const BOOK = ['#e24a3a', '#2f80f0', '#ffd028', '#2fb060', '#ff8a28', '#8a5ad0', '#ffffff', '#1f9aa8', '#f06a9a', '#6a4a3a'].map((c) => rgb(c));
  // 本だな（axis: ながい むき、face: 本の みえる がわ +1/-1/0=りょうほう）
  function shelf(x0, z0, x1, z1, y, h, axis, face, o = {}) {
    const wood = o.c || C.wood, n = o.n || Math.max(1, Math.round(h / 0.4)), dh = h / n, L = axis === 'x' ? x1 - x0 : z1 - z0;
    const bx = (u0, u1, v0, v1, s, e, k, c) => { if (axis === 'x') bt(k).box(x0 + u0, s, z0 + v0, x0 + u1, e, z0 + v1, { c, tu: 1 }); else bt(k).box(x0 + v0, s, z0 + u0, x0 + v1, e, z0 + u1, { c, tu: 1 }); };
    const D = axis === 'x' ? z1 - z0 : x1 - x0;
    for (let i = 0; i <= n; i++) { const yy = Math.max(y + 0.04, y + dh * i); bx(0, L, 0, D, yy - 0.04, yy, 'planks', wood); }
    for (let u = 0; u <= L + 0.01; u += L / Math.max(1, Math.round(L / 1.3))) bx(Math.max(0, u - 0.02), Math.min(L, u + 0.02), 0, D, y, y + h, 'planks', wood);
    if (face) bx(0, L, face > 0 ? 0 : D - 0.02, face > 0 ? 0.02 : D, y, y + h, 'planks', o.back || C.woodDark); else bx(0, L, D / 2 - 0.01, D / 2 + 0.01, y, y + h, 'planks', C.woodDark);
    if (!o.empty) for (let i = 0; i < n; i++) for (const f of face ? [face] : [1, -1]) {
      let u = 0.05; while (u < L - 0.1) {
        if (K.R() < 0.06) { u += 0.12; continue; }
        const w = o.box ? 0.14 + K.R() * 0.1 : 0.035 + K.R() * 0.035, bh = dh * (0.55 + K.R() * 0.28), d = Math.min(D * (face ? 0.8 : 0.42), 0.24), c = BOOK[(K.R() * BOOK.length) | 0];
        bx(u, Math.min(L - 0.04, u + w), f > 0 ? D - 0.02 - d : 0.02, f > 0 ? D - 0.02 : 0.02 + d, y + Math.max(0.04, dh * i), y + dh * i + bh, 'plain', c); u += w + 0.004;
      }
    }
    col.box(x0, y, z0, x1, y + h, z1);
  }
  const room = (id, x0, z0, x1, z1, y0, y1, lx, ly, lz, o = {}) => info.rooms.push({ id, x0, z0, x1, z1, y0, y1, lx, ly, lz, ...o });
  const kit = { wallRun, shell, part, slab, win, entry, picture, table, rtable, chair, stool, cushion, lamp, tube, stairs, rail, shelf, room };

  // ================================================================
  // トメさんの いえ（たたみの へや・だいどころ・おしいれ・てんじょううら）
  // ================================================================
  kit.tomeHouse = (b) => {
    const F = 0.45, H = 3.15, wc = rgb('#b5763f'), lin = rgb('#e8dcae');
    bt('concrete').box(b.x0 - 0.03, 0, b.z0 - 0.03, b.x1 + 0.03, 0.35, b.z1 + 0.03, { tu: 2, skip: 'y-' });
    shell(b, { h: H, k: 'boards', c: wc, inC: lin, holes: { n: [[-12.0, -10.2, 1.3, 2.3]], e: [[-27.6, -26.0, 1.35, 2.35], [-24.0, -22.95, F, 2.3]], w: [[-24.9, -23.5, 1.2, 2.3]] } });
    win('x', b.z0 + 0.08, -12.0, -10.2, 1.3, 2.3, -1, { c: C.wood }); win('z', b.x1 - 0.08, -27.6, -26.0, 1.35, 2.35, 1, { c: C.wood }); win('z', b.x0 + 0.08, -24.9, -23.5, 1.2, 2.3, -1, { c: C.wood });
    const sj = (x0, x1) => { for (const [z, a, d] of [[b.z1 + 0.035, x0, x1], [b.z1 - T - 0.02, x1, x0]]) bt('shoji').quad([a, 0.5, z], [d, 0.5, z], [d, 2.4, z], [a, 2.4, z], { uv: [0, 0, 1, 1] }); };
    sj(-18.5, -16.75); sj(-16.75, -15.0); sj(-15.0, -13.0); sj(-13.0, -11.25); sj(-11.25, -9.5);
    // げんかん（ひがしがわ。こうしの ひきどは いつも すこし あけてある）
    box('stone', b.x1, 0, -24.35, b.x1 + 0.5, 0.3, -22.6); box('stone', b.x1 + 0.5, 0, -24.35, b.x1 + 0.95, 0.15, -22.6); box('planks', b.x1 - T, F - 0.1, -24.0, b.x1 + 0.02, F, -22.95, C.wood);
    entry('e', b.x1, -24.0, -22.95, F, 2.3, { gy: 0.3, mw: 0.0, frame: C.woodDark, c: rgb('#8a5a30'), slide: [[-24.85, -23.7]], lat: true, bg: '#fff6d8', fg: '#5a3a1a', mat: rgb('#2f8a5a') });
    lantern2(b.x1 + 0.12, 2.05, -22.72);
    // ゆか
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, px = -12.4;
    box('plain', ix0, 0.2, iz0, ix1, F - 0.02, iz1, C.woodDark); flat('tatami', ix0, iz0, px, iz1, F); flat('planks', px, iz0, ix1, iz1, F, C.woodLight); col.box(ix0, 0.2, iz0, ix1, F, iz1);
    // てんじょう（たんすの うえに あなが ある）
    slab('planks', ix0, 3.0, iz0, ix1, H, iz1, C.woodLight, [-19.3, -26.85, -18.15, -25.65]);
    part('z', px, iz0, iz1, F, 3.0, [[-26.5, -25.1, F, 2.35]], lin); bt('planks').box(px - 0.07, 2.35, -26.6, px + 0.07, 2.43, -25.0, { c: C.woodDark });
    // こたつ
    const kx = -16.1, kz = -25.4; for (const [r, h, c] of [[1.0, 0.1, '#e84a5a'], [0.78, 0.3, '#ff6a6a']]) bt('cloth').box(kx - r, F, kz - r * 0.86, kx + r, F + h, kz + r * 0.86, { tu: 0.8, c: rgb(c) });
    col.box(kx - 0.78, F, kz - 0.67, kx + 0.78, F + 0.3, kz + 0.67); col.box(kx - 1, F, kz - 0.86, kx + 1, F + 0.1, kz + 0.86);
    box('planks', kx - 0.6, F + 0.3, kz - 0.5, kx + 0.6, F + 0.36, kz + 0.5, C.wood); for (const [a, d] of [[0, 0], [0.12, 0.05], [0.05, 0.13], [0.07, 0.06]]) sph('glossy', kx + a - 0.05, F + 0.41 + (a === 0.07 ? 0.08 : 0), kz + d, 0.06, 0.052, 0.06, C.orange);
    cyl('glossy', kx - 0.4, F + 0.36, kz - 0.2, 0.04, 0.08, rgb('#2f9a80'), { col: false, seg: 10 }); lamp(kx, 2.35, kz, 3.0, rgb('#fff0c0'), 0.28);
    cushion(-17.5, -25.4, F, rgb('#8a5ad0'), 0.3); cushion(-16.1, -24.2, F, rgb('#2f80f0'), 0.3); cushion(-14.7, -25.6, F, rgb('#2fb060'), 0.3);
    // たんす（てんじょううらへの みち）
    const tansu = (x0, z0, x1, z1, h, n) => { box('planks', x0, F, z0, x1, F + h, z1, rgb('#a8602c')); for (let i = 0; i < n; i++) { const y = F + (h * (i + 0.5)) / n; bt('planks').box(x1, y - h / n / 2 + 0.03, z0 + 0.05, x1 + 0.015, y + h / n / 2 - 0.03, z1 - 0.05, { c: C.wood, tu: 1 }); bt('metal').box(x1 + 0.015, y - 0.015, (z0 + z1) / 2 - 0.1, x1 + 0.035, y + 0.015, (z0 + z1) / 2 + 0.1, { c: C.dark }); } };
    tansu(ix0, -28.4, ix0 + 0.6, -27.0, 0.85, 3); tansu(ix0, -26.95, ix0 + 0.65, -25.5, 1.75, 5);
    cyl('glossy', ix0 + 0.3, F + 0.85, -28.1, 0.09, 0.2, rgb('#2f80f0'), { rt: 0.6, seg: 10, col: false }); card(ix0 + 0.3, F + 1.2, -28.1, 0.3, rgb('#ff8fae'));
    // テレビ と けいとの かご
    box('planks', -19.2, F, -24.2 + 0.9, -18.0, F + 0.35, iz1 - 0.02, C.woodDark); box('glossy', -18.95, F + 0.35, -23.15, -18.25, F + 0.85, -22.85, rgb('#c8503c')); bt('glass').box(-18.88, F + 0.42, -23.165, -18.42, F + 0.78, -23.15, {});
    cyl('plain', -13.2, F, -28.9, 0.2, 0.22, rgb('#d8a868'), { rt: 1.25, seg: 12 }); for (const [a, d, c] of [[-0.08, 0.02, '#ff6a8a'], [0.09, 0.05, '#2f9ae8'], [0.0, -0.08, '#ffd028']]) sph('plain', -13.2 + a, F + 0.25, -28.9 + d, 0.09, 0.09, 0.09, rgb(c));
    P.keito = { x: -13.2, y: F, z: -28.5 };
    // おしいれ（うえの だんが すに ぴったり）
    const ox0 = -16.9, ox1 = -14.2, oz = -28.9, w = rgb('#c8905a');
    box('planks', ox0 - 0.05, F, iz0, ox0, 3.0, oz, w); box('planks', ox1, F, iz0, ox1 + 0.05, 3.0, oz, w); box('planks', ox0, F + 0.85, iz0, ox1, F + 0.93, oz, w); box('wallp', ox0, 2.35, oz - 0.05, ox1, 3.0, oz, lin);
    box('wallp', ox0, F + 0.02, oz - 0.05, ox0 + 1.32, 2.35, oz, rgb('#fff6d8')); bt('plain').box(ox0 + 1.28, F, oz - 0.055, ox0 + 1.33, 2.35, oz + 0.01, { c: C.woodDark });
    for (const [y, c] of [[F + 0.93, '#ffffff'], [F + 1.05, '#ffb8c8']]) bt('plain').box(ox0 + 0.15, y, iz0 + 0.05, ox1 - 1.5, y + 0.11, oz - 0.12, { tu: 0.8, c: rgb(c) }); col.box(ox0 + 0.15, F + 0.93, iz0 + 0.05, ox1 - 1.5, F + 1.16, oz - 0.12);
    K.cardboard(-16.2, -29.4, F, 0.6, 0.5, 0.4);
    P.oshiire = { x: -14.75, y: F + 0.93, z: -29.4 };
    // かべの かけじく・こよみ
    picture([[-17.8, 1.2, iz0 + 0.012], [-17.2, 1.2, iz0 + 0.012], [-17.2, 2.6, iz0 + 0.012], [-17.8, 2.6, iz0 + 0.012]], 128, 300, (g, W, Q) => { g.fillStyle = '#6a8ad0'; g.fillRect(0, 0, W, Q); g.fillStyle = '#fffbe8'; g.fillRect(14, 40, W - 28, Q - 80); g.fillStyle = '#2b2c2e'; g.font = '900 72px sans-serif'; g.textAlign = 'center'; g.fillText('招', W / 2, 130); g.fillText('福', W / 2, 220); });
    // だいどころ
    box('planks', ix1 - 0.65, F, -29.3, ix1, F + 0.82, -25.0, rgb('#7fd0c0')); bt('metal').box(ix1 - 0.68, F + 0.82, -29.32, ix1, F + 0.86, -24.98, { c: C.steel }); bt('plain').box(ix1 - 0.55, F + 0.865, -27.3, ix1 - 0.12, F + 0.87, -26.5, { c: C.gray });
    cyl('glossy', ix1 - 0.32, F + 0.86, -28.6, 0.17, 0.2, rgb('#ffd028'), { seg: 16 }); cyl('metal', ix1 - 0.32, F + 0.86, -25.5, 0.14, 0.12, C.steel, { seg: 14 });
    box('glossy', ix1 - 0.68, F, -24.97, ix1, F + 1.7, -24.27, rgb('#fff6e0')); bt('metal').box(ix1 - 0.7, F + 0.6, -24.92, ix1 - 0.68, F + 0.63, -24.32, { c: C.steel });
    box('planks', px + 0.06, F, iz0 + 0.02, px + 1.0, F + 1.6, iz0 + 0.45, C.wood); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) sph('glossy', px + 0.2 + k * 0.2, F + 1.65, iz0 + 0.22, 0.07, 0.05, 0.07, BOOK[(i * 3 + k) % 9]);
    table(-11.5, -27.6, -10.4, -26.6, F, 0.66, C.wood); chair(-10.95, -26.2, F, 'n'); chair(-10.95, -28.0, F, 's'); lamp(-10.95, 2.3, -27.1, 3.0, rgb('#2fb060'), 0.22);
    // てんじょううら
    box('planks', -10.4, H, -27.2, -9.4, H + 0.6, -25.6, rgb('#a8602c')); K.cardboard(-12.6, -27.0, H, 0.7, 0.5, 0.45); K.cardboard(-12.5, -27.0, H + 0.45, 0.45, 0.4, 0.3); K.cardboard(-16.4, -25.3, H, 0.6, 0.6, 0.4);
    lamp(-14.2, 4.2, -26.25, 4.75, rgb('#ffffff'), 0.13); sph('plain', -15.4, H + 0.13, -27.2, 0.13, 0.13, 0.13, C.red); box('planks', -14.6, H, -27.6, -13.9, H + 0.12, -27.1, rgb('#c84a5a'), { col: false });
    P.album = { x: -14.25, y: H, z: -27.0 };
    P.tomeIn = { x: -17.5, y: F + 0.08, z: -25.4, yaw: Math.PI / 2 };
    const r = K.gable(b.x0, b.z0, b.x1, b.z1, H, { ridge: 'x', over: 0.95, pitch: 0.5, wallMat: 'boards', wallTint: wc });
    // やねうらの つまを うちがわから ふさぐ
    for (const [x, d] of [[b.x0 + 0.03, 1], [b.x1 - 0.03, -1]]) bt('boards').tri([x, H, d > 0 ? b.z1 : b.z0], [x, H, d > 0 ? b.z0 : b.z1], [x, r.ry, (b.z0 + b.z1) / 2], { tu: 1, c: wc });
    { const zm = (b.z0 + b.z1) / 2; col.box(b.x0, H, zm - 1.6, b.x0 + 0.05, H + 0.9, zm + 1.6); col.box(b.x1 - 0.05, H, zm - 1.6, b.x1, H + 0.9, zm + 1.6); }
    room('tome', ix0, iz0, px, iz1, 0.3, 3.1, kx, 2.2, kz); room('tomeK', px, iz0, ix1, iz1, 0.3, 3.1, -10.9, 2.2, -27.1); room('tomeA', ix0, iz0, ix1, iz1, 3.1, 4.9, -14.2, 4.1, -26.25, { dim: 0.55 });
    return { h: H, ...r };
  };

  // ================================================================
  // ソラの いえ（いま・かいだん・こどもべや）
  // ================================================================
  kit.soraHouse = (b) => {
    const F = 0.35, F2 = 3.05, H = 5.55, w = C.white;
    bt('concrete').box(b.x0 - 0.03, 0, b.z0 - 0.03, b.x1 + 0.03, F - 0.03, b.z1 + 0.03, { tu: 2, skip: 'y-' });
    shell(b, { h: H, k: 'stucco', c: w, inC: rgb('#fff2cc'), holes: { s: [[8.0, 11.0, 0.75, 2.4], [12.6, 15.2, 1.1, 2.3], [11.3, 12.5, F2, 5.0], [8.8, 10.8, 3.95, 5.0], [13.4, 15.2, 3.95, 5.0]], w: [[-26.75, -25.75, F, 2.4], [-28.9, -27.7, 3.95, 5.0], [-24.8, -23.4, 3.95, 5.0]], e: [[-25.2, -23.8, 3.95, 5.0]], n: [[13.6, 15.2, 1.3, 2.3], [13.6, 15.2, 3.95, 5.0]] } });
    const zs = b.z1 - 0.08, xw = b.x0 + 0.08; win('x', zs, 8.0, 11.0, 0.75, 2.4, 1); win('x', zs, 12.6, 15.2, 1.1, 2.3, 1); win('x', zs, 8.8, 10.8, 3.95, 5.0, 1); win('x', zs, 11.3, 12.5, F2, 5.0, 1, { n: 2 }); win('x', zs, 13.4, 15.2, 3.95, 5.0, 1);
    win('z', xw, -28.9, -27.7, 3.95, 5.0, -1); win('z', xw, -24.8, -23.4, 3.95, 5.0, -1); win('z', b.x1 - 0.08, -25.2, -23.8, 3.95, 5.0, 1); win('x', b.z0 + 0.08, 13.6, 15.2, 1.3, 2.3, -1); win('x', b.z0 + 0.08, 13.6, 15.2, 3.95, 5.0, -1);
    // げんかん（ねこの ドアつき）
    const cz = -26.25; entry('w', b.x0, cz - 0.5, cz + 0.5, F, 2.4, { gy: 0.18, mw: 0.34, frame: C.white, swing: { hinge: 0, deg: 112, c: rgb('#ff8a28'), flap: true }, bg: '#ff8a28', fg: '#ffffff', mat: rgb('#2f80f0') });
    bt('glossy').box(b.x0 - 1.0, 2.86, cz - 0.85, b.x0, 2.94, cz + 0.85, { c: rgb('#2f8cf0') }); col.box(b.x0 - 1.0, 2.86, cz - 0.85, b.x0, 2.94, cz + 0.85); lantern2(b.x0 - 0.1, 2.0, cz + 0.75);
    box('concrete', b.x0 - 0.7, 0, cz - 0.9, b.x0, 0.18, cz + 0.9); box('concrete', b.x0 - 0.31, 0.18, cz - 0.9, b.x0, F, cz + 0.9);
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T;
    box('plain', ix0, 0.1, iz0, ix1, F - 0.01, iz1, C.wood); flat('planks', ix0, iz0, ix1, iz1, F, C.woodLight); col.box(ix0, 0.1, iz0, ix1, F, iz1);
    // かいだん と 2かいの ゆか
    const sx = 9.0, ex = stairs(sx, iz0, iz0 + 0.95, F, F2, 0.27, 1);
    slab('planks', ix0, 2.9, iz0, ix1, F2, iz1, C.woodLight, [sx - 0.05, iz0, ex, iz0 + 1.0]); box('plain', ix0, 5.4, iz0, ix1, H, iz1, C.white);
    rail(sx, iz0 + 1.02, ex - 0.6, iz0 + 1.02, F2, 0.85); rail(sx - 0.05, iz0, sx - 0.05, iz0 + 1.02, F2, 0.85);
    // いま
    flat('plain', 8.4, -25.9, 11.6, -23.4, F + 0.008, rgb('#7fd8c8'));
    const sofa = (x0, z0, x1, z1, y, c) => { box('plain', x0, y, z0, x1, y + 0.36, z1, c); box('plain', x0, y + 0.36, z0, x1, y + 0.78, z0 + 0.2, c); box('plain', x0, y + 0.36, z0 + 0.2, x0 + 0.16, y + 0.52, z1, c); box('plain', x1 - 0.16, y + 0.36, z0 + 0.2, x1, y + 0.52, z1, c); }; kit.sofa = sofa;
    sofa(9.0, -26.8, 11.0, -26.0, F, rgb('#2f9ae8')); cushion(9.5, -26.3, F + 0.36, C.yellow, 0.19); table(9.3, -25.2, 10.7, -24.6, F, 0.34, C.wood); K.box('glossy', 9.5, F + 0.34, -25.05, 9.9, F + 0.36, -24.8, C.red, NC);
    box('planks', 11.7, F, -23.0, 12.5, F + 0.4, iz1 - 0.02, C.wood); lamp(10, 2.3, -24.9, 2.9, C.yellow, 0.24);
    // ハチの キャットタワー
    const tx = 7.75, tz = -23.35; cyl('planks', tx, F, tz, 0.07, 2.0, rgb('#e8c890'), { seg: 10, col: false }); for (const [x, z, y, c] of [[tx + 0.28, tz, 0.65, '#ff8fae'], [tx, tz - 0.32, 1.25, '#ffd028'], [tx + 0.1, tz + 0.05, 2.0, '#2fb060']]) { cyl('plain', x, F + y - 0.06, z, 0.3, 0.06, rgb(c), { seg: 16, col: false }); col.box(x - 0.27, F + y - 0.06, z - 0.27, x + 0.27, F + y, z + 0.27); }
    wireBar([tx + 0.4, F + 0.6, tz], [tx + 0.4, F + 0.35, tz], 0.004, C.dark); sph('plain', tx + 0.4, F + 0.33, tz, 0.04, 0.04, 0.04, C.red); P.tower = { x: tx + 0.1, y: F + 2.0, z: tz + 0.05 };
    // だいどころ
    box('planks', ix1 - 0.62, F, -28.0, ix1, F + 0.85, -23.6, rgb('#ffd8a0')); bt('metal').box(ix1 - 0.65, F + 0.85, -28.02, ix1, F + 0.89, -23.58, { c: C.white }); box('glossy', ix1 - 0.68, F, -28.8, ix1, F + 1.75, -28.05, rgb('#ff6a5a')); cyl('metal', ix1 - 0.3, F + 0.89, -26.8, 0.15, 0.13, C.red, { seg: 14 });
    table(12.6, -26.4, 14.0, -25.4, F, 0.68, C.woodLight); chair(12.95, -25.05, F, 'n', C.blue); chair(13.65, -25.05, F, 'n', C.yellow); chair(13.3, -26.75, F, 's', C.red); lamp(13.3, 2.25, -25.9, 2.9, C.red, 0.2); cyl('glossy', 13.3, F + 0.68, -25.9, 0.14, 0.06, C.white, { rt: 1.4, seg: 14, col: false }); for (const a of [-0.06, 0.05]) sph('glossy', 13.3 + a, F + 0.77, -25.9, 0.055, 0.055, 0.055, C.red);
    // 2かい：ソラの へや
    part('z', 13.0, iz0, iz1, F2, 5.4, [[-27.6, -26.4, F2, 5.0]], rgb('#ffe0ec'));
    flat('plain', 9.0, -26.6, 11.6, -24.2, F2 + 0.008, rgb('#ffd028'));
    // ベッド（したに もぐれる）
    const bx0 = ix0 + 0.02, bz0 = -25.6, bz1 = -23.6; box('planks', bx0, F2 + 0.36, bz0, bx0 + 1.05, F2 + 0.44, bz1, C.wood); bt('plain').box(bx0 + 0.02, F2 + 0.44, bz0 + 0.02, bx0 + 1.03, F2 + 0.6, bz1 - 0.02, { c: rgb('#2f80f0'), tu: 0.8 }); col.box(bx0, F2 + 0.44, bz0, bx0 + 1.05, F2 + 0.6, bz1); bt('plain').box(bx0 + 0.15, F2 + 0.6, bz1 - 0.5, bx0 + 0.9, F2 + 0.68, bz1 - 0.1, { c: C.white }); box('planks', bx0, F2, bz1, bx0 + 1.05, F2 + 0.95, bz1 + 0.05, C.wood); for (const [x, z] of [[bx0 + 0.04, bz0 + 0.04], [bx0 + 1.0, bz0 + 0.04]]) bt('planks').box(x - 0.03, F2, z - 0.03, x + 0.03, F2 + 0.4, z + 0.03, { c: C.wood });
    P.soraIn2 = { x: 12.2, y: F2 + 0.05, z: -26.0 }; cushion(12.2, -26.0, F2, rgb('#ffd028'), 0.32);
    P.soraUnder = { x: bx0 + 0.55, y: F2, z: -24.5 };
    table(8.1, -28.75 + 0.0, 8.85, -27.3, F2, 0.62, C.woodLight); kit.shelf(ix0 + 0.02, -27.2, ix0 + 0.35, -25.9, F2, 1.2, 'z', 1); chair(9.2, -27.9, F2, 'w', C.green);
    for (const [x, z, c, s] of [[10.8, -27.6, '#ff8a28', 0.16], [11.6, -27.9, '#8a5ad0', 0.12], [10.2, -23.3, '#2fb060', 0.13]]) sph('glossy', x, F2 + s, z, s, s, s, rgb(c)); K.box('glossy', 11.9, F2, -25.3, 12.5, F2 + 0.4, -24.7, C.blue); for (let i = 0; i < 5; i++) K.box('plain', 10.0 + (i % 3) * 0.17, F2 + (i > 2 ? 0.13 : 0), -25.8 + (i > 2 ? 0.02 : 0), 10.13 + (i % 3) * 0.17, F2 + (i > 2 ? 0.26 : 0.13), -25.67, BOOK[i], NC);
    P.wata = { x: 12.0, y: F2, z: -23.6 }; sph('plain', 12.0, F2 + 0.13, -23.3, 0.13, 0.13, 0.11, C.white); sph('plain', 12.0, F2 + 0.32, -23.3, 0.1, 0.1, 0.1, C.white); for (const s of [-0.07, 0.07]) sph('plain', 12.0 + s, F2 + 0.42, -23.3, 0.035, 0.05, 0.02, rgb('#ffb8c8'));
    lamp(10.4, 4.7, -25.4, 5.4, rgb('#2fb0f0'), 0.22);
    // しごとべや
    table(ix1 - 0.7, -28.4, ix1, -26.6, F2, 0.68, C.wood); bt('glow').box(ix1 - 0.2, F2 + 0.78, -27.85, ix1 - 0.17, F2 + 1.12, -27.2, { c: rgb('#8fd8ff') }); bt('plain').box(ix1 - 0.17, F2 + 0.68, -27.9, ix1 - 0.12, F2 + 1.15, -27.15, { c: C.dark }); chair(ix1 - 1.0, -27.5, F2, 'e', C.dark); kit.shelf(13.15, iz0 + 0.02, 13.6 - 0.05, iz0 + 0.3, F2, 1.9, 'x', 1); kit.shelf(13.1, -24.4, 13.4, -22.8, F2, 1.6, 'z', 1);
    P.soraIn = { x: 10.6, y: F2 + 0.02, z: -25.2, yaw: 0 };
    const r = K.gable(b.x0, b.z0, b.x1, b.z1, H, { mat: 'slate', ridge: 'x', over: 0.45, pitch: 0.34, tint: rgb('#2f8cf0'), wallMat: 'stucco', wallTint: w });
    room('sora', ix0, iz0, ix1, iz1, 0.2, 3.0, 10.6, 2.2, -25.4); room('sora2', ix0, iz0, 13.0, iz1, 3.0, 5.45, 10.4, 4.6, -25.4); room('sora3', 13.0, iz0, ix1, iz1, 3.0, 5.45, 14.4, 4.7, -26);
    return { h: H, ...r };
  };

  // ================================================================
  // 喫茶 こもれび
  // ================================================================
  kit.cafe = (b) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, G = rgb('#1f8a6a');
    flat('planks', ix0, iz0, ix1, iz1, 0.02, C.wood); box('planks', ix0, 3.1, iz0, ix1, 3.3, iz1, C.woodDark); win('x', b.z1 - 0.08, -36.5, -32.5, 0.5, 2.3, 1, { c: C.wood });
    for (const x of [-35.6, -33.7, -31.8]) bt('planks').box(x - 0.08, 2.95, iz0, x + 0.08, 3.1, iz1, { c: C.woodDark });
    // まどぎわの ベンチ（かんばんねこの せき）
    box('planks', ix0, 0, iz1 - 0.55, -32.6, 0.45, iz1, C.woodLight); for (const [x, c] of [[-36.1, '#2fb060'], [-34.5, '#ff4f4f'], [-33.1, '#ffd028']]) cushion(x, iz1 - 0.27, 0.45, rgb(c), 0.24);
    P.cafeSeat = { x: -34.5, y: 0.5, z: iz1 - 0.27 };
    // カウンター
    box('boards', -36.0, 0, -8.9, -31.7, 0.95, -8.45, G); box('planks', -36.05, 0.95, -8.98, -31.65, 1.0, -8.35, C.woodLight);
    for (let i = 0; i < 4; i++) stool(-35.4 + i * 1.05, -7.95, 0.02, 0.62, C.red);
    box('planks', ix0, 0, iz0, ix1, 0.9, iz0 + 0.45, C.woodDark); for (const y of [1.45, 1.85]) { box('planks', -36.4, y, iz0, -31.2, y + 0.04, iz0 + 0.26, C.wood); for (let i = 0; i < 18; i++) { const c = BOOK[(i * 7 + (y > 1.6 ? 3 : 0)) % 10]; cyl('glossy', -36.2 + i * 0.285, y + 0.04, iz0 + 0.13, 0.05, 0.09, c, { rt: 1.25, seg: 10, col: false }); } }
    for (const x of [-35.2, -34.75]) { cyl('metal', x, 1.0, -8.65, 0.07, 0.04, C.dark, { seg: 10, col: false }); sph('glass', x, 1.16, -8.65, 0.075, 0.075, 0.075); sph('glass', x, 1.34, -8.65, 0.06, 0.08, 0.06); } cyl('glossy', -32.3, 1.0, -8.65, 0.17, 0.03, C.white, { seg: 16, col: false }); cyl('plain', -32.3, 1.03, -8.65, 0.13, 0.09, rgb('#fff0b0'), { seg: 16, col: false }); sph('glossy', -32.3, 1.15, -8.65, 0.03, 0.03, 0.03, C.red);
    for (const x of [-35.2, -33.85, -32.5]) lamp(x, 2.2, -8.6, 3.1, rgb('#ff7a4a'), 0.2);
    rtable(-35.7, -5.9, 0.02); chair(-36.35, -5.9, 0.02, 'e', C.wood); chair(-35.05, -5.9, 0.02, 'w', C.wood); rtable(-32.0, -6.3, 0.02); chair(-32.0, -7.0, 0.02, 's', C.wood); chair(-32.0, -5.6, 0.02, 'n', C.wood); cyl('glossy', -35.7, 0.7, -5.9, 0.045, 0.07, C.white, { col: false, seg: 10 }); lamp(-33.8, 2.3, -5.8, 3.1, rgb('#ffd028'), 0.24);
    // かべの え・とけい・はっぱ
    const X = ix0 + 0.012; picture([[X, 1.1, -5.4], [X, 1.1, -7.0], [X, 2.1, -7.0], [X, 2.1, -5.4]].map((p) => p), 256, 160, (g, w, h) => { g.fillStyle = '#8a5a2c'; g.fillRect(0, 0, w, h); const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#5fc8ff'); s.addColorStop(1, '#fff0b0'); g.fillStyle = s; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#2fb060'; g.beginPath(); g.ellipse(70, 160, 110, 60, 0, 0, 7); g.fill(); g.fillStyle = '#7fd84a'; g.beginPath(); g.ellipse(200, 165, 110, 50, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(178, 48, 18, 0, 7); g.fill(); });
    pot(ix1 - 0.3, -10.4, 0.02, C.red); pot(ix1 - 0.3, iz1 - 0.35, 0.02, C.yellow); pot(ix0 + 0.3, -7.2, 0.02);
    P.cafeCushion = { x: -31.3, y: 0.02, z: -9.7 }; cushion(-31.15, -9.7, 0.02, rgb('#ff8fae'), 0.3); cushion(-31.15, -9.7, 0.1, rgb('#ffd8e4'), 0.26);
    P.mas = { x: -34.0, y: 0.02, z: -9.8, yaw: 0 }; room('cafe', ix0, iz0, ix1, iz1, -0.1, 3.1, -33.8, 2.1, -7.6);
  };

  // ================================================================
  // 古本 つくし堂（たなの うえと、やねうらの しょこ）
  // ================================================================
  kit.books = (b) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T;
    flat('planks', ix0, iz0, ix1, iz1, 0.02, rgb('#d8a868')); slab('planks', ix0, 3.1, iz0, ix1, 3.3, iz1, C.woodLight, [12.75, -8.0, 13.85, -6.8]); win('x', b.z1 - 0.08, 12.0, 16.1, 0.5, 2.3, 1, { c: C.woodDark });
    box('planks', 12.0, 0, iz1 - 0.5, 16.0, 0.5, iz1, C.wood); for (let i = 0; i < 16; i++) { const x = 12.1 + i * 0.24, h = 0.03 + K.R() * 0.12; bt('plain').box(x, 0.5, iz1 - 0.42, x + 0.19, 0.5 + h, iz1 - 0.14, { c: BOOK[i % 10] }); }
    shelf(ix0, -10.9, ix0 + 0.32, -4.6, 0.02, 2.2, 'z', 1); shelf(13.05, -9.5, 13.55, -5.4, 0.02, 2.2, 'z', 0); shelf(14.95, -9.5, 15.45, -5.4, 0.02, 2.2, 'z', 0); shelf(12.3, iz0, 15.8, iz0 + 0.3, 0.02, 2.2, 'x', 1);
    // つみあげた 本（たなへの かいだん）
    const pile = (x, z, h) => { let y = 0.02, i = 0; while (y < h) { const t = 0.035 + K.R() * 0.03, a = 0.16 + K.R() * 0.03; bt('plain').box(x - a, y, z - 0.13, x + a, y + t, z + 0.13, { c: BOOK[(i++ * 3 + (x * 7 | 0)) % 10] }); y += t; } col.box(x - 0.18, 0, z - 0.15, x + 0.18, h, z + 0.15); };
    pile(13.3, -4.95, 0.55); pile(13.3, -5.2, 1.15); pile(15.2, -5.18, 0.9); pile(16.2, -5.0, 0.4); pile(17.5, -7.2, 0.7); pile(17.5, -6.8, 0.35);
    // ちょうば
    box('planks', 16.1, 0, -10.0, ix1 - 0.05, 0.7, -9.4, C.woodDark); box('planks', 16.0, 0.7, -10.05, ix1 - 0.05, 0.75, -9.35, C.wood); box('metal', 16.2, 0.75, -9.95, 16.7, 1.05, -9.55, rgb('#8a5a3a'), NC); lamp(16.9, 1.95, -9.7, 3.1, rgb('#2fb060'), 0.18); lamp(14.25, 2.35, -7.2, 3.1, rgb('#fff0c0'), 0.2);
    P.hon = { x: 16.95, y: 0.02, z: -10.7, yaw: 0 }; P.honJob = { x: 14.3, y: 0.02, z: -8.6 };
    // やねうらの しょこ
    const L = 3.3; shelf(15.2, -8.3, 15.55, -6.5, L, 0.9, 'z', -1); K.cardboard(16.6, -7.4, L, 0.7, 0.6, 0.4); K.cardboard(16.7, -7.4, L + 0.4, 0.45, 0.4, 0.3); K.cardboard(12.2, -8.3, L, 0.5, 0.6, 0.35); box('planks', 14.2, L, -8.9, 14.9, L + 0.14, -8.4, rgb('#c8303c'), NC); bt('plain').box(14.25, L + 0.14, -8.85, 14.85, L + 0.17, -8.45, { c: rgb('#fff6d8') }); lamp(14.4, 4.3, -7.4, 4.75, C.white, 0.12);
    P.honBook = { x: 14.55, y: L, z: -8.25 }; P.honLoft = { x: 16.0, y: L, z: -8.2 };
    for (const [x, d] of [[b.x0 + 0.03, 1], [b.x1 - 0.03, -1]]) { bt('boards').tri([x, L, d > 0 ? b.z1 : b.z0], [x, L, d > 0 ? b.z0 : b.z1], [x, L + 1.64, (b.z0 + b.z1) / 2], { tu: 1, c: rgb('#7a8ed8') }); col.box(d > 0 ? b.x0 : b.x1 - 0.05, L, -8.9, d > 0 ? b.x0 + 0.05 : b.x1, L + 0.9, -5.9); }
    room('books', ix0, iz0, ix1, iz1, -0.1, 3.15, 14.3, 2.3, -7.2); room('booksA', ix0, iz0, ix1, iz1, 3.15, 4.9, 14.4, 4.2, -7.4, { dim: 0.55 });
  };

  // ================================================================
  // 松の湯（せんとう）
  // ================================================================
  kit.sento = (b) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, F = 0.18, H = 4.6, W = rgb('#ffe6a8');
    shell(b, { h: H, k: 'stucco', c: W, inC: rgb('#fff8e8'), holes: { s: [[24.1, 26.9, 0, 2.45], [20.2, 22.6, 1.4, 2.5], [28.4, 30.8, 1.4, 2.5]], w: [[-13.2, -10.0, 3.0, 4.0]], n: [] } });
    win('x', b.z1 - 0.08, 20.2, 22.6, 1.4, 2.5, 1, { c: C.woodDark }); win('x', b.z1 - 0.08, 28.4, 30.8, 1.4, 2.5, 1, { c: C.woodDark }); win('z', b.x0 + 0.08, -13.2, -10.0, 3.0, 4.0, -1);
    // のれん
    for (let i = 0; i < 4; i++) { const x0 = 24.15 + i * 0.69, x1 = x0 + 0.65; bt('plain').quad([x0, 1.65, b.z1 + 0.05], [x1, 1.65, b.z1 + 0.05], [x1, 2.42, b.z1 + 0.05], [x0, 2.42, b.z1 + 0.05], { tu: 5, c: rgb('#1b6fe0'), two: true }); }
    sign('ゆ', [[24.7, 1.7, b.z1 + 0.07], [26.3, 1.7, b.z1 + 0.07], [26.3, 2.4, b.z1 + 0.07], [24.7, 2.4, b.z1 + 0.07]], { bg: '#1b6fe0', fg: '#ffffff', w: 384, h: 160 });
    box('plain', ix0, 4.4, iz0, ix1, H, iz1, C.white); for (const z of [-11.5, -7.3, -4.8]) bt('planks').box(ix0, 4.2, z - 0.1, ix1, 4.4, z + 0.1, { c: C.wood });
    flat('stone', ix0, -4.9, ix1, iz1, 0.02, C.white); box('planks', ix0, 0, -8.95, ix1, F, -4.9, C.woodLight);
    // ばんだい（かんばんねこの せき）
    box('boards', 25.05, F, -6.1, 25.95, 1.25, -5.2, C.wood); box('planks', 24.98, 1.25, -6.17, 26.02, 1.32, -5.13, C.woodDark); cushion(25.5, -5.55, 1.32, rgb('#ff4f4f'), 0.27); P.bandai = { x: 25.5, y: 1.37, z: -5.55 }; P.ban = { x: 24.55, y: F, z: -6.9, yaw: 0 };
    // くつばこ・ロッカー
    const lock = (x0, z0, x1, z1, y, h, nx, ny, face) => { box('planks', x0, y, z0, x1, y + h, z1, C.wood); const L = face === 'e' || face === 'w' ? z1 - z0 : x1 - x0; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u0 = (L * i) / nx + 0.03, u1 = (L * (i + 1)) / nx - 0.03, a = y + (h * j) / ny + 0.03, d = y + (h * (j + 1)) / ny - 0.03, c = rgb(['#8fe0d8', '#ffd890', '#ffb8b0'][(i + j) % 3]); if (face === 'e') bt('plain').box(x1, a, z0 + u0, x1 + 0.012, d, z0 + u1, { c }); else if (face === 'w') bt('plain').box(x0 - 0.012, a, z0 + u0, x0, d, z0 + u1, { c }); else bt('plain').box(x0 + u0, a, z1, x0 + u1, d, z1 + 0.012, { c }); } };
    lock(ix0, -4.85, ix0 + 0.35, -3.6, 0.02, 1.2, 4, 4, 'e'); lock(ix1 - 0.35, -4.85, ix1, -3.6, 0.02, 1.2, 4, 4, 'w'); lock(ix0, -8.9, ix0 + 0.42, -6.0, F, 1.6, 7, 4, 'e'); lock(ix0 + 0.42, -8.9, 22.2, -8.5, F, 0.8, 5, 2, 's');
    P.towel = { x: 21.2, y: F, z: -8.0 }; for (let i = 0; i < 4; i++) bt('plain').box(20.9, F + 0.8 + i * 0.05, -8.85, 21.4, F + 0.845 + i * 0.05, -8.55, { c: [C.white, rgb('#8fd8ff'), rgb('#ffb8c8'), C.white][i] });
    box('planks', 21.6, F + 0.36, -7.2, 23.4, F + 0.42, -6.8, C.woodLight); for (const x of [21.7, 23.3]) bt('planks').box(x - 0.04, F, -7.15, x + 0.04, F + 0.36, -6.85, { c: C.woodDark });
    // ぎゅうにゅう・マッサージいす・せんぷうき
    box('glossy', ix1 - 0.7, F, -8.7, ix1, F + 1.6, -7.7, C.red); bt('glass').box(ix1 - 0.715, F + 0.5, -8.62, ix1 - 0.7, F + 1.5, -7.78, {}); for (let i = 0; i < 10; i++) cyl('plain', ix1 - 0.74, F + 0.55 + (i > 4 ? 0.42 : 0), -8.52 + (i % 5) * 0.16, 0.035, 0.16, [C.white, rgb('#d8a068'), rgb('#ffd0a0')][i % 3], { seg: 8, col: false });
    box('plain', 29.4, F, -6.9, 30.2, F + 0.42, -6.0, rgb('#6a4a3a')); box('plain', 29.4, F + 0.42, -7.1, 30.2, F + 1.2, -6.85, rgb('#6a4a3a')); P.massage = { x: 29.8, y: F + 0.42, z: -6.4 };
    cyl('metal', 28.3, F, -8.4, 0.18, 0.04, C.white, { seg: 14 }); cyl('metal', 28.3, F, -8.4, 0.025, 1.0, C.white, { seg: 8 }); bt('metal').add(new THREE.TorusGeometry(0.24, 0.014, 6, 20), new THREE.Matrix4().makeTranslation(28.3, F + 1.15, -8.33), { c: rgb('#2f9ae8') }); for (let i = 0; i < 3; i++) { const a = i * 2.1; sph('plain', 28.3 + Math.cos(a) * 0.1, F + 1.15 + Math.sin(a) * 0.1, -8.35, 0.09, 0.09, 0.012, rgb('#8fd8ff')); }
    lamp(22.2, 3.0, -6.9, 4.4, C.white, 0.28); lamp(28.8, 3.0, -6.9, 4.4, C.white, 0.28);
    // しきり と ふろば
    part('x', -9.0, ix0, ix1, 0, 4.4, [[22.7, 24.3, F, 2.25], [24.5, 27.5, 1.2, 2.25]], rgb('#e8f8ff')); win('x', -9.0, 24.5, 27.5, 1.2, 2.25, 1, { c: C.wood }); box('stone', 22.7, 0, -9.4, 24.3, 0.1, -8.95, C.white);
    const bx1 = 28.6; flat('tile', ix0, iz0, bx1, -9.05, 0.02); part('z', bx1, iz0, -9.05, 0, 4.4, [[-10.5, -9.7, 0, 0.62]], rgb('#e8f8ff'));
    const tub = (x0, z0, x1, z1, wy, wc, k = 'tile') => { const t = 0.2, h = 0.5; box(k, x0, 0, z0, x1, h, z0 + t, C.white); box(k, x0, 0, z1 - t, x1, h, z1, C.white); box(k, x0, 0, z0 + t, x0 + t, h, z1 - t, C.white); box(k, x1 - t, 0, z0 + t, x1, h, z1 - t, C.white); flat('tile', x0 + t, z0 + t, x1 - t, z1 - t, 0.06, wc); flat('water', x0 + t, z0 + t, x1 - t, z1 - t, wy); (info.tubs = info.tubs || []).push({ x0: x0 + t, z0: z0 + t, x1: x1 - t, z1: z1 - t, y: wy }); };
    tub(20.2, iz0 + 0.02, 27.4, -11.6, 0.4, C.white); tub(ix0 + 0.3, -11.0, 21.9, -9.5, 0.4, rgb('#b8ff8a'));
    // ふじさんの え
    picture([[20.2, 1.1, iz0 + 0.014], [28.3, 1.1, iz0 + 0.014], [28.3, 4.1, iz0 + 0.014], [20.2, 4.1, iz0 + 0.014]], 1024, 384, (g, w, h) => {
      const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#1f8cf0'); s.addColorStop(0.62, '#c8f0ff'); g.fillStyle = s; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; for (const [x, y, r] of [[120, 90, 34], [165, 80, 46], [215, 95, 32], [800, 60, 30], [840, 50, 42], [890, 66, 30]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.fillStyle = '#3a6ad8'; g.beginPath(); g.moveTo(230, 270); g.quadraticCurveTo(430, 200, 500, 62); g.lineTo(560, 62); g.quadraticCurveTo(640, 200, 840, 270); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(452, 146); g.lineTo(500, 62); g.lineTo(560, 62); g.lineTo(610, 146); for (let i = 0; i < 7; i++) g.lineTo(610 - (i + 0.5) * 22.5, i % 2 ? 122 : 168); g.closePath(); g.fill();
      g.fillStyle = '#2fb8d8'; g.fillRect(0, 262, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 5; for (let i = 0; i < 26; i++) { const x = (i * 137) % w, y = 282 + ((i * 53) % 90); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 22, y - 8, x + 44, y); g.stroke(); }
      g.fillStyle = '#2f9a48'; for (const [x, y, r] of [[60, 250, 60], [130, 262, 44], [960, 246, 70], [880, 264, 40]]) { g.beginPath(); g.ellipse(x, y, r * 1.4, r * 0.55, 0, 0, 7); g.fill(); } g.fillStyle = '#8a4a26'; g.fillRect(52, 250, 12, 60); g.fillRect(954, 246, 14, 70);
      g.fillStyle = '#ff5a3a'; g.beginPath(); g.moveTo(700, 306); g.lineTo(800, 306); g.lineTo(784, 330); g.lineTo(716, 330); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(746, 236); g.lineTo(746, 300); g.lineTo(792, 300); g.fill();
    });
    // あらいば
    for (let i = 0; i < 5; i++) { const x = 25.2 + i * 0.68; if (x > 28.2) break; box('tile', x - 0.28, 0, -9.35, x + 0.28, 0.42, -9.06, C.white); bt('metal').box(x - 0.02, 0.5, -9.2, x + 0.02, 0.56, -9.06, { c: C.steel }); cyl('glossy', x, 0.02, -9.85, 0.13, 0.2, [C.yellow, rgb('#8fe0ff')][i % 2], { seg: 12 }); }
    for (const [x, z, y] of [[24.6, -10.6, 0.02], [24.6, -10.6, 0.14], [24.95, -10.7, 0.02]]) cyl('glossy', x, y, z, 0.14, 0.12, C.yellow, { rt: 1.15, seg: 14 });
    // ボイラーしつ
    flat('concrete', bx1, iz0, ix1, -9.05, 0.02); hcyl('metal', 30.5, 0.85, -10.4, 0.62, 1.4, 'x', rgb('#d8582c'), { seg: 18 }); col.box(29.8, 0, -11.0, 31.2, 1.45, -9.8); bt('glow').add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), K.mat4(29.79, 0.75, -10.4, 0, 0, Math.PI / 2, 1), { c: C.orange }); bt('metal').box(30.4, 1.4, -10.6, 30.6, 4.4, -10.4, { c: C.gray });
    for (let i = 0; i < 9; i++) hcyl('bark', 31.0, 0.12 + Math.floor(i / 3) * 0.2, -13.5 + (i % 3) * 0.24, 0.1, 0.55, 'x', C.woodLight, { seg: 8 }); col.box(30.7, 0, -13.62, ix1, 0.62, -12.9); P.boiler = { x: 30.75, y: 0.02, z: -11.85 };
    room('sento', ix0, -9, ix1, iz1, -0.1, 4.4, 25.5, 3.2, -6.5); room('ofuro', ix0, iz0, bx1, -9, -0.1, 4.4, 24, 3.4, -11.3); room('boiler', bx1, iz0, ix1, -9, -0.1, 4.4, 29.6, 1.0, -11.2, { dim: 0.7, warm: 1 });
  };

  // ================================================================
  // スーパー たけのこ
  // ================================================================
  kit.market = (b) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, Y = rgb('#ffe27a');
    shell(b, { h: 3.2, k: 'stucco', c: Y, inC: C.white, holes: { n: [[-45.2, -42.7, 0.35, 2.55], [-42.4, -40.2, 0, 2.55], [-39.9, -36.2, 0.35, 2.55]] } }); box('stucco', b.x0, 3.2, b.z0, b.x1, 8, b.z1, Y); box('plain', ix0, 3.0, iz0, ix1, 3.2, iz1, C.white);
    win('x', b.z0 + 0.08, -45.2, -42.7, 0.35, 2.55, -1); win('x', b.z0 + 0.08, -39.9, -36.2, 0.35, 2.55, -1); flat('tile', ix0, iz0, ix1, iz1, 0.02, rgb('#fff6e0'));
    for (const z of [5.2, 7.5, 9.6]) for (const x of [-43.6, -40.6, -37.6]) tube(x, 2.98, z, 'x', 1.6);
    entry('n', b.z0, -42.4, -40.2, 0, 2.55, { frame: C.white, slide: [[-43.0, -41.95], [-40.65, -39.6]], py: 2.62, bg: '#ff8a28', fg: '#ffffff', band: rgb('#2fb060') });
    // くだもの
    box('planks', -45.6, 0, 4.2, -43.0, 0.55, 5.2, rgb('#2fb060')); for (let i = 0; i < 5; i++) for (let k = 0; k < 12; k++) sph('glossy', -45.35 + i * 0.52 + (k % 4) * 0.115, 0.59 + (k > 7 ? 0.06 : 0), 4.42 + Math.floor((k % 8) / 4) * 0.2 + (k > 7 ? 0.1 : 0), 0.062, 0.058, 0.062, rgb(['#ff3a2e', '#ff8a28', '#ffe028', '#8fd83a', '#a84ad0'][i]));
    // たな
    shelf(-44.6, 6.25, -39.4, 6.95, 0.02, 1.45, 'x', 0, { box: true, n: 3, c: C.white }); shelf(-44.6, 8.15, -39.4, 8.85, 0.02, 1.45, 'x', 0, { box: true, n: 3, c: C.white });
    sign('ねこかん とくばい', [[-42.4, 1.55, 6.24], [-43.9, 1.55, 6.24], [-43.9, 1.95, 6.24], [-42.4, 1.95, 6.24]], { bg: '#ff3a2e', fg: '#ffffff', w: 384, h: 96, two: true });
    // さかなうりば
    box('glossy', -45.6, 0, 10.15, -38.4, 0.78, iz1, rgb('#8fd8ff')); bt('plain').box(-45.5, 0.78, 10.2, -38.5, 0.82, iz1 - 0.02, { c: C.white }); for (let i = 0; i < 16; i++) { bt('plain').box(-45.35 + i * 0.43, 0.82, 10.28, -45.0 + i * 0.43, 0.84, 10.62, { c: rgb('#f0f8ff') }); sph('glossy', -45.18 + i * 0.43, 0.87, 10.45, 0.05, 0.035, 0.15, rgb(['#ff8a6a', '#8aa8c8', '#ff6a5a', '#c8d4dc'][i % 4])); }
    sign('さかな', [[-39.5, 2.1, iz1 - 0.02], [-44.5, 2.1, iz1 - 0.02], [-44.5, 2.8, iz1 - 0.02], [-39.5, 2.8, iz1 - 0.02]], { bg: '#1f78e0', fg: '#ffffff', w: 512, h: 96 }); P.superFish = { x: -42, y: 0.82, z: 10.3 };
    // れいとう・レジ
    box('glossy', ix1 - 0.75, 0, 6.4, ix1, 0.75, 10.6, C.white); bt('glow').box(ix1 - 0.68, 0.755, 6.5, ix1 - 0.07, 0.76, 10.5, { c: rgb('#b8e8ff') });
    for (const x of [-39.0, -37.2]) { box('plain', x, 0, 4.4, x + 0.5, 0.75, 5.7, rgb('#ff8a28')); bt('plain').box(x + 0.05, 0.75, 4.6, x + 0.4, 0.755, 5.2, { c: C.dark }); box('glossy', x + 0.08, 0.75, 5.3, x + 0.42, 1.05, 5.6, C.dark, NC); }
    for (let i = 0; i < 4; i++) K.crate(-45.4, 5.75 + 0, i * 0.12, C.red);
    // かんばんねこの せき
    K.crate(-42.75, 3.95, 0, C.yellow); K.crate(-42.3, 3.95, 0, C.yellow); cushion(-42.52, 3.95, 0.31, rgb('#ff4f4f'), 0.24); P.superSeat = { x: -42.52, y: 0.36, z: 3.95 }; P.ten = { x: -38.0, y: 0.02, z: 6.2, yaw: Math.PI };
    room('super', ix0, iz0, ix1, iz1, -0.1, 3.1, -41, 2.6, 6.6, { cool: 1 });
  };

  // ================================================================
  // ねこのまちビル（1かい ロビー、2かい じむしょ、3かい おんがくしつ、おくじょう）
  // ================================================================
  kit.building = (b) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, c = rgb('#b8d8ff'), F1 = 0.02, F2 = 2.85, F3 = 5.7, R = 8.5;
    const wins = [[34.9, 37.5], [38.6, 41.4], [42.5, 45.1]], hn = [[34.9, 38.4, 0.4, 2.35], [38.9, 41.1, 0, 2.35], [41.6, 45.1, 0.4, 2.35]]; for (const [a, d] of wins) hn.push([a, d, 3.55, 5.1], [a, d, 6.4, 7.95]);
    shell(b, { h: R, k: 'stucco', c, inC: rgb('#fff8ec'), holes: { n: hn, w: [[4.4, 7.4, 6.4, 7.95]] } });
    const zn = b.z0 + 0.08; win('x', zn, 34.9, 38.4, 0.4, 2.35, -1); win('x', zn, 41.6, 45.1, 0.4, 2.35, -1); for (const [a, d] of wins) { win('x', zn, a, d, 3.55, 5.1, -1); win('x', zn, a, d, 6.4, 7.95, -1); } win('z', b.x0 + 0.08, 4.4, 7.4, 6.4, 7.95, -1);
    sign('ねこのまちビル', [[43.4, 2.42, b.z0 - 0.04], [36.6, 2.42, b.z0 - 0.04], [36.6, 3.05, b.z0 - 0.04], [43.4, 3.05, b.z0 - 0.04]], { bg: '#2f6fe0', fg: '#ffffff', glow: true });
    flat('stone', ix0, iz0, ix1, iz1, F1, C.white);
    entry('n', b.z0, 38.9, 41.1, 0, 2.35, { frame: C.steel, slide: [[38.3, 39.35], [40.65, 41.7]], plate: false, band: rgb('#2f6fe0'), mat: rgb('#2f6fe0') });
    // かいだん（1→2→3→おくじょう）。みなみの かべぞい
    const za0 = 9.86, za1 = iz1, zb0 = 8.84, zb1 = 9.8, gc = rgb('#d8dce8');
    const e1 = stairs(35.4, za0, za1, 0, F2, 0.27, 1, gc, 'concrete'), e2 = stairs(e1 - 0.1, zb0, zb1, F2, F3, 0.27, -1, gc, 'concrete'), e3 = stairs(35.4, za0, za1, F3, R, 0.27, 1, gc, 'concrete');
    slab('plain', ix0, F2 - 0.15, iz0, ix1, F2 - 0.005, iz1, C.white, [35.35, za0 - 0.03, e1, za1]); slab('plain', ix0, F3 - 0.15, iz0, ix1, F3 - 0.005, iz1, C.white, [e2, zb0 - 0.03, e1 - 0.1, zb1 + 0.03]); slab('plain', ix0, R - 0.15, iz0, ix1, R - 0.005, iz1, C.white, [35.35, za0 - 0.03, e3, za1]);
    slab('concrete', b.x0, R - 0.01, b.z0, b.x1, R, b.z1, C.white, [35.35, za0 - 0.03, e3, za1]);
    const carpet = (y, cc, h) => { flat('plain', ix0, iz0, ix1, zb0 - 0.05, y + 0.004, cc); flat('plain', h, zb0 - 0.05, ix1, iz1, y + 0.004, cc); }; carpet(F2, rgb('#8fb8e8'), e1); carpet(F3, rgb('#f0b878'), e1);
    rail(35.35, za0 - 0.03, e1, za0 - 0.03, F2, 0.85, C.steel); rail(e2, zb0 - 0.03, e1 - 0.1, zb0 - 0.03, F3, 0.85, C.steel); rail(e1 - 0.1, zb0, e1 - 0.1, zb1, F3, 0.85, C.steel);
    // エレベーター
    const ex0 = 43.8, ez = 8.9; box('stucco', ex0, 0, ez, ix1, R + 2.1, iz1, rgb('#e8ecf4')); P.lift = [];
    for (const [y, n] of [[F1, 1], [F2, 2], [F3, 3], [R, 'R']]) { bt('metal').box(ex0 + 0.35, y, ez - 0.03, ex0 + 1.65, y + 1.95, ez, { c: C.steel }); bt('plain').box(ex0 + 0.99, y, ez - 0.035, ex0 + 1.01, y + 1.95, ez - 0.028, { c: C.dark }); bt('glow').box(ex0 + 0.85, y + 2.02, ez - 0.03, ex0 + 1.15, y + 2.16, ez, { c: C.orange }); bt('glow').box(ex0 + 0.14, y + 0.95, ez - 0.02, ex0 + 0.22, y + 1.03, ez, { c: C.yellow }); P.lift.push({ x: ex0 + 1.0, y, z: ez - 0.35, n }); }
    // 1かい ロビー
    box('planks', 35.6, 0, 6.4, 38.0, 0.95, 6.95, C.wood); box('stone', 35.55, 0.95, 6.35, 38.05, 1.0, 7.0, C.white); pot(35.85, 6.65, 1.0, C.red);
    kit.sofa(42.0, 7.0, 43.6 + 0.0, 7.75, 0, rgb('#ff7a4a')); table(41.9, 5.6, 43.3, 6.2, 0, 0.32, C.white); K.vending(34.75, 5.2, 'e', '#ff4f4f'); for (const [x, z] of [[41.4, 4.0], [38.6, 4.0], [45.5, 4.2]]) pot(x, z, 0.02);
    sign('3F おんがくしつ\u30002F ねこのまち しょうじ\u30001F うけつけ', [[41.9, 1.5, 9.0], [40.0, 1.5, 9.0], [40.0, 1.95, 9.0], [41.9, 1.95, 9.0]], { bg: '#2f3f6a', fg: '#ffffff', w: 768, h: 128, two: true }); cyl('metal', 40.05, 0, 9.0, 0.025, 1.95, C.steel, { seg: 6, col: false }); cyl('metal', 41.85, 0, 9.0, 0.025, 1.95, C.steel, { seg: 6, col: false });
    for (const y of [F2, F3, R]) for (const x of [36.6, 40, 43.4]) tube(x, y - 0.155, 6, 'x', 1.6);
    // 2かい じむしょ
    const pc = (x, z, y, d) => { bt('plain').box(x - 0.22, y + 0.1, z - 0.015, x + 0.22, y + 0.4, z + 0.015, { c: C.dark }); bt('glow').box(x - 0.2, y + 0.12, z + (d > 0 ? 0.015 : -0.02), x + 0.2, y + 0.38, z + (d > 0 ? 0.02 : -0.015), { c: rgb('#9fe0ff') }); bt('plain').box(x - 0.04, y, z - 0.05, x + 0.04, y + 0.12, z + 0.05, { c: C.dark }); bt('plain').box(x - 0.2, y, z + d * 0.18 - 0.06, x + 0.2, y + 0.02, z + d * 0.18 + 0.06, { c: C.white }); };
    for (const x of [36.5, 40.4]) { table(x, 4.7, x + 2.4, 6.1, F2, 0.68, C.white, { lc: C.gray }); for (const q of [0.6, 1.8]) { pc(x + q, 5.2, F2 + 0.68, -1); pc(x + q, 5.6, F2 + 0.68, 1); chair(x + q, 4.35, F2, 's', C.blue); chair(x + q, 6.45, F2, 'n', C.blue); } bt('plain').box(x + 1.05, F2 + 0.68, 5.0, x + 1.35, F2 + 0.8, 5.25, { c: C.white }); }
    P.keyboard = { x: 41.0, y: F2 + 0.68, z: 5.8 };
    shelf(ix0, 3.7, ix0 + 0.4, 6.9, F2, 1.8, 'z', 1, { c: C.gray, back: C.gray, n: 4 }); box('plain', ix0 + 0.02, F2, 7.3, ix0 + 0.65, F2 + 0.95, 8.1, C.white); bt('plain').box(ix0 + 0.05, F2 + 0.95, 7.35, ix0 + 0.6, F2 + 1.02, 8.05, { c: C.gray }); P.paper = { x: ix0 + 1.05, y: F2, z: 7.7 }; for (let i = 0; i < 6; i++) sph('plain', ix0 + 0.95 + K.R() * 0.3, F2 + 0.05, 7.5 + K.R() * 0.5, 0.06, 0.055, 0.06, C.white);
    table(43.7, 5.9, 44.4, 7.4, F2, 0.7, C.wood); box('plain', 43.9, F2 + 0.7, 6.1, 44.2, F2 + 0.8, 6.5, C.white, NC); P.kacho = { x: 45.0, y: F2 + 0.02, z: 6.6, yaw: -Math.PI / 2 };
    picture([[ix1 - 0.01, F2 + 0.9, 3.9], [ix1 - 0.01, F2 + 0.9, 5.5], [ix1 - 0.01, F2 + 1.9, 5.5], [ix1 - 0.01, F2 + 1.9, 3.9]], 256, 160, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8b0c0'; g.lineWidth = 8; g.strokeRect(0, 0, w, h); g.strokeStyle = '#2f80f0'; g.lineWidth = 5; g.beginPath(); g.moveTo(24, 120); g.lineTo(80, 96); g.lineTo(130, 104); g.lineTo(190, 50); g.lineTo(230, 34); g.stroke(); g.fillStyle = '#f03a2e'; g.font = '700 26px sans-serif'; g.fillText('ねこの手 大ぼしゅう', 14, 36); });
    // 3かい おんがくしつ
    const px = 40.2, pz = 4.6, K0 = F3 + 0.6; box('glossy', px, F3 + 0.55, pz, px + 1.6, F3 + 0.95, pz + 1.5, C.dark); bt('glossy').box(px, F3 + 0.45, pz + 1.5, px + 1.6, K0 - 0.02, pz + 1.78, { c: C.dark }); for (const [x, z] of [[px + 0.1, pz + 0.12], [px + 1.5, pz + 0.12], [px + 0.1, pz + 1.65], [px + 1.5, pz + 1.65]]) cyl('glossy', x, F3, z, 0.05, 0.55, C.dark, { seg: 8, col: false });
    for (let i = 0; i < 14; i++) { const x = px + 0.06 + i * 0.106; bt('plain').box(x, K0 - 0.03, pz + 1.5, x + 0.1, K0, pz + 1.76, { c: C.white }); if (![2, 6, 9, 13].includes(i)) bt('plain').box(x + 0.07, K0, pz + 1.5, x + 0.136, K0 + 0.012, pz + 1.65, { c: C.dark }); } col.box(px, F3 + 0.45, pz + 1.5, px + 1.6, K0, pz + 1.78);
    box('plain', px + 0.45, F3, pz + 2.05, px + 1.15, F3 + 0.4, pz + 2.4, C.dark); info.piano = { x0: px + 0.06, z0: pz + 1.42, x1: px + 1.56, z1: pz + 1.84, y: K0, n: 14 }; P.piano = { x: px + 0.8, y: K0, z: pz + 1.64 };
    const drum = (x, z, y, r, h, cc) => { cyl('glossy', x, y, z, r, h, cc, { seg: 18 }); cyl('plain', x, y + h, z, r * 0.96, 0.012, C.white, { seg: 18, col: false }); }; drum(36.4, 5.2, F3, 0.3, 0.42, C.red); drum(37.1, 4.9, F3 + 0.25, 0.2, 0.2, C.red); drum(35.8, 4.8, F3 + 0.2, 0.2, 0.25, C.red); for (const [x, z] of [[36.0, 4.3], [37.2, 4.4]]) { cyl('metal', x, F3, z, 0.012, 0.95, C.steel, { seg: 6, col: false }); cyl('metal', x, F3 + 0.95, z, 0.24, 0.012, C.yellow, { seg: 18, col: false }); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) chair(43.4 + i * 0.75, 6.4 + j * 0.9, F3, 'n', [C.red, C.yellow, C.green][i]); box('planks', 34.4, F3, 7.7, 35.2, F3 + 0.8, 8.4, C.wood); for (let i = 0; i < 8; i++) K.box('metal', 34.42 + i * 0.095, F3 + 0.8, 7.75 + i * 0.02, 34.5 + i * 0.095, F3 + 0.82, 8.35 - i * 0.02, BOOK[i], NC);
    // おくじょう
    const p = 0.16, t = 0.14; box('concrete', b.x0, R, b.z0, b.x1, R + p + 0.1, b.z0 + t); box('concrete', b.x0, R, b.z1 - t, b.x1, R + p + 0.1, b.z1); box('concrete', b.x0, R, b.z0 + t, b.x0 + t, R + p + 0.1, b.z1 - t); box('concrete', b.x1 - t, R, b.z0 + t, b.x1, R + p + 0.1, b.z1 - t);
    shell({ x0: 35.0, x1: 40.4, z0: 9.6, z1: 11 }, { y0: R, h: R + 2.1, k: 'stucco', c, inC: C.white, holes: { e: [[9.85, 10.75, R, R + 1.8]] } }); box('concrete', 34.9, R + 2.1, 9.5, 40.6, R + 2.22, 11.02, C.white);
    for (const [x0, z0, x1, z1] of [[34.6, 4.2, 37.6, 4.9], [34.6, 6.0, 35.3, 8.6]]) { box('planks', x0, R, z0, x1, R + 0.32, z1, C.wood); for (let i = 0; i < 9; i++) { const x = x0 + 0.15 + K.R() * (x1 - x0 - 0.3), z = z0 + 0.15 + K.R() * (z1 - z0 - 0.3); card(x, R + 0.52, z, 0.42, rgb('#58c048')); sph('plain', x, R + 0.62, z, 0.05, 0.05, 0.05, BOOK[(i * 3) % 5]); } }
    K.bench(39.6, 7.6, 'x', R); cyl('metal', 44.6, R, 5.2, 0.75, 1.5, C.steel, { seg: 16 }); K.acUnit(42.4, 8.3, R); wireBar([38.4, R + 1.5, 6.4], [42.6, R + 1.5, 6.4], 0.01, C.steel); for (const x of [38.4, 42.6]) cyl('metal', x, R, 6.4, 0.025, 1.5, C.steel, { seg: 6 }); for (let i = 0; i < 3; i++) bt('plain').quad([38.9 + i * 1.2, R + 0.75, 6.4], [39.8 + i * 1.2, R + 0.75, 6.4], [39.8 + i * 1.2, R + 1.49, 6.4], [38.9 + i * 1.2, R + 1.49, 6.4], { tu: 5, c: [C.white, rgb('#8fd8ff'), rgb('#ffe08a')][i], two: true });
    P.biruTop = { x: 40, y: R + 0.26, z: b.z0 + 0.07 };
    room('biru1', ix0, iz0, ix1, iz1, -0.1, 2.7, 40, 2.3, 6); room('biru2', ix0, iz0, ix1, iz1, 2.7, 5.55, 40, 5.1, 6, { cool: 1 }); room('biru3', ix0, iz0, ix1, iz1, 5.55, 8.4, 40, 7.9, 6); room('biruP', 35.1, 9.7, 40.3, 10.9, 8.4, 10.6, 38, 10, 10.4, { dim: 0.8 });
  };

  // ================================================================
  // いえの がわ（どだい・かべ・とびら・まど・ゆか・てんじょう・やね）。なかみは よびだしがわで おく
  // o: { F, H, h, floors, wall, wallMat, inC, floorK, floorC, door: { side, u0, u1, c, mat }, wins: [[side, u0, u1, y0, y1]], roof, roofTint, ridge, pitch, over }
  // ================================================================
  const sofa2 = (x0, z0, x1, z1, y, c) => { box('plain', x0, y, z0, x1, y + 0.36, z1, c); box('plain', x0, y + 0.36, z0, x1, y + 0.78, z0 + 0.2, c); box('plain', x0, y + 0.36, z0 + 0.2, x0 + 0.16, y + 0.52, z1, c); box('plain', x1 - 0.16, y + 0.36, z0 + 0.2, x1, y + 0.52, z1, c); };
  kit.homeShell = (b, o) => {
    const F = o.F ?? 0.35, H = o.H ?? 2.75, h = o.h, wm = o.wallMat || 'stucco', tint = rgb(o.wall), lin = o.inC || C.cream, d = o.door;
    bt('concrete').box(b.x0 - 0.03, 0, b.z0 - 0.03, b.x1 + 0.03, F - 0.03, b.z1 + 0.03, { tu: 2, skip: 'y-' });
    const holes = { n: [], s: [], e: [], w: [] }; holes[d.side].push([d.u0, d.u1, F, 2.3]); for (const [s, u0, u1, y0, y1] of o.wins) holes[s].push([u0, u1, y0, y1]);
    shell(b, { h, k: wm, c: tint, inC: lin, holes });
    for (const [s, u0, u1, y0, y1] of o.wins) { const ax = s === 'n' || s === 's' ? 'x' : 'z', p = s === 'n' ? b.z0 + 0.08 : s === 's' ? b.z1 - 0.08 : s === 'w' ? b.x0 + 0.08 : b.x1 - 0.08; win(ax, p, u0, u1, y0, y1, s === 's' || s === 'e' ? 1 : -1, { c: o.winC || C.white }); }
    const face = d.side === 's' ? b.z1 : d.side === 'n' ? b.z0 : d.side === 'e' ? b.x1 : b.x0, m = (d.u0 + d.u1) / 2, ox = d.side === 'e' ? 1 : d.side === 'w' ? -1 : 0, oz = d.side === 's' ? 1 : d.side === 'n' ? -1 : 0;
    entry(d.side, face, d.u0, d.u1, F, 2.3, { gy: 0.18, mw: 0.34, frame: d.frame || C.white, swing: { hinge: 0, deg: 110, c: rgb(d.c || '#8a5a30') }, bg: d.bg || '#fff6d8', fg: d.fg || '#5a3a1a', mat: rgb(d.mat || '#2f8a5a') });
    const step = (w, y0, y1, dp) => { if (ox) box('concrete', ox > 0 ? face : face - dp, y0, m - w, ox > 0 ? face + dp : face, y1, m + w); else box('concrete', m - w, y0, oz > 0 ? face : face - dp, m + w, y1, oz > 0 ? face + dp : face); };
    step(0.95, 0, 0.18, 0.95); step(0.95, 0.18, F, 0.34); lantern2(ox ? face + ox * 0.1 : m + 0.75, 2.05, oz ? face + oz * 0.1 : m + 0.75);
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T;
    box('plain', ix0, 0.2, iz0, ix1, F - 0.02, iz1, C.woodDark); flat(o.floorK || 'planks', ix0, iz0, ix1, iz1, F, o.floorC || C.woodLight); col.box(ix0, 0.2, iz0, ix1, F, iz1);
    box('plain', ix0, H, iz0, ix1, H + 0.2, iz1, o.ceilC || C.white);
    if ((o.floors || 1) > 1) for (const s of ['s', 'n', 'e', 'w']) K.windowsRow(b, s, F + 2.6 + 0.95, { lit: 0.5, hood: K.DR.mul(tint, 0.72), rail: true });
    const r = K.gable(b.x0, b.z0, b.x1, b.z1, h, { mat: o.roof || 'kawara', ridge: o.ridge, over: o.over ?? 0.45, pitch: o.pitch ?? 0.38, tint: o.roofTint ? rgb(o.roofTint) : null, wallMat: wm, wallTint: tint });
    return { F, H, ix0, ix1, iz0, iz1, ...r };
  };

  // ================================================================
  // ベーカリー こむぎ（オーブンの まえが あたたかい）
  // ================================================================
  kit.bakery = (b) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, BR = ['#c98a4a', '#e0a862', '#b8703a', '#f0c88a', '#a8602c'].map((c) => rgb(c));
    flat('tile', ix0, iz0, ix1, iz1, 0.02, rgb('#fff6e4')); box('plain', ix0, 3.1, iz0, ix1, 3.3, iz1, C.white); win('x', b.z1 - 0.08, 4.0, 8.5, 0.5, 2.3, 1, { c: C.white });
    lamp(5.6, 2.5, -7.4, 3.1, rgb('#ffb060'), 0.24); lamp(8.6, 2.5, -7.0, 3.1, rgb('#ffb060'), 0.24);
    // オーブン
    box('metal', 3.7, 0, -11.3, 6.2, 1.95, -10.25, rgb('#4a4a52')); bt('glow').box(4.2, 0.75, -10.26, 5.7, 1.35, -10.24, { c: rgb('#ff9a3a') }); bt('metal').box(4.1, 0.6, -10.2, 5.8, 0.66, -10.14, { c: C.steel }); bt('plain').box(3.7, 1.95, -11.3, 6.2, 2.3, -10.5, { c: rgb('#8a8a90') });
    for (let i = 0; i < 4; i++) sph('glow', 4.95 + (i - 1.5) * 0.3, 2.45 + i * 0.12, -10.7, 0.1 - i * 0.015, 0.08, 0.1 - i * 0.015, C.white);
    P.oven = { x: 4.95, y: 0.02, z: -9.55 };
    // こなの ふくろ
    sph('plain', 6.9, 0.3, -10.85, 0.5, 0.3, 0.38, rgb('#f4eee0')); sph('plain', 6.95, 0.78, -10.9, 0.44, 0.24, 0.32, rgb('#efe6d2')); bt('plain').box(6.6, 0.95, -11.0, 7.3, 1.0, -10.8, { c: rgb('#c8a060') }); col.box(6.4, 0, -11.25, 7.45, 1.0, -10.45);
    P.flour = { x: 6.95, y: 0.02, z: -9.85 };
    // カウンター と レジ
    box('planks', 7.8, 0, -10.6, 10.3, 0.95, -9.9, rgb('#d2622a')); box('planks', 7.75, 0.95, -10.65, 10.35, 1.0, -9.85, C.woodLight); box('glossy', 9.6, 1.0, -10.5, 10.1, 1.3, -10.0, C.dark, NC);
    for (let i = 0; i < 5; i++) sph('glossy', 8.05 + i * 0.3, 1.06, -10.2, 0.11, 0.07, 0.09, BR[i % 5]);
    shelf(7.8, iz0, 10.3, iz0 + 0.3, 1.66, 1.0, 'x', 1, { box: true, n: 3, c: C.woodLight });
    P.pan = { x: 9.0, y: 0.02, z: -11.0, yaw: 0 };
    // パンの たな（しま）
    table(4.4, -8.5, 7.4, -7.2, 0.02, 0.8, C.woodLight); for (let r = 0; r < 3; r++) { bt('plain').box(4.55, 0.8, -8.4 + r * 0.42, 7.25, 0.83, -8.1 + r * 0.42, { c: rgb('#e8d8b8') }); for (let i = 0; i < 7; i++) sph('glossy', 4.75 + i * 0.37, 0.9, -8.25 + r * 0.42, 0.14, 0.085, 0.11, BR[(i + r) % 5]); }
    sign('きょうの パン　メロンパン・クロワッサン', [[5.9 - 1.2, 1.05, -7.1], [5.9 + 1.2, 1.05, -7.1], [5.9 + 1.2, 1.3, -7.1], [5.9 - 1.2, 1.3, -7.1]], { bg: '#fffbe8', fg: '#d2622a', w: 512, h: 56 });
    P.breadShelf = { x: 5.9, y: 0.02, z: -6.5 };
    shelf(ix0, -10.1, ix0 + 0.36, -5.4, 0.02, 2.0, 'z', 1, { box: true, n: 4, c: C.woodLight });
    // まどぎわの テーブル
    rtable(4.8, -5.2, 0.02); chair(4.8, -4.5, 0.02, 's'); chair(4.8, -5.9, 0.02, 'n'); pot(ix1 - 0.3, -6.2, 0.02, C.red); pot(ix1 - 0.3, -9.2, 0.02);
    picture([[ix1 - 0.012, 1.2, -8.6], [ix1 - 0.012, 1.2, -7.2], [ix1 - 0.012, 2.2, -7.2], [ix1 - 0.012, 2.2, -8.6]], 256, 180, (g, w, h) => { g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d2622a'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff'; g.font = '900 24px sans-serif'; g.textAlign = 'center'; g.fillText('こむぎの パン', w / 2, 29); for (let i = 0; i < 6; i++) { g.fillStyle = ['#c98a4a', '#e0a862', '#b8703a'][i % 3]; g.beginPath(); g.ellipse(45 + (i % 3) * 82, 80 + Math.floor(i / 3) * 60, 32, 20, 0, 0, 7); g.fill(); } });
    room('bakery', ix0, iz0, ix1, iz1, -0.1, 3.1, 7.0, 2.4, -7.6, { warm: 1 });
  };

  // ================================================================
  // 中華そば 一番（すんどうの ゆげ・でまえの おかもち）
  // ================================================================
  kit.ramen = (b) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T;
    flat('planks', ix0, iz0, ix1, iz1, 0.02, rgb('#c8a060')); box('planks', ix0, 3.0, iz0, ix1, 3.3, iz1, C.woodDark); win('x', b.z0 + 0.08, -34, -30.5, 0.5, 2.3, -1, { c: C.woodDark });
    // カウンター と いす
    box('boards', -34.1, 0, 7.3, -29.5, 0.95, 7.9, rgb('#8a3a2a')); box('planks', -34.15, 0.95, 7.25, -29.45, 1.0, 7.95, C.woodLight);
    for (let i = 0; i < 4; i++) stool(-33.6 + i * 1.15, 6.6, 0.02, 0.6, C.red);
    for (const [x, c, r] of [[-33.0, '#2a2a2a', 0.04], [-32.85, '#e0302a', 0.035], [-31.0, '#2a2a2a', 0.04], [-30.85, '#e0302a', 0.035]]) cyl('glossy', x, 1.0, 7.5, r, 0.12, rgb(c), { seg: 8, col: false });
    for (const x of [-33.4, -31.6]) { cyl('plain', x, 1.0, 7.65, 0.1, 0.03, C.white, { seg: 12, col: false }); for (let i = 0; i < 5; i++) bt('plain').box(x - 0.012, 1.03 + i * 0.001, 7.6 - 0.1 + i * 0.05, x + 0.012, 1.2, 7.62 - 0.1 + i * 0.05, { c: rgb('#f0d8a0') }); }
    P.counterUnder = { x: -32.4, y: 0.02, z: 6.9 };
    // だいどころ：すんどう・コンロ・れいぞうこ・たな
    box('metal', -34.2, 0, 9.3, -32.6, 0.85, 10.7, rgb('#3a3a40')); cyl('metal', -33.4, 0.85, 10.0, 0.42, 0.6, C.steel, { seg: 18 }); cyl('metal', -33.4, 1.45, 10.0, 0.44, 0.04, rgb('#9a9aa0'), { seg: 18, col: false });
    for (let i = 0; i < 5; i++) sph('glow', -33.4 + Math.sin(i * 2.1) * 0.18, 1.6 + i * 0.22, 10.0 + Math.cos(i * 1.7) * 0.15, 0.17 - i * 0.02, 0.11, 0.17 - i * 0.02, C.white);
    bt('glow').box(-34.0, 0.86, 9.5, -32.8, 0.87, 9.6, { c: rgb('#ff8a3a') }); cyl('metal', -32.9, 0.85, 9.55, 0.22, 0.12, C.dark, { seg: 14, col: false });
    P.pot = { x: -33.4, y: 0.02, z: 8.55 };
    box('glossy', -29.4, 0, 9.9, ix1, 1.85, iz1, rgb('#e8eef4')); bt('metal').box(-29.42, 0.9, 9.95, -29.4, 0.93, 10.6, { c: C.steel });
    box('planks', -32.4, 1.5, iz1 - 0.3, -29.6, 1.55, iz1, C.wood); for (let i = 0; i < 5; i++) cyl('plain', -32.1 + i * 0.55, 1.55, iz1 - 0.15, 0.13, 0.09, i % 2 ? C.white : rgb('#e8e0c0'), { rt: 1.3, seg: 12, col: false });
    box('planks', -32.4, 2.0, iz1 - 0.3, -29.6, 2.05, iz1, C.wood); for (let i = 0; i < 6; i++) cyl('glossy', -32.2 + i * 0.5, 2.05, iz1 - 0.15, 0.06, 0.18, BOOK[(i * 3) % 10], { seg: 8, col: false });
    // でまえの おかもち
    box('metal', ix1 - 0.5, 0, 9.0, ix1 - 0.05, 0.5, 9.5, rgb('#3a2a20')); bt('metal').box(ix1 - 0.3, 0.5, 9.22, ix1 - 0.25, 0.7, 9.28, { c: C.steel }); bt('metal').box(ix1 - 0.3, 0.68, 9.0, ix1 - 0.25, 0.72, 9.5, { c: C.steel });
    P.okamochi = { x: ix1 - 0.3, y: 0.02, z: 8.5 };
    // テーブルせき・テレビ・あかり
    table(-33.9, 4.3, -32.8, 5.1, 0.02, 0.66, C.wood); chair(-33.35, 5.55, 0.02, 'n'); chair(-33.35, 3.85, 0.02, 's');
    box('glossy', ix0, 2.1, 5.6, ix0 + 0.1, 2.65, 6.5, C.dark, NC); bt('glow').box(ix0 + 0.1, 2.15, 5.65, ix0 + 0.11, 2.6, 6.45, { c: rgb('#8fd8ff') });
    lamp(-33.2, 2.3, 6.9, 3.0, C.red, 0.2); lamp(-30.4, 2.3, 6.9, 3.0, C.red, 0.2); lamp(-31.5, 2.4, 9.8, 3.0, C.white, 0.2);
    picture([[-32.6, 1.3, iz1 - 0.012], [-30.0, 1.3, iz1 - 0.012], [-30.0, 2.0, iz1 - 0.012], [-32.6, 2.0, iz1 - 0.012]].map((p, i, a) => a[[1, 0, 3, 2][i]]), 384, 100, (g, w, h) => { g.fillStyle = '#fff2a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8261a'; g.font = '900 30px sans-serif'; g.textAlign = 'center'; g.fillText('しょうゆ ７００　みそ ８００', w / 2, 40); g.fillText('チャーシューめん ９５０', w / 2, 82); });
    P.ramen = { x: -31.8, y: 0.02, z: 8.6, yaw: Math.PI };
    room('ramen', ix0, iz0, ix1, iz1, -0.1, 3.0, -31.6, 2.3, 7.4, { warm: 1 });
  };

  // ================================================================
  // コインランドリー（かんそうきの うえが あたたかい）
  // ================================================================
  kit.laundry = (b) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T;
    flat('tile', ix0, iz0, ix1, iz1, 0.02, rgb('#eef6ff')); box('plain', ix0, 2.9, iz0, ix1, 3.1, iz1, C.white); tube(34.3, 2.88, -7.4, 'x', 1.4); tube(36.9, 2.88, -7.4, 'x', 1.4); win('x', b.z1 - 0.08, 33.0, 36.5, 0.5, 2.3, 1, { c: C.white });
    // せんたくき（にしの かべ）
    for (let i = 0; i < 4; i++) { const z = -10.4 + i * 0.95; box('glossy', ix0, 0, z - 0.42, ix0 + 0.65, 0.9, z + 0.42, C.white); hcyl('glossy', ix0 + 0.67, 0.48, z, 0.27, 0.03, 'x', C.dark, { seg: 18 }); hcyl('glass', ix0 + 0.7, 0.48, z, 0.21, 0.02, 'x', undefined, { seg: 18 }); bt('plain').box(ix0 + 0.65, 0.8, z - 0.3, ix0 + 0.66, 0.86, z + 0.3, { c: rgb('#8fd8ff') }); bt('glow').box(ix0 + 0.65, 0.81, z + 0.18, ix0 + 0.66, 0.85, z + 0.26, { c: i % 2 ? rgb('#2fe07a') : C.red }); }
    P.washer = { x: ix0 + 1.25, y: 0.02, z: -9.0 };
    // かんそうき（きたの かべ）。うえに のれる
    box('glossy', 33.0, 0, iz0, 36.8, 1.85, iz0 + 0.78, rgb('#dde6ee')); for (const x of [33.65, 34.9, 36.15]) for (const y of [0.5, 1.4]) { hcyl('glossy', x, y, iz0 + 0.8, 0.31, 0.03, 'z', C.dark, { seg: 18 }); hcyl('glass', x, y, iz0 + 0.83, 0.24, 0.02, 'z', undefined, { seg: 18 }); }
    P.dryerTop = { x: 34.9, y: 1.85, z: iz0 + 0.39 };
    // のぼる みち：いす → おりたたみの つくえ → かご
    table(37.0, iz0, 38.3, iz0 + 0.78, 0.02, 0.78, C.white, { lc: C.gray }); box('plain', 37.3, 0.8, iz0 + 0.05, 38.1, 1.3, iz0 + 0.65, rgb('#f0b060')); bt('plain').box(37.35, 1.3, iz0 + 0.1, 38.05, 1.36, iz0 + 0.6, { c: rgb('#8fd8ff') });
    chair(37.65, -10.05, 0.02, 's', C.white, 0.42);
    K.bench(35.0, -7.2, 'x'); K.vending(37.95, -5.0, 'w', '#19a8e0');
    // わすれものの かご
    box('plain', 33.0, 0, -5.1, 33.9, 0.42, -4.3, rgb('#d8c8a0')); for (const [x, z, c] of [[33.2, -4.9, '#e8604a'], [33.6, -4.6, '#2f80f0'], [33.45, -4.95, '#ffd028']]) bt('plain').box(x - 0.1, 0.42, z - 0.07, x + 0.1, 0.5, z + 0.07, { c: rgb(c) });
    P.lostSock = { x: 33.45, y: 0.02, z: -5.75 };
    sign('ごりようあんない　せんたく ３００えん　かんそう １０ぷん １００えん', [[ix1 - 0.012, 1.5, -10.2], [ix1 - 0.012, 1.5, -8.0], [ix1 - 0.012, 1.95, -8.0], [ix1 - 0.012, 1.95, -10.2]], { bg: '#ffffff', fg: '#19a8e0', w: 768, h: 96 });
    room('laundry', ix0, iz0, ix1, iz1, -0.1, 2.9, 35.5, 2.3, -7.4, { cool: 1 });
  };

  // ================================================================
  // ミツじいさんの いえ（しょうぎ・ひばち・きんぎょばち・ラジオ）
  // ================================================================
  kit.mitsuHouse = (b) => {
    const S = kit.homeShell(b, { F: 0.35, H: 2.75, h: 5.55, floors: 2, wall: '#bfeaff', inC: rgb('#f4ecd8'), floorK: 'tatami', door: { side: 's', u0: 11.8, u1: 12.8, c: '#6a4a30', mat: '#3a6a9a' }, wins: [['s', 7.0, 10.0, 1.0, 2.3], ['w', -41.5, -38.5, 1.1, 2.3], ['e', -40.5, -38.0, 1.1, 2.3]], roof: 'slate', roofTint: '#3a78e0', ridge: 'x', pitch: 0.36 });
    const { F, H, ix0, ix1, iz0, iz1 } = S;
    // しょうぎばん
    box('planks', 9.6, F, -39.4, 10.4, F + 0.3, -38.6, rgb('#5a3a20'));
    picture([[9.65, F + 0.305, -38.65], [10.35, F + 0.305, -38.65], [10.35, F + 0.305, -39.35], [9.65, F + 0.305, -39.35]], 128, 128, (g, w, h) => { g.fillStyle = '#f0d8a0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a3a20'; g.lineWidth = 2; for (let i = 0; i <= 9; i++) { const t = 8 + (i * (w - 16)) / 9; g.beginPath(); g.moveTo(t, 8); g.lineTo(t, h - 8); g.moveTo(8, t); g.lineTo(w - 8, t); g.stroke(); } });
    for (const [a, d] of [[0, 2], [1, 2], [3, 1], [5, 5], [6, 7], [7, 6], [4, 4], [2, 6]]) bt('plain').box(9.68 + a * 0.077, F + 0.305, -39.32 + d * 0.077, 9.72 + a * 0.077, F + 0.33, -39.27 + d * 0.077, { c: rgb('#f4e4b8') });
    cushion(10.0, -40.0, F, rgb('#2f5a8a'), 0.3); cushion(10.0, -37.95, F, rgb('#8a2f2f'), 0.3);
    P.koma = { x: 10.0, y: F, z: -37.9 }; P.mitsu = { x: 10.0, y: F, z: -40.05, yaw: 0 };
    // ひばち
    cyl('plain', 12.6, F, -40.2, 0.34, 0.42, rgb('#4a5a6a'), { rt: 1.1, seg: 16 }); cyl('glow', 12.6, F + 0.42, -40.2, 0.26, 0.03, rgb('#ff7a2a'), { seg: 16, col: false }); cyl('metal', 12.6, F + 0.44, -40.2, 0.16, 0.14, rgb('#6a6a70'), { seg: 12, col: false }); sph('glow', 12.6, F + 0.75, -40.2, 0.05, 0.08, 0.05, C.white);
    P.hibachi = { x: 12.6, y: F, z: -39.35 };
    // きんぎょばち
    box('planks', 7.0, F, -42.6, 7.8, F + 0.7, -41.9, C.wood); sph('water', 7.4, F + 0.92, -42.25, 0.22, 0.18, 0.22); sph('glass', 7.4, F + 0.95, -42.25, 0.27, 0.25, 0.27); for (const [a, d] of [[0.06, 0.03], [-0.07, -0.05]]) sph('glossy', 7.4 + a, F + 0.92, -42.25 + d, 0.045, 0.03, 0.025, C.red);
    P.kingyo = { x: 7.4, y: F, z: -41.25 };
    // ぼんさいの たな（みなみの まどぎわ）
    box('planks', 7.0, F, iz1 - 0.5, 9.9, F + 0.5, iz1 - 0.05, C.wood); for (const x of [7.5, 8.45, 9.4]) K.pot(x, iz1 - 0.28, F + 0.5);
    // たんす と ラジオ
    box('planks', ix1 - 0.6, F, -42.6, ix1, F + 1.1, -41.0, rgb('#a8602c')); for (let i = 0; i < 3; i++) bt('metal').box(ix1 - 0.61, F + 0.2 + i * 0.3, -41.9, ix1 - 0.6, F + 0.24 + i * 0.3, -41.7, { c: C.dark });
    box('glossy', ix1 - 0.5, F + 1.1, -42.0, ix1 - 0.1, F + 1.4, -41.6, rgb('#6a4a3a'), NC); bt('glow').box(ix1 - 0.51, F + 1.2, -41.95, ix1 - 0.5, F + 1.3, -41.65, { c: C.yellow }); cyl('metal', ix1 - 0.2, F + 1.4, -41.9, 0.01, 0.35, C.steel, { seg: 5, col: false });
    P.radio = { x: ix1 - 1.1, y: F, z: -41.8 };
    // ふとん・かけじく・あかり
    hcyl('cloth', ix0 + 0.5, F + 0.25, -36.6, 0.25, 1.2, 'z', rgb('#5a7ab0'), { seg: 12 }); col.box(ix0 + 0.2, F, -37.2, ix0 + 0.8, F + 0.5, -36.0);
    picture([[11.4, F + 0.9, iz0 + 0.012], [12.0, F + 0.9, iz0 + 0.012], [12.0, F + 2.2, iz0 + 0.012], [11.4, F + 2.2, iz0 + 0.012]], 128, 280, (g, W, Q) => { g.fillStyle = '#8a6a4a'; g.fillRect(0, 0, W, Q); g.fillStyle = '#fffbe8'; g.fillRect(14, 30, W - 28, Q - 60); g.fillStyle = '#2b2c2e'; g.font = '900 70px serif'; g.textAlign = 'center'; g.fillText('寿', W / 2, 130); g.font = '900 30px serif'; g.fillText('ミツ', W / 2, 220); });
    lamp(10.0, F + 2.0, -39.0, H, rgb('#fff0c0'), 0.3);
    room('mitsu', ix0, iz0, ix1, iz1, 0.3, H, 10, 2.3, -39.5, { warm: 1 });
    return S;
  };

  // ================================================================
  // ミユさんの いえ（あかちゃんの ベビーベッド・ガラガラ・せんたくものの やま）
  // ================================================================
  kit.miyuHouse = (b) => {
    const S = kit.homeShell(b, { F: 0.35, H: 2.75, h: 5.55, floors: 2, wall: '#ffd2e0', inC: rgb('#fff6ea'), floorC: C.woodLight, door: { side: 'e', u0: 34.5, u1: 35.5, c: '#ffffff', mat: '#c05aa0' }, wins: [['e', 31.4, 33.4, 1.1, 2.3], ['e', 36.6, 38.6, 1.1, 2.3], ['s', -10.5, -8.0, 1.1, 2.3], ['n', -10.5, -8.0, 1.1, 2.3]], roof: 'slate', roofTint: '#c05aa0', ridge: 'z', pitch: 0.36 });
    const { F, H, ix0, ix1, iz0, iz1 } = S;
    flat('plain', -10.8, 32.4, -7.2, 35.2, F + 0.008, rgb('#ffd8c8'));
    // ベビーベッド
    const cx0 = -11.0, cx1 = -9.6, cz0 = 31.0, cz1 = 32.0, W = C.white;
    box('planks', cx0, F, cz0, cx1, F + 0.5, cz1, W); bt('cloth').box(cx0 + 0.03, F + 0.5, cz0 + 0.03, cx1 - 0.03, F + 0.58, cz1 - 0.03, { c: rgb('#fff6c8'), tu: 0.8 });
    for (const [x0, z0, x1, z1] of [[cx0, cz0, cx1, cz0 + 0.03], [cx0, cz1 - 0.03, cx1, cz1], [cx0, cz0, cx0 + 0.03, cz1], [cx1 - 0.03, cz0, cx1, cz1]]) { bt('plain').box(x0, F + 1.1, z0, x1, F + 1.15, z1, { c: W }); const ax = x1 - x0 > z1 - z0; for (let u = 0.08; u < (ax ? x1 - x0 : z1 - z0); u += 0.14) bt('plain').box(ax ? x0 + u : x0, F + 0.5, ax ? z0 : z0 + u, ax ? x0 + u + 0.02 : x1, F + 1.1, ax ? z1 : z0 + u + 0.02, { c: W }); }
    col.box(cx0, F, cz0, cx1, F + 1.15, cz1, { nocam: true });
    sph('plain', -10.6, F + 0.68, 31.5, 0.12, 0.11, 0.12, rgb('#f6d8ba')); sph('cloth', -10.25, F + 0.64, 31.5, 0.22, 0.1, 0.15, rgb('#ffb8c8')); sph('plain', -10.6, F + 0.78, 31.5, 0.08, 0.03, 0.08, rgb('#5a3a24'));
    P.crib = { x: -10.3, y: F, z: 32.7 }; P.miyu = { x: -9.0, y: F, z: 31.55, yaw: -Math.PI / 2 };
    // ガラガラ と つみき
    sph('glossy', -8.4, F + 0.07, 33.6, 0.075, 0.065, 0.075, C.yellow); bt('glossy').box(-8.4, F + 0.01, 33.65, -8.1, F + 0.04, 33.68, { c: rgb('#ff8fae') });
    for (const [x, z, c] of [[-7.9, 34.3, '#2f80f0'], [-7.6, 34.5, '#ff5a4a'], [-7.75, 34.4, '#2fb060']]) K.box('glossy', x - 0.08, F + (c === '#2fb060' ? 0.16 : 0), z - 0.08, x + 0.08, F + (c === '#2fb060' ? 0.32 : 0.16), z + 0.08, rgb(c), NC);
    P.rattle = { x: -8.4, y: F, z: 33.6 };
    // ソファ・テーブル・ほにゅうびん
    sofa2(-8.7, 36.2, -6.6, 37.0, F, rgb('#8fc8a0')); cushion(-7.0, 36.6, F + 0.36, rgb('#ffd028'), 0.18); table(-8.6, 35.0, -7.2, 35.6, F, 0.34, C.wood);
    cyl('glass', -7.9, F + 0.34, 35.3, 0.045, 0.16, undefined, { seg: 10, col: false }); cyl('glossy', -7.9, F + 0.5, 35.3, 0.03, 0.05, rgb('#ffd8a0'), { seg: 8, col: false });
    // せんたくものの やま
    cyl('plain', -6.3, F, 38.3, 0.4, 0.35, rgb('#f0e0b0'), { rt: 1.15, seg: 14 }); sph('plain', -6.3, F + 0.42, 38.3, 0.44, 0.2, 0.44, C.white); for (const [a, d, c] of [[0.15, -0.1, '#8fd8ff'], [-0.18, 0.08, '#ffb8c8'], [0.02, 0.2, '#ffe08a']]) sph('plain', -6.3 + a, F + 0.52, 38.3 + d, 0.2, 0.1, 0.2, rgb(c)); col.box(-6.72, F + 0.35, 37.9, -5.88, F + 0.58, 38.7);
    P.laundry = { x: -6.3, y: F, z: 37.4 };
    // だいどころ・ほんだな・あかり
    box('planks', -8.0, F, iz0, ix1, F + 0.85, iz0 + 0.6, rgb('#d8e8f0')); bt('metal').box(-8.02, F + 0.85, iz0, ix1 + 0.02, F + 0.89, iz0 + 0.62, { c: C.white }); cyl('metal', -6.8, F + 0.89, iz0 + 0.3, 0.14, 0.12, C.steel, { seg: 14, col: false }); box('glossy', ix1 - 0.65, F, iz0 + 0.7, ix1, F + 1.7, iz0 + 1.4, C.white);
    shelf(ix0, 35.8, ix0 + 0.3, 37.4, F, 1.2, 'z', 1, { c: C.woodLight }); K.box('glossy', ix0 + 0.35, F, 38.2, ix0 + 0.95, F + 0.45, 38.8, rgb('#ff8fae'));
    lamp(-8.5, F + 2.0, 34.5, H, rgb('#ffe0b0'), 0.26); lamp(-7.0, F + 2.0, 31.4, H, C.white, 0.18);
    picture([[ix0 + 0.012, F + 1.3, 34.2], [ix0 + 0.012, F + 1.3, 33.0], [ix0 + 0.012, F + 2.1, 33.0], [ix0 + 0.012, F + 2.1, 34.2]], 192, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd8c8'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#f6d8ba'; g.beginPath(); g.arc(96, 56, 26, 0, 7); g.fill(); g.fillStyle = '#ff8fae'; g.fillRect(70, 84, 52, 30); g.fillStyle = '#5a3a24'; g.font = '700 16px sans-serif'; g.textAlign = 'center'; g.fillText('はじめての おたんじょうび', 96, 122); });
    room('miyu', ix0, iz0, ix1, iz1, 0.3, H, -8.4, 2.3, 34.5);
    return S;
  };

  // ================================================================
  // ひかりまち：コンビニ ほしマート（P は まちの ざひょうの てん）
  // ================================================================
  kit.konbini = (b, P) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, W = C.white;
    flat('tile', ix0, iz0, ix1, iz1, 0.02, W); box('plain', ix0, 3.0, iz0, ix1, 3.2, iz1, W); for (const x of [10, 13, 16]) for (const z of [8.4, 11.6]) tube(x, 2.98, z, 'x', 1.5); win('x', b.z0 + 0.08, 8.9, 14.0, 0.5, 2.3, -1, { c: W });
    // レジカウンター と おでん
    box('glossy', 9.0, 0, 8.3, 12.6, 0.95, 9.1, rgb('#f4f4f0')); bt('plain').box(8.98, 0.95, 8.28, 12.62, 0.99, 9.12, { c: rgb('#d8dce0') }); box('glossy', 11.8, 0.99, 8.5, 12.4, 1.3, 8.9, C.dark, NC); bt('glow').box(11.85, 1.1, 8.48, 12.35, 1.28, 8.5, { c: rgb('#8fe0ff') });
    box('metal', 9.2, 0.99, 8.4, 10.3, 1.22, 9.0, C.steel); bt('plain').box(9.25, 1.22, 8.45, 10.25, 1.225, 8.95, { c: rgb('#e8c890') }); for (const [x, z, c] of [[9.4, 8.6, '#fff6e0'], [9.7, 8.8, '#d8b080'], [10.0, 8.6, '#f4e4c0'], [9.6, 8.55, '#8a5a3a']]) sph('glossy', x, 1.26, z, 0.08, 0.05, 0.08, rgb(c)); for (let i = 0; i < 3; i++) sph('glow', 9.75 + (i - 1) * 0.2, 1.45 + i * 0.15, 8.7, 0.1, 0.06, 0.1, W);
    sign('おでん', [[10.25, 0.6, 8.29], [9.25, 0.6, 8.29], [9.25, 0.85, 8.29], [10.25, 0.85, 8.29]], { bg: '#ff8a28', fg: '#ffffff', w: 256, h: 64 });
    P.oden = { x: 9.75, y: 0.02, z: 7.6 }; P.konbi = { x: 10.8, y: 0.02, z: 9.7, yaw: Math.PI };
    // たな（しま）・ざっし・れいぞうケース
    for (const z of [10.4, 12.0]) shelf(9.2, z, 13.6, z + 0.7, 0.02, 1.4, 'x', 0, { box: true, n: 3, c: W, back: W });
    shelf(ix0, 9.6, ix0 + 0.32, 13.0, 0.02, 1.3, 'z', 1, { n: 3, c: W, back: W }); P.magazine = { x: ix0 + 0.8, y: 0.02, z: 11.3 };
    box('glossy', ix1 - 0.75, 0, 9.6, ix1, 2.0, 13.2, W); for (let i = 0; i < 4; i++) { bt('glow').box(ix1 - 0.76, 0.3, 9.7 + i * 0.88, ix1 - 0.75, 1.9, 10.5 + i * 0.88, { c: rgb('#c8f0ff') }); for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) bt('glossy').box(ix1 - 0.7, 0.4 + k * 0.5, 9.78 + i * 0.88 + j * 0.17, ix1 - 0.6, 0.72 + k * 0.5, 9.9 + i * 0.88 + j * 0.17, { c: BOOK[(i + k + j * 3) % 10] }); }
    sign('のみもの', [[ix1 - 0.77, 2.1, 10.2], [ix1 - 0.77, 2.1, 12.6], [ix1 - 0.77, 2.5, 12.6], [ix1 - 0.77, 2.5, 10.2]], { bg: '#2fb060', fg: '#ffffff', w: 384, h: 72 });
    // ATM・コピーき
    box('glossy', 13.9, 0, iz1 - 0.6, 14.7, 1.3, iz1, rgb('#2f5fd0')); bt('glow').box(14.0, 0.9, iz1 - 0.61, 14.6, 1.2, iz1 - 0.6, { c: rgb('#aee8ff') }); box('glossy', 15.0, 0, iz1 - 0.7, 16.2, 1.0, iz1, rgb('#e8ecf0'));
    P.autoDoor = { x: 15.4, y: 0.02, z: b.z0 - 0.8 };
    room('konbini', ix0, iz0, ix1, iz1, -0.1, 3.0, 12.5, 2.6, 10.5, { cool: 1 });
  };

  // ================================================================
  // ひかりまち：ゲームセンター ピコ
  // ================================================================
  kit.arcade = (b, P) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, PK = rgb('#ff5fa0'), GOLD = rgb('#ffd04a');
    flat('plain', ix0, iz0, ix1, iz1, 0.02, rgb('#2a2846')); box('plain', ix0, 3.2, iz0, ix1, 3.4, iz1, rgb('#1a1a30')); win('x', b.z1 - 0.08, 21.5, 27.4, 0.5, 2.3, 1, { c: rgb('#4a2fb0') });
    for (const [x0, z0, x1, z1, c] of [[ix0, iz0, ix1, iz0 + 0.04, '#ff5fa0'], [ix0, iz1 - 0.04, ix1, iz1, '#7ffbe0'], [ix0, iz0, ix0 + 0.04, iz1, '#7ffbe0'], [ix1 - 0.04, iz0, ix1, iz1, '#ff5fa0']]) bt('glow').box(x0, 0.02, z0, x1, 0.05, z1, { c: rgb(c) });
    // クレーンゲーム（にしの かべ）
    for (const [z, c] of [[-13.2, '#ff5fa0'], [-11.5, '#7fd8ff']]) {
      box('glossy', ix0, 0, z - 0.72, ix0 + 0.95, 0.85, z + 0.72, rgb(c)); bt('clearO').box(ix0 + 0.03, 0.85, z - 0.7, ix0 + 0.93, 2.0, z + 0.7, {}); box('glossy', ix0, 2.0, z - 0.74, ix0 + 0.97, 2.3, z + 0.74, rgb(c)); bt('glow').box(ix0 + 0.1, 2.05, z + 0.745, ix0 + 0.87, 2.25, z + 0.75, { c: C.white });
      for (const [a, d, k] of [[0.3, -0.4, '#ffffff'], [0.6, 0.1, '#ffd028'], [0.35, 0.45, '#ff8fae'], [0.7, -0.3, '#8fd8ff']]) { sph('plain', ix0 + a, 1.0, z + d, 0.14, 0.13, 0.14, rgb(k)); sph('plain', ix0 + a, 1.17, z + d, 0.1, 0.09, 0.1, rgb(k)); } bt('metal').box(ix0 + 0.45, 1.7, z - 0.06, ix0 + 0.6, 1.95, z + 0.06, { c: C.steel }); bt('plain').box(ix0 + 0.4, 0.86, z - 0.7, ix0 + 0.93, 0.88, z + 0.7, { c: C.dark });
      col.box(ix0, 0.85, z - 0.72, ix0 + 0.95, 2.3, z + 0.72, { nocam: true });
    }
    P.crane = { x: ix0 + 1.5, y: 0.02, z: -12.3 };
    // メダルゲーム（きたの かべ）
    box('glossy', 24.2, 0, iz0, 27.0, 1.3, iz0 + 0.9, rgb('#ffcc33')); bt('glow').box(24.4, 1.3, iz0 + 0.1, 26.8, 1.9, iz0 + 0.16, { c: rgb('#8fe0ff') }); bt('plain').box(24.3, 1.3, iz0, 26.9, 2.0, iz0 + 0.08, { c: rgb('#e8a820') });
    for (let i = 0; i < 7; i++) cyl('glossy', 24.6 + i * 0.3, 1.3, iz0 + 0.55, 0.06, 0.012, GOLD, { seg: 10, col: false }); bt('glossy').box(24.3, 1.3, iz0 + 0.3, 26.9, 1.34, iz0 + 0.86, { c: rgb('#3a2a10') });
    P.medalGame = { x: 25.6, y: 0.02, z: iz0 + 1.55 };
    cyl('glossy', 22.5, 0.02, -9.5, 0.045, 0.01, GOLD, { seg: 10, col: false }); P.medal = { x: 22.5, y: 0.02, z: -9.5 };
    // たいこ
    box('glossy', 27.3, 0, iz0, 29.1, 0.95, iz0 + 0.8, rgb('#ff5a4a')); for (const x of [27.8, 28.6]) { hcyl('glossy', x, 1.15, iz0 + 0.45, 0.28, 0.3, 'z', rgb('#c83a2a'), { seg: 16 }); bt('plain').add(new THREE.CircleGeometry(0.25, 20), mat4(x, 1.15, iz0 + 0.61, 0, 0, 0), { c: C.white }); }
    box('plain', 27.3, 1.6, iz0, 29.1, 2.7, iz0 + 0.25, C.dark); bt('glow').box(27.45, 1.75, iz0 + 0.25, 28.95, 2.55, iz0 + 0.26, { c: rgb('#ff9a3a') });
    P.taiko = { x: 28.2, y: 0.02, z: iz0 + 1.4 };
    // プリクラ・りょうがえき・ベンチ
    box('glossy', ix1 - 1.2, 0, -11.6, ix1, 2.4, -9.2, rgb('#7fd8ff')); bt('cloth').box(ix1 - 1.22, 0.25, -11.5, ix1 - 1.2, 2.0, -9.3, { c: rgb('#ff8fae'), tu: 0.8 }); bt('glow').box(ix1 - 1.2, 2.1, -11.4, ix1 - 1.19, 2.3, -9.4, { c: C.white });
    sign('プリクラ', [[ix1 - 1.21, 2.08, -11.3], [ix1 - 1.21, 2.08, -9.5], [ix1 - 1.21, 2.34, -9.5], [ix1 - 1.21, 2.34, -11.3]], { bg: '#ff8fae', fg: '#ffffff', w: 256, h: 48 });
    P.puri = { x: ix1 - 1.9, y: 0.02, z: -10.4 };
    box('glossy', ix1 - 0.6, 0, -8.6, ix1, 1.5, -7.9, rgb('#e8ecf0')); bt('glow').box(ix1 - 0.61, 1.0, -8.5, ix1 - 0.6, 1.2, -8.0, { c: C.yellow });
    K.bench(24.6, -8.2, 'x'); for (const [x, z, c] of [[23.2, -10.4, '#ff5fa0'], [26.4, -11.5, '#7ffbe0']]) lamp(x, 2.7, z, 3.2, rgb(c), 0.18);
    room('arcade', ix0, iz0, ix1, iz1, -0.1, 3.2, 25, 2.6, -10.5, { dim: 0.7, cool: 1 });
  };

  // ================================================================
  // ひかりまち：デパート まるひ 1かい（デパちか と ねこようひん うりば）
  // ================================================================
  kit.depart = (b, P) => {
    const ix0 = b.x0 + T, ix1 = b.x1 - T, iz0 = b.z0 + T, iz1 = b.z1 - T, W = C.white, PINK = rgb('#ff4f86');
    shell(b, { h: 4.0, k: 'stucco', c: rgb('#ffd0dc'), inC: rgb('#fff4f8'), holes: { s: [[-33, -30, 0, 3.0], [-37.5, -33.6, 0.4, 2.9], [-29.4, -25.5, 0.4, 2.9]], e: [[-19.5, -16.5, 0.4, 2.9], [-14, -11, 0.4, 2.9]] } });
    win('x', b.z1 - 0.08, -37.5, -33.6, 0.4, 2.9, 1, { c: W }); win('x', b.z1 - 0.08, -29.4, -25.5, 0.4, 2.9, 1, { c: W }); win('z', b.x1 - 0.08, -19.5, -16.5, 0.4, 2.9, 1, { c: W }); win('z', b.x1 - 0.08, -14, -11, 0.4, 2.9, 1, { c: W });
    flat('tile', ix0, iz0, ix1, iz1, 0.02, rgb('#fff8f0')); box('plain', ix0, 3.5, iz0, ix1, 4.0, iz1, W); for (const x of [-35.5, -31.5, -27.5]) for (const z of [-18.5, -14.5, -10.5]) lamp(x, 3.0, z, 3.5, W, 0.26);
    entry('s', b.z1, -33, -30, 0, 3.0, { frame: C.steel, slide: [[-33.6, -32.4], [-30.6, -29.4]], plate: false, band: PINK, mat: PINK });
    for (const x of [-31.5]) for (const z of [-16.6, -12.4]) cyl('stucco', x, 0, z, 0.3, 3.5, W, { seg: 14 });
    // あんないじょ
    box('glossy', -32.6, 0, -19.3, -30.4, 1.0, -18.5, rgb('#ff8fae')); bt('plain').box(-32.65, 1.0, -19.35, -30.35, 1.04, -18.45, { c: W }); sign('あんない', [[-32.2, 0.5, -18.49], [-30.8, 0.5, -18.49], [-30.8, 0.85, -18.49], [-32.2, 0.85, -18.49]], { bg: '#ffffff', fg: '#ff4f86', w: 256, h: 64 });
    pot(-30.5, -18.9, 1.04, C.red); P.annai = { x: -31.5, y: 0.02, z: -19.85, yaw: 0 };
    sign('1F しょくひん・ねこようひん　2F ふく　3F おもちゃ　R ゆうえんち', [[-34.0, 1.6, iz0 + 0.02], [-29.0, 1.6, iz0 + 0.02], [-29.0, 2.3, iz0 + 0.02], [-34.0, 2.3, iz0 + 0.02]], { bg: '#ff4f86', fg: '#ffffff', w: 768, h: 108 });
    bt('metal').box(-37.3, 0, iz0, -35.5, 2.3, iz0 + 0.05, { c: C.steel }); bt('plain').box(-36.42, 0, iz0, -36.38, 2.3, iz0 + 0.06, { c: C.dark }); sign('エレベーター てんけんちゅう', [[-37.2, 2.35, iz0 + 0.02], [-35.6, 2.35, iz0 + 0.02], [-35.6, 2.65, iz0 + 0.02], [-37.2, 2.65, iz0 + 0.02]], { bg: '#ffffff', fg: '#333333', w: 384, h: 72 });
    // デパちか：ショーケース と ししょく
    box('glossy', ix0, 0, -17.6, ix0 + 1.0, 0.75, -10.4, W); bt('clearO').box(ix0 + 0.05, 0.75, -17.55, ix0 + 0.95, 1.3, -10.45, {}); box('glossy', ix0, 1.3, -17.62, ix0 + 1.02, 1.36, -10.38, rgb('#ffd8e0'), NC);
    for (let i = 0; i < 14; i++) { const z = -17.3 + i * 0.5, cake = i < 7; if (cake) { cyl('plain', ix0 + 0.5, 0.78, z, 0.14, 0.1, [W, rgb('#ffd8e0'), rgb('#8a5a3a')][i % 3], { seg: 12, col: false }); sph('glossy', ix0 + 0.5, 0.9, z, 0.035, 0.035, 0.035, C.red); } else { bt('plain').box(ix0 + 0.3, 0.78, z - 0.18, ix0 + 0.7, 0.82, z + 0.18, { c: C.dark }); for (let k = 0; k < 3; k++) sph('glossy', ix0 + 0.4 + k * 0.1, 0.86, z, 0.05, 0.03, 0.12, [rgb('#ff7a4a'), rgb('#e8344a'), rgb('#ffd84a')][k]); } }
    sign('デパちか めいてん', [[ix0 + 0.012, 2.2, -11.4], [ix0 + 0.012, 2.2, -16.6], [ix0 + 0.012, 2.7, -16.6], [ix0 + 0.012, 2.7, -11.4]], { bg: '#ffffff', fg: '#c8303c', w: 512, h: 80 });
    P.showcase = { x: ix0 + 1.6, y: 0.02, z: -14.0 };
    rtable(-34.6, -12.0, 0.02, 0.8, 0.42, W); cyl('plain', -34.6, 0.8, -12.0, 0.2, 0.02, W, { seg: 16, col: false }); for (let i = 0; i < 5; i++) sph('glossy', -34.6 + Math.cos(i * 1.26) * 0.1, 0.85, -12.0 + Math.sin(i * 1.26) * 0.1, 0.04, 0.03, 0.07, rgb('#c85a3a'));
    sign('ししょく どうぞ', [[-34.95, 0.45, -11.58], [-34.25, 0.45, -11.58], [-34.25, 0.65, -11.58], [-34.95, 0.65, -11.58]], { bg: '#ffe08a', fg: '#8a3a1a', w: 256, h: 64 });
    // ねこようひん うりば：キャットタワー・ねこベッド・おもちゃ・ねこかん
    const tx = -27.5, tz = -14.5; cyl('planks', tx, 0, tz, 0.09, 2.4, rgb('#f0d8a0'), { seg: 10, col: false });
    for (const [x, z, y, c] of [[tx + 0.42, tz, 0.6, '#ff8fae'], [tx - 0.1, tz + 0.42, 1.2, '#ffd028'], [tx + 0.1, tz - 0.42, 1.8, '#7fdcc0'], [tx - 0.1, tz + 0.1, 2.4, '#8ab8ff']]) { cyl('plain', x, y - 0.06, z, 0.34, 0.06, rgb(c), { seg: 16, col: false }); col.box(x - 0.3, y - 0.06, z - 0.3, x + 0.3, y, z + 0.3); }
    P.depaTower = { x: tx - 0.1, y: 2.4, z: tz + 0.1 };
    sign('おためし できます', [[tx - 0.8, 2.7, tz - 0.9], [tx + 0.8, 2.7, tz - 0.9], [tx + 0.8, 3.0, tz - 0.9], [tx - 0.8, 3.0, tz - 0.9]], { bg: '#ffffff', fg: '#ff4f86', w: 384, h: 72, two: true }); for (const x of [tx - 0.8, tx + 0.8]) cyl('metal', x, 0, tz - 0.9, 0.02, 2.7, C.steel, { seg: 6, col: false });
    cushion(-29.6, -11.8, 0.02, rgb('#ff8fae'), 0.38); cushion(-29.6, -11.8, 0.1, rgb('#ffd8e4'), 0.3); cushion(-28.6, -10.8, 0.02, rgb('#7fdcc0'), 0.34); P.catBed = { x: -29.6, y: 0.02, z: -11.8 };
    shelf(ix1 - 0.36, -13.2, ix1, -9.8, 0.02, 1.4, 'z', -1, { box: true, n: 3, c: W, back: W }); P.toyShelf = { x: ix1 - 1.0, y: 0.02, z: -11.5 };
    for (let i = 0; i < 3; i++) for (let k = 0; k <= i; k++) K.crate(-26.2 + (k - i / 2) * 0.48, -17.2, (2 - i) * 0.31, [C.yellow, C.red, C.blue][i]);
    sign('ねこようひん', [[ix1 - 0.012, 2.2, -15.0], [ix1 - 0.012, 2.2, -10.0], [ix1 - 0.012, 2.7, -10.0], [ix1 - 0.012, 2.7, -15.0]], { bg: '#ffffff', fg: '#2f80f0', w: 512, h: 80 });
    room('depart', ix0, iz0, ix1, iz1, -0.1, 3.5, -31.5, 3.0, -14.5, { cool: 1 });
  };

  // なわばりの くい（つめとぎの しるしを つける）
  P.posts = [{ id: 'west', name: 'にしの うらろじ', x: -30.6, y: 0, z: -14.9, foe: 'ibuki' }, { id: 'east', name: 'ひがしの うらろじ', x: 32.7, y: 0, z: -15.1, foe: 'daigo' }, { id: 'park', name: 'けやき こうえん', x: -18.4, y: 0, z: 37.2, foe: 'shino' }, { id: 'lot', name: 'あきち', x: 9.4, y: 0, z: 33.4, foe: 'gou' }];
  for (const q of P.posts) { cyl('bark', q.x, 0, q.z, 0.1, 0.8, C.woodLight, { seg: 12 }); cyl('planks', q.x, 0.8, q.z, 0.115, 0.03, C.wood, { seg: 12, col: false }); }

  kit.finish = () => ({
    spots: [
      { id: 'attic', name: 'トメさんちの てんじょううら', x: -14.6, y: 3.15, z: -26.25, r: 1.8, fl: true },
      { id: 'tower', name: 'ハチの タワーの てっぺん', x: P.tower.x, y: P.tower.y, z: P.tower.z, r: 0.6 },
      { id: 'cafe', name: 'きっさてんの まどぎわ', x: P.cafeSeat.x, y: 0.45, z: P.cafeSeat.z, r: 1.4 },
      { id: 'honloft', name: 'ふるほんやの やねうら', x: 14.4, y: 3.3, z: -7.4, r: 1.4, fl: true },
      { id: 'bandai', name: 'せんとうの ばんだい', x: 25.5, y: 1.32, z: -5.65, r: 0.7 },
      { id: 'boiler', name: 'ボイラーしつの ぬくぬく', x: 30.2, y: 0, z: -11.9, r: 1.3 },
      { id: 'supertop', name: 'スーパーの たなの うえ', x: -42, y: 1.47, z: 6.6, r: 2.8 },
      { id: 'piano', name: 'おんがくしつの ピアノ', x: P.piano.x, y: 6.4, z: 5.6, r: 1.1 },
      { id: 'birutop', name: 'ビルの おくじょう', x: 40, y: 8.5, z: 6.4, r: 3.2 },
      { id: 'ovenside', name: 'パンやの オーブンの まえ', x: 4.95, y: 0, z: -9.55, r: 1.1 },
      { id: 'dryer', name: 'かんそうきの うえ', x: 34.9, y: 1.85, z: -10.95, r: 1.6 },
      { id: 'hibachi', name: 'ミツじいさんちの ひばちの そば', x: 12.6, y: 0.35, z: -39.35, r: 0.9 },
      { id: 'laundryPile', name: 'ミユさんちの せんたくものの やま', x: -6.3, y: 0.9, z: 38.3, r: 0.8 },
    ],
    zones: [
      { id: 'bakery', name: 'ベーカリー こむぎ', x0: 3.5, z0: -11.5, x1: 10.5, z1: -3.3, y0: -1, y1: 3.1 },
      { id: 'ramen', name: 'ちゅうかそば いちばん', x0: -34.5, z0: 3.3, x1: -28.5, z1: 11, y0: -1, y1: 3 },
      { id: 'laundry', name: 'コインランドリー', x0: 32.5, z0: -11.5, x1: 38.5, z1: -3.3, y0: -1, y1: 2.9 },
      { id: 'mitsu', name: 'ミツじいさんの いえ', x0: 6, z0: -43, x1: 15, z1: -35.5, y0: 0.3, y1: 2.8 },
      { id: 'miyu', name: 'ミユさんの いえ', x0: -11.4, z0: 30.5, x1: -5.2, z1: 39.5, y0: 0.3, y1: 2.8 },
      { id: 'tomeA', name: 'てんじょううら', x0: -19.5, z0: -30, x1: -8.5, z1: -22.5, y0: 3.1, y1: 4.2 },
      { id: 'tomeIn', name: 'トメさんちの なか', x0: -19.5, z0: -30, x1: -8.5, z1: -22.6, y0: 0.3, y1: 3.1 },
      { id: 'sora2', name: 'ソラの へや', x0: 7, z0: -30, x1: 16, z1: -22.6, y0: 3.0, y1: 5.4 },
      { id: 'soraIn', name: 'ソラの いえの なか', x0: 7, z0: -30, x1: 16, z1: -22.6, y0: 0.2, y1: 3.0 },
      { id: 'cafe', name: 'きっさ こもれび', x0: -37, z0: -11.5, x1: -30.5, z1: -3.3, y0: -1, y1: 3 },
      { id: 'honA', name: 'ふるほんやの やねうら', x0: 11.5, z0: -11.5, x1: 18, z1: -3.3, y0: 3.2, y1: 4.2 },
      { id: 'hon', name: 'ふるほん つくしどう', x0: 11.5, z0: -11.5, x1: 18, z1: -3.3, y0: -1, y1: 3.2 },
      { id: 'boiler', name: 'ボイラーしつ', x0: 28.6, z0: -14, x1: 31.5, z1: -9, y0: -1, y1: 4 },
      { id: 'ofuro', name: 'まつのゆ　ふろば', x0: 19.5, z0: -14, x1: 28.6, z1: -9, y0: -1, y1: 4 },
      { id: 'sento', name: 'せんとう まつのゆ', x0: 19.5, z0: -9, x1: 31.5, z1: -3.3, y0: -1, y1: 4 },
      { id: 'super', name: 'スーパー たけのこ', x0: -46, z0: 3.3, x1: -35.5, z1: 11, y0: -1, y1: 3 },
      { id: 'biru1', name: 'ねこのまちビル　ロビー', x0: 34, z0: 3.3, x1: 46, z1: 11, y0: -1, y1: 2.7 },
      { id: 'biru2', name: 'ねこのまちビル　2かい じむしょ', x0: 34, z0: 3.3, x1: 46, z1: 11, y0: 2.75, y1: 5.5 },
      { id: 'biru3', name: 'ねこのまちビル　3かい おんがくしつ', x0: 34, z0: 3.3, x1: 46, z1: 11, y0: 5.6, y1: 8.3 },
      { id: 'biruR', name: 'ねこのまちビル　おくじょう', x0: 34, z0: 3.3, x1: 46, z1: 11, y0: 8.4, y1: 12 },
    ],
  });
  return kit;
}
