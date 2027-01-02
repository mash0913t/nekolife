// 街を組み立てる。見た目（まとめたメッシュ）と当たり判定を同時に作る。
// 座標：x 東が＋、z 南が＋、y 上。単位はメートル。
import * as THREE from './three.js';
import { Batch, rgb, mat4 } from './geom.js';
import { Colliders } from './physics.js';
import { signTexture } from './tex.js';
import { rng } from './util.js';
import { buildPort, buildSoko } from './port.js';
import { boatSolid } from './live.js';
import { insideKit } from './inside.js';
import { buildCity } from './city.js';
import { buildIsland } from './island.js';
import { buildOutskirts } from './outskirts.js';
import { buildWestHill } from './westhill.js';
import { CITY, ISLAND, ORIGIN, CLOUD } from './areas.js';
import { buildArena } from './arena.js';
import { buildSnow } from './snow.js';
import { buildCloud } from './cloud.js';
import { buildCar, CAR_KINDS } from './cars.js';
import { dressKit, groundShade } from './dress.js';

export function buildTown(scene, M) {
  const col = new Colliders();
  let B = {};
  const bt = (k) => B[k] || (B[k] = new Batch());
  const R = rng(20261225);
  const rr = (a, b) => a + (b - a) * R();
  const info = { spots: [], points: {}, zones: [], signs: [], koi: [] };
  let group = new THREE.Group();
  scene.add(group);

  const TU = { asphalt: 4, concrete: 2, grass: 3, dirt: 2, sand: 2, pave: 1.2, gutter: 1.2, tatami: 1.8, wallp: 2, tile: 0.8, gravel: 1.5, stone: 1.2, block: 0.8, stucco: 2, boards: 1, planks: 1, tin: 0.6, kawara: 0.9, slate: 1, shutter: 1, hedge: 1.2, bark: 0.5, cloth: 0.8 };
  const C = {
    white: rgb('#ffffff'), wood: rgb('#d09a5c'), woodDark: rgb('#a06a3c'), woodLight: rgb('#f0c888'), gray: rgb('#8b8d8f'), dark: rgb('#2b2c2e'),
    red: rgb('#f03a2e'), verm: rgb('#ff4f28'), blue: rgb('#2f80f0'), green: rgb('#2fb060'), yellow: rgb('#ffd028'), orange: rgb('#ff8a28'),
    cream: rgb('#fff4d0'), rust: rgb('#d07a48'), steel: rgb('#a9adb0'), terracotta: rgb('#e87a48'), cardboard: rgb('#e0b070'), plastic: rgb('#2f88f0'),
    lampWarm: rgb('#ffdf90'),
  };

  let DR = null; // こまかい つくりこみ（dress.js）
  // ---- 部品 ----
  const flat = (k, x0, z0, x1, z1, y = 0.015, c) => bt(k).quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], { tu: TU[k] || 1, ou: x0 / (TU[k] || 1), ov: -z1 / (TU[k] || 1), c });
  const box = (k, x0, y0, z0, x1, y1, z1, c, o = {}) => {
    bt(k).box(Math.min(x0, x1), y0, Math.min(z0, z1), Math.max(x0, x1), y1, Math.max(z0, z1), { tu: o.tu || TU[k] || 1, c, skip: o.skip });
    if (o.col !== false) col.box(x0, y0, z0, x1, y1, z1, o);
  };
  const geoCache = {};
  const unitCyl = (seg, rt) => geoCache[`c${seg}_${rt}`] || (geoCache[`c${seg}_${rt}`] = new THREE.CylinderGeometry(rt, 1, 1, seg));
  const unitSph = geoCache.s || (geoCache.s = new THREE.SphereGeometry(1, 10, 7));
  const cyl = (k, x, y0, z, r, h, c, o = {}) => {
    bt(k).add(unitCyl(o.seg || 10, o.rt ?? 1), mat4(x, y0 + h / 2, z, 0, 0, 0, r, h, r), { c, su: o.su || 1, sv: o.sv || 1 });
    if (o.col !== false) col.box(x - r * 0.75, y0, z - r * 0.75, x + r * 0.75, y0 + h, z + r * 0.75, o);
  };
  // 横向きの円柱（axis: 'x' か 'z'）
  const hcyl = (k, x, y, z, r, len, axis, c, o = {}) => {
    bt(k).add(unitCyl(o.seg || 10, 1), mat4(x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0, r, len, r), { c });
  };
  const sph = (k, x, y, z, rx, ry, rz, c) => bt(k).add(unitSph, mat4(x, y, z, 0, 0, 0, rx, ry ?? rx, rz ?? rx), { c });

  // 壁の面の上の四角（外から見て左からの距離 a0..a1、高さ y0..y1）
  const wq = (side, b, a0, a1, y0, y1, off = 0.03) => {
    if (side === 's') { const z = b.z1 + off; return [[b.x0 + a0, y0, z], [b.x0 + a1, y0, z], [b.x0 + a1, y1, z], [b.x0 + a0, y1, z]]; }
    if (side === 'n') { const z = b.z0 - off; return [[b.x1 - a0, y0, z], [b.x1 - a1, y0, z], [b.x1 - a1, y1, z], [b.x1 - a0, y1, z]]; }
    if (side === 'e') { const x = b.x1 + off; return [[x, y0, b.z1 - a0], [x, y0, b.z1 - a1], [x, y1, b.z1 - a1], [x, y1, b.z1 - a0]]; }
    const x = b.x0 - off; return [[x, y0, b.z0 + a0], [x, y0, b.z0 + a1], [x, y1, b.z0 + a1], [x, y1, b.z0 + a0]];
  };
  const sideLen = (side, b) => (side === 's' || side === 'n' ? b.x1 - b.x0 : b.z1 - b.z0);
  const pane = (k, side, b, a0, a1, y0, y1, off) => bt(k).quad(...wq(side, b, a0, a1, y0, y1, off), { uv: [0, 0, 1, 1] });

  function sign(text, pts, o = {}) {
    const mat = signTexture(text, o);
    const b = new Batch(); b.quad(...pts, { uv: [0, 0, 1, 1], two: o.two });
    const m = b.build(mat, { cast: false }); group.add(m);
    if (o.glow) info.signs.push(mat);
    return m;
  }

  function wall(x0, z0, x1, z1, h, kind = 'block') {
    const th = kind === 'block' ? 0.13 : kind === 'hedge' ? 0.55 : kind === 'stone' ? 0.3 : 0.06;
    const horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const ax0 = horiz ? Math.min(x0, x1) : x0 - th / 2, ax1 = horiz ? Math.max(x0, x1) : x0 + th / 2;
    const az0 = horiz ? z0 - th / 2 : Math.min(z0, z1), az1 = horiz ? z0 + th / 2 : Math.max(z0, z1);
    if (kind === 'block') {
      bt('block').box(ax0, 0, az0, ax1, h - 0.05, az1, { tu: 0.8 });
      bt('concrete').box(ax0 - 0.02, h - 0.05, az0 - 0.02, ax1 + 0.02, h, az1 + 0.02, { tu: 2 });
    } else if (kind === 'hedge') { bt('hedge').box(ax0 + 0.04, 0, az0 + 0.04, ax1 - 0.04, h - 0.04, az1 - 0.04, { tu: 1.2 }); DR.hedge(ax0, az0, ax1, az1, h); }
    else if (kind === 'stone') bt('stone').box(ax0, 0, az0, ax1, h, az1, { tu: 1.2 });
    else if (kind === 'board') {
      bt('boards').box(ax0, 0.05, az0, ax1, h, az1, { tu: 1, c: C.woodDark });
      const len = horiz ? ax1 - ax0 : az1 - az0, n = Math.max(1, Math.round(len / 1.8));
      for (let i = 0; i <= n; i++) { const t = i / n; const px = horiz ? ax0 + len * t : x0, pz = horiz ? z0 : az0 + len * t; bt('boards').box(px - 0.05, 0, pz - 0.05, px + 0.05, h + 0.06, pz + 0.05, { c: C.woodDark }); }
    } else { // パイプのさく
      const len = horiz ? ax1 - ax0 : az1 - az0, n = Math.max(1, Math.round(len / 1.6));
      for (let i = 0; i <= n; i++) { const t = i / n; const px = horiz ? ax0 + len * t : x0, pz = horiz ? z0 : az0 + len * t; cyl('metal', px, 0, pz, 0.03, h, C.steel, { col: false, seg: 6 }); }
      for (const yy of [h - 0.03, h * 0.5]) bt('metal').box(horiz ? ax0 : x0 - 0.025, yy - 0.025, horiz ? z0 - 0.025 : az0, horiz ? ax1 : x0 + 0.025, yy + 0.025, horiz ? z0 + 0.025 : az1, { c: C.steel });
      col.box(ax0, h - 0.08, az0, ax1, h, az1); col.box(ax0, h * 0.5 - 0.06, az0, ax1, h * 0.5 + 0.03, az1);
      return;
    }
    col.box(ax0, 0, az0, ax1, h, az1);
  }

  // 切妻の屋根。瓦は 建物ごとに 色ちがい
  const KAWARA = ['#3f74c8', '#e8663a', '#2f9a80', '#4a5fb8', '#f08a3a'];
  function gable(x0, z0, x1, z1, h, o = {}) {
    const mat = o.mat || 'kawara', ridge = o.ridge || 'x', over = o.over ?? 0.55, pitch = o.pitch ?? 0.45, th = 0.14;
    const c = o.tint || (mat === 'kawara' ? rgb(KAWARA[Math.abs(Math.round(x0 * 7 + z0 * 3)) % KAWARA.length]) : null), tu = o.tu || TU[mat], wm = o.wallMat || 'stucco', wc = o.wallTint, wtu = o.wtu || TU[wm];
    const side = over * 0.7, edge = c ? [c[0] * 0.6, c[1] * 0.6, c[2] * 0.6] : rgb('#4a5a86');
    const eaves = (ry, ey) => DR.eaves({ x0, z0, x1, z1, over, side, ey, ry, ridge, c, mat, wall: wm, h });
    if (ridge === 'x') {
      const zm = (z0 + z1) / 2, ry = h + ((z1 - z0) / 2) * pitch, ey = h - over * pitch, xa = x0 - side, xb = x1 + side;
      bt(mat).slab([xb, ey, z0 - over], [xa, ey, z0 - over], [xa, ry, zm], [xb, ry, zm], th, { tu, c });
      bt(mat).slab([xa, ey, z1 + over], [xb, ey, z1 + over], [xb, ry, zm], [xa, ry, zm], th, { tu, c });
      bt(wm).tri([x1, h, z1], [x1, h, z0], [x1, ry, zm], { tu: wtu, c: wc }); bt(wm).tri([x0, h, z0], [x0, h, z1], [x0, ry, zm], { tu: wtu, c: wc });
      bt('plain').box(xa, ry - 0.04, zm - 0.12, xb, ry + 0.09, zm + 0.12, { c: edge });
      col.ramp(xa, z0 - over, xb, zm, 'z', ey, ry, th + 0.03); col.ramp(xa, zm, xb, z1 + over, 'z', ry, ey, th + 0.03);
      eaves(ry, ey); return { ry, ey };
    }
    const xm = (x0 + x1) / 2, ry = h + ((x1 - x0) / 2) * pitch, ey = h - over * pitch, za = z0 - side, zb = z1 + side;
    bt(mat).slab([x0 - over, ey, za], [x0 - over, ey, zb], [xm, ry, zb], [xm, ry, za], th, { tu, c });
    bt(mat).slab([x1 + over, ey, zb], [x1 + over, ey, za], [xm, ry, za], [xm, ry, zb], th, { tu, c });
    bt(wm).tri([x0, h, z1], [x1, h, z1], [xm, ry, z1], { tu: wtu, c: wc }); bt(wm).tri([x1, h, z0], [x0, h, z0], [xm, ry, z0], { tu: wtu, c: wc });
    bt('plain').box(xm - 0.12, ry - 0.04, za, xm + 0.12, ry + 0.09, zb, { c: edge });
    col.ramp(x0 - over, za, xm, zb, 'x', ey, ry, th + 0.03); col.ramp(xm, za, x1 + over, zb, 'x', ry, ey, th + 0.03);
    eaves(ry, ey); return { ry, ey };
  }
  function flatRoof(x0, z0, x1, z1, h, c) {
    flat('concrete', x0, z0, x1, z1, h + 0.001, c);
    const p = 0.16, t = 0.14;
    box('concrete', x0, h, z0, x1, h + p, z0 + t); box('concrete', x0, h, z1 - t, x1, h + p, z1);
    box('concrete', x0, h, z0 + t, x0 + t, h + p, z1 - t); box('concrete', x1 - t, h, z0 + t, x1, h + p, z1 - t);
  }
  function windowsRow(b, side, y0, o = {}) {
    const L = sideLen(side, b), n = o.n || Math.max(1, Math.floor((L - 0.6) / 2.7));
    const ww = o.w || 1.5, wh = o.h || 1.1;
    for (let i = 0; i < n; i++) {
      const cx = (L * (i + 0.5)) / n;
      if (o.skip && Math.abs(cx - o.skip) < 1.4) continue;
      DR.window(side, b, cx, ww, y0, wh, R() < (o.lit ?? 0.5), o);
    }
  }

  function house(o) {
    const floors = o.floors || 2, fh = o.fh || 2.6, base = 0.35, h = base + floors * fh;
    const wm = o.wallMat || 'stucco', tint = rgb(o.wall || '#fff0c4');
    bt(wm).box(o.x0, base, o.z0, o.x1, h, o.z1, { tu: TU[wm], c: tint, skip: 'y-y+' });
    bt('concrete').box(o.x0 - 0.03, 0, o.z0 - 0.03, o.x1 + 0.03, base, o.z1 + 0.03, { tu: 2, skip: 'y-' });
    col.box(o.x0, 0, o.z0, o.x1, h, o.z1);
    for (const side of ['s', 'n', 'e', 'w']) {
      if (o.noWin && o.noWin.includes(side)) continue;
      const L = sideLen(side, o);
      for (let f = 0; f < floors; f++) windowsRow(o, side, base + f * fh + 0.95, { skip: f === 0 && o.door && o.door.side === side ? o.door.at * L : null, lit: o.lit, hood: DR.mul(tint, 0.72), rail: f > 0 });
    }
    if (o.door) {
      const L = sideLen(o.door.side, o), cx = o.door.at * L;
      pane('door', o.door.side, o, cx - 0.5, cx + 0.5, base + 0.02, base + 2.0);
      const s = wq(o.door.side, o, cx - 0.9, cx + 0.9, 0, 0, 0);
      const ox = o.door.side === 'e' ? 0.7 : o.door.side === 'w' ? -0.7 : 0, oz = o.door.side === 's' ? 0.7 : o.door.side === 'n' ? -0.7 : 0;
      box('concrete', s[0][0], 0, s[0][2], s[1][0] + ox, 0.18, s[1][2] + oz);
      box('concrete', s[0][0] + ox * 0.45, 0.18, s[0][2] + oz * 0.45, s[1][0], base, s[1][2]);
    }
    const r = gable(o.x0, o.z0, o.x1, o.z1, h, { mat: o.roof || 'kawara', ridge: o.ridge, over: o.over, pitch: o.pitch, tint: o.roofTint ? rgb(o.roofTint) : null, wallMat: wm, wallTint: tint });
    DR.house(o, tint); return { h, ...r };
  }

  function acUnit(x, z, y = 0.08) {
    box('plain', x - 0.4, y, z - 0.16, x + 0.4, y + 0.6, z + 0.16, rgb('#d9d8d2'));
    for (const s of [-1, 1]) {
      const zz = z + s * 0.165; bt('plain').add(unitCyl(20, 1), mat4(x - 0.1, y + 0.3, zz, Math.PI / 2, 0, 0, 0.23, 0.01, 0.23), { c: C.dark });
      for (const r of [0.08, 0.15, 0.22]) bt('metal').add(new THREE.TorusGeometry(r, 0.006, 5, 22), mat4(x - 0.1, y + 0.3, zz + s * 0.012), { c: C.white }); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI, dx = Math.cos(a) * 0.23, dy = Math.sin(a) * 0.23; wireBar([x - 0.1 - dx, y + 0.3 - dy, zz + s * 0.014], [x - 0.1 + dx, y + 0.3 + dy, zz + s * 0.014], 0.005, C.white); }
      for (let i = 0; i < 6; i++) bt('plain').box(x + 0.2, y + 0.1 + i * 0.07, zz - 0.004, x + 0.36, y + 0.125 + i * 0.07, zz + 0.004, { c: rgb('#8d9298') });
    }
    bt('plain').box(x - 0.42, y + 0.6, z - 0.18, x + 0.42, y + 0.63, z + 0.18, { c: rgb('#eef0ec') });
  }
  function crate(x, z, y, c) { box('glossy', x - 0.23, y, z - 0.18, x + 0.23, y + 0.31, z + 0.18, c); bt('plain').box(x - 0.2, y + 0.26, z - 0.15, x + 0.2, y + 0.312, z + 0.15, { c: C.dark }); }
  function cardboard(x, z, y, w = 0.5, d = 0.4, h = 0.35) { box('plain', x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, C.cardboard); }
  function bin(x, z, c = rgb('#4a78a8')) { cyl('glossy', x, 0, z, 0.24, 0.58, c, { rt: 1.12, seg: 12 }); cyl('glossy', x, 0.58, z, 0.28, 0.05, rgb('#30506e'), { col: false, seg: 12 }); }
  function pot(x, z, y = 0, flower) {
    cyl('plain', x, y, z, 0.11, 0.2, C.terracotta, { rt: 1.25, seg: 8, col: false });
    card(x, y + 0.36, z, 0.42, rgb('#58c048'));
    if (flower) for (let i = 0; i < 4; i++) sph('plain', x + rr(-0.1, 0.1), y + 0.4 + rr(0, 0.12), z + rr(-0.1, 0.1), 0.035, 0.035, 0.035, flower);
  }
  // 葉のカード（十字）
  function card(x, y, z, s, c, n, k = 'leaves') {
    const h = s / 2;
    bt(k).quad([x - h, y - h, z], [x + h, y - h, z], [x + h, y + h, z], [x - h, y + h, z], { uv: [0, 0, 1, 1], two: true, c, n: n || [0, 1, 0] });
    bt(k).quad([x, y - h, z - h], [x, y - h, z + h], [x, y + h, z + h], [x, y + h, z - h], { uv: [0, 0, 1, 1], two: true, c, n: n || [0, 1, 0] });
  }
  function weeds(x0, z0, x1, z1, n) { for (let i = 0; i < n; i++) { const s = rr(0.35, 0.8); card(rr(x0, x1), s * 0.42, rr(z0, z1), s, rgb('#8ad858', rr(0.85, 1.2)), null, 'blade'); } }

  function tree(x, z, o = {}) {
    const h = o.h || 6, r = o.r || 2.2, tr = o.trunk || 0.17, th = h - r * 1.1;
    cyl('bark', x, 0, z, tr, th + r * 0.5, o.bark ? rgb(o.bark) : null, { rt: 0.62, seg: 9, sv: (th + r) / 1.2, su: 2 });
    const tint = o.tint || '#66b83e', n = o.cards || 60, cy = th + r * 0.55;
    for (let i = 0; i < n; i++) {
      // だ円体の表面あたりにばらまく
      const u = R() * 2 - 1, a = R() * Math.PI * 2, q = Math.sqrt(1 - u * u), k = 0.55 + 0.45 * Math.cbrt(R());
      const nx = q * Math.cos(a), ny = u, nz = q * Math.sin(a);
      const px = x + nx * r * k, py = cy + ny * r * 0.78 * k, pz = z + nz * r * k;
      const s = rr(0.9, 1.5) * (o.leaf || 1) * Math.min(1.4, r / 2.2 + 0.3);
      const shade = 0.74 + 0.36 * (ny * 0.5 + 0.5) + rr(-0.08, 0.08);
      const c = rgb(tint, shade);
      const ax = R() * Math.PI, hx = Math.cos(ax) * s / 2, hz = Math.sin(ax) * s / 2, hy = s / 2;
      const nn = [nx * 0.6, ny * 0.6 + 0.4, nz * 0.6];
      bt('leaves').quad([px - hx, py - hy, pz - hz], [px + hx, py - hy, pz + hz], [px + hx, py + hy, pz + hz], [px - hx, py + hy, pz - hz], { uv: [0, 0, 1, 1], two: true, c, n: nn });
      if (i % 3 === 0) bt('leaves').quad([px - hy, py, pz - hy], [px + hy, py, pz - hy], [px + hy, py, pz + hy], [px - hy, py, pz + hy], { uv: [0, 0, 1, 1], two: true, c, n: nn });
    }
    return { cy, th };
  }
  // のぼれる 木の えだ：みきの まわりを ぐるっと まわる らせん（45どずつ・rise ずつ たかく）。ななめ となりの えだへ とびうつって のぼる
  // o: { top: いちばん うえの たかさ, n: ほんすう, turn: いちばん うえの えだの むき, L: ながさ, last: うえの えだの ながさ, k: みための ふとさ, leaf: はっぱの いろ, stump: [きりかぶの たかさ, 地面] }
  function climbBranches(x, z, o) {
    const BARK = rgb('#cbbba8'), rise = o.rise || 0.62, k0 = o.k || 1, leaf = o.leaf || '#66b83e';
    // さきが ほそい えだの ひとふし（p から q へ、ふとさ r0 → r1）
    const limb = (p, q, r0, r1, joint) => {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], len = Math.hypot(dx, dy, dz);
      bt('bark').add(unitCyl(8, Math.round((r1 / r0) * 20) / 20), mat4((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, Math.acos(dy / len), Math.atan2(dx, dz), 0, r0, len, r0), { c: BARK, sv: len * 0.8, su: 2 });
      if (joint) sph('bark', q[0], q[1], q[2], r1, r1, r1, BARK);
    };
    for (let i = 0; i < o.n; i++) {
      const a = (o.turn || 0) + ((i - o.n + 1) * Math.PI) / 4, y = o.top - (o.n - 1 - i) * rise, ux = Math.cos(a), uz = Math.sin(a), last = i === o.n - 1, L = last ? o.last : o.L, w = last ? 0.26 : 0.22;
      // みための えだ：うえの めんは あるく たかさ（y）に そろえて、ゆるく まがりながら ほそく なる
      const wob = Math.sin(i * 2.4) > 0 ? 1 : -1, at = (d, side, yy) => [x + ux * d - uz * side, yy, z + uz * d + ux * side];
      const pts = [[0.2 * k0, 0, 0.29 * k0], [L * 0.38, 0.07 * wob, 0.2 * k0], [L * 0.7, -0.06 * wob, 0.155 * k0], [L, 0.03 * wob, 0.11 * k0]];
      for (let k = 0; k < 3; k++) limb(at(pts[k][0], pts[k][1], y - pts[k][2] + 0.01), at(pts[k + 1][0], pts[k + 1][1], y - pts[k + 1][2] + 0.01), pts[k][2], pts[k + 1][2], true);
      // さきの わかれめと、よこの こえだ（はっぱつき。あたり判定は なし）
      const twig = (d0, s0, r0, d1, s1, up, n) => {
        const p = at(d0, s0, y - r0 - 0.02), q = at(d1, s1, y + up), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.05, (p[2] + q[2]) / 2]; limb(p, m, r0, r0 * 0.7); limb(m, q, r0 * 0.7, r0 * 0.35);
        for (let k = 0; k < n; k++) { const t = k * 2.1 + i; card(q[0] + Math.cos(t) * 0.17, q[1] + 0.04 + (k % 2) * 0.12, q[2] + Math.sin(t) * 0.17, 0.62 - k * 0.07, rgb(leaf, 0.88 + ((i + k) % 3) * 0.1), null, 'leaves'); }
      };
      twig(L - 0.03, 0.03 * wob, 0.08 * k0, L + 0.62, 0.4, 0.16, 3); twig(L - 0.03, 0.03 * wob, 0.075 * k0, L + 0.5, -0.42, 0.02, 3);
      twig(L * 0.62, -0.08, 0.065 * k0, L * 0.92, -0.72, -0.16, 2);
      // たてよこの むきは ひとつの 箱、ななめは ちいさい 箱を ならべる
      if (Math.abs(ux * uz) < 0.01) col.box(x + Math.min(ux * L, 0) - Math.abs(uz) * w, y - 0.24, z + Math.min(uz * L, 0) - Math.abs(ux) * w, x + Math.max(ux * L, 0) + Math.abs(uz) * w, y, z + Math.max(uz * L, 0) + Math.abs(ux) * w, { nocam: true });
      else for (let d = 0.35; d < L; d += 0.15) col.box(x + ux * d - w * 0.8, y - 0.24, z + uz * d - w * 0.8, x + ux * d + w * 0.8, y, z + uz * d + w * 0.8, { nocam: true });
    }
  }
  // きりかぶ（きの ねもとの ふみだい）。col は 四角
  function stump(x, z, y0, h, r) {
    cyl('bark', x, y0 - 0.05, z, r, h + 0.04, rgb('#cbbba8'), { rt: 0.88, seg: 12, su: 3, col: false }); cyl('plain', x, y0 + h - 0.015, z, r * 0.8, 0.02, rgb('#d8b888'), { seg: 12, col: false });
  }

  // 枝（当たり判定つき。上面の高さ top）
  function branch(x0, z0, x1, z1, top, rad = 0.13) {
    const horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = horiz ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
    hcyl('bark', (x0 + x1) / 2, top - rad, (z0 + z1) / 2, rad, len, horiz ? 'x' : 'z', null);
    if (horiz) col.box(x0, top - rad * 2, z0 - rad, x1, top, z0 + rad); else col.box(x0 - rad, top - rad * 2, z0, x0 + rad, top, z1);
  }

  function pole(x, z, o = {}) {
    cyl('concrete', x, 0, z, 0.15, 8.6, null, { rt: 0.75, seg: 8 });
    bt('metal').box(x - 0.9, 7.6, z - 0.04, x + 0.9, 7.7, z + 0.04, { c: C.steel });
    bt('metal').box(x - 0.7, 6.9, z - 0.04, x + 0.7, 7.0, z + 0.04, { c: C.steel });
    DR.pole(x, z);
    if (o.trans) { cyl('metal', x + 0.35, 6.0, z, 0.22, 0.6, C.gray, { col: false, seg: 16 }); cyl('metal', x + 0.35, 6.6, z, 0.23, 0.05, C.steel, { col: false, seg: 16 }); for (const q of [-0.08, 0.08]) cyl('glossy', x + 0.35 + q, 6.65, z, 0.03, 0.14, C.white, { col: false, seg: 8 }); }
    if (o.lamp) {
      const lx = x + (o.lamp[0] || 0) * 1.1, lz = z + (o.lamp[1] || 0) * 1.1;
      bt('metal').box(Math.min(x, lx) - 0.03, 5.3, Math.min(z, lz) - 0.03, Math.max(x, lx) + 0.03, 5.36, Math.max(z, lz) + 0.03, { c: C.steel });
      bt('glow').box(lx - 0.16, 5.16, lz - 0.16, lx + 0.16, 5.3, lz + 0.16, { c: C.lampWarm });
      bt('pool').quad([lx - 4.2, 0.03, lz + 4.2], [lx + 4.2, 0.03, lz + 4.2], [lx + 4.2, 0.03, lz - 4.2], [lx - 4.2, 0.03, lz - 4.2], { uv: [0, 0, 1, 1] });
    }
    return [x, 7.65, z];
  }
  function wire(a, b, sag = 0.5) {
    const n = 6; let prev = a;
    for (let i = 1; i <= n; i++) {
      const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      const dx = p[0] - prev[0], dy = p[1] - prev[1], dz = p[2] - prev[2], len = Math.hypot(dx, dy, dz);
      const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...prev), new THREE.Vector3(...p), new THREE.Vector3(0, 1, 0));
      m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); m.scale(new THREE.Vector3(0.012, len, 0.012));
      m.setPosition((p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, (p[2] + prev[2]) / 2);
      bt('plain').add(unitCyl(4, 1), m, { c: C.dark });
      prev = p;
    }
  }

  function vending(x, z, face, c = '#e8e8e6') {
    const w = 0.5, d = 0.36, h = 1.83;
    const b = face === 's' || face === 'n' ? { x0: x - w, x1: x + w, z0: z - d, z1: z + d } : { x0: x - d, x1: x + d, z0: z - w, z1: z + w };
    box('glossy', b.x0, 0, b.z0, b.x1, h, b.z1, rgb(c));
    pane('vending', face, b, 0.04, sideLen(face, b) - 0.04, 0.06, h - 0.05, 0.012);
    return b;
  }

  let carN = 0;
  function car(cx, cz, axis, dir, color, kind = 'kei') {
    const c = buildCar(kind === 'kei' ? CAR_KINDS[carN++ % CAR_KINDS.length] : kind, color), hw = c.hw;
    const m = mat4(cx, 0, cz, 0, axis === 'x' ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
    for (const k in c.parts) bt(k === 'plain' ? 'plain_' : k).append(c.parts[k], m);
    // あたり判定：りんかくに そった だん
    const cb = (l0, l1, w0, w1, y0, y1) => { l0 *= dir; l1 *= dir; if (axis === 'x') col.box(cx + l0, y0, cz + w0, cx + l1, y1, cz + w1); else col.box(cx + w0, y0, cz + l0, cx + w1, y1, cz + l1); };
    let run = null; const put = () => { if (run) cb(run[0], run[1], -hw + 0.05, hw - 0.05, 0.22, run[2] / run[3]); };
    for (const [a, b2, y] of c.tops) { if (run && Math.abs(run[2] / run[3] - y) < 0.045) { run[1] = b2; run[2] += y; run[3]++; } else { put(); run = [a, b2, y, 1]; } } put();
    cb(-1.68, 1.68, -hw + 0.03, hw - 0.03, 0.22, 0.74);
    if (c.bed) { cb(-1.7, 0.4, -hw, hw, 0.6, 0.94); for (const w of [-hw, hw - 0.04]) cb(-1.7, 0.4, w, w + 0.04, 0.94, 1.25); cb(-1.7, -1.66, -hw, hw, 0.94, 1.25); }
    for (const l of [-1.04, 1.08]) for (const w of [-hw + 0.1, hw - 0.1]) cb(l - 0.2, l + 0.2, w - 0.1, w + 0.1, 0, 0.5);
  }
  function bicycle(x, z, axis, c = C.blue) {
    DR.bicycle(x, z, axis, c);
    const tg = geoCache.torus || (geoCache.torus = new THREE.TorusGeometry(0.31, 0.022, 8, 28));
    for (const s of [-0.5, 0.5]) bt('plain').add(tg, mat4(axis === 'x' ? x + s : x, 0.33, axis === 'x' ? z : z + s, 0, axis === 'x' ? 0 : Math.PI / 2, 0), { c: C.dark });
    const fr = (l0, y0, l1, y1) => { const x0 = axis === 'x' ? x + l0 : x, x1 = axis === 'x' ? x + l1 : x, z0 = axis === 'x' ? z : z + l0, z1 = axis === 'x' ? z : z + l1; wireBar([x0, y0, z0], [x1, y1, z1], 0.018, c); };
    fr(-0.5, 0.33, -0.1, 0.33); fr(-0.1, 0.33, 0.25, 0.8); fr(-0.1, 0.33, -0.22, 0.88); fr(-0.22, 0.8, 0.25, 0.8); fr(0.5, 0.33, 0.3, 0.98); fr(-0.5, 0.33, -0.2, 0.8);
    bt('plain').box(axis === 'x' ? x - 0.34 : x - 0.07, 0.88, axis === 'x' ? z - 0.07 : z - 0.34, axis === 'x' ? x - 0.1 : x + 0.07, 0.93, axis === 'x' ? z + 0.07 : z - 0.1, { c: C.dark });
    bt('metal').box(axis === 'x' ? x + 0.28 : x - 0.25, 0.97, axis === 'x' ? z - 0.25 : z + 0.28, axis === 'x' ? x + 0.32 : x + 0.25, 1.0, axis === 'x' ? z + 0.25 : z + 0.32, { c: C.steel });
    if (axis === 'x') col.box(x - 0.8, 0, z - 0.07, x + 0.8, 0.95, z + 0.07); else col.box(x - 0.07, 0, z - 0.8, x + 0.07, 0.95, z + 0.8);
  }
  function wireBar(a, b, r, c) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...a), new THREE.Vector3(...b), new THREE.Vector3(0, 1, 0.001));
    m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)); m.scale(new THREE.Vector3(r, len, r));
    m.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    bt('metal').add(unitCyl(6, 1), m, { c });
  }
  function bench(x, z, axis, by = 0) {
    const l = 0.8, w = 0.22;
    const bx = (a0, a1, b0, b1, y0, y1, k, c, cl) => { const x0 = axis === 'x' ? x + a0 : x + b0, x1 = axis === 'x' ? x + a1 : x + b1, z0 = axis === 'x' ? z + b0 : z + a0, z1 = axis === 'x' ? z + b1 : z + a1; bt(k).box(Math.min(x0, x1), by + y0, Math.min(z0, z1), Math.max(x0, x1), by + y1, Math.max(z0, z1), { c, tu: 1 }); if (cl) col.box(x0, by + y0, z0, x1, by + y1, z1); };
    bx(-l, l, -w, w, 0.38, 0.44, 'planks', C.wood, true); bx(-l, l, w - 0.04, w + 0.02, 0.44, 0.85, 'planks', C.wood, true);
    bx(-l + 0.05, -l + 0.12, -w, w, 0, 0.38, 'metal', C.dark); bx(l - 0.12, l - 0.05, -w, w, 0, 0.38, 'metal', C.dark);
  }
  function lantern(x, z) { // 石どうろう
    box('stone', x - 0.28, 0, z - 0.28, x + 0.28, 0.25, z + 0.28); box('stone', x - 0.12, 0.25, z - 0.12, x + 0.12, 1.15, z + 0.12);
    box('stone', x - 0.26, 1.15, z - 0.26, x + 0.26, 1.28, z + 0.26); box('stone', x - 0.19, 1.28, z - 0.19, x + 0.19, 1.62, z + 0.19);
    bt('glow').box(x - 0.195, 1.36, z - 0.1, x + 0.195, 1.54, z + 0.1, { c: C.lampWarm });
    box('stone', x - 0.36, 1.62, z - 0.36, x + 0.36, 1.74, z + 0.36); box('stone', x - 0.1, 1.74, z - 0.1, x + 0.1, 1.9, z + 0.1);
  }
  function paperLantern(x, y, z, c = C.red) { sph('glow', x, y, z, 0.17, 0.22, 0.17, c); bt('plain').box(x - 0.08, y + 0.2, z - 0.08, x + 0.08, y + 0.25, z + 0.08, { c: C.dark }); bt('plain').box(x - 0.08, y - 0.25, z - 0.08, x + 0.08, y - 0.2, z + 0.08, { c: C.dark }); }

  // 店（face: 通りに向く側 's' か 'n'）
  function shop(o) {
    const h = o.h || 3.3, f = o.face, wm = o.wallMat || 'stucco', tint = rgb(o.wall || '#ffe6bc');
    const L = o.x1 - o.x0, t = 0.16, zf = f === 's' ? o.z1 : o.z0, out = f === 's' ? 1 : -1;
    if (o.kind === 'room') {
      const dw = o.doorW || 1.0, u0 = o.x1 - 0.6 - dw, u1 = o.x1 - 0.6, dc = rgb(o.door || '#1f8a6a'), holes = {};
      holes[f] = [[o.x0 + 0.5, o.x1 - 1.0 - dw, 0.5, 2.3], [u0, u1, 0, 2.2]];
      IN.shell(o, { h, k: wm, c: tint, inC: o.inC, holes });
      const eo = { frame: o.doorF ? rgb(o.doorF) : o.slide ? C.steel : C.woodDark, py: 2.24, bg: o.sign.bg, fg: o.sign.fg, mat: dc };
      if (o.slide) { eo.slide = [[u0 - 0.6, u0 + dw * 0.2], [u1 - dw * 0.2, u1 + 0.6]]; eo.band = dc; } else eo.swing = { hinge: 1, deg: 118, c: dc };
      IN.entry(f, zf, u0, u1, 0, 2.2, eo);
    } else if (o.kind === 'open') {
      box(wm, o.x0, 0, o.z0, o.x0 + t, h, o.z1, tint); box(wm, o.x1 - t, 0, o.z0, o.x1, h, o.z1, tint);
      if (f === 's') box(wm, o.x0 + t, 0, o.z0, o.x1 - t, h, o.z0 + t, tint); else box(wm, o.x0 + t, 0, o.z1 - t, o.x1 - t, h, o.z1, tint);
      box(wm, o.x0 + t, 2.5, f === 's' ? o.z0 + t : o.z0, o.x1 - t, h, f === 's' ? o.z1 : o.z1 - t, tint);
      flat('concrete', o.x0 + t, o.z0 + t, o.x1 - t, o.z1 - t, 0.02);
      bt('glow').box(o.x0 + 1.2, 2.44, (o.z0 + o.z1) / 2 - 0.1, o.x1 - 1.2, 2.5, (o.z0 + o.z1) / 2 + 0.1, { c: C.white });
      // 奥のたな
      const zb = f === 's' ? o.z0 + t : o.z1 - t - 0.5;
      box('planks', o.x0 + 0.5, 0, zb, o.x1 - 0.5, 0.9, zb + 0.5, C.wood); box('planks', o.x0 + 0.5, 1.4, zb + (f === 's' ? 0 : 0.2), o.x1 - 0.5, 1.45, zb + (f === 's' ? 0.3 : 0.5), C.wood);
    } else {
      box(wm, o.x0, 0, o.z0, o.x1, h, o.z1, tint);
      if (o.kind === 'shutter') bt('shutter').quad(...wq(f, o, 0.45, L - 0.45, 0.04, 2.45), { tu: 1, c: o.shutter ? rgb(o.shutter) : null });
      else {
        pane('winLit', f, o, 0.5, L - 1.9, 0.5, 2.3); pane('door', f, o, L - 1.6, L - 0.6, 0.03, 2.2);
        const s = wq(f, o, 0.4, L - 1.8, 0.3, 0.5, 0.06); bt(wm).quad(s[0], s[1], s[2], s[3], { c: rgb('#8a6a48') });
      }
    }
    if (o.sign) sign(o.sign.text, wq(f, o, 0.35, L - 0.35, 2.58, 3.2, 0.035), Object.assign({ glow: true }, o.sign));
    if (o.awn) {
      const c = rgb(o.awn), y0 = 2.5, y1 = 2.12, d = o.awnD || 1.15;
      if (f === 's') { bt('cloth').slab([o.x0, y1, zf + d], [o.x1, y1, zf + d], [o.x1, y0, zf], [o.x0, y0, zf], 0.03, { tu: 0.8, c }); col.ramp(o.x0, zf, o.x1, zf + d, 'z', y0, y1, 0.05); }
      else { bt('cloth').slab([o.x1, y1, zf - d], [o.x0, y1, zf - d], [o.x0, y0, zf], [o.x1, y0, zf], 0.03, { tu: 0.8, c }); col.ramp(o.x0, zf - d, o.x1, zf, 'z', y1, y0, 0.05); }
    }
    if (h > 5) { windowsRow(o, f, 3.75, { lit: 0.6 }); windowsRow(o, f === 's' ? 'n' : 's', 3.75, { lit: 0.4 }); }
    if (o.roof === 'gable') gable(o.x0, o.z0, o.x1, o.z1, h, { mat: o.roofMat || 'kawara', ridge: 'x', over: 0.4, pitch: 0.4, wallMat: wm, wallTint: tint, tint: o.roofTint ? rgb(o.roofTint) : null });
    else flatRoof(o.x0, o.z0, o.x1, o.z1, h);
    DR.shop(o, h, tint);
    // 裏口
    const bf = f === 's' ? 'n' : 's';
    pane('door', bf, o, 0.5, 1.4, 0.03, 2.0);
    return { zf, out, h };
  }

  const K = { Cone: THREE.ConeGeometry, Cyl: THREE.CylinderGeometry, Torus: THREE.TorusGeometry, Sphere: THREE.SphereGeometry, Box: THREE.BoxGeometry, bt, box, flat, cyl, hcyl, sph, wall, gable, flatRoof, house, sign, wq, pane, windowsRow, acUnit, crate, cardboard, bin, pot, card, weeds, tree, climbBranches, stump, pole, wire, wireBar, vending, car, bicycle, bench, paperLantern, unitCyl, DR, C, TU, R, rr, col, info, group, mat4 };
  K.DR = DR = dressKit({ bt, wq, sideLen, C, unitCyl, hcyl, cyl, wireBar, group: () => group });
  const IN = insideKit(K); // 中に はいれる たてもの

  // ================= 地面 =================
  flat('asphalt', -70, -70, 70, 64, -0.01); // 南がわは 港（port.js）
  // 白線と側溝
  const WL = rgb('#d9d8d0');
  const flatG = (x0, z0, x1, z1) => bt('gutter').quad([x0, 0.006, z1], [x1, 0.006, z1], [x1, 0.006, z0], [x0, 0.006, z0], { uv: [x0 / 1.2, 0, x1 / 1.2, 1] });
  for (const s of [-1, 1]) {
    for (const [a, b] of [[-46, -2.6], [2.6, 46]]) { flat('paint', a, s * 2.75 - 0.06, b, s * 2.75 + 0.06, 0.004, WL); flatG(a, s > 0 ? 2.95 : -3.3, b, s > 0 ? 3.3 : -2.95); }
    for (const [a, b] of [[-44, -3.4], [3.4, 44]]) flat('paint', s * 2.2 - 0.06, a, s * 2.2 + 0.06, b, 0.004, WL);
  }
  for (let i = 0; i < 6; i++) { flat('paint', -2.3 + i * 0.82, -4.6, -2.3 + i * 0.82 + 0.45, -3.3, 0.004, WL); flat('paint', -2.3 + i * 0.82, 3.3, -2.3 + i * 0.82 + 0.45, 4.6, 0.004, WL); }
  flat('paint', -2.4, -5.2, 0, -4.9, 0.004, WL); flat('paint', 0, 4.9, 2.4, 5.2, 0.004, WL);
  for (const [mx, mz] of [[0.6, -9], [-0.8, 16], [-18, 0.9], [22, -0.7], [0.5, -27]]) DR.manhole(mx, mz);
  DR.road(-44, -2.6, 44, 2.6, 16); DR.road(-2.1, -42, 2.1, 42, 16); DR.road(-44, 60, 44, 63.4, 9);
  DR.roadText('止まれ', -1.2, -7.3, 1); DR.roadText('止まれ', 1.2, 7.3, -1);

  // ================= 北西：商店と裏路地 =================
  flat('pave', -46, -12, -2.5, -3.3, 0.012, rgb('#fff0dc'));
  // 魚屋
  const fish = { x0: -14, x1: -7, z0: -11.5, z1: -3.3 };
  shop({ ...fish, face: 's', kind: 'open', wall: '#bfe9ff', sign: { text: '鮮魚 魚はる', bg: '#1565c8', fg: '#f4f0e6' }, awn: '#2f8cf0' });
  box('planks', -12.6, 0, -4.1, -8.4, 0.62, -2.9, C.woodLight);
  for (let i = 0; i < 4; i++) {
    const bx = -12.35 + i * 1.02;
    box('plain', bx, 0.62, -4.0, bx + 0.9, 0.78, -3.05, rgb('#f2f4f4'));
    bt('plain').box(bx + 0.04, 0.74, -3.96, bx + 0.86, 0.79, -3.09, { c: rgb('#dfeaf0') });
    for (let k = 0; k < 4; k++) sph('glossy', bx + 0.14 + k * 0.2, 0.815, -3.5 + rr(-0.25, 0.25), 0.045, 0.035, 0.16, rgb(['#8aa0b4', '#b8c4cc', '#d8846a', '#6f8296'][(i + k) % 4]));
  }
  info.points.fishCounter = { x: -10.5, y: 0.79, z: -3.5 };
  info.points.gen = { x: -10.5, y: 0.02, z: -5.4, yaw: 0 };
  bin(-7.6, -4.2, rgb('#9a9c9e'));
  paperLantern(-13.6, 2.25, -3.15, C.white);
  // 八百屋
  const yao = { x0: -22, x1: -15, z0: -11.5, z1: -3.3 };
  shop({ ...yao, face: 's', kind: 'open', wall: '#fff0b0', sign: { text: '八百清', bg: '#18a04e', fg: '#f6f1df' }, awn: '#2fbf5e' });
  for (let i = 0; i < 5; i++) {
    const bx = -21.4 + i * 1.22, cc = ['#d9772b', '#b8382c', '#5c9a48', '#d8b23a', '#8a4a9a'][i];
    box('planks', bx, 0, -4.2, bx + 1.0, 0.45, -3.0, C.wood);
    for (let k = 0; k < 9; k++) sph('plain', bx + 0.16 + (k % 3) * 0.33, 0.5, -3.95 + Math.floor(k / 3) * 0.35, 0.085, 0.075, 0.085, rgb(cc, rr(0.8, 1.1)));
  }
  // 雑貨（シャッター）・喫茶
  shop({ x0: -29.5, x1: -23, z0: -11.5, z1: -3.3, face: 's', kind: 'shutter', h: 6.0, wall: '#ffc6b8', sign: { text: 'たばこ・雑貨　まるや', bg: '#ffffff', fg: '#e0453a' }, shutter: '#8fd4ff' });
  shop({ x0: -37, x1: -30.5, z0: -11.5, z1: -3.3, face: 's', kind: 'room', inC: rgb('#ffe8c0'), wall: '#d08a4e', wallMat: 'boards', sign: { text: '喫茶 こもれび', bg: '#1f8a6a', fg: '#fff6c8' }, awn: '#ff7a4a', roof: 'gable' });
  IN.cafe({ x0: -37, x1: -30.5, z0: -11.5, z1: -3.3 });
  pot(-36.3, -2.95, 0, rgb('#d94b6a')); pot(-32.6, -2.95, 0, rgb('#e9c53c'));
  box('stucco', -46, 0, -12, -38, 7.6, -3.3, rgb('#c8f0ec')); flatRoof(-46, -12, -38, -3.3, 7.6);
  windowsRow({ x0: -46, x1: -38, z0: -12, z1: -3.3 }, 's', 1.2, { lit: 0.7 }); windowsRow({ x0: -46, x1: -38, z0: -12, z1: -3.3 }, 's', 4.2, { lit: 0.5 }); windowsRow({ x0: -46, x1: -38, z0: -12, z1: -3.3 }, 'e', 4.2);
  sign('みなみ医院', wq('s', { x0: -46, x1: -38, z0: -12, z1: -3.3 }, 1.5, 6.5, 6.4, 7.2, 0.04), { bg: '#f4f4f0', fg: '#2f6f8f' });
  // 角：自動販売機とポスト
  const v1 = vending(-5.3, -4.3, 's', '#e9e9e6'); vending(-4.15, -4.3, 's', '#c03a30');
  cyl('glossy', -3.15, 0, -4.1, 0.2, 1.05, rgb('#c0392b'), { seg: 12 }); cyl('glossy', -3.15, 1.05, -4.1, 0.23, 0.08, rgb('#a52f24'), { seg: 12, col: false });
  bench(-5.6, -8.5, 'z');
  box('block', -6.6, 0, -11.9, -2.6, 1.5, -11.75); // 角の区画の奥のへい
  // 裏路地
  crate(-12.7, -12.05, 0, C.yellow); crate(-12.7, -12.05, 0.32, C.yellow); crate(-13.25, -12.05, 0, C.red);
  box('tin', -9.2, 0, -12.45, -7.3, 1.9, -11.55, rgb('#8fa3a8'));
  acUnit(-10.4, -11.75); bin(-11.3, -12.0); bin(-16.2, -12.0, rgb('#5a8a5a'));
  acUnit(-18.5, -11.75); crate(-20.3, -12.0, 0, C.green); cardboard(-21.1, -12.0, 0); cardboard(-21.05, -12.05, 0.35, 0.4, 0.34, 0.3);
  acUnit(-25, -11.75); acUnit(-27, -11.75, 1.4); box('metal', -27.45, 1.32, -11.95, -26.55, 1.4, -11.6, C.steel);
  bin(-31.5, -12.0); cardboard(-33, -12.1, 0, 0.6, 0.45, 0.4); bicycle(-35, -12.4, 'x', C.red);
  weeds(-38, -15, -3, -14.2, 26);
  for (let i = 0; i < 5; i++) pot(-20 + i * 3.4 + rr(-0.5, 0.5), -14.6, 0, i % 2 ? rgb('#d94b6a') : null);

  // ================= トメさんの家 =================
  const tome = { x0: -19.5, x1: -8.5, z0: -30, z1: -22.5 };
  flat('dirt', -22, -31, -4, -15, 0.012); flat('grass', -20.5, -21, -5, -15.4, 0.02);
  wall(-22, -15, -4, -15, 1.5); wall(-22, -31, -4, -31, 1.5); wall(-22, -31, -22, -15, 1.5);
  wall(-4, -31, -4, -19.6, 1.5); wall(-4, -17.9, -4, -15, 1.5);
  box('stone', -4.14, 0, -19.75, -3.86, 1.7, -19.5); box('stone', -4.14, 0, -18.0, -3.86, 1.7, -17.75);
  sign('とめ', [[-3.85, 1.2, -17.8], [-3.85, 1.2, -17.95], [-3.85, 1.45, -17.95], [-3.85, 1.45, -17.8]], { bg: '#e9e2d0', fg: '#333', w: 128, h: 128, vertical: false });
  const th = IN.tomeHouse(tome);
  // えんがわ（下にもぐれる）
  bt('planks').box(-18.7, 0.36, -22.5, -9.3, 0.45, -21.25, { tu: 1, c: C.woodLight }); col.box(-18.7, 0.34, -22.5, -9.3, 0.45, -21.25);
  for (let x = -18.5; x <= -9.4; x += 1.5) box('planks', x - 0.05, 0, -21.4, x + 0.05, 0.36, -21.3, C.woodDark, { col: false });
  for (const x of [-18.6, -14, -9.4]) cyl('planks', x, 0.45, -21.33, 0.06, 2.3, C.woodDark, { seg: 6, col: false });
  box('stone', -14.5, 0, -21.2, -13.5, 0.2, -20.7);
  box('plain', -12.85, 0.45, -22.25, -12.15, 0.52, -21.6, rgb('#7a3f5a'), { col: false });
  cyl('glossy', -16.6, 0.45, -21.8, 0.09, 0.05, rgb('#d9d4c4'), { col: false, seg: 10 });
  info.points.tomeSeat = { x: -12.5, y: 0.52, z: -21.9, yaw: 0 };
  info.points.tomeBowl = { x: -16.6, y: 0.45, z: -21.8 };
  info.points.tomeBed = { x: -17.6, y: 0.45, z: -21.9 };
  box('plain', -18.0, 0.45, -22.2, -17.2, 0.53, -21.55, rgb('#c8b89a'), { col: false });
  for (let i = 0; i < 5; i++) box('stone', -5.2 - i * 1.35, 0, -18.95 - i * 0.42, -4.6 - i * 1.35, 0.03, -18.45 - i * 0.42, null, { col: false });
  // かきの木と枝
  tree(-6.4, -20.4, { h: 5.4, r: 2.0, trunk: 0.16, tint: '#7cc83c', cards: 46 });
  branch(-6.4, -20.4, -4.5, -20.4, 1.38); branch(-8.9, -21.15, -6.4, -21.15, 2.36); branch(-6.4, -21.15, -6.4, -20.4, 2.36, 0.1);
  for (let i = 0; i < 9; i++) sph('glossy', -6.4 + rr(-1.6, 1.6), rr(2.9, 4.4), -20.4 + rr(-1.6, 1.6), 0.07, 0.065, 0.07, rgb('#e07a22'));
  box('tin', -21.65, 0, -17.2, -19.95, 1.9, -15.3, rgb('#7f97a0'));
  // 物干し
  cyl('metal', -16.5, 0, -17.2, 0.03, 1.9, C.steel, { seg: 6 }); cyl('metal', -11.5, 0, -17.2, 0.03, 1.9, C.steel, { seg: 6 });
  bt('metal').box(-16.6, 1.84, -17.22, -11.4, 1.88, -17.18, { c: C.steel });
  for (let i = 0; i < 4; i++) { const x = -15.9 + i * 1.15; bt('cloth').quad([x, 1.05, -17.2], [x + 0.75, 1.05, -17.2], [x + 0.75, 1.84, -17.2], [x, 1.84, -17.2], { tu: 5, c: [C.white, rgb('#a8c0d8'), rgb('#e8c8b0'), C.white][i], two: true }); }
  lantern(-20.2, -19.6);
  for (const [x, z] of [[-6.1, -19.9], [-6.5, -20.9], [-6.6, -21.9], [-6.9, -22.9]]) box('stone', x - 0.32, 0, z - 0.28, x + 0.32, 0.03, z + 0.28, null, { col: false }); // げんかんへの とびいし
  for (let i = 0; i < 6; i++) pot(-18.2 + i * 1.6 + rr(-0.2, 0.2), -20.9, 0, [rgb('#d94b6a'), rgb('#e9c53c'), null][i % 3]);
  weeds(-21.5, -30.8, -8, -30.2, 14); weeds(-8, -30, -4.5, -22, 10);

  // ================= 神社 =================
  flat('gravel', -46, -44, -24, -16.5, 0.012); flat('stone', -36, -34.2, -34, -16.5, 0.02);
  wall(-46, -16.5, -36.9, -16.5, 1.0, 'stone'); wall(-33.1, -16.5, -24, -16.5, 1.0, 'stone'); wall(-24, -44, -24, -16.5, 1.6);
  for (const x of [-36.6, -33.4]) { cyl('glossy', x, 0, -17.5, 0.2, 4.0, C.verm, { seg: 12 }); cyl('plain', x, 0, -17.5, 0.26, 0.4, C.dark, { seg: 12, col: false }); }
  box('glossy', -37.7, 4.0, -17.72, -32.3, 4.28, -17.28, C.verm); box('plain', -37.9, 4.28, -17.76, -32.1, 4.4, -17.24, C.dark, { col: false });
  box('glossy', -37.2, 3.2, -17.6, -32.8, 3.4, -17.4, C.verm);
  lantern(-37.4, -24); lantern(-32.6, -24);
  // 手水舎
  for (const [x, z] of [[-41, -27], [-39, -27], [-41, -25], [-39, -25]]) cyl('planks', x, 0, z, 0.07, 2.0, C.woodDark, { seg: 6 });
  gable(-41.1, -27.1, -38.9, -24.9, 2.0, { ridge: 'x', over: 0.35, pitch: 0.5, wallMat: 'boards', wallTint: C.woodDark });
  box('stone', -40.7, 0, -26.4, -39.3, 0.62, -25.6); flat('water', -40.55, -26.25, -39.45, -25.75, 0.6);
  // 拝殿
  box('stone', -39.6, 0, -42.2, -30.4, 0.5, -35);
  for (let i = 0; i < 3; i++) box('stone', -36.6, 0, -35, -33.4, 0.5 - (i + 1) * 0.125, -35 + 0.3 * (i + 1));
  const hai = { x0: -38.5, x1: -31.5, z0: -41.5, z1: -36 };
  box('boards', hai.x0, 0.5, hai.z0, hai.x1, 3.6, hai.z1, rgb('#c8502c'));
  pane('shoji', 's', hai, 0.6, 2.6, 0.7, 2.7); pane('shoji', 's', hai, 4.4, 6.4, 0.7, 2.7);
  bt('boards').quad(...wq('s', hai, 2.7, 4.3, 0.52, 2.9, 0.04), { tu: 1, c: rgb('#3c2a1e') });
  const hr = gable(hai.x0, hai.z0, hai.x1, hai.z1, 3.6, { ridge: 'x', over: 1.4, pitch: 0.62, wallMat: 'boards', wallTint: rgb('#c8502c') });
  for (const x of [-38.3, -31.7]) cyl('glossy', x, 0.5, -35.3, 0.11, 2.3, C.verm, { seg: 8 });
  box('boards', -35.6, 0.5, -35.85, -34.4, 1.02, -35.3, rgb('#8a5a30'));
  cyl('plain', -35, 1.3, -35.5, 0.025, 1.6, rgb('#d8c9a0'), { col: false, seg: 5 }); sph('metal', -35, 2.95, -35.5, 0.13, 0.13, 0.13, C.yellow);
  info.points.offering = { x: -35, y: 0.5, z: -34.9 };
  // ご神木
  const sx = -27.6, sz = -27;
  cyl('bark', sx, 0, sz, 0.85, 10, rgb('#8a7a6a'), { rt: 0.55, seg: 14, sv: 6, su: 4 });
  tree(sx, sz, { h: 15, r: 5.6, trunk: 0.01, tint: '#4fb04a', cards: 190, leaf: 1.5 });
  bt('plain').add(new THREE.TorusGeometry(0.86, 0.06, 6, 20), mat4(sx, 1.5, sz, Math.PI / 2, 0, 0), { c: rgb('#d8c9a0') });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3, px = sx + Math.cos(a) * 0.93, pz = sz + Math.sin(a) * 0.93; bt('plain').box(px - 0.05, 1.12, pz - 0.05, px + 0.05, 1.44, pz + 0.05, { c: C.white }); }
  branch(-29.9, -36.7, -29.9, -27.3, 5.25, 0.22); branch(-29.9, -27.3, sx, -27.3, 5.25, 0.22);
  branch(-28.62, -28.7, -28.62, -25.4, 6.4, 0.2); branch(-29.0, -25.6, -24.9, -25.6, 7.6, 0.18);
  // まわりの杉
  for (let i = 0; i < 9; i++) tree(-44.6 + rr(-0.4, 0.4), -43 + i * 3.1, { h: rr(9, 12), r: 1.7, trunk: 0.2, tint: '#359a58', cards: 30, leaf: 1.2 });
  for (let i = 0; i < 6; i++) tree(-41 + i * 3.2, -43.3 + rr(-0.3, 0.3), { h: rr(9, 12), r: 1.8, trunk: 0.2, tint: '#359a58', cards: 30, leaf: 1.2 });
  box('stone', -32.3, 0, -20.5, -31.7, 0.9, -20.2); sign('ねこみや神社', [[-32.25, 0.25, -20.19], [-31.75, 0.25, -20.19], [-31.75, 0.85, -20.19], [-32.25, 0.85, -20.19]], { bg: '#8f8f8a', fg: '#222', w: 128, h: 256, vertical: true });

  // ================= 北の家なみ（西） =================
  flat('dirt', -22, -44, -2.5, -33, 0.012);
  house({ x0: -20, x1: -11, z0: -43, z1: -35.6, floors: 2, wall: '#ffe58c', roof: 'slate', roofTint: '#e8683c', ridge: 'x', door: { side: 's', at: 0.3 }, pitch: 0.38, over: 0.45 });
  wall(-22, -33, -9.6, -33, 1.4); wall(-5.2, -33, -3.6, -33, 1.4); wall(-3.6, -44, -3.6, -33, 1.4);
  car(-7.4, -39.5, 'z', 1, '#d8dadc');
  tree(-21, -34.6, { h: 4.5, r: 1.5, cards: 30 }); weeds(-21.5, -43.5, -4, -33.4, 16);

  // ================= 北東：商店 =================
  flat('pave', 2.5, -12, 46, -3.3, 0.012, rgb('#fff0dc'));
  shop({ x0: 3.5, x1: 10.5, z0: -11.5, z1: -3.3, face: 's', kind: 'room', h: 6.0, wall: '#ffd9e2', door: '#d2622a', doorF: '#ffffff', inC: rgb('#fff6e8'), sign: { text: 'ベーカリー こむぎ', bg: '#fffbe8', fg: '#d2622a' }, awn: '#ff8fae' });
  IN.bakery({ x0: 3.5, x1: 10.5, z0: -11.5, z1: -3.3 });
  shop({ x0: 11.5, x1: 18, z0: -11.5, z1: -3.3, face: 's', kind: 'room', inC: rgb('#fff0c8'), wall: '#7a8ed8', wallMat: 'boards', door: '#f08a1e', sign: { text: '古本 つくし堂', bg: '#3a46a8', fg: '#fff3a8' }, roof: 'gable' });
  IN.books({ x0: 11.5, x1: 18, z0: -11.5, z1: -3.3 });
  box('planks', 12.0, 0, -3.2, 13.6, 0.75, -2.85, C.wood); for (let i = 0; i < 9; i++) bt('plain').box(12.05 + i * 0.17, 0.75, -3.15, 12.19 + i * 0.17, 0.98, -2.9, { c: rgb(['#8a3a2a', '#2a5a7a', '#c9b27a', '#3a6a4a'][i % 4]) });
  // 銭湯
  const sento = { x0: 19.5, x1: 31.5, z0: -14, z1: -3.3 };
  IN.sento(sento);
  bt('stone').quad(...wq('s', sento, 0, 4.6, 0.02, 1.0, 0.02), { tu: 1.2 }); bt('stone').quad(...wq('s', sento, 7.4, 12, 0.02, 1.0, 0.02), { tu: 1.2 });
  const sr = gable(sento.x0, sento.z0, sento.x1, sento.z1, 4.6, { ridge: 'z', over: 0.7, pitch: 0.5, wallTint: rgb('#ffe6a8') });
  bt('kawara').slab([23.4, 2.6, -2.2], [27.6, 2.6, -2.2], [27.6, 3.0, -3.3], [23.4, 3.0, -3.3], 0.1, { tu: 0.9 }); col.ramp(23.4, -3.3, 27.6, -2.2, 'z', 3.0, 2.6, 0.12);
  cyl('planks', 23.6, 0, -2.4, 0.07, 2.55, C.woodDark, { seg: 6 }); cyl('planks', 27.4, 0, -2.4, 0.07, 2.55, C.woodDark, { seg: 6 });
  sign('松の湯', wq('s', sento, 3.8, 8.2, 3.3, 4.2, 0.04), { bg: '#ffffff', fg: '#e0453a' });
  crate(18.42, -6.2, 0, rgb('#c9a23a')); crate(18.42, -6.2, 0.31, rgb('#c9a23a'));
  box('tin', 18.08, 0, -7.25, 18.74, 1.6, -6.6, rgb('#8a9aa0'));
  box('planks', 18.05, 0, -9.5, 18.75, 2.82, -7.35, C.woodDark); box('tin', 18.0, 2.82, -9.56, 18.8, 2.9, -7.3, rgb('#7a8088'));
  cyl('concrete', 29.6, 0, -12.8, 0.6, 14.5, null, { rt: 0.7, seg: 12 }); cyl('plain', 29.6, 14.5, -12.8, 0.44, 0.5, C.dark, { seg: 12, col: false });
  shop({ x0: 32.5, x1: 38.5, z0: -11.5, z1: -3.3, face: 's', kind: 'room', wall: '#d6f6ff', door: '#19a8e0', doorF: '#ffffff', inC: rgb('#f4fbff'), sign: { text: 'コインランドリー', bg: '#19a8e0', fg: '#ffffff' } });
  IN.laundry({ x0: 32.5, x1: 38.5, z0: -11.5, z1: -3.3 });
  box('stucco', 39.5, 0, -14, 46, 9, -3.3, rgb('#ffc8c0')); flatRoof(39.5, -14, 46, -3.3, 9);
  for (const y of [1.2, 4.0, 6.8]) { windowsRow({ x0: 39.5, x1: 46, z0: -14, z1: -3.3 }, 's', y, { lit: 0.6 }); windowsRow({ x0: 39.5, x1: 46, z0: -14, z1: -3.3 }, 'w', y, { lit: 0.5 }); }
  // 裏路地（東）
  acUnit(5.5, -11.75); bin(7.2, -12.0); crate(9.3, -12.0, 0, C.yellow); crate(9.3, -12.0, 0.32, C.red); cardboard(12.8, -12.05, 0); acUnit(15.2, -11.75);
  bicycle(17, -12.5, 'x', C.green); cardboard(33.4, -12.0, 0, 0.6, 0.45, 0.42); acUnit(35.6, -11.75); bin(37.4, -12.0);
  weeds(3, -15, 19, -14.3, 14);

  // ================= ソラの家 =================
  const sora = { x0: 7, x1: 16, z0: -30, z1: -22.5 };
  flat('dirt', 4.5, -31, 19.8, -16, 0.012); flat('grass', 5, -22.3, 16.2, -16.4, 0.02);
  wall(4.5, -16, 19.8, -16, 1.25, 'hedge'); wall(4.5, -31, 19.8, -31, 1.4); wall(19.8, -31, 19.8, -16, 1.4);
  wall(4.5, -31, 4.5, -25.3, 1.1, 'hedge'); wall(4.5, -22.8, 4.5, -16, 1.1, 'hedge');
  IN.soraHouse(sora);
  // ベランダ（さくのすきまは通れる）
  bt('concrete').box(8.6, 2.93, -22.5, 15.4, 3.05, -21.3, { tu: 2 }); col.box(8.6, 2.93, -22.5, 15.4, 3.05, -21.3);
  for (let x = 8.65; x <= 15.4; x += 0.28) cyl('metal', x, 3.05, -21.34, 0.012, 0.95, C.white, { col: false, seg: 4 });
  box('metal', 8.6, 3.98, -21.38, 15.4, 4.04, -21.3, C.white); box('metal', 8.6, 3.98, -22.5, 8.66, 4.04, -21.3, C.white); box('metal', 15.34, 3.98, -22.5, 15.4, 4.04, -21.3, C.white);
  acUnit(14.6, -22.2, 3.05);
  box('plain', 9.3, 3.05, -22.3, 10.1, 3.13, -21.7, rgb('#d8a0a8'), { col: false });
  info.points.soraBed = { x: 9.7, y: 3.13, z: -22.0 };
  box('tin', 5.9, 0, -21.9, 7.5, 1.9, -20.4, rgb('#b8b0a0'));
  cyl('glossy', 12.4, 0, -20.6, 0.1, 0.05, rgb('#e6d9c0'), { col: false, seg: 10 });
  info.points.soraBowl = { x: 12.4, y: 0.02, z: -20.6 };
  // カーポート
  car(17.9, -26.6, 'z', 1, '#7aa0c0');
  for (const [x, z] of [[16.5, -29], [19.4, -29], [16.5, -22.5], [19.4, -22.5]]) cyl('metal', x, 0, z, 0.045, 2.3, C.steel, { seg: 6 });
  box('glossy', 16.3, 2.3, -29.3, 19.6, 2.36, -22.2, rgb('#b8c4cc'));
  tree(6.2, -18, { h: 4.6, r: 1.5, cards: 32, tint: '#74c444' });
  for (let i = 0; i < 4; i++) pot(8 + i * 1.3, -22.25, 0, rgb(['#d94b6a', '#e9c53c', '#8a6fc0', '#e88a4a'][i]));
  bicycle(5.4, -28.6, 'z', rgb('#d9772b'));

  // ================= 駐車場とアパート =================
  flat('gravel', 22, -21.3, 42.5, -15.5, 0.012);
  wall(22, -21.5, 42.5, -21.5, 1.6); wall(42.5, -21.5, 42.5, -15.5, 1.6);
  car(24.8, -18.4, 'z', -1, '#c9c9c4'); car(28.6, -18.5, 'z', -1, '#2f3a4a'); car(35.2, -18.4, 'z', -1, '#e8e6e0', 'truck');
  vending(41.6, -18.2, 'w', '#3f6fb0');
  sign('月極駐車場', [[22.05, 1.9, -15.6], [24.4, 1.9, -15.6], [24.4, 2.5, -15.6], [22.05, 2.5, -15.6]], { bg: '#f1f1ec', fg: '#1f4f9a', two: true });
  cyl('metal', 22.2, 0, -15.6, 0.04, 2.5, C.steel, { seg: 6 }); cyl('metal', 24.3, 0, -15.6, 0.04, 2.5, C.steel, { seg: 6 });
  const apt = { x0: 23, x1: 41, z0: -30, z1: -24.6 };
  flat('concrete', 22, -31, 46, -21.6, 0.012);
  box('stucco', apt.x0, 0, apt.z0, apt.x1, 5.6, apt.z1, rgb('#ffcf8a'));
  for (let i = 0; i < 4; i++) for (const y of [0.03, 3.03]) { pane('door', 's', apt, 0.9 + i * 4.5, 1.8 + i * 4.5, y, y + 2.0); pane(R() < 0.6 ? 'winLit' : 'winDark', 's', apt, 2.3 + i * 4.5, 3.9 + i * 4.5, y + 0.9, y + 1.9); }
  windowsRow(apt, 'n', 1.2, { n: 4 }); windowsRow(apt, 'n', 4.0, { n: 4 });
  bt('concrete').box(23, 2.9, -24.6, 41.0, 3.0, -23.4, { tu: 2 }); col.box(23, 2.9, -24.6, 41.0, 3.0, -23.4);
  for (let x = 23.05; x <= 41; x += 0.3) cyl('metal', x, 3.0, -23.44, 0.012, 1.0, rgb('#7a8a8a'), { col: false, seg: 4 });
  box('metal', 23, 3.96, -23.48, 41, 4.02, -23.4, rgb('#7a8a8a')); box('metal', 23, 3.96, -24.6, 23.06, 4.02, -23.4, rgb('#7a8a8a'));
  for (const x of [23.1, 27.6, 32.1, 36.6, 40.9]) cyl('metal', x, 0, -23.46, 0.05, 2.9, rgb('#7a8a8a'), { seg: 6 });
  for (let i = 0; i < 16; i++) box('concrete', 45.0 - (i + 1) * 0.25, 0, -24.5, 45.0 - i * 0.25, (i + 1) * 0.1875, -23.5);
  box('concrete', 41.0, 2.9, -24.6, 41.2, 3.0, -23.4);
  for (const px of [28.2, 33.6]) { box('planks', px, 3.78, -23.5, px + 2.6, 4.05, -23.12, C.woodDark); acUnit(px + 2.15, -23.31, 4.05); for (let i = 0; i < 4; i++) card(px + 0.4 + i * 0.6, 4.22, -23.3, 0.36, rgb(['#d94b6a', '#e9c53c', '#8a6fc0', '#e88a4a'][i], 1.1)); }
  // 屋上（ろうかの手すりから登れる）
  flatRoof(22.7, -30.3, 41.3, -23.62, 5.6); bt('concrete').box(22.7, 5.45, -30.3, 41.3, 5.6, -23.62, { tu: 2, skip: 'y+' }); col.box(22.7, 5.45, -30.3, 41.3, 5.6, -23.62);
  cyl('metal', 36, 5.6, -28, 0.7, 1.3, C.steel, { seg: 14 }); acUnit(27, -29, 5.6);
  sign('ひだまり荘', wq('e', apt, 1.2, 4.2, 4.2, 5.0, 0.04), { bg: '#ffffff', fg: '#f0762a' });
  acUnit(25.6, -23.9, 3.0); bicycle(30, -23.9, 'x', C.blue); bicycle(31.8, -23.9, 'x', rgb('#888')); bin(38.5, -23.9);
  // 北の家なみ（東）
  flat('dirt', 4.5, -44, 46, -33, 0.012);
  IN.mitsuHouse({ x0: 6, x1: 15, z0: -43, z1: -35.5 });
  house({ x0: 20, x1: 29.5, z0: -43, z1: -36, floors: 1, wallMat: 'tin', wall: '#8fe0a8', roof: 'tin', roofTint: '#f0693f', ridge: 'x', door: { side: 's', at: 0.4 }, pitch: 0.3, over: 0.4 });
  house({ x0: 33, x1: 42, z0: -43, z1: -35.5, floors: 2, wall: '#ffd0b8', roof: 'kawara', ridge: 'z', door: { side: 's', at: 0.5 } });
  wall(4.5, -33, 46, -33, 1.4); tree(17.5, -39, { h: 6, r: 2.2 }); tree(31, -41, { h: 5, r: 1.7, cards: 36 }); weeds(5, -43.5, 45, -33.5, 24);

  // ================= 南西：商店 =================
  flat('pave', -46, 3.3, -2.5, 11, 0.012, rgb('#fff0dc'));
  bicycle(-5.7, 5.2, 'z', C.blue); bicycle(-4.9, 5.3, 'z', C.red); bicycle(-4.1, 5.15, 'z', rgb('#666')); bench(-4.6, 9.3, 'x');
  shop({ x0: -13.5, x1: -7, z0: 3.3, z1: 11, face: 'n', kind: 'glass', wall: '#ffffff', sign: { text: 'とうふ 大豆屋', bg: '#f4f4ee', fg: '#1f78d0' }, awn: '#7fd0ff' });
  const dagashi = { x0: -20.5, x1: -14.5, z0: 3.3, z1: 11 };
  shop({ ...dagashi, face: 'n', kind: 'open', h: 6.0, wall: '#ffb23a', wallMat: 'boards', sign: { text: 'だがし みよし', bg: '#f0432f', fg: '#fff3d0' }, awn: '#ffd028', roof: 'gable' });
  for (let i = 0; i < 4; i++) { const bx = -19.9 + i * 1.25; box('planks', bx, 0, 3.0, bx + 1.05, 0.5, 4.1, C.wood); for (let k = 0; k < 6; k++) bt('glossy').box(bx + 0.06 + (k % 3) * 0.33, 0.5, 3.1 + Math.floor(k / 3) * 0.45, bx + 0.33 + (k % 3) * 0.33, 0.62, 3.5 + Math.floor(k / 3) * 0.45, { c: rgb(['#e24a3a', '#f0c23a', '#4a9ae2', '#5ac06a', '#e27ab0', '#f08a2c'][(i + k) % 6]) }); }
  for (let i = 0; i < 2; i++) { const gx = -14.2 + i * 0.55; box('glossy', gx - 0.22, 0, 2.95, gx + 0.22, 1.0, 3.3, rgb(i ? '#e24a3a' : '#4a9ae2')); sph('glass', gx, 1.18, 3.12, 0.2, 0.2, 0.2); }
  shop({ x0: -27.5, x1: -21.5, z0: 3.3, z1: 11, face: 'n', kind: 'shutter', wall: '#e8f6ff', sign: { text: 'クリーニング しろくま', bg: '#e9f1f5', fg: '#1f8fe0' }, shutter: '#a8e8f0' });
  shop({ x0: -34.5, x1: -28.5, z0: 3.3, z1: 11, face: 'n', kind: 'room', wall: '#f2503a', door: '#d8261a', doorF: '#fff2a0', inC: rgb('#fff0d0'), sign: { text: '中華そば 一番', bg: '#fff2a0', fg: '#d8261a' }, awn: '#ff3f30' });
  IN.ramen({ x0: -34.5, x1: -28.5, z0: 3.3, z1: 11 });
  paperLantern(-29.2, 1.9, 3.05, C.red); paperLantern(-33.8, 1.9, 3.05, C.red);
  IN.market({ x0: -46, x1: -35.5, z0: 3.3, z1: 11 }); flatRoof(-46, 3.3, -35.5, 11, 8);
  windowsRow({ x0: -46, x1: -35.5, z0: 3.3, z1: 11 }, 'n', 4.6, { lit: 0.6 });
  sign('スーパー たけのこ', wq('n', { x0: -46, x1: -35.5, z0: 3.3, z1: 11 }, 1.5, 9, 3.0, 3.9, 0.04), { bg: '#3f8f4a', fg: '#ffffff', glow: true });
  acUnit(-9, 11.25); bin(-11, 11.4); crate(-16.5, 11.35, 0, C.red); crate(-16.5, 11.35, 0.32, C.red); crate(-17.05, 11.35, 0, C.yellow); cardboard(-23, 11.4, 0); acUnit(-25, 11.25); bin(-31, 11.4, rgb('#5a8a5a')); acUnit(-33, 11.25);

  // ================= 公園 =================
  flat('sand', -44, 14.5, -13, 41, 0.012); flat('grass', -44, 28, -26, 41, 0.02); flat('grass', -24, 33.5, -13.5, 41, 0.02); flat('grass', -44, 15, -33, 20, 0.02);
  wall(-44, 14.5, -30.5, 14.5, 1.0, 'hedge'); wall(-27, 14.5, -13, 14.5, 1.0, 'hedge'); wall(-13, 14.5, -13, 25.8, 1.0, 'hedge'); wall(-13, 28.7, -13, 41, 1.0, 'hedge');
  wall(-44, 41, -13, 41, 1.2, 'hedge'); wall(-44, 14.5, -44, 41, 1.6);
  for (const [x, z, h, turn] of [[-40.5, 17.5, 9, 0.8], [-19.5, 17.6, 8.5, 2.4], [-41, 38.5, 9.5, -0.8], [-16.5, 38.3, 8, -2.4], [-30.5, 34.5, 10, 0]]) {
    tree(x, z, { h, r: 3.5, trunk: 0.34, cards: 110, leaf: 1.25, tint: '#5fbf40' });
    // きりかぶ → いちばん したの えだ（1.25）→ らせんに うえへ。はっぱの なかまで のぼれる
    const n = Math.round((h - 3.3 - 1.25) / 0.62) + 1, q = Math.round(turn / (Math.PI / 4)) * (Math.PI / 4), sa = q - (n * Math.PI) / 4, sx = x + Math.cos(sa) * 0.95, sz = z + Math.sin(sa) * 0.95;
    climbBranches(x, z, { top: 1.25 + (n - 1) * 0.62, n, turn: q, L: 1.75, last: 2.3, k: 0.78, leaf: '#5fbf40' });
    stump(sx, sz, 0, 0.62, 0.46); col.box(sx - 0.38, 0, sz - 0.38, sx + 0.38, 0.62, sz + 0.38);
  }
  // ぶらんこ
  for (const x of [-36.4, -32.6]) { wireBar([x, 0, 20.2], [x, 2.3, 21], 0.035, C.blue); wireBar([x, 0, 21.8], [x, 2.3, 21], 0.035, C.blue); col.box(x - 0.06, 0, 20.9, x + 0.06, 2.3, 21.1); }
  wireBar([-36.4, 2.3, 21], [-32.6, 2.3, 21], 0.035, C.blue); col.box(-36.4, 2.24, 20.96, -32.6, 2.33, 21.04);
  for (const x of [-35.4, -33.6]) { wireBar([x - 0.22, 2.3, 21], [x - 0.22, 0.5, 21], 0.008, C.steel); wireBar([x + 0.22, 2.3, 21], [x + 0.22, 0.5, 21], 0.008, C.steel); box('planks', x - 0.25, 0.46, 20.9, x + 0.25, 0.5, 21.1, C.wood); }
  // すべり台
  for (let i = 0; i < 8; i++) box('metal', -24.4, 0, 19.5 + i * 0.14, -23.6, (i + 1) * 0.2, 19.64 + i * 0.14, C.yellow);
  box('metal', -24.5, 1.5, 20.6, -23.5, 1.6, 21.6, C.yellow);
  bt('metal').slab([-24.4, 0.15, 24.6], [-23.6, 0.15, 24.6], [-23.6, 1.6, 21.6], [-24.4, 1.6, 21.6], 0.05, { c: C.steel }); col.ramp(-24.4, 21.6, -23.6, 24.6, 'z', 1.6, 0.15, 0.06);
  for (const x of [-24.45, -23.55]) { wireBar([x, 1.6, 20.6], [x, 2.3, 20.6], 0.02, C.red); wireBar([x, 2.3, 20.6], [x, 2.3, 21.6], 0.02, C.red); wireBar([x, 1.6, 21.6], [x, 2.3, 21.6], 0.02, C.red); }
  for (const [x, z] of [[-24.4, 20.7], [-23.6, 20.7], [-24.4, 21.5], [-23.6, 21.5]]) cyl('metal', x, 0, z, 0.03, 1.5, C.yellow, { col: false, seg: 6 });
  // 砂場
  box('concrete', -22.2, 0, 27.8, -17.8, 0.16, 28.0); box('concrete', -22.2, 0, 32.0, -17.8, 0.16, 32.2); box('concrete', -22.2, 0, 28.0, -22.0, 0.16, 32.0); box('concrete', -18.0, 0, 28.0, -17.8, 0.16, 32.0);
  flat('sand', -22, 28, -18, 32, 0.06, rgb('#fff6dc')); sph('glossy', -19.2, 0.14, 30.6, 0.09, 0.09, 0.09, C.red); box('glossy', -20.9, 0.06, 29.1, -20.6, 0.26, 29.4, C.yellow, { col: false });
  bench(-28.5, 15.6, 'x'); bench(-38.4, 30, 'z'); bench(-15.2, 23.5, 'z');
  box('stone', -26.3, 0, 24.7, -25.7, 0.85, 25.3); cyl('metal', -30, 0, 26, 0.06, 4, C.steel, { seg: 8 }); sph('plain', -30, 4.2, 26, 0.33, 0.33, 0.12, C.white);
  bt('plain').box(-30.02, 4.2, 26.12, -29.98, 4.42, 26.13, { c: C.dark }); bt('plain').box(-30.0, 4.18, 26.12, -29.83, 4.22, 26.13, { c: C.dark });
  // トイレ
  box('stucco', -43.6, 0, 23, -40.6, 2.6, 26.6, rgb('#a8e8d0')); flatRoof(-43.8, 22.8, -40.4, 26.8, 2.6); pane('door', 'e', { x0: -43.6, x1: -40.6, z0: 23, z1: 26.6 }, 0.5, 1.4, 0.03, 2.0); pane('door', 'e', { x0: -43.6, x1: -40.6, z0: 23, z1: 26.6 }, 2.2, 3.1, 0.03, 2.0);
  // 池
  flat('water', -40.8, 32.2, -34.2, 37.8, 0.05); col.box(-40.8, -0.5, 32.2, -34.2, 0.04, 37.8, { tag: 'water' });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, px = -37.5 + Math.cos(a) * 3.55 * (1 + 0.06 * Math.sin(i * 5)), pz = 35 + Math.sin(a) * 3.0; const s = rr(0.22, 0.34); sph('stone', px, 0.08, pz, s, s * 0.6, s); col.box(px - s * 0.8, 0, pz - s * 0.8, px + s * 0.8, 0.2, pz + s * 0.8); }
  info.points.pond = { x: -37.5, z: 35 };
  // 木の遊具
  for (const [x, z] of [[-30.2, 18.2], [-27.2, 18.2], [-30.2, 20.6], [-27.2, 20.6], [-28.7, 18.2], [-28.7, 20.6]]) cyl('planks', x, 0, z, 0.08, 2.6, C.wood, { seg: 6 });
  box('planks', -30.3, 0.92, 18.1, -28.6, 1.0, 20.7, C.woodLight); box('planks', -28.8, 1.82, 18.1, -27.1, 1.9, 20.7, C.woodLight);
  bt('planks').slab([-31.9, 0.05, 20.2], [-31.9, 0.05, 18.6], [-30.3, 1.0, 18.6], [-30.3, 1.0, 20.2], 0.06, { tu: 1, c: C.wood }); col.ramp(-31.9, 18.6, -30.3, 20.2, 'x', 0.05, 1.0, 0.08);
  for (let i = 0; i < 10; i++) pot(-43 + i * 1.3, 15.2, 0, rgb(['#d94b6a', '#e9c53c', '#f2f2f2'][i % 3]));
  weeds(-43.5, 28.5, -26.5, 40.5, 30);
  // 西の境
  // ================= 南西の家 =================
  flat('dirt', -12.4, 14.5, -3.5, 25.8, 0.012); flat('dirt', -12.4, 28.7, -3.5, 41, 0.012); flat('stone', -13, 25.8, -2.5, 28.7, 0.018);
  wall(-12.4, 14.5, -3.5, 14.5, 1.4); wall(-3.5, 14.5, -3.5, 18.4, 1.4); wall(-3.5, 20.2, -3.5, 25.8, 1.4); wall(-12.4, 25.8, -3.5, 25.8, 1.4);
  house({ x0: -11.4, x1: -5.2, z0: 16, z1: 24, floors: 1, wallMat: 'tin', wall: '#7fc8f0', roof: 'tin', roofTint: '#ff8a4a', ridge: 'z', door: { side: 'e', at: 0.42 }, pitch: 0.32, over: 0.4 });
  wall(-12.4, 28.7, -3.5, 28.7, 1.4); wall(-3.5, 28.7, -3.5, 34.2, 1.4); wall(-3.5, 36, -3.5, 41, 1.4); wall(-12.4, 41, -3.5, 41, 1.4);
  IN.miyuHouse({ x0: -11.4, x1: -5.2, z0: 30.5, z1: 39.5 });
  acUnit(-4.9, 22.5); pot(-4.3, 19.0, 0, rgb('#d94b6a')); pot(-4.3, 35.0, 0, rgb('#e9c53c')); tree(-4.6, 39.6, { h: 4.2, r: 1.3, cards: 26 });

  // ================= 南東：商店 =================
  flat('pave', 2.5, 3.3, 46, 11, 0.012, rgb('#fff0dc'));
  shop({ x0: 3.5, x1: 10, z0: 3.3, z1: 11, face: 'n', kind: 'glass', h: 6.0, wall: '#ffe0a0', sign: { text: 'お食事処 たぬき', bg: '#d8481f', fg: '#f3e6c0' }, awn: '#e8542f', roof: 'gable' });
  paperLantern(4.2, 1.9, 3.05, C.red);
  shop({ x0: 11, x1: 17, z0: 3.3, z1: 11, face: 'n', kind: 'glass', wall: '#d8f5c8', sign: { text: 'たばこ', bg: '#ffffff', fg: '#b0281f' } });
  vending(17.6, 4.1, 'n', '#e9e9e6');
  shop({ x0: 18.5, x1: 25, z0: 3.3, z1: 11, face: 'n', kind: 'shutter', wall: '#ffd58a', sign: { text: '金物 かなづち屋', bg: '#3f6fe0', fg: '#ffffff' }, shutter: '#9fb8f0' });
  const hana = { x0: 26, x1: 33, z0: 3.3, z1: 11 };
  shop({ ...hana, face: 'n', kind: 'open', wall: '#fff0f5', sign: { text: '花 ひなた', bg: '#ffffff', fg: '#e8407a' }, awn: '#ff7fa8' });
  for (let i = 0; i < 6; i++) { const bx = 26.6 + i * 1.05; cyl('glossy', bx, 0, 3.0, 0.17, 0.4, rgb('#3f6fb0'), { rt: 1.2, seg: 10 }); card(bx, 0.62, 3.0, 0.55, rgb('#58c048')); for (let k = 0; k < 6; k++) sph('plain', bx + rr(-0.14, 0.14), 0.7 + rr(0, 0.16), 3.0 + rr(-0.14, 0.14), 0.045, 0.045, 0.045, rgb(['#e24a6a', '#f0c23a', '#f2f2f2', '#b06ad0', '#f08a2c', '#e27ab0'][i])); }
  IN.building({ x0: 34, x1: 46, z0: 3.3, z1: 11 });
  acUnit(6, 11.25); bin(8, 11.4); crate(12.5, 11.35, 0, C.yellow); cardboard(14, 11.4, 0); acUnit(20.5, 11.25); bin(23, 11.4); crate(28.5, 11.35, 0, C.green); crate(28.5, 11.35, 0.32, C.green); crate(29.05, 11.35, 0, C.green);
  // 南東の家
  flat('dirt', 4, 14.5, 26, 21.6, 0.012);
  wall(4, 14.5, 26, 14.5, 1.4); wall(4, 14.5, 4, 21.6, 1.4); wall(26, 14.5, 26, 41, 1.6);
  house({ x0: 5, x1: 13.5, z0: 15.6, z1: 21, floors: 1, wallMat: 'boards', wall: '#c07a48', roof: 'kawara', ridge: 'x', pitch: 0.42, over: 0.5 });
  house({ x0: 15.5, x1: 25, z0: 15.6, z1: 21, floors: 2, wall: '#d8f2b8', roof: 'slate', roofTint: '#2fa878', ridge: 'x', pitch: 0.36, over: 0.4 });

  // ================= あき地 =================
  flat('dirt', 4, 21.6, 26, 41, 0.012); flat('grass', 4.5, 22, 25.5, 40.5, 0.016);
  flat('dirt', 8, 26, 20, 33, 0.022);
  wall(4, 23, 13, 23, 1.6, 'board'); wall(14.3, 23, 26, 23, 1.6, 'board'); wall(4, 23, 4, 30, 1.6, 'board'); wall(4, 32.4, 4, 41, 1.6, 'board'); wall(4, 41, 26, 41, 1.6);
  // 材木
  box('planks', 6.2, 0, 24.2, 9.4, 0.55, 25.5, C.woodLight); box('planks', 6.6, 0.55, 24.35, 9.0, 1.0, 25.35, C.wood); box('planks', 10.2, 0, 24.3, 12.6, 0.4, 25.2, C.wood);
  // 土管
  const pipeC = rgb('#a8a69e');
  for (const [pz, py] of [[33.4, 0.56], [34.75, 0.56], [34.08, 1.52]]) {
    hcyl('concrete', 17.2, py, pz, 0.56, 2.5, 'x', pipeC, { seg: 16 });
    bt('plain').add(unitCyl(16, 1), mat4(15.94, py, pz, 0, 0, Math.PI / 2, 0.44, 0.02, 0.44), { c: C.dark }); bt('plain').add(unitCyl(16, 1), mat4(18.46, py, pz, 0, 0, Math.PI / 2, 0.44, 0.02, 0.44), { c: C.dark });
    col.box(15.95, py - 0.56, pz - 0.42, 18.45, py + 0.54, pz + 0.42);
  }
  info.points.pipes = { x: 17.2, y: 2.06, z: 34.08 };
  car(8.8, 37.2, 'z', -1, '#9a7a5a', 'truck');
  for (const [x, z] of [[21.6, 25.2], [22.5, 25.0], [22.1, 25.9]]) cyl('metal', x, 0, z, 0.29, 0.9, rgb(['#3f6a8a', '#8a4a3a', '#3f6a8a'][Math.floor(R() * 3)]), { seg: 12 });
  const tg2 = new THREE.TorusGeometry(0.3, 0.11, 8, 16);
  for (let i = 0; i < 3; i++) bt('plain').add(tg2, mat4(6.1, 0.11 + i * 0.22, 27.2, Math.PI / 2, 0, 0), { c: C.dark }); col.box(5.7, 0, 26.8, 6.5, 0.66, 27.6);
  // みかん箱（ふたの あいた箱。中に ふるい タオル）
  for (const b of [[10.6, 0, 27.2, 11.5, 0.03, 27.9], [10.6, 0, 27.2, 10.625, 0.34, 27.9], [11.475, 0, 27.2, 11.5, 0.34, 27.9], [10.6, 0, 27.2, 11.5, 0.34, 27.225], [10.6, 0, 27.875, 11.5, 0.34, 27.9]]) box('plain', ...b, C.cardboard, { col: false });
  box('plain', 10.64, 0.03, 27.24, 11.46, 0.05, 27.86, rgb('#b9a9c9'), { col: false }); col.box(10.6, 0, 27.2, 11.5, 0.03, 27.9);
  info.points.strayNest = { x: 11.05, y: 0.03, z: 27.55 };
  sign('みかん', [[10.65, 0.06, 27.91], [11.45, 0.06, 27.91], [11.45, 0.3, 27.91], [10.65, 0.3, 27.91]], { bg: '#c79a66', fg: '#b5451f', w: 256, h: 96 });
  tree(22, 37.2, { h: 9, r: 3.0, trunk: 0.26, tint: '#b8d838', cards: 90, leaf: 1.2 });
  cyl('planks', 5.0, 0, 31.2, 0.05, 1.5, C.wood, { seg: 6 }); sign('売地', [[4.7, 0.9, 31.26], [5.3, 0.9, 31.26], [5.3, 1.5, 31.26], [4.7, 1.5, 31.26]], { bg: '#f1f1ea', fg: '#b0281f', w: 128, h: 128, two: true });
  weeds(4.6, 23.6, 25.4, 25.7, 16); weeds(4.6, 33.4, 25.4, 40.4, 44); weeds(20.6, 25.7, 25.4, 33.4, 12); weeds(4.6, 25.7, 7.6, 33.4, 8);
  info.points.assembly = { x: 13.5, y: 0.02, z: 30 };
  // 倉庫
  flat('concrete', 26, 14.5, 46, 41, 0.012);
  const soko = buildSoko(K);

  // ================= 電柱・あかり =================
  const P1 = [], P2 = [];
  for (const x of [-44.5, -30, -22.5, -6.6, 11, 31.9, 44.5]) P1.push(pole(x, -3.05, { lamp: [0, 1], trans: x === -6.6 || x === 31.9 }));
  for (const z of [-38, -24, 18, 32]) P2.push(pole(2.95, z, { lamp: [-1, 0], trans: z === 18 }));
  for (let i = 0; i < P1.length - 1; i++) { wire(P1[i], P1[i + 1], 0.55); wire([P1[i][0], 6.95, P1[i][2]], [P1[i + 1][0], 6.95, P1[i + 1][2]], 0.7); }
  wire(P2[0], P2[1]); wire(P2[1], [P1[4][0], 7.65, P1[4][2]], 0.4); wire([P1[4][0], 7.65, P1[4][2]], P2[2], 0.6); wire(P2[2], P2[3]);
  pole(-23, -13.2, { lamp: [1, 0] }); pole(20.5, -15.2, { lamp: [0, 1] }); pole(-23, 12.2, { lamp: [0, 1] }); pole(15, 12.4, { lamp: [0, 1] }); pole(-28.5, 27, { lamp: [1, 0] }); pole(14.6, 22.6, { lamp: [0, 1] }); pole(-35, -21, { lamp: [1, 0] });
  // カーブミラー
  cyl('glossy', 3.0, 0, 3.6, 0.045, 2.6, C.orange, { seg: 8 }); bt('glossy').add(unitCyl(16, 1), mat4(3.0, 2.75, 3.56, Math.PI / 2, 0, 0, 0.36, 0.05, 0.36), { c: C.orange }); bt('chrome').add(unitCyl(16, 1), mat4(3.0, 2.75, 3.53, Math.PI / 2, 0, 0, 0.32, 0.05, 0.32));

  // ================= 町の外（背景）と境界 =================
  const tints = ['#ffe0a0', '#bfe6ff', '#ffd0c8', '#d0f0c0', '#e0d4ff', '#fff2c0'];
  const bk = (x0, z0, x1, z1, h) => { const b = { x0, x1, z0, z1 }, bc = rgb(tints[Math.floor(R() * tints.length)]); bt('stucco').box(x0, 0, z0, x1, h, z1, { tu: 2, c: bc }); for (let y = 1.2; y < h - 1.6; y += 2.8) for (const s of ['s', 'n', 'e', 'w']) windowsRow(b, s, y, { lit: 0.45, lite: true }); DR.block(b, h, bc); };
  wall(-46, 44, -2.6, 44, 1.6); wall(2.6, 44, 46, 44, 1.6); wall(-22, -44.2, -2.6, -44.2, 1.6); wall(2.6, -44.2, 46, -44.2, 1.6);
  // 行き止まりの さく
  const barricade = (x, z, axis) => { for (let i = -1; i <= 1; i++) { const px = axis === 'x' ? x + i * 1.6 : x, pz = axis === 'x' ? z : z + i * 1.6; const b = axis === 'x' ? [px - 0.7, pz - 0.04, px + 0.7, pz + 0.04] : [px - 0.04, pz - 0.7, px + 0.04, pz + 0.7]; bt('glossy').box(b[0], 0.55, b[1], b[2], 0.78, b[3], { c: C.yellow }); bt('glossy').box(b[0], 0.2, b[1], b[2], 0.3, b[3], { c: C.dark }); cyl('glossy', axis === 'x' ? px - 0.6 : px, 0, axis === 'x' ? pz : pz - 0.6, 0.03, 0.8, C.yellow, { col: false, seg: 5 }); cyl('glossy', axis === 'x' ? px + 0.6 : px, 0, axis === 'x' ? pz : pz + 0.6, 0.03, 0.8, C.yellow, { col: false, seg: 5 }); } };
  barricade(-45.6, 61.7, 'z'); barricade(45.6, 61.7, 'z'); barricade(-45.6, 70, 'z'); barricade(-45.7, 47.8, 'z'); barricade(45.7, 47.8, 'z');
  const port = buildPort({ ...K, IN }); boatSolid(col);
  col.box(-60, -4, 104, 60, 40, 106, { nocam: true }); col.box(-48, -4, 44, -46.1, 40, 106, { nocam: true }); col.box(46.1, -4, 44, 48, 40, 106, { nocam: true }); col.box(10.4, -4, 75.6, 47, 40, 76.2, { nocam: true });
  info.bounds = { x0: -112, x1: 112, z0: -126, z1: 104 };
  const outs = buildOutskirts(K, IN), west = buildWestHill(K, IN); const floor0 = col.floor; col.floor = (x, z) => (x > 750 && z < -100 ? -60 : z < 64 && z > -126 && x > 72 && x < 80 ? -0.55 : x > CITY.x + 84 && x < CITY.x + 90 && z > CITY.z - 38.6 && z < CITY.z + 36.2 ? -0.6 : floor0(x, z));

  // ================= お気に入りの場所・区域 =================
  const inside = IN.finish();
  info.spots = [
    { id: 'fishroof', name: 'さかなやの やね', x: -10.5, y: 3.3, z: -7.5, r: 2.6 },
    { id: 'shrineroof', name: 'じんじゃの おおやね', x: -35, y: hr.ry, z: -38.75, r: 2.0 },
    { id: 'sacred', name: 'ごしんぼくの たかい えだ', x: -26, y: 7.6, z: -25.4, r: 1.3 },
    { id: 'engawa', name: 'トメさんの えんがわ', x: -14, y: 0.45, z: -21.9, r: 2.2 },
    { id: 'under', name: 'えんがわの した', x: -14, y: 0, z: -21.9, r: 1.4, ymax: 0.3 },
    { id: 'aptroof', name: 'ひだまりそうの おくじょう', x: 32, y: 5.6, z: -27, r: 3.5 },
    { id: 'sentoroof', name: 'せんとうの おおやね', x: 25.5, y: sr.ry, z: -8.6, r: 2.2 },
    { id: 'slide', name: 'すべりだいの てっぺん', x: -24, y: 1.6, z: 21.1, r: 0.8 },
    { id: 'pipes', name: 'あきちの どかんの うえ', x: 17.2, y: 2.06, z: 34.08, r: 1.1 },
    { id: 'vending', name: 'じはんきの うえ', x: -4.7, y: 1.83, z: -4.3, r: 1.0 },
    { id: 'tomeroof', name: 'トメさんちの やね', x: -14, y: th.ry, z: -26.25, r: 2.2 },
    { id: 'balcony', name: 'ソラの いえの ベランダ', x: 12, y: 3.05, z: -21.9, r: 2.2 },
    ...soko.spots, ...port.spots, ...inside.spots,
  ];
  info.zones = [
    ...inside.zones,
    ...soko.zones, ...port.zones,
    { id: 'shrine', name: 'ねこみや じんじゃ', x0: -46, z0: -44, x1: -24, z1: -16.5 },
    { id: 'tome', name: 'トメさんの いえ', x0: -22, z0: -31, x1: -4, z1: -15 },
    { id: 'sora', name: 'ソラの いえ', x0: 4.5, z0: -31, x1: 19.8, z1: -16 },
    { id: 'apt', name: 'ひだまりそう', x0: 22, z0: -31, x1: 46, z1: -15.5 },
    { id: 'alleyW', name: 'にしの うらろじ', x0: -38, z0: -15, x1: -2.5, z1: -11.5 },
    { id: 'alleyE', name: 'ひがしの うらろじ', x0: 2.5, z0: -15, x1: 39, z1: -11.5 },
    { id: 'park', name: 'けやき こうえん', x0: -44, z0: 14.5, x1: -13, z1: 41 },
    { id: 'lot', name: 'あきち', x0: 4, z0: 23, x1: 26, z1: 41 },
    { id: 'street', name: 'しょうてんがい', x0: -46, z0: -11.5, x1: 46, z1: 11 },
    { id: 'north', name: 'きたの じゅうたくち', x0: -24, z0: -44, x1: 46, z1: -31 },
    { id: 'south', name: 'みなみの じゅうたくち', x0: -13, z0: 11, x1: 46, z1: 44 },
  ];
  info.spots.push(...outs.spots, ...west.spots); info.zones.push(...outs.zones, ...west.zones);

  // ================= メッシュにまとめる =================
  const pack = () => { for (const k in B) {
    if (B[k].empty) continue;
    const m = B[k].build(M[k.replace('_', '')], { cast: !(k.endsWith('_') || k === 'chrome' || k === 'lampR' || k === 'lampW' || k === 'hwin' || k === 'hwinL' || k === 'pool' || k === 'paint' || k === 'water' || k === 'grass' || k === 'asphalt' || k === 'sand' || k === 'dirt' || k === 'gravel' || k === 'pave' || k === 'gutter' || k === 'blade' || k === 'manhole' || k === 'carg' || k === 'plate' || k === 'tatami' || k === 'clear' || k === 'clearO'), receive: k !== 'clear' && k !== 'clearO' && k !== 'pool' && k !== 'glow' && k !== 'sky' && k !== 'leaves' });
    if (k === 'leaves') m.customDepthMaterial = M.leavesDepth;
    if (k === 'pool') m.renderOrder = 2; if (k === 'clear' || k === 'clearO') m.renderOrder = 3;
    group.add(m);
  } };
  pack(); info.group = group;
  // ================= となりまち（べつの まとまり。いる ほうだけ みせる） =================
  B = {}; group = new THREE.Group(); group.position.set(CITY.x, 0, CITY.z); group.visible = false; scene.add(group); col.ox = CITY.x; col.oz = CITY.z;
  info.city = buildCity({ ...K, shop, group: () => group }, IN); info.zones.push(...info.city.zones); pack(); info.city.group = group; col.ox = col.oz = 0;
  // ================= ねこじま（ふねで わたる しま。これも べつの まとまり） =================
  B = {}; group = new THREE.Group(); group.position.set(ISLAND.x, 0, ISLAND.z); group.visible = false; scene.add(group); col.ox = ISLAND.x; col.oz = ISLAND.z;
  info.island = buildIsland({ ...K, shop, group: () => group }, IN); info.zones.push(...info.island.zones); pack(); info.island.group = group; col.ox = col.oz = 0;
  info.ao = groundShade(col.list, -114, -126, 114, 104); info.cityAO = groundShade(col.list, CITY.x - 46, CITY.z - 50, CITY.x + 100, CITY.z + 46); info.islandAO = groundShade(col.list, ISLAND.x - 46, ISLAND.z - 36, ISLAND.x + 46, ISLAND.z + 48);
  col.finalize();
  info.col = col;

  // ================= はじめて いく ときに つくる エリア =================
  const EXTRA = { arena: buildArena, snow: buildSnow, cloud: buildCloud };
  info.need = (id) => {
    if (!EXTRA[id] || info[id]) return;
    const O = ORIGIN[id], n0 = col.list.length; B = {}; group = new THREE.Group(); group.position.set(O.x, 0, O.z); group.visible = false; scene.add(group); col.ox = O.x; col.oz = O.z;
    const r = EXTRA[id]({ ...K, shop, group: () => group }, IN), mv = (s) => (s.x0 === undefined ? Object.assign(s, { x: s.x + O.x, z: s.z + O.z }) : Object.assign(s, { x0: s.x0 + O.x, x1: s.x1 + O.x, z0: s.z0 + O.z, z1: s.z1 + O.z }));
    pack(); col.ox = col.oz = 0; for (const k in r.P) info.points[k] = mv(r.P[k]);
    for (const q of r.rooms || []) { mv(q); q.lx += O.x; q.lz += O.z; info.rooms.push(q); }
    r.zones.forEach(mv); r.spots.forEach(mv); info.zones.push(...r.zones); r.group = group; info[id] = r;
    info[id + 'AO'] = groundShade(col.list.slice(n0), O.x + r.b[0], O.z + r.b[1], O.x + r.b[2], O.z + r.b[3]); for (const c of col.list.slice(n0)) col.link(c);
  };
  // ひとつぶんの かたまりを つくる（しまづくりの おきもの）。かえり：ざいりょうごとの かたまりと、あたりはんてい
  info.kit = (fn) => { const b0 = B, g0 = group, n0 = col.list.length; B = {}; group = new THREE.Group(); col.ox = col.oz = 0; fn(K); const r = { B, g: group, cols: col.list.splice(n0) }; B = b0; group = g0; return r; };
  info.meshes = (b, g2) => { const b0 = B, g0 = group; B = b; group = g2; pack(); B = b0; group = g0; return g2; };
  return info;
}
