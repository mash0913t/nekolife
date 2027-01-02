// くもの うえの くに：そらとびの じゅつで まちの ずっと うえまで とぶと つく。ほしの かけら・にじの はし・かみなりねこの ゴロ
// Story の なかみに まぜて つかう（this は Story）
import * as THREE from './three.js';
import { STARS, RINGS } from './cloud.js';
import { rgb } from './geom.js';
import { pick } from './util.js';
import { ofArea } from './cast2.js';

const nStar = (st) => Object.keys((st.sky && st.sky.stars) || {}).length;
// にじの はし：(0, 0.1, 11) → (0, 8, -32)
const BR = { z0: 11, z1: -32, y0: 0.05, y1: 8.02 };

export const SkyLand = {
  cloudSet(a) {
    if (a !== 'cloud') { if (this.starG) this.starG.visible = false; return; } const g = this.g, st = this.st, o = this.origin; st.sky = st.sky || { stars: {} };
    if (!this.starG) { this.starG = new THREE.Group(); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.14 : 0.32, q = (i / 10) * Math.PI * 2 + Math.PI / 2; sh[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }); ge.translate(0, 0, -0.05); const m = new THREE.MeshBasicMaterial({ color: '#ffe850', toneMapped: false }); STARS.forEach(([x, y, z]) => { const s = new THREE.Mesh(ge, m); s.position.set(o.x + x, y + 0.45, o.z + z); this.starG.add(s); }); g.scene.add(this.starG); }
    this.starG.visible = true; this.starG.children.forEach((m, i) => { m.visible = !st.sky.stars[i]; }); if (st.flags.skyBridge) this.buildBridge(); else this.dropBridge();
  },
  buildBridge() {
    if (this.bridge) return; const g = this.g; delete g.map.shots.cloud; const col = g.player.m.col, o = this.origin, n = 60, C = ['#ff5a6a', '#ffa040', '#ffe050', '#6ad86a', '#4ab0ff', '#8a70f0'], pos = [], c = [], idx = [], W = 3.2, y = (t) => BR.y0 + (BR.y1 - BR.y0) * t + Math.sin(t * Math.PI) * 2.2;
    for (let k = 0; k < 6; k++) { const q = rgb(C[k]), x0 = -W / 2 + (k * W) / 6, x1 = x0 + W / 6; for (let i = 0; i <= n; i++) { const t = i / n, z = BR.z0 + (BR.z1 - BR.z0) * t; for (const x of [x0, x1]) { pos.push(x, y(t) + 0.01, z); c.push(...q); } if (i < n) { const b = pos.length / 3 - 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); ge.setIndex(idx); this.bridge = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.82, side: THREE.DoubleSide, toneMapped: false })); g.town.cloud.group.add(this.bridge); this.bridgeC = [];
    for (let i = 0; i < 20; i++) { const t0 = i / 20, t1 = (i + 1) / 20, za = BR.z0 + (BR.z1 - BR.z0) * t1, zb = BR.z0 + (BR.z1 - BR.z0) * t0, h0 = y(t1), h1 = y(t0); this.bridgeC.push(col.add({ x0: o.x - W / 2, x1: o.x + W / 2, z0: o.z + za, z1: o.z + zb, y0: Math.min(h0, h1) - 0.15, y1: Math.max(h0, h1), ramp: { axis: 'z', h0, h1, th: 0.15 }, tag: null, soft: false, nocam: true })); }
  },
  // さいしょから やりなおした ときは、まえの はしを けす
  dropBridge() {
    const b = this.bridge, g = this.g; if (!b) return; this.bridge = null; delete g.map.shots.cloud; b.removeFromParent(); b.geometry.dispose(); b.material.dispose(); for (const c of this.bridgeC) g.player.m.col.drop(c);
  },

  // ---- いきかた ----
  async evCloudGo() {
    const g = this.g, st = this.st, f = st.flags, first = !f.cloudIn, pl = g.player; await g.ui.fade(true, first ? 'くもの なかへ……' : ''); let fo = st.follower; if (fo) { const c = g.npcs.cats[fo]; if (c && !c.cat.group.visible) fo = null; } pl.stopFly(); g.input.virt.down.delete('jump'); this.setArea('cloud'); this.zone = ''; this.zoneT = 0; this.schedule(true); const P = this.P().cArrive; this.bring(P.x, P.y, P.z, P.yaw); this.safe = [P.x, P.y, P.z]; await g.wait(0.2);
    if (!first) { await g.ui.fade(false); g.ui.toast('くもの うえの くにに ついた', 'good'); return; } f.cloudIn = st.day;
    await this.arriveScene([16, 9, 40], [0, 2, 10], [10, 13, 32], [0, 7, -24], [['', 'くもを つきぬけた その さきに。'], ['', 'ふわふわの しまが、いくつも うかんで いた。\nそらの うえに、くにが あったんだ！']]); this.xp(60); g.ui.toast('くもから おちても、くもが うけとめて くれる', 'good');
  },
  async evTaxi() {
    const g = this.g, st = this.st, v = await this.ask('くもの タクシーに のる？', [{ label: 'ねこのまちへ おりる', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return; let f0 = st.follower; if (f0 && g.npcs.cats[f0].def.area === 'cloud') { await this.say(g.npcs.cats[f0].name, 'したの せかいは ちょっと こわいから、ここで まってるね。'); g.npcs.cats[f0].follow(false); st.follower = f0 = null; }
    await g.ui.fade(true, 'ふわり、ふわり……'); this.setArea('town'); g.addHours(0.5); this.zone = ''; this.zoneT = 0; this.schedule(true); this.bring(15.4, 0.02, 33.4, Math.PI); this.safe = [15.4, 0.02, 33.4]; await g.wait(0.3); await g.ui.fade(false); g.ui.toast('ねこのまちに もどって きた', 'good');
  },
  async evCatch() { const g = this.g, P = this.P().cArrive, s = this.safe || [P.x, P.y, P.z]; await g.ui.fade(true, 'ぽふん。'); g.player.stopFly(); this.bring(s[0], s[1], s[2], g.player.m.yaw); await g.wait(0.2); await g.ui.fade(false); g.ui.toast(pick(['ちいさな くもが うけとめて くれた', 'くもが「あぶないよぉ」と いった きが した']), 'good'); },

  cloudUpdate(dt) {
    const g = this.g, st = this.st, f = st.flags, pl = g.player, m = pl.m, p = pl.pos, o = this.origin; if (p.y < -16) { this.run(() => this.evCatch()); return; } if (this.oni) this.oniTick(dt);
    if (m.grounded && m.sup && m.sup.tag === 'boing' && !pl.fly) { m.vy = 11.5; m.grounded = false; m.coyote = 0; m.jumped = false; g.audio.tone(260, 0.3, { to: 780, vol: 0.12 }); this.boing = (this.boing || 0) + 1; if (this.boing === 3 && !st.daily.c_boing) { st.daily.c_boing = 1; g.ui.toast('3かい つづけて ぽよーん！', 'love'); this.xp(30); f.c_boing = 1; } } else if (m.grounded) this.boing = 0;
    this.starG.children.forEach((s, i) => { if (!s.visible) return; s.rotation.y += 0.03; const q = STARS[i]; if (Math.hypot(p.x - o.x - q[0], p.z - o.z - q[2], (p.y - q[1]) * 0.8) < 0.95) { s.visible = false; st.sky.stars[i] = 1; const n = nStar(st); g.audio.chime('spot'); g.ui.toast(`ほしの かけら（${n}/7）`, 'love'); this.xp(20); if (n === 7) this.run(() => this.evBridge(), true); } });
  },
  async evBridge() {
    const g = this.g, f = this.st.flags, pl = g.player; await this.say('', '7つの ほしの かけらが、ふわりと うかびあがった！'); await g.ui.fade(true); pl.stopFly(); const P = this.P().cBridge; this.bring(P.x, P.y, P.z + 1.4, Math.PI); g.ui.hud(false); this.cam([11, 6, 22], [0, 4, -8], { snap: true, fov: 60 }); await g.wait(0.2); await g.ui.fade(false); g.audio.chime('love'); this.buildBridge(); const M = this.bridge; M.material.opacity = 0; await g.tween(2.4, (t) => { M.material.opacity = 0.82 * t; }); await this.say('', 'にじの はしが、かみなりの しろまで つながった！'); f.skyBridge = this.st.day; this.camOff(); g.ui.hud(true); this.xp(50); if (f.met_mofu) await this.say('モフ', 'わぁ〜、はしが なおったぁ！\nゴロさま、よろこぶかなぁ。');
  },

  objsCloud() {
    const g = this.g, st = this.st; if (g.away !== 'cloud') return []; const P = this.P(), A = { area: 'cloud' }, D = (...a) => this.day1(...a), o = [
      { p: P.cTaxi, r: 2, dy: 1, label: 'くもの タクシーで まちへ おりる', show: () => !this.course, fn: () => this.evTaxi() }, { p: P.cNap, r: 1.2, label: 'ももいろの くもで ねる', show: () => true, fn: () => this.sleep('ももいろの くも') },
      { p: this.at(10, 0, 15), r: 2, label: 'かぜの わっか レース', show: () => !this.course && !this.oni && !st.daily.c_ring, fn: () => this.evRings() }, { p: P.cBridge, r: 1.8, label: 'こわれた はしを しらべる', show: () => !st.flags.skyBridge, fn: () => this.say('', `にじの はしが、とちゅうで きえて いる。\n「ほしの かけら 7つ」と ほって ある。（いま ${nStar(st)}つ）`) } ];
    o.push(D('c_ike', P.cIke, 1.8, 'つきの いけで ほしを つる', this.evHoshiTsuri, A), D('c_hana', P.cHana, 2.2, 'にじいろの はなに みずを やる', this.evHana, A), D('c_niji', P.cNiji, 1.8, 'にじに さわって みる', this.evNiji, A), D('c_mite', P.cCastle, 2.4, 'かみなりの たいこを たたく', this.evGoroTaiko, { area: 'cloud', when: () => !!st.flags.skyPeace })); return o;
  },
  goalsCloud() {
    const st = this.st, f = st.flags; if (!f.cloudIn) return []; const C = ofArea('cloud'), n = C.filter((k) => f['met_' + k]).length;
    return [[`ほしの かけらを あつめる（${nStar(st)}/7）`, nStar(st) >= 7], ['にじの はしを なおす', !!f.skyBridge], ['かみなりねこの ゴロに かつ', !!f.skyPeace], [`くもの くにの ねこに あう（${n}/${C.length}）`, n === C.length], ['ももいろの くもで 3かい つづけて はねる', !!f.c_boing], ['かぜの わっかを ぜんぶ くぐる', !!f.c_ring], ['つきの いけで ほしを つる', !!f.c_hoshi], ['にじいろの はなを さかせる', (st.sky && st.sky.hana >= 3) || false], ...this.goalsWing()];
  },

  // ================= かみなりねこ ゴロ =================
  async evGoro(c) {
    const g = this.g, st = this.st, f = st.flags; if (f.skyPeace) return 'menu';
    if (!f.skyBridge) { await this.say('ゴロ', 'にじの はしは、むかし おれが ともだちに あう ための はしだった。\nこわれてから、だれも こない。……かえれ！'); await this.say('', 'ほしの かけらを 7つ あつめて、はしを なおそう。'); return true; }
    await this.say('ゴロ', 'にじの はしを…… なおしたのか。おまえが。'); await this.say('ゴロ', '……れいは いわん。おれは つよい やつと しか はなさん！\nうちおとされたくなければ、ちからを みせろ！'); const v = await this.ask('ゴロと たたかう？', [{ label: 'たたかう！', sub: `レベル ${c.def.lv}`, value: 1 }, { label: 'でなおす', value: 0 }]); if (!v) return true;
    st.hp = this.maxHp(); await g.ui.fade(true); const D = this.P().goroDuel, S = [D.x - 0.7, D.y + 0.02, D.z], E = [D.x + 0.7, D.y + 0.02, D.z]; g.player.m.place(...S, 1.57); this.pose('goro', 0.7, 8.02, -40, -1.57, 'stand'); this.cam([0, 9.5, -34.6], [0, 8.7, -41], { snap: true, fov: 52 }); await g.wait(0.2); await g.ui.fade(false); const a = c.def.aura; g.setAura(c, { deep: a[0], mid: a[1], light: a[2] }); g.audio.noise(1.4, { type: 'lowpass', f: 500, to: 90, vol: 0.3 }); g.rig.shake = 0.08; await this.say('', 'ピシャーン！ ゴロゴロゴロ……！\nゴロの からだが、きんいろに ひかった！');
    const r = await this.fight(c, { lv: c.def.lv, canRun: false, stage: S, at: E, cheer: ['mofu', 'puka', 'tsukiyo'].filter((k) => f['met_' + k]).map((k) => g.npcs.cats[k].name), intro: 'かみなりねこ ゴロとの たたかい！', half: { title: 'いかずちの たてがみ', text: 'ゴロの けが、ばちばちと さかだった！\nそらが まっくらに なった！', move: 'ikazuchi' } });
    if (r !== 'win') { await this.say('ゴロ', 'ゴロゴロ！ しびれたか！\n……また こい。まっている。'); await g.ui.fade(true); this.free(); const q = this.P().cCastle; this.bring(q.x, q.y, q.z, 0); this.camOff(); await g.ui.fade(false); return true; }
    await this.say('ゴロ', 'ゴロ……！ かみなりを うちおとすとは！'); await this.say('ゴロ', '……ほんとうは、さびしかったんだ。\nはしが こわれて、だれも こなくなって。おこってる ふりを してた。'); await this.say('', `${st.name}は、ばちばちの けに はなを くっつけた。\nちょっと しびれた。`); await this.say('ゴロ', 'ゴロゴロゴロ……。\nこれは かみなりじゃ ない。のどの おとだ。'); f.skyPeace = st.day; f.sp_goro = st.day; g.ui.cutin('かみなりおとし'); g.audio.chime('love'); await g.wait(1.1); await this.say('', 'ひっさつわざ「かみなりおとし」と、\nほしぞらの マントを てにいれた！'); this.addRel('goro', 50); this.addRel('mofu', 10); this.xp(250); st.wear = Object.assign({}, st.wear, { cape: 'star' });
    await g.ui.fade(true); await this.finale('cloud', ['くもの うえの くにに、ひさしぶりの わらいごえが ひびいた。', 'にじの はしは、もう こわれない。\nわたって くる ともだちが いるから。', 'したの まちに あめが ふる ひ。\nそれは、ゴロが ごきげんで のどを ならして いる ひ。']); this.free(); const q = this.P().cCastle; this.bring(q.x, q.y, q.z, 0); this.camOff(); await g.ui.fade(false); return true;
  },

  // ================= ちいさな できごと =================
  async evRings() {
    const v = await this.ask('かぜの わっか レースに でる？', [{ label: 'とぶ！', sub: 'ひかる わっかを 8つ、75びょう いないに', value: 1 }, { label: 'やめておく', value: 0 }]); if (!v) return; const st = this.st;
    this.startCourse({ name: 'かぜの わっか レース', air: true, r: 1.7, time: 75, color: '#58d0ff', pts: RINGS, win: async (t) => { st.daily.c_ring = 1; const best = !st.ringBest || t < st.ringBest; if (best) st.ringBest = +t.toFixed(1); await this.say(st.flags.met_puka ? 'プカ' : '？？？', `ぷかー！ ${t.toFixed(1)}びょう！${best ? '\nしんきろくだー！' : ''}`); this.xp(best ? 90 : 50); if (!st.flags.c_ring) { st.flags.c_ring = 1; this.give('matatabi', 1); } }, lose: async () => { await this.say('', 'かぜが やんで しまった。\nまた ちょうせん しよう。'); this.xp(10); } });
  },
  async evHoshiTsuri() { const g = this.g; await this.say('', 'いけの なかを、ちいさな ほしが およいで いる。'); const r = await this.timing('ほしが ひかった しゅんかんに！', { n: 4, w: 0.12, speed: 1.3, btn: 'すくう！' }); if (r >= 2) { await this.say('', `きらりん！ ほしを ${r}つ すくった。\nてのひらで、ぽっと あたたかく なって きえた。`); this.st.flags.c_hoshi = 1; this.st.hp = this.maxHp(); g.audio.chime('spot'); } else await this.say('', 'するり。ほしは にげて いった。\nつきが くすっと わらった きがする。'); this.xp(15 + r * 12); },
  async evHana() { const s = this.st.sky, r = await this.memory('はなの うたを まねしよう', { len: 5 }); if (r < 5) { await this.say('', 'はなは くびを かしげた。\nおんがくが ちょっと ちがった みたいだ。'); this.xp(8 + r * 3); return; } s.hana = (s.hana || 0) + 1; await this.say('', s.hana >= 3 ? 'ぽん、ぽん、ぽん！\nにじいろの はなが、いっせいに ひらいた！' : `はなが うれしそうに ゆれた。（${s.hana}/3）`); this.xp(40); if (s.hana === 3) { this.give('matatabi', 2); this.g.audio.chime('love'); } },
  async evNiji() { await this.say('', pick(['にじの ねもとに さわって みた。\nゼリーみたいに、ぷるん と した。', 'にじを ひとくち なめて みた。\n……いちごと、レモンと、そらの あじ。', 'にじの なかに、ちいさく まちが みえた。\nムギが、こっちに てを ふった きがした。'])); this.xp(20); this.feed(10, 0.2); },
  async evGoroTaiko() { const g = this.g, r = await this.mash('かみなりの たいこを たたけ！', { need: 28, time: 5.5, btn: 'ドン！' }); g.audio.noise(1.4, { type: 'lowpass', f: 400, to: 80, vol: 0.3 }); await this.say('ゴロ', r ? 'ゴロゴロ！ いい かみなりだ！\nしたの まちでは、いまごろ みんな おへそを かくしてるぞ！' : 'ゴロ……。おへそも かくさない おとだな。'); this.xp(r ? 50 : 15); },
};
