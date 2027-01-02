// けんか：コマンドを えらぶ ターンせいの たたかい
import * as THREE from './three.js';
import { clamp, rand } from './util.js';

export const MOVES = {
  punch: { name: 'ねこパンチ', cost: 0, pow: 40, acc: 1, anim: 'swipe', lv: 1, info: 'きほんの わざ' },
  scratch: { name: 'ひっかき', cost: 2, pow: 60, acc: 0.95, crit: 0.25, anim: 'swipe', lv: 2, info: 'きゅうしょに あたりやすい' },
  bite: { name: 'かみつき', cost: 3, pow: 75, acc: 0.9, flinch: 0.3, anim: 'hit', lv: 5, info: 'あいてが ひるむ ことがある' },
  pounce: { name: 'とびかかり', cost: 4, pow: 100, acc: 0.85, anim: 'swipe', windup: true, lv: 6, info: 'おおわざ。はずれやすい' },
  kick: { name: 'けりけりキック', cost: 5, pow: 32, acc: 0.95, hits: [2, 4], anim: 'kick', lv: 8, info: '2〜4かい つづけて ける' },
  combo: { name: 'れんぞくパンチ', cost: 5, pow: 27, acc: 0.96, hits: [3, 5], anim: 'swipe', lv: 12, info: '3〜5かい すばやく たたく' },
  comet: { name: 'ながれぼしキック', cost: 7, pow: 165, acc: 0.85, crit: 0.15, flinch: 0.3, anim: 'kick', windup: true, lv: 16, info: 'いちばん つよい おおわざ' },
  dash: { name: 'いなずまダッシュ', cost: 3, pow: 85, acc: 1, pri: 1, anim: 'swipe', lv: 22, info: 'かならず さきに こうげき できる' },
  drill: { name: 'ドリルキック', cost: 6, pow: 135, acc: 0.95, pierce: true, anim: 'kick', windup: true, lv: 26, info: 'まもりを つらぬいて あたる' },
  rush: { name: 'ばくれつラッシュ', cost: 6, pow: 30, acc: 0.98, hits: [4, 7], anim: 'swipe', lv: 31, info: '4〜7かい めにも とまらぬ パンチ' },
  crush: { name: 'がんせきくだき', cost: 5, pow: 120, acc: 0.95, then: 'defDown', anim: 'hit', lv: 37, info: 'あいての ぼうぎょも さげる' },
  meteor: { name: 'メテオダイブ', cost: 8, pow: 230, acc: 0.9, crit: 0.2, flinch: 0.3, anim: 'kick', windup: true, high: true, lv: 44, info: 'そらから おちる、さいだいの おおわざ' },
  hiss: { name: 'シャーッ！', cost: 2, eff: 'atkDown', lv: 1, info: 'あいての こうげきを さげる' },
  stare: { name: 'にらみつける', cost: 2, eff: 'defDown', lv: 10, info: 'あいての ぼうぎょを さげる' },
  roar: { name: 'おたけび', cost: 3, eff: 'atkUp', lv: 14, info: 'じぶんの こうげきを あげる' },
  puff: { name: 'けを さかだてる', cost: 2, eff: 'defUp', lv: 3, info: 'じぶんの ぼうぎょを あげる' },
  dodge: { name: 'みを かわす', cost: 3, eff: 'dodge', pri: 1, lv: 4, info: 'つぎの こうげきを よける' },
  // ひっさつわざ：たかい ところの ねこに かつと おぼえる（story12.js）。1かいの けんかで 1どだけ つかえる。fx：とびちる もの
  yukemuri: { name: 'ゆけむりがくれ', cost: 4, eff: 'steam', sp: true, lv: 99, fx: ['puff', '#ffffff'], info: 'きあいを かいふくして、あいての こうげきも さげる' },
  konoha: { name: 'このはがえし', cost: 4, eff: 'counter', pow: 130, pri: 1, sp: true, lv: 99, fx: ['leaf', '#5fc040'], info: 'こうげきを よけて、つよく やりかえす' },
  tengu: { name: 'てんぐつむじ', cost: 6, pow: 32, acc: 0.98, hits: [4, 6], anim: 'swipe', sp: true, lv: 99, fx: ['leaf', '#ff9a3a'], info: '4〜6かい かぜの ように たたく' },
  soraotoshi: { name: 'そらおとし', cost: 7, pow: 185, acc: 0.95, anim: 'kick', windup: true, high: true, sp: true, lv: 99, fx: ['puff', '#8fd0ff'], info: 'たかく とびあがって おとす。いちげきが とても おもい' },
  flash: { name: 'とうだいフラッシュ', cost: 5, pow: 95, acc: 1, pierce: true, pri: 2, flinch: 1, anim: 'swipe', sp: true, lv: 99, fx: ['star', '#fff07a'], info: 'かならず さきに あたって、あいてを ひるませる' },
  hoshikuzu: { name: 'ほしくずストーム', cost: 7, pow: 150, acc: 1, crit: 0.3, then: 'defDown', anim: 'kick', windup: true, sp: true, lv: 99, fx: ['star', '#c8a8ff'], info: 'ほしを ふらせる。あいての ぼうぎょも さげる' },
  // ミケばあ（でんせつの ボス）に かつと おぼえる（story13.js）
  mikeran: { name: 'みけらんまん', cost: 7, pow: 42, acc: 1, hits: [5, 7], anim: 'swipe', windup: true, sp: true, lv: 99, fx: ['leaf', '#ffb84a'], info: '5〜7かい みだれうつ、でんせつの おおわざ' },
  // あたらしい ばしょの ひっさつわざ（story14〜17.js）
  gourei: { name: 'ねこの だいこうしん', cost: 7, pow: 36, acc: 1, hits: [6, 8], anim: 'swipe', windup: true, sp: true, lv: 99, fx: ['star', '#ffd23a'], info: 'おうさまの ごうれいで、しまの ねこが 6〜8かい とびかかる' },
  tenku: { name: 'てんくうダイブ', cost: 7, pow: 200, acc: 1, crit: 0.2, anim: 'kick', windup: true, high: true, sp: true, lv: 99, fx: ['puff', '#bfe8ff'], info: 'そらの じゅつで まいあがり、まっすぐ おちる' },
  ikazuchi: { name: 'かみなりおとし', cost: 7, pow: 190, acc: 1, flinch: 0.6, anim: 'kick', windup: true, high: true, sp: true, lv: 99, fx: ['star', '#ffe23a'], info: 'いなずまと いっしょに おちる。あいてが しびれる ことも' },
  fubuki: { name: 'ふわふわふぶき', cost: 6, pow: 120, acc: 1, pierce: true, then: 'defDown', anim: 'swipe', windup: true, sp: true, lv: 99, fx: ['puff', '#e8f6ff'], info: 'ゆきけむりで つつみこむ。あいての ぼうぎょも さげる' },
  wanwan: { name: 'ワンワンラッシュ', cost: 6, pow: 30, acc: 1, hits: [4, 6], anim: 'swipe', sp: true, lv: 99, fx: ['puff', '#ffd9a0'], info: '' },
  kagebun: { name: 'かげぶんしん', cost: 4, eff: 'counter', pow: 130, pri: 1, sp: true, lv: 99, fx: ['puff', '#5a4a8a'], info: '' },
  shishi: { name: 'ししの ほうこう', cost: 6, pow: 145, acc: 1, flinch: 0.4, anim: 'hit', windup: true, sp: true, lv: 99, fx: ['star', '#ffa030'], info: '' },
  suikomi: { name: 'すいこみ サイクロン', cost: 6, pow: 120, acc: 0.95, then: 'defDown', anim: 'hit', windup: true, sp: true, lv: 99, fx: ['puff', '#a8b4c4'], info: '' },
  rest: { name: 'ひとやすみ', cost: 0, eff: 'rest', lv: 1, info: 'スタミナと きあいを かいふく' },
};
export const MOVE_ORDER = ['punch', 'scratch', 'bite', 'pounce', 'kick', 'combo', 'comet', 'dash', 'drill', 'rush', 'crush', 'meteor', 'hiss', 'stare', 'puff', 'roar', 'dodge', 'rest'];
export const movesFor = (lv) => MOVE_ORDER.filter((id) => MOVES[id].lv <= lv);
export const statsFor = (lv, d = {}) => ({ lv, maxHp: Math.round((24 + lv * 6) * (d.hp || 1)), atk: (8 + lv * 1.3) * (d.atk || 1), def: (8 + lv * 1.2) * (d.def || 1), spd: (8 + lv) * (d.spd || 1) });
// レベルの うえ：ぶとうじまに つくと 50まで あがる
export const maxLv = (st) => (st.flags && st.flags.arenaIn ? 50 : 20);
export const xpNeed = (lv) => 6 + lv * 6;
const stage = (s) => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s));
const _v = new THREE.Vector3(), _a = new THREE.Vector3();

// たかい ところの ねこ。at：いる ところ（npc.js の ANCHORS）、me：けんかの とき じぶんが たつ ところ（せまくても おちない）
export const SKY = {
  yuge: { move: 'yukemuri', at: 'sentoUe', city: false, me: [25.5, 7.6, -9.15], hint: 'せんとうの おおやね' },
  kozue: { move: 'konoha', at: 'kusuUe', city: false, me: [-22.65, 10.5, -82], hint: 'うらやまの おおきな くすのき' },
  ten: { move: 'tengu', at: 'jinjaUe', city: false, me: [-35.55, 5.3, -38.75], hint: 'じんじゃの おおやね' },
  tsubasa: { move: 'soraotoshi', at: 'biruUe', city: false, me: [40, 8.5, 5.85], hint: 'ビルの おくじょう' },
  akari: { move: 'flash', at: 'todaiUe', city: false, me: [6.4, 10.9, 99.1], hint: 'とうだいの てっぺん' },
  stella: { move: 'hoshikuzu', at: 'towerUe', city: true, me: [483.45, 36, -213], hint: 'ひかりタワーの てんぼうだい' },
};
export const SKY_IDS = Object.keys(SKY);
// あたらしい ばしょで おぼえる ひっさつわざ
export const SP2 = [['crowned', 'gourei'], ['fly', 'tenku'], ['sp_yukio', 'fubuki'], ['sp_goro', 'ikazuchi']];
// おぼえた ひっさつわざ（しるしは st.flags.sp_ねこ）
export const spMoves = (st) => [...SKY_IDS.filter((id) => st.flags['sp_' + id]).map((id) => SKY[id].move), ...(st.flags.sp_mikeba ? ['mikeran'] : []), ...SP2.filter(([f]) => st.flags[f]).map((x) => x[1])];

const SHAPE = { leaf: new THREE.PlaneGeometry(0.09, 0.045), star: new THREE.OctahedronGeometry(0.035), puff: new THREE.SphereGeometry(0.06, 8, 6) };

export class Battle {
  constructor(g) { this.g = g; this.active = false; }

  // ひっさつわざの はっぱ・ほし・ゆげ。p の まわりから うずを まいて とびちる
  burst(p, mv) {
    const [kind, color] = mv.fx, mat = new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }), gr = new THREE.Group(), ps = [];
    for (let i = 0; i < 26; i++) { gr.add(new THREE.Mesh(SHAPE[kind], mat)); ps.push([rand(0, 6.28), rand(0.5, 1.15), rand(0.15, 0.95), rand(-4, 4), rand(0.7, 1.5)]); }
    gr.position.copy(p); this.g.scene.add(gr);
    const put = (t) => {
      gr.children.forEach((m, i) => {
        const [a, r, h, w, s] = ps[i], q = a + t * 4.5, d = 0.12 + r * t;
        m.position.set(Math.sin(q) * d, 0.1 + h * t * (1.4 - 0.5 * t), Math.cos(q) * d); m.rotation.set(w * t * 2, w * t * 3, w * t); m.scale.setScalar(s * (kind === 'puff' ? 0.6 + 1.6 * t : 1));
      });
      mat.opacity = kind === 'puff' ? 0.75 * (1 - t) : Math.min(1, 2.4 * (1 - t));
    };
    put(0); return this.g.tween(1.0, put).then(() => { this.g.scene.remove(gr); mat.dispose(); });
  }

  // foe: NpcCat。o: { lv, def: つよさの ばいりつ（なければ CAST の もの）, canRun, cheer: [なまえ], intro, half: きあいが はんぶんに なったら ほんきを だす { title, text, move } }。けっか 'win' | 'lose' | 'run'
  async run(foe, o = {}) {
    const g = this.g, ui = g.ui, pl = g.player, st = g.state, col = g.town.col, au = g.audio;
    this.active = true; g.mode = 'battle'; pl.lock = true; pl.pose = 'stand'; foe.hold = true; foe.mode = 'idle';
    au.hiss();
    await ui.slash();
    // ---- ならべる ----
    if (o.stage) pl.m.place(o.stage[0], o.stage[1], o.stage[2], pl.m.yaw); // せまい ところは、たつ ばしょが きまっている
    const P = pl.pos.clone();
    let ang = Math.atan2(foe.pos.x - P.x, foe.pos.z - P.z); if (!isFinite(ang)) ang = pl.m.yaw;
    let best = null;
    for (const da of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 3.14]) {
      const a = ang + da, dx = Math.sin(a), dz = Math.cos(a), gap = 1.15;
      const gy = col.ground(P.x + dx * gap, P.z + dz * gap, P.y + 0.15, 0.2, 0.05);
      const clear = col.ray(P.x, P.y + 0.14, P.z, dx, 0, dz, gap + 0.3);
      const mid = col.ground(P.x + dx * gap * 0.5, P.z + dz * gap * 0.5, P.y + 0.15, 0.2, 0.05);
      const sc = (Math.abs(gy - P.y) < 0.12 ? 2 : 0) + (clear >= gap + 0.25 ? 2 : 0) + (Math.abs(mid - P.y) < 0.12 ? 1 : 0) - Math.abs(da) * 0.1;
      if (!best || sc > best.sc) best = { sc, dx, dz, gy, gap };
      if (sc >= 4.9) break;
    }
    if (o.stage) { const a = o.at ? { x: o.at[0], y: o.at[1], z: o.at[2] } : foe.anchor, ex = a.x - P.x, ez = a.z - P.z, n = Math.hypot(ex, ez); best = { dx: ex / n, dz: ez / n, gy: a.y, gap: n }; }
    const { dx, dz } = best, gap = best.gap;
    const F = new THREE.Vector3(P.x + dx * gap, Math.abs(best.gy - P.y) < 0.4 ? best.gy : P.y, P.z + dz * gap);
    foe.m.place(F.x, F.y, F.z, Math.atan2(-dx, -dz)); foe.forcePose = 'stand'; foe.tail = 'swish'; foe.lookAt = null;
    pl.m.place(P.x, P.y, P.z, Math.atan2(dx, dz)); pl.forcePose = 'stand'; pl.tail = 'swish'; pl.lookAt = null;
    if (g.rig.fp) g.setFirstPerson(false);
    // カメラ：じぶんの ななめ後ろから
    const mid = P.clone().lerp(F, 0.5); mid.y = Math.max(P.y, F.y);
    const look = new THREE.Vector3(mid.x, mid.y + 0.15, mid.z);
    let cam = null;
    const wide = Math.max(1, 1.45 / g.camera.aspect);
    // まんなか・じぶん・あいて の 3てんが、どれも かくれない 位置を さがす
    const pts = [look, new THREE.Vector3(P.x, P.y + 0.2, P.z), new THREE.Vector3(F.x, F.y + 0.2, F.z)];
    search: for (const [side, back, up] of [[1.9, 0.45, 0.42], [1.5, 0.4, 1.0], [0.9, 0.3, 1.7], [0.5, 0.2, 2.3]]) {
      for (const sd of [-1, 1]) {
        const c = new THREE.Vector3(mid.x + dz * sd * side * wide - dx * back, mid.y + up * wide, mid.z - dx * sd * side * wide - dz * back);
        let clear = 0, t0 = 0, len0 = 1, dir0 = null;
        pts.forEach((q, i) => {
          _v.copy(c).sub(q); const len = _v.length(); _v.divideScalar(len);
          const t = col.ray(q.x, q.y, q.z, _v.x, _v.y, _v.z, len, true);
          if (t >= len - 0.01) clear++;
          if (i === 0) { t0 = t; len0 = len; dir0 = _v.clone(); }
        });
        const sc = clear + Math.min(1, t0 / len0) * 0.5;
        if (!cam || sc > cam.sc + 0.01) cam = { t: t0, len: len0, dir: dir0, sd, sc };
        if (clear === 3) break search;
      }
    }
    const cd = Math.max(0.7, Math.min(cam.len, cam.t - 0.15));
    const eye = look.clone().addScaledVector(cam.dir, cd);
    // たてながの がめんでは、まどに かくれないように ねこを うえへ よせる
    if (g.camera.aspect < 0.8) look.y -= cd * 0.2;
    g.rig.cine = { pos: eye, look, fov: cd < cam.len * 0.7 ? 62 : 46, snap: true };

    const lvF = o.lv || foe.def.lv;
    const me = { who: pl, name: st.name, ...statsFor(st.lv), sta: 6, maxSta: 10, atkS: 0, defS: 0, moves: movesFor(st.lv), voice: 1, isMe: true, used: {} };
    me.moves.splice(1, 0, ...spMoves(st)); // ねこパンチの つぎに ひっさつわざ
    me.hp = clamp(Math.round(st.hp), 1, me.maxHp);
    const en = { who: foe, name: foe.name, ...statsFor(lvF, o.def || foe.def), sta: 6, maxSta: 10, atkS: 0, defS: 0, moves: movesFor(lvF), voice: foe.def.voice || 1, used: {} };
    if (SKY[foe.id]) en.moves.push(SKY[foe.id].move); if (foe.def.spm) en.moves.push(foe.def.spm); if (o.moves) en.moves.push(...o.moves);
    en.hp = en.maxHp;
    const tags = (f) => { const t = []; if (f.atkS) t.push('こうげき ' + (f.atkS > 0 ? '↑' : '↓').repeat(Math.abs(f.atkS))); if (f.defS) t.push('ぼうぎょ ' + (f.defS > 0 ? '↑' : '↓').repeat(Math.abs(f.defS))); if (f.dodging) t.push('かわす かまえ'); return t; };
    const show = () => { ui.bstat('me', { ...me, tags: tags(me) }); ui.bstat('foe', { ...en, tags: tags(en) }); };
    show(); ui.battleShow(true, cam.sd === 1); ui.slashOff(); au.music('battle');
    await ui.bsay(o.intro || `${en.name}が たちはだかった！`, 1.0);

    const pop = (f, text, cls) => { f.who.cat.headWorld(_a); _a.y += 0.12 * (f.who.cat.size || 1); const s = g.screenPos(_a); ui.pop(s.x, s.y, text, cls); };
    const slide = (f, toward, dist, dur, arc = 0) => {
      const m = f.who.m, x0 = m.pos.x, z0 = m.pos.z;
      return g.tween(dur, (t) => { m.pos.x = x0 + toward.x * dist * t; m.pos.z = z0 + toward.z * dist * t; f.who.yOff = arc * Math.sin(t * Math.PI); });
    };
    const dirTo = (a, b) => new THREE.Vector3(b.who.m.pos.x - a.who.m.pos.x, 0, b.who.m.pos.z - a.who.m.pos.z).normalize();

    const perform = async (a, b, id, acted) => {
      const mv = MOVES[id]; a.sta -= mv.cost; show();
      if (mv.sp) { a.used[id] = 1; ui.cutin(mv.name); au.chime('up'); this.burst(a.who.m.pos, mv); g.rig.shake = 0.05; await ui.bsay(`${a.name}の ひっさつわざ！\n${mv.name}！！`, 0.5); }
      else await ui.bsay(`${a.name}の ${mv.name}！`, 0.25);
      if (mv.eff === 'atkDown') {
        a.who.cat.play('hiss', 0.7); au.hiss(); await g.wait(0.55);
        if (b.atkS > -3) { b.atkS--; b.who.cat.play('hit', 0.4); show(); await ui.bsay(`${b.name}の こうげきが さがった！`); } else await ui.bsay('これいじょう さがらない！');
      } else if (mv.eff === 'defDown') {
        a.who.cat.play('hiss', 0.7); au.meow(a.voice, 1, 0.16, 'growl'); await g.wait(0.55);
        if (b.defS > -3) { b.defS--; b.who.cat.play('hit', 0.4); show(); await ui.bsay(`${b.name}の ぼうぎょが さがった！`); } else await ui.bsay('これいじょう さがらない！');
      } else if (mv.eff === 'atkUp') {
        a.who.cat.play('meow', 0.9); au.meow(a.voice, 1.2, 0.22, 'yowl'); g.rig.shake = 0.04; await g.wait(0.8);
        if (a.atkS < 3) { a.atkS++; show(); await ui.bsay(`${a.name}の こうげきが あがった！`); } else await ui.bsay('これいじょう あがらない！');
      } else if (mv.eff === 'defUp') {
        a.who.forcePose = 'arch'; au.meow(a.voice, 0.8, 0.13, 'growl'); g.timers.push({ t: 0.35, fn: () => au.hiss(true) }); await g.wait(0.7); a.who.forcePose = 'stand';
        if (a.defS < 3) { a.defS++; show(); await ui.bsay(`${a.name}の ぼうぎょが あがった！`); } else await ui.bsay('これいじょう あがらない！');
      } else if (mv.eff === 'dodge') {
        a.dodging = true; a.who.forcePose = 'crouch'; show(); await g.wait(0.35); await ui.bsay(`${a.name}は みを ひくく かまえた！`);
      } else if (mv.eff === 'counter') {
        a.dodging = true; a.counter = mv; a.who.forcePose = 'crouch'; show(); await g.wait(0.35); await ui.bsay(`${a.name}は はっぱに まぎれて まちかまえた！`);
      } else if (mv.eff === 'steam') {
        a.who.forcePose = 'sit'; await g.wait(0.5);
        const heal = Math.round(a.maxHp * 0.35); a.hp = Math.min(a.maxHp, a.hp + heal); pop(a, '+' + heal, 'heal'); show(); a.who.forcePose = 'stand'; await ui.bsay('ゆげに つつまれて、きあいが かいふくした！');
        if (b.atkS > -3) { b.atkS--; show(); await ui.bsay(`${b.name}の こうげきが さがった！`); }
      } else if (mv.eff === 'rest') {
        a.who.forcePose = 'sit'; await g.wait(0.6);
        const heal = Math.round(a.maxHp * 0.12); a.hp = Math.min(a.maxHp, a.hp + heal); a.sta = Math.min(a.maxSta, a.sta + 5);
        pop(a, '+' + heal, 'heal'); show(); a.who.forcePose = 'stand'; await ui.bsay(`${a.name}は いきを ととのえた。`);
      } else {
        const d = dirTo(a, b), reach = gap - 0.36 * ((a.who.cat.size || 1) + (b.who.cat.size || 1)) * 0.5;
        if (mv.windup) { a.who.cat.play('wiggle', 0.45); a.who.forcePose = 'crouch'; await g.wait(0.45); a.who.forcePose = 'stand'; }
        const hits = mv.hits ? mv.hits[0] + Math.floor(Math.random() * (mv.hits[1] - mv.hits[0] + 1)) : 1;
        await slide(a, d, reach, mv.high ? 0.5 : mv.windup ? 0.2 : 0.13, mv.high ? 1.1 : mv.windup ? 0.32 : 0.05);
        if (mv.sp && mv.pow > 90) this.burst(b.who.m.pos, mv);
        let total = 0, landed = 0, crit = false, dodged = false;
        for (let h = 0; h < hits && b.hp > 0; h++) {
          a.who.cat.play(mv.anim === 'kick' ? 'kick' : 'swipe', 0.32); au.swipe(); if (h === 0 && Math.random() < 0.3) au.hiss(true); await g.wait(0.12);
          if (b.dodging && !mv.pierce) { b.dodging = false; dodged = true; b.who.forcePose = 'stand'; au.miss(); const sdv = new THREE.Vector3(d.z, 0, -d.x); await slide(b, sdv, 0.3, 0.12, 0.1); pop(b, 'ひらり', 'miss'); await slide(b, sdv, -0.3, 0.16); break; }
          if (Math.random() > mv.acc) { au.miss(); pop(b, 'ミス', 'miss'); await g.wait(0.2); break; }
          const cr = Math.random() < (mv.crit || 0.06);
          const dmg = Math.max(1, Math.round((mv.pow / 40) * ((a.atk * stage(a.atkS)) / (b.def * stage(b.defS))) * 6.5 * rand(0.85, 1) * (cr ? 1.5 : 1)));
          b.hp = Math.max(0, b.hp - dmg); total += dmg; landed++; crit = crit || cr;
          b.who.cat.play('hit', 0.38); au.hit(cr || mv.pow >= 90); if (cr || (h === 0 && Math.random() < 0.4)) au.meow(b.voice, 0.6, 0.12, 'gya'); g.rig.shake = cr ? 0.07 : 0.04; pop(b, '' + dmg, ''); show();
          await g.wait(hits > 1 ? 0.24 : 0.3);
        }
        await slide(a, d, -reach, 0.18);
        a.who.yOff = 0;
        if (dodged) {
          await ui.bsay(`${b.name}は ひらりと かわした！`);
          if (b.counter) { // このは がえし：かわした いきおいで やりかえす
            const cm = b.counter, bk = dirTo(b, a), dmg = Math.max(1, Math.round((cm.pow / 40) * ((b.atk * stage(b.atkS)) / (a.def * stage(a.defS))) * 6.5 * rand(0.85, 1))); b.counter = null;
            await slide(b, bk, reach, 0.15, 0.12); b.who.cat.play('swipe', 0.32); au.swipe(); this.burst(a.who.m.pos, cm); await g.wait(0.12);
            a.hp = Math.max(0, a.hp - dmg); a.who.cat.play('hit', 0.38); au.hit(true); g.rig.shake = 0.07; pop(a, '' + dmg, ''); show(); await g.wait(0.3); await slide(b, bk, -reach, 0.18); b.who.yOff = 0;
            await ui.bsay('このはの かぜが、はねかえった！');
          }
        }
        else if (!landed) await ui.bsay('こうげきは はずれた！');
        else {
          if (hits > 1) await ui.bsay(`${landed}かい あたった！`, 0.5);
          if (crit) await ui.bsay('きゅうしょに あたった！', 0.5);
          if (mv.then === 'defDown' && b.hp > 0 && b.defS > -3) { b.defS--; show(); await ui.bsay(`${b.name}の ぼうぎょが さがった！`); }
          if (mv.flinch && b.hp > 0 && !acted && Math.random() < mv.flinch) b.flinch = true;
        }
      }
      show();
    };

    const aiPick = () => {
      const f = en, cands = [];
      for (const id of f.moves) {
        const mv = MOVES[id]; if (mv.cost > f.sta || f.used[id]) continue;
        let w = 0;
        if (mv.eff === 'counter') w = 90;
        else if (mv.eff === 'steam') w = f.hp < f.maxHp * 0.6 ? 160 : 0;
        else if (mv.pow) w = mv.pow * mv.acc * (mv.hits ? 3 : 1) * (mv.cost ? 1.25 : 1);
        else if (mv.eff === 'atkDown') w = me.atkS > -2 ? 26 : 0;
        else if (mv.eff === 'defDown') w = me.defS > -2 ? 24 : 0;
        else if (mv.eff === 'atkUp') w = f.atkS < 2 ? 24 : 0;
        else if (mv.eff === 'defUp') w = f.defS < 2 ? 22 : 0;
        else if (mv.eff === 'dodge') w = 14;
        else if (mv.eff === 'rest') w = (f.sta <= 2 ? 70 : 4) + (f.hp < f.maxHp * 0.4 ? 25 : 0);
        if (w > 0) cands.push([id, w]);
      }
      let sum = 0; for (const c of cands) sum += c[1];
      let r = Math.random() * sum; for (const c of cands) { r -= c[1]; if (r <= 0) return c[0]; }
      return 'punch';
    };

    let result = null, turn = 0, runTry = 0, half = o.half;
    while (!result) {
      if (turn++ > 0) { me.sta = Math.min(me.maxSta, me.sta + 2); en.sta = Math.min(en.maxSta, en.sta + 2); }
      me.dodging = en.dodging = false; me.counter = en.counter = null; me.flinch = en.flinch = false; pl.forcePose = 'stand'; foe.forcePose = 'stand'; show();
      if (o.cheer && o.cheer.length && turn > 1 && Math.random() < 0.34) {
        const who = o.cheer[Math.floor(Math.random() * o.cheer.length)]; au.meow(1.2, 0.7, 0.1);
        const heal = Math.round(me.maxHp * 0.1); me.hp = Math.min(me.maxHp, me.hp + heal); me.sta = Math.min(me.maxSta, me.sta + 1); pop(me, '+' + heal, 'heal'); show();
        await ui.bsay(`${who}の おうえんが きこえる！ きあいが わいてきた！`);
      }
      ui.bm = null;
      const opts = me.moves.map((id) => ({ label: MOVES[id].name, cost: MOVES[id].cost || '', info: MOVES[id].info + (!MOVES[id].sp ? '' : me.used[id] ? '。もう つかった' : '。1かいの けんかで 1どだけ'), value: id, sp: MOVES[id].sp, disabled: MOVES[id].cost > me.sta || !!me.used[id] }));
      opts.push({ label: 'にげる', cost: '', info: 'けんかを やめて はなれる', value: 'run' });
      const cmd = await ui.bcmd(opts, `${me.name}は どうする？`);
      if (cmd === 'run') {
        if (o.canRun === false) { await ui.bsay('いまは にげられない！'); }
        else if (Math.random() < clamp(0.55 + (me.spd - en.spd) * 0.05 + runTry * 0.2, 0.3, 1)) { await ui.bsay(`${me.name}は すばやく にげだした！`); result = 'run'; break; }
        else { runTry++; await ui.bsay('にげられなかった！'); }
        await perform(en, me, aiPick(), true);
      } else {
        const fm = aiPick();
        const pm = (MOVES[cmd].pri || 0) * 100 + me.spd * rand(0.85, 1.15), pf = (MOVES[fm].pri || 0) * 100 + en.spd * rand(0.85, 1.15);
        const order = pm >= pf ? [[me, en, cmd], [en, me, fm]] : [[en, me, fm], [me, en, cmd]];
        for (let i = 0; i < 2; i++) {
          const [a, b, id] = order[i];
          if (a.hp <= 0 || b.hp <= 0) break;
          if (a.flinch) { await ui.bsay(`${a.name}は ひるんで うごけない！`); continue; }
          await perform(a, b, id, i === 0 ? false : true);
        }
      }
      if (en.hp <= 0) result = 'win'; else if (me.hp <= 0) result = 'lose';
      else if (half && en.hp <= en.maxHp / 2) {
        foe.forcePose = 'stand'; foe.cat.play('hiss', 0.9); au.meow(en.voice, 1.3, 0.22, 'yowl'); g.rig.shake = 0.08; ui.cutin(half.title); this.burst(foe.m.pos, MOVES[half.move]);
        en.atkS = Math.min(3, Math.max(0, en.atkS) + 1); en.defS = Math.max(0, en.defS); en.sta = en.maxSta; en.moves.push(half.move); if (g.auraFx) g.auraFx.power = 1.9; show(); await ui.bsay(half.text, 1.3); half = null;
      }
    }

    au.music(null);
    st.hp = Math.max(1, me.hp);
    if (result === 'win') {
      foe.forcePose = 'crouch'; foe.tail = 'low'; pl.tail = 'up'; au.chime('win'); g.timers.push({ t: 0.9, fn: () => au.meow(1, 0.9, 0.16, 'kurunya') });
      await ui.bsay(foe.def.down || `${en.name}は「まいった」と みみを ふせた！`, 1.2);
      const xp = Math.round((5 + lvF * 4) * (foe.def.boss ? 2 : 1));
      await ui.bsay(`${me.name}は ${xp}の けいけんを えた！`, 0.9);
      for (const line of g.gainXp(xp)) { au.chime('up'); await ui.bsay(line, 1.1); }
    } else if (result === 'lose') {
      pl.forcePose = 'crouch'; pl.tail = 'low'; foe.tail = 'up'; au.chime('lose'); g.timers.push({ t: 0.9, fn: () => au.meow(1, 0.7, 0.13, 'kasu') });
      await ui.bsay(`${me.name}は みみを ふせて あとずさりした…`, 1.3);
    }
    await ui.fade(true); g.setAura(null);
    ui.battleShow(false); g.rig.cine = null; g.rig.snap(pl);
    pl.forcePose = null; pl.tail = undefined; pl.lock = false; pl.yOff = 0;
    foe.forcePose = null; foe.tail = undefined; foe.hold = false; foe.yOff = 0; foe.mode = 'idle'; foe.pose = result === 'win' ? 'sit' : 'stand'; foe.t = 6;
    if (o.stage && !o.at) foe.setAnchor(foe.anchorKey, true);
    this.active = false; g.mode = 'play';
    await ui.fade(false);
    return result;
  }
}
