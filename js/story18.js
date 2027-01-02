// くもの くにの はねの なかま：そらを とびまわる ひとと ねこ、ちいさな できごと 6つ
// Story の なかみに まぜて つかう（this は Story）
import { Human } from './npc.js';
import { Cat } from './cat.js';
import { catWings } from './wings.js';
import { pick } from './util.js';

// そらを まわる なかま：[しゅるい, みため, まんなか x y z, はば x z, はやさ]
const FLY = [
  ['h', { name: 'はねの ひと', h: 1.5, body: '#d6dcff', dress: '#d6dcff', legs: '#f6dcc4', skin: '#f6dcc4', hair: '#8a6a4a', bun: true, shoe: '#ffe27a', voice: 2, wings: 'white', halo: true }, [0, 5.8, 20], [19, 15], 0.2],
  ['c', { coat: 'shiro', seed: 281, wings: 'white' }, [0, 16.5, -8], [25, 21], 0.17],
  ['h', { name: 'はねの ひと', h: 1.58, body: '#d8ecff', legs: '#ffffff', skin: '#efcaa6', hair: '#4a3a5a', shoe: '#a8c8ff', voice: 0, wings: 'sky', halo: true }, [31, 9.4, 4], [16, 17], -0.17],
  ['h', { name: 'はねの こ', h: 1.02, body: '#ffe08a', dress: '#ffe08a', legs: '#f6d8ba', skin: '#f6d8ba', hair: '#e8b870', shoe: '#ffb0cc', voice: 2, wings: 'pink', halo: true }, [-32, 9, -2], [14, 14], 0.26],
  ['c', { coat: 'mike', seed: 282, sex: 'f', wings: 'dawn' }, [-32, 10.4, -2], [13, 13], 0.26],
  ['c', { coat: 'chatora', seed: 283, body: 'chubby', wings: 'sky' }, [0, 18.5, -44], [20, 15], 0.19],
];
const MAIL = [[-4, 1.1, 21.6], [-18, 6, 8], [-32, 4.1, 3], [-12, 8, -6], [14, 9, -6], [27, 5.2, -4], [20, 4, 16], [9.5, 1.2, 22.5]];
const ONI = [0, 4.2, 19, 17, 13]; // ソラネが にげる わ（まんなか x y z、はば x z）

export const WingFolk = {
  wingSet(a) {
    const g = this.g, on = a === 'cloud'; if (this.oni) this.oniEnd();
    if (on && !this.flyers) this.flyers = (g.weak ? [FLY[0], FLY[1], FLY[3]] : FLY).map(([k, d, c, r, w], i) => {
      const q = { k, c, r, w, t: i * 1.7, said: 0 }; if (k === 'h') { q.h = new Human('flyer' + i, d, g); q.h.group.rotation.order = 'YXZ'; } else { q.cat = new Cat(d.coat, { seed: d.seed, sex: d.sex, body: d.body, low: true }); q.wings = catWings(q.cat, d.wings, 1.15); q.cat.blob.visible = false; q.cat.group.traverse((m) => { m.castShadow = false; }); q.cat.group.rotation.order = 'YXZ'; g.scene.add(q.cat.group); } return q; });
    this.wingOn = on; if (this.flyers && !on) for (const q of this.flyers) { if (q.h) q.h.show(false); else q.cat.group.visible = false; }
  },
  // まいフレーム（おはなしの とちゅうも とびつづける）
  wingTick(dt) {
    if (!this.wingOn || !this.flyers) return; const g = this.g, o = this.origin, p = g.player.pos, h = this.st.clock, out = h >= 5 && h < 22.5;
    for (const q of this.flyers) {
      q.t += dt * q.w; const a = q.t, x = o.x + q.c[0] + Math.cos(a) * q.r[0], z = o.z + q.c[2] + Math.sin(a) * q.r[1], y = q.c[1] + Math.sin(a * 3) * 0.7, s = Math.sign(q.w), yaw = Math.atan2(-Math.sin(a) * q.r[0] * s, Math.cos(a) * q.r[1] * s);
      if (q.h) { if (q.h.active !== out) q.h.show(out); if (!out) continue; q.h.pos.set(x, y, z); q.h.yaw = yaw; q.h.group.rotation.x = 0.55; q.h.update(dt, g); } else { const on = out && Math.hypot(p.x - x, p.y - y, p.z - z) < 46; q.cat.group.visible = on; if (!on) continue; q.cat.group.position.set(x, y, z); q.cat.group.rotation.set(-0.06, yaw, s * -0.14); q.cat.update(dt, { speed: 0, vy: 0.6, grounded: false }); q.wings.update(dt, true); }
      if (q.said > 0) q.said -= dt; else if (!this.busy && Math.hypot(p.x - x, p.y - y, p.z - z) < 3.2) { q.said = 25; if (q.h) { q.h.wave = 2.4; g.audio.human(q.h.def.voice); } else g.audio.meow(1.1, 0.5, 0.1); g.ui.toast(q.h ? pick(['はねの ひとが てを ふって くれた', '「きょうの かぜは きもちいいね！」', '「いっしょに とぼう！」']) : pick(['はねの ねこが しっぽを ふった', 'にゃーん！ と すれちがった']), 'good'); }
    }
    const H = g.npcs.cats.hane; if (H) H.yOff = this.st.flags.haneFly && H.mode !== 'follow' && H.pose !== 'sleep' ? 0.42 + Math.sin(g.time * 2.2) * 0.07 : this.haneY || 0;
    if (H) H.cat.blob.visible = H.yOff < 0.05;
  },
  peopleW(ph, c) {
    const g = this.g, H = g.npcs.people, P = this.P(); if (!H.sorane) return; const on = g.away === 'cloud', L = (q) => (h) => h.place(q.x, q.y, q.z, q.yaw);
    if (!this.oni) ph('sorane', on && c >= 6 && c < 20.5 ? 'hiroba' : '', L(P.sorane)); ph('oriba', on && c >= 5 && c < 21 ? 'hata' : '', L(P.oriba)); ph('tomoshi', on ? 'ike' : '', L(P.tomoshi));
  },
  goalsWing() {
    const st = this.st, f = st.flags, s = st.sky || {}, n = ['sorane', 'oriba', 'tomoshi'].filter((k) => f[k + 'Met']).length;
    return [[`はねの ひとに あう（${n}/3）`, n === 3], [`ハネの とぶ れんしゅうを てつだう（${Math.min(3, s.hane || 0)}/3）`, !!f.haneFly], ['ソラネと そらの おにごっこ', !!f.c_oni], ['そらの ゆうびんを とどける', !!f.c_mail], ['くもおりの おてつだい', !!f.c_ori], ['よるの ほしに あかりを ともす', !!f.c_tomosu], ['てんしの はねを もらう', !!f.gotWings]];
  },

  // ================= ねこ =================
  async evHane(c) { // とべない こねこ ハネの れんしゅう（3かい）
    const g = this.g, st = this.st, s = st.sky, f = st.flags, n = s.hane || 0; if (f.haneFly) return 'menu';
    await this.say('ハネ', ['ぼく、はねが あるのに とべないんだ……\nれんしゅう、てつだって くれる？', 'もういっかい！ さっき、ちょっと ういたよね！', 'つぎは とべる きがする！ みてて！'][n]);
    const v = await this.ask('ハネの れんしゅうを てつだう？', [{ label: 'てつだう', sub: `${n + 1}かいめ`, value: 1 }, { label: 'おはなしする', value: 2 }, { label: 'あとで', value: 0 }]); if (v === 2) return 'menu'; if (!v) return true;
    const ok = await this.mash('はねを ぱたぱた させよう！', { need: 16 + n * 5, time: 5.5, btn: 'ぱたぱた！' }); c.cat.wings.flutter(1.6);
    if (!ok) { await g.tween(0.5, (t) => { this.haneY = Math.sin(t * Math.PI) * 0.1; }); this.haneY = 0; await this.say('ハネ', 'ぽてっ。……あとちょっと だったのに！'); this.xp(8); return true; }
    s.hane = n + 1; const top = [0.25, 0.55, 1.5][n]; await g.tween(n === 2 ? 2.2 : 1.1, (t) => { this.haneY = (n === 2 ? t : Math.sin(t * Math.PI)) * top; });
    if (n < 2) { this.haneY = 0; await this.say('ハネ', n ? 'わわっ！ いま ほんとに とんだよね！？' : 'ういた！ ちょっとだけ ういた！'); this.xp(25); return true; }
    g.audio.chime('love'); await this.say('ハネ', 'とんでる…… ぼく、とんでるよーっ！'); await this.say('', 'ハネは ちいさな はねで、そらに まるを かいた。'); await g.tween(0.8, (t) => { this.haneY = 1.5 - 1.08 * t; }); f.haneFly = st.day; this.haneY = 0; await this.say('ハネ', `ありがとう、${st.name}！\nこんどは いっしょに おさんぽしようね！`); this.addRel('hane', 35); this.xp(70); return true;
  },
  async evMail() { // ハヤテの そらの ゆうびん
    const st = this.st; if (st.daily.c_mail || this.course || this.oni) return 'menu';
    await this.say('ハヤテ', 'きょうは てがみが おおくて、はねが たりないんだ！\nてつだって くれないか？'); const v = await this.ask('そらの ゆうびんを とどける？', [{ label: 'とどける！', sub: 'わっかを 8つ、80びょう いないに', value: 1 }, { label: 'おはなしする', value: 2 }, { label: 'やめておく', value: 0 }]); if (v === 2) return 'menu'; if (!v) return true;
    this.startCourse({ name: 'そらの ゆうびん', air: true, r: 1.7, time: 80, color: '#ffb050', pts: MAIL, win: async (t) => { st.daily.c_mail = 1; st.flags.c_mail = 1; await this.say('ハヤテ', `もう おわったのか！？ ${t.toFixed(1)}びょう！\nおまえ、ゆうびんやに なれるぞ！`); await this.say('', pick(['おれいに「くもの わたあめ」を もらった。\nくちの なかで、しゅわっと きえた。', 'おれいに「そらの プリン」を もらった。\nほしの あじが した。'])); this.feed(25, 0.5); this.addRel('hayate', 10); this.xp(60); }, lose: async () => { await this.say('ハヤテ', 'ざんねん、じかんぎれだ。\nてがみは おれが とどけておくよ。'); this.xp(10); } }); return true;
  },
  async evShiroha() { // そらの ちょうろう シロハ：みんなの てつだいを すると てんしの はね
    const g = this.g, st = this.st, f = st.flags; if (f.gotWings) return 'menu'; const L = [['haneFly', 'ハネ'], ['c_oni', 'ソラネ'], ['c_mail', 'ハヤテ'], ['c_ori', 'くもおりの おばあさん'], ['c_tomosu', 'トモシ']], left = L.filter(([k]) => !f[k]);
    if (left.length) { await this.say('シロハ', `はねは、だれかの ために とんだ ものに はえるのです。\n${left.length === L.length ? 'くもの くにの みんなを、たすけて あげて。' : `あと ${left.length}にん。「${left[0][1]}」が まっていますよ。`}`); return 'menu'; }
    await this.say('シロハ', 'みんなから きいていますよ。\nあなたが、この くにの ために とんで くれた ことを。'); await this.say('', 'シロハが、おおきな はねで ふわりと つつんで くれた。'); await g.ui.fade(true); f.gotWings = st.day; st.wear = Object.assign({}, st.wear, { wings: true }); const P = this.P().shiroha, o = this.origin, x = P.x - o.x, z = P.z - o.z; g.player.stopFly(); this.bring(P.x + 0.2, P.y, P.z + 1.6, 0.5); g.ui.hud(false); this.cam([x + 1.7, P.y + 0.95, z + 3.4], [x + 0.2, P.y + 0.3, z + 1.5], { snap: true, fov: 42 }); await g.wait(0.3); await g.ui.fade(false); g.audio.chime('love'); await g.wait(0.9);
    await this.say('', `${st.name}の せなかに、まっしろな はねが はえた！`); await this.say('シロハ', 'これで あなたも、くもの くにの ねこです。'); this.camOff(); g.ui.hud(true); g.ui.toast('「てんしの はね」を てにいれた！', 'love'); await this.say('', 'メニューの「じぶん」で、オンと オフを きりかえられる。'); this.addRel('shiroha', 40); this.xp(150); return true;
  },

  // ================= ひと =================
  async sorane(h) {
    const g = this.g, st = this.st, f = st.flags; if (this.oni) return; g.audio.human(2); h.jiggle();
    if (!f.soraneMet) { f.soraneMet = 1; h.wave = 2; await this.say('？？？', 'わあ、はねが ないのに とんでる ねこさんだ！'); await this.say('ソラネ', 'わたし ソラネ！ くもの くにで うまれたの。\nここの ひとは、みーんな はねが あるんだよ。'); this.xp(8); }
    for (;;) {
      const v = await this.ask('ソラネ', [{ label: 'おにごっこを する', sub: '60びょうで 3かい タッチ', value: 'oni', disabled: !!st.daily.c_oni || !!this.course }, { label: 'おはなしする', value: 'talk' }, { label: 'すりすり する', value: 'rub' }, { label: 'やめる', value: null }]); if (!v) return;
      if (v === 'rub') { h.jiggle(2); g.audio.human(2); await this.say('ソラネ', 'えへへ、はねが くすぐったいよ〜！'); this.xp(3); } else if (v === 'talk') await this.say('ソラネ', pick(['ねてる あいだに、はねが おふとんから はみでちゃうの。', f.skyPeace ? 'ゴロさまの おしろまで とべるように なったよ！\nかみなりが こわくなくなったから！' : 'おしろの ちかくは とべないの。\nかみなりで はねが びりびり するんだもん。', 'したの まちの ひとは、どうして はねが ないの？\n……そっか、ねこさんが いるから いいんだね。', f.haneFly ? 'ハネくん、とべるように なったね！\nこんど きょうそうするんだ！' : 'ハネくんは まだ とべないの。\nてつだって あげて！']));
      else { await this.say('ソラネ', 'わたしを つかまえて ごらん！\n3かい タッチ できたら まいった する！'); this.oniStart(h); return; }
    }
  },
  oniStart(h) { const P = this.P().sorane; this.oni = { h, t: 60, n: 0, a: Math.atan2((P.z - this.origin.z - ONI[2]) / ONI[4], (P.x - this.origin.x - ONI[0]) / ONI[3]), go: 0, cd: 1.2 }; h.group.rotation.order = 'YXZ'; this.g.ui.toast('ソラネを おいかけよう！　とんで タッチ！', 'good'); },
  oniEnd() { const h = this.oni.h, P = this.P().sorane; this.oni = null; h.group.rotation.x = 0; h.place(P.x, P.y, P.z, P.yaw); },
  oniTick(dt) {
    const g = this.g, q = this.oni, h = q.h, o = this.origin, p = g.player.pos, last = q.t; q.t -= dt; q.go = Math.min(1, q.go + dt * 0.9); q.cd -= dt; q.a += (dt * (q.cd > 0 ? 9 : 5.2 + q.n * 0.5)) / 15;
    const e = q.go, P = this.P().sorane, x = o.x + ONI[0] + Math.cos(q.a) * ONI[3], z = o.z + ONI[2] + Math.sin(q.a) * ONI[4], y = ONI[1] + Math.sin(q.a * 2.6) * 1.3, hp = h.pos; hp.set(P.x + (x - P.x) * e, P.y + (y - P.y) * e, P.z + (z - P.z) * e); h.yaw = Math.atan2(-Math.sin(q.a) * ONI[3], Math.cos(q.a) * ONI[4]); h.group.rotation.x = 0.5 * e;
    if (q.cd <= 0 && Math.hypot(p.x - hp.x, p.z - hp.z, p.y - hp.y - 0.45) < 1.25) { q.n++; q.cd = 1.6; h.jiggle(2); g.audio.human(2); g.audio.tone(700 + q.n * 180, 0.16, { to: 1100 + q.n * 180, vol: 0.1 }); g.ui.toast(`タッチ！（${q.n}/3）`, 'love'); if (q.n >= 3) { this.run(() => this.oniWin(true), true); return; } }
    for (const k of [30, 10]) if (last > k && q.t <= k) g.ui.toast(`のこり ${k}びょう`); if (q.t <= 0) this.run(() => this.oniWin(false), true);
  },
  async oniWin(ok) {
    const st = this.st; if (!ok) { await this.say('ソラネ', 'じかんぎれ〜！ わたしの かち！\nまた あそぼうね！'); this.oniEnd(); this.xp(12); return; }
    await this.say('ソラネ', 'まいったー！ つかまっちゃった！'); this.oniEnd(); st.daily.c_oni = 1; if (!st.flags.c_oni) { st.flags.c_oni = 1; this.give('matatabi', 1); } this.xp(60);
  },
  async oriba(h) {
    const g = this.g, st = this.st, f = st.flags, W = 'くもおりの おばあさん'; g.audio.human(2); h.jiggle(); if (!f.oribaMet) { f.oribaMet = 1; await this.say(W, 'おやまあ、したの せかいの ねこさんかい。\nわたしは ここで、くもを おって おるんじゃよ。'); this.xp(8); }
    for (;;) {
      const v = await this.ask(W, [{ label: 'はたおりを てつだう', value: 'ori', disabled: !!st.daily.c_ori }, { label: 'おはなしする', value: 'talk' }, { label: 'はねの なかで ひとやすみ', value: 'nap', disabled: !!st.daily.c_hiza }, { label: 'やめる', value: null }]); if (!v) return;
      if (v === 'talk') await this.say(W, pick(['にゅうどうぐもは ふゆの おふとん、\nうろこぐもは なつの かけぶとんじゃ。', 'わかい ころは、この はねで つきまで いったもんじゃ。', 'ゆうやけの いとは、いちにちで いちばん きれいな いろじゃよ。']));
      else if (v === 'nap') { st.daily.c_hiza = 1; await this.say('', 'おばあさんの はねが、ふわりと かけぶとんに なった。\nあったかくて、ひなたの においが する。'); st.hp = this.maxHp(); this.xp(15); }
      else { const r = await this.memory('いとの じゅんばんを おぼえよう', { len: 5 }); st.daily.c_ori = 1; if (r >= 5) { f.c_ori = 1; await this.say(W, pick(['おみごと！ ゆうやけいろの くもが おれたよ。\nゆうがた、まちの そらに かけて おこう。', 'おみごと！ ふわふわの ひつじぐもじゃ。\nまちの みんなが みあげて くれるよ。'])); this.xp(55); } else { await this.say(W, 'おやおや、いとが からまって しもうた。\n……ねこは いとが すきじゃからのう。'); this.xp(12); } }
    }
  },
  async tomoshi(h) {
    const g = this.g, st = this.st, f = st.flags, c = st.clock, night = c >= 18.5 || c < 4.5; g.audio.human(0); h.jiggle(); if (!f.tomoshiMet) { f.tomoshiMet = 1; await this.say('？？？', 'おっと、あしもとに きをつけて。ほしが おちてるから。'); await this.say('トモシ', 'ぼくは トモシ。ほしの あかりを ともす しごとを してる。\nよるに なったら、そらじゅうを とびまわるんだ。'); this.xp(8); }
    for (;;) {
      const v = await this.ask('トモシ', [{ label: 'ほしに あかりを ともす', sub: night ? '' : 'よるに なったら', value: 'hi', disabled: !night || !!st.daily.c_tomosu }, { label: 'おはなしする', value: 'talk' }, { label: 'やめる', value: null }]); if (!v) return;
      if (v === 'talk') await this.say('トモシ', pick(['ながれぼしは、ぼくが おとした マッチ…… なんて うそだよ。', 'いちばんぼしを ともすのが、いちばん きんちょうする。', 'きみの まちの でんきも、うえから みると ほしみたいだよ。', 'シロハさまは ももいろの たかい くもに いるよ。\nはねの ことなら、なんでも しってる。']));
      else { const r = await this.timing('ほしに ひを ともそう！', { n: 5, w: 0.15, speed: 1.15, btn: 'ともす！' }); st.daily.c_tomosu = 1; g.audio.chime('spot'); if (r >= 3) { f.c_tomosu = 1; await this.say('トモシ', `${r}つ ついた！ ほら、みて。\nきみの ほしが ひかってる。`); await this.say('', 'したの まちで、だれかが そらを ゆびさした。'); this.xp(20 + r * 10); } else { await this.say('トモシ', 'かぜが つよかったね。だいじょうぶ、\nくもりの よるだって あるさ。'); this.xp(12); } }
    }
  },
};
