// ねこライフ：ぜんたいを つなぐ
import * as THREE from './three.js';
import { makeMaterials } from './tex.js';
import { buildTown } from './town.js';
import { Env } from './env.js';
import { Cat, COATS, BODIES, FACES, SEXES } from './cat.js';
import { Input } from './input.js';
import { Player, CameraRig } from './player.js';
import { UI, bindTouch } from './ui.js';
import { Sound } from './audio.js';
import { PICK } from './catvoice.js';
import { Npcs, CAST } from './npc.js';
import { Aura } from './aura.js';
import { Battle, MOVES, SKY, SKY_IDS, spMoves, movesFor, statsFor, xpNeed, maxLv, SP2 } from './battle.js';
import { Story, ITEMS, COLLAR, CAT_LIST, CITY_CATS, PEOPLE_LIST } from './story.js';
import { ENDINGS } from './story3.js';
import { Live } from './live.js';
import { MapView } from './map.js';
import { areaAt, AIR } from './areas.js';
import { Rides } from './rides.js';
import { wear } from './wear.js';
import { showNews, seenNews } from './news.js';

const SAVE_KEY = 'neko-no-machi-v1';
const HOUR = 32; // ゲームの 1じかん ＝ 32びょう（1日 ＝ 13分ほど）
const START = [0.6, 0.02, 37.2, Math.PI];
const newState = () => ({ v: 1, name: 'タマ', coat: 'saba', sex: 'm', body: 'normal', face: 'pacchiri', voice: 'suzu', pos: START.slice(), clock: 6.5, day: 1, hp: 30, hunger: 70, lv: 1, xp: 0, home: null, mate: null, follower: null, rel: {}, aff: { tome: 0, sora: 0, gen: 0, eki: 0, hama: 0 }, flags: { himeSplit: 1 }, daily: {}, spots: {}, items: { fish: 0, teaser: 0, matatabi: 0, kai: 0 }, wins: {}, endings: {}, kids: [], nest: null, walk: false, boss: 0, aura: true, marks: {}, kings: {}, cspots: {}, work: {}, photo: '', wear: {}, royal: {}, sky: { stars: {} } });
const _p = new THREE.Vector3();
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

class Game {
  constructor() {
    const canvas = (this.canvas = document.getElementById('view'));
    const renderer = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    // ふるい タブレットや スマホ（iPadOS 16 まで など）は メモリが すくないので、かるい えで はじめる
    this.weak = navigator.maxTouchPoints > 1 && !(window.URL && URL.canParse);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.weak ? Math.min(1.75, Math.max(1, Math.sqrt(8e5 / (innerWidth * innerHeight || 1)))) : 1.75)); // がめんが ちいさい スマホは すこし こまかく
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.04, 1500);
    this.M = makeMaterials();
    this.town = buildTown(this.scene, this.M);
    this.env = new Env(this.scene, renderer, this.M, this.town);
    if (this.weak) this.env.sun.shadow.mapSize.set(1024, 1024);
    this.audio = new Sound();
    this.ui = new UI(this.audio);
    this.input = new Input(canvas);
    this.touch = bindTouch(this.input);
    document.getElementById('s-run').addEventListener('pointerdown', (e) => { e.preventDefault(); this.input.virt.hits.add('run'); });
    this.state = newState();
    this.mode = 'title'; this.time = 0; this.timers = []; this.tweens = []; this.saveT = 45; this.stepT = 0; this.regen = 0; this.meowCd = 0; this.chatT = 8;
    this.player = null; this.makeCat(this.state);
    this.rig = new CameraRig(this.camera, this.town.col);
    this.npcs = new Npcs(this);
    this.live = new Live(this);
    this.rides = new Rides(this);
    this.battle = new Battle(this);
    this.story = new Story(this);
    this.map = new MapView(this);
    document.getElementById('mapbtn').addEventListener('click', (e) => { e.currentTarget.blur(); this.input.virt.hits.add('map'); });
    const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); };
    addEventListener('resize', resize); resize(); this.resize = resize;
    const wake = () => this.audio.start();
    addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  }

  makeCat(lk) {
    const old = this.player && this.player.cat;
    if (old) { this.scene.remove(old.group); old.dispose(); }
    const cat = new Cat(lk.coat, { seed: 2, body: lk.body, face: lk.face, sex: lk.sex }); this.scene.add(cat.group);
    if (this.player) this.player.cat = cat; else this.player = new Player(cat, this.town.col);
    this.player.onJump = () => this.audio.jump();
    this.player.onLand = (v) => { if (v > 2.5) this.audio.land(v); };
  }

  // いまいる場所で、見た目を えらぶ（パネルに かくれないよう 猫を はしに よせる）
  async chooseLook() {
    const pl = this.player, p = pl.pos, y = pl.m.yaw, wide = this.camera.aspect > 1.05;
    pl.pose = 'sit'; pl.forcePose = null; pl.idle = 0;
    const a = y - 0.12, fx = Math.sin(a), fz = Math.cos(a), sd = wide ? 0.27 : 0, dy = wide ? 0 : -0.2, D = wide ? 1.12 : 1.5;
    const ox = fz * sd, oz = -fx * sd;
    this.rig.cine = { pos: new THREE.Vector3(p.x + fx * D + ox, p.y + 0.3 + dy, p.z + fz * D + oz), look: new THREE.Vector3(p.x + ox, p.y + 0.2 + dy, p.z + oz), fov: 40, snap: true };
    return this.ui.make({ sex: SEXES, coat: COATS, body: BODIES, face: FACES, voice: PICK }, this.state, (lk, sing) => { this.audio.me = lk.voice; if (sing) { this.player.cat.play('meow', 0.6); return; } if (!this.sameLook(lk)) this.makeCat(lk); });
  }
  // あそんでいる とちゅうで 見た目を かえる
  async changeLook() {
    const st = this.state, pl = this.player;
    if (this.mode !== 'play' || this.story.busy) return; if (!pl.m.grounded) { this.ui.toast('じめんに おりてからに しよう'); return; }
    this.setFirstPerson(false); this.mode = 'make'; this.ui.hud(false);
    const r = await this.chooseLook();
    Object.assign(st, r); pl.cat.setCollar(COLLAR[st.home] || null); pl.pose = 'stand';
    this.rig.cine = null; this.rig.snap(pl); this.mode = 'play'; this.ui.hud(true); this.save();
  }
  sameLook(lk) { const c = this.player.cat; return c.coatId === lk.coat && c.bodyId === (lk.body || 'normal') && c.faceId === (lk.face || 'pacchiri') && c.sexId === (lk.sex || 'm'); }

  // ---- はじまり ----
  async boot(hot) {
    const ui = this.ui, pl = this.player;
    ui.loaded();
    if (hot && hot.v === 1 && hot.flags && hot.flags.intro) { this.state = this.fill(hot); this.begin(false); return; }
    const saved = this.loadSave();
    this.mode = 'title'; ui.hud(false); pl.cat.group.visible = false;
    this.rig.cine = { pos: new THREE.Vector3(0, 11, 30), look: new THREE.Vector3(0, 2.5, -3), fov: 50, snap: true };
    const v = await ui.title(!!saved);
    this.audio.start();
    if (v === 'load') { await ui.fade(true); this.state = saved; this.begin(false); return; }
    // ねこを えらぶ
    this.mode = 'make'; this.state = newState(); pl.cat.group.visible = true;
    pl.m.place(7.8, 1.0, 24.85, 0.5);
    Object.assign(this.state, await this.chooseLook());
    await ui.fade(true);
    this.begin(true);
  }

  begin(isNew) {
    const st = this.state, pl = this.player, ui = this.ui;
    if (!this.sameLook(st)) this.makeCat(st);
    this.audio.me = st.voice;
    pl.cat.group.visible = true; pl.cat.setCollar(COLLAR[st.home] || null);
    pl.m.place(st.pos[0], st.pos[1], st.pos[2], st.pos[3]); pl.pose = 'stand'; pl.forcePose = null; pl.lock = false;
    this.rig.cine = null; this.setFirstPerson(false); this.rig.snap(pl);
    this.mode = 'play'; ui.hud(true);
    for (const c of this.npcs.all()) { if (c.mode === 'follow') c.mode = 'idle'; c.setAnchor(''); }
    this.rides.end(); pl.stopFly(); pl.m.frozen = false; this.cityOn = undefined; this.story.setArea(areaAt(st.pos[0], st.pos[2])); this.story.zone = ''; this.story.defineNest(); this.story.schedule(true); this.story.routeBegin();
    if (st.follower && this.npcs.cats[st.follower]) { const c = this.npcs.cats[st.follower]; c.place(st.pos[0] - Math.sin(st.pos[3]) * 0.5, st.pos[1], st.pos[2] - Math.cos(st.pos[3]) * 0.5, st.pos[3]); c.follow(true); }
    if (isNew) seenNews(); if (isNew) this.story.run(() => this.story.intro());
    else { ui.fade(false); ui.toast(`${st.day}にちめ。おかえり、${st.name}`, 'good'); this.story.run(() => showNews(this)); }
  }

  // ---- 小さな 道具 ----
  wait(sec) { return new Promise((r) => this.timers.push({ t: sec, fn: r })); }
  // オーラを つける（けすときは setAura(null)）
  setAura(who, colors) { if (this.auraFx) { this.auraFx.dispose(); this.auraFx = null; } if (who) this.auraFx = new Aura(this.scene, who, { n: this.weak ? 30 : 60, ...colors }); }
  // じぶんの オーラ：ミケばあに かつと まとえる（st.aura で オン・オフ）。みためを かえたら つけなおす
  myAura(dt) {
    const pl = this.player, st = this.state, on = st.aura && st.flags.sp_mikeba && (this.mode === 'play' || this.mode === 'battle') && pl.cat.group.visible && !pl.cat.ghost;
    if (this.myFx && (!on || this.myFx.cat !== pl.cat)) { this.myFx.dispose(); this.myFx = null; }
    if (on && !this.myFx) this.myFx = new Aura(this.scene, pl, { n: this.weak ? 26 : 48, power: 1 });
    if (this.myFx && !this.ui.menu) this.myFx.update(dt, this.camera);
  }
  // じぶんの おうかん・マント・ベルト（st.wear で オン・オフ）。みためを かえたら つけなおす
  myWear() {
    const st = this.state, c = this.player.cat, w = st.wear || {}, f = st.flags || {}, on = this.mode !== 'title' && this.mode !== 'make' && !c.ghost, L = [];
    if (on && f.crowned && w.crown) L.push(['crown']); if (on && (f.crowned || f.champ) && w.cape) L.push(['cape', w.cape]); if (on && f.champ && w.belt) L.push(['belt']); if (on && f.gotWings && w.wings) L.push(['wings']);
    const key = L.join('|'); if (this.wearKey === key && this.wearCat === c) return;
    this.wearKey = key; if (this.wearCat === c) for (const x of this.wears || []) x.dispose(); this.wearCat = c; this.wears = L.map(([k, color]) => wear(c, k, { color }));
  }
  tween(dur, fn) { return new Promise((r) => this.tweens.push({ t: 0, dur, fn, r })); }
  screenPos(v) { _p.copy(v).project(this.camera); const r = this.canvas.getBoundingClientRect(); return { x: (_p.x * 0.5 + 0.5) * r.width, y: (-_p.y * 0.5 + 0.5) * r.height }; }
  pushPlayer(nx, nz, pen) { const m = this.player.m, x = m.pos.x, z = m.pos.z; this.town.col.move(m.pos, m.r, m.h, nx * pen, nz * pen, 0.2, null); if (m.grounded) m.holdEdge(x, z); } // おされても ふちから おちない
  newDay() { this.state.day++; this.state.daily = {}; }
  addHours(h) { const st = this.state; st.clock += h; if (st.clock >= 24) { st.clock -= 24; this.newDay(); } }
  setFirstPerson(on) { this.rig.fp = on; this.env.catEye = on; this.player.cat.setGhost(on); if (on) { this.rig.yaw = this.player.m.yaw + Math.PI; this.rig.pitch = 0; } else this.rig.pitch = 0.2; }
  gainXp(n) {
    const st = this.state, out = [];
    st.xp += n;
    while (st.lv < maxLv(st) && st.xp >= xpNeed(st.lv)) {
      st.xp -= xpNeed(st.lv); st.lv++; st.hp = statsFor(st.lv).maxHp;
      out.push(`${st.name}の レベルが ${st.lv}に あがった！`);
      for (const id in MOVES) if (MOVES[id].lv === st.lv) out.push(`あたらしい わざ「${MOVES[id].name}」を おぼえた！`);
    }
    return out;
  }
  save() {
    if (this.mode !== 'play') return false;
    const st = this.state, m = this.player.m;
    if (m.grounded && !this.story.busy) st.pos = [+m.pos.x.toFixed(2), +m.pos.y.toFixed(2), +m.pos.z.toFixed(2), +m.yaw.toFixed(2)];
    // かえり値：のこせたか（保存できない場所でも あそべる）
    try { const s = JSON.stringify(st); localStorage.setItem(SAVE_KEY, s); return localStorage.getItem(SAVE_KEY) === s; } catch (e) { return false; }
  }
  // ふるい きろくに ない こうもくを おぎなう
  fill(s) {
    const b = newState(), n = Object.assign(b, s, { aff: Object.assign(b.aff, s.aff), items: Object.assign(b.items, s.items) }), f = n.flags;
    // まえの セーブ：べつの ひとと おなじ なまえの しるしを つかっていたので、あたらしい しるしに うつす
    if (f.obaaMet && n.aff.shimaobaa > 0) f.shimaobaaMet = 1; if (f.soraMet && n.aff.kodomoA > 0) f.kodomoAMet = 1;
    // まえの セーブ：ぶとうじまの ヒメが、ひかりまちの ヒメと おなじ しるしを つかって いた
    const ar = n.arena && n.arena.run, sw = (a) => a.map((k) => (k === 'hime' ? 'himeA' : k)); if (ar && !ar.rows[0].includes('himeA')) { ar.foes = sw(ar.foes); ar.rows = ar.rows.map(sw); }
    if (f.arenaIn && f.met_hime && !f.himeSplit) { f.met_himeA = 1; n.rel.himeA = n.rel.hime; if (n.wins.hime) { n.wins.himeA = n.wins.hime; delete n.wins.hime; } if (!f.eastDone) { delete f.met_hime; delete n.rel.hime; } if (n.follower === 'hime' && areaAt(n.pos[0], n.pos[2]) === 'arena') n.follower = 'himeA'; }
    f.himeSplit = 1;
    return n;
  }
  loadSave() {
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.v === 1 && s.name && s.flags) return this.fill(s); } catch (e) { /* なし */ }
    return null;
  }
  // いまの きもちに あった なきかた（なければ いつもの こえ）
  mood() {
    const st = this.state, r = Math.random(), mate = st.mate && this.npcs.cats[st.mate];
    if (st.hp < statsFor(st.lv).maxHp * 0.25) return 'kasu';
    if (mate && mate.active && mate.dist < 3) return r < 0.5 ? 'kurunya' : r < 0.8 ? 'kuru' : null;
    if (st.hunger < 20 && r < 0.6) return 'amae';
    for (const id in this.npcs.people) { const h = this.npcs.people[id]; if (h.active && h.dist < 3) return r < 0.4 ? 'amae' : r < 0.6 ? 'ask' : null; }
    return null;
  }
  // ちかくの ねこが、ときどき ひとりで なく
  chatter(dt) {
    this.chatT -= dt; if (this.chatT > 0) return; this.chatT = 9 + Math.random() * 14;
    const L = this.npcs.all().filter((c) => c.active && c.dist < 7 && !c.def.stray); if (!L.length) return;
    const c = L[(Math.random() * L.length) | 0], v = Math.max(0.02, 0.1 - c.dist * 0.012);
    if (c.pose === 'sleep') { if (c.dist < 2.5) this.audio.meow(c.def.voice, 0.6, v * 0.6, 'nn'); return; }
    this.audio.meow(c.def.voice, Math.random() < 0.6 ? 0.6 : 1, v); c.cat.play('meow', 0.6);
  }
  meow() {
    if (this.meowCd > 0) return; this.meowCd = 0.9;
    const pl = this.player; this.audio.meow(1, Math.random() < 0.5 ? 0.7 : 1, 0.2, this.mood()); pl.cat.play('meow', 0.6);
    for (const c of this.npcs.all()) if (c.active && c.dist < 6 && !c.def.stray && c.pose !== 'sleep') { const d = c.dist; this.timers.push({ t: 0.5 + d * 0.08, fn: () => { this.audio.meow(c.def.voice, 0.7, Math.max(0.03, 0.14 - d * 0.015)); c.cat.play('meow', 0.6); } }); }
    for (const id in this.npcs.people) { const h = this.npcs.people[id]; if (h.active && h.dist < 4.5) { h.nod = 0.35; h.jiggle(0.9); } }
  }

  // ---- メニュー ----
  openMenu(start = 0) {
    const st = this.state, S = this.story, ui = this.ui;
    const tabs = [
      { name: 'やること', render: (b) => {
        const g = S.goals(); b.appendChild(el('h2', '', 'ものがたり'));
        for (const [t, done] of g.main) b.appendChild(el('div', 'goal' + (done ? ' done' : ''), t));
        b.appendChild(el('h2', '', 'みなと')).style.marginTop = '0.8em';
        for (const [t, done] of g.port) b.appendChild(el('div', 'goal' + (done ? ' done' : ''), t));
        for (const [k, nm] of [['boss', 'ボスねこへの みち'], ['family', 'かぞく'], ['home', 'まちの いえと おみせ'], ['weather', 'あさと あめの ひ'], ['island', 'ねこじま'], ['sky', 'たかい ところの ねこと ひっさつわざ'], ['outskirts', 'うらやまと ねこがわ'], ['westhill', 'にしの おか'], ['heir', 'つぎの ボス'], ['trip', 'ひかりまちへの たび'], ['lost', 'まいごの コハク'], ['city', 'ひかりまちの くらし'], ['king', 'ねこの おうこく'], ['arena', 'にゃんこワン ぶとうたいかい'], ['snow', 'ゆきやま おんせんむら'], ['cloud', 'くもの うえの くに'], ['cityeast', 'ひがし ひかり（ひかりまちの ひがしがわ）'], ['friends', 'みんな ともだち']]) if (g[k].length) { b.appendChild(el('h2', '', nm)).style.marginTop = '0.8em'; for (const [t, done] of g[k]) b.appendChild(el('div', 'goal' + (done ? ' done' : ''), t)); }
        b.appendChild(el('h2', '', 'そのほか')).style.marginTop = '0.8em';
        for (const [t, done] of g.opt) b.appendChild(el('div', 'goal' + (done ? ' done' : ''), t));
        // いま やることが みえる ところまで すすめる
        const n = [...b.querySelectorAll('.goal')].find((x) => !x.classList.contains('done')); setTimeout(() => { if (n && n.isConnected) b.scrollTop = Math.max(0, n.offsetTop - b.offsetTop - b.clientHeight * 0.45); }, 0);
      } },
      { name: 'ねこたち', render: (b) => {
        b.appendChild(el('h2', '', 'なかよし'));
        const tb = el('table'); const nf = S.nFriends(); b.appendChild(el('p', '', `まちの ねこ みんなと ♥3に なると……？　（${nf}/12）`)).style.opacity = '0.75';
        for (const id of [...CAT_LIST, ...(st.flags.cityIn || st.flags.kohakuMet ? CITY_CATS : [])]) {
          const met = st.rel[id] !== undefined || st.daily['t_' + id]; const tr = el('tr');
          tr.appendChild(el('td', '', met ? CAST[id].name : '？？？'));
          const h = S.hearts(id), hc = el('td', 'hearts'); hc.appendChild(document.createTextNode('♥'.repeat(h))); hc.appendChild(el('i', '', '♥'.repeat(5 - h))); tr.appendChild(hc);
          tr.appendChild(el('td', '', met ? (h >= 2 ? 'すきな もの：' + ITEMS[CAST[id].like] : 'すきな もの：？') + (st.mate === id ? '　★カップル' : '') + (st.follower === id ? '　いっしょに いる' : '') : ''));
          tb.appendChild(tr);
        }
        b.appendChild(tb); S.newCats(b);
        b.appendChild(el('h2', '', 'たかい ところの ねこ')).style.marginTop = '0.8em';
        const sk = el('table');
        for (const id of SKY_IDS) { const tr = el('tr'), ok = st.flags['sp_' + id]; tr.appendChild(el('td', '', `${ok ? '★' : '☆'} ${st.flags['met_' + id] ? CAST[id].name : '？？？'}`)); tr.appendChild(el('td', '', `レベル ${CAST[id].lv}`)); tr.appendChild(el('td', '', ok ? `「${MOVES[SKY[id].move].name}」を おしえて くれた` : SKY[id].hint)); sk.appendChild(tr); }
        b.appendChild(sk);
        if (st.flags.bossRoute) { b.appendChild(el('h2', '', 'まちの してんのう')).style.marginTop = '0.8em'; const kt = el('table'); for (const q of this.town.points.posts) { const k = CAST[q.foe], tr = el('tr'), w = st.kings[q.foe]; tr.appendChild(el('td', '', `${w ? '★' : '☆'} ${k.title}`)); tr.appendChild(el('td', '', `レベル ${k.lv}`)); tr.appendChild(el('td', '', w ? 'かった！' : `よるの ${q.name}`)); kt.appendChild(tr); } b.appendChild(kt); }
        if (st.kids.length) { b.appendChild(el('h2', '', 'こどもたち')).style.marginTop = '0.8em'; const kt = el('table'); for (const k of st.kids) { const tr = el('tr'); tr.appendChild(el('td', '', k.name)); tr.appendChild(el('td', '', `${COATS[k.coat].name}・${SEXES[k.sex].name}`)); tr.appendChild(el('td', '', st.flags.kidsGrown ? 'いちにんまえ' : `うまれて ${st.day - k.born}にち　かり ${'★'.repeat(k.skill)}${'☆'.repeat(3 - k.skill)}`)); kt.appendChild(tr); } b.appendChild(kt); }
        b.appendChild(el('h2', '', 'にんげん')).style.marginTop = '0.8em';
        const t2 = el('table');
        for (const [k, nm, flag] of PEOPLE_LIST) { const tr = el('tr'); tr.appendChild(el('td', '', st.flags[flag] ? nm : '？？？')); const n = Math.min(5, st.aff[k] || 0), hc = el('td', 'hearts'); hc.appendChild(document.createTextNode('♥'.repeat(n))); hc.appendChild(el('i', '', '♥'.repeat(5 - n))); tr.appendChild(hc); tr.appendChild(el('td', '', st.home === k ? 'かいぬし' : '')); t2.appendChild(tr); }
        b.appendChild(t2);
      } },
      { name: 'もちもの', render: (b) => {
        b.appendChild(el('h2', '', 'もちもの'));
        const it = st.items, max = statsFor(st.lv).maxHp;
        const row = (name, n, note, label, fn) => { const r = el('div', 'row'); r.style.alignItems = 'center'; r.appendChild(el('span', '', `${name}　${n}こ`)); r.appendChild(el('small', '', note)).style.opacity = '0.75'; if (label && n > 0) { const bt = el('button', 'btn', label); bt.addEventListener('click', fn); r.appendChild(bt); } b.appendChild(r); };
        row('さかな', it.fish, 'たべると おなかが ふくれる。おくりものにも なる', 'たべる', () => { it.fish--; st.hunger = Math.min(100, st.hunger + 45); st.hp = Math.min(max, st.hp + 5); st.flags.ate = true; this.audio.eat(); ui.toast('さかなを たべた。おいしい！', 'good'); ui.refreshMenu(); });
        row('またたび', it.matatabi, 'かぐと きあいが まんたんに なる', 'においを かぐ', () => { it.matatabi--; st.hp = max; this.audio.purr(1.5); ui.toast('ふにゃ〜…… きあいが まんたんに なった', 'good'); ui.refreshMenu(); });
        row('ねこじゃらし', it.teaser, 'ねこへの おくりもの', '', null);
        row('さくらがい', it.kai, 'はまべの たからもの。おくりものに', '', null);
        if (st.flags.fueGot && !st.flags.fueDone) row('きんいろの ふえ', 1, 'えきちょうさんの おとしもの かも', '', null);
        b.appendChild(el('p', '', 'おくりものは、ねこに はなしかけて「おくりものを する」で わたせます。')).style.opacity = '0.75';
      } },
      { name: 'じぶん', render: (b) => {
        const s = statsFor(st.lv);
        b.appendChild(el('h2', '', `${st.name}（${COATS[st.coat].name}・${SEXES[st.sex || 'm'].name}）`));
        const tb = el('table'); const add = (k, v) => { const tr = el('tr'); tr.appendChild(el('th', '', k)); tr.appendChild(el('td', '', v)); tb.appendChild(tr); };
        add('レベル', `${st.lv}${st.lv < maxLv(st) ? `　（つぎまで あと ${xpNeed(st.lv) - st.xp}）` : '　（さいこう）'}`);
        add('きあい', `${Math.round(st.hp)} / ${s.maxHp}`); add('おなか', `${Math.round(st.hunger)} / 100`);
        add('いきかた', st.home === 'tome' ? 'トメさんの いえの ねこ' : st.home === 'sora' ? 'ソラの いえの ねこ' : st.home === 'stray' ? 'のらねこ' : 'まだ きめていない');
        if (st.boss) add('よばれかた', st.flags.heir ? 'せんだいの ボス' : 'まちの ボス');
        add('カップル', st.mate ? CAST[st.mate].name : 'いない');
        add('けんかに かった かず', '' + Object.values(st.wins).reduce((a, n) => a + n, 0));
        b.appendChild(tb);
        const lr = el('div', 'row'), lb = el('button', 'btn', 'みための へんこう'); lb.addEventListener('click', () => { ui.closeMenu(); this.changeLook(); }); lr.appendChild(lb);
        if (st.flags.sp_mikeba) { const ab = el('button', 'btn' + (st.aura ? ' main' : ''), `むらさきの オーラ：${st.aura ? 'オン' : 'オフ'}`); ab.setAttribute('aria-pressed', !!st.aura); ab.addEventListener('click', () => { st.aura = !st.aura; this.audio.ui('ok'); this.save(); ui.refreshMenu(); }); lr.prepend(ab); }
        b.appendChild(lr); this.story.wearRow(b);
        b.appendChild(el('h2', '', 'おぼえた わざ')).style.marginTop = '0.8em';
        const t2 = el('table');
        for (const id of movesFor(st.lv)) { const m = MOVES[id], tr = el('tr'); tr.appendChild(el('td', '', m.name)); tr.appendChild(el('td', '', m.cost ? 'スタミナ ' + m.cost : 'スタミナ 0')); tr.appendChild(el('td', '', m.info)); t2.appendChild(tr); }
        b.appendChild(t2);
        b.appendChild(el('h2', '', `ひっさつわざ　${S.nSky()} / ${SKY_IDS.length}`)).style.marginTop = '0.8em';
        const t3 = el('table');
        for (const id of SKY_IDS) { const m = MOVES[SKY[id].move], ok = st.flags['sp_' + id], tr = el('tr'); tr.appendChild(el('td', '', ok ? m.name : '？？？')); tr.appendChild(el('td', '', ok ? 'スタミナ ' + m.cost : '')); tr.appendChild(el('td', '', ok ? m.info : `${SKY[id].hint}の ねこに かつ`)); t3.appendChild(tr); }
        if (st.flags.sp_mikeba) { const m = MOVES.mikeran, tr = el('tr'); tr.appendChild(el('td', '', '★ ' + m.name)); tr.appendChild(el('td', '', 'スタミナ ' + m.cost)); tr.appendChild(el('td', '', m.info)); t3.appendChild(tr); }
        for (const [fl, mv] of SP2) if (st.flags[fl]) { const m = MOVES[mv], tr = el('tr'); tr.appendChild(el('td', '', '★ ' + m.name)); tr.appendChild(el('td', '', 'スタミナ ' + m.cost)); tr.appendChild(el('td', '', m.info)); t3.appendChild(tr); }
        b.appendChild(t3);
        const nx = Object.values(MOVES).filter((m) => m.lv > st.lv && !m.sp).sort((a, c) => a.lv - c.lv)[0];
        b.appendChild(el('p', '', (nx ? `つぎの わざは レベル ${nx.lv}で おぼえる。` : 'わざは ぜんぶ おぼえた！') + 'けんかに かったり、あたらしい ばしょや できごとに であうと、けいけんが たまって レベルが あがる。')).style.opacity = '0.75';
      } },
      { name: 'ばしょ', render: (b) => {
        const n = Object.keys(st.spots).length; b.appendChild(el('h2', '', `おきにいりの ばしょ　${n} / ${this.town.spots.length}`));
        b.appendChild(el('p', '', 'たかい ところや、ひとめに つかない ところを さがしてみよう。ぜんぶ みつけると……？')).style.opacity = '0.75';
        if (st.flags.cityIn) { b.appendChild(el('h2', '', `ひかりまちの ばしょ　${Object.keys(st.cspots).length} / ${this.town.city.spots.length}`)); for (const s of this.town.city.spots) b.appendChild(el('div', 'goal' + (st.cspots[s.id] ? ' done' : ''), st.cspots[s.id] ? s.name : `？？？　（${S.areaOf(s)}）`)); b.appendChild(el('h2', '', 'ねこのまち')).style.marginTop = '0.8em'; }
        if (st.flags.islandIn) { const ip = st.ispots || {}; b.appendChild(el('h2', '', `ねこじまの ばしょ　${Object.keys(ip).length} / ${this.town.island.spots.length}`)); for (const s of this.town.island.spots) b.appendChild(el('div', 'goal' + (ip[s.id] ? ' done' : ''), ip[s.id] ? s.name : '？？？　（ねこじま）')); if (!st.flags.cityIn) b.appendChild(el('h2', '', 'ねこのまち')).style.marginTop = '0.8em'; }
        S.newSpots(b);
        for (const s of this.town.spots) b.appendChild(el('div', 'goal' + (st.spots[s.id] ? ' done' : ''), st.spots[s.id] ? s.name : `？？？　（${S.areaOf(s)}）`));
      } },
      { name: 'そうさ', render: (b) => {
        b.appendChild(el('h2', '', 'キーボードと マウス'));
        const tb = el('table'); const add = (k, v, p) => { const tr = el('tr'); tr.appendChild(el('th', '', k)); tr.appendChild(el('td', '', v)); tr.appendChild(el('td', '', p)); tb.appendChild(tr); };
        add('あるく', 'W A S D', 'ひだりスティック'); add('みまわす', 'マウスを ドラッグ／やじるしキー', 'みぎスティック'); add('はしる／あるく（おすたびに きりかえ）', 'シフト', 'RT'); add('ジャンプ', 'スペース（ながおしで たかく）', 'A');
        add('はなす・しらべる', 'E', 'X'); add('にゃーと なく', 'Q', 'Y'); add('しのびあし', 'C', 'LT'); add('すわる・ふせる', 'Z', 'B'); add('ねこの めで みる', 'V', 'みぎスティックを おす'); add('ちず', 'M', 'セレクト'); add('メニュー', 'タブ', 'スタート'); add('カメラの きょり', 'マウスホイール', '');
        b.appendChild(tb);
        b.appendChild(el('p', '', 'へりに まえあしが とどけば、よじのぼれます。おりる ときも ジャンプです。しのびあしなら、くるまや えんがわの したにも もぐれます。')).style.opacity = '0.8';
      } },
      { name: 'きろく', render: (b) => {
        const E = S.endings(); b.appendChild(el('h2', '', `エンディング　${S.endCount()} / ${ENDINGS.length}`));
        const et = el('table'); for (const e of ENDINGS) { const tr = el('tr'); tr.appendChild(el('td', '', E[e.id] ? `★ ${e.name}` : '？？？')); tr.appendChild(el('td', '', E[e.id] ? `${E[e.id]}にちめ` : e.hint)); et.appendChild(tr); } b.appendChild(et);
        b.appendChild(el('p', '', 'エンディングの あとも、そのまま つづきから あそべます。')).style.opacity = '0.75';
        b.appendChild(el('h2', '', 'きろく')).style.marginTop = '0.8em';
        b.appendChild(el('p', '', 'ねた とき、できごとの あと、それと ときどき、じどうで きろく されます。'));
        const r = el('div', 'row'), nw = el('button', 'btn', 'あたらしく なった ところ'); nw.addEventListener('click', () => { ui.closeMenu(); this.story.run(() => showNews(this, true)); });
        const sv = el('button', 'btn main', 'いま きろくする'); sv.addEventListener('click', () => { const done = this.save(); this.audio.ui('ok'); if (done) ui.toast('きろく しました', 'good'); else ui.toast('きろく できませんでした。この ばしょでは のこせません'); ui.closeMenu(); }); r.appendChild(sv);
        const mu = el('button', 'btn', this.audio.muted ? 'おとを だす' : 'おとを けす'); mu.addEventListener('click', () => { this.audio.setMuted(!this.audio.muted); ui.refreshMenu(); }); r.appendChild(mu);
        const rs = el('button', 'btn', 'さいしょから やりなおす'); let armed = false;
        r.appendChild(nw); rs.addEventListener('click', () => { if (!armed) { armed = true; rs.textContent = 'ほんとうに けす？ もういちど おす'; return; } try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* なし */ } ui.closeMenu(); this.restart(); }); r.appendChild(rs);
        b.appendChild(r);
      } },
    ];
    ui.openMenu(tabs, start);
  }
  async restart() { this.mode = 'title'; this.player.stopFly(); this.ui.hud(false); await this.ui.fade(true); this.timers.length = 0; this.tweens.length = 0; this.state = newState(); this.story.busy = false; this.story.setCity(false); this.ui.fade(false); this.boot(null); }

  // ---- まいフレーム ----
  tick(dt) {
    this.time += dt;
    const ui = this.ui, st = this.state, pl = this.player, inp = this.input;
    const btn = inp.poll(dt);
    const wasModal = ui.modal;
    ui.update(dt, btn);
    if (!ui.menu) {
      for (let i = this.timers.length - 1; i >= 0; i--) { const t = this.timers[i]; t.t -= dt; if (t.t <= 0) { this.timers.splice(i, 1); t.fn(); } }
      for (let i = this.tweens.length - 1; i >= 0; i--) { const t = this.tweens[i]; t.t += dt / t.dur; t.fn(Math.min(1, t.t)); if (t.t >= 1) { this.tweens.splice(i, 1); t.r(); } }
    }
    if (this.mode === 'title') {
      const a = this.time * 0.045 + 0.5, c = this.rig.cine;
      if (c) { c.pos.set(Math.sin(a) * 31, 10.5, Math.cos(a) * 31 - 3); c.rate = 20; }
      this.rig.update(dt, null, pl); this.env.update(9.5, c ? c.look : pl.pos, dt);
    } else if (this.mode === 'make') {
      pl.m.yaw += dt * 0.55; pl.update(dt, null, 0, this.env); this.rig.update(dt, null, pl); this.env.update(9.5, pl.pos, dt);
    } else {
      const free = this.mode === 'play' && !wasModal && !ui.modal && !this.story.busy;
      this.meowCd -= dt;
      if (free) {
        if (btn.menu) this.openMenu();
        else if (btn.map) this.map.open();
        else {
          if (btn.view) this.setFirstPerson(!this.rig.fp);
          if (btn.meow) this.meow();
          const t = this.story.target();
          ui.prompt(t ? t.label : null, this.touch && inp.lastDevice !== 'pad' ? '' : inp.lastDevice === 'pad' ? 'X' : 'E');
          if (t && btn.act) this.story.run(t.fn);
        }
      } else ui.prompt(null);
      const ctl = free && !ui.menu;
      if (ctl && btn.runHit) { inp.runOn = !inp.runOn; if (inp.runOn) inp.virt.down.delete('sneak'); } // しのびあしの ままだと はしれないので とく
      btn.run = inp.runOn && st.hunger > 0; ui.runState(inp.runOn, inp.virt.down.has('sneak'));
      pl.canFly = !!(st.flags && st.flags.fly) && !this.rides.on; pl.air = AIR[this.area || 'town']; pl.airO = this.story.origin; pl.hover = this.mode === 'play' && (!this.story.busy || this.story.inAir); pl.update(dt, ctl ? inp : null, this.rig.yaw, this.env);
      this.npcs.update(dt, this);
      if (this.auraFx && !ui.menu) this.auraFx.update(dt, this.camera);
      if (this.mode === 'play') for (const c of this.npcs.all()) {
        if (!c.active || c.hold || c.dist > 0.6) continue;
        const dx = pl.pos.x - c.pos.x, dz = pl.pos.z - c.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.24 && d > 1e-4 && Math.abs(pl.pos.y - c.pos.y) < 0.3) this.pushPlayer(dx / d, dz / d, 0.24 - d);
      }
      this.rig.update(dt, ctl ? inp : null, pl);
      if (ctl) {
        this.chatter(dt);
        st.clock += dt / HOUR; if (st.clock >= 24) { st.clock -= 24; this.newDay(); }
        st.hunger = Math.max(0, st.hunger - dt * (pl.m.speed > 3 ? 0.12 : 0.06));
        this.regen += dt;
        if (this.regen > 5) { this.regen = 0; const max = statsFor(st.lv).maxHp; if (st.hunger > 25 && st.hp < max) st.hp++; else if (st.hunger <= 0 && st.hp > 5) st.hp--; }
        if (pl.m.grounded && pl.m.speed > 0.4) { this.stepT -= dt * pl.m.speed; if (this.stepT <= 0) { this.stepT = 0.6; this.audio.step(pl.m.speed > 3); } }
        // はじめて ふちで とまった ときだけ おしえる
        if (!st.flags.edgeTip) { this.edgeT = pl.m.edge ? (this.edgeT || 0) + dt : 0; if (this.edgeT > 0.7) { st.flags.edgeTip = 1; ui.toast('ふちからは、ジャンプで おりよう'); } }
        this.saveT -= dt; if (this.saveT <= 0) { this.saveT = 45; this.save(); }
      }
      if (!ui.menu) this.story.update(dt);
      this.env.update(st.clock, pl.pos, dt);
      const max = statsFor(st.lv).maxHp;
      ui.status({ name: st.name, lv: st.lv, hp: Math.round(Math.min(st.hp, max)), maxHp: max, hunger: st.hunger, xp: st.xp, need: st.lv < maxLv(st) ? xpNeed(st.lv) : 0 });
      ui.clock(st.clock, st.day, this.env.night); ui.goal(this.story.currentGoal()); ui.helpOff = !!st.flags.sabaMet;
      this.audio.wet = this.live.wet; this.audio.update(dt, st.clock, false);
    }
    this.live.update(dt); this.rides.update(dt); if (this.away === 'snow') this.story.snowTick(dt); if (this.story.mini) this.story.mini.tick(dt);
    // えんしゅつの あいだは、「ねこの め」でも じぶんの からだを うつす
    const ghost = this.rig.fp && !this.rig.cine; if (!!pl.cat.ghost !== ghost) pl.cat.setGhost(ghost);
    this.myAura(dt); this.myWear(); { const pl = this.player, w = pl.cat.wings; if (w && !ui.menu) w.update(dt, pl.fly || !pl.m.grounded, pl.fly && pl.m.speed > 4.5 ? 1.5 : 1); } if (!ui.menu) this.story.wingTick(dt);
    if (this.map.on) this.map.draw(dt);
    if (!this.map.ready) this.renderer.render(this.scene, this.camera); // ちずで かくれている あいだは やすむ
  }
}

function start(data) {
  let game;
  try { game = new Game(); } catch (e) { window.__bootFail('この ブラウザでは 3Dの えを だせませんでした', e); console.error(e); return; }
  window.__game = game;
  // とじる・きりかえる ときも きろくする
  const keep = () => { if (!game.story.busy) game.save(); };
  try { navigator.storage?.persist?.().catch(() => {}); } catch (e) { /* なし */ } // ブラウザが かってに けさないように たのむ
  addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
  try { window.claude?.hot?.snapshot(() => { game.save(); return game.state; }); } catch (e) { /* なし */ }
  let last = performance.now();
  // おそい きかいでは、かいぞうどを すこしずつ さげる（あがることは ない）
  let slow = 0, seen = 0, level = 0; const steps = [1.3, 1.0, 0.8];
  const pace = (ms) => {
    if (document.hidden || ms > 250 || ms <= 0) return; seen++; if (seen < 90) return; slow += ms;
    if (seen >= 210) { const avg = slow / (seen - 89); seen = 60; slow = 0; const now = game.renderer.getPixelRatio(); if (avg > 42 && level < steps.length) { while (level < steps.length && steps[level] >= now - 0.05) level++; if (level < steps.length) { game.renderer.setPixelRatio(steps[level++]); game.resize(); } } }
  };
  const loop = (t) => { const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); const raw = t - last; last = t; if (!window.__manual) { game.tick(dt); pace(raw); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  // 確認用：手で コマを すすめる
  game.frames = async (n = 1, dt = 1 / 60) => { window.__manual = true; for (let i = 0; i < n; i++) { game.tick(dt); for (let k = 0; k < 6; k++) await null; } };
  game.boot(data && data.v === 1 ? data : null);
}
// 公開ページの あいずを まつ。こない ときは 5びょうで じぶんから はじめる（2どは はじめない）
let started = false;
const once = (data) => { if (started) return; started = true; window.__booted = true; start(data); };
try { if (window.claude?.hot?.ready) { window.claude.hot.ready(once); setTimeout(() => once(window.claude?.hot?.data ?? {}), 5000); } else once(window.claude?.hot?.data ?? {}); } catch (e) { console.error(e); once({}); }
