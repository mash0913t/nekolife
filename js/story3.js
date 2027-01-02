// ゴールの ものがたり：ボスねこ・かぞく・かんばんねこ・たんけんか と、エンディングの しくみ
// Story の なかみに まぜて つかう（this は Story）
import * as THREE from './three.js';
import { CAST, ANCHORS, NpcCat } from './npc.js';
import { COATS, SEXES } from './cat.js';
import { clamp, pick } from './util.js';

export const ENDINGS = [
  { id: 'life', name: 'まちの ねこ', hint: 'あきちを まもって、いきかたを きめる' },
  { id: 'port', name: 'みなとの はなび', hint: 'みなとの ねこたちと、まつりの よるを むかえる' },
  { id: 'boss', name: 'ボスねこ', hint: 'まちの してんのうを たおし、しゅうかいで みとめられる' },
  { id: 'family', name: 'かぞく', hint: 'だいすきな ねこと、すを つくる' },
  { id: 'star', name: 'まちの かんばんねこ', hint: '4つの おみせで おてつだいを する' },
  { id: 'explorer', name: 'まちの たんけんか', hint: 'おきにいりの ばしょを ぜんぶ みつける' },
  { id: 'trip', name: 'となりまちの たび', hint: 'でんしゃで ひかりまちへ いき、たびを たのしむ' },
  { id: 'lost', name: 'おかえり', hint: 'まいごの ねこを、かいぬしの ところへ おくりとどける' },
  { id: 'friends', name: 'みんな ともだち', hint: 'まちの ねこ ぜんいんと なかよく なる' },
  { id: 'heir', name: 'つぎの ボス', hint: 'ボスの ざを、じぶんの こどもに ゆずる' },
  { id: 'king', name: 'ねこの おうこく', hint: 'ねこじまを、ねこだけの くにに する' },
  { id: 'champ', name: 'てんかいち にゃんこ', hint: 'どうぶつたちの たいかいで ゆうしょう する' },
  { id: 'cloud', name: 'そらの ともだち', hint: 'くもの うえで、にじの はしを なおす' },
];
export const PEOPLE3 = [['mas', 'マスター', 'masMet'], ['hon', 'つくしさん', 'honMet'], ['ban', 'マツさん', 'banMet'], ['ten', 'てんちょう', 'tenMet'], ['kacho', 'かちょう', 'kachoMet']];
const PALS = ['mugi', 'saba', 'yuki', 'luna', 'hachi', 'mikeba', 'chibi', 'gonzo', 'nagi', 'maru', 'ryu'];
const NEED = 4; // ボスに ひつような なかま
export const KINGS = ['ibuki', 'daigo', 'shino', 'gou'];

// ---- す を つくれる ばしょ（x,y,z ＝ す、f ＝ まえの むき、me ＝ じぶん、cam/look ＝ カメラ） ----
const NESTS = {
  oshiire: { name: 'トメさんちの おしいれ', sub: 'ふとんの となり。しずかで あたたかい', x: -14.72, y: 1.38, z: -29.42, f: 0, me: [-15.32, 1.38, -29.2, 1.3], cam: [-14.75, 2.0, -27.5], look: [-14.92, 1.5, -29.4], fov: 40 },
  sora: { name: 'ソラの ベッドの した', sub: 'くらくて せまい。ひみつの ばしょ', x: 7.78, y: 3.05, z: -24.5, f: 1.57, me: [8.62, 3.05, -24.0, -2.1], cam: [9.75, 3.42, -24.75], look: [7.95, 3.18, -24.4], fov: 37 },
  books: { name: 'ふるほんやの やねうら', sub: '本の においと、ひだまり', x: 16.15, y: 3.3, z: -8.42, f: -1.9, me: [16.0, 3.3, -9.05, 0.25], cam: [14.35, 3.9, -9.3], look: [15.95, 3.42, -8.6], fov: 38 },
  biru: { name: 'ビルの おんがくしつ', sub: 'ピアノの きこえる へやの すみ', x: 34.72, y: 5.705, z: 6.7, f: 1.57, me: [35.35, 5.705, 7.2, -2.2], cam: [36.75, 6.35, 6.35], look: [34.9, 5.83, 6.78], fov: 36 },
  soko: { name: 'まるやまそうこ', sub: 'ひろくて、あめも かぜも こない', x: 32.6, y: 0.02, z: 33.9, f: 3.14, me: [31.95, 0.02, 33.45, 1.2], cam: [32.1, 0.75, 31.6], look: [32.45, 0.15, 33.8], fov: 36 },
};
const FLUFF = {
  keito: { name: 'けいと', at: 'トメさんの いえの かご', say: 'かごから ころがった けいとだま。\nちょっと だけ、もらっていこう。' },
  towel: { name: 'タオル', at: 'せんとうの たな', say: 'ふかふかの てぬぐいが つんである。\nいちばん したの、ふるいのを くわえた。' },
  cafeCushion: { name: 'クッション', at: 'きっさ こもれびの すみ', say: 'ひとの こない すみに、ちいさな クッション。\nひきずって もっていける おおきさだ。' },
  paper: { name: 'かみくず', at: 'ビルの 2かいの じむしょ', say: 'コピーきの よこに、くしゃくしゃの かみが やまほど。\nかさかさして、あたたかい。' },
  wata: { name: 'ふるい ぬいぐるみ', at: 'ソラの へや', say: 'ほつれた ぬいぐるみに、メモが ついている。\n「ねこさん どうぞ。ソラ」' },
};
const KID_NAMES = ['ゴマ', 'モモ', 'アズキ', 'ハナ', 'ソバ', 'コムギ', 'スズ', 'ユズ', 'クリ', 'ミント', 'テン', 'きなこ', 'ダイズ', 'ムース', 'ノリ', 'あんこ', 'ポン', 'リン', 'トト', 'シジミ', 'おもち', 'ルル', 'カカオ', 'ヒジキ'];
const KID_SIZE = [0.42, 0.45, 0.5, 0.55, 0.6, 0.66, 0.72, 0.78, 0.85];
const COAT_MIX = { 'kuro+shiro': 'hachi', 'chatora+kuro': 'sabi', 'chatora+hachi': 'mike', 'saba+shiro': 'gray', 'chatora+shiro': 'cream', 'kiji+shiro': 'mike', 'chatora+kiji': 'sabi', 'gray+shiro': 'point', 'kuro+saba': 'gray' };

// ---- おてつだいを する おみせ ----
const SHOPS = {
  mas: { key: 'cafe', at: 'きっさ こもれび', seat: ['cafeSeat', Math.PI], guest: [-34.25, 0.02, -5.0, 0], cam: [-32.75, 1.35, -5.1], look: [-34.5, 0.9, -4.3], food: 'マスターは こざらに ミルクを いれて くれた。', amt: 20, gift: 'teaser',
    hi: 'おや、いらっしゃい。ちいさな おきゃくさん だね。\nうちは ねこも だいかんげい だよ。', rub: ['コーヒーの においは へいきかい？', 'きみが いると、みせが あかるく なるなあ。'], ask: 'まどぎわの せきに すわって、おきゃくさんを\nむかえて くれないかい？' },
  hon: { key: 'books', at: 'ふるほん つくしどう', seat: ['honSeat', 0], guest: [16.95, 0.02, -8.55, Math.PI], cam: [15.72, 1.55, -8.2], look: [17.25, 1.05, -9.45], food: 'つくしさんは おべんとうの たまごやきを わけて くれた。', amt: 20, gift: 'matatabi',
    hi: 'ほう、ねこか。むかしから 本やには ねこが つきものじゃ。\nネズミの ばんを たのむぞい。', rub: ['本は かじらんで くれよ。', 'ふむ。よい けなみじゃ。'], ask: 'ちょうばに すわって おってくれんか。\nわしは こしが いたくてのう。' },
  ban: { key: 'sento', at: 'せんとう まつのゆ', seat: ['bandai', 0], guest: [25.5, 0.02, -4.15, Math.PI], cam: [27.7, 1.95, -3.85], look: [25.55, 1.35, -4.95], food: 'マツさんは ぎゅうにゅうの ふたに すこし そそいで くれた。', amt: 18, gift: 'fish',
    hi: 'あらまあ、ねこの おきゃくさん！\nおふろは…… はいらないわよねえ。うふふ。', rub: ['いい おゆ かげんよ〜。', 'あなた、ひなたの においが するわ。'], ask: 'ばんだいに すわって みない？\nきっと おきゃくさんが よろこぶわ。' },
  ten: { key: 'super', at: 'スーパー たけのこ', seat: ['superSeat', 0], guest: [-41.95, 0.02, 5.2, Math.PI], cam: [-40.1, 1.35, 5.3], look: [-42.4, 0.85, 4.5], food: 'てんちょうは ししょくの かまぼこを ひときれ くれた。', amt: 22, gift: 'fish',
    hi: 'い、いらっしゃいませ！ ……ねこ？\nえーと、うりものには さわらないでね。', rub: ['ひええ、かわいい……。', 'きみ、ほんとに おりこう だねえ。'], ask: 'いりぐちに すわって、おきゃくさんを\nよんで くれると たすかるんだけど……' },
};
const GUESTS = [
  { who: 'さむそうな おばあさん', hint: 'てを こすりあわせている。', best: 'lap', ok: 'まあ、あったかい。\nあなた、カイロみたいね。' },
  { who: 'げんきな こども', hint: 'めを きらきら させて、うずうず している。', best: 'tail', ok: 'わあ、しっぽ！ ふりふり！ きゃはは！' },
  { who: 'つかれた かいしゃいん', hint: 'ふかい ためいきを ついた。', best: 'meow', ok: '……ふふ。「おつかれさま」って きこえたよ。\nありがとう。' },
  { who: 'カメラを もった ひと', hint: 'レンズを のぞきこんでいる。', best: 'pose', ok: 'いいね、いいね！ さいこうの いちまいだ！' },
  { who: 'ねこが すこし こわい ひと', hint: 'はなれた ところから、そっと みている。', best: 'still', ok: 'あ…… ねてる。ねてると、かわいい かも。' },
];
const ACTS = { lap: 'そばに よりそう', tail: 'しっぽを ふって みせる', meow: 'やさしく にゃーと なく', pose: 'きりっと すわる', still: 'しらんぷりで まるく なる' };
const HUNTS = [
  { t: 'チョウチョが はなに とまった。', o: ['しのびあしで ちかづく', 'おおごえで よぶ', 'いちもくさんに はしる'], ok: 'そろり、そろり…… ぱっ！ もう すこしで とどいた！' },
  { t: 'おちばの したで、なにかが かさかさ うごいた。', o: ['おしりを ふって ねらいを さだめる', 'めを つぶって とびこむ', 'しっぽで たたく'], ok: 'ふりふり…… ぴょん！ みごとに まえあしで おさえた！' },
  { t: 'バッタが ぴょーんと はねた。', o: ['とぶ さきで まちぶせ する', 'うしろを おいかけつづける', 'シャーッ！と おどかす'], ok: 'さきまわりして、ぱくっ！ ……にがい かお。' },
  { t: 'へいの うえに スズメが いる。', o: ['かぜしもから みを ひくくして ちかづく', 'まんまえに すわって みつめる', 'きの えだを ゆらす'], ok: 'スズメは にげたけど、すぐ そばまで いけた！' },
];
const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const KING_TALK = {
  ibuki: { hi: 'ヒュッ……！\nここを とおれるのは、おれより はやい やつだけだ。', name: 'かぜより はやい この つめ、みえるかな？', back: 'また きたか。すこしは はやく なったか？', wait: 'フン。にげあし だけは みとめてやる。', win: 'まさか、おれの はやさに ついて くるとは……。\nいいぜ。ここは おまえの なわばりだ。', lose: 'おそい、おそい。かぜに おいつける ように なってから こい。', after: 'つぎは だれだ？ ダイゴは かたいぞ。\n「にらみつける」で まもりを くずすんだな。', boss: 'よう、ボス。にしの うらろじは いじょう なしだ。', heir: 'せんだい。わかボスは、あんたより はやいかもな。', again: 'くっ…… また まけた。だが、つぎこそ。' },
  daigo: { hi: 'ムゥ……。\nここから さきは、いっぽも とおさん。', name: 'おれは いわだ。おしても ひいても うごかん。', back: 'ムゥ。また おしに きたか。', wait: 'ムゥ。かしこい はんだんだ。', win: 'ムゥ……。いわが、うごいた。\nおまえの ちから、ほんものだ。', lose: 'ムゥ。いわは くだけん。', after: 'ムゥ。シノは すがたを みせずに くる。\nあしおとに きを つけろ。', boss: 'ムゥ。ボス。ひがしは おれが まもる。', heir: 'ムゥ。わかボスは、いい めを している。', again: 'ムゥ。……もう いっかい、いいか。' },
  shino: { hi: '……みつかっちゃった。\nわたしの かげを ふんだのは、あなたが はじめて。', name: '……きがついた ときには、もう うしろに いるよ。', back: '……まってた。', wait: '……そう。よるは ながいもの。', win: '……まいった。\nかげより しずかに、ひかりより つよいのね。', lose: '……ざんねん。うしろが がらあき。', after: '……ゴウは いちばん つよい。\n「けを さかだてる」と「みを かわす」を わすれないで。', boss: '……ボス。わるい かげは、いまの ところ なし。', heir: '……あの こ、わたしに きづいたよ。さすが あなたの こ。', again: '……つぎは、もっと くらい よるに。' },
  gou: { hi: 'ガウッ！ この あきちの くいまで たどりついたか。\nおれが さいごの してんのうだ！', name: 'イカズチの いちげき、うけてみろ！', back: 'ガウッ！ まってたぜ！', wait: 'ガウッ！ びびったか！ いつでも こい！', win: 'ガハッ……！ みごとだ。\nおれに かてる やつが、この まちに いたとはな。', lose: 'ガウッ！ まだまだ！ もっと きたえて こい！', after: 'ゴンゾウの アニキは、おれより もっと つよいぜ。\nなかまを つれて いけよ。', boss: 'ガウッ！ ボス！ きょうも いい よるだな！', heir: 'ガウッ！ せんだい！ わかボスは おれが しごいてやるよ！', again: 'ガウッ！ やっぱり つええ！' },
};

export const RouteStory = {
  // ================= エンディングの しくみ =================
  endings() { const st = this.st, e = (st.endings = st.endings || {}); if (st.flags.ending && !e.life) e.life = st.flags.assembly || 1; if (st.flags.matsuri && !e.port) e.port = st.flags.matsuri; return e; },
  // まだ みつけていない ばしょの、だいたいの ばしょ
  areaOf(s) { const Z = this.g.town.zones.filter((z) => s.x > z.x0 && s.x < z.x1 && s.z > z.z0 && s.z < z.z1), IN = Z.find((z) => z.y0 !== undefined && s.y > z.y0 - 0.05 && s.y < z.y1), O = Z.find((z) => z.y0 === undefined); return IN ? IN.name : O ? `${O.name}の あたり` : 'まちの どこか'; },
  endCount() { return Object.keys(this.endings()).length; },
  // cards を みせてから、エンディングとして きろく する。そのあとは そのまま つづく
  async finale(id, cards) {
    const g = this.g, st = this.st, e = this.endings(), E = ENDINGS.find((x) => x.id === id); e[id] = e[id] || st.day;
    g.audio.chime('love'); for (const c of cards) await g.ui.card(c);
    await g.ui.card(`エンディング ${this.endCount()} / ${ENDINGS.length}\n\n「${E.name}」\n\nおしまい。……でも、まちの くらしは まだまだ つづく。\n（このまま あそべます）`);
    if (this.endCount() === ENDINGS.length && !st.flags.allEnd2) {
      st.flags.allEnd2 = st.day;
      await g.ui.card(`まちを まもり、うみを みて、\nとなりの まちへも いって、\nなかまと かぞくと、たくさんの ひとに であった。\n\nぜんぶの エンディングを みた ${st.name}は、\nこの まちの でんせつの ねこに なった。`);
      this.give('matatabi', 5);
    }
  },

  // ================= E で できること =================
  routeObjs() {
    const P = this.g.town.points, f = () => this.st.flags, S = this; P.honSeat = { x: 17.28, y: 0.75, z: -9.7 };
    const o = [
      // つめとぎの くい
      ...P.posts.map((q, i) => ({ p: q, r: 0.95, label: 'つめを とぐ', first: true, show: () => !!f().bossRoute, fn: () => this.scratchPost(i) })),
      // す
      { get p() { return NESTS[S.st.nest?.place] || { x: 0, y: -99, z: 0 }; }, r: 1.15, dy: 1.25, first: true, get label() { return S.st.nest.ready ? 'すで いっしょに ねる' : 'すを ととのえる'; }, show: () => !!this.st.nest && !(this.st.nest.ready && !this.st.kids.length), fn: () => (this.st.nest.ready ? this.sleep('す') : this.nestSet()) },
      ...Object.keys(FLUFF).map((k) => ({ p: P[k], r: 1.05, first: true, label: `${FLUFF[k].name}を もらっていく`, show: () => this.st.nest && !this.st.nest.ready && !this.st.nest.items[k] && this.nItems() < 3, fn: () => this.takeFluff(k) })),
      // エレベーター
      ...P.lift.map((q, i) => ({ p: q, r: 0.95, label: 'エレベーターに のる', fn: () => this.lift(i) })),
      // かんばんねこの せき
      ...Object.keys(SHOPS).map((id) => ({ p: P[SHOPS[id].seat[0]], r: id === 'ban' ? 1.0 : 0.85, dy: 1.5, label: 'かんばんねこを する', show: () => !!f()[id + 'Met'] && this.g.npcs.people[id].active && !this.st.daily['work_' + id], fn: () => this.work(id) })),
      { p: P.oshiire && { x: -16.4, y: 1.49, z: -29.4 }, r: 0.75, dy: 0.6, label: 'ふとんで ねる', fn: () => this.sleep('ふとん') },
      { p: P.massage, r: 0.8, label: 'マッサージいすに のる', fn: () => this.massage() },
      { p: P.keyboard, r: 0.8, dy: 0.5, label: 'キーボードを ふむ', fn: () => this.keyboard() },
      { p: P.piano, r: 0.95, dy: 0.5, label: 'ピアノを ひく', fn: () => this.piano() },
      { p: P.album, r: 0.9, label: 'ふるい アルバムを みる', fn: () => this.album() },
      { p: P.honBook, r: 0.8, label: 'おおきな 本を ひらく', fn: () => this.oldBook() },
      { p: P.superFish, r: 1.3, dy: 1.1, label: 'さかなを ねらう', fn: () => this.superFish() },
    ];
    return o;
  },

  // ================= やること =================
  nPals() { return PALS.filter((id) => this.hearts(id) >= 2).length; },
  nMarks() { return Object.keys(this.st.marks || {}).length; },
  nKings() { return KINGS.filter((id) => this.st.kings[id]).length; },
  bossReady() { return this.nMarks() >= 4 && this.nPals() >= NEED; },
  nItems() { return Object.keys(this.st.nest?.items || {}).length; },
  nWork() { return Object.values(this.st.work || {}).filter((n) => n > 0).length; },
  bossGoals() {
    const st = this.st, f = st.flags; if (!f.bossWon) return [];
    if (!f.bossRoute) return [['ゴンゾウに はなしを きく（ひがしの うらろじ）', false]];
    return [
      ...this.g.town.points.posts.map((q) => { const k = CAST[q.foe]; return [`してんのう「${k.title}」に かつ（よるの ${q.name}・レベル ${k.lv}）`, !!st.kings[q.foe]]; }),
      ['かったら、くいに しるしを つける' + (this.nMarks() < 4 ? `（${this.nMarks()}/4）` : ''), this.nMarks() >= 4],
      [`♥2つ いじょうの なかまを ${NEED}ひき あつめる` + (this.nPals() < NEED ? `（${this.nPals()}/${NEED}）` : ''), this.nPals() >= NEED],
      ['よるの あきちの しゅうかいで、ゴンゾウと さいごの しょうぶ', !!st.boss],
    ];
  },
  familyGoals() {
    const st = this.st, f = st.flags, n = st.nest, o = [['すきな ねこと カップルに なる（♥5つ）', !!st.mate]];
    if (!st.mate) return o; const m = CAST[st.mate].name;
    o.push([`${m}と よるの たかい ところへ いく`, !!f.moon]); if (!f.moon) return o;
    o.push([`${m}に はなしかけて、すの そうだんを する`, !!n]); if (!n) return o;
    o.push([`ふわふわの ものを 3つ あつめる${n.ready ? '' : `（${this.nItems()}/3）`}`, !!n.ready || this.nItems() >= 3], [`すを ととのえる（${NESTS[n.place].name}）`, !!n.ready]); if (!n.ready) return o;
    const left = n.ready + 2 - st.day; o.push([left > 0 && !st.kids.length ? `${m}を そっと みまもる（あと ${left}にち）` : 'すの ようすを みに いく', st.kids.length > 0]); if (!st.kids.length) return o;
    const n3 = st.kids.filter((k) => k.skill >= 3).length; o.push([n3 >= 3 ? 'おおきくなった こねこたちに あいに いく' : `こねこたちに かりを おしえる（${n3}/3 びき）`, !!f.kidsGrown]); return o;
  },
  routeOpt() { const n = this.nWork(); return [[`おみせの かんばんねこを する（${n}/4）`, n >= 4]]; },

  // ================= いばしょ =================
  kidAge(k) { return this.st.day - k.born; },
  mateBusy() { const st = this.st, n = st.nest; return !!(n && n.ready && (!st.kids.length || this.kidAge(st.kids[0]) < 2)); },
  defineNest() {
    const n = this.st.nest && NESTS[this.st.nest.place]; if (!n) return;
    const fx = Math.sin(n.f), fz = Math.cos(n.f), at = (a, b, yaw, poses) => ({ x: n.x + fx * a + fz * b, y: n.y, z: n.z + fz * a - fx * b, yaw, r: 0, poses });
    ANCHORS.nestMate = at(-0.1, 0, n.f + 0.5, ['loaf', 'loaf', 'sleep']);
    for (let i = 0; i < 3; i++) ANCHORS['nestKid' + i] = at(0.2 - (i === 1 ? 0 : 0.05), (i - 1) * 0.2, n.f + (i - 1) * -0.5, ['loaf', 'sleep', 'sit']);
  },
  routeWant(want, night) {
    const st = this.st, f = st.flags, rain = this.g.live.raining, n = st.nest;
    if (night && !st.boss && f.bossRoute && this.bossReady()) { Object.assign(want, { mugi: 'mugiLot', saba: 'sabaLot', yuki: 'yukiLot', luna: 'lunaLot', mikeba: 'mikeLot', gonzo: 'gonzoLot', chibi: 'chibiLot' }); want.nora1 = want.nora2 = want.nora3 = ''; }
    for (const id of KINGS) want[id] = night && f.bossRoute && !(this.bossReady() && !st.boss) ? id + 'At' : '';
    if (st.mate && n && n.ready && (this.mateBusy() || (night && st.kids.length && !f.kidsGrown))) want[st.mate] = 'nestMate';
    if (!st.walk) st.kids.forEach((k, i) => { want['kid' + i] = f.kidsGrown ? (night ? 'kidGN' : 'kidG') + i : this.kidAge(k) < 2 || night || rain ? 'nestKid' + i : 'kidPlay' + i; });
  },
  routePeople(ph, c) {
    const P = this.g.town.points, open = c >= 8 && c < 20.5, sp = (id) => ph(id, open ? 'shop' : '', (h) => h.place(P[id].x, P[id].y, P[id].z, P[id].yaw));
    for (const id in SHOPS) sp(id); ph('kacho', c >= 9 && c < 19 ? 'desk' : '', (h) => h.place(P.kacho.x, P.kacho.y, P.kacho.z, P.kacho.yaw));
  },
  // こねこを、いまの おおきさで つくりなおす
  kidsSync() {
    const g = this.g, st = this.st, N = g.npcs.cats;
    const drop = (id) => { const c = N[id]; g.scene.remove(c.cat.group); c.cat.dispose(); delete N[id]; };
    for (const id in N) if (id.startsWith('kid') && !st.kids[+id.slice(3)]) drop(id);
    st.kids.forEach((k, i) => {
      const id = 'kid' + i, age = clamp(this.kidAge(k), 0, KID_SIZE.length - 1), sc = this.st.flags.kidsGrown ? Math.max(0.78, KID_SIZE[age]) : KID_SIZE[age], key = [k.name, k.coat, k.face, sc].join(); if (N[id] && N[id].key === key) return;
      const old = N[id]; if (old) drop(id);
      CAST[id] = { name: k.name, sex: k.sex, coat: k.coat, body: age >= 6 ? k.body : 'normal', face: k.face, seed: k.seed, lv: 1, voice: 1.85 - age * 0.07, vo: ['suzu', 'amae', 'kuru', 'siam'][k.seed % 4], like: 'fish', scale: sc, say: 'みー', kid: true };
      const c = new NpcCat(id, g); c.key = key; c.rank = i; N[id] = c;
      // おおきく なった ときは、いまの ばしょと ようすを ひきつぐ
      if (old && old.active) { const q = old.m; c.setAnchor(old.anchorKey in ANCHORS ? old.anchorKey : ''); c.active = true; c.anchor = old.anchor; c.anchorKey = old.anchorKey; c.pose = old.pose; c.t = old.t; c.hold = old.hold; c.dist = old.dist; c.m.place(q.pos.x, q.pos.y, q.pos.z, q.yaw); c.cat.group.position.copy(q.pos); c.cat.group.rotation.y = q.yaw; if (st.walk) c.follow(true); }
      else if (st.walk) this.kidBeside(c, i);
    });
  },
  kidBeside(c, i) { const p = this.g.player, y = p.m.yaw, a = y + Math.PI + (i - 1) * 0.6; c.place(p.pos.x + Math.sin(a) * 0.6, p.pos.y, p.pos.z + Math.cos(a) * 0.6, y); c.follow(true); },
  // セーブを よんだ あと
  routeBegin() {
    const st = this.st; for (const q of this.g.town.points.posts) if (st.marks[q.id] && !st.kings[q.foe]) st.kings[q.foe] = st.marks[q.id];
    st.kids.forEach((k, i) => { if (st.walk && this.g.npcs.cats['kid' + i]) this.kidBeside(this.g.npcs.cats['kid' + i], i); });
    this.propsSync();
  },
  // す・しるし・ポスターの みため
  propsSync() {
    const g = this.g, st = this.st, P = g.town.points;
    if (this.props) { g.scene.remove(this.props); this.props.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
    const G = (this.props = new THREE.Group()); g.scene.add(G);
    const add = (geo, c, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, map: o.map || null })); m.position.set(x, y, z); if (o.rot) m.rotation.set(...o.rot); if (o.s) m.scale.set(...o.s); m.castShadow = !o.flat; m.receiveShadow = true; G.add(m); return m; };
    const n = st.nest && NESTS[st.nest.place];
    if (n && st.nest.ready) {
      const cs = ['#ff8fae', '#8fd8ff', '#ffe08a', '#b8f0a0', '#ffffff']; add(new THREE.CylinderGeometry(0.4, 0.42, 0.035, 26), '#fff0d0', n.x, n.y + 0.02, n.z, { flat: true });
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, front = Math.cos(a) * Math.sin(n.f) + Math.sin(a) * Math.cos(n.f) > 0.45 ? 0.3 : 0.8; add(new THREE.SphereGeometry(0.075, 10, 8), cs[i % 5], n.x + Math.cos(a) * 0.4, n.y + 0.02 + front * 0.03, n.z + Math.sin(a) * 0.4, { s: [1.25, front, 1.25] }); }
    }
    P.posts.forEach((q, i) => { if (!st.marks[q.id]) return; const c = ['#ff4f4f', '#2f9ae8', '#ffd028', '#2fb060'][i]; add(new THREE.CylinderGeometry(0.108, 0.108, 0.12, 14), c, q.x, 0.66, q.z); add(new THREE.BoxGeometry(0.05, 0.2, 0.012), c, q.x + 0.05, 0.54, q.z + 0.112, { rot: [0, 0, 0.2] }); for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(0.008, 0.2, 0.01), '#fff0c8', q.x - 0.03 + k * 0.028, 0.36, q.z + 0.098, { rot: [0, 0, 0.12] }); });
    if (st.photo) {
      const im = new Image(); im.onload = () => {
        if (this.props !== G) return; const cv = document.createElement('canvas'); cv.width = 384; cv.height = 480; const x = cv.getContext('2d');
        x.fillStyle = '#fff6d8'; x.fillRect(0, 0, 384, 480); x.fillStyle = '#ff5a4a'; x.fillRect(0, 0, 384, 92); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 44px "Zen Maru Gothic", sans-serif'; x.fillText('まちの かんばんねこ', 192, 62, 350); x.drawImage(im, 22, 110, 340, 255); x.fillStyle = '#2b3a6a'; x.font = '900 64px "Zen Maru Gothic", sans-serif'; x.fillText(st.name, 192, 444, 340);
        for (const [px, py, pz, ry, s] of [[23.35, 1.55, -3.27, 0, 0.85], [34.18, 1.5, 7.75, Math.PI / 2, 1.0]]) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; add(new THREE.PlaneGeometry(s, s * 1.25), '#ffffff', px, py, pz, { map: t, rot: [0, ry, 0], flat: true }); }
      }; im.src = st.photo;
    }
  },

  // ---- まいフレームの みはり。できごとを はじめたら true ----
  routeUpdate(dt) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, p = g.player.pos, m = g.player.m, N = g.npcs.cats, grounded = m.grounded;
    // ピアノの けんばん
    const K = g.town.piano; let key = -1; if (K && grounded && Math.abs(p.y - K.y) < 0.12 && p.x > K.x0 && p.x < K.x1 && p.z > K.z0 && p.z < K.z1) key = Math.floor(((p.x - K.x0) / (K.x1 - K.x0)) * K.n);
    if (key !== this.key) { this.key = key; if (key >= 0) this.note(key); }
    // おふろに おちたら
    for (const t of g.town.tubs || []) if (p.x > t.x0 && p.x < t.x1 && p.z > t.z0 && p.z < t.z1 && p.y < t.y - 0.1) { this.run(() => this.evBath(t)); return true; }
    if (this.zone !== 'lot') this.bossWait = false;
    // ボスを きめる しゅうかい
    if (f.bossRoute && !st.boss && this.bossReady()) {
      if (!d.bossSay) { d.bossSay = 1; g.ui.toast('こんや、あきちで ボスを きめる しゅうかいが ひらかれる！', 'love'); g.audio.chime('quest'); }
      if (this.night && this.zone === 'lot' && grounded && p.x > 5 && !this.bossWait) { this.run(() => this.evBoss()); return true; }
    }
    // してんのうに であう
    if (this.night && f.bossRoute && grounded) for (const id of KINGS) { const c = N[id]; if (c.active && !st.kings[id] && !d['k_' + id] && c.dist < 2.3 && Math.abs(c.pos.y - p.y) < 0.8) { d['k_' + id] = 1; this.run(() => this.evKing(c)); return true; } }
    // こねこが うまれる
    const n = st.nest && NESTS[st.nest.place];
    if (n && st.nest.ready && !st.kids.length && st.day >= st.nest.ready + 2) {
      if (!d.birthSay) { d.birthSay = 1; g.ui.toast(`すの ほうから、ちいさな こえが する……！（${n.name}）`, 'love'); g.audio.meow(1.9, 0.5, 0.1); }
      if (grounded && Math.hypot(p.x - n.x, p.z - n.z) < 1.9 && Math.abs(p.y - n.y) < 1.3) { this.run(() => this.evBirth()); return true; }
    }
    // いちにんまえ
    if (st.kids.length && !f.kidsGrown && st.kids.every((k) => k.skill >= 3) && this.kidAge(st.kids[0]) >= 4 && !this.night && grounded && N.kid0 && N.kid0.active && N.kid0.dist < 3) { this.run(() => this.evGrown()); return true; }
    return false;
  },

  // ================= とくべつな はなし =================
  routeTalk(c) {
    const st = this.st, f = st.flags, d = st.daily, id = c.id;
    if (c.def.kid) return this.evKid(c);
    if (c.def.king) return this.evKing(c);
    if (id === 'gonzo' && f.bossWon && !f.bossRoute && f.lifeAsked) return this.evBossRoute(c);
    if (id === st.mate && f.moon && !st.nest && !f.nestAsked) return this.evNestAsk(c);
    if (st.boss && !d.mitsugi && this.hearts(id) >= 1 && id !== 'chibi' && id !== 'mame') return this.evTribute(c);
    return null;
  },

  // ================= ボスねこ =================
  async evBossRoute(c) {
    const st = this.st, f = st.flags, g = this.g; g.audio.meow(0.62, 0.9, 0.14);
    await this.say('ゴンゾウ', `よう、${st.name}。……ちょっと つらを かせ。`);
    await this.say('ゴンゾウ', 'おれさまは あちこちの まちを みてきたが、\nこの まちには ボスが いねえ。だから よそものに ねらわれる。');
    await this.say('ゴンゾウ', 'おまえ、ボスに なる きは ねえか。');
    await this.say('ゴンゾウ', 'この まちの なわばりは、よるに なると でてくる\n『してんのう』が わけあってる。');
    await this.say('ゴンゾウ', 'はやての イブキ、いわの ダイゴ、かげの シノ、いかずちの ゴウ。\n……どいつも、おれさまと はりあう つわものだ。');
    await this.say('ゴンゾウ', 'よるに ひとりずつ たおして、\n4つの くいに おまえの つめあとを きざめ。');
    await this.say('ゴンゾウ', `それから、なかまだ。ちからだけの ボスには だれも ついてこねえ。\n……おれさまが いうんだ、まちがいねえ。`);
    f.bossRoute = st.day; this.addRel('gonzo', 12); this.xp(3); g.audio.chime('quest');
    g.ui.toast('「やること」に「ボスねこへの みち」が ふえた', 'good');
  },
  async scratchPost(i) {
    const g = this.g, st = this.st, d = st.daily, q = g.town.points.posts[i], pl = g.player;
    pl.m.yaw = Math.atan2(q.x - pl.pos.x, q.z - pl.pos.z);
    if (!st.marks[q.id]) {
      const need = !st.kings[q.foe];
      if (need) { await this.say('', `ふかい つめあとが ある。\nしてんのう「${CAST[q.foe].title}」の なわばりだ。`); await this.say('', `よるに ここへ きて、${CAST[q.foe].name}に かとう。\n（あいては レベル ${CAST[q.foe].lv}。じぶんは レベル ${st.lv}）`); return; }
    } else if (d['mark_' + i] && await this.heirPost(q)) return; else if (d['mark_' + i]) { await this.say('', 'きょうの しるしは、もう ばっちり だ。'); return; }
    for (let k = 0; k < 3; k++) { pl.cat.play('swipe', 0.35); g.audio.noise(0.16, { f: 2600, to: 900, q: 1.2, vol: 0.12 }); await g.wait(0.34); }
    d['mark_' + i] = 1;
    if (!st.marks[q.id]) {
      st.marks[q.id] = st.day; this.propsSync(); g.audio.chime('spot');
      await this.say('', `ばりばりばり！\n${q.name}に、${st.name}の しるしを つけた。（${this.nMarks()}/4）`); this.xp(6);
      if (this.nMarks() === 4) await this.say('', this.nPals() >= NEED ? 'まちの どこに いっても、じぶんの においが する。\n……こんや、あきちが ざわついて いそうだ。' : 'なわばりは そろった。\nあとは、ちからを かして くれる なかまだ。');
    } else {
      this.xp(1); g.ui.toast('しるしを つけなおした', 'good');
      if (st.boss && g.town.points.posts.every((_, k) => d['mark_' + k])) { g.ui.toast('みまわり かんりょう！ まちは きょうも へいわだ', 'love'); this.give('matatabi'); this.xp(5); }
      await this.heirPost(q);
    }
  },
  // してんのう
  async evKing(c) {
    const g = this.g, st = this.st, id = c.id, d = c.def, q = g.town.points.posts.find((x) => x.foe === id), T = KING_TALK[id];
    this.faceEach(c); c.face(g.player.pos.x, g.player.pos.z);
    if (st.kings[id]) {
      g.audio.meow(d.voice, 0.7, 0.13); await this.say(c.name, st.flags.heir ? T.heir : st.boss ? T.boss : T.after);
      const v = await this.ask(d.title, [{ label: 'はなを くっつける', value: 'hi' }, { label: 'もういちど しょうぶ する', sub: `レベル ${Math.min(20, d.lv + (st.wins[id] || 0))}`, value: 'fight' }, { label: 'またね', value: null }]);
      if (v === 'hi') { g.player.cat.play('rub', 0.9); c.cat.play('rub', 0.9); await g.wait(0.9); await this.say('', `${c.name}は すこし てれくさそうに、はなを よせた。`); if (!st.daily['kh_' + id]) { st.daily['kh_' + id] = 1; this.xp(3); } }
      else if (v === 'fight') { const r = await this.fight(c, { lv: Math.min(20, d.lv + (st.wins[id] || 0)) }); if (r !== 'run') await this.say(c.name, r === 'win' ? T.again : T.lose); }
      return;
    }
    g.audio.hiss(); c.cat.play('hiss', 0.7);
    g.rig.cine = this.duelCam(c); await this.say(st.flags['kSeen_' + id] ? c.name : '？？？', st.flags['kSeen_' + id] ? T.back : T.hi);
    if (!st.flags['kSeen_' + id]) { st.flags['kSeen_' + id] = 1; await this.say(c.name, `まちの してんのう、『${d.title}』。\n${T.name}`); }
    const v = await this.ask(`${d.title}（レベル ${d.lv}）`, [{ label: 'しょうぶ！', sub: `じぶんは レベル ${st.lv}`, value: 1 }, { label: 'でなおす', value: 0 }]); g.rig.cine = null;
    if (!v) { g.rig.snap(g.player); await this.say(c.name, T.wait); return; }
    const r = await this.fight(c, { lv: d.lv, intro: `してんのう『${d.title}』との しょうぶ！` });
    if (r === 'run') return; if (r !== 'win') { await this.say(c.name, T.lose); return; }
    st.kings[id] = st.day; const n = this.nKings(); g.audio.chime('win'); await this.say(c.name, T.win);
    await this.say('', n < 4 ? `してんのう『${d.title}』を たおした！（${n}/4）\nのこりは ${4 - n}ひき。` : 'してんのうを ぜんぶ たおした！\nあとは、ゴンゾウとの さいごの しょうぶだ。'); this.xp(5);
    g.ui.toast(`${q.name}の くいで つめを とごう`, 'good');
  },
  // むきあう ふたりを、じぶんの ななめうしろから
  duelCam(c) {
    const p = this.g.player.pos, q = c.pos, dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l, col = this.g.town.col, look = new THREE.Vector3(q.x, q.y + 0.24, q.z); let best = null;
    for (const s of [0.9, -0.9, 0.3, -0.3]) { const pos = new THREE.Vector3(q.x - fx * 1.5 + fz * s, q.y + 0.42, q.z - fz * 1.5 - fx * s), v = pos.clone().sub(look), L = v.length(), t = col.ray(look.x, look.y, look.z, v.x / L, v.y / L, v.z / L, L); if (!best || t / L > best.k + 0.02) best = { k: t / L, pos: look.clone().addScaledVector(v, Math.max(0.35, (t - 0.12) / L) > 1 ? 1 : Math.max(0.35, (t - 0.12) / L)) }; }
    return { pos: best.pos, look, fov: 44, rate: 3, snap: true };
  },
  async evBoss() {
    const g = this.g, st = this.st, f = st.flags, N = g.npcs.cats, pl = g.player, name = st.name, V = (x, y, z) => new THREE.Vector3(x, y, z);
    await g.ui.fade(true, 'ボスを きめる しゅうかい');
    const seat = [['mikeba', 13.6, 30.9], ['mugi', 11.7, 30.0], ['saba', 11.2, 31.6], ['yuki', 15.5, 28.3], ['luna', 16.4, 29.0], ['hachi', 13.2, 28.2], ['chibi', 12.4, 29.0], ['nagi', 14.4, 27.7], ['maru', 11.0, 28.4]]; if (f.ryuWon) seat.push(['ryu', 17.3, 30.2]);
    if (!f.metNagi) seat.splice(seat.findIndex((s) => s[0] === 'nagi'), 1); if (!f.metMaru) seat.splice(seat.findIndex((s) => s[0] === 'maru'), 1);
    if (this.mateBusy()) { const k = seat.findIndex((s) => s[0] === st.mate); if (k >= 0) seat.splice(k, 1); }
    seat.push(['gonzo', 15.2, 31.9], ['ibuki', 9.7, 29.8], ['daigo', 9.9, 32.6], ['shino', 17.9, 28.2], ['gou', 18.4, 31.8]);
    const put = (tx, tz) => seat.forEach(([id, x, z]) => { const c = N[id], k = 'boss_' + id; ANCHORS[k] = { x, y: 0, z, yaw: 0, r: 0, poses: ['sit'] }; if (c.mode === 'follow') c.mode = 'idle'; c.setAnchor(k, true); c.t = 999; c.hold = true; c.face(tx, tz); });
    pl.m.place(13.7, 0.02, 33.2, Math.PI); pl.pose = 'sit'; put(13.7, 33.2); for (const k of ['nora1', 'nora2', 'nora3']) N[k].setAnchor('');
    g.rig.cine = { pos: V(12.3, 1.25, 35.3), look: V(14.0, 0.35, 30.6), fov: 52, rate: 2, snap: true }; await g.ui.fade(false);
    g.audio.meow(0.78, 0.8, 0.13);
    await this.say('ミケばあ', 'みな、よく あつまって くれた。\nこんやは、この まちの ボスを きめる しゅうかいじゃ。');
    await this.say('サバ', `きまってんだろ。${name}だ。\nしてんのうを ぜんぶ たおしちまったんだぜ。`);
    await this.say('ゴウ', 'ガウッ。まけた おれたちに もんくは ねえ。'); await this.say('ダイゴ', 'ムゥ。……ちからも、こころも、みとめた。');
    await this.say('ムギ', `うん！ ${name}なら、みんな ついていくよ！`);
    await this.say('ミケばあ', 'いぎの ある ものは おるか？');
    await this.say('ゴンゾウ', '……おれさまが あいてだ。'); N.gonzo.cat.play('hiss', 0.7); g.audio.hiss();
    await this.say('ゴンゾウ', `かんちがい すんな。${name}が ボスに ふさわしいか、\nさいごに この おれさまが たしかめて やるってんだ。`);
    const v = await this.ask('さいごの しょうぶを うける？', [{ label: 'うけて たつ', value: 1 }, { label: 'もう すこし まって', value: 0 }]);
    const cheer = PALS.filter((id) => id !== 'gonzo' && this.hearts(id) >= 2).map((id) => CAST[id].name);
    let r = 'no'; if (v) { for (const [id] of seat) N[id].hold = false; r = await this.fight(N.gonzo, { lv: clamp(st.lv + 1, 12, 15), canRun: false, cheer, intro: 'ボスの ざを かけて、ゴンゾウと さいごの しょうぶ！' }); }
    if (r !== 'win') {
      await this.say('ゴンゾウ', v ? 'まだ まだ だ。……だが、いい めを してやがる。\nいつでも こい。おれさまは まってるぜ。' : 'おう。こころの じゅんびが できたら こい。');
      this.bossWait = true; for (const [id] of seat) N[id].hold = false; g.rig.cine = null; pl.pose = 'stand'; this.schedule(true); g.rig.snap(pl); g.ui.toast('あきちを でて もどってくると、もういちど ちょうせん できる'); return;
    }
    await this.say('ゴンゾウ', `……ガハハ！ まけた まけた！\nもんくなしだ。${name}、おまえが ボスだ！`);
    await g.ui.fade(true); g.ui.hud(false);
    st.boss = st.day; pl.m.place(17.2, 2.06, 34.0, -2.35); pl.pose = 'sit'; put(17.2, 34.0);
    g.rig.cine = { pos: V(18.5, 2.95, 35.35), look: V(13.5, 0.45, 30.1), fov: 42, rate: 1, snap: true }; await g.wait(0.3); await g.ui.fade(false);
    await this.say('', 'どかんの うえに のぼると、\nまちじゅうの ねこの めが、よるの なかで ひかっていた。');
    await this.say('ミケばあ', `きょうから この まちの ボスは、${name}じゃ！`);
    for (const [id] of seat) { const c = N[id]; g.timers.push({ t: Math.random() * 1.1, fn: () => { c.cat.play('meow', 0.8); g.audio.meow(c.def.voice, 1.1, 0.09, Math.random() < 0.6 ? 'naao' : 'nyaan'); } }); }
    await g.wait(1.3); await this.say('', 'にゃーお、にゃーお。\nいわいの こえは、みなとの ほうまで ひびいて いった。');
    g.rig.cine = { pos: V(14.7, 1.45, 31.6), look: V(17.3, 2.45, 34.25), fov: 42, rate: 1.1, snap: true }; pl.cat.play('meow', 1); g.audio.meow(1, 1.4, 0.22, 'naao'); await g.wait(1.6);
    await this.say('', `${name}は つきに むかって、ひとこえ ないた。`);
    await this.finale('boss', [`トラックの にだいで めを さました ちいさな ねこは、\nいつしか まちで いちばん たよられる ねこに なった。`, 'ボスの しごとは、けんかに かつ ことじゃ ない。\nおなかを すかせた ねこに さかなを わけて、\nあめの よるには、だれかの となりに いる こと。']);
    for (const c of g.npcs.all()) c.hold = false; g.rig.cine = null; pl.pose = 'stand'; pl.m.place(13.4, 0.02, 32.2, Math.PI); this.schedule(true); g.rig.snap(pl);
    for (const id of PALS) if (this.hearts(id) >= 1) this.addRel(id, 8); this.xp(30); g.ui.hud(true); await g.ui.fade(false); g.ui.toast('ボスに なった！ なかまが まいにち おすそわけを くれる', 'love');
  },
  async evTribute(c) {
    const st = this.st, g = this.g; st.daily.mitsugi = 1; g.audio.meow(c.def.voice, 0.7, 0.13); const love = st.mate === c.id;
    await this.say(c.name, love ? 'おつかれさま。\n……ふたりの ときは、ただの きみで いいからね。' : st.flags.heir ? pick(['せんだい！ これ、みんなから。', 'わかボスが よろしくって。これ、おすそわけ。']) : pick([`ボス、おつかれさま！ これ、みんなから。`, `よう ボス。きょうの ぶんだ。もってけ。`, `ボスの おかげで、よるも あんしんだよ。\nこれ、おすそわけ。`]));
    this.give(pick(['fish', 'fish', 'teaser', 'matatabi', 'kai']), love ? 2 : 1); this.addRel(c.id, 2);
  },
  async noraBoss(c) {
    const g = this.g, st = this.st; this.faceEach(c); c.face(g.player.pos.x, g.player.pos.z); g.audio.meow(c.def.voice, 0.7, 0.13);
    if (st.flags.heir) await this.say(c.name, pick(['せんだい！ おつかれさまです！', 'わかボスに いつも おせわに なってます！'])); else await this.say(c.name, pick(['ボ、ボス！ おつかれさまです！', 'ボスの なわばりは、おれたちが みはってますんで！', 'いじょう なしです、ボス！']));
    const v = await this.ask('どうする？', [{ label: 'はなを くっつけて ねぎらう', value: 'hi' }, { label: 'てあわせを する', value: 'fight' }, { label: 'またね', value: null }]);
    if (v === 'hi') { g.player.cat.play('rub', 0.9); c.cat.play('rub', 0.9); await g.wait(0.9); await this.say(c.name, 'へへ…… ボスは いい においが しますね。'); if (!st.daily['nb_' + c.id]) { st.daily['nb_' + c.id] = 1; this.xp(2); } }
    else if (v === 'fight') { const r = await this.fight(c); await this.say(c.name, r === 'win' ? 'さすが ボス！ かないません！' : 'えっ、かっちゃった…… わざと ですよね？'); }
  },

  // ================= かぞく =================
  async evNestAsk(c) {
    const g = this.g, st = this.st, f = st.flags, nm = c.name; f.nestAsked = 1;
    g.player.cat.play('rub', 1); c.cat.play('rub', 1); g.audio.purr(1.6); await g.wait(1);
    await this.say(nm, `ねえ、${st.name}。\n……ふたりの すを、つくらない？`);
    await this.say(nm, 'あめの ひも、さむい よるも、\n「ただいま」って かえれる ばしょ。');
    const v = await this.ask('すを つくる？', [{ label: 'つくろう', value: 1 }, { label: 'いまは ふたりで のんびり したい', value: 0 }]);
    if (!v) { await this.say(nm, 'うん。いそがなくて いいよ。\nその きに なったら、また はなそう。'); return; }
    await this.evNest(c);
  },
  async evNest(c) {
    const st = this.st, nm = c.name;
    const v = await this.ask('どこに すを つくる？', [...Object.keys(NESTS).map((k) => ({ label: NESTS[k].name, sub: NESTS[k].sub, value: k })), { label: 'もう すこし かんがえる', value: null }]);
    if (!v) { await this.say(nm, 'ゆっくり えらぼう。だいじな ばしょ だもんね。'); return; }
    st.nest = { place: v, items: {}, ready: 0 }; this.defineNest();
    await this.say(nm, `${NESTS[v].name}…… うん、すてき！`);
    await this.say(nm, 'じゃあ、ふわふわの ものを 3つ あつめよう。\nどれか こころあたりは ある？');
    await this.say('', `${Object.values(FLUFF).map((x) => `・${x.at}の ${x.name}`).join('\n')}`);
    this.g.ui.toast('ふわふわの ものを 3つ あつめよう', 'good'); this.g.audio.chime('quest'); this.xp(3);
  },
  async takeFluff(k) {
    const g = this.g, st = this.st; g.player.cat.play('swipe', 0.4); g.audio.swipe(); await g.wait(0.4);
    await this.say('', FLUFF[k].say); st.nest.items[k] = 1; const n = this.nItems(); g.audio.chime('spot'); this.xp(2);
    g.ui.toast(n >= 3 ? `3つ そろった！ ${NESTS[st.nest.place].name}へ いこう` : `${FLUFF[k].name}を てにいれた（${n}/3）`, 'good');
  },
  async nestSet() {
    const g = this.g, st = this.st, n = st.nest, S = NESTS[n.place], c = g.npcs.cats[st.mate], left = 3 - this.nItems(), nm = c.name;
    if (left > 0) { await this.say('', `ここに すを つくろう。\nふわふわの ものが、あと ${left}つ ひつようだ。`); await this.say('', Object.keys(FLUFF).filter((k) => !n.items[k]).map((k) => `・${FLUFF[k].at}の ${FLUFF[k].name}`).join('\n')); return; }
    await g.ui.fade(true, 'せっせ、せっせ……'); n.ready = st.day; this.defineNest(); this.propsSync(); g.audio.purr(1.6);
    if (st.follower === st.mate) st.follower = null; if (c.mode === 'follow') c.mode = 'idle'; c.setAnchor('nestMate', true); c.pose = 'loaf'; c.t = 30;
    this.stage(S); await g.wait(1); await g.ui.fade(false);
    await this.say('', `${Object.keys(n.items).map((k) => FLUFF[k].name).join('、')}。\nふたりで ふみふみ して、まあるい すが できた。`);
    await this.say(nm, 'ふかふか…… いい におい。\nわたしたちの うち だね。'.replace('わたしたち', c.def.sex === 'f' ? 'わたしたち' : 'ぼくたち'));
    await this.say(nm, `ねえ、${st.name}。……ふたつ よるが すぎたら、\nきっと いい ことが あるよ。`);
    this.unstage(); this.addRel(st.mate, 10); this.xp(8); g.audio.chime('love'); g.ui.toast(`${nm}は すで まっている。2にち たったら みに いこう`, 'love');
  },
  // すの まえの カメラ
  stage(S) { const g = this.g, V = (a) => new THREE.Vector3(...a), pl = g.player; pl.m.place(...S.me); pl.pose = 'loaf'; pl.lookAt = null; g.rig.cine = { pos: V(S.cam), look: V(S.look), fov: S.fov, rate: 1.5, snap: true }; },
  unstage() { const g = this.g; g.rig.cine = null; g.player.pose = 'stand'; g.rig.snap(g.player); },
  // ひとりずつ よって うつす（えらぶ らんが みぎに でるので、ひだりに よせる）
  closeUp(S, q) {
    const c = new THREE.Vector3(...S.cam), k = q.pos.clone(); k.y += 0.1; const d = c.clone().sub(k), wide = this.g.camera.aspect > 1.05, r = new THREE.Vector3(d.z, 0, -d.x).normalize().multiplyScalar(wide ? 0.17 : 0), up = wide ? 0 : -0.1;
    d.y = Math.min(d.y, Math.hypot(d.x, d.z) * 0.42); this.g.rig.cine = { pos: k.clone().addScaledVector(d.normalize(), 1.0).add(r), look: k.clone().add(r).setY(k.y + up), fov: 38, rate: 4 };
  },
  makeKids() {
    const st = this.st, M = CAST[st.mate], a = st.coat, b = M.coat, key = [a, b].sort().join('+'), third = COAT_MIX[key] || (a === b ? pick(['shiro', 'mike', 'hachi'].filter((x) => x !== a)) : pick([a, b]));
    const coats = mix([a, b, third]), faces = mix([st.face, M.face, pick(['pacchiri', 'niko', 'bikkuri'])]), bodies = mix([st.body, M.body, 'normal']), s0 = Math.random() < 0.5 ? 'm' : 'f';
    return coats.map((coat, i) => ({ name: '', coat, face: faces[i], body: bodies[i], sex: [s0, s0 === 'm' ? 'f' : 'm', Math.random() < 0.5 ? 'm' : 'f'][i], seed: 40 + ((Math.random() * 900) | 0), born: st.day, skill: 0 }));
  },
  async evBirth() {
    const g = this.g, st = this.st, S = NESTS[st.nest.place], N = g.npcs.cats, c = N[st.mate], nm = c.name, name = st.name;
    await g.ui.fade(true, 'そっと、すを のぞくと……'); g.ui.hud(false);
    st.kids = this.makeKids(); st.kids.forEach((k, i) => (k.name = ['ちいさな こ', 'まんなかの こ', 'すえっこ'][i])); this.defineNest(); this.kidsSync();
    if (st.follower === st.mate) st.follower = null; if (c.mode === 'follow') c.mode = 'idle'; c.setAnchor('nestMate', true); c.pose = 'loaf'; c.t = 999;
    st.kids.forEach((k, i) => { const q = N['kid' + i]; q.setAnchor('nestKid' + i, true); q.pose = ['sit', 'loaf', 'sit'][i]; q.t = 999; });
    this.stage(S); await g.wait(0.8); await g.ui.fade(false); g.audio.meow(1.9, 0.5, 0.1);
    await this.say('', 'みー、みー、みー。\nふかふかの すの なかで、ちいさな いのちが みっつ、うごいていた。');
    await this.say(nm, `……${name}。みて。\nわたしたちの こ だよ。`.replace('わたしたち', c.def.sex === 'f' ? 'わたしたち' : 'ぼくたち'));
    const same = (st.sex || 'm') === (c.def.sex || 'm'); if (same) await this.say(nm, 'ゆうべ、ねこみやさまの すずが なったの。\nきっと、かみさまが つれて きて くれたんだね。');
    await this.say('', 'どの こも、どこか ふたりに にている。\nなまえを つけて あげよう。');
    const used = []; for (let i = 0; i < 3; i++) {
      const k = st.kids[i], q = N['kid' + i]; q.pose = 'sit'; this.closeUp(S, q); await g.wait(0.5); q.cat.play('meow', 0.6); g.audio.meow(1.75 + i * 0.12, 0.5, 0.11);
      const v = await this.ask(`${i + 1}ばんめの こ（${COATS[k.coat].name}・${SEXES[k.sex].name}）。なまえは？`, mix(KID_NAMES.filter((x) => !used.includes(x))).slice(0, 4).map((x) => ({ label: x, value: x })));
      used.push(v); k.name = v; q.name = q.def.name = v; q.key = [k.name, k.coat, k.face, KID_SIZE[0]].join(); q.pose = 'loaf'; g.audio.chime('spot');
    }
    this.stage(S); const [A, B, C] = used; g.player.cat.play('rub', 1); g.audio.purr(2);
    await this.say(nm, `${A}、${B}、${C}。\n……はじめまして。ここが、きみたちの まちだよ。`);
    await g.wait(0.5);
    await this.finale('family', [`ひとりぼっちで ついた この まちで、\n「ただいま」と いえる ばしょが できた。`, `${A}と、${B}と、${C}。\nちいさな あしおとが みっつ ふえて、\n${name}と ${nm}の まいにちは、すこし いそがしくなる。`]);
    this.unstage(); this.xp(30); st.hp = this.maxHp(); this.schedule(true); g.ui.hud(true); await g.ui.fade(false); g.ui.toast('こねこたちに はなしかけてみよう。すこしずつ おおきく なるよ', 'love');
  },
  async evKid(c) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, i = +c.id.slice(3), k = st.kids[i], age = this.kidAge(k); g.audio.meow(c.def.voice, 0.6, 0.12);
    for (;;) {
      const o = [{ label: 'はなす', value: 'talk' }, { label: 'なめて あげる', value: 'lick' }];
      if (age >= 2 && !f.kidsGrown) o.push({ label: 'かりを おしえる', sub: k.skill >= 3 ? 'もう じょうずに なった' : d['h_' + i] ? 'また あした' : `${'★'.repeat(k.skill)}${'☆'.repeat(3 - k.skill)}`, disabled: k.skill >= 3 || !!d['h_' + i], value: 'hunt' });
      if (age >= 1) o.push(st.walk ? { label: 'おさんぽを おしまいに する', value: 'home' } : { label: 'みんなで おさんぽに いく', value: 'walk' });
      this.heirOpts(i, o); o.push({ label: 'やめる', value: null });
      const v = await this.ask(`${c.name}　（${COATS[k.coat].name}・うまれて ${age}にち）`, o); if (!v) return;
      if (v === 'heir') { await this.evHeirTalk(c, i); return; }
      if (v === 'talk') await this.say(c.name, pick(f.heir && f.heirPick === i + 1 ? [`${st.name}、みてて！ きょうの みまわりも ばっちり！`, 'ボスって、いそがしいんだね。\n……でも、みんなが わらうと うれしい！', 'こまった ときは、また おしえてね。'] : f.kidsGrown ? [`${st.name}！ きょうも みまわり？ ぼくも いく！`, 'このまえ、ひとりで やねまで のぼれたよ！', 'おおきく なったら、たびに でるのも いいなあ。\n……でも、ちゃんと かえってくるよ。'] : age < 2 ? ['みー。', 'みー、みー。（おなか すいたの かな）', 'すぴー……', 'ぴゃー！'] : age < 5 ? ['みー！ あれ なに？ これ なに？', 'しっぽ、つかまえた！ ……じぶんの だった。', `${CAST[st.mate].name}がね、${st.name}の はなし してくれたよ！`, 'たかい ところ、のぼりたい！'] : ['ねえねえ、うみって しょっぱいの？', 'ぼうけん しに いこうよ！', 'きのう、ひとりで へいを あるけたよ！', `ぼくも ${st.name}みたいな ねこに なる！`]).replace(/ぼく/g, k.sex === 'f' ? 'わたし' : 'ぼく'));
      else if (v === 'lick') { g.player.cat.play('rub', 1); c.cat.play('rub', 1); g.audio.purr(1.6); await g.wait(1); await this.say('', `${c.name}は めを ほそめて、のどを ちいさく ならした。`); if (!d['l_' + i]) { d['l_' + i] = 1; this.xp(1); st.hp = Math.min(this.maxHp(), st.hp + 5); } }
      else if (v === 'hunt') await this.evHunt(c, k, i);
      else if (v === 'walk') { st.walk = true; st.kids.forEach((_, j) => { const q = g.npcs.cats['kid' + j]; if (q) { if (!q.active || q.dist > 8) this.kidBeside(q, j); else q.follow(true); } }); await this.say('こねこたち', 'わーい！ おさんぽ おさんぽ！'); g.ui.toast('こねこたちが うしろを ついてくる', 'love'); return; }
      else if (v === 'home') { st.walk = false; st.kids.forEach((_, j) => { const q = g.npcs.cats['kid' + j]; if (q) q.follow(false); }); await this.say('こねこたち', 'たのしかった！ また いこうね！'); return; }
    }
  },
  async evHunt(c, k, i) {
    const g = this.g, st = this.st, h = pick(HUNTS); st.daily['h_' + i] = 1;
    await this.say(c.name, 'かり！ おしえて おしえて！');
    const v = await this.ask(`${h.t}どう おしえる？`, mix(h.o.map((label, n) => ({ label, value: n + 1 }))));
    c.cat.play('wiggle', 0.6); await g.wait(0.6); c.cat.play('swipe', 0.4); g.audio.swipe(); await g.wait(0.4);
    if (v === 1) { k.skill++; await this.say('', h.ok); g.audio.chime('spot'); g.ui.toast(`${c.name}の かりの うで ${'★'.repeat(k.skill)}${'☆'.repeat(3 - k.skill)}`, 'good'); this.xp(3); if (k.skill >= 3) await this.say(c.name, 'できた！ ねえ、いまの みてた！？'); }
    else { await this.say('', 'ばたばたばた…… にげられて しまった。\nでも、とても たのしそうだ。'); this.xp(1); }
  },
  async evGrown() {
    const g = this.g, st = this.st, f = st.flags, N = g.npcs.cats, [a, b, c] = st.kids; f.kidsGrown = st.day; st.walk = false;
    for (let i = 0; i < 3; i++) { const q = N['kid' + i]; if (q.mode === 'follow') q.follow(false); }
    await this.say(a.name, `ねえ、${st.name}。ぼくたち、もう ひとりで かりが できるよ。`.replace('ぼく', a.sex === 'f' ? 'わたし' : 'ぼく'));
    await this.say(b.name, 'へいも やねも、ひとりで のぼれる！'); await this.say(c.name, 'だから…… じぶんの ばしょを、みつけに いくね。');
    await this.say('', 'いつの まにか、こねこたちは りっぱな せなかに なっていた。');
    await this.say('', `${a.name}は あきちへ。${b.name}は しおかぜの みなとへ。\n${c.name}は しょうてんがいで くらす ことに したようだ。`);
    await this.say('こねこたち', 'また あそぼうね！'); g.audio.chime('love'); this.xp(20); await g.ui.fade(true); this.schedule(true); await g.ui.fade(false); g.ui.toast('こねこたちは いちにんまえに なった！', 'love');
  },

  // ================= おみせと かんばんねこ =================
  talkShop(h) { return SHOPS[h.id] ? this.shop(h) : h.id === 'kacho' ? this.kacho(h) : null; },
  async shop(h) {
    const g = this.g, st = this.st, d = st.daily, S = SHOPS[h.id], id = h.id;
    if (!st.flags[id + 'Met']) { st.flags[id + 'Met'] = true; g.audio.human(h.def.voice); h.jiggle(); await this.say(h.name, S.hi); this.xp(3); }
    for (;;) {
      const v = await this.ask(`${h.name}　（${S.at}）`, [{ label: 'かんばんねこの おてつだい', sub: d['work_' + id] ? 'きょうは もう おわり' : st.work[S.key] ? '' : 'まだ したことが ない', disabled: !!d['work_' + id], value: 'work' }, { label: 'にゃーと ねだる', value: 'beg' }, { label: 'あしに すりすり する', value: 'rub' }, { label: 'はなれる', value: null }]);
      if (!v) return;
      if (v === 'work') { await this.work(id); return; }
      if (v === 'beg') { g.audio.meow(1, 0.9, 0.15, 'amae'); g.player.cat.play('meow', 0.6); await g.wait(0.5); if (d['beg_' + id]) await this.say(h.name, 'さっき あげた でしょう。また あしたね。'); else { d['beg_' + id] = 1; st.aff[id] = (st.aff[id] || 0) + 1; h.jiggle(); await this.say('', S.food); await this.eat(S.amt); } }
      else { await this.rub(h); await this.say(h.name, pick(S.rub)); if (!d['rub_' + id]) { d['rub_' + id] = 1; st.aff[id] = (st.aff[id] || 0) + 1; } }
    }
  },
  async work(id) {
    const g = this.g, st = this.st, S = SHOPS[id], h = g.npcs.people[id], pl = g.player, H = g.npcs.people, seat = g.town.points[S.seat[0]], V = (a) => new THREE.Vector3(...a);
    await this.say(h.name, st.work[S.key] ? 'きょうも おねがい できるかい？ たのもしいなあ。' : S.ask);
    st.daily['work_' + id] = 1; await g.ui.fade(true); const back = [pl.pos.x, pl.pos.y, pl.pos.z, pl.m.yaw];
    pl.lookAt = null; pl.m.place(seat.x, seat.y, seat.z, S.seat[1]); pl.pose = 'sit'; g.rig.cine = { pos: V(S.cam), look: V(S.look), fov: 52, rate: 2, snap: true };
    let ok = 0; const gs = mix(GUESTS.slice()).slice(0, 3);
    for (let i = 0; i < 3; i++) {
      const G = gs[i], q = H['guest' + GUESTS.indexOf(G)]; q.place(...S.guest); q.show(true); if (i) await g.wait(0.3); await g.ui.fade(false); g.audio.bell(); q.jiggle(1.2);
      await this.say('', `${i + 1}にんめの おきゃくさん。\n${G.who}だ。${G.hint}`);
      const o = [G.best, ...mix(Object.keys(ACTS).filter((k) => k !== G.best)).slice(0, 2)];
      const v = await this.ask('どうする？', mix(o.map((k) => ({ label: ACTS[k], value: k }))));
      pl.pose = v === 'still' ? 'loaf' : 'sit'; if (v === 'meow') { g.audio.meow(1, 0.8, 0.14); pl.cat.play('meow', 0.7); } else if (v === 'lap') { pl.cat.play('rub', 1); g.audio.purr(1.2); } else if (v === 'tail') pl.cat.play('wiggle', 0.7); await g.wait(0.8);
      if (v === G.best) { ok++; q.jiggle(2.4); q.wave = 1.4; g.audio.human(q.def.voice); await this.say(G.who, G.ok); } else await this.say('', `${G.who}は、ちょっと こまった かおで わらった。`);
      await g.ui.fade(true); q.show(false); pl.pose = 'sit';
    }
    g.rig.cine = null; pl.m.place(...back); pl.pose = 'stand'; g.rig.snap(pl); g.addHours(1.5); this.schedule(false); await g.ui.fade(false);
    if (ok >= 2) {
      const first = !st.work[S.key]; st.work[S.key] = (st.work[S.key] || 0) + 1; st.aff[id] = (st.aff[id] || 0) + 1; g.audio.chime('win'); h.jiggle(2);
      await this.say(h.name, ok === 3 ? 'すごい！ おきゃくさん、みんな えがおで かえっていったよ！' : 'たすかったよ。きみは りっぱな かんばんねこだ！'); this.give(S.gift, ok === 3 ? 2 : 1); this.xp(first ? 8 : 4);
      if (first) g.ui.toast(`かんばんねこの おてつだい（${this.nWork()}/4）`, 'love');
      if (this.nWork() >= 4 && !this.endings().star) await this.evStar();
    } else { await this.say(h.name, 'おつかれさま。きゃくしょうばいって、むずかしいよね。\nまた あした おねがいするよ。'); this.xp(2); }
  },
  async evStar() {
    const g = this.g, st = this.st, H = g.npcs.people, N = g.npcs.cats, pl = g.player, V = (x, y, z) => new THREE.Vector3(x, y, z), name = st.name;
    await g.ui.fade(true, 'つぎの ひ、しょうてんがいで……'); g.ui.hud(false); if (st.clock > 11) g.newDay(); st.clock = 11; this.schedule(true);
    const row = [['ten', -2.15, -0.95], ['hon', -1.42, -1.1], ['mas', -0.7, -1.2], ['ban', 0.02, -1.25], ['tome', 0.72, -1.15], ['gen', 1.46, -1.1], ['sora', 2.05, -0.75]];
    for (const [id, x, z] of row) { const h = H[id]; h.slot = 'photo'; h.path = null; h.place(x, 0.02, z, 0); h.show(true); } g.npcs.empty = true;
    pl.m.place(0, 0.02, 0.35, 0); pl.pose = 'sit'; const cats = [['mugi', -0.95, 0.15], ['hachi', 1.0, 0.1]].filter(([id]) => id !== st.follower && !(id === st.mate && this.mateBusy())); for (const [id, x, z] of cats) { const c = N[id]; if (c.mode === 'follow') c.mode = 'idle'; ANCHORS['ph_' + id] = { x, y: 0, z, yaw: 0, r: 0, poses: ['sit'] }; c.setAnchor('ph_' + id, true); c.t = 999; c.hold = true; }
    const far = 4.3 * Math.max(1, 1.3 / g.camera.aspect); g.npcs.all().filter((c) => c.mode === 'follow').forEach((c, i) => c.place([-0.42, 0.42, -0.3, 0.3][i % 4], 0.02, i > 1 ? 0.95 : 0.5, 0));
    g.rig.cine = { pos: V(0, 0.95, far), look: V(0, 0.68, -0.4), fov: 48, rate: 2, snap: true }; await g.wait(0.7); await g.ui.fade(false);
    await this.say('てんちょう', 'えー、では！ まちの かんばんねこ にんてい しきを\nはじめます！'); await this.say('マスター', `きみが すわると、どの みせも まんいん だよ。`); await this.say('マツさん', 'ポスターを つくる ことに したの。\nだから、みんなで しゃしんを とりましょ！');
    for (const [id] of row) H[id].jiggle(1); await this.say('ソラ', 'いくよー！ はい、に・ぼ・し！'); for (const [id] of row) H[id].wave = 2; g.audio.tone(2400, 0.05, { vol: 0.1 }); g.audio.noise(0.08, { f: 3000, vol: 0.12 }); await g.wait(0.35); this.photo();
    await this.say('', 'パシャッ！');
    await this.finale('star', [`つぎの ひから、まちの あちこちに\n${name}の ポスターが はられた。`, `「あの ねこに あいたくて」と、\nとおくの まちから でんしゃで くる ひとも いるらしい。\n\n……${name}は、きょうも あくびを ひとつ。`]);
    for (const [id] of row) H[id].slot = 'x'; g.npcs.empty = false; for (const [id] of cats) N[id].hold = false; g.rig.cine = null; pl.pose = 'stand'; this.propsSync(); this.schedule(true); g.rig.snap(pl); this.xp(30); this.give('fish', 3); g.ui.hud(true); await g.ui.fade(false); g.ui.toast('せんとうの いりぐちと ビルの ロビーに ポスターが はられた', 'love');
  },
  // いまの がめんを しゃしんに する
  photo() {
    const g = this.g; try { g.renderer.render(g.scene, g.camera); const W = g.canvas.width, Q = g.canvas.height, w = Math.min(W, (Q * 4) / 3), h = (w * 3) / 4, cv = document.createElement('canvas'); cv.width = 340; cv.height = 255; cv.getContext('2d').drawImage(g.canvas, (W - w * 0.8) / 2, (Q - h) / 2 + h * 0.16, w * 0.8, h * 0.8, 0, 0, 340, 255); this.st.photo = cv.toDataURL('image/jpeg', 0.8); } catch (e) { /* しゃしんが なくても すすめる */ }
  },

  // ================= たんけんか =================
  async evExplorer() {
    const g = this.g, st = this.st, V = (x, y, z) => new THREE.Vector3(x, y, z); await g.wait(1.2); await g.ui.fade(true, 'まちの すみずみまで'); g.ui.hud(false);
    g.rig.cine = { pos: V(-44, 30, 86), look: V(-4, 0, 22), fov: 52, snap: true }; await g.wait(0.4); g.rig.cine = { pos: V(34, 24, 74), look: V(0, 1, 2), fov: 52, rate: 0.22 }; await g.ui.fade(false);
    await this.say('', 'やねの うえ、はしの した、だれかの いえの てんじょううら。\nしらない みちは、もう ひとつも ない。');
    await this.say('', `ぜんぶの ばしょに、${st.name}だけの おもいでが ある。`); await g.wait(0.6);
    await this.finale('explorer', [`ちずには のっていない、ねこだけの ちず。\n${st.name}は それを、あたまの なかに もっている。`, 'あたらしい ねこが まちに きたら、\nこんどは じぶんが あんない する ばんだ。']);
    g.rig.cine = null; g.rig.snap(g.player); this.xp(30); this.give('matatabi', 3); g.ui.hud(true); await g.ui.fade(false);
  },

  // ================= なかの もの =================
  async lift(i) {
    const g = this.g, P = g.town.points.lift, nm = (q) => (q.n === 'R' ? 'おくじょう' : `${q.n}かい`), sub = { 1: 'ロビー', 2: 'じむしょ', 3: 'おんがくしつ', R: 'そらが ひろい' };
    const v = await this.ask('なんかいに いく？', [...P.map((q, k) => ({ label: nm(q), sub: sub[q.n], value: k + 1 })).filter((o) => o.value !== i + 1), { label: 'やめる', value: null }]); if (!v) return;
    g.audio.bell(); await g.ui.fade(true, 'ウィーン……'); const q = P[v - 1]; g.player.m.place(q.x, q.y, q.z, Math.PI); g.rig.snap(g.player);
    for (const c of g.npcs.all()) if (c.mode === 'follow') c.place(q.x - 0.4 + (c.rank || 0) * 0.3, q.y, q.z - 0.3, Math.PI);
    await g.wait(0.5); await g.ui.fade(false); g.audio.bell(); g.ui.toast(`${nm(q)}に ついた`);
  },
  note(i) { const s = [0, 2, 4, 5, 7, 9, 11][i % 7] + 12 * Math.floor(i / 7), f = 261.63 * Math.pow(2, s / 12), a = this.g.audio; a.tone(f, 0.9, { type: 'triangle', vol: 0.16, a: 0.004 }); a.tone(f * 2, 0.5, { vol: 0.04, a: 0.004 }); },
  async piano() {
    const g = this.g, st = this.st; const v = await this.ask('どう ひく？', [{ label: 'そっと ひく', value: [0, 2, 4, 7, 4, 2, 0] }, { label: 'たのしく ひく', value: [4, 4, 5, 7, 7, 5, 4, 2, 0] }, { label: 'おもいきり ふむ', value: [0, 1, 2, 9, 10, 3, 12] }, { label: 'やめる', value: null }]); if (!v) return;
    for (const n of v) { this.note(n); g.player.cat.play('swipe', 0.2); await g.wait(0.27); } await g.wait(0.4);
    await this.say('', v[1] === 1 ? 'じゃーん！\nとおくで だれかが びっくり する こえが した。' : 'ポロン、ポロン……\nけんばんを あるくと、おとが あしあとに なる。'); if (!st.daily.piano) { st.daily.piano = 1; this.xp(2); }
  },
  async massage() { const g = this.g, st = this.st, pl = g.player; pl.forcePose = 'loaf'; for (let i = 0; i < 4; i++) { g.audio.noise(0.3, { type: 'lowpass', f: 180, vol: 0.12 }); pl.cat.play('wiggle', 0.4); await g.wait(0.42); } pl.forcePose = null; await this.say('', 'ウィーン、ゴゴゴゴ……\nせなかが ふるえて、きもち いいような、くすぐったいような。'); if (!st.daily.massage) { st.daily.massage = 1; st.hp = this.maxHp(); g.ui.toast('きあいが まんたんに なった', 'good'); } },
  async keyboard() {
    const g = this.g, st = this.st, d = st.daily, h = g.npcs.people.kacho; for (let i = 0; i < 6; i++) { g.audio.noise(0.03, { f: 2600, q: 2, vol: 0.09 }); await g.wait(0.09); }
    await this.say('', pick(['かたかたかた。\nがめんに「ｍｍｍｍｍｎっっｊｋ」と でた。', 'ぽちっ。\nなにかが ものすごい はやさで いんさつ されている……', 'かたっ。\n「この メールを そうしん しました」と でた。']));
    if (h.active && !d.kb) { d.kb = 1; h.jiggle(2.4); h.wave = 1.2; g.audio.human(1); await this.say('かちょう', 'ああーっ！ だいじな しょるいが！\n……おや？ この ぶんしょう、わたしのより いいな。'); st.aff.kacho = (st.aff.kacho || 0) + 1; this.xp(3); }
  },
  async kacho(h) {
    const g = this.g, st = this.st, d = st.daily; if (!st.flags.kachoMet) { st.flags.kachoMet = true; g.audio.human(1); h.jiggle(); await this.say('かちょう', 'む。ねこの てを かりたいと いった のは わたしだが……\nほんとうに くるとは。'); this.xp(3); }
    for (;;) {
      const v = await this.ask('かちょう', [{ label: 'あしに すりすり する', value: 'rub' }, { label: 'かたを もむ', sub: 'つくえの うえから ふみふみ', value: 'momi' }, { label: 'はなれる', value: null }]); if (!v) return;
      if (v === 'rub') { await this.rub(h); await this.say('かちょう', pick(['ス、スーツに けが…… まあ いいか。', 'しごと ちゅう だぞ。……もう すこし だけ なら。'])); }
      else { g.player.cat.play('wiggle', 0.8); g.audio.purr(1.4); await g.wait(1); h.jiggle(1.6); if (d.momi) await this.say('かちょう', 'もう じゅうぶん だ。かたが かるい！'); else { d.momi = 1; st.aff.kacho = (st.aff.kacho || 0) + 1; await this.say('かちょう', 'おお…… そこ、そこだ……。\nこれは ほんの きもちだ。うけとりたまえ。'); this.give('fish'); } }
    }
  },
  async album() { const st = this.st; await this.say('', 'ほこりを かぶった アルバムだ。\nわかい トメさんが、ちいさな みけねこを だいている。'); await this.say('', 'うらに「ミケ、はじめて きた ひ」と かいてある。\n……ミケばあ にも、こねこの ころが あったんだ。'); if (!st.flags.album) { st.flags.album = true; this.addRel('mikeba', 15); st.aff.tome++; this.xp(4); } },
  async oldBook() { const st = this.st; await this.say('', '『まちの ねこ ものがたり』と かいてある。'); await this.say('', '「むかし、この まちを あらしから すくった ねこが いた。\n　その ねこが ねむる おかに、じんじゃが たてられた。\n　いまも まちは、ねこたちの ものである」'); if (!st.flags.oldBook) { st.flags.oldBook = true; this.addRel('yuki', 12); this.xp(4); this.g.ui.toast('まちの ひみつを ひとつ しった', 'good'); } },
  async superFish() {
    const g = this.g, st = this.st, d = st.daily, h = g.npcs.people.ten; if (d.superFish) { await this.say('', 'きょうは もう やめて おこう……'); return; }
    await this.say('', 'パックに はいった おさしみが、ずらりと ならんでいる。'); const v = await this.ask('どうする？', [{ label: 'ひとつ くわえて にげる', value: 1 }, { label: 'におい だけに する', value: 0 }]); if (!v) return; d.superFish = 1;
    if (!h.active || Math.random() < (g.player.sneak ? 0.75 : 0.35)) { g.audio.swipe(); await this.say('', 'さっと くわえて、たなの かげへ。\nだれにも きづかれなかった！'); this.give('fish'); } else { h.wave = 1.6; h.jiggle(2.2); g.audio.human(0); await this.say('てんちょう', 'あっ、あー！ おきゃくさま！\nいえ、ねこさま！ こまりますー！'); await this.say('', 'あわてて もとに もどした。'); }
  },
  async evBath(t) {
    const g = this.g, st = this.st, pl = g.player; g.audio.splash(); pl.cat.play('hit', 0.5); await g.wait(0.35); await g.ui.fade(true);
    pl.m.place(24.9, 0.02, -10.4, 0); g.rig.snap(pl); await g.wait(0.3); await g.ui.fade(false);
    await this.say('', 'じゃぼーん！\nあったかい…… けど、ぬれるのは やっぱり いやだ！'); if (!st.daily.bath) { st.daily.bath = 1; st.hp = Math.min(this.maxHp(), st.hp + 12); g.ui.toast('からだが ぽかぽかに なった', 'good'); }
  },
};
export { SHOPS, NESTS };
