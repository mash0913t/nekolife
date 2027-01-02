// 猫の体の設計図（立ち姿・+Z向き・足裏が y=0・単位はメートル）
// 骨の番号、関節の位置、肌を作る部品。three.js に依存しない。
import { ell, cap, buildSurface } from './sdfmesh.js';

export const B = {
  hips: 0, spine: 1, chest: 2, neck: 3, head: 4,
  uaL: 5, faL: 6, fpL: 7, uaR: 8, faR: 9, fpR: 10,
  thL: 11, shL: 12, mtL: 13, hpL: 14, thR: 15, shR: 16, mtR: 17, hpR: 18,
  tail: 19,
};
export const TAIL_N = 8;
export const TAIL_SEG = 0.033;
export const BONE_COUNT = B.tail + TAIL_N;

// 体型（fat: 0 がふつう、マイナスは細い、プラスは太い）
export const BODIES = {
  slim: { name: 'ほっそり', fat: -0.7 },
  normal: { name: 'ふつう', fat: 0 },
  chubby: { name: 'ぽっちゃり', fat: 0.75 },
  round: { name: 'まんまる', fat: 1.4 },
};
// オスは ほお・首・足が がっしり、メスは ほっそり（オス／メス の ちがい）
export const SEXES = { m: { name: 'オス', g: 1 }, f: { name: 'メス', g: -1 } };
export const fatOf = (body) => (BODIES[body] || BODIES.normal).fat;

// 頭の中心。顔（目・鼻・口）はここを基準に描く
export const HC = [0, 0.318, 0.2];

// s = +1 が猫の左、-1 が右
const _j = {};
export function jointsOf(body, sex = 'm') {
  const key = body + sex; if (_j[key]) return _j[key];
  const f = Math.max(0, fatOf(body)), n = Math.max(0, -fatOf(body));
  const g = (SEXES[sex] || SEXES.m).g;
  const fx = 0.041 + 0.013 * f - 0.004 * n + 0.0015 * g, rx = 0.047 + 0.019 * f - 0.004 * n;
  return (_j[key] = {
    g, fat: f, thin: n, fx, rx,
    hips: [0, 0.205, -0.095], spine: [0, 0.2, -0.005], chest: [0, 0.205, 0.085],
    neck: [0, 0.232, 0.128], head: [0, 0.268, 0.168],
    sh: (s) => [s * (fx + 0.001), 0.185, 0.122], el: (s) => [s * (fx + 0.002), 0.112, 0.084], wr: (s) => [s * fx, 0.03, 0.102],
    hp: (s) => [s * (rx - 0.004), 0.19, -0.108], kn: (s) => [s * (rx + 0.002), 0.115, -0.052], hk: (s) => [s * rx, 0.062, -0.132], hpaw: (s) => [s * rx, 0.016, -0.108],
    fpg: (s) => [s * fx, 0, 0.118], hpg: (s) => [s * rx, 0, -0.092],
    tail0: [0, 0.215, -0.152],
  });
}

export function restJoints(body, sex) {
  const J = jointsOf(body, sex), r = new Array(BONE_COUNT);
  r[B.hips] = J.hips; r[B.spine] = J.spine; r[B.chest] = J.chest; r[B.neck] = J.neck; r[B.head] = J.head;
  r[B.uaL] = J.sh(1); r[B.faL] = J.el(1); r[B.fpL] = J.wr(1);
  r[B.uaR] = J.sh(-1); r[B.faR] = J.el(-1); r[B.fpR] = J.wr(-1);
  r[B.thL] = J.hp(1); r[B.shL] = J.kn(1); r[B.mtL] = J.hk(1); r[B.hpL] = J.hpaw(1);
  r[B.thR] = J.hp(-1); r[B.shR] = J.kn(-1); r[B.mtR] = J.hk(-1); r[B.hpR] = J.hpaw(-1);
  for (let i = 0; i < TAIL_N; i++) r[B.tail + i] = [0, J.tail0[1], J.tail0[2] - i * TAIL_SEG];
  return r;
}

export function catPrims(body, sex) {
  const J = jointsOf(body, sex), g = J.g, f = J.fat, n = J.thin, P = [];
  const kb = 0.022, kl = 0.012, kh = 0.014;
  // 胴
  P.push(ell([0, 0.194 - 0.006 * f, 0.078], [0.06 + 0.028 * f - 0.008 * n + 0.0065 * g, 0.068 + 0.014 * f - 0.007 * n, 0.082 + 0.006 * f], B.chest, kb));
  P.push(ell([0, 0.19 - 0.014 * f, -0.008], [0.063 + 0.043 * f - 0.013 * n - 0.003 * (g < 0 ? 1 : 0), 0.066 + 0.03 * f - 0.012 * n, 0.086 + 0.008 * f], B.spine, kb));
  P.push(ell([0, 0.195 - 0.007 * f, -0.09], [0.061 + 0.034 * f - 0.009 * n, 0.066 + 0.021 * f - 0.007 * n, 0.066 + 0.012 * f], B.hips, kb));
  // 首・胸の毛
  P.push(cap([0, 0.22, 0.115], [0, 0.272, 0.17], 0.049 + 0.016 * f - 0.005 * n + 0.008 * g, 0.049 + 0.006 * g + 0.008 * f, B.neck, kb));
  P.push(Object.assign(ell([0, 0.214, 0.134], [0.044 + 0.008 * f - 0.006 * n, 0.042, 0.036 + 0.004 * f], B.chest, kb), { w: 0.8 }));
  // 頭
  P.push(ell(HC, [0.082 + 0.004 * f - 0.004 * n + 0.001 * g, 0.07, 0.072], B.head, kh));
  for (const s of [1, -1]) {
    P.push(ell([s * (0.041 + 0.006 * f - 0.002 * n), 0.299 - 0.003 * f, 0.22], [0.039 + 0.006 * f - 0.003 * n + 0.007 * g, 0.034 + 0.005 * f + 0.0035 * g, 0.042], B.head, kh));
    P.push(ell([s * (0.052 + 0.008 * f), 0.29 - 0.004 * f, 0.198], [0.031 + 0.006 * f + 0.0075 * g, 0.029 + 0.005 * f + 0.0045 * g, 0.036], B.head, kh));
  }
  P.push(ell([0, 0.295, 0.262], [0.0265 + 0.0018 * g, 0.0172 + 0.001 * g, 0.02], B.head, 0.012));
  for (const s of [1, -1]) P.push(ell([s * 0.011, 0.2945, 0.271], [0.0135, 0.0115, 0.0115], B.head, 0.008));
  P.push(ell([0, 0.304, 0.281], [0.008, 0.0052, 0.006], B.head, 0.006));
  P.push(ell([0, 0.281, 0.262], [0.015, 0.011, 0.016], B.head, 0.012));
  for (const s of [1, -1]) {
    const ua = s > 0 ? B.uaL : B.uaR, fa = s > 0 ? B.faL : B.faR, fp = s > 0 ? B.fpL : B.fpR;
    const th = s > 0 ? B.thL : B.thR, sh = s > 0 ? B.shL : B.shR, mt = s > 0 ? B.mtL : B.mtR, hp = s > 0 ? B.hpL : B.hpR;
    const t = 0.985 + 0.1 * f - 0.14 * n + 0.085 * g;
    // 前足
    P.push(Object.assign(ell([s * (J.fx + 0.005), 0.18, 0.108], [0.026 * t, 0.05, 0.04], ua, kb), { w: 0.7 }));
    P.push(cap(J.sh(s), J.el(s), 0.028 * t, 0.024 * t, ua, kl));
    P.push(cap(J.el(s), J.wr(s), 0.0235 * t, 0.0195 * t, fa, kl));
    P.push(ell([s * J.fx, 0.0165, 0.119], [0.0225 * t, 0.0168, 0.0275], fp, kl));
    // 後ろ足
    P.push(Object.assign(ell([s * (J.rx - 0.001), 0.162, -0.085], [0.034 * t, 0.06, 0.052], th, kb), { w: 0.7 }));
    P.push(cap(J.hp(s), J.kn(s), 0.035 * t, 0.026 * t, th, kl));
    P.push(cap(J.kn(s), J.hk(s), 0.026 * t, 0.019 * t, sh, kl));
    P.push(cap(J.hk(s), J.hpaw(s), 0.018 * t, 0.0175 * t, mt, kl));
    P.push(ell([s * J.rx, 0.0155, -0.09], [0.0212 * t, 0.0158, 0.03], hp, kl));
  }
  // しっぽ（まんなかから先が ふっくら）
  const tr = [0.019, 0.0195, 0.0205, 0.0215, 0.0225, 0.023, 0.0228, 0.021, 0.0165];
  for (let i = 0; i < TAIL_N; i++) {
    const z0 = J.tail0[2] - i * TAIL_SEG, k = 1 + 0.08 * f - 0.12 * n + 0.03 * g;
    P.push(cap([0, J.tail0[1], z0], [0, J.tail0[1], z0 - TAIL_SEG], tr[i] * k, tr[i + 1] * k, B.tail + i, kl));
  }
  return P;
}

export function buildCatSurface(cell = 0.004, body = 'normal', sex = 'm', fn = null) {
  const P = catPrims(body, sex);
  return buildSurface(fn ? fn(P) : P, { cell, sigma: 0.011, bones: BONE_COUNT });
}
