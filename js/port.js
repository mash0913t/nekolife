// 町の南がわ：線路と駅、港と砂浜、灯台。それと 丸山倉庫の なか
// 部品（box や house など）は town.js から K で うけとる
import * as THREE from './three.js';
import { rgb, mat4 } from './geom.js';

export const SEA = -1.1;      // 水面の高さ
export const QUAY = 76;       // 岸壁の ふち（z）
export const LIGHT = { x: 7, z: 98, top: 10.9 }; // 灯台
export const BOAT = { x: -6, z: 77.75 };          // はま丸の 係留場所
export const TRACK = 48;      // 線路の まんなか（z）
export const STOP = 20;       // 電車が とまる ところ（x）

// 地面の いちばん下（海は 深い）
export function floorAt(x, z) {
  if (z < 64) return 0;
  if (x < 9.5) return z < QUAY ? 0 : -3;
  return -3;
}

export function buildPort(K) {
  const { bt, box, flat, cyl, hcyl, sph, wall, gable, flatRoof, house, sign, wq, pane, windowsRow, acUnit, crate, cardboard, bin, pot, card, weeds, tree, pole, wire, wireBar, vending, car, bicycle, bench, paperLantern, unitCyl, C, R, rr, col, info, IN } = K;
  const P = info.points;
  col.floor = floorAt;
  const PLAIN = { col: false };

  // ================= 線路 =================
  flat('gravel', -62, 45.3, 62, 50.2, 0.014, rgb('#e8e4e8'));
  for (let x = -61.6; x < 62; x += 0.72) if (Math.abs(x) > 2.5) bt('planks').box(x - 0.11, 0.0, TRACK - 1.0, x + 0.11, 0.07, TRACK + 1.0, { c: rgb('#6b5a4a'), tu: 1, skip: 'y-' });
  for (const s of [-0.53, 0.53]) bt('metal').box(-62, 0.07, TRACK + s - 0.035, 62, 0.17, TRACK + s + 0.035, { c: rgb('#8d8379'), skip: 'y-' });
  // ふみきりの いた
  bt('planks').box(-2.6, 0, TRACK - 1.9, 2.6, 0.13, TRACK - 0.62, { c: C.wood }); bt('planks').box(-2.6, 0, TRACK - 0.44, 2.6, 0.13, TRACK + 0.44, { c: C.wood }); bt('planks').box(-2.6, 0, TRACK + 0.62, 2.6, 0.13, TRACK + 1.9, { c: C.wood });
  col.box(-2.6, 0, TRACK - 1.9, 2.6, 0.13, TRACK + 1.9);
  const WL = rgb('#d9d8d0');
  flat('paint', -2.4, 44.5, 0, 44.75, 0.004, WL); flat('paint', 0, 51.3, 2.4, 51.55, 0.004, WL);
  // けいほうき（うでは live.js で うごかす）
  for (const [x, z] of [[-3.0, 44.9], [3.0, 51.1]]) {
    for (let i = 0; i < 6; i++) cyl('glossy', x, i * 0.5, z, 0.055, 0.5, i % 2 ? C.dark : C.yellow, { seg: 8, col: false });
    col.box(x - 0.06, 0, z - 0.06, x + 0.06, 3.0, z + 0.06);
    for (const s of [1, -1]) bt('glossy').add(new THREE.BoxGeometry(1.0, 0.13, 0.03), mat4(x, 2.8, z + (z < TRACK ? -0.06 : 0.06), 0, 0, s * 0.6), { c: C.yellow });
    bt('plain').box(x - 0.42, 2.18, z - 0.05, x + 0.42, 2.44, z + 0.05, { c: C.dark });
    box('glossy', x - 0.16, 0, z + (z < TRACK ? -0.55 : 0.22), x + 0.16, 0.9, z + (z < TRACK ? -0.22 : 0.55), rgb('#c9c6ba'));
  }
  // さく（すきまを とおれる）
  wall(-46, 50.5, -3.3, 50.5, 0.95, 'pipe'); wall(3.4, 50.5, 5.0, 50.5, 0.95, 'pipe'); wall(35, 50.5, 46, 50.5, 0.95, 'pipe');
  weeds(-45, 44.3, -4, 45.2, 26); weeds(4, 44.3, 45, 45.2, 24); weeds(-45, 50.2, -5, 50.9, 18);
  // トンネル（町の はし）
  for (const s of [-1, 1]) {
    const x0 = s * 61.8, x1 = s * 84;
    bt('stone').box(Math.min(x0, x1), 0, 42.5, Math.max(x0, x1), 5.6, 53.5, { tu: 1.2, c: rgb('#d8d4e0') });
    bt('grass').add(new THREE.SphereGeometry(1, 14, 8), mat4(s * 75, 3.4, 48, 0, 0, 0, 15, 7.5, 13), { c: rgb('#7fdc58'), su: 8 });
    const xf = x0 - s * 0.03;
    bt('plain').quad([xf, 0.02, TRACK - s * -1.9], [xf, 0.02, TRACK - s * 1.9], [xf, 4.2, TRACK - s * 1.9], [xf, 4.2, TRACK - s * -1.9], { c: rgb('#0c0d10'), two: true });
  }

  // ================= 駅 =================
  const PL = 0.9; // ホームの高さ
  box('concrete', 6, 0, 50.1, 34, PL, 54, null);
  // かいだん（ねこが あるいて のぼれるのは 1だん 0.2 まで）
  for (let i = 0; i < 4; i++) { box('concrete', 4.8 + i * 0.3, 0, 51.4, 6, 0.18 * (i + 1), 53.2); box('concrete', 34, 0, 51.4, 35.2 - i * 0.3, 0.18 * (i + 1), 53.2); }
  flat('paint', 6.2, 50.75, 33.8, 50.95, PL + 0.004, rgb('#e0b83a')); flat('paint', 6.1, 50.12, 33.9, 50.22, PL + 0.004, WL);
  wall(6, 54, 13.6, 54, PL + 0.9, 'pipe'); wall(24.4, 54, 34, 54, PL + 0.9, 'pipe');
  for (const x of [12.6, 17.5, 22.5, 27.4]) { cyl('metal', x, PL, 53.4, 0.07, 2.7, rgb('#2fa088'), { seg: 8 }); wireBar([x, PL + 2.0, 53.4], [x, PL + 2.68, 51.4], 0.03, rgb('#2fa088')); }
  bt('tin').slab([12, 3.5, 53.9], [28, 3.5, 53.9], [28, 3.75, 50.9], [12, 3.75, 50.9], 0.1, { tu: 0.6, c: rgb('#2fb89a') }); col.ramp(12, 50.9, 28, 53.9, 'z', 3.75, 3.5, 0.12);
  for (const x of [14.5, 20, 25.5]) bt('glow').box(x - 0.5, 3.32, 52.3, x + 0.5, 3.38, 52.42, { c: C.white });
  vending(28.85, 53.2, 'n', '#3f6fb0'); lift(28.35, 52.84, 29.35, 53.56, PL);
  bench2(15.4, 53.0); bench2(25.0, 53.0);
  sign('ねこのまち', [[31.9, PL + 0.9, 53.0], [29.9, PL + 0.9, 53.0], [29.9, PL + 1.55, 53.0], [31.9, PL + 1.55, 53.0]], { bg: '#f4f4ee', fg: '#23303a', two: true, glow: true });
  cyl('metal', 30.0, PL, 53.02, 0.035, 1.6, C.steel, { seg: 6 }); cyl('metal', 31.8, PL, 53.02, 0.035, 1.6, C.steel, { seg: 6 });
  // 駅しゃ
  const eki = { x0: 14, x1: 24, z0: 54, z1: 58.4 };
  // しょうめんの いりぐちから まちあいしつを とおって、ホームへ ぬけられる
  IN.shell(eki, { h: 3.5, k: 'boards', c: rgb('#d0834a'), inC: rgb('#fff0c4'), holes: { s: [[14.8, 17.0, 1.0, 2.2], [17.9, 20.1, 0, 2.4], [21.0, 23.2, 1.0, 2.2]], n: [[14.8, 17.0, 1.9, 2.9], [17.9, 20.1, PL, 2.9], [21.0, 23.2, 1.9, 2.9]] } });
  for (const [a, b, c, d] of [[0.1, 9.9, 2.4, 3.4], [0.1, 3.9, 2.2, 2.4], [6.1, 9.9, 2.2, 2.4], [0.1, 0.8, 1.5, 2.2], [3.0, 3.9, 1.5, 2.2], [6.1, 7.0, 1.5, 2.2], [9.2, 9.9, 1.5, 2.2]]) bt('stucco').quad(...wq('s', eki, a, b, c, d, 0.02), { tu: 2, c: rgb('#fff4cc') });
  ekiRoom();
  const er = gable(eki.x0, eki.z0, eki.x1, eki.z1, 3.5, { mat: 'kawara', ridge: 'x', over: 0.5, pitch: 0.5, wallMat: 'boards', wallTint: rgb('#d0834a') });
  bt('kawara').slab([17.2, 2.55, 59.6], [20.8, 2.55, 59.6], [20.8, 2.95, 58.4], [17.2, 2.95, 58.4], 0.1, { tu: 0.9 }); col.ramp(17.2, 58.4, 20.8, 59.6, 'z', 2.95, 2.55, 0.12);
  for (const x of [17.4, 20.6]) cyl('planks', x, 0, 59.4, 0.07, 2.5, C.woodDark, { seg: 6 });
  sign('ねこのまち えき', [[17.3, 2.5, 59.66], [20.7, 2.5, 59.66], [20.7, 2.96, 59.66], [17.3, 2.96, 59.66]], { bg: '#168a5a', fg: '#f3ead0', glow: true });
  cyl('glossy', 13.2, 0, 58.6, 0.2, 1.05, rgb('#c0392b'), { seg: 12 }); cyl('glossy', 13.2, 1.05, 58.6, 0.23, 0.08, rgb('#a52f24'), { seg: 12, col: false });
  bicycle(25.4, 57.2, 'z', C.red); bicycle(26.2, 57.3, 'z', C.blue); bicycle(27.0, 57.1, 'z', rgb('#999'));
  for (let i = 0; i < 4; i++) pot(14.6 + i * 0.7, 58.75, 0, rgb(['#d94b6a', '#e9c53c', '#f2f2f2', '#8a6fc0'][i])); pot(22.8, 58.75, 0, rgb('#e88a4a')); pot(23.5, 58.75, 0, rgb('#d94b6a'));
  tree(30.5, 57.0, { h: 5.5, r: 1.8, cards: 44, tint: '#74c444' }); tree(9.5, 57.0, { h: 5.2, r: 1.7, cards: 40, tint: '#74c444' });
  bench(31.8, 58.6, 'x'); bench(10.8, 58.7, 'x');
  P.trainDoor = { x: STOP, y: PL, z: 50.7 }; P.eki = { x: 21.6, y: PL + 0.02, z: 52.0, yaw: Math.PI };

  function ekiRoom() {
    const T = 0.16, x0 = eki.x0 + T, x1 = eki.x1 - T, z0 = eki.z0 + T, z1 = eki.z1 - T, W = C.wood;
    for (const a of [14.8, 21.0]) { IN.win('x', eki.z1 - 0.08, a, a + 2.2, 1.0, 2.2, 1, { c: C.woodDark }); IN.win('x', eki.z0 + 0.08, a, a + 2.2, 1.9, 2.9, -1, { c: C.woodDark }); }
    flat('stone', x0, z0, x1, z1, 0.02, rgb('#ffe6cc')); box('planks', x0, 3.3, z0, x1, 3.45, z1, C.woodLight);
    // いりぐち：ひきどは あけっぱなし
    for (const [a, b] of [[17.05, 17.88], [20.12, 20.95]]) { bt('planks').box(a, 0.02, eki.z1 + 0.03, b, 2.32, eki.z1 + 0.07, { c: C.woodDark }); bt('winLit').quad([a + 0.08, 0.95, eki.z1 + 0.075], [b - 0.08, 0.95, eki.z1 + 0.075], [b - 0.08, 2.22, eki.z1 + 0.075], [a + 0.08, 2.22, eki.z1 + 0.075], { uv: [0, 0, 1, 1] }); }
    bt('planks').box(17.8, 2.4, eki.z1 - T - 0.02, 20.2, 2.48, eki.z1 + 0.06, { c: C.woodDark });
    // ホームへ あがる かいだん
    for (let i = 0; i < 5; i++) { const z = 55.56 - i * 0.28; box('planks', 17.9, 0, z0, 20.1, 0.18 * (i + 1), z, i % 2 ? C.woodLight : W); bt('plain').box(17.9, 0.18 * (i + 1) - 0.03, z - 0.04, 20.1, 0.18 * (i + 1) + 0.003, z + 0.004, { c: C.yellow }); }
    // かいさつ（まんなかを ひろく あけてある）
    for (const x of [18.0, 20.0]) { box('planks', x - 0.1, 0, 56.1, x + 0.1, 0.86, 56.8, W); bt('planks').box(x - 0.13, 0.86, 56.07, x + 0.13, 0.91, 56.83, { c: C.woodDark }); }
    IN.rail(16.5, 56.45, 17.88, 56.45, 0.02, 0.8, C.woodDark); IN.rail(20.12, 56.45, 20.8, 56.45, 0.02, 0.8, C.woodDark);
    sign('のりば', [[18.3, 2.96, z0 + 0.02], [19.7, 2.96, z0 + 0.02], [19.7, 3.27, z0 + 0.02], [18.3, 3.27, z0 + 0.02]], { bg: '#168a5a', fg: '#ffffff', w: 384, h: 85, glow: true });
    sign('でぐち', [[19.7, 2.98, eki.z0 - 0.03], [18.3, 2.98, eki.z0 - 0.03], [18.3, 3.32, eki.z0 - 0.03], [19.7, 3.32, eki.z0 - 0.03]], { bg: '#ffd028', fg: '#23303a', w: 384, h: 93, glow: true });
    // きっぷうりば（カウンターに のれる）
    box('boards', x0, 0, 56.3, 16.4, 0.92, 56.75, rgb('#3fae8c')); box('planks', x0, 0.92, 56.22, 16.45, 0.97, 56.83, C.woodLight);
    bt('planks').box(x0, 2.35, 56.45, 16.45, 2.5, 56.55, { c: C.woodDark }); sign('きっぷ', [[14.7, 2.5, 56.56], [16.0, 2.5, 56.56], [16.0, 2.9, 56.56], [14.7, 2.9, 56.56]], { bg: '#ffffff', fg: '#168a5a', w: 256, h: 80 });
    for (const x of [x0 + 0.04, 16.4]) bt('planks').box(x - 0.04, 0.97, 56.46, x + 0.04, 2.35, 56.54, { c: C.woodDark });
    IN.table(14.4, 54.2, 16.2, 54.75, 0.02, 0.72, W); IN.chair(15.3, 55.25, 0.02, 'n', C.green); cyl('glossy', 14.7, 0.74, 54.45, 0.05, 0.1, C.white, { seg: 10, col: false }); bt('plain').box(15.2, 0.74, 54.35, 15.6, 0.77, 54.62, { c: C.white });
    // ベンチと ざぶとん
    box('planks', x1 - 0.5, 0.36, 54.5, x1, 0.44, 57.9, C.woodLight); for (const z of [54.7, 56.2, 57.7]) bt('planks').box(x1 - 0.44, 0.02, z - 0.04, x1 - 0.06, 0.36, z + 0.04, { c: C.woodDark });
    box('planks', 20.9, 0.36, z0, x1 - 0.5, 0.44, z0 + 0.5, C.woodLight); bt('planks').box(20.94, 0.02, z0 + 0.06, 21.02, 0.36, z0 + 0.44, { c: C.woodDark });
    for (const [x, z, c] of [[x1 - 0.25, 55.3, '#ff8fae'], [x1 - 0.25, 56.7, '#7fb8ff'], [21.9, z0 + 0.25, '#ffd028']]) IN.cushion(x, z, 0.44, rgb(c), 0.22);
    // ストーブ
    cyl('metal', 21.9, 0.02, 56.1, 0.32, 0.03, C.steel, { seg: 16, col: false }); cyl('metal', 21.9, 0.05, 56.1, 0.2, 0.62, C.dark, { seg: 14 }); cyl('metal', 21.9, 0.67, 56.1, 0.05, 2.63, C.dark, { seg: 8, col: false }); bt('glow').box(21.8, 0.2, 56.295, 22.0, 0.36, 56.305, { c: C.orange });
    // じこくひょう と うみの ポスター
    const X = x1 - 0.012, face = (a, b, c, d) => [[X, c, a], [X, c, b], [X, d, b], [X, d, a]];
    IN.picture(face(54.7, 56.0, 1.15, 2.35), 256, 236, (g, w, h) => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#168a5a'; g.fillRect(0, 0, w, 44); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 28px sans-serif'; g.fillText('じこくひょう', w / 2, 32); g.fillStyle = '#23303a'; g.font = '700 20px sans-serif'; for (let i = 0; i < 6; i++) { g.fillText(`${6 + i * 3}`, 40, 78 + i * 27); g.fillText(['05　35', '10　40', '00　30', '15　45', '05　50', '20'][i], 150, 78 + i * 27); } g.strokeStyle = '#168a5a'; g.lineWidth = 2; g.strokeRect(5, 49, w - 10, h - 54); g.beginPath(); g.moveTo(74, 49); g.lineTo(74, h - 5); g.stroke(); });
    IN.picture(face(56.5, 57.6, 1.05, 2.45), 220, 280, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#58c4ff'); s.addColorStop(0.6, '#d8f4ff'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#1f8ae0'; g.fillRect(0, 160, w, 60); g.fillStyle = '#ffe2a0'; g.fillRect(0, 215, w, 65); g.fillStyle = '#fff'; g.fillRect(150, 90, 22, 74); g.fillStyle = '#f0382c'; g.fillRect(150, 106, 22, 16); g.fillRect(150, 138, 22, 16); g.fillRect(146, 78, 30, 12); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 32px sans-serif'; g.fillText('しらなみ はま', w / 2, 46, w - 20); g.fillStyle = '#e8663a'; g.font = '900 22px sans-serif'; g.fillText('うみが よんでいる', w / 2, 256, w - 20); });
    for (const [x, z] of [[16.2, 57.4], [22.2, 57.4], [19.0, 57.3]]) IN.lamp(x, 2.65, z, 3.3, rgb('#2fa088'), 0.2);
    pot(x0 + 0.35, 57.85, 0.02);
    IN.room('eki', x0, z0, x1, z1, -0.1, 3.3, 19.2, 2.4, 57.0);
  }
  function lift(x0, z0, x1, z1, y) { col.box(x0, y, z0, x1, y + 1.83, z1); for (const k of ['glossy', 'vending']) { const b = bt(k), n = k === 'vending' ? 4 : 24; for (let i = b.pos.length - n * 3 + 1; i < b.pos.length; i += 3) b.pos[i] += y; } }
  function bench2(x, z) { bt('planks').box(x - 0.8, PL + 0.38, z - 0.22, x + 0.8, PL + 0.44, z + 0.22, { c: rgb('#4a7fb0'), tu: 1 }); col.box(x - 0.8, PL + 0.36, z - 0.22, x + 0.8, PL + 0.44, z + 0.22); for (const s of [-0.7, 0.7]) bt('metal').box(x + s - 0.03, PL, z - 0.18, x + s + 0.03, PL + 0.38, z + 0.18, { c: C.dark }); }

  // ================= 漁師の 家なみ =================
  flat('dirt', -46, 50.6, -3.2, 59.4, 0.012);
  house({ x0: -44, x1: -35.5, z0: 52, z1: 57.6, floors: 2, wallMat: 'boards', wall: '#5fa8d8', roof: 'kawara', ridge: 'x', door: { side: 's', at: 0.3 }, pitch: 0.4, over: 0.45 });
  house({ x0: -32.5, x1: -23.5, z0: 52, z1: 57.4, floors: 1, wallMat: 'tin', wall: '#ffd05a', roof: 'tin', roofTint: '#2f9ad8', ridge: 'x', door: { side: 's', at: 0.6 }, pitch: 0.34, over: 0.45 });
  house({ x0: -20, x1: -12.5, z0: 52, z1: 57.8, floors: 2, wall: '#ffd8e4', roof: 'slate', roofTint: '#f0693f', ridge: 'x', door: { side: 's', at: 0.5 }, pitch: 0.38, over: 0.45 });
  car(-8, 55, 'z', 1, '#e8e6e0', 'truck');
  acUnit(-30.5, 57.6); acUnit(-14, 58.0); bin(-34, 57.8); bin(-21.6, 57.6, rgb('#5a8a5a'));
  // ひもの
  for (const [x, z] of [[-25.6, 58.8], [-29.4, 58.8]]) {
    box('planks', x - 1.1, 0.78, z - 0.42, x + 1.1, 0.84, z + 0.42, C.woodLight); for (const a of [-1.0, 1.0]) for (const b of [-0.35, 0.35]) bt('planks').box(x + a - 0.03, 0, z + b - 0.03, x + a + 0.03, 0.78, z + b + 0.03, { c: C.wood });
    for (let i = 0; i < 12; i++) bt('glossy').add(new THREE.SphereGeometry(1, 7, 5), mat4(x - 0.9 + (i % 6) * 0.36, 0.86, z - 0.2 + Math.floor(i / 6) * 0.4, 0, 0, 0, 0.07, 0.02, 0.15), { c: rgb(['#b08a62', '#c49a70', '#a07a5a'][i % 3]) });
  }
  // あみほし
  for (const x of [-39, -36.4]) cyl('planks', x, 0, 59.0, 0.05, 2.1, C.wood, { seg: 6 });
  bt('plain').box(-39.1, 2.05, 58.97, -36.3, 2.12, 59.03, { c: C.wood });
  for (let i = 0; i < 15; i++) { const x = -39 + i * 0.185; wireBar([x, 2.06, 59], [x + 0.1, 0.35 + 0.18 * Math.sin(i), 59], 0.008, rgb('#3f8a6a')); } for (let k = 0; k < 7; k++) wireBar([-39, 1.85 - k * 0.22, 59], [-36.3, 1.85 - k * 0.22, 59], 0.007, rgb('#3f8a6a'));

  // ================= 海ぞいの 道 =================
  for (const [a, b] of [[-46, -2.6], [2.6, 46]]) flat('paint', a, 59.62, b, 59.74, 0.004, WL);
  flat('paint', -46, 63.7, 46, 63.82, 0.004, WL);
  for (let i = 0; i < 12; i++) flat('paint', -44 + i * 7.6, 61.6, -41.6 + i * 7.6, 61.72, 0.004, WL);

  // ================= 岸壁 =================
  flat('concrete', -70, 64, 9.5, QUAY, 0.01, rgb('#ffffff'));
  bt('concrete').quad([-70, -2.6, QUAY], [5, -2.6, QUAY], [5, 0.01, QUAY], [-70, 0.01, QUAY], { tu: 2, c: rgb('#b8c0c8') });
  bt('concrete').quad([9.5, -2.6, QUAY], [9.5, -2.6, 64], [9.5, 0.01, 64], [9.5, 0.01, QUAY], { tu: 2, c: rgb('#b8c0c8') });
  bt('concrete').box(-70, 0.01, QUAY - 0.3, -13.5, 0.14, QUAY, { tu: 2, c: C.yellow }); col.box(-70, -3, QUAY - 1, 5, 0, QUAY); col.box(8.5, -3, 64, 9.5, 0, QUAY); col.box(-70, 0, QUAY - 0.3, -13.5, 0.14, QUAY);
  const tire = new THREE.TorusGeometry(0.32, 0.12, 8, 14);
  for (let x = -44; x < 4; x += 3.2) bt('plain').add(tire, mat4(x, -0.55, QUAY + 0.12), { c: C.dark });
  for (const x of [-36.5, -29.5, -23, -15.5, -10.2, -1.8]) { cyl('metal', x, 0, 75.2, 0.14, 0.34, rgb('#4a4440'), { seg: 10 }); bt('metal').add(unitCyl(10, 1), mat4(x, 0.36, 75.2, 0, 0, 0, 0.2, 0.08, 0.2), { c: rgb('#4a4440') }); }
  // 魚市場
  const ichi = { x0: -32, x1: -14, z0: 65.4, z1: 72.6 };
  flat('concrete', ichi.x0, ichi.z0, ichi.x1, ichi.z1, 0.02, rgb('#b9c0c2'));
  for (let i = 0; i <= 4; i++) for (const z of [ichi.z0 + 0.2, ichi.z1 - 0.2]) { const x = ichi.x0 + 0.2 + i * 4.4; box('metal', x - 0.09, 0, z - 0.09, x + 0.09, 4.2, z + 0.09, rgb('#5fb8e0')); }
  box('tin', ichi.x0, 0, ichi.z0, ichi.x0 + 0.12, 4.2, ichi.z1, rgb('#7fd8f0')); box('tin', ichi.x0 + 5, 0, ichi.z0, ichi.x0 + 11, 4.2, ichi.z0 + 0.12, rgb('#7fd8f0'));
  const ir = gable(ichi.x0, ichi.z0, ichi.x1, ichi.z1, 4.2, { mat: 'tin', ridge: 'x', over: 0.5, pitch: 0.28, tint: rgb('#2f9ae0'), tu: 1.2, wallMat: 'tin', wallTint: rgb('#7fd8f0') });
  bt('tin').tri([ichi.x1 - 0.02, 4.2, ichi.z0], [ichi.x1 - 0.02, 4.2, ichi.z1], [ichi.x1 - 0.02, ir.ry, 69], { tu: 0.6, c: rgb('#7fd8f0') });
  for (const x of [-28, -23, -18]) bt('glow').box(x - 0.7, 3.9, 68.95, x + 0.7, 3.96, 69.1, { c: C.white });
  sign('ねこのまち うおいちば', [[-27.5, 3.2, 72.72], [-18.5, 3.2, 72.72], [-18.5, 4.05, 72.72], [-27.5, 4.05, 72.72]], { bg: '#1468d0', fg: '#f2f5f2', glow: true });
  const fishC = ['#8aa0b4', '#b8c4cc', '#d8846a', '#6f8296', '#c9b48a'];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const x = -30 + i * 2.35 + (r ? 0.4 : 0), z = 67.2 + r * 2.6; if (r === 1 && i === 3) continue;
    box('plain', x - 0.6, 0.02, z - 0.4, x + 0.6, 0.3, z + 0.4, rgb('#eef2f2'));
    bt('plain').box(x - 0.54, 0.27, z - 0.34, x + 0.54, 0.305, z + 0.34, { c: rgb('#cfe0ea') });
    for (let k = 0; k < 4; k++) bt('glossy').add(new THREE.SphereGeometry(1, 7, 5), mat4(x - 0.38 + k * 0.25, 0.33, z + rr(-0.04, 0.04), 0, rr(-0.15, 0.15), 0, 0.06, 0.04, 0.24), { c: rgb(fishC[(i + k + r) % 5]) });
  }
  P.ichiba = { x: -21.5, y: 0.02, z: 69.8 };
  // 市場の やねへの のぼりみち
  crate(-12.4, 73.4, 0, C.blue); crate(-12.4, 73.4, 0.31, C.blue); crate(-12.4, 73.4, 0.62, C.yellow); crate(-11.9, 73.4, 0, C.yellow);
  box('tin', -14.0, 0, 73.0, -12.8, 1.95, 74.2, rgb('#c9d6da')); sign('こおり', [[-13.8, 0.9, 74.22], [-13.0, 0.9, 74.22], [-13.0, 1.5, 74.22], [-13.8, 1.5, 74.22]], { bg: '#e9f1f5', fg: '#2f6f9a', w: 256, h: 192 });
  box('planks', -15.6, 0, 73.2, -14.1, 2.95, 74.2, C.wood); for (let i = 1; i < 6; i++) bt('planks').box(-15.64, i * 0.5 - 0.03, 73.16, -14.06, i * 0.5 + 0.03, 74.24, { c: C.woodDark });
  // 港の 小物
  for (const [x, z, c] of [[-40.5, 73.4, '#e07a2a'], [-39.9, 73.1, '#e07a2a'], [-40.2, 72.7, '#d8d8d0'], [-39.4, 73.6, '#e07a2a'], [-3.2, 66.2, '#e07a2a'], [-2.7, 66.6, '#d8c02a']]) { sph('glossy', x, 0.24, z, 0.25, 0.25, 0.25, rgb(c)); col.box(x - 0.18, 0, z - 0.18, x + 0.18, 0.46, z + 0.18); }
  for (const [x, z, c] of [[-42.5, 70, '#3f8a6a'], [-36, 73, '#4a7fa8'], [2.6, 73.6, '#3f8a6a']]) { sph('hedge', x, 0.12, z, 0.95, 0.42, 0.75, rgb(c)); col.box(x - 0.6, 0, z - 0.45, x + 0.6, 0.42, z + 0.45); }
  for (let i = 0; i < 5; i++) crate(-34.6 + (i % 3) * 0.5, 66.2, Math.floor(i / 3) * 0.31, [C.blue, C.yellow, C.red][i % 3]);
  car(-39.5, 66.6, 'x', 1, '#dfe6e6', 'truck'); vending(-4.2, 65.0, 'n', '#e9e9e6'); bench(0.2, 66.4, 'x');
  // フォークリフト
  box('glossy', -10.9, 0.18, 69.4, -9.4, 0.85, 70.4, rgb('#e0992a')); box('glossy', -10.9, 0.85, 69.45, -10.4, 1.15, 70.35, C.dark);
  for (const a of [-10.75, -9.55]) for (const b of [69.42, 70.38]) cyl('metal', a, 0.85, b, 0.03, 1.15, C.dark, { seg: 6, col: false }); box('glossy', -10.95, 1.98, 69.35, -9.4, 2.05, 70.45, rgb('#e0992a'));
  for (const b of [69.6, 70.2]) { box('metal', -9.35, 0, b - 0.05, -9.25, 2.2, b + 0.05, C.dark); bt('metal').box(-9.25, 0.08, b - 0.06, -8.2, 0.13, b + 0.06, { c: C.steel }); }
  for (const a of [-10.6, -9.7]) for (const b of [69.38, 70.42]) hcyl('plain', a, 0.24, b, 0.24, 0.16, 'z', C.dark, { seg: 12 });
  // 海の ほうの あかり
  const lp = []; for (const x of [-40, -12.2, 3.6]) lp.push(pole(x, 64.6, { lamp: [0, 1] })); wire(lp[0], lp[1], 0.6); wire(lp[1], lp[2], 0.5);
  pole(25, 59.2, { lamp: [0, 1] });

  // ================= ていぼうと 灯台 =================
  const BW = rgb('#c4c1b6');
  bt('concrete').box(5, -2.6, QUAY, 9, 0.3, 94, { tu: 2, c: BW, skip: 'y-' }); col.box(5, -3, QUAY + 0.1, 9, 0.3, 94);
  bt('concrete').slab([5, 0.02, 74.6], [5, 0.3, 76], [9, 0.3, 76], [9, 0.02, 74.6], 0.05, { tu: 2, c: BW }); col.ramp(5, 74.6, 9, 76.1, 'z', 0.02, 0.3, 0.4);
  box('concrete', 8.3, 0.3, QUAY + 0.6, 9, 1.15, 94, BW);
  bt('concrete').box(3, -2.6, 94, 11, 0.3, 102.4, { tu: 2, c: BW, skip: 'y-' }); col.box(3, -3, 94, 11, 0.3, 102.4);
  for (let z = 79; z < 93; z += 4.5) bt('glossy').box(5.3, 0.3, z, 5.55, 0.62, z + 0.25, { c: C.yellow });
  // なみけしブロック
  const cone = new THREE.CylinderGeometry(0.26, 0.42, 1.0, 9);
  const tetra = (x, y, z, s, ry) => { const base = mat4(x, y, z, rr(-0.3, 0.3), ry, rr(-0.3, 0.3), s); for (const d of [[0, 1, 0], [0.94, -0.33, 0], [-0.47, -0.33, 0.82], [-0.47, -0.33, -0.82]]) { const v = new THREE.Vector3(...d), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); const m = new THREE.Matrix4().compose(v.clone().multiplyScalar(0.55), q, new THREE.Vector3(1, 1, 1)); bt('concrete').add(cone, base.clone().multiply(m), { c: rgb('#a9a79c', rr(0.85, 1.08)) }); } };
  for (let i = 0; i < 17; i++) { const x = 10.2 + (i % 2) * 1.5 + rr(-0.2, 0.2), z = 79 + i * 1.0; tetra(x, -0.75 + rr(-0.15, 0.2), z, 1.15, rr(0, 6)); col.box(x - 0.65, -3, z - 0.55, x + 0.65, -0.35, z + 0.55); }
  for (let i = 0; i < 12; i++) { const a = -0.5 + (i / 11) * 4.1, x = 7 + Math.cos(a) * 5.6, z = 98.4 + Math.sin(a) * 5.6; tetra(x, -0.7, z, 1.2, rr(0, 6)); col.box(x - 0.6, -3, z - 0.6, x + 0.6, -0.3, z + 0.6); }
  // 灯台（まわりの あしばを つたって のぼれる）
  const { x: lx, z: lz } = LIGHT, WHT = rgb('#ffffff'), RED = rgb('#f0382c'), TH = 10.45, rad = (h) => 1.5 - 0.6 * (h / TH);
  box('concrete', lx - 2.0, 0.3, lz - 2.0, lx + 2.0, 0.42, lz + 2.0, BW);
  for (let i = 0; i < 5; i++) {
    const h0 = (TH / 5) * i, h1 = (TH / 5) * (i + 1), r0 = rad(h0), r1 = rad(h1);
    bt('stucco').add(new THREE.CylinderGeometry(r1, r0, h1 - h0, 24, 1, true), mat4(lx, 0.3 + (h0 + h1) / 2, lz), { c: i % 2 ? RED : WHT, su: 4, sv: 1 });
    const q = ((r0 + r1) / 2), a = q * 0.92, b = q * 0.4; col.box(lx - a, 0.3 + h0, lz - b, lx + a, 0.3 + h1, lz + b); col.box(lx - b, 0.3 + h0, lz - a, lx + b, 0.3 + h1, lz + a); col.box(lx - q * 0.7, 0.3 + h0, lz - q * 0.7, lx + q * 0.7, 0.3 + h1, lz + q * 0.7);
  }
  bt('door').quad([lx - 0.45, 0.42, lz - 1.52], [lx - 0.45, 0.42, lz - 1.52], [lx - 0.45, 2.3, lz - 1.42], [lx - 0.45, 2.3, lz - 1.42], { uv: [0, 0, 1, 1] });
  bt('door').quad([lx + 0.45, 0.42, lz - 1.53], [lx - 0.45, 0.42, lz - 1.53], [lx - 0.45, 2.3, lz - 1.43], [lx + 0.45, 2.3, lz - 1.43], { uv: [0, 0, 1, 1] });
  for (let i = 0; i < 11; i++) {
    const y = 0.42 + 0.88 * (i + 1), a = (i * Math.PI) / 4, d = i < 8 ? rad(y) + 0.48 : [1.7, 2.1, 2.5][i - 8];
    const x = lx + Math.cos(a) * d, z = lz + Math.sin(a) * d, s = 0.44;
    box('metal', x - s, y - 0.08, z - s, x + s, y, z + s, rgb('#8f969a'));
    wireBar([x, y - 0.06, z], [lx + Math.cos(a) * rad(y - 0.5) * 0.9, y - 0.65, lz + Math.sin(a) * rad(y - 0.5) * 0.9], 0.03, C.steel);
  }
  const top = LIGHT.top;
  box('concrete', lx - 1.6, top - 0.16, lz - 1.6, lx + 1.6, top, lz + 1.6, WHT);
  for (const [a, b] of [[-1.5, -1.5], [0, -1.5], [1.5, -1.5], [1.5, 0], [1.5, 1.5], [-1.5, 1.5], [-1.5, 0]]) cyl('metal', lx + a, top, lz + b, 0.025, 0.8, C.white, { seg: 6, col: false });
  for (const h of [0.4, 0.8]) { wireBar([lx - 1.5, top + h, lz - 1.5], [lx + 1.5, top + h, lz - 1.5], 0.018, C.white); wireBar([lx + 1.5, top + h, lz - 1.5], [lx + 1.5, top + h, lz + 1.5], 0.018, C.white); wireBar([lx - 1.5, top + h, lz - 1.5], [lx - 1.5, top + h, lz + 1.5], 0.018, C.white); }
  cyl('stucco', lx, top, lz, 0.62, 0.35, WHT, { seg: 16, col: false }); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; cyl('metal', lx + Math.cos(a) * 0.58, top + 0.35, lz + Math.sin(a) * 0.58, 0.02, 1.0, C.white, { seg: 5, col: false }); }
  cyl('glossy', lx, top + 1.35, lz, 0.78, 0.5, RED, { rt: 0.1, seg: 16, col: false }); sph('metal', lx, top + 1.92, lz, 0.09, 0.09, 0.09, C.yellow);
  col.box(lx - 0.55, top, lz - 0.55, lx + 0.55, top + 1.6, lz + 0.55);
  P.lighthouse = { x: lx, y: top, z: lz };

  // ================= すなはま =================
  const yb = (z) => -((z - 64) / 16) * 1.6, sandK = [[64, '#ffffff'], [71.5, '#fff6d8'], [73.6, '#ffe2a0'], [74.8, '#e8c078'], [77, '#b8b080'], [81, '#6ab0a8']].map(([z, c]) => [z, rgb(c)]);
  const sandC = (z) => { let i = 0; while (i < sandK.length - 2 && sandK[i + 1][0] < z) i++; const [a, p] = sandK[i], [b, q] = sandK[i + 1], t = Math.min(1, (z - a) / (b - a)); return p.map((v, k) => v + (q[k] - v) * t); };
  for (let z = 64; z < 80; z += z > 71 && z < 76 ? 0.25 : 1) { const z1 = z + (z > 71 && z < 76 ? 0.25 : 1); bt('sand').quad([9.5, yb(z1), z1], [70, yb(z1), z1], [70, yb(z), z], [9.5, yb(z), z], { tu: 2, ou: 4.75, ov: -z1 / 2, c: sandC((z + z1) / 2) }); }
  bt('sand').quad([9.5, -4, 96], [70, -4, 96], [70, -1.6, 80], [9.5, -1.6, 80], { tu: 2, c: rgb('#6ab0a8') });
  col.ramp(9.5, 64, 47, 80, 'z', 0, -1.6, 0.4);
  // うみの いえ（ゆかの したに もぐれる）
  const um = { x0: 30, x1: 38, z0: 65.2, z1: 69.4 }, uy = 0.55;
  for (let x = um.x0 + 0.2; x <= um.x1; x += 1.9) for (const z of [um.z0 + 0.2, 67.3, 70.8]) box('planks', x - 0.07, -1.4, z - 0.07, x + 0.07, uy - 0.08, z + 0.07, C.woodDark, PLAIN);
  box('planks', um.x0, uy - 0.1, um.z0, um.x1, uy, 71.0, C.woodLight);
  box('boards', um.x0, uy, um.z0, um.x1, uy + 2.6, um.z0 + 0.1, rgb('#7fe0e8')); box('boards', um.x0, uy, um.z0, um.x0 + 0.1, uy + 2.6, um.z1, rgb('#7fe0e8')); box('boards', um.x1 - 0.1, uy, um.z0, um.x1, uy + 2.6, um.z1, rgb('#7fe0e8'));
  for (const x of [um.x0 + 0.1, 34, um.x1 - 0.1]) cyl('planks', x, uy, 70.8, 0.06, 2.35, C.wood, { seg: 6 });
  bt('tin').slab([29.6, 2.95, 71.4], [38.4, 2.95, 71.4], [38.4, 3.75, 64.8], [29.6, 3.75, 64.8], 0.1, { tu: 0.6, c: rgb('#ff7a4a') }); col.ramp(29.6, 64.8, 38.4, 71.4, 'z', 3.75, 2.95, 0.12);
  box('planks', 30.6, uy, 67.6, 33.0, uy + 0.95, 68.1, C.wood); box('planks', 35.2, uy, 68.6, 36.6, uy + 0.45, 69.4, C.wood);
  sign('うみのいえ', [[31.6, 2.3, 71.43], [36.4, 2.3, 71.43], [36.4, 2.95, 71.43], [31.6, 2.95, 71.43]], { bg: '#ffffff', fg: '#2a6f9a' });
  paperLantern(30.4, 2.55, 71.2, C.red); paperLantern(37.6, 2.55, 71.2, C.red);
  for (let i = 0; i < 3; i++) box('planks', 29.0 + i * 0.35, -0.5, 69.4, 29.35 + i * 0.35 + (i === 2 ? 0 : 0), 0.0 + i * 0.2, 70.8, C.wood);
  box('tin', 38.7, -0.3, 65.2, 39.9, 1.95, 66.4, rgb('#8a9aa0')); box('planks', 38.7, -0.4, 66.6, 39.7, 0.85, 67.6, C.wood);
  // ひっくりかえった 小舟・りゅうぼく・いわ
  bt('planks').add(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat4(21.5, yb(69.5) - 0.02, 69.5, 0, 0.5, 0.0, 1.9, 0.62, 0.72), { c: rgb('#2f9ae8'), su: 3 }); col.box(20.3, -0.8, 68.9, 22.7, yb(69.5) + 0.5, 70.1);
  for (const [x, z, l] of [[14.8, 71.4, 2.6], [26.6, 72.6, 2.2], [42.2, 71.0, 2.4]]) { hcyl('bark', x, yb(z) + 0.1, z, 0.14, l, 'x', rgb('#b8a88e')); col.box(x - l / 2, yb(z) - 0.3, z - 0.12, x + l / 2, yb(z) + 0.24, z + 0.12); }
  for (const [x, z, s] of [[43.5, 74.5, 1.5], [45.0, 76.2, 1.9], [41.8, 76.8, 1.2], [44.2, 72.4, 0.8]]) { sph('stone', x, yb(z), z, s, s * 0.8, s, rgb('#8f8a80')); col.box(x - s * 0.7, -3, z - s * 0.7, x + s * 0.7, yb(z) + s * 0.72, z + s * 0.7); }
  for (let i = 0; i < 26; i++) { const x = rr(11, 45), z = rr(69, 74); sph('glossy', x, yb(z) + 0.012, z, 0.035, 0.018, 0.045, rgb(['#f3e3d4', '#e8b8a8', '#d8d0e0', '#f2e6b8'][i % 4])); }
  for (const x of [12.5, 17.5, 26, 41.5]) tree(x, 65.2 + rr(-0.4, 0.4), { h: rr(5, 6.5), r: 1.7, trunk: 0.17, cards: 34, tint: '#3fb050', leaf: 1.1 });
  weeds(10, 63.95, 45, 65.6, 34);
  P.beach = { x: 24, y: yb(73), z: 73 };

  // 町の はしの 建物
  for (const s of [-1, 1]) { const a = s < 0 ? -62 : 49.5; const b = { x0: a, x1: a + 12.5, z0: 54, z1: 60 }; bt('stucco').box(b.x0, 0, b.z0, b.x1, 7, b.z1, { tu: 2, c: rgb('#ffe0a0') }); for (const y of [1.2, 4]) for (const d of ['s', 'n', 'e', 'w']) windowsRow(b, d, y, { lit: 0.45 }); }

  // こねこの ダンボール（みなみの うらろじ）
  for (const b of [[-20.95, 0, 12.35, -20.25, 0.03, 12.9], [-20.95, 0, 12.35, -20.925, 0.26, 12.9], [-20.275, 0, 12.35, -20.25, 0.26, 12.9], [-20.95, 0, 12.35, -20.25, 0.26, 12.375], [-20.95, 0, 12.875, -20.25, 0.18, 12.9]]) box('plain', ...b, C.cardboard, PLAIN);
  P.mameBox = { x: -20.6, y: 0, z: 12.62 };
  P.hamaBed = { x: -9.2, y: -0.35, z: 77.75 }; P.hama = { x: -1.6, y: 0.02, z: 73.6, yaw: 0 };

  return {
    spots: [
      { id: 'eki', name: 'えきしゃの やね', x: 19, y: er.ry, z: 56.2, r: 2.2 },
      { id: 'ichiba', name: 'うおいちばの おおやね', x: -23, y: ir.ry, z: 69, r: 2.6 },
      { id: 'light', name: 'とうだいの てっぺん', x: lx, y: top, z: lz, r: 2.4 },
      { id: 'boat', name: 'はままるの そうだしつの うえ', x: BOAT.x - 1.6, y: 1.55, z: BOAT.z, r: 1.3 },
      { id: 'umiie', name: 'うみのいえの やね', x: 34, y: 3.4, z: 68, r: 2.6 },
      { id: 'umishita', name: 'うみのいえの した', x: 34, y: -0.4, z: 68, r: 2.2, under: true },
    ],
    zones: [
      { id: 'mole', name: 'ていぼうと とうだい', x0: 2.5, z0: 77, x1: 14, z1: 110 },
      { id: 'beach', name: 'しらなみ はま', x0: 9.5, z0: 64, x1: 47, z1: 82 },
      { id: 'port', name: 'ねこのまち みなと', x0: -47, z0: 59.5, x1: 9.5, z1: 82 },
      { id: 'ekiIn', name: 'えきの まちあいしつ', x0: 14.1, z0: 54.1, x1: 23.9, z1: 58.3, y0: -1, y1: 3.3 },
      { id: 'eki', name: 'ねこのまち えき', x0: 4, z0: 44, x1: 36, z1: 64 },
      { id: 'rail', name: 'せんろぞい', x0: -47, z0: 44, x1: 47, z1: 64 },
    ],
  };
}

// ================= 丸山倉庫（なかに はいれる） =================
export function buildSoko(K) {
  const { bt, box, gable, sign, cyl, wq, pane, crate, cardboard, C, col, info } = K;
  const b = { x0: 28, x1: 44, z0: 17, z1: 38 }, H = 6.4, T = 0.16, W = rgb('#5fc8b8');
  // かべ。西の シャッターは すこし ひらいている
  box('tin', b.x0, 0, b.z0, b.x1, H, b.z0 + T, W, { tu: 1.2 }); box('tin', b.x0, 0, b.z1 - T, b.x1, H, b.z1, W, { tu: 1.2 }); box('tin', b.x1 - T, 0, b.z0 + T, b.x1, H, b.z1 - T, W, { tu: 1.2 });
  box('tin', b.x0, 0, b.z0 + T, b.x0 + T, H, 23, W, { tu: 1.2 }); box('tin', b.x0, 0, 29, b.x0 + T, H, b.z1 - T, W, { tu: 1.2 }); box('tin', b.x0, 4.2, 23, b.x0 + T, H, 29, W, { tu: 1.2 });
  const y0 = 0.58; bt('shutter').box(b.x0 + 0.03, y0, 23, b.x0 + 0.1, 4.2, 29, { tu: 1 }); bt('metal').box(b.x0, y0 - 0.05, 23, b.x0 + 0.13, y0, 29, { c: C.steel }); col.box(b.x0, y0, 23, b.x0 + T, 4.2, 29);
  const r = gable(b.x0, b.z0, b.x1, b.z1, H, { mat: 'tin', ridge: 'z', pitch: 0.25, over: 0.3, tint: rgb('#f08a4a'), wallMat: 'tin', wallTint: W, tu: 1.2, wtu: 1.2 });
  bt('tin').tri([b.x1, H, b.z1 - 0.03], [b.x0, H, b.z1 - 0.03], [36, r.ry, b.z1 - 0.03], { tu: 1.2, c: W }); bt('tin').tri([b.x0, H, b.z0 + 0.03], [b.x1, H, b.z0 + 0.03], [36, r.ry, b.z0 + 0.03], { tu: 1.2, c: W });
  sign('丸山倉庫', wq('w', b, 7, 11, 4.6, 5.5, 0.04), { bg: '#ffffff', fg: '#2a2a2a' });
  // はり
  const BY = 4.75, beam = (x0, z0, x1, z1) => box('metal', x0, BY - 0.24, z0, x1, BY, z1, rgb('#c8643a'));
  for (const z of [20, 24.2, 28.4, 32.6, 35.8]) { beam(b.x0 + T, z - 0.13, b.x1 - T, z + 0.13); bt('metal').box(35.95, BY, z - 0.05, 36.05, r.ry - 0.2, z + 0.05, { c: rgb('#c8643a') }); }
  beam(35.87, 20, 36.13, 35.8);
  for (const z of [22, 30.5]) bt('glow').box(35.3, BY - 0.42, z - 0.12, 36.7, BY - 0.34, z + 0.12, { c: C.white });
  // 高まど
  for (const z of [19.5, 25, 30.5, 35]) for (const x of [b.x1 - T - 0.02, b.x0 + T + 0.02]) { if (x < 30 && z > 22 && z < 30) continue; const a = z - 0.8, c = z + 0.8; bt('sky').quad([x, 5.1, a], [x, 5.1, c], [x, 5.9, c], [x, 5.9, a], { two: true }); }
  // にもつ
  const wood = (x0, z0, x1, z1, y, h, c = C.woodLight) => { box('planks', x0, y, z0, x1, y + h, z1, c); for (const yy of [y + 0.04, y + h - 0.04]) bt('planks').box(x0 - 0.02, yy - 0.05, z0 - 0.02, x1 + 0.02, yy + 0.05, z1 + 0.02, { c: C.wood }); for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [z0 + 0.05, z1 - 0.05]) bt('planks').box(x - 0.07, y, z - 0.07, x + 0.07, y + h, z + 0.07, { c: C.wood }); };
  wood(40.6, 18.0, 42.4, 19.8, 0, 1.0); wood(38.9, 17.6, 40.4, 19.2, 0, 1.0); wood(42.2, 20.2, 43.6, 22.0, 0, 1.9);
  wood(42.0, 22.4, 43.7, 24.6, 0, 1.5); wood(42.1, 22.6, 43.6, 24.4, 1.5, 1.35, C.wood); wood(42.0, 25.0, 43.7, 27.2, 0, 1.9); wood(42.1, 25.2, 43.6, 27.0, 1.9, 1.75, C.wood);
  wood(29.2, 31.4, 31.4, 33.4, 0, 1.2); wood(29.4, 31.6, 31.2, 33.2, 1.2, 1.1, C.wood); wood(29.0, 34.4, 30.6, 36.4, 0, 1.0); wood(31.6, 35.4, 33.4, 37.2, 0, 1.4);
  wood(37.6, 33.8, 39.6, 35.6, 0, 1.1); wood(40.2, 34.6, 42.2, 36.8, 0, 1.6); wood(34.6, 24.9, 36.4, 26.6, 0, 1.0); wood(36.8, 25.2, 38.2, 26.4, 0, 0.7);
  wood(29.3, 18.0, 31.0, 20.6, 0, 1.3); wood(32.6, 17.6, 34.4, 19.0, 0, 0.9);
  for (const [x, z] of [[33.0, 22.4], [33.7, 22.6], [33.3, 23.1], [39.6, 30.4], [40.2, 30.7]]) cyl('metal', x, 0, z, 0.29, 0.9, rgb(['#3f6a8a', '#8a4a3a', '#5a7a4a'][Math.round(x) % 3]), { seg: 12 });
  for (let i = 0; i < 6; i++) cardboard(31.8 + (i % 3) * 0.62, 29.6 + Math.floor(i / 3) * 0.5, 0, 0.55, 0.42, 0.4); cardboard(32.0, 29.7, 0.4); cardboard(32.7, 30.0, 0.4, 0.45, 0.4, 0.3);
  crate(38.6, 22.2, 0, C.blue); crate(38.6, 22.2, 0.31, C.blue); crate(39.2, 22.2, 0, C.red);
  // そと
  bt('planks').box(26.6, 0, 16, 27.7, 0.14, 17.1, { c: C.wood }); bt('planks').box(26.6, 0.14, 16, 27.7, 0.28, 17.1, { c: C.woodLight }); col.box(26.6, 0, 16, 27.7, 0.28, 17.1);
  cyl('metal', 27.1, 0, 39.3, 0.29, 0.9, rgb('#3f6a8a'), { seg: 12 }); cyl('metal', 27.1, 0, 40.0, 0.29, 0.9, rgb('#b89a3a'), { seg: 12 });
  info.points.fue = { x: 36, y: BY, z: 34.6 };
  info.points.mice = [[34, 21], [40, 28.5], [33, 33.5]];
  return {
    spots: [
      { id: 'soko', name: 'そうこの にもつの やま', x: 42.8, y: 3.65, z: 26.1, r: 1.2 },
      { id: 'hari', name: 'そうこの はりの うえ', x: 36, y: BY, z: 28.4, r: 2.6 },
    ],
    zones: [{ id: 'soko', name: 'まるやまそうこ', x0: 28.1, z0: 17, x1: 44, z1: 38 }],
  };
}
