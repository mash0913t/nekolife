// たかい ところの ねこ「そらねこ」6ぴき：やねや きの うえに だけ いる。けんかに かつと、ひっさつわざを ひとつ おしえて くれる
// Story の なかみに まぜて つかう（this は Story）。わざと ばしょの ひょう（MOVES・SKY）は battle.js
import { MOVES, SKY, SKY_IDS } from './battle.js';
import { CAST } from './npc.js';

export const LINES12 = {
  yuge: { win: 'ぽかぽか…… また のぼせちゃった。', lose: 'ゆげに まかれたね。また おいで。', gift: 'わあ、あったかい きもち。ありがとう。' },
  kozue: { win: 'はっぱが ぜんぶ、あなたの みかたを してる みたい。', lose: 'かぜを よんで。えだが おしえて くれるわ。', gift: 'ありがとう。えだの うえで たべるわね。' },
  ten: { win: 'カカッ！ ゆかい ゆかい！', lose: 'カカッ！ まだまだ かぜに のれて おらんのう。', gift: 'ほう、おそなえか。よい こころがけじゃ。' },
  tsubasa: { win: 'くっ…… そらが とおいぜ。', lose: 'おれより たかく とべる やつは いねえ。', gift: 'おっ、サンキュー。' },
  akari: { win: 'まぶしいね、きみは。', lose: 'ひかりを みつめすぎちゃ だめだよ。', gift: 'ありがとう。うみに むかって たべるね。' },
  stella: { win: '……また ひとつ、ほしが ふえた。', lose: '……よるは まだ ながいわ。', gift: '……きらきら してる。ありがとう。' },
};
export const TALK12 = {
  yuge: () => ['ここの やねはね、したから ゆげが くるの。\nふゆでも ぽかぽか。', 'さむい ひは、みんな ここへ くれば いいのに。\n……でも、せまく なるから ないしょ。'],
  kozue: () => ['えだの さきまで いくと、かぜの こえが きこえるの。', 'したの まちは、ここから みると はっぱの もよう みたい。'],
  ten: () => ['カカッ。やねの むねは、いっぽんみち。\nまっすぐ あるけば おちは せん。', 'じんじゃの かみさまは、おひるねが おすきじゃ。\nわしも じゃがな。'],
  tsubasa: () => ['とりに なりたいって おもった こと、あるか？\nおれは まいにち あるぜ。', 'ここから とぶ れんしゅうを してる。\n……まねするなよ。'],
  akari: () => ['よるに なると、この したが ぴかーって ひかるの。\nふねが まいごに ならない ようにね。', 'とおくに みえる しま、ねこが いっぱい いるんだって。'],
  stella: () => ['……まちの あかりと ほしの あかり。\nここだと、どっちも おなじ とおさ。', '……たかい ところは しずかで すき。\nきみも そうでしょう？'],
};
// はじめて あった とき
const MEET = {
  yuge: [['？？？', 'ふわぁ……。あれ、おきゃくさん？\nよく ここまで のぼって これたね。'], ['ユゲ', 'ぼく、ユゲ。ずっと この やねの うえで くらしてるんだ。'], ['ユゲ', 'たかい ところの ねこは、ひとつずつ\n「ひっさつわざ」を もってるの。\nぼくに かてたら、おしえて あげるね。']],
  kozue: [['？？？', 'あら。えだを つたって ここまで きたの？'], ['コズエ', 'わたしは コズエ。\nつちの うえには、もう ずっと おりて いないわ。'], ['コズエ', 'たかい ところの ねこは、ひとつずつ\n「ひっさつわざ」を もって いるの。\nわたしに かてたら、おしえて あげる。']],
  ten: [['？？？', 'カカッ！ じんじゃの やねに のぼるとは、\nばちあたりな やつが きたのう！'], ['テン', 'わしは テン。まあ、わしも のぼって おるがな！'], ['テン', 'たかい ところの ねこは、ひとつずつ\n「ひっさつわざ」を もって おる。\nわしに かてたら、さずけて やろう。']],
  tsubasa: [['？？？', 'おっと。ここは おれの そらだぜ。'], ['ツバサ', 'おれは ツバサ。\nこの まちで いちばん たかく とぶ ねこさ。'], ['ツバサ', 'たかい ところの ねこは、ひとつずつ\n「ひっさつわざ」を もってる。\nおれに かてたら、おしえて やるよ。']],
  akari: [['？？？', 'わあ、ねこだ！\nこの てっぺんで ねこに あうの、はじめて！'], ['アカリ', 'わたし、アカリ。とうだいの あかりを まもってるの。'], ['アカリ', 'たかい ところの ねこは、ひとつずつ\n「ひっさつわざ」を もってるんだよ。\nわたしに かてたら、おしえて あげる！']],
  stella: [['？？？', '……そらに いちばん ちかい ところへ、ようこそ。'], ['ステラ', 'わたしは ステラ。よるは ここで、ほしを かぞえて いるの。'], ['ステラ', 'たかい ところの ねこは、ひとつずつ\n「ひっさつわざ」を もって いるわ。\n……わたしに かてたら、あずけて あげる。']],
};
// かった とき
const TEACH = {
  yuge: 'まいりましたぁ。\nじゃあ、ゆげの つかいかたを おしえて あげる。',
  kozue: 'まけたわ。あなたの うごき、まるで かぜね。\nはっぱの わざを、あなたに。',
  ten: 'カカッ、みごと！\nてんぐから ならった わざ、おぬしに さずけよう！',
  tsubasa: 'やるじゃねえか……。\nおれの とっておき、おまえに くれてやる。',
  akari: 'つよーい！ じゃあ、とくべつだよ。\nひかりの わざ、おしえて あげる！',
  stella: '……きれいな たたかい だった。\nほしの わざを、きみに あずけるわ。',
};
const THERE = { yuge: 'いるよ', kozue: 'いるわ', ten: 'おるぞ', tsubasa: 'いるぜ', akari: 'いるよ', stella: 'いるわ' };

export const SkyCats = {
  nSky() { const f = this.st.flags; return SKY_IDS.filter((id) => f['sp_' + id]).length; },
  goals12() {
    const f = this.st.flags, n = this.nSky();
    return [
      ['たかい ところに だけ いる ねこに あう', SKY_IDS.some((id) => f['met_' + id])],
      ...SKY_IDS.map((id) => [`${SKY[id].hint}の ${f['met_' + id] ? CAST[id].name : 'ねこ'}に かって、ひっさつわざを おぼえる`, !!f['sp_' + id]]),
      [`ひっさつわざを ぜんぶ おぼえる（${n}/${SKY_IDS.length}）`, n >= SKY_IDS.length],
    ];
  },
  want12(want) {
    const g = this.g;
    for (const id of SKY_IDS) want[id] = g.islandOn || !!g.cityOn !== SKY[id].city ? '' : SKY[id].at;
  },
  talk12(c) { return c.def.sky && !this.st.flags['sp_' + c.id] ? this.evSky(c) : null; },

  async evSky(c) {
    const g = this.g, st = this.st, f = st.flags, d = st.daily, id = c.id, mv = MOVES[SKY[id].move];
    g.audio.meow(c.def.voice, 0.8, 0.14); c.cat.play('meow', 0.6);
    if (!f['met_' + id]) { for (const [w, t] of MEET[id]) await this.say(w, t); f['met_' + id] = 1; this.addRel(id, 5); }
    const v = await this.ask(`${c.name}（レベル ${c.def.lv}）`, [{ label: 'しょうぶを いどむ', sub: `かつと「${mv.name}」を おぼえる`, value: 'fight' }, { label: 'はなす', value: 'talk' }, { label: 'またね', value: null }]);
    if (v === 'talk') {
      const ls = TALK12[id](), k = 't_' + id; await this.say(c.name, ls[d[k] ? 1 : 0]); d[k] = 1;
      if (!d['tr_' + id]) { d['tr_' + id] = 1; this.addRel(id, 2); }
    } else if (v === 'fight') {
      const r = await this.fight(c, { lv: c.def.lv, intro: `${SKY[id].hint}で、${c.name}と しょうぶ！` });
      if (r === 'lose') { await this.say(c.name, LINES12[id].lose); this.addRel(id, 1); } else if (r === 'win') await this.evLearn(c);
    }
  },
  async evLearn(c) {
    const g = this.g, st = this.st, f = st.flags, id = c.id, mv = MOVES[SKY[id].move];
    await this.say(c.name, TEACH[id]);
    f['sp_' + id] = 1; c.cat.play('swipe', 0.5); await g.wait(0.45);
    g.player.cat.play('swipe', 0.5); g.battle.burst(g.player.pos, mv); g.ui.cutin(mv.name); g.audio.chime('win'); await g.wait(1.3);
    await this.say('', `${st.name}は、ひっさつわざ「${mv.name}」を おぼえた！\n${mv.info}。`);
    this.addRel(id, 20); this.xp(10);
    const next = SKY_IDS.find((k) => !f['met_' + k] && !f['sp_' + k]);
    if (this.nSky() >= SKY_IDS.length) {
      if (!f.skyAll) { f.skyAll = st.day; await this.say('', `ひっさつわざが ぜんぶ そろった。\n${st.name}も、りっぱな「そらねこ」だ！`); g.ui.toast('ひっさつわざを ぜんぶ おぼえた！「そらねこ」', 'love'); g.audio.chime('love'); this.xp(40); this.give('matatabi', 2); }
    } else if (next) await this.say(c.name, `${SKY[next].hint}にも、\nたかい ところの ねこが ${THERE[id]}。`);
  },
};
