// まちの そと：きたの「うらやま」と ひがしの「ねこがわ」の できごと
// うらやま：さんどう・たけやぶ・どんぐり・バッタ・やまごやの おじさん・わきみず・くすのき・さんちょうの ほこら・ほしぞら・あさの きり・やまの のらねこ ヤマ
// ねこがわ：ねこがわばし・はしの した・どて・かわら（みずきり）・あさせの さかな・カモの おやこ・つりびと・はたけと かかし・はたけの おばさん・よるの ホタル・かわねこ アユ
// Story の なかみに まぜて つかう（this は Story）。story4.js の フックから よばれる
import * as THREE from './three.js';
import { pick } from './util.js';

export const LINES9 = {
  yama: { win: 'ガルル…… やるな。\nやまの ねこに かった やつは、おまえが はじめてだ。', lose: 'ガルッ！ やまを なめるな。\nまちに かえって、つめを とぎなおして こい。' },
  ayu: { win: 'みゃお…… つよいのね。\nじゃあ、さかなの とりかたは わたしが おしえて あげる。', lose: 'みゃお！ かわの ねこは あしこしが ちがうの。' },
};
export const TALK9 = {
  yama: (f, st) => [f.yamaFriend ? 'ガル。……おまえが くると、やまが にぎやかに なる。\nわるくねえ。' : 'ガルル。ここは おれの やまだ。\nまちの ねこが なんの ようだ。', 'さんちょうの ほこらは、やまの かみさまの いえだ。\nそまつに あつかうな。', 'よるの ほしは、まちからじゃ みえねえだろう。\nここからなら、ぜんぶ みえる。', 'やまごやの おやじは、おれに にぼしを くれる。\nだから あいつだけは みのがしてやってる。'],
  ayu: (f, st) => ['みゃお。かわの さかなは はやいのよ。\nかげを みせたら にげられる。', 'はしの したは すずしくて、あめも あたらない。\nわたしの ひみつの ばしょ。', 'つりびとの おじさんは、ちいさい さかなを くれるの。\nおおきいのは じぶんで もって かえっちゃう。', f.hotaru ? 'ホタル、みたのね。\nなつの よるだけの ひかりよ。' : 'よるに なると、あしの ところで ひかりが とぶの。\nみて おどろかないでね。'],
};
export const PEOPLE9 = [['kikori', 'やまごやの おじさん', 'kikoriMet'], ['tsuri', 'つりびとの おじさん', 'tsuriMet'], ['nouka', 'はたけの おばさん', 'noukaMet']];

const MORNING = (c) => c >= 5 && c < 7.5;

export const Outskirts = {
  // ---- できごとの てん ----
  objs9() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, P = g.town.points, town = () => !g.cityOn && !g.islandOn, night = () => this.night, rain = () => g.live.raining;
    if (!P.hokora) return [];
    return [
      // うらやま
      { p: P.donguri, r: 1.6, dy: 0.8, label: 'どんぐりで あそぶ', show: () => town() && !d.donguri, fn: () => this.evDonguri() },
      { p: P.batta, r: 1.8, dy: 0.8, label: 'バッタを おいかける', show: () => town() && !d.batta && !night() && !rain(), fn: () => this.evBatta() },
      { p: P.takenoko, r: 1.6, dy: 0.8, label: 'たけやぶを ほる', show: () => town() && !d.takenoko, fn: () => this.evTakenoko() },
      { p: P.wakimizu, r: 1.4, dy: 0.8, label: 'わきみずを のむ', show: () => town() && !d.wakimizu, fn: () => this.evWakimizu() },
      { p: P.maki, r: 1.3, dy: 0.9, label: 'まきの やまの うえで ひなたぼっこ', show: () => town() && !d.maki && !night() && !rain(), fn: () => this.evMaki() },
      { p: P.kusunoki, r: 1.6, dy: 1.0, label: 'くすのきを みあげる', show: () => town() && !d.kusunoki, fn: () => this.evKusunoki() },
      { p: P.bigtree, r: 1.3, dy: 0.6, label: 'えだの うえで ひるね', show: () => town() && !d.treeNap && !night(), fn: () => this.evTreeNap() },
      { p: P.hokora, r: 1.4, dy: 1.0, label: 'ほこらに おまいり', show: () => town() && !d.hokora, fn: () => this.evHokora() },
      { p: P.summitView, r: 1.8, dy: 0.8, label: 'まちを みおろす', show: () => town() && !d.summit, fn: () => this.evSummit() },
      { p: P.hoshi, r: 2.0, dy: 0.8, label: 'ほしぞらを みあげる', show: () => town() && !d.hoshi && night() && !rain(), fn: () => this.evHoshi() },
      // ねこがわ
      { p: P.nekobashi, r: 1.8, dy: 0.8, label: 'はしの うえから かわを みる', show: () => town() && !d.hashi, fn: () => this.evHashi() },
      { p: P.bridgeUnder, r: 1.6, dy: 0.6, label: 'はしの したで やすむ', show: () => town() && !d.under, fn: () => this.evUnder() },
      { p: P.kawara, r: 1.8, dy: 0.6, label: 'いしを かわに なげる（みずきり）', show: () => town() && !d.mizukiri, fn: () => this.evMizukiri() },
      { p: P.asase, r: 1.8, dy: 0.6, label: 'あさせで さかなを ねらう', show: () => town() && !d.asase, fn: () => this.evAsase() },
      { p: P.kamo, r: 2.0, dy: 0.8, label: 'カモの おやこを みる', show: () => town() && !d.kamo && !night() && this.kamoOn(), fn: () => this.evKamo() },
      { p: P.dote, r: 2.0, dy: 0.8, label: 'どてを ころがり おちる', show: () => town() && !d.dote && !rain(), fn: () => this.evDote() },
      { p: P.nagare, r: 1.6, dy: 0.8, label: 'ながれてきた ものを みる', show: () => town() && !d.nagare && this.nagareOn(), fn: () => this.evNagare() },
      { p: P.kakashi, r: 1.5, dy: 1.0, label: 'かかしを しらべる', show: () => town() && !d.kakashi, fn: () => this.evKakashi() },
      { p: P.hotaru, r: 2.2, dy: 0.8, label: 'ホタルを おいかける', show: () => town() && !d.hotaru && this.hotaruOn(), fn: () => this.evHotaru() },
      { p: P.tsuriSpot, r: 1.4, dy: 0.6, label: 'つりびとの バケツを のぞく', show: () => town() && !d.bucket && g.npcs.people.tsuri.active, fn: () => this.evBucket() },
    ];
  },
  goals9() {
    const st = this.st, f = st.flags, sp = st.spots || {};
    return [
      ['うらやまの さんちょうまで のぼる', !!f.summitDone], ['さんちょうの ほこらに おまいり する', !!f.hokoraDone], ['やまごやの おじさんに あう', !!f.kikoriMet], ['わきみずを のむ', !!f.wakimizuDone],
      ['くすのきの いちばん うえの えだに のぼる', !!sp.bigtree], ['どんぐりで 3かい あそぶ', (f.donguriN || 0) >= 3], ['バッタを つかまえる', !!f.battaGot], ['さんちょうで ほしぞらを みる（よる）', !!f.hoshiDone], ['やまの のらねこ ヤマと なかよく なる', !!f.yamaFriend],
      ['ねこがわばしを わたる', !!f.hashiDone], ['はしの したを みつける', !!sp.bridgeUnder], ['みずきりで 3かい はねさせる', !!f.mizukiri3], ['あさせで さかなを つかまえる', !!f.asaseFish], ['カモの おやこを みる', !!f.kamoDone],
      ['つりびとの おじさんに さかなを もらう', !!f.tsuriFish], ['はたけの おばさんに あう', !!f.noukaMet], ['かかしの かたに のる', !!sp.kakashi], ['よるの ホタルを みる', !!f.hotaru], ['かわねこ アユと なかよく なる', !!f.ayuFriend],
    ];
  },
  outDone() { return this.goals9().every((x) => x[1]); },
  kamoOn() { const c = this.st.clock; return c >= 7 && c < 17.5 && !this.g.live.raining; },
  nagareOn() { return this.st.day % 2 === 1; },
  hotaruOn() { const c = this.st.clock; return (c >= 19.5 || c < 4) && !this.g.live.raining; },
  want9(want, night) {
    const g = this.g, st = this.st, f = st.flags, c = st.clock, rain = g.live.raining, out = !g.cityOn && !g.islandOn;
    if (!out) { want.yama = ''; want.ayu = ''; return; }
    want.yama = rain ? 'yamaKoya' : night ? 'yamaTree' : c >= 7 && c < 18 ? 'yamaRock' : 'yamaKoya';
    want.ayu = rain || night ? 'ayuUnder' : c >= 9 && c < 16 ? 'ayuKawara' : 'ayuDote';
  },
  people9(ph, c) {
    const g = this.g, P = g.town.points, out = !g.cityOn && !g.islandOn, rain = g.live.raining;
    ph('kikori', out && c >= 6 && c < 18 && !rain ? 'koya' : '', (h) => h.place(P.kikori.x, P.kikori.y, P.kikori.z, P.kikori.yaw));
    ph('tsuri', out && !rain && ((c >= 6 && c < 10.5) || (c >= 15 && c < 18.5)) ? 'bank' : '', (h) => h.place(P.tsuri.x, P.tsuri.y, P.tsuri.z, P.tsuri.yaw, true));
    ph('nouka', out && !rain && c >= 7 && c < 17 ? 'field' : out && c >= 17 && c < 19.5 ? 'home' : '', (h) => (h.slot === 'field' ? h.place(P.nouka.x, P.nouka.y, P.nouka.z, P.nouka.yaw) : h.place(P.noukaHome.x, P.noukaHome.y, P.noukaHome.z, P.noukaHome.yaw)));
  },
  update9(dt) {
    const g = this.g, st = this.st, f = st.flags, p = g.player.pos; if (g.cityOn || g.islandOn) return;
    this.props9();
    for (const id of ['yama', 'ayu']) if (!f[id + 'Friend'] && f['met_' + id] && (st.rel[id] || 0) >= 30) f[id + 'Friend'] = 1;
    if (!this.busy && g.mode === 'play') {
      // かわに はいると ぬれる
      if (p.x > 72.5 && p.x < 79.5 && p.z < 64 && p.y < -0.4 && !(p.z > 14 && p.z < 32)) { this.wetT = (this.wetT || 0) + dt; if (this.wetT > 0.6 && !this.wetSaid) { this.wetSaid = 1; g.ui.toast(f.kawaIn ? 'じゃぶじゃぶ…… つめたい！' : 'はじめて かわに はいった！ あしが つめたい', 'good'); if (!f.kawaIn) { f.kawaIn = 1; this.xp(4); } } } else { this.wetT = 0; this.wetSaid = 0; }
      // さんちょうに ついた
      if (!f.summitDone && p.y > 5.9 && Math.abs(p.x) < 12 && p.z > -104 && p.z < -88) { f.summitDone = st.day; g.ui.toast('うらやまの さんちょうに ついた！', 'love'); g.audio.chime('quest'); this.xp(10); }
      // はしを わたった
      if (!f.hashiDone && p.x > 83 && p.x < 90 && Math.abs(p.z) < 4) { f.hashiDone = st.day; g.ui.toast('ねこがわばしを わたった！ むこうぎしは はたけだ', 'good'); this.xp(5); }
      // あさの きり
      if (MORNING(st.clock) && p.z < -60 && !st.daily.kiri && !g.live.raining) { st.daily.kiri = 1; g.ui.toast('やまに あさの きりが かかっている。しっとり した くうき', 'good'); if (!f.kiriDone) { f.kiriDone = 1; this.xp(3); } }
      if (!f.outLife && this.outDone()) { f.outLife = st.day; g.ui.toast('まちの そとを あるきつくした！「うらやまと ねこがわの ぬし」', 'love'); g.audio.chime('love'); this.xp(30); this.give('matatabi', 1); }
    }
  },
  talk9(c) {
    const f = this.st.flags;
    if (c.id === 'yama' && !f.met_yama) return this.evMeetYama(c);
    if (c.id === 'ayu' && !f.met_ayu) return this.evMeetAyu(c);
    return null;
  },
  human9(h) { const m = { kikori: this.kikori, tsuri: this.tsuri, nouka: this.nouka }; return m[h.id] ? m[h.id].call(this, h) : null; },

  // ---- うごく こもの：カモの おやこ・ホタル ----
  props9() {
    const g = this.g, st = this.st, t = g.live.t;
    if (!this.pr9) {
      const S = g.scene, mk = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
      const kamo = new THREE.Group(); const duck = (s, c, hc) => { const d = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.26 * s, 10, 7), mk(c)); b.scale.set(1.3, 0.8, 1); const h = new THREE.Mesh(new THREE.SphereGeometry(0.15 * s, 8, 6), mk(hc)); h.position.set(0.26 * s, 0.22 * s, 0); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.16 * s, 6), mk('#f0a030')); bk.rotation.z = -Math.PI / 2; bk.position.set(0.42 * s, 0.2 * s, 0); d.add(b, h, bk); return d; };
      const mom = duck(1, '#8a6a48', '#2f6a3a'); kamo.add(mom); const kids = []; for (let i = 0; i < 4; i++) { const k = duck(0.5, '#e8d070', '#d8b848'); kids.push(k); kamo.add(k); } S.add(kamo);
      const hot = new THREE.Group(); const hm = new THREE.MeshBasicMaterial({ color: '#d8ff70', fog: false, transparent: true, opacity: 0.9 }); const pts = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), hm); hot.add(m); pts.push({ m, x: 80 + Math.random() * 4.5, z: 15 + Math.random() * 22, y: 0.4 + Math.random() * 1.6, ph: Math.random() * 7, sp: 0.5 + Math.random() }); } S.add(hot);
      this.pr9 = { kamo, mom, kids, hot, pts };
    }
    const pr = this.pr9, kOn = this.kamoOn() && !g.cityOn && !g.islandOn; pr.kamo.visible = kOn;
    if (kOn) { const z = 42 - ((t * 0.55) % 26), x = 76 + Math.sin(t * 0.4) * 1.5; pr.mom.position.set(x, -0.3 + Math.sin(t * 2) * 0.02, z); pr.mom.rotation.y = Math.PI / 2 + Math.cos(t * 0.4) * 0.3; pr.kids.forEach((k, i) => { k.position.set(x + Math.sin(t * 0.4 - (i + 1) * 0.5) * 0.4 - (i + 1) * 0.1, -0.3 + Math.sin(t * 2.3 + i) * 0.02, z + 0.55 * (i + 1)); k.rotation.y = Math.PI / 2; }); }
    const hOn = this.hotaruOn() && !g.cityOn && !g.islandOn; pr.hot.visible = hOn;
    if (hOn) for (const q of pr.pts) { q.m.position.set(q.x + Math.sin(t * q.sp + q.ph) * 1.2, q.y + Math.sin(t * 1.3 * q.sp + q.ph * 2) * 0.4, q.z + Math.cos(t * 0.8 * q.sp + q.ph) * 1.2); q.m.visible = Math.sin(t * 3 * q.sp + q.ph) > -0.2; }
  },

  // ---- うらやまの できごと ----
  async evDonguri() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.donguri = 1; f.donguriN = (f.donguriN || 0) + 1;
    await this.say('', 'きの したに、どんぐりが いっぱい おちている。'); pl.cat.play('swipe', 0.5); await g.wait(0.5);
    await this.say('', pick(['ころころ…… ころころ……\nどんぐりが ころがるのを、おいかけて とめた。', 'ぽーん！ どんぐりを はじいたら、\nべつの どんぐりに あたって ふたつ ころがった。', 'どんぐりを くわえて、はなして、またくわえて。\n……なんで こんなに たのしいんだろう。']));
    this.xp(3); if (f.donguriN === 3) { g.ui.toast('どんぐり めいじんに なった', 'good'); this.xp(5); }
    const y = g.npcs.cats.yama; if (y.active && y.dist < 8 && f.met_yama) await this.say('ヤマ', 'ガル。どんぐりで あそぶ ねこは、ひさしぶりに みた。');
  },
  async evBatta() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.batta = 1;
    await this.say('', 'くさむらが がさがさ うごいた。\nバッタだ！ おおきい！'); pl.cat.play('swipe', 0.6); await g.wait(0.5);
    if (Math.random() < 0.5 || !f.battaGot) { f.battaGot = 1; await this.say('', 'ぴょん！ ぴょん！ ……ぱしっ！\nつかまえた！ まえあしの したで、もぞもぞ している。'); await this.say('', 'しばらく みてから、はなして あげた。\nバッタは おおきく とんでいった。'); this.xp(6); }
    else { await this.say('', 'ぴょん！ ぴょーん！\n……くさの なかに きえた。はやい。'); this.xp(2); }
  },
  async evTakenoko() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.takenoko = 1;
    await this.say('', 'たけやぶの なか。さらさらと はっぱが なっている。\nつちの したから、なにか においが する。'); pl.cat.play('swipe', 0.5); await g.wait(0.6);
    const r = Math.random();
    if (r < 0.3) { await this.say('', 'ほりほり…… タケノコの あたまが でてきた！\nたべられないけど、においを かいで まんぞく。'); f.takenokoFound = 1; this.xp(4); }
    else if (r < 0.55) { await this.say('', 'ほりほり…… ミミズだ。\n……そっと うめなおした。'); this.xp(2); }
    else { await this.say('', 'ほりほり…… なにも ない。\nでも つちが ひんやりして きもちいい。'); this.xp(2); }
  },
  async evWakimizu() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.wakimizu = 1; g.player.pose = 'sit';
    await this.say('', 'たけの といから、みずが ちょろちょろ ながれている。\nぺろぺろ…… つめたくて、あまい！');
    st.hp = Math.min(this.maxHp(), st.hp + 5); st.hunger = Math.min(100, st.hunger + 3); g.ui.toast('わきみずで げんきが でた', 'good');
    if (!f.wakimizuDone) { f.wakimizuDone = 1; this.xp(5); const k = g.npcs.people.kikori; if (k.active && k.dist < 8) { g.audio.human(0); await this.say('やまごやの おじさん', 'おう、その みずは うまいだろ。\nやまの いちばん いい みずだ。'); } }
  },
  async evMaki() {
    const g = this.g, st = this.st, d = st.daily; d.maki = 1; g.player.pose = 'loaf';
    await this.say('', 'まきの やまの うえは、おひさまで あたたかい。\nきの においが する。'); await g.wait(0.8); await this.say('', 'うとうと……。\nとおくで、おのの おとが きこえる。'); st.hp = Math.min(this.maxHp(), st.hp + 3); this.xp(2);
  },
  async evKusunoki() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.kusunoki = 1;
    await this.say('', 'おおきな くすのき。みきは ふとくて、えだは たかい。\nねもとに こぶが あって、そこから えだが かいだんみたいに ならんでいる。');
    if (!f.kusunokiSeen) { f.kusunokiSeen = 1; await this.say('', 'いちばん うえの えだまで、いけるかな……？'); this.xp(3); } else await this.say('', 'きょうも かぜで はっぱが さらさら いっている。');
  },
  async evTreeNap() {
    const g = this.g, st = this.st, d = st.daily; d.treeNap = 1;
    await this.say('', 'たかい えだの うえ。かぜが ゆらゆら ゆらす。\nしたを みると…… たかい！ でも こわくない。'); await this.sleep('くすのきの えだ', true);
    st.hp = Math.min(this.maxHp(), st.hp + 6); g.ui.toast('えだの うえで ぐっすり ねた', 'good'); this.xp(3);
  },
  async evHokora() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.hokora = 1; g.player.pose = 'sit';
    await this.say('', 'ちいさな ほこら。あかい ぬのが かぜに ゆれている。'); await g.wait(0.6); await this.say('', `${st.name}は、めを とじて おねがい した。\n「みんなが げんきで いられますように」`);
    if (!f.hokoraDone) { f.hokoraDone = 1; this.xp(6); await this.say('', 'かぜが ふっと やんで、また ふいた。\n……きいてくれたのかな。'); } else { g.ui.toast('こころが しずかに なった', 'good'); st.hp = Math.min(this.maxHp(), st.hp + 2); }
  },
  async evSummit() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.summit = 1; g.player.pose = 'sit';
    await this.say('', 'さんちょうから みおろすと、まちが ぜんぶ みえる。\nしょうてんがい、こうえん、えき、みなと……');
    await this.say('', st.clock >= 17 || st.clock < 6 ? 'まちに あかりが ともりはじめている。\nあの どこかに、トメさんの えんがわが ある。' : 'うみが きらきら ひかっている。\nとおくに、ちいさな しまも みえる。');
    if (!f.summitSeen) { f.summitSeen = 1; this.xp(5); } const y = g.npcs.cats.yama; if (y.active && y.dist < 8 && f.met_yama) await this.say('ヤマ', 'ガル。いい けしきだろう。\nおれは まいにち ここから まちを みてる。');
  },
  async evHoshi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.hoshi = 1; g.player.pose = 'loaf';
    await this.say('', 'さんちょうの よる。まちの あかりが とどかない。\nそらを みあげると……'); await g.wait(0.8); await this.say('', 'ほし。ほし。ほし。\nかぞえきれない ほしが、そらいっぱいに ひろがっている。');
    if (!f.hoshiDone) { f.hoshiDone = 1; this.xp(8); await this.say('', 'すーっと ひとつ、ながれぼしが おちた。'); g.audio.chime('spot'); const y = g.npcs.cats.yama; if (y.active && y.dist < 10) await this.say('ヤマ', 'ガル…… おまえにも みえたか。\nやまの ねこだけの ひみつだったんだがな。'); }
    else await this.say('', 'きょうも ほしが きれいだ。');
  },

  // ---- ねこがわの できごと ----
  async evHashi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.hashi = 1;
    await this.say('', 'てすりの あいだから かわを みおろす。\nみずは すきとおって、そこの いしが みえる。');
    await this.say('', pick(['ちいさな さかなの かげが、すーっと およいでいった。', 'はっぱが いちまい、くるくる まわりながら ながれていく。', 'みずの おとが、さらさら、さらさら。'])); this.xp(2);
  },
  async evUnder() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.under = 1; g.player.pose = 'loaf';
    await this.say('', 'はしの した。ひかげで ひんやり。\nあたまの うえを、だれかが あるいていく おとが する。');
    const a = g.npcs.cats.ayu; if (a.active && a.dist < 5) await this.say('アユ', f.met_ayu ? 'みゃお。ここ、いいでしょ。\nわたしの ひみつの ばしょ。' : 'みゃお！？ だれ？\n……ここは わたしの ばしょなのに。');
    st.hp = Math.min(this.maxHp(), st.hp + 2); this.xp(2);
  },
  async evMizukiri() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.mizukiri = 1;
    await this.say('', 'かわらの いしは、まるくて たいらな ものが いい。\nいちまい えらんで……');
    const v = await this.ask('どう なげる？', [{ label: 'よこから ひくく', value: 'low' }, { label: 'おもいっきり', value: 'hard' }, { label: 'そっと おく', value: 'soft' }]); if (!v) return;
    pl.cat.play('swipe', 0.6); await g.wait(0.5); g.audio.splash();
    const n = v === 'low' ? 2 + Math.floor(Math.random() * 3) : v === 'hard' ? (Math.random() < 0.3 ? 4 : 1) : 0;
    await this.say('', n >= 3 ? `ぴょん、ぴょん、ぴょん……！ ${n}かい はねた！` : n > 0 ? `ぴょん…… ${n}かい はねて しずんだ。` : 'ぽちゃん。……しずんだ。\nでも なみもんが きれいに ひろがった。');
    if (n >= 3 && !f.mizukiri3) { f.mizukiri3 = 1; this.xp(6); g.ui.toast('みずきり めいじん！', 'good'); } else this.xp(2);
  },
  async evAsase() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.asase = 1;
    await this.say('', 'あさせ。みずは あしの つけねまで。\nいしの かげに、さかなが じっと している。');
    const v = await this.ask('どうする？', [{ label: 'そっと ちかづいて とびかかる', value: 'jump' }, { label: 'まえあしで すくう', value: 'scoop' }, { label: 'やめておく', value: 0 }]); if (!v) return;
    pl.cat.play('swipe', 0.6); await g.wait(0.5); g.audio.splash();
    const ok = v === 'jump' ? Math.random() < 0.45 : Math.random() < 0.3;
    if (ok || (!f.asaseFish && Math.random() < 0.5)) { f.asaseFish = 1; await this.say('', 'ばしゃっ！ ……つかまえた！\nぴちぴち はねる さかなを、きしまで はこんだ。'); this.give('fish'); this.xp(6); }
    else { await this.say('', 'ばしゃっ！ ……にげられた。\nかおまで びしょぬれ。'); this.xp(2); }
    const a = g.npcs.cats.ayu; if (a.active && a.dist < 8 && f.met_ayu) await this.say('アユ', ok ? 'みゃお！ やるじゃない！' : 'みゃお。かげを みせちゃ だめよ。\nひかりの ほうから ちかづくの。');
  },
  async evKamo() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.kamo = 1; g.player.pose = 'sit';
    await this.say('', 'カモの おやこが ながれに のって およいでいく。\nおかあさんの あとを、ちいさいのが 4わ、いっしょうけんめい。');
    await this.say('', 'おいかけたい…… けど、がまん。\nしっぽだけが ゆらゆら うごいた。');
    if (!f.kamoDone) { f.kamoDone = 1; this.xp(5); } else this.xp(2);
  },
  async evDote() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.dote = 1;
    await this.say('', 'どての くさは ふかふか。\nよこに なって……'); await g.ui.fade(true); await g.wait(0.4);
    pl.m.place(60.4, 0.03, pl.pos.z, pl.m.yaw); g.rig.snap(pl); await g.ui.fade(false);
    await this.say('', 'ごろごろごろごろ…… どさっ。\nめが まわった。せなかに くさが いっぱい ついている。'); g.audio.chime('spot');
    if (!f.doteDone) { f.doteDone = 1; this.xp(5); } else this.xp(2);
  },
  async evNagare() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.nagare = 1;
    const r = Math.random();
    if (r < 0.3) { await this.say('', 'はっぱで できた ふねが ながれてきた。\nだれかが うらやまで つくったのかな。'); this.xp(2); }
    else if (r < 0.55) { await this.say('', 'あかい ボールが ながれてきた！\nまえあしで ぽんと はじいたら、また ながれていった。'); this.xp(3); }
    else if (r < 0.75) { await this.say('', 'きらきら ひかる ものが…… さくらがいだ！\nどこから ながれて きたんだろう。'); this.give('kai'); }
    else { await this.say('', 'ねこじゃらしの たばが ながれてきた。\nくわえて きしに あげた。'); this.give('teaser'); }
  },
  async evKakashi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.kakashi = 1;
    await this.say('', 'はたけの かかし。わらの ぼうしに、あおい ふく。\n……うごかない。ひとじゃ ない。');
    if (!f.kakashiSeen) { f.kakashiSeen = 1; await this.say('', 'さいしょは びっくりした。\nでも かたの ところ、のれそう。'); this.xp(3); }
    else { const n = g.npcs.people.nouka; if (n.active && n.dist < 12) { g.audio.human(2); await this.say('はたけの おばさん', 'かかしが きになるかい？\nカラスよけなんだけど、ねこは よってくるねえ。'); } else await this.say('', 'かかしの かげで、ちいさい むしが やすんでいる。'); }
  },
  async evHotaru() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.hotaru = 1;
    await this.say('', 'あしの あいだで、ちいさな ひかりが ふわり、ふわり。\nホタルだ！'); pl.cat.play('swipe', 0.5); await g.wait(0.6);
    await this.say('', 'ひとつ おいかけると、べつの ひかりが となりで ともる。\nつかまえられない。でも、つかまえなくて いい。');
    if (!f.hotaru) { f.hotaru = 1; this.xp(8); g.audio.chime('spot'); const a = g.npcs.cats.ayu; if (a.active && a.dist < 8) await this.say('アユ', 'みゃお。きれいでしょ。\nなつの よるだけ、ここで みられるの。'); } else this.xp(2);
  },
  async evBucket() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, T = g.npcs.people.tsuri; d.bucket = 1;
    await this.say('', 'バケツの なかに、ちいさな さかなが 2ひき。\nぴちぴち はねている。');
    const v = await this.ask('どうする？', [{ label: 'くわえて にげる', value: 'steal' }, { label: 'おじさんを みつめる', value: 'look' }, { label: 'やめておく', value: 0 }]); if (!v) return;
    g.audio.human(0); T.jiggle(2);
    if (v === 'steal') { if (Math.random() < 0.5) { await this.say('つりびとの おじさん', 'あっ、こら！ ……まあ いいか。ちいさいのだし。'); this.give('fish'); this.addAff('tsuri', -1); } else { await this.say('つりびとの おじさん', 'こらっ！ だめだぞ！'); await this.say('', 'バケツが ごろんと たおれて、さかなは かわに もどっていった。'); } }
    else { await this.say('つりびとの おじさん', '……なんだよ、その め。\nしょうがねえなあ。ほら、ちいさい ほうだ。'); this.give('fish'); f.tsuriFish = 1; this.addAff('tsuri', 1); this.xp(4); }
  },
  addAff(id, n) { const st = this.st; st.aff[id] = Math.max(0, (st.aff[id] || 0) + n); },

  // ---- ねこ ----
  async evMeetYama(c) {
    const g = this.g, st = this.st, f = st.flags; g.audio.meow(c.def.voice, 0.6, 0.3); c.cat.play('meow', 0.7);
    await this.say('？？？', 'ガルルル……。'); await this.say('？？？', 'ここは おれの やまだ。\nまちの ねこが、なんの ようだ。');
    await this.say('', `${st.name}は、しっぽを さげて、ゆっくり まばたきした。\n「けんかしに きたんじゃ ない」`);
    await this.say('ヤマ', '……ふん。おれは ヤマ。\nやまに すんで、やまを まもってる。'); await this.say('ヤマ', 'かってに あるくのは いい。\nだが ほこらと、やまごやの おやじには てを だすな。');
    f.met_yama = 1; this.addRel('yama', 10); this.xp(5);
  },
  async evMeetAyu(c) {
    const g = this.g, st = this.st, f = st.flags; g.audio.meow(c.def.voice, 0.9, 0.14);
    await this.say('？？？', 'みゃお？ まちの ねこ？'); await this.say('アユ', 'わたし アユ。かわで うまれて、かわで そだったの。\nさかなを とるのが とくい！');
    await this.say('アユ', 'かわは きもちいいよ。\nでも ふかい ところは だめ。ながされちゃうから。');
    f.met_ayu = 1; this.addRel('ayu', 15); this.xp(4);
  },

  // ---- ひと ----
  async kikori(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(0); h.jiggle();
    if (!f.kikoriMet) { f.kikoriMet = 1; await this.say('やまごやの おじさん', 'おっ、まちの ねこか。ここまで のぼってきたのか。\nおれは この こやで まきを つくってる。'); await this.say('やまごやの おじさん', 'やまには ヤマって でかい ねこが いる。\nこわい かおだが、わるい やつじゃない。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'にぼしを ねだる', value: 'beg' }, { label: 'あしに すりすり する', value: 'rub' }, { label: 'やまの はなしを きく', value: 'talk' }, { label: 'はなれる', value: null }];
      const v = await this.ask('やまごやの おじさん', o); if (!v) break;
      if (v === 'beg') { if (d.kikoriGive) await this.say('やまごやの おじさん', 'もう やったろ。ヤマの ぶんも とっとかないとな。'); else { d.kikoriGive = 1; await this.say('やまごやの おじさん', 'ほれ、にぼしだ。やまの ぼりは はらが へるだろ。'); await this.eat(8); this.addAff('kikori', 1); } }
      else if (v === 'rub') { await this.rub(h); await this.say('やまごやの おじさん', pick(['おう、くすぐってえ。', 'まきの かすが つくぞ。', 'おまえ、ヤマより ひとなつっこいな。'])); if (!d.kikoriRub) { d.kikoriRub = 1; this.addAff('kikori', 1); } }
      else await this.say('やまごやの おじさん', pick(['さんちょうの ほこらは、やまの かみさまの ものだ。\nむかしから、まちの ひとが おまいりに きてた。', 'あの くすのきは、おれの じいさんの ころから ある。\nてっぺんまで のぼった ねこは いないな。', 'よるは ここから ほしが よく みえる。\nまちの あかりが とどかないからな。', 'わきみずは、やまの いちばん いい みずだ。\nのんで いけ。', 'ヤマは あらしの よる、この こやの のきしたで ねる。\nおれには なついてねえが、まあ、どうきょにんだ。']));
    }
  },
  async tsuri(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(0); h.jiggle();
    if (!f.tsuriMet) { f.tsuriMet = 1; await this.say('つりびとの おじさん', 'しっ。しずかに。……さかなが にげる。'); await this.say('つりびとの おじさん', '……まあ いいか。おれは まいにち ここで つりをしてる。\nおおきいのは もって かえるが、ちいさいのなら やってもいい。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'となりに すわる', value: 'sit' }, { label: 'さかなを ねだる', value: 'beg' }, { label: 'はなれる', value: null }];
      const v = await this.ask('つりびとの おじさん', o); if (!v) break;
      if (v === 'sit') { g.player.pose = 'sit'; await this.say('', 'おじさんの となりで、かわを みる。\nうきが ゆらゆら…… ゆらゆら……'); await g.wait(1.0); if (Math.random() < 0.4) { await this.say('つりびとの おじさん', 'おっ、きた！'); h.jiggle(2); g.audio.splash(); await this.say('', 'ぴちぴち！ おじさんが さかなを つりあげた。'); if (!d.tsuriSaw) { d.tsuriSaw = 1; this.addAff('tsuri', 1); this.xp(3); } } else await this.say('つりびとの おじさん', '……きょうは しぶいな。'); }
      else if (v === 'beg') { if (d.tsuriGive) await this.say('つりびとの おじさん', 'さっき やったろ。'); else if ((st.aff.tsuri || 0) < 1) await this.say('つりびとの おじさん', 'まだ つれてねえんだ。\nとなりで まってな。'); else { d.tsuriGive = 1; await this.say('つりびとの おじさん', 'ほら、ちいさいのだ。'); this.give('fish'); f.tsuriFish = 1; this.xp(4); } }
    }
  },
  async nouka(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.noukaMet) { f.noukaMet = 1; await this.say('はたけの おばさん', 'あらまあ、ねこちゃん。はしを わたってきたの？\nあたしは ここで やさいを つくってるの。'); await this.say('はたけの おばさん', 'はたけは あらさないでね。\nそのかわり、ネズミを みつけたら おねがいね。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'あしに すりすり する', value: 'rub' }, { label: 'なにか ちょうだい', value: 'beg' }, { label: 'はたけの はなしを きく', value: 'talk' }, { label: 'はなれる', value: null }];
      const v = await this.ask('はたけの おばさん', o); if (!v) break;
      if (v === 'rub') { await this.rub(h); await this.say('はたけの おばさん', pick(['あらあら、どろが つくわよ。', 'かわいいねえ。うちの こに ならない？', 'ふふ、くすぐったい。'])); if (!d.noukaRub) { d.noukaRub = 1; this.addAff('nouka', 1); } }
      else if (v === 'beg') { if (d.noukaGive) await this.say('はたけの おばさん', 'さっき あげたでしょ。'); else { d.noukaGive = 1; await this.say('はたけの おばさん', 'やさいは たべないわよねえ。\n……あ、おべんとうの さかな、はんぶん あげる。'); await this.eat(8); this.addAff('nouka', 1); } }
      else await this.say('はたけの おばさん', pick(['かかしは カラスよけ。\nでも ちかごろの カラスは かしこくて、きかないのよ。', 'この かわの みずで やさいを そだててるの。\nきれいな みずだから、おいしく なるのよ。', 'つりの おじさんは、あたしの だんなよ。\nまいにち つって、まいにち ちいさいのしか つれないの。', 'うらやまの てっぺんから、この はたけが みえるのよ。\nちいさい みどりの しかくに みえるんだって。']));
    }
  },
};
