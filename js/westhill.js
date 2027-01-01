// まちの にし：「にしの おか」（さかの うえの じゅうたくち。まちと おなじ まとまり。いつも みえる）
// 5だんの だんだんを さかみちと いしだんで のぼる。いえ4けん・ごみすてば・じはんき・あきちと どかん・こうえん（すべりだい・すいどう）・ゆうひの おか
// 部品は town.js から K で うけとる。座標は せかいの 座標
import { rgb } from './geom.js';

export function buildWestHill(K, IN) {
  const { bt, box, flat, cyl, hcyl, sph, sign, bench, crate, cardboard, pot, card, pane, windowsRow, gable, vending, TU, C, rr, R, col, info } = K;
  const P = {}, WALLC = rgb('#c9c3b6'), EARTH = rgb('#a08858'), ASPH = rgb('#9a9a98'), ROCK = rgb('#8a8f93');
  const sideLen = (side, b) => (side === 's' || side === 'n' ? b.x1 - b.x0 : b.z1 - b.z0);
  const hutAt = (o, y0) => {
    const wm = o.wallMat || 'boards', tint = rgb(o.wall || '#b89a70'), h = y0 + (o.h || 2.6);
    bt(wm).box(o.x0, y0, o.z0, o.x1, h, o.z1, { tu: TU[wm], c: tint, skip: 'y-y+' }); col.box(o.x0, y0, o.z0, o.x1, h, o.z1);
    for (const side of ['n', 's', 'e', 'w']) if (!(o.door && o.door.side === side) && !(o.noWin || []).includes(side)) windowsRow(o, side, y0 + 1.0, { lit: o.lit });
    if (o.door) { const L = sideLen(o.door.side, o), cx = o.door.at * L; pane('door', o.door.side, o, cx - 0.45, cx + 0.45, y0 + 0.02, y0 + 1.9); }
    gable(o.x0, o.z0, o.x1, o.z1, h, { mat: o.roof || 'tin', ridge: o.ridge, over: o.over || 0.4, pitch: o.pitch || 0.32, tint: o.roofTint ? rgb(o.roofTint) : null, wallMat: wm, wallTint: tint });
    return h;
  };
  const slope = (k, x0, z0, x1, z1, axis, h0, h1, c) => {
    const q = axis === 'x' ? [[x0, h0, z1], [x1, h1, z1], [x1, h1, z0], [x0, h0, z0]] : [[x0, h0, z0], [x1, h0, z0], [x1, h1, z1], [x0, h1, z1]];
    bt(k).slab(q[0], q[1], q[2], q[3], 0.12, { tu: TU[k] || 1, c }); col.ramp(x0, z0, x1, z1, axis, h0, h1, 0.16);
  };
  const treeAt = (x, y, z, o = {}) => {
    const h = o.h || 6, r = o.r || 2.2, tr = o.trunk || 0.17, th = h - r * 1.1;
    cyl('bark', x, y, z, tr, th + r * 0.5, null, { rt: 0.62, seg: 9, sv: (th + r) / 1.2, su: 2 });
    const tint = o.tint || '#66b83e', n = o.cards || 60, cy = y + th + r * 0.55;
    for (let i = 0; i < n; i++) { const a = R() * 6.283, b = R() * 3.1416, rad = r * (0.55 + R() * 0.5); card(x + Math.sin(b) * Math.cos(a) * rad, cy + Math.cos(b) * rad * 0.85, z + Math.sin(b) * Math.sin(a) * rad, rr(0.9, 1.5) * (o.leaf || 1), rgb(tint, rr(0.8, 1.2))); }
  };
  const grassOn = (x0, z0, x1, z1, y, n) => { for (let i = 0; i < n; i++) { const s = rr(0.35, 0.8); card(rr(x0, x1), y + s * 0.42, rr(z0, z1), s, rgb('#8ad858', rr(0.85, 1.2)), null, 'blade'); } };
  const rail = (x0, z0, x1, z1, y, h = 0.95) => { // てすり（はしらと 2ほんの よこぼう）
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.6)), ax = x1 === x0 ? 'z' : 'x';
    for (let i = 0; i <= n; i++) { const t = i / n; cyl('metal', x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, 0.04, h, rgb('#3a6a48'), { seg: 6, col: false }); }
    for (const yy of [y + h - 0.03, y + h * 0.55]) hcyl('metal', (x0 + x1) / 2, yy, (z0 + z1) / 2, 0.025, L, ax, rgb('#3a6a48'), { seg: 6, col: false });
    col.box(Math.min(x0, x1) - 0.08, y, Math.min(z0, z1) - 0.08, Math.max(x0, x1) + 0.08, y + h, Math.max(z0, z1) + 0.08, { nocam: true });
  };

  // ---- じめん ----
  flat('grass', -112, -126, -70, -44, 0.004); flat('grass', -70, -46.5, -46, -44, 0.008);
  flat('grass', -56, -44, -46, -2.6, 0.012); flat('grass', -56, 2.6, -46, 44, 0.012);
  // ---- 5だんの だんだん ----
  const XK = [-56, -65, -74, -83, -92], HK = [1.2, 2.4, 3.6, 4.8, 6.0], ZK = [44, 44, 40, 34, 28];
  for (let i = 0; i < 5; i++) {
    const x1 = XK[i], h = HK[i], h0 = i ? HK[i - 1] : 0, zk = ZK[i];
    box('block', -112, h0 - 0.05, -zk, x1, h, zk, WALLC, { tu: 1.2 });
    flat('grass', -112, -zk, x1, zk, h + 0.006);
    // さかみち（アスファルト）
    slope('asphalt', x1, -2.6, x1 + 3.4, 2.6, 'x', h, h0, ASPH);
    const xr = i < 4 ? XK[i + 1] + 3.4 : -100; flat('asphalt', xr, -2.6, x1, 2.6, h + 0.012, ASPH);
    // いしだん（z 19〜21.5）
    for (let s = 0; s < 3; s++) box('stone', x1 + 0.8 * s, h0, 19, x1 + 0.8 * (s + 1), h - 0.4 * s, 21.5, rgb('#b8b0a0'));
    grassOn(-110, -zk + 1, x1 - 1, zk - 1, h, 50);
  }
  // さかの したの みち（まちの みちの つづき）と いきどまりの てすり
  flat('asphalt', -56, -2.6, -44, 2.6, 0.013, ASPH);
  cyl('bark', -47, 0, 4.2, 0.07, 2.0, C.woodDark, { seg: 6 }); sign('にしの おか →', [[-46.1, 1.55, 4.25], [-47.9, 1.55, 4.25], [-47.9, 1.95, 4.25], [-46.1, 1.95, 4.25]], { bg: '#fff6dc', fg: '#2b3a6a', w: 256, h: 56, two: true });
  P.ishidan = { x: -53.2, y: 0.02, z: 20.2 }; P.sakaTop = { x: -97, y: 6.0, z: 0 };

  // ---- 1だんめ：ごみすてば・じはんき・いえA と いけがき ----
  vending(-50.6, -6.0, 'e', '#d8403a'); P.jihanki = { x: -49.6, y: 0.02, z: -6.0 };
  // ごみすてば（あみと だんボール）
  box('plain', -55.2, 0.02, 4.2, -52.6, 0.04, 6.4, rgb('#4a7a5a')); cardboard(-54.4, 5.0, 0.04, 0.6, 0.45, 0.4); cardboard(-53.4, 5.6, 0.04, 0.5, 0.4, 0.3); crate(-53.0, 4.7, 0.04, rgb('#e8d858'));
  cyl('bark', -52.4, 0, 6.8, 0.05, 1.3, C.woodDark, { seg: 6 }); sign('ごみは あさ 8じまで', [[-53.1, 0.95, 6.85], [-51.7, 0.95, 6.85], [-51.7, 1.3, 6.85], [-53.1, 1.3, 6.85]], { bg: '#ffffff', fg: '#3a3a3a', w: 256, h: 64, two: true });
  P.gomi = { x: -53.6, y: 0.02, z: 7.8 };
  hutAt({ x0: -64, x1: -58, z0: 9, z1: 15, door: { side: 'e', at: 0.5 }, wall: '#e8e0d0', wallMat: 'stucco', roof: 'kawara', roofTint: '#5a6a8a', ridge: 'z' }, 1.2);
  box('hedge', -64, 1.2, 16.4, -60.4, 2.2, 17.0); box('hedge', -59.7, 1.2, 16.4, -56.3, 2.2, 17.0); // いけがき（まんなかに ぬけあな）
  P.nukeana = { x: -60.05, y: 1.2, z: 17.9 }; P.nukeanaIn = { x: -60.05, y: 1.22, z: 15.6 };
  pot(-57.6, 10.0, 1.2, '#f08090'); pot(-57.6, 11.0, 1.2, '#ffd040'); treeAt(-60, 1.2, -12, { h: 6.5, r: 2.4 }); treeAt(-58.5, 1.2, 34, { h: 5.5, r: 2.0, tint: '#5fbf40' });

  // ---- 2だんめ：いえB・おばあちゃんの いえD と せんたくもの ----
  hutAt({ x0: -73, x1: -67, z0: -20, z1: -13, door: { side: 'e', at: 0.5 }, wall: '#d8c8a8', roof: 'kawara', ridge: 'z' }, 2.4);
  hutAt({ x0: -73, x1: -68, z0: 24, z1: 30, door: { side: 'n', at: 0.5 }, wall: '#f0e4d0', wallMat: 'stucco', roof: 'tin', roofTint: '#7a4a3a', ridge: 'x' }, 2.4);
  // せんたくもの（ものほしざお）
  cyl('metal', -67.2, 2.4, 20.5, 0.04, 1.9, rgb('#9aa0a8'), { seg: 6, col: false }); cyl('metal', -67.2, 2.4, 23.2, 0.04, 1.9, rgb('#9aa0a8'), { seg: 6, col: false }); hcyl('metal', -67.2, 4.25, 21.85, 0.02, 2.7, 'z', rgb('#9aa0a8'), { seg: 6, col: false });
  for (const [z, c, w] of [[20.9, '#ffffff', 0.5], [21.6, '#88b8f0', 0.6], [22.4, '#f0c0d0', 0.5], [23.0, '#e8e8c0', 0.4]]) bt('cloth').box(-67.24, 3.3, z - w / 2, -67.16, 4.22, z + w / 2, { c: rgb(c) });
  P.sentaku = { x: -66.0, y: 2.4, z: 21.9 }; P.okaobaa = { x: -70.0, y: 2.4, z: 22.6, yaw: 0 }; P.okaobaaHome = { x: -65.6, y: 2.92, z: 27, yaw: -Math.PI / 2 }; // ベンチに すわる
  pot(-69.0, 23.3, 2.4, '#f04060'); pot(-71.5, 23.3, 2.4, '#ffd040'); pot(-72.5, 23.3, 2.4, '#f08090'); bench(-65.6, 27, 'z', 2.4);
  box('plain', -70.9, 2.4, 22.0, -70.5, 2.42, 22.4, rgb('#e8e8e8')); P.momoSara = { x: -70.7, y: 2.4, z: 22.2 };
  treeAt(-70, 2.4, -38, { h: 6, r: 2.2 });

  // ---- 3だんめ：いえC・あきちと どかん ----
  hutAt({ x0: -82, x1: -76, z0: 8, z1: 14, door: { side: 'e', at: 0.5 }, wall: '#f0e8e0', wallMat: 'stucco', roof: 'slate', roofTint: '#8a4a3a', ridge: 'z' }, 3.6);
  flat('dirt', -82.8, 22, -74.6, 36, 3.612, EARTH); grassOn(-82.4, 22.5, -75, 35.5, 3.6, 70);
  hcyl('concrete', -78.6, 4.25, 26.5, 0.65, 2.6, 'x', rgb('#c8c4bc'), { seg: 14 }); hcyl('concrete', -78.6, 4.25, 29.2, 0.65, 2.6, 'x', rgb('#c8c4bc'), { seg: 14 });
  col.box(-79.9, 3.6, 25.85, -77.3, 4.9, 29.85);
  P.dokan = { x: -78.6, y: 3.6, z: 24.9 }; P.akichi = { x: -79.0, y: 3.6, z: 33 };
  cyl('bark', -75.6, 3.6, 22.4, 0.05, 1.4, C.woodDark, { seg: 6 }); sign('あきち', [[-76.3, 4.5, 22.45], [-74.9, 4.5, 22.45], [-74.9, 4.85, 22.45], [-76.3, 4.85, 22.45]], { bg: '#fff6dc', fg: '#2b3a6a', w: 256, h: 64, two: true });
  treeAt(-80, 3.6, -30, { h: 7, r: 2.6, tint: '#5fbf40' });

  // ---- 4だんめ：こうえん（すべりだい・すいどう・すなば） ----
  flat('sand', -92, -26, -87, -22, 4.806); // すなば
  bench(-89, -28.5, 'x', 4.8); bench(-89.5, -8.6, 'x', 4.8);
  // すべりだい：かいだん 3だん＋おどりば＋すべる さか
  for (let s = 0; s < 3; s++) box('metal', -91.6 + 0.5 * s, 4.8, -20.3, -91.1 + 0.5 * s, 5.3 + 0.5 * s, -18.3, rgb('#e8e0d8'));
  box('metal', -90.1, 4.8, -20.3, -88.8, 6.3, -18.3, rgb('#e8e0d8')); slope('metal', -88.8, -20.0, -84.4, -18.6, 'x', 6.3, 4.85, rgb('#f0b040'));
  for (const z of [-20.1, -18.5]) hcyl('metal', -86.6, 5.9, z, 0.025, 4.4, 'x', rgb('#f0b040'), { seg: 6, col: false });
  P.suberidai = { x: -89.4, y: 6.3, z: -19.3 }; P.suberidaiEnd = { x: -83.9, y: 4.82, z: -19.3 };
  // すいどう
  cyl('concrete', -90.6, 4.8, -13, 0.3, 0.7, rgb('#c8c4bc'), { seg: 10 }); cyl('metal', -90.6, 5.5, -13, 0.03, 0.3, rgb('#9aa0a8'), { seg: 6, col: false }); hcyl('metal', -90.45, 5.78, -13, 0.03, 0.3, 'x', rgb('#9aa0a8'), { seg: 6, col: false });
  P.suido = { x: -89.8, y: 4.8, z: -13 };
  treeAt(-94, 4.8, -30.8, { h: 7, r: 2.6 }); treeAt(-88, 4.8, -31, { h: 6, r: 2.2, tint: '#6fc050' });
  P.parkTree = { x: -93.3, y: 4.8, z: -30.3 };
  cyl('bark', -86.6, 4.8, -9, 0.05, 1.4, C.woodDark, { seg: 6 }); sign('おかの こうえん', [[-87.4, 5.7, -8.95], [-85.8, 5.7, -8.95], [-85.8, 6.05, -8.95], [-87.4, 6.05, -8.95]], { bg: '#ffffff', fg: '#2b3a6a', w: 256, h: 64, two: true });
  P.gakuseiBench = { x: -89.5, y: 5.32, z: -8.6, yaw: Math.PI };

  // ---- 5だんめ：ゆうひの おか ----
  flat('pave', -110, -10, -97, 10, 6.008);
  rail(-110, -10, -110, 10, 6.0); rail(-110, -10, -104, -10, 6.0); rail(-110, 10, -104, 10, 6.0);
  bench(-106, -3, 'z', 6.0); bench(-106, 3, 'z', 6.0);
  // ぼうえんきょう
  cyl('metal', -108.4, 6.0, 0, 0.06, 1.1, rgb('#4a4a50'), { seg: 8 }); hcyl('metal', -108.6, 7.15, 0, 0.09, 0.5, 'x', rgb('#c8a040'), { seg: 8, col: false });
  cyl('bark', -103, 6.0, 6.5, 0.07, 2.3, C.woodDark, { seg: 6 }); sign('ゆうひの おか', [[-102, 7.8, 6.55], [-104, 7.8, 6.55], [-104, 8.2, 6.55], [-102, 8.2, 6.55]], { bg: '#fff6dc', fg: '#8a3a2a', w: 256, h: 56, two: true });
  // ねこいし（おおきな いし）
  box('stone', -101.2, 6.0, 12.6, -98.8, 6.7, 14.4, ROCK); sph('stone', -100, 6.7, 13.5, 1.3, 0.5, 1.0, ROCK); col.dome(-100, 6.7, 13.5, 1.3, 0.5, 1.0);
  P.yuhi = { x: -107, y: 6.0, z: 0 }; P.gakuseiYuhi = { x: -108.6, y: 6.0, z: -2.2, yaw: -1.57 };
  treeAt(-106, 6.0, -18, { h: 7.5, r: 2.8, tint: '#5fbf40' }); treeAt(-105, 6.0, 20, { h: 6.5, r: 2.4 }); treeAt(-96, 6.0, 24, { h: 5.5, r: 2.0 });
  // かどの はら（けしきだけ）
  for (const [x, z] of [[-90, -70], [-100, -95], [-80, -110], [-105, -60]]) treeAt(x, 0, z, { h: rr(6, 8), r: rr(2.2, 3) });

  // ---- みえない かべ ----
  col.box(-114, -4, -46, -112, 40, 46, { nocam: true }); col.box(-114, -4, -46, -46, 40, -44, { nocam: true }); col.box(-114, -4, 44, -46, 40, 46, { nocam: true });

  Object.assign(info.points, P);
  return {
    spots: [
      { id: 'yuhi', name: 'ゆうひの おかの てすり', x: -108.5, y: 6.0, z: 0, r: 1.6 }, { id: 'dokanTop', name: 'どかんの うえ', x: -78.6, y: 4.9, z: 27.9, r: 1.0 },
      { id: 'slideTop', name: 'すべりだいの てっぺん', x: -89.4, y: 6.3, z: -19.3, r: 0.9 }, { id: 'okaRock', name: 'ねこいしの うえ', x: -100, y: 6.7, z: 13.5, r: 1.0 },
    ],
    zones: [
      { id: 'w_yuhi', name: 'ゆうひの おか', x0: -112, z0: -11, x1: -96, z1: 15 }, { id: 'w_park', name: 'おかの こうえん', x0: -97, z0: -33, x1: -83, z1: -7 },
      { id: 'w_akichi', name: 'あきち', x0: -83, z0: 21.5, x1: -74, z1: 37 }, { id: 'w_saka', name: 'にしの さかみち', x0: -100, z0: -2.8, x1: -46, z1: 2.8 },
      { id: 'w_oka', name: 'にしの おか', x0: -112, z0: -46, x1: -46, z1: 46 },
    ],
  };
}
