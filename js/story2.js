// みなとの ものがたり：港の猫、駅、漁船、雨の日の子猫、花火の夜
// Story の なかみに まぜて つかう（this は Story）
import { CAST } from './npc.js';
import { SEA } from './port.js';
import { pick } from './util.js';

export const LINES2 = {
  nagi: { win: 'やるじゃない。うみかぜに きたえられた あたしが まけるなんて。', lose: 'まだまだね。しおの かおりを かいで でなおしな。', love: '……あたしで いいの？ なみみたいに きまぐれだよ。\nふふ。でも、うれしい。', gift: 'あら、きが きくじゃない。' },
  maru: { win: 'むにゃ…… まけたあ。おひるね したら わすれちゃう けど。', lose: 'ごめんねえ。おなかで おしたら かっちゃった。', love: 'ぼくと？ ……うん。となりで ずっと ひなたぼっこ しよう。', gift: 'わあ。きらきら してる。たからものに するね。' },
  mame: { gift: 'ぴー！ くれるの？ ありがと！' },
  ryu: { win: 'フッ…… なんど やっても おもしろい やつだ。', lose: 'どうした。はなびの よるの おまえは もっと つよかったぞ。', gift: 'フン。……もらって おく。' },
};
export const TALK2 = {
  nagi: (f) => [
    f.ryuWon ? 'あんたの おかげで みなとは きょうも へいわだよ。' : f.ryuSeen ? 'リュウってのは となりまちの みなとの ボスさ。\nうでに じしんが つくまで、むりは しないで。' : 'みなとの あさは はやいよ。\nひが のぼる まえから、ハマさんの ふねが うごきだすんだ。',
    'とうだいは ね、まわりの あしばを ぐるっと まわれば\nてっぺんまで のぼれるよ。かぜが きもちいいんだ。',
    'いちばの うらの こおりの はこ、あれを つかえば\nやねに あがれる。ないしょだよ。',
    'はまべを さがすと、さくらがいが おちてる。\nえきの マルが あれに めが なくてね。',
  ],
  maru: (f) => [
    f.fueDone ? 'えきちょうさん、ふえが もどって とっても ごきげん。\nきみの おかげだねえ。' : 'えきちょうさんの ふえ、カラスが もっていっちゃった。\nそうこの はりの うえで ひかってるのを みた ねこが いるよ。',
    'でんしゃは 1じかんに 1ぽん。\nふみきりが カンカン なったら、せんろから はなれてね。',
    'ぼくの しごとは、ホームで まるく なること。\nみんな よろこんで くれるんだ。ふしぎだねえ。',
  ],
  mame: (f, st) => [f.mameHome === 'mine' ? 'ぴー！ おかえり！ きょうは どこ いくの？' : f.mameHome === 'nagi' ? 'ナギねえちゃんに、さかなの とりかた おしえて もらってるの！' : 'トメばあちゃんの ひざ、あったかいの！', 'あめの おと、もう こわくないよ！', 'おおきく なったら、わたしも やねに のぼるの！'],
  ryu: () => ['ここの さかなは うまい。……べつに、ひっこして きた わけじゃ ねえ。', 'ゴンゾウとは むかしからの くされえん だ。\nあいつ、あれで なきむし なんだぜ。', 'ていぼうの さきで きく なみの おとは わるくない。'],
};
const CHEER = ['mugi', 'saba', 'yuki', 'luna', 'hachi', 'mikeba', 'chibi', 'nagi', 'maru', 'gonzo'];

export const PortStory = {
  portObjs() {
    const P = this.g.town.points, L = () => this.g.live, f = () => this.st.flags;
    return [
      { p: P.hamaBed, r: 0.7, label: 'ふねの シートで ねる', fn: () => this.sleep('ふね') },
      { p: P.fue, r: 0.9, first: true, label: 'ひかる ものを ひろう', show: () => !f().fueGot, fn: () => this.takeFue() },
      { p: P.trainDoor, r: 1.5, first: true, label: 'でんしゃに のる', show: () => L().trainReady, fn: () => this.evTrain() },
      { p: { x: -24.6, y: 0.02, z: 68.6 }, r: 1.4, label: 'さかなばこを のぞく', fn: () => this.gather('ichiba') },
      { p: P.beach, r: 2.2, label: 'なみうちぎわを しらべる', dy: 0.7, fn: () => this.gather('beach') },
      { p: { x: 15, y: -0.6, z: 71.2 }, r: 1.6, label: 'りゅうぼくを しらべる', dy: 0.8, fn: () => this.gather('wood') },
    ];
  },
  portGoals() {
    const f = this.st.flags;
    const g = [['みなみの ふみきりを こえて みなとへ いく', f.portSeen]];
    if (f.portSeen) g.push(
      ['うおいちばの ナギに あう', f.metNagi], ['まるやまそうこの ネズミを つかまえる' + (f.miceAsk && !f.miceDone ? `（${f.mice || 0}/3）` : ''), f.miceDone],
      ['えきちょうさんの ふえを さがして とどける', f.fueDone], ['でんしゃに のってみる', f.rode],
      [f.ryuSeen && this.nightNo <= f.ryuSeen ? 'つぎの よる、ていぼうの さきで リュウに かつ' : f.ryuSeen ? 'よるの ていぼうの さきで リュウに かつ' : 'ゴンゾウに かったあと、もういちど でんしゃに のる', f.ryuWon],
      ['みなとまつりの はなびを みる（よるの みなと）', f.matsuri]);
    return g;
  },

  // ---- いばしょ ----
  portWant(want, night) {
    const st = this.st, f = st.flags, rain = this.g.live.raining && !night;
    if (rain) { if (f.metMugi) want.mugi = 'mugiRain'; if (f.sabaMet) want.saba = 'sabaRain'; want.luna = 'lunaRain'; want.hachi = 'hachiRain'; want.yuki = 'yukiRain'; want.mikeba = 'mikeRain'; if (want.chibi === 'chibiPark') want.chibi = 'chibiRain'; }
    want.nagi = night ? 'nagiQuay' : 'nagiIchiba'; want.maru = night ? 'maruNight' : 'maruHome';
    want.mame = f.mameHome ? (f.mameHome === 'nagi' ? 'mameNagi' : f.mameHome === 'tome' || st.home === 'tome' ? 'mameTome' : st.home === 'sora' ? 'mameYard' : 'mameLot') : f.mameFound ? 'mameBox' : rain && st.day >= 3 && f.metMugi ? 'mameBox' : '';
    want.ryu = f.ryuWon ? 'ryuPort' : f.ryuSeen && night && this.nightNo > f.ryuSeen ? 'ryuMole' : '';
  },
  portPeople(ph, c) {
    const P = this.g.town.points, rain = this.g.live.raining;
    ph('eki', c >= 5.5 && c < 22.5 ? 'home' : '', (h) => h.place(P.eki.x, P.eki.y, P.eki.z, P.eki.yaw));
    ph('hama', this.g.islandOn ? 'island' : c < 4.5 || c >= 17.5 ? '' : rain ? 'ichiba' : c < 11 ? 'quay' : 'net', (h) => (h.slot === 'island' ? h.place(P.iHama.x, P.iHama.y, P.iHama.z, P.iHama.yaw) : h.slot === 'quay' ? h.place(P.hama.x, P.hama.y, P.hama.z, P.hama.yaw) : h.slot === 'net' ? h.place(-37.4, 0.02, 59.9, Math.PI) : h.place(-24.6, 0.03, 71.6, 0)));
  },

  // ---- まいフレームの みはり。できごとを はじめたら true ----
  portUpdate(dt) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, p = g.player.pos, N = g.npcs.cats, L = g.live, grounded = g.player.m.grounded, c = st.clock;
    // うみに おちたら、もとの ばしょへ
    if (p.y < SEA - 0.22 && p.z > 64) { this.run(() => this.evSplash()); return true; }
    this.safeT = (this.safeT || 0) - dt; if (grounded && this.safeT <= 0 && p.y > -0.8) { this.safeT = 0.6; this.safe = [p.x, p.y, p.z]; }
    const inPort = ['port', 'beach', 'mole', 'eki', 'ekiIn'].includes(this.zone);
    if (inPort && !f.portSeen) { f.portSeen = true; g.ui.toast('しおの かおり！ うみだ！', 'good'); g.audio.chime('quest'); this.xp(4); }
    // まつりの よる
    const night = this.night, due = f.ryuWon && !f.matsuri && st.day > f.ryuWon; L.noRain = !!due;
    if (due && c >= 19 && c < 23 && inPort && grounded && p.y < 3) { this.run(() => this.evMatsuri()); return true; }
    if (due && !d.matsuriSay && c >= 17) { d.matsuriSay = 1; g.ui.toast('こんやは みなとまつり！ よるに なったら みなとへ いこう', 'love'); g.audio.chime('quest'); }
    L.fwOn = !!f.matsuri && (st.day === f.matsuri || st.day % 5 === 0) && c >= 19.3 && c < 21.5;
    // こねこを とどける
    if (st.follower === 'mame' && !f.mameHome) {
      if (N.nagi.active && N.nagi.dist < 3) { this.run(() => this.evMameHome('nagi')); return true; }
      const t = g.npcs.people.tome; if (t.active && t.dist < 2.4) { this.run(() => this.evMameHome('tome')); return true; }
    }
    // 雨
    if (L.raining) {
      if (!d.rain) { d.rain = 1; g.ui.toast('あめだ…… ぬれるのは きらい。やねの したに はいろう', 'bad'); }
      const cover = g.town.col.ceiling(p.x, p.z, p.y + 0.35) < 40;
      if (cover) { this.dryT = (this.dryT || 0) + dt; if (this.dryT > 5 && !d.amayadori) { d.amayadori = 1; g.ui.toast('あまやどり。あめの おとを きくのも わるくない', 'good'); this.xp(2); } }
      else { this.dryT = 0; this.wetT = (this.wetT || 0) + dt; if (this.wetT > 9) { this.wetT = 0; if (st.hp > this.maxHp() * 0.4) st.hp--; } }
      if (N.mame.active && !f.mameFound && N.mame.dist < 16) { this.cryT = (this.cryT || 0) - dt; if (this.cryT <= 0) { this.cryT = 3.4; g.audio.meow(1.8, 0.6, 0.13 * (1 - N.mame.dist / 18), Math.random() < 0.5 ? 'amae' : 'mew'); N.mame.cat.play('meow', 0.5); if (!d.cry) { d.cry = 1; g.ui.toast('どこからか、ちいさな なきごえが する……'); } } }
    }
    return false;
  },
  async evSplash() {
    const g = this.g, st = this.st, pl = g.player; g.audio.splash(); g.ui.fade(true); await g.wait(0.5);
    const s = this.safe || [0, 0.02, 60]; pl.m.place(s[0], s[1], s[2], pl.m.yaw + Math.PI); g.rig.snap(pl); st.hp = Math.max(1, st.hp - 3);
    await g.wait(0.3); await g.ui.fade(false); g.ui.toast('ざぶーん！ あわてて きしに はいあがった', 'bad');
  },
  caughtMouse() {
    const f = this.st.flags; f.mice = (f.mice || 0) + 1; this.xp(2);
    this.g.ui.toast(f.mice >= 3 ? 'ネズミを ぜんぶ つかまえた！ いちばの ナギに しらせよう' : `ネズミを つかまえた！（${f.mice}/3）`, 'good'); if (f.mice >= 3) this.g.audio.chime('quest');
  },

  // ================= ねこ =================
  // とくべつな はなしが あれば、それを かえす
  portTalk(c) {
    const f = this.st.flags, id = c.id;
    if (id === 'nagi' && !f.metNagi) return this.evNagi(c);
    if (id === 'nagi' && f.mice >= 3 && !f.miceDone) return this.evMiceDone(c);
    if (id === 'maru' && !f.metMaru) return this.evMaru(c);
    if (id === 'mame' && !f.mameFound) return this.evMame(c);
    if (id === 'ryu' && !f.ryuWon) return this.evRyu(c);
    return null;
  },
  async evNagi(c) {
    const st = this.st, f = st.flags; this.g.audio.meow(1.05, 0.9, 0.14);
    await this.say('ナギ', 'おや。せんろの むこうの ねこ かい？\nめずらしいね。');
    await this.say('ナギ', `あたしは ナギ。この いちばで くらしてる。\n……${st.name}か。いい はなを してるね。さかなの においで きたんだろ。`);
    await this.say('ナギ', 'わるいけど、いまは わけて あげられないんだ。\nまるやまそうこに ネズミが すみついて、さかなばこを かじるのさ。');
    await this.say('ナギ', 'シャッターの すきまから はいれるよ。\nちょこまか してるけど、しのびあしなら ちかづける。');
    f.metNagi = true; f.miceAsk = true; this.addRel('nagi', 10); this.xp(3);
    this.g.ui.toast('まるやまそうこで ネズミを 3びき つかまえよう', 'good'); this.g.audio.chime('quest');
  },
  async evMiceDone(c) {
    const st = this.st, f = st.flags; this.g.audio.meow(1.1, 0.8, 0.14);
    await this.say('ナギ', 'もう かたづけたの？ ……あんた、ただものじゃ ないね。');
    await this.say('ナギ', 'これは おれい。けさ とれたての さかなだよ。\nこれからは いちばを すきに つかいな。');
    f.miceDone = true; this.give('fish', 2); this.addRel('nagi', 32); this.xp(10); this.g.audio.chime('win');
  },
  async evMaru(c) {
    const st = this.st, f = st.flags; this.g.audio.meow(0.88, 1.1, 0.13);
    await this.say('マル', 'むにゃ…… おきゃくさん？ ようこそ、ねこのまち えきへ。\nぼくは マル。えきの ねこ だよ。');
    await this.say('マル', f.fueDone ? 'えきちょうさんの ふえを みつけて くれたんだってね。\nありがとう。みみに いい おとだよねえ。' : 'えきちょうさん、だいじな ふえを なくして しょんぼり なの。\nよかったら、はなしを きいて あげて。');
    f.metMaru = true; this.addRel('maru', 14); this.xp(3);
  },
  async evMame(c) {
    const g = this.g, st = this.st, f = st.flags; g.audio.meow(1.8, 0.7, 0.14);
    await this.say('', 'あめに ぬれた ダンボールの なかで、\nちいさな こねこが ふるえていた。');
    await this.say('こねこ', 'ぴー…… ぴー…… さむいの……');
    g.player.cat.play('rub', 1); g.audio.purr(1.6); await g.wait(1);
    await this.say('', `${st.name}は ぬれた けを なめて、そっと からだを よせた。\nちいさな からだが、すこしずつ あたたかく なっていく。`);
    await this.say('こねこ', '……あったかい。わたし、マメ。');
    const o = [{ label: 'あんしんできる ひとか ねこを さがす', sub: 'トメさんか、いちばの ナギの ところへ', value: 'find' }];
    if (st.mate) o.push({ label: `${CAST[st.mate].name}と ふたりで そだてる`, sub: 'かぞくに なる', value: 'mine' });
    const v = await this.ask('マメを どうする？', o);
    f.mameFound = true; if (st.follower) g.npcs.cats[st.follower].follow(false); st.rel.mame = 44;
    st.follower = 'mame'; c.follow(true);
    if (v === 'mine') { await this.evMameHome('mine'); return; }
    await this.say('マメ', 'つれてって くれるの……？ うん、ついてく！');
    g.ui.toast('マメを トメさんか ナギの ところへ つれて いこう', 'good'); g.audio.chime('quest');
  },
  async evMameHome(who) {
    const g = this.g, st = this.st, f = st.flags, N = g.npcs.cats, m = N.mame;
    if (who === 'nagi') {
      this.faceEach(N.nagi); await this.say('ナギ', 'その こ、びしょぬれじゃないか。……ひとりだったのかい。');
      await this.say('マメ', 'ぴー……'); await this.say('ナギ', 'あたしも むかし、みなとに ながれついた くちさ。\nいいよ。うちで そだてる。さかなだけは たくさん あるからね。'); this.addRel('nagi', 20);
    } else if (who === 'tome') {
      const h = g.npcs.people.tome; h.jiggle(2); g.audio.human(2);
      await this.say('トメさん', 'まあまあ、ちいさいのが ふえたねえ。\nこんなに ひえて。はやく おはいり。'); await this.say('', 'トメさんは マメを てぬぐいで くるんで、ひざに のせた。'); st.aff.tome++;
    } else {
      const c = N[st.mate]; await this.say('', `${st.name}と ${c.name}は、マメを そだてることに した。`);
      await this.say('マメ', 'おうち、あるの？ ……わたしの？'); g.audio.chime('love');
      await g.ui.card(`あめの ひに であった、ちいさな いのち。\n${st.name}と ${c.name}に、かぞくが ふえた。`); await g.ui.fade(false); this.addRel(st.mate, 10);
    }
    f.mameHome = who; if (who !== 'mine') { st.follower = null; m.follow(false); await this.say('マメ', `ありがと、${st.name}！ また あそんでね！`); }
    this.addRel('mame', 20); this.xp(14); g.audio.chime('win'); g.ui.toast('マメに おうちが できた', 'love');
  },

  // ================= えき =================
  async takeFue() {
    const g = this.g; g.audio.bell(); await this.say('', 'はりの うえに、きんいろの ふえが ひっかかっていた。\nカラスが おとして いったらしい。');
    this.st.flags.fueGot = true; g.ui.toast('きんいろの ふえを てにいれた', 'good'); g.audio.chime('quest');
    if (!this.st.flags.ekiMet) await this.say('', 'えきの においが する。だれかの おとしもの かもしれない。');
  },
  async eki(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (!f.ekiMet) {
      g.audio.human(0); h.jiggle(1.6); await this.say('えきちょうさん', 'おや、ちいさな おきゃくさんだ。\nマルの おともだち かな？');
      if (!f.fueGot) { await this.say('えきちょうさん', 'じつは こまって いてね。だいじな ふえを\nカラスに もっていかれて しまったんだ。'); await this.say('えきちょうさん', 'まるやまそうこの まどに とびこんだ ように みえたが……\nたかい ところは、わたしでは さがせなくてね。'); g.ui.toast('そうこの たかい ところで ふえを さがそう', 'good'); g.audio.chime('quest'); }
      f.ekiMet = true; this.xp(2);
    }
    for (;;) {
      const o = [];
      if (f.fueGot && !f.fueDone) o.push({ label: 'ふえを わたす', value: 'fue' });
      o.push({ label: 'あしに すりすり する', value: 'rub' });
      if (f.fueDone) o.push({ label: 'でんしゃを まつ', sub: g.live.train.on ? 'もう すぐ そこ' : '', value: 'wait' }, { label: 'いっしょに みおくりを する', value: 'bye' });
      o.push({ label: 'はなれる', value: null });
      const v = await this.ask('えきちょうさん', o);
      if (!v) break;
      if (v === 'fue') {
        g.player.cat.play('rub', 0.8); await this.say('', `${st.name}は くわえていた ふえを、ことんと おいた。`); h.jiggle(3); h.wave = 1.6;
        await this.say('えきちょうさん', 'おお…… おお！ これは わたしの ふえだ！\nどうやって あんな たかい ところから……'); g.audio.fue(); await g.wait(0.9);
        await this.say('えきちょうさん', 'ありがとう。きみは きょうから めいよ えきいん だ。\nでんしゃにも、すきな ときに のって いいぞ。');
        f.fueDone = true; st.aff.eki += 3; this.addRel('maru', 26); this.xp(14); g.audio.chime('win'); g.ui.toast('でんしゃに のれるように なった', 'love'); g.live.startTrain(1); break;
      } else if (v === 'rub') { await this.rub(h); await this.say('えきちょうさん', pick(['はっはっは、せいふくが けだらけだ。', 'よしよし。ねこは えきの たからだよ。', 'つぎの でんしゃまで、ゆっくり しておいき。'])); if (!d.ekiRub) { d.ekiRub = 1; st.aff.eki++; } }
      else if (v === 'wait') { if (!g.live.train.on) g.live.startTrain(Math.random() < 0.5 ? 1 : -1); await this.say('えきちょうさん', 'まもなく でんしゃが まいります。\nきいろい せんの うちがわで おまち ください。'); break; }
      else {
        g.audio.fue(); h.wave = 2; g.player.pose = 'sit'; await g.wait(1.2); await this.say('', 'えきちょうさんと ならんで、ぴしっと すわった。\nふえの おとが そらに ひびく。');
        await this.say('えきちょうさん', 'しゅっぱつ しんこう！ ……うむ。きみも なかなか さまに なっている。'); if (!d.bye) { d.bye = 1; st.aff.eki++; this.xp(2); if (Math.random() < 0.6) { await this.say('', 'おれいに、おべんとうの さかなを わけて くれた。'); this.give('fish'); } } g.player.pose = 'stand';
      }
    }
  },
  async evRyuMeet() {
    const g = this.g, st = this.st, f = st.flags, pl = g.player, c = g.npcs.cats.ryu; c.setAnchor('ryuEki', true); c.t = 999;
    pl.m.place(20.2, 0.9, 51.6, -Math.PI / 2); pl.lookAt = { x: c.pos.x, z: c.pos.z, y: 1.2 }; c.face(pl.pos.x, pl.pos.z);
    const V = (x, y, z) => g.camera.position.clone().set(x, y, z); g.rig.cine = { pos: V(20.9, 1.6, 52.7), look: V(17.9, 1.15, 51.4), fov: 42, rate: 3, snap: true };
    await g.ui.fade(false); g.audio.hiss();
    await this.say('', 'おなじ でんしゃから、おおきな くろねこが おりてきた。\nきんいろの めが、まっすぐ こちらを みている。');
    await this.say('？？？', 'フッ…… おまえか。\nゴンゾウを まかした ねこって いうのは。');
    await this.say('リュウ', 'おれは リュウ。となりまちの みなとを しきっている。\n……ここの みなとも、いい さかなの においが するな。');
    await this.say('リュウ', 'つぎの よる、とうだいの ていぼうで まつ。\nおれに かてたら、この みなとには てを ださねえ。');
    f.ryuSeen = this.nightNo; await g.ui.fade(true); c.setAnchor(''); g.rig.cine = null; pl.lookAt = null; g.rig.snap(pl); await g.ui.fade(false);
    g.ui.toast('つぎの よる、ていぼうの さきで リュウが まっている', 'bad'); g.audio.chime('quest');
  },
  async evRyu(c) {
    const g = this.g, st = this.st, f = st.flags, name = st.name; g.audio.hiss();
    await this.say('リュウ', 'きたな。なみの おとが ゴングの かわりだ。');
    const cheer = CHEER.filter((id) => this.hearts(id) >= 2).map((id) => CAST[id].name);
    const v = await this.ask('どうする？', [{ label: 'たたかう', value: 1 }, { label: 'まだ じゅんびが…', value: 0 }]);
    if (!v) { await this.say('リュウ', 'フッ。おれは まつのは きらいじゃ ない。'); return; }
    if (cheer.length) await this.say('', `ていぼうの てまえで、${cheer.slice(0, 3).join('、')}${cheer.length > 3 ? 'たち' : ''}が みまもっている。`);
    const r = await this.fight(c, { lv: 9, canRun: false, cheer, intro: 'みなとを かけて、リュウと しょうぶだ！' });
    if (r !== 'win') { await this.say('リュウ', 'わるくない。だが、まだ たりねえ。\nまた こい。おれは ここに いる。'); return; }
    f.ryuWon = this.nightNo; g.audio.chime('win');
    await this.say('リュウ', `……フッ。まけたよ、${name}。\nでんしゃに ゆられて きた かいが あった。`);
    await this.say('リュウ', 'この みなとは おまえたちの ものだ。\n……ときどき、さかなを くいに きても いいか。');
    await this.say('', `${name}は しっぽを ぴんと たてて こたえた。`);
    for (const id of ['nagi', 'maru', 'mugi', 'saba', 'gonzo']) if (st.rel[id] !== undefined) this.addRel(id, 12);
    this.addRel('ryu', 40); this.xp(22); g.ui.toast('あしたの よるは みなとまつり らしい', 'love');
  },

  // ================= はま丸 =================
  async hama(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (g.islandOn) return this.hamaIsland(h);
    if (!f.hamaMet) { g.audio.human(1); h.jiggle(2); await this.say('ハマさん', 'おう、ねこか。ふねの ネズミよけに ちょうど いい。\nおれは ハマ。あいぼうは この はままるだ。'); f.hamaMet = true; this.xp(2); }
    for (;;) {
      const o = [{ label: 'さかなを ねだる', value: 'beg' }, { label: 'あしに すりすり する', value: 'rub' }], why = d.boat ? 'きょうの りょうは おわった' : g.live.raining ? 'あめの ひは でられない' : st.clock >= 11 ? 'りょうは あさだけ（11じまで）' : '';
      if (st.aff.hama >= 2) o.push({ label: 'ふねに のせて もらう', value: 'boat', disabled: !!why, sub: why });
      if (st.aff.hama >= 3 || f.islandIn) { const w2 = g.live.raining ? 'あめの ひは でられない' : st.clock < 5.5 || st.clock >= 16 ? 'しまゆきは 5じはんから 16じまで' : ''; o.push({ label: 'ねこじまへ わたる', value: 'island', disabled: !!w2, sub: w2 }); }
      o.push({ label: 'はなれる', value: null });
      const v = await this.ask('ハマさん', o);
      if (!v) break;
      if (v === 'beg') {
        g.audio.meow(1, 0.9, 0.15, 'amae'); g.player.cat.play('meow', 0.6); await g.wait(0.5);
        if (d.hamaBeg) await this.say('ハマさん', 'もう ねえよ！ あしたは もっと とってくるから まってな。');
        else { d.hamaBeg = 1; st.aff.hama++; h.jiggle(); await this.say('ハマさん', 'がはは、しょうじきな やつだ。ほれ、こあじだ。'); this.give('fish'); }
      } else if (v === 'rub') { await this.rub(h); await this.say('ハマさん', pick(['よせよせ、ながぐつが けだらけに なる。', 'しおくさいか？ これが うみの においだ。', 'おめえ、ふねよい しねえか？ こんど のせてやる。'])); if (!d.hamaRub) { d.hamaRub = 1; st.aff.hama++; g.ui.toast('ハマさんと すこし なかよく なった', 'love'); } }
      else if (v === 'island') { await this.evIslandGo(h); break; }
      else { await this.evBoat(h); break; }
    }
  },
  async evBoat(h) {
    const g = this.g, st = this.st, d = st.daily, pl = g.player, L = g.live; d.boat = 1; const first = !st.flags.sailed; st.flags.sailed = true;
    const fo = st.follower ? g.npcs.cats[st.follower] : null;
    await g.ui.fade(true); L.sailStart(h, fo); await g.wait(0.3); await g.ui.fade(false);
    await this.say('ハマさん', first ? 'しっかり つかまってろよ。うみは ひろいぞ！' : 'きょうも いい なぎだ。いくぞ、あいぼう！');
    await this.say('', 'ポンポンポン…… ふねは きしを はなれていく。\nしおかぜが、ひげを くすぐった。'); L.camSide = 1;
    await this.say('', st.clock < 6.4 ? 'あさひが うみを きんいろに そめている。\nどこまでも、みず、みず、みず。' : 'まちが どんどん ちいさく なっていく。\nどこまでも、みず、みず、みず。');
    h.jiggle(3); h.hold = true; await this.say('ハマさん', 'おっ、かかった！ こいつは でかいぞ！');
    const v = await this.ask('どうする？', [{ label: 'いっしょに あみを ひっぱる', value: 'pull' }, { label: 'にゃーと おうえん する', value: 'cheer' }, { label: 'こわいので かくれる', value: 'hide' }]);
    g.audio.splash(); h.jiggle(2.5); let n = 1;
    if (v === 'pull') { pl.cat.play('swipe', 0.5); await g.wait(0.5); if (Math.random() < 0.7) { n = 3; await this.say('', 'つめを ひっかけて、ぐいっ！ ぐいっ！\nぎんいろの さかなが どっさり あがってきた！'); } else { st.hp = Math.max(1, st.hp - 3); await this.say('', 'ぐいっ…… つるん！\nしりもちを ついた。でも さかなは とれた！'); n = 2; } }
    else if (v === 'cheer') { g.audio.meow(1, 1.2, 0.18, 'nyaan'); pl.cat.play('meow', 0.8); n = 2; await this.say('ハマさん', 'おう！ その こえで ちからが でたぜ！'); }
    else { await this.say('', 'シートの したに もぐりこんだ。\nハマさんの わらいごえが きこえる。'); }
    h.hold = false; await this.say('ハマさん', n > 1 ? 'たいりょう だ！ おめえは ふくねこ だな。\nほれ、わけまえ だ。' : 'がはは、うみは はじめてか。ほれ、これでも くえ。');
    await g.ui.fade(true); L.sailEnd(h, fo); g.addHours(2.5); this.schedule(true); const P = g.town.points; pl.m.place(-3.6, 0.02, 74.2, Math.PI * 0.6); g.rig.snap(pl); if (fo) fo.place(-4.2, 0.02, 74, 0);
    await g.wait(0.3); await g.ui.fade(false); this.give('fish', n); st.aff.hama++; this.xp(first ? 10 : 5);
    if (first) g.ui.toast('はじめての うみを たんけん した！', 'love');
  },

  // ================= みなとまつり =================
  async evMatsuri() {
    const g = this.g, st = this.st, f = st.flags, pl = g.player, N = g.npcs.cats, H = g.npcs.people, L = g.live, name = st.name;
    await g.ui.fade(true, 'みなとまつりの よる');
    f.matsuri = st.day; st.clock = Math.max(st.clock, 19.6);
    const V = (x, y, z) => g.camera.position.clone().set(x, y, z), yaw = -0.3;
    const list = ['mugi', 'saba', 'luna', 'yuki', 'hachi', 'gonzo', 'nagi', 'maru', 'mikeba', 'ryu', 'chibi'].filter((id) => id !== st.follower);
    list.forEach((id, i) => { const c = N[id]; c.setAnchor('matsuri' + i, true); c.t = 999; c.m.yaw = yaw + (i % 3 - 1) * 0.1; c.hold = true; });
    if (f.mameHome && st.follower !== 'mame') { N.mame.setAnchor('matsuriM', true); N.mame.hold = true; }
    const seat = [['tome', 9.0], ['gen', 9.7], ['sora', 8.4], ['eki', 10.4]]; for (const [id, x] of seat) { const h = H[id]; h.slot = 'fes'; h.path = null; h.place(x, 0.3, id === 'sora' ? 94.5 : 95.0, yaw); h.show(true); }
    pl.m.place(7.05, 0.3, 91.9, yaw); pl.pose = 'sit'; if (st.follower) { const c = N[st.follower]; c.hold = true; c.place(6.72, 0.3, 91.95, yaw); c.forcePose = 'sit'; }
    g.rig.cine = { pos: V(8.4, 2.0, 83.6), look: V(-4, 6.2, 118), fov: 60, rate: 2, snap: true }; L.fwOn = true; L.fwT = 1.2;
    await g.wait(0.6); await g.ui.fade(false);
    await this.say('', 'ていぼうの さきに、まちじゅうの ねこと ひとが あつまっていた。');
    await this.say('ソラ', 'はじまるよ、はじまるよ！'); L.fwRise.push({ x: -26, z: 160, y: 0, to: 44, hue: 0.02, big: 1.5, kind: 0 });
    await this.say('ムギ', 'わあ……！ そらに はなが さいた！'); g.audio.meow(1.6, 0.5, 0.1);
    await this.say('ゴンゾウ', 'お、おれさまは おとなんか こわくねえぞ！'); await this.say('リュウ', 'フッ。……しっぽが ふくらんでるぜ、ゴンゾウ。');
    let near = null;
    if (st.follower) near = st.follower;
    else {
      const cand = CHEER.concat('ryu').filter((id) => this.hearts(id) >= 1).sort((a, b) => (st.rel[b] || 0) - (st.rel[a] || 0)).slice(0, 3); if (st.mate && !cand.includes(st.mate)) cand[0] = st.mate;
      if (cand.length) near = await this.ask('だれの となりで みる？', [...cand.map((id) => ({ label: CAST[id].name, sub: this.heartText(id), value: id })), { label: 'ひとりで みる', value: null }]);
      if (near) { const c = N[near]; c.place(6.72, 0.3, 91.95, yaw); c.forcePose = 'sit'; }
    }
    g.rig.cine = { pos: V(7.6, 0.78, 89.35), look: V(0.8, 4.3, 108), fov: 58, rate: 0.9 };
    if (near) { g.audio.purr(1.6); await this.say(CAST[near].name, near === st.mate ? 'らいねんも、さらいねんも。ずっと いっしょに みようね。' : near === 'saba' || near === 'ryu' || near === 'gonzo' ? '……わるくねえ よるだな。' : 'きれいだね。きみと みられて よかった。'); this.addRel(near, 14); }
    else await this.say('', 'しずかに みあげる はなびも、わるくない。');
    for (let i = 0; i < 6; i++) L.fwRise.push({ x: -64 + i * 13, z: 155 + (i % 2) * 12, y: -i * 4, to: 42 + (i % 3) * 7, hue: i / 6, big: 1.35, kind: i % 3 === 2 ? 1 : 0 });
    await this.say('', 'さいごの はなびが、うみと そらを いっぺんに てらした。');
    await g.wait(1.4); g.audio.chime('love');
    await this.finale('port', [`ひとりで トラックから おりてきた あの あさ。\nいまは、となりに こんなに たくさんの ともだちが いる。`, `${name}の まちは、やまから うみまで ひろがった。\n\n（はなびは これからも ときどき あがります）`]);
    for (const c of g.npcs.all()) { c.hold = false; c.forcePose = null; } for (const [id] of seat) H[id].slot = 'x'; g.rig.cine = null; pl.pose = 'stand';
    this.schedule(true); g.rig.snap(pl); this.xp(30); this.give('matatabi', 2); await g.ui.fade(false);
  },
};
