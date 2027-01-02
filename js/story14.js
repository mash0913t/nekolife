// ねこの おうこく：しまの ぬしに なった ねこが、にんげんを おいだして、ねこだけの くにを つくる
// はじまる じょうけん：f.islandKing（しまの ぬし）＋ オーラを まとって いる（hasAura）。Story の なかみに まぜて つかう
// しまの まんなかからの いちで かく（this.at / this.pose / this.cam が せかいの いちに なおす）
import { NEW, ofArea } from './cast2.js';
import { pick, rand } from './util.js';

const KME = [-500.6, 0.03, 405.2], KFOE = [-499.4, 0.03, 405.2];
const SUB = ['iwao', 'funa', 'shio', 'nami', 'kombu', 'ebi', 'uni', 'tako', 'wakame', 'hotate'];
const OPS = ['k_song', 'k_himono', 'k_net', 'k_futon'];
// さいばん：[うったえ, もうひとり, えらぶ こと [なまえ, けっか, xp]]
const COURT = [
  ['コンブ', 'もぐ！ おれの さかなを、エビが たべたんだ！', 'エビ', 'だって、ずっと おいて あったから……', [['はんぶんこに しなさい', 'ふたりは さかなを わけて、なかよく たべた。', 25], ['つった ねこの ものだ', 'エビは しょんぼり。でも コンブが しっぽを ひとくち くれた。', 18], ['おうさまが たべる', 'ふたりは ぽかーん。……そして、みんなで おおわらい。', 12]]],
  ['ウニ', 'ワカメの いびきが うるさくて ねむれねえ！', 'ワカメ', 'まあ！ わたくし、いびきなんて かきません！', [['みんなで いびきを きいて みよう', 'その よる、いちばん うるさかったのは…… ウニだった。', 25], ['ねる ばしょを はなす', 'しずかに なった。……でも、ちょっと さみしそうだ。', 15], ['いびき たいかいを ひらく', 'ゆうしょうは フナじい。やまが ゆれた。', 22]]],
  ['ナミ', 'この ひなたは、わたしが さきに みつけたのに〜。', 'ホタテ', 'ぷぅ。おれの おしりの かたちに なってる。', [['くっついて ねれば いい', 'ふたりは くっついて、すぐに ねて しまった。あったかそう。', 25], ['じゅんばんに つかう', 'ひるまで ナミ、ひるから ホタテ。ちゃんと まもって いる。', 20], ['おひさまに きいて みる', 'おひさまは うごいて、ひなたは シオの ところへ いった。', 14]]],
  ['シオ', 'タコが、わたしの ひみつを みんなに しゃべったの！', 'タコ', 'んー。ひみつって しらなかったのよ。', [['ちゃんと あやまろう', 'タコは ごめんねと いった。シオは しっぽで おでこを ぽん。', 25], ['おうさまの ひみつも はなす', 'かつおぶしを かくして いる ことが、みんなに ばれた。', 20], ['ひみつを きいて みる', '「ほんとは、およげない」……みんな しってた。', 15]]],
  ['イワオ', 'ヴゥ…… だれかが、おれの いわに はなを うえた。', 'エビ', 'イワオさん、ひとりで さみしそうだったから……', [['すてきな プレゼントだ', 'イワオは だまって、はなに みずを やりに いった。', 28], ['ほかの ところに うえる', 'イワオは「……べつに、いやとは いって ない」と いった。', 20], ['もっと うえよう', 'いわが はなばたけに なった。イワオは まんなかで まるく なって いる。', 24]]],
];

export const Kingdom = {
  royalSet(a) {
    const g = this.g, st = this.st, f = st && st.flags; if (!f) return; if (a === 'island' && f.crowned) g.npcs.need('royal'); this.kingT = 0; this.buildSet(a);
  },
  kName() { return (this.st.kingdom && this.st.kingdom.name) || 'ねこの おうこく'; },

  // ---- みはり。true なら この フレームは おしまい ----
  kingUpdate(dt) {
    const g = this.g, st = this.st, f = st.flags, pl = g.player, c = st.clock; if (!pl.m.grounded || g.mode !== 'play' || g.live.sail || this.course) return false; this.kingT = (this.kingT || 0) + dt; if (this.kingT < 2.5) return false;
    const go = (fn) => { this.kingT = -4; this.run(() => fn.call(this)); return true; };
    if (!f.crowned) {
      if (!f.islandKing || !this.hasAura()) return false;
      if (!f.kStep && f.kNo !== st.day && c >= 6 && c < 22) return go(this.evRise);
      if (f.kStep === 1 && OPS.every((k) => f[k])) return go(this.evRobo);
      if (f.kStep === 2 && f.kRobo !== st.day && c >= 6 && c < 21) return go(this.evRobo);
      if (f.kStep === 3) return go(f.humansOut ? this.evCrown : this.evLeave); return false;
    }
    const n = st.kingdom.items.length; st.royal = st.royal || {}; for (const id of ofArea('royal')) if (NEW[id].res && n >= NEW[id].res && !st.royal[id]) return go(() => this.evSettle(id));
    if (!f.pirateWon && st.day > f.crowned && f.kPirate !== st.day && c >= 7 && c < 19) return go(this.evPirate);
    if (!f.kEnvoy && f.pirateWon && st.day > f.pirateWon && c >= 7 && c < 18) return go(this.evEnvoy);
    return false;
  },

  // しまの ねこを はんえんに ならべる（まんなかは (0, z0)、みなみを むく）
  subjects(z0 = 2.2, r = 3.4, skip = ['iwao']) { const L = SUB.filter((k) => !skip.includes(k)), pl = this.g.player.pos, o = this.origin; L.forEach((id, i) => { const a = Math.PI * (0.06 + (0.88 * i) / (L.length - 1)), x = Math.cos(a) * r, z = z0 - Math.sin(a) * r * 0.55 + 1; this.pose(id, x, 0.03, z, Math.atan2(pl.x - o.x - x, pl.z - o.z - z), 'sit', pl); }); },
  async sceneEnd(x, z, yaw = Math.PI, y = 0.03) { const g = this.g; await g.ui.fade(true); this.free(); const q = this.at(x, y, z); this.bring(q.x, q.y, q.z, yaw); this.camOff(); g.ui.hud(true); await g.ui.fade(false); },
  put(x, z, yaw, y = 0.03) { const q = this.at(x, y, z); this.bring(q.x, q.y, q.z, yaw); },

  // ---- けっき ----
  async evRise() {
    const g = this.g, st = this.st, f = st.flags; await g.ui.fade(true); this.put(0, 4.6, Math.PI); this.subjects(1.6, 3.6); this.pose('iwao', 0, 0.03, 2.9, 0, 'stand', g.player.pos); g.ui.hud(false); this.cam([-4.6, 2.2, 9.4], [0, 0.4, 2.4], { snap: true, fov: 52 }); await g.wait(0.2); await g.ui.fade(false);
    await this.say('イワオ', 'ぬしさま。しまの みんなで、はなしあった。'); await this.say('ワカメ', 'この しまには、むかし ひとが たくさん いました。\nいまは おばあと リョウだけ。'); await this.say('ウニ', 'ひものは みはられる。ふとんは かして くれねえ。\nあさは そうじきが ガーガー うるせえ！');
    await this.say('イワオ', 'その むらさきの オーラを みて、みんな きめた。\n…………この しまを、ねこだけの くにに しよう。'); this.cam([1.4, 1.0, 1.6], [0, 0.35, 4.4], { fov: 42 }); await this.say('エビ', 'ぬしさまが、おうさまだ！');
    const v = await this.ask('にんげんを おいだして、ねこの おうこくを つくる？', [{ label: 'やろう！ ねこの くにを つくる！', value: 1 }, { label: 'いまは やめておく', value: 0 }]);
    if (!v) { f.kNo = st.day; await this.say('イワオ', '……わかった。きが かわったら、また あつまろう。'); } else {
      f.kStep = 1; g.audio.chime('quest'); g.player.cat.play('meow', 0.6); g.audio.meow(1, 1, 0.2); await this.say('フナじい', 'ふぉっふぉ。けがを させては いかんぞ。\nねこらしく、いたずらで おいだすのじゃ。'); await this.say('ウニ', 'さくせんは 4つ！\nよなかの だいがっしょう。ひもの ぜんぶ いただき。\nあみ からませ。おばあの ふとん せんりょう！');
      g.ui.toast('「ねこの おうこく」さくせん かいし！ メニューの「やること」を みよう', 'love');
    }
    await this.sceneEnd(0, 4.6);
  },

  // ---- E で できること ----
  objsKing() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; if (!g.islandOn) return []; const P = this.P(), op = (k) => f.kStep === 1 && !f[k] && this.hasAura(), digs = [[-8.5, 12], [20, 8], [-27, -6], [27, 7.5], [9, 18]], q = digs[st.day % digs.length];
    return [
      { p: this.at(0, 0.03, 5), r: 2.2, label: 'よなかの だいがっしょうを はじめる', first: true, show: () => op('k_song') && this.night, fn: () => this.opSong() },
      { p: P.himono, r: 2.4, label: 'ひもの ぜんぶ いただき さくせん', first: true, show: () => op('k_himono'), fn: () => this.opHimono() },
      { p: this.at(-1.8, 0.03, 23), r: 1.7, label: 'リョウの あみを からませる', first: true, show: () => op('k_net'), fn: () => this.opNet() },
      { p: this.at(7.0, 0.03, 9.5), r: 1.5, label: 'おばあの ふとんを せんりょうする', first: true, show: () => op('k_futon'), fn: () => this.opFuton() },
      { p: this.at(7.0, 0.03, 9.5), r: 1.3, label: 'ねこの べっそうで ねる', show: () => !!f.humansOut, fn: () => this.sleep('おばあの ふとん') },
      { p: this.at(q[0], 0.02, q[1]), r: 1.3, label: 'あやしい じめんを ほる', show: () => !!f.crowned && !d.k_dig, fn: () => this.evDig() },
      { p: this.at(-3, 0.03, 19.4), r: 1.4, label: 'しまの みまわりを する', show: () => !!f.crowned && !d.k_patrol && !this.course, fn: () => this.evPatrol() },
    ];
  },
  goalsKing() {
    const st = this.st, f = st.flags; if (!f.kStep && !f.crowned) return []; const n = st.kingdom ? st.kingdom.items.length : 0, r = Object.keys(st.royal || {}).length, all = ofArea('royal').filter((k) => NEW[k].res).length, L = [['よる、ひろばで だいがっしょう する', !!f.k_song], ['ひものを ぜんぶ いただく', !!f.k_himono], ['さんばしの ちかくの あみを からませる', !!f.k_net], ['おばあの ふとんを せんりょうする', !!f.k_futon]];
    if (f.kStep >= 2) L.push(['ネコすいとりロボを とめる', f.kStep >= 3]); if (!f.crowned) return L;
    L.push(['おうさまに なる', true], [`しまに ものを 10こ おく（${Math.min(10, n)}/10）`, n >= 10], [`しまに ものを 30こ おく（${Math.min(30, n)}/30）`, n >= 30], [`あたらしい じゅうみんを むかえる（${r}/${all}）`, r >= all], [`ぎょくざで さいばんを する（${Math.min(5, st.courts || 0)}/5）`, (st.courts || 0) >= 5], ['よる、おうこく まつりを ひらく', !!f.kFes], ['しまの みまわりを 50びょうで おわらせる', !!f.kPatrol]);
    if (f.kPirate) L.push(['かいぞくねこから しまを まもる', !!f.pirateWon]); if (f.kEnvoy) L.push(['まちからの ししゃを むかえる', true]); return L;
  },

  // ---- 4つの さくせん ----
  async opDone(k, xp = 40) { const f = this.st.flags; f[k] = this.st.day; this.xp(xp); this.g.audio.chime('quest'); this.g.ui.toast(`さくせん せいこう！（${OPS.filter((q) => f[q]).length}/4）`, 'love'); for (const id of SUB) this.addRel(id, 1); },
  async opSong() {
    const g = this.g; await g.ui.fade(true); this.put(0, 4.6, Math.PI); this.subjects(1.6, 3.4); this.pose('iwao', 1.5, 0.03, 4, -1.9, 'sit'); this.cam([-3.6, 1.9, 9], [0.4, 0.5, 2.6], { snap: true }); await g.wait(0.2); await g.ui.fade(false); await this.say('タコ', 'んー。じゃ、いつもの うたで いくわよ。\nおうさまが しきしゃね。');
    const r = await this.memory('だいがっしょうの しき', { len: 5 }); if (r < 3) { await this.say('タコ', 'んー。ばらばら。もういっかい やりなおしね。'); await this.sceneEnd(0, 5); return; }
    SUB.forEach((id, i) => g.timers.push({ t: i * 0.24, fn: () => { const c = g.npcs.cats[id]; g.audio.meow(c.def.voice, 0.9, 0.16); c.cat.play('meow', 0.8); } })); g.player.cat.play('meow', 1); await g.wait(2.6); await this.say('', 'ニャ〜オ〜！ ナァ〜ゴ〜！ アオ〜ン！！\nしまじゅうに、だいがっしょうが ひびいた。'); await this.say('しまの おばあ', 'な、なんだい なんだい！ これじゃ ねむれないよ……'); await this.say('りょうしの リョウ', 'うるせえ〜！ あしたも はやいんだぞ〜！'); await this.opDone('k_song'); await this.sceneEnd(0, 5);
  },
  async opHimono() {
    const g = this.g; await this.say('コンブ', 'もぐ。いくぞ、ぬしさま。\nリョウが むこうを むいた ときが チャンスだ。'); const r = await this.timing('リョウが よそみした しゅんかんに！', { n: 5, w: 0.19, speed: 1.1, btn: 'ぱくっ！' });
    if (r < 3) { await this.say('りょうしの リョウ', 'こらーっ！ ひものに てを だすな！'); await this.say('コンブ', 'にげろ〜！ …………また こよう。'); return; }
    g.player.cat.play('swipe', 0.4); this.feed(40, 0.3); await this.say('', 'ぱくっ、ぱくっ、ぱくっ！\nほしだいの ひものが、ぜんぶ きえた。'); await this.say('りょうしの リョウ', 'お、おれの ひものが…… いちまいも ない！！'); this.give('fish', 2); await this.opDone('k_himono');
  },
  async opNet() {
    await this.say('エビ', 'あみ だ！ あみ だ！\nぐるぐるに しちゃおう！'); const r = await this.mash('あみに じゃれつけ！', { need: 24, time: 5.5, btn: 'じゃれる！' }); if (!r) { await this.say('エビ', 'あれれ、ぼくが からまっちゃった。\nぬしさま、もういっかい！'); return; }
    await this.say('', 'ぐるぐる、ぐるぐる。\nあみは、おおきな けだまに なった。'); await this.say('りょうしの リョウ', 'ああーっ！ これじゃ りょうに でられねえ……'); await this.say('エビ', 'たのしかったー！ またやろうね！'); await this.opDone('k_net');
  },
  async opFuton() {
    const g = this.g; await this.say('ナミ', 'おばあの おふとん、ふかふかなの〜。\nそ〜っと、そ〜っとね。'); const r = await this.timing('おとを たてずに あるけ……', { n: 4, w: 0.17, speed: 0.9, btn: 'そーっ', help: 'いろの ところで いっぽ すすむ' }); if (r < 3) { await this.say('しまの おばあ', 'おや、ねこかい？ いまから ふとんを ほすんだよ。\nまた あとでね。'); return; }
    await g.ui.fade(true, 'ふとんに もぐりこんだ……'); await g.wait(0.8); await g.ui.fade(false); await this.say('しまの おばあ', 'さて、ねるかね……\nって、ねこ ねこ ねこ！ ふとんが ねこで いっぱいだ！'); await this.say('', '10ぴきの ねこが、ふとんの うえで のびのびと ねて いる。\nおばあの ねる ところは、どこにも ない。'); await this.say('しまの おばあ', 'しかたないねえ。きょうは ざぶとんで ねるよ……'); this.st.hp = this.maxHp(); await this.opDone('k_futon');
  },

  // ---- リョウの はんげき ----
  human(id, x, z, yaw, y = 0.03) { const h = this.g.npcs.people[id], w = this.at(x, y, z); h.active = true; h.slot = 'scene'; h.place(w.x, w.y, w.z, yaw); return h; },
  async evRobo() {
    const g = this.g, st = this.st, f = st.flags, first = f.kStep === 1; f.kStep = 2; f.kRobo = st.day; st.hp = this.maxHp(); await g.ui.fade(true); g.npcs.need('royal'); this.put(-1.6, 5.2, 1.57); this.subjects(0.6, 4); this.pose('iwao', -2.6, 0.03, 4.4, 1.2, 'stand');
    this.human('ryoshi', 4.2, 5.9, -1.57); const rb = this.pose('robo', 2.4, 0.03, 5.2, -1.57, 'stand'); g.ui.hud(false); this.cam([0.4, 1.7, 9.8], [0.9, 0.7, 5], { snap: true, fov: 54 }); await g.wait(0.2); await g.ui.fade(false);
    if (first) { await this.say('りょうしの リョウ', 'もう がまん できねえ！\nまちで すごい やつを かって きたぞ！'); await this.say('りょうしの リョウ', 'いけ！「ネコすいとりロボ」！\nけだまも ねこも、ぜんぶ すいとれ！'); } else await this.say('りょうしの リョウ', 'また きたか！ ロボの でんちは まんたんだぞ！');
    g.audio.noise(1.6, { type: 'bandpass', f: 400, to: 1100, q: 1, vol: 0.16 }); g.rig.shake = 0.05; await this.say('ロボ', 'ピピ。ネコ ヲ 11ピキ ハッケン。\nソウジ ヲ カイシ シマス。'); await this.say('エビ', 'わああ、すいこまれる〜！ ぬしさま、たすけて〜！');
    g.ui.hud(true); const r = await this.fight(rb, { lv: Math.max(20, Math.min(28, st.lv)), canRun: false, stage: KME, at: KFOE, cheer: ['イワオ', 'ウニ', 'シオ', 'エビ'], intro: 'ネコすいとりロボとの たたかい！', half: { title: 'ターボ モード', text: 'ロボの ブラシが まっかに ひかった！\n「ターボ モード ニ キリカエ マス」', move: 'suikomi' } });
    if (r !== 'win') { await this.say('ロボ', 'ソウジ カンリョウ。'); await this.say('イワオ', 'いったん ひくぞ！ でんちが きれたら、また あした ちょうせんだ。'); await this.sceneEnd(0, 20); rb.setAnchor(''); return; }
    await this.say('ロボ', 'ピー…… ガガ…… デンチ…… ギレ……\nネコ…… カワイイ…… デス……'); f.kStep = 3; this.xp(60); await this.evLeave();
  },
  async evLeave() {
    const g = this.g, st = this.st, f = st.flags; await g.ui.fade(true); this.free(); if (g.npcs.cats.robo) g.npcs.cats.robo.setAnchor(''); this.put(-0.6, 4.8, 0.6); this.subjects(0.6, 4); this.pose('iwao', -1.8, 0.03, 4.4, 0.6);
    this.human('ryoshi', 2.4, 7.4, Math.PI + 0.6); this.human('shimaobaa', 1.1, 8, Math.PI + 0.4); g.ui.hud(false); this.cam([-3.2, 1.8, 1.6], [1.0, 0.8, 7.2], { snap: true, fov: 54 }); await g.wait(0.2); await g.ui.fade(false);
    await this.say('りょうしの リョウ', 'まいった……。おれの まけだ。\nこの しまは、もう すっかり ねこの しまだな。'); await this.say('しまの おばあ', 'いいんだよ、リョウ。\nじつはね、まちの みなとに いい いえを みつけて あるんだ。'); await this.say('りょうしの リョウ', 'ええっ！？ ばあちゃん、はやく いってくれよ！'); await this.say('しまの おばあ', `この こたちなら、しまを だいじに して くれるさ。\n……たのんだよ、${st.name}。`);
    await this.say('', 'おばあは、みんなの あたまを ひとつずつ なでた。\nワカメが、ちいさく ないた。'); await g.ui.fade(true); f.humansOut = st.day; f.shimaobaaMet = f.ryoshiMet = f.himonoGot = 1; this.free(); this.put(0, 35, 0, 0.37); SUB.forEach((id, i) => this.pose(id, (i % 2 ? 0.9 : -0.9) * (i < 2 ? 0.7 : 1), 0.37, 35.4 - Math.floor(i / 2) * 1.05, 0, 'sit')); this.cam([-3.4, 2.1, 29.4], [0.6, 0.7, 41], { snap: true, fov: 56 }); await g.wait(0.2); await g.ui.fade(false); g.audio.tone(180, 1.2, { vol: 0.12 }); await this.say('', 'ポンポンポン……\nふたりを のせた ふねが、まちへ むかって いく。'); await this.say('しまの おばあ', 'また、みなとへ あそびに おいでー！'); await this.say('イワオ', '……いったか。\nきょうから ここは、ねこの しまだ。'); g.ui.cutin('しまは ねこの もの！'); await g.wait(1.3); await this.evCrown();
  },
  // ---- たいかんしき ----
  async evCrown() {
    const g = this.g, st = this.st, f = st.flags, pl = g.player; const v = (await this.ask('くにの なまえを きめよう', [{ label: 'ねこの おうこく', value: 'ねこの おうこく' }, { label: `${st.name} おうこく`, value: `${st.name} おうこく` }, { label: 'にゃんこ ていこく', value: 'にゃんこ ていこく' }, { label: 'おさかな らくえんこく', value: 'おさかな らくえんこく' }])) || 'ねこの おうこく';
    await g.ui.fade(true, 'たいかんしき'); g.npcs.need('royal'); this.free(); st.kingdom = Object.assign({ items: [] }, st.kingdom, { name: v }); if (!st.kingdom.items.some((q) => q.k === 'throne')) st.kingdom.items.push({ k: 'throne', x: 0, z: -0.5, r: 0 }); this.rebuild();
    this.put(0, 3.4, Math.PI); SUB.filter((k) => k !== 'funa').forEach((id, i) => { const s = i % 2 ? 1 : -1; this.pose(id, s * 1.5, 0.03, 1.5 + Math.floor(i / 2) * 1.05, -s * 1.57, 'sit', pl.pos); }); this.pose('funa', -1.25, 0.03, 0.9, 0.5); g.ui.hud(false); this.cam([0, 2.6, 9.4], [0, 0.9, -0.5], { snap: true, fov: 50 }); await g.wait(0.2); await g.ui.fade(false);
    g.audio.chime('win'); await this.say('フナじい', `ふぉっふぉ。これより「${v}」の\nたいかんしきを おこなう。`); this.cam([1.1, 1.0, 1.2], [-0.1, 0.35, 3.2], { fov: 44 }); await this.say('フナじい', 'これは、なんぱせんで みつけた おうかん。\nそして、しまの みんなで ぬった マントじゃ。');
    await g.ui.fade(true); f.crowned = st.day; f.kStep = 4; st.wear = Object.assign({}, st.wear, { crown: true, cape: 'red' }); const T = this.at(0, this.throneY(), -0.5); pl.m.place(T.x, T.y, T.z, 0); pl.pose = 'sit'; this.cam([-1.3, 1.4, 2.2], [0, 0.95, -0.5], { snap: true, fov: 42 }); await g.wait(0.3); await g.ui.fade(false); g.ui.cutin('おうさま たんじょう！'); for (let i = 0; i < 4; i++) g.timers.push({ t: i * 0.5, fn: () => g.live.burst(-500 + rand(-14, 14), rand(14, 20), 386, Math.random(), 0.45) }); await g.wait(1.5);
    await this.say('イワオ', '……おうさま ばんざい。'); this.cam([0.9, 1.9, -2.6], [0, 0.4, 4.4], { fov: 56 }); await this.say('しまの ねこ', 'おうさま ばんざーい！ ニャーーー！！'); await this.say('', `${st.name}は おうさまに なった！\nひっさつわざ「ねこの だいこうしん」を おぼえた！`); await g.ui.fade(true); this.xp(120);
    await this.finale('king', [`${st.name}は、しまの ねこたちと いっしょに、\nじぶんたちだけの くにを つくった。`, 'はたらく ひとは いない。おきる じかんも ない。\nおなかが すいたら たべて、ねむく なったら ねる。', `それが「${v}」の、たった ひとつの きまり。`]);
    pl.pose = 'stand'; await this.sceneEnd(0, 2.2); g.ui.toast('ぎょくざに すわると、おうさまの しごとが できる', 'good'); g.ui.toast('「しまづくり」で、しまを すきなように かえられる！', 'love');
  },

  // ---- ぎょくざ ----
  async evThrone(it) {
    const g = this.g, st = this.st, d = st.daily, pl = g.player, q = this.at(it.x, this.throneY(), it.z), n = st.kingdom.items.length; pl.m.place(q.x, q.y, q.z, (it.r * Math.PI) / 2); pl.pose = 'sit'; g.rig.snap(pl);
    const up = () => { if (pl.pose !== 'sit') return; pl.pose = 'stand'; const a = (it.r * Math.PI) / 2, w = this.at(it.x + Math.sin(a) * 1.15, 0.03, it.z + Math.cos(a) * 1.15); pl.m.place(w.x, w.y, w.z, a); g.rig.snap(pl); };
    for (;;) {
      const v = await this.ask(`${this.kName()}　おうさまの しごと`, [{ label: 'しまづくり', sub: 'おきものを おいたり、うごかしたり', value: 'build' }, { label: 'みつぎものを うけとる', value: 'gift', disabled: !!d.k_gift }, { label: 'さいばんを する', value: 'court', disabled: !!d.k_court }, { label: 'おふれを だす', value: 'law', disabled: !!d.k_law }, { label: 'おうこく まつりを ひらく', sub: n < 10 ? 'ものを 10こ おくと ひらける' : this.night ? 'はなびが あがる' : 'よるに なったら ひらける', value: 'fes', disabled: n < 10 || !this.night || !!d.k_fes }, { label: 'たちあがる', value: null }]); if (!v) break;
      if (v === 'build') { up(); await this.evBuild(); return; }
      if (v === 'fes') { up(); d.k_fes = 1; await this.evFes(); return; }
      if (v === 'gift') { d.k_gift = 1; const c = g.npcs.cats[pick(SUB)]; g.audio.meow(c.def.voice, 0.7, 0.14); await this.say(c.name, pick(['おうさま、これを どうぞ！', 'うみで いちばん おおきい やつです。', 'おうさま、きょうも けなみが すてきです。'])); this.give(pick(['fish', 'fish', 'matatabi', 'kai', 'teaser']), 2); this.addRel(c.id, 3); this.xp(20); }
      if (v === 'court') {
        d.k_court = 1; const [a, at, b, bt, O] = COURT[(st.courts || 0) % COURT.length]; await this.say(a, at); await this.say(b, bt); const o = (await this.ask('おうさまの はんけつは？', O.map((x, i) => ({ label: x[0], value: i + 1 })))) || 1, R = O[o - 1]; await this.say('', R[1]); st.courts = (st.courts || 0) + 1; this.xp(R[2]); for (const c of g.npcs.all()) if (c.def.island && (c.name === a || c.name === b)) this.addRel(c.id, 5);
        if (st.courts === 5) { await this.say('フナじい', 'ふぉっふぉ。なかなかの めいくんじゃ。'); this.give('matatabi', 3); }
      }
      if (v === 'law') {
        const o = await this.ask('どんな おふれを だす？', [{ label: 'きょうは おひるねの ひ', sub: 'たいりょくと おなかが まんたん', value: 'nap' }, { label: 'きょうは おさかなの ひ', sub: 'みんなと なかよくなる', value: 'fish' }, { label: 'きょうは けいこの ひ', sub: 'けいけんが たくさん', value: 'train' }, { label: 'やめておく', value: null }]); if (!o) continue; d.k_law = 1;
        if (o === 'nap') { st.hp = this.maxHp(); st.hunger = 100; await this.say('', 'しまじゅうが、スースーと いう ねいきに つつまれた。'); } if (o === 'fish') { for (const id of SUB) this.addRel(id, 4); await this.say('', 'みんなで さかなを わけあった。おいしいねえ。'); } if (o === 'train') { this.xp(40 + st.lv * 3); await this.say('', 'えい！ やあ！ しまに げんきな こえが ひびいた。'); }
      }
    }
    up();
  },
  async evFes() {
    const g = this.g, st = this.st, f = st.flags; await g.ui.fade(true, `${this.kName()} まつり`); this.put(0, 20, 0); SUB.forEach((id, i) => this.pose(id, (i % 2 ? 1 : -1) * (0.7 + Math.floor(i / 4) * 0.75), 0.03, 20.3 - (Math.floor(i / 2) % 2) * 0.8, 0, 'sit')); g.player.pose = 'sit'; this.cam([0.4, 1.3, 15.6], [0, 5.2, 30], { snap: true, fov: 64 }); await g.wait(0.2); await g.ui.fade(false);
    for (let i = 0; i < 16; i++) g.timers.push({ t: 0.4 + i * 0.75, fn: () => g.live.burst(-500 + rand(-22, 22), rand(16, 30), 400 + rand(56, 70), Math.random(), rand(0.5, 0.9), i % 3 === 0 ? 1 : 0) }); await g.wait(2.4); await this.say('エビ', 'わああ！ そらに おはなが さいた！'); await g.wait(1.6); await this.say('イワオ', '……わるくない よるだ。'); await this.say('しまの ねこ', 'おうさま、ありがとうー！'); await g.wait(2); for (const id of SUB) this.addRel(id, 3); this.xp(f.kFes ? 60 : 150); if (!f.kFes) { f.kFes = st.day; this.give('matatabi', 2); } g.player.pose = 'stand'; await this.sceneEnd(0, 19, 0);
  },

  // ---- おうこくの できごと ----
  async evSettle(id) {
    const g = this.g, st = this.st; await g.ui.fade(true); g.npcs.need('royal'); const c = g.npcs.cats[id]; this.put(0, 20, 0); this.pose(id, 0.3, 0.03, 21.5, Math.PI, 'sit', g.player.pos); this.cam([-1.8, 0.9, 19.4], [0.15, 0.3, 20.9], { snap: true, fov: 46 }); await g.wait(0.2); await g.ui.fade(false); g.audio.meow(c.def.voice, 0.7, 0.14);
    await this.say(c.name, `ここが うわさの「${this.kName()}」！\nとっても すてきな しまだね。`); await this.say(c.name, { momiji: 'わたし モミジ。ここに すんでも いい？', daikichi: 'おれは だいくの ダイキチ。うでを ふるわせて くれ！', sora2: 'わたしは ヨゾラ。うたを うたいながら たびを して いるの。\n……ここで たびを おわりに したいな。', kotaro: 'ぼく コタロウ！ おうさまの へいたいさんに なりたい！' }[id]); st.royal[id] = st.day; this.addRel(id, 20); this.xp(40); g.audio.chime('love'); g.ui.toast(`${c.name}が ひっこして きた！`, 'love'); await this.sceneEnd(0, 20);
  },
  async evPirate() {
    const g = this.g, st = this.st, f = st.flags, first = !f.kPirate; f.kPirate = st.day; st.hp = this.maxHp(); await g.ui.fade(true); g.npcs.need('royal'); this.free(); this.put(-0.4, 16.8, 0); SUB.forEach((id, i) => this.pose(id, (i - 4.5) * 0.85, 0.03, 15 - (i % 2) * 0.7, 0, 'stand')); this.pose('kuroshio', 0, 0.03, 20, Math.PI, 'stand'); this.pose('sanma', -1.5, 0.03, 19.4, Math.PI - 0.3, 'stand'); this.pose('kajiki', 1.5, 0.03, 19.4, Math.PI + 0.3, 'stand'); g.ui.hud(false); this.cam([-2.8, 1.5, 14], [0.2, 0.4, 19], { snap: true, fov: 54 }); await g.wait(0.2); await g.ui.fade(false);
    await this.say('', first ? 'ドーン！ さんばしに、くろい はたの ふねが ついた！' : 'ドーン！ また、くろい はたの ふねが やって きた！'); await this.say('クロシオ', first ? 'がはは！ ひとの いない しまが あるってのは ここか！\nきょうから おれさま、クロシオせんちょうの ものだ！' : 'がはは！ こんどこそ いただくぜ！'); await this.say('ウニ', 'ふざけるな！ ここには おうさまが いるんだ！');
    g.ui.hud(true); const S = [-500.6, 0.03, 417.4], E = [-499.4, 0.03, 417.4]; for (const [id, lv, t] of [['sanma', 18, 'まずは おれからだ！ へへっ！'], ['kajiki', 19, 'ぐふふ。つぎは おれの ばんだ。'], ['kuroshio', 21, 'やるじゃねえか。だが、せんちょうは かくが ちがうぜ！']]) {
      const c = g.npcs.cats[id]; await this.say(c.name, t); const r = await this.fight(c, { lv: Math.max(lv, Math.min(c.def.lv + 12, st.lv + (id === 'kuroshio' ? 1 : -1))), canRun: false, stage: S, at: E, cheer: ['イワオ', 'ウニ', 'コンブ'], intro: `かいぞくねこ ${c.name}！` }); if (r !== 'win') { await this.say(c.name, c.def.lose); await this.say('イワオ', 'ぐっ…… みんなで しまの おくに かくれろ！\nあした、もういちど たたかうぞ！'); await this.pirateOff(); return; } await this.say(c.name, c.def.win); this.pose(id, id === 'sanma' ? -1.9 : id === 'kajiki' ? 1.9 : 0.8, 0.03, 20, Math.PI, 'sit'); st.hp = Math.min(this.maxHp(), st.hp + Math.round(this.maxHp() * 0.5));
    }
    await this.say('クロシオ', 'きにいった！ おうさん、あんたは ほんものだ。\nこれは なかなおりの しるしだ！'); f.pirateWon = st.day; this.xp(150); this.give('matatabi', 2); g.audio.chime('win'); g.ui.toast('みどりの マントと、かいぞくの おきものを もらった！', 'love'); await this.pirateOff();
  },
  async pirateOff() { await this.sceneEnd(0, 15, 0); for (const id of ['sanma', 'kajiki', 'kuroshio']) this.g.npcs.cats[id].setAnchor(''); },
  async evEnvoy() {
    const g = this.g, st = this.st, f = st.flags, c = g.npcs.cats.mugi; f.kEnvoy = st.day; if (!c) return; await g.ui.fade(true); this.put(0, 20, 0); this.pose('mugi', 0.3, 0.03, 21.6, Math.PI, 'sit', g.player.pos); this.cam([-1.8, 0.9, 19.4], [0.15, 0.3, 20.9], { snap: true, fov: 46 }); await g.wait(0.2); await g.ui.fade(false);
    await this.say(c.name, `わあ、ほんとに おうさまに なってる！\n${st.name}、おうかん にあうね。`); await this.say(c.name, 'まちの みんなから、おてがみを あずかって きたの。\n「たまには まちにも かえって おいで」だって。'); await this.say('', 'てがみには、しっている ねこたちの\nあしあとの はんこが、ぺたぺた おして あった。'); this.give('fish', 3); this.addRel('mugi', 10); this.xp(50); g.audio.chime('love'); await this.sceneEnd(0, 20);
  },
  async evDig() { const d = this.st.daily; d.k_dig = 1; const r = await this.mash('ここほれ ニャンニャン！', { need: 20, time: 5, btn: 'ほる！' }); const t = pick([['きんかが でて きた！ ねこに こばん。\nまたたびと こうかん して もらった。', 'matatabi'], ['ぴかぴかの かいがらが でて きた！', 'kai'], ['むかしの ねこの おもちゃが でて きた！', 'teaser'], ['だれかが うめた さかなが でて きた！\n……まだ たべられる。たぶん。', 'fish']]); await this.say('', r ? t[0] : 'とちゅうで つかれて ねて しまった。\nでも、すこしだけ みつけた。'); this.give(t[1], r ? 2 : 1); this.xp(r ? 35 : 12); },
  async evPatrol() {
    const v = await this.ask('しまの みまわりに でる？', [{ label: 'でかける', sub: 'ひかる わっかを ぜんぶ とおる', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    this.startCourse({ name: 'しまの みまわり', r: 1.5, time: 80, pts: [[-10, 0.02, 13], [-22.5, 0.02, 6], [-22, 0.02, -4], [-12, 0.02, -3], [-4.5, 0.02, -8], [6, 0.02, -3], [20, 0.02, -2], [25, 0.02, 8], [18.5, 0.02, 15], [6.6, 0.02, 17], [0, 0.02, 20]], win: async (t) => { this.st.daily.k_patrol = 1; const f = this.st.flags; await this.say('エビ', `おうさま、みまわり ごくろうさま！\n${t.toFixed(1)}びょうだったよ。`); this.xp(t < 50 ? 50 : 30); if (t < 50 && !f.kPatrol) { f.kPatrol = 1; this.give('fish', 2); this.g.ui.toast('50びょうを きった！', 'love'); } }, lose: async () => { await this.say('エビ', 'おうさま、とちゅうで おひるね してたの？'); this.xp(8); } });
  },
  // しまの ねこに はなしかけた とき（1にち 1かいずつ）
  async kingGreet(c) { const g = this.g; this.st.daily['kg_' + c.id] = 1; g.audio.meow(c.def.voice, 0.7, 0.14); await this.say(c.name, pick(['おうさま！ ごきげん うるわしゅう。', 'おうさま、きょうも いい ひなたですよ。', `「${this.kName()}」に すめて しあわせです。`, 'おうさま、しまが どんどん たのしく なりますね！', 'おうさまの マント、ちょっと かじっても いい？'])); this.addRel(c.id, 2); return this.talkMenu(c); },

  // ---- まちに ひっこした ふたり ----
  kingHuman(h) { if (!this.st.flags.humansOut) return null; return h.id === 'shimaobaa' ? this.obaaTown() : h.id === 'ryoshi' ? this.ryoTown() : null; },
  async obaaTown() {
    const d = this.st.daily; this.g.audio.human(2); await this.say('しまの おばあ', pick(['おや、おうさま。よく きたねえ。\nみなとは にぎやかで たのしいよ。', 'まごが まいにち あそびに くるんだよ。\nまちに きて、ほんとに よかった。', 'しまの みんなは げんきかい？\nワカメに よろしくねえ。'])); if (!d.obaaGive) { d.obaaGive = 1; await this.say('しまの おばあ', 'ほら、にぼし。おうさまでも、ごはんは たべなきゃね。'); this.feed(35, 0.3); } return true;
  },
  async ryoTown() {
    const d = this.st.daily; this.g.audio.human(0); await this.say('りょうしの リョウ', pick(['よう、おうさま。ここは さかなが よく うれるんだ。\n……おいだされて せいかいだったかもな。', 'あの ロボは、いまは みせの ゆかを そうじしてる。\nねこを みると「カワイイ」って いうんだよ。', 'しまの ひもの、ぜんぶ たべやがって。\n……まあ、うまかったなら いいけどよ。'])); if (!d.ryoGive) { d.ryoGive = 1; await this.say('りょうしの リョウ', 'ほらよ。しまの みんなに もってけ。'); this.give('fish', 1); } return true;
  },
};
