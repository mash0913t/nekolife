// となりまち「ひかりまち」：えきまえ・おおどおり・よこちょう・こうえん・ねこカフェ・タワー
// 部品は town.js から K で うけとる。ここでは まちの まんなかを (0, 0) として かく
import * as THREE from './three.js';
import { rgb, mat4 } from './geom.js';
import { CITY } from './npc.js';
import { buildCityEast } from './city2.js';

export function buildCity(K, IN) {
  const { bt, box, flat, cyl, hcyl, sph, wall, flatRoof, house, sign, wq, pane, windowsRow, acUnit, crate, cardboard, bin, pot, card, weeds, tree, wire, wireBar, vending, car, bicycle, bench, paperLantern, unitCyl, shop, DR, C, R, rr, col, info, group } = K;
  const P = {}, NC = { col: false }, WL = rgb('#ffffff'), PAVE = rgb('#ffe9d0'), T = 0.16, r0 = info.rooms.length;

  // ================= じめん =================
  flat('concrete', -190, -190, 190, 190, -0.12, rgb('#e8dcd0')); flat('asphalt', -46, -50, 46, 46, -0.01);
  for (const s of [-1, 1]) {
    // ほどう
    for (const [a, b] of [[-40, -6.6], [6.6, 40]]) { const x0 = Math.min(a, b), x1 = Math.max(a, b); flat('pave', x0, s > 0 ? 3.6 : -6.6, x1, s > 0 ? 6.6 : -3.6, 0.008, PAVE); }
    flat('pave', s > 0 ? 4 : -7.4, 6.6, s > 0 ? 7.4 : -4, 17.6, 0.008, PAVE); flat('pave', s > 0 ? 4 : -7.4, -38, s > 0 ? 7.4 : -4, -6.6, 0.008, PAVE);
  }
  DR.road(-38, -3.2, 38, 3.2, 12); DR.road(-3.2, -36, 3.2, 17, 10); for (const [x, z] of [[-9.5, 1.2], [12, -1.4], [1.6, 11.4], [-1.4, -14]]) DR.manhole(x, z);
  // しろい せん：おうだんほどう（スクランブル）
  for (let i = 0; i < 9; i++) { const x = -3.6 + i * 0.85; for (const z of [-6.3, 4.3]) flat('paint', x, z, x + 0.48, z + 2, 0.004, WL); }
  for (let i = 0; i < 8; i++) { const z = -3.2 + i * 0.85; for (const x of [-6.4, 4.4]) flat('paint', x, z, x + 2, z + 0.48, 0.004, WL); }
  for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) { const c = i * 0.78, w = 0.2, l = 1.1, a = Math.SQRT1_2, X = (u, v) => [(u + v * s) * a, 0.0045, (u * s - v) * a]; const q = [X(c - w, -l), X(c + w, -l), X(c + w, l), X(c - w, l)]; bt('paint').quad(...(s > 0 ? q : q.reverse()), { c: WL, n: [0, 1, 0] }); }
  for (let z = -36; z < 16; z += 2.6) if (Math.abs(z + 1) > 7) flat('paint', -0.08, z, 0.08, z + 1.4, 0.004, WL);
  for (let x = -38; x < 38; x += 2.6) if (Math.abs(x + 0.7) > 8) flat('paint', x, -0.08, x + 1.4, 0.08, 0.004, WL);

  // ---- まちの あかり ----
  const lamp2 = (x, z, c = rgb('#2f6a8a')) => { cyl('metal', x, 0, z, 0.09, 0.4, c, { seg: 10 }); cyl('metal', x, 0.4, z, 0.045, 3.4, c, { seg: 8 }); sph('glow', x, 4.0, z, 0.24, 0.24, 0.24, C.lampWarm); cyl('metal', x, 4.2, z, 0.18, 0.07, c, { rt: 0.4, seg: 10, col: false }); bt('pool').quad([x - 3.8, 0.03, z + 3.8], [x + 3.8, 0.03, z + 3.8], [x + 3.8, 0.03, z - 3.8], [x - 3.8, 0.03, z - 3.8], { uv: [0, 0, 1, 1] }); };
  const signal = (x, z, face) => { cyl('metal', x, 0, z, 0.06, 3.4, C.steel, { seg: 8 }); const d = face === 'n' ? -1 : 1; bt('plain').box(x - 0.42, 2.95, z - 0.1, x + 0.42, 3.25, z + 0.1, { c: C.dark }); [['#2fe07a', -0.26], ['#ffd028', 0], ['#ff4a3a', 0.26]].forEach(([c, a]) => sph('glow', x + a, 3.1, z + d * 0.1, 0.09, 0.09, 0.04, rgb(c))); };
  signal(-4.6, 4.2, 'n'); signal(4.6, -4.2, 's'); signal(4.6, 4.2, 'n'); signal(-4.6, -4.2, 's');
  for (const z of [10, 15.5, -11, -20, -29]) for (const s of [-1, 1]) lamp2(s * 5.0, z);
  for (const x of [-34, -24, -13, 13, 24, 34]) { lamp2(x, 4.1); lamp2(x + 3, -4.1); }
  for (const z of [12.7, -15.5, -24.5, -33]) for (const s of [-1, 1]) { box('stone', s * 4.95 - 0.5, 0, z - 0.5, s * 4.95 + 0.5, 0.22, z + 0.5, rgb('#e8d8c8')); tree(s * 4.95, z, { h: 4.4, r: 1.25, trunk: 0.1, cards: 28, tint: s > 0 ? '#5fc84a' : '#86d048' }); }
  // くるま
  car(-14, -1.8, 'x', -1, '#ffd028'); car(-20.5, -1.8, 'x', -1, '#ff5a4a'); car(17, 1.9, 'x', 1, '#ffffff'); car(29, 1.9, 'x', 1, '#2f9ae8', 'truck'); car(2.0, -21, 'z', -1, '#7fd8c8'); car(-2.0, 12.6, 'z', 1, '#ffd028');

  // ================= びる =================
  // まどの ならんだ たかい ビル。sides: まどを つける がわ
  const tower = (x0, z0, x1, z1, h, c, sides, o = {}) => {
    const b = { x0, x1, z0, z1 }, fh = o.fh || 3.1; box('stucco', x0, o.yb || 0, z0, x1, h, z1, rgb(c), { tu: 2, nocam: o.nocam });
    for (let y = o.y0 || 1.1; y < h - 2; y += fh) for (const s of sides) windowsRow(b, s, y, { lit: 0.55, w: o.w || 1.8, h: o.wh || 1.6, n: o.n });
    if (o.band) for (let y = fh; y < h - 1; y += fh) bt('plain').box(x0 - 0.06, y - 0.16, z0 - 0.06, x1 + 0.06, y, z1 + 0.06, { c: rgb(o.band) });
    bt('concrete').box(x0 - 0.1, h, z0 - 0.1, x1 + 0.1, h + 0.35, z1 + 0.1, { tu: 2 });
    if (!o.band && o.y0 === undefined) DR.block(b, h, rgb(c), { sides, y0: 1.1, fh, off: (o.wh || 1.6) + 0.55, noTop: true });
    if (o.top) { bt('plain').box((x0 + x1) / 2 - 1.4, h + 0.35, (z0 + z1) / 2 - 1.2, (x0 + x1) / 2 + 1.4, h + 2.6, (z0 + z1) / 2 + 1.2, { c: rgb('#d8dce4') }); cyl('metal', (x0 + x1) / 2, h + 2.6, (z0 + z1) / 2, 0.07, 4, C.red, { col: false, seg: 6 }); }
    return b;
  };
  // ---- ひかりタワー（てんぼうだい） ----
  const tw = { x0: -22, x1: -10, z0: -21, z1: -9 }, TH = 36;
  box('glossy', tw.x0, 0, tw.z0, tw.x1, TH, tw.z1, rgb('#5fb8f0'));
  for (let y = 4.6; y < TH - 2; y += 3.1) for (const s of ['s', 'n', 'e', 'w']) windowsRow(tw, s, y, { lit: 0.62, w: 2.2, h: 1.9, n: 4 });
  for (let y = 4.1; y < TH; y += 3.1) bt('plain').box(tw.x0 - 0.09, y - 0.1, tw.z0 - 0.09, tw.x1 + 0.09, y + 0.12, tw.z1 + 0.09, { c: WL });
  for (const x of [tw.x0, tw.x1]) for (const z of [tw.z0, tw.z1]) bt('plain').box(x - 0.28, 0, z - 0.28, x + 0.28, TH + 1.2, z + 0.28, { c: WL });
  pane('winLit', 's', tw, 0.8, 4.2, 0.3, 3.3); pane('winLit', 's', tw, 7.8, 11.2, 0.3, 3.3);
  bt('metal').box(-17.6, 0, tw.z1, -14.4, 3.0, tw.z1 + 0.05, { c: C.steel }); bt('plain').box(-16.03, 0.05, tw.z1 + 0.05, -15.97, 2.7, tw.z1 + 0.07, { c: C.dark }); box('cloth', -18.2, 3.0, tw.z1, -13.8, 3.14, tw.z1 + 1.7, rgb('#ff5a4a')); flat('stone', -18, tw.z1, -14, -6.6, 0.014, rgb('#ffd8d0'));
  sign('ひかりタワー', [[-18.8, 3.5, -8.88], [-13.2, 3.5, -8.88], [-13.2, 4.5, -8.88], [-18.8, 4.5, -8.88]], { bg: '#ffffff', fg: '#1b6ad0', glow: true });
  // うえ：てんぼうだい
  flat('planks', tw.x0, tw.z0, tw.x1, tw.z1, TH + 0.01, C.woodLight);
  for (const [a, b, c, d] of [[tw.x0, tw.z0, tw.x1, tw.z0 + 0.12], [tw.x0, tw.z1 - 0.12, tw.x1, tw.z1], [tw.x0, tw.z0, tw.x0 + 0.12, tw.z1], [tw.x1 - 0.12, tw.z0, tw.x1, tw.z1]]) { bt('plain').box(a, TH, b, c, TH + 0.12, d, { c: WL }); bt('metal').box(a, TH + 1.06, b, c, TH + 1.12, d, { c: C.steel }); col.box(a, TH, b, c, TH + 1.12, d, { nocam: true }); col.box(a - 0.05, TH + 1.12, b - 0.05, c + 0.05, TH + 9, d + 0.05, { nocam: true }); const X = c - a > 1; const q = X ? [[a, TH + 0.12, (b + d) / 2], [c, TH + 0.12, (b + d) / 2], [c, TH + 1.06, (b + d) / 2], [a, TH + 1.06, (b + d) / 2]] : [[(a + c) / 2, TH + 0.12, d], [(a + c) / 2, TH + 0.12, b], [(a + c) / 2, TH + 1.06, b], [(a + c) / 2, TH + 1.06, d]]; bt('clearO').quad(...q, { two: true, uv: [0, 0, 1, 1] }); }
  box('plain', -17.6, TH, -20.8, -14.4, TH + 2.7, -18.4, rgb('#ffe9d0')); bt('metal').box(-16.7, TH, -18.4, -15.3, TH + 2.1, -18.36, { c: C.steel }); cyl('metal', -16, TH + 2.7, -19.6, 0.12, 5.5, C.red, { seg: 8, col: false }); sph('glow', -16, TH + 8.3, -19.6, 0.22, 0.22, 0.22, rgb('#ff5a4a'));
  for (const [x, z, ax] of [[-19.4, -10.2, 'x'], [-12.6, -10.2, 'x'], [-20.9, -15, 'z']]) bench(x, z, ax, TH);
  for (const [x, z] of [[-14.2, -9.75], [-17.8, -9.75], [-10.75, -15]]) { cyl('metal', x, TH, z, 0.05, 0.95, C.steel, { seg: 8 }); hcyl('glossy', x, TH + 1.05, z, 0.11, 0.5, 'z', rgb('#2f80f0'), { seg: 10 }); }
  for (const [x, z] of [[-21.4, -9.7], [-10.6, -9.7], [-10.6, -20.4], [-21.4, -20.4]]) { box('planks', x - 0.35, TH, z - 0.35, x + 0.35, TH + 0.4, z + 0.35, C.wood); card(x, TH + 0.75, z, 0.8, rgb('#58c048')); sph('glow', x, TH + 1.2, z, 0.1, 0.1, 0.1, C.lampWarm); }
  P.towerDoor = { x: -16, y: 0, z: -8.2 }; P.towerLift = { x: -16, y: TH, z: -17.8 }; P.towerView = { x: -16, y: TH, z: -9.7 };

  // ---- デパート と うらの ちゅうしゃじょう ----
  tower(-38, -21, -25, -8.5, 13, '#ffd0dc', ['s', 'e'], { band: '#ff7fa8', w: 2.2, yb: 4.0, y0: 4.6 }); IN.depart({ x0: -38, x1: -25, z0: -21, z1: -8.5 }, P);
  sign('デパート まるひ', [[-36.5, 10.2, -8.35], [-26.5, 10.2, -8.35], [-26.5, 11.9, -8.35], [-36.5, 11.9, -8.35]], { bg: '#ff4f86', fg: '#ffffff', glow: true });
  bt('cloth').slab([-37, 2.7, -7.2], [-26, 2.7, -7.2], [-26, 3.2, -8.5], [-37, 3.2, -8.5], 0.05, { tu: 0.8, c: rgb('#ff8fae') });
  flat('concrete', -38, -37, -8, -22.5, 0.012); for (let i = 0; i < 8; i++) flat('paint', -35 + i * 2.7, -36.6, -34.93 + i * 2.7, -32, 0.016, WL);
  car(-33.6, -34.4, 'z', 1, '#8a5ad0'); car(-28.2, -34.4, 'z', 1, '#2fb060'); car(-20.1, -34.4, 'z', -1, '#ffffff'); wall(-38, -22.4, -23, -22.4, 1.2);
  // コンテナ → たてもの → かんばん の みち
  const cont = (x0, z0, x1, z1, y, h, c) => { box('tin', x0, y, z0, x1, y + h, z1, rgb(c), { tu: 0.5 }); for (const x of [x0, x1]) for (const z of [z0, z1]) bt('metal').box(x - 0.05, y, z - 0.05, x + 0.05, y + h, z + 0.05, { c: C.steel }); };
  cont(-14.4, -30.5, -11.9, -25.4, 0, 1.5, '#ff8a28'); cont(-11.9, -31.0, -9.5, -26.0, 0, 2.9, '#2f9ae8'); crate(-15.0, -27.6, 0, C.yellow); crate(-15.0, -27.6, 0.32, C.red); crate(-15.0, -27.0, 0, C.green);
  shop({ x0: -20.5, x1: -9.5, z0: -38, z1: -31.6, face: 's', kind: 'shutter', h: 4.2, wall: '#ffe08a', sign: { text: 'ひかり ガレージ', bg: '#2f4fb0', fg: '#ffe08a' }, shutter: '#ff9a5a' });
  // かんばん（うえに のれる）
  for (const x of [-18.6, -13.4]) cyl('metal', x, 4.2, -34.0, 0.07, 1.4, C.steel, { seg: 8 }); box('plain', -19.4, 5.4, -34.1, -12.6, 7.6, -33.9, WL); box('metal', -19.4, 4.95, -34.35, -12.6, 5.02, -33.1, C.steel); crate(-12.0, -35.6, 4.2, C.blue); crate(-12.0, -35.6, 4.52, C.blue);
  sign('ねこも あるけば ひかりまち', [[-19.3, 5.5, -33.88], [-12.7, 5.5, -33.88], [-12.7, 7.5, -33.88], [-19.3, 7.5, -33.88]], { bg: '#ffd028', fg: '#d0342a', glow: true, h: 160 });

  // ================= きたひがし：ねこカフェ・ゲームセンター・ケーキ =================
  const cf = { x0: 9, x1: 20, z0: -14.5, z1: -6.6 };
  shop({ ...cf, face: 's', kind: 'room', h: 3.6, door: '#ff8fae', doorF: '#ffffff', wall: '#c8f0e0', sign: { text: 'ねこカフェ ふわり', bg: '#ffffff', fg: '#e8608a' }, awn: '#7fdcc0', inC: rgb('#fff2dc') });
  shop({ x0: 21, x1: 29.4, z0: -14.5, z1: -6.6, face: 's', kind: 'room', h: 6.4, wall: '#c8b0ff', door: '#4a2fb0', doorF: '#7ffbe0', inC: rgb('#3a3060'), sign: { text: 'ゲームセンター ピコ', bg: '#4a2fb0', fg: '#7ffbe0' } }); IN.arcade({ x0: 21, x1: 29.4, z0: -14.5, z1: -6.6 }, P);
  shop({ x0: 30.4, x1: 38.5, z0: -14.5, z1: -6.6, face: 's', kind: 'glass', wall: '#ffe0ec', sign: { text: 'ケーキ いちごや', bg: '#ffffff', fg: '#ff4f6a' }, awn: '#ff8fae' });
  cafeRoom();
  // ---- ねこじゃらし よこちょう（うらどおり） ----
  flat('stone', 7.4, -17.7, 40, -14.5, 0.012, rgb('#d8c8e8'));
  const rowB = [['やきとり とりっぴ', '#ff5a3a', '#fff0c0', '#ffd8a0'], ['おでん ゆげ', '#fff0d0', '#a03a2a', '#e8b890'], ['ラーメン ねこまた', '#ffd028', '#c0281f', '#ff9a7a'], ['ジャズ ブルームーン', '#2a3a9a', '#aee8ff', '#8fb0f0'], ['だがし やまねこ', '#2fb060', '#ffffff', '#c8f0a8']];
  rowB.forEach(([t, bg, fg, w], i) => { const x0 = 8.4 + i * 6.05; shop({ x0, x1: x0 + 5.75, z0: -23.6, z1: -17.7, face: 's', kind: i === 4 ? 'open' : 'glass', h: 3.3, wall: w, wallMat: i % 2 ? 'boards' : 'stucco', sign: { text: t, bg, fg } }); paperLantern(x0 + 0.4, 1.95, -17.35, i % 2 ? rgb('#ffb040') : C.red); paperLantern(x0 + 5.2, 1.95, -17.35, i % 2 ? rgb('#ffb040') : C.red); });
  // ちょうちんの つな
  for (let i = 0; i < 6; i++) { const x = 9.5 + i * 5.6; wire([x, 3.9, -14.5], [x + 1.5, 3.6, -17.7], 0.5); for (const t of [0.25, 0.5, 0.75]) paperLantern(x + 1.5 * t, 3.72 - 2 * t * (1 - t) - 0.32, -14.5 - 3.2 * t, [C.red, rgb('#ffd028'), rgb('#ff8fae')][Math.round(t * 4) - 1]); }
  sign('ねこじゃらし よこちょう', [[7.6, 3.1, -17.9], [7.6, 3.1, -14.3], [7.6, 4.0, -14.3], [7.6, 4.0, -17.9]].reverse().map((p, i, a) => a[[1, 0, 3, 2][i]]), { bg: '#ff4a3a', fg: '#fff6c8', glow: true, two: true });
  for (const z of [-17.8, -14.4]) cyl('planks', 7.6, 0, z, 0.09, 4.0, rgb('#c8382c'), { seg: 8 });
  // やねへの みち：はこ → しつがいき → コンテナ
  crate(22.4, -14.95, 0, C.yellow); crate(22.4, -14.95, 0.32, C.yellow); acUnit(23.6, -14.85, 0.08); acUnit(25.0, -14.85, 0.8); box('metal', 24.4, 0.7, -15.05, 25.6, 0.8, -14.5, C.steel); box('metal', 26.0, 1.5, -15.3, 28.6, 1.6, -14.5, C.steel); for (const x of [26.2, 28.4]) wireBar([x, 1.5, -15.2], [x, 0.9, -14.5], 0.02, C.steel);
  acUnit(27.8, -14.85, 1.6); bin(12, -14.95); bin(12.7, -14.95, rgb('#e8604a')); crate(16.3, -14.9, 0, C.green); cardboard(17.2, -14.9, 0); bicycle(33.5, -15.0, 'x', C.red); vending(36.8, -15.0, 'n', '#ff5a4a');
  box('planks', 31.2, 1.62, -17.7, 34.2, 1.7, -16.9, C.wood); for (const x of [31.4, 34.0]) wireBar([x, 1.64, -17.0], [x, 1.0, -17.7], 0.02, C.dark); cyl('planks', 30.6, 0, -16.9, 0.36, 0.95, C.wood, { seg: 14 }); cyl('metal', 30.6, 0.95, -16.9, 0.3, 0.25, C.steel, { seg: 12 });
  // やねの うえ
  acUnit(12, -21, 3.3); acUnit(20.6, -21.6, 3.3); cushionBox(26.5, -20.6, 3.3); pot(24.6, -22.6, 3.3, C.yellow); pot(28.2, -22.6, 3.3, C.red); K.bench(16.4, -21.8, 'x', 3.3); cyl('metal', 33, 3.3, -21, 0.6, 1.2, C.steel, { seg: 14 });
  function cushionBox(x, z, y) { box('planks', x - 0.45, y, z - 0.4, x + 0.45, y + 0.02, z + 0.4, C.wood); bt('cloth').box(x - 0.4, y + 0.02, z - 0.35, x + 0.4, y + 0.09, z + 0.35, { tu: 0.8, c: rgb('#4a6ae0') }); }

  // ================= みなみがわ：おすし・コンビニ・おうち =================
  shop({ x0: -15.8, x1: -8.4, z0: 6.7, z1: 13.4, face: 'n', kind: 'open', wall: '#e8c08a', wallMat: 'boards', sign: { text: 'すし ひかり', bg: '#ffffff', fg: '#1f3a8a' }, awn: '#2f5fd0' });
  // すしの カウンター
  box('planks', -15.3, 0, 7.6, -10.6, 0.92, 8.2, C.woodLight); bt('clearO').quad([-11.0, 0.92, 7.74], [-15.0, 0.92, 7.74], [-15.0, 1.14, 7.74], [-11.0, 1.14, 7.74], { two: true, uv: [0, 0, 1, 1] }); for (let i = 0; i < 11; i++) { bt('plain').box(-14.85 + i * 0.34, 0.93, 7.8, -14.62 + i * 0.34, 0.99, 7.95, { c: WL }); bt('glossy').box(-14.87 + i * 0.34, 0.99, 7.78, -14.6 + i * 0.34, 1.03, 7.97, { c: rgb(['#ff7a4a', '#e8344a', '#ffd84a', '#ffffff', '#ff9a8a'][i % 5]) }); }
  for (let i = 0; i < 4; i++) IN.stool(-14.8 + i * 1.15, 6.95, 0.02, 0.55, rgb('#2f5fd0')); paperLantern(-15.6, 1.95, 6.2, C.red); paperLantern(-8.6, 1.95, 6.2, C.red);
  crate(-7.9, 8.3, 0, C.blue); crate(-7.9, 8.75, 0, C.blue); crate(-7.9, 8.3, 0.32, C.white);
  P.taisho = { x: -12.6, y: 0.02, z: 8.75, yaw: Math.PI }; P.sushi = { x: -12.6, y: 0.02, z: 6.7 };
  shop({ x0: 8.4, x1: 17, z0: 6.7, z1: 13.6, face: 'n', kind: 'room', slide: true, doorW: 2.0, wall: '#ffffff', door: '#2fb060', doorF: '#ffffff', inC: rgb('#ffffff'), sign: { text: 'コンビニ ほしマート', bg: '#2fb060', fg: '#ffffff' } }); IN.konbini({ x0: 8.4, x1: 17, z0: 6.7, z1: 13.6 }, P);
  vending(17.7, 7.4, 'n', '#2f80f0'); vending(18.75, 7.4, 'n', '#ff5a4a'); bin(8.0, 6.3); bicycle(10, 6.0, 'x', C.green);
  shop({ x0: 20.2, x1: 28, z0: 6.7, z1: 13.6, face: 'n', kind: 'glass', h: 6.4, wall: '#ffc8a0', sign: { text: 'ブティック リボン', bg: '#ffffff', fg: '#a04ad0' }, awn: '#c88af0' });
  shop({ x0: 29, x1: 38.5, z0: 6.7, z1: 13.6, face: 'n', kind: 'glass', wall: '#fff0b8', sign: { text: 'パン こむぎ', bg: '#c8783a', fg: '#fff6e0' }, awn: '#ffb04a' });
  // アパート
  tower(9, 17.4, 20.5, 25.8, 12.6, '#d8ecff', ['n', 'w', 'e', 's'], { band: '#7fb8f0', w: 1.6, y0: 1.2 }); sign('メゾン ひかり', [[11, 0.5, 17.36], [9.4, 0.5, 17.36], [9.4, 1.0, 17.36], [11, 1.0, 17.36]], { bg: '#ffffff', fg: '#2f5fd0' });
  // ユイの いえ
  flat('grass', 21.4, 15.2, 39, 26.6, 0.014); house({ x0: 27.6, x1: 36.6, z0: 17.4, z1: 25, floors: 2, wall: '#fff2c8', roof: 'kawara', roofTint: '#ff7a8a', ridge: 'x', pitch: 0.4, door: { side: 'w', at: 0.5 } });
  wall(21.4, 15.2, 39, 15.2, 1.1, 'hedge'); wall(21.4, 23.6, 21.4, 26.6, 1.1, 'hedge'); wall(21.4, 15.5, 21.4, 19.6, 1.1, 'hedge'); wall(21.4, 26.6, 39, 26.6, 1.1, 'hedge'); tree(23.4, 25.2, { h: 4, r: 1.3, cards: 26, tint: '#ff9ac0' }); pot(26.9, 20.0, 0, C.red); pot(26.9, 22.6, 0, C.yellow); flat('stone', 21, 20.6, 27, 21.8, 0.02);
  box('planks', 25.4, 0, 23.9, 26.4, 0.55, 24.7, C.woodLight); bt('kawara').box(25.3, 0.55, 23.8, 26.5, 0.62, 24.8, { tu: 0.9, c: rgb('#ff7a8a') }); bt('plain').box(25.65, 0.05, 23.88, 26.15, 0.42, 23.895, { c: C.dark });
  P.yuiYard = { x: 24.6, y: 0.02, z: 20.4, yaw: -1.2 }; P.kohakuBed = { x: 25.9, y: 0, z: 23.2 };

  // ================= ほしの こうえん =================
  flat('grass', -39.5, 7, -17.2, 27.2, 0.014); flat('sand', -36.5, 14.6, -19, 16.6, 0.02, rgb('#ffe8b8')); flat('sand', -28.8, 7, -26.8, 27, 0.021, rgb('#ffe8b8'));
  // ふんすい
  const fx = -27.8, fz = 15.6; bt('sand').add(unitCyl(28, 1), mat4(fx, 0.012, fz, 0, 0, 0, 4.4, 0.03, 4.4), { c: rgb('#ffe8b8') });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, x = fx + Math.cos(a) * 2.5, z = fz + Math.sin(a) * 2.5; bt('stone').add(new THREE.BoxGeometry(0.4, 0.5, 1.06), mat4(x, 0.25, z, 0, -a, 0), { c: WL }); col.box(x - 0.36, 0, z - 0.36, x + 0.36, 0.5, z + 0.36); }
  bt('water').add(new THREE.CircleGeometry(2.35, 24), mat4(fx, 0.36, fz, -Math.PI / 2, 0, 0)); col.box(fx - 2.1, 0, fz - 2.1, fx + 2.1, 0.02, fz + 2.1, { tag: 'water' });
  cyl('stone', fx, 0, fz, 0.42, 1.3, WL, { seg: 14 }); cyl('stone', fx, 1.3, fz, 0.5, 0.22, WL, { rt: 1.9, seg: 18 }); sph('water', fx, 1.55, fz, 0.8, 0.16, 0.8); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; for (let k = 0; k < 4; k++) { const t = k / 3; sph('water', fx + Math.cos(a) * (0.9 + t * 0.7), 1.5 + 0.25 * t - 1.35 * t * t, fz + Math.sin(a) * (0.9 + t * 0.7), 0.07, 0.16, 0.07); } }
  // ほしの オブジェ（のぼれる）
  const ox = -34.5, oz = 22.6; [[2.0, 0.6, '#5a8af0'], [1.45, 1.2, '#7fb8ff'], [0.95, 1.8, '#a8e0ff']].forEach(([r, h, c]) => { bt('glossy').add(unitCyl(24, 1), mat4(ox, h - 0.3, oz, 0, 0, 0, r, 0.6, r), { c: rgb(c) }); const q = r * 0.72; col.box(ox - q, 0, oz - q, ox + q, h, oz + q); col.box(ox - r * 0.95, 0, oz - r * 0.38, ox + r * 0.95, h, oz + r * 0.38); col.box(ox - r * 0.38, 0, oz - r * 0.95, ox + r * 0.38, h, oz + r * 0.95); });
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.52 : 1.15; if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r); else star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(star, { depth: 0.36, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); bt('glossy').add(sg, mat4(ox - 0.18, 2.72, oz, 0, Math.PI / 2, 0), { c: C.yellow }); col.box(ox - 0.25, 1.8, oz - 0.5, ox + 0.25, 2.9, oz + 0.5); col.box(ox - 0.25, 2.9, oz - 0.26, ox + 0.25, 3.5, oz + 0.26); col.box(ox - 0.22, 3.5, oz - 0.16, ox + 0.22, 3.72, oz + 0.16); col.box(ox - 0.22, 3.7, oz - 0.1, ox + 0.22, 3.92, oz + 0.1);
  for (const [x, z, h, r, t] of [[-37, 9.6, 6, 2, '#58c048'], [-21, 10, 6.4, 2.1, '#8ad84a'], [-20.6, 24.6, 6, 2.1, '#58c048'], [-31.8, 10, 5.4, 1.7, '#ff9ac0'], [-23.6, 21.4, 5.2, 1.7, '#ff9ac0'], [-38, 17, 5.6, 1.8, '#8ad84a']]) tree(x, z, { h, r, cards: 54, tint: t });
  bench(-31.6, 18.2, 'x'); bench(-24, 18.2, 'x'); bench(-31.6, 13, 'x'); bench(-24, 13, 'x'); lamp2(-30.3, 11.6, rgb('#3a8a5a')); lamp2(-25.2, 19.9, rgb('#3a8a5a')); weeds(-39, 24.8, -29.5, 26.8, 22); weeds(-39, 11.5, -33, 13.8, 12); weeds(-23, 22.4, -18, 26.6, 16);
  wall(-39.5, 27.3, -17.2, 27.3, 0.9, 'hedge'); wall(-17.1, 14.2, -17.1, 27, 0.9, 'hedge'); P.fountain = { x: fx, y: 0, z: fz };

  // ================= えきまえ ひろば =================
  flat('stone', -16.6, 17.6, 8.6, 27.6, 0.01, rgb('#ffe2c8')); bt('stone').add(unitCyl(30, 1), mat4(0, 0.008, 22.2, 0, 0, 0, 3.4, 0.02, 3.4), { c: rgb('#ffb8a0') }); bt('stone').add(unitCyl(30, 1), mat4(0, 0.014, 22.2, 0, 0, 0, 2.2, 0.02, 2.2), { c: rgb('#fff6e0') });
  // とけい
  box('stone', -8.8, 0, 21.4, -7.2, 0.45, 23.0, WL); box('planks', -8.45, 0.45, 21.75, -7.55, 1.0, 22.65, rgb('#2fa088')); cyl('metal', -8, 1.0, 22.2, 0.09, 2.6, rgb('#2fa088'), { seg: 10 }); hcyl('plain', -8, 4.05, 22.2, 0.55, 0.24, 'z', rgb('#2fa088'), { seg: 24 }); for (const s of [1, -1]) { bt('glow').add(new THREE.CircleGeometry(0.47, 24), mat4(-8, 4.05, 22.2 + s * 0.13, 0, s > 0 ? 0 : Math.PI, 0), { c: rgb('#fff6d8') }); bt('plain').box(-8.02, 4.05, 22.2 + s * 0.14 - 0.01, -7.98, 4.4, 22.2 + s * 0.14 + 0.01, { c: C.dark }); bt('plain').box(s > 0 ? -8 : -8.26, 4.03, 22.2 + s * 0.14 - 0.01, s > 0 ? -7.74 : -8, 4.07, 22.2 + s * 0.14 + 0.01, { c: C.dark }); }
  for (const [x, z] of [[-12.6, 20], [-12.6, 24.8], [5.8, 19.6]]) { box('stone', x - 0.9, 0, z - 0.9, x + 0.9, 0.42, z + 0.9, WL); flat('dirt', x - 0.78, z - 0.78, x + 0.78, z + 0.78, 0.425); for (let i = 0; i < 12; i++) { const a = rr(-0.65, 0.65), b = rr(-0.65, 0.65); card(x + a, 0.6, z + b, 0.36, rgb('#58c048')); sph('plain', x + a, 0.78, z + b, 0.07, 0.07, 0.07, rgb(['#ff5f96', '#ffd028', '#ffffff', '#ff8a28', '#b06ad0'][i % 5])); } }
  lamp2(-4.6, 24.6); lamp2(4.6, 24.6); bench(-10.3, 26.2, 'x'); bench(3.0, 19.0, 'x');
  // けいじばん
  for (const x of [5.4, 8.0]) cyl('planks', x, 0, 23.0, 0.06, 2.1, C.woodDark, { seg: 8 }); box('planks', 5.3, 0.55, 22.96, 8.1, 1.95, 23.04, C.woodLight); bt('kawara').box(5.1, 2.05, 22.75, 8.3, 2.12, 23.25, { tu: 0.9, c: rgb('#3f74c8') });
  poster([[5.5, 0.66, 23.05], [6.38, 0.66, 23.05], [6.38, 1.85, 23.05], [5.5, 1.85, 23.05]]); sign('ひかりまつり', [[6.6, 1.0, 23.05], [7.9, 1.0, 23.05], [7.9, 1.8, 23.05], [6.6, 1.8, 23.05]], { bg: '#ff8a28', fg: '#ffffff', w: 256, h: 160 });
  P.board = { x: 5.94, y: 0, z: 23.7 }; P.yuiBoard = { x: 6.9, y: 0.02, z: 23.9, yaw: 0.2 };

  // ---- えき ----
  const PL = 0.9; flat('gravel', -46, 32.4, 46, 38.5, 0.014, rgb('#e8e4e8')); box('concrete', -17, 0, 28.6, 17, PL, 32.6);
  for (let i = 0; i < 4; i++) box('concrete', -3.2, 0, 27.4 + i * 0.3, 3.2, 0.18 * (i + 1), 28.6); flat('paint', -16.8, 31.75, 16.8, 31.95, PL + 0.004, rgb('#e0b83a')); flat('paint', -16.9, 32.38, 16.9, 32.48, PL + 0.004, WL);
  for (let x = -45.5; x < 46; x += 0.72) bt('planks').box(x - 0.11, 0, 33.0, x + 0.11, 0.07, 35.0, { c: rgb('#6b5a4a'), tu: 1, skip: 'y-' }); for (const s of [-0.53, 0.53]) bt('metal').box(-46, 0.07, 34 + s - 0.035, 46, 0.17, 34 + s + 0.035, { c: rgb('#8d8379'), skip: 'y-' });
  wall(-17, 28.6, -3.3, 28.6, PL + 0.9, 'pipe'); wall(3.3, 28.6, 17, 28.6, PL + 0.9, 'pipe'); wall(-46, 28.6, -17, 28.6, 1.6); wall(17, 28.6, 46, 28.6, 1.6);
  for (const x of [-13, -6, 6, 13]) { cyl('metal', x, PL, 29.2, 0.08, 3.0, rgb('#ff6a5a'), { seg: 8 }); wireBar([x, PL + 2.2, 29.2], [x, PL + 2.95, 31.4], 0.03, rgb('#ff6a5a')); }
  bt('tin').slab([-15, 3.95, 32.0], [15, 3.95, 32.0], [15, 3.7, 28.4], [-15, 3.7, 28.4], 0.1, { tu: 0.6, c: rgb('#ff7a6a') }); col.ramp(-15, 28.4, 15, 32.0, 'z', 3.7, 3.95, 0.12); for (const x of [-10, -3, 3, 10]) bt('glow').box(x - 0.5, 3.6, 30.1, x + 0.5, 3.66, 30.24, { c: C.white });
  sign('ひかりまち', [[-2.4, 4.0, 28.3], [2.4, 4.0, 28.3], [2.4, 5.1, 28.3], [-2.4, 5.1, 28.3]].map((p) => [-p[0], p[1], p[2]]), { bg: '#ffffff', fg: '#ff4f3a', glow: true, two: false });
  sign('ひかりまち', [[7.6, PL + 0.95, 29.3], [9.8, PL + 0.95, 29.3], [9.8, PL + 1.65, 29.3], [7.6, PL + 1.65, 29.3]], { bg: '#f4f4ee', fg: '#23303a', glow: true }); for (const x of [-8.6, 10.8]) K.bench(x, 29.5, 'x', PL);
  P.cityDoor = { x: 0.7, y: PL, z: 32.0 }; P.cityStop = { x: 0, z: 34 }; P.cityArrive = { x: 0.7, y: PL, z: 31.2 };

  // ================= まちの まわり =================
  const cs = ['#bfe0ff', '#ffd8b8', '#e0d0ff', '#ffe8a8', '#c8f0dc', '#ffd0d8', '#d8e4f0'], pc = () => cs[(R() * cs.length) | 0];
  // きた：えいがかん
  tower(-9, -50, 9, -39, 15, '#ff9a8a', ['s'], { y0: 8.4, w: 2.2 }); sign('シネマ ひかり', [[-6.5, 5.0, -38.8], [6.5, 5.0, -38.8], [6.5, 7.6, -38.8], [-6.5, 7.6, -38.8]], { bg: '#2a1f6a', fg: '#ffe04a', glow: true });
  for (let i = 0; i < 4; i++) { const x = -6.6 + i * 3.5; pane('winLit', 's', { x0: -9, x1: 9, z0: -50, z1: -39 }, x + 9, x + 11.6, 0.4, 3.0); } box('plain', -8, 3.6, -39, 8, 3.9, -37.0, rgb('#ffd028')); for (let i = 0; i < 16; i++) sph('glow', -7.5 + i, 3.55, -37.05, 0.09, 0.09, 0.09, C.lampWarm);
  for (let x = -46; x < 46; x += 11.6) { if (x + 10.5 > -10 && x < 10) continue; tower(x, -52, x + rr(9, 11), -39, rr(15, 32), pc(), ['s'], { top: R() < 0.5, band: R() < 0.4 ? '#ffffff' : null }); }
  for (let z = -38; z < 27; z += 11.8) { if (Math.abs(z + 5.5) < 7 && false) continue; const w = Math.min(z + rr(9.4, 11.2), 27.4); if (z < 5 && w > -5) { continue; } tower(-53, z, -40.3, w, rr(14, 30), pc(), ['e'], { top: R() < 0.4 }); }
  tower(-60, -9, -47, 7, 22, '#ffe8a8', ['e'], { top: true });
  for (let x = -48; x < 48; x += 12.4) tower(x, 40, x + rr(9.5, 11.6), 51, rr(12, 26), pc(), ['n'], { top: R() < 0.4 });
  // もっと とおくの ビル（てんぼうだいから みえる）
  for (let i = 0; i < 46; i++) { const a = R() * 6.283, d = rr(72, 165), x = Math.cos(a) * d, z = Math.sin(a) * d, w = rr(7, 13), h = rr(8, 26), skip = Math.abs(z - 34) < 13 || (x > 40 && Math.abs(z) < 46), b = { x0: x - w / 2, x1: x + w / 2, z0: z - w / 2, z1: z + w / 2 }; if (skip) continue; bt('stucco').box(b.x0, -0.6, b.z0, b.x1, h, b.z1, { tu: 2, c: rgb(pc()) }); const sd = Math.abs(x) > Math.abs(z) ? (x > 0 ? 'w' : 'e') : z > 0 ? 'n' : 's'; for (let y = 1.4; y < h - 1.8; y += 3.6) windowsRow(b, sd, y, { lit: 0.6, w: 1.9, h: 1.5 }); }
  for (const [a, b, c, d] of [[-41, -41, 41, -38.6], [-41, 36.2, 41, 38], [-41.5, -41, -39.6, 38]]) col.box(a, 0, b, c, 34, d, { nocam: true });
  for (const x of [-39.2]) for (const z of [-2, 0, 2]) { bt('glossy').box(x - 0.05, 0.5, z - 0.8, x + 0.05, 0.75, z + 0.8, { c: C.yellow }); cyl('glossy', x, 0, z, 0.04, 0.8, C.yellow, { seg: 6, col: false }); }

  // ================= ねこカフェの なか =================
  function cafeRoom() {
    const ix0 = cf.x0 + T, ix1 = cf.x1 - T, iz0 = cf.z0 + T, iz1 = cf.z1 - T; flat('planks', ix0, iz0, ix1, iz1, 0.02, rgb('#ffd8a8')); box('planks', ix0, 3.2, iz0, ix1, 3.4, iz1, C.white); IN.win('x', cf.z1 - 0.08, 9.5, 18, 0.5, 2.3, 1, { c: C.white });
    const cu = (x, z, y, c, r) => IN.cushion(x, z, y, rgb(c), r); flat('plain', 11.2, -11.4, 16.6, -7.8, 0.028, rgb('#ffb8cc'));
    cu(12.2, -8.8, 0.03, '#7fdcc0', 0.34); cu(15.6, -10.6, 0.03, '#ffd028', 0.34); cu(13.6, -10.9, 0.03, '#8ab8ff', 0.3); cu(11.0, -12.6, 0.02, '#ff8fae', 0.36);
    // ベンチ と まどぎわ
    box('planks', ix0, 0, iz1 - 0.5, 18, 0.45, iz1, C.woodLight); for (const [x, c] of [[10, '#ff8fae'], [12.2, '#7fdcc0'], [14.6, '#ffd028'], [17, '#b89aff']]) cu(x, iz1 - 0.25, 0.45, c, 0.22);
    // カウンター
    box('boards', 17.2, 0, -12.2, 17.75, 0.9, -9.6, rgb('#7fdcc0')); box('planks', 17.1, 0.9, -12.3, 17.85, 0.96, -9.5, C.woodLight); box('planks', ix1 - 0.4, 0, -12.6, ix1, 1.0, -9.4, C.wood); for (let i = 0; i < 7; i++) cyl('glossy', ix1 - 0.2, 1.0, -12.3 + i * 0.42, 0.06, 0.12, rgb(['#ff8fae', '#7fdcc0', '#ffd028'][i % 3]), { seg: 10, col: false });
    // キャットウォーク（はこ → たな → てんじょうの ちかく）
    const st = (x0, z0, x1, z1, y, c = C.woodLight) => box('planks', x0, y - 0.06, z0, x1, y, z1, c); box('planks', ix0, 0.02, -13.9, ix0 + 0.7, 0.7, -13.2, rgb('#ff8fae')); st(ix0 + 1.0, iz0, ix0 + 1.9, iz0 + 0.42, 1.15); st(ix0 + 2.4, iz0, ix0 + 3.3, iz0 + 0.42, 1.65); st(ix0 + 3.7, iz0, ix1 - 0.2, iz0 + 0.42, 2.15); cu(16.4, iz0 + 0.21, 2.15, '#8ab8ff', 0.2);
    // キャットタワー
    const tx = 10.3, tz = -9.8; cyl('planks', tx, 0, tz, 0.08, 1.9, rgb('#f0d8a0'), { seg: 10, col: false }); for (const [x, z, y, c] of [[tx + 0.3, tz, 0.55, '#ff8fae'], [tx, tz - 0.34, 1.15, '#ffd028'], [tx, tz + 0.1, 1.9, '#7fdcc0']]) { cyl('plain', x, y - 0.06, z, 0.32, 0.06, rgb(c), { seg: 16, col: false }); col.box(x - 0.28, y - 0.06, z - 0.28, x + 0.28, y, z + 0.28); }
    for (const [x, z, c] of [[12, -10, '#ff8fae'], [15, -9.4, '#ffd028'], [17.4, -10.9, '#7fdcc0']]) IN.lamp(x, 2.5, z, 3.2, rgb(c), 0.22);
    P.fuwa = { x: 18.4, y: 0.02, z: -10.6, yaw: -Math.PI / 2 }; P.cocoBed = { x: 11.0, y: 0.02, z: -12.1 }; P.cafeNap = { x: 13.6, y: 0.03, z: -10.9 };
    IN.room('cityCafe', ix0, iz0, ix1, iz1, -0.1, 3.2, 14, 2.4, -10.4);
  }
  // まいごねこの はりがみ
  function poster(pts) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 344; const g = cv.getContext('2d'); g.fillStyle = '#fffdf0'; g.fillRect(0, 0, 256, 344); g.fillStyle = '#ff5f7a'; g.fillRect(0, 0, 256, 58); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 32px sans-serif'; g.fillText('ねこを さがしています', 128, 41, 240);
    g.fillStyle = '#f2a95c'; g.beginPath(); g.ellipse(128, 168, 74, 62, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 70, 90); g.lineTo(128 + s * 68, 150); g.lineTo(128 + s * 22, 112); g.fill(); g.fillStyle = '#3a2a20'; g.beginPath(); g.ellipse(128 + s * 30, 164, 9, 12, 0, 0, 7); g.fill(); g.fillStyle = '#f2a95c'; }
    g.fillStyle = '#fff8ec'; g.beginPath(); g.ellipse(128, 196, 34, 24, 0, 0, 7); g.fill(); g.fillStyle = '#f08a86'; g.beginPath(); g.ellipse(128, 184, 7, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ff7fa8'; g.fillRect(74, 226, 108, 14); g.fillStyle = '#ffd028'; g.beginPath(); g.arc(128, 243, 11, 0, 7); g.fill();
    g.fillStyle = '#2b3a6a'; g.font = '900 34px sans-serif'; g.fillText('コハク', 128, 288); g.font = '700 20px sans-serif'; g.fillText('まるい すずの くびわ／ユイ', 128, 322, 240);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); ge.setIndex([0, 1, 2, 0, 2, 3]); ge.computeVertexNormals();
    const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 })); m.matrixAutoUpdate = false; group().add(m);
  }

  const east = buildCityEast({ ...K, tower, lamp2 }, IN, P);
  // ---- せかいの 座標に なおす ----
  for (const k in P) info.points[k] = Object.assign(P[k], { x: P[k].x + CITY.x, z: P[k].z + CITY.z });
  for (const r of info.rooms.slice(r0)) { r.x0 += CITY.x; r.x1 += CITY.x; r.lx += CITY.x; r.z0 += CITY.z; r.z1 += CITY.z; r.lz += CITY.z; }
  const w = (a) => a.map((s) => Object.assign(s, s.x0 === undefined ? { x: s.x + CITY.x, z: s.z + CITY.z } : { x0: s.x0 + CITY.x, x1: s.x1 + CITY.x, z0: s.z0 + CITY.z, z1: s.z1 + CITY.z }));
  return {
    spots: w([
      { id: 'c_tower', name: 'タワーの てんぼうだい', x: -16, y: TH, z: -13, r: 6 }, { id: 'c_star', name: 'ほしの オブジェの てっぺん', x: ox, y: 3.5, z: oz, r: 0.8 }, { id: 'c_roof', name: 'よこちょうの やね', x: 22, y: 3.3, z: -20.6, r: 5 },
      { id: 'c_walk', name: 'ねこカフェの キャットウォーク', x: 15.6, y: 2.15, z: -14.1, r: 2.6 }, { id: 'c_depa', name: 'デパートの キャットタワーの てっぺん', x: -27.6, y: 2.4, z: -14.4, r: 0.7 }, { id: 'c_fount', name: 'ふんすいの ふち', x: fx, y: 0.5, z: fz, r: 3.0 }, { id: 'c_board', name: 'かんばんの あしば', x: -16, y: 5.02, z: -33.7, r: 3.4 },
      ...east.spots,
    ]),
    zones: w([
      ...east.zones,
      { id: 'c_konbini', name: 'コンビニ ほしマート', x0: 8.4, z0: 6.7, x1: 17, z1: 13.6, y0: -0.1, y1: 3.0 }, { id: 'c_game', name: 'ゲームセンター ピコ', x0: 21, z0: -14.5, x1: 29.4, z1: -6.6, y0: -0.1, y1: 3.2 }, { id: 'c_depa', name: 'デパート まるひ 1かい', x0: -38, z0: -21, x1: -25, z1: -8.5, y0: -0.1, y1: 3.5 },
      { id: 'c_top', name: 'ひかりタワー てんぼうだい', x0: -22, z0: -21, x1: -10, z1: -9, y0: 30, y1: 50 }, { id: 'c_cafe', name: 'ねこカフェ ふわり', x0: 9, z0: -14.5, x1: 20, z1: -6.7, y0: -0.1, y1: 3.2 },
      { id: 'c_yoko', name: 'ねこじゃらし よこちょう', x0: 7.4, z0: -24, x1: 39, z1: -14.5 }, { id: 'c_park', name: 'ほしの こうえん', x0: -39.5, z0: 7, x1: -17.2, z1: 27.4 }, { id: 'c_eki', name: 'ひかりまち えき', x0: -17, z0: 28.3, x1: 17, z1: 36 },
      { id: 'c_plaza', name: 'えきまえ ひろば', x0: -17, z0: 17.6, x1: 8.6, z1: 28.3 }, { id: 'c_yui', name: 'ユイの いえ', x0: 21, z0: 15, x1: 39, z1: 27 }, { id: 'c_back', name: 'うらの ちゅうしゃじょう', x0: -39, z0: -38.6, x1: -7.5, z1: -22 },
      { id: 'c_main', name: 'ひかり おおどおり', x0: -40, z0: -39, x1: 40, z1: 17.6 },
    ]),
  };
}
