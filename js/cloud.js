// くもの うえの くに：そらを とんで いく、ふわふわの くにと かみなりの しろ
import { rgb } from './geom.js';

export const STARS = [[-30, 3.1, 2], [-36, 3.1, -6], [30, 4.1, 10], [34, 4.1, -2], [-14, 9.2, -18], [15, 7.2, -20], [0, 13.2, 4]];
export const RINGS = [[10, 3, 12], [20, 6, 4], [24, 9, -10], [12, 11, -24], [-6, 12, -28], [-22, 9, -18], [-28, 6, 0], [-14, 4, 14]];
export function buildCloud(K) {
  const { bt, box, flat, cyl, sph, sign, bench, C, rr, col, mat4 } = K;
  const P = {}, W = rgb('#ffffff'), S = rgb('#e6f2ff'), PINK = rgb('#ffe0ec'), GOLD = rgb('#ffd24a');
  // くもの しま：ひらたい うえの めんと、まわりの もこもこ
  const isle = (x, y, z, rx, rz, o = {}) => {
    const c = o.c || W, n = Math.round((rx + rz) * 1.3); for (let k = 0; k < 5; k++) { const f = Math.sqrt(1 - ((k + 0.5) / 5) ** 2), u = (k + 0.5) / 5; col.box(x - rx * f, y - 1.2, z - rz * u, x + rx * f, y, z + rz * u, { tag: o.tag }); }
    bt('plain').add(new K.Cyl(1, 0.9, 1, 30), mat4(x, y - 0.5, z, 0, 0, 0, rx * 0.97, 1, rz * 0.97), { c });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = rr(1.1, 1.9) * (o.s || 1); sph('plain', x + Math.cos(a) * rx * 0.93, y - q * 0.62, z + Math.sin(a) * rz * 0.93, q, q * 0.66, q, i % 3 ? c : S); } for (let i = 0; i < n / 2; i++) sph('plain', x + rr(-rx, rx) * 0.6, y - 1.5, z + rr(-rz, rz) * 0.6, rr(1.6, 2.6), rr(1, 1.6), rr(1.6, 2.6), S);
  };
  const fluffy = (x, y, z, s, c = W) => { for (const [a, b, d, r] of [[0, 0.5, 0, 0.6], [-0.6, 0.3, 0.1, 0.42], [0.6, 0.32, -0.1, 0.44], [0.1, 0.3, 0.5, 0.4]]) sph('plain', x + a * s, y + b * s, z + d * s, r * s, r * 0.85 * s, r * s, c); col.dome(x, y, z, s * 0.95, s * 0.85, s * 0.8); };
  isle(0, 0, 20, 15, 11); isle(-32, 3, -2, 10, 10); isle(31, 4, 4, 11, 12, { c: rgb('#f4f0ff') }); isle(0, 8, -42, 15, 12, { c: rgb('#d8d4ec') });
  isle(-16, 1.4, 9, 3, 3); isle(17, 2, 13, 3, 3); isle(-14, 9, -18, 3.4, 3.4); isle(15, 7, -20, 3.4, 3.4); isle(0, 13, 4, 3.4, 3.4, { c: PINK });
  // トランポリンの くも
  for (const [x, y, z] of [[-7, 0.1, 9.5], [8, 0.1, 9.5], [0, 2.0, -2], [-22, 3.4, -11], [21, 4.2, -9]]) { isle(x, y, z, 2, 2, { c: PINK, s: 0.6, tag: 'boing' }); for (let i = 0; i < 3; i++) bt('plain').add(new K.Torus(1.5 - i * 0.45, 0.06, 6, 26), mat4(x, y + 0.02, z, Math.PI / 2), { c: rgb('#ff9ac0') }); }
  P.cBoing = { x: -7, y: 0.1, z: 12.2 };
  // ついた ところ：くもの もん
  P.cArrive = { x: 0, y: 0, z: 25, yaw: Math.PI }; P.cTaxi = { x: 6, y: 0, z: 26 }; fluffy(7.8, 0, 27, 1.5, rgb('#fff6d0')); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) sph('plain', s * 3, 0.5 + i * 0.7, 16, 0.55, 0.5, 0.55, i % 2 ? W : PINK); } for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; sph('plain', Math.cos(a) * 3, 4.1 + Math.sin(a) * 1.6, 16, 0.55, 0.5, 0.55, i % 2 ? W : PINK); } for (const s of [-1, 1]) col.box(s * 3 - 0.4, 0, 15.6, s * 3 + 0.4, 4.4, 16.4);
  sign('くもの うえの くに', [[-1.9, 3.9, 16.3], [1.9, 3.9, 16.3], [1.9, 4.5, 16.3], [-1.9, 4.5, 16.3]], { bg: '#ffffff', fg: '#4a7ae0', w: 512, h: 84, two: true });
  // ゆめの えのぐ：にじの ねもと（にし）
  const RB = ['#ff5a6a', '#ffa040', '#ffe050', '#6ad86a', '#4ab0ff', '#6a70f0', '#b070f0']; RB.forEach((c, i) => bt('glow').add(new K.Torus(7 - i * 0.28, 0.14, 6, 40, Math.PI), mat4(-34, 3, -6.5), { c: rgb(c, 0.75) })); P.cNiji = { x: -32, y: 3, z: -4.5 };
  for (const [x, z, c] of [[-28, 4, '#ff9ac0'], [-35, 5, '#ffe080'], [-26, -3, '#a0e0ff'], [-38, 1, '#c8a0ff'], [-30, 6.5, '#a0e8a0']]) { cyl('plain', x, 3, z, 0.05, 0.7, rgb('#8ad0a0'), { seg: 6, col: false }); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; sph('plain', x + Math.cos(a) * 0.16, 3.8, z + Math.sin(a) * 0.16, 0.13, 0.06, 0.13, rgb(c)); } sph('plain', x, 3.84, z, 0.08, 0.07, 0.08, GOLD); } P.cHana = { x: -32, y: 3, z: 3 };
  // つきの いけ（ひがし）
  cyl('water', 31, 4.01, 4, 4.2, 0.03, rgb('#8ab0ff'), { seg: 32, col: false }); cyl('glow', 31, 4.03, 4, 1.3, 0.02, rgb('#fff0a0'), { seg: 28, col: false }); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28; sph('plain', 31 + Math.cos(a) * 4.4, 4, 4 + Math.sin(a) * 4.4, 0.5, 0.3, 0.5, W); } P.cIke = { x: 31, y: 4, z: 9.4 }; bench(25.5, 8, 'z', 4); fluffy(36, 4, 11, 1.4); P.cNap = { x: 24, y: 4, z: 1 }; cyl('plain', 24, 4, 1, 0.9, 0.1, PINK, { seg: 20 });
  // はねの ひとの いばしょ：ひろば・はたおり（にし）・ほしの ランタン（ひがし）・たかい くも
  P.sorane = { x: -3.4, y: 0, z: 21.4, yaw: 0.5 }; P.oriba = { x: -38.4, y: 3, z: -2.2, yaw: 1.3 }; P.tomoshi = { x: 27, y: 4, z: -4, yaw: -0.5 }; P.shiroha = { x: 0.4, y: 13, z: 3.0 };
  { const x = -38.6, z = -4.2, WD = rgb('#c89a68'); for (const s of [-1, 1]) { box('planks', x + s * 0.7 - 0.05, 3, z - 0.06, x + s * 0.7 + 0.05, 4.5, z + 0.06, WD); box('planks', x + s * 0.7 - 0.05, 3, z + 0.06, x + s * 0.7 + 0.05, 3.1, z + 0.7, WD); } box('planks', x - 0.75, 4.5, z - 0.07, x + 0.75, 4.62, z + 0.07, WD); box('planks', x - 0.65, 3.5, z - 0.05, x + 0.65, 3.6, z + 0.05, WD); for (let i = 0; i < 14; i++) bt('glow').add(new K.Box(0.05, 0.9, 0.02), mat4(x - 0.58 + i * 0.09, 4.05, z), { c: rgb(RB[i % 7], 0.85) }); for (let i = 0; i < 3; i++) sph('plain', x - 1.3 + i * 0.25, 3.2 + (i % 2) * 0.15, z + 0.5, 0.26, 0.22, 0.26, i % 2 ? PINK : W); }
  for (const [x, z] of [[28.4, -4.6], [25.6, -5]]) { cyl('metal', x, 4, z, 0.05, 1.5, rgb('#5a6ab0'), { seg: 8 }); sph('glow', x, 5.66, z, 0.22, 0.22, 0.14, rgb('#fff0a0')); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28 + 1.57; bt('glow').add(new K.Cone(0.11, 0.26, 6), mat4(x + Math.cos(a) * 0.27, 5.66 + Math.sin(a) * 0.27, z, 0, 0, a - 1.57), { c: rgb('#ffe060') }); } }
  // にじの はし（ほしの かけらが そろうと みえる。story17.js が つくる）→ かみなりの しろ
  P.cBridge = { x: 0, y: 0, z: 11.4 }; const T = 8, D = rgb('#5a5480'), D2 = rgb('#7a74a8'); for (const s of [-1, 1]) { cyl('stone', s * 9, T, -48, 2.2, 7, D, { seg: 18 }); bt('plain').add(new K.Cone(2.9, 3.4, 18), mat4(s * 9, T + 8.7, -48), { c: GOLD }); cyl('stone', s * 4.2, T, -45, 0.7, 5, D2, { seg: 12 }); }
  box('stone', -7.2, T, -50, 7.2, T + 5.2, -47.4, D); for (let i = 0; i < 8; i++) box('stone', -6.8 + i * 1.8, T + 5.2, -50, -5.8 + i * 1.8, T + 5.9, -47.4, D2); flat('plain', -4, -46, 4, -34, T + 0.01, rgb('#c8c0e8'));
  for (const s of [-1, 1]) { const b = (pts, c) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); bt('glow').add(new K.Box(L, 0.2, 0.12), mat4((x0 + x1) / 2, (y0 + y1) / 2, -47.3, 0, 0, Math.atan2(y1 - y0, x1 - x0)), { c }); } }; b([[s * 3.2, T + 4.6], [s * 2.3, T + 3.3], [s * 3.1, T + 3.2], [s * 2.2, T + 1.8]], rgb('#ffe040')); }
  box('stone', -1.2, T, -47.2, 1.2, T + 0.5, -45.6, D2); box('cloth', -0.8, T + 0.5, -47.0, 0.8, T + 0.62, -45.8, GOLD); P.goroSeat = { x: 0, y: T + 0.62, z: -46.4 }; P.goroDuel = { x: 0, y: T, z: -40 }; P.cCastle = { x: 0, y: T, z: -33 };
  for (const [x, y, z, s] of [[-9, 0, 24, 1.3], [-11, 0, 17, 1.1], [11, 0, 18, 1.2], [-27, 3, -8, 1.2], [37, 4, -3, 1.2]]) fluffy(x, y, z, s);
  return { P, b: [-60, -60, 60, 60],
    spots: [{ id: 'c_pink', name: 'いちばん たかい ももいろの くも', x: 0, y: 13, z: 4, r: 3.2 }, { id: 'c_tower', name: 'かみなりの しろの やね', x: 0, y: T + 5.2, z: -48.7, r: 7 }, { id: 'c_niji', name: 'にじの ねもと', x: -34, y: 3, z: -6.5, r: 2.5 }, { id: 'c_gate', name: 'くもの もん', x: 0, y: 0, z: 16, r: 1.6 }],
    zones: [{ id: 'c_gate', name: 'くもの ひろば', x0: -17, z0: 8, x1: 17, z1: 33 }, { id: 'c_niji', name: 'にじの はなばたけ', x0: -44, z0: -14, x1: -21, z1: 10 }, { id: 'c_tsuki', name: 'つきの いけ', x0: 19, z0: -10, x1: 44, z1: 18 }, { id: 'c_shiro', name: 'かみなりの しろ', x0: -17, z0: -56, x1: 17, z1: -29 }, { id: 'c_all', name: 'くもの うえの くに', x0: -90, z0: -90, x1: 90, z1: 90 }] };
}
