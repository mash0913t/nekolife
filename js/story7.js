// あさと あめの ひ：じかんと てんきで かわる できごと
// あさ（5〜8じはん）だけ：ラジオたいそう・しんぶん・ぎゅうにゅう・あさつゆ・すずめ・あさひ・やきたて・カラス・あさいち
// あめの ひ（4にちに いちど、ひるから ゆうがた）だけ：カタツムリ・カエル・みずたまり・えきで あまやどりの こ・あめの ひの ねこ アメ・えんがわの あまおと・にじ
// Story の なかみに まぜて つかう（this は Story）。story4.js の フックから よばれる
import * as THREE from './three.js';
import { pick } from './util.js';

export const LINES7 = { ame: { win: 'にゃう…… つよいのね。\nでも、わたし けんかは きらい。', lose: '……ごめんなさい。いたかった？' } };
export const TALK7 = {
  ame: (f, st) => [f.ameFriend ? 'はれの ひの まちって、こんなに あかるいのね。\nあなたが いるから、こられたの。' : 'あめの ひは、ひとが したを むいて あるくから\nねこに きづかないの。だから すきなの。', 'わたしの おかあさんは、あめの ひに いなくなったの。\nだから あめの ひは、さがしに くるの。', 'ストーブの そばは あったかい。\nえきいんさんは みてみぬふり してくれる。', st.items.fish ? 'さかな…… もってるの？ ……べつに、ほしくないけど。' : 'あめの あとの みみず、たべたこと ある？\n……ないよね。', 'にじを みたこと ある？ あめが やんだ あと、\nうみの うえに でるの。わたしの ひみつ。'],
};
export const PEOPLE7 = [['shinbun', 'しんぶんはいたつの おにいさん', 'shinbunMet'], ['taiso', 'ラジオたいそうの おじさん', 'taisoMet'], ['kasa', 'あまやどりの おんなのこ', 'kasaMet']];
const MORNING = (c) => c >= 5 && c < 8.5;
const TAISO = (c) => c >= 6.3 && c < 7.2;
const KASA = ['おかあさん、むかえに きてくれるかなあ。', 'かさ、きょうしつに わすれちゃった。', 'ねこさんは かさ、いらないの？\nいいなあ。', 'あめの おと、きらいじゃないよ。\nねこさんが いるし。'];

export const MorningRain = {
  isMorning() { return MORNING(this.st.clock); },
  taisoTime(c = this.st.clock) { return TAISO(c); },
  // あめが やんでから なんじかん たったか（あめが ふっていない ひは 99）
  afterRain() { const st = this.st; return this.rainEndDay === st.day && this.rainEnd != null ? st.clock - this.rainEnd : 99; },
  // ================= もの =================
  objs7() {
    const g = this.g, st = this.st, town = () => !g.cityOn, am = () => town() && MORNING(st.clock), rain = () => town() && g.live.raining, d = st.daily;
    return [
      // あさ
      { p: { x: -30, y: 0, z: 26.2 }, r: 2.2, dy: 0.8, label: 'ラジオたいそうに まざる', show: () => am() && TAISO(st.clock), fn: () => this.evTaiso() },
      { p: { x: 12.3, y: 0.02, z: -34.7 }, r: 1.0, label: 'しんぶんを くわえる', show: () => town() && st.clock >= 5 && st.clock < 9.5 && !d.shinbun, fn: () => this.evShinbun() },
      { p: { x: -4.55, y: 0.02, z: 36.0 }, r: 0.9, label: 'ぎゅうにゅうびんを たおす', show: () => town() && st.clock >= 5 && st.clock < 9 && !d.milk, fn: () => this.evMilk() },
      { p: { x: -32, y: 0, z: 33 }, r: 2.5, label: 'あさつゆの くさむらを あるく', show: () => am() && !d.tsuyu, fn: () => this.evTsuyu() },
      { p: { x: -28.5, y: 0, z: 17.6 }, r: 1.8, dy: 0.5, label: 'すずめの むれに とびかかる', show: () => am() && !d.suzume, fn: () => this.evSuzume() },
      { p: { x: 8.6, y: 0.02, z: -8.0 }, r: 1.0, dy: 0.6, label: 'やきたての パンを まつ', show: () => town() && st.clock >= 7 && st.clock < 8.5 && !d.yakitate, fn: () => this.evYakitate() },
      { p: { x: -11.3, y: 0.02, z: -12.9 }, r: 1.5, dy: 0.5, label: 'カラスを おいはらう', show: () => am() && this.crowDay() && !d.karasu, fn: () => this.evKarasu() },
      { p: { x: g.town.points.ichiba.x, y: 0.02, z: g.town.points.ichiba.z }, r: 1.6, dy: 0.6, label: 'あさいちの はこを のぞく', show: () => town() && st.clock >= 5.5 && st.clock < 8.5 && !d.asaichi, fn: () => this.evAsaichi() },
      // あめ
      { p: { x: -33.3, y: 0.02, z: 33.4 }, r: 0.9, label: 'カタツムリを つつく', show: rain, fn: () => this.evSnail() },
      { p: { x: -41.9, y: 0.02, z: 35.6 }, r: 1.1, label: 'カエルを おいかける', show: () => rain() && !d.kaeru, fn: () => this.evKaeru() },
      { p: { x: 15, y: 0.02, z: 32 }, r: 1.2, label: 'みずたまりを のぞく', show: () => town() && this.puddleOn(), fn: () => this.evPuddle() },
      { p: { x: -1.5, y: 0.02, z: -1.2 }, r: 1.1, label: 'みずたまりを のぞく', show: () => town() && this.puddleOn(), fn: () => this.evPuddle() },
      { p: { x: -15.6, y: 0.45, z: -21.9 }, r: 1.1, label: 'えんがわで あまおとを きく', show: rain, fn: () => this.evAmaoto() },
      { p: { x: 6.2, y: 0.02, z: -4.3 }, r: 1.0, dy: 0.6, label: 'まどべで あめを ながめる', show: () => rain() && !d.madoRain, fn: () => this.evMado() },
    ];
  },
  crowDay() { return this.st.day % 2 === 0; },
  puddleOn() { return this.g.live.wet > 0.2 || this.afterRain() < 1.5; },
  // ================= やること =================
  goals7() {
    const f = this.st.flags;
    return [
      ['あさ、ラジオたいそうに まざる（6じはん）', !!f.taisoN], ['ラジオたいそうに 3かい まざる', (f.taisoN || 0) >= 3],
      ['しんぶんを ミツじいさんに とどける', !!f.shinbun], ['みなとの あさいちで おこぼれを もらう', !!f.asaichi],
      ['たかい ところで あさひを みる（5〜7じ）', !!f.asahi], ['ゴミの ひの あさ、カラスを おいはらう', !!f.karasu],
      ['あめの ひに カエルを つかまえる', !!f.kaeru], ['みずたまりに とびこむ', !!f.puddleJump],
      ['えきで あまやどりの こと ともだちに なる', !!f.kasaFriend], ['あめの ひの ねこ アメと なかよくなる', !!f.ameFriend],
      ['あめあがりの にじを みる', !!f.niji], ['おてんき はかせに なる', !!f.weatherLife],
    ];
  },
  weatherDone() { const f = this.st.flags; return (f.taisoN || 0) >= 3 && f.shinbun && f.asaichi && f.asahi && f.karasu && f.kaeru && f.puddleJump && f.kasaFriend && f.ameFriend && f.niji; },
  // ================= いばしょ =================
  want7(want, night) { const g = this.g, f = this.st.flags; want.ame = g.cityOn ? '' : g.live.raining ? 'ameEki' : f.ameFriend && !night ? 'amePark' : ''; },
  people7(ph, c) {
    const rain = this.g.live.raining;
    ph('shinbun', c >= 5.2 && c < 7 ? 'street' : '', (h) => h.place(1.6, 0.02, -2.2, -0.6));
    ph('taiso', TAISO(c) ? 'park' : '', (h) => h.place(-30, 0.02, 27.6, Math.PI));
    ph('kasa', rain && c >= 7 && c < 18.5 ? 'eki' : '', (h) => h.place(23.6, 0.44, 56.7, -Math.PI / 2, true));
  },
  // ================= まいフレーム =================
  update7(dt) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, p = g.player.pos;
    // あめの おわりを おぼえておく（にじ・みずたまり）
    const w = g.live.wet; if (w > 0.35) this.rainOn = true; else if (this.rainOn) { this.rainOn = false; this.rainEnd = st.clock; this.rainEndDay = st.day; }
    this.props7(); this.ameCheck(); if (!f.weatherLife && this.weatherDone()) { f.weatherLife = st.day; g.ui.toast('おてんき はかせに なった！', 'love'); g.audio.chime('love'); this.xp(20); this.give('matatabi', 1); }
    if (g.cityOn || this.busy) return;
    const out = g.town.col.ceiling(p.x, p.z, p.y + 0.35) > 40;
    if (!d.asahi && st.clock >= 5 && st.clock < 7 && p.y > 4.5 && g.player.m.grounded && out) { d.asahi = 1; f.asahi = 1; g.ui.toast('あさひが のぼって きた。まちが きんいろに そまる', 'love'); g.audio.chime('spot'); this.xp(4); }
    if (!d.niji && this.rainbowOn() && out && p.z < 70) { d.niji = 1; if (!f.niji) { f.niji = 1; this.xp(6); } g.ui.toast('あめあがりの そらに、にじが でた！', 'love'); g.audio.chime('love'); }
  },
  rainbowOn() { const c = this.st.clock; return this.afterRain() < 1.2 && c > 6 && c < 18.9; },
  // ================= こもの（しんぶん・ぎゅうにゅう・カラス・カタツムリ・カエル・みずたまり・にじ） =================
  props7() {
    const g = this.g, st = this.st, d = st.daily, c = st.clock;
    if (!this.p7) {
      const G = (this.p7 = { g: new THREE.Group() }); g.scene.add(G.g);
      const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: o.r ?? 0.8, metalness: o.m ?? 0, transparent: !!o.t, opacity: o.t || 1 });
      const add = (geo, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rot) m.rotation.set(...o.rot); m.castShadow = !!o.cast; G.g.add(m); return m; };
      const grp = () => { const h = new THREE.Group(); G.g.add(h); return h; };
      // しんぶん（ミツじいさんの げんかん）
      G.paper = add(new THREE.BoxGeometry(0.34, 0.025, 0.24), M('#e8e4d8'), 12.3, 0.03, -34.7, { rot: [0, 0.3, 0] });
      // ぎゅうにゅうびん（ミユさんの げんかん）
      G.milk = grp(); for (const [x, z] of [[-4.5, 35.9], [-4.62, 36.12]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.19, 10), M('#f4f6ff', { t: 0.9 })); b.position.set(x, 0.095, z); G.milk.add(b); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), M('#ff6a3a')); cap.position.set(x, 0.2, z); G.milk.add(cap); }
      // カラス（ゴミおきばの うえ）
      G.crow = grp(); const bk = M('#1c1c22', { r: 0.6 }); const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bk); body.scale.set(1, 0.8, 1.5); body.position.set(-11.3, 0.78, -12.0); G.crow.add(body); const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), bk); head.position.set(-11.3, 0.9, -11.8); G.crow.add(head); const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 6), M('#333')); beak.rotation.x = Math.PI / 2; beak.position.set(-11.3, 0.88, -11.68); G.crow.add(beak);
      // カタツムリ（いけの そば）
      G.snail = grp(); const sb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M('#8a7a62')); sb.scale.set(1.8, 0.7, 1); sb.position.set(-33.3, 0.035, 33.4); G.snail.add(sb); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), M('#c89a5a')); sh.position.set(-33.34, 0.08, 33.4); G.snail.add(sh);
      // カエル
      G.frog = grp(); const fb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M('#5ab84a')); fb.scale.set(1.2, 0.8, 1.1); fb.position.set(-41.9, 0.065, 35.6); G.frog.add(fb); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), M('#ffe060')); e.position.set(-41.9 + s * 0.05, 0.14, 35.66); G.frog.add(e); }
      // みずたまり
      G.puddles = grp(); const pm = M('#a8c4d8', { r: 0.1, m: 0.5, t: 0.5 }); for (const [x, z, r] of [[15, 32, 1.1], [16.6, 33.4, 0.6], [-1.5, -1.2, 0.9], [0.4, -2.6, 0.5], [-25, 20, 0.8], [30, -1, 0.7], [-20, -13.2, 0.6]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), pm); m.rotation.x = -Math.PI / 2; m.scale.set(1, 0.7, 1); m.position.set(x, 0.035, z); G.puddles.add(m); }
      // にじ（みなみの うみの うえ）
      G.rainbow = grp(); const cs = ['#ff5a5a', '#ffb050', '#fff060', '#70e070', '#60a8ff', '#9a70ff']; cs.forEach((col, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(34 - i * 0.9, 0.45, 6, 60, Math.PI), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.32, depthWrite: false, fog: false })); m.position.set(-6, -6, 104); G.rainbow.add(m); });
    }
    const G = this.p7, town = !g.cityOn;
    G.paper.visible = town && c >= 5 && c < 9.5 && !d.shinbun; G.milk.visible = town && c >= 5 && c < 9 && !d.milk; G.crow.visible = town && MORNING(c) && this.crowDay() && !d.karasu;
    const rain = g.live.raining; G.snail.visible = town && rain; G.frog.visible = town && rain && !d.kaeru; G.puddles.visible = town && this.puddleOn(); G.rainbow.visible = town && this.rainbowOn();
    if (G.crow.visible) G.crow.position.y = Math.sin(g.live.t * 7) > 0.9 ? 0.03 : 0;
  },
  // ================= ひと =================
  human7(h) { const m = { shinbun: this.shinbun, taiso: this.taisoMan, kasa: this.kasa }; return m[h.id] ? m[h.id].call(this, h) : null; },
  async shinbun(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(0); h.jiggle();
    if (!f.shinbunMet) { f.shinbunMet = true; await this.say('しんぶんはいたつの おにいさん', 'おっ、はやおきだな ねこ。\nおれは まいあさ 4じ おきだぜ。'); this.xp(3); }
    for (;;) {
      const v = await this.ask('しんぶんはいたつの おにいさん', [{ label: 'じてんしゃの かごを のぞく', value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { await this.say('', 'かごには しんぶんが どっさり。\nインクの においが する。'); if (!d.shinbunKago) { d.shinbunKago = 1; await this.say('しんぶんはいたつの おにいさん', 'のるなよ？ ……って、のった。\nまあ、1けんだけ つきあえ。'); await this.say('', 'かごに のって、ひとっぱしり。\nあさの かぜが きもちいい！'); g.player.cat.play('wiggle', 0.8); this.xp(4); st.aff.shinbun = (st.aff.shinbun || 0) + 1; } }
      else { await this.rub(h); await this.say('しんぶんはいたつの おにいさん', pick(['あさは いそがしいんだ。……まあ、いいか。', 'きょうの いちめんは、みなとまつりの きじだ。', 'おまえも はいたつ やるか？ くわえて はしれよ。'])); if (!d.rub_shinbun) { d.rub_shinbun = 1; st.aff.shinbun = (st.aff.shinbun || 0) + 1; } }
    }
  },
  async taisoMan(h) {
    const g = this.g, st = this.st, f = st.flags; g.audio.human(1); h.jiggle();
    if (!f.taisoMet) { f.taisoMet = true; await this.say('ラジオたいそうの おじさん', 'おはよう！ ねこくんも たいそうかね？\nあさは からだを うごかすに かぎる！'); this.xp(2); }
    const v = await this.ask('ラジオたいそうの おじさん', [{ label: 'たいそうに まざる', value: 1 }, { label: 'あしに すりすり する', value: 2 }, { label: 'はなれる', value: 0 }]); if (!v) return;
    if (v === 1) return this.evTaiso();
    await this.rub(h); await this.say('ラジオたいそうの おじさん', pick(['はっはっは、くすぐったい！', 'わしは 30ねん やすんどらん。', 'きょうも いい てんきだ！']));
  },
  async kasa(h) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; g.audio.human(2); h.jiggle();
    if (!f.kasaMet) { f.kasaMet = true; await this.say('あまやどりの おんなのこ', 'あ…… ねこさん。\nあなたも あめやどり？'); await this.say('', 'おんなのこは かさを もっていない。\nくつしたが びしょぬれだ。'); this.xp(3); }
    for (;;) {
      const n = f.kasaN || 0;
      const v = await this.ask('あまやどりの おんなのこ', [{ label: 'となりに すわる', value: 1 }, { label: 'ひざに のる', sub: n >= 1 ? '1じかんはん くらい' : 'まだ はずかしがっている', disabled: n < 1, value: 2 }, { label: 'あしに すりすり する', value: 3 }, { label: 'はなれる', value: 0 }]); if (!v) return;
      if (v === 1) { g.player.pose = 'sit'; await g.wait(0.8); await this.say('あまやどりの おんなのこ', KASA[Math.min(n, KASA.length - 1)]); if (!d.kasa) { d.kasa = 1; f.kasaN = n + 1; st.aff.kasa = (st.aff.kasa || 0) + 1; this.xp(3); if (f.kasaN === 2 && !f.kasaFriend) { f.kasaFriend = 1; await this.say('あまやどりの おんなのこ', 'ねこさん、また あめの ひに あえるかな。\nこれ、あげる。わたしが つくったの。'); await this.say('', 'てるてるぼうずを もらった。\n……あした、はれますように。'); g.ui.toast('てるてるぼうずを もらった', 'love'); g.audio.chime('love'); this.xp(8); } } }
      else if (v === 2) { await this.say('あまやどりの おんなのこ', 'わ、あったかい。'); await this.sleep('おんなのこの ひざ', true); if (!g.live.raining) await this.say('あまやどりの おんなのこ', 'あ、やんだ！ ねこさん、ばいばい！'); else await this.say('あまやどりの おんなのこ', 'まだ ふってるね。もうちょっと いよう。'); }
      else { await this.rub(h); await this.say('あまやどりの おんなのこ', pick(['えへへ。', 'ねこさんの け、ちょっと しめってる。', 'おかあさんにも ねこ、かいたいって いおう。'])); if (!d.rub_kasa) { d.rub_kasa = 1; st.aff.kasa = (st.aff.kasa || 0) + 1; } }
    }
  },
  // ================= あめの ひの ねこ アメ =================
  talk7(c) { return c.id === 'ame' && !this.st.flags.ameMet ? this.evAme(c) : null; },
  // なかよしに なったら、はれの ひも こうえんの ベンチに くる
  ameCheck() { const f = this.st.flags; if (!f.ameFriend && this.hearts('ame') >= 2) { f.ameFriend = this.st.day; this.g.ui.toast('アメは はれの ひも、こうえんに くるように なった', 'love'); this.g.audio.chime('love'); this.xp(8); } },
  async evAme(c) {
    const g = this.g, st = this.st, f = st.flags; f.ameMet = f.met_ame = 1; g.audio.meow(1.3, 0.7, 0.12, 'mew');
    await this.say('？？？', '……にゃう。\nここ、わたしの あまやどりの ばしょ なんだけど。'); await this.say('', 'はいいろの ねこが、ストーブの そばで ちいさく なっている。\nけが しめって、ふるえている。');
    await this.say('アメ', 'わたしは アメ。あめの ひしか、まちに おりてこないの。\nはれた ひは…… ひとが こわいから。');
    const v = await this.ask('どうする？', [{ label: 'よりそって あたためる', value: 1 }, { label: 'さかなを あげる', sub: st.items.fish ? '' : 'さかなが ない', disabled: !st.items.fish, value: 2 }, { label: 'そっと しておく', value: 0 }]);
    if (v === 1) { g.player.forcePose = 'loaf'; await g.wait(1.2); g.player.forcePose = null; await this.say('アメ', '……あったかい。\nあなた、へんな ねこね。'); this.addRel('ame', 25); }
    else if (v === 2) { st.items.fish--; g.audio.eat(); await this.say('アメ', 'え…… いいの？\n……おいしい。ありがとう。'); this.addRel('ame', 35); }
    else await this.say('アメ', '……うん。それが いい。');
    await this.say('', 'アメは あめの ひ、えきの まちあいしつに いるらしい。\nなかよくなれば、はれの ひにも あえるかも しれない。'); this.xp(5);
    this.ameCheck();
  },
  // ================= あさの できごと =================
  async evTaiso() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (d.taiso) { await this.say('', 'きょうの たいそうは もう おわった。\nまた あした。'); return; }
    d.taiso = 1; await this.say('', 'ラジオから、おなじみの ピアノが ながれてきた。'); const N = [0, 4, 7, 12, 7, 4, 0, 4, 7, 12, 16, 12]; N.forEach((n, i) => g.audio.tone(440 * Math.pow(2, n / 12), 0.2, { vol: 0.07, type: 'triangle', at: i * 0.22 }));
    await this.say('', 'うでを おおきく まわして…… ねこは まえあしを ぐーんと のばした。'); g.player.pose = 'stand'; g.player.cat.play('wiggle', 1.2); await g.wait(1.2);
    await this.say('', 'からだを よこに まげて…… ねこは しっぽを ふった。'); g.player.cat.play('wiggle', 1.0); await g.wait(0.9);
    await this.say('', 'ふかく しんこきゅう。……すー、はー。'); st.hp = Math.min(this.maxHp(), st.hp + 8); g.addHours(0.3);
    f.taisoN = (f.taisoN || 0) + 1; this.xp(4); g.ui.toast(`ラジオたいそう ${f.taisoN}かいめ`, 'good');
    const H = g.npcs.people; if (H.taiso.active) { H.taiso.jiggle(1.4); await this.say('ラジオたいそうの おじさん', f.taisoN === 3 ? 'よし、3かい かいきん！ わしの みとめる たいそう ねこだ！' : pick(['いいぞ、その ちょうし！', 'ねこくんは からだが やわらかいなあ！', 'あさの くうきは うまいだろう！'])); st.aff.taiso = (st.aff.taiso || 0) + 1; }
    if (H.mitsu.active && H.mitsu.slot === 'taiso') await this.say('ミツじいさん', pick(['ふう…… としは とりたくないもんじゃ。', 'おまえも まじめに やっとるのう。']));
    if (H.tome.active && H.tome.slot === 'taiso') await this.say('トメさん', pick(['あらあら、じょうずねえ。', 'たいそうの あとの おちゃは おいしいのよ。']));
    if (f.taisoN === 3) { g.ui.toast('たいそう ねこの しょうごうを もらった', 'love'); g.audio.chime('love'); this.xp(6); }
    g.player.pose = 'stand';
  },
  async evShinbun() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, m = g.npcs.people.mitsu; d.shinbun = 1;
    await this.say('', 'げんかんの しんぶんを くわえた。\nインクの においで はなが むずむず する。');
    if (!m.active) { await this.say('', 'ミツじいさんは まだ ねているらしい。\nしんぶんを ドアの まえに そろえて おいた。'); this.xp(2); return; }
    await g.ui.fade(true); const P = g.town.points.mitsu; g.player.m.place(P.x - 0.9, P.y, P.z + 0.9, Math.PI); g.rig.snap(g.player); await g.wait(0.3); await g.ui.fade(false);
    await this.say('', 'しんぶんを くわえたまま、ミツじいさんの まえに すわった。'); m.jiggle(1.6); g.audio.human(1);
    await this.say('ミツじいさん', 'おお、しんぶんを もってきてくれたのか。\nかしこい ねこじゃ。ほれ、ごほうびじゃ。'); await this.eat(10);
    st.aff.mitsu = (st.aff.mitsu || 0) + 2; if (!f.shinbun) { f.shinbun = 1; this.xp(6); g.ui.toast('しんぶんはいたつ ねこ', 'good'); }
  },
  async evMilk() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, m = g.npcs.people.miyu; d.milk = 1;
    await this.say('', 'げんかんに ぎゅうにゅうびんが 2ほん。\nまえあしで ちょん、と……'); g.audio.tone(1200, 0.08, { vol: 0.06 }); await g.wait(0.4);
    if (Math.random() < 0.5) { await this.say('', 'カラン。ふたが はずれて、ぎゅうにゅうが こぼれた！\n…… ぺろぺろ。'); await this.eat(8); if (m.active) { m.jiggle(1.4); await this.say('ミユさん', 'あーっ、ぎゅうにゅうが……！\nもう、しょうがない ねこさんね。'); st.aff.miyu = Math.max(0, (st.aff.miyu || 0) - 1); } }
    else { await this.say('', 'カラン。びんは ころがっただけで、ふたは あかなかった。\nざんねん。'); if (!f.milkFail) { f.milkFail = 1; this.xp(2); } }
  },
  async evTsuyu() { const g = this.g, st = this.st; st.daily.tsuyu = 1; await this.say('', 'くさむらが あさつゆで きらきら している。'); g.player.cat.play('wiggle', 0.6); await g.wait(0.6); await this.say('', 'あしが ひんやり ぬれた。\nつゆを ひとなめ。……つめたくて、おいしい。'); st.hp = Math.min(this.maxHp(), st.hp + 5); this.xp(2); },
  async evSuzume() {
    const g = this.g, st = this.st, f = st.flags; st.daily.suzume = 1; await this.say('', 'すずめが 5わ、じめんを つついている。\nそーっと、そーっと……');
    g.player.cat.play('swipe', 0.6); await g.wait(0.4); for (let i = 0; i < 5; i++) g.audio.tone(2600 + Math.random() * 800, 0.06, { vol: 0.04, at: i * 0.07 });
    await g.wait(0.5); const r = Math.random();
    if (r < 0.15) { await this.say('', 'ばさばさっ！ すずめは いっせいに とびたった。\n……はねが 1まい、ひらひら おちてきた。'); g.ui.toast('すずめの はねを みつけた', 'good'); this.xp(4); if (!f.hane) { f.hane = 1; this.give('teaser', 1); } }
    else await this.say('', 'ばさばさっ！ すずめは いっせいに とびたった。\nでんせんの うえから、こっちを みている。'); this.xp(2);
  },
  async evYakitate() {
    const g = this.g, st = this.st, d = st.daily, pan = g.npcs.people.pan; d.yakitate = 1;
    await this.say('', 'チーン。オーブンの おとが した。\nやきたての においが、みせじゅうに ひろがる。');
    if (pan.active) { pan.jiggle(1.4); await this.say('パンやの おねえさん', 'あさいちばんの おきゃくさんは ねこさんね。\nやきたての はしっこ、とくべつよ。'); await this.eat(12); await this.say('', 'ほかほかで、そとは かりっ、なかは ふわふわ。'); st.aff.pan = (st.aff.pan || 0) + 1; this.xp(3); }
    else await this.say('', 'おねえさんは おくで いそがしそうだ。\nにおいだけで、おなかが なった。');
  },
  async evKarasu() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.karasu = 1;
    await this.say('', 'ゴミぶくろの うえで、おおきな カラスが あさっている。'); g.audio.hiss(); g.player.cat.play('hit', 0.8); g.player.pose = 'arch'; await g.wait(0.7);
    if (Math.random() < 0.2) { await this.say('', 'カァッ！ カラスは にげずに、くちばしで つついてきた！'); st.hp = Math.max(1, st.hp - 2); g.audio.hit(); await g.wait(0.4); await this.say('', 'もう いちど、おもいきり しゃーっ！\nカラスは やっと とんでいった。'); }
    else await this.say('', 'カァー！ カラスは ゴミを おとして、\nでんちゅうの うえまで にげていった。');
    g.player.pose = 'stand'; this.xp(4); g.ui.toast('ゴミおきばを まもった', 'good');
    if (!f.karasu) { f.karasu = 1; await this.say('', 'まどから みていた おばさんが、\n「えらいねえ」と いって、にぼしを なげてくれた。'); await this.eat(10); }
  },
  async evAsaichi() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.asaichi = 1; await this.say('', 'あさいちの はこには、とれたての さかなが ぴちぴち。');
    if (g.live.raining) { await this.say('', 'でも きょうは あめで、ふねが でていない。\nはこは からっぽだった。'); return; }
    const r = Math.random();
    if (r < 0.5) { await this.say('', 'はこの すみに、ちいさな アジが 1ぴき こぼれていた！'); this.give('fish', 1); }
    else { await this.say('', 'おじさんが アジの あたまを ぽいっと なげてくれた。'); await this.eat(14); }
    if (!f.asaichi) { f.asaichi = 1; this.xp(5); }
  },
  // ================= あめの できごと =================
  async evSnail() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily;
    if (d.snail) { await this.say('', 'カタツムリは からに こもって、でてこない。'); return; }
    d.snail = 1; await this.say('', 'はっぱの うえを、カタツムリが のそのそ。\nまえあしで ちょん。'); await g.wait(0.5); await this.say('', 'つのが しゅっと ひっこんだ。\n……しばらく まつと、また そーっと でてきた。'); this.xp(2); if (!f.snail) { f.snail = 1; g.ui.toast('カタツムリと ともだち（かたおもい）', 'good'); }
  },
  async evKaeru() {
    const g = this.g, st = this.st, f = st.flags, d = st.daily; d.kaeru = 1;
    await this.say('', 'ケロッ。いけの そばで、カエルが はねた。'); for (let i = 0; i < 3; i++) { g.player.cat.play('swipe', 0.5); g.audio.splash(); await g.wait(0.45); }
    if (Math.random() < 0.35 || !f.kaeru) { await this.say('', 'ぴょん、ぴょん…… がしっ！\nつかまえた！ ……くわえたら、にがい！ ぺっ。'); g.ui.toast('カエルを つかまえた（そして はなした）', 'good'); this.xp(5); if (!f.kaeru) f.kaeru = 1; }
    else { await this.say('', 'ぴょん、ぴょん、ぽちゃん。\nカエルは いけに とびこんで しまった。'); this.xp(2); }
  },
  async evPuddle() {
    const g = this.g, st = this.st, f = st.flags; await this.say('', 'みずたまりを のぞくと、まんまるの めの ねこが\nこっちを みている。……じぶんだ。');
    const v = await this.ask('どうする？', [{ label: 'とびこむ', value: 1 }, { label: 'まえあしで ぱしゃぱしゃ する', value: 2 }, { label: 'ながめる だけ', value: 0 }]);
    if (v === 1) { g.audio.splash(); g.player.cat.play('wiggle', 1.2); await g.wait(0.6); await this.say('', 'ばっしゃーん！\nおなかまで びしょぬれ。……でも、たのしい！'); st.hp = Math.max(1, st.hp - 1); g.ui.toast('びしょぬれに なった！', 'good'); if (!f.puddleJump) { f.puddleJump = 1; this.xp(4); } }
    else if (v === 2) { g.audio.splash(); g.player.cat.play('swipe', 0.5); await this.say('', 'ぱしゃ、ぱしゃ。みずたまりの ねこが ゆらゆら ゆれた。'); this.xp(1); }
    else await this.say('', 'みずたまりに うつった そらに、くもが ながれていく。');
  },
  async evAmaoto() { const g = this.g, st = this.st, f = st.flags, t = g.npcs.people.tome; await this.say('', 'えんがわは やねの したで ぬれない。\nとたんに あたる あめの おとが、とん、とん、とん。'); await this.sleep('えんがわ', true); st.hp = Math.min(this.maxHp(), st.hp + 5); if (!f.amaoto) { f.amaoto = 1; this.xp(4); } if (t.active && t.slot === 'seat') await this.say('トメさん', 'あめの ひは ねむく なるわねえ。\nわたしも うとうと しちゃった。'); },
  async evMado() { const g = this.g, st = this.st, d = st.daily, pan = g.npcs.people.pan; d.madoRain = 1; g.player.pose = 'sit'; await this.say('', 'まどガラスを、あめの しずくが つーっと ながれていく。\nめで おいかけて…… また つぎの しずく。'); await g.wait(1.0); g.addHours(0.5); await this.say('', 'きがつくと、30ぷん たっていた。\nそとの ひとは みんな かさを さして いそいでいる。'); this.xp(2); if (pan.active) await this.say('パンやの おねえさん', 'あめの ひは おきゃくさんが すくないの。\nねこさんが いてくれて うれしいわ。'); },
};
