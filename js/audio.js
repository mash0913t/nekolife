// 音：録音は使わず、すべて その場で合成する（ねこの こえは catvoice.js）
import { RATE, CALLS, STYLES, voice, purrWave, hissWave } from './catvoice.js';
const N = (semi) => 220 * Math.pow(2, semi / 12);
// 都節の音階（ミ・ファ・ラ・シ・ド）で和風の ひびきに
const SCALE = [0, 1, 5, 7, 8];
const deg = (d) => N(SCALE[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5));
const LEAD = [5, -1, 7, 8, 7, -1, 5, 3, 5, -1, 3, 2, 3, -1, 0, -1, 5, -1, 7, 8, 10, -1, 8, 7, 8, 7, 5, 3, 5, -1, -1, -1];
const BASS = [0, 0, 5, 0, 0, 0, 5, 3, -2, -2, 3, -2, -2, -2, 3, 2];

export class Sound {
  constructor() { this.ctx = null; this.amb = 2; this.mus = null; this.step16 = 0; this.nextT = 0; this.muted = false; this.me = 'suzu'; this.last = {}; this.cast = null; }
  // ボタンを押したときに呼ぶ
  start() {
    try {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = (this.ctx = new AC());
      this.out = c.createGain(); this.out.gain.value = 0.55;
      const comp = c.createDynamicsCompressor(); this.out.connect(comp); comp.connect(c.destination);
      const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.nbuf = buf;
    } catch (e) { this.ctx = null; }
  }
  setMuted(m) { this.muted = m; if (this.out) this.out.gain.value = m ? 0 : 0.55; }
  _env(g, t, vol, a, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  tone(f, dur, o = {}) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + (o.at || 0), os = c.createOscillator(), g = c.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    this._env(g, t, o.vol ?? 0.1, o.a ?? 0.008, dur);
    let node = os;
    if (o.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; node.connect(fl); node = fl; }
    node.connect(g); g.connect(this.out); os.start(t); os.stop(t + dur + 0.03);
  }
  noise(dur, o = {}) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + (o.at || 0), s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter();
    s.buffer = this.nbuf; s.loop = true; fl.type = o.type || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1000, t); fl.Q.value = o.q ?? 1;
    if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    this._env(g, t, o.vol ?? 0.1, o.a ?? 0.006, dur);
    s.connect(fl); fl.connect(g); g.connect(this.out); s.start(t, Math.random()); s.stop(t + dur + 0.03);
    return g;
  }
  ui(k) {
    if (k === 'text') this.tone(1250, 0.025, { vol: 0.018, type: 'triangle' });
    else if (k === 'move') this.tone(880, 0.04, { vol: 0.05, type: 'triangle' });
    else if (k === 'ok') { this.tone(784, 0.07, { vol: 0.07, type: 'triangle' }); this.tone(1175, 0.1, { vol: 0.07, type: 'triangle', at: 0.06 }); }
    else if (k === 'no') this.tone(160, 0.12, { vol: 0.07, type: 'square', lp: 700 });
    else if (k === 'next') this.tone(660, 0.05, { vol: 0.05, type: 'triangle' });
    else if (k === 'open') this.tone(520, 0.08, { vol: 0.05, to: 780 });
    else if (k === 'close') this.tone(780, 0.08, { vol: 0.05, to: 520 });
  }
  // つくった なみを ならす
  _wave(w, vol, at = 0) {
    const c = this.ctx, b = c.createBuffer(1, w.length, RATE), s = c.createBufferSource(), g = c.createGain();
    b.copyToChannel(w, 0); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(this.out); s.start(c.currentTime + at);
  }
  // その たかさの ねこは だれか → こえの たち。1 ちょうどは じぶん
  // ねこ いがいの なきごえ：10 いぬ・11 とり・12 ちいさい どうぶつ・13 ぶた・14 ロボット・15 のんびり
  beast(k, len = 0.7, vol = 0.14) {
    const q = Math.floor(k), h = 1 + (k - q) * 0.6;
    if (q === 10) for (let i = 0; i < 2; i++) { const at = i * 0.2; this.tone(330 * h, 0.13, { to: 170 * h, type: 'sawtooth', lp: 1300, vol: vol * 0.9, at }); this.noise(0.06, { type: 'bandpass', f: 800 * h, vol: vol * 0.5, at }); }
    else if (q === 11) for (let i = 0; i < 3; i++) this.tone(2100 + i * 260, 0.09, { to: 2900, vol: vol * 0.5, at: i * 0.11 });
    else if (q === 12) for (let i = 0; i < 2; i++) this.tone(1500 * h, 0.07, { to: 2100 * h, type: 'triangle', vol: vol * 0.5, at: i * 0.1 });
    else if (q === 13) for (let i = 0; i < 2; i++) { const at = i * 0.17; this.tone(150 * h, 0.14, { to: 110 * h, type: 'sawtooth', lp: 700, vol, at }); this.noise(0.12, { type: 'bandpass', f: 420, vol: vol * 0.7, at }); }
    else if (q === 14) [880, 1175, 660].forEach((f, i) => this.tone(f, 0.09, { type: 'square', lp: 2600, vol: vol * 0.3, at: i * 0.12 }));
    else this.tone(190 * h, Math.max(0.5, len), { to: 150 * h, type: 'triangle', vol: vol * 0.9 });
  }
  styleOf(pitch) {
    if (pitch === 1) return STYLES[this.me] ? this.me : 'suzu';
    if (pitch >= 1.45) return 'koneko';
    let best = null, bd = 0.07;
    for (const id in this.cast || {}) { const d = this.cast[id]; if (!d.vo) continue; const q = Math.abs(d.voice - pitch); if (q < bd - 1e-6) { bd = q; best = d.vo; } }
    return best || (pitch > 1.2 ? 'amae' : pitch > 0.95 ? 'suzu' : pitch > 0.8 ? 'kasure' : 'hikui');
  }
  // にゃー（pitch: 声の高さ、len: 長さ、call: なきかた。なければ その ねこらしい なきかたを えらぶ）
  meow(pitch = 1, len = 1, vol = 0.2, call = null) {
    const c = this.ctx; if (!c) return;
    if (pitch >= 10) return this.beast(pitch, len, vol);
    const style = this.styleOf(pitch), S = STYLES[style], p = pitch === 1 ? S.p : pitch;
    if (!call) { // おなじ なきかたを つづけない
      const all = len >= 0.85 ? S.long : S.short, L = all.filter((x) => x !== this.last[style]), pool = L.length ? L : all;
      call = pool[(Math.random() * pool.length) | 0];
    }
    this.last[style] = call;
    const l = Math.min(1.25, Math.max(0.85, len / (CALLS[call].d > 0.6 ? 1.05 : 0.65)));
    this._wave(voice(call, { style, pitch: p, len: l, size: Math.pow(p / S.p, 0.55) }), vol * 1.7);
  }
  hiss(spit) { if (this.ctx) this._wave(hissWave(spit), spit ? 0.3 : 0.4); }
  purr(dur = 1.6) { if (this.ctx) this._wave(purrWave(dur), 0.3); }
  step(run) { this.noise(0.035, { type: 'lowpass', f: run ? 1400 : 900, vol: run ? 0.035 : 0.02 }); }
  jump() { this.noise(0.14, { f: 500, to: 1500, q: 1.2, vol: 0.07 }); }
  land(v = 3) { this.tone(120, 0.1, { to: 55, vol: Math.min(0.16, 0.03 + v * 0.012) }); this.noise(0.05, { type: 'lowpass', f: 700, vol: 0.04 }); }
  swipe() { this.noise(0.13, { f: 900, to: 3200, q: 1.5, vol: 0.12 }); }
  hit(big) { this.noise(0.09, { f: 1300, q: 0.7, vol: big ? 0.26 : 0.17 }); this.tone(big ? 150 : 190, 0.13, { to: 60, vol: big ? 0.24 : 0.15 }); }
  miss() { this.noise(0.16, { f: 2400, to: 700, q: 2, vol: 0.06 }); }
  eat() { for (let i = 0; i < 4; i++) this.noise(0.05, { f: 1900, q: 2, vol: 0.06, at: i * 0.13 }); }
  splash() { this.noise(0.35, { f: 1500, to: 500, q: 0.8, vol: 0.12 }); }
  whistle(v = 0.1) { for (const f of [392, 494]) this.tone(f, 0.9, { type: 'triangle', vol: v, a: 0.06 }); }
  fue() { for (let i = 0; i < 2; i++) { this.tone(2350, i ? 0.7 : 0.18, { type: 'square', lp: 4200, vol: 0.045, at: i * 0.26 }); this.noise(i ? 0.7 : 0.18, { f: 2500, q: 6, vol: 0.05, at: i * 0.26 }); } }
  bell() { this.tone(1568, 0.5, { vol: 0.06 }); this.tone(2093, 0.6, { vol: 0.04, at: 0.02 }); }
  human(kind = 0) { const b = [300, 220, 420][kind] || 300; this.tone(b, 0.1, { to: b * 1.25, vol: 0.06, type: 'triangle' }); this.tone(b * 1.2, 0.13, { to: b * 0.9, vol: 0.06, type: 'triangle', at: 0.11 }); }
  chime(kind) {
    const seqs = { up: [9, 12, 16, 21], spot: [12, 16, 19], win: [7, 12, 16, 19, 24], lose: [12, 8, 5, 0], love: [12, 16, 19, 23, 24], quest: [4, 9, 12] };
    (seqs[kind] || seqs.spot).forEach((s, i) => this.tone(N(s), 0.32, { vol: 0.09, type: 'triangle', at: i * 0.11 }));
  }
  music(name) { this.mus = name || null; this.step16 = 0; this.nextT = this.ctx ? this.ctx.currentTime + 0.1 : 0; }

  // まいフレーム：まわりの音と音楽
  update(dt, clock, quiet) {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (this.mus === 'battle') {
      const spb = 60 / 148 / 2;
      while (this.nextT < c.currentTime + 0.15) {
        const s = this.step16, at = Math.max(0, this.nextT - c.currentTime);
        const b = BASS[(s >> 1) % BASS.length];
        if (s % 2 === 0) this.tone(deg(b) / 2, spb * 1.7, { type: 'square', lp: 500, vol: 0.075, at });
        const l = LEAD[s % LEAD.length];
        if (l >= 0) this.tone(deg(l) * 2, spb * 1.5, { type: 'triangle', vol: 0.085, at });
        if (s % 4 === 2) this.noise(0.04, { type: 'highpass', f: 5000, vol: 0.03, at });
        if (s % 8 === 0) this.tone(90, 0.1, { to: 45, vol: 0.12, at });
        this.step16++; this.nextT += spb;
      }
      return;
    }
    if (quiet) return;
    this.amb -= dt; if (this.wet > 0.4) { this.amb = Math.max(this.amb, 1); return; }
    if (this.amb > 0) return;
    if (clock > 5.2 && clock < 17) {
      // ことり
      const f = 2600 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.tone(f * (1 + Math.random() * 0.1), 0.07, { to: f * 1.35, vol: 0.022, at: i * 0.11 });
      this.amb = 2.5 + Math.random() * 6;
    } else if (clock >= 17 && clock < 18.8) {
      // カラス
      for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) this.tone(620, 0.26, { to: 470, type: 'sawtooth', lp: 1500, vol: 0.03, at: i * 0.42 });
      this.amb = 7 + Math.random() * 9;
    } else {
      // むし
      for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) this.tone(4300, 0.035, { vol: 0.012, at: k * 0.5 + i * 0.07 });
      this.amb = 2.2 + Math.random() * 2.5;
    }
  }
}
