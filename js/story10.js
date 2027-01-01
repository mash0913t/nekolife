// まちの にし「にしの おか」（さかの うえの じゅうたくち）の できごと
// さかみち・いしだん・ごみすてばの カラス・じはんきの した・いけがきの ぬけあな・せんたくもの・あきちと どかん・こうえん（すべりだい・すいどう・つめとぎ）・ゆうひの おか
// ねこ：おかの ギン（なわばりの ぬし）・こねこの モモ。ひと：さかのうえの おばあちゃん・がくせいの ミオ
// Story の なかみに まぜて つかう（this は Story）。story4.js の フックから よばれる
import * as THREE from './three.js';
import { pick } from './util.js';

export const LINES10 = {
  gin: { win: 'ニャッ…… まいった。\nおかは おまえにも あるかせてやる。', lose: 'フン。おかの ねこは さかで あしこしが きたえられてる。\nでなおして こい。' },
  momo: { win: 'みゃ…… まけちゃった。\nでも たのしかった！', lose: 'みゃー！ かった！ はじめて かった！' },
};
export const TALK10 = {
  gin: (f, st) => [f.ginFriend ? 'ニャ。おまえか。\nおかから みる まちは、わるくないだろ。' : 'フン。さかを のぼってきたのか。\nここは おれの なわばりだ。', 'ゆうひは てすりの まえが いちばん よく みえる。\nがくせいの ねえちゃんも、よく きてる。', 'したの まちの ボスは だれだ？\n……ふん、おれは おかで じゅうぶんだ。', 'モモは おれが めんどう みてる。\nいじめたら ゆるさねえ。'],
  momo: (f, st) => ['みゃ！ あそぼ！ あそぼ！', 'おばあちゃんが まいにち ミルクを くれるの。\nギンにいちゃんは のまないけど。', 'どかんの なかは あったかいよ。\nあめの ひも へいき！', f.suberidaiDone ? 'すべりだい、すべったの？ いいなあ。\nモモは こわくて のぼれないの。' : 'こうえんに すべりだいが あるよ。\nモモは こわくて のぼれないの。'],
};
export const PEOPLE10 = [['okaobaa', 'さかのうえの おばあちゃん', 'okaobaaMet'], ['gakusei', 'がくせいの ミオ', 'gakuseiMet']];

export const WestHill = {
  objs10() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, P = g.town.points, town = () => !g.cityOn && !g.islandOn, night = () => this.night, rain = () => g.live.raining, c = () => st.clock;
    if (!P.yuhi) return [];
    return [
      { p: P.ishidan, r: 1.5, dy: 0.8, label: 'いしだんを かけのぼる', show: () => town() && !d.ishidan, fn: () => this.evIshidan() },
      { p: P.sakaTop, r: 1.8, dy: 0.8, label: 'さかみちを かけおりる', show: () => town() && !d.sakaKudari, fn: () => this.evSakaKudari() },
      { p: P.jihanki, r: 1.3, dy: 0.9, label: 'じはんきの したを のぞく', show: () => town() && !d.jihanki, fn: () => this.evJihanki() },
      { p: P.gomi, r: 1.6, dy: 0.8, label: 'カラスを おいはらう', show: () => town() && !d.gomi && this.karasuOn(), fn: () => this.evGomi() },
      { p: P.nukeana, r: 1.2, dy: 0.7, label: 'いけがきの ぬけあなを くぐる', show: () => town() && !d.nukeana, fn: () => this.evNukeana() },
      { p: P.sentaku, r: 1.4, dy: 0.8, label: 'せんたくものに じゃれる', show: () => town() && !d.sentaku && !rain() && c() >= 9.5 && c() < 16.5, fn: () => this.evSentaku() },
      { p: P.momoSara, r: 1.1, dy: 0.6, label: 'モモの さらを のぞく', show: () => town() && !d.momoSara, fn: () => this.evMomoSara() },
      { p: P.dokan, r: 1.4, dy: 0.8, label: 'どかんの なかで ひるね', show: () => town() && !d.dokan, fn: () => this.evDokan() },
      { p: P.akichi, r: 1.6, dy: 0.8, label: 'あきちを たんけん', show: () => town() && !d.akichi, fn: () => this.evAkichi() },
      { p: P.suberidai, r: 1.1, dy: 0.7, label: 'すべりだいを すべる', show: () => town() && !d.suberidai, fn: () => this.evSuberidai() },
      { p: P.suido, r: 1.3, dy: 0.8, label: 'すいどうの みずを のむ', show: () => town() && !d.suido, fn: () => this.evSuido() },
      { p: P.parkTree, r: 1.4, dy: 0.9, label: 'こうえんの きで つめとぎ', show: () => town() && !d.tsumetogi, fn: () => this.evTsumetogi() },
      { p: P.yuhi, r: 1.8, dy: 0.8, label: 'ゆうひを みる', show: () => town() && !d.yuhi && this.yuhiOn(), fn: () => this.evYuhi() },
      { p: P.yuhi, r: 1.8, dy: 0.8, label: 'おかから まちを みおろす', show: () => town() && !d.okaView && !this.yuhiOn(), fn: () => this.evOkaView() },
    ];
  },
  goals10() {
    const st = this.st, f = st.flags, sp = st.spots || {};
    return [
      ['さかみちを のぼって にしの おかに いく', !!f.okaDone], ['ゆうひの おかで ゆうひを みる（17〜19じ）', !!f.yuhiDone], ['いしだんを 3かい かけのぼる', (f.ishidanN || 0) >= 3], ['さかみちを かけおりる', !!f.sakaKudariDone],
      ['すべりだいを すべる', !!f.suberidaiDone], ['どかんの なかで ひるね する', !!f.dokanDone], ['いけがきの ぬけあなを みつける', !!f.nukeanaDone], ['ごみすてばの カラスを おいはらう（あさ）', !!f.karasuDone],
      ['さかのうえの おばあちゃんに ミルクを もらう', !!f.okaMilk], ['がくせいの ミオに なでてもらう', !!f.gakuseiNade], ['こねこの モモと あそぶ', !!f.momoPlay], ['おかの ギンに みとめられる', !!f.ginFriend],
      ['どかんの うえに のる', !!sp.dokanTop], ['ねこいしの うえに のる', !!sp.okaRock],
    ];
  },
  hillDone() { return this.goals10().every((x) => x[1]); },
  yuhiOn() { const c = this.st.clock; return c >= 17 && c < 19 && !this.g.live.raining; },
  karasuOn() { const c = this.st.clock; return c >= 6 && c < 8.5 && !this.g.live.raining; },
  want10(want, night) {
    const g = this.g, st = this.st, c = st.clock, rain = g.live.raining, out = !g.cityOn && !g.islandOn;
    if (!out) { want.gin = ''; want.momo = ''; return; }
    want.gin = rain ? 'ginDokan' : night ? 'ginPark' : c >= 7 && c < 19 ? 'ginIshi' : 'ginPark';
    want.momo = rain || night ? 'momoDokan' : c >= 15.5 && c < 19 ? 'momoHouse' : 'momoDokan';
  },
  people10(ph, c) {
    const g = this.g, P = g.town.points, out = !g.cityOn && !g.islandOn, rain = g.live.raining;
    ph('okaobaa', out && !rain && ((c >= 8 && c < 11) || (c >= 15 && c < 17.5)) ? 'garden' : out && c >= 17.5 && c < 19 ? 'home' : '', (h) => (h.slot === 'garden' ? h.place(P.okaobaa.x, P.okaobaa.y, P.okaobaa.z, P.okaobaa.yaw) : h.place(P.okaobaaHome.x, P.okaobaaHome.y, P.okaobaaHome.z, P.okaobaaHome.yaw, true)));
    ph('gakusei', out && !rain && c >= 15.5 && c < 17.3 ? 'bench' : out && !rain && c >= 17.3 && c < 19.2 ? 'yuhi' : '', (h) => (h.slot === 'bench' ? h.place(P.gakuseiBench.x, P.gakuseiBench.y, P.gakuseiBench.z, P.gakuseiBench.yaw, true) : h.place(P.gakuseiYuhi.x, P.gakuseiYuhi.y, P.gakuseiYuhi.z, P.gakuseiYuhi.yaw)));
  },
  update10(dt) {
    const g = this.g, st = this.st, f = st.flags, p = g.player.pos; if (g.cityOn || g.islandOn) return;
    this.props10();
    if (!this.busy && g.mode === 'play') {
      if (!f.okaDone && p.y > 5.9 && p.x < -92 && Math.abs(p.z) < 28) { f.okaDone = st.day; g.ui.toast('にしの おかに のぼった！ まちが ちいさく みえる', 'love'); g.audio.chime('quest'); this.xp(8); }
      if (!f.ginFriend && f.met_gin && (st.wins.gin || 0) > 0) { f.ginFriend = 1; g.ui.toast('ギンが すこし みちを あけてくれた。みとめて くれた みたい', 'good'); g.audio.chime('quest'); } // さいしょの しょうぶを ことわっても、あとで かてば いい
      if (!f.hillLife && this.hillDone()) { f.hillLife = st.day; g.ui.toast('にしの おかを あるきつくした！「にしのおかの ぬし」', 'love'); g.audio.chime('love'); this.xp(25); this.give('matatabi', 1); }
    }
  },
  talk10(c) {
    const f = this.st.flags;
    if (c.id === 'gin' && !f.met_gin) return this.evMeetGin(c);
    if (c.id === 'momo' && !f.met_momo) return this.evMeetMomo(c);
    if (c.id === 'momo' && !this.st.daily.momoPlay) return this.evMomoPlay(c);
    return null;
  },
  human10(h) { const m = { okaobaa: this.okaobaa, gakusei: this.gakusei }; return m[h.id] ? m[h.id].call(this, h) : null; },

  // ---- うごく こもの：ごみすてばの カラス ----
  props10() {
    const g = this.g, t = g.live.t;
    if (!this.pr10) {
      const grp = new THREE.Group(), mk = new THREE.MeshStandardMaterial({ color: '#1a1a22', roughness: 0.8 }), bk = new THREE.MeshStandardMaterial({ color: '#d8c860', roughness: 0.8 }), birds = [];
      for (let i = 0; i < 3; i++) { const b = new THREE.Group(); const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 9, 7), mk); body.scale.set(1.5, 0.9, 1); const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mk); head.position.set(0.3, 0.16, 0); const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), bk); beak.rotation.z = -Math.PI / 2; beak.position.set(0.44, 0.15, 0); b.add(body, head, beak); grp.add(b); birds.push({ m: b, ox: -54.2 + i * 0.8, oz: 5.2 + (i % 2) * 1.0, ph: i * 2.1 }); }
      g.scene.add(grp); this.pr10 = { grp, birds, flee: 0 };
    }
    const pr = this.pr10, on = this.karasuOn() && !this.st.daily.gomi && !g.cityOn && !g.islandOn; pr.grp.visible = on;
    if (on) for (const b of pr.birds) { const hop = Math.max(0, Math.sin(t * 4 + b.ph)) * 0.12; b.m.position.set(b.ox + Math.sin(t * 0.7 + b.ph) * 0.3, 0.2 + hop, b.oz + Math.cos(t * 0.5 + b.ph) * 0.3); b.m.rotation.y = Math.sin(t * 0.3 + b.ph) * 1.2; }
  },

  // ---- できごと ----
  async evIshidan() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.ishidan = 1; f.ishidanN = (f.ishidanN || 0) + 1;
    await this.say('', 'いしだんが うえまで つづいている。\nいっきに かけのぼる！'); await g.ui.fade(true); await g.wait(0.5);
    pl.m.place(-93.5, 6.02, 20.2, -Math.PI / 2); g.rig.snap(pl); await g.ui.fade(false);
    await this.say('', 'たったったったっ…… はあ、はあ。\nいちばん うえまで きた！ あしが ぷるぷる する。'); g.audio.chime('spot');
    this.xp(5); if (f.ishidanN === 3) { g.ui.toast('いしだん かけのぼり めいじん！', 'good'); this.xp(6); }
  },
  async evSakaKudari() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.sakaKudari = 1;
    await this.say('', 'さかみちの てっぺん。したまで ずーっと くだりざか。'); await g.ui.fade(true); await g.wait(0.5);
    pl.m.place(-47.5, 0.05, 0, Math.PI / 2); g.rig.snap(pl); await g.ui.fade(false);
    await this.say('', 'だだだだだっ！ かぜが みみを ぬける！\n……とまれない！ ……とまった。'); g.audio.chime('spot');
    if (!f.sakaKudariDone) { f.sakaKudariDone = 1; this.xp(6); } else this.xp(2);
  },
  async evJihanki() {
    const g = this.g, st = this.st, d = st.daily, pl = g.player; d.jihanki = 1;
    await this.say('', 'じはんきの したの すきま。まえあしを つっこんで……'); pl.cat.play('swipe', 0.5); await g.wait(0.5);
    const r = Math.random();
    if (r < 0.15) { await this.say('', 'かさかさ…… ねこじゃらしの はっぱが はさまってた！'); this.give('teaser'); }
    else if (r < 0.4) { await this.say('', 'ちゃりん。100えんだまが でてきた。\n……ねこには つかえない。'); this.xp(3); }
    else if (r < 0.6) { await this.say('', 'セミの ぬけがら。かるくて、かさかさ いう。\nしばらく ころがして あそんだ。'); this.xp(3); }
    else { await this.say('', 'ほこりの かたまり だけ。……くしゅん！'); this.xp(2); }
  },
  async evGomi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.gomi = 1;
    await this.say('', 'ごみすてばで カラスが 3わ、ふくろを つついている。'); pl.cat.play('swipe', 0.6); await g.wait(0.4);
    await this.say('', `「シャーッ！」 ${st.name}は せなかを まるめて とびかかった！`); await g.wait(0.3);
    await this.say('', 'カアカア！ カラスは ばさばさ とんでいった。\n……1わだけ でんせんの うえから こっちを みている。');
    if (!f.karasuDone) { f.karasuDone = 1; this.xp(7); const o = g.npcs.people.okaobaa; if (o.active && o.dist < 12) { g.audio.human(2); await this.say('さかのうえの おばあちゃん', 'あらまあ、カラスを おいはらってくれたの。\nえらいねえ、ありがとう。'); this.addAff('okaobaa', 1); } }
    else this.xp(3);
  },
  async evNukeana() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player, P = g.town.points; d.nukeana = 1;
    await this.say('', 'いけがきの したに、ねこ ひとり ぶんの あな。'); await g.ui.fade(true); await g.wait(0.4);
    const inside = pl.pos.z < 16.7, to = inside ? P.nukeana : P.nukeanaIn; pl.m.place(to.x, to.y + 0.03, to.z, inside ? 0 : Math.PI); g.rig.snap(pl); await g.ui.fade(false);
    await this.say('', inside ? 'ずりずり…… そとに でた。' : 'ずりずり…… いえの にわに はいった。\nひとの にわって、ちょっと どきどき する。');
    if (!f.nukeanaDone) { f.nukeanaDone = 1; this.xp(5); } else this.xp(1);
  },
  async evSentaku() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.sentaku = 1;
    await this.say('', 'ものほしざおの せんたくものが、かぜで ゆらゆら。\nタオルの はしが…… ゆれて…… ゆれて……'); pl.cat.play('swipe', 0.7); await g.wait(0.5);
    const o = g.npcs.people.okaobaa;
    if (o.active && o.dist < 10) { g.audio.human(2); o.jiggle(2); await this.say('さかのうえの おばあちゃん', 'こらこら、せんたくものは おもちゃじゃ ないよ。\n……まあ、かわいいから ゆるす。'); this.xp(3); }
    else { await this.say('', 'ばしっ！ ばしっ！ タオルに ねこパンチ！\n……ぱさっ。おちた。……しらんぷり しよう。'); this.xp(4); }
    if (!f.sentakuDone) { f.sentakuDone = 1; this.xp(2); }
  },
  async evMomoSara() {
    const g = this.g, st = this.st, d = st.daily; d.momoSara = 1;
    const m = g.npcs.cats.momo;
    if (st.clock >= 15.5 && st.clock < 19) { await this.say('', 'ちいさな さらに ミルクが はいっている。\nモモの ぶんだ。'); if (m.active && m.dist < 6) await this.say('モモ', 'みゃ！ それ モモのー！\n……ちょっとだけなら、いいよ。'); const v = await this.ask('どうする？', [{ label: 'ちょっとだけ なめる', value: 'lick' }, { label: 'やめておく', value: 0 }]); if (v === 'lick') { await this.say('', 'ぺろ。……あまい。'); st.hunger = Math.min(100, st.hunger + 4); this.addRel('momo', -2); this.xp(1); } else { this.addRel('momo', 3); this.xp(2); } }
    else { await this.say('', 'ちいさな さら。いまは からっぽ。\nミルクの においが のこっている。'); this.xp(1); }
  },
  async evDokan() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.dokan = 1;
    await this.say('', 'どかんの なかは ひんやり、しずか。\nそとの おとが とおくに きこえる。');
    const m = g.npcs.cats.momo; if (m.active && m.dist < 5 && f.met_momo) await this.say('モモ', 'みゃ。いっしょに ねる？ せまいけど。');
    await this.sleep('どかんの なか', true); st.hp = Math.min(this.maxHp(), st.hp + 5);
    if (!f.dokanDone) { f.dokanDone = 1; this.xp(5); } else this.xp(2);
  },
  async evAkichi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.akichi = 1;
    await this.say('', 'くさぼうぼうの あきち。なにか いそう。'); pl.cat.play('swipe', 0.5); await g.wait(0.5);
    const r = Math.random();
    if (r < 0.3) { await this.say('', 'ねこじゃらしが はえてた！ いっぽん くわえて もちかえろう。'); this.give('teaser'); }
    else if (r < 0.55) { await this.say('', 'トカゲ！ しっぽが…… きれた！\nしっぽだけ うねうね している。びっくりした。'); this.xp(4); }
    else if (r < 0.75) { await this.say('', 'ちょうちょが ひらひら。おいかけて、とびついて、はずした。'); this.xp(3); }
    else { await this.say('', 'ふるい ボール。けると ころころ ころがった。\nあきちは いい あそびば。'); this.xp(3); }
    if (!f.akichiDone) { f.akichiDone = 1; this.xp(2); }
  },
  async evSuberidai() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player, P = g.town.points; d.suberidai = 1;
    await this.say('', 'すべりだいの てっぺん。したまで つるつるの さか。\nおしりを つけて……'); await g.ui.fade(true); await g.wait(0.4);
    pl.m.place(P.suberidaiEnd.x, P.suberidaiEnd.y + 0.03, P.suberidaiEnd.z, Math.PI / 2); g.rig.snap(pl); await g.ui.fade(false);
    await this.say('', 'しゅーーーっ！ ……どすん。\nつめが ひっかからなくて、おもったより はやかった！'); g.audio.chime('spot');
    const k = g.npcs.people.gakusei; if (k.active && k.dist < 10) { g.audio.human(1); await this.say('がくせいの ミオ', 'えっ、ねこが すべりだい！？ かわいすぎ……！'); }
    if (!f.suberidaiDone) { f.suberidaiDone = 1; this.xp(6); } else this.xp(2);
  },
  async evSuido() {
    const g = this.g, st = this.st, d = st.daily; d.suido = 1; g.player.pose = 'sit';
    await this.say('', 'すいどうの じゃぐちから、みずが ぽた、ぽた。\nしたを むけて、ぽたっ、ぺろ。ぽたっ、ぺろ。'); st.hp = Math.min(this.maxHp(), st.hp + 3); st.hunger = Math.min(100, st.hunger + 2); this.xp(2);
  },
  async evTsumetogi() {
    const g = this.g, st = this.st, d = st.daily, pl = g.player; d.tsumetogi = 1;
    await this.say('', 'こうえんの きの みき。ざらざらで ちょうど いい。'); pl.cat.play('swipe', 0.7); await g.wait(0.6);
    await this.say('', 'がりがりがり…… がりがりがり……\nつめが ぴかぴかに なった。きの みきには きずが ふえた。'); st.hp = Math.min(this.maxHp(), st.hp + 2); this.xp(2);
  },
  async evYuhi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.yuhi = 1; g.player.pose = 'sit';
    await this.say('', 'にしの そらが オレンジいろに そまっている。\nうみの むこうに、おひさまが ゆっくり しずんでいく。'); await g.wait(1.0);
    await this.say('', 'まちの やねが きんいろに ひかって、\nひとつ、またひとつ、まどに あかりが ともる。');
    const k = g.npcs.people.gakusei; if (k.active && k.dist < 8) { g.audio.human(1); await this.say('がくせいの ミオ', 'きれいだよね、ここの ゆうひ。\nねこも わかるんだ。'); }
    const gin = g.npcs.cats.gin; if (gin.active && gin.dist < 8 && f.met_gin) await this.say('ギン', 'ニャ。まいにち みてても、あきねえ。');
    if (!f.yuhiDone) { f.yuhiDone = 1; this.xp(10); g.audio.chime('spot'); } else this.xp(3);
  },
  async evOkaView() {
    const g = this.g, st = this.st, d = st.daily; d.okaView = 1; g.player.pose = 'sit';
    await this.say('', this.night ? 'よるの まち。えきの あかり、しょうてんがいの あかり、\nみなとの あかりが、ちいさく またたいている。' : st.clock < 9 ? 'あさの まち。ひかりが ななめに さして、\nやねの かげが ながく のびている。' : 'おかから まちが ぜんぶ みえる。\nあそこが トメさんの いえ、あっちが しょうてんがい。'); this.xp(2);
  },

  // ---- ねこ ----
  async evMeetGin(c) {
    const g = this.g, st = this.st, f = st.flags; g.audio.meow(c.def.voice, 0.7, 0.3); c.cat.play('meow', 0.7);
    await this.say('？？？', 'フン。したの まちの ねこか。\nさかを のぼってくる やつは ひさしぶりだ。');
    await this.say('ギン', 'おれは ギン。この おかの ぬしだ。\nおかに いたいなら、おれに つよさを みせろ。');
    const v = await this.ask('どうする？', [{ label: 'うけて たつ', value: 'fight' }, { label: 'いまは やめておく', value: 0 }]);
    f.met_gin = 1; this.addRel('gin', 5);
    if (v !== 'fight') { await this.say('ギン', 'フン。かんがえなおして、また こい。'); return; }
    const r = await this.fight(c, { lv: 6, canRun: true, intro: 'ギンが しっぽを たてた！' });
    if (r === 'win') { f.ginFriend = 1; await this.say('ギン', 'ニャッ…… つよいな。\nいいだろう。おかは おまえの なわばりでも ある。'); this.addRel('gin', 20); this.xp(10); }
    else if (r === 'lose') { await this.say('ギン', 'フン。さかを のぼって きたえなおせ。\nいつでも あいてに なってやる。'); }
  },
  async evMeetMomo(c) {
    const g = this.g, st = this.st, f = st.flags; g.audio.meow(c.def.voice, 1.3, 0.1); c.cat.play('meow', 0.5);
    await this.say('？？？', 'みゃ！ しらない ねこ！\nおおきい！'); await this.say('モモ', 'モモはね、モモ。どかんに すんでるの。\nギンにいちゃんが まもってくれてるの。');
    await this.say('モモ', 'ねえ、あそぼ！ おいかけっこ！');
    f.met_momo = 1; this.addRel('momo', 15); this.xp(4); await this.evMomoPlay(c);
  },
  async evMomoPlay(c) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.momoPlay = 1;
    const v = await this.ask('モモと あそぶ？', [{ label: 'おいかけっこ', value: 'chase' }, { label: 'ねこじゃらしで あそぶ', value: 'teaser', disabled: !(st.items.teaser > 0) }, { label: 'やめておく', value: 0 }]); if (!v) return;
    c.cat.play('swipe', 0.6); g.player.cat.play('swipe', 0.6); await g.wait(0.6);
    if (v === 'teaser') { await this.say('モモ', 'みゃっ！ みゃっ！ とれない！ みゃーっ！'); await this.say('', 'モモは ひっくりかえって、おなかを みせて わらった。'); this.addRel('momo', 8); }
    else { await this.say('', 'あきちを ぐるぐる、どかんを くぐって、くさむらに とびこんで……'); await this.say('モモ', 'はあ、はあ、……たのしかった！ また あそぼ！'); this.addRel('momo', 5); }
    if (!f.momoPlay) { f.momoPlay = 1; this.xp(6); } else this.xp(2);
    const gin = g.npcs.cats.gin; if (gin.active && gin.dist < 10 && f.met_gin) await this.say('ギン', '……モモを なかせたら ゆるさねえからな。');
  },

  // ---- ひと ----
  async okaobaa(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.okaobaaMet) { f.okaobaaMet = 1; await this.say('さかのうえの おばあちゃん', 'あらまあ、みない ねこちゃん。さかを のぼってきたの？\nここは たかくて、としよりには たいへんよ。'); await this.say('さかのうえの おばあちゃん', 'モモちゃんって こねこに まいにち ミルクを あげてるの。\nあなたも のんでいく？'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'ミルクを ねだる', value: 'milk' }, { label: 'あしに すりすり する', value: 'rub' }, { label: 'おかの はなしを きく', value: 'talk' }, { label: 'はなれる', value: null }];
      const v = await this.ask('さかのうえの おばあちゃん', o); if (!v) break;
      if (v === 'milk') { if (d.okaMilk) await this.say('さかのうえの おばあちゃん', 'もう あげたでしょ。のみすぎは おなかを こわすわよ。'); else { d.okaMilk = 1; f.okaMilk = 1; await this.say('さかのうえの おばあちゃん', 'はいはい、ちょっと まってね。……どうぞ。'); await this.eat(7); this.addAff('okaobaa', 1); } }
      else if (v === 'rub') { await this.rub(h); await this.say('さかのうえの おばあちゃん', pick(['あらあら、あまえんぼうねえ。', 'ふふ、あったかい。', 'モモちゃんより おおきいのに、こどもみたい。'])); if (!d.okaRub) { d.okaRub = 1; this.addAff('okaobaa', 1); } }
      else await this.say('さかのうえの おばあちゃん', pick(['この おかは むかし、みかんばたけだったのよ。\nいまは いえが たって、こうえんが できて。', 'ゆうひの おかの てすりは、おじいさんが つくったの。\nまちで いちばん ゆうひが きれいな ばしょよ。', 'ギンって おおきな ねこが、モモちゃんを まもってるの。\nこわい かおだけど、やさしい こなの。', 'さかは きついけど、まいにち のぼりおり してたら\nあしが じょうぶに なったわ。ねこちゃんも きたえなさい。', 'がくせいの ミオちゃんは、ゆうがた よく ゆうひを みに くるの。\nしゃしんを とるのが すきなんですって。']));
    }
  },
  async gakusei(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(1); h.jiggle();
    if (!f.gakuseiMet) { f.gakuseiMet = 1; await this.say('がくせいの ミオ', 'わっ、ねこ！ ……さわっても いい？\nわたし ミオ。がっこうの かえりに ここに くるの。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'なでてもらう', value: 'nade' }, { label: 'しゃしんを とってもらう', value: 'photo' }, { label: 'となりに すわる', value: 'sit' }, { label: 'はなれる', value: null }];
      const v = await this.ask('がくせいの ミオ', o); if (!v) break;
      if (v === 'nade') { await this.rub(h); await this.say('がくせいの ミオ', pick(['ふわふわ…… いやされる……', 'のどが ごろごろ いってる！ かわいい！', 'ここ？ あごの した？ きもちいい？'])); if (!f.gakuseiNade) { f.gakuseiNade = 1; this.xp(4); } if (!d.gakuseiNade) { d.gakuseiNade = 1; this.addAff('gakusei', 1); } }
      else if (v === 'photo') { g.player.pose = 'sit'; await this.say('がくせいの ミオ', 'じっとしててね…… はい、チーズ！'); g.audio.chime('spot'); await this.say('', 'カシャッ。'); await this.say('がくせいの ミオ', pick(['めが ひかっちゃった。もういっかい！', 'かわいく とれた！ まちの ともだちに みせよう。', 'ゆうひと いっしょに とると、さいこう。'])); if (!d.gakuseiPhoto) { d.gakuseiPhoto = 1; this.xp(3); } }
      else { g.player.pose = 'sit'; await this.say('', 'ミオの となりに すわって、おなじ ほうを みる。'); await g.wait(0.8); await this.say('がくせいの ミオ', pick(['きょうも つかれたなあ。\nでも、ねこと ゆうひが あれば だいじょうぶ。', 'ねこって いいよね。しけんも ないし。\n……ねこにも ねこの たいへんさが あるか。', 'ここから うみが みえるの、しってた？\nはれた ひは しまも みえるんだよ。'])); this.xp(2); }
    }
  },
};
