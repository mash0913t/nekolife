// みじかい あそび：タイミング・れんだ・おぼえて まねっこ。たのしい できごとで つかう（ui.openOver の うえに かさねて だす）
const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };

export const MiniGames = {
  // がめんを つくる。key：おした とき、tick：まいフレーム。かえり { root, end(v), p }
  _mini(title, help, key, tick) {
    const g = this.g, ui = g.ui, root = E('div', 'mini card'); root.appendChild(E('h3', '', title)); root.appendChild(E('p', 'mini-h', help)); document.getElementById('hud').parentNode.appendChild(root);
    let done = false, res; const p = new Promise((r) => { res = r; }), m = { root, p, end: (v) => { if (done) return; done = true; this.mini = null; ui.menu = null; root.remove(); res(v); } };
    const press = (v) => { if (!done) key(v, m); };
    ui.menu = { tabs: [], i: 0, btns: [], focus: -1, over: { lock: true, close() {}, input: (b) => { if (b.ok || b.act || b.jumpHit) press('ok'); else if (b.navX) press(b.navX > 0 ? 'r' : 'l'); else if (b.navY) press(b.navY > 0 ? 'd' : 'u'); } } };
    root.addEventListener('pointerdown', (e) => { e.preventDefault(); const t = e.target.closest('[data-k]'); press(t ? t.dataset.k : 'ok'); });
    m.tick = (dt) => { if (!done) tick(dt, m); }; this.mini = m; return m;
  },
  // うごく しるしを いろの ところで とめる。n かい。かえり：せいこうした かず
  async timing(title, o = {}) {
    const n = o.n || 3, au = this.g.audio, bar = E('div', 'mini-bar'), zone = E('i', 'zone'), pin = E('i', 'pin'), score = E('p', 'mini-s'); bar.append(zone, pin);
    let t = Math.random() * 2, k = 0, hit = 0, c = 0.5, wait = 0; const w = o.w || 0.2, sp = o.speed || 1;
    const show = () => { score.textContent = '●'.repeat(hit) + '×'.repeat(k - hit) + '○'.repeat(n - k); };
    const set = () => { c = 0.2 + Math.random() * 0.6; zone.style.left = (c - w / 2) * 100 + '%'; zone.style.width = w * 100 + '%'; };
    const at = () => Math.abs(((t * sp) % 2) - 1);
    const m = this._mini(title, o.help || 'いろの ところで おしてね！', () => { if (wait > 0) return; const ok = Math.abs(at() - c) < w / 2 + 0.015; k++; wait = 0.5; if (ok) { hit++; au.tone(880, 0.12, { to: 1320, vol: 0.09 }); } else au.tone(200, 0.16, { to: 130, vol: 0.09 }); bar.classList.toggle('ok', ok); bar.classList.toggle('ng', !ok); show(); },
      (dt, me) => { if (wait > 0) { wait -= dt; if (wait <= 0) { bar.classList.remove('ok', 'ng'); if (k >= n) me.end(hit); else set(); } return; } t += dt * 1.1; pin.style.left = at() * 100 + '%'; });
    m.at = () => Math.abs(at() - c) < w / 3; m.press = () => m.root.dispatchEvent(new Event('pointerdown')); m.root.append(bar, score, E('button', 'btn main', o.btn || 'いまだ！')); set(); show(); return m.p;
  },
  // じかんの あいだに たくさん おす。かえり：できたか
  async mash(title, o = {}) {
    const need = o.need || 18, au = this.g.audio, bar = E('div', 'mini-bar'), fill = E('i', 'fill'), s = E('p', 'mini-s'); bar.append(fill); let c = 0, t = o.time || 5;
    const m = this._mini(title, o.help || 'たくさん おして！', () => { c++; au.tone(300 + c * 26, 0.05, { vol: 0.06 }); fill.style.width = Math.min(100, (c / need) * 100) + '%'; if (c >= need) m.end(true); }, (dt, me) => { t -= dt; s.textContent = 'のこり ' + Math.max(0, t).toFixed(1) + 'びょう'; if (t <= 0) me.end(false); });
    m.root.append(bar, s, E('button', 'btn main', o.btn || 'れんだ！')); return m.p;
  },
  // みて おぼえて、おなじ じゅんに おす。かえり：できた かず（len が さいこう）
  async memory(title, o = {}) {
    const au = this.g.audio, K = [['u', '↑'], ['l', '←'], ['r', '→'], ['d', '↓']], len = o.len || 4, seq = Array.from({ length: len }, () => K[(Math.random() * 4) | 0][0]), box = E('div', 'mini-keys'), B = {}; for (const [k, l] of K) { const b = E('button', 'btn', l); b.dataset.k = k; B[k] = b; box.appendChild(b); }
    const s = E('p', 'mini-s', 'よく みてね……'), F = { u: 660, l: 520, r: 784, d: 440 }; let t = -0.7, i = 0, play = true, lit = -1, out = null, ot = 0;
    const flash = (k, c = 'on') => { B[k].classList.add(c); setTimeout(() => B[k].classList.remove(c), 220); au.tone(F[k], 0.16, { type: 'triangle', vol: 0.1 }); };
    const m = this._mini(title, o.help || 'おなじ じゅんばんで おしてね！', (k) => { if (play || !B[k]) return; if (k === seq[i]) { flash(k); i++; s.textContent = '●'.repeat(i) + '○'.repeat(len - i); if (i >= len) { play = true; out = len; ot = 0.35; } } else { flash(k, 'ng'); play = true; out = i; ot = 0.45; } },
      (dt, me) => { if (out !== null) { ot -= dt; if (ot <= 0) me.end(out); return; } if (!play) return; t += dt; const q = Math.floor(t / 0.55); if (q > lit && q >= 0) { lit = q; if (q < len) flash(seq[q]); else { play = false; s.textContent = 'きみの ばん！'; } } });
    m.seq = seq; m.root.append(box, s); return m.p;
  },
};
