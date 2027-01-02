// にゃんこワン ぶとうたいかい：ききゅうの しょうたい → ぶとうじま → 16ぴきの トーナメント → そらとびの じゅつ
// はじまる じょうけん：オーラを もって いて、まとって いる とき（hasAura）。Story の なかみに まぜて つかう
import * as THREE from './three.js';
import { NEW, ofArea } from './cast2.js';
import { MOVES } from './battle.js';
import { Cat } from './cat.js';
import { wear } from './wear.js';
import { pick, rand } from './util.js';

const LOT = { x: 18.6, y: 0.02, z: 36.2 }; // あきちの ききゅうが とまる ところ
const ME = [999.4, 0.62, 390], FOE = [1000.6, 0.62, 390];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const ROUND = ['1かいせん', '2かいせん', 'じゅんけっしょう', 'けっしょう'];
const nameOf = (st, id) => (id === 'me' ? st.name : NEW[id].name);

export const Arena = {
  arenaSet(a) {
    const g = this.g, f = this.st && this.st.flags; if (!f) return;
    g.rides.park('ball', a === 'arena' ? this.P().aBalloon : a === 'town' && f.invited ? LOT : null);
    if (a === 'arena') this.statueSet();
  },
  // ひろばの ぞう：チャンピオンに なると、じぶんの すがたに なる
  statueSet() {
    const g = this.g, st = this.st, P = this.P().aStatue, key = st.flags.champ ? st.body + st.sex : 'x'; if (this.statueKey === key) return; this.statueKey = key; if (this.statue) { g.scene.remove(this.statue.group); this.statue.dispose(); }
    const c = (this.statue = new Cat('kin', { seed: 5, body: st.flags.champ ? st.body : 'normal', sex: st.sex, scale: 2.4, low: true })); wear(c, 'belt'); wear(c, 'cape', { color: 'red' }); if (st.flags.champ) wear(c, 'crown'); g.scene.add(c.group); c.group.position.set(P.x, P.y, P.z); c.group.rotation.y = 0.5; for (let i = 0; i < 40; i++) c.update(1 / 30, { grounded: true, pose: 'sit' });
  },

  // ---- しょうたい ----
  inviteUpdate() {
    const g = this.g, f = this.st.flags, p = g.player.pos, c = this.st.clock; if (f.invited) { g.rides.park('ball', LOT); return false; }
    if (!this.hasAura() || c < 7 || c > 17.5 || !g.player.m.grounded || g.live.raining || g.live.ride || g.live.sail || Math.hypot(p.x - LOT.x, p.z - LOT.z) > 42 || p.y > 3) return false;
    this.inviteT = (this.inviteT || 0) + 1; if (this.inviteT < 90) return false; this.run(() => this.evInvite()); return true;
  },
  async evInvite() {
    const g = this.g, st = this.st, f = st.flags, B = g.rides.ball; g.audio.noise(1.2, { type: 'lowpass', f: 700, to: 300, vol: 0.1 }); await this.say('', 'ゴォォ…… そらから、おおきな おとが ちかづいて くる。');
    g.ui.hud(false); await g.ui.fade(true); this.bring(15.4, 0.02, 36.4, 1.5); g.npcs.need('arena'); const k = g.npcs.cats.pisuke; B.visible = true; B.position.set(LOT.x, 20, LOT.z); this.cam([11.5, 2.0, 41], [17.5, 9, 36.4], { snap: true, fov: 62 }); await g.wait(0.2); await g.ui.fade(false);
    const q = g.rig.cine; await g.tween(4, (t) => { const e = 1 - (1 - t) * (1 - t); B.position.y = 20 * (1 - e) + LOT.y; q.look.y = 1.6 + 7.4 * (1 - e); });
    f.invited = st.day; k.active = true; k.hold = true; k.place(16.9, 0.02, 36.4, -1.5); k.pose = 'stand'; k.cat.group.visible = true; k.lookAt = g.player.pos; g.player.lookAt = { x: 16.9, y: 0.3, z: 36.4 }; this.cam([15.6, 0.9, 38.6], [16.1, 0.35, 36.4], { fov: 46 }); g.audio.meow(11, 0.8, 0.16);
    await this.say('？？？', 'ピピピッ！ みつけた みつけた！'); await this.say('？？？', `その むらさきの オーラ…… まちがいない！\nきみが ${st.name}だね！`);
    await this.say('ピースケ', 'オレは ピースケ。これを とどけに きたんだ！'); g.ui.cutin('しょうたいじょう'); g.audio.chime('quest');
    await this.say('', '「にゃんこワン ぶとうたいかい」\nせかいじゅうの つよい どうぶつが あつまる、\nいちねんに いちどの だいトーナメント。'); await this.say('ピースケ', 'ゆうしょうすると、すごい じゅつを おしえて もらえるんだって！\nききゅうは ここに とめて おくから、いつでも のってよ！');
    f.met_pisuke = 1; await g.ui.fade(true); k.hold = false; k.setAnchor(''); g.player.lookAt = null; this.camOff(); g.ui.hud(true); this.schedule(true); await g.ui.fade(false); g.ui.toast('あきちの ききゅうで、ぶとうじまへ いけるように なった！', 'love'); this.xp(20);
  },
  async evBalloonGo() {
    const g = this.g, st = this.st, f = st.flags, first = !f.arenaIn; g.npcs.need('arena'); const k = g.npcs.cats.pisuke;
    const v = await this.ask('ききゅうに のる？', [{ label: 'ぶとうじまへ いく', sub: '1じかんくらい', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    await this.journey('ball', { from: 'town', ride: { x: 18, y: 5, z: 46, vx: 0.9, vy: 1.5, vz: 2.6, yaw: 0.4, cam: 3.3, R: 5.2, up: 1.0 }, pilot: k, area: 'arena', at: 'aArrive',
      lines: first ? [['ピースケ', 'しっかり つかまって！ しゅっぱーつ！'], ['', 'まちが どんどん ちいさくなる。\nやねも、じんじゃも、あきちも、ぜんぶ おもちゃ みたいだ。'], ['ピースケ', 'ぶとうじまには、ねこの ほかにも\nいぬや うさぎや カメも いるんだ。みんな つよいよ！']] : [['ピースケ', pick(['きょうは いい かぜだ！ ピピッ！', 'しっかり つかまって！ とばすよ！', 'したを みてごらん。イルカが いるよ！'])]],
      done: async () => { if (!first) { await g.ui.fade(false); g.ui.toast('にゃんこワン ぶとうじまに ついた', 'good'); return; } f.arenaIn = st.day; await this.evFirstArena(); } });
  },
  async evFirstArena() {
    const g = this.g, st = this.st;
    await this.arriveScene([-9, 6, 44], [0, 3, 10], [-6, 9, 26], [0, 3, -14], [['', 'たいこの おと。やきいもの におい。\nそして、そらまで とどきそうな おうえんの こえ。'], ['ピースケ', 'ここが「にゃんこワン ぶとうじま」だ！']]);
    await this.say('', `${st.name}の からだの おくで、なにかが はじけた。\nもっと つよく なれる…… そんな きがする！`); g.ui.cutin('レベルの うえが 50に！'); g.audio.chime('win'); await g.wait(1.2); g.ui.toast('レベルを 50まで あげられるように なった！', 'love'); this.xp(30);
    await this.say('ピースケ', 'たいかいの うけつけは、もんの よこの バリーおじさんだよ！\nうでだめしが したければ、どうじょうや みんなに こえを かけてみな！');
  },
  async evPilot(k) {
    const g = this.g, f = this.st.flags; void k;
    const v = await this.ask('ピースケ', [{ label: 'ねこのまちへ かえる', value: 'back' }, { label: 'はなす・けんかを うる', value: 'menu' }, { label: 'はなれる', value: null }]); if (v !== 'back') return v || true;
    if (this.st.arena && this.st.arena.run) { const q = await this.ask('たいかいの とちゅうだよ。つづきは のこって いるけど、かえる？', [{ label: 'かえる', value: 1 }, { label: 'のこる', value: 0 }]); if (!q) return true; }
    await this.journey('ball', { from: 'arena', ride: { x: 1000, y: 4, z: 446, vx: -0.8, vy: 1.4, vz: 2.2, yaw: 3.4, cam: 0.4, R: 5.2, up: 1 }, pilot: g.npcs.cats.pisuke, area: 'town', at: { x: 16.2, y: 0.02, z: 36.4, yaw: Math.PI / 2 },
      lines: [['ピースケ', f.champ ? 'チャンピオンを のせて とぶなんて、オレも えらく なったもんだ！' : 'また きてよ！ じっきょうの れんしゅう しとくから！'], ['', 'しまの ひが、うみの うえで ちいさく ゆれていた。']] });
    g.npcs.cats.pisuke.setAnchor(''); return true;
  },

  // ---- E で できること ----
  objsArena() {
    const P = this.P(), g = this.g, st = this.st, f = st.flags, S = this, D = (...a) => S.day1(...a); const o = [{ p: LOT, r: 2.4, dy: 1, first: true, label: 'ききゅうに のる', show: () => g.area === 'town' && !!f.invited, fn: () => this.evBalloonGo() }]; if (!P.aRing) return o; const A = { area: 'arena' };
    return [...o,
      D('a_dango', P.aDango, 1.5, 'おだんごを たべる', this.evDango, A), D('a_imo', P.aImo, 1.5, 'やきいもやを てつだう', this.evImo, A), D('a_tane', P.aTane, 1.5, 'まわしぐるまに のる', this.evTane, A), D('a_goods', P.aGoods, 1.5, 'おうえんの れんしゅう', this.evCheer, A),
      D('a_wara', P.aWara, 1.1, 'わらの まとで けいこ', this.evWara, A), D('a_taki', P.aTaki, 2.6, 'たきに うたれる', this.evTaki, A), D('a_kin', P.aKintore, 1.5, 'きんトレを する', this.evKintore, A), D('a_race', P.aBoard, 0, '', this.evWara, { area: '-' }),
      { p: P.aBoard, r: 1.6, label: 'トーナメントひょうを みる', show: () => g.away === 'arena', fn: () => this.evBoard() }, { p: P.aStatueFoot, r: 1.6, label: 'ぞうを みる', show: () => g.away === 'arena', fn: () => this.evStatue() }, { p: P.aNap, r: 0.8, label: 'ざぶとんで ねる', show: () => g.away === 'arena', fn: () => this.sleep('ざぶとん') },
      { p: this.at(-20.4, 0.02, -20), r: 1.6, label: 'しま いっしゅう レース', show: () => g.away === 'arena' && !this.course && !st.daily.a_race, fn: () => this.evRace() },
      { p: this.at(19.5, 0.02, -27), r: 1.5, label: 'いわの すきまを のぞく', show: () => g.away === 'arena' && !f.a_sukima, fn: () => this.evSukima() },
      { p: this.at(5.9, 0.02, 12.4), r: 1.8, label: 'やみの なかの けはいを さぐる', show: () => g.away === 'arena' && this.night && !st.daily.a_kage, fn: () => this.evKageNight() },
    ];
  },
  goalsArena() {
    const st = this.st, f = st.flags; if (!f.invited) return []; const L = ofArea('arena'), n = L.filter((k) => f['met_' + k]).length, w = L.filter((k) => st.wins[k]).length, r = st.arena && st.arena.run;
    const o = [['あきちの ききゅうで ぶとうじまへ いく', !!f.arenaIn]]; if (!f.arenaIn) return o;
    o.push(['バリーおじさんに、たいかいの もうしこみを する', !!(f.champ || f.arenaEntry)], [f.champ || !r ? 'ぶとうたいかいで ゆうしょう する' : `ぶとうたいかいで ゆうしょう する（つぎは ${ROUND[r.round]}）`, !!f.champ], [`しまの どうぶつ みんなに あう（${n}/${L.length}）`, n === L.length], [`しまの みんなに けんかで かつ（${w}/${L.length}）`, w === L.length], ['トラししょうの けいこを 5かい うける', (st.dojo || 0) >= 5], ['しま いっしゅう レースで ゴールする', !!f.a_raceWin], ['たきの ぎょうを やりとげる', !!f.a_takiDone], ['いわの すきまの ひみつを みつける', !!f.a_sukima]);
    if (f.champ) o.push([`チャンピオンの ざを 3かい まもる（${Math.min(3, (st.arenaWins || 1) - 1)}/3）`, (st.arenaWins || 0) >= 4]); return o;
  },
  // たきの みずの すじ（ながれる えがら）
  makeFall() { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#9fe0f6'; x.fillRect(0, 0, 128, 256); for (let i = 0; i < 90; i++) { const w = 1 + Math.random() * 4, h = 30 + Math.random() * 110, X = Math.random() * 128, Y = Math.random() * 256; x.fillStyle = `rgba(${Math.random() < 0.7 ? '255,255,255' : '90,180,220'},${0.25 + Math.random() * 0.5})`; for (const o of [0, -256]) x.fillRect(X, Y + o, w, h); } const t = (this.fallT = new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.5), new THREE.MeshLambertMaterial({ map: t })); m.position.set(32.5, 2.78, -27.76); this.g.town.arena.group.add(m); },
  arenaUpdate(dt) { if (!this.fallT) this.makeFall(); this.fallT.offset.y = (this.fallT.offset.y + dt * 0.9) % 1; if (this.statue && this.statue.group.visible !== this.g.player.pos.z < 480) this.statue.group.visible = true; void dt; },

  // ================= トーナメント =================
  makeBracket() {
    const st = this.st, w = st.arenaWins || 0, all = ofArea('arena').slice(); let foes;
    if (!w) foes = ['hamuzo', 'kamekichi', 'pochi', 'haku'];
    else { const fin = pick(['haku', 'leo', 'tora', 'kage']), mid = all.filter((k) => k !== fin).sort(() => Math.random() - 0.5).slice(0, 3).sort((a, b) => NEW[a].lv - NEW[b].lv); foes = [...mid, fin]; }
    const rest = all.filter((k) => !foes.includes(k)).sort(() => Math.random() - 0.5), s = ['me', foes[0], foes[1], rest.pop(), foes[2], rest.pop(), rest.pop(), rest.pop(), foes[3]]; while (s.length < 16) s.push(rest.pop());
    const rows = [s]; let cur = s; for (let r = 0; r < 4; r++) { const nx = []; for (let i = 0; i < cur.length; i += 2) { const [a, b] = [cur[i], cur[i + 1]], must = foes.slice(r).find((k) => k === a || k === b); nx.push(a === 'me' ? 'me' : must || (Math.random() < NEW[a].lv ** 3 / (NEW[a].lv ** 3 + NEW[b].lv ** 3) ? a : b)); } rows.push(nx); cur = nx; }
    return { round: 0, foes, rows, second: false };
  },
  // ひょうを みせる。r：いまの だんかい
  showBracket(run, r, title) {
    const g = this.g, st = this.st, ui = g.ui, root = el('div', 'bracket card'); root.appendChild(el('h3', '', title || 'トーナメントひょう')); const t = el('div', 'bk'); root.appendChild(t);
    for (let c = 0; c <= 4; c++) { const col = el('div', 'bk-c'); t.appendChild(col); run.rows[c].forEach((id, i) => { const shown = c <= r, d = el('span', 'bk-n' + (id === 'me' && shown ? ' me' : '') + (shown && c < r && run.rows[c + 1][i >> 1] !== id ? ' out' : ''), shown ? nameOf(st, id) : c === 4 ? '♛' : '？'); col.appendChild(d); }); }
    const b = el('button', 'btn main', 'とじる'); root.appendChild(b); document.getElementById('hud').parentNode.appendChild(root); g.audio.ui('open');
    return new Promise((res) => { const end = () => { root.remove(); if (ui.menu && ui.menu.over === ov) ui.menu = null; res(); }, ov = { close: () => { root.remove(); res(); }, input: (k) => { if (k.ok || k.act) end(); } }; ui.menu = { tabs: [], i: 0, btns: [], focus: -1, over: ov }; b.addEventListener('click', end); });
  },
  async evBoard() { const r = this.st.arena && this.st.arena.run; if (!r) { await this.say('', 'トーナメントの ひょうが はられて いる。\nまだ、なまえの らんは まっしろだ。'); return; } await this.showBracket(r, r.round); },

  async evDesk(c) {
    const g = this.g, st = this.st, f = st.flags; st.arena = st.arena || {}; const r = st.arena.run;
    const v = await this.ask('バリーおじさん', [r ? { label: `しあいに いく（${ROUND[r.round]}）`, sub: `あいては ${NEW[r.foes[r.round]].name}`, value: 'go' } : { label: f.champ ? 'また たいかいに でる' : 'たいかいに もうしこむ', value: 'entry' }, { label: 'たいかいの きまりを きく', value: 'rule' }, { label: 'はなす・けんかを うる', value: 'menu' }, { label: 'はなれる', value: null }]);
    if (v === 'menu' || !v) return v || true;
    if (v === 'rule') { await this.say('バリー', 'しゅつじょうは 16ぴき。4かい かてば ゆうしょうじゃ。\nしあいの あいだは、なんどでも やすんで よい。'); await this.say('バリー', 'まけても いちどだけ「はいしゃ ふっかつせん」に でられる。\nあきらめるのは まだ はやいぞ。'); await this.say('バリー', 'からだを オーラで つつんで いる ものだけが、リングに あがれる。\nそれが むかしからの きまりじゃ。'); return true; }
    if (!this.hasAura()) { await this.say('バリー', 'おや、オーラが きえて おるのう。\nリングに あがるには、オーラを まとって おいで。'); g.ui.toast('メニューの「じぶん」で オーラを オンに しよう'); return true; }
    if (v === 'entry') {
      if (st.daily.a_entry) { await this.say('バリー', 'きょうの たいかいは おわったよ。\nまた あした おいで。'); return true; }
      await this.say('バリー', f.champ ? 'チャンピオンの おでましじゃ！\nみんな、きみを たおそうと もえて おるぞ。' : 'よし、もうしこみを うけつけた。\nせいせい どうどう、たのしんで おいで。'); st.arena.run = this.makeBracket(); f.arenaEntry = f.arenaEntry || st.day; st.daily.a_entry = 1;
      if (!f.a_open) { f.a_open = 1; await this.evOpening(); } await this.showBracket(st.arena.run, 0, 'くみあわせが きまった！'); g.ui.toast('じゅんびが できたら、バリーおじさんに こえを かけよう', 'good'); return true;
    }
    await this.evMatch(); return true;
  },
  crowd(skip = []) { const L = ofArea('arena').filter((k) => !skip.includes(k)); L.forEach((k, i) => { const n = (i / (L.length - 1)) * 2 - 1, row = i % 2, x = n * 8.6, z = -22 - row * 1.5; if (NEW[k].scale > 1.4) this.pose(k, 11.4 + 1.3, 0.84, -8, -1.57); else this.pose(k, x, 0.42 * (row + 1), z, 0, i % 3 ? 'sit' : 'stand', this.at(0, 0.8, -10)); }); },
  async evOpening() {
    const g = this.g; await g.ui.fade(true, 'かいかいしき'); this.crowd(); const pl = g.player, p = this.at(0, 0.62, -9); pl.m.place(p.x, p.y, p.z, 0); g.ui.hud(false); this.cam([0, 5.5, 6], [0, 1.2, -16], { snap: true, fov: 60 }); await g.wait(0.2); this.cam([0, 2.4, -2], [0, 1, -12], { rate: 0.4, fov: 58 }); await g.ui.fade(false);
    for (let i = 0; i < 6; i++) g.audio.tone(90, 0.3, { to: 50, vol: 0.2, at: i * 0.22 }); g.live.burst(1000 - 14, 20, 372, 0.05, 0.5); g.live.burst(1000 + 14, 22, 372, 0.6, 0.5); await this.say('ピースケ', 'ピピーッ！ おまたせ しました！\nにゃんこワン ぶとうたいかい、かいまくだーっ！'); await this.say('', 'ワンワン！ ニャーニャー！ ブヒー！ チュー！\nしまじゅうの こえが、リングを ゆらす。'); await this.say('ピースケ', `そして こんかい はじめての さんか！\nむらさきの オーラの ねこ、${this.st.name}ーっ！`); g.player.cat.play('meow', 0.6); g.audio.meow(1, 1, 0.2); await g.wait(0.7);
    await g.ui.fade(true); this.free(); const q = this.P().aDesk; this.bring(q.x - 0.6, q.y, q.z, 1.4); this.camOff(); g.ui.hud(true); await g.ui.fade(false);
  },
  async evMatch() {
    const g = this.g, st = this.st, f = st.flags, run = st.arena.run, r = run.round, id = run.foes[r], w = st.arenaWins || 0, first = !w, nm = NEW[id].name;
    st.hp = this.maxHp(); g.npcs.need('arena'); await g.ui.fade(true, `${ROUND[r]}`); const cheer = ofArea('arena').filter((k) => k !== id && this.hearts(k) >= 1).map((k) => NEW[k].name); if (st.follower && g.npcs.cats[st.follower]) cheer.push(g.npcs.cats[st.follower].name); if (st.daily.a_cheer) cheer.push('かんきゃくせき');
    this.crowd([id]); const c = this.pose(id, 0.6, 0.62, -10, -1.57, 'stand'), pl = g.player; pl.m.place(ME[0], ME[1], ME[2], 1.57); g.ui.hud(false); this.cam([0, 1.5, -4.6], [0, 0.95, -11], { snap: true, fov: 52 }); await g.wait(0.2); await g.ui.fade(false); g.ui.cutin(ROUND[r]);
    await this.say('ピースケ', pick([`${ROUND[r]}！ ${st.name} たい ${nm}ーっ！`, `さあ はじまります ${ROUND[r]}！\nにらみあうのは ${st.name}と ${nm}！`])); this.cam([-0.1, 1.05, -8.4], [0.75, 0.85, -10], { fov: 42 });
    const say = { hamuzo: 'チュッ！ ちいさいからって てかげんしたら ゆるさないからね！', kamekichi: '…………よろしく…… たのむ……。\n…………もう はじまっとる？', pochi: 'ワン！ まってたぜ！ ねこと いぬの たいけつだ！\nぜんりょくで こい！', haku: 'きみの オーラ、ここまで とどいて いたよ。\n……かぜに なる かくごは いいかい？' }[id] || NEW[id].talk(f)[0]; g.audio.meow(c.def.voice, 0.8, 0.2); await this.say(nm, say);
    if (NEW[id].aura) { const a = NEW[id].aura; g.setAura(c, { deep: a[0], mid: a[1], light: a[2] }); g.rig.shake = 0.05; await g.wait(0.6); await this.say('', `${nm}の からだから、ひかりの オーラが ふきあがった！`); }
    g.ui.hud(true); const lv = Math.min(50, NEW[id].lv + w * 3 + (first ? 0 : Math.max(0, r - 1)));
    const half = r === 3 ? (id === 'haku' ? { title: 'かぜの ほんき', text: 'ハクりゅうの からだが、ふわりと うかんだ！\nかぜが うずを まいて いる！', move: 'tenku' } : { title: 'さいごの いじ', text: `${nm}の めの いろが かわった！\nまだまだ おわらない！`, move: 'comet' }) : null;
    const res = await this.fight(c, { lv, canRun: false, stage: ME, at: FOE, cheer: cheer.slice(0, 5), half, intro: `${ROUND[r]}　たい ${nm}！` });
    if (res === 'win') { run.round++; await this.say(nm, NEW[id].win); this.addRel(id, 8); if (run.round >= 4) { await this.evChamp(c, run); return; } await g.ui.fade(true); this.free(); const q = this.P().aDesk; this.bring(q.x - 0.6, q.y, q.z, 1.4); this.camOff(); await g.ui.fade(false); g.audio.chime('quest'); await this.showBracket(run, run.round, `${ROUND[r]} とっぱ！`); if (first) await this.evBetween(run.round); g.ui.toast(`つぎは ${ROUND[run.round]}！ バリーおじさんに こえを かけよう`, 'good'); return; }
    await this.say(nm, NEW[id].lose); await g.ui.fade(true); this.free(); const q = this.P().aDesk; this.bring(q.x - 0.6, q.y, q.z, 1.4); this.camOff(); await g.ui.fade(false);
    if (!run.second) { const v = await this.ask('バリー「はいしゃ ふっかつせんが のこって おるぞ。でるかね？」', [{ label: 'もういちど たたかう', sub: 'かてば、おなじ しあいを やりなおせる', value: 1 }, { label: 'きょうは あきらめる', value: 0 }]); if (v) { run.second = true; if (await this.evRevive(id)) { g.ui.toast('ふっかつ！ もういちど ちょうせん できる', 'love'); return; } } }
    st.arena.run = null; await this.say('バリー', 'まけた くやしさは、つよさの たねじゃ。\nどうじょうで きたえて、また あした おいで。'); this.xp(20 + r * 15);
  },
  async evRevive(skip) {
    const g = this.g, st = this.st, L = ['hamuzo', 'usami', 'nyoro', 'hario', 'tonkichi'].filter((k) => k !== skip), id = pick(L); st.hp = this.maxHp(); await g.ui.fade(true, 'はいしゃ ふっかつせん'); this.crowd([id]); const c = this.pose(id, 0.6, 0.62, -10, -1.57, 'stand'); g.player.m.place(ME[0], ME[1], ME[2], 1.57); this.cam([0, 1.5, -4.6], [0, 0.95, -11], { snap: true, fov: 52 }); await g.wait(0.2); await g.ui.fade(false);
    await this.say(NEW[id].name, 'まけた どうし、うらみっこ なしだよ！'); const r = await this.fight(c, { lv: Math.max(18, Math.min(NEW[id].lv, st.lv - 2)), canRun: false, stage: ME, at: FOE, intro: 'はいしゃ ふっかつせん！' }); await this.say(NEW[id].name, NEW[id][r === 'win' ? 'win' : 'lose']); await g.ui.fade(true); this.free(); const q = this.P().aDesk; this.bring(q.x - 0.6, q.y, q.z, 1.4); this.camOff(); await g.ui.fade(false); return r === 'win';
  },
  // はじめての たいかいの、しあいと しあいの あいだ
  async evBetween(n) {
    if (n === 1) { await this.say('ハムぞう', 'チュッ…… ボクの ぶんまで かってよね。\nこれ、ひまわりの たね。とって おきの 1つぶだよ。'); this.give('teaser', 1); await this.say('', 'ふと、やねの うえに くろい かげが みえた。\n……しのびの ねこが、こっちを みて うなずいた。'); } else if (n === 2) { await this.say('ポチまる', 'ワン！ カメきちじいさんを やぶったか！\nおれも かちあがった。つぎは おれと おまえだ！'); await this.say('ポチまる', 'しあいの まえは てき。おわったら ともだち。\nそれが いぬの ながれだ！'); } else { await this.say('ポチまる', 'けっしょうの ハクりゅうは つよいぞ。\n5ねんかん、だれにも まけて ない。'); await this.say('ポチまる', 'おれ、かんきゃくせきで いちばん おおきな こえで ほえるからな！\n……まけんなよ！'); this.addRel('pochi', 20); }
  },
  async evChamp(c, run) {
    const g = this.g, st = this.st, f = st.flags, first = !f.champ; st.arena.run = null; st.arenaWins = (st.arenaWins || 0) + 1; await g.ui.fade(true); this.crowd([c.id]); const pl = g.player; pl.m.place(ME[0], ME[1], ME[2], 0.6); this.pose(c.id, 0.8, 0.62, -10.2, -0.9, 'sit'); g.ui.hud(false); this.cam([0.2, 1.7, -4.8], [0, 1.1, -12], { snap: true, fov: 54 }); await g.wait(0.2); await g.ui.fade(false);
    for (let i = 0; i < 5; i++) g.timers.push({ t: i * 0.7, fn: () => g.live.burst(1000 + rand(-22, 22), rand(18, 28), 368, Math.random(), 0.6) }); g.audio.chime('win'); g.ui.cutin('ゆうしょう！'); await g.wait(1.4); await this.say('ピースケ', `きまったーっ！！\nゆうしょうは ${st.name}ーっ！！`); await this.showBracket(run, 4, 'ゆうしょう！');
    if (!first) { await this.say('バリー', `みごとじゃ。これで ${st.arenaWins}かいめの ゆうしょう じゃな。`); this.xp(150); this.give('matatabi', 2); this.give('fish', 2); if (st.arenaWins === 3) g.ui.toast('むらさきの マントを もらった！', 'love'); await g.ui.fade(true); this.free(); const q = this.P().aGate; this.bring(q.x, q.y, q.z + 2, Math.PI); this.camOff(); g.ui.hud(true); await g.ui.fade(false); return; }
    f.champ = st.day; st.wear = Object.assign({}, st.wear, { belt: true }); if (!st.wear.cape) st.wear.cape = 'blue'; await this.say('バリー', 'チャンピオンベルトと、そらいろの マントじゃ。\nうけとって おくれ。'); pl.pose = 'sit'; await g.wait(0.8);
    await this.say('ハクりゅう', '……5ねん、まっていた。\nわたしを こえて いく ねこを。'); await this.say('ハクりゅう', `${st.name}。きみに「そらとびの じゅつ」を さずけよう。`); await this.say('ハクりゅう', 'からだの ちからを ぬいて。\nじめんを わすれて、かぜの こえを きくんだ。'); g.setAura(pl, { deep: '#1a70d8', mid: '#58c0ff', light: '#e0f8ff' });
    g.audio.noise(2.2, { type: 'bandpass', f: 300, to: 1500, q: 0.7, vol: 0.12 }); await g.tween(2.2, (t) => { pl.yOff = 0.7 * t * (2 - t); }); await this.say('', 'ふわり。\nあしが、じめんから はなれた……！'); f.fly = st.day; g.ui.cutin('そらとびの じゅつ'); g.audio.chime('love'); await g.wait(1.2); await g.tween(1, (t) => { pl.yOff = 0.7 * (1 - t); }); pl.yOff = 0; g.setAura(null);
    await this.say('ハクりゅう', 'ジャンプして、くうちゅうで もういちど ジャンプ。\nそれで きみは かぜに なれる。'); await this.say('ハクりゅう', 'たかく、もっと たかく とべば……\nくもの うえで、きみを まっている ものが いる。'); await this.say('', `${st.name}は「そらとびの じゅつ」と、\nひっさつわざ「${MOVES.tenku.name}」を おぼえた！`);
    await g.ui.fade(true); this.xp(200); await this.finale('champ', ['ちいさな まちの ちいさな ねこが、\nせかいの つよい どうぶつたちの てっぺんに たった。', 'いぬも、うさぎも、カメも、とりも。\nたたかった あとは、みんな ともだち。', 'そして ねこは、そらを とぶ。\nまだ みた ことの ない ところへ。']);
    this.free(); this.statueSet(); pl.pose = 'stand'; const q = this.P().aGate; this.bring(q.x, q.y, q.z + 2, Math.PI); this.camOff(); g.ui.hud(true); await g.ui.fade(false); g.ui.toast('くうちゅうで もういちど ジャンプ すると そらを とべる！', 'love'); g.ui.toast('ひろばの ぞうが、きみの すがたに なった！', 'good');
  },

  // ================= どうじょう =================
  async evDojo(c) {
    const g = this.g, st = this.st, f = st.flags, n = st.dojo || 0;
    const v = await this.ask(`トラししょう　けいこ ${n}かい`, [{ label: st.daily.a_dojo >= 3 ? 'けいこを つける（きょうは おしまい）' : 'けいこを つけて もらう', sub: 'けんかより おおく けいけんが もらえる', value: 'do', disabled: st.daily.a_dojo >= 3 }, { label: 'はなす・けんかを うる', value: 'menu' }, { label: 'はなれる', value: null }]); if (v !== 'do') return v || true;
    st.daily.a_dojo = (st.daily.a_dojo || 0) + 1; const k = (n + st.daily.a_dojo) % 3; let s;
    if (k === 0) { await this.say('トラししょう', 'まずは まあい！ あいてとの きょりを つかめ！'); s = await this.timing('まあいの けいこ', { n: 5, w: 0.17, speed: 1.25 }); } else if (k === 1) { await this.say('トラししょう', 'つぎは かた！ わしの うごきを まねて みよ！'); const len = Math.min(8, 4 + Math.floor(n / 2)); s = ((await this.memory('かたの けいこ', { len })) / len) * 5; } else { await this.say('トラししょう', 'さいごは こんじょう！ うって うって うちまくれ！'); s = (await this.mash('こんじょうの けいこ', { need: 26, time: 5.5 })) ? 5 : 2; }
    st.dojo = n + 1; g.player.cat.play('swipe', 0.4); await this.say('トラししょう', s >= 5 ? 'みごと！ いうこと なしだ！' : s >= 3 ? 'うむ、なかなか よい。' : 'まだまだ！ だが、にげなかったのは えらい。'); this.xp(Math.round(20 + s * 12 + st.lv)); this.addRel('tora', 4);
    if (st.dojo === 5) { await this.say('トラししょう', 'おまえには、もう おしえる ことが すくない。\nこれを もって いけ。'); this.give('matatabi', 2); g.ui.toast('トラししょうの でしと みとめられた！', 'love'); this.xp(80); f.dojoDone = st.day; } void c; return true;
  },

  // ================= ちいさな できごと =================
  async evDango() { await this.say('ウサミ', 'ぴょん！ さんしょく だんご、おまちどう！'); this.feed(40, 1); await this.say('', 'もちもち、あまい。\nほっぺが おちそうだ。'); if (this.st.flags.a_dango) return; this.st.flags.a_dango = 1; await this.say('ウサミ', 'いい たべっぷり！\nわたしと レースする ときは まけないからね！'); this.addRel('usami', 10); },
  async evImo() { await this.say('トンきち', 'ブヒッ、いい ところに きた！ ひが きえそうなんだ。\nふーふー して くれ！'); const r = await this.mash('ふーふーして ひを おこせ！', { need: 22, time: 5, btn: 'ふーっ！' }); if (r) { await this.say('トンきち', 'おおっ！ いい ひだ！ ほら、やきたてを くいな！'); this.feed(50, 1); this.xp(25); this.addRel('tonkichi', 8); } else { await this.say('トンきち', 'ブヒ…… なまやけだが、くうか？'); this.feed(20, 0.3); this.xp(8); } },
  async evTane() { await this.say('ハムぞう', 'チュッ！ まわしぐるま、やってみる？\nボクの きろくは 1ぷんかんに 200かい！'); const r = await this.mash('まわしぐるまを まわせ！', { need: 30, time: 6, btn: 'はしる！' }); await this.say('ハムぞう', r ? 'は、はやい！ くるまから けむりが でてる！' : 'チュチュ！ まだまだ だね。まわって ごらん、まいにち！'); this.xp(r ? 30 : 10); this.addRel('hamuzo', r ? 8 : 3); },
  async evCheer() { await this.say('', 'おうえんの ふりつけを おぼえよう！'); const r = await this.memory('おうえんの ふりつけ', { len: 5 }); this.st.daily.a_cheer = r >= 5 ? 1 : 0; await this.say('', r >= 5 ? 'かんぺき！ まわりの みんなも いっしょに おどりだした。\nきょうの しあいは、おうえんが いっぱい きこえそう！' : 'ちょっと まちがえたけど、たのしかった！'); this.xp(r * 6); },
  async evWara() { const r = await this.timing('わらの まとを うて！', { n: 5, w: 0.15, speed: 1.4, btn: 'パンチ！' }); this.g.player.cat.play('swipe', 0.4); await this.say('', r >= 5 ? 'スパーン！ わらの まとが、まっぷたつに なった！' : r >= 3 ? 'バシッ！ いい おとが どうじょうに ひびいた。' : 'スカッ。……わらに わらわれた きがする。'); this.xp(10 + r * 8); },
  async evTaki() {
    const f = this.st.flags, g = this.g; g.player.pose = 'sit'; await this.say('', 'ドドドド……。\nつめたい みずが、せなかを たたく。'); const r = await this.timing('こころを しずめろ……', { n: 4, w: 0.11, speed: 0.75, btn: 'むん！', help: 'いちばん しずかな ところで おす' }); g.player.pose = 'stand';
    if (r >= 3) { await this.say('', 'みずの おとが きえた。\nかぜの こえが、すこしだけ きこえた きがする。'); this.st.hp = this.maxHp(); this.xp(50); if (!f.a_takiDone) { f.a_takiDone = 1; await this.say('ハクりゅう', f.champ ? '……いい しゅうちゅうだ。\nきみの かぜは、まえより もっと すんで いる。' : '……いい しゅうちゅうだ。\nけっしょうで あえるのを、たのしみに している。'); this.addRel('haku', 10); } } else { await this.say('', 'つめたい！ つめたすぎる！\nブルブルブルッと みずを とばした。'); this.xp(15); }
  },
  async evKintore() { await this.say('ハリオ', 'きんトレ、いっしょに やる？\nまるたを 10ぽんぶんの ちからで おすんだ。'); const r = await this.mash('まるたを おせ！', { need: 24, time: 5, btn: 'ふんぬ！' }); await this.say('ハリオ', r ? 'す、すごい！ まるたが うごいた！' : 'さいしょは みんな そうだよ。まいにち やろう。'); this.xp(r ? 35 : 12); this.addRel('hario', r ? 8 : 4); },
  async evRace() {
    await this.say('ニョロ', 'シシシ、しま いっしゅう レース！\nひかる わっかを ぜんぶ くぐって、60びょうで ゴールだよ！'); const v = await this.ask('レースに でる？', [{ label: 'はしる！', sub: '「はしる」を オンに しておこう', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return;
    this.startCourse({ name: 'しま いっしゅう レース', r: 1.5, time: 60, pts: [[-21, 0.02, -10], [-38, 0.02, 2], [-36, 0.02, 20], [-20, 0.02, 24], [-9, 0.02, 32], [9, 0.02, 32], [22, 0.02, 20], [38, 0.02, 12], [40, 0.02, -4], [21.5, 0.02, -8], [21, 0.02, 2], [6, 0.02, 8]],
      win: async (t) => { const st = this.st, f = st.flags; st.daily.a_race = 1; const best = !st.raceBest || t < st.raceBest; if (best) st.raceBest = +t.toFixed(1); await this.say('ニョロ', `ゴール！ ${t.toFixed(1)}びょう！${best ? '\nしんきろくだよ！ シシシ！' : ''}`); this.xp(best ? 60 : 35); if (!f.a_raceWin) { f.a_raceWin = 1; this.give('fish', 2); } this.addRel('nyoro', 6); }, lose: async () => { await this.say('ニョロ', 'シシシ、じかんぎれ〜！ また ちょうせん してね。'); this.xp(8); } });
  },
  async evSukima() { const f = this.st.flags; await this.say('', 'いわの すきまに、あたまを つっこんで みた。\nひげが とおるから、からだも とおる はず……'); await this.say('', 'おくには、ふるい トロフィーが ころがって いた。\n「だい1かい ゆうしょう　ねこの ミケ」……？'); await this.say('', 'トロフィーの なかに、またたびが はいって いた！'); f.a_sukima = 1; this.give('matatabi', 2); this.xp(40); },
  async evKageNight() { await this.say('', 'まっくらな みちの むこうで、なにかが うごいた。'); const r = await this.timing('かげを とらえろ！', { n: 3, w: 0.12, speed: 1.7, btn: 'そこだ！' }); if (r >= 2) { await this.say('カゲまる', '……みやぶられたか。おぬし、しのびの さいのうが ある。'); await this.say('カゲまる', 'ほうびの こしあんで ござる。'); this.feed(25, 0.5); this.xp(45); this.addRel('kage', 10); } else { await this.say('カゲまる', 'ざんぞう で ござる。\n……うしろで ござるよ。'); this.xp(12); this.addRel('kage', 3); } this.st.flags.met_kage = 1; this.st.daily.a_kage = 1; },
  async evStatue() { const f = this.st.flags; await this.say('', f.champ ? `きんいろに かがやく、${this.st.name}の ぞう。\n「てんかいち にゃんこ」と ほって ある。` : 'きんいろの ねこの ぞう。\n「つよき もの、ここに たつ」と ほって ある。'); if (f.champ && !this.st.daily.a_statue) { this.st.daily.a_statue = 1; await this.say('', 'あしもとに、ファンからの おさかなが おいて あった！'); this.give('fish', 1); } },
};
void THREE;
