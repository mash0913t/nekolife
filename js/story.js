// ものがたりと できごと、ねこや にんげんとの やりとり
import { CAST, ANCHORS } from './npc.js';
import { statsFor, SKY } from './battle.js';
import { clamp, pick } from './util.js';
import { PortStory, LINES2, TALK2 } from './story2.js';
import { RouteStory, PEOPLE3, KINGS } from './story3.js';
import { TripStory, LINES4, TALK4, PEOPLE4, CITY_CATS } from './story4.js';
import { CityLife, LINES5, TALK5, PEOPLE5 } from './story5.js';
import { HomeLife, PEOPLE6 } from './story6.js';
import { MorningRain, LINES7, TALK7, PEOPLE7 } from './story7.js';
import { IslandLife, LINES8, TALK8, PEOPLE8 } from './story8.js';
import { Outskirts, LINES9, TALK9, PEOPLE9 } from './story9.js';
import { WestHill, LINES10, TALK10, PEOPLE10 } from './story10.js';
import { CityEast, LINES11, TALK11, PEOPLE11 } from './story11.js';
import { SkyCats, LINES12, TALK12 } from './story12.js';
import { LegendMike } from './story13.js';
import { MiniGames } from './minigame.js';
import { LINES_N, TALK_N, PEOPLE_N } from './cast2.js';
import { Away } from './away.js';
import { Kingdom } from './story14.js';
import { Builder } from './build.js';
import { Arena } from './story15.js';
import { SnowLife } from './story16.js';
import { SkyLand } from './story17.js';
import { WingFolk } from './story18.js';
export { CITY_CATS };

export const ITEMS = { fish: 'さかな', teaser: 'ねこじゃらし', matatabi: 'またたび', kai: 'さくらがい' };
export const CAT_LIST = ['mugi', 'saba', 'yuki', 'luna', 'hachi', 'mikeba', 'chibi', 'gonzo', 'nagi', 'maru', 'mame', 'ryu'];
export const PEOPLE_LIST = [['tome', 'トメさん', 'tomeMet'], ['sora', 'ソラ', 'soraMet'], ['gen', 'ゲンさん', 'genMet'], ['eki', 'えきちょうさん', 'ekiMet'], ['hama', 'ハマさん', 'hamaMet'], ...PEOPLE3, ...PEOPLE4, ...PEOPLE5, ...PEOPLE6, ...PEOPLE7, ...PEOPLE8, ...PEOPLE9, ...PEOPLE10, ...PEOPLE11, ...PEOPLE_N];
export const COLLAR = { tome: '#c8323c', sora: '#e0b020' };
const FRIENDS = ['mugi', 'saba', 'yuki', 'luna', 'hachi', 'mikeba', 'chibi'];

const LINES = {
  ...LINES2, ...LINES4, ...LINES5, ...LINES7, ...LINES8, ...LINES9, ...LINES10, ...LINES11, ...LINES12, ...LINES_N,
  mugi: { win: 'うわー、まけた！ やっぱり つよいなあ。', lose: 'へへ、きょうは ぼくの かち！', love: 'えへへ…… ぼくも、ずっと いっしょが いいな！', gift: 'わあ、ありがとう！' },
  saba: { win: 'ちっ…… また うでを あげたな。', lose: 'まだまだ だな。でなおして きな。', love: '……ふん。おまえとなら、わるく ねえ。', gift: 'べ、べつに うれしく なんか…… もらっとく。' },
  yuki: { win: 'まけたわ。あなた、とても つよいのね。', lose: 'ごめんなさい。けがは ない？', love: 'うれしい……。わたしも、あなたの そばに いたいの。', gift: 'まあ、すてき。ありがとう。' },
  luna: { win: '……みごと。つきも みていたわ。', lose: '……まだ つきは みちていない みたいね。', love: '……つきが きれいな よるに、また いって。\n……うそ。いまで いい。', gift: '……いいの？ ありがとう。' },
  hachi: { win: 'うう…… かいねこ だからって なめるなよ！ つぎは かつ！', lose: 'どうだ！ まいにち カリカリ たべてるからね！', love: 'ぼ、ぼくで いいの？ ……うん！ いっしょに いよう！', gift: 'おっ、わかってるじゃん！' },
  mikeba: { win: 'ふぉふぉ、わかいもんには かなわんのう。', lose: 'ふぉふぉ、まだまだ わしも やれるわい。', gift: 'おお、すまんのう。' },
  chibi: { gift: 'みー！ ありがと！' },
  gonzo: { win: 'ぐぬぬ…… やっぱり つよいな、おまえ。', lose: 'ガハハ！ まだまだ だな！', gift: 'お、おう。わるいな。' },
};
// はなしかけた ときの ことば。さいしょの ひとつが だいじな はなし
const TALK = {
  ...TALK2, ...TALK4, ...TALK5, ...TALK7, ...TALK8, ...TALK9, ...TALK10, ...TALK11, ...TALK12, ...TALK_N,
  mugi: (f) => [
    f.bossWon ? 'あきちが ぶじで ほんとに よかった。\nきみは この まちの ヒーローだよ！' : f.assembly ? 'ゴンゾウは つよいよ…… でも きみなら きっと かてる。\nみんなと なかよく しておくと、おうえんして くれるよ。' : 'よるに なったら あきちに おいでよ。\nねこの しゅうかいが あるんだ。',
    'さかなやの ゲンさんは、にゃーって ねだると\nいちにちに いっかい さかなを くれるよ。',
    'じんじゃの ごしんぼくは、えだを つたって\nてっぺんまで のぼれるんだって。',
    'しのびあしで あるくと、にんげんに きづかれにくいよ。',
    'やねや きの てっぺんに だけ いる ねこが いるんだって。\nけんかに かつと、ひっさつわざを おしえて くれるらしいよ。',
  ],
  saba: (f) => [
    f.bossWon ? 'ゴンゾウを たおすとはな。……みなおしたぜ。' : f.assembly ? 'ゴンゾウの やろう…… おれが もっと つよければな。\nたのむぜ、しんいり。' : f.sabaWon ? 'この うらろじは すきに とおりな。\nおまえは もう なかまだ。' : 'ここは おれの なわばりだ。とおりたきゃ おれに かちな。',
    'さかなやの うらは あなばだ。\nこぼれた さかなが おちてる ことが ある。',
    'つよく なりたきゃ、よるの のらと けんかして きな。',
  ],
  yuki: (f) => [
    f.bossWon ? 'あきちを まもって くれて ありがとう。\nかみさまも きっと よろこんで いるわ。' : 'ねこみや じんじゃは、むかしから\nねこを まもって くれる ところなの。',
    'ごしんぼくの ねもとには、ときどき またたびが おちているの。\nわたし、あれが だいすき。',
    'おそなえものを たべると、ばちが あたるわよ。……たぶんね。',
  ],
  luna: () => [
    '……ここの おくじょうは、つきが いちばん ちかいの。',
    '……よるは おくじょうに いるわ。\nかいだんを のぼって、てすりから とびのれば こられる。',
    '……ねこじゃらしの ゆれるのを みると、\nつい むちゅうに なって しまうの。ないしょよ。',
  ],
  hachi: (f, st) => [
    st.home === 'sora' ? 'きょうから きょうだい だね！\nごはんは はんぶんこ だからな！' : 'ぼくは ハチ。ソラの いえの ねこ だぞ。\nこの くびわ、かっこいい だろ？',
    'ソラは ひるまは こうえんで あそんでるよ。\nいっしょに あそぶと、すごく よろこぶんだ。',
    'いえの ごはんは おいしいけど、\nたまには そとの さかなも たべてみたいなあ。',
  ],
  mikeba: (f) => [
    f.sp_mikeba ? 'ふぉふぉ。おまえさんが おれば、この まちは あんしんじゃ。' : f.bossWon ? 'まちに へいわが もどったのう。ふぉふぉ。' : f.assembly ? 'ゴンゾウは つぎの よるから あきちに いすわる つもりじゃ。\nしっかり ちからを つけて おくんじゃよ。' : 'よるに なったら あきちで しゅうかいじゃ。\nおまえさんも かおを だしなされ。',
    'トメさんは やさしい おひとじゃ。\nえんがわで すりすり して おやり。',
    'ねこは じゆうな いきもの。\nのらも かいねこも、どちらも りっぱな いきかたじゃ。',
  ],
  chibi: () => ['みー！ あそぼ あそぼ！', 'すべりだいの てっぺん、たかくて すごいんだよ！', 'ミケばあの おなか、ふかふかで あったかいんだよ！'],
  gonzo: () => ['おれさまは やくそくは まもる。\nあきちには もう てを ださねえ。', 'となりまちにも つよい やつは いる。\nいつか つれてって やるよ。', 'さかなは あたまから くう。それが おとこだ。'],
};

export class Story {
  constructor(g) {
    this.g = g; this.busy = false; this.zone = ''; this.zoneT = 0; this.schedT = 0; this.warnT = 30; this.noraCd = 25; this.spotT = 0;
    const P = g.town.points;
    this.objs = [
      { p: P.strayNest, r: 0.95, label: 'みかんばこで ねる', fn: () => this.sleep('みかんばこ') },
      { p: P.tomeBed, r: 0.8, label: 'ざぶとんで ねる', fn: () => this.sleep('ざぶとん') },
      { p: P.soraBed, r: 0.9, label: 'ねどこで ねる', show: () => this.st.home === 'sora', fn: () => this.sleep('ねどこ') },
      { p: P.soraIn2, r: 0.8, label: 'ねどこで ねる', show: () => this.st.home === 'sora', fn: () => this.sleep('ねどこ') },
      { p: P.tomeBowl, r: 0.75, label: 'おさらを しらべる', fn: () => this.tomeBowl() },
      { p: P.soraBowl, r: 0.75, label: 'おさらを しらべる', fn: () => this.soraBowl() },
      { p: P.offering, r: 1.1, label: 'おそなえを しらべる', fn: () => this.offering() },
      { p: { x: -10.5, y: 0.79, z: -3.6 }, r: 1.5, dy: 0.4, first: true, label: 'さかなを ねらう', fn: () => this.stealFish() },
      { p: { x: 21, y: 0, z: 38.6 }, r: 1.3, label: 'くさむらを しらべる', fn: () => this.gather('lot') },
      { p: { x: -39, y: 0, z: 31 }, r: 1.3, label: 'くさむらを しらべる', fn: () => this.gather('park') },
      { p: { x: -26, y: 0, z: -25.4 }, r: 1.5, label: 'ねもとを しらべる', fn: () => this.gather('tree') },
      { p: { x: P.pond.x, y: 0, z: P.pond.z }, r: 3.0, label: 'いけの さかなを ねらう', fn: () => this.pond() },
      ...this.portObjs(), ...this.routeObjs(), ...this.objs4(),
    ];
    this.nSpots = g.town.spots.length;
  }
  get st() { return this.g.state; }
  get night() { const c = this.st.clock; return c >= 19 || c < 4.5; }
  // なんにちめの よるか（よなかの 0じを すぎても、あさまでは おなじ よる）
  get nightNo() { const st = this.st; return st.clock < 4.5 ? st.day - 1 : st.day; }
  say(who, text) { return this.g.ui.say(who, text); }
  ask(title, opts) { return this.g.ui.choose(title, opts, { cancel: null }); }
  hearts(id) { return Math.min(5, Math.floor((this.st.rel[id] || 0) / 20)); }
  heartText(id) { const h = this.hearts(id); return '♥'.repeat(h) + '♡'.repeat(5 - h); }
  addRel(id, n) {
    const st = this.st, b = this.hearts(id); st.rel[id] = clamp((st.rel[id] || 0) + n, 0, 100);
    if (this.hearts(id) > b) { this.g.ui.toast(`${CAST[id].name}と なかよく なった！ ${this.heartText(id)}`, 'love'); this.g.audio.chime('spot'); }
  }
  xp(n) { for (const l of this.g.gainXp(n)) { this.g.ui.toast(l, 'good'); this.g.audio.chime('up'); } }
  give(item, n = 1) { const it = this.st.items; it[item] = Math.min(5, (it[item] || 0) + n); this.g.ui.toast(`${ITEMS[item]}を てにいれた`, 'good'); }
  maxHp() { return statsFor(this.st.lv).maxHp; }

  goals() {
    const st = this.st, f = st.flags, n = Object.keys(st.spots).length;
    const main = [
      ['ムギに はなしかける', f.metMugi],
      ['たかい ところに のぼってみる', f.climbed],
      ['なにか たべる（しょうてんがいの さかなや など）', f.ate],
      ['にしの うらろじで サバに あう', f.sabaMet],
      ['サバに けんかで かつ', f.sabaWon],
      ['トメさんの えんがわを たずねる', f.tomeMet],
      ['よるに あきちの しゅうかいに でる', f.assembly],
      [f.assembly && this.nightNo <= f.assembly ? 'つぎの よる、あきちで ゴンゾウに かつ' : 'よるの あきちで ゴンゾウに かつ', f.bossWon],
      ['どう いきるかを きめる（ミケばあに そうだん）', !!st.home],
    ];
    const opt = [];
    if (f.mameFound) opt.push(['あめの ひの こねこ マメに おうちを みつける', !!f.mameHome]);
    if (f.chibiLost) opt.push(['まいごの チビを ミケばあに とどける', f.chibiHome]);
    opt.push(...this.routeOpt());
    opt.push([`おきにいりの ばしょを みつける（${n}/${this.nSpots}）`, n >= this.nSpots]);
    return { main, port: this.portGoals(), boss: this.bossGoals(), family: this.familyGoals(), ...this.goals4(), opt };
  }
  currentGoal() { const G = this.goals(), st = this.st, on = [...(st.flags.kohakuMet && st.flags.fueDone ? G.lost : []), ...(st.flags.heirPick ? G.heir : []), ...(st.nest && !st.flags.kidsGrown ? G.family : []), ...(st.flags.bossRoute ? G.boss : [])], m = [...(this.g.cityOn && !(st.flags.kohakuMet && G.lost.some((x) => !x[1])) ? G.trip : []), ...(this.g.cityOn ? G.lost : []), ...G.main, ...on, ...G.port, ...G.boss, ...G.trip, ...G.lost, ...G.family, ...G.heir, ...G.friends, ...G.opt].find((x) => !x[1]); return m ? m[0] : 'きままに まちで くらす'; }

  // air：とんで いる ときに はじまる おはなし（おわるまで、そのばに うかんで まつ）
  async run(fn, air) {
    if (this.busy) return;
    const g = this.g; this.busy = true; this.inAir = !!air; g.player.lock = true; g.ui.prompt(null);
    try { await fn(); } catch (e) { console.error(e); this.recover(); }
    g.player.lock = false; g.player.lookAt = null; this.regroup(); this.busy = false; g.save();
  }
  // けんかや できごとで はなれた なかまを、また ついてこさせる
  regroup() {
    const st = this.st, N = this.g.npcs.cats;
    const back = (c) => { if (c && !(c.active && c.mode === 'follow' && !c.hold)) { c.hold = false; c.forcePose = null; c.follow(true); } };
    if (st.follower) back(N[st.follower]);
    if (st.walk) st.kids.forEach((_, i) => back(N['kid' + i]));
  }
  // できごとの とちゅうで エラーが でても、そうさ できる じょうたいに もどす
  recover() {
    const g = this.g, pl = g.player, L = g.live, ride = L.ride || L.sail;
    if (L.ride) L.rideEnd(L.ride.fo); if (L.sail) L.sailEnd(L.sail.h, L.sail.fo);
    if (ride) pl.m.place(...this.st.pos);
    g.mode = 'play'; g.battle.active = false; g.audio.music(null); g.rig.cine = null; g.npcs.empty = false;
    pl.m.frozen = false; pl.pose = 'stand'; pl.forcePose = null; pl.tail = undefined; pl.yOff = 0;
    for (const c of g.npcs.all()) { c.hold = false; c.forcePose = null; c.lookAt = null; c.tail = undefined; c.yOff = 0; }
    for (const h of [...Object.values(g.npcs.people), ...g.npcs.walkers]) { h.hold = false; h.lookAt = null; }
    g.rig.snap(pl); g.ui.battleShow(false); g.ui.slashOff(); g.ui.hud(true); g.ui.fade(false);
  }

  // E で できること
  target() {
    const g = this.g, p = g.player.pos;
    const near = (o) => (!o.show || o.show()) && Math.hypot(o.p.x - p.x, o.p.z - p.z) < o.r && Math.abs((o.p.y || 0) - p.y) < (o.dy || 0.9);
    // あとから つくる ばしょ（ぶとうじま・ゆきやま・くもの くに・おうこく）の ぶんは、いる ところで かわるので まいかい きく
    const objs = [...this.objs, ...this.objsN()];
    for (const o of objs) if (o.first && near(o)) return o;
    const n = g.npcs.nearest(p, 1.5);
    // ものの ほうが ちかければ、そちらを さきに（まだ わざを おそわっていない たかい ところの ねこは、ねこが さき）
    if (n && !(n.obj.def && n.obj.def.sky && !this.st.flags['sp_' + n.obj.id])) for (const o of objs) if (near(o) && Math.hypot(o.p.x - p.x, o.p.z - p.z) < n.d) return o;
    if (n) return { label: n.kind === 'cat' ? `${n.name}に はなしかける` : `${n.name}に ちかよる`, fn: () => (n.kind === 'cat' ? this.talkCat(n.obj) : this.talkHuman(n.obj)) };
    for (const o of objs) if (near(o)) return o;
    return null;
  }

  // ---- ねこや ひとの いばしょ ----
  schedule(force) {
    const g = this.g, st = this.st, f = st.flags, c = st.clock, night = this.night, N = g.npcs.cats, pp = g.player.pos;
    const gather = night && f.assembly && !f.bossWon;
    const want = {
      mugi: !f.metMugi ? 'mugiStart' : night ? 'mugiLot' : 'mugiDay',
      saba: gather ? 'sabaLot' : 'sabaAlley', yuki: gather ? 'yukiLot' : 'yukiShrine',
      luna: gather ? 'lunaLot' : night ? 'lunaRoof' : 'lunaDay', hachi: night ? 'hachiBed' : 'hachiYard',
      mikeba: night ? 'mikeLot' : c < 13 ? 'mikeEngawa' : 'mikeLotDay',
      chibi: f.chibiLost && !f.chibiFound ? 'chibiSlide' : night ? 'chibiLot' : 'chibiPark',
      gonzo: f.bossWon ? 'gonzoAlley' : f.assembly && night && this.nightNo > f.assembly ? 'gonzoLot' : '',
      nora1: night && !gather ? 'nora1' : '', nora2: night ? 'nora2' : '', nora3: night ? 'nora3' : '',
    };
    this.kidsSync(); this.portWant(want, night); this.routeWant(want, night); this.want4(want, night);
    for (const id in want) {
      const cat = N[id], key = want[id]; if (!cat) continue;
      if (id === st.follower || cat.anchorKey === key) continue;
      if (!force) {
        if (cat.active && cat.dist < 20) continue;
        if (key) { const a = ANCHORS[key]; if (Math.hypot(a.x - pp.x, a.z - pp.z) < (KINGS.includes(id) && !cat.active ? 5 : 15)) continue; }
      }
      cat.setAnchor(key);
    }
    const H = g.npcs.people, P = g.town.points;
    const ph = (id, slot, fn) => { const h = H[id]; if (h.slot === slot) return; if (!force && h.active && h.dist < 18) return; h.slot = slot; if (!slot) h.show(false); else { fn(h); h.show(true); } };
    ph('tome', c >= 7.5 && c < 17.5 ? 'seat' : this.taisoTime(c) ? 'taiso' : '', (h) => h.slot === 'taiso' ? h.place(-28.4, 0.02, 25.4, Math.PI) : h.place(P.tomeSeat.x, P.tomeSeat.y, P.tomeSeat.z, P.tomeSeat.yaw, true));
    ph('gen', c >= 6.5 && c < 18.5 ? 'shop' : '', (h) => h.place(P.gen.x, P.gen.y, P.gen.z, P.gen.yaw));
    ph('sora', c >= 9 && c < 16.5 ? 'park' : c >= 16.5 && c < 19.5 ? 'yard' : '', (h) => {
      if (h.slot === 'park') { h.path = [[-25.2, 31.4, 4], [-21.5, 28.4, 3], [-28.6, 27.2, 5]]; h.pi = 0; h.walkSpeed = 0.8; h.place(-25.2, 0.02, 31.4, 0); }
      else { h.path = null; h.place(12.6, 0.02, -18.4, 0); }
    });
    this.portPeople(ph, c); this.routePeople(ph, c); this.people4(ph, c);
  }

  // ---- まいフレームの みはり ----
  update(dt) {
    const g = this.g, st = this.st, pl = g.player, p = pl.pos, f = st.flags;
    if (this.busy || g.mode !== 'play') return;
    this.schedT -= dt; if (this.schedT <= 0) { this.schedT = 1.5; this.schedule(false); }
    this.zoneT -= dt;
    let z = null; for (const zn of g.town.zones) if (p.x >= zn.x0 && p.x < zn.x1 && p.z >= zn.z0 && p.z < zn.z1 && (zn.y0 === undefined || (p.y >= zn.y0 && p.y < zn.y1))) { z = zn; break; }
    if (z && z.id !== this.zone && this.zoneT <= 0) { this.zone = z.id; this.zoneT = 4; g.ui.place(z.name); }
    const grounded = pl.m.grounded;
    if (this.newUpdate(dt)) return;
    if (this.portUpdate(dt) || this.routeUpdate(dt) || this.update4(dt)) return;
    if (!f.climbed && grounded && p.y > 0.9) { f.climbed = true; g.ui.toast('たかい ところは きもちが いい！', 'good'); this.xp(2); }
    // おきにいりの ばしょ
    this.spotT -= dt;
    if (this.spotT <= 0 && grounded) {
      this.spotT = 0.3;
      for (const s of g.town.spots) {
        if (st.spots[s.id] || Math.hypot(s.x - p.x, s.z - p.z) > s.r) continue;
        const ok = s.under ? p.y < 0.2 && g.town.col.ceiling(p.x, p.z, p.y + 0.1) - p.y < 1.3 : s.id === 'under' ? p.y < 0.2 && g.town.col.ceiling(p.x, p.z, p.y + 0.1) - p.y < 0.6 : s.y > 2.5 && !s.fl ? p.y > s.y - 1.4 && p.y < s.y + 0.8 : Math.abs(p.y - s.y) < 0.25;
        if (!ok) continue;
        st.spots[s.id] = 1; const n = Object.keys(st.spots).length;
        g.ui.toast(`おきにいりの ばしょ：${s.name}（${n}/${this.nSpots}）`, 'good'); g.audio.chime('spot'); this.xp(3);
        if (s.id === 'sacred' || s.id === 'shrineroof') this.give('matatabi');
      }
      if (Object.keys(st.spots).length >= this.nSpots && !this.endings().explorer) { this.run(() => this.evExplorer()); return; }
    }
    if (st.hunger < 15) { this.warnT -= dt; if (this.warnT <= 0) { this.warnT = 50; g.ui.toast('おなかが ぺこぺこだ…… なにか たべよう', 'bad'); } }
    // よるの しゅうかい
    if (this.night && f.metMugi && !f.assembly && this.zone === 'lot' && grounded && p.x > 5) { this.run(() => this.evAssembly()); return; }
    // まいごの チビを とどける
    const N = g.npcs.cats;
    if (st.follower === 'chibi' && f.chibiFound && !f.chibiHome && N.mikeba.active && N.mikeba.dist < 3) { this.run(() => this.evChibiHome()); return; }
    // カップルで つきを みる
    if (st.mate && st.follower === st.mate && !f.moon && this.night && grounded && p.y > 2.8 && N[st.mate].dist < 2.5 && N[st.mate].m.grounded) { this.run(() => this.evMoon()); return; }
    // のらねこに からまれる
    this.noraCd -= dt;
    if (this.noraCd <= 0 && grounded) {
      for (const id of ['nora1', 'nora2', 'nora3']) {
        const c = N[id]; if (!c.active || c.dist > 2.0 || st.daily['n_' + id]) continue;
        if (st.boss) { this.noraCd = 20; st.daily['n_' + id] = 1; c.face(p.x, p.z); c.cat.play('meow', 0.6); g.audio.meow(c.def.voice, 0.7, 0.12); g.ui.toast(`${c.name}「${f.heir ? 'せんだい' : 'ボス'}、おつかれさまです！」`); return; }
        this.noraCd = 40; st.daily['n_' + id] = 1; this.run(() => this.evNora(c)); return;
      }
    }
  }

  faceEach(c) {
    const pl = this.g.player; pl.m.yaw = Math.atan2(c.pos.x - pl.pos.x, c.pos.z - pl.pos.z); pl.lookAt = { x: c.pos.x, z: c.pos.z, y: c.pos.y + 0.25 };
    if (c.face) { if (c.pose === 'sleep') c.pose = 'sit'; if (c.mode === 'walk') c.mode = 'idle'; c.t = Math.max(c.t, 8); if (c.pose === 'stand' || c.mode === 'follow') c.face(pl.pos.x, pl.pos.z); }
  }

  // ================= ねこ との やりとり =================
  async talkCat(c) {
    const g = this.g, st = this.st, f = st.flags, id = c.id, d = c.def, name = st.name;
    this.faceEach(c);
    if (id === 'mugi' && !f.metMugi) return this.evMugi(c);
    if (id === 'saba' && !f.sabaMet) return this.evSaba(c);
    if (id === 'gonzo' && !f.bossWon) return this.evGonzo(c);
    if (id === 'chibi' && f.chibiLost && !f.chibiFound) return this.evChibiFound(c);
    if (d.stray) return this.evNora(c);
    const special = this.talk4(c) || this.portTalk(c) || this.routeTalk(c); if (special) return special;
    if (id === 'mikeba' && f.bossWon && !f.lifeAsked) return this.evLife();
    if (id === 'mikeba' && st.day >= 2 && !f.chibiLost && st.follower !== 'chibi' && !this.night) return this.evChibiLost();
    g.audio.meow(d.voice, 0.8, 0.13);
    for (;;) {
      const h = this.hearts(id), it = st.items, o = [{ label: 'はなす', value: 'talk' }, { label: 'はなを くっつける', sub: 'ねこの あいさつ', value: 'greet' }];
      if (h >= 1) o.push({ label: 'いっしょに あそぶ', value: 'play', disabled: !!st.daily['p_' + id], sub: st.daily['p_' + id] ? 'きょうは もう あそんだ' : '' });
      if (Object.keys(ITEMS).some((k) => it[k] > 0)) o.push({ label: 'おくりものを する', value: 'gift' });
      if ((h >= 2 || st.mate === id || (id === 'chibi' && f.chibiFound && !f.chibiHome)) && !d.sky && !(st.mate === id && this.mateBusy())) o.push({ label: st.follower === id ? 'ここで わかれる' : 'ついてきて', value: 'follow' });
      if (d.romance && h >= 5 && !st.mate) o.push({ label: 'カップルに なる', value: 'love' });
      if (st.mate === id && f.moon && !st.nest) o.push({ label: 'すを つくる', sub: 'ふたりの かえる ばしょ', value: 'nest' });
      if (id === 'mikeba' && f.bossWon) o.push({ label: 'いきかたを そうだんする', value: 'life' });
      if (id !== 'chibi' && id !== 'mame' && id !== 'kohaku' && (id !== 'mikeba' || st.boss)) o.push({ label: 'けんかを うる', value: 'fight' });
      o.push({ label: 'やめる', value: null });
      const v = await this.ask(`${c.name}　${this.heartText(id)}`, o);
      if (!v) break;
      if (v === 'talk') {
        const ls = TALK[id](f, st), k = 't_' + id;
        const line = st.daily[k] ? pick(ls) : ls[0]; st.daily[k] = 1;
        await this.say(c.name, line);
        if (!st.daily['tr_' + id]) { st.daily['tr_' + id] = 1; this.addRel(id, 2); }
      } else if (v === 'greet') {
        g.player.cat.play('rub', 0.9); c.cat.play('rub', 0.9); g.audio.meow(d.voice, 0.6, 0.12, 'kuru'); await g.wait(0.9);
        const first = !st.daily['g_' + id]; st.daily['g_' + id] = 1;
        await this.say('', h < 2 ? `${c.name}は すこし みを ひいた。\n……でも、そっと はなを よせて くれた。` : 'はなと はなが、ちょん、と ふれた。');
        this.addRel(id, first ? 6 : 1);
      } else if (v === 'play') {
        st.daily['p_' + id] = 1; c.cat.play('wiggle', 0.6); g.player.cat.play('wiggle', 0.6); await g.wait(0.6);
        c.cat.play('swipe', 0.4); g.player.cat.play('swipe', 0.4); g.audio.meow(d.voice, 0.5, 0.1, 'nya2'); await g.wait(0.5);
        await this.say('', `${c.name}と じゃれあって あそんだ。\nしっぽが ぴんと たっている。`);
        this.addRel(id, 8); st.hunger = Math.max(0, st.hunger - 3);
      } else if (v === 'gift') {
        const io = Object.keys(ITEMS).filter((k) => it[k] > 0).map((k) => ({ label: `${ITEMS[k]}（${it[k]}こ）`, value: k }));
        io.push({ label: 'やめる', value: null });
        const k = await this.ask('なにを あげる？', io);
        if (k) {
          it[k]--; const fav = d.like === k; g.audio.meow(d.voice, 0.7, 0.13, fav ? 'kurunya' : null); c.cat.play('meow', 0.6);
          await this.say('', fav ? `${c.name}は めを かがやかせた！\n${ITEMS[k]}は だいこうぶつ らしい。` : `${c.name}は ${ITEMS[k]}を うれしそうに うけとった。`);
          await this.say(c.name, (LINES[id] || {}).gift || 'にゃ。');
          this.addRel(id, fav ? 20 : 10);
        }
      } else if (v === 'follow') {
        if (st.follower === id) { st.follower = null; c.follow(false); await this.say(c.name, id === 'chibi' || id === 'mame' ? 'みー、またね！' : 'じゃあ、また。'); break; }
        if (st.follower) g.npcs.cats[st.follower].follow(false);
        st.follower = id; c.follow(true); await this.say(c.name, id === 'chibi' || id === 'mame' ? 'ついてく ついてく！' : 'いいよ。いっしょに いこう。'); break;
      } else if (v === 'love') { await this.evLove(c); break; }
      else if (v === 'life') { await this.evLife(); break; }
      else if (v === 'nest') { await this.evNest(c); break; }
      else if (v === 'fight') {
        if (id === 'mikeba') { await this.evMikeFight(c); break; }
        const r = await this.fight(c);
        if (r === 'win') { await this.say(c.name, LINES[id].win); this.addRel(id, 3); if (id === 'saba') f.sabaWon = true; }
        else if (r === 'lose') { await this.say(c.name, LINES[id].lose); this.addRel(id, 1); }
        break;
      }
    }
  }

  async fight(c, o = {}) {
    const st = this.st, id = c.id;
    const lv = o.lv || (c.def.stray ? clamp(st.lv + (id === 'nora1' ? -1 : id === 'nora2' ? 0 : 1), 1, 20) : Math.min(c.def.area ? 50 : 20, c.def.lv + (st.wins[id] || 0)));
    const r = await this.g.battle.run(c, { lv, def: o.def, canRun: o.canRun, cheer: o.cheer, intro: o.intro, half: o.half, at: o.at, moves: o.moves, stage: o.stage || (SKY[id] && SKY[id].me) });
    if (r === 'win') st.wins[id] = (st.wins[id] || 0) + 1;
    else if (r === 'lose') st.hp = Math.max(st.hp, Math.round(this.maxHp() * 0.3));
    return r;
  }

  async evMugi(c) {
    const g = this.g, st = this.st, name = st.name;
    g.audio.meow(1.12, 0.8, 0.14);
    await this.say('ムギ', 'にゃ！ みない かおだね。\nトラックから おりて きたの、みてたよ。');
    await this.say('ムギ', 'ぼくは ムギ。この まちの のらねこ。\nきみ、なまえは？');
    g.audio.meow(1, 0.6, 0.14); g.player.cat.play('meow', 0.6);
    await this.say('', `${name}は ちいさく ないて こたえた。`);
    await this.say('ムギ', `${name}か。いい なまえ！\nこの まちは いいとこだよ。へいも やねも、ぜんぶ ねこの みち。`);
    await this.say('ムギ', 'ジャンプで とどかない たかさでも、\nへりに まえあしが かかれば よじのぼれるよ。');
    await this.say('ムギ', 'ねる ところが なかったら、すぐ そこの あきちの\nみかんばこを つかって。ぼくらの ねぐらなんだ。');
    await this.say('ムギ', 'おなかが すいたら しょうてんがい。\nさかなやの ゲンさんは、ねだると ときどき くれるよ。');
    const v = await this.ask('ムギ「そうだ、けんかの しかたは しってる？」', [{ label: 'おしえて', value: 1 }, { label: 'あとで いい', value: 0 }]);
    if (v) {
      await this.say('ムギ', 'じゃあ ぼくと れんしゅう！\nスタミナを つかう わざは つよいけど、つかいすぎに ちゅういだよ。');
      const r = await this.fight(c, { lv: 1, intro: 'ムギと けんかの れんしゅうだ！' });
      await this.say('ムギ', r === 'win' ? 'つよい！ その ちょうしなら、\nうらろじの サバにも まけないかも。' : 'どんまい！ 「シャーッ！」で あいての ちからを さげるのが コツだよ。');
    }
    await this.say('ムギ', 'じゃ、ぼくは しょうてんがいの ほうに いるから。\nこまったら いつでも おいで！');
    st.flags.metMugi = true; this.addRel('mugi', 20); this.xp(3);
  }

  async evSaba(c) {
    const st = this.st, f = st.flags; this.g.audio.hiss();
    await this.say('サバ', 'まて。ここは おれの なわばりだ。');
    await this.say('サバ', 'しんいりか。この うらろじを とおりたきゃ、\nおれに かってからに しな。');
    f.sabaMet = true;
    const v = await this.ask('どうする？', [{ label: 'うけて たつ', value: 1 }, { label: 'いまは やめておく', value: 0 }]);
    if (!v) { await this.say('サバ', 'ふん。こしぬけめ。'); return; }
    const r = await this.fight(c, { lv: 2 });
    if (r === 'win') {
      await this.say('サバ', 'ちっ…… やるじゃねえか。\nいいぜ、すきに とおりな。');
      await this.say('サバ', `おまえ、なまえは。……${st.name}か。おぼえとく。`);
      f.sabaWon = true; this.addRel('saba', 22);
    } else if (r === 'lose') await this.say('サバ', 'でなおして きな。\nつよく なったら、また あいてして やる。');
    else await this.say('サバ', 'にげあし だけは はやいな。');
  }

  async evNora(c) {
    if (this.st.boss) return this.noraBoss(c);
    this.faceEach(c); c.face(this.g.player.pos.x, this.g.player.pos.z); this.g.audio.hiss(); c.cat.play('hiss', 0.7);
    await this.say(c.name, pick(['シャーッ！ ここは おれの みちだ！', 'ウゥー…… みない かおだな。', 'フーッ！ よるの まちを なめるなよ。']));
    const v = await this.ask('どうする？', [{ label: 'うけて たつ', value: 1 }, { label: 'そっと はなれる', value: 0 }]);
    if (!v) return;
    const r = await this.fight(c);
    if (r === 'win') await this.say(c.name, 'ま、まいった…… つよいな。');
  }

  async evAssembly() {
    const g = this.g, st = this.st, N = g.npcs.cats, pl = g.player, name = st.name;
    await g.ui.fade(true);
    for (const [id, k] of [['mikeba', 'mikeLot'], ['mugi', 'mugiLot'], ['saba', 'sabaLot'], ['yuki', 'yukiLot'], ['luna', 'lunaLot'], ['chibi', 'chibiLot']]) { if (id === st.follower) continue; N[id].setAnchor(k, true); N[id].pose = 'sit'; N[id].t = 999; N[id].face(13.5, 30.6); }
    N.mikeba.face(12.2, 31.6); N.nora1.setAnchor('');
    pl.m.place(12.0, 0.02, 32.0, Math.atan2(13.5 - 12.0, 30 - 32.0)); pl.pose = 'sit'; g.rig.snap(pl); g.rig.yaw = pl.m.yaw + Math.PI + 0.5;
    await g.ui.fade(false);
    await this.say('', 'つきあかりの あきちに、まちの ねこたちが あつまっていた。');
    await this.say('ムギ', `あ、${name}！ こんやは ねこの しゅうかい なんだ。`);
    await this.say('ミケばあ', 'ふぉふぉ。あたらしい かおじゃな。\nわしは ミケ。みんなは ミケばあと よぶ。');
    await this.say('ミケばあ', 'この あきちは、むかしから のらの ねぐら。\nじゃが ちかごろ、となりまちの あらくれが うろついとる。');
    N.gonzo.setAnchor('gonzoPipe', true); N.gonzo.t = 999; g.audio.hiss();
    pl.lookAt = { x: 17.2, z: 34.08, y: 2.3 }; for (const id of ['mugi', 'saba', 'yuki', 'luna', 'chibi', 'mikeba']) N[id].lookAt = { x: 17.2, z: 34.08 };
    g.rig.cine = { pos: g.camera.position.clone().set(12.6, 1.0, 29.4), look: g.camera.position.clone().set(17.2, 2.25, 34.08), fov: 30, rate: 2.5 };
    await this.say('ゴンゾウ', 'グルル…… その あらくれってのは、おれさまの ことか？');
    await this.say('', 'どかんの うえに、おおきな かげが あった。');
    await this.say('ゴンゾウ', 'おれさまは ゴンゾウ。この あきちは きにいった。\nつぎの よるから、ここは おれさまの なわばりだ。');
    await this.say('サバ', 'ふざけんな。ここは みんなの ばしょだ！');
    await this.say('ゴンゾウ', 'もんくが あるなら、つぎの よる かかってこい。\nいちばん つよい やつを つれてな。ガハハ！');
    await g.ui.fade(true);
    N.gonzo.setAnchor(''); g.rig.cine = null; pl.lookAt = null; for (const id of ['mugi', 'saba', 'yuki', 'luna', 'chibi', 'mikeba']) N[id].lookAt = null;
    g.rig.snap(pl); g.rig.yaw = pl.m.yaw + Math.PI + 0.5;
    await g.ui.fade(false);
    await this.say('ミケばあ', 'こまったのう…… わしは もう としじゃ。');
    await this.say('ムギ', `${name}、きみ、けんか つよいよね？\nおねがい、あきちを まもって！`);
    await this.say('ミケばあ', 'むりは いわん。じゃが、まちの ねこと なかよく なっておくと、\nいざという とき ちからを かして くれる はずじゃ。');
    st.flags.assembly = this.nightNo; pl.pose = 'stand';
    for (const id of ['mugi', 'saba', 'yuki', 'luna', 'chibi', 'mikeba']) N[id].t = 4;
    g.ui.toast('つぎの よる、あきちで ゴンゾウが まっている', 'bad'); g.audio.chime('quest'); this.xp(4);
  }

  async evGonzo(c) {
    const g = this.g, st = this.st, f = st.flags, name = st.name; g.audio.hiss();
    await this.say('ゴンゾウ', 'きたか、ちび。おまえが この まちの だいひょうか。');
    const cheer = FRIENDS.filter((id) => this.hearts(id) >= 2).map((id) => CAST[id].name);
    const v = await this.ask('どうする？', [{ label: 'たたかう', value: 1 }, { label: 'まだ じゅんびが…', value: 0 }]);
    if (!v) { await this.say('ゴンゾウ', 'ガハハ！ おじけづいたか。いつでも こい。'); return; }
    if (cheer.length) await this.say('', `うしろで ${cheer.slice(0, 3).join('、')}${cheer.length > 3 ? 'たち' : ''}が みまもっている。`);
    const r = await this.fight(c, { lv: 7, canRun: false, cheer, intro: 'あきちを かけて、ゴンゾウと しょうぶだ！' });
    if (r !== 'win') { await this.say('ゴンゾウ', 'ガハハ！ でなおして きな。\nおれさまは にげも かくれも しねえ。'); return; }
    await this.say('ゴンゾウ', 'ぐ…… この おれさまが…… まいった。');
    await this.say('ゴンゾウ', `つよいな、おまえ。……${name}、か。\nやくそくだ。この あきちには もう てを ださねえ。`);
    f.bossWon = true; g.audio.chime('win');
    await this.say('ムギ', `やったー！ ${name}、すごい！`);
    await this.say('ミケばあ', 'ふぉふぉ、みごとじゃ！ これで あきちは まもられた。');
    await this.say('', 'よるの あきちに、ねこたちの よろこぶ こえが ひびいた。');
    for (const id of FRIENDS) this.addRel(id, 10);
    this.addRel('gonzo', 30); this.xp(15);
    await this.evLife();
  }

  async evLife() {
    const g = this.g, st = this.st, f = st.flags, name = st.name;
    await this.say('ミケばあ', `さて、${name}。おまえさんは これから どう いきる？`);
    await this.say('ミケばあ', 'のらとして じゆうに いきるか。だれかの いえの こに なるか。\nどちらも ねこの しあわせじゃ。');
    f.lifeAsked = true;
    const v = await this.ask('どう いきる？', [
      { label: 'のらねこ として いきる', sub: 'あきちの みかんばこが いえ', value: 'stray' },
      { label: 'トメさんの いえの こに なる', sub: st.aff.tome >= 3 ? '' : 'トメさんと もっと なかよく なろう', disabled: st.aff.tome < 3, value: 'tome' },
      { label: 'ソラの いえの こに なる', sub: st.aff.sora >= 3 ? '' : 'ソラと もっと なかよく なろう', disabled: st.aff.sora < 3, value: 'sora' },
      { label: 'まだ きめない', value: null },
    ]);
    if (!v) { await this.say('ミケばあ', 'ゆっくり かんがえるが よい。\nきまったら また はなしかけて おくれ。'); return; }
    if (v === 'stray') {
      st.home = 'stray'; g.player.cat.setCollar(null);
      await this.say('ミケばあ', 'それも よかろう。あきちの みかんばこは、\nきょうから おまえさんの いえじゃ。');
      g.ui.toast('のらねこ として いきる ことに した', 'love');
      if (f.bossWon && !f.ending) await this.ending();
    } else {
      await this.say('ミケばあ', v === 'tome' ? 'トメさんなら あんしんじゃ。\nえんがわで まっておるぞ。' : 'ソラは げんきな こじゃ。\nハチとも なかよく するんじゃよ。');
      await this.adopt(v);
    }
  }

  async adopt(who) {
    const st = this.st, g = this.g, nm = who === 'tome' ? 'トメさん' : 'ソラ';
    st.home = who; st.flags.lifeAsked = true; g.player.cat.setCollar(COLLAR[who]); g.audio.bell(); g.audio.chime('quest');
    await this.say('', `${nm}は ${who === 'tome' ? 'あかい' : 'きいろい'} くびわを つけて くれた。\nちいさな すずが、ちりんと なった。`);
    await this.say(nm, who === 'tome' ? 'きょうから ここが おまえの いえだよ。\nごはんは おさらに、ねどこは ざぶとんに あるからね。\nげんかんは いつでも あけて おくよ。' : 'やったー！ きょうから かぞくだね！\nげんかんから 2かいに おいで。\nねどこが あるよ。ごはんは にわの おさら！');
    g.ui.toast(`${nm}の いえの ねこに なった`, 'love');
    if (st.flags.bossWon && !st.flags.ending) await this.ending();
  }

  async ending() {
    const g = this.g, st = this.st; st.flags.ending = true; g.audio.chime('love');
    await this.finale('life', [`こうして ${st.name}は、この まちの ねこに なった。`, st.home === 'stray' ? 'やねの うえも、へいの うえも、ぜんぶ じぶんの みち。\nきょうも のらねこは きままに あるく。' : st.home === 'tome' ? 'えんがわの ひだまりと、トメさんの ひざ。\nあたたかい いえが できた。' : 'ソラの わらいごえと、ハチとの おいかけっこ。\nにぎやかな いえが できた。']);
    await g.ui.fade(false);
  }

  async evChibiLost() {
    const st = this.st;
    await this.say('ミケばあ', `おお、${st.name}。チビを みなかったかね？`);
    await this.say('ミケばあ', 'あさから すがたが みえんのじゃ。あの こは たかい ところに\nのぼっては、おりられなく なる くせが あってのう。');
    await this.say('ミケばあ', 'こうえんで あそんでいた はず なんじゃが……');
    st.flags.chibiLost = true; this.g.npcs.cats.chibi.setAnchor('chibiSlide', true);
    this.g.ui.toast('こうえんで チビを さがそう', 'good'); this.g.audio.chime('quest');
  }
  async evChibiFound(c) {
    const st = this.st; this.g.audio.meow(1.6, 0.6, 0.14);
    await this.say('チビ', 'みー！ みー！ おりられないの……');
    await this.say('', 'チビは たかい ところで ふるえている。');
    this.g.audio.meow(1, 0.7, 0.14); this.g.player.cat.play('meow', 0.6);
    await this.say('', `${st.name}は 「ついておいで」と やさしく ないた。`);
    await this.say('チビ', `……うん！ ${st.name}に ついてく！`);
    st.flags.chibiFound = true; st.flags.chibiHome = false; if (st.follower) this.g.npcs.cats[st.follower].follow(false);
    st.follower = 'chibi'; c.follow(true);
    this.g.ui.toast('チビを ミケばあの ところへ つれて いこう', 'good');
  }
  async evChibiHome() {
    const g = this.g, st = this.st, N = g.npcs.cats;
    this.faceEach(N.mikeba); g.audio.meow(0.78, 0.8, 0.13);
    await this.say('ミケばあ', 'おお、チビ！ しんぱい したぞ。');
    await this.say('チビ', `みー！ ${st.name}が たすけて くれたの！`);
    await this.say('ミケばあ', `ありがとうよ、${st.name}。おれいに これを もっておいき。`);
    st.flags.chibiHome = true; st.follower = null; N.chibi.follow(false);
    this.give('matatabi'); for (const id of FRIENDS) this.addRel(id, id === 'chibi' ? 40 : 6); this.xp(12); g.audio.chime('quest');
  }

  async evLove(c) {
    const g = this.g, st = this.st;
    g.player.cat.play('rub', 1.0); c.cat.play('rub', 1.0); g.audio.purr(1.6); await g.wait(1.0);
    await this.say('', `${st.name}は ${c.name}に そっと ほおを よせた。`);
    await this.say(c.name, LINES[c.id].love);
    st.mate = c.id; st.rel[c.id] = 100; g.audio.chime('love');
    await this.say('', `${st.name}と ${c.name}は カップルに なった！`);
    await this.say(c.name, 'こんど、よるに たかい ところで\nいっしょに つきを みよう。');
    if (st.follower && st.follower !== c.id) g.npcs.cats[st.follower].follow(false);
    st.follower = c.id; c.follow(true); g.ui.toast(`${c.name}が いっしょに あるいて くれる`, 'love');
  }
  async evMoon() {
    const g = this.g, st = this.st, pl = g.player, c = g.npcs.cats[st.mate], col = g.town.col;
    await g.ui.fade(true);
    // ふたりで つきの ほうを むいて すわる
    const md = g.env.skyU.uMoonDir.value, yaw = Math.atan2(md.x, md.z), fx = Math.sin(yaw), fz = Math.cos(yaw), p = pl.pos;
    pl.m.place(p.x, p.y, p.z, yaw); pl.pose = 'sit'; c.hold = true; c.forcePose = 'sit';
    let ox = 0, oz = 0;
    for (const s of [1, -1]) {
      const sx = Math.cos(yaw) * 0.27 * s, sz = -Math.sin(yaw) * 0.27 * s, gy = col.ground(p.x + sx, p.z + sz, p.y + 0.2, 0.3, 0.03);
      if (Math.abs(gy - p.y) < 0.1) { c.place(p.x + sx, gy, p.z + sz, yaw); ox = sx / 2; oz = sz / 2; break; }
    }
    if (!ox && !oz) c.m.yaw = yaw;
    // うしろから、ふたりと つきを いっしょに うつす
    const cx = p.x + ox, cy = p.y + 0.28, cz = p.z + oz; let back = 0, ba = 0;
    for (const a of [0, 0.45, -0.45, 0.9, -0.9]) { const free = col.ray(cx, cy, cz, -Math.sin(yaw + a), 0, -Math.cos(yaw + a), 2.6) - 0.3; if (free > back) { back = free; ba = a; } if (free >= 2.0) break; }
    back = clamp(back, 0.7, 2.3);
    const cp = g.camera.position.clone().set(cx - Math.sin(yaw + ba) * back, cy, cz - Math.cos(yaw + ba) * back);
    g.rig.cine = { pos: cp, look: cp.clone().set(cp.x + fx * 9.85, cp.y + 1.74, cp.z + fz * 9.85), fov: 62, rate: 3, snap: true };
    await g.ui.fade(false); g.audio.purr(2);
    await this.say('', 'たかい ところから みる まちは、しずかに ねむっている。\nまるい つきが、ふたりを てらしていた。');
    await this.say(c.name, c.id === 'luna' ? '……きれいね。あなたと みる つきが、いちばん すき。' : 'きれいだね……。ずっと こうして いたいな。');
    await this.say('', 'しっぽと しっぽが、そっと ふれた。');
    st.flags.moon = true; g.audio.chime('love'); this.xp(20); st.hp = this.maxHp();
    g.rig.cine = null; g.rig.snap(pl); c.hold = false; c.forcePose = null; pl.pose = 'stand';
  }

  // ================= にんげん との やりとり =================
  async talkHuman(h) {
    const pl = this.g.player; pl.m.yaw = Math.atan2(h.pos.x - pl.pos.x, h.pos.z - pl.pos.z); pl.lookAt = { x: h.pos.x, z: h.pos.z, y: pl.pos.y + 0.9 }; h.lookAt = pl.pos;
    if (h.id === 'tome') await this.tome(h); else if (h.id === 'gen') await this.gen(h); else if (h.id === 'sora') await this.sora(h); else if (h.id === 'eki') await this.eki(h); else if (h.id === 'hama') await this.hama(h); else await (this.human4(h) || this.talkShop(h) || this.walker(h));
    h.lookAt = null;
  }
  async rub(h) { const g = this.g; g.player.cat.play('rub', 1.0); g.audio.purr(1.3); await g.wait(0.5); h.jiggle(1.6); h.nod = 0.35; await g.wait(0.5); }

  async tome(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (!f.tomeMet) {
      g.audio.human(2); h.jiggle();
      await this.say('トメさん', 'おや。みない ねこちゃん だねえ。\nどこから きたんだい。');
      await this.say('トメさん', 'ほれ、こわくないよ。えんがわは あったかいから、\nゆっくり して おいき。');
      f.tomeMet = true; this.xp(3);
    }
    for (;;) {
      const o = [{ label: 'あしに すりすり する', value: 'rub' }, { label: 'にゃーと なく', value: 'meow' }];
      if (st.aff.tome >= 2) o.push({ label: 'ひざの うえで ひるね', value: 'lap' });
      if (st.home === 'tome') o.push({ label: 'たびに でる', sub: 'のらねこに もどる', value: 'leave' });
      o.push({ label: 'はなれる', value: null });
      const v = await this.ask('トメさん', o);
      if (!v) break;
      if (v === 'rub') {
        await this.rub(h);
        await this.say('トメさん', pick(['よしよし。いい こだねえ。', 'あれまあ、あまえんぼう だこと。', 'ふわふわだねえ。おひさまの においが するよ。']));
        if (!d.tomeRub) { d.tomeRub = 1; st.aff.tome++; g.ui.toast('トメさんと すこし なかよく なった', 'love'); }
        if (st.aff.tome >= 3 && st.home !== 'tome' && !d.tomeAsk) {
          d.tomeAsk = 1;
          await this.say('トメさん', 'おまえさん、よく きて くれるねえ。\n……どうだい。うちの こに なるかい？');
          const a = await this.ask('トメさんの いえの こに なる？', [{ label: 'うちの こに なる', value: 1 }, { label: 'まだ のらで いたい', value: 0 }]);
          if (a) { await this.adopt('tome'); break; }
          await this.say('トメさん', 'そうかい。きが むいたら いつでも おいで。');
        }
      } else if (v === 'meow') {
        g.audio.meow(1, 0.8, 0.14); g.player.cat.play('meow', 0.6); h.nod = 0.3; await g.wait(0.5);
        await this.say('トメさん', (d.tomeBowl || 0) < 2 ? 'はいはい、おなかが すいたのかい。\nおさらに ごはんを いれて あるよ。' : 'もう たべた だろう？ くいしんぼう だねえ。');
      } else if (v === 'lap') { await this.say('', 'トメさんの ひざは ぽかぽかだ……'); await this.sleep('ひざ', true); break; }
      else if (v === 'leave') {
        await this.say('トメさん', 'そうかい…… さびしく なるねえ。でも ねこは じゆうが いちばん。\nいつでも かえって おいで。');
        st.home = 'stray'; g.player.cat.setCollar(null); g.ui.toast('のらねこに もどった'); break;
      }
    }
  }

  async gen(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (!f.genMet) { g.audio.human(1); h.jiggle(); await this.say('ゲンさん', 'へい らっしゃい！ ……って、ねこか。\nうちの さかなは たかいぞ。ぬすむなよ？'); f.genMet = true; }
    for (;;) {
      const v = await this.ask('ゲンさん', [{ label: 'にゃーと ねだる', value: 'beg' }, { label: 'あしに すりすり する', value: 'rub' }, { label: 'はなれる', value: null }]);
      if (!v) break;
      if (v === 'beg') {
        g.audio.meow(1, 0.9, 0.15, 'amae'); g.player.cat.play('meow', 0.6); await g.wait(0.5);
        if (d.caught) await this.say('ゲンさん', 'こら、どろぼうねこ！ きょうは やらん！');
        else if (d.beg) await this.say('ゲンさん', 'きょうは もう やった だろ。また あしたな。');
        else { d.beg = 1; st.aff.gen++; h.jiggle(); await this.say('ゲンさん', 'しょうがねえなあ。ほれ、あじの しっぽだ。'); this.give('fish'); g.ui.toast('メニューの「もちもの」で たべられる'); }
      } else { await this.rub(h); await this.say('ゲンさん', pick(['おっ、なつっこい やつだな。がはは！', 'よせやい、くすぐってえ。', 'ねこに すかれると しょうばい はんじょうだ。'])); if (!d.genRub) { d.genRub = 1; st.aff.gen++; } }
    }
  }
  async stealFish() {
    const g = this.g, st = this.st, d = st.daily, gen = g.npcs.people.gen;
    if (!gen.active) { await this.say('', 'みせは しまっている。\nさかなは かたづけられて しまった。'); return; }
    if (d.stole) { await this.say('', 'きょうは もう やめて おこう……'); return; }
    const sneak = g.player.sneak;
    await this.say('', sneak ? 'しのびあしで だいに あがった。\nゲンさんは まだ きづいて いない……' : 'だいの うえに、ぴかぴかの さかなが ならんでいる。\nゲンさんが こっちを みている きが する……');
    const v = await this.ask('どうする？', [{ label: 'さかなを くわえて にげる', value: 1 }, { label: 'やめておく', value: 0 }]);
    if (!v) return;
    d.stole = 1;
    if (Math.random() < (sneak ? 0.8 : 0.3)) { g.audio.swipe(); await this.say('', 'うまく いった！\nさかなを くわえて、そっと はなれた。'); this.give('fish'); }
    else { gen.wave = 1.6; gen.jiggle(2.4); g.audio.human(1); d.caught = 1; st.aff.gen = Math.max(0, st.aff.gen - 1); await this.say('ゲンさん', 'こらーっ！ どろぼうねこ！'); await this.say('', 'みつかって しまった。あわてて にげだした！'); }
  }

  async sora(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (!f.soraMet) { g.audio.human(2); h.jiggle(2); h.wave = 1.2; await this.say('ソラ', 'あっ、ねこだ！ かわいい！\nねえねえ、あそぼ！'); f.soraMet = true; this.xp(3); }
    for (;;) {
      const o = [{ label: 'ねこじゃらしで あそぶ', value: 'play' }, { label: 'あしに すりすり する', value: 'rub' }];
      if (st.home === 'sora') o.push({ label: 'たびに でる', sub: 'のらねこに もどる', value: 'leave' });
      o.push({ label: 'はなれる', value: null });
      const v = await this.ask('ソラ', o);
      if (!v) break;
      if (v === 'play') {
        h.hold = true; for (let i = 0; i < 3; i++) { g.player.cat.play(i === 1 ? 'wiggle' : 'swipe', 0.4); g.audio.swipe(); h.jiggle(0.8); await g.wait(0.45); }
        h.hold = false;
        await this.say('', 'ソラの ねこじゃらしに、むちゅうで とびついた！');
        await this.say('ソラ', pick(['あはは！ じょうず じょうず！', 'すごい ジャンプ！ もういっかい！', 'えへへ、たのしいね！']));
        st.hunger = Math.max(0, st.hunger - 4);
        if (!d.soraPlay) { d.soraPlay = 1; st.aff.sora++; this.xp(2); g.ui.toast('ソラと すこし なかよく なった', 'love'); }
      } else if (v === 'rub') {
        await this.rub(h); await this.say('ソラ', 'えへへ、くすぐったい！');
        if (!d.soraRub) { d.soraRub = 1; st.aff.sora++; g.ui.toast('ソラと すこし なかよく なった', 'love'); }
      } else if (v === 'leave') {
        await this.say('ソラ', 'えっ、いっちゃうの……？\n……うん。でも、また あそびに きてね。ぜったい だよ！');
        st.home = 'stray'; g.player.cat.setCollar(null); g.ui.toast('のらねこに もどった'); break;
      }
      if (st.aff.sora >= 3 && st.home !== 'sora' && !d.soraAsk) {
        d.soraAsk = 1;
        await this.say('ソラ', 'ねえ、きみ おうちは あるの？\nうちに おいでよ！ ハチも いるし、ごはんも あるよ！');
        const a = await this.ask('ソラの いえの こに なる？', [{ label: 'ソラの いえの こに なる', value: 1 }, { label: 'まだ のらで いたい', value: 0 }]);
        if (a) { await this.adopt('sora'); break; }
        await this.say('ソラ', 'そっかあ。じゃあ また あそぼうね！');
      }
    }
  }
  async walker(h) {
    const g = this.g, d = this.st.daily; g.audio.meow(1, 0.7, 0.13); g.player.cat.play('meow', 0.6); h.wave = 1.2; h.jiggle(); h.pause = 6; await g.wait(0.4);
    await this.say(h.name, pick(['あら、ねこちゃん。こんにちは。', 'おっ、ねこだ。きょうも げんきだな。', 'この まちは ねこが おおいねえ。', 'よしよし。くるまに きを つけるんだよ。']));
    if (!d.niboshi && Math.random() < 0.4) { d.niboshi = 1; await this.say('', 'ポケットから にぼしを ひとつ くれた。'); await this.eat(12); }
  }

  // ================= もの =================
  async eat(n) {
    const g = this.g, st = this.st, pl = g.player;
    pl.forcePose = 'eat'; g.audio.eat(); await g.wait(1.3); pl.forcePose = null;
    st.hunger = Math.min(100, st.hunger + n); st.hp = Math.min(this.maxHp(), st.hp + 4); st.flags.ate = true;
    g.ui.toast('おなかが ふくれた', 'good');
  }
  async tomeBowl() {
    const st = this.st, d = st.daily;
    if (!st.flags.tomeMet) { await this.say('', 'だれかの ごはんの おさらだ。\nかってに たべたら おこられそう……'); return; }
    if ((d.tomeBowl || 0) >= 2) { await this.say('', 'おさらは からっぽだ。'); return; }
    d.tomeBowl = (d.tomeBowl || 0) + 1; await this.say('', 'カリカリと かつおぶしが はいっている。'); await this.eat(42);
    if (!d.tomeEat && st.home !== 'tome') { d.tomeEat = 1; st.aff.tome++; this.g.ui.toast('トメさんと すこし なかよく なった', 'love'); }
  }
  async soraBowl() {
    const g = this.g, st = this.st, d = st.daily, hachi = g.npcs.cats.hachi;
    if ((d.soraBowl || 0) >= 2) { await this.say('', 'おさらは からっぽだ。'); return; }
    if (st.home === 'sora') { d.soraBowl = (d.soraBowl || 0) + 1; await this.say('', 'おさらに カリカリが はいっている。'); await this.eat(42); return; }
    if (hachi.active && hachi.dist < 12 && hachi.anchorKey === 'hachiYard') {
      this.faceEach(hachi); hachi.face(g.player.pos.x, g.player.pos.z); g.audio.hiss();
      await this.say('ハチ', 'あーっ！ それ、ぼくの ごはん！');
      const v = await this.ask('どうする？', [{ label: 'けんかで きめる', value: 1 }, { label: 'ごめんと はなれる', value: 0 }]);
      if (!v) return;
      const r = await this.fight(hachi);
      if (r !== 'win') { await this.say('ハチ', 'ごはんは わたさないぞ！'); return; }
      await this.say('ハチ', 'ううう…… ちょっと だけ だからな！');
    } else await this.say('', 'だれも みていない。こっそり いただこう。');
    d.soraBowl = (d.soraBowl || 0) + 1; await this.eat(36);
  }
  async offering() {
    const g = this.g, st = this.st, d = st.daily, yuki = g.npcs.cats.yuki;
    if (d.offering) { await this.say('', 'おそなえの おさらは からっぽだ。'); return; }
    await this.say('', 'おそなえの おさらに、にぼしが のっている。');
    const v = await this.ask('どうする？', [{ label: 'いただく', value: 1 }, { label: 'やめておく', value: 0 }]);
    if (!v) return;
    d.offering = 1; await this.eat(24);
    if (yuki.active && yuki.dist < 14 && this.hearts('yuki') < 3) { await this.say('', 'ユキが じっと こちらを みている……'); this.addRel('yuki', -4); }
  }
  async gather(where) {
    const d = this.st.daily, k = 'gather_' + where;
    if (d[k]) { await this.say('', 'きょうは もう なにも みつからない。'); return; }
    d[k] = 1; this.g.player.cat.play('swipe', 0.4); this.g.audio.swipe(); await this.g.wait(0.4);
    if (where === 'tree') { if (Math.random() < 0.6) { await this.say('', 'ごしんぼくの ねもとに、またたびの こえだが おちていた。'); this.give('matatabi'); } else await this.say('', 'おちばを かきわけたが、なにも なかった。'); }
    else if (where === 'beach') { await this.say('', 'なみが ひいた あとに、ももいろの かいがらが ひかっていた。'); this.give('kai'); }
    else if (where === 'ichiba') { if (this.st.flags.miceDone || Math.random() < 0.4) { await this.say('', 'はこの すみに、こぼれた こざかなが あった。'); this.give('fish'); } else await this.say('', 'さかなばこは ネズミに かじられて、あなだらけだ。'); }
    else if (where === 'wood') { await this.say('', 'りゅうぼくの かげに、ふさふさの うみくさが からまっていた。\nねこじゃらしに そっくりだ。'); this.give('teaser'); }
    else { await this.say('', 'くさむらに、ふさふさの ねこじゃらしが はえていた。'); this.give('teaser'); }
  }
  async pond() {
    const g = this.g, st = this.st, d = st.daily;
    if (d.pond) { await this.say('', 'さかなたちは けいかい して、ふかい ところに かくれて しまった。'); return; }
    await this.say('', 'すいめんの したを、さかなの かげが よこぎった。');
    const v = await this.ask('どうする？', [{ label: 'まえあしで すくう', value: 1 }, { label: 'ながめる だけに する', value: 0 }]);
    if (!v) return;
    d.pond = 1; g.player.cat.play('swipe', 0.4); await g.wait(0.3); g.audio.splash();
    if (Math.random() < 0.4) { await this.say('', 'ばしゃっ！ こざかなを つかまえた！'); this.give('fish'); this.xp(2); }
    else { st.hp = Math.max(1, st.hp - 3); g.player.cat.play('hit', 0.5); await this.say('', 'ばしゃーん！ あしが すべって、びしょぬれに なった……'); }
  }

  // ねる。nap は ひるね
  async sleep(where, nap) {
    const g = this.g, st = this.st, pl = g.player, max = this.maxHp();
    const night = !nap && (st.clock >= 17 || st.clock < 5);
    pl.forcePose = 'sleep'; await g.wait(1.4);
    await g.ui.fade(true, night ? 'おやすみなさい……' : 'うとうと……');
    if (night) { if (st.clock >= 17) g.newDay(); st.clock = 6.5; st.hp = max; st.hunger = Math.max(8, st.hunger - 16); }
    else { g.addHours(nap ? 1.5 : 2); st.hp = Math.min(max, st.hp + Math.round(max * 0.5)); st.hunger = Math.max(5, st.hunger - 5); }
    this.schedule(true); await g.wait(0.9);
    pl.forcePose = null; pl.pose = 'sit';
    await g.ui.fade(false);
    g.ui.toast(night ? `${st.day}にちめの あさ。げんき いっぱい！` : 'すこし ねむって げんきに なった', 'good');
    if (night && st.mate && st.follower === st.mate) g.ui.toast(`となりで ${CAST[st.mate].name}が のびを している`, 'love');
  }

  async intro() {
    const g = this.g, st = this.st;
    await g.ui.card('ガタン、ゴトン。\nやさいを つんだ トラックの にだいで、\nいっぴきの ねこが めを さました。');
    await g.ui.card('どこから きたのかは、もう おぼえていない。\nトラックが とまったのは、\nちいさな まちの はずれ だった。');
    await g.ui.fade(false);
    await this.say('', 'あさの においが する。\nどこからか、さかなの においも すこし。');
    await this.say('', `${st.name}は のびを して、あるきだした。\n（むこうに だれか いる。ちかづいて はなしかけよう）`);
    st.flags.intro = true;
  }
}
Object.assign(Story.prototype, PortStory, RouteStory, TripStory, CityLife, HomeLife, MorningRain, IslandLife, Outskirts, WestHill, CityEast, SkyCats, LegendMike, MiniGames, Away, Kingdom, Builder, Arena, SnowLife, SkyLand, WingFolk);
