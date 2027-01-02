// にゃんこワン ぶとうじま：どうぶつたちの たいかいが ひらかれる しま（ききゅうで いく）
// 部品は town.js から K で うけとる。しまの まんなかを (0, 0) として かく
import { rgb } from './geom.js';

export const RING = { x: 0, y: 0.6, z: -10 };
export function buildArena(K) {
  const { bt, box, flat, cyl, hcyl, sph, gable, house, sign, tree, bench, crate, paperLantern, pot, weeds, C, rr, col } = K;
  const P = {}, SAND = rgb('#f6e3b4'), ROCK = rgb('#9a9088'), DARK = rgb('#776c66'), RED = rgb('#e8404a'), WHITE = rgb('#fffaf0'), GOLD = rgb('#ffc830');
  const rock = (x, z, s, h = s * 0.8, c = ROCK) => { box('stone', x - s, -1.4, z - s * 0.8, x + s, h, z + s * 0.8, c); sph('stone', x, h, z, s * 1.05, s * 0.5, s * 0.85, c); col.dome(x, h, z, s * 1.05, s * 0.5, s * 0.85); };
  for (const [x0, z0, x1, z1] of [[-46, -32, 46, 36], [-52, -18, 52, 24], [-34, -42, 40, 44], [-48, -26, 48, 30]]) box('sand', x0, -1.6, z0, x1, 0, z1, SAND, { tu: 2 });
  flat('grass', -40, -36, 40, 26, 0.02); flat('grass', -46, -18, 46, 18, 0.02); flat('grass', -28, 26, 28, 34, 0.02);
  for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.3) continue; rock(Math.cos(a) * 49, Math.sin(a) * 37, rr(0.8, 1.7), rr(0.3, 1)); }

  // ---- ききゅうの ひろばと まんなかの みち ----
  flat('pave', -3, -2, 3, 33, 0.035); cyl('stone', 0, -0.2, 37, 4.2, 0.24, rgb('#e8dcc8'), { seg: 28, col: false }); col.box(-3, -0.2, 34, 3, 0.04, 40); cyl('plain', 0, 0.04, 37, 3.2, 0.01, RED, { seg: 28, col: false }); cyl('plain', 0, 0.05, 37, 2.6, 0.01, WHITE, { seg: 28, col: false });
  P.aBalloon = { x: 0, y: 0.05, z: 37 }; P.aArrive = { x: 0, y: 0.05, z: 32.5, yaw: Math.PI };
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = 30 - i * 6; cyl('bark', s * 3.6, 0, z, 0.06, 2.7, C.woodDark, { seg: 6 }); paperLantern(s * 3.6, 2.9, z, i % 2 ? GOLD : C.red); }

  // ---- やたい ----
  const stall = (x, z, s, name, c1, c2, goods) => { // s：みちの むき（+1 = ひがしを むく）
    const fx = x + s * 1.1; box('planks', Math.min(fx, fx - s * 0.5), 0, z - 1.5, Math.max(fx, fx - s * 0.5), 0.72, z + 1.5, C.woodLight); for (const [u, w] of [[-1, -1.6], [-1, 1.6], [1.25, -1.6], [1.25, 1.6]]) cyl('bark', x + s * u, 0, z + w, 0.05, 2.35, C.woodDark, { seg: 6 });
    for (let i = 0; i < 6; i++) { const a = z - 1.8 + i * 0.6, q = [[x - s * 1.3, 2.75, a], [x + s * 1.7, 2.15, a], [x + s * 1.7, 2.15, a + 0.6], [x - s * 1.3, 2.75, a + 0.6]]; if (s > 0) q.reverse(); bt('cloth').slab(q[0], q[1], q[2], q[3], 0.05, { c: i % 2 ? rgb(c2) : rgb(c1) }); }
    const sx = x + s * 1.74; sign(name, s > 0 ? [[sx, 1.68, z + 1.4], [sx, 1.68, z - 1.4], [sx, 2.12, z - 1.4], [sx, 2.12, z + 1.4]] : [[sx, 1.68, z - 1.4], [sx, 1.68, z + 1.4], [sx, 2.12, z + 1.4], [sx, 2.12, z - 1.4]], { bg: '#fff6dc', fg: '#a02a1a', w: 384, h: 60, glow: true });
    for (let i = 0; i < 6; i++) goods(fx - s * 0.25, 0.74, z - 1.2 + i * 0.48, i);
  };
  const G1 = (c, r = 0.09) => (x, y, z) => { sph('plain', x - 0.1, y + r * 0.8, z, r, r * 0.8, r, rgb(c)); sph('plain', x + 0.1, y + r * 0.8, z, r, r * 0.8, r, rgb(c)); };
  stall(-7, 24, 1, 'おだんご うさみや', '#ff8fae', '#fffaf0', (x, y, z, i) => { for (let k = 0; k < 3; k++) sph('plain', x - 0.12 + k * 0.11, y + 0.06, z, 0.055, 0.055, 0.055, rgb(['#ffb0c4', '#fffaf0', '#a8d870'][k])); });
  stall(7, 24, -1, 'やきいも トンきち', '#ffb040', '#8a4a20', G1('#9a4a6a', 0.1)); stall(-7, 15, 1, 'ひまわりの たね', '#ffe060', '#58b040', G1('#5a4a3a', 0.06)); stall(7, 15, -1, 'おうえん グッズ', '#4aa0ff', '#fffaf0', (x, y, z, i) => { cyl('plain', x, y, z, 0.03, 0.34, GOLD, { seg: 6, col: false }); sph('plain', x, y + 0.38, z, 0.1, 0.1, 0.1, rgb(['#ff5a6a', '#4aa0ff', '#ffd028'][i % 3])); });
  P.aDango = { x: -5, y: 0.03, z: 24 }; P.aImo = { x: 5, y: 0.03, z: 24 }; P.aTane = { x: -5, y: 0.03, z: 15 }; P.aGoods = { x: 5, y: 0.03, z: 15 };

  // ---- とうぎじょう ----
  const { x: cx, z: cz } = RING; flat('dirt', -9.5, -19.5, 9.5, 1.5, 0.03);
  box('stone', cx - 6, 0, cz - 6, cx + 6, 0.56, cz + 6, rgb('#e4dccc')); box('planks', cx - 5.6, 0.56, cz - 5.6, cx + 5.6, 0.6, cz + 5.6, rgb('#f0c888')); cyl('plain', cx, 0.6, cz, 3.1, 0.006, RED, { seg: 36, col: false }); cyl('plain', cx, 0.603, cz, 2.8, 0.007, rgb('#f6d8a0'), { seg: 36, col: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { cyl('glossy', cx + sx * 5.5, 0.6, cz + sz * 5.5, 0.14, 1.5, sx * sz > 0 ? RED : rgb('#3a7ae8'), { seg: 12 }); sph('glossy', cx + sx * 5.5, 2.16, cz + sz * 5.5, 0.18, 0.18, 0.18, GOLD); }
  for (const h of [1.05, 1.5]) { for (const s of [-1, 1]) hcyl('cloth', cx + s * 5.5, h, cz, 0.035, 11, 'z', WHITE); hcyl('cloth', cx, h, cz - 5.5, 0.035, 11, 'x', WHITE); }
  for (let i = 0; i < 3; i++) box('stone', cx - 1.8, 0, cz + 6 + i * 0.5, cx + 1.8, 0.45 - i * 0.15, cz + 6.5 + i * 0.5, rgb('#d8ccb8'));
  P.aRing = { x: cx, y: 0.6, z: cz };
  const SEATC = [rgb('#ff9aa8'), rgb('#9ad0ff'), rgb('#ffe08a'), rgb('#b8e8a0'), rgb('#e0b8ff')];
  for (let i = 0; i < 5; i++) { const h = 0.42 * (i + 1), a = 10 + i * 1.5; for (const s of [-1, 1]) box('stone', s > 0 ? a : -a - 1.5, 0, -21, s > 0 ? a + 1.5 : -a, h, 1, SEATC[i]); box('stone', -10, 0, -22.5 - i * 1.5, 10, h, -21 - i * 1.5, SEATC[i]); for (const s of [-1, 1]) box('stone', s > 0 ? 10 : -10 - 7.5, 0, -22.5 - i * 1.5, s > 0 ? 17.5 : -10, h, -21 - i * 1.5, SEATC[i]); }
  box('stucco', -18, 0, -29.2, 18, 4.6, -28.5, rgb('#fff0d0')); box('stucco', 17.5, 0, -28.5, 18.2, 3.4, 1, rgb('#fff0d0')); box('stucco', -18.2, 0, -28.5, -17.5, 3.4, 1, rgb('#fff0d0'));
  for (let i = 0; i < 9; i++) { const x = -16 + i * 4; cyl('metal', x, 4.6, -28.85, 0.04, 2.0, C.steel, { seg: 6, col: false }); bt('cloth').box(x, 5.7, -28.87, x + 1.1, 6.5, -28.83, { c: SEATC[i % 5] }); }
  sign('にゃんこワン ぶとうたいかい', [[-7, 2.7, -28.46], [7, 2.7, -28.46], [7, 4.2, -28.46], [-7, 4.2, -28.46]], { bg: '#c8202c', fg: '#ffe680', w: 1024, h: 110, glow: true });
  // もん
  for (const s of [-1, 1]) { box('stucco', s * 4.6 - 0.6, 0, 3, s * 4.6 + 0.6, 4.4, 4.2, RED); sph('plain', s * 4.6, 4.75, 3.6, 0.5, 0.42, 0.5, GOLD); col.box(s * 4.6 - 0.4, 4.4, 3.2, s * 4.6 + 0.4, 5.1, 4); for (const q of [-1, 1]) { const ex = s * 4.6 + q * 0.28; bt('plain').add(new K.Cone(0.16, 0.3, 4), K.mat4(ex, 5.2, 3.6, 0, 0.78, 0), { c: GOLD }); } }
  box('stucco', -5.2, 3.6, 3.2, 5.2, 4.4, 4.0, RED); for (const [z, f] of [[4.03, 1], [3.17, -1]]) sign(f > 0 ? 'ぶとうじま' : 'がんばれ！', f > 0 ? [[-2.6, 3.66, z], [2.6, 3.66, z], [2.6, 4.34, z], [-2.6, 4.34, z]] : [[2.6, 3.66, z], [-2.6, 3.66, z], [-2.6, 4.34, z], [2.6, 4.34, z]], { bg: '#fff6dc', fg: '#a02a1a', w: 512, h: 68, glow: true });
  P.aGate = { x: 0, y: 0.04, z: 5.4 }; P.aDesk = { x: 5.9, y: 0.02, z: 7.4 }; box('planks', 6.6, 0, 6.2, 7.3, 0.55, 8.6, C.woodLight); sign('うけつけ', [[6.58, 0.1, 6.5], [6.58, 0.1, 8.3], [6.58, 0.5, 8.3], [6.58, 0.5, 6.5]], { bg: '#ffffff', fg: '#2b3a6a', w: 256, h: 58 });
  P.aBoard = { x: -6, y: 0.02, z: 6.9 }; for (const s of [-1, 1]) cyl('bark', -6 + s * 1.3, 0, 8.6, 0.06, 2.2, C.woodDark, { seg: 6 }); box('planks', -7.4, 0.8, 8.5, -4.6, 2.2, 8.6, C.woodLight); sign('トーナメントひょう', [[-4.7, 1.7, 8.48], [-7.3, 1.7, 8.48], [-7.3, 2.12, 8.48], [-4.7, 2.12, 8.48]], { bg: '#2b3a6a', fg: '#ffe680', w: 512, h: 80 });

  // ---- とらの どうじょう（にし） ----
  box('planks', -34, 0, 4, -22, 0.34, 16, C.wood); flat('tatami', -33.4, 4.6, -22.6, 15.4, 0.35); for (const [x, z] of [[-33.7, 4.3], [-28, 4.3], [-22.3, 4.3], [-33.7, 15.7], [-28, 15.7], [-22.3, 15.7]]) cyl('bark', x, 0.34, z, 0.13, 2.7, C.woodDark, { seg: 9 });
  box('boards', -34, 0.34, 4, -33.8, 3.0, 16, rgb('#c8a070')); bt('boards').box(-34, 0.34, 4, -28, 3.0, 4.15, { c: rgb('#c8a070') }); col.box(-34, 0.34, 4, -28, 3.0, 4.15);
  gable(-34, 4, -22, 16, 3.05, { mat: 'kawara', ridge: 'z', pitch: 0.34, over: 0.7 }); sign('とら どうじょう', [[-21.62, 2.5, 12], [-21.62, 2.5, 8], [-21.62, 3.1, 8], [-21.62, 3.1, 12]], { bg: '#3a2a20', fg: '#ffe680', w: 512, h: 78 });
  sign('いっしょう けんめい', [[-33.78, 1.3, 12.4], [-33.78, 1.3, 7.6], [-33.78, 2.3, 7.6], [-33.78, 2.3, 12.4]], { bg: '#fffaf0', fg: '#1a1a22', w: 512, h: 106 });
  for (const z of [6.4, 13.6]) { cyl('bark', -31.4, 0.35, z, 0.09, 1.1, C.woodDark, { seg: 7 }); cyl('plain', -31.4, 0.7, z, 0.17, 0.66, rgb('#e0c070'), { seg: 12 }); } P.aWara = { x: -30.6, y: 0.36, z: 6.4 }; P.aDojo = { x: -27, y: 0.36, z: 10 };
  for (let i = 0; i < 2; i++) box('stone', -22 + i * 0.4, 0, 9, -21.6 + i * 0.4, 0.2 - i * 0.1, 11, ROCK);

  // ---- ひかえしつ・おんせん まんじゅう（ひがし） ----
  house({ x0: 24, x1: 34, z0: 5, z1: 14, floors: 1, wall: '#ffe0c0', roof: 'kawara', ridge: 'z', door: { side: 'w', at: 0.5 }, pitch: 0.34, over: 0.6 }); box('planks', 22, 0, 6, 24, 0.3, 13, C.wood); sign('せんしゅ ひかえしつ', [[23.96, 2.2, 7.6], [23.96, 2.2, 11.4], [23.96, 2.7, 11.4], [23.96, 2.7, 7.6]], { bg: '#fff6dc', fg: '#2b3a6a', w: 512, h: 68 });
  for (const [z, c] of [[7.2, '#ff8fae'], [11.9, '#7fb8ff']]) { box('cloth', 22.4, 0.3, z - 0.4, 23.2, 0.4, z + 0.4, rgb(c)); } P.aNap = { x: 22.8, y: 0.4, z: 7.2 };
  pot(23.6, 5.4, 0, '#ff6a8a'); pot(23.6, 13.6, 0, '#ffd028');

  // ---- しゅぎょうの たき（きたひがし） ----
  box('stone', 24, 0, -37, 41, 5.4, -28, ROCK); box('stone', 27, 5.4, -37, 38, 8.2, -30, DARK); sph('stone', 25.5, 5.3, -32, 3, 1.3, 4, ROCK); sph('stone', 39.5, 5.2, -32, 2.6, 1.4, 4, DARK); sph('stone', 32.5, 8.2, -33.5, 5, 1.1, 3.2, ROCK);
  for (let i = 0; i < 6; i++) box('stone', 22.6 - i * 0.02, 0, -37 + i * 1.3, 24, 0.9 * (i + 1) - 0.0, -35.7 + i * 1.3, i % 2 ? ROCK : DARK); // のぼりぐち（ジャンプで あがる）
  bt('water').box(30.6, 0.1, -27.95, 34.4, 5.5, -27.8, { c: rgb('#bfeaff') }); bt('water').box(30.9, 5.4, -30, 34.1, 5.5, -27.9, { c: rgb('#bfeaff') }); flat('water', 27.5, -27.8, 37.5, -21.5, 0.04); for (let i = 0; i < 11; i++) { const a = Math.PI * (i / 10); rock(32.5 + Math.cos(a) * 5.6, -24.5 + Math.sin(a) * 3.9, rr(0.35, 0.6), 0.3, DARK); }
  for (let i = 0; i < 9; i++) sph('plain', 30.9 + i * 0.4, 0.1, -27.3 + rr(-0.2, 0.2), 0.3, 0.16, 0.24, WHITE); P.aTaki = { x: 32.5, y: 0.04, z: -25.6 };

  // ---- きんトレこうえん・ぞう・きぎ ----
  for (let i = 0; i < 5; i++) cyl('bark', 15 + i * 1.5, 0, 21 + (i % 2) * 1.1, 0.26, 0.5 + i * 0.28, C.wood, { seg: 10 }); P.aKintore = { x: 13.6, y: 0.02, z: 21 }; hcyl('bark', 18, 0.9, 27, 0.16, 6, 'x', C.wood); col.box(15, 0.76, 26.86, 21, 1.06, 27.14); for (const s of [-1, 1]) cyl('bark', 18 + s * 2.6, 0, 27, 0.14, 0.8, C.woodDark, { seg: 8 });
  box('stone', -13.2, 0, 27.8, -10.8, 1.2, 30.2, rgb('#e8e0d4')); box('stone', -12.9, 1.2, 28.1, -11.1, 1.36, 29.9, rgb('#f4eee4')); P.aStatue = { x: -12, y: 1.36, z: 29 }; P.aStatueFoot = { x: -12, y: 0.02, z: 31.4 };
  for (const [x, z, h] of [[-16, 20, 5.5], [-38, -6, 6.5], [-30, -20, 7], [-38, 20, 5.5], [38, 18, 6], [22, 32, 5], [-20, 34, 5], [38, -8, 6.5], [-26, -32, 6]]) tree(x, z, { h, r: 2.3 }); for (const [x, z] of [[-20, -6], [-20, -14], [20.4, -6], [20.4, -14]]) tree(x, z, { h: 5, r: 1.9, tint: '#ff9ac0' });
  weeds(-44, -14, -36, 14, 40); weeds(-30, -34, -20, -20, 30); weeds(20, 14, 36, 28, 40); bench(-10.5, 21, 'z'); bench(10.5, 30, 'z'); crate(9.6, 27.4, 0, C.yellow); crate(9.6, 27.4, 0.32, C.red);
  return { P, b: [-58, -50, 58, 56],
    spots: [{ id: 'a_gate', name: 'もんの てっぺん', x: 0, y: 4.4, z: 3.6, r: 5 }, { id: 'a_taki', name: 'たきの うえ', x: 32.5, y: 9.0, z: -33.5, r: 4 }, { id: 'a_seat', name: 'いちばん うしろの せき', x: 0, y: 2.1, z: -27.8, r: 1.6 }, { id: 'a_dojo', name: 'どうじょうの やね', x: -28, y: 5, z: 10, r: 4, hi: 1 }, { id: 'a_log', name: 'まるたの うえ', x: 18, y: 1.06, z: 27, r: 1.4 }],
    zones: [{ id: 'a_pad', name: 'ききゅうの ひろば', x0: -8, z0: 30, x1: 8, z1: 44 }, { id: 'a_street', name: 'やたい どおり', x0: -9, z0: 10, x1: 9, z1: 30 }, { id: 'a_ring', name: 'とうぎじょう', x0: -18, z0: -29, x1: 18, z1: 4 }, { id: 'a_dojo', name: 'とら どうじょう', x0: -35, z0: 2, x1: -20, z1: 18 }, { id: 'a_rest', name: 'せんしゅ ひかえしつ', x0: 20, z0: 3, x1: 36, z1: 16 }, { id: 'a_taki', name: 'しゅぎょうの たき', x0: 22, z0: -38, x1: 42, z1: -18 }, { id: 'a_kin', name: 'きんトレ ひろば', x0: 12, z0: 18, x1: 24, z1: 30 }, { id: 'a_all', name: 'にゃんこワン ぶとうじま', x0: -60, z0: -50, x1: 60, z1: 56 }] };
}
