// ねこじま：ハマさんの ふねで わたる、ねこだらけの しま
// しまの ねこ 10ぴき・しまの おばあ・りょうしの リョウ・しまの できごと・ボスなら けんかの いわばで「しまの ケンカまつり」
// Story の なかみに まぜて つかう（this は Story）。story4.js の フックから よばれる
import { CAST } from './npc.js';
import { pick } from './util.js';

export const ISLAND_CATS = ['iwao', 'funa', 'shio', 'nami', 'kombu', 'ebi', 'uni', 'tako', 'wakame', 'hotate'];

export const LINES8 = {
  iwao: { win: 'ヴゥ…… まけた、だと？\n……ふん。おまえが ふたつの しまの ボスだ。', lose: 'ここは おれの しまだ。\nでなおして こい。' },
  funa: { win: 'ふぉっふぉ。としには かてんのう。\nおぬし、いい めを しておる。', lose: 'ふぉっふぉっふぉ。まだまだ わかいのう。' },
  shio: { win: 'はやっ！ みえなかった……\nつぎは まけないんだから。', lose: 'ふふん、はやさなら まけないよ。' },
  nami: { win: 'なぁん…… つよいのね。\nもう けんかは いいわ。', lose: 'ごめんね、いたかった？\nなでなでして あげる。' },
  kombu: { win: 'もぐ…… おなかが すいて ちからが でなかった。\nひものを くったら もういっかいだ。', lose: 'もぐもぐ。おれの おなかは いわより かたいぞ。' },
  ebi: { win: 'みゃー！ まけたー！\nでも たのしかった！ もういっかい！', lose: 'みゃ！ かった！ かったー！\nおばあに じまんしてくる！' },
  uni: { win: 'フン…… やるじゃねえか。\nしまの ねこの いじ、みせられなかったぜ。', lose: 'フン。まちの ねこは あまいんだよ。' },
  tako: { win: 'んー…… まけちゃった。\nまあ、いいか。ひるねしよ。', lose: 'んー。ちからを ぬいたほうが つよいのよ。' },
  wakame: { win: 'にゃふ。あなた、つよいのね。\nおばあに おさかな もらって いきなさい。', lose: 'にゃふふ。しまの ねこは みんな つよいのよ。' },
  hotate: { win: 'ぷぅ…… はぁ、はぁ。\nおれ、うごくの にがてなんだ。', lose: 'ぷぅ。たいじゅうは せいぎだ。' },
};

const met = (f) => ISLAND_CATS.filter((k) => f['met_' + k]).length;
export const TALK8 = {
  iwao: (f, st) => [f.islandKing ? 'ふたつの しまの ボスか。\n……たまには しまに かおを だせ。' : st.boss ? 'まちの ボスだと？\nいわばで まってるぜ。にげるなよ。' : 'ヴゥ…… ここは おれの しまだ。\nおまえは まだ、ただの ねこだ。', 'この しまの ねこは、おれが まもってる。\nそれだけだ。', 'いわやの おくは おれの ねどこだ。\nかってに はいるな。'],
  funa: (f, st) => ['ふぉっふぉ。この しまには むかし、ひとが たくさん すんでおった。\nいまは おばあと リョウだけじゃ。', 'ねこじぞうは、うみで しんだ ねこを まつっておる。\nときどき てを あわせて やりなさい。', 'みはらしだいから、おぬしの まちが みえるぞ。\nとおいが、たしかに そこに ある。', f.islandKing ? 'イワオに かったか。\nあやつも、ほっと しておる かもしれんのう。' : 'イワオは こわい かおだが、わるい ねこでは ないぞ。'],
  shio: (f, st) => ['さんばしの さきが いちばん かぜが きもちいいの。\nあなたも すわってみて。', 'いそには カニが いるよ。\nはさまれないように きをつけてね。', 'わたし、しまで いちばん はやいんだ。\nきょうそう する？', 'まちって どんな ところ？\nでんしゃって ほんとに あるの？'],
  nami: (f, st) => ['おばあの さらの ごはん、おいしいのよ。\nあなたも たべて いきなさいな。', 'なぁん。おばあは みんなの おかあさん みたいな ひと。', 'ひがしの いそで ひなたぼっこ するのが すき。', 'まちから きたの？ とおかった でしょう。\nゆっくり していって。'],
  kombu: (f, st) => ['ひものが…… ひものが よんでる……。\nでも リョウに みつかると おこられるんだ。', 'もぐ。しまの ごはんは さかなばっかり。\nでも それが いいんだ。', 'おれの おなかは いわより かたい。\nさわってみるか？', f.himonoGot ? 'おまえ、ひものを もらったのか！？\nどうやって……！' : 'ひものを もらえる ねこは、しまで いちばん えらい ねこだ。'],
  ebi: (f, st) => ['みゃ！ あそぼ あそぼ！\nなんぱせんで かくれんぼ しよ！', 'おおきくなったら イワオみたいに つよくなるんだ！', 'みゃ？ まちの ねこ？ まちって なに？\nおさかな いっぱい ある？', 'なんぱせんの あなの なかに、キラキラが あるの。\nでも くらくて こわいの……'],
  uni: (f, st) => ['フン。まちの ねこか。\nここは おまえの くる ところじゃねえ。', st.boss ? 'おまえが ボスだって？ しょうぶしろよ。\nいわばで まってる。' : 'けんかなら いつでも うけてやる。\n……まあ、おまえじゃ あいてに ならねえか。', 'イワオは つよい。しまで いちばんだ。\nおれは にばんめ。', 'いわやの まえは おれの なわばりだ。\nちかよるな。'],
  tako: (f, st) => ['んー。なんぱせんの うえは、ひあたりが いいの。\nおひるねに さいこう。', 'ちからを ぬいて。しっぽも ぬいて。\n……ほら、ねむくなってきた でしょ。', 'あの ふねは、むかし あらしで ながれついたんだって。\nフナじいが いってた。', 'んー…… おはなし、また あとでね。ふぁ……'],
  wakame: (f, st) => ['にゃふ。おばあの そばが いちばん あんしん。', 'ねこじぞうに おはなを そなえると、いいことが あるのよ。', 'あなた、いい しっぽを してるわね。\nしまの ねこに なっちゃえば？', f.shimaobaaMet ? 'おばあと はなした？ やさしい でしょ。' : 'おばあに あいさつ してきなさい。\nおさかなを くれるわよ。'],
  hotate: (f, st) => ['ぷぅ。うごくの めんどう。', 'いそは ひかげが あって すずしい。\nおれは ここから うごかない。', 'ホタテって なまえ、おばあが つけたんだ。\nまるいから だって。', 'ぷぅ…… けんか？ むり。ねむい。'],
};

export const PEOPLE8 = [['shimaobaa', 'しまの おばあ', 'shimaobaaMet'], ['ryoshi', 'りょうしの リョウ', 'ryoshiMet']];

export const IslandLife = {
  onIsland() { return !!this.g.islandOn; },
  nIsland() { return met(this.st.flags); },
  // ---- しまに いく・かえる ----
  async evIslandGo(h) {
    const g = this.g, st = this.st, f = st.flags, L = g.live, pl = g.player, fo = st.follower ? g.npcs.cats[st.follower] : null, first = !f.islandIn;
    if (!f.islandTold) { f.islandTold = 1; await this.say('ハマさん', 'おきに「ねこじま」って しまが あるんだ。\nねこだらけで、ひとは おばあと りょうしが ひとりだけ。'); await this.say('ハマさん', 'おまえなら、むこうの ねことも なかよく やれるだろ。\nのせてって やろうか？'); }
    const v = await this.ask('ねこじまへ わたる？', [{ label: 'ふねに のる', sub: '2じかんくらい', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    await g.ui.fade(true); L.sailStart(h, fo); await g.wait(0.3); await g.ui.fade(false);
    await this.say('ハマさん', first ? 'しっかり つかまってろよ。ねこじまは おきの ほうだ。' : 'ねこじま いきだ。いくぞ、あいぼう！');
    await this.say('', first ? 'ポンポンポン…… まちが どんどん ちいさくなる。\nまえには、うみと そらしか ない。' : pick(['しおかぜが きもちいい。\nカモメが ふねを おいかけてくる。', 'なみが きらきら ひかっている。\nとおくに、みどりの しまが みえてきた。', 'ハマさんが はなうたを うたっている。\nふねの おとと いっしょに、ゆらゆら。'])); L.camSide = 1;
    if (fo) await this.say(fo.name, fo.def.city ? 'うみって、こんなに ひろいんだ……' : pick(['しまに ねこが いっぱい いるの？\nたのしみ！', 'ふねって ゆれるんだね。\nちょっと きもちわるい……', 'みて、とびうお！']));
    await this.say('ハマさん', 'みえてきたぞ。あれが ねこじまだ。\nさんばしで まってるから、かえりたく なったら こえを かけな。');
    await g.ui.fade(true); L.sailEnd(h, fo); this.setArea('island'); g.addHours(2); st.hunger = Math.max(5, st.hunger - 2); this.zone = ''; this.zoneT = 0; this.schedule(true);
    const P = g.town.points; this.bring(P.iPier.x, P.iPier.y, P.iPier.z, Math.PI); h.place(P.iHama.x, P.iHama.y, P.iHama.z, P.iHama.yaw); h.slot = 'island';
    if (first) { f.islandIn = st.day; await this.evFirstIsland(); } else { await g.wait(0.3); await g.ui.fade(false); g.ui.toast('ねこじまに ついた', 'good'); }
  },
  async evFirstIsland() {
    const g = this.g, st = this.st, f = st.flags, N = g.npcs.cats, P = g.town.points, I = (x, y, z) => ({ x: P.plaza.x + x, y, z: P.plaza.z + z });
    g.ui.hud(false); g.rig.cine = { pos: I(-4, 2.2, 22), look: I(0, 1.5, -4), fov: 60, snap: true }; await g.wait(0.2); g.rig.cine = { pos: I(-3, 3.2, 14), look: I(1, 1.2, -6), fov: 60, rate: 0.3 };
    await g.ui.fade(false); await this.say('', 'すなの においと、さかなの におい。\nそして…… ねこ。ねこ。ねこ。'); await this.say('', 'きの したで、いわの うえで、やねの うえで。\nたくさんの めが、こっちを みている。');
    const e = N.ebi; if (e.active) { e.lookAt = g.player.pos; await this.say('？？？', 'みゃ！ しらない ねこだ！\nおばあー！ しらない ねこが きたよー！'); e.lookAt = null; }
    await this.say('', 'ここが、おきの「ねこじま」。'); await g.ui.fade(true); g.rig.cine = null; g.rig.snap(g.player); g.ui.hud(true); await g.ui.fade(false);
    g.ui.toast('ねこじまに ついた！ かえりは さんばしの ハマさんに', 'good'); g.audio.chime('quest'); this.xp(10);
  },
  async hamaIsland(h) {
    const g = this.g, st = this.st, f = st.flags, L = g.live;
    const v = await this.ask('ハマさん', [{ label: 'ねこのまちへ かえる', value: 'back' }, { label: 'しまの はなしを きく', value: 'talk' }, { label: 'はなれる', value: null }]); if (!v) return;
    if (v === 'talk') { await this.say('ハマさん', pick(['おばあは むかし、この しまで うまれたんだ。\nねこを みんな かわいがってる。', 'リョウは ひとりで りょうを してる。\nくちは わるいが、ねこには やさしい。', 'いわやの おくには、しまの ぬしが いるって はなしだ。\nおれは みたこと ねえけどな。', 'なんぱせんは、おれが ガキの ころから あそこに ある。\nなかに なにか あるって うわさだ。', 'ねこじまの ねこは、けんかが つよいぞ。\nまちで ボスに なった やつでも、かてるか どうか。'])); return; }
    let fo = st.follower ? g.npcs.cats[st.follower] : null;
    if (fo && fo.def.island) { await this.say(fo.name, 'ここまでだよ。また しまに おいで！'); fo.follow(false); st.follower = null; fo = null; }
    await g.ui.fade(true); this.setArea('town'); L.sailStart(h, fo); await g.wait(0.3); await g.ui.fade(false);
    await this.say('', pick(['しまが とおざかる。\nいわの うえで、だれかが こっちを みていた。', 'ゆうひが うみを あかく そめている。\nねむく なってきた……', 'ハマさんの せなかで、なみの おとを きく。\nもうすぐ、いつもの みなとだ。'])); L.camSide = 1;
    await this.say('ハマさん', 'しまは どうだった？\n……ふねの うえじゃ、はなしは きけねえか。がはは。');
    await g.ui.fade(true); L.sailEnd(h, fo); g.addHours(2); this.zone = ''; this.zoneT = 0; this.schedule(true); const pl = g.player; pl.m.place(-3.6, 0.02, 74.2, Math.PI * 0.6); g.rig.snap(pl); if (fo) fo.place(-4.2, 0.02, 74, 0); h.slot = 'x'; this.schedule(true);
    await g.wait(0.3); await g.ui.fade(false); g.ui.toast('ねこのまちに かえって きた', 'good');
  },

  // ---- しまの できごとの てん ----
  objs8() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, P = g.town.points, on = () => !!g.islandOn;
    if (!P.iPier) return [];
    return [
      { p: P.himono, r: 1.8, dy: 1.0, label: 'ひものを ねらう', show: () => on() && !d.himono && !f.humansOut, fn: () => this.evHimono() },
      { p: P.jizo, r: 1.4, dy: 1.2, label: 'ねこじぞうに おまいり', show: () => on() && !d.jizo, fn: () => this.evJizo() },
      { p: P.caveBack, r: 1.6, dy: 0.8, label: 'いわやの おくを しらべる', show: () => on() && !d.cave, fn: () => this.evCave() },
      { p: P.wreckHole, r: 1.3, dy: 0.6, label: 'あなを のぞく', show: () => on() && !f.wreckGot, fn: () => this.evWreck() },
      { p: P.tidepool, r: 1.6, dy: 0.6, label: 'しおだまりを のぞく', show: () => on() && !d.tide, fn: () => this.evTidepool() },
      { p: P.lookout, r: 2.2, dy: 1.0, label: 'まちの ほうを みる', show: () => on() && !d.lookout, fn: () => this.evLookout() },
      { p: { x: P.shimaobaa.x - 2.0, y: 0.02, z: P.shimaobaa.z }, r: 1.3, dy: 0.5, label: 'おばあの さらを たべる', show: () => on() && !d.obaaMeshi && !f.humansOut, fn: () => this.evObaaMeshi() },
      { p: P.pierTip, r: 1.1, dy: 0.6, label: 'さんばしの さきで かぜに あたる', show: () => on() && !d.pierTip, fn: () => this.evPierTip() },
      { p: P.arena, r: 2.6, dy: 0.8, label: st.boss ? 'しまの ケンカまつりに でる' : 'けんかの いわばを みる', show: () => on() && !d.arena && st.clock >= 8 && st.clock < 18.5, fn: () => this.evArena() },
    ];
  },
  goals8() {
    const st = this.st, f = st.flags;
    const G = [
      ['ハマさんの ふねで ねこじまに わたる', !!f.islandIn], ['しまの ねこ 10ぴき ぜんいんに あう', met(f) >= 10], ['しまの おばあに あう', !!f.shimaobaaMet], ['りょうしの リョウに あう', !!f.ryoshiMet],
      ['ひものを ひとつ てにいれる', !!f.himonoGot], ['ねこじぞうに おまいり する', !!f.jizoDone], ['いわやの いちばん おくまで いく', !!(st.ispots && st.ispots.i_cave)], ['なんぱせんの たからを みつける', !!f.wreckGot],
      ['いその カニを つかまえる', !!f.kaniGot], ['みはらしだいから ねこのまちを みる', !!f.lookoutDone], ['さんばしの さきで シオと かぜに あたる', !!f.pierShio],
    ];
    if (st.boss) G.push(['ボスとして、しまの ねこと けんかして 3かい かつ', (st.iwins || 0) >= 3], ['しまの ケンカまつりで ぬしの イワオに かつ', !!f.islandKing]);
    return G;
  },
  islandDone() { return this.goals8().slice(0, 11).every((x) => x[1]); },
  want8(want, night) {
    const g = this.g, st = this.st, c = st.clock, rain = g.live.raining, on = g.islandOn;
    if (!on) { for (const id of ISLAND_CATS) want[id] = ''; return; }
    want.iwao = rain || night ? 'iwaoCave' : c >= 8 && c < 18.5 ? 'iwaoRock' : 'iwaoCave';
    want.funa = night || rain ? 'funaJizo' : c < 15 ? 'funaJizo' : 'funaHill';
    want.shio = night || rain ? 'shioPier' : c < 12 ? 'shioPier' : 'shioIso';
    want.nami = night || rain ? 'namiObaa' : c >= 10 && c < 16 ? 'namiPlaza' : 'namiObaa';
    want.kombu = night || rain ? 'kombuObaa' : c >= 7 && c < 17 ? 'kombuHimono' : 'kombuObaa';
    want.ebi = night ? 'ebiPlaza' : c >= 9 && c < 17 && !rain ? 'ebiWreck' : 'ebiPlaza';
    want.uni = night || rain ? 'uniCave' : 'uniArena';
    want.tako = night || rain ? 'takoVillage' : c >= 9 && c < 17 ? 'takoWreck' : 'takoVillage';
    want.wakame = night || rain ? 'wakameObaa' : c >= 15 ? 'wakameHill' : 'wakameObaa';
    want.hotate = rain ? 'hotatePlaza' : night ? 'hotatePlaza' : 'hotateIso';
  },
  people8(ph, c) {
    const g = this.g, P = g.town.points, on = g.islandOn, rain = g.live.raining; if (this.st.flags.humansOut) return;
    ph('shimaobaa', on && c >= 6 && c < 19.5 ? (rain ? 'shade' : 'bench') : '', (h) => (h.slot === 'bench' ? h.place(P.shimaobaa.x, P.shimaobaa.y, P.shimaobaa.z, P.shimaobaa.yaw, true) : h.place(P.obaaShade.x, P.obaaShade.y, P.obaaShade.z, -Math.PI / 2)));
    ph('ryoshi', on && c >= 5.5 && c < 18 ? (c < 10 ? 'pier' : 'himono') : '', (h) => (h.slot === 'pier' ? h.place(P.iPier.x - 1.2, 0.03, P.iPier.z - 8.4, 0.4) : h.place(P.himono.x + 3.2, 0.02, P.himono.z + 1.0, -Math.PI / 2)));
  },
  update8(dt) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, p = g.player.pos, pl = g.player; if (!g.islandOn) return;
    st.ispots = st.ispots || {};
    const ok = !this.busy && g.mode === 'play' && pl.m.grounded;
    if (ok) for (const s of g.town.island.spots) {
      if (st.ispots[s.id] || Math.hypot(s.x - p.x, s.z - p.z) > s.r || Math.abs(p.y - s.y) > 0.5) continue;
      st.ispots[s.id] = 1; const n = Object.keys(st.ispots).length, all = g.town.island.spots.length; g.ui.toast(`ねこじまの ばしょ：${s.name}（${n}/${all}）`, 'good'); g.audio.chime('spot'); this.xp(4); if (n === all) { g.ui.toast('ねこじまの ばしょを ぜんぶ みつけた！', 'love'); this.xp(15); }
    }
    // ボスなら、しまの ねこが けんかを うりに くる（1にち 3かいまで）
    if (ok && st.boss && (d.ichalN || 0) < 3 && st.clock >= 7 && st.clock < 19) {
      this.ichalT = (this.ichalT || 0) - dt;
      if (this.ichalT <= 0) { this.ichalT = 6; const N = g.npcs.cats; for (const id of ['uni', 'shio', 'kombu', 'hotate', 'tako', 'wakame']) { const c = N[id]; if (c.active && !d['ic_' + id] && c.mode === 'idle' && c.dist < 4.5 && Math.abs(c.pos.y - p.y) < 0.8 && f['met_' + id]) { d['ic_' + id] = 1; d.ichalN = (d.ichalN || 0) + 1; this.run(() => this.evChallenge(c)); break; } } }
    }
    if (!f.islandLife && f.islandIn && this.islandDone()) { f.islandLife = st.day; g.ui.toast('ねこじまの なかまに なった！', 'love'); g.audio.chime('love'); this.xp(25); this.give('matatabi', 1); }
  },
  talk8(c) { const f = this.st.flags; if (c.def.island && !f['met_' + c.id]) return this.evMeetIsland(c); if (c.id === 'iwao' && this.st.boss && !f.islandKing && !f.iwaoTold) return this.evIwaoTell(c); return null; },
  human8(h) { const m = { shimaobaa: this.shimaobaa, ryoshi: this.ryoshi }; return m[h.id] ? m[h.id].call(this, h) : null; },

  // ---- しまの ねこ ----
  async evMeetIsland(c) {
    const g = this.g, st = this.st, f = st.flags, id = c.id; g.audio.meow(c.def.voice, 0.8, 0.14);
    const L = {
      iwao: [['？？？', 'ヴゥ……。\nまちの においが する。'], ['イワオ', 'おれは イワオ。この しまの ぬしだ。\nしまの ねこに てを だしたら、ただじゃ おかねえ。']],
      funa: [['？？？', 'ふぉっふぉ。めずらしい きゃくじゃ。'], ['フナじい', 'わしは フナ。この しまで いちばんの としよりじゃ。\nわからん ことが あったら きくがよい。']],
      shio: [['？？？', 'あ！ ハマさんの ふねで きたの？'], ['シオ', 'わたし シオ。しまで いちばん はやい ねこ。\nまちの ねこ、はじめて みた！']],
      nami: [['？？？', 'なぁん。かわいい おきゃくさん。'], ['ナミ', 'わたしは ナミ。おばあの そばに いつも いるの。\nおなかが すいたら おいでね。']],
      kombu: [['？？？', 'もぐ…… もぐ……。ん？'], ['コンブ', 'おれ コンブ。ひものの ばんにん…… じゃなくて、ひものの ファンだ。']],
      ebi: [['？？？', 'みゃ！ みゃみゃ！'], ['エビ', 'ぼく エビ！ しまで いちばん ちいさいけど、\nいちばん げんき！ あそぼ！']],
      uni: [['？？？', 'フン。なんだ おまえ。'], ['ウニ', 'おれは ウニ。しまで にばんめに つよい。\nまちの ねこなんか、あいてに ならねえよ。']],
      tako: [['？？？', 'んー…… ふぁ…… だれ？'], ['タコ', 'わたし タコ。なんぱせんの うえで ねてるの。\nおきたら はなそ…… ふぁ……']],
      wakame: [['？？？', 'にゃふ。あら、しらない こ。'], ['ワカメ', 'わたし ワカメ。おばあの いちばんの なかよし。\nあなたも おばあに あいさつ しなさいな。']],
      hotate: [['？？？', 'ぷぅ……。'], ['ホタテ', '……ホタテ。うごきたくない。\nはなしは みじかく たのむ。']],
    }[id];
    for (const [w, t] of L) await this.say(w, t);
    await this.say('', `${st.name}は、ゆっくり まばたきを して あいさつした。`); f['met_' + id] = 1; this.addRel(id, 15); this.xp(4);
    const n = met(f); if (n === 10) { g.ui.toast('ねこじまの ねこ みんなに あった！', 'love'); g.audio.chime('love'); this.xp(15); } else if (n === 5) g.ui.toast('しまの ねこの はんぶんに あった', 'good');
  },
  async evIwaoTell(c) {
    const f = this.st.flags; f.iwaoTold = 1; this.g.audio.meow(c.def.voice, 0.7, 0.2);
    await this.say('イワオ', 'おまえ…… まちの ボスに なったな。\nにおいで わかる。'); await this.say('イワオ', 'ひるまの けんかの いわばで、しまの ねこが まってる。\nぜんぶ かてたら、さいごは おれだ。'); await this.say('イワオ', 'にげても いいぞ。\nただし、しまの ねこは わすれねえ。');
  },
  async evChallenge(c) {
    const g = this.g, st = this.st; this.faceEach(c); g.audio.meow(c.def.voice, 0.7, 0.18); c.cat.play('meow', 0.6);
    await this.say(c.name, pick(['おまえ、まちの ボスだろ？\nしまの ねこの いじを みせてやる！', 'ボスってのが どれほどの もんか、\nおれが たしかめてやる！', 'しまの ねこは まちの ねこより つよい。\nしょうめい してやるよ！']));
    const v = await this.ask('けんかを うけて たつ？', [{ label: 'うけて たつ', value: 1 }, { label: 'いまは やめておく', value: 0 }]);
    if (!v) { await this.say(c.name, pick(['なんだよ、ボスの くせに。', 'フン、つまんねえの。', 'あとで また くるからな！'])); return; }
    const r = await this.fight(c, { canRun: true });
    if (r === 'win') { st.iwins = (st.iwins || 0) + 1; await this.say(c.name, LINES8[c.id].win); this.addRel(c.id, 4); this.xp(8); if (st.iwins === 3) g.ui.toast('しまの ねこに 3かい かった！ イワオが きづいた ようだ', 'good'); }
    else if (r === 'lose') { await this.say(c.name, LINES8[c.id].lose); this.addRel(c.id, 1); }
    else await this.say(c.name, 'にげたな！ しまの ねこは わすれねえぞ！');
  },
  async evArena() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, N = g.npcs.cats, P = g.town.points; d.arena = 1;
    if (!st.boss) { await this.say('', 'いわで かこまれた すなの ひろば。\nすなには、たくさんの つめの あとが ある。'); await this.say('', 'ここで しまの ねこたちは けんかを するらしい。\nまちの ボスに なったら、でてみたい。'); return; }
    if (f.islandKing) { await this.say('', 'しまの ケンカまつりの いわば。\nもう、ここの ぬしは きみだ。'); const u = N.uni; if (u.active) { await this.say('ウニ', 'よう、ボス。たまには けいこを つけてくれよ。'); const r = await this.fight(u, { canRun: true }); await this.say('ウニ', r === 'win' ? 'フン…… やっぱり つよいな。' : 'へへ、きょうは おれの かちだ。'); } return; }
    const order = ['uni', 'kombu', 'shio']; const V = (x, y, z) => ({ x: P.arena.x + x, y, z: P.arena.z + z });
    await g.ui.fade(true, 'しまの ケンカまつり');
    const pl = g.player; pl.m.place(P.arena.x, 0.03, P.arena.z + 2.5, Math.PI); g.rig.snap(pl);
    const seat = [['funa', -5.2, -1.5], ['nami', -4.4, 2.0], ['ebi', 4.6, 2.2], ['tako', 5.0, -1.2], ['wakame', -3.2, 4.4], ['hotate', 3.8, 4.6]];
    for (const [id, x, z] of seat) { const c = N[id]; c.hold = true; c.mode = 'idle'; c.place(P.arena.x + x, 0.03, P.arena.z + z, Math.atan2(-x, -z)); c.pose = 'sit'; c.lookAt = pl.pos; }
    for (const id of order) { const c = N[id]; c.hold = true; c.mode = 'idle'; c.place(P.arena.x + (id === 'uni' ? 0 : id === 'kombu' ? -1.6 : 1.6), 0.03, P.arena.z - 3.0, 0); c.pose = 'stand'; c.lookAt = pl.pos; }
    const iw = N.iwao; iw.hold = true; iw.mode = 'idle'; iw.place(P.iwaoRock.x, P.iwaoRock.y, P.iwaoRock.z, 0); iw.pose = 'loaf'; iw.lookAt = pl.pos; iw.cat.group.visible = true; iw.active = true;
    g.ui.hud(false); g.rig.cine = { pos: V(-3, 3.0, 7), look: V(0, 1.2, -2), fov: 58, snap: true }; await g.wait(0.2); g.rig.cine = { pos: V(-2, 2.6, 5.5), look: V(0, 1.0, -3), fov: 58, rate: 0.3 }; await g.ui.fade(false);
    await this.say('', 'いわばに、しまの ねこが あつまっている。\nいわの うえから、イワオが みおろしている。'); await this.say('イワオ', 'まちの ボスが きた。\nしまの ねこの いじを みせろ。ウニ、コンブ、シオ！');
    g.rig.cine = null; g.rig.snap(pl); g.ui.hud(true);
    let won = 0;
    for (const id of order) {
      const c = N[id]; this.faceEach(c); g.audio.meow(c.def.voice, 0.7, 0.18);
      await this.say(c.name, id === 'uni' ? 'まずは おれだ。にばんめの つよさ、みせてやる！' : id === 'kombu' ? 'もぐ。きょうは ひものを たべてきた。まけねえぞ。' : 'はやさで ほんろう してあげる！');
      const r = await this.fight(c, { canRun: false, intro: `しまの ケンカまつり：${c.name}` });
      if (r !== 'win') { await this.say(c.name, LINES8[id].lose); await this.say('イワオ', 'そこまでだ。\n……まちの ボスも、たいしたこと ねえな。あした でなおせ。'); this.arenaEnd(seat, order); return; }
      won++; await this.say(c.name, LINES8[id].win); this.addRel(id, 3); c.pose = 'sit'; c.lookAt = null;
    }
    st.iwins = Math.max(st.iwins || 0, 3);
    await this.say('', 'しまの ねこたちが、しんと しずまった。\nイワオが、いわから とびおりた。'); iw.place(P.arena.x, 0.03, P.arena.z - 3.2, 0); iw.pose = 'stand'; this.faceEach(iw); g.audio.meow(iw.def.voice, 0.6, 0.25);
    await this.say('イワオ', 'ヴゥ……。\nここからは、おれが あいてだ。しまの ぬしの ちからを みせてやる。');
    const r = await this.fight(iw, { canRun: false, cheer: ['エビ', 'ナミ', 'ワカメ'], intro: 'ぬしの イワオとの しょうぶ！' });
    if (r === 'win') {
      f.islandKing = st.day; g.audio.chime('win'); await this.say('イワオ', LINES8.iwao.win); await this.say('フナじい', 'ふぉっふぉ。まちと しま、ふたつの ボスじゃ。\nこんな ねこは、はじめてじゃ。');
      await this.say('エビ', 'すごい！ すごい！ ぼくも つよくなる！'); this.addRel('iwao', 10); for (const id of ISLAND_CATS) this.addRel(id, 2); this.xp(40); g.ui.toast('しまの ケンカまつりに かった！ ふたつの しまの ボスだ', 'love'); g.audio.chime('love');
    } else { await this.say('イワオ', LINES8.iwao.lose); await this.say('フナじい', 'ふぉっふぉ。イワオは この しまで いちばんじゃ。\nまた ちょうせん すればよい。'); }
    this.arenaEnd(seat, order);
  },
  arenaEnd(seat, order) { const N = this.g.npcs.cats; for (const [id] of [...seat, ...order.map((o) => [o]), ['iwao']]) { const c = N[id]; c.hold = false; c.lookAt = null; c.pose = 'sit'; } this.schedule(true); },

  // ---- しまの できごと ----
  async evHimono() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, R = g.npcs.people.ryoshi, pl = g.player; d.himono = 1;
    await this.say('', 'あみの うえに、さかなの ひものが ならんでいる。\nしおの においと、おひさまの におい。');
    const v = await this.ask('どうする？', [{ label: 'とびついて くわえる', value: 'jump' }, { label: 'リョウの まえで おすわり する', value: 'sit' }, { label: 'やめておく', value: 0 }]); if (!v) return;
    if (v === 'jump') {
      pl.cat.play('swipe', 0.5); await g.wait(0.4);
      if (R.active && R.dist < 7) { g.audio.human(0); R.jiggle(3); await this.say('リョウ', 'こらっ！ それは うりものだ！'); await this.say('', 'あわてて にげた。しっぽに ひものの においだけ ついた。'); st.hunger = Math.max(1, st.hunger - 1); this.addRel('kombu', 2); }
      else { await this.say('', 'ぱくっ。しょっぱくて、かみごたえが あって…… うまい！'); await this.eat(14); f.himonoGot = 1; g.ui.toast('ひものを たべた！（リョウには ないしょ）', 'good'); this.xp(5); }
    } else {
      pl.pose = 'sit'; await g.wait(0.6);
      if (R.active && R.dist < 7) { g.audio.human(0); R.jiggle(); await this.say('リョウ', '……なんだ、その め。\nちっ。ひとつだけだぞ。'); await this.say('', 'ちいさい ひものを、ぽいっと なげてくれた。'); await this.eat(12); f.himonoGot = 1; st.aff.ryoshi = (st.aff.ryoshi || 0) + 1; g.ui.toast('リョウに ひものを もらった！', 'love'); this.xp(6); }
      else await this.say('', 'リョウは いない。\nおすわり しても、だれも みていない……');
    }
  },
  async evJizo() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.jizo = 1; g.player.pose = 'sit';
    await this.say('', 'ねこの かたちの おじぞうさま。\nあかい よだれかけを している。'); await g.wait(0.6);
    await this.say('', `${st.name}は、めを とじて、しずかに すわった。\nうみで かえらなかった ねこたちの ことを おもう。`);
    if (!f.jizoDone) { f.jizoDone = 1; this.xp(6); await this.say('', 'かぜが ふいて、どこかで すずの おとが した。'); if (g.npcs.cats.funa.active && g.npcs.cats.funa.dist < 6) await this.say('フナじい', 'ふぉっふぉ。いい こころがけじゃ。\nじぞうさまは、おぬしを おぼえたぞ。'); }
    else { st.hp = Math.min(this.maxHp(), st.hp + 3); g.ui.toast('こころが しずかに なった', 'good'); }
  },
  async evCave() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, iw = g.npcs.cats.iwao; d.cave = 1;
    await this.say('', 'いわやの おく。くらくて、しめった においが する。\nあたたかい…… だれかの ねどこだ。');
    if (iw.active && iw.dist < 6) { g.audio.meow(iw.def.voice, 0.6, 0.3); await this.say('イワオ', 'ヴゥ……。だれの ねどこだと おもってる。'); await this.say('', 'あとずさり しながら、いわやを でた。'); return; }
    const r = Math.random();
    if (r < 0.35) { await this.say('', 'すなの なかに、きれいな かいがらが うまっていた。'); this.give('kai'); }
    else if (r < 0.6) { await this.say('', 'ほねが おちている。さかなの ほねだ。\nイワオの たべのこし かな。'); await this.eat(4); }
    else await this.say('', 'おくの いわに、つめの あとが たくさん。\nふるいのも、あたらしいのも。');
    this.xp(3);
  },
  async evWreck() {
    const g = this.g, st = this.st, f = st.flags; const e = g.npcs.cats.ebi;
    await this.say('', 'ふるい ふねの ゆかに、まっくらな あなが あいている。\nなかから、ひやりと した くうきが あがってくる。');
    const v = await this.ask('どうする？', [{ label: 'とびこむ', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    await g.ui.fade(true); await g.wait(0.5); await this.say('', 'どさっ。\nまっくら。……でも、ねこの めは よる めが きく。');
    await this.say('', 'ふるい いた、こわれた たる、ぬれた なわ。\nそして すみっこに…… なにか ひかる ものが。');
    f.wreckGot = 1; this.give('kai', 2); await this.say('', 'おおきな さくらがいが 2まい。\nだれかの たからもの だったのかも しれない。'); this.xp(8);
    await g.ui.fade(false); if (e.active && e.dist < 10) { await this.say('エビ', 'みゃー！ ほんとに とびこんだ！\nすごい！ なにが あった？ なにが あった？'); this.addRel('ebi', 4); }
  },
  async evTidepool() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, pl = g.player; d.tide = 1;
    await this.say('', 'いわの くぼみに、うみの みずが のこっている。\nちいさな さかなと…… カニが いる。');
    const v = await this.ask('どうする？', [{ label: 'カニを つかまえる', value: 'kani' }, { label: 'さかなを ねらう', value: 'fish' }, { label: 'みているだけ', value: 0 }]); if (!v) return;
    pl.cat.play('swipe', 0.5); await g.wait(0.5);
    if (v === 'kani') {
      if (Math.random() < 0.5 || !f.kaniGot) { f.kaniGot = 1; await this.say('', 'えいっ！ ……つかまえた！\nカニは あしを ばたばた させている。'); await this.say('', 'はさまれる まえに、ぱくっ。\nかたいけど、なかは あまい。'); await this.eat(6); this.xp(5); }
      else { await this.say('', 'えいっ！ ……いたっ！\nはなを はさまれた！'); st.hp = Math.max(1, st.hp - 2); g.ui.toast('カニに はさまれた', 'bad'); }
    } else { if (Math.random() < 0.6) { await this.say('', 'ぴちゃっ！ ちいさな さかなを つかまえた！'); this.give('fish'); } else await this.say('', 'ぴちゃっ。……にげられた。\nはやいなあ。'); }
  },
  async evLookout() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.lookout = 1; g.player.pose = 'sit';
    await this.say('', 'おかの てっぺん。かぜが つよい。\nうみの むこうに、ちいさく…… ねこのまちが みえる。');
    await this.say('', st.clock >= 17.5 || st.clock < 6 ? 'まちの あかりが、ぽつ、ぽつと ともっている。\nトメさんの いえも、あの なかに ある。' : 'とうだいと、えきの やね。\nあんなに ちいさい まちで、くらしてるんだ。');
    if (!f.lookoutDone) { f.lookoutDone = 1; this.xp(6); const w = g.npcs.cats.wakame, fu = g.npcs.cats.funa; if (fu.active && fu.dist < 6) await this.say('フナじい', 'ふぉっふぉ。おぬしの まちは、あそこか。\nとおいようで、ちかいのう。'); else if (w.active && w.dist < 6) await this.say('ワカメ', 'にゃふ。あなたの おうちは あっち？\nまた いつでも かえれるわよ。'); }
  },
  async evObaaMeshi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, O = g.npcs.people.shimaobaa; d.obaaMeshi = 1;
    if (!O.active) { await this.say('', 'さらは からっぽ。\nおばあは いまは いないみたいだ。'); return; }
    await this.say('', 'あかい さら、あおい さら、きいろい さら。\nどの さらにも、さかなの みが はいっている。'); await this.eat(10);
    g.audio.human(2); O.jiggle(); await this.say('しまの おばあ', pick(['おやおや、あたらしい こかい。\nたんと おたべ。', 'ゆっくり おたべ。だれも とらないよ。', 'よく きたねえ。しまの ごはんは おいしいだろう。']));
    if (!f.shimaobaaMet) { f.shimaobaaMet = 1; this.xp(3); } st.aff.shimaobaa = (st.aff.shimaobaa || 0) + 1; this.xp(2);
  },
  async evPierTip() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, s = g.npcs.cats.shio; d.pierTip = 1; g.player.pose = 'sit';
    await this.say('', 'さんばしの いちばん さき。\nしたは うみ。かぜが ひげを ゆらす。'); await g.wait(0.5);
    if (s.active && s.dist < 6) { await this.say('シオ', 'ね、きもちいい でしょ？\nここが わたしの とくとうせき。'); if (!f.pierShio) { f.pierShio = 1; this.addRel('shio', 5); this.xp(5); await this.say('シオ', 'とくべつに、はんぶん わけて あげる。'); } }
    else await this.say('', 'とおくで、カモメが ないている。');
  },

  // ---- しまの ひと ----
  async shimaobaa(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.shimaobaaMet) { f.shimaobaaMet = 1; await this.say('しまの おばあ', 'おやおや。みない こだねえ。\nハマの ふねで きたのかい？'); await this.say('しまの おばあ', 'あたしは この しまで うまれて、この しまで としを とった。\nねこたちは みんな あたしの こどもみたいな もんさ。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'ごはんを ねだる', value: 'meshi' }, { label: 'ひざに のる', value: 'lap' }, { label: 'しまの はなしを きく', value: 'talk' }, { label: 'はなれる', value: null }];
      const v = await this.ask('しまの おばあ', o); if (!v) break;
      if (v === 'meshi') { if (d.obaaGive) await this.say('しまの おばあ', 'さっき あげた だろう。\nたべすぎは からだに わるいよ。'); else { d.obaaGive = 1; await this.say('しまの おばあ', 'はいはい。ほら、こあじだよ。'); this.give('fish'); st.aff.shimaobaa = (st.aff.shimaobaa || 0) + 1; } }
      else if (v === 'lap') { g.player.pose = 'sit'; await this.say('', 'おばあの ひざは あたたかくて、\nうみの においが した。'); await g.wait(1.0); await this.say('しまの おばあ', pick(['いい こだねえ。', 'おもいねえ。たくさん たべてるんだね。', 'ごろごろ いってるよ。'])); st.hp = Math.min(this.maxHp(), st.hp + 4); st.aff.shimaobaa = (st.aff.shimaobaa || 0) + 1; }
      else await this.say('しまの おばあ', pick(['イワオはね、ちいさい ころ あらしで ながれついた こなんだ。\nこわい かおだけど、やさしい こだよ。', 'むかしは、この しまにも がっこうが あってね。\nいまは みんな まちに いっちまった。', 'フナは あたしより としよりの ねこ。\nいや、ほんとうは わからないけどね。', 'ハマは ちいさい ころから この しまに きてた。\nおおきく なったもんだ。', 'ねこじぞうは、うみで しんだ ねこの おはか。\nあたしが まいにち おはなを あげてる。']));
    }
  },
  async ryoshi(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(0); h.jiggle();
    if (!f.ryoshiMet) { f.ryoshiMet = 1; await this.say('りょうしの リョウ', 'ん？ みない ねこだな。\nまちから きたのか。ひものには てを だすなよ。'); await this.say('りょうしの リョウ', 'おれは リョウ。この しまで ひとりで りょうを してる。\n……ねこは、まあ、きらいじゃない。'); this.xp(3); }
    for (;;) {
      const o = [{ label: 'あしに すりすり する', value: 'rub' }, { label: 'うみの はなしを きく', value: 'talk' }, { label: 'はなれる', value: null }];
      if ((st.aff.ryoshi || 0) >= 2 && !d.ryoGive) o.unshift({ label: 'さかなを ねだる', value: 'fish' });
      const v = await this.ask('りょうしの リョウ', o); if (!v) break;
      if (v === 'rub') { await this.rub(h); await this.say('りょうしの リョウ', pick(['……やめろ。ながぐつが けだらけに なる。', 'ちっ。……まあ、いいけどよ。', 'おまえ、まちの ねこの くせに、ひとなつっこいな。'])); if (!d.ryoRub) { d.ryoRub = 1; st.aff.ryoshi = (st.aff.ryoshi || 0) + 1; } }
      else if (v === 'fish') { d.ryoGive = 1; await this.say('りょうしの リョウ', 'ちっ。しょうがねえな。\nきょうは おおかったから、ひとつ やるよ。'); this.give('fish'); }
      else await this.say('りょうしの リョウ', pick(['この しまの まわりは、さかなが おおい。\nだから おれは、ここを はなれない。', 'ハマの おやじとは、ガキの ころからの つきあいだ。', 'なんぱせんは、おれの じいさんの ころから ある。\nなかには はいるなよ。あぶねえから。', 'あらしの よるは、ねこを みんな おばあの いえに いれる。\nイワオだけは はいらねえけどな。']));
    }
  },
};
