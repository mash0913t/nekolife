// ゆきやま おんせんむら：まちの ロープウェイで いく。ゆきおとこの しょうたいと、ゆきの なかの ちいさな できごと
// Story の なかみに まぜて つかう（this は Story）。いちは むらの まんなかから かく
import * as THREE from './three.js';
import { rgb } from './geom.js';
import { pick, rand, clamp } from './util.js';
import { NEW } from './cast2.js';

// まちの ロープウェイの のりば（みなみの みちに むく）
export const STATION = { x: 14, z: -57 };
const clues = (f) => (f.y_ashi ? 1 : 0) + (f.y_ke ? 1 : 0) + (f.y_kiki ? 1 : 0);

export const SnowLife = {
  snowSet(a) {
    const g = this.g, T = g.town; if (!this.st) return; if (!this.ropeStation) this.buildStation(); g.rides.park('gon', a === 'town' ? { x: STATION.x, y: 0.3, z: STATION.z - 1.4, yaw: Math.PI / 2 } : a === 'snow' ? this.P().sGondola : null);
    if (a === 'snow' && !this.snowFx) { // ふる ゆき と オーロラ
      const n = g.weak ? 260 : 700, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = rand(-16, 16); p[i * 3 + 1] = rand(-3, 11); p[i * 3 + 2] = rand(-16, 16); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.snowFx = new THREE.Points(ge, new THREE.PointsMaterial({ color: '#ffffff', size: 0.085, transparent: true, opacity: 0.9, depthWrite: false })); this.snowFx.frustumCulled = false; g.scene.add(this.snowFx);
      const au = (this.aurora = new THREE.Group()); for (let k = 0; k < 3; k++) { const q = new THREE.PlaneGeometry(190, 26, 60, 6), P = q.attributes.position, c = new Float32Array(P.count * 3), top = new THREE.Color(['#5030c0', '#3050b0', '#9030a0'][k]), bot = new THREE.Color(['#18e070', '#20d890', '#50e040'][k]); for (let i = 0; i < P.count; i++) { const u = P.getX(i) / 190 + 0.5, v = P.getY(i) / 26 + 0.5, w = Math.sin(u * Math.PI) ** 1.5 * (v < 0.17 ? v / 0.17 : ((1 - v) / 0.83) ** 1.6) * (0.75 + 0.25 * Math.sin(u * 46 + k)), m = Math.min(1, v * 1.5); c[i * 3] = (bot.r + (top.r - bot.r) * m) * w; c[i * 3 + 1] = (bot.g + (top.g - bot.g) * m) * w; c[i * 3 + 2] = (bot.b + (top.b - bot.b) * m) * w; } q.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false })); m.position.set(-1000 + (k - 1) * 20, 50 + k * 7, -330 - k * 14); au.add(m); } g.scene.add(au);
      this.darumaG = new THREE.Group(); T.snow.group.add(this.darumaG);
    }
    if (this.snowFx) { this.snowFx.visible = this.aurora.visible = a === 'snow'; if (a === 'snow') this.darumaShow(); } this.sled = null; if (this.sledM) this.sledM.visible = false;
  },
  // まちの のりばを つくる
  buildStation() {
    const g = this.g, T = g.town, { x, z } = STATION; this.ropeStation = new THREE.Group(); T.group.add(this.ropeStation);
    const kit = T.kit((K) => {
      const { box, cyl, sign, bt, C } = K, R = rgb('#e0404a'), W = rgb('#fffaf0'); box('planks', -4, 0, -3, 4, 0.3, 2.2, C.wood); for (let i = 0; i < 2; i++) box('planks', -1.6, 0, 2.2 + i * 0.4, 1.6, 0.2 - i * 0.1, 2.6 + i * 0.4, C.woodLight);
      for (const s of [-1, 1]) for (const q of [-2.8, 2]) cyl('bark', s * 3.8, 0.3, q, 0.11, 4.3, C.woodDark, { seg: 8 }); box('planks', -4.4, 4.6, -3.4, 4.4, 4.76, 2.6, R); box('planks', -3.4, 4.76, -2.4, 3.4, 4.92, 1.6, R); for (const s of [-1, 1]) bt('plain').add(new K.Cone(0.5, 0.9, 4), K.mat4(s * 2.6, 5.3, 1.2, 0, 0.78, 0), { c: R });
      sign('ロープウェイ　ゆきやま ゆき', [[-3.2, 3.95, 2.62], [3.2, 3.95, 2.62], [3.2, 4.55, 2.62], [-3.2, 4.55, 2.62]], { bg: '#2b5aa0', fg: '#ffffff', w: 768, h: 72, glow: true }); box('planks', -3.6, 0.3, -2.9, 3.6, 0.9, -2.7, W); void R;
    }), col = g.player.m.col; for (const c of kit.cols) { c.x0 += x; c.x1 += x; c.z0 += z; c.z1 += z; col.add(c); } T.meshes(kit.B, this.ropeStation); this.ropeStation.add(kit.g); this.ropeStation.position.set(x, 0, z); this.stationP = { x, y: 0.3, z: z + 1.1 };
  },

  // ---- のりもの ----
  async evRopeGo() {
    const st = this.st, f = st.flags, first = !f.snowIn, v = await this.ask('ロープウェイに のる？', [{ label: 'ゆきやまへ いく', sub: '1じかんくらい', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    await this.journey('gon', { from: 'town', ride: { x: 14, y: 9, z: -66, vx: 0, vy: 1.7, vz: -3.2, yaw: Math.PI, cam: 2.5, R: 5.6, up: 0.9 }, area: 'snow', at: 'sArrive', lines: first ? [['', 'ガタン…… ゴトン……。\nちいさな はこが、そらへ むかって のぼって いく。'], ['', 'みどりの やまが、だんだん しろく なってきた。\nはなの あたまが、つめたい。'], ['*', 'さむいけど、わくわく するね！']].filter((q) => q[0] !== '*' || st.follower) : [['', pick(['やねの うえに、ゆきが つもって きた。', 'したの もりを、きつねが はしって いく。', 'まどに はなを つけたら、まるく くもった。'])]],
      done: first ? async () => { f.snowIn = st.day; await this.arriveScene([12, 7, 40], [-4, 3, 10], [7, 9, 24], [-2, 5, -20], [['', 'いちめん、まっしろ。\nゆげの においと、しんと した しずけさ。'], ['かかりいんの トオルさん', 'おや、ねこの おきゃくさんだ。\nゆきやま おんせんむらへ ようこそ。']]); f.kakariMet = 1; this.xp(20); } : null });
  },
  async evRopeBack() {
    const v = await this.ask('ロープウェイに のる？', [{ label: 'ねこのまちへ かえる', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    await this.journey('gon', { from: 'snow', ride: { x: -1000, y: 8, z: -150, vx: 0, vy: 0.6, vz: 3.2, yaw: 0, cam: 3.7, R: 5.6, up: 1.1 }, area: 'town', at: { x: STATION.x, y: 0.02, z: STATION.z + 3.7, yaw: 0 }, lines: [['', pick(['ゆきの むらが、ちいさな あかりに なって いく。', 'からだは さむいのに、こころは ぽかぽか して いる。'])]] });
  },

  objsSnow() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, o = []; if (g.area === 'town' && this.stationP) o.push({ p: this.stationP, r: 1.9, dy: 0.9, label: 'ロープウェイに のる', show: () => true, fn: () => this.evRopeGo() }); if (g.away !== 'snow') return o;
    const P = this.P(), A = { area: 'snow' }, D = (...a) => this.day1(...a), on = (p, r, label, show, fn, dy) => o.push({ p, r, dy, label, show: () => !this.sled && !this.course && show(), fn });
    on(P.sGondola, 2.3, 'ロープウェイに のる', () => true, () => this.evRopeBack(), 0.9);
    on(P.sAshiato, 2.6, 'おおきな あしあとを しらべる', () => !f.y_ashi, () => this.evClue('y_ashi')); on(P.sKe, 2.2, 'しろい けを しらべる', () => !f.y_ke, () => this.evClue('y_ke')); on(P.sCaveDoor, 2, 'ほらあなの おくを のぞく', () => !f.met_yukio && clues(f) < 3, () => this.evCavePeek());
    on(P.sSoriTop, 2.2, 'そりで すべる！', () => true, () => this.evSori()); on(P.sKamaDoor, 1.5, 'かまくらで ねる', () => true, () => this.sleep('かまくら'));
    o.push(D('s_amazake', P.sAmazake, 1.6, 'あまざけを のむ', this.evAmazake, A), D('s_tsurara', P.sTsurara, 2.4, 'つららを ねらう', this.evTsurara, A), D('s_onsen', P.sOnsen, 1.8, 'おんせんに はいる', this.evOnsen, A), D('s_wakasagi', P.sWakasagi, 1.8, 'わかさぎを つる', this.evWakasagi, A), D('s_ice', P.sIce, 2.2, 'こおりの うえで おどる', this.evIce, A), D('s_gassen', P.sGassen, 2.4, 'ゆきがっせんを する', this.evGassen, A), D('s_daruma', P.sDaruma, 2.4, 'ゆきだるまを つくる', this.evDaruma, A), D('s_aurora', P.sView, 2.4, 'よぞらを みあげる', this.evAurora, { area: 'snow', when: () => this.night }), D('s_asahi', P.sView, 2.4, 'ゆきの あさひを みる', this.evAsahi, { area: 'snow', when: () => st.clock >= 4.5 && st.clock < 8 }));
    void d; return o;
  },
  goalsSnow() {
    const st = this.st, f = st.flags; if (!f.snowIn) return [['まちの きたの ロープウェイに のる', false]]; const n = ['kotetsu', 'mimi', 'kapisuke', 'penta', 'yukio'].filter((k) => f['met_' + k]).length, o = [['まちの きたの ロープウェイに のる', true], ['ゆきおとこの うわさを きく', !!f.y_kiki], [`ゆきおとこの てがかりを みつける（${clues(f)}/3）`, clues(f) >= 3], ['ゆきおとこの しょうたいを たしかめる', !!f.met_yukio]];
    if (f.met_yukio) o.push(['ユキオと むらの みんなを なかよしに する', !!f.yukiPeace]); o.push([`ゆきやまの なかまに あう（${n}/5）`, n === 5], ['そりで はた 6つを ぜんぶ とおる', !!f.s_sori], ['ろてんぶろに はいる', !!f.s_onsen], ['わかさぎを つる', !!f.s_waka], ['ゆきがっせんで かつ', !!f.s_gassen], ['ねこの ゆきだるまを かんせい させる', (st.daruma || 0) >= 3], ['オーロラを みる', !!f.s_aurora]); return o;
  },

  // ゆき・オーロラ（はなしの あいだも うごく。main.js から よぶ）
  snowTick(dt) {
    const g = this.g, p = g.player.pos, c = g.camera.position; if (this.snowFx) { const P = this.snowFx.geometry.attributes.position, a = P.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * (0.9 + (i % 7) * 0.08); a[i] += Math.sin(g.time * 0.8 + i) * dt * 0.2; if (a[i + 1] < -3) a[i + 1] += 14; } P.needsUpdate = true; this.snowFx.position.set(c.x, Math.max(2, c.y), c.z); const inRoom = g.town.rooms.some((r) => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1 && p.y > r.y0 - 0.2 && p.y < r.y1); this.snowFx.visible = !inRoom; this.auroraTick(dt); }
  },
  auroraTick() { const g = this.g, h = this.st.clock, v = h >= 19.5 || h < 4 ? 0.85 : h >= 19 ? (h - 19) * 1.7 : 0; this.aurora.visible = v > 0; if (!v) return; this.aurora.children.forEach((m, k) => { m.material.opacity = v * (0.7 + 0.3 * Math.sin(g.time * 0.5 + k * 2)); if (g.weak && g.time % 0.1 > 0.02) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 0.07 + g.time * 0.35 + k) * 7 + Math.sin(P.getX(i) * 0.17 - g.time * 0.5) * 2.5); P.needsUpdate = true; }); },

  // ================= ゆきおとこ =================
  async evClue(k) {
    const f = this.st.flags; if (k === 'y_ashi') { await this.say('', 'ゆきの うえに、おおきな おおきな あしあと。\n……まるい ゆびが 4つと、ぷにっと した まんなか？'); await this.say('', 'じぶんの あしを かさねて みる。\nおなじ かたちだ！ ……10ばいくらい おおきいけど。'); } else { await this.say('', 'きの みきに、しろくて ふわふわの けが ついて いる。\nせなかを ごしごし した みたいだ。'); await this.say('', 'においを かいで みる。\n……さかなと、ゆきと、すこし さびしい におい。'); }
    f[k] = 1; await this.clueDone();
  },
  async clueDone() { const f = this.st.flags, n = clues(f); this.xp(20); this.g.audio.chime('quest'); this.g.ui.toast(`ゆきおとこの てがかり（${n}/3）`, 'good'); if (n === 3) { await this.say('', 'おおきな にくきゅう。しろい け。さびしい におい。\n…………もしかして。'); await this.say('', 'おかの うえの ほらあなへ いって みよう！'); this.g.ui.toast('おかの うえの ほらあなを しらべよう', 'love'); } },
  async evCavePeek() { await this.say('', 'ほらあなの おくから、ひくい こえが する。\n「ウォォォ……」'); await this.say('', 'しっぽが ぶわっと ふくらんだ！\nもうすこし、てがかりを あつめて からに しよう……'); const p = this.P().sCaveDoor; this.bring(p.x, p.y, p.z + 2.2, 0); },
  async evYukioMet(c) {
    const f = this.st.flags; for (const k of ['y_ashi', 'y_ke', 'y_kiki']) f[k] = f[k] || 1; await this.say('ユキオ', 'ぼくね、むらの みんなと あそびたいんだ。\nでも、ちかづくと みんな「ゆきおとこだ！」って……'); await this.say('ユキオ', 'だから、よるに こっそり ゆきだるまを つくって……\nきづいて くれるかなって、おもって。'); this.g.ui.toast('ユキオを むらの みんなに しょうかい しよう', 'good'); void c; await this.evYukio(c);
  },
  async evYukio() {
    const g = this.g, st = this.st, f = st.flags; if (f.yukiPeace) return 'menu';
    const v = await this.ask('ユキオ', [{ label: 'いっしょに むらへ いこう！', value: 'go' }, { label: 'はなす', value: 'talk' }, { label: 'はなれる', value: null }]); if (v === 'talk') { await this.say('ユキオ', pick(NEW.yukio.talk(f))); return true; } if (v !== 'go') return true;
    await this.say('ユキオ', 'え……。で、でも…… こわがらないかな。'); await this.say('', `${st.name}は、ユキオの おおきな まえあしに、\nちいさな まえあしを ぽん、と のせた。`); await this.say('ユキオ', '…………うん。いく。'); await g.ui.fade(true, 'むらの ひろば'); g.addHours(0.5); const at = (x, z, yaw) => { const q = this.at(x, 0.02, z); this.bring(q.x, q.y, q.z, yaw); };
    at(-5.6, 3.4, 0.9); this.pose('yukio', -6.8, 0.02, 2.2, 0.9, 'sit'); this.pose('kotetsu', -2.6, 0.02, 5.0, -2.2, 'stand', this.at(-6.8, 1, 2.2)); this.pose('mimi', -3.6, 0.02, 5.8, -2.4, 'stand', this.at(-6.8, 1, 2.2)); this.pose('penta', -1.9, 0.02, 4, -2, 'stand', this.at(-6.8, 1, 2.2)); this.pose('kapisuke', -1.4, 0.02, 5.6, -2.2, 'sit', this.at(-6.8, 1, 2.2)); const h = g.npcs.people.okami, w = this.at(-3.0, 0.02, 7.6); h.active = true; h.slot = 'scene'; h.place(w.x, w.y, w.z, -2.5);
    g.ui.hud(false); this.cam([-1.2, 2.4, 9.8], [-5, 0.7, 3.6], { snap: true, fov: 54 }); await g.wait(0.2); await g.ui.fade(false); await this.say('コテツ', 'ぎゃーっ！ で、でた！ ゆきおとこだーっ！'); await this.say('ミミィ', 'ぴょえー！ おおきいーっ！'); await this.say('', `みんなが にげようと した とき、\n${st.name}が ユキオの おなかに とびこんで、ごろんと ねころんだ。`); g.player.cat.play('rub', 1.2); g.audio.purr(2.4); await g.wait(1); await this.say('カピすけ', '……おや。ふかふかで きもちよさそう ですね。ふぅ〜。'); await this.say('ポンた', 'あれ？ よく みたら…… でっかい ねこ だ！');
    await this.say('ユキオ', 'ぼ、ぼく…… ユキオ。\nゆきだるま、すき……？'); await this.say('おかみさん', 'まあ！ まいばん ゆきだるまを つくって くれたのは、\nあなただったのね！'); await this.say('コテツ', '……さわっても いいか？ うわっ、あったけえ！\nにいちゃん、かんばんねこ やらねえか？'); await this.say('ユキオ', 'うん……！ うん！'); f.yukiPeace = st.day; f.sp_yukio = st.day; g.audio.chime('love'); await this.say('ユキオ', `${st.name}、ありがとう。\nぼくの ゆきの わざ、おしえて あげる。`); g.ui.cutin('ふわふわふぶき'); await g.wait(1.1); await this.say('', 'ひっさつわざ「ふわふわふぶき」を おぼえた！');
    for (const k of ['kotetsu', 'mimi', 'penta', 'kapisuke', 'yukio']) this.addRel(k, k === 'yukio' ? 40 : 8); this.xp(120); this.give('matatabi', 1); await g.ui.fade(true); this.free(); at(-5.6, 5.4, 1); this.camOff(); g.ui.hud(true); await g.ui.fade(false); g.ui.toast('くろい マントを もらった！', 'love'); return true;
  },

  // ================= ひと =================
  async okami(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(1); h.jiggle(); if (!f.okamiMet) { f.okamiMet = 1; await this.say('おかみさん', 'あらあら、ちいさな おきゃくさま。\nゆきみち、さむかったでしょう。'); this.xp(5); }
    for (;;) { const o = [{ label: 'あしに すりすり する', value: 'rub' }, { label: 'ごはんを もらう', value: 'food', disabled: !!d.okamiFood }, { label: 'うわさばなしを きく', value: 'news' }, { label: 'やどに とまる', value: 'stay' }, { label: 'やめる', value: null }], v = await this.ask('おかみさん', o); if (!v) return true;
      if (v === 'rub') { await this.rub(h); await this.say('おかみさん', pick(['まあ、つめたい おはな！ あたたまって いきなさい。', 'うちの コテツも、これくらい あいそが よければねえ。'])); }
      if (v === 'food') { d.okamiFood = 1; await this.say('おかみさん', 'かにの みそしるの のこり、ひやして おいたわよ。'); this.feed(60, 0.6); }
      if (v === 'news') { if (!f.y_kiki) { await this.say('おかみさん', 'さいきん、おかの うえに「ゆきおとこ」が でるって。\nよなかに ズシン、ズシンって おとが するのよ。'); await this.say('おかみさん', 'でもね、ふしぎなの。\nゆきおとこが きた あさは、かならず かわいい ゆきだるまが あるの。'); f.y_kiki = 1; await this.clueDone(); } else await this.say('おかみさん', f.yukiPeace ? 'ユキオちゃん、いまでは うちの いちばんの にんきものよ。' : 'おかの うえの おおきな あしあと、きのかわに ついた しろい け……\nいったい なんの しわざかしら。'); }
      if (v === 'stay') { await this.say('おかみさん', 'どうぞ どうぞ。こたつの なかが あいてるわよ。'); await this.sleep('やどの こたつ'); return true; } }
  },
  async kakari(h) { this.g.audio.human(0); h.jiggle(); const f = this.st.flags; await this.say('かかりいんの トオルさん', pick([f.yukiPeace ? 'ユキオくんを のせたら、ロープウェイが ぎしぎし いったよ。' : 'おかの うえの あしあと、みたかい？ ぼくは こわくて いけないよ。', 'そりは おかの うえ。あしもとに きをつけてね。', 'よるは オーロラが みえる ことが あるんだ。\nおかの ひがしの みはらしだいが いちばんさ。', 'ろてんぶろは みたかい？ カピバラが すんでるんだよ。'])); const r = await this.ask('ロープウェイに のる？', [{ label: 'ねこのまちへ かえる', value: 1 }, { label: 'まだ いる', value: 0 }]); if (r) await this.evRopeBackNow(); return true; },
  async evRopeBackNow() { await this.journey('gon', { from: 'snow', ride: { x: -1000, y: 8, z: -150, vx: 0, vy: 0.6, vz: 3.2, yaw: 0, cam: 3.7, R: 5.6, up: 1.1 }, area: 'town', at: { x: STATION.x, y: 0.02, z: STATION.z + 3.7, yaw: 0 }, lines: [['', 'ゆきの むらが、ちいさな あかりに なって いく。']] }); },

  // ================= そり =================
  async evSori() {
    const g = this.g, v = await this.ask('そりで すべる？', [{ label: 'すべる！', sub: 'みぎ・ひだりで まがって、はたを とおろう', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    if (!this.sledM) { const B = g.town.kit((K) => { K.bt('planks').box(-0.24, 0.07, -0.36, 0.24, 0.12, 0.36, { c: rgb('#e04a4a') }); for (const s of [-1, 1]) { K.bt('planks').box(s * 0.2 - 0.025, 0, -0.4, s * 0.2 + 0.025, 0.05, 0.42, { c: rgb('#8a5a2a') }); K.bt('planks').box(s * 0.2 - 0.025, 0.02, -0.26, s * 0.2 + 0.025, 0.09, -0.2, { c: rgb('#8a5a2a') }); K.bt('planks').box(s * 0.2 - 0.025, 0.02, 0.2, s * 0.2 + 0.025, 0.09, 0.26, { c: rgb('#8a5a2a') }); } K.bt('planks').box(-0.24, 0.1, 0.34, 0.24, 0.26, 0.38, { c: rgb('#e04a4a') }); }).B; this.sledM = new THREE.Group(); g.town.meshes(B, this.sledM); g.scene.add(this.sledM); }
    const S = this.at(16, 11, -55.6); g.player.m.place(S.x, S.y, S.z, 0); g.player.pose = 'sit'; g.rig.snap(g.player); this.sled = { v: 2, t: 0, n: 0, i: 0, x: S.x, z: S.z, gates: [-46, -40, -34, -28.5, -23, -17].map((z, i) => [S.x + [-2.5, 1.5, -1.5, 2.5, -0.5, 1.5][(i + this.st.day) % 6], z + this.origin.z]) };
    if (!this.gates) { this.gates = []; for (let i = 0; i < 6; i++) { const q = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), new THREE.MeshBasicMaterial({ color: '#ffd030' })); m.position.set(s * 1.35, 0.65, 0); q.add(m); } const t = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 0.06), new THREE.MeshBasicMaterial({ color: '#ffd030' })); t.position.y = 1.3; q.add(t); g.scene.add(q); this.gates.push(q); } }
    this.gates.forEach((m, i) => { const [x, z] = this.sled.gates[i], y = g.player.m.col.ground(x, z, 12, 0.2); m.position.set(x, y, z); m.visible = true; m.children.forEach((q) => q.material.color.set('#ffd030')); }); this.sledM.visible = true; g.player.m.frozen = true; g.audio.tone(880, 0.3, { vol: 0.1 });
    await new Promise((r) => { this.sled.done = r; this.mini = { tick: (dt) => this.sledTick(dt) }; }); this.mini = null; const n = this.sled.n, f = this.st.flags, d = this.st.daily; this.sled = null; this.sledM.visible = false; for (const m of this.gates) m.visible = false; g.player.m.frozen = false; g.player.pose = 'stand'; const E = this.P().sSoriEnd; this.bring(E.x, E.y, E.z, Math.PI); g.ui.cutin(`${n} / 6`); await g.wait(0.7);
    await this.say(f.met_penta ? 'ポンた' : '？？？', n >= 6 ? 'ブヒーッ！ ぜんぶ とおった！ かみわざ だ！' : n >= 3 ? 'ブヒヒ、いい すべりだ！' : 'ブヒ！ まがる ときは おしりを くいっと だぞ！'); if (!d.s_sori || n >= 6) this.xp(d.s_sori ? 10 : 12 + n * 7); d.s_sori = 1; if (n >= 6 && !f.s_sori) { f.s_sori = 1; this.give('fish', 2); }
  },
  sledTick(dt) {
    const g = this.g, s = this.sled, m = g.player.m; if (!s.done || g.ui.menu) return; s.t += dt; const inp = g.input.move.x, o = this.origin, lz = s.z - o.z; s.v = Math.min(8, s.v + dt * (lz < -20 ? 3.2 : -4)); s.vx = (s.vx || 0) + (-inp * 7 - (s.vx || 0)) * Math.min(1, dt * 4); s.z += s.v * dt; s.x = clamp(s.x + s.vx * dt, o.x + 8.7, o.x + 23.3); const y = m.col.ground(s.x, s.z, m.pos.y + 0.5, 0.4), tilt = lz > -56 && lz < -20 ? 0.3 : 0;
    g.live.seat(m, g.player.cat, s.x, y + 0.13, s.z, s.vx * 0.06); this.sledM.position.set(s.x, y, s.z); this.sledM.rotation.set(tilt, s.vx * 0.06, -s.vx * 0.03); g.live.camTo(s.x, y + 1.7, s.z - 3.2, s.x, y + 0.3, s.z + 3);
    const G = s.gates[s.i]; if (G && s.z > G[1]) { const ok = Math.abs(s.x - G[0]) < 1.6; this.gates[s.i].children.forEach((q) => q.material.color.set(ok ? '#50ff80' : '#ff5060')); s.i++; if (ok) { s.n++; g.audio.tone(700 + s.n * 90, 0.12, { to: 1000 + s.n * 90, vol: 0.09 }); } else g.audio.tone(220, 0.12, { to: 160, vol: 0.06 }); }
    s.sn = (s.sn || 0) - dt; if (s.sn < 0) { s.sn = 0.18; g.audio.noise(0.2, { type: 'highpass', f: 2400, vol: 0.02 }); } if (lz > -12 || s.v <= 0.3) { g.rig.cine = null; const d = s.done; s.done = null; d(); }
  },

  // ================= ちいさな できごと =================
  async evAmazake() { await this.say('', 'おなべから、あまい ゆげが たちのぼって いる。\n「ねこよう ぬるめ」と かいて ある。'); this.feed(35, 1); await this.say('', 'ふう、ふう。ぺろぺろ。\nおなかの なかに、ちいさな おひさまが できた。'); this.xp(12); },
  async evTsurara() { const g = this.g, r = await this.timing('つららを ねらって ジャンプ！', { n: 3, w: 0.15, speed: 1.3, btn: 'えいっ！' }); g.player.cat.play('swipe', 0.4); g.audio.tone(1800, 0.2, { to: 2400, vol: 0.08 }); await this.say('', r >= 2 ? 'ポキン！ きらきらの つららが とれた。\nなめて みると…… つめたい！ おいしい！' : 'とどかない！ つららが、ぽたりと しずくを おとした。\nはなに あたった。'); this.xp(8 + r * 8); },
  async evOnsen() {
    const g = this.g, st = this.st, f = st.flags, P = this.P(); await this.say('', 'しっぽの さきを、ちょん。\n……あったかい。'); await g.ui.fade(true); const q = P.sOnsen; this.bring(q.x - 1.2, q.y, q.z - 1.2, 0.6); g.player.pose = 'loaf'; await g.wait(0.3); await g.ui.fade(false); await this.say('', 'はぁ〜〜〜〜〜。\nからだじゅうの ちからが、ゆげに なって とんで いく。'); if (f.met_kapisuke) await this.say('カピすけ', pick(['……いい おゆでしょう。ふぅ〜。', '……みかん、あたまに のせますか？', '……100まで かぞえましょう。いーち…… ふぅ〜。'])); if (this.night) await this.say('', 'みあげると、ほしが ふって きそうな よぞら。'); st.hp = this.maxHp(); g.player.pose = 'stand'; this.xp(20); if (!f.s_onsen) { f.s_onsen = 1; this.xp(20); } g.ui.toast('たいりょくが まんたんに なった！', 'good'); this.bring(q.x, q.y, q.z + 1.8, 0);
  },
  async evWakasagi() { await this.say('', 'こおりに あいた まるい あな。\nのぞくと、ちいさな さかなが きらきら して いる。'); const r = await this.timing('しっぽに くいついた しゅんかん！', { n: 4, w: 0.13, speed: 1.35, btn: 'それっ！' }); if (r) { await this.say('', `ぴちぴちっ！ わかさぎが ${r}ひき つれた！`); this.give('fish', Math.min(3, r)); this.st.flags.s_waka = 1; } else await this.say('', 'しっぽが こおりそう……。\nきょうは おさかなの かちだ。'); this.xp(8 + r * 8); },
  async evIce() { const len = 6, r = await this.memory('こおりの ダンス', { len }); this.g.player.cat.play('wiggle', 0.8); await this.say('', r >= len ? 'くるくる、ぴたっ！\nどこかで ぱちぱちと はくしゅが きこえた。' : 'つるっ！ すってん！\nおしりが つめたい。'); this.xp(8 + r * 5); },
  async evGassen() { const f = this.st.flags; if (!f.met_mimi) { await this.say('', 'ゆきの かべが むかいあって いる。\nあいてが いれば、ゆきがっせんが できそうだ。'); return false; } await this.say('ミミィ', 'ぴょん！ ゆきがっせん、しょうぶだ！'); const r = await this.timing('ゆきだまを なげろ！', { n: 7, w: 0.16, speed: 1.5, btn: 'なげる！' }); if (r >= 5) { await this.say('ミミィ', 'ぴょわーっ！ ゆきだるまに されちゃった！'); f.s_gassen = 1; this.xp(50); this.addRel('mimi', 10); } else { await this.say('ミミィ', `ぴょん！ わたしの かち！ ${7 - r}はつも よけちゃった！`); this.xp(12 + r * 4); this.addRel('mimi', 5); } },
  darumaShow() { const n = Math.min(3, this.st.daruma || 0), G = this.darumaG; if (this.darumaN === n) return; this.darumaN = n; for (const c of [...G.children]) G.remove(c); if (!n) return; const W = rgb('#ffffff'), R = rgb('#e0303a'), D = rgb('#222222'), x = -9.6, z = -2.6; const k = this.g.town.kit((K) => { K.sph('plain', x, 0.7, z, 0.85, 0.78, 0.85, W); if (n > 1) { K.sph('plain', x, 1.82, z, 0.62, 0.58, 0.62, W); } if (n > 2) { for (const s of [-1, 1]) { K.bt('plain').add(new K.Cone(0.2, 0.4, 4), K.mat4(x + s * 0.32, 2.46, z, 0, 0.78, 0), { c: W }); K.sph('plain', x + s * 0.2, 1.94, z + 0.57, 0.06, 0.08, 0.05, D); for (const e of [-0.06, 0.06]) K.bt('plain').box(x + s * 0.36 - 0.16, 1.76 + e, z + 0.52, x + s * 0.36 + 0.16, 1.78 + e, z + 0.54, { c: D }); } K.sph('plain', x, 1.8, z + 0.62, 0.06, 0.05, 0.05, rgb('#ff8a9a')); K.cyl('cloth', x, 1.32, z, 0.58, 0.16, R, { seg: 18, col: false }); } }); this.g.town.meshes(k.B, G); },
  async evDaruma() { const st = this.st, n = st.daruma || 0; if (n >= 3) { await this.say('', 'じぶんで つくった ねこの ゆきだるま。\nゆきを たして、ぴかぴかに みがいた。'); this.xp(15); return; } const r = await this.mash(['おおきな ゆきだまを ころがせ！', 'あたまを のせろ！', 'みみと マフラーを つけろ！'][n], { need: 22, time: 5.5, btn: 'ごろごろ' }); if (!r) { await this.say('', 'ころがしすぎて、じぶんが ゆきだまに なった。\nもういちど やって みよう。'); return false; } st.daruma = n + 1; this.darumaShow(); await this.say('', ['おおきな ゆきだまが できた！\nつづきは また あした。', 'あたまが のった！\nあとは かざりだ。また あした。', 'みみと、ひげと、あかい マフラー。\nねこの ゆきだるま、かんせい！'][n]); this.xp(25 + n * 15); if (n === 2) { this.give('matatabi', 1); this.g.audio.chime('love'); } },
  async evAurora() { const g = this.g; g.player.pose = 'sit'; this.cam([27.5, 11.9, -43.6], [20, 26, -90], { fov: 64, rate: 1.4 }); await g.wait(1.6); await this.say('', 'みどりの ひかりが、そらで ゆっくり おどって いる。'); await this.say('', 'おとは しない。\nただ、ひげの さきが ふるえた。'); g.player.pose = 'stand'; this.camOff(); this.st.flags.s_aurora = 1; this.xp(40); },
  async evAsahi() { const g = this.g; g.player.pose = 'sit'; await this.say('', 'しろい やまが、ももいろに そまって いく。\nいきが きらきら ひかった。'); g.player.pose = 'stand'; this.xp(25); },
};
