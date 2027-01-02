// 画面の表示：じょうたい・かいわ・えらぶ・メニュー・けんか
const $ = (id) => document.getElementById(id);
const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const pct = (v) => Math.max(0, Math.min(100, v * 100)).toFixed(1) + '%';

// 一文字ずつ出す
class Typer {
  constructor(el, text, speed = 46) { this.el = el; this.full = text; this.n = 0; this.speed = speed; this.done = !text; el.textContent = ''; }
  step(dt) {
    if (this.done) return false;
    const b = Math.floor(this.n); this.n += dt * this.speed;
    const a = Math.min(this.full.length, Math.floor(this.n));
    if (a !== b) this.el.textContent = this.full.slice(0, a);
    if (a >= this.full.length) this.done = true;
    return a !== b;
  }
  finish() { this.done = true; this.el.textContent = this.full; }
}

// えらぶ ボタンの ならび
class Picker {
  constructor(box, opts, cols, onPick, onSel) {
    this.opts = opts; this.cols = cols; this.btns = []; this.onSel = onSel;
    opts.forEach((o, i) => {
      const b = mk('button', 'opt');
      if (o.sp) b.classList.add('sp');
      if (o.cost != null) b.appendChild(mk('span', 'cost', o.cost));
      b.appendChild(document.createTextNode(o.label));
      if (o.sub) b.appendChild(mk('small', '', o.sub));
      b.disabled = !!o.disabled;
      b.addEventListener('click', () => onPick(i));
      b.addEventListener('pointerenter', () => { if (!o.disabled) this.select(i); });
      box.appendChild(b); this.btns.push(b);
    });
    this.select(Math.max(0, opts.findIndex((o) => !o.disabled)));
  }
  select(i) { this.sel = i; this.btns.forEach((b, k) => b.classList.toggle('sel', k === i)); if (this.onSel) this.onSel(i); }
  nav(dx, dy) {
    const n = this.opts.length; let i = this.sel;
    if (this.cols > 1 && n) { const y = this.btns[0].offsetTop, k = this.btns.findIndex((b) => b.offsetTop !== y); this.cols = k < 0 ? n : Math.max(2, k); } // せまい がめんでは れつが へる
    for (let guard = 0; guard < n; guard++) {
      i += dy * this.cols + dx;
      if (i < 0 || i >= n) { if (this.cols > 1) return; i = (i + n) % n; }
      if (!this.opts[i].disabled) { this.select(i); return; }
    }
  }
}

export class UI {
  constructor(audio) {
    this.audio = audio; this.timers = []; this.dlg = null; this.pick = null; this.pickRes = null; this.menu = null;
    this.titleP = null; this.makeS = null; this.linger = 0; this.tap = false; this.okWait = null; this.bm = null; this.c = {}; this.hudOn = false;
    const tap = () => { this.tap = true; };
    for (const id of ['dialog', 'b-msg', 'fade']) $(id).addEventListener('click', tap);
    $('m-close').addEventListener('click', () => this.closeMenu());
    $('menu').addEventListener('click', (e) => { if (e.target === $('menu')) this.closeMenu(); });
    $('catname').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) e.target.blur(); });
  }
  get modal() { return !!(this.dlg || this.pick || this.menu || this.titleP || this.makeS || this.okWait || this.linger > 0); }
  loaded() { $('loading').hidden = true; }
  after(sec, fn) { this.timers.push({ t: sec, fn }); }
  wait(sec) { return new Promise((r) => this.after(sec, r)); }

  // ---- かいわ ----
  say(who, text) {
    return new Promise((res) => {
      const d = $('dialog'); d.hidden = false; this.linger = 0;
      d.querySelector('.who').textContent = who || '';
      const next = d.querySelector('.next'); next.hidden = true;
      this.dlg = { ty: new Typer(d.querySelector('.text'), text), res, next, n: 0 };
    });
  }
  choose(title, opts, o = {}) {
    return new Promise((res) => {
      const box = $('choices'); box.textContent = ''; box.hidden = false;
      box.classList.toggle('center', !!o.center || $('dialog').hidden);
      if (title) box.appendChild(mk('h3', '', title));
      const list = opts.map((x) => (typeof x === 'string' ? { label: x, value: x } : x));
      this.pick = new Picker(box, list, 1, (i) => this._picked(i));
      this.pickRes = { res, list, box, hide: true, cancel: o.cancel };
    });
  }
  _picked(i) {
    const p = this.pickRes; if (!p) return;
    const o = p.list[i];
    if (o.disabled) { this.audio.ui('no'); return; }
    this._closePick(); this.audio.ui('ok');
    p.res(o.value !== undefined ? o.value : i);
  }
  _closePick() { const p = this.pickRes; this.pick = null; this.pickRes = null; p.box.textContent = ''; if (p.hide) p.box.hidden = true; if (this.linger <= 0 && !this.dlg) this.linger = 0.14; }

  fade(on, text = '') {
    const f = $('fade'); f.querySelector('p').textContent = text; f.classList.toggle('on', on);
    return this.wait(0.65);
  }
  // 黒い画面に ことばを出して、ボタンをまつ
  async card(text) { await this.fade(true, text); await this.waitOk(); }
  waitOk() { return new Promise((res) => { $('fade').classList.add('tap'); this.okWait = () => { $('fade').classList.remove('tap'); res(); }; }); }
  async slash() { const s = $('slash'); s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); await this.wait(0.95); }
  slashOff() { $('slash').classList.remove('go'); }

  // ---- いつもの表示 ----
  // はしる・しのびあしの オンオフの ひょうじ
  runState(run, sneak) {
    const k = (run ? 1 : 0) + (sneak ? 2 : 0); if (k === this._runK) return; this._runK = k;
    const b = $('s-run'); b.classList.toggle('on', run); b.setAttribute('aria-pressed', run); $('s-runt').textContent = run ? 'オン' : 'オフ';
    for (const [n, v] of [['run', run], ['sneak', sneak]]) $('tbtn').querySelector(`[data-t="${n}"]`).classList.toggle('on', v);
  }
  hud(on) { this.hudOn = on; $('hud').hidden = !on; }
  _set(key, val, fn) { if (this.c[key] !== val) { this.c[key] = val; fn(val); } }
  status(s) {
    this._set('name', s.name, (v) => { $('s-name').textContent = v; });
    this._set('lv', s.lv, (v) => { $('s-lv').textContent = 'レベル ' + v; });
    this._set('hp', s.hp + '/' + s.maxHp, (v) => { $('s-hp').style.width = pct(s.hp / s.maxHp); $('s-hp').classList.toggle('low', s.hp / s.maxHp < 0.26); $('s-hpn').textContent = v; });
    this._set('xp', s.lv + ':' + s.xp + '/' + s.need, () => { $('s-xp').style.width = pct(s.need ? s.xp / s.need : 1); $('s-xpn').textContent = s.need ? 'あと' + Math.max(0, s.need - s.xp) : 'さいこう'; });
    const h = Math.round(s.hunger);
    this._set('hunger', h, (v) => { $('s-hunger').style.width = pct(v / 100); $('s-hunger').classList.toggle('low', v < 20); $('s-hungern').textContent = v < 20 ? 'ぺこぺこ' : v; });
  }
  clock(clock, day, night) {
    const h = Math.floor(clock), m = Math.floor((clock - h) * 6) * 10;
    const part = clock < 5 ? 'よなか' : clock < 10 ? 'あさ' : clock < 16 ? 'ひる' : clock < 18.7 ? 'ゆうがた' : 'よる';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    this._set('time', `${part} ${h12}:${m === 0 ? '00' : m}`, (v) => { $('c-time').textContent = v; });
    this._set('day', day, (v) => { $('c-day').textContent = v + 'にちめ'; });
    this._set('part', part, (v) => { $('c-sky').className = 'sky ' + ({ よなか: 'night', あさ: 'asa', ひる: '', ゆうがた: 'yu', よる: 'night' })[v]; if (this.partOn && this.hudOn) this.toast({ よなか: 'まちが しずかに なった', あさ: 'あさに なった', ひる: 'ひるに なった', ゆうがた: 'ゆうやけの じかん', よる: 'よるに なった' }[v]); this.partOn = true; });
    this._set('mark', (clock / 24 * 100).toFixed(1) + '%', (v) => { $('c-mark').style.left = v; });
  }
  goal(text) { this._set('goal', text || '', (v) => { $('goalchip').hidden = !v; $('g-text').textContent = v; }); }
  place(name) {
    const p = $('place'); p.textContent = name; p.classList.add('on');
    this.placeN = (this.placeN || 0) + 1; const n = this.placeN;
    this.after(2.8, () => { if (this.placeN === n) p.classList.remove('on'); });
  }
  prompt(text, key = 'E') { this._set('prompt', text ? key + text : '', () => { $('prompt').hidden = !text; if (text) { $('p-text').textContent = text; $('p-key').textContent = key; $('p-key').hidden = !key; } }); }
  toast(text, kind = '') {
    const box = $('toasts'); const t = mk('div', 'toast ' + kind, text); box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    this.after(4.2, () => t.remove());
  }
  pop(x, y, text, cls = '') { const p = mk('div', 'pop ' + cls, text); p.style.left = x + 'px'; p.style.top = y + 'px'; $('pops').appendChild(p); this.after(0.95, () => p.remove()); }

  // ひっさつわざの なまえを おおきく だす
  cutin(text) { const c = mk('div', 'cutin'); c.appendChild(mk('b', '', text)); $('pops').appendChild(c); this.after(1.25, () => c.remove()); }

  // ---- けんか ----
  battleShow(on, swap) { $('battle').hidden = !on; if (on) $('battle').classList.toggle('swap', !!swap); $('hud').hidden = on || !this.hudOn; if (!on) { $('b-cmd').textContent = ''; $('b-msg').textContent = ''; } }
  bstat(side, s) {
    const r = $(side === 'me' ? 'b-me' : 'b-foe');
    const nm = r.querySelector('.name'); nm.children[0].textContent = s.name; nm.children[1].textContent = 'レベル ' + s.lv;
    const bars = r.querySelectorAll('.bar');
    const hb = bars[0].querySelector('i b'); hb.style.width = pct(s.hp / s.maxHp); hb.style.background = s.hp / s.maxHp < 0.26 ? 'var(--beni)' : '';
    bars[0].querySelector('em').textContent = Math.max(0, s.hp) + '/' + s.maxHp;
    bars[1].querySelector('i b').style.width = pct(s.sta / s.maxSta); bars[1].querySelector('em').textContent = s.sta + '/' + s.maxSta;
    const tg = r.querySelector('.tags'); tg.textContent = '';
    for (const t of s.tags || []) tg.appendChild(mk('span', '', t));
  }
  bsay(text, hold = 0.9) { return new Promise((res) => { this.bm = { ty: new Typer($('b-msg'), text, 64), res, hold }; }); }
  bcmd(opts, head = '') {
    return new Promise((res) => {
      const box = $('b-cmd'); box.textContent = ''; const many = opts.length > 6; box.classList.toggle('many', many);
      const msg = $('b-msg');
      this.pick = new Picker(box, opts, many ? 3 : 2, (i) => this._picked(i), (i) => { const o = opts[i]; msg.textContent = head + '\n\n' + o.label + '：' + (o.info || '') + (o.cost ? '（スタミナを ' + o.cost + ' つかう）' : ''); });
      this.pickRes = { res, list: opts, box, hide: false };
    });
  }

  // ---- メニュー ----
  openMenu(tabs, start = 0) {
    this.menu = { tabs, i: 0, btns: [], focus: -1 };
    const nav = $('m-tabs'); nav.textContent = '';
    tabs.forEach((t, i) => { const b = mk('button', '', t.name); b.addEventListener('click', () => this._tab(i)); nav.appendChild(b); });
    $('menu').hidden = false; this._tab(start); this.audio.ui('open');
  }
  // メニューの かわりに べつの がめん（ちず）を だす
  openOver(o) { this.menu = { tabs: [], i: 0, btns: [], focus: -1, over: o }; this.audio.ui('open'); }
  closeMenu() { if (!this.menu) return; if (this.menu.over) this.menu.over.close(); this.menu = null; $('menu').hidden = true; this.audio.ui('close'); }
  refreshMenu() { if (this.menu && !this.menu.over) this._tab(this.menu.i); }
  _tab(i) {
    const m = this.menu; m.i = i;
    [...$('m-tabs').children].forEach((b, k) => b.classList.toggle('sel', k === i));
    const body = $('m-body'); body.textContent = ''; body.scrollTop = 0;
    m.tabs[i].render(body);
    m.btns = [...body.querySelectorAll('button')]; m.focus = -1;
  }
  _menuInput(btn, ok) {
    const m = this.menu;
    if ((btn.menu || btn.cancel || (m.over && btn.map)) && !(m.over && m.over.lock)) { this.closeMenu(); return; }
    if (m.over) { m.over.input(btn); return; }
    if (btn.navX) { this._tab((m.i + btn.navX + m.tabs.length) % m.tabs.length); this.audio.ui('move'); return; }
    if (btn.navY) {
      if (m.btns.length) { m.focus = (Math.max(m.focus, btn.navY > 0 ? -1 : 0) + btn.navY + m.btns.length) % m.btns.length; m.btns.forEach((b, k) => b.classList.toggle('sel', k === m.focus)); m.btns[m.focus].scrollIntoView({ block: 'nearest' }); }
      else $('m-body').scrollTop += btn.navY * 70;
    }
    if (ok && m.focus >= 0) m.btns[m.focus].click();
  }

  // ---- はじめの画面 ----
  title(hasSave) {
    return new Promise((res) => {
      const bN = $('t-new'), bL = $('t-load'); bL.hidden = !hasSave;
      const btns = hasSave ? [bL, bN] : [bN];
      const done = (v) => { $('title').hidden = true; this.titleP = null; this.audio.ui('ok'); res(v); };
      bN.onclick = () => done('new'); bL.onclick = () => done('load');
      $('title').hidden = false;
      this.titleP = { btns, sel: 0 }; this._titleSel();
    });
  }
  _titleSel() { const t = this.titleP; [$('t-new'), $('t-load')].forEach((b) => { b.classList.toggle('sel', b === t.btns[t.sel]); b.classList.toggle('main', b === t.btns[t.sel]); }); }
  // ねこを えらぶ。kinds: { coat, body, face } それぞれ { id: { name } }。onLook は 見た目の きりかえ
  make(kinds, cur, onLook) {
    return new Promise((res) => {
      const lk = { sex: cur.sex || 'm', coat: cur.coat, body: cur.body || 'normal', face: cur.face || 'pacchiri', voice: cur.voice || 'suzu' }, rows = Object.keys(kinds), s = (this.makeS = { row: 0 });
      const sing = () => { const n = Date.now(); if (n - (this.sang || 0) < 250) return; this.sang = n; this.audio.meow(1, 1, 0.2); onLook(lk, true); };
      const show = () => {
        rows.forEach((k, r) => { const box = $('mk-' + k); box.classList.toggle('on', r === s.row); [...box.children].forEach((b) => { const on = b.dataset.id === lk[k]; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = b.offsetLeft - box.clientWidth / 2 + b.offsetWidth / 2; }); });
        onLook(lk);
      };
      for (const k of rows) {
        const box = $('mk-' + k); box.textContent = '';
        for (const id in kinds[k]) { const b = mk('button', '', kinds[k][id].name); b.dataset.id = id; b.addEventListener('click', (e) => { e.currentTarget.blur(); s.row = rows.indexOf(k); lk[k] = id; show(); this.audio.ui('move'); if (k === 'voice') sing(); }); box.appendChild(b); }
      }
      s.nav = (x, y) => { s.row = (s.row + y + rows.length) % rows.length; const k = rows[s.row], ids = Object.keys(kinds[k]); if (x) lk[k] = ids[(ids.indexOf(lk[k]) + x + ids.length) % ids.length]; show(); if (x && k === 'voice') sing(); };
      $('mk-rand').onclick = () => { for (const k of rows) { const ids = Object.keys(kinds[k]); lk[k] = ids[(Math.random() * ids.length) | 0]; } show(); this.audio.ui('move'); };
      s.done = () => { const name = ($('catname').value || '').trim().slice(0, 8) || 'タマ'; $('make').hidden = true; this.makeS = null; this.audio.ui('ok'); res({ ...lk, name }); };
      $('make-ok').onclick = s.done;
      $('catname').value = cur.name || 'タマ'; $('make-ok').textContent = cur.flags && cur.flags.intro ? 'これに する' : 'この ねこで はじめる';
      $('make').hidden = false; show();
    });
  }

  update(dt, btn) {
    for (let i = this.timers.length - 1; i >= 0; i--) { const t = this.timers[i]; t.t -= dt; if (t.t <= 0) { this.timers.splice(i, 1); t.fn(); } }
    const tap = this.tap; this.tap = false;
    const ok = btn.ok || tap;
    const tc = $('touch'); if (!tc.hidden) tc.style.visibility = this.modal || !this.hudOn || !$('battle').hidden ? 'hidden' : '';
    $('help').style.visibility = this.modal || this.helpOff ? 'hidden' : '';
    if (this.titleP) {
      const t = this.titleP;
      if (btn.navY) { t.sel = (t.sel + btn.navY + t.btns.length) % t.btns.length; this._titleSel(); this.audio.ui('move'); }
      if (btn.ok) t.btns[t.sel].click();
    } else if (this.makeS) {
      if (btn.navX || btn.navY) { this.makeS.nav(btn.navX || 0, btn.navY || 0); this.audio.ui('move'); }
      if (btn.ok) this.makeS.done();
    } else if (this.menu) this._menuInput(btn, btn.ok);
    else if (this.pick) {
      if (btn.navX || btn.navY) { this.pick.nav(btn.navX, btn.navY); this.audio.ui('move'); }
      if (btn.ok) this._picked(this.pick.sel);
      else if (btn.cancel && this.pickRes.cancel !== undefined) { const p = this.pickRes; this._closePick(); this.audio.ui('close'); p.res(p.cancel); }
    } else if (this.dlg) {
      const d = this.dlg;
      if (d.ty.step(dt) && d.n++ % 3 === 0) this.audio.ui('text');
      if (d.ty.done) d.next.hidden = false;
      if (ok) { if (!d.ty.done) d.ty.finish(); else { this.dlg = null; this.linger = 0.14; this.audio.ui('next'); d.res(); } }
    } else if (this.bm) {
      const m = this.bm; m.ty.step(dt);
      if (ok && !m.ty.done) m.ty.finish();
      else { if (m.ty.done) m.hold -= dt; if ((ok && m.ty.done) || m.hold <= 0) { this.bm = null; m.res(); } }
    } else if (this.okWait && ok) { const f = this.okWait; this.okWait = null; f(); }
    if (!this.dlg && !this.pick && this.linger > 0) { this.linger -= dt; if (this.linger <= 0) $('dialog').hidden = true; }
  }
}

// タッチ操作（スマホ・タブレット）
export function bindTouch(input) {
  if (!matchMedia('(pointer: coarse)').matches) return false;
  $('touch').hidden = false;
  const v = input.virt, stick = $('stick'), knob = stick.firstElementChild; let sid = null;
  const setStick = (e) => {
    const r = stick.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    v.mx = x; v.my = -y; const k = r.width * 0.29; knob.style.transform = `translate(${x * k}px,${y * k}px)`;
  };
  stick.addEventListener('pointerdown', (e) => { sid = e.pointerId; try { stick.setPointerCapture(sid); } catch (_) {} setStick(e); });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === sid) setStick(e); });
  const end = (e) => { if (e.pointerId !== sid) return; sid = null; v.mx = v.my = 0; knob.style.transform = ''; };
  stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  for (const b of $('tbtn').querySelectorAll('button')) {
    const d = b.dataset;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (d.b) v.hits.add(d.b);
      else if (d.t === 'run') v.hits.add('run');
      else if (d.t) { if (v.down.has(d.t)) v.down.delete(d.t); else v.down.add(d.t); }
      else if (d.h) { v.down.add(d.h); v.hits.add(d.h); }
    });
    if (d.h) { const up = () => v.down.delete(d.h); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); }
  }
  document.body.classList.add('touch');
  $('tmenu').addEventListener('click', () => v.hits.add('menu'));
  // 「〜に はなしかける」の ふだを おしても しらべられる
  $('prompt').classList.add('tap'); $('prompt').addEventListener('click', () => v.hits.add('act'));
  const cv = $('view'), looks = new Map();
  cv.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') looks.set(e.pointerId, [e.clientX, e.clientY]); });
  cv.addEventListener('pointermove', (e) => { const p = looks.get(e.pointerId); if (!p) return; v.lx += (e.clientX - p[0]) * 0.006; v.ly += (e.clientY - p[1]) * 0.005; p[0] = e.clientX; p[1] = e.clientY; });
  const le = (e) => looks.delete(e.pointerId);
  cv.addEventListener('pointerup', le); cv.addEventListener('pointercancel', le);
  return true;
}
