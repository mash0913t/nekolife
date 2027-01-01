// おきの「ねこじま」：ハマさんの ふねで わたる、ねこだらけの ちいさな しま
// 部品は town.js から K で うけとる。ここでは しまの まんなかを (0, 0) として かく（せかいの 座標は ISLAND ぶん ずれる）
import * as THREE from './three.js';
import { rgb } from './geom.js';
import { ISLAND } from './npc.js';

export function buildIsland(K, IN) {
  const { bt, box, flat, cyl, hcyl, sph, house, sign, tree, bench, crate, paperLantern, pot, C, rr, col, info } = K;
  const P = {}, r0 = info.rooms.length, SAND = rgb('#f3e4bd'), ROCK = rgb('#8a8f93'), DARK = rgb('#6a6e72');
  const rock = (x, z, s, h = s * 0.8, c = ROCK) => { box('stone', x - s, -1.4, z - s * 0.8, x + s, h, z + s * 0.8, c); sph('stone', x, h, z, s * 1.05, s * 0.5, s * 0.85, c); col.dome(x, h, z, s * 1.05, s * 0.5, s * 0.85); };

  // ================= しまの じめん（すな・くさ） =================
  for (const [x0, z0, x1, z1] of [[-34, -24, 34, 28], [-42, -12, 42, 18], [-26, -33, 26, 36], [-38, -20, 38, 24]]) box('sand', x0, -1.6, z0, x1, 0, z1, SAND, { tu: 2 });
  flat('grass', -26, -17, 26, 15, 0.02); flat('grass', -34, -8, 34, 10, 0.02); flat('grass', -14, -26, 14, 20, 0.02);
  flat('dirt', -8, -9, 8, 7, 0.03); flat('dirt', -22, -2, -12, 10, 0.03); flat('dirt', 2, 5, 8, 15, 0.03);
  // きしの いわ
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2 + 0.1, R = 1 + 0.08 * Math.sin(i * 3.1); if (Math.abs(a - Math.PI / 2) < 0.22) continue; rock(Math.cos(a) * 39 * R, Math.sin(a) * 27 * R, rr(0.8, 1.6), rr(0.3, 0.9)); }
  for (const [x, z, s] of [[33, -8, 1.8], [36, 4, 1.4], [-37, -6, 1.6], [-36, 6, 1.3], [20, -28, 1.5], [-18, -29, 1.4]]) rock(x, z, s, s * 0.6, DARK);

  // ================= さんばし（みなみ） =================
  flat('dirt', -3, 20, 3, 27, 0.03);
  box('planks', -1.7, -0.3, 26, 1.7, 0.35, 42, C.woodLight); for (const z of [27, 31, 35, 39, 41.6]) for (const s of [-1, 1]) cyl('bark', s * 1.5, -1.6, z, 0.11, 2.4, C.woodDark, { seg: 7 });
  cyl('bark', 1.9, 0.35, 41.2, 0.09, 1.1, C.woodDark, { seg: 7 }); hcyl('metal', 1.9, 1.3, 41.2, 0.06, 0.5, 'x', C.steel);
  box('planks', -0.12, 0.35, 26.6, 0.12, 2.6, 26.84, C.woodDark); sign('ねこじま', [[-0.9, 2.1, 26.58], [0.9, 2.1, 26.58], [0.9, 2.6, 26.58], [-0.9, 2.6, 26.58]], { bg: '#fff6dc', fg: '#2b3a6a', w: 256, h: 72, two: true });
  crate(-2.6, 23.5, 0, C.yellow); crate(-2.6, 23.5, 0.32, C.blue); crate(2.8, 22.8, 0, rgb('#9ab8c8'));
  P.iPier = { x: 0, y: 0.37, z: 33, yaw: Math.PI }; P.iHama = { x: 1.0, y: 0.37, z: 37.5, yaw: Math.PI }; P.iBoat = { x: 0, y: 0, z: 45.5 }; P.pierTip = { x: 0, y: 0.37, z: 40.5 };

  // ================= りょうしの むら（にし） =================
  house({ x0: -31, x1: -24, z0: -3, z1: 4, floors: 1, wallMat: 'tin', wall: '#9fc8d8', roof: 'tin', roofTint: '#c0504a', ridge: 'x', door: { side: 'e', at: 0.5 }, pitch: 0.3, over: 0.4 });
  house({ x0: -31, x1: -25, z0: 7, z1: 13, floors: 1, wallMat: 'tin', wall: '#e8d8a8', roof: 'tin', roofTint: '#4a78a0', ridge: 'z', door: { side: 'e', at: 0.5 }, pitch: 0.3, over: 0.4 });
  house({ x0: -21, x1: -14, z0: 10, z1: 16, floors: 1, wallMat: 'boards', wall: '#b89a70', roof: 'tin', roofTint: '#6a8a5a', ridge: 'x', door: { side: 'n', at: 0.5 }, pitch: 0.3, over: 0.4 });
  // ひものの ほしだい
  const himono = (x, z) => {
    for (const s of [-1, 1]) cyl('bark', x + s * 1.3, 0, z, 0.06, 1.5, C.woodDark, { seg: 6 });
    bt('planks').box(x - 1.4, 1.45, z - 0.03, x + 1.4, 1.52, z + 0.03, { c: C.woodDark }); bt('planks').box(x - 1.4, 0.95, z - 0.03, x + 1.4, 1.0, z + 0.03, { c: C.woodDark });
    for (let i = 0; i < 6; i++) { const fx = x - 1.1 + i * 0.44, c = i % 2 ? rgb('#d9a070') : rgb('#c88a60'); sph('plain', fx, 1.2, z, 0.1, 0.26, 0.05, c); sph('plain', fx, 0.7, z, 0.09, 0.22, 0.05, c); }
  };
  himono(-18, 3); himono(-18, 6); P.himono = { x: -18, y: 0.02, z: 4.5 };
  // あみと うき
  for (const [x, z] of [[-24, -7], [-21, -8]]) { sph('plain', x, 0.2, z, 0.55, 0.2, 0.45, rgb('#6a8a7a')); sph('glossy', x + 0.7, 0.14, z + 0.4, 0.14, 0.14, 0.14, C.red); }
  crate(-23, 5.5, 0, C.yellow); crate(-22.4, 5.5, 0.32, C.red);

  // ================= しまの おばあの いえ（ひがし） =================
  house({ x0: 8, x1: 16, z0: 6, z1: 13, floors: 1, wall: '#ffe9b8', roof: 'kawara', ridge: 'z', door: { side: 'w', at: 0.5 }, pitch: 0.36, over: 0.5 });
  bench(5.4, 9.5, 'z'); P.shimaobaa = { x: 5.4, y: 0.47, z: 9.5, yaw: -Math.PI / 2 };
  // ねこの ごはんの さら
  for (const [x, z, c] of [[3.6, 8.2, '#ff8fae'], [3.6, 10.8, '#7fb8ff'], [2.6, 9.5, '#ffd028']]) { cyl('glossy', x, 0, z, 0.22, 0.06, rgb(c), { seg: 12, col: false }); cyl('plain', x, 0.06, z, 0.16, 0.03, rgb('#c88a50'), { seg: 10, col: false }); }
  P.obaaShade = { x: 17.2, y: 0.02, z: 9.5 }; pot(6.2, 13.6, 0, '#ff6a8a'); pot(6.2, 5.4, 0, '#ffd028');

  // ================= ねこの ひろば（まんなか） =================
  tree(0, -3, { h: 8, r: 3.4, cards: 90 }); tree(-13, -7, { h: 5.5, r: 2.4 }); tree(19, 2, { h: 5, r: 2.2 }); tree(-8, 18, { h: 4.5, r: 2, tint: '#7ac850' }); tree(24, -20, { h: 5, r: 2.2 });
  for (const [x, z] of [[-6, 6], [6, 6]]) { cyl('bark', x, 0, z, 0.07, 2.2, C.woodDark, { seg: 6 }); paperLantern(x, 2.2, z, C.red); }
  P.plaza = { x: 0, y: 0.02, z: 2 };
  // ねこじぞう
  { const x = -9, z = -11; box('stone', x - 0.55, 0, z - 0.45, x + 0.55, 0.9, z + 0.45, ROCK); cyl('stone', x, 0.9, z, 0.3, 0.55, rgb('#a8adb0'), { seg: 12 }); sph('stone', x, 1.72, z, 0.3, 0.3, 0.3, rgb('#a8adb0'));
    sph('stone', x - 0.22, 1.8, z + 0.02, 0.1, 0.14, 0.06, rgb('#a8adb0')); sph('stone', x + 0.22, 1.8, z + 0.02, 0.1, 0.14, 0.06, rgb('#a8adb0'));
    bt('cloth').box(x - 0.24, 1.2, z + 0.26, x + 0.24, 1.5, z + 0.32, { c: C.red });
    for (const s of [-1, 1]) cyl('bark', x + s * 0.8, 0, z - 0.6, 0.07, 2.6, C.woodDark, { seg: 6 }); box('planks', x - 1.1, 2.55, z - 1.2, x + 1.1, 2.75, z + 0.7, C.woodDark, { col: false });
    sign('ねこじぞう', [[x - 0.5, 2.25, z + 0.33], [x + 0.5, 2.25, z + 0.33], [x + 0.5, 2.5, z + 0.33], [x - 0.5, 2.5, z + 0.33]], { bg: '#fff6dc', fg: '#2b3a6a', w: 256, h: 64 });
    cyl('metal', x - 0.45, 0.9, z + 0.25, 0.1, 0.1, C.steel, { seg: 10, col: false }); cyl('metal', x + 0.45, 0.9, z + 0.25, 0.1, 0.1, C.steel, { seg: 10, col: false });
    P.jizo = { x, y: 0.02, z: z + 1.3 }; }

  // ================= けんかの いわば（ひがし） =================
  flat('sand', 9, -13, 20, -1, 0.025, rgb('#efe0c0')); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; rock(14.5 + Math.cos(a) * 5.2, -7 + Math.sin(a) * 4.6, rr(0.3, 0.5), 0.35); }
  box('stone', 13, 0, -11.6, 16, 0.9, -9.2, DARK); sph('stone', 14.5, 0.9, -10.4, 1.6, 0.35, 1.3, DARK); col.dome(14.5, 0.9, -10.4, 1.6, 0.35, 1.3); P.arena = { x: 14.5, y: 0.03, z: -6.5 }; P.iwaoRock = { x: 14.5, y: 1.25, z: -10.4 };

  // ================= みはらしの おか（きた） =================
  for (let i = 0; i < 8; i++) { const hx = 16 - i * 1.7, hz = 9.5 - i * 0.95, y0 = i * 0.62, y1 = y0 + 0.62; box('dirt', -hx, y0, -21 - hz, hx, y1, -21 + hz, rgb('#b89868'), { tu: 2 }); flat('grass', -hx, -21 - hz, hx, -21 + hz, y1 + 0.012); }
  const TOP = 8 * 0.62; bench(0, -21, 'x', TOP); for (const s of [-1, 1]) { cyl('bark', s * 3.2, TOP, -23.2, 0.07, 1.0, C.woodDark, { seg: 6 }); } bt('planks').box(-3.3, TOP + 0.9, -23.25, 3.3, TOP + 0.98, -23.15, { c: C.woodDark });
  sign('みはらしだい', [[-1.0, TOP + 1.3, -23.3], [1.0, TOP + 1.3, -23.3], [1.0, TOP + 1.7, -23.3], [-1.0, TOP + 1.7, -23.3]], { bg: '#ffffff', fg: '#2b3a6a', w: 256, h: 64, two: true });
  cyl('bark', 0, TOP, -23.3, 0.06, 1.75, C.woodDark, { seg: 6 });
  P.lookout = { x: 0, y: TOP + 0.02, z: -20.2 };

  // ================= いわや（ひがしの おく） =================
  box('stone', 24, 0, -15, 37, 3.2, -13.4, ROCK); box('stone', 24, 0, -5.6, 27.4, 3.2, -4, ROCK); box('stone', 30.6, 0, -5.6, 37, 3.2, -4, ROCK);
  box('stone', 35.4, 0, -15, 37, 3.2, -4, ROCK); box('stone', 24, 0, -15, 25.6, 3.2, -4, ROCK); box('stone', 24, 3.0, -15, 37, 4.3, -4, ROCK);
  sph('stone', 30.5, 4.0, -9.5, 7.5, 1.6, 6, ROCK); sph('stone', 25, 3.6, -13, 3, 1.4, 3, DARK); sph('stone', 36, 3.4, -6, 2.6, 1.2, 2.4, DARK);
  bt('stone').box(27.4, 2.3, -5.6, 30.6, 3.2, -4, { c: ROCK }); // いりぐちの うえ
  flat('sand', 25.6, -13.4, 35.4, -5.6, 0.03, rgb('#d8ccb0')); flat('dirt', 31, -13, 35, -9, 0.04);
  sign('いわや', [[27.6, 2.35, -3.98], [30.4, 2.35, -3.98], [30.4, 2.9, -3.98], [27.6, 2.9, -3.98]], { bg: '#3a3a44', fg: '#ffd890', w: 256, h: 64 });
  IN.room('icave', 24, -15, 37, -4, -0.1, 3.2, 30.5, 2.2, -9.5, { dim: 0.55, warm: 1 });
  P.cave = { x: 29, y: 0.02, z: -8.5 }; P.caveBack = { x: 33.5, y: 0.02, z: -11.5 };

  // ================= なんぱせん（にしの はま） =================
  box('boards', -41, -1.2, 12, -31, 0.6, 17, rgb('#6a5038')); box('boards', -31, -0.5, 12.6, -28, 1.6, 16.4, rgb('#6a5038')); box('boards', -41.4, 0.6, 12, -40.4, 1.5, 17, rgb('#5a4030'));
  bt('boards').box(-41, 0.6, 11.7, -31, 1.1, 12, { c: rgb('#5a4030') }); bt('boards').box(-41, 0.6, 17, -31, 1.1, 17.3, { c: rgb('#5a4030') });
  cyl('bark', -35.5, 0.6, 14.5, 0.14, 4.6, rgb('#5a4030'), { seg: 7 }); bt('cloth').box(-35.4, 3.6, 13.0, -35.3, 4.9, 16.0, { c: rgb('#e8e0c8') });
  box('boards', -37, 0.6, 13.6, -34.6, 1.1, 15.4, rgb('#4a3428'), { col: false }); // ふたの あいた あな（くらい）
  P.wreckHole = { x: -35.8, y: 0.62, z: 14.5 }; P.wreckDeck = { x: -33, y: 0.62, z: 14.5 };

  // ================= いそ（みなみひがし） =================
  for (const [x, z, s] of [[22, 15, 1.2], [30, 16, 1.4], [23, 22, 1.0], [30, 22, 1.2], [26, 24.5, 0.9], [20, 19, 0.8]]) rock(x, z, s, 0.5, DARK);
  box('stone', 23.5, -1.4, 17, 29, -0.35, 21.5, DARK); flat('water', 23.6, 17.1, 28.9, 21.4, -0.3); P.tidepool = { x: 26.2, y: 0.02, z: 15.3 };
  for (const [x, z] of [[25, 18.2], [27.6, 20.4]]) sph('glossy', x, -0.3, z, 0.12, 0.06, 0.1, rgb('#e86040'));

  // ---- せかいの 座標に なおす ----
  for (const k in P) info.points[k] = Object.assign(P[k], { x: P[k].x + ISLAND.x, z: P[k].z + ISLAND.z });
  for (const r of info.rooms.slice(r0)) { r.x0 += ISLAND.x; r.x1 += ISLAND.x; r.lx += ISLAND.x; r.z0 += ISLAND.z; r.z1 += ISLAND.z; r.lz += ISLAND.z; }
  const w = (a) => a.map((s) => Object.assign(s, s.x0 === undefined ? { x: s.x + ISLAND.x, z: s.z + ISLAND.z } : { x0: s.x0 + ISLAND.x, x1: s.x1 + ISLAND.x, z0: s.z0 + ISLAND.z, z1: s.z1 + ISLAND.z }));
  return {
    spots: w([
      { id: 'i_lookout', name: 'みはらしだいの てっぺん', x: 0, y: TOP, z: -21, r: 3.5 }, { id: 'i_cave', name: 'いわやの いちばん おく', x: 33.5, y: 0, z: -12, r: 1.6 },
      { id: 'i_wreck', name: 'なんぱせんの へさき', x: -29.5, y: 1.6, z: 14.5, r: 1.2 }, { id: 'i_jizo', name: 'ねこじぞうの ひざの うえ', x: -9, y: 0.9, z: -11, r: 0.7 },
    ]),
    zones: w([
      { id: 'i_pier', name: 'ねこじまの さんばし', x0: -4, z0: 24, x1: 4, z1: 46 }, { id: 'i_wreck', name: 'なんぱせん', x0: -42, z0: 10, x1: -27, z1: 19 }, { id: 'i_village', name: 'りょうしの むら', x0: -34, z0: -4, x1: -10, z1: 18 },
      { id: 'i_obaa', name: 'しまの おばあの いえ', x0: 2, z0: 4, x1: 18, z1: 15 }, { id: 'i_plaza', name: 'ねこの ひろば', x0: -9, z0: -9, x1: 9, z1: 8 },
      { id: 'i_arena', name: 'けんかの いわば', x0: 9, z0: -13, x1: 21, z1: -1 }, { id: 'i_hill', name: 'みはらしの おか', x0: -17, z0: -31, x1: 17, z1: -11 },
      { id: 'i_cave', name: 'いわや', x0: 24, z0: -15, x1: 37, z1: -4 },
      { id: 'i_iso', name: 'いそ', x0: 19, z0: 13, x1: 32, z1: 26 }, { id: 'i_all', name: 'ねこじま', x0: -46, z0: -36, x1: 46, z1: 48 },
    ]),
  };
}
