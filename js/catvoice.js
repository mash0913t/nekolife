// ねこの こえ：声帯の ふるえ（倍音）を、のどと 口の かたち（共鳴）で いろづけて つくる
// ほんものの ねこと おなじ じゅんばんで：口を とじて「ン」→ ひらいて「ニャ」→ すぼめて「ォ」
export const RATE = 32000;
const TAU = Math.PI * 2, TN = 4096, TAB = new Float32Array(TN + 1);
for (let i = 0; i <= TN; i++) TAB[i] = Math.sin((i / TN) * TAU);

// 口の かたち：[ 共鳴の たかさHz, つよさ, はば ] ×4（おとなの ねこ）
const V = {
  M: [[430, 1, 130], [1750, 0.10, 380], [3500, 0.05, 600], [6200, 0.015, 900]],
  I: [[620, 1, 170], [2900, 0.62, 330], [4300, 0.34, 520], [7200, 0.12, 900]],
  E: [[900, 1, 210], [2550, 0.72, 340], [4350, 0.36, 560], [7200, 0.13, 900]],
  A: [[1320, 1, 280], [2350, 0.80, 360], [4500, 0.36, 620], [7400, 0.14, 1000]],
  O: [[880, 1, 220], [1480, 0.62, 300], [4000, 0.15, 620], [6900, 0.05, 1000]],
  U: [[600, 1, 170], [1250, 0.34, 280], [3700, 0.08, 620], [6600, 0.03, 1000]],
};
// なきかた。d: ながさ(秒)、f: たかさの うごき（1 = その ねこの たかさ）、v: 口、a: おおきさ、
// br: いき、ro: ガラガラ、tr: のどを ころがす はやさHz と おわり、vb: ゆれ
export const CALLS = {
  nya:   { d: 0.42, f: [[0, 0.80], [0.28, 1.12], [0.6, 1.05], [1, 0.72]], v: [[0, 'M'], [0.13, 'I'], [0.36, 'A'], [0.72, 'A'], [1, 'O']], a: [[0, 0], [0.10, 0.45], [0.32, 1], [0.62, 0.8], [1, 0]] },
  nya2:  { d: 0.34, f: [[0, 0.95], [0.22, 1.18], [1, 0.84]], v: [[0, 'M'], [0.10, 'I'], [0.4, 'E'], [0.8, 'A'], [1, 'A']], a: [[0, 0], [0.12, 0.6], [0.35, 1], [0.7, 0.6], [1, 0]] },
  mya:   { d: 0.50, f: [[0, 0.98], [0.2, 1.2], [0.55, 1.14], [1, 0.88]], v: [[0, 'M'], [0.16, 'I'], [0.45, 'I'], [0.68, 'E'], [1, 'E']], a: [[0, 0], [0.14, 0.55], [0.4, 1], [0.7, 0.65], [1, 0]], br: 0.05 },
  nyaan: { d: 0.86, f: [[0, 0.78], [0.18, 1.06], [0.42, 1.14], [0.72, 0.98], [1, 0.74]], v: [[0, 'M'], [0.09, 'I'], [0.26, 'A'], [0.62, 'A'], [0.84, 'O'], [1, 'M']], a: [[0, 0], [0.08, 0.4], [0.28, 1], [0.6, 0.85], [0.84, 0.4], [1, 0]], vb: 0.012 },
  naao:  { d: 0.98, f: [[0, 0.84], [0.2, 0.98], [0.5, 1.02], [0.8, 0.86], [1, 0.70]], v: [[0, 'M'], [0.1, 'E'], [0.28, 'A'], [0.6, 'O'], [0.9, 'U'], [1, 'U']], a: [[0, 0], [0.1, 0.5], [0.3, 1], [0.65, 0.8], [1, 0]], vb: 0.014 },
  ask:   { d: 0.48, f: [[0, 0.82], [0.35, 0.92], [0.75, 1.24], [1, 1.36]], v: [[0, 'M'], [0.2, 'I'], [0.55, 'E'], [1, 'A']], a: [[0, 0], [0.18, 0.6], [0.55, 1], [0.85, 0.6], [1, 0]] },
  amae:  { d: 1.02, f: [[0, 1.0], [0.14, 1.22], [0.34, 1.12], [0.6, 1.24], [0.82, 1.08], [1, 0.92]], v: [[0, 'M'], [0.1, 'I'], [0.4, 'I'], [0.62, 'E'], [0.85, 'A'], [1, 'M']], a: [[0, 0], [0.12, 0.5], [0.3, 0.8], [0.62, 1], [0.86, 0.4], [1, 0]], vb: 0.02, br: 0.06 },
  mew:   { d: 0.40, f: [[0, 1.0], [0.25, 1.22], [0.6, 1.16], [1, 0.94]], v: [[0, 'I'], [0.5, 'I'], [1, 'E']], a: [[0, 0], [0.12, 0.7], [0.4, 1], [0.75, 0.6], [1, 0]], br: 0.05 },
  kuru:  { d: 0.40, f: [[0, 0.52], [0.5, 0.68], [0.85, 0.92], [1, 0.96]], v: [[0, 'M'], [0.6, 'U'], [0.85, 'E'], [1, 'M']], a: [[0, 0], [0.12, 0.8], [0.7, 1], [1, 0]], tr: [27, 0.86] },
  kurunya: { d: 0.78, f: [[0, 0.52], [0.3, 0.70], [0.42, 0.98], [0.62, 1.16], [1, 0.82]], v: [[0, 'M'], [0.36, 'M'], [0.46, 'I'], [0.66, 'A'], [1, 'O']], a: [[0, 0], [0.07, 0.6], [0.34, 0.6], [0.6, 1], [0.8, 0.6], [1, 0]], tr: [27, 0.4] },
  nn:    { d: 0.30, f: [[0, 0.72], [0.4, 0.88], [1, 0.66]], v: [[0, 'M'], [1, 'M']], a: [[0, 0], [0.2, 0.9], [0.55, 0.8], [1, 0]] },
  kasu:  { d: 0.46, f: [[0, 0.9], [0.4, 1.12], [1, 0.8]], v: [[0, 'I'], [0.4, 'A'], [1, 'O']], a: [[0, 0], [0.15, 0.4], [0.4, 0.5], [0.62, 0.25], [1, 0]], br: 0.42 },
  yowl:  { d: 1.35, f: [[0, 0.70], [0.25, 0.92], [0.5, 1.12], [0.78, 1.0], [1, 0.64]], v: [[0, 'U'], [0.2, 'O'], [0.48, 'A'], [0.78, 'O'], [1, 'U']], a: [[0, 0], [0.15, 0.6], [0.45, 1], [0.8, 0.8], [1, 0]], ro: 0.45, vb: 0.022, br: 0.06 },
  growl: { d: 1.05, f: [[0, 0.24], [0.4, 0.30], [0.7, 0.27], [1, 0.22]], v: [[0, 'M'], [0.35, 'U'], [0.7, 'O'], [1, 'M']], a: [[0, 0], [0.2, 0.8], [0.6, 1], [1, 0]], ro: 0.8, br: 0.10, vb: 0.03 },
  gya:   { d: 0.24, f: [[0, 1.05], [0.2, 1.55], [0.55, 1.35], [1, 0.9]], v: [[0, 'E'], [0.3, 'A'], [1, 'A']], a: [[0, 0], [0.06, 1], [0.5, 0.8], [1, 0]], ro: 0.5, br: 0.14 },
};
// こえの たち。p: たかさ、s: のどの ちいささ（おおきいほど かわいい）、br: いき、ro: ガラガラ、
// short / long: その ねこが よく つかう なきかた
export const STYLES = {
  suzu:   { name: 'すずの こえ', p: 1.0, s: 1.10, br: 0.02, ro: 0, short: ['nya', 'nya2', 'mya', 'ask'], long: ['nyaan', 'mya', 'nyaan', 'kurunya'] },
  amae:   { name: 'あまえんぼう', p: 1.10, s: 1.17, br: 0.05, ro: 0, short: ['mya', 'ask', 'nn', 'mew'], long: ['amae', 'amae', 'kurunya', 'nyaan'] },
  koneko: { name: 'こねこ', p: 1.42, s: 1.34, br: 0.05, ro: 0, short: ['mew', 'mew', 'mya', 'nya2'], long: ['amae', 'mya', 'mew'] },
  kuru:   { name: 'くるくる', p: 0.98, s: 1.09, br: 0.03, ro: 0, short: ['kuru', 'kurunya', 'nya', 'kuru'], long: ['kurunya', 'kurunya', 'nyaan'] },
  kasure: { name: 'かすれごえ', p: 0.94, s: 1.05, br: 0.22, ro: 0.14, short: ['kasu', 'nya', 'kasu', 'nya2'], long: ['nyaan', 'kasu', 'naao'] },
  hikui:  { name: 'どっしり', p: 0.70, s: 0.93, br: 0.03, ro: 0.12, short: ['nya', 'nn', 'nya2'], long: ['naao', 'naao', 'nyaan'] },
  oldie:  { name: 'おとしより', p: 0.80, s: 0.98, br: 0.12, ro: 0.26, short: ['nn', 'nya', 'kasu'], long: ['naao', 'nyaan'] },
  siam:   { name: 'おしゃべり', p: 0.92, s: 1.04, br: 0.03, ro: 0.08, short: ['nya', 'ask', 'nya2'], long: ['naao', 'naao', 'amae'] },
};
export const PICK = Object.fromEntries(['suzu', 'amae', 'koneko', 'kuru', 'kasure', 'hikui'].map((k) => [k, STYLES[k]]));

const at = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i], k = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); return [a[1], b[1], k * k * (3 - 2 * k)]; };
const num = (P, x) => { const [a, b, k] = at(P, x); return a + (b - a) * k; };

// ゆっくり ゆれる らんすう
class Drift { constructor(r, every) { this.r = r; this.n = every; this.i = 0; this.a = 0; this.b = r() * 2 - 1; } next() { if (this.i++ >= this.n) { this.i = 1; this.a = this.b; this.b = this.r() * 2 - 1; } const k = this.i / this.n; return this.a + (this.b - this.a) * k * k * (3 - 2 * k); } }

// おとを ひとつ つくる。戻り値は Float32Array（RATE Hz）
export function voice(call, o = {}) {
  const C = CALLS[call] || CALLS.nya, S = STYLES[o.style] || STYLES.suzu, R = o.rnd || Math.random;
  const f0 = 590 * (o.pitch ?? S.p) * (1 + (R() - 0.5) * 0.07), dur = C.d * (o.len || 1) * (0.92 + R() * 0.18), size = S.s * (o.size || 1) * (1 + (R() - 0.5) * 0.04);
  const n = Math.floor(dur * RATE), tail = Math.floor(0.12 * RATE), out = new Float32Array(n + tail);
  const HOP = 64, br = Math.min(0.6, (C.br || 0) + S.br), ro = Math.min(1, (C.ro || 0) + S.ro), K = 40;
  const amp = new Float32Array(K + 1), stp = new Float32Array(K + 1), off = new Float32Array(K + 1), sub = new Float32Array(K + 1), sst = new Float32Array(K + 1);
  for (let k = 1; k <= K; k++) off[k] = k * k * 0.021 + (k > 6 ? R() * 0.12 : 0);   // 声帯の とじる おとを すこし なまらせる
  const jit = new Drift(R, 5), slow = new Drift(R, 60), shim = new Drift(R, 7), vbp = R() * TAU, bend = 1 + (R() - 0.5) * 0.10;
  let ph = R(), trp = 0; const bq = [0, 1, 2].map(() => ({ x1: 0, x2: 0, y1: 0, y2: 0, b: 0, a1: 0, a2: 0, g: 0 })), g = [];
  for (let s = 0; s < n; s += HOP) {
    const x = s / n, t = s / RATE, len = Math.min(HOP, n - s);
    const [va, vb, k] = at(C.v, x), A = V[va], B = V[vb];
    for (let i = 0; i < 4; i++) g[i] = [(A[i][0] + (B[i][0] - A[i][0]) * k) * size, A[i][1] + (B[i][1] - A[i][1]) * k, A[i][2] + (B[i][2] - A[i][2]) * k];
    const vib = (C.vb || 0.005) * Math.sin(TAU * 6.1 * t + vbp) * Math.min(1, x * 2.2);
    const f = f0 * num(C.f, x) * (1 + (bend - 1) * x) * (1 + vib + jit.next() * (0.004 + 0.02 * ro) + slow.next() * 0.012);
    const env = num(C.a, x) * (1 + shim.next() * (0.05 + 0.18 * ro)), rgh = ro * Math.min(1, env * 1.2);
    for (let i = 0; i < 3; i++) { const w = TAU * Math.min(0.45, g[i][0] / RATE), q = g[i][0] / (g[i][2] * 1.7), al = Math.sin(w) / (2 * q), a0 = 1 + al, z = bq[i]; z.b = al / a0; z.a1 = (-2 * Math.cos(w)) / a0; z.a2 = (1 - al) / a0; z.g = g[i][1]; }
    const spec = (F) => {
      if (F > 14500) return 0; let v = 0.012;
      for (let i = 0; i < 4; i++) { const d = (F - g[i][0]) / (g[i][2] * 0.62); v += g[i][1] / Math.sqrt(1 + d * d); }
      return v * Math.pow(1 + F / 1500, -0.75);
    };
    for (let k = 1; k <= K; k++) { stp[k] = (env * spec(f * k) * (1 - 0.35 * rgh) - amp[k]) / len; sst[k] = (rgh * 0.62 * env * spec(f * (k - 0.5)) - sub[k]) / len; }
    const [trf, tre] = C.tr || [0, 0], trOn = trf ? Math.min(1, Math.max(0, (tre - x) * 9)) : 0;
    const kmax = Math.min(K, Math.ceil(14500 / f));
    for (let j = 0; j < len; j++) {
      ph += f / RATE; if (ph >= 4096) ph -= 4096;
      let y = 0;
      for (let k = 1; k <= kmax; k++) {
        amp[k] += stp[k]; let q = ph * k + off[k]; q -= Math.floor(q); y += amp[k] * TAB[(q * TN) | 0];
        if (ro) { sub[k] += sst[k]; let u = ph * (k - 0.5) + off[k]; u -= Math.floor(u); y += sub[k] * TAB[(u * TN) | 0]; }
      }
      // いき：声帯が ひらく たびに もれる
      const w = (R() * 2 - 1) * (0.55 + 0.45 * TAB[((ph - Math.floor(ph)) * TN) | 0]); let nz = 0;
      for (let i = 0; i < 3; i++) { const z = bq[i], v = z.b * (w - z.x2) - z.a1 * z.y1 - z.a2 * z.y2; z.x2 = z.x1; z.x1 = w; z.y2 = z.y1; z.y1 = v; nz += v * z.g; }
      y = y * (1 - br) + nz * env * (0.03 + br) * 7;
      if (trOn) { trp += trf / RATE; const p = trp - Math.floor(trp), m = p < 0.55 ? 1 : 0.12 + 0.88 * Math.abs((p - 0.775) / 0.225); y *= 1 - trOn * (1 - m); }
      out[s + j] = y;
    }
    for (let k = kmax + 1; k <= K; k++) { amp[k] = 0; sub[k] = 0; }
  }
  return finish(out, 0.26, n);
}

// ならして、まわりの かべの ひびきを すこし たす
function finish(out, target, n) {
  let dc = 0, e = 0; for (let i = 0; i < out.length; i++) { const y = out[i]; dc += (y - dc) * 0.012; out[i] = y - dc; }
  let peakE = 1e-9; const W = 1600; for (let i = 0; i < n; i++) { e += out[i] * out[i]; if (i >= W) e -= out[i - W] * out[i - W]; if (e > peakE) peakE = e; }
  const gain = target / Math.sqrt(peakE / W);
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * gain * 1.05);
  for (const [d, a] of [[347, 0.10], [733, 0.075], [1201, 0.055], [1913, 0.035]]) for (let i = out.length - 1; i >= d; i--) out[i] += out[i - d] * a;
  const F = 700; for (let i = 0; i < F; i++) out[out.length - 1 - i] *= i / F;
  return out;
}

// ゴロゴロ：いきを すう・はく たびに ちいさな ふるえが つづく
export function purrWave(dur = 1.6, o = {}) {
  const R = o.rnd || Math.random, n = Math.floor(dur * RATE), out = new Float32Array(n + 3200), big = o.size || 1;
  let t = 0.02, inn = R() < 0.5, left = 0.5 + R() * 0.2, seg = left;
  while (t < dur - 0.05) {
    const u = 1 - left / seg, e = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0.02, u))), 0.5) * (inn ? 0.8 : 1) * (0.86 + R() * 0.28), i0 = Math.floor(t * RATE), L = 1500;
    const f1 = (inn ? 205 : 165) * big * (0.96 + R() * 0.08), f2 = (inn ? 430 : 350) * big, f3 = 900 * big; let lp = 0, lp2 = 0;
    for (let j = 0; j < L && i0 + j < out.length; j++) {
      const s = j / RATE, a = Math.min(1, j / 40), w = R() * 2 - 1; lp += (w - lp) * 0.22; lp2 += (lp - lp2) * 0.22;
      out[i0 + j] += e * a * (Math.sin(TAU * f1 * s) * Math.exp(-s * 95) + 0.55 * Math.sin(TAU * f2 * s + 0.6) * Math.exp(-s * 150) + 0.2 * Math.sin(TAU * f3 * s) * Math.exp(-s * 260) + lp2 * (inn ? 1.5 : 1.0) * Math.exp(-s * 85));
    }
    const p = (1 / (inn ? 27.5 : 24.5)) * (0.965 + R() * 0.07); t += p; left -= p;
    if (left <= 0) { inn = !inn; t += 0.05 + R() * 0.04; left = seg = inn ? 0.5 + R() * 0.15 : 0.62 + R() * 0.25; }
  }
  const F = 0.12 * RATE; for (let i = 0; i < F; i++) { out[i] *= i / F; out[out.length - 1 - i] *= i / F; }
  return finish(out, 0.24, n);
}

// シャーッ（spit なら フッ！）
export function hissWave(spit, o = {}) {
  const R = o.rnd || Math.random, dur = (spit ? 0.2 : 0.62) * (0.9 + R() * 0.25), n = Math.floor(dur * RATE), out = new Float32Array(n + 2400), z = [[1500, 900, 0.5], [3300, 1500, 1], [6300, 2600, 0.8], [9800, 3000, 0.35]].map(([f, b, g]) => { const F = f * (0.93 + R() * 0.14), w = TAU * F / RATE, al = Math.sin(w) / (2 * F / b); return { b: al / (1 + al), a1: (-2 * Math.cos(w)) / (1 + al), a2: (1 - al) / (1 + al), g, x1: 0, x2: 0, y1: 0, y2: 0 }; });
  const fl = new Drift(R, 260);
  for (let i = 0; i < n; i++) {
    const x = i / n, t = i / RATE, w = R() * 2 - 1; let y = 0;
    for (const q of z) { const v = q.b * (w - q.x2) - q.a1 * q.y1 - q.a2 * q.y2; q.x2 = q.x1; q.x1 = w; q.y2 = q.y1; q.y1 = v; y += v * q.g; }
    const a = Math.min(1, t / 0.012) * (spit ? Math.pow(1 - x, 1.6) : (1 + 0.7 * Math.exp(-t * 28)) * Math.pow(1 - x, 0.75)); out[i] = y * a * (1 + 0.22 * fl.next());
  }
  return finish(out, 0.2, n);
}
