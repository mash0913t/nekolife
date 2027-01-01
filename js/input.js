// 入力：キーボード・マウス・ゲームコントローラー・タッチ
const GAME_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'KeyE', 'KeyQ', 'KeyZ', 'KeyV', 'KeyC', 'KeyM', 'Enter', 'ShiftLeft', 'ShiftRight', 'Escape']);

export class Input {
  constructor(dom) {
    this.keys = new Set(); this.hits = new Set();
    this.lookX = 0; this.lookY = 0; this.wheel = 0;
    this.move = { x: 0, y: 0 }; this.look = { x: 0, y: 0 };
    this.btn = {}; this.prevPad = []; this.padHits = new Set(); this.padDown = new Set();
    this.virt = { mx: 0, my: 0, lx: 0, ly: 0, down: new Set(), hits: new Set() };
    this.lastDevice = 'key'; this.axisRepeat = 0;
    this.runOn = false; // はしる は オンオフ（おすたびに きりかわる）
    const typing = (e) => e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
    addEventListener('keydown', (e) => {
      if (typing(e) || e.metaKey) return; // コマンドキーと いっしょだと keyup が こないので うけとらない
      if (GAME_KEYS.has(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code); this.hits.add(e.code); this.lastDevice = 'key';
    });
    addEventListener('keyup', (e) => { if (e.key === 'Meta') this.keys.clear(); this.keys.delete(e.code); });
    addEventListener('blur', () => { this.keys.clear(); });
    let drag = null;
    dom.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { dom.setPointerCapture(e.pointerId); } catch (_) {} });
    dom.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; this.lookX += e.clientX - drag.x; this.lookY += e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; });
    const end = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
    dom.addEventListener('pointerup', end); dom.addEventListener('pointercancel', end);
    dom.addEventListener('wheel', (e) => { this.wheel += e.deltaY; e.preventDefault(); }, { passive: false });
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // 1フレームに1回
  poll(dt) {
    const k = this.keys;
    let mx = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0), my = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0);
    let lx = this.lookX * 0.0042, ly = this.lookY * 0.0036;
    this.lookX = 0; this.lookY = 0;
    lx += ((k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0)) * 2.2 * dt;
    ly += ((k.has('ArrowDown') ? 1 : 0) - (k.has('ArrowUp') ? 1 : 0)) * 1.4 * dt;
    // コントローラー
    this.padHits.clear(); this.padDown.clear();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let pad = null; for (const p of pads) if (p && p.connected) { pad = p; break; }
    if (pad) {
      const dz = (v) => (Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82);
      const ax = dz(pad.axes[0] || 0), ay = dz(pad.axes[1] || 0), rx = dz(pad.axes[2] || 0), ry = dz(pad.axes[3] || 0);
      if (ax || ay) { mx += ax; my -= ay; this.lastDevice = 'pad'; }
      lx += rx * 2.6 * dt; ly += ry * 1.7 * dt;
      pad.buttons.forEach((b, i) => { const d = b.pressed || b.value > 0.5; if (d) { this.padDown.add(i); if (!this.prevPad[i]) { this.padHits.add(i); this.lastDevice = 'pad'; } } this.prevPad[i] = d; });
    }
    mx += this.virt.mx; my += this.virt.my; lx += this.virt.lx; ly += this.virt.ly; this.virt.lx = 0; this.virt.ly = 0;
    const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
    this.move.x = mx; this.move.y = my; this.look.x = lx; this.look.y = ly;
    const kd = (...c) => c.some((x) => k.has(x)), kh = (...c) => c.some((x) => this.hits.has(x));
    const pd = (...c) => c.some((x) => this.padDown.has(x)), ph = (...c) => c.some((x) => this.padHits.has(x));
    const vd = (n) => this.virt.down.has(n), vh = (n) => this.virt.hits.has(n);
    // メニューの上下左右（スティックは一定間隔でくり返す）
    this.axisRepeat -= dt;
    let navX = 0, navY = 0;
    if (kh('ArrowUp', 'KeyW') || ph(12)) navY = -1; else if (kh('ArrowDown', 'KeyS') || ph(13)) navY = 1;
    if (kh('ArrowLeft', 'KeyA') || ph(14)) navX = -1; else if (kh('ArrowRight', 'KeyD') || ph(15)) navX = 1;
    if (pad && !navX && !navY) {
      const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0;
      if (Math.abs(sx) < 0.5 && Math.abs(sy) < 0.5) this.axisRepeat = 0;
      else if (this.axisRepeat <= 0) { if (Math.abs(sy) > Math.abs(sx)) navY = Math.sign(sy); else navX = Math.sign(sx); this.axisRepeat = 0.24; }
    }
    this.btn = {
      jump: kd('Space') || pd(0) || vd('jump'), jumpHit: kh('Space') || ph(0) || vh('jump'),
      run: this.runOn, runHit: kh('ShiftLeft', 'ShiftRight') || ph(7, 5) || vh('run'),
      sneak: kd('KeyC', 'ControlLeft') || pd(6, 4) || vd('sneak'),
      act: kh('KeyE', 'Enter') || ph(2) || vh('act'),
      meow: kh('KeyQ') || ph(3) || vh('meow'),
      rest: kh('KeyZ') || ph(1) || vh('rest'),
      view: kh('KeyV') || ph(11) || vh('view'),
      map: kh('KeyM') || ph(8) || vh('map'),
      menu: kh('Tab', 'Escape') || ph(9) || vh('menu'),
      ok: kh('KeyE', 'Enter', 'Space') || ph(0, 2) || vh('ok'),
      cancel: kh('Escape', 'Backspace', 'KeyX') || ph(1) || vh('cancel'),
      navX, navY,
    };
    this.hits.clear(); this.virt.hits.clear();
    const w = this.wheel; this.wheel = 0; this.zoom = w;
    return this.btn;
  }
}
