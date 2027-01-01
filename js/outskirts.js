// まちの そと：きたの「うらやま」と ひがしの「ねこがわ」（まちと おなじ まとまり。いつも みえる）
// 部品は town.js から K で うけとる。座標は せかいの 座標（まちの まんなかが (0, 0)）
import { rgb } from './geom.js';

export function buildOutskirts(K, IN) {
  const { bt, box, flat, cyl, hcyl, sph, house, sign, tree, bench, crate, card, pane, windowsRow, gable, TU, C, rr, R, col, info, DR, unitCyl, mat4 } = K;
  const P = {}, ROCK = rgb('#8a8f93'), EARTH = rgb('#a08858'), STONE = rgb('#9a9070');
  const sideLen = (side, b) => (side === 's' || side === 'n' ? b.x1 - b.x0 : b.z1 - b.z0);
  // たかい ところにも たてられる こや
  const hutAt = (o, y0) => {
    const wm = o.wallMat || 'boards', tint = rgb(o.wall || '#b89a70'), h = y0 + (o.h || 2.6);
    bt(wm).box(o.x0, y0, o.z0, o.x1, h, o.z1, { tu: TU[wm], c: tint, skip: 'y-y+' }); col.box(o.x0, y0, o.z0, o.x1, h, o.z1);
    for (const side of ['n', 's', 'e', 'w']) if (!(o.door && o.door.side === side) && !(o.noWin || []).includes(side)) windowsRow(o, side, y0 + 1.0, { lit: o.lit });
    if (o.door) { const L = sideLen(o.door.side, o), cx = o.door.at * L; pane('door', o.door.side, o, cx - 0.45, cx + 0.45, y0 + 0.02, y0 + 1.9); }
    gable(o.x0, o.z0, o.x1, o.z1, h, { mat: o.roof || 'tin', ridge: o.ridge, over: o.over || 0.4, pitch: o.pitch || 0.32, tint: o.roofTint ? rgb(o.roofTint) : null, wallMat: wm, wallTint: tint });
    return h;
  };
  const slope = (k, x0, z0, x1, z1, axis, h0, h1, c) => { // みための さか＋あたり（axis の ちいさい がわが h0）
    const q = axis === 'x' ? [[x0, h0, z1], [x1, h1, z1], [x1, h1, z0], [x0, h0, z0]] : [[x0, h0, z0], [x1, h0, z0], [x1, h1, z1], [x0, h1, z1]];
    bt(k).slab(q[0], q[1], q[2], q[3], 0.12, { tu: TU[k] || 1, c }); col.ramp(x0, z0, x1, z1, axis, h0, h1, 0.16);
  };
  // うらやまの だんだん（まんなか (0, CZ)・はば HX・おくゆき HZ）。lvl はその ばしょの じめんの たかさ
  const CZ = -96, HX = [44, 36, 28, 20, 12], HZ = [28, 23, 18, 13, 8], RX = [0, -14, 12, -8, 4];
  const lvl = (x, z) => { let y = 0; for (let i = 0; i < 5; i++) if (Math.abs(x) <= HX[i] && Math.abs(z - CZ) <= HZ[i]) y = 1.2 * (i + 1); return y; };
  const bamboo = (x, z, n, w, d) => { for (let i = 0; i < n; i++) { const bx = x + rr(-w, w), bz = z + rr(-d, d), y0 = lvl(bx, bz), h = rr(5, 8), g = rgb('#8cc96e', rr(0.85, 1.1)); cyl('plain', bx, y0, bz, 0.07, h, g, { seg: 6, col: false }); for (let k = 0; k < 4; k++) card(bx + rr(-0.5, 0.5), y0 + h - 2.2 + k * 0.6, bz + rr(-0.5, 0.5), rr(0.5, 0.8), rgb('#9ad46a', rr(0.9, 1.15)), null, 'leaves'); } };
  const grassOn = (x0, z0, x1, z1, n) => { for (let i = 0; i < n; i++) { const s = rr(0.35, 0.8), x = rr(x0, x1), z = rr(z0, z1); card(x, lvl(x, z) + s * 0.42, z, s, rgb('#8ad858', rr(0.85, 1.2)), null, 'blade'); } };
  const rock = (x, y, z, s, h, c = ROCK) => { box('stone', x - s, y, z - s * 0.8, x + s, y + h, z + s * 0.8, c); sph('stone', x, y + h, z, s * 1.05, s * 0.5, s * 0.85, c); col.dome(x, y + h, z, s * 1.05, s * 0.5, s * 0.85); };

  // ================= きた：うらやま =================
  flat('grass', -70, -126, 70, -46.5, 0.004); flat('dirt', -1.7, -67, 1.7, -44.3, 0.012);
  for (let i = 0; i < 5; i++) {
    const hx = HX[i], hz = HZ[i], top = 1.2 * (i + 1);
    box('stone', -hx, top - 1.2, CZ - hz, hx, top, CZ + hz, STONE, { tu: 2 }); flat('grass', -hx + 0.25, CZ - hz + 0.25, hx - 0.25, CZ + hz - 0.25, top + 0.01);
    const rx = RX[i]; slope('dirt', rx - 1.7, CZ + hz - 0.25, rx + 1.7, CZ + hz + 3.4, 'z', top, top - 1.2, EARTH);
    flat('dirt', rx - 1.4, CZ + hz - 6, rx + 1.4, CZ + hz - 0.2, top + 0.014);
    if (i < 4) flat('dirt', Math.min(rx, RX[i + 1]) - 1.4, CZ + HZ[i + 1] + 3.3, Math.max(rx, RX[i + 1]) + 1.4, CZ + HZ[i + 1] + 6, top + 0.014);
  }
  flat('dirt', -1.4, CZ + 28 + 3.3, 1.4, -47, 0.013);
  // いりぐちの かんばん・いしの どうひょう
  cyl('bark', 3.2, 0, -66, 0.07, 2.2, C.woodDark, { seg: 6 }); sign('うらやま さんどう', [[2.2, 1.75, -66.1], [4.2, 1.75, -66.1], [4.2, 2.15, -66.1], [2.2, 2.15, -66.1]], { bg: '#fff6dc', fg: '#2b3a6a', w: 256, h: 56, two: true });
  box('stone', -3.6, 0, -66.6, -2.9, 1.1, -65.9, ROCK);
  // たけやぶ（にしの だんだん 1〜2）と どんぐりの き（だんだん 2）・くさむら（だんだん 4）
  bamboo(-36, -96, 46, 7.4, 15); bamboo(16, -100, 18, 3.5, 5);
  tree(26, -78, { h: 1.2 + 7.5, r: 2.8, cards: 70, tint: '#5fa848' }); tree(36, -92, { h: 1.2 + 6, r: 2.3 }); tree(-38, -74, { h: 1.2 + 6.5, r: 2.4, tint: '#6ab850' }); tree(40, -110, { h: 1.2 + 5.5, r: 2.2 });
  grassOn(10, -90, 22, -82, 40); grassOn(-14, -118, 14, -112, 24);
  for (let i = 0; i < 14; i++) { const x = 24 + rr(-2.6, 2.6), z = -78 + rr(-2.2, 2.2); sph('plain', x, lvl(x, z) + 0.05, z, 0.07, 0.09, 0.07, rgb('#8a5a30')); }
  P.donguri = { x: 24.5, y: 2.42, z: -75.4 }; P.batta = { x: 16, y: 4.82, z: -86 }; P.takenoko = { x: -40, y: 1.22, z: -88 };
  // やまごや・まき・わきみず（だんだん 3）
  hutAt({ x0: -27.5, x1: -21.5, z0: -101, z1: -95, door: { side: 's', at: 0.7 }, wall: '#a88a60', roofTint: '#5a7a4a', ridge: 'x', noWin: ['w'] }, 3.6);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) hcyl('bark', -26.4 + i * 0.5, 3.6 + 0.25 + k * 0.42, -93.8, 0.2, 2.4, 'x', C.woodDark);
  box('bark', -27.7, 3.6, -94.3, -24.6, 3.6 + 0.9, -93.3, C.woodDark, { col: true }); // まきの やま（のぼれる）
  box('bark', -21.4, 3.6, -94.2, -20.6, 4.2, -93.4, rgb('#6a4a30')); // きりかぶ
  P.koya = { x: -23.3, y: 3.62, z: -94.2 }; P.kikori = { x: -22.2, y: 3.62, z: -92.8, yaw: 0 }; P.maki = { x: -26.2, y: 3.9, z: -93.2 };
  box('stone', 22.8, 3.6, -103.2, 25.2, 4.2, -100.8, ROCK); flat('water', 23.0, -103.0, 25.0, -101.0, 4.21); hcyl('plain', 24, 4.55, -103.9, 0.05, 1.3, 'z', rgb('#8cc96e')); cyl('plain', 24, 3.6, -104.5, 0.06, 1.0, rgb('#8cc96e'), { seg: 6 });
  P.wakimizu = { x: 24, y: 3.62, z: -99.9 };
  // くすのき（だんだん 3）と えだ
  const TX = -24, TZ = -82; tree(TX, TZ, { h: 3.6 + 10.5, r: 4.4, cards: 120, trunk: 0.5 });
  const BARK = rgb('#cbbba8'), LEAF = '#66b83e';
  // ねもとの きりかぶ（ここから いちばん したの えだへ）
  col.box(TX + 0.5, 3.6, TZ - 1.0, TX + 1.6, 4.3, TZ + 0.2);
  cyl('bark', TX + 1.05, 3.55, TZ - 0.4, 0.66, 0.74, BARK, { rt: 0.88, seg: 12, su: 3, col: false }); cyl('plain', TX + 1.05, 4.285, TZ - 0.4, 0.53, 0.02, rgb('#d8b888'), { seg: 12, col: false });
  // えだ：みきの まわりを ぐるっと まわる らせん（45どずつ・0.62ずつ たかく）。ななめ となりの えだへ とびうつって のぼる
  const NB = 10, TOP = 10.5, RISE = 0.62;
  // さきが ほそい えだの ひとふし（p から q へ、ふとさ r0 → r1）
  const limb = (p, q, r0, r1) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], len = Math.hypot(dx, dy, dz);
    bt('bark').add(unitCyl(8, Math.round((r1 / r0) * 20) / 20), mat4((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, Math.acos(dy / len), Math.atan2(dx, dz), 0, r0, len, r0), { c: BARK, sv: len * 0.8, su: 2 });
    sph('bark', q[0], q[1], q[2], r1, r1, r1, BARK);
  };
  for (let i = 0; i < NB; i++) {
    const a = ((i - NB + 1) * Math.PI) / 4, y = TOP - (NB - 1 - i) * RISE, ux = Math.cos(a), uz = Math.sin(a), last = i === NB - 1, L = last ? 2.9 : 2.0, w = last ? 0.26 : 0.22;
    // みための えだ：うえの めんは あるく たかさ（y）に そろえて、ゆるく まがりながら ほそく なる
    const wob = Math.sin(i * 2.4) > 0 ? 1 : -1, at = (d, side, yy) => [TX + ux * d - uz * side, yy, TZ + uz * d + ux * side];
    const pts = [[0.2, 0, 0.29], [L * 0.38, 0.07 * wob, 0.2], [L * 0.7, -0.06 * wob, 0.155], [L, 0.03 * wob, 0.11]];
    for (let k = 0; k < 3; k++) limb(at(pts[k][0], pts[k][1], y - pts[k][2] + 0.01), at(pts[k + 1][0], pts[k + 1][1], y - pts[k + 1][2] + 0.01), pts[k][2], pts[k + 1][2]);
    // さきの わかれめと、よこの こえだ（はっぱつき。あたり判定は なし）
    const twig = (d0, s0, r0, d1, s1, up, n) => {
      const p = at(d0, s0, y - r0 - 0.02), q = at(d1, s1, y + up), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.05, (p[2] + q[2]) / 2]; limb(p, m, r0, r0 * 0.7); limb(m, q, r0 * 0.7, r0 * 0.35);
      for (let k = 0; k < n; k++) { const t = k * 2.1 + i; card(q[0] + Math.cos(t) * 0.17, q[1] + 0.04 + (k % 2) * 0.12, q[2] + Math.sin(t) * 0.17, 0.62 - k * 0.07, rgb(LEAF, 0.88 + ((i + k) % 3) * 0.1), null, 'leaves'); }
    };
    twig(L - 0.03, 0.03 * wob, 0.08, L + 0.62, 0.4, 0.16, 3); twig(L - 0.03, 0.03 * wob, 0.075, L + 0.5, -0.42, 0.02, 3);
    twig(L * 0.62, -0.08, 0.065, L * 0.92, -0.72, -0.16, 2);
    if (i % 2) col.box(TX + Math.min(ux * L, 0) - Math.abs(uz) * w, y - 0.24, TZ + Math.min(uz * L, 0) - Math.abs(ux) * w, TX + Math.max(ux * L, 0) + Math.abs(uz) * w, y, TZ + Math.max(uz * L, 0) + Math.abs(ux) * w, { nocam: true });
    else for (let d = 0.35; d < L; d += 0.15) col.box(TX + ux * d - w * 0.8, y - 0.24, TZ + uz * d - w * 0.8, TX + ux * d + w * 0.8, y, TZ + uz * d + w * 0.8, { nocam: true });
  }
  P.bigtree = { x: TX + 1.5, y: TOP, z: TZ }; P.kusunoki = { x: TX + 3.2, y: 3.62, z: TZ + 2.0 };
  bench(12, -86, 'x', 4.8);
  // さんちょう：ほこら・ひょうしき・ヤマの いわ（だんだん 5）
  box('stone', -0.8, 6, -101.8, 0.8, 6.9, -100.2, ROCK); box('planks', -0.55, 6.9, -101.55, 0.55, 7.85, -100.45, C.woodDark); gable(-0.9, -101.9, 0.9, -100.1, 7.85, { mat: 'kawara', ridge: 'x', over: 0.22, pitch: 0.5 });
  bt('cloth').box(-0.3, 7.0, -100.5, 0.3, 7.3, -100.4, { c: C.red }); cyl('metal', -0.45, 6.9, -100.2, 0.08, 0.1, C.steel, { seg: 8, col: false }); cyl('metal', 0.45, 6.9, -100.2, 0.08, 0.1, C.steel, { seg: 8, col: false });
  cyl('bark', 6, 6, -93, 0.07, 2.4, C.woodDark, { seg: 6 }); sign('うらやま さんちょう', [[5, 7.9, -93.1], [7, 7.9, -93.1], [7, 8.3, -93.1], [5, 8.3, -93.1]], { bg: '#ffffff', fg: '#2b3a6a', w: 256, h: 56, two: true });
  box('stone', -8.4, 6, -93.4, -5.6, 6.8, -90.6, rgb('#7a7f83')); sph('stone', -7, 6.8, -92, 1.5, 0.3, 1.5, rgb('#7a7f83')); col.dome(-7, 6.8, -92, 1.5, 0.3, 1.5);
  grassOn(-10, -98, 10, -90, 18);
  P.hokora = { x: 0, y: 6.02, z: -98.4 }; P.summitView = { x: 0, y: 6.02, z: -88.9 }; P.yamaRock = { x: -7, y: 7.1, z: -92 }; P.hoshi = { x: 4, y: 6.02, z: -96 };

  // ================= ひがし：ねこがわ =================
  flat('grass', 46.2, -47, 70, -2.9, 0.004); flat('grass', 46.2, 2.9, 70, 44, 0.004); flat('grass', 70, -126, 72, 64, 0.004); flat('grass', 80, -126, 112, 64, 0.004);
  flat('asphalt', 44, -2.6, 70, 2.6, 0.005); DR.road(44, -2.6, 70, 2.6, 16); flat('asphalt', 82, -2.6, 110, 2.6, 0.006); DR.road(84.5, -2.6, 110, 2.6, 16);
  // どて（みちの ところで きれている）
  for (const [z0, z1] of [[-42, -3.4], [3.4, 44]]) {
    box('dirt', 62, 0, z0, 68, 1.2, z1, EARTH, { tu: 2 }); flat('grass', 62.1, z0 + 0.1, 67.9, z1 - 0.1, 1.21);
    slope('grass', 59, z0, 62, z1, 'x', 0, 1.2); slope('grass', 68, z0, 71, z1, 'x', 1.2, 0);
  }
  P.dote = { x: 65, y: 1.22, z: 22 }; P.doteN = { x: 65, y: 1.22, z: -24 };
  // かわ：みずと かわぞこ、きし
  box('stone', 72, -1.5, -126, 80, -0.6, 64, rgb('#6f7a70'), { col: false }); flat('water', 72, -126, 80, 64, -0.3);
  slope('dirt', 72, -126, 73.2, 64, 'x', 0, -0.55, EARTH); slope('dirt', 78.8, -126, 80, 64, 'x', -0.55, 0, EARTH);
  for (let i = 0; i < 26; i++) { const z = -120 + i * 7.1 + rr(-2, 2), x = 73.5 + rr(0, 5); sph('stone', x, -0.62, z, rr(0.25, 0.5), rr(0.15, 0.3), rr(0.25, 0.45), rgb('#9a9a92')); }
  // かわら（じゃりの なかす）
  box('gravel', 72.6, -0.6, 14, 77.6, -0.24, 32, rgb('#d8d0c0'), { tu: 1.5 }); for (let i = 0; i < 24; i++) sph('stone', rr(73.6, 77.2), -0.24, rr(14.5, 31.5), rr(0.12, 0.3), rr(0.08, 0.16), rr(0.12, 0.28), rgb('#b8b0a8', rr(0.8, 1.1)));
  P.kawara = { x: 75.4, y: -0.22, z: 23 }; P.asase = { x: 76, y: -0.53, z: -14 };
  // はし
  box('concrete', 69.5, 0.25, -3.2, 82.5, 0.55, 3.2, rgb('#d8d4cc')); slope('concrete', 67.3, -3.2, 69.5, 3.2, 'x', 0, 0.55, rgb('#d8d4cc')); slope('concrete', 82.5, -3.2, 84.7, 3.2, 'x', 0.55, 0, rgb('#d8d4cc'));
  for (const s of [-1, 1]) { for (let x = 69.8; x <= 82.4; x += 2.1) cyl('metal', x, 0.55, s * 3.05, 0.05, 1.0, rgb('#4a6a3a'), { seg: 8 }); hcyl('metal', 76.1, 1.5, s * 3.05, 0.04, 12.8, 'x', rgb('#4a6a3a')); hcyl('metal', 76.1, 1.05, s * 3.05, 0.03, 12.8, 'x', rgb('#4a6a3a')); }
  cyl('bark', 68.6, 0, 3.9, 0.07, 1.9, C.woodDark, { seg: 6 }); sign('ねこがわばし', [[69.4, 1.45, 3.95], [67.8, 1.45, 3.95], [67.8, 1.85, 3.95], [69.4, 1.85, 3.95]], { bg: '#fff6dc', fg: '#2b3a6a', w: 256, h: 64, two: true });
  P.nekobashi = { x: 76, y: 0.57, z: 0 }; P.bridgeUnder = { x: 76, y: -0.22, z: 0 };
  box('gravel', 74.8, -0.6, -2.3, 77.8, -0.24, 2.3, rgb('#d8d0c0'), { tu: 1.5 }); // はしの したの なかす（ここだけ ぬれない）
  // あし・つりびと・ながれもの・ほたる
  for (let i = 0; i < 34; i++) { const x = 80.2 + rr(0, 1.6), z = 16 + rr(0, 20), h = rr(1.2, 1.9); cyl('plain', x, 0, z, 0.03, h, rgb('#b8c070', rr(0.85, 1.1)), { seg: 5, col: false }); sph('plain', x, h, z, 0.05, 0.16, 0.05, rgb('#8a6a40')); }
  for (let i = 0; i < 16; i++) { const x = 70.2 + rr(0, 1.6), z = -40 + rr(0, 12), h = rr(1.0, 1.6); cyl('plain', x, 0, z, 0.03, h, rgb('#b8c070', rr(0.85, 1.1)), { seg: 5, col: false }); }
  crate(70.6, -22.4, 0, rgb('#4a78a0')); P.tsuri = { x: 71.2, y: 0.02, z: -24, yaw: Math.PI / 2 }; P.tsuriSpot = { x: 70.6, y: 0.02, z: -26 };
  P.kamo = { x: 71.0, y: 0.02, z: 42 }; P.hotaru = { x: 81.6, y: 0.02, z: 26 }; P.nagare = { x: 71.0, y: 0.02, z: -8 };
  tree(60, -30, { h: 7, r: 2.6 }); tree(56, 30, { h: 6, r: 2.3, tint: '#6ab850' }); tree(50, -40, { h: 5.5, r: 2.1 }); tree(108, -36, { h: 6.5, r: 2.5 }); tree(104, 50, { h: 7, r: 2.8 });
  // はたけ・かかし・のうか
  flat('dirt', 86, -28, 108, 28, 0.01);
  for (let z = -26; z <= 26; z += 2.6) { box('dirt', 86.4, 0, z - 0.55, 107.6, 0.22, z + 0.55, rgb('#8a6a48'), { col: false }); for (let x = 87.2; x < 107.4; x += 1.45) sph('plain', x, 0.3, z, rr(0.3, 0.42), rr(0.22, 0.3), rr(0.3, 0.42), rgb('#5fb048', rr(0.85, 1.15))); }
  { const x = 97, z = -31; cyl('bark', x, 0, z, 0.06, 2.0, C.woodDark, { seg: 6 }); box('bark', x - 0.75, 1.45, z - 0.06, x + 0.75, 1.57, z + 0.06, C.woodDark); bt('cloth').box(x - 0.3, 1.1, z - 0.14, x + 0.3, 1.75, z + 0.14, { c: C.blue }); col.box(x - 0.3, 1.1, z - 0.14, x + 0.3, 1.75, z + 0.14); col.box(x - 0.16, 1.75, z - 0.16, x + 0.16, 2.66, z + 0.16); // からだと あたま
    sph('plain', x, 2.15, z, 0.2, 0.22, 0.2, rgb('#f0d8a0')); cyl('cloth', x, 2.3, z, 0.36, 0.08, rgb('#d8b870'), { seg: 10, col: false }); cyl('cloth', x, 2.36, z, 0.2, 0.3, rgb('#d8b870'), { seg: 10, col: false });
    P.kakashi = { x, y: 0.02, z: z + 1.6 }; }
  house({ x0: 100, x1: 107, z0: 34, z1: 41, floors: 1, wall: '#f0e0c0', roof: 'kawara', door: { side: 'w', at: 0.5 }, ridge: 'z' });
  crate(99, 38.5, 0, C.yellow); crate(99, 39.3, 0.32, C.red); P.nouka = { x: 92, y: 0.02, z: 30, yaw: Math.PI }; P.noukaHome = { x: 98.6, y: 0.02, z: 37.5, yaw: Math.PI / 2 };
  // まちはずれの かべ（そと）
  col.box(-72, -4, -128, 114, 40, -126, { nocam: true }); col.box(112, -4, -128, 114, 40, 66, { nocam: true }); col.box(-72, -4, -128, -70, 40, -44, { nocam: true });
  col.box(48, -4, 64, 112, 40, 66, { nocam: true });

  info.points = Object.assign(info.points, P);
  return {
    spots: [
      { id: 'bigtree', name: 'くすのきの いちばん うえの えだ', x: P.bigtree.x, y: P.bigtree.y - 0.3, z: P.bigtree.z, r: 1.4 },
      { id: 'summit', name: 'うらやまの てっぺん（ヤマの いわ）', x: P.yamaRock.x, y: 6.8, z: P.yamaRock.z, r: 1.4 },
      { id: 'koyaRoof', name: 'やまごやの やね', x: -24.5, y: 6.2, z: -98, r: 2.6 },
      { id: 'bridgeUnder', name: 'ねこがわばしの した', x: 76, y: -0.24, z: 0, r: 1.8 },
      { id: 'kakashi', name: 'かかしの かた', x: 97, y: 1.66, z: -31, r: 0.7 },
    ],
    zones: [
      { id: 'y_sancho', name: 'うらやまの てっぺん', x0: -12, z0: -104, x1: 12, z1: -88 }, { id: 'y_koya', name: 'やまごや', x0: -28, z0: -102, x1: -20, z1: -91 },
      { id: 'y_kusu', name: 'おおきな くすのき', x0: -30, z0: -88, x1: -18, z1: -76 }, { id: 'y_take', name: 'たけやぶ', x0: -44, z0: -112, x1: -28, z1: -80 },
      { id: 'y_yama', name: 'うらやま', x0: -70, z0: -126, x1: 70, z1: -46.5 },
      { id: 'r_hashi', name: 'ねこがわばし', x0: 67.3, z0: -4, x1: 84.7, z1: 4 }, { id: 'r_kawara', name: 'ねこがわの かわら', x0: 72, z0: 13, x1: 80, z1: 33 },
      { id: 'r_kawa', name: 'ねこがわ', x0: 72, z0: -126, x1: 80, z1: 64 }, { id: 'r_dote', name: 'ねこがわの どて', x0: 59, z0: -42, x1: 71, z1: 44 },
      { id: 'r_nouka', name: 'のうかの にわ', x0: 96, z0: 30, x1: 110, z1: 44 }, { id: 'r_hatake', name: 'はたけ', x0: 84, z0: -33, x1: 110, z1: 30 },
      { id: 'r_higashi', name: 'まちはずれ（ひがし）', x0: 46, z0: -126, x1: 112, z1: 64 },
    ],
  };
}
