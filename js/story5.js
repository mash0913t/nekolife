// ひかりまちの くらし：よこちょう・ちゅうしゃじょう・こうえん・えきまえ・タワー・カフェの こまかい できごと
// Story の なかみに まぜて つかう（this は Story）。story4.js の フックから よばれる
import { CITY } from './npc.js';
import { clamp, pick } from './util.js';

export const PEOPLE5 = [['yaki', 'やきとりの おやじ', 'yakiMet'], ['dagashi', 'だがしやの おばあちゃん', 'dagashiMet'], ['obaa', 'ベンチの おばあさん', 'obaaMet'], ['guitar', 'ギターの おにいさん', 'guitarMet']];
export const LINES5 = { dobu: { win: 'ガ、ガルル…… おぼえてろよ。\n……いや、うそだ。つええな、おまえ。', lose: 'ガルル。ちゅうしゃじょうの ぬしを なめるな。', gift: 'ガル…… お、おう。もらっとく。' } };
export const TALK5 = {
  dobu: (f) => [f.dobuWon ? 'ガルル。ここの くるまの したは、\nあめの ひも ぬれねえ。おまえも つかえ。' : 'ガルル…… はなしは こぶしで しろ。', 'デパートの うらぐちは、よるに なると\nうまそうな においが するんだ。', 'ガレージの おやじは、おれを おいはらわねえ。\nいい やつだ。'],
};
// こうえんの おばあさんの むかしばなし（きいた じゅんに）
const TALES = [
  ['むかしは この まちも、ねこのまちと おなじ\nちいさな みなとまち だったんですよ。', 'タワーが たつ まえは、あの ばしょに\nおおきな くすのきが あってねえ。'],
  ['ひかりタワーが できた ひ、まちじゅうの ひとが\nてんぼうだいに ならんだの。', 'わたしも おじいさんと のぼって……\nあの ひの ゆうやけは、いまでも おぼえてる。'],
  ['ほしの こうえんの ほしの オブジェね、\nあれは むかし、ほんとうに ほしが おちた ばしょ なんですって。', 'うそか ほんとかは しらないけれど、\nねがいごとを すると かなうって いう ひとも いるわ。'],
];
const WISHES = ['おなかいっぱい たべられますように', 'まちの みんなが げんきで いますように', 'あたたかい ねどこが みつかりますように', 'もっと たかい ところに のぼれますように'];
const C = (x, y, z) => ({ x: x + CITY.x, y, z: z + CITY.z });

export const CityLife = {
  // ================= もの（ちかづくと でる えらびかた） =================
  objs5() {
    const here = () => !!this.g.cityOn, c = () => this.st.clock;
    return [
      { p: C(22.7, 0, -12.3), r: 1.3, label: 'クレーンゲームを のぞく', show: here, fn: () => this.evCrane() },
      { p: C(34.4, 0, -15.3), r: 1.3, label: 'ケーキの ショーケースを のぞく', show: here, fn: () => this.evCake() },
      { p: C(-28.2, 0, -31.6), r: 2.0, label: 'くるまの したを のぞく', show: () => here() && this.g.player.pos.y < 0.5, fn: () => this.evUnderCar() },
      { p: C(-34.5, 3.5, 22.6), r: 1.0, label: 'ほしに ねがいを かける', show: () => here() && this.night, fn: () => this.evWish() },
      { p: C(7.3, 0, 23.7), r: 1.0, label: 'まつりの はりがみを みる', show: here, fn: () => this.evMatsuriPoster() },
      { p: C(-13.0, 36, -11.0), r: 1.3, label: 'ぼうえんきょうを のぞく', show: here, fn: () => this.evScope() },
      { p: C(16.0, 0, -7.7), r: 1.2, label: 'おきゃくさんの ひざに のる', show: () => here() && c() >= 8 && c() < 22, fn: () => this.evLap() },
    ];
  },
  // ================= やること =================
  goals5() {
    const f = this.st.flags; if (!f.cityIn) return [];
    return [
      ['よこちょうの やきとりの おやじに ごちそうに なる（よる）', !!f.yakitori], ['だがしや やまねこで おみくじを ひく', !!f.omikuji],
      [`こうえんの おばあさんの むかしばなしを きく（${Math.min(3, f.tales || 0)}/3）`, (f.tales || 0) >= 3], [`ほしの オブジェの てっぺんで ねがいごとを する（${Math.min(3, f.wishN || 0)}/3）`, (f.wishN || 0) >= 3],
      ['ちゅうしゃじょうの ぬし ドブに かつ', !!f.dobuWon], ['えきまえの ギターの おにいさんの うたを きく（ゆうがた）', !!f.guitar],
      ['てんぼうだいの ぼうえんきょうで ねこのまちを さがす', !!f.scope], ['ねこカフェで おきゃくさんの ひざに のる', !!f.lap],
      ['ひかりまちの じゅうにんに なる', !!f.cityLife],
      ...this.goals6c(),
    ];
  },
  cityLifeDone() { const f = this.st.flags; return f.yakitori && f.omikuji && (f.tales || 0) >= 3 && (f.wishN || 0) >= 3 && f.dobuWon && f.guitar && f.scope && f.lap; },
  // ================= いばしょ =================
  want5(want, night) { want.dobu = night ? 'dobuLot' : 'dobuBox'; },
  people5(ph, c) {
    const X = CITY.x, Z = CITY.z, rain = this.g.live.raining;
    ph('yaki', c >= 17 || c < 0.5 ? 'stall' : '', (h) => h.place(X + 11.6, 0.02, Z - 16.6, 0.3));
    ph('dagashi', c >= 10 && c < 19 ? 'shop' : '', (h) => h.place(X + 35.5, 0.02, Z - 19.0, 0));
    ph('obaa', c >= 10 && c < 16 && !rain ? 'bench' : '', (h) => h.place(X - 24, 0.52, Z + 18.2, Math.PI, true));
    ph('guitar', c >= 17 && c < 22 && !rain ? 'plaza' : '', (h) => h.place(X - 3.2, 0.02, Z + 25.6, 2.4));
  },
  // ================= まいフレーム（ひかりまちに いる あいだ） =================
  update5() {
    const g = this.g, st = this.st, f = st.flags;
    if (!f.cityLife && this.cityLifeDone()) { f.cityLife = st.day; g.ui.toast('ひかりまちの じゅうにんに なった！', 'love'); g.audio.chime('love'); this.xp(20); this.give('matatabi', 3); }
  },
  // ================= ねこ：ちゅうしゃじょうの ぬし ドブ =================
  talk5(c) { return c.id === 'dobu' && !this.st.flags.dobuWon ? this.evDobu(c) : null; },
  async evDobu(c) {
    const g = this.g, st = this.st, f = st.flags; this.faceEach(c); c.face(g.player.pos.x, g.player.pos.z); g.audio.hiss(); c.cat.play('hiss', 0.7);
    if (!f.dobuMet) { f.dobuMet = f.met_dobu = 1; await this.say('？？？', 'ガルル…… だれだ。\nここは おれの ちゅうしゃじょうだぞ。'); await this.say('ドブ', 'おれは ドブ。この まちの ねこは、\nみんな おれを よけて とおる。'); await this.say('ドブ', 'いなかの ねこが、なにしに きた。\nかえるか、やるか。えらべ。'); this.addRel('dobu', 4); }
    else await this.say('ドブ', pick(['ガルル。まだ こりねえのか。', 'おう、また きたか。\nきょうこそ おいかえして やる。', 'ガルル…… しっぽを まいて かえりな。']));
    const v = await this.ask('どうする？', [{ label: 'うけて たつ', value: 1 }, { label: 'そっと はなれる', value: 0 }]); if (!v) { await this.say('ドブ', 'フン。それで いい。'); return; }
    const r = await this.fight(c, { lv: clamp(Math.max(st.lv + 1, 8), 8, 18), intro: 'ちゅうしゃじょうの ぬし、ドブが たちふさがる！' });
    if (r === 'win') {
      f.dobuWon = st.day; await this.say('ドブ', 'ガ、ガルル……。\n……まいった。おれの まけだ。'); await this.say('ドブ', 'おまえ、いなかの ねこの くせに やるな。\nいいだろう。ここは おまえも つかっていい。');
      await this.say('ドブ', 'くるまの したは、あめの ひも ぬれねえ。\nガレージの おやじも、おれたちを おいはらわねえ。'); this.addRel('dobu', 40); this.xp(14); g.audio.chime('win'); g.ui.toast('ドブと なかまに なった', 'love');
    } else if (r === 'lose') await this.say('ドブ', 'ガルル。でなおして こい。');
  },
  // ================= ひと =================
  human5(h) { const m = { yaki: this.yaki, dagashi: this.dagashi, obaa: this.obaa, guitar: this.guitar }; return m[h.id] ? m[h.id].call(this, h) : null; },
  async yaki(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(1); h.jiggle();
    if (!f.yakiMet) { f.yakiMet = true; await this.say('やきとりの おやじ', 'おう、ねこか。\nけむりの なかに つっこんで くるんじゃねえぞ。'); await this.say('', 'あまからい たれの においが、よこちょう いっぱいに ただよっている。'); }
    for (;;) {
      const v = await this.ask('やきとりの おやじ　（とりっぴ）', [{ label: 'においに さそわれて おすわりする', sub: d.yaki ? 'きょうは もう もらった' : '', disabled: !!d.yaki, value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { d.yaki = 1; g.player.pose = 'sit'; await g.wait(1.4); await this.say('やきとりの おやじ', 'ったく、そんな めで みるなよ。\nほら、たれの ついてねえ とりかわだ。'); g.player.pose = 'stand'; await this.eat(26); await this.say('', 'ぱりっと して、じゅわっと あつい。\nよこちょうの あじだ。'); if (!f.yakitori) { f.yakitori = 1; this.xp(8); } st.aff.yaki = (st.aff.yaki || 0) + 1; }
      else { await this.rub(h); await this.say('やきとりの おやじ', pick(['こら、あしもとは あぶねえって。', 'ジャズの やつも、よく ここで きいてるぜ。\nうえの やねからな。', 'ギンジに よろしく いっとけ。あいつは かおが ひろい。'])); }
    }
  },
  async dagashi(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.dagashiMet) { f.dagashiMet = true; await this.say('だがしやの おばあちゃん', 'あらあら、ねこの おきゃくさん。\nだがしは あげられないけど、おみくじなら ひいていきな。'); }
    for (;;) {
      const v = await this.ask('だがしやの おばあちゃん　（やまねこ）', [{ label: 'おみくじを ひく', sub: d.omikuji ? 'きょうは もう ひいた' : 'まえあしで ひとつ', disabled: !!d.omikuji, value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) {
        d.omikuji = 1; g.player.cat.play('swipe', 0.4); g.audio.swipe(); await g.wait(0.6); await this.say('', 'はこの なかに まえあしを つっこんで、かみを いちまい ひっぱりだした。');
        const r = Math.random(), k = r < 0.15 ? 0 : r < 0.5 ? 1 : r < 0.85 ? 2 : 3;
        await this.say('だがしやの おばあちゃん', ['まあ、だいきち！ きょうは なにを しても うまくいくよ。', 'きち。いい いちにちに なりそうだねえ。', 'すえきち。あせらず、ゆっくりね。', 'あらら、きょう。くるまには きを つけるんだよ。'][k]);
        if (k === 0) { st.hp = this.maxHp(); this.xp(10); g.audio.chime('win'); await this.say('', 'からだが かるい！ なんでも できそうな きがする。'); }
        else if (k === 1) { this.xp(5); g.audio.chime('spot'); }
        else if (k === 3) { await this.say('', 'おばあちゃんが、あたまを なでて おまじないを してくれた。\n……これで だいじょうぶ。'); g.audio.purr(1.2); }
        if (!f.omikuji) { f.omikuji = 1; this.xp(4); } st.aff.dagashi = (st.aff.dagashi || 0) + 1;
      } else { await this.rub(h); await this.say('だがしやの おばあちゃん', pick(['ふふ、あったかいねえ。', 'この みせは、わたしが こどもの ころから あるんだよ。', 'ココちゃんが ときどき あそびに くるの。カフェの こ。'])); }
    }
  },
  async obaa(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.obaaMet) { f.obaaMet = true; await this.say('ベンチの おばあさん', 'あら、こんにちは。\nおひさまが きもちいいわねえ。おとなりに どうぞ。'); }
    for (;;) {
      const n = f.tales || 0, v = await this.ask('ベンチの おばあさん', [{ label: 'むかしばなしを きく', sub: d.tale ? 'つづきは また あした' : n >= 3 ? 'もう いちど' : `（${n}/3）`, disabled: !!d.tale, value: 1 }, { label: 'おひざで ひるねを する', sub: '1じかんくらい', value: 2 }, { label: 'あしに すりすり する', value: 3 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) {
        d.tale = 1; g.player.pose = 'sit'; const t = TALES[Math.min(n, 2)]; for (const line of (n >= 3 ? pick(TALES) : t)) await this.say('ベンチの おばあさん', line);
        if (n < 3) { f.tales = n + 1; this.xp(5); g.audio.chime('spot'); if (f.tales === 3) { await this.say('ベンチの おばあさん', 'ふふ、ぜんぶ はなして しまったわ。\nこの まちの ことを おぼえて いてね。'); this.xp(5); } }
        st.aff.obaa = (st.aff.obaa || 0) + 1;
      } else if (v === 2) { await this.say('', 'おばあさんの ひざに、そっと のった。\nうすい ひざかけが、おひさまの においが する。'); g.audio.purr(2); await this.sleep('ベンチの おばあさんの ひざ', true); await this.say('ベンチの おばあさん', 'あら、おきたの？ よく ねていたわねえ。'); st.aff.obaa = (st.aff.obaa || 0) + 1; if (!d.obaaFood) { d.obaaFood = 1; await this.say('', 'ふくろから にぼしを ふたつ だして くれた。'); await this.eat(14); } }
      else { await this.rub(h); await this.say('ベンチの おばあさん', pick(['ふふ、くすぐったい。', 'うちにも むかし、あなたみたいな ねこが いたのよ。', 'コハクちゃん、おうちに かえれたんですってね。よかったわ。'])); }
    }
  },
  async guitar(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, a = g.audio; g.audio.human(0); h.jiggle();
    if (!f.guitarMet) { f.guitarMet = true; await this.say('ギターの おにいさん', 'お、ねこの おきゃくさん。\nいちばん まえの せき、あいてるよ。'); }
    for (;;) {
      const v = await this.ask('ギターの おにいさん', [{ label: 'うたを きく', value: 1 }, { label: 'ギターケースに はいる', sub: d.gcase ? 'きょうは もう はいった' : '', disabled: !!d.gcase, value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) {
        g.player.pose = 'sit'; h.wave = 0; const mel = [[330, 0], [392, 0.3], [440, 0.6], [392, 0.9], [330, 1.2], [294, 1.6], [330, 2.0], [262, 2.6], [294, 3.0], [330, 3.3], [392, 3.6], [440, 4.2]]; for (const [fq, at] of mel) a.tone(fq, 0.5, { type: 'triangle', vol: 0.08, at, a: 0.01 }); for (let i = 0; i < 6; i++) a.tone([131, 165, 196, 147][i % 4], 0.6, { vol: 0.07, at: i * 0.8, a: 0.01 });
        await g.wait(4.6); await this.say('', pick(['やさしい こえが、ひろばに ひろがっていく。\nとおりすぎる ひとが、あしを とめた。', 'ギターの おとが、ゆうやけの そらに とけていく。', 'しらない うたなのに、どこか なつかしい。']));
        g.player.pose = 'stand'; if (!f.guitar) { f.guitar = 1; this.xp(8); g.audio.chime('spot'); await this.say('ギターの おにいさん', 'さいごまで きいてくれて ありがとな。\nねこの おきゃくさんは はじめてだ。'); } st.hp = Math.min(this.maxHp(), st.hp + 6);
      } else {
        d.gcase = 1; await this.say('', 'あいた ギターケースに、まるく おさまった。'); await g.wait(0.8); await this.say('ギターの おにいさん', 'おいおい、そこは おひねりを いれる ところ……\n……あ、ひとが あつまってきた。');
        await this.say('', 'チャリン、チャリン。\nねこの はいった ケースに、こぜにが ふってくる。'); g.audio.chime('spot'); await this.say('ギターの おにいさん', 'きょうは おまえの おかげだな。\nほら、ぶんぱいだ。'); await this.eat(18); st.aff.guitar = (st.aff.guitar || 0) + 1; this.xp(4);
      }
    }
  },
  // ================= もの =================
  async evCrane() {
    const g = this.g, st = this.st, d = st.daily; await this.say('', 'ガラスの むこうで、おおきな つめが\nねこの ぬいぐるみを つかもうと している。');
    if (d.crane) { await this.say('', 'ぬいぐるみは きょうも、おなじ ところに おちていた。'); return; }
    d.crane = 1; const r = Math.random();
    if (r < 0.35) { await this.say('', 'つめが ぬいぐるみを つかんだ！\n……と おもったら、するりと おちた。\nおにいさんが あたまを かかえている。'); }
    else if (r < 0.7) { await this.say('', 'おんなのこが とった ぬいぐるみを、\nガラスごしに こちらに みせて くれた。\n……じぶんと おなじ もようだ。'); this.xp(3); g.audio.chime('spot'); }
    else { await this.say('', 'ピロリロ♪ おとこのこが ぬいぐるみを とった！\nとびはねながら でてきて、こちらに きづいた。'); await this.say('', 'ポケットの かつおぶしを、すこし わけて くれた。'); await this.eat(10); }
  },
  async evCake() {
    const g = this.g, st = this.st, d = st.daily; await this.say('', 'ショーケースに、いちごの のった ケーキが ならんでいる。\nあまい においが、ガラスを とおして……は こない。');
    if (d.cake) { await this.say('', 'おねえさんが ガラスごしに てを ふった。'); return; }
    d.cake = 1; await this.say('', 'おねえさんが こちらに きづいて、\nうらぐちから ちいさな おさらを もってきた。'); await this.say('ケーキやの おねえさん', 'ケーキは ねこさんには だめだけど、\nこれなら いいでしょ。あまくない ミルクよ。'); await this.eat(12); g.audio.purr(1.2); st.aff.cake = (st.aff.cake || 0) + 1;
  },
  async evUnderCar() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.player.forcePose = 'crouch'; await g.wait(0.8); g.player.forcePose = null;
    if (d.ucar) { await this.say('', 'くるまの したは、ひんやり しずかだ。\nもう なにも ない。'); return; }
    d.ucar = 1; const r = Math.random();
    if (r < 0.3) { await this.say('', 'くるまの したに、だれかが おいた ねこの ごはんが あった。\n……ドブの ぶんかも しれないけど、すこしだけ。'); await this.eat(12); }
    else if (r < 0.55) { await this.say('', 'タイヤの かげから、ちいさな ねずみが とびだして にげていった。\nおいかけたが、みぞの なかへ きえた。'); this.xp(3); }
    else if (r < 0.8) { await this.say('', 'ひらべったい だんボールが しいてある。\nだれかの ねどこだ。……ドブの においが する。'); if (f.dobuWon) { await this.say('', 'ドブが いっていた ばしょだ。\nあめの ひは ここに くれば いい。'); } }
    else { await this.say('', 'きらっと ひかる ものが ある。\n……ビンの ふただった。ころころ ころがして あそんだ。'); st.hunger = Math.max(0, st.hunger - 2); this.xp(2); }
  },
  async evWish() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (d.wish) { await this.say('', 'きょうは もう おねがい した。\nほしは、だまって またたいている。'); return; }
    const v = await this.ask('ほしに なにを ねがう？', [...WISHES.map((w, i) => ({ label: w, value: i + 1 })), { label: 'やめる', value: null }]); if (!v) return;
    d.wish = 1; g.player.pose = 'sit'; g.player.lookAt = { x: g.player.pos.x, y: g.player.pos.y + 6, z: g.player.pos.z - 4 }; await g.wait(1.2); g.player.lookAt = null;
    await this.say('', `「${WISHES[v - 1]}」\n${st.name}は、ほしの てっぺんで めを とじた。`); f.wishN = (f.wishN || 0) + 1; this.xp(4);
    if (f.wishN === 3) { g.audio.chime('love'); await this.say('', 'そのとき、そらを ひとすじの ひかりが よこぎった。\nながれぼしだ！'); await this.say('', 'おばあさんの はなしは、ほんとう だったのかも しれない。\nあしもとに、またたびの こえだが おちていた。'); this.give('matatabi', 2); this.xp(10); }
    else if (f.wishN > 3 && Math.random() < 0.15) { await this.say('', 'ほしが ひとつ、ちいさく またたいた。'); st.hp = this.maxHp(); }
    else await this.say('', pick(['ほしぞらは、なにも いわなかった。\nでも、むねの おくが すこし あたたかい。', 'とおくで でんしゃの おとが した。', 'したの まちの あかりが、ほしみたいに またたいている。']));
    g.player.pose = 'stand';
  },
  async evMatsuriPoster() {
    const f = this.st.flags; await this.say('', 'はりがみが ある。\n『ひかりまつり　なつの おわりの よる\n　えきまえ ひろばで ちょうちんが ともります』');
    await this.say('', f.matsuri ? 'ねこのまちの みなとまつりを おもいだした。\nこの まちの まつりも、きっと にぎやかなんだろう。' : 'ひろばじゅうに ちょうちんが ならぶ ところを、\nおもいうかべて みた。');
  },
  async evScope() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.bell(); await this.say('', 'ぼうえんきょうの だいに とびのって、\nレンズに かおを くっつけた。');
    if (!f.scope) { f.scope = 1; this.xp(6); g.audio.chime('spot'); await this.say('', 'うみの むこうに、ちいさな まちが みえる。\n……ねこのまちだ！'); }
    const sights = ['みなとの ふねが、ゆっくり ゆれている。', 'えきの やねで、マルが ひるねを している。', 'じんじゃの もりが、かぜに ゆれている。'];
    if (f.bossWon) sights.push('あきちの どかんの うえに、だれかが すわっている。\n……たぶん ゴンゾウだ。'); if (st.kids && st.kids.length) sights.push('あきちで、ちいさな ねこたちが おいかけっこを している。\n……うちの こたちだ！');
    if (f.kohakuHome) sights.push('レンズを まわすと、あかい やねの いえが みえた。\nにわで コハクが ひなたぼっこを している。'); if (this.night) sights.push('ねこのまちの あかりは、ぽつん、ぽつんと すくない。\nそれが なんだか ほっと する。');
    await this.say('', pick(sights)); if (!d.scope) { d.scope = 1; this.xp(2); }
  },
  async evLap() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (d.lap) { await this.say('', 'おきゃくさんは、もう かえって しまった。\nクッションに まだ ぬくもりが のこっている。'); return; }
    d.lap = 1; const who = pick([['おんなの ひと', 'ふわ…… この こ、おもい……。\nでも、うごけない。うごきたくない。'], ['おじいさん', 'ほう、ほう。きみは みない かおだね。\nよし、よし。'], ['おとこの こ', 'ねこ、のった！ おかあさん、ねこが のった！\n……しー、だって。しずかに するね。']]);
    await this.say('', `まどぎわの ベンチに すわる ${who[0]}の ひざに、\nそっと とびのった。`); g.player.pose = 'sit'; g.audio.purr(2.4); await g.wait(1.2); await this.say(who[0], who[1]);
    await this.say('', 'なでられて、ごろごろ のどが なる。\nココが むこうで「おしごと じょうず」と いう かおを している。'); await this.eat(10); this.addRel('coco', 6); st.aff.fuwa = (st.aff.fuwa || 0) + 1;
    if (!f.lap) { f.lap = 1; this.xp(8); g.audio.chime('spot'); } g.player.pose = 'stand';
  },
};
