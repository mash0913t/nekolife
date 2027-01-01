// まちの いえと おみせ：ベーカリー・ちゅうかそば・コインランドリー・ミツじいさんの いえ・ミユさんの いえ、
// ひかりまちの コンビニ・ゲームセンター・デパートの こまかい できごと
// Story の なかみに まぜて つかう（this は Story）。story4.js / story5.js の フックから よばれる
import { pick } from './util.js';

export const PEOPLE6 = [['pan', 'パンやの おねえさん', 'panMet'], ['ramen', 'ラーメンやの おやじ', 'ramenMet'], ['mitsu', 'ミツじいさん', 'mitsuMet'], ['miyu', 'ミユさん', 'miyuMet'], ['konbi', 'コンビニの てんいんさん', 'konbiMet'], ['annai', 'あんないの おねえさん', 'annaiMet']];
const BREADS = ['メロンパンが いちばん めだつ ところに ならんでいる。\nさくさくの おとが きこえてきそうだ。', 'クロワッサンの やまが、バターで つやつや ひかっている。', 'まるい あんパンの うえに、ごまが ちょこんと のっている。', 'しょくパンが きれいに ならんでいる。\nきっと ふわふわだ。', 'ソーセージの パンから、いい においが する。\nねこには ちょっと しおからそう。'];
const SHOGI = [['ふむ…… ここで ぎんを あげると……', 'いや、それでは ひしゃが とられるのう。'], ['おまえも わかるのか？ ええ すじ しとる。', 'つぎは おうてじゃ。ほれ、みておれ。'], ['つめしょうぎは、あたまの たいそうじゃ。', '……ほう。きょうは 7てで つんだ。']];
const RADIO = ['ざーっ…… えんかが ながれてきた。', 'やきゅうの ちゅうけいだ。\nかんせいが わっと きこえる。', 'ざざざ…… なにも きこえない。', 'てんきよほうだ。「あしたは はれ」と いっている。'];
const SHOWCASE = ['ケーキが ずらり。いちごの ケーキが きらきら している。', 'おすしの パックが ならんでいる。\nガラスごしだと、においが しない。', 'ローストビーフ……。ああ、ガラスさえ なければ。', 'きれいな はこに はいった おかし。\nたべものより はこが きになる。'];

export const HomeLife = {
  // ================= もの（ちかづくと でる えらびかた） =================
  objs6() {
    const P = this.g.town.points, town = () => !this.g.cityOn, here = () => !!this.g.cityOn, F = () => this.st.flags;
    return [
      // ベーカリー こむぎ
      { p: P.oven, r: 1.1, label: 'オーブンの まえで あたたまる', show: town, fn: () => this.evOven() },
      { p: P.flour, r: 1.0, label: 'こなの ふくろに とびのる', show: town, fn: () => this.evFlour() },
      { p: P.breadShelf, r: 1.2, dy: 0.6, label: 'パンの たなを ながめる', show: town, fn: () => this.evBreadShelf() },
      // 中華そば 一番
      { p: P.pot, r: 1.0, dy: 0.8, label: 'すんどうの ゆげに あたる', show: town, fn: () => this.evPot() },
      { p: P.okamochi, r: 0.9, label: 'おかもちに はいる', show: town, fn: () => this.evOkamochi() },
      { p: P.counterUnder, r: 1.0, label: 'カウンターの したを のぞく', show: town, fn: () => this.evCounterUnder() },
      // コインランドリー
      { p: P.dryerTop, r: 1.4, dy: 0.2, label: 'かんそうきの うえで ひるね', show: () => town() && this.g.player.pos.y > 1.5, fn: () => this.evDryer() },
      { p: P.lostSock, r: 0.9, label: 'わすれものの くつしたで あそぶ', show: town, fn: () => this.evLostSock() },
      { p: P.washer, r: 1.0, dy: 0.5, label: 'まわる せんたくものを みつめる', show: town, fn: () => this.evWasher() },
      // ミツじいさんの いえ
      { p: P.koma, r: 0.9, dy: 0.4, label: 'しょうぎの こまを おとす', show: town, fn: () => this.evKoma() },
      { p: P.kingyo, r: 0.9, dy: 0.8, label: 'きんぎょばちを のぞく', show: town, fn: () => this.evKingyo() },
      { p: P.hibachi, r: 0.9, dy: 0.3, label: 'ひばちの そばで まるくなる', show: town, fn: () => this.evHibachi() },
      { p: P.radio, r: 0.9, dy: 1.2, label: 'ラジオの つまみを まわす', show: town, fn: () => this.evRadio() },
      // ミユさんの いえ
      { p: P.crib, r: 1.0, dy: 0.7, label: 'ベビーベッドを のぞく', show: town, fn: () => this.evCrib() },
      { p: P.rattle, r: 0.8, label: 'ガラガラで あそぶ', show: town, fn: () => this.evRattle() },
      { p: P.laundry, r: 1.0, dy: 0.4, label: 'せんたくものの やまで ひるね', show: town, fn: () => this.evLaundryPile() },
      // ひかりまち：コンビニ ほしマート
      { p: P.oden, r: 1.0, dy: 1.0, label: 'おでんの なべを のぞく', show: here, fn: () => this.evOden() },
      { p: P.magazine, r: 0.9, label: 'ざっしコーナーの すみで まるくなる', show: here, fn: () => this.evMagazine() },
      { p: P.autoDoor, r: 1.1, label: 'じどうドアを あけしめ する', show: here, fn: () => this.evAutoDoor() },
      // ひかりまち：ゲームセンター ピコ
      { p: P.medal, r: 0.9, label: 'おちている メダルを さがす', show: here, fn: () => this.evMedal() },
      { p: P.medalGame, r: 1.0, dy: 1.0, label: 'メダルゲームで あそぶ', show: here, fn: () => this.evMedalGame() },
      { p: P.taiko, r: 1.0, dy: 0.9, label: 'たいこを たたく', show: here, fn: () => this.evTaiko() },
      { p: P.puri, r: 0.9, dy: 0.6, label: 'プリクラに はいる', show: here, fn: () => this.evPuri() },
      // ひかりまち：デパート まるひ
      { p: P.depaTower, r: 0.7, label: 'いちばん うえで ふんぞりかえる', show: () => here() && this.g.player.pos.y > 2.0, fn: () => this.evDepaTop() },
      { p: P.catBed, r: 0.9, label: 'おためしの ねこベッドで ねる', show: here, fn: () => this.evCatBed() },
      { p: P.showcase, r: 1.3, dy: 0.7, label: 'ショーケースを のぞく', show: here, fn: () => this.evShowcase() },
      { p: P.toyShelf, r: 1.0, dy: 0.6, label: 'ねこじゃらしの たなに とびつく', show: here, fn: () => this.evToyShelf() },
    ].filter((o) => o.p);
  },
  // ================= やること =================
  goals6() {
    const f = this.st.flags;
    return [
      ['ベーカリー こむぎで パンの みみを もらう', !!f.panMimi], ['パンやの こなの ふくろに とびのる', !!f.flour],
      ['ちゅうかそば いちばんで チャーシューを もらう', !!f.chashu], ['でまえの おかもちに はいる', !!f.okamochi],
      ['コインランドリーの かんそうきの うえで ひるねする', !!f.dryerNap],
      ['ミツじいさんと しょうぎを みる', !!f.shogi], ['ミツじいさんの きんぎょばちを のぞく', !!f.kingyo],
      ['ミユさんの あかちゃんと あそぶ', !!f.babyPlay], ['ミユさんちの せんたくものの やまで ひるねする', !!f.laundryNap],
      ['まちの おなじみさんに なる', !!f.townLife],
    ];
  },
  goals6c() {
    const f = this.st.flags;
    return [
      ['コンビニで おでんの ちくわを もらう', !!f.chikuwa], ['ゲームセンターで たいこを たたく', !!f.taiko], ['ゲームセンターの プリクラに はいる', !!f.puri],
      ['デパートの おためし キャットタワーの てっぺんに のる', !!f.depaTower], ['デパートの あんないの おねえさんに ししょくを もらう', !!f.tasting],
    ];
  },
  townLifeDone() { const f = this.st.flags; return f.panMimi && f.flour && f.chashu && f.okamochi && f.dryerNap && f.shogi && f.kingyo && f.babyPlay && f.laundryNap; },
  // ================= いばしょ =================
  people6(ph, c) {
    const P = this.g.town.points, at = (id, sit) => (h) => h.place(P[id].x, P[id].y, P[id].z, P[id].yaw, !!sit);
    ph('pan', c >= 7 && c < 19 ? 'shop' : '', at('pan'));
    ph('ramen', (c >= 11 && c < 14.5) || (c >= 17.5 && c < 22.5) ? 'shop' : '', at('ramen'));
    ph('mitsu', this.taisoTime(c) ? 'taiso' : c >= 7 && c < 20 ? 'home' : '', (h) => h.slot === 'taiso' ? h.place(-31.6, 0.02, 25.4, Math.PI) : at('mitsu', true)(h));
    ph('miyu', c >= 8 && c < 20.5 ? 'home' : '', at('miyu'));
    ph('konbi', 'shop', at('konbi'));
    ph('annai', c >= 10 && c < 20 ? 'shop' : '', at('annai'));
  },
  // ================= まいフレーム =================
  update6() {
    const g = this.g, st = this.st, f = st.flags;
    if (!f.townLife && this.townLifeDone()) { f.townLife = st.day; g.ui.toast('まちの おなじみさんに なった！', 'love'); g.audio.chime('love'); this.xp(20); this.give('fish', 3); }
  },
  // ================= ひと =================
  human6(h) { const m = { pan: this.pan, ramen: this.ramen, mitsu: this.mitsu, miyu: this.miyu, konbi: this.konbi, annai: this.annai }; return m[h.id] ? m[h.id].call(this, h) : null; },
  rubLine(h, lines) { return (async () => { await this.rub(h); await this.say(h.name, pick(lines)); const d = this.st.daily; if (!d['rub_' + h.id]) { d['rub_' + h.id] = 1; this.st.aff[h.id] = (this.st.aff[h.id] || 0) + 1; } })(); },
  async pan(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.panMet) { f.panMet = true; await this.say('パンやの おねえさん', 'あら、ねこさん いらっしゃい。\nこなが つくから、たなには のらないでね。'); await this.say('', 'やきたての パンの においで、おなかが きゅうと なった。'); this.xp(3); }
    for (;;) {
      const v = await this.ask('パンやの おねえさん　（ベーカリー こむぎ）', [{ label: 'パンの みみを ねだる', sub: d.pan ? 'きょうは もう もらった' : '', disabled: !!d.pan, value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { d.pan = 1; g.audio.meow(1, 0.9, 0.15, 'amae'); g.player.cat.play('meow', 0.6); await g.wait(0.5); await this.say('パンやの おねえさん', 'しょうがないなあ。サンドイッチの みみ、\nちょっとだけよ。'); await this.eat(16); await this.say('', 'ぱさぱさ だけど、バターの あじが する。'); if (!f.panMimi) { f.panMimi = 1; this.xp(6); } st.aff.pan = (st.aff.pan || 0) + 1; }
      else await this.rubLine(h, ['ふふ、こなだらけに なっちゃうよ。', 'あなた、おひさまの においが するのね。', 'あしたは クロワッサンの ひ。\nまた きてね。']);
    }
  },
  async ramen(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(1); h.jiggle();
    if (!f.ramenMet) { f.ramenMet = true; await this.say('ラーメンやの おやじ', 'へい らっしゃ……って、ねこかよ。\nゆげで めを まわすんじゃねえぞ。'); await this.say('', 'しょうゆと にんにくの においが、みせじゅうに こもっている。'); this.xp(3); }
    for (;;) {
      const v = await this.ask('ラーメンやの おやじ　（ちゅうかそば いちばん）', [{ label: 'チャーシューの はしっこを ねだる', sub: d.ramen ? 'きょうは もう もらった' : '', disabled: !!d.ramen, value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { d.ramen = 1; g.audio.meow(1, 0.9, 0.15, 'amae'); g.player.cat.play('meow', 0.6); await g.wait(0.5); await this.say('ラーメンやの おやじ', 'ったく……。ほら、はしっこだ。\nだれにも いうなよ。'); await this.eat(24); await this.say('', 'とろとろで、あまじょっぱい。\nひげに たれが ついた。'); if (!f.chashu) { f.chashu = 1; this.xp(6); } st.aff.ramen = (st.aff.ramen || 0) + 1; }
      else await this.rubLine(h, ['おい、ゆかは あぶらで すべるぞ。', '……ふん。かわいい つら しやがって。', 'うちの スープは 20ねん つぎたしだ。\nねこには わからねえか。']);
    }
  },
  async mitsu(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(1); h.jiggle();
    if (!f.mitsuMet) { f.mitsuMet = true; await this.say('ミツじいさん', 'おや…… ねこか。しずかに しとれよ。\nいま、ええ ところ なんじゃ。'); await this.say('', 'ミツじいさんは ひとりで しょうぎばんを にらんでいる。'); this.xp(3); }
    for (;;) {
      const a = st.aff.mitsu || 0;
      const v = await this.ask('ミツじいさん', [{ label: 'しょうぎを いっしょに みる', sub: '1じかんくらい', value: 1 }, { label: 'おやつを ねだる', sub: d.mitsu ? 'きょうは もう もらった' : '', disabled: !!d.mitsu, value: 2 }, { label: 'ひざに のって ひるねする', sub: a >= 3 ? '' : 'まだ なかよしじゃない', disabled: a < 3, value: 3 }, { label: 'あしに すりすり する', value: 4 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { g.player.pose = 'sit'; await g.wait(1.0); for (const line of pick(SHOGI)) await this.say('ミツじいさん', line); g.addHours(1); st.aff.mitsu = a + 1; if (!f.shogi) { f.shogi = 1; this.xp(6); g.ui.toast('しょうぎの みかたを おぼえた（きがする）', 'good'); } g.player.pose = 'stand'; }
      else if (v === 2) { d.mitsu = 1; await this.say('ミツじいさん', 'かりんとうは ねこには だめじゃ。\n……ほれ、にぼしなら ある。'); await this.eat(14); st.aff.mitsu = a + 1; }
      else if (v === 3) { await this.say('ミツじいさん', 'おお、おもい おもい。\n……まあ、ええわい。'); await this.sleep('ミツじいさんの ひざ', true); await this.say('ミツじいさん', 'ほれ、おきたか。\nわしも いっしょに ねてしもうた。'); }
      else await this.rubLine(h, ['こら、くすぐったい。', 'ふぉっふぉ。おまえは ひとなつこい のう。', 'ばあさんが いきとったころは、\nうちにも ねこが おったんじゃ。']);
    }
  },
  async miyu(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.miyuMet) { f.miyuMet = true; await this.say('ミユさん', 'あら、ねこさん…… しーっ。\nいま、ねんねした ところなの。'); await this.say('', 'ベビーベッドから、ちいさな ねいきが きこえる。'); this.xp(3); }
    for (;;) {
      const v = await this.ask('ミユさん', [{ label: 'ミルクを ねだる', sub: d.miyu ? 'きょうは もう もらった' : '', disabled: !!d.miyu, value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { d.miyu = 1; g.audio.meow(1, 0.9, 0.12, 'amae'); g.player.cat.play('meow', 0.5); await g.wait(0.5); await this.say('ミユさん', 'ねこさんも おなか すいたの？\nねこようの ミルクが あるのよ。ちょっとだけね。'); await this.eat(18); st.aff.miyu = (st.aff.miyu || 0) + 1; }
      else await this.rubLine(h, ['ふふ、この こも おおきく なったら\nねこさんと あそべるかしら。', 'あなた、おりこうさんね。', 'しずかに してくれて ありがとう。']);
    }
  },
  async konbi(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(0); h.jiggle();
    if (!f.konbiMet) { f.konbiMet = true; await this.say('コンビニの てんいんさん', 'いらっしゃいませー。……あ、ねこだ。\nまあ いいか、てんちょう いないし。'); this.xp(3); }
    for (;;) {
      const v = await this.ask('コンビニの てんいんさん　（ほしマート）', [{ label: 'おでんの ちくわを ねだる', sub: d.konbi ? 'きょうは もう もらった' : '', disabled: !!d.konbi, value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { d.konbi = 1; g.audio.meow(1, 0.9, 0.15, 'amae'); g.player.cat.play('meow', 0.6); await g.wait(0.5); await this.say('コンビニの てんいんさん', 'うーん…… ちくわ ひとつだけね。\nてんちょうには ないしょで。'); await this.eat(20); await this.say('', 'だしが しみて、ほかほかだ。'); if (!f.chikuwa) { f.chikuwa = 1; this.xp(6); } st.aff.konbi = (st.aff.konbi || 0) + 1; }
      else await this.rubLine(h, ['やば、かわいい……。しゃしん とっていい？', 'ねこって、コンビニの ゆかも すきなんだ……。', this.night ? 'よるの シフトは ひまでさ。\nきてくれて うれしいよ。' : 'ひるは おきゃくさんが おおいから、\nふまれないように ね。']);
    }
  },
  async annai(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.annaiMet) { f.annaiMet = true; await this.say('あんないの おねえさん', 'いらっしゃいませ。デパート まるひへ ようこそ。\n……あら、ねこさま。ねこようひんうりばは あちらです。'); this.xp(3); }
    for (;;) {
      const v = await this.ask('あんないの おねえさん　（デパート まるひ）', [{ label: 'ししょくを ねだる', sub: d.annai ? 'きょうは もう もらった' : '', disabled: !!d.annai, value: 1 }, { label: 'うりばの ことを きく', value: 2 }, { label: 'あしに すりすり する', value: 3 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { d.annai = 1; g.audio.meow(1, 0.9, 0.15, 'amae'); g.player.cat.play('meow', 0.6); await g.wait(0.5); await this.say('あんないの おねえさん', 'ししょくの ウインナーで よろしければ。\nどうぞ、ごゆっくり。'); await this.eat(20); if (!f.tasting) { f.tasting = 1; this.xp(6); } st.aff.annai = (st.aff.annai || 0) + 1; }
      else if (v === 2) await this.say('あんないの おねえさん', pick(['1かいは しょくひんと ねこようひんうりばです。\nキャットタワーは おためし いただけます。', '2かいより うえは、ただいま ねこさまは\nごえんりょ いただいて おります。', 'エレベーターは てんけんちゅうです。\nもうしわけ ございません。', 'おくじょうの ゆうえんちは、はるに\nあたらしく なる よていです。']));
      else await this.rubLine(h, ['まあ。……ふふ、しつれい いたしました。', 'おきゃくさまの まえでは、だめですよ。', 'わたしも いえで ねこを かって いるんです。']);
    }
  },
  // ================= ベーカリー =================
  async evOven() {
    const g = this.g, st = this.st, d = st.daily, pan = g.npcs.people.pan; await this.say('', 'オーブンの まえは、ぽかぽか あたたかい。'); g.player.forcePose = 'loaf'; await g.wait(1.6);
    st.hp = Math.min(this.maxHp(), st.hp + Math.round(this.maxHp() * 0.25)); g.addHours(0.5); g.player.forcePose = null; g.player.pose = 'sit'; g.ui.toast('からだが あたたまった', 'good');
    if (g.live.raining) await this.say('', 'ぬれた けが、すこしずつ かわいていく。');
    if (pan.active && !d.ovenSeen) { d.ovenSeen = 1; await this.say('パンやの おねえさん', 'そこ、きにいったの？\nやけど しないでね。'); }
  },
  async evFlour() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pan = g.npcs.people.pan;
    if (d.flour) { await this.say('', 'きょうは もう じゅうぶん こなまみれだ。'); return; }
    d.flour = 1; await this.say('', 'えいっ。\n…… ぼふっ！'); g.audio.noise(0.3, { f: 600, to: 200, q: 0.7, vol: 0.1 }); g.player.cat.play('wiggle', 0.8); await g.wait(0.6);
    g.ui.toast('こなまみれに なった！', 'good'); await this.say('', 'しっぽまで まっしろだ。\nあるく たびに、こなが ぱらぱら おちる。');
    if (pan.active) { pan.jiggle(1.6); await this.say('パンやの おねえさん', 'きゃー！ もう、まっしろじゃない！\n……ぷぷっ。ゆきねこ みたい。'); }
    if (!f.flour) { f.flour = 1; this.xp(4); }
  },
  async evBreadShelf() { await this.say('', pick(BREADS)); await this.say('', 'パンの においを、むねいっぱいに すいこんだ。'); },
  // ================= ちゅうかそば =================
  async evPot() {
    const g = this.g, st = this.st, d = st.daily, o = g.npcs.people.ramen; await this.say('', 'すんどうから、もくもく ゆげが あがっている。'); g.player.pose = 'sit'; await g.wait(1.4);
    st.hp = Math.min(this.maxHp(), st.hp + Math.round(this.maxHp() * 0.15)); g.addHours(0.3); await this.say('', 'かおが しっとり した。ひげが しめっている。');
    if (o.active && !d.yuge) { d.yuge = 1; await this.say('ラーメンやの おやじ', 'おい、あぶねえぞ。\nあんまり ちかよるな。'); }
  },
  async evOkamochi() {
    const g = this.g, f = this.st.flags, o = g.npcs.people.ramen; g.player.forcePose = 'loaf';
    if (f.okamochi) { await this.say('', 'おかもちに すっぽり おさまった。\nでまえに つれていって くれないかな。'); }
    else { f.okamochi = 1; await this.say('', 'おかもちの なかに とびこんだ。\n…… ぴったり おさまった。'); g.ui.toast('おかもち ねこ', 'good'); this.xp(4); if (o.active) await this.say('ラーメンやの おやじ', 'おい、それは でまえに つかうんだ！\n……まあ、ゆかいだから いいか。'); }
    g.player.forcePose = null; g.player.pose = 'sit';
  },
  async evCounterUnder() {
    const d = this.st.daily; if (d.ramenUnder) { await this.say('', 'さっき のぞいた ばかりだ。ほこりしか ない。'); return; }
    d.ramenUnder = 1; await this.say('', 'カウンターの したを のぞいた。'); const r = Math.random();
    if (r < 0.45) { await this.say('', 'おちていた なるとを みつけた！'); await this.eat(6); } else if (r < 0.8) { await this.say('', 'メンマが ひときれ おちていた。'); await this.eat(5); } else await this.say('', 'わりばしの ふくろが おちているだけだった。');
  },
  // ================= コインランドリー =================
  async evDryer() { const f = this.st.flags; await this.say('', 'かんそうきの うえは、ごうんごうんと ふるえて\nぽかぽか あたたかい。'); await this.sleep('かんそうきの うえ', true); if (!f.dryerNap) { f.dryerNap = 1; this.xp(6); } },
  async evLostSock() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; if (d.sock) { await this.say('', 'くつしたは かごの そこで くたっと している。\nきょうは もう あきた。'); return; }
    d.sock = 1; await this.say('', 'かごから くつしたを ひっぱりだした。'); g.player.cat.play('wiggle', 0.9); await g.wait(0.9); await this.say('', pick(['くつしたを ころがして、おいかけて、また ころがして。', 'くつしたに あたまを つっこんだら、しっぽだけ でた。', 'くつしたを くわえて、みせじゅうを はしりまわった。']));
    st.hp = Math.min(this.maxHp(), st.hp + 5); g.ui.toast('たのしかった！', 'good'); if (!f.sock) { f.sock = 1; this.xp(3); }
  },
  async evWasher() { const g = this.g; await this.say('', 'まるい まどの むこうで、せんたくものが ぐるぐる まわっている。'); g.player.pose = 'sit'; await g.wait(1.8); g.addHours(0.5); await this.say('', 'ぐるぐる…… ぐるぐる……。\nはっ。いつのまにか 30ぷん たっていた。'); },
  // ================= ミツじいさんの いえ =================
  async evKoma() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, m = g.npcs.people.mitsu; if (d.koma) { await this.say('', 'こまは もう ゆかに ちらばっている。'); return; }
    d.koma = 1; await this.say('', 'まえあしで こまを ちょん、と つついた。\n…… ころん。'); g.audio.tone(900, 0.08, { vol: 0.08 }); await g.wait(0.4);
    if (m.active) { m.jiggle(1.6); await this.say('ミツじいさん', 'あーっ！ ……まあ、ええわい。\nわしの まけ、という ことに しとこう。'); st.aff.mitsu = (st.aff.mitsu || 0) + 1; } else await this.say('', 'こまが たたみに おちた。\nだれも みていない。');
    if (!f.komaDrop) { f.komaDrop = 1; this.xp(3); }
  },
  async evKingyo() {
    const g = this.g, st = this.st, f = st.flags, m = g.npcs.people.mitsu; await this.say('', 'きんぎょが ひらひらと およいでいる。');
    const v = await this.ask('どうする？', [{ label: 'ながめる だけに する', value: 0 }, { label: 'てを つっこむ', value: 1 }]);
    if (v) { g.audio.splash(); g.player.cat.play('hit', 0.5); await this.say('', 'ぴちゃっ。きんぎょは するりと にげた。\nまえあしが びしょぬれだ。'); if (m.active) { m.jiggle(1.8); await this.say('ミツじいさん', 'こら！ きんぎょに てを だすな！'); st.aff.mitsu = Math.max(0, (st.aff.mitsu || 0) - 1); } }
    else await this.say('', 'きんぎょは なにも しらずに、\nくちを ぱくぱく させている。');
    if (!f.kingyo) { f.kingyo = 1; this.xp(3); }
  },
  async evHibachi() { await this.say('', 'ひばちの そばは、じんわり あたたかい。'); await this.sleep('ひばちの そば', true); },
  async evRadio() {
    const g = this.g, st = this.st, f = st.flags, m = g.npcs.people.mitsu; await this.say('', 'ラジオの つまみを まえあしで ころがした。'); const i = (Math.random() * RADIO.length) | 0; g.audio.noise(0.4, { f: 2000, to: 800, q: 0.5, vol: 0.05 }); await this.say('', i === 3 ? `てんきよほうだ。「あしたは ${g.live.rainAt(st.day + 1, 14) > 0.5 ? 'あめ' : 'はれ'}」と いっている。` : RADIO[i]);
    if (i === 0 && m.active) { await this.say('ミツじいさん', 'おお、この うたは なつかしいのう。'); st.aff.mitsu = (st.aff.mitsu || 0) + 1; }
    if (!f.radio) { f.radio = 1; this.xp(2); }
  },
  // ================= ミユさんの いえ =================
  babyAwake() { return Math.floor(this.st.clock) % 3 !== 0; },
  async evCrib() {
    const g = this.g, st = this.st, f = st.flags, m = g.npcs.people.miyu;
    if (!this.babyAwake()) { await this.say('', 'すやすや。ちいさな てが、ぎゅっと にぎられている。'); return; }
    await this.say('', 'あかちゃんが きゃっきゃと わらった。\nしっぽを つかもうと、てを のばしてくる。');
    const v = await this.ask('どうする？', [{ label: 'しっぽを ふって あげる', value: 1 }, { label: 'そっと はなれる', value: 0 }]); if (!v) return;
    g.player.cat.play('wiggle', 1.0); await g.wait(0.8); await this.say('', 'ふりふり。あかちゃんが おおわらいした。');
    if (m.active) { m.jiggle(1.4); await this.say('ミユさん', 'まあ、こんなに わらって。\nねこさん、ありがとう。'); st.aff.miyu = (st.aff.miyu || 0) + 1; }
    if (!f.babyPlay) { f.babyPlay = 1; this.xp(6); g.ui.toast('あかちゃんと ともだちに なった', 'love'); }
  },
  async evRattle() {
    const g = this.g, st = this.st, d = st.daily, m = g.npcs.people.miyu; await this.say('', 'ガラガラを まえあしで たたいた。\nシャカシャカ！'); g.audio.bell(); await g.wait(0.5);
    if (!this.babyAwake()) { if (!d.rattleCry) { d.rattleCry = 1; await this.say('', 'ふえーん！ あかちゃんが おきて、ないてしまった。'); if (m.active) { await this.say('ミユさん', 'あーっ、せっかく ねたのに……！'); st.aff.miyu = Math.max(0, (st.aff.miyu || 0) - 1); } } else await this.say('', 'あかちゃんは ないている。もう やめておこう。'); }
    else { await this.say('', 'あかちゃんが てを たたいて よろこんだ。'); if (!d.rattleOk) { d.rattleOk = 1; st.aff.miyu = (st.aff.miyu || 0) + 1; } }
  },
  async evLaundryPile() { const g = this.g, f = this.st.flags, m = g.npcs.people.miyu; await this.say('', 'せんたくものの やまは、おひさまの においが する。'); await this.sleep('せんたくものの やま', true); if (!f.laundryNap) { f.laundryNap = 1; this.xp(6); } if (m.active) await this.say('ミユさん', 'もう、けだらけに なっちゃう！\n……まあ、きもちよさそう だから いいか。'); },
  // ================= コンビニ =================
  async evOden() { await this.say('', 'だいこん、たまご、ちくわ……。\nゆげの むこうで、おいしそうに ゆれている。'); if (this.st.hunger < 40) await this.say('', 'おなかが ぐう と なった。'); },
  async evMagazine() { const g = this.g, k = g.npcs.people.konbi; await this.say('', 'ざっしコーナーの すみは、ひんやり して しずかだ。'); await this.sleep('ざっしコーナー', true); if (k.active) await this.say('コンビニの てんいんさん', 'あの、おきゃくさん…… ねこ……。\nまあ いっか。'); },
  async evAutoDoor() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, k = g.npcs.people.konbi; d.autoDoor = (d.autoDoor || 0) + 1;
    await this.say('', 'ウィーン。ドアが ひらいた。'); g.audio.noise(0.3, { f: 300, to: 500, q: 0.6, vol: 0.05 }); await g.wait(0.5); await this.say('', 'ウィーン。しまった。');
    if (d.autoDoor === 3 && k.active) { k.jiggle(1.4); await this.say('コンビニの てんいんさん', 'ドアで あそばないで〜！'); }
    if (!f.autoDoor) { f.autoDoor = 1; this.xp(2); g.ui.toast('じどうドアの あそびかたを おぼえた', 'good'); }
  },
  // ================= ゲームセンター =================
  async evMedal() {
    const st = this.st, f = st.flags, d = st.daily; if (d.medal) { await this.say('', 'きょうは もう おちていない。'); return; }
    d.medal = 1; f.medals = (f.medals || 0) + 1; this.g.audio.chime('spot'); await this.say('', 'だいの したに、メダルが 1まい おちていた！'); this.g.ui.toast(`メダル ${f.medals}まい`, 'good');
  },
  async evMedalGame() {
    const g = this.g, st = this.st, f = st.flags; if (!(f.medals > 0)) { await this.say('', 'メダルが ないと あそべない。\nどこかに おちて いないかな。'); return; }
    const v = await this.ask('メダルゲーム', [{ label: 'メダルを いれる', sub: `メダル ${f.medals}まい`, value: 1 }, { label: 'やめる', value: 0 }]); if (!v) return;
    f.medals--; await this.say('', 'チャリン。メダルが だいの うえを すべっていく。'); g.audio.tone(1400, 0.1, { vol: 0.05 }); await g.wait(0.8); const r = Math.random();
    if (r < 0.28) { g.audio.chime('win'); await this.say('', 'ジャラジャラジャラ！ おおあたり！'); g.ui.toast('ジャックポット！', 'love'); this.give('matatabi', 1); if (!f.jackpot) { f.jackpot = 1; this.xp(5); } }
    else if (r < 0.6) { f.medals += 2; await this.say('', 'チャリン、チャリン。メダルが 2まい おちてきた。'); }
    else await this.say('', 'しーん。なにも おきなかった。');
  },
  async evTaiko() {
    const g = this.g, f = this.st.flags; await this.say('', 'たいこの まえに たった。\nまえあしを ふりあげて……');
    for (let i = 0; i < 4; i++) { g.audio.noise(0.12, { f: 140, to: 60, q: 1.2, vol: 0.25 }); g.player.cat.play('hit', 0.6); await g.wait(i === 1 ? 0.2 : 0.36); }
    await this.say('', 'ドン！ ドドン！ ドン！'); const r = Math.random();
    if (r < 0.3) { g.audio.chime('win'); await this.say('', 'ぜんぶ 「か」！ フルコンボだ！'); g.ui.toast('たいこの たつじん（ねこ）', 'good'); } else await this.say('', pick(['「りょう」「か」「か」「ふか」…… まあまあだ。', '「か」「か」「りょう」「か」！ なかなか やる。']));
    if (!f.taiko) { f.taiko = 1; this.xp(5); }
  },
  async evPuri() {
    const g = this.g, f = this.st.flags; await this.say('', 'カーテンを くぐって、プリクラの なかに はいった。'); await g.wait(0.6); await this.say('', '「はい、チーズ！」　ぱしゃっ！'); g.audio.tone(1800, 0.08, { vol: 0.06 }); await g.ui.fade(true); await g.wait(0.3); await g.ui.fade(false);
    await this.say('', pick(['でてきた しゃしんは、めを つぶっていた。', 'でてきた しゃしんは、めが きらきら 3ばい おおきい。', 'でてきた しゃしんには、みみしか うつっていなかった。'])); g.ui.toast('へんな かおの しゃしんが とれた', 'good'); if (!f.puri) { f.puri = 1; this.xp(4); }
  },
  // ================= デパート =================
  async evDepaTop() {
    const g = this.g, f = this.st.flags, a = g.npcs.people.annai; g.player.pose = 'loaf'; await this.say('', 'おためしの キャットタワーの いちばん うえ。\nうりばが ぜんぶ みわたせる。');
    if (!f.depaTower) { f.depaTower = 1; this.xp(4); g.ui.toast('おためし ずみ', 'good'); if (a.active) await this.say('あんないの おねえさん', 'おきにいり いただけましたか？\nごこうにゅうは…… ねこさまには むずかしい ですね。'); }
  },
  async evCatBed() { const g = this.g, a = g.npcs.people.annai; await this.say('', 'おためしの ねこベッドは、ふかふかで あたらしい においが する。'); await this.sleep('おためしの ねこベッド', true); if (a.active) await this.say('あんないの おねえさん', 'ねむって しまわれましたか……。\nしょうひん なのですが。'); },
  async evShowcase() { await this.say('', pick(SHOWCASE)); },
  async evToyShelf() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, a = g.npcs.people.annai; if (d.toy) { await this.say('', 'てんいんさんが こっちを みている。\nきょうは やめておこう。'); return; }
    d.toy = 1; g.player.cat.play('wiggle', 0.8); await this.say('', 'たなの ねこじゃらしに とびついた！\nひとつ、ゆかに おちた。'); this.give('teaser', 1);
    if (a.active) await this.say('あんないの おねえさん', 'あら……。それは おもちかえり いただいて\nけっこうですよ。おためしぶん ですから。');
    if (!f.toyShelf) { f.toyShelf = 1; this.xp(3); }
  },
};
