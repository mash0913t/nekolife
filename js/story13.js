// ミケばあの ひみつ：まちの ボスに なると けんかを うれる。じつは でんせつの しょだい ボス「みかづきの ミケ」で、とても つよい
// Story の なかみに まぜて つかう（this は Story）。ひっさつわざ（mikeran）は battle.js の MOVES
import { MOVES } from './battle.js';
import { ANCHORS } from './npc.js';

// けんかの ときの つよさ（ふだんの CAST の lv 6 は つかわない）
export const MIKE = { lv: 25, def: { hp: 1, atk: 0.85, def: 0.9, spd: 1.1 } }; // レベル20＋ひっさつわざ6つで だいたい 5わり、14では ほぼ かてない
// しょうぶは あきちで。me：じぶんが たつ ところ、ミケばあは mikeDuel
const ME = [12.3, 0.02, 30.9];
ANCHORS.mikeDuel = { x: 13.5, y: 0.02, z: 30.9, yaw: -Math.PI / 2, r: 0, poses: ['stand'], keepAwake: true };

export const LegendMike = {
  goals13() {
    const st = this.st, f = st.flags; if (!st.boss) return [];
    return [[f.mikeMet ? 'でんせつの ボス「みかづきの ミケ」に かつ' : 'ミケばあに けんかを うってみる', !!f.sp_mikeba]];
  },

  // あきちへ ばしょを うつす
  async mikeStage(c) {
    const g = this.g, pl = g.player; await g.ui.fade(true, 'あきち');
    c.mode = 'idle'; c.setAnchor('mikeDuel', true); c.hold = true; c.forcePose = 'stand'; c.place(13.5, 0.02, 30.9, -Math.PI / 2);
    pl.m.place(ME[0], ME[1], ME[2], Math.PI / 2); pl.pose = 'stand'; g.rig.snap(pl); g.rig.cine = this.duelCam(c); await g.wait(0.2); await g.ui.fade(false);
  },
  // おわったら、ミケばあは いつもの ばしょへ
  async mikeEnd(c) {
    const g = this.g; await g.ui.fade(true); c.hold = false; c.forcePose = null; g.rig.cine = null;
    this.schedule(true); if (this.st.follower === c.id) c.follow(true); g.rig.snap(g.player); await g.ui.fade(false);
  },

  async evMikeFight(c) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, name = st.name, say = (t) => this.say(c.name, t);
    // ボスに なるまでは、わらって かわされる
    if (!st.boss) {
      await say(f.mikeNo ? 'ふぉふぉ、まだ はやい はやい。\nまちの ボスに なったら、あいてを して やろう。' : 'ふぉふぉ、としよりに けんかを うるとは げんきじゃのう。\n……そうじゃな。おまえさんが まちの ボスに なったら、\nあいてを して やろう。');
      f.mikeNo = 1; return;
    }
    if (d.mikeWon) { await say('ふぉふぉ、きょうは もう こしが いたいわい。\nつづきは また あした じゃ。'); return; }
    if (!f.mikeMet) {
      await say('ほう。ボスに なった おまえさんが、\nこの わしに けんかを うるか。');
      await say(f.mikeNo ? '……ふぉふぉ。よかろう。やくそく じゃったな。' : '……ふぉふぉ。よかろう。ボスの うつわ、みせて もらおう。');
      await say('ここでは トメさんが おどろく。\nあきちへ ついて おいで。'); await this.mikeStage(c);
      c.cat.play('hiss', 0.7); g.audio.meow(0.7, 1.2, 0.2, 'growl'); g.rig.shake = 0.05; await g.wait(0.7);
      await this.say('', 'まがっていた せなかが、すっと のびた。\nあたりの とりが、いっせいに とびたった。');
      await say('てかげんは せんぞ。……わかぞう。'); f.mikeMet = 1;
    } else { await say(f.sp_mikeba ? 'ふぉふぉ、また やるかね。\nこんどは まけんぞ。' : 'ふぉふぉ、こりずに きたか。\nその めは きらいじゃ ないぞ。'); await this.mikeStage(c); }
    const v = await this.ask(`ミケばあ（レベル ${MIKE.lv}）`, [{ label: 'しょうぶを いどむ', sub: f.sp_mikeba ? 'まちで いちばん つよい ねこ' : 'とんでもなく つよそうだ……', value: 1 }, { label: 'やめておく', value: 0 }]);
    g.rig.cine = null; if (v) await this.mikeBout(c); else await say('ふぉふぉ。ひきぎわを しるのも、ボスの うつわじゃ。');
    await this.mikeEnd(c);
  },

  async mikeBout(c) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, name = st.name, say = (t) => this.say(c.name, t);
    const r = await this.fight(c, {
      lv: MIKE.lv, def: MIKE.def, stage: ME, intro: 'ミケばあの めが、みかづきの ように ひかった！',
      // はんぶんまで おいつめると、ほんきを だす
      half: { title: 'みかづきの ミケ', text: 'ふぉふぉふぉ！ ちが さわぐわい！\nミケばあが ほんきを だした！', move: 'mikeran' },
    });
    c.hold = true; c.forcePose = r === 'win' ? 'sit' : 'stand'; c.lookAt = null; g.rig.cine = this.duelCam(c); // はなしの あいだは ミケばあを うつす
    if (r === 'run') { await say('ふぉふぉ、にげあしは りっぱな ボスじゃ。'); return; }
    if (r === 'lose') {
      if (!f.mikeLost) { f.mikeLost = 1; await this.say('', 'ミケばあは、いきひとつ みだれて いなかった。'); await say(`ふぉふぉふぉ。まだまだ じゃのう、${name}。`); await say('もっと つよく なって おいで。\nたかい ところの ねこたちの わざも、きっと やくに たつぞ。'); } else await say('ふぉふぉ、まえより ずっと よかったぞ。\nまた いつでも おいで。');
      this.addRel('mikeba', 2); return;
    }
    d.mikeWon = 1;
    if (f.sp_mikeba) { await say('ふぉふぉ、あっぱれ じゃ。\nこれで わしも、あんしんして ひるねが できるわい。'); this.addRel('mikeba', 3); return; }
    await say('……まいった。みごとじゃ。');
    await say('むかしな、この まちにも ボスが おった。\nよなよな あきちに たって、よそものを おいかえしておった。');
    await say('みな、その ねこを「みかづきの ミケ」と よんだ。\n……ふぉふぉ、わしの ことじゃよ。');
    await this.say('', 'ミケばあは、この まちの しょだい ボス だった！');
    await say(`わしの とっておきを、${name}に ゆずろう。\nまちを たのんだぞ、ボス。`);
    g.rig.cine = null; g.rig.snap(g.player); const mv = MOVES.mikeran; f.sp_mikeba = st.day; c.cat.play('swipe', 0.5); await g.wait(0.45);
    g.player.cat.play('swipe', 0.5); g.battle.burst(g.player.pos, mv); g.ui.cutin(mv.name); g.audio.chime('win'); await g.wait(1.3);
    await this.say('', `${name}は、でんせつの ひっさつわざ「${mv.name}」を おぼえた！\n${mv.info}。`);
    this.addRel('mikeba', 30); this.xp(40); this.give('matatabi', 2); g.ui.toast('でんせつの ボスに かった！', 'love'); g.audio.chime('love');
  },
};
