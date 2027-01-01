// ひかりまちの ひがしがわ「ひがし ひかり」：しょうがっこう・せんとう・コインランドリー・ペットショップ・ひかりハイツ・かわぞいの さんぽみち（さくらと うんが）
// city.js から よばれる。座標は ひかりまちの ローカル座標（まんなかが (0, 0)）。P に てんを かくと city.js が せかいの 座標に なおす
import * as THREE from './three.js';
import { rgb } from './geom.js';

export function buildCityEast(K, IN, P) {
  const { bt, box, flat, cyl, hcyl, sph, wall, sign, pane, windowsRow, gable, acUnit, crate, cardboard, bin, pot, card, weeds, tree, bicycle, bench, vending, shop, tower, lamp2, TU, C, R, rr, col, DR } = K;
  const PAVE = rgb('#ffe9d0'), WL = rgb('#ffffff'), CON = rgb('#c8c0b4'), SAKURA = '#ffb0cc';
  const rail = (x0, z0, x1, z1, y, h = 0.95, c = rgb('#4a6a8a')) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.8)), ax = x1 === x0 ? 'z' : 'x';
    for (let i = 0; i <= n; i++) { const t = i / n; cyl('metal', x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, 0.04, h, c, { seg: 6, col: false }); }
    for (const yy of [y + h - 0.03, y + h * 0.55]) hcyl('metal', (x0 + x1) / 2, yy, (z0 + z1) / 2, 0.025, L, ax, c, { seg: 6, col: false });
    col.box(Math.min(x0, x1) - 0.08, y, Math.min(z0, z1) - 0.08, Math.max(x0, x1) + 0.08, y + h, Math.max(z0, z1) + 0.08, { nocam: true });
  };
  const sakura = (x, z, o = {}) => { // さくらの き（ピンクの はの カード）
    const h = o.h || 5.6, r = o.r || 2.2, tr = 0.2, th = h - r * 1.1, cy = th + r * 0.55;
    cyl('bark', x, 0, z, tr, th + r * 0.5, null, { rt: 0.62, seg: 9, sv: (th + r) / 1.2, su: 2 });
    for (let i = 0; i < 64; i++) { const a = R() * 6.283, b = R() * 3.1416, rad = r * (0.55 + R() * 0.5); card(x + Math.sin(b) * Math.cos(a) * rad, cy + Math.cos(b) * rad * 0.85, z + Math.sin(b) * Math.sin(a) * rad, rr(1.0, 1.6), rgb('#ffffff', rr(0.88, 1.08)), null, 'sakura'); }
  };

  // ================= じめん と おおどおりの つづき =================
  flat('asphalt', 41, -38.6, 84, 36.2, -0.01); flat('asphalt', 90, -38.6, 98, 36.2, -0.01);
  for (const s of [-1, 1]) flat('pave', 41, s > 0 ? 3.6 : -6.6, 80, s > 0 ? 6.6 : -3.6, 0.008, PAVE);
  DR.road(41, -3.2, 82, 3.2, 10); for (let x = 42; x < 82; x += 2.6) flat('paint', x, -0.08, x + 1.4, 0.08, 0.004, WL);
  for (const x of [48, 60, 72]) { lamp2(x, 4.1); lamp2(x + 4, -4.1); }
  for (const x of [54, 66, 78]) for (const s of [-1, 1]) { box('stone', x - 0.5, 0, s * 4.95 - 0.5, x + 0.5, 0.22, s * 4.95 + 0.5, rgb('#e8d8c8')); tree(x, s * 4.95, { h: 4.4, r: 1.25, trunk: 0.1, cards: 28, tint: s > 0 ? '#5fc84a' : '#86d048' }); }
  // おくの ビル（きたと みなみ）
  const cs = ['#bfe0ff', '#ffd8b8', '#e0d0ff', '#ffe8a8', '#c8f0dc', '#ffd0d8', '#d8e4f0'], pc = () => cs[(R() * cs.length) | 0];
  for (let x = 42; x < 96; x += 12.4) { tower(x, -54, x + rr(9.5, 11.6), -41, rr(12, 24), pc(), ['s'], { top: R() < 0.4 }); tower(x + 2, 40, x + 2 + rr(9.5, 11.6), 51, rr(12, 26), pc(), ['n'], { top: R() < 0.4 }); }

  // ================= きた：ひかり しょうがっこう =================
  const SB = tower(44, -38, 78, -29.5, 10.6, '#fff4e0', ['s'], { w: 1.7, fh: 3.2, y0: 1.4 });
  pane('door', 's', SB, 15.5, 18.5, 0.02, 2.3); box('concrete', 58.5, 0, -29.5, 63.5, 0.12, -27.8, CON); // げんかん
  hcyl('plain', 61, 8.9, -29.3, 0.9, 0.12, 'z', WL, { seg: 20, col: false }); bt('plain').box(60.96, 8.9, -29.42, 61.04, 9.55, -29.36, { c: C.dark }); bt('plain').box(61, 8.88, -29.42, 61.5, 8.92, -29.36, { c: C.dark }); // とけい
  sign('ひかり しょうがっこう', [[52, 6.7, -29.42], [70, 6.7, -29.42], [70, 8.1, -29.42], [52, 8.1, -29.42]], { bg: '#ffffff', fg: '#2a4a8a', w: 512, h: 56 });
  flat('sand', 44, -29.5, 78, -8, 0.012, rgb('#f0dcb0'));
  wall(44, -8, 59.4, -8, 1.3); wall(63.6, -8, 78, -8, 1.3); wall(44, -29.5, 44, -8, 1.3); wall(78, -29.5, 78, -8, 1.3);
  cyl('concrete', 59.4, 0, -8, 0.22, 1.6, CON, { seg: 8 }); cyl('concrete', 63.6, 0, -8, 0.22, 1.6, CON, { seg: 8 });
  sign('ひかり しょうがっこう', [[59.8, 1.05, -7.78], [63.2, 1.05, -7.78], [63.2, 1.45, -7.78], [59.8, 1.45, -7.78]], { bg: '#fff6dc', fg: '#2a4a8a', w: 256, h: 40, two: true });
  // てつぼう
  for (const [z, h] of [[-13, 0.9], [-11.6, 1.2], [-10.2, 1.5]]) { for (const x of [48, 51]) cyl('metal', x, 0, z, 0.05, h, rgb('#4a9ad8'), { seg: 6 }); hcyl('metal', 49.5, h, z, 0.03, 3, 'x', rgb('#e8e8e8'), { seg: 6, col: false }); }
  P.tetsubou = { x: 49.5, y: 0.02, z: -14.6 };
  // ジャングルジム（3×3×3、だんだんに のぼれる）
  const JX = 69.5, JZ = -14.8, JS = 0.8;
  for (let i = 0; i <= 3; i++) for (let k = 0; k <= 3; k++) cyl('metal', JX + i * JS, 0, JZ + k * JS, 0.035, 3 * JS, rgb('#ff6a3a'), { seg: 6, col: false });
  for (let l = 1; l <= 3; l++) for (let i = 0; i <= 3; i++) { hcyl('metal', JX + 1.5 * JS, l * JS, JZ + i * JS, 0.03, 3 * JS, 'x', rgb('#ff6a3a'), { seg: 6, col: false }); hcyl('metal', JX + i * JS, l * JS, JZ + 1.5 * JS, 0.03, 3 * JS, 'z', rgb('#ff6a3a'), { seg: 6, col: false }); }
  col.box(JX, 0, JZ, JX + 3 * JS, JS, JZ + 3 * JS); col.box(JX + 0.5, 0, JZ + 0.5, JX + 3 * JS - 0.5, 2 * JS, JZ + 3 * JS - 0.5); col.box(JX + JS, 0, JZ + JS, JX + 2 * JS, 3 * JS, JZ + 2 * JS);
  P.jimTop = { x: JX + 1.5 * JS, y: 3 * JS, z: JZ + 1.5 * JS }; P.jim = { x: JX - 1.2, y: 0.02, z: JZ + 1.2 };
  // うさぎごや
  box('boards', 46, 0.3, -27.4, 49, 1.3, -25.8, rgb('#b89a70')); for (const x of [46.2, 48.8]) for (const z of [-27.2, -26]) cyl('bark', x, 0, z, 0.05, 0.3, C.woodDark, { seg: 6, col: false });
  bt('plain').box(46.1, 0.4, -25.84, 48.9, 1.2, -25.8, { c: rgb('#9ab0c0', 0.6) }); gable(45.9, -27.5, 49.1, -25.7, 1.3, { mat: 'tin', ridge: 'x', over: 0.15, pitch: 0.3, tint: rgb('#6a8a6a') });
  for (const [x, c] of [[46.8, '#ffffff'], [48.1, '#c8b8a8']]) { sph('plain', x, 0.55, -26.5, 0.26, 0.22, 0.32, rgb(c)); sph('plain', x + 0.22, 0.72, -26.5, 0.16, 0.14, 0.16, rgb(c)); for (const dz of [-0.07, 0.07]) bt('plain').box(x + 0.2, 0.84, -26.5 + dz - 0.03, x + 0.27, 1.05, -26.5 + dz + 0.03, { c: rgb(c) }); }
  P.usagi = { x: 47.5, y: 0.02, z: -24.9 };
  // ちょうれいだい と みずのみば と ひゃくようばこ
  box('concrete', 58, 0, -26, 61, 0.9, -24.4, CON); box('concrete', 61, 0, -25.8, 61.7, 0.45, -24.6, CON); P.chourei = { x: 59.5, y: 0.9, z: -25.2 };
  box('concrete', 53.5, 0, -27.6, 56.5, 0.75, -26.9, CON); for (const x of [54.2, 55, 55.8]) { cyl('metal', x, 0.75, -27.25, 0.025, 0.3, rgb('#9aa0a8'), { seg: 6, col: false }); hcyl('metal', x + 0.1, 1.03, -27.25, 0.025, 0.2, 'x', rgb('#9aa0a8'), { seg: 6, col: false }); }
  P.mizunomi = { x: 55, y: 0.02, z: -26.0 };
  for (const [x, z] of [[73.6, -26.9], [74.4, -26.9], [73.6, -26.1], [74.4, -26.1]]) cyl('plain', x, 0, z, 0.03, 0.9, WL, { seg: 6, col: false }); box('plain', 73.3, 0.9, -27.2, 74.7, 1.8, -25.8, WL); gable(73.2, -27.3, 74.8, -25.7, 1.8, { mat: 'plain', ridge: 'x', over: 0.1, pitch: 0.25, tint: WL });
  sakura(76, -26.6, { h: 6.2, r: 2.4 }); tree(46.5, -10.8, { h: 5.5, r: 2, tint: '#58c048' }); sph('glossy', 63, 0.2, -18, 0.2, 0.2, 0.2, rgb('#ffffff')); sph('glossy', 63, 0.2, -18, 0.205, 0.12, 0.205, rgb('#e83a3a'));
  P.kodomoA = { x: 63.6, y: 0.02, z: -16.8, yaw: 2.2 }; P.kodomoB = { x: 65.4, y: 0.02, z: -18.4, yaw: -0.8 };

  // ================= みなみ：ゆうやけ ゆ・コインランドリー・ペットショップ =================
  const YB = { x0: 44, x1: 58, z0: 6.6, z1: 20 }, YT = rgb('#f4e8d0');
  bt('stucco').box(44, 0, 6.6, 58, 4.6, 20, { tu: 2, c: YT, skip: 'y-' }); col.box(44, 0, 6.6, 58, 4.6, 20);
  windowsRow(YB, 'n', 3.1, { lit: 0.6, w: 1.4, h: 1.0 }); windowsRow(YB, 'w', 3.1, { lit: 0.4, w: 1.4, h: 1.0 });
  gable(44, 6.6, 58, 20, 4.6, { mat: 'kawara', ridge: 'x', over: 0.55, pitch: 0.38, tint: rgb('#5a6a8a'), wallMat: 'stucco', wallTint: YT });
  pane('door', 'n', YB, 5.4, 7.6, 0.02, 2.1); bt('cloth').box(49.2, 1.6, 6.44, 51.8, 2.3, 6.5, { c: rgb('#2a3a8a') }); bt('plain').box(49.1, 2.3, 6.42, 51.9, 2.36, 6.52, { c: C.woodDark });
  sign('ゆ', [[50.8, 1.7, 6.42], [50.2, 1.7, 6.42], [50.2, 2.2, 6.42], [50.8, 2.2, 6.42]], { bg: '#2a3a8a', fg: '#ffffff', w: 64, h: 56 });
  sign('ゆうやけ ゆ', [[56.5, 4.0, 6.42], [45.5, 4.0, 6.42], [45.5, 5.0, 6.42], [56.5, 5.0, 6.42]], { bg: '#2a3a8a', fg: '#ffe8a0', w: 512, h: 56, glow: true });
  cyl('concrete', 56.6, 0, 18.6, 0.7, 13.5, rgb('#d8d0c0'), { seg: 12, col: false }); bt('plain').box(55.8, 13.4, 17.8, 57.4, 13.6, 19.4, { c: C.dark }); // えんとつ
  box('concrete', 58, 0, 13.5, 60.4, 1.0, 20, CON); acUnit(58.4, 11.0, 0.08); crate(59.3, 12.4, 0.0, rgb('#8a6a4a')); crate(59.9, 12.6, 0.0, rgb('#8a6a4a'));
  P.boiler = { x: 59.2, y: 1.0, z: 17 }; P.noren = { x: 50.5, y: 0.02, z: 5.5 }; P.bandai = { x: 52.6, y: 0.02, z: 5.6, yaw: Math.PI };
  bin(43.2, 7.2); vending(42.6, 10.2, 'e', '#e8e8e6');
  shop({ x0: 61, x1: 69, z0: 6.6, z1: 14, face: 'n', kind: 'glass', h: 3.4, wall: '#e8f4ff', sign: { text: 'コインランドリー ほしぞら', bg: '#ffffff', fg: '#2a6ac8' }, awn: '#8ac0ff' });
  acUnit(69.3, 10.4, 0.08); box('metal', 69.2, 0.9, 9.5, 69.7, 1.5, 10.1, rgb('#9aa0a8')); P.kansouki = { x: 70.4, y: 0.02, z: 9.8 };
  shop({ x0: 71, x1: 80, z0: 6.6, z1: 14, face: 'n', kind: 'glass', h: 3.6, wall: '#fff0d0', sign: { text: 'ペットショップ にゃんこ', bg: '#ff9ac0', fg: '#ffffff' }, awn: '#ffc8dc' });
  P.petshop = { x: 74.5, y: 0.02, z: 5.5 };
  for (const z of [15, 16.5]) cardboard(70.2, z, 0.0, 0.6, 0.45, 0.4); bin(66, 15.2, rgb('#4a8a5a'));

  // ================= ひかりハイツ（2かいだて、そとかいだんと ろうか） =================
  const HB = { x0: 44, x1: 62, z0: 24, z1: 34 };
  bt('stucco').box(44, 0, 24, 62, 6.4, 34, { tu: 2, c: rgb('#e8e0d0'), skip: 'y-' }); col.box(44, 0, 24, 62, 6.4, 34); bt('concrete').box(43.9, 6.4, 23.9, 62.1, 6.75, 34.1, { tu: 2 });
  for (const y of [1.2, 4.4]) windowsRow(HB, 'n', y, { lit: 0.5, w: 1.4, h: 1.2 }); windowsRow(HB, 's', 1.2, { lit: 0.3 }); windowsRow(HB, 's', 4.4, { lit: 0.5 });
  for (const a of [2, 8, 14]) { pane('door', 'n', HB, a, a + 0.9, 0.02, 2.0); pane('door', 'n', HB, a, a + 0.9, 3.27, 5.25); }
  box('concrete', 44, 3.0, 22.5, 62, 3.25, 24, CON); rail(44, 22.5, 62, 22.5, 3.25, 0.9); rail(44, 22.5, 44, 24, 3.25, 0.9);
  for (let s = 0; s < 6; s++) box('concrete', 62 + 0.95 * (5 - s), 0, 22.5, 62 + 0.95 * (6 - s), 0.5 * (s + 1), 24, CON);
  rail(62, 22.5, 67.7, 22.5, 0.0, 3.3); // かいだんの てすり（たかめの かべ）
  sign('ひかりハイツ', [[52, 5.5, 23.92], [46, 5.5, 23.92], [46, 6.2, 23.92], [52, 6.2, 23.92]], { bg: '#ffffff', fg: '#4a4a5a', w: 256, h: 40 });
  for (let i = 0; i < 5; i++) bicycle(46.5 + i * 1.3, 21.2, 'z', ['#2f6ad8', '#e83a3a', '#ffffff', '#2f9a5a', '#ffd028'][i]);
  P.kago = { x: 49.1, y: 0.02, z: 20.3 }; P.kaidan = { x: 68.6, y: 0.02, z: 23.2 }; P.rouka = { x: 53, y: 3.25, z: 23.2 };
  box('plain', 43.6, 0.02, 20.2, 44.4, 0.04, 21.6, rgb('#4a7a5a')); cardboard(43.9, 20.9, 0.04, 0.5, 0.4, 0.3); // ごみおきば
  for (const [x, z] of [[64, 28], [66, 33]]) tree(x, z, { h: 5, r: 1.8, tint: '#58c048' });

  // ================= かわぞいの さんぽみち と うんが =================
  flat('pave', 80, -38.6, 84, 36.2, 0.008, rgb('#ffe0d8')); flat('pave', 90, -38.6, 94, 36.2, 0.008, rgb('#ffe0d8')); flat('grass', 94, -38.6, 98, 36.2, 0.012);
  // うんが（ほった みぞ：かべ 4まい＋ゆか＋みず）
  box('concrete', 83.75, -1.7, -38.6, 84, 0.0, 36.2, CON, { col: false }); box('concrete', 90, -1.7, -38.6, 90.25, 0.0, 36.2, CON, { col: false });
  box('concrete', 84, -1.8, -38.6, 90, -1.6, 36.2, rgb('#9a9890'), { col: false }); box('water', 84, -1.6, -38.6, 90, -0.55, 36.2, null, { col: false });
  for (let i = 0; i < 14; i++) sph('stone', rr(84.5, 89.5), -1.6, rr(-36, 34), rr(0.2, 0.4), 0.15, rr(0.2, 0.4), rgb('#8a8a80'));
  // てすり（はしの ところは あける）
  for (const [z0, z1] of [[-38.6, -3.8], [3.8, 18.8], [21.4, 36.2]]) { rail(84, z0, 84, z1, 0); rail(90, z0, 90, z1, 0); }
  // ひかりばし と こばし
  box('concrete', 83.4, 0, -3.8, 90.6, 0.3, 3.8, rgb('#e0dcd4')); for (const z of [-3.8, 3.8]) rail(83.4, z, 90.6, z, 0.3, 1.0, rgb('#8a6a4a'));
  cyl('bark', 82.6, 0, 4.4, 0.07, 1.9, C.woodDark, { seg: 6 }); sign('ひかりばし', [[83.4, 1.45, 4.45], [81.8, 1.45, 4.45], [81.8, 1.85, 4.45], [83.4, 1.85, 4.45]], { bg: '#fff6dc', fg: '#2b3a6a', w: 256, h: 64, two: true });
  // はしの たもとの さか（あるいて わたれる）
  const apron = (k, x0, x1, z0, z1, h0, h1, c) => { bt(k).slab([x0, h0, z1], [x1, h1, z1], [x1, h1, z0], [x0, h0, z0], 0.1, { tu: TU[k] || 1, c }); col.ramp(x0, z0, x1, z1, 'x', h0, h1, 0.12); };
  apron('concrete', 82.2, 83.4, -3.6, 3.6, 0.01, 0.3, rgb('#e0dcd4')); apron('concrete', 90.6, 91.8, -3.6, 3.6, 0.3, 0.01, rgb('#e0dcd4'));
  apron('planks', 82.6, 83.6, 18.9, 21.3, 0.01, 0.25, rgb('#b89a70')); apron('planks', 90.4, 91.4, 18.9, 21.3, 0.25, 0.01, rgb('#b89a70'));
  P.hashi = { x: 87, y: 0.3, z: 2.6 };
  box('planks', 83.6, 0, 18.8, 90.4, 0.25, 21.4, rgb('#b89a70')); for (const z of [18.8, 21.4]) rail(83.6, z, 90.4, z, 0.25, 0.9, rgb('#8a6a4a'));
  // さくら なみき・ベンチ・あかり
  for (const z of [-32, -22, -12, 10, 20, 30]) sakura(82, z, { h: 5.8, r: 2.3 }); for (const z of [-27, -17, 9, 15, 25, 35]) sakura(96, z, { h: 5.4, r: 2.1 });
  bench(81.2, -16.5, 'z'); bench(81.2, 15.2, 'z'); bench(92.8, -6, 'z'); bench(92.8, 26, 'z'); lamp2(81.2, -26, rgb('#3a8a5a')); lamp2(81.2, 26, rgb('#3a8a5a')); lamp2(92.8, 0, rgb('#3a8a5a'));
  P.koi = { x: 83.2, y: 0.02, z: -10 }; P.sakura = { x: 82.6, y: 0.02, z: 22.6 }; P.sakuraNap = { x: 80.6, y: 0.02, z: -16.5 };
  weeds(94.2, -36, 97.8, 36, 40); wall(97.6, -38.6, 97.6, 36.2, 1.0, 'hedge');
  cyl('bark', 80.6, 0, -6.2, 0.07, 1.9, C.woodDark, { seg: 6 }); sign('かわぞい さんぽみち', [[79.6, 1.45, -6.15], [81.6, 1.45, -6.15], [81.6, 1.85, -6.15], [79.6, 1.85, -6.15]], { bg: '#fff6dc', fg: '#2b3a6a', w: 256, h: 56, two: true });
  // クレープの やたい
  box('boards', 80.4, 0, 8.4, 82.6, 1.0, 9.8, rgb('#f0e0c0')); bt('plain').box(80.3, 1.0, 8.3, 82.7, 1.06, 9.9, { c: WL });
  for (const [x, z] of [[80.5, 8.5], [82.5, 8.5], [80.5, 9.7], [82.5, 9.7]]) cyl('metal', x, 1.06, z, 0.025, 1.3, rgb('#9aa0a8'), { seg: 6, col: false });
  for (let i = 0; i < 6; i++) bt('cloth').box(80.2 + i * 0.45, 2.3, 8.1, 80.2 + (i + 1) * 0.45, 2.4, 10.1, { c: rgb(i % 2 ? '#ff8fae' : '#ffffff') });
  sign('クレープ', [[82.4, 1.9, 8.08], [80.6, 1.9, 8.08], [80.6, 2.28, 8.08], [82.4, 2.28, 8.08]], { bg: '#ffffff', fg: '#e8608a', w: 256, h: 56, two: true });
  P.crepe = { x: 81.5, y: 0.02, z: 10.6, yaw: Math.PI }; P.crepeSpot = { x: 81.5, y: 0.02, z: 7.3 };

  // ================= みえない かべ =================
  col.box(98, 0, -41, 99.5, 34, 38, { nocam: true }); col.box(41, 0, -41, 98, 34, -38.6, { nocam: true }); col.box(41, 0, 36.2, 98, 34, 38, { nocam: true });

  return {
    spots: [
      { id: 'c2_jim', name: 'ジャングルジムの てっぺん', x: JX + 1.5 * JS, y: 3 * JS, z: JZ + 1.5 * JS, r: 0.9 }, { id: 'c2_chourei', name: 'ちょうれいだいの うえ', x: 59.5, y: 0.9, z: -25.2, r: 1.2 },
      { id: 'c2_boiler', name: 'せんとうの ボイラーの よこ', x: 59.2, y: 1.0, z: 17, r: 1.6 }, { id: 'c2_rouka', name: 'ひかりハイツの ろうか', x: 53, y: 3.25, z: 23.2, r: 6 },
    ],
    zones: [
      { id: 'c2_school', name: 'ひかり しょうがっこうの こうてい', x0: 44, z0: -29.5, x1: 78, z1: -8 }, { id: 'c2_yu', name: 'ゆうやけ ゆ', x0: 43, z0: 5, x1: 61, z1: 21 },
      { id: 'c2_pet', name: 'ペットショップの まえ', x0: 70.5, z0: 4, x1: 80.5, z1: 6.7 }, { id: 'c2_hights', name: 'ひかりハイツ', x0: 43, z0: 19.5, x1: 68, z1: 35 },
      { id: 'c2_hashi', name: 'ひかりばし', x0: 83.4, z0: -3.8, x1: 90.6, z1: 3.8 }, { id: 'c2_promenade', name: 'かわぞい さんぽみち', x0: 79.5, z0: -38.6, x1: 98, z1: 36.2 },
      { id: 'c2_east', name: 'ひがし ひかり', x0: 40, z0: -39, x1: 98, z1: 37 },
    ],
  };
}
