// ばしょの まとまり（エリア）の いちと みわけかた。まちの まんなかが (0, 0)
// city・island は はじめから つくる。arena・snow・cloud は はじめて いく ときに つくる（よみこみを おもく しない ため）
export const CITY = { x: 500, z: -200 };
export const ISLAND = { x: -500, z: 400 }; // おきの ねこじま（ふねで わたる）
export const ARENA = { x: 1000, z: 400 }; // にゃんこワン ぶとうじま（ききゅうで いく）
export const SNOW = { x: -1000, z: -200 }; // ゆきやま おんせんむら（ロープウェイで いく）
export const CLOUD = { x: 1000, z: -600 }; // くもの うえの くに（そらを とんで いく）
export const ORIGIN = { town: { x: 0, z: 0 }, city: CITY, island: ISLAND, arena: ARENA, snow: SNOW, cloud: CLOUD };
export const areaAt = (x, z = 0) => (x > 750 ? (z < -100 ? 'cloud' : 'arena') : x < -750 ? 'snow' : x > 250 ? 'city' : x < -250 ? 'island' : 'town');
export const AWAY = ['arena', 'snow', 'cloud'];
// とべる はんい（エリアの まんなかから）。x0, z0, x1, z1, たかさ
export const AIR = { town: [-108, -122, 108, 101, 46], city: [-42, -46, 98, 44, 60], island: [-62, -52, 62, 62, 40], arena: [-66, -56, 66, 66, 44], snow: [-66, -78, 66, 56, 60], cloud: [-80, -80, 80, 80, 48] };
