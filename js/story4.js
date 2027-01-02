// たび・まいご・みんな ともだち・つぎの ボス。となりまち「ひかりまち」の できごと
// Story の なかみに まぜて つかう（this は Story）
import * as THREE from './three.js';
import { CAST, ANCHORS, CITY, ISLAND } from './npc.js';
import { clamp, pick } from './util.js';
import { KINGS } from './story3.js';
import { ORIGIN, AWAY } from './areas.js';

export const CITY_CATS = ['jazz', 'coco', 'ginji', 'kohaku', 'dobu'];
export const PEOPLE4 = [['yui', 'ユイ', 'yuiMet'], ['taisho', 'すしやの たいしょう', 'taishoMet'], ['fuwa', 'ふわりさん', 'fuwaMet']];
export const LINES4 = {
  jazz: { win: 'なぁーお…… いい リズムだ。まけたよ。', lose: 'フフ、テンポが みだれてるぜ。', gift: 'おっ、いきな はからいだね。' },
  coco: { win: 'にゃふっ、つよーい！ おきゃくさんに じまんしよ！', lose: 'えへへ、カフェの ねこも やるでしょ？', gift: 'きゃー！ うれしい！' },
  ginji: { win: 'おう……。いなかの ねこは つええな。', lose: 'おう、とかいを なめるなよ。', gift: 'おう、すまねえ。' },
  kohaku: { gift: 'みぃ！ ありがとう！' },
};
export const TALK4 = {
  jazz: (f) => [f.jazzNight ? 'また よるに おいで。\nいい おとは、やねの うえで きくに かぎる。' : 'よるの よこちょうに きてみな。\nいい おとが きこえてくるぜ。', 'このまちは ねむらない。\nだから ねこが かわりに ねむるのさ。', 'やねに のぼるなら、うらの しつがいきからだ。\nはこ、しつがいき、やね。かんたんだろ？'],
  coco: () => ['にゃふー。きょうも おひざの うえで おしごとよ。', 'かべの たなを つたうと、\nてんじょうの ちかくまで いけるんだよ！', 'ふわりさんの おてては、せかいいち きもちいいの。'],
  ginji: (f) => [f.bossWon ? 'おう、ゴンゾウを しずめたのは おまえか。\nあいつも むかしは このまちに いたんだぜ。' : 'おう。この とおりの ことなら、なんでも きけ。', 'おう。たいしょうの まぐろは ぜっぴんだ。\nぎょうぎよく すわって まつんだぞ。', 'えきの うらの こうえんには、\nほしの かたちの でかい やつが ある。のぼってみな。'],
  kohaku: (f) => ['ユイちゃんの おひざ、あったかいんだよ！', 'もう まいごに ならないもん。……たぶん。', f.heir ? 'つぎの ボスさんにも、よろしくね！' : 'ねこのまちの ねこさんたちは、げんき？'],
};
const TEACH = [
  { t: 'おなかを すかせた ねこが いる。\nボスなら どうする？', o: ['さかなを はんぶん わける', 'しらない ふりを する', 'じぶんで とれと しかる'], ok: 'うん……！ じぶんの ぶんが へっても、\nいっしょに たべたほうが おいしいもんね。' },
  { t: 'よその ねこが まちに はいってきた。\nさいしょに する ことは？', o: ['はなしを きいてみる', 'いきなり ひっかく', 'かくれて にげる'], ok: 'そっか。ともだちに なれるかも しれないもんね。' },
  { t: 'けんかに まけて しまった。\nボスなら どうする？', o: ['まけを みとめて、また がんばる', 'だれかの せいに する', 'もう けんかは しない'], ok: 'まけても、しっぽを たてて いれば いいんだね！' },
];
const mix = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (x, y, z) => V(x + CITY.x, y, z + CITY.z);
const NEEDH = 3; // 「みんな ともだち」に ひつような ♥

export const TripStory = {
  // ================= まちの きりかえ =================
  setCity(on) { this.setArea(on ? 'city' : 'town'); },
  // まち（town）・ひかりまち（city）・ねこじま（island）の 3つから、いる ところだけ みせる
  setArea(a) {
    const g = this.g, T = g.town, L = g.live; if ((g.area || 'town') === a && g.cityOn !== undefined) return; g.area = a; g.cityOn = a === 'city'; g.islandOn = a === 'island'; g.away = AWAY.includes(a) ? a : null; const fd = this.st && this.st.follower && CAST[this.st.follower]; if (fd && fd.area) g.npcs.need(fd.area);
    if (g.away) { T.need(a); g.npcs.need(a); } for (const k of AWAY) if (T[k]) T[k].group.visible = a === k; this.origin = ORIGIN[a];
    T.group.visible = a === 'town'; T.city.group.visible = a === 'city'; if (T.island) T.island.group.visible = a === 'island';
    const o = ORIGIN[a];
    g.env.hills.position.set(o.x, 0, o.z); g.env.hills.updateMatrixWorld(true);
    if (this.props) this.props.visible = a === 'town'; if (L.boat) L.boat.visible = a === 'town' || a === 'island';
    L.boatAt = a === 'island' && T.points.iBoat ? { x: T.points.iBoat.x, z: T.points.iBoat.z, yaw: Math.PI / 2 } : null;
    L.sea.position.x = L.land.position.x = o.x; L.sea.visible = a !== 'cloud'; L.land.visible = a !== 'cloud' && a !== 'arena'; g.env.hills.visible = a !== 'cloud'; g.env.snowy = a === 'snow'; L.land.material.color.set(a === 'snow' ? '#eef6ff' : '#7ccc50'); this.areaSet(a);
  },
  bring(x, y, z, yaw) { // ついてきている ねこも いっしょに
    const g = this.g; g.player.m.place(x, y, z, yaw); g.player.pose = 'stand'; let i = 0;
    for (const c of g.npcs.all()) if (c.mode === 'follow') { const s = [-0.45, 0.45, -0.8, 0.8][i++ % 4]; c.place(x + Math.cos(yaw) * s, y, z - Math.sin(yaw) * s, yaw); }
    g.rig.snap(g.player);
  },
  objs4() {
    const P = this.g.town.points, L = () => this.g.live, here = () => !!this.g.cityOn;
    return [
      { p: P.cityDoor, r: 1.6, first: true, label: 'でんしゃで ねこのまちへ かえる', show: () => here() && L().trainReady, fn: () => this.evHomeTrain() },
      { p: P.cityDoor, r: 2.2, label: 'でんしゃを よぶ', show: () => here() && !L().train.on, fn: () => { L().startTrain(1); this.g.ui.toast('もうすぐ でんしゃが くる'); } },
      { p: P.board, r: 1.3, first: true, label: 'けいじばんを みる', show: here, fn: () => this.evPoster() },
      { p: P.towerDoor, r: 1.5, first: true, label: 'タワーに のぼる', show: here, fn: () => this.towerRide(true) },
      { p: P.towerLift, r: 1.3, first: true, label: 'エレベーターで おりる', show: here, fn: () => this.towerRide(false) },
      { p: P.towerView, r: 1.6, label: 'けしきを ながめる', show: here, fn: () => this.evView() },
      { p: P.cafeNap, r: 0.8, label: 'クッションで ねる', show: here, fn: () => this.sleep('クッション') },
      { p: { x: CITY.x + 26.5, y: 3.39, z: CITY.z - 20.6 }, r: 0.8, label: 'やねの クッションで ねる', show: here, fn: () => this.sleep('クッション') },
      { p: P.fountain, r: 3.4, label: 'みずを のむ', show: here, fn: () => this.evDrink() },
      ...this.objs5(), ...this.objs6(), ...this.objs7(), ...this.objs8(), ...this.objs9(), ...this.objs10(), ...this.objs11(),
    ];
  },

  // ================= やること =================
  goals4() {
    const st = this.st, f = st.flags, e = this.endings(), o = {};
    o.trip = !f.fueDone && !f.cityIn ? [] : [
      ['えきから でんしゃに のって、となりの ひかりまちへ いく', !!f.cityIn],
      ['ひかりタワーの てんぼうだいで けしきを ながめる', !!f.cityView], ['すしやの たいしょうに ごちそうに なる', !!f.sushi], ['ねこカフェ ふわりで ひとやすみ する', !!f.cafeDone],
      [`ひかりまちの ねこ 3びきに あう（${this.nCity()}/3）`, this.nCity() >= 3], ['ねこのまちへ かえる', !!e.trip],
    ];
    o.city = this.goals5(); o.home = this.goals6(); o.weather = this.goals7(); o.island = f.islandTold || f.islandIn || st.aff.hama >= 3 ? this.goals8() : []; o.outskirts = this.goals9(); o.westhill = this.goals10(); o.cityeast = this.goals11(); o.sky = this.goals12(); this.goalsN(o);
    o.lost = !f.portSeen && !f.kohakuMet ? [] : !f.kohakuMet ? [['えきの まえで ないている、しらない ねこに あう', false]] : [
      ['コハクと であう', true], ['コハクを つれて、でんしゃで ひかりまちへ いく', !!f.kohakuCity || !!f.kohakuHome], ['えきまえの けいじばんで てがかりを さがす', !!f.poster || !!f.kohakuHome],
      ['まちの ひとに きいて、おうちを さがす' + (f.poster && !f.houseHint && !f.kohakuHome ? '（すしや・ねこカフェ）' : ''), !!f.houseHint || !!f.kohakuHome], [f.houseHint ? 'こうえんの はんたいがわ、いけがきの ある あかい やねの いえへ' : 'かいぬしの ところへ おくりとどける', !!f.kohakuHome],
    ];
    const n = this.nFriends(); o.friends = [[`まちの ねこ ぜんいんと ♥${NEEDH}に なる（${n}/12）`, n >= 12 || !!e.friends]]; if (n >= 12 || e.friends) o.friends.push(['あきちへ いってみる', !!e.friends]);
    const s = f.heirStep || 0; o.heir = !(st.boss && st.kids.length) ? [] : [
      ['こどもたちが いちにんまえに なる', !!f.kidsGrown], ['こどもに「ボスの ざ」の はなしを する', !!f.heirPick],
      ['しゅぎょう１　てあわせを する', s >= 1], ['しゅぎょう２　ボスの こころえを おしえる', s >= 2], ['しゅぎょう３　いっしょに 4つの くいを まわる' + (s === 2 ? `（${this.nTour()}/4）` : ''), s >= 3],
      ['よるの あきちで、さいごの しょうぶ', !!e.heir],
    ];
    return o;
  },
  nCity() { const f = this.st.flags; return ['jazz', 'coco', 'ginji'].filter((k) => f['met_' + k]).length; },
  nFriends() { return ['mugi', 'saba', 'yuki', 'luna', 'hachi', 'mikeba', 'chibi', 'gonzo', 'nagi', 'maru', 'mame', 'ryu'].filter((k) => this.hearts(k) >= NEEDH).length; },
  nTour() { return Object.keys(this.st.flags.heirTour || {}).length; },
  heirCat() { const f = this.st.flags; return f.heirPick ? this.g.npcs.cats['kid' + (f.heirPick - 1)] : null; },

  // ================= いばしょ =================
  want4(want, night) {
    const st = this.st, f = st.flags, c = st.clock;
    want.jazz = night ? 'jazzNight' : 'jazzDay'; want.coco = c >= 21 || c < 7 ? 'cocoBed' : 'cocoCafe'; want.ginji = night ? 'ginjiNight' : 'ginjiShop';
    want.kohaku = f.kohakuHome ? 'kohakuHome' : f.portSeen ? 'kohakuEki' : '';
    if (f.heir && f.heirPick && night && !st.walk) want['kid' + (f.heirPick - 1)] = 'heirPipe';
    this.want5(want, night); this.want7(want, night); this.want8(want, night); this.want9(want, night); this.want10(want, night); this.want11(want, night); this.want12(want); this.wantN(want, night);
  },
  people4(ph, c) {
    const P = this.g.town.points;
    ph('yui', c >= 6.5 && c < 22 ? 'yard' : '', (h) => h.place(P.yuiYard.x, P.yuiYard.y, P.yuiYard.z, P.yuiYard.yaw));
    ph('taisho', c >= 9 && c < 23.5 ? 'shop' : '', (h) => h.place(P.taisho.x, P.taisho.y, P.taisho.z, P.taisho.yaw)); ph('fuwa', c >= 8 && c < 22 ? 'shop' : '', (h) => h.place(P.fuwa.x, P.fuwa.y, P.fuwa.z, P.fuwa.yaw));
    this.people5(ph, c); this.people6(ph, c); this.people7(ph, c); this.people8(ph, c); this.people9(ph, c); this.people10(ph, c); this.people11(ph, c); this.peopleN(ph, c);
  },

  // ================= まいフレーム =================
  update4(dt) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, p = g.player.pos, N = g.npcs.cats, ok = g.player.m.grounded, e = this.endings();
    this.update6(); this.update7(dt); this.update8(dt); this.update9(dt); this.update10(dt); this.update11(dt);
    if (g.cityOn) {
      const y = g.npcs.people.yui; if (st.follower === 'kohaku' && !f.kohakuHome && y.active && y.dist < 6 && ok && p.y < 0.6) { this.run(() => this.evReunion()); return true; }
      if (ok) for (const s of g.town.city.spots) {
        if (st.cspots[s.id] || Math.hypot(s.x - p.x, s.z - p.z) > s.r || Math.abs(p.y - s.y) > 0.3) continue;
        st.cspots[s.id] = 1; const n = Object.keys(st.cspots).length, all = g.town.city.spots.length; g.ui.toast(`ひかりまちの ばしょ：${s.name}（${n}/${all}）`, 'good'); g.audio.chime('spot'); this.xp(4); if (n === all) { g.ui.toast('ひかりまちの ばしょを ぜんぶ みつけた！', 'love'); this.give('matatabi', 2); }
      }
      this.update5();
      return false;
    }
    // まいごの なきごえ
    if (f.portSeen && !f.kohakuMet && N.kohaku.active && N.kohaku.dist < 14) { this.kcry = (this.kcry || 0) - dt; if (this.kcry <= 0) { this.kcry = 5; g.audio.meow(1.4, 0.8, 0.1 * (1 - N.kohaku.dist / 16), Math.random() < 0.5 ? 'amae' : 'ask'); N.kohaku.cat.play('meow', 0.6); if (!d.kcry) { d.kcry = 1; g.ui.toast('えきの まえで、だれかが ないている……'); } } }
    if (this.zone !== 'lot') this.heirWait = false;
    const lot = this.zone === 'lot' && ok && p.x > 5;
    // みんな ともだち
    if (!e.friends && this.nFriends() >= 12) {
      if (!d.frSay) { d.frSay = 1; g.ui.toast('あきちの ほうが、なんだか にぎやかだ……', 'love'); g.audio.chime('quest'); }
      if (lot && !this.mateBusy() && !(this.night && ((f.bossRoute && !st.boss && this.bossReady()) || f.heirStep === 3))) { this.run(() => this.evFriends()); return true; }
    }
    // つぎの ボス
    if (f.heirStep === 3 && !e.heir) {
      if (!d.heirSay) { d.heirSay = 1; g.ui.toast('こんや、あきちで さいごの しょうぶ！', 'love'); g.audio.chime('quest'); }
      if (this.night && lot && !this.heirWait) { this.run(() => this.evHeir()); return true; }
    }
    return false;
  },

  // ================= でんしゃ =================
  async rideScene(fo, lines) {
    const g = this.g, L = g.live; await g.ui.fade(true); const back = g.cityOn; if (back) this.setCity(false); L.rideStart(fo); await g.wait(0.2); g.audio.fue(); await g.ui.fade(false);
    for (const [w, t] of lines) await this.say(w, t); await g.ui.fade(true); L.rideEnd(fo);
  },
  parkTrain(x) { const T = this.g.live.train; T.on = true; T.phase = 'stop'; T.x = 20; T.v = 0; T.dir = -1; T.dwell = 9; T.passed = false; T.group.visible = true; },
  async evTrain() {
    const g = this.g, st = this.st, f = st.flags;
    if (!f.fueDone) { await this.say('', 'ドアの なかは あたたかそう。\n……でも、かってに のったら おこられそうだ。\nえきちょうさんと なかよく なれば……'); return; }
    const v = await this.ask('となりの「ひかりまち」まで いく？', [{ label: 'でんしゃに のる', sub: '1じかんくらい', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    const first = !f.rode, fo = st.follower ? g.npcs.cats[st.follower] : null; f.rode = true;
    const L = [['', first ? 'ガタン…… ゴトン……\nまどの そとを、みなとが ゆっくり ながれていく。' : pick(['ガタン…… ゴトン…… いつもの みなとが とおざかる。', 'うみの うえで、カモメが かぜに のっている。', 'むかいの せきの おばあさんが、にっこり わらった。'])]];
    if (fo) L.push([fo.name, fo.id === 'kohaku' ? 'この おと…… おぼえてる！\nこの でんしゃだよ！' : fo.id === 'chibi' || fo.id === 'mame' ? 'はやい はやい！ うみだー！' : 'いい ながめ だね。']);
    if (first) L.push(['', 'しらない まちへ いく。\nむねの おくが、すこし どきどき している。']);
    await this.rideScene(fo, L); this.arrive();
    if (!f.cityIn) { f.cityIn = st.day; await this.evFirstCity(); } else { await g.ui.fade(false); g.ui.toast('ひかりまちに ついた', 'good'); }
    if (fo && fo.id === 'kohaku' && !f.kohakuCity) { f.kohakuCity = 1; await this.say('コハク', 'みぃ！ この においだ！ わたしの まち！'); await this.say('コハク', 'でも…… おうちは どっち だったかな。\nえきまえに、なにか てがかりが あると いいんだけど。'); }
  },
  arrive() { const g = this.g, st = this.st, P = g.town.points.cityArrive; this.setCity(true); this.parkTrain(); g.addHours(1); st.hunger = Math.max(5, st.hunger - 3); this.zone = ''; this.zoneT = 0; this.schedule(true); this.bring(P.x, P.y, P.z, Math.PI); },
  async evFirstCity() {
    const g = this.g; g.ui.hud(false); g.rig.cine = { pos: C(3, 5.5, 26), look: C(-4, 7, -12), fov: 58, snap: true }; await g.wait(0.2); g.rig.cine = { pos: C(1, 7.5, 21), look: C(-6, 11, -14), fov: 58, rate: 0.35 };
    await g.ui.fade(false); await this.say('', 'おおきな ビル。きらきらの かんばん。\nたくさんの ひとと、たくさんの におい。'); await this.say('', 'ここが、となりの「ひかりまち」。'); await g.ui.fade(true);
    g.rig.cine = null; g.rig.snap(g.player); g.ui.hud(true); await g.ui.fade(false); g.ui.toast('ひかりまちに ついた！ かえりも ここから でんしゃに のれる', 'good'); g.audio.chime('quest'); this.xp(10);
  },
  async evHomeTrain() {
    const g = this.g, st = this.st, f = st.flags; const v = await this.ask('ねこのまちへ かえる？', [{ label: 'かえる', value: 1 }, { label: 'まだ いる', value: 0 }]); if (!v) return;
    let fo = st.follower ? g.npcs.cats[st.follower] : null;
    if (fo && (fo.def.city || (fo.id === 'kohaku' && f.kohakuHome))) { await this.say(fo.name, 'ここまで おくるよ。また あそびに おいで！'); fo.follow(false); st.follower = null; fo = null; }
    await this.rideScene(fo, [['', pick(['まどに うつる まちの あかりが、すこしずつ ちいさくなる。', 'ガタン…… ゴトン…… なつかしい しおの におい。', 'あたたかい せきで、うとうと してしまった。'])]]);
    this.parkTrain(); g.addHours(1); this.zone = ''; this.schedule(true); this.bring(20.2, 0.9, 51.3, 0);
    if (!this.endings().trip && this.tripReady()) { await this.evTripEnd(); }
    if (f.bossWon && !f.ryuSeen) { await this.evRyuMeet(); return; }
    await g.ui.fade(false); g.ui.toast('ねこのまちに かえって きた', 'good');
  },
  tripReady() { const f = this.st.flags; return f.cityView && f.sushi && f.cafeDone && this.nCity() >= 3; },
  async evTripEnd() {
    const g = this.g, st = this.st; g.ui.hud(false); g.rig.cine = { pos: V(18.2, 1.75, 53.3), look: V(20.6, 1.3, 51.2), fov: 50, snap: true }; g.player.pose = 'sit'; await g.ui.fade(false);
    await this.say('', 'プシューッ。\nドアが あいて、しおの においが とびこんできた。'); const e = g.npcs.people.eki; if (e.active) { e.wave = 2; await this.say('えきちょうさん', 'おかえり。いい たびだったかい？'); }
    await this.say('', `${st.name}は、ひとこえ 「にゃあ」と こたえた。`); g.player.cat.play('meow', 0.8); g.audio.meow(1, 1.1, 0.18); await g.wait(0.8);
    await this.finale('trip', ['たかい タワーから みた けしき。\nおすしの あじ。よこちょうの おと。\nはじめて あった ねこたち。', 'とおくへ いって、はじめて わかった。\nこの まちの しおの においが、\nこんなにも なつかしい ことを。']);
    g.rig.cine = null; g.player.pose = 'stand'; g.rig.snap(g.player); this.xp(30); this.give('matatabi', 2); g.ui.hud(true); if (!(st.flags.bossWon && !st.flags.ryuSeen)) await g.ui.fade(false);
  },

  // ================= ひかりまちの できごと =================
  async towerRide(up) {
    const g = this.g, P = g.town.points, q = up ? P.towerLift : P.towerDoor; g.audio.bell(); await g.ui.fade(true, up ? 'ウィーン…… ぐんぐん のぼる' : 'ウィーン……'); this.bring(q.x, q.y, q.z + (up ? 0.6 : 0.4), 0); await g.wait(0.5); await g.ui.fade(false); g.audio.bell(); if (up) g.ui.toast('てんぼうだい（ちじょう 36メートル）');
  },
  async evView() {
    const g = this.g, st = this.st, f = st.flags, pl = g.player, P = g.town.points.towerView, n = this.night; g.ui.hud(false); await g.ui.fade(true);
    pl.m.place(P.x, P.y, P.z - 0.2, 0); pl.pose = 'sit'; g.rig.cine = { pos: V(P.x + 0.9, P.y + 0.75, P.z - 2.6), look: V(P.x - 0.4, P.y - 0.15, P.z + 3), fov: 56, snap: true }; await g.ui.fade(false);
    await this.say('', 'てすりの すきまから、そっと したを のぞいてみた。'); g.rig.cine = { pos: C(-15.4, 37.4, -8.4), look: C(-9, 0, 13), fov: 62, snap: true }; await g.wait(0.1); g.rig.cine = { pos: C(-12.5, 37.4, -8.4), look: C(-5, 0, 14), fov: 62, rate: 0.25 };
    await this.say('', n ? 'めの したに、ひかりの うみが ひろがっていた。\nまどの ひとつひとつに、だれかが くらしている。' : 'えきも、こうえんも、くるまも、\nぜんぶ おもちゃみたいに ちいさい。'); g.rig.cine = { pos: V(P.x + 0.9, P.y + 0.75, P.z - 2.6), look: V(P.x - 0.4, P.y - 0.15, P.z + 3), fov: 56, snap: true }; await this.say('', 'うみの ずっと むこうに、ねこのまちが ある。');
    if (!f.cityView) { f.cityView = 1; this.xp(8); g.audio.chime('spot'); } await g.ui.fade(true); g.rig.cine = null; pl.pose = 'stand'; g.rig.snap(pl); g.ui.hud(true); await g.ui.fade(false);
  },
  async evDrink() { const g = this.g, st = this.st, F = g.town.points.fountain, pl = g.player; pl.m.yaw = Math.atan2(F.x - pl.pos.x, F.z - pl.pos.z); pl.forcePose = 'eat'; g.audio.splash(); await g.wait(1.3); pl.forcePose = null; await this.say('', 'つめたい みずが、のどを とおっていく。'); if (!st.daily.fnt) { st.daily.fnt = 1; st.hunger = Math.min(100, st.hunger + 6); st.hp = Math.min(this.maxHp(), st.hp + 6); } },
  async evPoster() {
    const g = this.g, st = this.st, f = st.flags; await this.say('', 'はりがみが ある。\n『ねこを さがしています。\n　なまえは コハク。まるい すずの くびわ。ユイ』');
    if (!f.kohakuMet) { await this.say('', 'しらない ねこだ。……どこかで あったら、おしえて あげよう。'); return; }
    if (f.kohakuHome) { await this.say('', 'すみっこに、ちいさく かきたして ある。\n『みつかりました！ ありがとう！』'); return; }
    if (st.follower === 'kohaku') await this.say('コハク', 'わたしだ！ ……ユイちゃん、さがして くれてるんだ。'); else await this.say('', 'えきに いた、あの ねこの ことだ！');
    if (!f.poster) { f.poster = 1; this.xp(4); g.audio.chime('quest'); g.ui.toast('すしやの たいしょうや、ねこカフェの ふわりさんに きいてみよう', 'good'); }
  },
  async kohakuTalk(c) { // おうちに かえる まえ
    const g = this.g, st = this.st, f = st.flags; g.audio.meow(1.4, 0.8, 0.13);
    if (!f.kohakuMet) {
      await this.say('', 'ももいろの くびわの ねこが、ふるえている。\nこの まちでは みない かおだ。'); await this.say('コハク', 'みぃ…… わたし、コハク。\nちょうちょを おいかけて いたら、でんしゃの なかで……');
      await this.say('コハク', 'ドアが あいたら、しらない まちだったの。\nひかりまちに、かえりたいよう……'); f.kohakuMet = st.day; this.xp(4); g.audio.chime('quest');
    } else if (st.follower === 'kohaku') { await this.say('コハク', !g.cityOn ? (f.fueDone ? 'でんしゃに のれば、かえれるんだよね？' : 'えきちょうさんと なかよく なったら、\nでんしゃに のせて くれるかな……') : f.houseHint ? 'いけがきの ある、あかい やねの おうち……。\nうん、そこだよ！' : f.poster ? 'ユイちゃんの ことを しってる ひと、いるかな。' : 'えきまえの けいじばん、みてみよう？'); const v = await this.ask('コハク', [{ label: 'いこう！', value: 1 }, { label: 'ここで すこし まっていて', value: 0 }]); if (v === 0) { st.follower = null; c.follow(false); await this.say('コハク', 'うん。えきの まえで まってるね。'); } return; }
    if (!f.fueDone) await this.say('', 'でんしゃに のるには、えきちょうさんと なかよく なる ひつようが ありそうだ。');
    const v = await this.ask('コハクを おうちへ おくって あげる？', [{ label: 'いっしょに いこう', value: 1 }, { label: 'あとで', value: 0 }]); if (!v) { await this.say('コハク', 'みぃ…… まってるね。'); return; }
    if (st.follower) g.npcs.cats[st.follower].follow(false); st.follower = 'kohaku'; c.follow(true); await this.say('コハク', 'ほんとう？ ありがとう！\nぜったい はなれないから！'); g.ui.toast('コハクが ついてくる', 'love');
  },
  async evReunion() {
    const g = this.g, st = this.st, f = st.flags, k = g.npcs.cats.kohaku, h = g.npcs.people.yui, pl = g.player; await g.ui.fade(true); k.follow(false); k.hold = true; st.follower = null;
    const y = h.pos, a = h.yaw, fx = Math.sin(a), fz = Math.cos(a); k.place(y.x + fx * 1.5, 0.02, y.z + fz * 1.5, a + Math.PI); k.pose = 'stand'; pl.m.place(y.x + fx * 2.5 + fz * 0.7, 0.02, y.z + fz * 2.5 - fx * 0.7, a + Math.PI); pl.pose = 'sit';
    g.rig.cine = { pos: C(24.0, 1.1, 23.3), look: C(23.15, 0.5, 20.8), fov: 56, snap: true }; await g.ui.fade(false);
    if (!f.yuiMet) f.yuiMet = true; await this.say('', 'おんなのこが、はりがみの たばを かかえて うつむいている。'); g.audio.meow(1.4, 1.2, 0.18, 'amae'); k.cat.play('meow', 0.8); await this.say('コハク', 'みぃーーっ！'); h.jiggle(4); h.wave = 2.4; g.audio.human(2);
    await this.say('ユイ', '……コハク？ コハクなの！？'); k.hold = false; await k.goTo(y.x + fx * 0.55, y.z + fz * 0.55, 3.2); k.cat.play('rub', 1.4); g.audio.purr(2.4); h.nod = 0.5; h.jiggle(2.5); await g.wait(1.3);
    await this.say('ユイ', 'よかった…… よかったあ……！\nおかえり、コハク！'); await this.say('コハク', 'ただいま、ユイちゃん！\nこの ねこさんが つれてきて くれたの！'); pl.cat.play('meow', 0.7); g.audio.meow(1, 0.8, 0.15);
    await this.say('ユイ', `あなたが たすけて くれたのね。\nありがとう、ちいさな ヒーローさん。`); f.kohakuHome = st.day; st.aff.yui = (st.aff.yui || 0) + 3; await g.ui.fade(true); g.ui.hud(false);
    await this.finale('lost', ['まいごの ねこは、だいすきな ひとの うでの なかで、\nいつまでも のどを ならしていた。', 'かえる ばしょが あること。\nまっていて くれる ひとが いること。\nそれは、せかいで いちばん あたたかい。']);
    k.hold = false; this.schedule(true); k.setAnchor('kohakuHome', true); g.rig.cine = null; pl.pose = 'stand'; g.rig.snap(pl); g.ui.hud(true); this.addRel('kohaku', 60); this.xp(30); this.give('matatabi', 3); await g.ui.fade(false);
  },
  // はじめて あう まちの ねこ
  talk4(c) {
    const f = this.st.flags, id = c.id;
    if (id === 'kohaku' && !f.kohakuHome) return this.kohakuTalk(c);
    if (c.skipN) return null; if (c.def.area) return this.talkN(c); if (c.def.island && f.crowned && !this.st.daily['kg_' + id]) return this.kingGreet(c);
    if (c.def.sky) return this.talk12(c);
    if (['jazz', 'coco', 'ginji'].includes(id) && !f['met_' + id]) return this.evMeetCity(c);
    if (id === 'jazz' && this.night && !this.st.daily.jazz) return this.evJazz(c);
    return this.talk5(c) || this.talk7(c) || this.talk8(c) || this.talk9(c) || this.talk10(c) || this.talk11(c);
  },
  async evMeetCity(c) {
    const g = this.g, st = this.st, f = st.flags, id = c.id; g.audio.meow(c.def.voice, 0.8, 0.14);
    if (id === 'jazz') { await this.say('？？？', 'なぁーお。……みない しっぽだな。'); await this.say('ジャズ', 'おれは ジャズ。よこちょうの やねが すみかさ。\nよるに なると、したの みせから いい おとが きこえてくる。'); }
    else if (id === 'coco') { await this.say('？？？', 'いらっしゃいませ、にゃふっ！'); await this.say('ココ', 'わたし ココ！ この カフェで はたらいてるの。\nおしごとは、ねることと なでられること！'); }
    else { await this.say('？？？', 'おう、とまりな。\nここは たいしょうの みせの まえだ。'); await this.say('ギンジ', `おれは ギンジ。この とおりの まとめやくだ。\n……ねこのまちから きた？ とおい ところを よく きたな。`); }
    await this.say('', `${st.name}は、ゆっくり まばたきを して あいさつした。`); f['met_' + id] = 1; this.addRel(id, 20); this.xp(5); if (this.nCity() === 3) g.ui.toast('ひかりまちの ねこ みんなに あった！', 'love');
  },
  async evJazz(c) {
    const g = this.g, st = this.st, a = g.audio; st.daily.jazz = 1; await this.say('ジャズ', 'しっ。……はじまるぜ。'); g.player.pose = 'sit'; c.pose = 'sit';
    const bar = [[220, 0], [277, 0.18], [330, 0.36], [392, 0.54], [370, 0.86], [330, 1.04], [277, 1.4], [294, 1.7], [349, 1.88], [440, 2.06], [523, 2.24], [494, 2.6], [440, 2.9], [349, 3.2], [330, 3.6]]; for (const [f0, at] of bar) a.tone(f0, 0.42, { type: 'triangle', vol: 0.09, at, a: 0.01 }); for (let i = 0; i < 8; i++) a.tone([110, 138, 164, 185][i % 4], 0.4, { vol: 0.09, at: i * 0.48, a: 0.01 });
    await g.wait(4.2); await this.say('', 'ドアの すきまから、あまい おとが もれてくる。\nしっぽが かってに ゆれてしまう。'); await this.say('ジャズ', 'わるくないだろ？ ……また きけよ。'); st.flags.jazzNight = 1; g.player.pose = 'stand'; this.addRel('jazz', 12); this.xp(5); st.hp = this.maxHp();
  },
  // ひかりまちの ひと
  human4(h) { if (h.def.area) return this.humanN(h); const kg = this.kingHuman(h); if (kg) return kg; return h.id === 'yui' ? this.yui(h) : h.id === 'taisho' ? this.taisho(h) : h.id === 'fuwa' ? this.fuwa(h) : this.human5(h) || this.human6(h) || this.human7(h) || this.human8(h) || this.human9(h) || this.human10(h) || this.human11(h) || (h.city ? this.cityWalker(h) : null); },
  async cityWalker(h) { const g = this.g, d = this.st.daily; g.audio.meow(1, 0.7, 0.13); g.player.cat.play('meow', 0.6); h.wave = 1.2; h.jiggle(); h.pause = 5; await g.wait(0.4); await this.say(h.name, pick(['わ、ねこ！ しゃしん とっても いい？', 'こんな おおどおりに ねこが。\nくるまに きを つけてね。', 'タワーの うえから みる ゆうひは さいこうだよ。', 'よこちょうの やきとりは おいしいんだ。\n……ねこには ないしょか。', 'いそがしい まいにちだけど、\nねこを みると ほっと するなあ。'])); if (!d.cbo && Math.random() < 0.4) { d.cbo = 1; await this.say('', 'バッグから ちいさな ささみを わけて くれた。'); await this.eat(14); } },
  async askHouse(who) { // コハクの おうちの てがかり
    const st = this.st, f = st.flags, g = this.g; if (!f.poster || f.kohakuHome || !f.kohakuMet) return;
    await this.say('', st.follower === 'kohaku' ? 'コハクが、くびわの すずを ちりんと ならした。' : `${st.name}は、はりがみの ほうを みて ないた。`);
    if (who === 'taisho') await this.say('たいしょう', 'おっ、ユイちゃんが さがしてる ねこか！\nひがしの はずれ、いけがきの ある あかい やねの いえだ。\nはやく つれてって やんな！'); else await this.say('ふわりさん', 'まあ、コハクちゃんの こと？\nユイちゃんの おうちは、コンビニの うらの さき。\nいけがきと、あかい やねが めじるしよ。');
    if (!f.houseHint) { f.houseHint = 1; this.xp(4); g.audio.chime('quest'); g.ui.toast('ひがしの、いけがきの ある あかい やねの いえへ', 'good'); }
  },
  async yui(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle(); f.yuiMet = true;
    if (!f.kohakuHome) { await this.say('ユイ', 'ねこちゃん…… うちの コハクを みなかった？\nもう なんにちも かえって こないの。'); await this.say('', f.kohakuMet ? 'コハクを ここまで つれて こよう！' : 'おんなのこは、とても さびしそうだ。'); return; }
    for (;;) {
      const late = st.clock >= 17 || st.clock < 5, v = await this.ask('ユイ', [{ label: 'あしに すりすり する', value: 1 }, { label: 'おやつを もらう', disabled: !!d.yuiFood, sub: d.yuiFood ? 'また あした' : '', value: 2 }, { label: late ? 'ユイの いえに とめてもらう' : 'ユイの いえで ひるねする', sub: late ? 'コハクと いっしょに' : '1じかんくらい', value: 3 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { await this.rub(h); await this.say('ユイ', pick(['ヒーローさん、いらっしゃい！', 'コハクと なかよく してくれて ありがとう。', 'きょうは とまって いく？'])); }
      else if (v === 2) { d.yuiFood = 1; st.aff.yui = (st.aff.yui || 0) + 1; await this.say('ユイ', 'とっておきの おやつ、どうぞ！'); await this.eat(30); }
      else { await this.say('ユイ', late ? 'いいよ！ コハクの となりに、ざぶとん おいて あげる。' : 'いいよ。えんがわの ざぶとん、つかって。'); await this.say('', late ? 'ユイの へやの すみで、コハクと ならんで まるくなった。\nちいさな すずが、ちりんと なった。' : 'ひだまりの ざぶとんで、めを とじた。'); await this.sleep('ユイの いえ', !late); if (late && !f.yuiStay) { f.yuiStay = 1; this.xp(6); } st.aff.yui = (st.aff.yui || 0) + 1; return; }
    }
  },
  async taisho(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; if (!f.taishoMet) { f.taishoMet = true; g.audio.human(1); h.jiggle(); await this.say('たいしょう', 'へい らっしゃい！ ……おっ、ねこの おきゃくさんか。\nうちは ぎょうぎの いい こには やさしいよ。'); }
    await this.askHouse('taisho');
    for (;;) { const v = await this.ask('すしやの たいしょう', [{ label: 'ぎょうぎよく すわって まつ', sub: d.sushi ? 'きょうは もう たべた' : '', disabled: !!d.sushi, value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { d.sushi = 1; g.player.pose = 'sit'; await g.wait(1.4); const t = pick(['まぐろ', 'サーモン', 'たい', 'あじ']); await this.say('たいしょう', `いい しせいだ！ よし、${t}の はしっこ、おまち！`); g.player.pose = 'stand'; await this.eat(45); await this.say('', 'とろける……！\nこんな さかな、うまれて はじめてだ。'); if (!f.sushi) { f.sushi = 1; this.xp(8); } st.aff.taisho = (st.aff.taisho || 0) + 1; }
      else { await this.rub(h); await this.say('たいしょう', pick(['おっと、けが ネタに はいっちまう！ がはは！', 'ギンジの ともだちかい？ あいつは うちの かんばんだ。'])); } }
  },
  async fuwa(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; if (!f.fuwaMet) { f.fuwaMet = true; g.audio.human(2); h.jiggle(); await this.say('ふわりさん', 'あら、かわいい おきゃくさま。\nここは ねこも ひとも、ゆっくり する ところよ。'); }
    await this.askHouse('fuwa');
    for (;;) { const v = await this.ask('ふわりさん　（ねこカフェ ふわり）', [{ label: 'カフェで ひとやすみ する', sub: d.cafe4 ? 'きょうは もう した' : '', disabled: !!d.cafe4, value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { d.cafe4 = 1; await this.say('ふわりさん', 'ミルクを どうぞ。……はい、なでなで。'); g.player.cat.play('rub', 1.2); g.audio.purr(2.2); await g.wait(1.2); await this.eat(24); await this.say('', 'ぽかぽかの ひだまり。ゆっくりの おんがく。\nとなりで、しらない ねこが ねいきを たてている。'); st.hp = this.maxHp(); g.addHours(1); if (!f.cafeDone) { f.cafeDone = 1; this.xp(8); } st.aff.fuwa = (st.aff.fuwa || 0) + 1; }
      else { await this.rub(h); await this.say('ふわりさん', pick(['ふわふわねえ。うちの こに なる？ なんてね。', 'ココと なかよく してくれて うれしいわ。'])); } }
  },

  // ================= みんな ともだち =================
  // まるく あつまる（つかった ねこの リストを かえす）
  circle(ids, cx, cz, r, a0 = 0, pose = 'sit') {
    const g = this.g, N = g.npcs.cats, L = ids.filter((k) => N[k]); L.forEach((id, i) => { const a = a0 + (i / L.length) * Math.PI * 2, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, c = N[id], k = 'cir_' + id; if (c.mode === 'follow') c.mode = 'idle'; ANCHORS[k] = { x, y: 0, z, yaw: 0, r: 0, poses: [pose], keepAwake: true }; c.setAnchor(k, true); c.t = 999; c.pose = pose; c.hold = true; c.face(cx, cz); }); return L;
  },
  release() { const g = this.g; for (const c of g.npcs.all()) { c.hold = false; c.forcePose = null; } this.st.follower = null; this.st.walk = false; g.rig.cine = null; g.player.pose = 'stand'; g.player.forcePose = null; g.player.lookAt = null; },
  async evFriends() {
    const g = this.g, st = this.st, N = g.npcs.cats, pl = g.player, nm = st.name; await g.ui.fade(true, 'みんなの あきち'); g.ui.hud(false);
    const ids = ['mikeba', 'mugi', 'chibi', 'mame', 'yuki', 'hachi', 'nagi', 'maru', 'ryu', 'gonzo', 'saba', 'luna'], X = 13.0, Z = 30.4; const L = this.circle(ids, X, Z, 2.1, Math.PI + 0.26); st.kids.forEach((_, i) => { const c = N['kid' + i]; if (!c) return; ANCHORS['cir_k' + i] = { x: X - 0.5 + i * 0.5, y: 0, z: Z - 0.75, yaw: 0, r: 0, poses: ['sit'], keepAwake: true }; if (c.mode === 'follow') c.mode = 'idle'; c.setAnchor('cir_k' + i, true); c.t = 999; c.hold = true; c.face(X, Z); });
    for (const k of [...KINGS, 'nora1', 'nora2', 'nora3']) N[k].setAnchor(''); pl.m.place(X, 0.02, Z, 0.3); pl.pose = 'sit'; g.rig.cine = { pos: V(X + 0.6, 2.9, Z + 4.7), look: V(X, 0.1, Z + 0.7), fov: 50, snap: true }; await g.ui.fade(false);
    await this.say('', 'あきちに、まちじゅうの ねこが あつまっていた。'); await this.say('ムギ', `せーのっ、${nm}、いつも ありがとう！`); for (const id of L) { const c = N[id]; g.timers.push({ t: Math.random() * 0.9, fn: () => { c.cat.play('meow', 0.8); g.audio.meow(c.def.voice, 0.9, 0.08); } }); } await g.wait(1.2);
    await this.say('サバ', 'べ、べつに おれは…… たまたま とおりかかった だけだ。'); await this.say('チビ', 'みー！ サバにいちゃん、あさから まってたよ！'); await this.say('ゴンゾウ', 'ガハハ！ おれさまも、さかなを もってきて やったぜ！'); await this.say('ナギ', 'みなとの とれたてだよ。えんりょしないで おたべ。'); await this.say('リュウ', 'フッ。……わるくない まちだ。'); await this.say('ミケばあ', `はじめて きた ひは、ひとりぼっち だったのにのう。\nふぉふぉ。${nm}が、みんなを つないで くれたんじゃ。`); pl.forcePose = 'eat'; g.audio.eat(); await g.wait(1.4); pl.forcePose = null;
    // ねこだんご
    await g.ui.fade(true, 'おなかいっぱい……'); this.circle(ids, X, Z, 0.62, 0.2, 'sleep'); ids.forEach((id, i) => { const c = N[id], a = (i / 12) * Math.PI * 2 * 2, r = i < 6 ? 0.38 : 0.7; c.place(X + Math.sin(a + (i < 6 ? 0 : 0.5)) * r, 0, Z + Math.cos(a + (i < 6 ? 0 : 0.5)) * r, a + Math.PI / 2); c.forcePose = 'sleep'; }); st.kids.forEach((_, i) => { const c = N['kid' + i]; if (c) { c.place(X - 0.3 + i * 0.3, 0, Z + 0.98, 1.2 + i); c.forcePose = 'sleep'; } }); pl.m.place(X, 0.02, Z, 1.2); pl.forcePose = 'sleep'; g.rig.cine = { pos: V(X + 0.9, 2.15, Z + 2.3), look: V(X, 0, Z + 0.4), fov: 44, snap: true }; await g.wait(0.7); await g.ui.fade(false); g.audio.purr(3);
    await this.say('', 'すー…… すー……\nおおきな ねこの おだんごが、ひとつ できあがった。'); await g.wait(0.6);
    await this.finale('friends', ['ひとりで あるいた みちに、\nいつの まにか、たくさんの あしあとが ならんでいた。', 'けんかした ねこも、いじっぱりな ねこも、\nおなじ ひだまりで ねむれば、みんな ともだち。']);
    this.release(); this.schedule(true); pl.m.place(X, 0.02, Z + 1.2, 0); g.rig.snap(pl); st.hunger = 100; st.hp = this.maxHp(); this.xp(40); this.give('fish', 3); g.ui.hud(true); await g.ui.fade(false);
  },

  // ================= つぎの ボス =================
  heirOpts(i, o) { // こどもの メニューに たす
    const st = this.st, f = st.flags, d = st.daily, s = f.heirStep || 0; if (!st.boss || !f.kidsGrown || f.heir) return;
    if (!f.heirPick) { o.splice(1, 0, { label: '「ボスの ざ」の はなしを する', value: 'heir' }); return; }
    if (f.heirPick !== i + 1 || s >= 3) return; const no = !!d.heirL && s < 2;
    o.splice(1, 0, { label: ['しゅぎょう１　てあわせ', 'しゅぎょう２　ボスの こころえ', 'しゅぎょう３　なわばりを まわる'][s], sub: no ? 'つづきは また あした' : s === 2 ? `${this.nTour()}/4　いっしょに くいで つめを とぐ` : '', disabled: no, value: 'heir' });
  },
  async evHeirTalk(c, i) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, k = st.kids[i], s = f.heirStep || 0;
    if (!f.heirPick) {
      await this.say('', `${st.name}は、${k.name}の となりに すわって、\nまちを ながめた。`); const v = await this.ask(`${k.name}に、いつか ボスの ざを ゆずる？`, [{ label: `${k.name}に まかせたい`, value: 1 }, { label: 'もう すこし かんがえる', value: 0 }]); if (!v) return;
      await this.say(k.name, 'えっ…… ぼくが、ボスに？'.replace('ぼく', k.sex === 'f' ? 'わたし' : 'ぼく')); await this.say(k.name, '……うん。やってみたい！\nボスの しごと、ぜんぶ おしえて！'); f.heirPick = i + 1; f.heirStep = 0; f.heirTour = {}; g.audio.chime('quest'); g.ui.toast(`${k.name}の しゅぎょうが はじまった`, 'good'); return;
    }
    if (s === 0) {
      d.heirL = 1; await this.say(k.name, 'まずは てあわせ！ てかげん なしで おねがい！'); const r = await this.fight(c, { lv: clamp(st.lv - 4, 4, 12), intro: `${k.name}と てあわせだ！` }); if (r === 'run') { d.heirL = 0; await this.say(k.name, 'えっ、にげちゃうの！？'); return; }
      await this.say(k.name, r === 'win' ? 'はぁ、はぁ…… やっぱり つよいなあ！\nでも、ちょっとだけ みえたよ！' : 'かっ…… かった！？\n……いま、わざと まけたでしょ。'); f.heirStep = 1; this.xp(8); g.audio.chime('spot'); g.ui.toast('しゅぎょう１ おわり！ つづきは また あした', 'good');
    } else if (s === 1) {
      d.heirL = 1; await this.say(k.name, 'きょうは、ボスの こころえだね。'); let ok = 0;
      for (const q of TEACH) { const v = await this.ask(q.t, mix(q.o.map((label, n) => ({ label, value: n + 1 })))); if (v === 1) { ok++; await this.say(k.name, q.ok); } else await this.say(k.name, 'うーん…… ほんとうに それで いいのかな？'); }
      if (ok < 2) { await this.say(k.name, 'なんだか むずかしいや。\nもう いちど、よく かんがえて おしえて。'); d.heirL = 0; return; }
      f.heirStep = 2; this.xp(8); g.audio.chime('spot'); await this.say(k.name, 'つよいだけじゃ、ボスには なれないんだね。'); g.ui.toast('つぎは いっしょに 4つの くいを まわろう（おさんぽで つれていける）', 'good');
    } else { await this.say(k.name, 'なわばりの みまわりだね！ ついていく！'); st.walk = true; st.kids.forEach((_, j) => { const q = g.npcs.cats['kid' + j]; if (q && (!q.active || q.dist > 8)) this.kidBeside(q, j); else if (q) q.follow(true); }); g.ui.toast('4つの くいで いっしょに つめを とごう', 'good'); }
  },
  async heirPost(q) { // くいを いっしょに まわる
    const g = this.g, st = this.st, f = st.flags, c = this.heirCat(); if (f.heirStep !== 2 || !c || c.mode !== 'follow' || c.dist > 6 || f.heirTour[q.id]) return false;
    f.heirTour[q.id] = 1; const n = this.nTour(); c.cat.play('swipe', 0.4); g.audio.noise(0.16, { f: 3000, to: 1200, q: 1.2, vol: 0.1 }); await g.wait(0.5);
    await this.say(c.name, ['ばりばり！ ……ここから みえる ところ ぜんぶ、\nボスが まもってるんだね。', 'ここの においも おぼえた！', 'してんのうの みんなにも、ちゃんと あいさつ しなきゃ。', 'これで 4つ ぜんぶ！\n……まちって、こんなに ひろかったんだ。'][n - 1]); this.xp(4); g.ui.toast(`${c.name}の みまわり（${n}/4）`, 'good');
    if (n >= 4) { f.heirStep = 3; await this.say(c.name, `ねえ、${st.name}。\nこんやの あきちで、もう いちど しょうぶして。\n……こんどは、ほんきで。`); g.audio.chime('quest'); g.ui.toast('よるの あきちで、さいごの しょうぶ', 'love'); } return true;
  },
  async evHeir() {
    const g = this.g, st = this.st, f = st.flags, N = g.npcs.cats, pl = g.player, nm = st.name, h = this.heirCat(), k = st.kids[f.heirPick - 1], hid = 'kid' + (f.heirPick - 1); await g.ui.fade(true, 'つぎの ボス'); const X = 13.2, Z = 30.4;
    const ids = ['mikeba', 'mugi', 'ibuki', 'yuki', 'luna', 'daigo', 'hachi', 'chibi', 'shino', 'saba', 'gonzo', 'gou'].filter((id) => !KINGS.includes(id) || st.kings[id]); const L = this.circle(ids, X, Z, 2.5, Math.PI + 0.26); st.kids.forEach((_, i) => { const c = N['kid' + i]; if (!c || 'kid' + i === hid) return; const a = 'cir_k' + i; ANCHORS[a] = { x: X + (i - 1) * 0.6 + 0.2, y: 0, z: Z - 1.75, yaw: 0, r: 0, poses: ['sit'], keepAwake: true }; if (c.mode === 'follow') c.mode = 'idle'; c.setAnchor(a, true); c.t = 999; c.hold = true; c.face(X, Z); });
    for (const id of ['nora1', 'nora2', 'nora3']) N[id].setAnchor(''); if (h.mode === 'follow') h.mode = 'idle'; ANCHORS.cir_h = { x: X + 0.6, y: 0, z: Z - 0.4, yaw: 0, r: 0, poses: ['stand'], keepAwake: true }; h.setAnchor('cir_h', true); h.t = 999; h.hold = true; pl.m.place(X - 0.5, 0.02, Z + 0.4, 0); h.face(pl.pos.x, pl.pos.z); pl.m.yaw = Math.atan2(h.pos.x - pl.pos.x, h.pos.z - pl.pos.z);
    const cam = () => { g.rig.cine = { pos: V(X + 1.5, 1.7, Z + 4.4), look: V(X, 0.25, Z - 0.2), fov: 48, snap: true }; }; cam(); await g.ui.fade(false);
    await this.say('ミケばあ', 'みな、そろったの。\nこんやは、おやと この さいごの しゅぎょうじゃ。'); await this.say(k.name, `……${nm}。ぜんりょくで いくよ！`); const v = await this.ask('さいごの しょうぶを はじめる？', [{ label: 'かかって こい！', value: 1 }, { label: 'もう すこし まって', value: 0 }]);
    if (!v) { await this.say(k.name, 'うん。……まってるね。'); this.release(); this.heirWait = true; this.schedule(true); g.rig.snap(pl); return; }
    h.hold = false; const r = await this.fight(h, { lv: clamp(st.lv, 10, 18), canRun: false, intro: `つぎの ボスを かけて、${k.name}と さいごの しょうぶ！` }); cam(); h.hold = true;
    if (r === 'win') { await this.say(k.name, 'ぜぇ、ぜぇ…… まだ、たてる……！\nなんどでも、たちあがるよ！'); await this.say('', `${nm}は、その めを じっと みた。\nむかしの じぶんと、おなじ めを していた。`); }
    else { await this.say('', `${nm}は ころんと ひっくりかえった。\nよぞらの つきが、とても きれいだった。`); await this.say(k.name, 'か…… かった……！'); }
    await this.say('ゴンゾウ', 'ガハハ！ もんくなしだ！\nおれさまの みこんだ ボスの こどもだけは あるぜ。'); await g.ui.fade(true); g.ui.hud(false);
    h.setAnchor('heirPipe', true); h.t = 999; h.hold = true; h.pose = 'sit'; pl.m.place(15.9, 0.02, 32.3, 0.65); pl.pose = 'sit'; for (const id of L) { N[id].face(17.2, 34.0); } h.face(13.2, 30.4); g.rig.cine = { pos: V(14.7, 1.75, 31.5), look: V(17.15, 2.2, 34.0), fov: 40, snap: true }; await g.wait(0.3); await g.ui.fade(false);
    await this.say('', `どかんの うえに、${k.name}が のぼった。\nちいさかった せなかが、つきの ひかりで おおきく みえる。`); await this.say('ミケばあ', `きょうから この まちの ボスは、${k.name}じゃ！`); h.cat.play('meow', 1); g.audio.meow(1.25, 1.3, 0.2); for (const id of L) { const c = N[id]; g.timers.push({ t: 0.4 + Math.random(), fn: () => { c.cat.play('meow', 0.8); g.audio.meow(c.def.voice, 1, 0.08); } }); } await g.wait(1.7);
    await this.say(k.name, `みんな、よろしく！\n……それと、${nm}。いままで ありがとう！`); f.heir = st.day; f.heirName = k.name;
    await this.finale('heir', [`ボスの ざは、おやから こへ。\n${nm}は、いちばん うしろの せきから、\nあたらしい ボスの せなかを ながめていた。`, 'もう、まもらなくても いい。\n……でも あしたの あさは、\nいつもの くいで つめを といで いこう。']);
    this.release(); this.schedule(true); pl.m.place(14.4, 0.02, 31.6, 0); g.rig.snap(pl); this.xp(50); this.give('matatabi', 3); g.ui.hud(true); await g.ui.fade(false); g.ui.toast(`${k.name}が あたらしい ボスに なった`, 'love');
  },
};
