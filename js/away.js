// あたらしい ばしょ（ぶとうじま・ゆきやま・くもの くに・ねこの おうこく）で ともに つかう しくみ
// Story の なかみに まぜて つかう（this は Story）。のりもの・はじめて あう どうぶつ・ばしょの きろく・わっか くぐり・そらとび
import * as THREE from './three.js';
import { NEW, ofArea } from './cast2.js';
import { ORIGIN } from './areas.js';
import { CAPES } from './wear.js';
import { clamp, pick } from './util.js';

const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
export const AREA_NAME = { arena: 'にゃんこワン ぶとうじま', snow: 'ゆきやま おんせんむら', cloud: 'くもの うえの くに' };
const PLACES = ['arena', 'snow', 'cloud'];

export const Away = {
  P() { return this.g.town.points; },
  // エリアの まんなかからの いちを せかいの いちに
  at(x, y, z, yaw) { const o = this.origin; return { x: x + o.x, y, z: z + o.z, yaw }; },
  hasAura() { const st = this.st; return !!(st.flags.sp_mikeba && st.aura); },

  // エリアが かわった とき
  areaSet(a) {
    const g = this.g; this.course = null; if (this.marks) for (const m of this.marks) m.visible = false;
    if (!this.flyFx) { // そらを とぶ ときの あしもとの くも
      const q = (this.flyFx = new THREE.Group()), m = new THREE.MeshToonMaterial({ color: '#ffffff', transparent: true, opacity: 0.92 }), s = new THREE.SphereGeometry(1, 12, 8);
      for (const [x, y, z, r] of [[0, -0.05, 0, 0.13], [0.1, -0.06, 0.07, 0.09], [-0.1, -0.06, 0.06, 0.095], [0.07, -0.06, -0.12, 0.09], [-0.07, -0.06, -0.13, 0.085], [0, -0.07, -0.22, 0.06]]) { const k = new THREE.Mesh(s, m); k.position.set(x, y, z); k.scale.set(r, r * 0.55, r); q.add(k); }
      q.visible = false; g.scene.add(q);
    }
    this.royalSet(a); this.arenaSet(a); this.snowSet(a); this.cloudSet(a); this.wingSet(a);
  },
  flySet() {
    const g = this.g, pl = g.player; if (pl.onFly) return;
    pl.onFly = (on) => { this.flyFx.visible = on; if (on) { g.audio.noise(0.5, { type: 'bandpass', f: 500, to: 1400, q: 0.8, vol: 0.08 }); if (!this.st.flags.flyTip) { this.st.flags.flyTip = 1; g.ui.toast('ジャンプ ながおしで あがる。しのびあしで さがる', 'good'); } } else { g.input.virt.down.delete('sneak'); } };
  },

  // ================= まいフレーム。true なら まちの みはりを とばす =================
  newUpdate(dt) {
    const g = this.g, st = this.st, f = st.flags, pl = g.player, p = pl.pos, ok = pl.m.grounded; this.flySet();
    if (this.flyFx.visible) { this.flyFx.position.set(p.x, p.y + Math.sin(g.time * 5) * 0.012, p.z); this.flyFx.rotation.y = pl.m.yaw; }
    if (this.course) this.courseTick(dt);
    if (!g.away) {
      if (g.islandOn) return this.kingUpdate(dt);
      if (!g.cityOn) { if (pl.fly && p.y > 44.5) { this.run(() => this.evCloudGo()); return true; } return this.inviteUpdate(dt); }
      return false;
    }
    // とおくの ばしょ
    if (g.away === 'arena' && p.y < -0.9) { this.run(() => this.evSplash()); return true; }
    this.safeT = (this.safeT || 0) - dt; if (ok && this.safeT <= 0 && p.y > -0.8) { this.safeT = 0.6; this.safe = [p.x, p.y, p.z]; }
    if (st.hunger < 15) { this.warnT -= dt; if (this.warnT <= 0) { this.warnT = 50; g.ui.toast('おなかが ぺこぺこだ…… なにか たべよう', 'bad'); } }
    st.xspots = st.xspots || {}; const S = g.town[g.away].spots;
    if (ok) for (const s of S) {
      if (st.xspots[s.id] || Math.hypot(s.x - p.x, s.z - p.z) > s.r || (s.y > 2.5 ? p.y < s.y - 1.4 || p.y > s.y + 2.2 : Math.abs(p.y - s.y) > 0.5)) continue;
      st.xspots[s.id] = 1; const n = S.filter((q) => st.xspots[q.id]).length; g.ui.toast(`おきにいりの ばしょ：${s.name}（${n}/${S.length}）`, 'good'); g.audio.chime('spot'); this.xp(6); if (n === S.length) { g.ui.toast(`${AREA_NAME[g.away]}の ばしょを ぜんぶ みつけた！`, 'love'); this.xp(40); this.give('matatabi', 2); }
    }
    if (g.away === 'arena') this.arenaUpdate(dt); else if (g.away === 'cloud') this.cloudUpdate(dt);
    return true;
  },

  // ================= のりもの =================
  async journey(kind, o) { // o：{ from, ride, lines, area, at:[点の なまえ], hours, pilot, done }
    const g = this.g, st = this.st, pl = g.player; let fo = st.follower ? g.npcs.cats[st.follower] : null;
    if (fo && fo.def.area && fo.def.area !== 'royal') { await this.say(fo.name, 'ここで まってるね。また きてよ！'); fo.follow(false); st.follower = null; fo = null; }
    await g.ui.fade(true); if (o.from && g.area !== o.from) this.setArea(o.from); g.rides.start(kind, o.ride, fo, o.pilot); await g.wait(0.25); await g.ui.fade(false);
    for (const [w, t] of o.lines) await this.say(w === '*' ? (fo ? fo.name : '') : w, t);
    await g.ui.fade(true); g.rides.end(); this.setArea(o.area); g.addHours(o.hours || 1); st.hunger = Math.max(5, st.hunger - 2); this.zone = ''; this.zoneT = 0; this.schedule(true);
    const P = this.P()[o.at] || o.at; this.bring(P.x, P.y, P.z, P.yaw || 0); this.safe = [P.x, P.y, P.z]; if (o.pilot) this.schedule(true); await g.wait(0.3); void pl;
    if (o.done) await o.done(); else { await g.ui.fade(false); g.ui.toast(`${AREA_NAME[o.area] || 'ねこのまち'}に ついた`, 'good'); }
  },
  // はじめて ついた ときの けしき
  async arriveScene(c0, l0, c1, l1, lines) {
    const g = this.g, A = (q) => new THREE.Vector3(q[0] + this.origin.x, q[1], q[2] + this.origin.z); g.ui.hud(false); g.rig.cine = { pos: A(c0), look: A(l0), fov: 58, snap: true }; await g.wait(0.2); g.rig.cine = { pos: A(c1), look: A(l1), fov: 58, rate: 0.35 };
    await g.ui.fade(false); for (const [w, t] of lines) await this.say(w, t); await g.ui.fade(true); g.rig.cine = null; g.rig.snap(g.player); g.ui.hud(true); await g.ui.fade(false);
  },
  // えんしゅつの カメラ（エリアの いち）
  cam(c, l, o = {}) { const g = this.g, A = (q) => new THREE.Vector3(q[0] + this.origin.x, q[1], q[2] + this.origin.z); g.rig.cine = { pos: A(c), look: A(l), fov: 50, rate: 3, ...o }; },
  camOff() { const g = this.g; g.rig.cine = null; g.rig.snap(g.player); },
  // ねこを ならべる。q：エリアの いち
  pose(id, x, y, z, yaw, pose = 'sit', look) { const c = this.g.npcs.cats[id]; if (!c) return null; const q = this.at(x, y, z); c.active = true; c.hold = true; c.mode = 'idle'; c.cat.group.visible = true; c.place(q.x, q.y, q.z, yaw); c.m.pos.y = y; c.m.visY = y; c.pose = pose; c.forcePose = null; c.lookAt = look || null; return c; },
  free() { for (const c of this.g.npcs.all()) { if (c.mode === 'follow') continue; if (c.hold) { c.hold = false; c.lookAt = null; c.forcePose = null; c.anchorKey = ''; } } this.schedule(true); },

  // ================= いばしょ =================
  wantN(want, night) {
    const g = this.g, st = this.st;
    for (const a of PLACES) if (g.town[a]) for (const id of ofArea(a)) want[id] = g.away === a ? id + (night ? 'Nt' : 'At') : '';
    if (g.npcs.cats.momiji) for (const id of ofArea('royal')) { const r = NEW[id].res; want[id] = r && g.islandOn && st.flags.crowned && (st.royal || {})[id] ? id + (night ? 'Nt' : 'At') : ''; }
  },
  peopleN(ph, c) {
    const g = this.g, H = g.npcs.people, P = this.P(), f = this.st.flags;
    if (H.okami) { const on = g.away === 'snow'; ph('okami', on && c >= 6 && c < 22.5 ? 'yado' : '', (h) => h.place(P.okami.x, P.okami.y, P.okami.z, P.okami.yaw)); ph('kakari', on ? 'eki' : '', (h) => h.place(P.kakari.x, P.kakari.y, P.kakari.z, P.kakari.yaw)); }
    this.peopleW(ph, c);
    if (f.humansOut) { const on = !g.islandOn; ph('shimaobaa', on && c >= 6 && c < 19.5 ? 'town' : '', (h) => h.place(-10.4, 0.02, 69.2, 0.2)); ph('ryoshi', on && c >= 5.5 && c < 18 ? 'town' : '', (h) => h.place(-7.6, 0.02, 70.4, 0.2)); }
  },
  async talkN(c) {
    const g = this.g, st = this.st, f = st.flags, d = c.def, id = c.id;
    if (d.meet && !f['met_' + id]) {
      g.audio.meow(d.voice, 0.8, 0.14); for (const [w, t] of d.meet) await this.say(w, t);
      await this.say('', `${st.name}は、ゆっくり まばたきを して あいさつした。`); f['met_' + id] = 1; this.addRel(id, 15); this.xp(8);
      const L = ofArea(d.area).filter((k) => NEW[k].meet), n = L.filter((k) => f['met_' + k]).length; g.ui.toast(`${AREA_NAME[d.area]}の なかま　${n}/${L.length}`, 'good'); if (n === L.length) { g.audio.chime('love'); g.ui.toast('みんなに あった！', 'love'); this.xp(50); }
      const after = { yukio: () => this.evYukioMet(c), goro: () => this.evGoro(c) }[id]; if (after) await after(); return true;
    }
    const sp = { barry: () => this.evDesk(c), pisuke: () => this.evPilot(c), goro: () => (f.skyPeace ? null : this.evGoro(c)), tora: () => this.evDojo(c), yukio: () => this.evYukio(c), hane: () => this.evHane(c), hayate: () => this.evMail(), shiroha: () => this.evShiroha() }[id];
    const p = sp && sp(); return p ? p.then((v) => (v === 'menu' ? this.talkMenu(c) : v)) : this.talkMenu(c);
  },
  // ねこたちの ふつうの メニュー（talkCat の つづき）
  async talkMenu(c) { c.skipN = true; try { await this.talkCat(c); } finally { c.skipN = false; } return true; },
  async humanN(h) { const m = { okami: this.okami, kakari: this.kakari, sorane: this.sorane, oriba: this.oriba, tomoshi: this.tomoshi }[h.id]; return m ? m.call(this, h) : null; },

  // ================= メニュー =================
  wearRow(b) {
    const g = this.g, st = this.st, f = st.flags, w = (st.wear = st.wear || {}); if (!f.crowned && !f.champ) return; const r = el('div', 'row');
    const tog = (k, nm) => { const q = el('button', 'btn' + (w[k] ? ' main' : ''), `${nm}：${w[k] ? 'オン' : 'オフ'}`); q.setAttribute('aria-pressed', !!w[k]); q.addEventListener('click', () => { w[k] = !w[k]; g.audio.ui('ok'); g.save(); g.ui.refreshMenu(); }); r.appendChild(q); };
    if (f.crowned) tog('crown', 'おうかん'); if (f.champ) tog('belt', 'チャンピオンベルト'); if (f.gotWings) tog('wings', 'てんしの はね');
    const own = Object.keys(CAPES).filter((k) => (k === 'red' && f.crowned) || (k === 'blue' && f.champ) || (k === 'green' && f.pirateWon) || (k === 'purple' && (st.arenaWins || 0) >= 3) || (k === 'star' && f.skyPeace) || (k === 'black' && f.sp_yukio));
    if (own.length) { const q = el('button', 'btn' + (w.cape ? ' main' : ''), `マント：${w.cape ? CAPES[w.cape][0] : 'オフ'}`); q.addEventListener('click', () => { const i = own.indexOf(w.cape); w.cape = i + 1 < own.length ? own[i + 1] : null; g.audio.ui('ok'); g.save(); g.ui.refreshMenu(); }); r.appendChild(q); }
    b.appendChild(r);
  },
  newCats(b) {
    const st = this.st, f = st.flags; for (const a of PLACES) {
      if (!f[a + 'In']) continue; b.appendChild(el('h2', '', `${AREA_NAME[a]}の なかま`)).style.marginTop = '0.8em'; const t = el('table');
      for (const id of ofArea(a)) { const met = f['met_' + id], h = this.hearts(id), tr = el('tr'), hc = el('td', 'hearts'); tr.appendChild(el('td', '', met ? NEW[id].name : '？？？')); hc.appendChild(document.createTextNode('♥'.repeat(h))); hc.appendChild(el('i', '', '♥'.repeat(5 - h))); tr.appendChild(hc); tr.appendChild(el('td', '', met ? `レベル ${NEW[id].lv}${st.wins[id] ? '　かった！' : ''}` : '')); t.appendChild(tr); } b.appendChild(t);
    }
  },
  newSpots(b) {
    const st = this.st, f = st.flags, x = st.xspots || {}; let any = false; for (const a of PLACES) { if (!f[a + 'In'] || !this.g.town[a]) continue; any = true; const S = this.g.town[a].spots; b.appendChild(el('h2', '', `${AREA_NAME[a]}の ばしょ　${S.filter((s) => x[s.id]).length} / ${S.length}`)); for (const s of S) b.appendChild(el('div', 'goal' + (x[s.id] ? ' done' : ''), x[s.id] ? s.name : '？？？')); }
    if (any) b.appendChild(el('h2', '', 'ねこのまち')).style.marginTop = '0.8em';
  },
  objsN() { return [...this.objsKing(), ...this.objsBuild(), ...this.objsArena(), ...this.objsSnow(), ...this.objsCloud()]; },
  goalsN(o) { o.king = this.goalsKing(); o.arena = this.goalsArena(); o.snow = this.goalsSnow(); o.cloud = this.goalsCloud(); },

  // ================= わっか くぐり（レース） =================
  // o：{ name, pts:[[x,y,z]…]（エリアの いち）, r, time, color, win(t), lose() }
  startCourse(o) {
    const g = this.g; if (!this.marks) { this.marks = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 32), new THREE.MeshBasicMaterial({ color: '#ffe040', transparent: true, opacity: 0.9, toneMapped: false })); m.visible = false; g.scene.add(m); this.marks.push(m); } }
    this.course = { ...o, i: 0, t: 0 }; this.courseShow(); g.ui.toast(`${o.name}　スタート！`, 'good'); g.audio.tone(880, 0.3, { vol: 0.1 });
  },
  courseShow() { const c = this.course, n = c.pts.length; this.marks.forEach((m, k) => { const i = c.i + k; m.visible = i < n; if (i >= n) return; const q = this.at(...c.pts[i]), b = c.pts[Math.max(0, i - 1)], e = c.pts[i], nx = c.pts[Math.min(n - 1, i + 1)]; m.position.set(q.x, q.y + (c.air ? 0.2 : 0.75), q.z); m.scale.setScalar(c.r || 1); m.rotation.y = Math.atan2(nx[0] - b[0] || e[0] - b[0], nx[2] - b[2] || e[2] - b[2] || 1); m.material.color.set(k === 0 ? c.color || '#ffe040' : '#ffffff'); m.material.opacity = [0.95, 0.5, 0.25][k]; }); },
  courseTick(dt) {
    const g = this.g, c = this.course, p = g.player.pos; c.t += dt; const q = this.at(...c.pts[c.i]); this.marks[0].material.opacity = 0.75 + 0.25 * Math.sin(g.time * 8);
    if (Math.hypot(p.x - q.x, p.z - q.z, c.air ? p.y + 0.15 - q.y : Math.max(0, Math.abs(p.y - q.y) - 0.8)) < (c.r || 1) * 1.05 + 0.2) { c.i++; g.audio.tone(660 + c.i * 60, 0.14, { to: 990 + c.i * 60, vol: 0.09 }); if (c.i >= c.pts.length) { this.course = null; for (const m of this.marks) m.visible = false; const t = c.t; this.run(() => c.win(t), true); return; } this.courseShow(); g.ui.toast(`${c.i} / ${c.pts.length}`); }
    if (c.t > c.time) { this.course = null; for (const m of this.marks) m.visible = false; this.run(() => c.lose(), true); }
  },
  // 1にち 1かいの できごとの てん
  day1(k, p, r, label, fn, o = {}) { const S = this, d = this.st.daily; return { p, r, dy: o.dy || 0.9, label, first: o.first, show: () => S.g.away === o.area && !S.course && !d[k] && (!o.when || o.when()), fn: async () => { const v = await fn.call(S); if (v !== false) S.st.daily[k] = 1; } }; },
  // たべもの
  feed(n, hp = 1) { const st = this.st, g = this.g; g.audio.eat(); st.hunger = Math.min(100, st.hunger + n); st.flags.ate = true; st.hp = Math.min(this.maxHp(), Math.round(st.hp + this.maxHp() * hp)); },
  moodLine(a) { return pick(a); }, lim: clamp,
};
void ORIGIN;
