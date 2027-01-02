// まちの ねこたち と、ぷるぷるの にんげん
import * as THREE from './three.js';
import { Cat } from './cat.js';
import { Mover } from './player.js';
import { clamp, damp, angDiff, rand, pick } from './util.js';
import { CITY, ISLAND } from './areas.js';
import { wear } from './wear.js';
import { catWings, humanWings, halo } from './wings.js';

// ---- ねこ の とうじょう人物 ----
// like: すきな おくりもの／romance: カップルに なれる
export const CAST = {
  mugi: { name: 'ムギ', coat: 'chatora', body: 'normal', face: 'niko', seed: 11, lv: 2, voice: 1.12, vo: 'suzu', like: 'fish', romance: true, say: 'にゃ', spd: 1.1, atk: 0.82, hp: 0.9 },
  saba: { name: 'サバ', coat: 'saba', body: 'normal', face: 'tsuri', seed: 5, lv: 3, voice: 0.86, vo: 'kasure', like: 'fish', romance: true, say: 'ふん', atk: 1.1 },
  yuki: { name: 'ユキ', sex: 'f', coat: 'shiro', body: 'slim', face: 'tare', seed: 3, lv: 4, voice: 1.25, vo: 'amae', like: 'matatabi', romance: true, say: 'みゃ', spd: 1.2 },
  luna: { name: 'ルナ', sex: 'f', coat: 'point', body: 'slim', face: 'pacchiri', seed: 8, lv: 5, voice: 0.98, vo: 'siam', like: 'teaser', romance: true, say: 'なーお', def: 1.1 },
  hachi: { name: 'ハチ', coat: 'hachi', body: 'chubby', face: 'jito', seed: 2, lv: 3, voice: 0.95, vo: 'kuru', like: 'teaser', romance: true, collar: '#3f6fb0', say: 'にゃん' },
  mikeba: { name: 'ミケばあ', sex: 'f', coat: 'mike', body: 'chubby', face: 'niko', seed: 7, lv: 6, voice: 0.78, vo: 'oldie', like: 'matatabi', say: 'ふぉふぉ', def: 1.2 },
  chibi: { name: 'チビ', coat: 'gray', body: 'normal', face: 'bikkuri', seed: 4, lv: 1, voice: 1.6, vo: 'koneko', like: 'teaser', scale: 0.62, say: 'みー' },
  gonzo: { name: 'ゴンゾウ', coat: 'kiji', body: 'round', face: 'kizu', seed: 9, lv: 7, voice: 0.62, vo: 'hikui', like: 'fish', scale: 1.2, say: 'グルル', atk: 1.1, hp: 1.15, boss: true },
  nagi: { name: 'ナギ', sex: 'f', coat: 'sabi', body: 'slim', face: 'tsuri', seed: 14, lv: 5, voice: 1.05, vo: 'siam', like: 'fish', romance: true, say: 'なーん', spd: 1.15 },
  maru: { name: 'マル', coat: 'cream', body: 'round', face: 'jito', seed: 17, lv: 4, voice: 0.88, vo: 'hikui', like: 'kai', romance: true, scale: 1.1, collar: '#2f4a7a', say: 'むにゃ', hp: 1.2, spd: 0.8 },
  mame: { name: 'マメ', coat: 'hachi', body: 'normal', face: 'pacchiri', seed: 31, lv: 1, voice: 1.75, vo: 'koneko', like: 'fish', scale: 0.5, say: 'ぴー' },
  ryu: { name: 'リュウ', coat: 'kuro', body: 'normal', face: 'muttsuri', seed: 19, lv: 9, voice: 0.7, vo: 'kasure', like: 'matatabi', scale: 1.14, say: 'フッ', atk: 1.05, spd: 1.2, boss: true },
  // まちの してんのう（なわばりの くいを まもっている）
  ibuki: { name: 'イブキ', title: 'はやての イブキ', coat: 'gray', body: 'slim', face: 'tsuri', seed: 51, lv: 5, voice: 0.97, vo: 'suzu', like: 'fish', say: 'ヒュッ', spd: 1.35, hp: 0.85, boss: true, king: true },
  daigo: { name: 'ダイゴ', title: 'いわの ダイゴ', coat: 'hachi', body: 'round', face: 'muttsuri', seed: 52, lv: 7, voice: 0.6, vo: 'hikui', like: 'fish', scale: 1.2, say: 'ムゥ', def: 1.15, hp: 1.05, spd: 0.7, boss: true, king: true },
  shino: { name: 'シノ', title: 'かげの シノ', sex: 'f', coat: 'kuro', body: 'slim', face: 'jito', seed: 53, lv: 9, voice: 1.03, vo: 'kasure', like: 'matatabi', say: '……', spd: 1.3, hp: 0.88, boss: true, king: true },
  gou: { name: 'ゴウ', title: 'いかずちの ゴウ', coat: 'cream', body: 'chubby', face: 'kizu', seed: 54, lv: 11, voice: 0.68, vo: 'hikui', like: 'fish', scale: 1.14, say: 'ガウッ', atk: 1.1, hp: 0.92, boss: true, king: true },
  // まいごの ねこ と、となりの「ひかりまち」の ねこたち
  kohaku: { name: 'コハク', sex: 'f', coat: 'chatora', body: 'slim', face: 'tare', seed: 61, lv: 2, voice: 1.35, vo: 'amae', like: 'teaser', scale: 0.9, collar: '#ff7fa8', say: 'みぃ' },
  jazz: { name: 'ジャズ', coat: 'kuro', body: 'slim', face: 'wink', seed: 62, lv: 8, voice: 0.82, vo: 'siam', like: 'fish', say: 'なぁーお', spd: 1.15, city: true },
  coco: { name: 'ココ', sex: 'f', coat: 'point', body: 'round', face: 'pacchiri', seed: 63, lv: 5, voice: 1.2, vo: 'kuru', like: 'teaser', collar: '#ffd028', say: 'にゃふ', hp: 1.15, city: true },
  ame: { name: 'アメ', sex: 'f', coat: 'gray', body: 'slim', face: 'tare', seed: 71, lv: 3, voice: 1.25, vo: 'amae', like: 'fish', scale: 0.92, say: 'にゃう…', hp: 0.85 },
  dobu: { name: 'ドブ', coat: 'kiji', body: 'chubby', face: 'yori', seed: 65, lv: 12, voice: 0.66, vo: 'kasure', like: 'fish', scale: 1.1, say: 'ガルル', atk: 1.12, def: 1.05, city: true },
  ginji: { name: 'ギンジ', coat: 'saba', body: 'chubby', face: 'muttsuri', seed: 64, lv: 10, voice: 0.72, vo: 'oldie', like: 'fish', scale: 1.12, say: 'おう', def: 1.1, city: true },
  nora1: { name: 'のらの トラ', coat: 'kiji', body: 'slim', face: 'muttsuri', seed: 21, lv: 2, voice: 0.9, vo: 'kasure', stray: true, say: 'シャー' },
  nora2: { name: 'のらの クロ', coat: 'kuro', body: 'normal', face: 'yori', seed: 22, lv: 3, voice: 0.8, vo: 'hikui', stray: true, say: 'ウー' },
  nora3: { name: 'のらの ブチ', sex: 'f', coat: 'hachi', body: 'chubby', face: 'bikkuri', seed: 23, lv: 4, voice: 0.89, vo: 'kasure', stray: true, say: 'フーッ' },
  // ---- ねこじまの ねこたち（island: true。しまに いる ときだけ でる） ----
  iwao: { name: 'イワオ', coat: 'kuro', body: 'chubby', face: 'muttsuri', seed: 81, lv: 9, voice: 0.62, vo: 'hikui', like: 'fish', scale: 1.22, say: 'ヴゥ……', atk: 1.15, def: 1.2, hp: 1.35, island: true, title: 'しまの ぬし' },
  funa: { name: 'フナじい', coat: 'kiji', body: 'slim', face: 'jito', seed: 82, lv: 7, voice: 0.7, vo: 'oldie', like: 'fish', scale: 1.02, say: 'ふぉっふぉ', def: 1.1, island: true },
  shio: { name: 'シオ', sex: 'f', coat: 'gray', body: 'slim', face: 'pacchiri', seed: 83, lv: 5, voice: 1.2, vo: 'siam', like: 'fish', scale: 0.95, say: 'にゃーお', spd: 1.2, island: true },
  nami: { name: 'ナミ', sex: 'f', coat: 'point', body: 'normal', face: 'tare', seed: 84, lv: 4, voice: 1.1, vo: 'amae', like: 'kai', scale: 0.98, say: 'なぁん', island: true },
  kombu: { name: 'コンブ', coat: 'hachi', body: 'chubby', face: 'niko', seed: 85, lv: 6, voice: 0.85, vo: 'hikui', like: 'fish', scale: 1.12, say: 'もぐ', hp: 1.2, island: true },
  ebi: { name: 'エビ', coat: 'chatora', body: 'slim', face: 'bikkuri', seed: 86, lv: 2, voice: 1.4, vo: 'koneko', like: 'kai', scale: 0.72, say: 'みゃ！', spd: 1.25, island: true },
  uni: { name: 'ウニ', coat: 'kuro', body: 'normal', face: 'tsuri', seed: 87, lv: 6, voice: 0.95, vo: 'kasure', like: 'fish', scale: 1.0, say: 'フン', atk: 1.1, island: true },
  tako: { name: 'タコ', sex: 'f', coat: 'sabi', body: 'normal', face: 'jito', seed: 88, lv: 5, voice: 1.0, vo: 'hikui', like: 'kai', scale: 0.97, say: 'んー', island: true },
  wakame: { name: 'ワカメ', sex: 'f', coat: 'mike', body: 'normal', face: 'niko', seed: 89, lv: 4, voice: 1.15, vo: 'amae', like: 'fish', scale: 0.94, say: 'にゃふ', island: true },
  hotate: { name: 'ホタテ', coat: 'cream', body: 'chubby', face: 'tare', seed: 90, lv: 5, voice: 0.8, vo: 'hikui', like: 'fish', scale: 1.08, say: 'ぷぅ', hp: 1.15, island: true },
  // ---- うらやまと ねこがわの ねこ ----
  yama: { name: 'ヤマ', coat: 'kiji', body: 'chubby', face: 'kizu', seed: 91, lv: 8, voice: 0.66, vo: 'kasure', like: 'matatabi', scale: 1.18, say: 'ガルル', atk: 1.1, def: 1.1, hp: 1.25, title: 'うらやまの ヤマ' },
  ayu: { name: 'アユ', sex: 'f', coat: 'hachi', body: 'slim', face: 'pacchiri', seed: 92, lv: 4, voice: 1.18, vo: 'suzu', like: 'fish', scale: 0.93, say: 'みゃお', spd: 1.1 },
  // ---- たかい ところの ねこ（sky: true。したには おりてこない。story12.js） ----
  yuge: { name: 'ユゲ', coat: 'shiro', body: 'round', face: 'tare', seed: 101, lv: 5, voice: 1.1, vo: 'amae', like: 'fish', scale: 1.05, say: 'ふわぁ', hp: 1.1, spd: 0.85, sky: true, title: 'せんとうの ユゲ' },
  kozue: { name: 'コズエ', sex: 'f', coat: 'mike', body: 'slim', face: 'pacchiri', seed: 102, lv: 6, voice: 1.18, vo: 'suzu', like: 'matatabi', say: 'なぁん', spd: 1.2, sky: true, title: 'くすのきの コズエ' },
  ten: { name: 'テン', coat: 'chatora', body: 'normal', face: 'niko', seed: 103, lv: 7, voice: 0.74, vo: 'oldie', like: 'fish', say: 'カカッ', spd: 1.15, sky: true, title: 'おおやねの テン' },
  tsubasa: { name: 'ツバサ', coat: 'saba', body: 'slim', face: 'tsuri', seed: 104, lv: 9, voice: 0.9, vo: 'kasure', like: 'teaser', say: 'ニャッ', atk: 1.1, spd: 1.2, sky: true, title: 'おくじょうの ツバサ' },
  akari: { name: 'アカリ', sex: 'f', coat: 'cream', body: 'normal', face: 'bikkuri', seed: 105, lv: 11, voice: 1.3, vo: 'amae', like: 'kai', say: 'にゃっ', spd: 1.1, sky: true, title: 'とうだいの アカリ' },
  stella: { name: 'ステラ', sex: 'f', coat: 'kuro', body: 'slim', face: 'pacchiri', seed: 106, lv: 14, voice: 1.02, vo: 'siam', like: 'matatabi', say: '……にゃ', def: 1.1, spd: 1.1, city: true, sky: true, title: 'タワーの ステラ' },
  // ---- にしの おかの ねこ ----
  gin: { name: 'ギン', coat: 'gray', body: 'slim', face: 'jito', seed: 93, lv: 6, voice: 0.8, vo: 'hikui', like: 'fish', scale: 1.08, say: 'ニャッ', atk: 1.05, def: 1.05, title: 'にしのおかの ギン' },
  momo: { name: 'モモ', sex: 'f', coat: 'cream', body: 'round', face: 'pacchiri', seed: 94, lv: 2, voice: 1.4, vo: 'koneko', like: 'teaser', scale: 0.72, say: 'みゃ', spd: 1.15 },
  // ---- ひがし ひかりの ねこ ----
  hime: { name: 'ヒメ', sex: 'f', coat: 'shiro', body: 'slim', face: 'pacchiri', seed: 95, lv: 5, voice: 1.25, vo: 'suzu', like: 'teaser', collar: '#ff8fb4', say: 'にゃーん', spd: 1.05, city: true },
  kuma: { name: 'クマ', coat: 'kuro', body: 'chubby', face: 'muttsuri', seed: 96, lv: 9, voice: 0.6, vo: 'hikui', like: 'fish', scale: 1.15, say: 'グルル', atk: 1.1, def: 1.05, hp: 1.2, city: true, title: 'せんとうの クマ' },
};

// いばしょ：[x, y, z, 向き, ひろさ, しせい]
const A = (x, y, z, yaw = 0, r = 2, poses = ['sit', 'stand', 'loaf']) => ({ x, y, z, yaw, r, poses });
// ひかりまちの ばしょ（まちの まんなかからの きょり）
export { CITY, ISLAND };
const H = (x, y, z, ...a) => A(x + CITY.x, y, z + CITY.z, ...a);
const I = (x, y, z, ...a) => A(x + ISLAND.x, y, z + ISLAND.z, ...a);
export const ANCHORS = {
  mugiDay: A(-7.4, 0, -1.4, 0.6, 2.2), mugiLot: A(12.4, 0, 29.2, -1.2, 2), mugiStart: A(0.9, 0, 33.2, 0, 0, ['sit']),
  sabaAlley: A(-19, 0, -13.2, 1.57, 2.5, ['sit', 'stand']), sabaLot: A(10.6, 0, 31.6, 1.4, 1.2, ['sit']),
  yukiShrine: A(-34.2, 0, -31.5, 0, 2.5, ['sit', 'loaf', 'stand']), yukiLot: A(15.4, 0, 28.4, -2.2, 1, ['sit']),
  lunaDay: A(30.5, 0, -17.2, 0, 2.2, ['sit', 'loaf']), lunaRoof: A(32, 5.6, -27, 0, 2.5, ['sit', 'loaf']), lunaLot: A(15.8, 0, 31.4, -1.7, 1, ['sit']),
  hachiYard: A(11.4, 0, -19.4, 0, 1.6, ['sit', 'loaf', 'stand']), hachiBed: A(9.7, 3.13, -22.0, 0, 0, ['sleep']),
  mikeEngawa: A(-15.6, 0.45, -21.9, 0, 0.6, ['loaf', 'sit']), mikeLot: A(13.5, 0, 30, 0, 0, ['sit']), mikeLotDay: A(9.2, 0, 28.6, 1, 1.2, ['loaf', 'sit']),
  chibiPark: A(-29, 0, 24.5, 0, 3.5, ['stand', 'sit']), chibiSlide: A(-24, 1.6, 21.1, 0, 0, ['crouch']), chibiLot: A(12.4, 0, 31.2, 1.2, 0.8, ['sit']),
  gonzoPipe: A(17.2, 2.06, 34.08, -1.57, 0, ['sit']), gonzoLot: A(18.9, 0, 29.9, -1.57, 0, ['stand']), gonzoAlley: A(15.4, 0, -13.4, -1.57, 1.6, ['loaf', 'sit']),
  // みなとと 駅
  nagiIchiba: A(-20.6, 0.02, 70.9, 0.6, 1.4, ['sit', 'stand', 'loaf']), nagiQuay: A(-12.5, 0.02, 75.0, 0, 0.8, ['sit', 'loaf']),
  maruHome: A(24.6, 0.9, 52.0, Math.PI, 1.0, ['loaf', 'sit']), maruNight: A(20.9, 0.9, 53.3, Math.PI, 0, ['sleep']),
  mameBox: A(-20.6, 0.03, 12.62, 0, 0, ['crouch']), mameNagi: A(-19.6, 0.02, 71.4, 0.6, 1.0, ['stand', 'sit']), mameTome: A(-13.0, 0.45, -21.9, 0, 0.4, ['sit', 'loaf']),
  mameLot: A(11.6, 0, 28.6, 0.4, 0.9, ['stand', 'sit']), mameYard: A(12.6, 0, -19.6, 0, 1.0, ['stand', 'sit']),
  ryuMole: A(7, 0.3, 91.6, Math.PI, 0, ['sit']), ryuPort: A(2.4, 0.02, 70.2, Math.PI, 1.5, ['sit', 'loaf']),
  // 雨やどり
  mugiRain: A(-12.9, 0, -2.65, 0, 0, ['loaf']), lunaRain: A(35.4, 0, 27.6, -1.57, 1.0, ['loaf', 'sit']), hachiRain: A(10.4, 0, -21.95, 0, 0.3, ['loaf']),
  chibiRain: A(-24, 0, 21.1, 0, 0, ['loaf']), yukiRain: A(-36.4, 0.5, -35.4, 0, 0.3, ['loaf']), sabaRain: A(-31.5, 0, 2.5, 3.14, 0, ['loaf']), mikeRain: A(-15.6, 0.45, -21.9, 0, 0.6, ['loaf']),
  // こねこたち
  kidPlay0: A(10.6, 0, 30.4, 0.4, 2.6, ['stand', 'sit', 'crouch']), kidPlay1: A(12.6, 0, 32.4, -0.6, 2.6, ['stand', 'sit']), kidPlay2: A(14.6, 0, 30.0, 1.2, 2.6, ['sit', 'stand', 'loaf']),
  kidG0: A(11.6, 0, 30.4, 0.4, 2.4), kidG1: A(-17.6, 0.02, 71.0, 0.6, 1.4), kidG2: A(2.2, 0, -1.6, 0, 2.2), kidGN0: A(12.6, 0, 32.2, 0, 0.8), kidGN1: A(-13.6, 0.02, 74.6, 0, 0.5, ['sit', 'loaf']), kidGN2: A(-7.2, 0, -2.2, 0, 0.8, ['loaf', 'sit']),
  // みなとまつり
  matsuri0: A(5.7, 0.3, 90.6, 0, 0, ['sit']), matsuri1: A(6.4, 0.3, 91.0, 0, 0, ['sit']), matsuri2: A(5.35, 0.3, 91.7, 0, 0, ['sit']), matsuri3: A(5.5, 0.3, 89.5, 0, 0, ['sit']), matsuri4: A(6.3, 0.3, 89.7, 0, 0, ['sit']),
  matsuri5: A(7.85, 0.3, 88.9, 0, 0, ['sit']), matsuri6: A(8.65, 1.15, 90.4, 0, 0, ['sit']), matsuri7: A(8.65, 1.15, 89.4, 0, 0, ['sit']), matsuri8: A(5.6, 0.3, 88.4, 0, 0, ['sit']), matsuri9: A(7.4, 0.3, 88.5, 0, 0, ['sit']), matsuri10: A(8.65, 1.15, 88.4, 0, 0, ['loaf']),
  matsuriM: A(7.4, 0.3, 91.7, -0.3, 0, ['sit']), ryuEki: A(17.6, 0.9, 51.4, 1.57, 0, ['stand']),
  heirPipe: A(17.2, 2.06, 34.08, -2.4, 0, ['sit']),
  // してんのう
  ibukiAt: A(-31.6, 0, -13.3, 1.2, 0.8, ['sit', 'stand']), daigoAt: A(33.8, 0, -13.7, -1.57, 0.5, ['sit', 'loaf']), shinoAt: A(-19.6, 0, 35.9, -0.6, 0.6, ['sit', 'stand']), gouAt: A(8.0, 0, 34.9, 0.8, 0.5, ['stand', 'sit']),
  // コハク と、ひかりまちの ねこ
  kohakuEki: A(19.4, 0.02, 60.4, 0.3, 0, ['sit', 'crouch']), kohakuHome: H(24.0, 0, 21.5, -0.6, 1.3, ['sit', 'loaf', 'stand']),
  jazzDay: H(26.5, 3.3, -20.6, 0, 0, ['loaf', 'sleep']), jazzNight: H(18.2, 0, -16.2, 0, 1.0, ['sit', 'stand']),
  cocoCafe: H(14.4, 0.02, -9.2, 0.2, 1.2, ['loaf', 'sit', 'stand']), cocoBed: H(11.0, 0.02, -12.6, 0.6, 0, ['sleep']),
  ginjiShop: H(-7.2, 0, 5.6, 0.6, 0.7, ['sit', 'loaf']), ginjiNight: H(-11.6, 0, 5.2, 3.14, 0.4, ['loaf', 'sit']),
  ameEki: A(21.2, 0, 55.4, 0.8, 0.5, ['loaf', 'sit']), amePark: A(-38.4, 0.45, 29.7, 1.57, 0, ['loaf', 'sit']),
  dobuLot: H(-24, 0, -30, 0.8, 2.5, ['stand', 'sit']), dobuBox: H(-10.7, 2.9, -28.5, 0.4, 0, ['sleep', 'loaf']),
  nora1: A(-8.4, 0, -13.2, 1.57, 2.2, ['stand', 'sit']), nora2: A(13, 0, -13.5, -1.57, 2, ['stand', 'sit']), nora3: A(33, 0, -18.4, 0, 2.5, ['stand', 'sit']),
  // ---- ねこじま ----
  iwaoRock: I(14.5, 1.25, -10.4, 0, 0, ['loaf', 'sit']), iwaoCave: I(33.5, 0, -11.5, -2.2, 0.6, ['loaf', 'sit']),
  funaJizo: I(-7.6, 0, -9.7, 0.8, 0.5, ['loaf', 'sit']), funaHill: I(1.6, 4.96, -20.4, 0, 0.5, ['sit', 'loaf']),
  shioPier: I(-1.0, 0.37, 29.5, 2.6, 0.8, ['sit', 'stand']), shioIso: I(26.2, 0, 15.3, 0.6, 1.2, ['stand', 'sit']),
  namiObaa: I(3.6, 0, 9.5, -1.57, 0.6, ['sit', 'loaf']), namiPlaza: I(-2.5, 0, 1.0, 0.4, 1.4, ['sit', 'loaf']),
  kombuHimono: I(-15.6, 0, 4.5, -1.57, 0.8, ['sit', 'loaf']), kombuObaa: I(4.4, 0, 12.6, -2.4, 0.5, ['loaf', 'sit']),
  ebiPlaza: I(3.2, 0, -1.0, -0.6, 2.4, ['stand', 'sit']), ebiWreck: I(-33, 0.62, 14.5, 1.57, 1.0, ['stand', 'sit']),
  uniArena: I(11.5, 0, -5.5, 1.2, 1.2, ['stand', 'sit']), uniCave: I(27.5, 0, -7.5, 2.6, 0.8, ['sit', 'loaf']),
  takoWreck: I(-37.5, 0.62, 13.2, 0.9, 0.6, ['loaf', 'sit']), takoVillage: I(-26, 0, 5.5, 1.57, 1.0, ['sit', 'loaf']),
  wakameObaa: I(2.6, 0, 7.4, -1.2, 0.5, ['sit', 'loaf']), wakameHill: I(-2.2, 4.96, -20.6, 0.3, 0.6, ['loaf', 'sit']),
  hotateIso: I(22.5, 0, 17.5, 0, 1.0, ['loaf', 'sit']), hotatePlaza: I(-5.5, 0, 4.0, 1.2, 0.8, ['loaf', 'sit']),
  islandLot: I(14.5, 0, -6.5, 0, 3.2, ['sit', 'stand']),
  // ---- うらやま・ねこがわ ----
  yamaRock: A(-7, 7.1, -92, 0.3, 0, ['loaf', 'sit']), yamaKoya: A(-24.0, 3.6, -91.8, 0, 0.5, ['loaf', 'sit']), yamaTree: A(-20.8, 3.6, -80.0, 0.6, 0.8, ['sit', 'loaf']),
  ayuKawara: A(75.6, -0.24, 20, -0.3, 1.2, ['stand', 'sit']), ayuUnder: A(76.6, -0.24, 0.8, -1.57, 0.6, ['loaf', 'sit']), ayuDote: A(65, 1.21, 12, 1.57, 1.0, ['sit', 'loaf']),
  // ---- たかい ところ（けんかの とき じぶんが たつ ところは battle.js の SKY） ----
  sentoUe: A(25.5, 7.6, -8.0, Math.PI, 0, ['loaf', 'sit']), kusuUe: A(-21.5, 10.5, -82, -1.57, 0, ['sit', 'loaf']), jinjaUe: A(-34.4, 5.3, -38.75, -1.57, 0, ['sit', 'loaf']),
  biruUe: A(40, 8.5, 7.0, Math.PI, 0, ['sit', 'stand']), todaiUe: A(7.6, 10.9, 99.1, -1.57, 0, ['sit', 'loaf']), towerUe: A(484.6, 36, -213, -1.57, 0, ['sit', 'loaf']),
  // ---- にしの おか ----
  ginIshi: A(-100, 7.2, 13.5, 1.57, 0, ['loaf', 'sit']), ginPark: A(-91.2, 4.8, -24.0, 0, 0.8, ['loaf', 'sit']), ginDokan: A(-78.6, 3.6, 31.0, 0, 0.5, ['loaf', 'sit']),
  momoDokan: A(-76.2, 3.6, 26.5, 1.57, 0.6, ['sit', 'stand', 'loaf']), momoHouse: A(-70.7, 2.4, 21.6, 0, 0.6, ['sit', 'stand']),
  // ---- ひがし ひかり ----
  himeShop: H(76.5, 0, 5.3, Math.PI, 0.8, ['sit', 'loaf', 'stand']), himeSakura: H(80.6, 0, 13.6, 1.57, 0.9, ['sit', 'loaf']), himeRouka: H(48, 3.25, 23.2, 0, 1.2, ['loaf', 'sleep']),
  kumaBoiler: H(59.2, 1.0, 18.6, -1.57, 0.5, ['loaf', 'sit']), kumaYu: H(47.5, 0, 5.4, Math.PI, 0.8, ['sit', 'loaf']),
};

const _d = new THREE.Vector3();

export class NpcCat {
  constructor(id, game) {
    const def = (this.def = CAST[id]);
    this.id = id; this.name = def.name; this.game = game;
    this.cat = new Cat(def.coat, { seed: def.seed, scale: def.scale || 1, low: true, body: def.body, face: def.face, sex: def.sex, kind: def.kind });
    if (def.wear) wear(this.cat, def.wear, { color: def.wc });
    if (def.wings) catWings(this.cat, def.wings, def.wingS);
    if (def.collar) this.cat.setCollar(def.collar);
    this.m = new Mover(game.town.col); this.m.size = def.scale || 1;
    this.active = false; this.mode = 'idle'; this.pose = 'sit'; this.t = rand(1, 5); this.anchor = null; this.anchorKey = '';
    this.tx = 0; this.tz = 0; this.stuck = 0; this.dist = 99; this.tail = undefined; this.hold = false; this.goRes = null; this.walkSpeed = 1.05; this.lost = 0;
    this.cat.group.visible = false;
    game.scene.add(this.cat.group);
  }
  get pos() { return this.m.pos; }
  // いばしょ を かえる（その場に あらわれる）
  setAnchor(key, force) {
    if (!key) { this.active = false; this.anchorKey = ''; this.cat.group.visible = false; return; }
    if (key === this.anchorKey && !force) return;
    const a = ANCHORS[key]; this.anchorKey = key; this.anchor = a; this.active = true;
    this.place(a.x, a.y, a.z, a.yaw);
    this.mode = 'idle'; this.pose = a.poses[0]; this.t = rand(2, 6);
  }
  place(x, y, z, yaw = this.m.yaw) {
    const col = this.m.col, n = col.ground(x, z, y + 0.02, 0.1, 0.03), g = Math.abs(n - y) < 0.12 ? n : col.ground(x, z, y + 0.4, 0.5, 0.03);
    this.m.place(x, Math.abs(g - y) < 0.8 ? g : y, z, yaw);
    this.cat.group.position.copy(this.m.pos); this.cat.group.rotation.y = yaw;
  }
  face(x, z) { this.m.yaw = Math.atan2(x - this.m.pos.x, z - this.m.pos.z); }
  // 台本用：その場所まで あるく
  goTo(x, z, speed = 1.6) { this.mode = 'goto'; this.tx = x; this.tz = z; this.t = 7; this.stuck = 0; this.walkSpeed = speed; return new Promise((r) => { this.goRes = r; }); }
  // いまの場所を いばしょに する
  stayHere() { const p = this.m.pos; this.anchor = { x: p.x, y: p.y, z: p.z, yaw: this.m.yaw, r: 1.2, poses: ['sit', 'stand', 'loaf'] }; this.anchorKey = '~'; }
  follow(on) { if (on) { this.active = true; this.mode = 'follow'; if (!this.anchor) this.stayHere(); } else { this.mode = 'idle'; this.stayHere(); this.walkSpeed = 1.05; this.pose = 'sit'; } this.t = 2; this.lost = 0; }

  update(dt, g) {
    if (!this.active) return;
    const m = this.m, pl = g.player, p = pl.pos, col = m.col;
    const fan = this.rank !== undefined && this.mode === 'follow' ? (this.rank - 1) * 0.34 : 0; // こねこは よこに ならぶ
    const dx = p.x + Math.cos(pl.m.yaw) * fan - m.pos.x, dz = p.z - Math.sin(pl.m.yaw) * fan - m.pos.z, dy = p.y - m.pos.y, d = Math.hypot(dx, dz);
    this.dist = Math.hypot(d, dy);
    const vis = this.dist < 42; this.cat.group.visible = vis;
    if (!vis && this.mode !== 'follow' && this.mode !== 'goto') return;
    let wx = 0, wz = 0, max = 0, jump = false, pose = this.pose, lookYaw = 0, lookPitch = 0;
    const night = g.env.night > 0.5;
    if (this.hold) { /* 台本が うごかす */ }
    else if (this.mode === 'idle') {
      this.t -= dt;
      const a = this.anchor;
      if (this.t <= 0) {
        const sleepy = (g.state.clock > 22.5 || g.state.clock < 4.8) && !a.keepAwake && a.poses[0] !== 'crouch';
        if (sleepy) { this.pose = 'sleep'; this.t = 20; }
        else if (a.r > 0.3 && Math.random() < 0.55) {
          const an = Math.random() * 6.283, rr = rand(0.6, a.r);
          this.tx = a.x + Math.cos(an) * rr; this.tz = a.z + Math.sin(an) * rr;
          this.mode = 'walk'; this.t = 6; this.stuck = 0; this.pose = 'stand'; this.walkSpeed = rand(0.8, 1.2);
        } else { this.pose = pick(a.poses); this.t = rand(4, 11); }
      }
      if (this.dist < 3.2 && this.pose !== 'sleep') { lookYaw = angDiff(m.yaw, Math.atan2(dx, dz)); lookPitch = Math.atan2(dy + 0.05, Math.max(d, 0.2)); if (Math.abs(lookYaw) > 1.2 && this.pose === 'stand') m.yaw += clamp(lookYaw, -2 * dt, 2 * dt); }
    } else if (this.mode === 'walk' || this.mode === 'goto') {
      const tx = this.tx - m.pos.x, tz = this.tz - m.pos.z, td = Math.hypot(tx, tz);
      this.t -= dt; if (m.blocked) this.stuck += dt;
      const ahead = col.ground(m.pos.x + (tx / (td || 1)) * 0.3, m.pos.z + (tz / (td || 1)) * 0.3, m.pos.y + 0.1, 0.25, 0.03);
      const cliff = this.mode === 'walk' && ahead < m.pos.y - 0.3;
      if (td < 0.18 || this.t <= 0 || this.stuck > 0.6 || cliff) {
        if (this.mode === 'goto') { if (td > 0.5) this.place(this.tx, m.pos.y, this.tz); const r = this.goRes; this.goRes = null; this.mode = 'idle'; this.t = 99; this.pose = 'stand'; this.hold = true; if (r) r(); }
        else { this.mode = 'idle'; this.t = rand(3, 9); this.pose = pick(this.anchor.poses); }
      } else { wx = tx / td; wz = tz / td; max = this.walkSpeed; pose = 'stand'; }
    } else if (this.mode === 'follow') {
      pose = 'stand';
      if (d > 0.95 + (this.rank === 1 ? 0.25 : 0) || Math.abs(dy) > 0.5) {
        wx = dx / (d || 1); wz = dz / (d || 1); max = d > 3.5 ? 4.6 : d > 1.6 ? 2.2 : 1.2;
        if (d < 0.5) max = 0;
        if (m.grounded && dy > 0.3 && d < 2.6 && (m.blocked || d < 1.2)) jump = true;
        if (m.blocked || Math.abs(dy) > 1.2) this.lost += dt; else this.lost = Math.max(0, this.lost - dt * 2);
      } else { this.lost = 0; if (pl.pose !== 'stand' && !pl.moving) pose = pl.pose === 'sit' ? 'sit' : 'loaf'; lookYaw = angDiff(m.yaw, Math.atan2(dx, dz)); }
      // はなれすぎたら、そばに あらわれる
      if ((this.dist > 13 || this.lost > 2.2) && pl.m.grounded) {
        const bx = p.x - Math.sin(pl.m.yaw) * 0.5, bz = p.z - Math.cos(pl.m.yaw) * 0.5;
        const gy = col.ground(bx, bz, p.y + 0.2, 0.3, 0.03);
        if (Math.abs(gy - p.y) < 0.3) { this.place(bx, gy, bz, pl.m.yaw); this.lost = 0; }
      }
    }
    m.step(dt, wx, wz, max, { jump, jumpCut: false });
    this.cat.group.position.set(m.pos.x, m.visY + (this.yOff || 0), m.pos.z); this.cat.group.rotation.y = m.yaw;
    if (this.lookAt) { const lx = this.lookAt.x - m.pos.x, lz = this.lookAt.z - m.pos.z; lookYaw = angDiff(m.yaw, Math.atan2(lx, lz)); lookPitch = 0; }
    if (vis) this.cat.update(dt, { speed: m.speed, vy: m.vy, grounded: m.grounded, yawRate: m.yawRate, landV: m.landV, pose: this.forcePose || pose, lookYaw, lookPitch, tail: this.tail, night });
    if (vis && this.cat.wings) this.cat.wings.update(dt, this.yOff > 0.04 || !m.grounded);
  }
}

// ---- ぷるぷるの にんげん ----
const SPH = new THREE.SphereGeometry(1, 18, 12);
const HALF = new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
const SKIRT = new THREE.CylinderGeometry(0.15, 0.25, 0.3, 20, 1); // ワンピースの すそ
const _mats = new Map();
const jelly = (c) => { let m = _mats.get(c); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.38, metalness: 0 }); _mats.set(c, m); } return m; };
function part(parent, geo, color, x, y, z, sx, sy, sz) {
  const m = new THREE.Mesh(geo, jelly(color)); m.position.set(x, y, z); m.scale.set(sx, sy ?? sx, sz ?? sx); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

export const PEOPLE = {
  tome: { name: 'トメさん', h: 1.4, body: '#8a76a8', legs: '#55505f', skin: '#f1d2b4', hair: '#dcdcdc', bun: true, apron: '#efe6d2', shoe: '#6a5a4a', voice: 2 },
  gen: { name: 'ゲンさん', h: 1.66, body: '#f1f1ea', legs: '#3a3f4c', skin: '#e2b189', hair: '#2a2622', band: '#ffffff', apron: '#22365f', wide: 1.18, shoe: '#f1f1ea', voice: 1 },
  sora: { name: 'ソラ', h: 1.06, body: '#f0c83c', legs: '#3f6fb0', skin: '#f4d6b8', hair: '#3a2a20', cap: '#e0503c', shoe: '#ffffff', voice: 2 },
  eki: { name: 'えきちょうさん', h: 1.58, body: '#2b3f63', legs: '#26324a', skin: '#efcaa6', hair: '#d8d8d8', cap: '#22304c', shoe: '#1c1c20', wide: 1.12, voice: 0 },
  mas: { name: 'マスター', h: 1.6, body: '#ffffff', legs: '#2f3a4a', skin: '#f0cfa8', hair: '#8a8a90', apron: '#1f8a6a', shoe: '#3a2a20', voice: 0 },
  hon: { name: 'つくしさん', h: 1.46, body: '#5a6ad0', legs: '#4a4038', skin: '#f1d2b4', hair: '#f4f4f4', apron: '#ffd890', shoe: '#6a5a4a', voice: 0 },
  ban: { name: 'マツさん', h: 1.48, body: '#ff8fae', legs: '#5a4a8a', skin: '#f4d6b8', hair: '#5a4030', bun: true, apron: '#ffffff', shoe: '#e0503c', wide: 1.15, voice: 2 },
  ten: { name: 'てんちょう', h: 1.58, body: '#ffffff', legs: '#33363f', skin: '#f0cfa8', hair: '#2a2622', apron: '#2fb060', shoe: '#222222', voice: 0 },
  kacho: { name: 'かちょう', h: 1.6, body: '#4a5a8a', legs: '#33405f', skin: '#eec8a0', hair: '#4a4a50', shoe: '#1c1c20', wide: 1.16, voice: 1 },
  // てんばんの おきゃくさん（story3.js の GUESTS と おなじ ならび）
  guest0: { name: 'おきゃくさん', h: 1.36, body: '#c88ac0', legs: '#6a5a78', skin: '#f4d6b8', hair: '#e6e2dc', bun: true, shoe: '#8a4a3a', voice: 2 },
  guest1: { name: 'おきゃくさん', h: 1.05, body: '#ffb03a', legs: '#3a4a7a', skin: '#f6d8ba', hair: '#4a3020', cap: '#2f80f0', shoe: '#ffffff', voice: 2 },
  guest2: { name: 'おきゃくさん', h: 1.56, body: '#5a6a8c', legs: '#3c4460', skin: '#efcaa6', hair: '#2a2622', shoe: '#33302e', voice: 0 },
  guest3: { name: 'おきゃくさん', h: 1.5, body: '#e8604a', legs: '#4a4a52', skin: '#efcaa6', hair: '#6a4a30', cap: '#3a9a6a', shoe: '#e0b04a', voice: 0 },
  guest4: { name: 'おきゃくさん', h: 1.46, body: '#7ad09a', legs: '#4a4040', skin: '#f1d2b4', hair: '#4a3428', bun: true, shoe: '#c8303c', voice: 2 },
  // ひかりまちの ひと
  yui: { name: 'ユイ', h: 1.12, body: '#ff8fb4', legs: '#5a78c8', skin: '#f6d8ba', hair: '#5a3a24', bun: true, shoe: '#ffffff', voice: 2, city: true },
  taisho: { name: 'すしやの たいしょう', h: 1.6, body: '#ffffff', legs: '#2f3a5a', skin: '#e8b98e', hair: '#2a2622', band: '#ff5a4a', apron: '#ffffff', wide: 1.14, shoe: '#e8e8e8', voice: 1, city: true },
  yaki: { name: 'やきとりの おやじ', h: 1.58, body: '#3f5fa8', legs: '#2f3a5a', skin: '#e0b088', hair: '#2a2622', band: '#ffffff', apron: '#5a4a3a', wide: 1.12, shoe: '#2a2a2a', voice: 1, city: true },
  dagashi: { name: 'だがしやの おばあちゃん', h: 1.32, body: '#b06ad0', legs: '#5a4a5a', skin: '#f4d6b8', hair: '#e6e2dc', bun: true, apron: '#fff4d8', shoe: '#8a4a3a', voice: 2, city: true },
  obaa: { name: 'ベンチの おばあさん', h: 1.3, body: '#8fb0a0', legs: '#6a5a78', skin: '#f4d6b8', hair: '#d8d4d0', bun: true, shoe: '#5a4a3a', voice: 2, city: true },
  guitar: { name: 'ギターの おにいさん', h: 1.6, body: '#e8c860', legs: '#3a4a7a', skin: '#efcaa6', hair: '#4a3020', cap: '#2a2622', shoe: '#ffffff', voice: 0, city: true },
  fuwa: { name: 'ふわりさん', h: 1.5, body: '#a8e0c8', legs: '#6a5a78', skin: '#f6dcc4', hair: '#c88a5a', bun: true, apron: '#fff4d8', shoe: '#c86a8a', voice: 2, city: true },
  // いえと おみせの ひと（story6.js）
  pan: { name: 'パンやの おねえさん', h: 1.5, body: '#fff6e8', legs: '#8a5a3a', skin: '#f6dcc4', hair: '#6a4a30', bun: true, band: '#ffffff', apron: '#ff8fae', shoe: '#8a5a3a', voice: 2 },
  ramen: { name: 'ラーメンやの おやじ', h: 1.6, body: '#ffffff', legs: '#2a2a30', skin: '#e0b088', hair: '#2a2622', band: '#d8261a', apron: '#2a2a30', wide: 1.16, shoe: '#2a2a2a', voice: 1 },
  mitsu: { name: 'ミツじいさん', h: 1.46, body: '#7a8a9a', legs: '#4a4a50', skin: '#e8c8a0', hair: '#e8e8e8', shoe: '#5a4a3a', voice: 1 },
  miyu: { name: 'ミユさん', h: 1.52, body: '#ffe0a0', legs: '#5a78c8', skin: '#f6d8ba', hair: '#5a3a24', bun: true, apron: '#ffffff', shoe: '#ffffff', voice: 2 },
  konbi: { name: 'コンビニの てんいんさん', h: 1.62, body: '#2fb060', legs: '#2a2a30', skin: '#efcaa6', hair: '#2a2622', cap: '#2fb060', shoe: '#222222', voice: 0, city: true },
  annai: { name: 'あんないの おねえさん', h: 1.54, body: '#ff8fae', legs: '#ff8fae', skin: '#f6dcc4', hair: '#3a2a20', bun: true, band: '#ffffff', shoe: '#2a2a2a', voice: 2, city: true },
  // あさと あめの ひの ひと（story7.js）
  shinbun: { name: 'しんぶんはいたつの おにいさん', h: 1.62, body: '#3a6ad0', legs: '#2a2a30', skin: '#efcaa6', hair: '#2a2622', cap: '#3a6ad0', shoe: '#222222', voice: 0 },
  taiso: { name: 'ラジオたいそうの おじさん', h: 1.58, body: '#ffffff', legs: '#5a6a7a', skin: '#e8b98e', hair: '#8a8a8a', cap: '#ffffff', wide: 1.1, shoe: '#ffffff', voice: 1 },
  kasa: { name: 'あまやどりの おんなのこ', h: 1.08, body: '#ffe060', legs: '#3a5aa8', skin: '#f6d8ba', hair: '#3a2a20', bun: true, shoe: '#ff4f4f', voice: 2 },
  hama: { name: 'ハマさん', h: 1.62, body: '#e07b2c', legs: '#4a6a7c', skin: '#cf9a70', hair: '#4a4542', band: '#3f6fa8', apron: '#3a4652', shoe: '#2a2c30', wide: 1.2, voice: 1 },
  shimaobaa: { name: 'しまの おばあ', h: 1.42, body: '#6a5a8a', legs: '#3a3040', skin: '#e8c6a0', hair: '#d8d8d8', bun: true, apron: '#f0e8d8', wide: true, shoe: '#3a3a3a', voice: 2 },
  ryoshi: { name: 'りょうしの リョウ', h: 1.78, body: '#2f5a80', legs: '#3a3a44', skin: '#d8a878', hair: '#2a2622', band: '#ffffff', shoe: '#222222', voice: 0 },
  kikori: { name: 'やまごやの おじさん', h: 1.74, body: '#5a6a40', legs: '#3a3a30', skin: '#d8a878', hair: '#4a3a30', band: '#e8e0c8', shoe: '#3a2a20', voice: 0 },
  tsuri: { name: 'つりびとの おじさん', h: 1.68, body: '#8a9aa8', legs: '#3a4a5a', skin: '#e0b890', hair: '#3a3a3a', cap: '#d8c890', shoe: '#2a2a2a', voice: 0 },
  nouka: { name: 'はたけの おばさん', h: 1.52, body: '#c86a8a', legs: '#4a4a5a', skin: '#e8c6a0', hair: '#3a2a22', bun: true, apron: '#f0f0e0', cap: '#f0e8c8', shoe: '#3a3a3a', voice: 2 },
  okaobaa: { name: 'さかのうえの おばあちゃん', h: 1.48, body: '#8a7a9a', legs: '#5a5060', skin: '#e8c8a8', hair: '#c8c8c8', bun: true, apron: '#f0e8d8', shoe: '#4a3a3a', voice: 2 },
  gakusei: { name: 'がくせいの ミオ', h: 1.58, body: '#2a3a5a', legs: '#3a4a6a', skin: '#f0d0b0', hair: '#3a2a22', band: '#d84060', shoe: '#e8e8e8', voice: 1 },
  bandai: { name: 'ばんだいの おばさん', h: 1.56, body: '#8a4a6a', legs: '#4a3a4a', skin: '#e8c8a8', hair: '#3a2a2a', bun: true, apron: '#f0f0e8', shoe: '#4a3a3a', voice: 2, city: true },
  crepe: { name: 'クレープやの おねえさん', h: 1.62, body: '#ffffff', legs: '#3a4a6a', skin: '#f6d8ba', hair: '#6a4a30', apron: '#ff9ac0', cap: '#ffffff', shoe: '#e8e8e8', voice: 1, city: true },
  kodomoA: { name: 'ソラ', h: 1.2, body: '#4a8ae8', legs: '#3a3a5a', skin: '#f6d8ba', hair: '#2a1a12', cap: '#f0e040', shoe: '#ffffff', voice: 2, city: true },
  kodomoB: { name: 'ヒナ', h: 1.15, body: '#ff9ac8', legs: '#ffffff', skin: '#f6d8ba', hair: '#5a3a24', bun: true, shoe: '#ff6a8a', voice: 2, city: true },
};
const WALKERS = [
  { name: 'まちの ひと', h: 1.5, body: '#6fa08a', legs: '#4a4a55', skin: '#f1d2b4', hair: '#3a2a20', shoe: '#333' },
  { name: 'まちの ひと', h: 1.62, body: '#c9705a', legs: '#2f3a4a', skin: '#e8be9a', hair: '#1f1a18', shoe: '#555', wide: 1.08 },
  { name: 'まちの ひと', h: 1.45, body: '#e9e2cf', legs: '#7a5a4a', skin: '#f4d6b8', hair: '#6a4a30', bun: true, shoe: '#8a4a3a' },
  { name: 'まちの ひと', h: 1.56, body: '#4f6fa8', legs: '#33363f', skin: '#eac6a2', hair: '#2a2622', cap: '#33363f', shoe: '#222' },
  { name: 'つりびと', h: 1.55, body: '#6a8a5a', legs: '#4a4a40', skin: '#e2b189', hair: '#2a2622', cap: '#b8a878', shoe: '#444', z: 63.2, a: -8, b: 40 },
  ...[['#4a90e8', '#33405f', '#2a2622'], ['#ffb03a', '#5a4a4a', '#6a4a30', 'bun'], ['#7a6ad0', '#3a3a4a', '#3a2a20'], ['#ff7a8a', '#4a5a7a', '#1f1a18', 'bun'], ['#e8f0f4', '#2f3a4a', '#4a4542']].map(([body, legs, hair, bun], i) => ({ name: 'ひかりまちの ひと', h: 1.46 + (i % 3) * 0.08, body, legs, skin: '#f1d2b4', hair, bun: !!bun, shoe: '#3a3a40', city: true, route: i })),
  { name: 'まちの ひと', h: 1.48, body: '#b86a8a', legs: '#3a4a6a', skin: '#f4d6b8', hair: '#3a2a20', bun: true, shoe: '#eee', z: 60.3, a: -40, b: 12 },
];

export class Human {
  constructor(id, def, game) {
    this.id = id; this.def = def; this.name = def.name; this.game = game;
    const s = (this.s = def.h / 1.24), w = def.wide || 1;
    const g = (this.group = new THREE.Group()); g.scale.setScalar(s);
    const wob = (this.wob = new THREE.Group()); g.add(wob);
    this.legs = [];
    for (const sd of [1, -1]) {
      const lg = new THREE.Group(); lg.position.set(sd * 0.085 * w, 0.3, 0); wob.add(lg);
      part(lg, SPH, def.legs, 0, -0.14, 0, 0.072, 0.17, 0.078); part(lg, SPH, def.shoe || '#444', 0, -0.275, 0.035, 0.07, 0.042, 0.105);
      this.legs.push(lg);
    }
    const body = (this.body = new THREE.Group()); body.position.y = 0.3; wob.add(body);
    part(body, SPH, def.body, 0, 0.25, 0, 0.2 * w, 0.27, 0.165 * w);
    if (def.dress) part(body, SKIRT, def.dress, 0, 0.06, 0, w, 1, 0.9 * w);
    if (def.apron) part(body, SPH, def.apron, 0, 0.19, 0.035, 0.172 * w, 0.2, 0.15 * w);
    this.arms = [];
    for (const sd of [1, -1]) {
      const ar = new THREE.Group(); ar.position.set(sd * 0.2 * w, 0.44, 0); body.add(ar);
      part(ar, SPH, def.body, 0, -0.12, 0, 0.05, 0.15, 0.05); part(ar, SPH, def.skin, 0, -0.27, 0, 0.05);
      ar.rotation.z = sd * 0.22; this.arms.push(ar);
    }
    const head = (this.head = new THREE.Group()); head.position.y = 0.55; body.add(head);
    part(head, SPH, def.skin, 0, 0.19, 0, 0.2);
    for (const sd of [1, -1]) { part(head, SPH, '#1c1a19', sd * 0.07, 0.2, 0.183, 0.023, 0.03, 0.016); part(head, SPH, '#f0a0a0', sd * 0.125, 0.14, 0.15, 0.032, 0.022, 0.014); }
    part(head, SPH, '#8a3a3a', 0, 0.115, 0.192, 0.028, 0.012, 0.01);
    if (def.cap) { const c = part(head, HALF, def.cap, 0, 0.21, 0, 0.212); c.rotation.x = -0.12; part(head, SPH, def.cap, 0, 0.275, 0.17, 0.12, 0.014, 0.11); }
    else { const hr = part(head, HALF, def.hair, 0, 0.2, -0.012, 0.214); hr.rotation.x = -0.32; }
    if (def.bun) part(head, SPH, def.hair, 0, 0.4, -0.07, 0.075);
    if (def.band) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 6, 20), jelly(def.band)); b.rotation.x = Math.PI / 2 - 0.12; b.position.set(0, 0.275, 0); b.castShadow = true; head.add(b); }
    if (def.wings) humanWings(this, def.wings, def.wingS); if (def.halo) halo(head);
    this.tx = 0; this.tz = 0; this.vx = 0; this.vz = 0; this.sq = 0; this.vs = 0; this.hx = 0; this.hz = 0;
    this.phase = Math.random() * 6; this.jig = rand(2, 6); this.speed = 0; this.yaw = 0; this.sit = false; this.active = false; this.wave = 0; this.r = 0.22 * s * 1.24;
    this.path = null; this.pi = 0; this.pause = 0; this.lookAt = null; this.bumpCd = 0; this.dist = 99;
    g.visible = false; game.scene.add(g);
  }
  get pos() { return this.group.position; }
  show(on) { this.active = on; this.group.visible = on; }
  place(x, y, z, yaw = 0, sit = false) { this.sit = sit; this.yaw = yaw; this.group.position.set(x, sit ? y - 0.3 * this.s : y, z); this.group.rotation.y = yaw; }
  // ねこが ぶつかると ぷるんと ゆれる
  bump(nx, nz, f = 3.2) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); this.vx += (nz * c + nx * s) * f; this.vz -= (nx * c - nz * s) * f; this.vs += 0.8; }
  jiggle(f = 1.3) { this.vs += f; }
  update(dt, g) {
    if (!this.active) return;
    const p = g.player.pos, gp = this.group.position;
    this.dist = Math.hypot(p.x - gp.x, p.z - gp.z);
    this.group.visible = this.dist < 90; if (this.dist > 55) return;
    // あるく
    this.speed = 0;
    if (this.path && !this.sit && !this.lookAt) { // はなしている あいだは とまる
      if (this.pause > 0) this.pause -= dt;
      else {
        const t = this.path[this.pi], dx = t[0] - gp.x, dz = t[1] - gp.z, d = Math.hypot(dx, dz);
        if (d < 0.25) { this.pi = (this.pi + 1) % this.path.length; this.pause = t[2] || 0; }
        else if (this.dist < 0.75) { this.speed = 0; }
        else {
          const sp = this.walkSpeed || 0.95; this.speed = sp;
          const want = Math.atan2(dx, dz); this.yaw += clamp(angDiff(this.yaw, want), -3 * dt, 3 * dt);
          gp.x += Math.sin(this.yaw) * sp * dt; gp.z += Math.cos(this.yaw) * sp * dt;
        }
      }
    }
    if (this.lookAt && this.speed === 0 && !this.sit) { const want = Math.atan2(this.lookAt.x - gp.x, this.lookAt.z - gp.z); this.yaw += clamp(angDiff(this.yaw, want), -2.5 * dt, 2.5 * dt); }
    this.group.rotation.y = this.yaw;
    // ねこに おされる
    this.bumpCd -= dt;
    if (this.dist < this.r + 0.14 && Math.abs(p.y - (this.sit ? gp.y + 0.3 * this.s : gp.y)) < 0.8) {
      const nx = (gp.x - p.x) / (this.dist || 1), nz = (gp.z - p.z) / (this.dist || 1);
      if (this.bumpCd <= 0) { this.bump(nx, nz, 2.2 + g.player.m.speed * 0.9); this.bumpCd = 0.5; g.audio.human(this.def.voice || 0); }
      g.pushPlayer(-nx, -nz, this.r + 0.14 - this.dist);
    }
    // ばね
    const k = 58, c = 5.2;
    this.vx += (-k * this.tx - c * this.vx) * dt; this.tx += this.vx * dt;
    this.vz += (-k * this.tz - c * this.vz) * dt; this.tz += this.vz * dt;
    this.vs += (-90 * this.sq - 6 * this.vs) * dt; this.sq += this.vs * dt;
    this.tx = clamp(this.tx, -0.6, 0.6); this.tz = clamp(this.tz, -0.6, 0.6); this.sq = clamp(this.sq, -0.3, 0.3);
    this.jig -= dt; if (this.jig < 0) { this.jig = rand(2.5, 7); this.vs += 0.7; this.vz += rand(-0.5, 0.5); }
    const walking = this.speed > 0.05;
    if (walking) { const before = Math.floor(this.phase / Math.PI); this.phase += dt * 6.4 * (this.speed / 0.95); if (Math.floor(this.phase / Math.PI) !== before) { this.vs += 0.75; this.vz += (before % 2 ? 1 : -1) * 0.7; } }
    const sw = walking ? Math.sin(this.phase) : 0, br = Math.sin(g.time * 2 + this.phase) * 0.012;
    this.wob.rotation.x = this.tx + (walking ? 0.06 : 0); this.wob.rotation.z = this.tz;
    this.wob.scale.set(1 + this.sq * 0.55 + br, 1 - this.sq - br, 1 + this.sq * 0.55 + br);
    this.hx = damp(this.hx, -this.tx * 0.9 + this.vx * 0.12, 9, dt); this.hz = damp(this.hz, -this.tz * 0.9 + this.vz * 0.12, 9, dt);
    this.head.rotation.x = this.hx + (this.nod || 0); this.head.rotation.z = this.hz;
    this.body.rotation.x = this.vx * 0.05; this.body.rotation.z = this.vz * 0.05;
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1;
      this.legs[i].rotation.x = this.sit ? -1.45 : sw * 0.75 * sd;
      const a = this.arms[i];
      let ax = -sw * 0.9 * sd + this.vx * 0.25, az = sd * (0.22 + Math.abs(this.vz) * 0.35 + this.sq * 1.5);
      if (this.wave > 0 && i === 0) { ax = 0; az = 2.6 + Math.sin(g.time * 11) * 0.35; }
      if (this.hold && i === 0) { ax = -1.3; az = 0.1; }
      a.rotation.x = damp(a.rotation.x, ax, 12, dt); a.rotation.z = damp(a.rotation.z, az, 12, dt);
    }
    if (this.wings) this.wings.update(dt, this.group.rotation.x > 0.1, 0.8);
    if (this.wave > 0) this.wave -= dt;
    if (this.nod) this.nod = damp(this.nod, 0, 5, dt);
  }
}

// ---- まとめて あつかう ----
export class Npcs {
  constructor(game) {
    this.game = game; this.cats = {}; this.people = {}; this.walkers = []; this.tick = 0; game.audio.cast = CAST;
    for (const id in CAST) if (!CAST[id].area) this.cats[id] = new NpcCat(id, game);
    for (const id in PEOPLE) if (!PEOPLE[id].area) this.people[id] = new Human(id, PEOPLE[id], game);
    this.people.gen.reach = this.people.taisho.reach = 1.6; this.people.fuwa.reach = 0.9; this.people.dagashi.reach = 1.4; this.people.yaki.reach = 0.6; for (const id of ['mas', 'hon', 'ban', 'ten', 'kacho']) this.people[id].reach = 0.7; for (const id of ['pan', 'mitsu', 'miyu', 'kasa']) this.people[id].reach = 0.7; for (const id of ['shinbun', 'taiso']) this.people[id].reach = 1.0; for (const id of ['ramen', 'konbi', 'annai']) this.people[id].reach = 1.0;
    WALKERS.forEach((d, i) => {
      const h = new Human('walker' + i, d, game);
      if (d.city) { // ひかりまちの とおりを あるく
        const X = CITY.x, Z = CITY.z, r = [[[-34, -5], [34, -5]], [[36, 5], [-36, 5]], [[-6.2, 17], [-6.2, -34]], [[6.2, -34], [6.2, 17]], [[-12, 24], [12, 24]]][d.route];
        h.path = r.map(([x, q], k) => [x + X, q + Z, 2 + k]); h.walkSpeed = 0.9 + d.route * 0.07; h.city = true; const t = 0.2 + d.route * 0.15; h.place(X + r[0][0] + (r[1][0] - r[0][0]) * t, 0.02, Z + r[0][1] + (r[1][1] - r[0][1]) * t, 0); this.walkers.push(h); return;
      }
      const z = d.z ?? (i % 2 ? 2.35 : -2.35), a = d.a ?? -41 + i * 3, b = d.b ?? 41 - i * 4;
      h.path = i % 2 ? [[a, z, 2], [b, z, 3]] : [[b, z, 3], [a, z, 2]]; h.walkSpeed = 0.8 + i * 0.09;
      h.place(d.z ? (a + b) / 2 : i % 2 ? a + 20 * i : b - 14 * i, 0.02, z, 0); this.walkers.push(h);
    });
  }
  // はじめて いく ばしょの どうぶつと ひとを つくる
  need(area) {
    for (const id in CAST) if (CAST[id].area === area && !this.cats[id]) this.cats[id] = new NpcCat(id, this.game);
    for (const id in PEOPLE) if (PEOPLE[id].area === area && !this.people[id]) { this.people[id] = new Human(id, PEOPLE[id], this.game); this.people[id].reach = 0.8; }
  }
  all() { return Object.values(this.cats); }
  // いちばん ちかい はなしあいて
  nearest(p, maxD = 1.25) {
    let best = null, bd = maxD;
    for (const id in this.cats) { const c = this.cats[id]; if (!c.active || c.hold) continue; _d.copy(c.pos).sub(p); const d = Math.hypot(_d.x, _d.z) + Math.abs(_d.y) * 1.5 - (c.def.boss ? 0.5 : 0) + (c.mode === 'follow' ? 0.6 : 0); if (d < bd && !this.game.town.col.walled(p.x, p.y, p.z, c.pos.x, c.pos.z)) { bd = d; best = { kind: 'cat', id, obj: c, name: c.name, d }; } }
    for (const h of [...Object.values(this.people), ...this.walkers]) { const id = h.id; if (!h.active) continue; const hy = h.sit ? h.pos.y + 0.3 * h.s : h.pos.y; const d = Math.hypot(h.pos.x - p.x, h.pos.z - p.z) - h.r - (h.reach || 0) + Math.max(0, Math.abs(p.y - hy) - 0.9); if (d < bd && !this.game.town.col.walled(p.x, p.y, p.z, h.pos.x, h.pos.z)) { bd = d; best = { kind: 'human', id, obj: h, name: h.name, d }; } }
    return best;
  }
  update(dt, g) {
    const clock = g.state.clock, out = clock > 7 && clock < 19.5 && g.live.wet < 0.5 && !g.live.ride && !this.empty;
    for (const h of this.walkers) { const on = out && !g.islandOn && !g.away && !!h.city === !!g.cityOn; if (h.active !== on) h.show(on); h.update(dt, g); }
    for (const id in this.people) this.people[id].update(dt, g);
    for (const id in this.cats) this.cats[id].update(dt, g);
  }
}
