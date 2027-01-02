// 「あたらしく なった ところ」の おしらせ。よみこんで さいしょの 1かいだけ だす（よんだ ばんごうは この きかいに おぼえる）
// あたらしく する ときは NEWS の いちばん うえに 1つ たす。v は まえより おおきい かず に する
const KEY = 'neko-no-machi-news';
const strong = (f) => !!f.sp_mikeba; // オーラを まとえる ひとにだけ みせる（3つめ：みせる じょうけん）
export const NEWS = [
  { v: 20270103, day: '2027ねん 1がつ', title: 'くもの くにに はねの なかま！', items: [
    ['はねの ねこと ひと', 'そらを たかく とぶと つく「くもの くに」に、はねの はえた ねこや ひとが くらしはじめた。そらを とびまわって いるよ。', strong],
    ['そらの できごと', 'おにごっこ、ゆうびん、はたおり、ほしの あかり、ちいさな ハネの とぶ れんしゅう。みんなを てつだうと、とくべつな おくりものが……？', strong],
  ] },
  { v: 20270102, day: '2027ねん 1がつ', title: 'あたらしい せかいが ひらいた！', items: [
    ['ゆきやま おんせんむら', 'まちの きたの「ロープウェイ」で いける ゆきの むら。そり、ろてんぶろ、ゆきがっせん。よなかに でる「ゆきおとこ」の しょうたいは……？'],
    ['にゃんこワン ぶとうじま', 'むらさきの オーラを まとって、ひるまに あきちの ちかくを あるいて みよう。ききゅうが むかえに きて、どうぶつたちの トーナメントに でられる。ゆうしょうすると……そらを とべる！', strong],
    ['ねこの おうこく', 'ねこじまの ぬしが むらさきの オーラを まとって しまに いくと、ねこだけの くにづくりが はじまる。おうさまに なると、しまを すきな ように かざれる。', strong],
    ['あたらしい ものがたり', 'ねこじまや、まちの そらにも、あたらしい できごとが ふえた。いろいろな ところを あるいて みよう。', (f) => !strong(f)],
    ['ねこ いがいの どうぶつ', 'いぬ、うさぎ、ハムスター、カメ、インコ…… あたらしい なかまが たくさん やって きた。'],
    ['ちいさな あそび', 'タイミング、れんだ、おぼえて まねっこ。あたらしい ばしょの あちこちで あそべる。'],
    ['エンディングが 3つ ふえた', 'メニューの「きろく」で たしかめられる。'],
  ] },
];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const read = () => { try { return +(localStorage.getItem(KEY) || 0); } catch (e) { return 0; } };
export const seenNews = () => { try { localStorage.setItem(KEY, String(NEWS[0].v)); } catch (e) { /* なし */ } };

// all：メニューから よんだ とき（よんだ あとでも だす）
export async function showNews(g, all) {
  const old = read(), see = (n) => n.items.some((i) => !i[2] || i[2](g.state.flags)), L = NEWS.filter((n) => (all || n.v > old) && see(n)); // みせる ものが ない おしらせは ださない
  if (!L.length) return; const ui = g.ui, root = el('div', 'news'), card = el('div', 'card news-c'); root.appendChild(card); card.appendChild(el('h2', '', 'あたらしく なった ところ'));
  const body = el('div', 'news-b'); card.appendChild(body); for (const n of L) { body.appendChild(el('p', 'news-d', n.day)); body.appendChild(el('h3', '', n.title)); for (const [t, x, when] of n.items) { if (when && !when(g.state.flags)) continue; const d = el('div', 'news-i'); d.append(el('b', '', t), el('span', '', x)); body.appendChild(d); } } const b = el('button', 'btn main', 'わかった！'); card.appendChild(b); document.getElementById('hud').parentNode.appendChild(root); g.audio.ui('open');
  await new Promise((res) => { const end = () => { if (!root.isConnected) return; root.remove(); ui.menu = null; seenNews(); res(); }; ui.menu = { tabs: [], i: 0, btns: [], focus: -1, over: { lock: true, close: end, input: (k) => { if (k.ok || k.act || k.cancel || k.menu) end(); else if (k.navY) body.scrollTop += k.navY * 90; } } }; b.addEventListener('click', end); });
}
