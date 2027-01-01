// ひかりまちの ひがしがわ「ひがし ひかり」の できごと
// しょうがっこう（てつぼう・ジャングルジム・うさぎ・ちょうれいだい・みずのみば・こどもたち）、せんとう（ボイラー・のれん・ばんだいの おばさん）、コインランドリー、ペットショップ、
// ひかりハイツ（かいだん・ろうか・じてんしゃの かご）、かわぞい さんぽみち（こい・さくら・ひかりばし・クレープの やたい）
// ねこ：ペットショップの まえの ヒメ・せんとうの クマ。ひと：ばんだいの おばさん・クレープやの おねえさん・こどもの ソラと ヒナ
// Story の なかみに まぜて つかう（this は Story）。story4.js の フックから よばれる
import * as THREE from './three.js';
import { CITY } from './npc.js';
import { pick } from './util.js';

export const LINES11 = {
  kuma: { win: 'グ、グルル…… ボイラーの ねこに かつとはな。\nいいだろう。あったかい ばしょは わけてやる。', lose: 'グルル。せんとうの ねこは まいにち あつさに たえてる。\nおまえは まだ あまい。' },
  hime: { win: 'にゃーん…… まけちゃった。\nでも、つめは とがらせてないから だいじょうぶ。', lose: 'にゃーん。おうちねこ だった ころの うごきじゃ ないでしょ？' },
};
export const TALK11 = {
  kuma: (f, st) => [f.kumaFriend ? 'グル。おまえか。\nボイラーの よこ、あけといてやる。' : 'グルル。ボイラーの よこは おれの ばしょだ。\nあったまりたきゃ、ちからを みせろ。', 'ばんだいの おばさんは、よるに のこりものを くれる。\nだから ここを はなれねえ。', 'えんとつの けむりが まっすぐ のぼる ひは、あしたも はれだ。', 'かわぞいの ヒメは、ペットショップから にげてきた。\n……いまは じゆうが きにいってる らしい。'],
  hime: (f, st) => ['にゃーん。わたし、まえは ペットショップに いたの。\nいまは かわぞいが おうち。', 'さくらの きの したの ベンチが、いちばん すき。\nはなびらが ふってくるの。', 'クレープやの おねえさんは、はしっこを くれるの。\nクリームは たべちゃだめって いうけど。', f.kumaFriend ? 'クマと なかよく なったのね。\nこわい かおだけど、よるは さびしがりやなの。' : 'せんとうの クマは、こわい かおだけど わるい ねこじゃ ないわ。'],
};
export const PEOPLE11 = [['bandai', 'ばんだいの おばさん', 'bandaiMet'], ['crepe', 'クレープやの おねえさん', 'crepeMet'], ['kodomoA', 'ソラ', 'kodomoAMet'], ['kodomoB', 'ヒナ', 'hinaMet']];

export const CityEast = {
  objs11() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, P = g.town.points, here = () => !!g.cityOn, night = () => this.night, rain = () => g.live.raining, c = () => st.clock;
    if (!P.jimTop) return [];
    return [
      { p: P.tetsubou, r: 1.5, dy: 0.8, label: 'てつぼうに とびのる', show: () => here() && !d.tetsubou, fn: () => this.evTetsubou() },
      { p: P.jimTop, r: 1.0, dy: 0.5, label: 'ジャングルジムの てっぺんで ひなたぼっこ', show: () => here() && !d.jimTop && !night() && !rain(), fn: () => this.evJimTop() },
      { p: P.usagi, r: 1.4, dy: 0.9, label: 'うさぎを みる', show: () => here() && !d.usagi && !night(), fn: () => this.evUsagi() },
      { p: P.chourei, r: 1.3, dy: 0.5, label: 'ちょうれいだいで えらそうに すわる', show: () => here() && !d.chourei, fn: () => this.evChourei() },
      { p: P.mizunomi, r: 1.3, dy: 0.8, label: 'みずのみばの みずを のむ', show: () => here() && !d.mizunomi, fn: () => this.evMizunomi() },
      { p: P.boiler, r: 1.5, dy: 0.6, label: 'ボイラーの よこで あったまる', show: () => here() && !d.boiler && (c() >= 15 || c() < 5 || rain()), fn: () => this.evBoiler() },
      { p: P.noren, r: 1.3, dy: 0.9, label: 'のれんの したから のぞく', show: () => here() && !d.noren && c() >= 15.5 && c() < 23.5, fn: () => this.evNoren() },
      { p: P.kansouki, r: 1.2, dy: 0.9, label: 'かんそうきの かぜに あたる', show: () => here() && !d.kansouki, fn: () => this.evKansouki() },
      { p: P.petshop, r: 1.5, dy: 0.9, label: 'ショーウィンドウの こねこを みる', show: () => here() && !d.petshop && c() >= 10 && c() < 20, fn: () => this.evPetshop() },
      { p: P.kago, r: 1.2, dy: 0.8, label: 'じてんしゃの かごに はいる', show: () => here() && !d.kago, fn: () => this.evKago() },
      { p: P.kaidan, r: 1.4, dy: 0.8, label: 'かいだんを かけのぼる', show: () => here() && !d.kaidan, fn: () => this.evKaidan() },
      { p: P.koi, r: 1.6, dy: 0.8, label: 'こいを みる', show: () => here() && !d.koi && !night(), fn: () => this.evKoi() },
      { p: P.sakura, r: 1.8, dy: 0.8, label: 'さくらの はなびらを おいかける', show: () => here() && !d.sakura && !night() && !rain(), fn: () => this.evSakura() },
      { p: P.sakuraNap, r: 1.3, dy: 0.8, label: 'さくらの したで ひるね', show: () => here() && !d.sakuraNap && !night() && !rain(), fn: () => this.evSakuraNap() },
      { p: P.hashi, r: 1.8, dy: 0.7, label: 'ひかりばしから うんがを みる', show: () => here() && !d.hashiC, fn: () => this.evHashiC() },
      { p: P.crepeSpot, r: 1.3, dy: 0.8, label: 'クレープの においを かぐ', show: () => here() && !d.crepeSmell && g.npcs.people.crepe.active, fn: () => this.evCrepeSmell() },
    ];
  },
  goals11() {
    const st = this.st, f = st.flags, sp = st.cspots || {};
    return [
      ['ひかりまちの ひがしがわに いく', !!f.eastDone], ['てつぼうに とびのる', !!f.tetsubouDone], ['ジャングルジムの てっぺんに のぼる', !!sp.c2_jim], ['うさぎを みる', !!f.usagiDone], ['こどもたちと あそぶ', !!f.kodomoPlay],
      ['せんとうの ボイラーで あったまる', !!f.boilerDone], ['ばんだいの おばさんに ぎゅうにゅうを もらう', !!f.bandaiMilk], ['せんとうの クマに みとめられる', !!f.kumaFriend], ['ショーウィンドウの こねこを みる', !!f.petshopDone],
      ['ひかりハイツの ろうかに あがる', !!sp.c2_rouka], ['じてんしゃの かごに はいる', !!f.kagoDone], ['うんがの こいを みる', !!f.koiDone], ['さくらの はなびらを おいかける', !!f.sakuraDone], ['クレープの はしっこを もらう', !!f.crepeGot], ['かわぞいの ヒメと なかよく なる', !!f.himeFriend],
    ];
  },
  eastDone() { return this.goals11().every((x) => x[1]); },
  want11(want, night) {
    const g = this.g, st = this.st, c = st.clock, rain = g.live.raining;
    if (!g.cityOn) { want.hime = ''; want.kuma = ''; return; }
    want.hime = rain ? 'himeRouka' : night ? 'himeRouka' : c >= 10 && c < 16 ? 'himeShop' : 'himeSakura';
    want.kuma = !rain && c >= 15 && c < 17 ? 'kumaYu' : 'kumaBoiler';
  },
  people11(ph, c) {
    const g = this.g, P = g.town.points, here = !!g.cityOn, rain = g.live.raining;
    ph('bandai', here && c >= 15 && c < 23.5 ? 'front' : '', (h) => h.place(P.bandai.x, P.bandai.y, P.bandai.z, P.bandai.yaw));
    ph('crepe', here && !rain && c >= 11 && c < 19 ? 'stand' : '', (h) => h.place(P.crepe.x, P.crepe.y, P.crepe.z, P.crepe.yaw));
    const kids = here && !rain && c >= 15 && c < 17.2;
    ph('kodomoA', kids ? 'yard' : '', (h) => h.place(P.kodomoA.x, P.kodomoA.y, P.kodomoA.z, P.kodomoA.yaw));
    ph('kodomoB', kids ? 'yard' : '', (h) => h.place(P.kodomoB.x, P.kodomoB.y, P.kodomoB.z, P.kodomoB.yaw));
  },
  update11(dt) {
    const g = this.g, st = this.st, f = st.flags, p = g.player.pos; if (!g.cityOn) return;
    this.props11();
    if (!f.himeFriend && f.met_hime && (st.rel.hime || 0) >= 30) f.himeFriend = 1;
    if (!this.busy && g.mode === 'play') {
      if (!f.eastDone && p.x > CITY.x + 42) { f.eastDone = st.day; g.ui.toast('ひかりまちの ひがしがわに きた！ がっこうと せんとうが ある', 'good'); this.xp(5); }
      if (!f.eastLife && this.eastDone()) { f.eastLife = st.day; g.ui.toast('ひがし ひかりを あるきつくした！「ひがし ひかりの じゅうにん」', 'love'); g.audio.chime('love'); this.xp(25); this.give('matatabi', 1); }
    }
  },
  talk11(c) {
    const f = this.st.flags;
    if (c.id === 'kuma' && !f.met_kuma) return this.evMeetKuma(c);
    if (c.id === 'kuma' && f.met_kuma && !f.kumaFriend && !this.st.daily.kumaTry) return this.evKumaTry(c);
    if (c.id === 'hime' && !f.met_hime) return this.evMeetHime(c);
    return null;
  },
  human11(h) { const m = { bandai: this.bandai, crepe: this.crepe, kodomoA: this.kodomo, kodomoB: this.kodomo }; return m[h.id] ? m[h.id].call(this, h) : null; },

  // ---- うごく こもの：うんがの こい と さくらの はなびら ----
  props11() {
    const g = this.g, t = g.live.t, X = CITY.x, Z = CITY.z;
    if (!this.pr11) {
      const grp = new THREE.Group(), fish = [];
      for (let i = 0; i < 5; i++) { const c = ['#ff7a30', '#ffffff', '#ff5040', '#ffb060', '#f0f0e0'][i]; const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 9, 7), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); m.scale.set(1.8, 0.5, 0.8); grp.add(m); fish.push({ m, z0: -30 + i * 13, sp: 0.4 + i * 0.12, ph: i * 1.7 }); }
      const pet = new THREE.Group(), pm = new THREE.MeshBasicMaterial({ color: '#ffc0d8', side: THREE.DoubleSide, fog: false }), petals = [];
      for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.09), pm); pet.add(m); petals.push({ m, x: (i < 12 ? 82 : 96) + Math.random() * 3 - 1.5, z: -32 + Math.random() * 64, ph: Math.random() * 7, sp: 0.4 + Math.random() * 0.6 }); }
      g.scene.add(grp, pet); this.pr11 = { grp, fish, pet, petals };
    }
    const pr = this.pr11, on = !!g.cityOn; pr.grp.visible = on; pr.pet.visible = on && !this.night && !g.live.raining;
    if (on) {
      for (const q of pr.fish) { const z = q.z0 + Math.sin(t * q.sp * 0.5 + q.ph) * 6, x = 87 + Math.sin(t * q.sp + q.ph) * 2.2; q.m.position.set(X + x, -0.68 + Math.sin(t * 2 + q.ph) * 0.03, Z + z); q.m.rotation.y = Math.atan2(Math.cos(t * q.sp + q.ph) * 2.2 * q.sp, Math.cos(t * q.sp * 0.5 + q.ph) * 3 * q.sp) ; }
      if (pr.pet.visible) for (const q of pr.petals) { const u = (t * q.sp + q.ph) % 6; q.m.position.set(X + q.x + Math.sin(t * 1.3 + q.ph) * 0.8, 4.6 - u * 0.75, Z + q.z + Math.cos(t * 0.9 + q.ph) * 0.8); q.m.rotation.set(t * 2 + q.ph, t + q.ph, 0); }
    }
  },

  // ---- できごと：しょうがっこう ----
  async evTetsubou() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.tetsubou = 1;
    await this.say('', 'てつぼうが 3ぼん。ひくいのから たかいのへ。\nいちばん たかいのに…… とびのる！'); pl.cat.play('swipe', 0.6); await g.wait(0.5);
    if (Math.random() < 0.6 || !f.tetsubouDone) { await this.say('', 'ぴょん！ ……ぐらっ。……ととと。\nバランスを とって、てつぼうの うえに たった！'); if (!f.tetsubouDone) { f.tetsubouDone = 1; this.xp(6); } else this.xp(2); }
    else { await this.say('', 'ぴょん！ ……つるっ。どてっ。\nすなの うえに おちた。だれも みてない…… よね？'); this.xp(2); }
    const k = g.npcs.people.kodomoA; if (k.active && k.dist < 10) { g.audio.human(2); await this.say('ソラ', 'すげー！ ねこが てつぼう した！'); }
  },
  async evJimTop() {
    const g = this.g, st = this.st, d = st.daily; d.jimTop = 1; g.player.pose = 'loaf';
    await this.say('', 'ジャングルジムの てっぺん。おひさまが ちかい。\nこうていが ぜんぶ みえる。'); await g.wait(0.8);
    await this.say('', 'てつの ぼうが ぽかぽか あたたかい。\nうとうと……。'); st.hp = Math.min(this.maxHp(), st.hp + 4); this.xp(3);
  },
  async evUsagi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.usagi = 1; g.player.pose = 'sit';
    await this.say('', 'うさぎごやの なかに、しろい うさぎと ちゃいろい うさぎ。\nはなを ひくひく させている。');
    await this.say('', pick(['しろいのが こっちを みた。……みつめあう。\nさきに めを そらしたのは、こっちだった。', 'ちゃいろいのが キャベツを もぐもぐ。\nおいしそう…… じゃ ないけど、たべっぷりが いい。', 'ふたりとも ねている。みみが ぴくっと うごいた。']));
    if (!f.usagiDone) { f.usagiDone = 1; this.xp(5); } else this.xp(2);
  },
  async evChourei() {
    const g = this.g, st = this.st, d = st.daily; d.chourei = 1; g.player.pose = 'sit';
    await this.say('', `ちょうれいだいの うえ。${st.name}は むねを はって すわった。\n「みなさん、おはようございます」`); await g.wait(0.6);
    await this.say('', '……だれも いない こうていに、かぜが ふいた。\nでも、ちょっと きもちよかった。'); this.xp(3);
  },
  async evMizunomi() {
    const g = this.g, st = this.st, d = st.daily; d.mizunomi = 1;
    await this.say('', 'みずのみばの じゃぐちから、みずが ぽたぽた。\nぺろぺろ…… つめたい。'); st.hp = Math.min(this.maxHp(), st.hp + 3); st.hunger = Math.min(100, st.hunger + 2); this.xp(2);
  },
  // ---- できごと：せんとう・ランドリー・ペットショップ ----
  async evBoiler() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.boiler = 1; g.player.pose = 'loaf';
    const k = g.npcs.cats.kuma;
    if (k.active && k.dist < 4 && !f.kumaFriend) { await this.say('クマ', 'グルル…… ここは おれの ばしょだと いったろ。'); await this.say('', 'クマの となりの、ちょっと はなれた ところで まるく なった。'); }
    else await this.say('', 'ボイラーの かべが ほかほか。\nせなかを つけると、じんわり あたたかい。');
    await g.wait(0.8); await this.say('', g.live.raining ? 'あめの おとを ききながら、ぬくぬく。\nここは あめも あたらない。' : 'えんとつから しろい けむりが のぼっていく。\n……ねむく なってきた。');
    st.hp = Math.min(this.maxHp(), st.hp + 6); if (!f.boilerDone) { f.boilerDone = 1; this.xp(5); } else this.xp(2);
  },
  async evNoren() {
    const g = this.g, st = this.st, d = st.daily; d.noren = 1;
    await this.say('', 'のれんの したから なかを のぞく。\nげたばこ、ばんだい、ゆげ……');
    const b = g.npcs.people.bandai; if (b.active) { g.audio.human(2); b.jiggle(); await this.say('ばんだいの おばさん', 'あら、ねこちゃん。おふろは だめよ。\nでも、ぎゅうにゅうなら あるわよ。'); }
    else await this.say('', 'せっけんの においが ふわっと した。');
    this.xp(2);
  },
  async evKansouki() {
    const g = this.g, st = this.st, d = st.daily; d.kansouki = 1; g.player.pose = 'sit';
    await this.say('', 'かんそうきの はいきぐちから、あたたかい かぜが ごおお。\nけが ぜんぶ うしろに なびく。'); await g.wait(0.6);
    await this.say('', 'せんたくものの においが する。\nめを ほそめて、しばらく かぜに あたった。'); st.hp = Math.min(this.maxHp(), st.hp + 3); this.xp(2);
  },
  async evPetshop() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.petshop = 1; g.player.pose = 'sit';
    await this.say('', 'ショーウィンドウの なかに、ちいさな こねこが 3びき。\nガラスごしに こっちを みて、まえあしで ガラスを たたいた。');
    await this.say('', pick(['いちばん ちいさいのが、ガラスに はなを おしつけて ぺちゃんこに なった。', 'みんなで おいかけっこを はじめた。ちいさい のに はやい。', 'ひとりだけ、すみっこで ねている。おおものだ。']));
    const h = g.npcs.cats.hime; if (h.active && h.dist < 8 && f.met_hime) await this.say('ヒメ', 'わたしも むかし、あそこに いたの。\nいい ひとに もらわれると いいね。');
    if (!f.petshopDone) { f.petshopDone = 1; this.xp(5); } else this.xp(2);
  },
  // ---- できごと：ひかりハイツ ----
  async evKago() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.kago = 1;
    await this.say('', 'じてんしゃの まえかご。ちょうど ねこサイズ。'); pl.cat.play('swipe', 0.5); await g.wait(0.5);
    await this.say('', 'ぴょん。すっぽり はいった。\nかごの あみの あとが おなかに つきそう。でも おちつく。');
    if (Math.random() < 0.3) { await this.say('', '……ぐらっ。じてんしゃが かたむいた！\nあわてて とびおりた。ガシャン。……しらんぷり。'); }
    if (!f.kagoDone) { f.kagoDone = 1; this.xp(5); } else this.xp(2);
  },
  async evKaidan() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player, P = g.town.points; d.kaidan = 1;
    await this.say('', 'ひかりハイツの そとかいだん。6だん。\nいっきに かけのぼる！'); await g.ui.fade(true); await g.wait(0.4);
    pl.m.place(P.rouka.x + 5, P.rouka.y + 0.03, P.rouka.z, -Math.PI / 2); g.rig.snap(pl); await g.ui.fade(false);
    await this.say('', 'たたたたっ！ 2かいの ろうかに ついた。\nここから おおどおりが みおろせる。');
    const h = g.npcs.cats.hime; if (h.active && h.dist < 6) await this.say('ヒメ', 'にゃーん。ここ、よるは わたしの ねどこなの。');
    if (!f.kaidanDone) { f.kaidanDone = 1; this.xp(4); } else this.xp(1);
  },
  // ---- できごと：かわぞい ----
  async evKoi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.koi = 1; g.player.pose = 'sit';
    await this.say('', 'うんがの なかを、おおきな こいが ゆうゆうと およいでいる。\nあか、しろ、オレンジ……');
    await this.say('', pick(['いちばん おおきい しろいのが、すいめんに くちを ぱくぱく。\nまえあしが…… でそうに なる。がまん。', 'あかいのが くるっと まわって、しぶきを あげた。\nびくっと した。', 'こいが あつまってきた。えさを くれると おもってる。\nごめん、なにも もってない。']));
    if (!f.koiDone) { f.koiDone = 1; this.xp(5); } else this.xp(2);
  },
  async evSakura() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.sakura = 1;
    await this.say('', 'さくらの はなびらが ひらひら ふってくる。\nひとつ、ふたつ…… おいかける！'); pl.cat.play('swipe', 0.6); await g.wait(0.5);
    await this.say('', 'ぱしっ！ ……とれた。まえあしの したに ピンクの はなびら。\nもういちど みると、あたまにも 2まい のっていた。');
    if (!f.sakuraDone) { f.sakuraDone = 1; this.xp(5); } else this.xp(2);
  },
  async evSakuraNap() {
    const g = this.g, st = this.st, d = st.daily; d.sakuraNap = 1;
    await this.say('', 'さくらの きの した。ベンチの かげが ちょうどいい。'); await this.sleep('さくらの きの した', true);
    st.hp = Math.min(this.maxHp(), st.hp + 5); this.xp(2);
    const h = g.npcs.cats.hime; if (h.active && h.dist < 5) await this.say('ヒメ', 'おきた？ はなびらが いっぱい ついてるわよ。');
  },
  async evHashiC() {
    const g = this.g, st = this.st, d = st.daily; d.hashiC = 1;
    await this.say('', 'ひかりばしの うえから うんがを みおろす。\nみずは しずかで、ビルの あかりが うつっている。');
    await this.say('', this.night ? 'よるの うんがに、まちの あかりが きらきら。\nこいは そこで ねているのかな。' : 'こいの かげが すーっと とおった。\nはなびらが ながれていく。'); this.xp(2);
  },
  async evCrepeSmell() {
    const g = this.g, st = this.st, d = st.daily; d.crepeSmell = 1;
    await this.say('', 'あまい におい！ バターと さとうと、くだもの。\nやたいの まえで はなを ひくひく。');
    g.audio.human(1); await this.say('クレープやの おねえさん', 'ふふ、きになる？ クリームは だめだけど、\nはなしかけてくれたら はしっこ あげる。'); this.xp(2);
  },

  // ---- ねこ ----
  async evMeetKuma(c) {
    const g = this.g, st = this.st, f = st.flags; g.audio.meow(c.def.voice, 0.6, 0.35); c.cat.play('meow', 0.7);
    await this.say('？？？', 'グルルル……。'); await this.say('？？？', 'ボイラーの よこは おれの ばしょだ。\nあったまりたきゃ、ちからを みせろ。');
    await this.say('クマ', 'おれは クマ。せんとうの ねこだ。\nまいにち あつい ボイラーの よこで くらしてる。');
    f.met_kuma = 1; this.addRel('kuma', 5); this.xp(4); await this.evKumaTry(c);
  },
  async evKumaTry(c) {
    const g = this.g, st = this.st, f = st.flags; st.daily.kumaTry = 1;
    const v = await this.ask('クマの ちょうせんを うける？', [{ label: 'うけて たつ', value: 'fight' }, { label: 'いまは やめておく', value: 0 }]); if (v !== 'fight') { await this.say('クマ', 'グル。きが むいたら こい。'); return; }
    const r = await this.fight(c, { lv: 9, canRun: true, intro: 'クマが ボイラーの まえに たちはだかった！' });
    if (r === 'win') { f.kumaFriend = 1; await this.say('クマ', 'グ、グルル…… やるな。\nいいだろう。ボイラーの よこ、おまえにも わけてやる。'); this.addRel('kuma', 20); this.xp(12); }
    else if (r === 'lose') await this.say('クマ', 'グルル。まだ あまい。\nあしたでも あさってでも、また こい。');
  },
  async evMeetHime(c) {
    const g = this.g, st = this.st, f = st.flags; g.audio.meow(c.def.voice, 1.1, 0.15); c.cat.play('meow', 0.6);
    await this.say('？？？', 'にゃーん。あなた、まちの ねこ？\nくびわ してないのね。'); await this.say('ヒメ', 'わたし ヒメ。まえは ペットショップに いたの。\nあるひ、ドアが あいてて…… そのまま かわぞいに。');
    await this.say('ヒメ', 'そとは たいへんだけど、さくらも こいも クレープも ある。\nわるくないわ。');
    f.met_hime = 1; this.addRel('hime', 15); this.xp(4);
  },

  // ---- ひと ----
  async bandai(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.bandaiMet) { f.bandaiMet = 1; await this.say('ばんだいの おばさん', 'あら、はじめて みる ねこちゃん。\nクマの ともだち？ あの こ、ともだち いないのよねえ。'); await this.say('ばんだいの おばさん', 'おふろあがりの ぎゅうにゅう、ねこちゃんにも ちょっとだけ あげる。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'ぎゅうにゅうを ねだる', value: 'milk' }, { label: 'あしに すりすり する', value: 'rub' }, { label: 'せんとうの はなしを きく', value: 'talk' }, { label: 'はなれる', value: null }];
      const v = await this.ask('ばんだいの おばさん', o); if (!v) break;
      if (v === 'milk') { if (d.bandaiMilk) await this.say('ばんだいの おばさん', 'もう あげたでしょ。クマの ぶんも あるんだから。'); else { d.bandaiMilk = 1; f.bandaiMilk = 1; await this.say('ばんだいの おばさん', 'はい、ひやした ぎゅうにゅう。こぼさないでね。'); await this.eat(7); this.addAff('bandai', 1); } }
      else if (v === 'rub') { await this.rub(h); await this.say('ばんだいの おばさん', pick(['あらあら、おふろに はいりたいの？', 'ふふ、くすぐったい。', 'クマも これくらい あまえて くれたら ねえ。'])); if (!d.bandaiRub) { d.bandaiRub = 1; this.addAff('bandai', 1); } }
      else await this.say('ばんだいの おばさん', pick(['ゆうやけ ゆは、おじいさんの だいから 60ねん。\nえんとつは まちで いちばん たかいのよ。', 'クマは こねこの ころ、ボイラーの よこで ひろったの。\nそれから ずっと あそこに いるわ。', 'ゆうがた、ゆうひが えんとつに あたると、\nまっかに なるの。だから ゆうやけ ゆ。', 'おふろあがりの ぎゅうにゅうは、こしに てを あてて のむのが きまりよ。\nねこちゃんは…… まあ、すきに のみなさい。']));
    }
  },
  async crepe(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(1); h.jiggle();
    if (!f.crepeMet) { f.crepeMet = 1; await this.say('クレープやの おねえさん', 'いらっしゃい…… って、ねこちゃんか。\nヒメちゃんの おともだち？'); await this.say('クレープやの おねえさん', 'クリームは おなか こわすから あげられないけど、\nやいた きじの はしっこなら いいよ。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'はしっこを ねだる', value: 'edge' }, { label: 'やたいの うえに のる', value: 'up' }, { label: 'はなしを きく', value: 'talk' }, { label: 'はなれる', value: null }];
      const v = await this.ask('クレープやの おねえさん', o); if (!v) break;
      if (v === 'edge') { if (d.crepeGive) await this.say('クレープやの おねえさん', 'もう あげたよ。たべすぎは だめ。'); else { d.crepeGive = 1; f.crepeGot = 1; await this.say('クレープやの おねえさん', 'はい、はしっこ。あつい から きをつけて。'); await this.eat(6); this.addAff('crepe', 1); } }
      else if (v === 'up') { g.audio.human(1); h.jiggle(2); await this.say('クレープやの おねえさん', 'こら！ てっぱんは あついの！ おりて おりて！'); await this.say('', 'あわてて とびおりた。しっぽの さきが ちょっと あつかった。'); this.xp(2); }
      else await this.say('クレープやの おねえさん', pick(['ヒメちゃんは まいにち くるの。はしっこ めあてに ね。\nでも、わたしの はなしも きいてくれるのよ。', 'さくらの きせつは、はなびらが クレープに はいっちゃって。\nおきゃくさんは よろこぶけど。', 'ひかりばしの うえから、こいに はしっこを なげると\nものすごい いきおいで あつまってくるの。', 'よるは せんとうに いくのが たのしみ。\nクマが ボイラーの よこで まってるの。']));
    }
  },
  async kodomo(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    const nm = h.id === 'kodomoA' ? 'ソラ' : 'ヒナ', key = h.id === 'kodomoA' ? 'kodomoAMet' : 'hinaMet';
    if (!f[key]) { f[key] = 1; await this.say(nm, h.id === 'kodomoA' ? 'あっ、ねこだ！ がっこうに ねこが きた！\nおれ ソラ。3ねんせい。' : 'わあ、ねこちゃん！ さわっていい？\nわたし ヒナ。ソラと おなじ クラス。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'おいかけっこ', value: 'chase' }, { label: 'なでてもらう', value: 'nade' }, { label: 'ボールで あそぶ', value: 'ball' }, { label: 'はなれる', value: null }];
      const v = await this.ask(nm, o); if (!v) break;
      if (v === 'chase') { g.player.cat.play('swipe', 0.6); await this.say('', `こうていを ぐるぐる！ ${nm}が おいかけてくる！\nすなが まいあがる！`); await this.say(nm, pick(['はやい！ まてー！', 'はあ、はあ、……もう むり！', 'ねこって なんで そんなに はやいの！？'])); if (!f.kodomoPlay) { f.kodomoPlay = 1; this.xp(6); } else this.xp(2); }
      else if (v === 'nade') { await this.rub(h); await this.say(nm, pick(['ふわふわだ！', 'のど ごろごろ いってる！', 'うちでも ねこ かいたいなあ。'])); if (!d['nade_' + h.id]) { d['nade_' + h.id] = 1; this.addAff(h.id, 1); this.xp(2); } }
      else { await this.say('', `${nm}が ボールを ころがした。……ぽーん！\nまえあしで はじきかえす！`); await this.say(nm, pick(['おお！ ねこと サッカー できる！', 'もういっかい！ もういっかい！', 'ゴールキーパーに なれるよ！'])); if (!f.kodomoPlay) { f.kodomoPlay = 1; this.xp(6); } else this.xp(2); }
    }
  },
};
