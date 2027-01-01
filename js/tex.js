// 街の材質。画像ファイルは使わず、すべてその場で描く。
import * as THREE from './three.js';
import { rng } from './util.js';
import { vivid } from './geom.js';

const N = 64;
function noiseTab(seed) {
  const r = rng(seed), tab = new Float32Array(N * N);
  for (let i = 0; i < tab.length; i++) tab[i] = r();
  return (x, y, per) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % per) + per) % per, x1 = (x0 + 1) % per, y0 = ((yi % per) + per) % per, y1 = (y0 + 1) % per;
    const a = tab[x0 + y0 * N], b = tab[x1 + y0 * N], c = tab[x0 + y1 * N], d = tab[x1 + y1 * N];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
const n1 = noiseTab(11), n2 = noiseTab(29);
// 継ぎ目の出ないノイズ（u,v は 0..1）
const fb = (u, v, f) => n1(u * f, v * f, f) * 0.55 + n2(u * f * 2, v * f * 2, f * 2) * 0.3 + n1(u * f * 4 + 7, v * f * 4 + 3, f * 4) * 0.15;

function paint(w, h, fn, after) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (fn) {
    const im = g.createImageData(w, h), d = im.data;
    const o = [0, 0, 0, 255];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      o[3] = 255; fn(x / w, y / h, o, x, y);
      const i = (x + y * w) * 4; d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = o[3];
    }
    g.putImageData(im, 0, 0);
  }
  if (after) after(g, w, h);
  return c;
}
function tex(canvas, o = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.92, metalness: 0 }, o));

// まち ぜんたいに かける しあげ：ものの あしもとの うすい かげ、おおきな むら、草木の ゆれ
const zero = new THREE.DataTexture(new Uint8Array([0, 0]), 1, 1, THREE.RGFormat); zero.needsUpdate = true;
export const TOWN_U = { uAO: { value: zero }, uAR: { value: new THREE.Vector4(0, 0, 0.01, 0.01) }, uNz: { value: null }, uT: { value: 0 }, uWind: { value: 1 } };
function finish(m, o = {}) {
  const prev = m.onBeforeCompile, sway = o.sway || 0, mac = o.macro ?? 0.16;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    Object.assign(sh.uniforms, TOWN_U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTW; varying vec3 vTN; uniform float uT, uWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  ${sway ? `{ vec3 w0 = (modelMatrix * vec4(position, 1.0)).xyz; float g = ${o.blade ? 'uv.y' : 'smoothstep(0.3, 3.0, w0.y)'}; float s = sin(uT*1.7 + w0.x*0.55 + w0.z*0.4) + 0.5*sin(uT*3.9 + w0.x*1.9 + w0.z*2.3 + w0.y*2.0); transformed.x += s*g*uWind*${sway.toFixed(3)}; transformed.z += cos(uT*1.3 + w0.z*0.7)*g*uWind*${(sway * 0.6).toFixed(3)}; }` : ''}
  vTW = (modelMatrix * vec4(transformed, 1.0)).xyz; vTN = normal;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTW; varying vec3 vTN; uniform sampler2D uAO, uNz; uniform vec4 uAR;')
      .replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 q = (vTW.xz - uAR.xy) * uAR.zw; float y = max(vTW.y, 0.0);
    vec2 a = (q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0) ? texture2D(uAO, q).rg : vec2(0.0);
    float oc = 1.0 - (1.0 - min(1.0, a.r*1.15)*exp(-y*7.0)*0.46) * (1.0 - a.g*exp(-y*1.5)*0.34);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.42, 0.56), oc);
    ${mac ? `vec2 n = abs(vTN.y) > 0.6 ? vTW.xz : vec2(vTW.x + vTW.z, vTW.y*0.7);
    float mc = texture2D(uNz, n*0.043).r*0.6 + texture2D(uNz, n*0.17 + 0.37).r*0.4;
    diffuseColor.rgb *= 1.0 + (mc - 0.5)*${(mac * 2).toFixed(3)};` : ''} }`);
  };
  m.customProgramCacheKey = () => `town_${sway}_${mac}_${o.blade ? 1 : 0}_${o.key || ''}`;
  return m;
}
const FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif';

export function signTexture(text, o = {}) {
  const w = o.w || 512, h = o.h || 128;
  const c = paint(w, h, null, (g) => {
    g.fillStyle = o.bg ? '#' + vivid(new THREE.Color(o.bg)).getHexString() : '#ffffff'; g.fillRect(0, 0, w, h);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); }
    g.fillStyle = o.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = o.size || h * 0.62;
    g.font = `${o.weight || 800} ${size}px ${FONT}`;
    const m = g.measureText(text).width; if (m > w * 0.9) { size *= (w * 0.9) / m; g.font = `${o.weight || 800} ${size}px ${FONT}`; }
    if (o.vertical) { const ch = [...text]; const st = h / (ch.length + 0.4); g.font = `800 ${Math.min(st * 0.9, w * 0.8)}px ${FONT}`; ch.forEach((s, i) => g.fillText(s, w / 2, st * (i + 0.7))); }
    else g.fillText(text, w / 2, h / 2 + size * 0.04);
    if (o.sub) { g.font = `600 ${h * 0.18}px ${FONT}`; g.fillText(o.sub, w / 2, h * 0.88); }
    // 少し汚す
    g.globalAlpha = 0.07; for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(Math.random() * w, Math.random() * h, 30 * Math.random(), 2); } g.globalAlpha = 1;
  });
  const t = tex(c, { clamp: true });
  return std({ map: t, roughness: 0.8, emissive: o.glow ? 0xffffff : 0x000000, emissiveMap: o.glow ? t : null, emissiveIntensity: 0 });
}

export function makeMaterials() {
  const M = {}, R = rng(7);
  const px = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

  // アスファルト
  M.asphalt = std({
    vertexColors: true,
    map: tex(paint(512, 512, (u, v, o, x, y) => {
      const a = fb(u, v, 4), s = n2(u * 64, v * 64, 64);
      let hs = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; hs -= Math.floor(hs);
      const b = 134 + (a - 0.5) * 14 + (s - 0.5) * 8 + (hs - 0.5) * 12;
      o[0] = px(b - 4); o[1] = px(b + 3); o[2] = px(b + 19);
    }, (g, w, h) => {
      // こまかい 石の つぶ
      for (let i = 0; i < 15000; i++) { const l = R(), b = l > 0.5 ? 146 + R() * 36 : 92 + R() * 32; g.fillStyle = `rgba(${b - 2},${b + 2},${b + 14},${0.25 + R() * 0.35})`; g.beginPath(); g.ellipse(R() * w, R() * h, 0.5 + R() * 0.8, 0.5 + R() * 0.6, R() * 3, 0, 7); g.fill(); }
    })),
  });
  M.asphalt.bumpMap = M.asphalt.map; M.asphalt.bumpScale = 0.9;

  // コンクリート
  M.concrete = std({
    vertexColors: true,
    map: tex(paint(512, 512, (u, v, o, x, y) => {
      const a = fb(u, v, 4), s = n2(u * 64, v * 64, 64); let hs = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; hs -= Math.floor(hs);
      const b = 200 + (a - 0.5) * 22 + (s - 0.5) * 9 + (hs - 0.5) * 9 - (hs > 0.992 ? 34 : 0);
      o[0] = px(b + 2); o[1] = px(b + 1); o[2] = px(b + 3);
    })),
  });
  M.concrete.bumpMap = M.concrete.map; M.concrete.bumpScale = 0.5;
  // ほどうの タイル（1.2m 四方に 6×6 まい）
  M.pave = std({
    vertexColors: true, roughness: 0.8,
    map: tex(paint(512, 512, (u, v, o) => {
      const c = Math.floor(u * 6), r = Math.floor(v * 6), lx = (u * 6) % 1, ly = (v * 6) % 1, e = Math.min(lx, 1 - lx, ly, 1 - ly);
      let b = 226 + (n1(c * 5.1 + 2, r * 7.3 + 1, 64) - 0.5) * 30 + (n2(u * 64, v * 64, 64) - 0.5) * 14 + (fb(u, v, 8) - 0.5) * 12; if (e < 0.035) b -= 62; else if (e < 0.07) b += 8;
      o[0] = px(b); o[1] = px(b - 1); o[2] = px(b - 3);
    })),
  });
  M.pave.bumpMap = M.pave.map; M.pave.bumpScale = 1.0;
  // みぞの ふた（0.6m ごと）
  M.gutter = std({ map: tex(paint(256, 128, null, (g, w, h) => {
    g.fillStyle = '#c2c4c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const b = 170 + R() * 50; g.fillStyle = `rgba(${b},${b},${b + 3},0.5)`; g.fillRect(R() * w, R() * h, 2, 2); }
    g.fillStyle = '#4c5058'; g.fillRect(0, 0, 4, h); g.fillRect(w / 2 - 2, 0, 4, h); for (const c of [w * 0.25, w * 0.75]) for (const s of [-1, 1]) { g.fillStyle = '#3a3e46'; g.beginPath(); g.ellipse(c + s * 34, h / 2, 13, 5, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(4, 0, 2, h); g.fillRect(w / 2 + 2, 0, 2, h); g.fillStyle = 'rgba(60,64,72,0.55)'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3);
  })) });
  // マンホール
  const mhC = paint(512, 512, null, (g, w, h) => {
    const c = w / 2; g.clearRect(0, 0, w, h); g.fillStyle = '#5a6068'; g.beginPath(); g.arc(c, c, 250, 0, 7); g.fill(); g.strokeStyle = '#8a929c'; g.lineWidth = 9; for (const r of [240, 214]) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); } g.strokeStyle = '#3c424a'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, 228, 0, 7); g.stroke();
    g.fillStyle = '#7e8790'; for (let r = 0; r < 7; r++) for (let i = 0; i < 6 + r * 6; i++) { const a = (i / (6 + r * 6)) * 6.2832, d = 96 + r * 17; g.beginPath(); g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, 5, 0, 7); g.fill(); }
    // まんなかは ねこの かお
    g.fillStyle = '#949da6'; g.beginPath(); g.ellipse(c, c + 8, 62, 52, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c + s * 60, c - 62); g.lineTo(c + s * 58, c + 4); g.lineTo(c + s * 14, c - 40); g.fill(); } g.fillStyle = '#474d55'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(c + s * 24, c + 2, 7, 10, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(c, c + 20, 6, 4, 0, 0, 7); g.fill();
  });
  M.manhole = std({ map: tex(mhC, { clamp: true }), alphaTest: 0.5, roughness: 0.55, metalness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); M.manhole.bumpMap = M.manhole.map; M.manhole.bumpScale = 2;

  // ブロック塀（0.8m 四方に 2×4 個）
  M.block = std({
    map: tex(paint(256, 256, (u, v, o, x, y) => {
      const row = Math.floor(y / 64), xx = (x + (row % 2) * 64) % 256, col = Math.floor(xx / 128);
      const lx = xx % 128, ly = y % 64;
      const mortar = lx < 3 || ly < 3;
      const blk = n1(col * 3.1 + row * 7.7, row * 1.3, 64);
      let b = 206 + (blk - 0.5) * 22 + (fb(u, v, 8) - 0.5) * 20 + (n2(u * 64, v * 64, 64) - 0.5) * 20;
      if (mortar) b -= 42; else if (ly < 6) b += 10;
      o[0] = px(b + 4); o[1] = px(b - 1); o[2] = px(b - 8);
    }, (g, w, h) => {
      for (let i = 0; i < 7; i++) { const x = R() * w, gr = g.createLinearGradient(0, 0, 0, h * (0.4 + R() * 0.6)); gr.addColorStop(0, 'rgba(90,130,90,0.14)'); gr.addColorStop(1, 'rgba(40,45,35,0)'); g.fillStyle = gr; g.fillRect(x, 0, 6 + R() * 16, h); }
    })),
  });
  M.block.bumpMap = M.block.map; M.block.bumpScale = 1.2;

  // しっくい・モルタルの壁（色は頂点の色で）
  M.stucco = std({
    vertexColors: true,
    map: tex(paint(256, 256, (u, v, o) => {
      const b = 243 + (fb(u, v, 8) - 0.5) * 12 + (n2(u * 64, v * 64, 64) - 0.5) * 9;
      o[0] = px(b); o[1] = px(b); o[2] = px(b - 1);
    })),
  });
  M.stucco.bumpMap = M.stucco.map; M.stucco.bumpScale = 0.6;

  // たて板（1m に 8 枚）
  const boardFn = (vert) => (u, v, o) => {
    const a = vert ? u : v, b2 = vert ? v : u;
    const bi = Math.floor(a * 8), la = (a * 8) % 1;
    let b = 222 + (n1(bi * 5.3, 1.7, 64) - 0.5) * 34 + (n2(a * 64, b2 * 6, 64) - 0.5) * 34 + (n1(a * 32, b2 * 3 + 9, 32) - 0.5) * 20;
    if (la < 0.04 || la > 0.97) b -= 70;
    o[0] = px(b); o[1] = px(b - 4); o[2] = px(b - 10);
  };
  M.boards = std({ vertexColors: true, map: tex(paint(256, 256, boardFn(true))) });
  M.planks = std({ vertexColors: true, map: tex(paint(256, 256, boardFn(false))) });
  for (const k of ['boards', 'planks']) { M[k].bumpMap = M[k].map; M[k].bumpScale = 1.4; }

  // トタン
  M.tin = std({
    vertexColors: true, roughness: 0.6, metalness: 0.25,
    map: tex(paint(128, 128, (u, v, o) => {
      let b = 216 + 34 * Math.sin(u * 8 * Math.PI * 2) + (n2(u * 32, v * 32, 32) - 0.5) * 18;
      // さびは たてに ながれる すじ。くりかえしが めだたない うすさに
      const s = n2(u * 32, v * 2, 2) * 0.6 + fb(u, v, 4) * 0.55, rust = Math.max(0, Math.min(1, (s - 0.66) * 2.4)) * 0.22;
      o[0] = px(b - rust * 34); o[1] = px(b - rust * 62); o[2] = px(b - rust * 84);
    })),
  });

  M.tin.bumpMap = M.tin.map; M.tin.bumpScale = 1.6;

  // 瓦（0.9m 四方に 3×3 枚）
  M.kawara = std({
    vertexColors: true, roughness: 0.42, metalness: 0,
    map: tex(paint(512, 512, (u, v, o) => {
      const lu = (u * 3) % 1, lv = (v * 3) % 1;
      const wave = Math.cos((lu - 0.3) * Math.PI * 2) * 0.5 + 0.5, dip = 0.05 * wave;
      let b = 158 + wave * 70 + (n2(u * 64, v * 64, 64) - 0.5) * 10 + (n1(Math.floor(u * 3) * 3.3, Math.floor(v * 3) * 5.1, 64) - 0.5) * 26 - (1 - lv) * 14;
      if (lv < 0.05 + dip) b -= 84; else if (lv < 0.13 + dip) b += 20;
      if (lu < 0.035) b -= 44; else if (lu < 0.07) b += 10;
      o[0] = px(b); o[1] = px(b); o[2] = px(b + 4);
    })),
  });
  M.kawara.bumpMap = M.kawara.map; M.kawara.bumpScale = 2.2;

  // スレート屋根
  M.slate = std({
    vertexColors: true, roughness: 0.8,
    map: tex(paint(256, 256, (u, v, o, x, y) => {
      const row = Math.floor(v * 5), lv = (v * 5) % 1, lu = ((u * 4) + (row % 2) * 0.5) % 1;
      let b = 212 + (n2(u * 64, v * 64, 64) - 0.5) * 20 + (fb(u, v, 4) - 0.5) * 24;
      if (lv < 0.08) b -= 50; if (lu < 0.03) b -= 30;
      o[0] = px(b); o[1] = px(b); o[2] = px(b);
    })),
  });

  // 草
  M.grass = std({
    map: tex(paint(512, 512, (u, v, o) => {
      const a = fb(u, v, 4), s = n2(u * 64, v * 64, 64), d = n1(u * 8 + 3, v * 8, 8);
      o[0] = px(118 + (a - 0.5) * 50 + (s - 0.5) * 24 + (d > 0.7 ? 24 : 0));
      o[1] = px(200 + (a - 0.5) * 34 + (s - 0.5) * 30);
      o[2] = px(66 + (a - 0.5) * 30 + (s - 0.5) * 18);
    }, (g, w, h) => {
      for (let i = 0; i < 5000; i++) { const x = R() * w, y = R() * h, l = 3 + R() * 6; g.strokeStyle = `rgba(${70 + R() * 90},${165 + R() * 75},${40 + R() * 40},0.5)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 4, y - l); g.stroke(); }
    })),
  });
  // 土
  M.dirt = std({
    map: tex(paint(256, 256, (u, v, o) => {
      const a = fb(u, v, 4), s = n2(u * 64, v * 64, 64);
      o[0] = px(226 + (a - 0.5) * 30 + (s - 0.5) * 18); o[1] = px(186 + (a - 0.5) * 30 + (s - 0.5) * 18); o[2] = px(128 + (a - 0.5) * 30 + (s - 0.5) * 18);
    })),
  });
  // 砂利
  M.gravel = std({
    map: tex(paint(512, 512, (u, v, o) => { const b = 186 + (fb(u, v, 8) - 0.5) * 24; o[0] = px(b); o[1] = px(b - 2); o[2] = px(b - 8); }, (g, w, h) => {
      for (let i = 0; i < 14000; i++) { const b = 158 + R() * 62; g.fillStyle = `rgb(${b},${b - 2},${b + 2})`; g.beginPath(); g.ellipse(R() * w, R() * h, 1.2 + R() * 2.8, 1 + R() * 2, R() * 3, 0, 7); g.fill(); }
    })),
  });
  M.gravel.bumpMap = M.gravel.map; M.gravel.bumpScale = 1.5;
  // 石
  M.stone = std({
    vertexColors: true, roughness: 0.85,
    map: tex(paint(256, 256, (u, v, o, x, y) => {
      const row = Math.floor(y / 128), lx = (x + row * 64) % 128, ly = y % 128;
      let b = 192 + (fb(u, v, 8) - 0.5) * 28 + (n2(u * 64, v * 64, 64) - 0.5) * 34;
      if (lx < 2 || ly < 2) b -= 46;
      o[0] = px(b); o[1] = px(b + 1); o[2] = px(b + 8);
    })),
  });
  M.stone.bumpMap = M.stone.map; M.stone.bumpScale = 1.4;
  // シャッター
  M.shutter = std({
    vertexColors: true, roughness: 0.55, metalness: 0.4,
    map: tex(paint(128, 128, (u, v, o) => {
      const lv = (v * 12) % 1;
      let b = 186 + 34 * Math.sin(lv * Math.PI) + (n2(u * 32, v * 32, 32) - 0.5) * 10;
      if (lv < 0.1) b -= 50;
      o[0] = px(b); o[1] = px(b); o[2] = px(b + 2);
    })),
  });

  // 窓。いちまいに 4しゅるいの まどを ならべる（家や ビルの まど）。ひとつだけの まどは みせの ガラスに つかう
  const oneWin = (g, x, y, w, h, kind, lit, mode) => {
    const F = 9, gw = w - F * 2, gh = h - F * 2, X = x + F, Y = y + F;
    if (mode === 'rm') { g.fillStyle = 'rgb(0,120,60)'; g.fillRect(x, y, w, h); g.fillStyle = 'rgb(0,16,150)'; g.fillRect(X, Y, gw, gh); }
    else {
      g.fillStyle = '#eef2f8'; g.fillRect(x, y, w, h);
      const gr = g.createLinearGradient(0, Y, 0, Y + gh); if (lit) { gr.addColorStop(0, '#ffe9a0'); gr.addColorStop(1, '#ffb04a'); } else { gr.addColorStop(0, '#5f8fb4'); gr.addColorStop(0.55, '#4a7898'); gr.addColorStop(1, '#3a607e'); } g.fillStyle = gr; g.fillRect(X, Y, gw, gh);
      const cur = (x0, x1, y1, c0, c1) => { const n = Math.max(3, Math.round((x1 - x0) / 9)); for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, d = (x1 - x0) / n, q = g.createLinearGradient(a, 0, a + d, 0); q.addColorStop(0, c1); q.addColorStop(0.45, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(a, Y, d + 0.6, y1 - Y); } };
      const W1 = lit ? ['#fff2cc', '#f4cf8c'] : ['#e6eef2', '#b9cad6'], P1 = lit ? ['#ffd2a0', '#eaa268'] : ['#d9c3b4', '#a88f86'], G1 = lit ? ['#e8f0a8', '#c4c870'] : ['#a9c8b4', '#7f9f90'];
      if (kind === 0) { cur(X, X + gw * 0.22, Y + gh, ...W1); cur(X + gw * 0.78, X + gw, Y + gh, ...W1); }
      else if (kind === 1) { cur(X, X + gw, Y + gh, ...W1); }
      else if (kind === 2) { cur(X, X + gw * 0.3, Y + gh, ...P1); cur(X + gw * 0.84, X + gw, Y + gh, ...P1); g.fillStyle = lit ? '#7a9a48' : '#4e7f5a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(X + gw * 0.62 + (i % 3) * 8 - 8, Y + gh - 26 - i * 2.4, 9, 4, i, 0, 7); g.fill(); } g.fillStyle = lit ? '#c8743c' : '#a8684a'; g.fillRect(X + gw * 0.57, Y + gh - 20, 24, 20); }
      else { cur(X, X + gw, Y + gh * 0.34, ...G1); g.strokeStyle = lit ? 'rgba(200,120,40,0.5)' : 'rgba(30,50,70,0.35)'; g.lineWidth = 2; g.strokeRect(X + gw * 0.58, Y + gh * 0.5, gw * 0.24, gh * 0.3); }
      if (!lit) { g.save(); g.beginPath(); g.rect(X, Y, gw, gh); g.clip(); g.fillStyle = 'rgba(255,255,255,0.10)'; for (const [q, t] of [[0.1, 0.16], [0.34, 0.06]]) { g.beginPath(); g.moveTo(X + gw * (q + 0.3), Y); g.lineTo(X + gw * (q + 0.3 + t), Y); g.lineTo(X + gw * (q + t - 0.05), Y + gh); g.lineTo(X + gw * (q - 0.05), Y + gh); g.fill(); } g.restore(); }
      const sh = g.createLinearGradient(0, Y, 0, Y + 16); sh.addColorStop(0, 'rgba(10,24,50,0.5)'); sh.addColorStop(1, 'rgba(10,24,50,0)'); g.fillStyle = sh; g.fillRect(X, Y, gw, 16); g.fillStyle = 'rgba(10,24,50,0.22)'; g.fillRect(X, Y, 5, gh);
    }
    // まんなかの さん（ひきちがい）
    g.fillStyle = mode === 'rm' ? 'rgb(0,120,60)' : '#e2e8f0'; g.fillRect(x + w / 2 - 6, y, 12, h); if (mode !== 'rm') { g.fillStyle = 'rgba(40,56,84,0.4)'; g.fillRect(x + w / 2 + 6, Y, 3, gh); }
  };
  const atlas = (lit, mode) => paint(512, 512, null, (g) => { for (let i = 0; i < 4; i++) oneWin(g, (i % 2) * 256, (i >> 1) * 256, 256, 256, i, lit, mode); });
  const single = (lit, mode) => paint(512, 512, null, (g, w, h) => {
    if (mode === 'rm') { g.fillStyle = 'rgb(0,120,60)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgb(0,16,140)'; g.fillRect(14, 14, w - 28, h - 28); }
    else {
      g.fillStyle = '#eef2f8'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); if (lit) { gr.addColorStop(0, '#fff0b8'); gr.addColorStop(1, '#ffb858'); } else { gr.addColorStop(0, '#6a9cc0'); gr.addColorStop(1, '#40687f'); } g.fillStyle = gr; g.fillRect(14, 14, w - 28, h - 28);
      // みせの なかの たなと しなもの
      g.fillStyle = lit ? 'rgba(170,90,30,0.5)' : 'rgba(24,42,64,0.42)'; for (let r = 0; r < 3; r++) g.fillRect(24, 190 + r * 96, w - 48, 9); const cs = ['#ff7a6a', '#ffd24a', '#6ac08a', '#7ab0ff', '#ffffff', '#e88ac0'];
      g.globalAlpha = lit ? 0.75 : 0.6; for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) { const hh = 26 + ((i * 37 + r * 53) % 34); g.fillStyle = cs[(i * 5 + r * 3) % 6]; g.fillRect(32 + i * 30, 190 + r * 96 - hh, 20, hh); } g.globalAlpha = 1;
      if (!lit) { g.fillStyle = 'rgba(255,255,255,0.09)'; for (const q of [70, 300]) { g.beginPath(); g.moveTo(q + 120, 14); g.lineTo(q + 200, 14); g.lineTo(q + 50, h - 14); g.lineTo(q - 30, h - 14); g.fill(); } }
    }
    g.fillStyle = mode === 'rm' ? 'rgb(0,120,60)' : '#e2e8f0'; for (const q of [1 / 3, 2 / 3]) g.fillRect(w * q - 6, 0, 12, h); g.fillRect(0, 96, w, 9);
  });
  const lin = (c, clamp) => { const t = tex(c, { clamp }); t.colorSpace = THREE.NoColorSpace; return t; };
  const winOf = (f, lit) => { const rm = f.rm || (f.rm = lin(f(false, 'rm'), true)), d = f.d || (f.d = tex(f(false), { clamp: true })); return std({ map: d, roughness: 1, metalness: 1, roughnessMap: rm, metalnessMap: rm, ...(lit ? { emissive: 0xffffff, emissiveMap: tex(f(true), { clamp: true }), emissiveIntensity: 0 } : {}) }); };
  M.winDark = winOf(single, false); M.winLit = winOf(single, true); M.hwin = winOf(atlas, false); M.hwinL = winOf(atlas, true);
  // 障子
  const shoji = tex(paint(256, 256, null, (g, w, h) => {
    g.fillStyle = '#fffdf2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c07838'; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); } for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(0, i * h / 5); g.lineTo(w, i * h / 5); g.stroke(); }
    g.fillStyle = '#a8602c'; g.fillRect(0, h * 0.82, w, h * 0.18);
  }), { clamp: true });
  M.shoji = std({ map: shoji, emissive: 0xffd9a0, emissiveMap: shoji, emissiveIntensity: 0 });
  // 玄関の戸
  M.door = std({
    map: tex(paint(128, 256, null, (g, w, h) => {
      g.fillStyle = '#c8703a'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#a8e4ff'; g.fillRect(14, 20, w - 28, h * 0.55);
      g.strokeStyle = '#8a4a26'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(14 + i * (w - 28) / 4, 20); g.lineTo(14 + i * (w - 28) / 4, 20 + h * 0.55); g.stroke(); }
      g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#c9b27a'; g.fillRect(w - 22, h * 0.6, 8, 22);
    }), { clamp: true }),
  });

  // 葉（すきまが透ける）
const leafC = paint(512, 512, null, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const leaf = (x, y, a, L, l) => {
      g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, -L * 0.4, 0, L * 0.4), c = (k) => `rgb(${Math.min(255, 164 * l * k) | 0},${Math.min(255, 214 * l * k) | 0},${Math.min(255, 128 * l * k) | 0})`; q.addColorStop(0, c(1.12)); q.addColorStop(0.5, c(1)); q.addColorStop(0.52, c(0.84)); q.addColorStop(1, c(0.9)); g.fillStyle = q;
      g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * 0.2, -L * 0.62, L, 0); g.quadraticCurveTo(-L * 0.2, L * 0.62, -L, 0); g.fill(); g.strokeStyle = 'rgba(235,255,200,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L * 0.8, 0); g.stroke(); g.restore();
    };
    g.strokeStyle = '#7a5a3a'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + R(); g.beginPath(); g.moveTo(w / 2, h / 2); g.quadraticCurveTo(w / 2 + Math.cos(a) * 70, h / 2 + Math.sin(a) * 70, w / 2 + Math.cos(a + 0.3) * 170, h / 2 + Math.sin(a + 0.3) * 170); g.stroke(); }
    for (let i = 0; i < 300; i++) { const t = i / 300, a = R() * 6.283, rr = Math.sqrt(R()) * w * 0.43; leaf(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr, a + (R() - 0.5) * 1.8, 17 + R() * 13, 0.62 + t * 0.42 + R() * 0.16); }
  });
  const leafT = tex(leafC, { clamp: true });
  M.leaves = std({ map: leafT, alphaTest: 0.5, vertexColors: true, roughness: 0.85 });
  // さくら（はの カードを ピンクに そめた もの）
  const sakC = document.createElement('canvas'); sakC.width = leafC.width; sakC.height = leafC.height;
  { const g2 = sakC.getContext('2d'); g2.drawImage(leafC, 0, 0); g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = 'rgba(255,178,206,0.84)'; g2.fillRect(0, 0, sakC.width, sakC.height); }
  M.sakura = std({ map: tex(sakC, { clamp: true }), alphaTest: 0.5, vertexColors: true, roughness: 0.85 });
  // くさの は
  M.blade = std({ alphaTest: 0.42, vertexColors: true, roughness: 0.85, map: tex(paint(256, 256, null, (g, w, h) => {
    g.clearRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const x = w * (0.12 + R() * 0.76), H = h * (0.4 + R() * 0.56), b = (R() - 0.5) * 70, t = 5 + R() * 6, l = 0.66 + (i / 46) * 0.4; const q = g.createLinearGradient(0, h, 0, h - H); q.addColorStop(0, `rgb(${118 * l | 0},${158 * l | 0},${88 * l | 0})`); q.addColorStop(1, `rgb(${196 * l | 0},${236 * l | 0},${138 * l | 0})`); g.fillStyle = q; g.beginPath(); g.moveTo(x - t, h); g.quadraticCurveTo(x - t * 0.6 + b * 0.2, h - H * 0.6, x + b, h - H); g.quadraticCurveTo(x + t * 0.8 + b * 0.2, h - H * 0.55, x + t, h); g.fill(); }
  }), { clamp: true }) });
  M.leavesDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafT, alphaTest: 0.5 });
  // 生け垣
  M.hedge = std({
    map: tex(paint(256, 256, (u, v, o) => {
      const a = fb(u, v, 8), s = n2(u * 64, v * 64, 64), d = n1(u * 32, v * 32, 32);
      const l = 0.55 + (a - 0.5) * 0.5 + (s - 0.5) * 0.5 + (d > 0.72 ? 0.25 : 0);
      o[0] = px(100 * l); o[1] = px(224 * l); o[2] = px(92 * l);
    })),
  });
  M.hedge.bumpMap = M.hedge.map; M.hedge.bumpScale = 3;
  // 木の皮
  M.bark = std({
    vertexColors: true,
    map: tex(paint(128, 128, (u, v, o) => {
      const r2 = n1(u * 16, v * 3, 16), b = 150 + (r2 - 0.5) * 60 + (n2(u * 32, v * 32, 32) - 0.5) * 24;
      o[0] = px(b + 26); o[1] = px(b - 10); o[2] = px(b - 50);
    })),
  });
  M.bark.bumpMap = M.bark.map; M.bark.bumpScale = 2;

  // 布（しま）
  M.cloth = std({
    vertexColors: true, side: THREE.DoubleSide, roughness: 0.95,
    map: tex(paint(64, 64, (u, v, o) => { const s = (u * 4) % 1 < 0.5; const b = s ? 240 : 150; o[0] = b; o[1] = b; o[2] = b; })),
  });

  // 自動販売機
  const vend = tex(paint(256, 512, null, (g, w, h) => {
    g.fillStyle = '#e8e8e6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d2a3a'; g.fillRect(16, 24, w - 32, h * 0.5);
    const cols = ['#d94b3d', '#e9c53c', '#3f8f5a', '#3d6fb8', '#f08a2c', '#8b5a2b', '#e7e7e7', '#b23a6b'];
    for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 6; i++) {
      g.fillStyle = cols[Math.floor(R() * cols.length)];
      g.fillRect(26 + i * 35, 36 + r2 * 82, 24, 56); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(28 + i * 35, 40 + r2 * 82, 5, 46);
      g.fillStyle = '#f4f4f4'; g.fillRect(26 + i * 35, 96 + r2 * 82, 24, 9);
    }
    g.fillStyle = '#c9c9c6'; g.fillRect(16, h * 0.56, w - 32, h * 0.12);
    g.fillStyle = '#2b2b2b'; g.fillRect(w - 70, h * 0.58, 40, 14); g.fillRect(30, h * 0.8, w - 60, h * 0.1);
    g.strokeStyle = '#9a9a98'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  }), { clamp: true });
  M.vending = std({ map: vend, roughness: 0.4, emissive: 0xffffff, emissiveMap: vend, emissiveIntensity: 0 });

  // すな（こまかい つぶと、かぜの あと）
  M.sand = std({ vertexColors: true, roughness: 0.95, map: tex(paint(256, 256, (u, v, o, x, y) => {
    let hs = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; hs -= Math.floor(hs);
    const a = fb(u, v, 4), b = 232 + (a - 0.5) * 18 + Math.sin((v * 9 + a * 1.6) * 6.283) * 5 + (hs - 0.5) * 22 - (hs > 0.975 ? 40 : 0);
    o[0] = px(b + 14); o[1] = px(b - 4); o[2] = px(b - 52);
  })) });
  // 無地（色は頂点の色）
  M.plain = std({ vertexColors: true, roughness: 0.85 });
  M.glossy = std({ vertexColors: true, roughness: 0.3, metalness: 0.05 });
  M.metal = std({ vertexColors: true, roughness: 0.38, metalness: 0.45 });
  M.glass = std({ color: '#3f6a86', roughness: 0.05, metalness: 0.7 });
  // くるま：とそう・ガラス・クローム・ライト・ナンバー
  M.carp = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.04 });
  M.carg = std({ vertexColors: true, roughness: 0.03, metalness: 0.0 });
  M.chrome = std({ vertexColors: true, roughness: 0.14, metalness: 1 });
  M.lampW = std({ vertexColors: true, roughness: 0.08, metalness: 0.55 });
  M.lampR = std({ vertexColors: true, roughness: 0.12, metalness: 0.1 });
  M.plate = std({ roughness: 0.5, map: tex(paint(256, 128, null, (g, w, h) => { g.fillStyle = '#ffd83a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2a20'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#1c1c18'; g.textAlign = 'center'; g.font = `800 28px ${FONT}`; g.fillText('ねこ町 222', w / 2, 38); g.font = `900 66px ${FONT}`; g.fillText('22-22', w / 2 + 10, 106); g.font = `800 28px ${FONT}`; g.fillText('に', 26, 92); }), { clamp: true }) });
  // たたみ・タイル・すきとおる まど
  M.tatami = std({ vertexColors: true, roughness: 0.9, map: tex(paint(256, 256, null, (g, w, h) => {
    g.fillStyle = '#d8de8c'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? 'rgba(160,176,84,0.28)' : 'rgba(250,255,200,0.3)'; g.fillRect(0, y, w, 1.5); }
    g.fillStyle = '#2f7a58'; g.fillRect(0, 0, 9, h); g.fillRect(w / 2 - 4, 0, 9, h); g.fillStyle = 'rgba(70,90,40,0.5)'; g.fillRect(0, 0, w, 2);
  })) });
  M.wallp = std({ vertexColors: true, roughness: 0.92, map: tex(paint(256, 256, null, (g, w, h) => { g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.5)' : 'rgba(214,200,176,0.16)'; g.fillRect((i * 97.3) % w, (i * 53.7) % h, 2 + (i % 5), 2); } })) });
  M.tile = std({ vertexColors: true, roughness: 0.25, metalness: 0.05, map: tex(paint(128, 128, null, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { g.fillStyle = ['#c4f0ff', '#aee6fb', '#d4f6ff', '#b8ebff'][(i * 3 + k * 5) % 4]; g.fillRect(i * 32 + 2, k * 32 + 2, 28, 28); } })) });
  M.clear = std({ color: '#d8f4ff', roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false });
  M.clearO = std({ color: '#bfe8ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.26, depthWrite: false, emissive: 0xffc860, emissiveIntensity: 0 });
  M.sky = new THREE.MeshBasicMaterial({ color: '#cfe0ee' });
  M.water = std({ color: '#2fb8d8', roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0.86 });
  M.paint = std({ vertexColors: true, roughness: 0.75, map: tex(paint(256, 256, (u, v, o, x, y) => {
    let hs = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; hs -= Math.floor(hs); const a = fb(u, v, 8) * 0.7 + n2(u * 64, v * 64, 64) * 0.3, w = Math.max(0, Math.min(1, (a - 0.62) * 9)), b = 250 - (hs - 0.5) * 8;
    o[0] = px(b + (138 - b) * w * 0.8); o[1] = px(b + (144 - b) * w * 0.8); o[2] = px(b + (160 - b) * w * 0.8);
  })), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.glow = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 });
  M.glow.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb;'); };
  M.pool = new THREE.MeshBasicMaterial({ color: '#ffb648', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, map: tex(paint(64, 64, (u, v, o) => { const d = Math.hypot(u - 0.5, v - 0.5) * 2; const a = Math.max(0, 1 - d); o[0] = o[1] = o[2] = px(255 * a * a); }), { clamp: true }) });
  // ---- しあげ ----
  const nz = tex(paint(256, 256, (u, v, o) => { const b = 128 + (fb(u, v, 4) - 0.5) * 300; o[0] = o[1] = o[2] = px(b); })); nz.colorSpace = THREE.NoColorSpace; TOWN_U.uNz.value = nz;
  for (const k of ['asphalt', 'concrete', 'pave', 'gutter', 'block', 'grass', 'dirt', 'gravel', 'sand']) finish(M[k], { macro: 0.2 });
  for (const k of ['stucco', 'boards', 'planks', 'tin', 'stone', 'shutter', 'kawara', 'slate', 'bark']) finish(M[k], { macro: 0.1 });
  for (const k of ['paint', 'plain', 'glossy', 'metal', 'cloth', 'carp', 'chrome', 'winDark', 'winLit', 'hwin', 'hwinL', 'vending', 'door', 'manhole']) finish(M[k], { macro: 0 });
  finish(M.hedge, { macro: 0.2 }); finish(M.leaves, { sway: 0.045, macro: 0.16 }); finish(M.blade, { sway: 0.05, blade: true, macro: 0.2 });
  // まわりの けしきが うつりこむ もの（つよさ）
  M.reflect = { carp: 0.8, carg: 1.5, chrome: 1.0, lampW: 1.0, lampR: 0.8, glass: 1.0, hwin: 1.0, hwinL: 1.0, winDark: 1.0, winLit: 1.0, clearO: 1.0, glossy: 0.45, metal: 0.6, vending: 0.35, manhole: 0.5, tile: 0.5 };
  return M;
}
