// うごくもの：海・電車とふみきり・はま丸・灯台のあかり・カモメ・雨・花火・ネズミ
import * as THREE from './three.js';
import { Batch, rgb, mat4 } from './geom.js';
import { CITY } from './npc.js';
import { SEA, QUAY, LIGHT, BOAT, TRACK, STOP } from './port.js';
import { clamp, damp, lerp, rand, angDiff, rng } from './util.js';

const CAR = 9.4, HALF_W = 1.22; // 電車 1りょうの ながさ、はばの はんぶん
export const BOAT_LEN = 9;

// 船の 当たり判定（町を つくるときに よぶ）
export function boatSolid(col) {
  const { x, z } = BOAT, o = { tag: 'boat' };
  col.box(x - 4.3, -3, z - 1.25, x + 3.0, -0.4, z + 1.25, o);
  col.box(x - 4.3, -0.4, z - 1.36, x + 3.0, -0.16, z - 1.22, o); col.box(x - 4.3, -0.4, z + 1.22, x + 3.0, -0.16, z + 1.36, o); col.box(x - 4.42, -0.4, z - 1.3, x - 4.28, -0.16, z + 1.3, o);
  col.box(x + 3.0, -3, z - 0.85, x + 4.3, 0.02, z + 0.85, o);
  col.box(x - 2.4, -0.4, z - 0.72, x - 0.8, 1.55, z + 0.72, o);
  col.box(x - 0.2, -0.4, z - 0.55, x + 0.9, 0.28, z + 0.55, o);
  col.box(x - 3.9, -0.42, z - 0.5, x - 2.75, -0.35, z + 0.5, o);
}

export class Live {
  constructor(g) {
    this.g = g; this.scene = g.scene; this.M = g.M; this.t = 0; this.wet = 0; this.forceRain = null;
    this.boatAway = false; this.sndT = 0; this.waveT = 1; this.gullT = 3;
    this.makeSea(); this.makeTrain(); this.makeCrossing(); this.makeBoat(); this.makeLamp(); this.makeGulls(); this.makeRain(); this.makeFireworks(); this.makeMice(); this.makeFue(); this.makeWindow();
  }
  build(fn, parent, o = {}) {
    const B = {}, bt = (k) => B[k] || (B[k] = new Batch()); fn(bt); const out = {};
    for (const k in B) { const m = B[k].build(this.M[k], { cast: o.cast !== false && k !== 'glow' && k !== 'glass' && k !== 'carg', receive: k !== 'glow' }); m.matrixAutoUpdate = false; parent.add(m); out[k] = m; }
    return out;
  }

  // ================= 海 =================
  makeSea() {
    const sk = this.g.env.skyU;
    const u = (this.seaU = { uT: { value: 0 }, uHor: sk.uHor, uTop: sk.uTop, uNight: sk.uNight, uMoonD: sk.uMoonDir, uSunD: sk.uSunDir, uSunC: sk.uSunCol, uWet: { value: 0 }, uBoat: { value: new THREE.Vector3() } });
    const m = new THREE.MeshStandardMaterial({ color: '#12a0d8', roughness: 0.32, metalness: 0.0 });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea = (modelMatrix * vec4(position, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSea; uniform float uT, uNight, uWet; uniform vec3 uBoat; uniform vec3 uHor, uTop, uMoonD, uSunD, uSunC;
float sh2(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float sn2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(sh2(i),sh2(i+vec2(1,0)),f.x), mix(sh2(i+vec2(0,1)),sh2(i+vec2(1,1)),f.x), f.y); }
float seaH(vec2 p){ return sn2(p*0.35+vec2(uT*0.16,-uT*0.22))*1.0 + sn2(p*0.9+vec2(-uT*0.3,-uT*0.35))*0.42 + sn2(p*2.3+vec2(uT*0.5,-uT*0.45))*0.16; }
vec3 seaN(vec2 p, float k){ float e=0.12; float h=seaH(p); return normalize(vec3((h-seaH(p+vec2(e,0.0)))/e*k, 1.0, (h-seaH(p+vec2(0.0,e)))/e*k)); }`)
        .replace('#include <opaque_fragment>', `
  vec3 toC = cameraPosition - vSea; float dist = length(toC); vec3 V = toC / dist;
  vec3 N = seaN(vSea.xz, 0.32 / (1.0 + dist*0.03));
  float fr = 0.03 + 0.97*pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 R3 = reflect(-V, N); vec3 skyc = mix(uHor, uTop, pow(clamp(R3.y,0.0,1.0), 0.5));
  outgoingLight = mix(outgoingLight*1.0, skyc*0.8, clamp(fr, 0.0, 0.92));
  outgoingLight += uSunC * pow(max(dot(R3, uSunD),0.0), 260.0) * 3.0 * (1.0-uNight) * (1.0-uWet);
  outgoingLight += vec3(0.95,0.95,0.85) * pow(max(dot(R3, uMoonD),0.0), 160.0) * 1.3 * uNight * (1.0-uWet);
  float wx = vSea.x, wob = sn2(vec2(wx*0.5, uT*0.12))*0.9 + sin(uT*0.7 + wx*0.12)*0.45;
  float sd = vSea.z - (75.0 + wob);
  float foam = 0.0;
  if (wx > 9.4 && vSea.z < 82.0) {
    foam = smoothstep(0.55, 0.0, abs(sd + 0.35)) * (0.55 + 0.45*sn2(vSea.xz*3.0 + uT*0.3));
    foam += smoothstep(0.28, 0.0, abs(sd - 1.9 - 0.8*sin(uT*0.35))) * 0.4 * step(0.42, sn2(vSea.xz*vec2(1.2,4.0)));
  }
  if (uBoat.z > 0.5) { vec2 b = vSea.xz - uBoat.xy; float back = 4.6 - b.x; if (back > 0.0) { float w = 0.25 + min(back*0.5, 1.4) + back*0.13; foam += (smoothstep(0.5+back*0.02, 0.0, abs(abs(b.y)-w))*0.75 + step(9.0, back)*smoothstep(1.3, 0.2, abs(b.y))*0.45) * exp(-back*0.045) * (0.45+0.75*sn2(vSea.xz*4.0)); } }
  outgoingLight = mix(outgoingLight, vec3(0.86,0.9,0.9) * (0.9 - uNight*0.72), clamp(foam, 0.0, 0.85));
  #include <opaque_fragment>`);
    };
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const sea = (this.sea = new THREE.Mesh(geo, m)); sea.scale.set(1500, 1, 1000); sea.position.set(0, SEA, 64 + 500); sea.receiveShadow = false;
    this.scene.add(sea);
    // 町の むこうの 地面（海との さかいめが きれないように）
    const land = this.land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#7ccc50', roughness: 1 })); land.scale.set(1500, 1, 600); land.position.set(0, -0.6, 64 - 300); this.scene.add(land);
    // 沖の 島
    const isl = new THREE.MeshBasicMaterial({ color: '#4fa088', fog: false }); this.islandMat = isl;
    for (const [x, z, r, h] of [[-190, 420, 70, 26], [-120, 440, 40, 15], [230, 470, 95, 34]]) { const k = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), isl); k.scale.set(r, h, r * 0.5); k.position.set(x, SEA, z); this.scene.add(k); }
  }

  // ================= 電車 =================
  makeTrain() {
    const tr = (this.train = { on: false, x: -90, dir: 1, v: 0, phase: 'off', dwell: 0, hour: -1, passed: false, open: 0 });
    const grp = (tr.group = new THREE.Group()); this.scene.add(grp); grp.visible = false;
    const cream = rgb('#fff2cc'), green = rgb('#0f8f66'), dark = rgb('#2b2c2e'), gray = rgb('#8a8f92'), roofC = rgb('#8fb0c8');
    this.build((bt) => {
      // よこの 断面（z, y, 色）。かたは まるく
      const yel = rgb('#ffd028'), prof = [[1.16, 0.95, green], [1.215, 1.02, green], [HALF_W, 1.12, green], [HALF_W, 1.75, green], [HALF_W, 1.75, yel], [HALF_W, 1.86, yel], [HALF_W, 1.86, cream], [HALF_W, 2.98, cream]];
      for (let i = 0; i <= 7; i++) { const t = (i / 7) * Math.PI / 2; prof.push([HALF_W - 0.5 + 0.5 * Math.cos(t), 2.98 + 0.44 * Math.sin(t), i < 2 ? cream : roofC]); } prof.push([0, 3.5, roofC]);
      const N0 = prof.map((p, i) => { let u = i, v = i; while (u > 0 && prof[u][0] === p[0] && prof[u][1] === p[1]) u--; while (v < prof.length - 1 && prof[v][0] === p[0] && prof[v][1] === p[1]) v++; const dz = prof[v][0] - prof[u][0], dy = prof[v][1] - prof[u][1], l = Math.hypot(dz, dy) || 1; return i === prof.length - 1 ? [0, 1] : [dy / l, -dz / l]; });
      const vtx = (B, p, n, c) => { B.pos.push(...p); B.nor.push(...n); B.uv.push(0, 0); B.col.push(...c); return B.pos.length / 3 - 1; };
      const face = (B, i, j, k) => { const g = (q, o) => B.pos[q * 3 + o], a = [0, 1, 2].map((o) => g(j, o) - g(i, o)), b = [0, 1, 2].map((o) => g(k, o) - g(i, o)), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; if (n[0] * B.nor[i * 3] + n[1] * B.nor[i * 3 + 1] + n[2] * B.nor[i * 3 + 2] >= 0) B.idx.push(i, j, k); else B.idx.push(i, k, j); };
      for (const s of [-1, 1]) {
        const cx = s * (CAR / 2 + 0.2), x0 = cx - CAR / 2, x1 = cx + CAR / 2, P = bt('carp'), G = bt('carg'), L = bt('glow'), F = bt('metal'), glassC = rgb('#1c2a3a'), out = s > 0 ? x1 : x0;
        // 車体：はしは すこし すぼむ
        const xs = [[0, 0.93], [0.06, 0.965], [0.16, 0.99], [0.3, 1]], rings = [...xs.map(([d, k]) => [x0 + d, k, -1 + d / 0.3]), ...xs.map(([d, k]) => [x1 - d, k, 1 - d / 0.3]).reverse()];
        for (const z of [-1, 1]) { const id = rings.map(([x, k, e]) => prof.map((p, i) => { const y = p[1] > 2 ? 2 + (p[1] - 2) * (0.7 + 0.3 * k) : p[1], q = 1 - Math.abs(e) * 0.35; return vtx(P, [x, y, z * p[0] * k], [e * 0.7, N0[i][1] * q, z * N0[i][0] * q], p[2]); })); for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < prof.length - 1; j++) { if (prof[j][0] === prof[j + 1][0] && prof[j][1] === prof[j + 1][1]) continue; face(P, id[i][j], id[i + 1][j], id[i + 1][j + 1]); face(P, id[i][j], id[i + 1][j + 1], id[i][j + 1]); } }
        for (const [ex, e] of [[x0, -1], [x1, 1]]) for (let j = 0; j < prof.length - 1; j++) { const [A, C] = [prof[j], prof[j + 1]]; if (A[1] === C[1]) continue; const Y = (y) => (y > 2 ? 2 + (y - 2) * 0.979 : y), q = [[A[0], A[1]], [C[0], C[1]]].flatMap(([z, y]) => [-1, 1].map((g) => vtx(P, [ex, Y(y), g * z * 0.93], [e, 0, 0], A[2]))); face(P, q[0], q[1], q[3]); face(P, q[0], q[3], q[2]); }
        // やねの 上：れいぼう・つうふう
        P.box(cx - 1.3, 3.46, -0.72, cx + 1.3, 3.74, 0.72, { c: gray }); for (let i = 0; i < 9; i++) bt('plain').box(cx - 1.1 + i * 0.26, 3.52, -0.73, cx - 1.0 + i * 0.26, 3.68, 0.73, { c: dark }); for (const a of [-3.4, 3.4]) P.box(cx + a - 0.45, 3.46, -0.4, cx + a + 0.45, 3.62, 0.4, { c: gray });
        for (const g of [-1, 1]) {
          const z = g * (HALF_W + 0.008), fr = (a, b, y0, y1, w = 0.045) => { for (const [p, q, r, t] of [[a - w, a, y0 - w, y1 + w], [b, b + w, y0 - w, y1 + w], [a, b, y0 - w, y0], [a, b, y1, y1 + w]]) F.box(p, r, Math.min(z, z + g * 0.022) - 0.004, q, t, Math.max(z, z + g * 0.022), { c: [0.72, 0.75, 0.8] }); };
          const pane = (a, b, y0, y1) => { const W = [[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]]; G.quad(...W, { two: true, c: glassC }); L.quad(...W.map((p) => [p[0], p[1], z - g * 0.004]), { two: true, c: rgb('#e8c890') }); };
          for (let i = 0; i < 3; i++) { const a = cx - 2.55 + i * 1.75; pane(a, a + 1.6, 2.05, 2.92); fr(a, a + 1.6, 2.05, 2.92); F.box(a, 2.56, z - 0.01, a + 1.6, 2.585, z + 0.01, { c: [0.72, 0.75, 0.8] }); }
          for (const a of [x0 + 0.62, x1 - 1.8]) { const b = a + 1.18, m = (a + b) / 2; for (const x of [a - 0.02, m, b + 0.02]) bt('plain').box(x - 0.012, 1.02, z - 0.012, x + 0.012, 3.0, z + 0.012, { c: dark }); for (const [p, q] of [[a + 0.1, m - 0.08], [m + 0.08, b - 0.1]]) { pane(p, q, 1.98, 2.86); fr(p, q, 1.98, 2.86, 0.03); } F.box(a - 0.05, 3.0, z - 0.03, b + 0.05, 3.05, z + 0.03, { c: gray }); F.box(a, 0.98, z - 0.03, b, 1.02, z + 0.06, { c: gray }); L.box(b + 0.1, 2.7, z - 0.01, b + 0.18, 2.78, z + 0.02, { c: rgb('#ffb070') }); }
        }
        // かお：まど・ライト・ゆきさき・れんけつき
        const X = out + s * 0.012, fq = (B, z0, z1, y0, y1, c, d = 0) => B.quad([X + s * d, y0, s * z1], [X + s * d, y0, s * z0], [X + s * d, y1, s * z0], [X + s * d, y1, s * z1], { c });
        fq(bt('plain'), -1.04, 1.04, 1.98, 3.02, dark); for (const [p, q] of [[-0.98, -0.36], [-0.3, 0.3], [0.36, 0.98]]) fq(G, p, q, 2.04, 2.96, glassC, 0.006);
        for (const z of [-0.8, 0.8]) { F.add(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 24), mat4(X, 1.42, z, 0, 0, Math.PI / 2), { c: [0.75, 0.78, 0.82] }); L.add(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 24), mat4(X, 1.42, z, 0, 0, Math.PI / 2), { c: rgb('#fff2d0') }); bt('lampR').add(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), mat4(X, 1.16, z, 0, 0, Math.PI / 2), { c: rgb('#e01818') }); }
        P.box(X - 0.05, 3.08, -0.52, X + 0.05, 3.32, 0.52, { c: dark }); L.box(X - 0.055, 3.11, -0.48, X + 0.055, 3.29, 0.48, { c: rgb('#cfe0c0') });
        for (const w of [-0.34, 0.28]) F.add(new THREE.BoxGeometry(0.012, 0.5, 0.02), mat4(X + s * 0.02, 2.24, w, 0.5, 0, 0), { c: dark }); bt('plain').box(Math.min(X, X + s * 0.35), 0.72, -0.14, Math.max(X, X + s * 0.35), 0.92, 0.14, { c: dark }); bt('plain').box(X - 0.06, 0.36, -1.0, X + 0.04, 0.68, 1.0, { c: gray });
        // ゆかした
        bt('plain').box(x0 + 0.3, 0.82, -1.02, x1 - 0.3, 0.96, 1.02, { c: dark }); for (const [p, q, c] of [[-1.55, -0.75, gray], [-0.6, 0.35, dark], [0.5, 1.5, gray]]) for (const g of [-1, 1]) bt('metal').box(cx + p, 0.42, g > 0 ? 0.55 : -1.0, cx + q, 0.84, g > 0 ? 1.0 : -0.55, { c });
        for (const a of [-3.1, 3.1]) { for (const g of [-1, 1]) { const w = g * 0.72; bt('plain').box(cx + a - 1.15, 0.5, w - 0.05, cx + a + 1.15, 0.68, w + 0.05, { c: rgb('#4a4f55') }); for (const q of [-0.8, 0.8]) bt('plain').box(cx + a + q - 0.14, 0.4, w - 0.09, cx + a + q + 0.14, 0.64, w + 0.09, { c: dark }); for (const q of [-0.22, 0.22]) bt('metal').add(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 12), mat4(cx + a + q, 0.76, w), { c: gray }); }
          for (const q of [-0.8, 0.8]) for (const z of [-0.53, 0.53]) { bt('metal').add(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 26), mat4(cx + a + q, 0.52, z, Math.PI / 2, 0, 0), { c: rgb('#70777e') }); bt('plain').add(new THREE.CylinderGeometry(0.28, 0.28, 0.126, 22), mat4(cx + a + q, 0.52, z, Math.PI / 2, 0, 0), { c: rgb('#42474d') }); } }
      }
      bt('plain').box(-0.25, 1.0, -0.9, 0.25, 3.2, 0.9, { c: dark });
    }, grp);
  }
  startTrain(dir = 1) { const t = this.train; if (t.on) return; t.on = true; t.dir = dir; t.x = -dir * 92; t.v = 17; t.phase = 'in'; t.passed = false; t.group.visible = true; }
  get trainReady() { return this.train.phase === 'stop' && this.train.dwell > 0.6; }
  updateTrain(dt) {
    const t = this.train, g = this.g, st = g.state;
    const h = Math.floor(st.clock);
    if (h !== t.hour) { const first = t.hour === -1; t.hour = h; if (!first && h >= 6 && h <= 22 && g.mode === 'play') this.startTrain(h % 2 ? 1 : -1); }
    if (t.on) {
      const left = (STOP - t.x) * t.dir;
      if (t.phase === 'in') { t.v = Math.min(17, Math.sqrt(Math.max(0.02, 2 * 3.2 * left))); if (left < 0.06) { t.phase = 'stop'; t.dwell = t.hold ? 999 : 13; t.v = 0; this.noise(0.5, { f: 900, to: 300, vol: 0.12 }, t.x); } }
      else if (t.phase === 'stop') { t.dwell -= dt; if (t.dwell <= 0) { t.phase = 'out'; g.audio.ctx && this.near(t.x, TRACK, 40) > 0 && g.audio.whistle(0.1 * this.near(t.x, TRACK, 40)); } }
      else { t.v = Math.min(17, t.v + 3.0 * dt); if (Math.abs(t.x) > 92 && (t.x - STOP) * t.dir > 0) { t.on = false; t.phase = 'off'; t.group.visible = false; } }
      t.x += t.v * t.dir * dt; if (t.x * t.dir > CAR + 1.5) t.passed = true;
      if (g.cityOn) t.group.position.set(CITY.x + t.x - STOP, 0, CITY.z + 34); else t.group.position.set(t.x, 0, TRACK); t.group.rotation.z = t.v > 1 ? Math.sin(this.t * 9) * 0.0016 : 0;
      // ゴトン ゴトン
      t.beat = (t.beat || 0) - dt * t.v; if (t.v > 0.5 && t.beat < 0) { t.beat = 4.7; const v = this.near(t.x, TRACK, 45) * 0.2; if (v > 0.004 && g.audio.ctx) { g.audio.noise(0.09, { type: 'lowpass', f: 320, vol: v }); g.audio.noise(0.09, { type: 'lowpass', f: 260, vol: v, at: 0.12 }); } }
      // ねこは ひかれない。よこに とびのく
      if (g.mode === 'play' && !g.story.busy) {
        const pl = g.player, p = pl.pos, half = CAR + 0.45, dz = p.z - TRACK;
        if (Math.abs(p.x - t.x) < half + t.v * 0.1 && Math.abs(dz) < HALF_W + 0.2 && p.y < 3.2) {
          const side = dz >= 0 ? 1 : -1, y = side > 0 && p.x > 5.8 && p.x < 34.2 ? 0.9 : 0;
          if (t.v > 2) { pl.m.place(p.x, y, TRACK + side * (y ? 2.35 : 2.1), pl.m.yaw); pl.cat.play('hit', 0.5); g.audio.hiss(); g.rig.shake = 0.12; g.ui.toast('あぶない！ あわてて とびのいた', 'bad'); }
          else pl.m.pos.z = TRACK + side * (HALF_W + 0.2);
        }
      }
    }
  }
  near(x, z, r) { const p = this.g.player.pos, d = Math.hypot(p.x - x, p.z - z); return Math.max(0, 1 - d / r); }
  noise(dur, o, x, z = TRACK) { const v = this.near(x, z, 45); if (v > 0.03 && this.g.audio.ctx) this.g.audio.noise(dur, { ...o, vol: o.vol * v }); }

  makeCrossing() {
    const g = (this.cross = { arms: [], lamps: [], a: 0, t: 0, ding: 0 });
    for (const [x, z, s] of [[-3.0, TRACK - 3.35, 1], [3.0, TRACK + 3.35, -1]]) {
      const piv = new THREE.Group(); piv.position.set(x, 0.95, z); this.scene.add(piv);
      const bb = new Batch(); for (let i = 0; i < 10; i++) { const a = s * (0.1 + i * 0.5), c = s * (0.1 + (i + 1) * 0.5); bb.box(Math.min(a, c), -0.04, -0.03, Math.max(a, c), 0.04, 0.03, { c: i % 2 ? rgb('#22242a') : rgb('#e8bd2a') }); }
      const m = bb.build(this.M.glossy); m.matrixAutoUpdate = true; piv.add(m); g.arms.push([piv, s]);
    }
    const geo = new THREE.SphereGeometry(0.11, 10, 8);
    for (const [x, z, f] of [[-3.0, TRACK - 3.1, -1], [3.0, TRACK + 3.1, 1]]) for (const d of [-0.27, 0.27]) {
      const mat = new THREE.MeshStandardMaterial({ color: '#5a1512', emissive: '#ff2a1a', emissiveIntensity: 0, roughness: 0.4 }), m = new THREE.Mesh(geo, mat); m.position.set(x + d, 2.31, z + f * 0.05); this.scene.add(m); g.lamps.push([mat, d > 0 ? 1 : 0]);
    }
  }
  get closed() {
    const t = this.train; if (!t.on || t.passed) return false;
    const d = -t.x * t.dir; // ふみきりまでの のこり
    if (t.phase === 'stop' && t.dwell > 4.5) return false;
    if (t.phase === 'in' && t.dir < 0 && t.x > STOP) return false;
    return d < 90;
  }
  updateCrossing(dt) {
    const c = this.cross, on = this.closed; c.a = damp(c.a, on ? 1 : 0, 1.6, dt); c.t += dt;
    for (const [p, s] of c.arms) p.rotation.z = s * (1 - c.a) * 1.42;
    const bl = Math.floor(c.t * 2.2) % 2;
    for (const [m, i] of c.lamps) m.emissiveIntensity = on && i === bl ? 3 : 0;
    if (on) { c.ding -= dt; if (c.ding <= 0) { c.ding = 0.42; const v = this.near(0, TRACK, 34); if (v > 0.02) { this.g.audio.tone(c.alt ? 700 : 760, 0.3, { type: 'triangle', vol: 0.07 * v }); c.alt = !c.alt; } } } else c.ding = 0;
  }

  // ================= はま丸 =================
  makeBoat() {
    const g = (this.boat = new THREE.Group()); this.scene.add(g); g.position.set(BOAT.x, SEA, BOAT.z);
    const WHITE = rgb('#eef0ec'), BLUE = rgb('#1f78e8'), RED = rgb('#f04030'), DECK = rgb('#7fe0c0'), GR = rgb('#6a6f74');
    this.build((bt) => {
      // 船体：はしごのように 輪切りを つなぐ。y=0 が 水面
      const n = 18, X = (i) => -4.45 + (i / n) * 9.2;
      const sec = (i) => { const x = X(i), t = i / n, f = t < 0.62 ? 1 : 1 - Math.pow((t - 0.62) / 0.38, 2.1), w = 1.38 * Math.max(0.02, f), sh = 0.95 + Math.pow(Math.max(0, t - 0.45) / 0.55, 2) * 0.62; return { x, r: [[sh, w], [sh - 0.16, w * 0.99], [0.12, w * 0.9], [-0.25, w * 0.74], [-0.6, w * 0.12]] }; };
      const cols = [WHITE, BLUE, RED, RED];
      for (let i = 0; i < n; i++) { const a = sec(i), b = sec(i + 1); for (let k = 0; k < 4; k++) for (const s of [1, -1]) { const p = (q, j) => [q.x, q.r[j][0], s * q.r[j][1]]; const Q = s > 0 ? [p(a, k + 1), p(b, k + 1), p(b, k), p(a, k)] : [p(b, k + 1), p(a, k + 1), p(a, k), p(b, k)]; bt('glossy').quad(...Q, { c: cols[k] }); if (k < 2) bt('plain').quad(Q[1], Q[0], Q[3], Q[2], { c: WHITE }); } }
      const s0 = sec(0).r; for (let k = 0; k < 4; k++) bt('glossy').quad([X(0), s0[k + 1][0], -s0[k + 1][1]], [X(0), s0[k + 1][0], s0[k + 1][1]], [X(0), s0[k][0], s0[k][1]], [X(0), s0[k][0], -s0[k][1]], { c: cols[k], two: true });
      // かんぱん（高さ 0.7 ＝ せかいの -0.4）
      for (let i = 0; i < n; i++) { const a = sec(i), b = sec(i + 1), y = i >= 14 ? 1.12 : 0.7, wa = a.r[1][1] * 0.98, wb = b.r[1][1] * 0.98; bt('plain').quad([a.x, y, wa], [b.x, y, wb], [b.x, y, -wb], [a.x, y, -wa], { c: DECK }); }
      const xs = X(14); bt('plain').box(xs - 0.03, 0.7, -1.1, xs + 0.03, 1.12, 1.1, { c: WHITE });
      // そうだしつ
      bt('plain').box(-2.4, 0.7, -0.72, -0.8, 2.58, 0.72, { c: WHITE }); bt('glossy').box(-2.52, 2.55, -0.84, -0.62, 2.66, 0.84, { c: BLUE });
      const w = 0.735; for (const z of [-w, w]) bt('glass').quad([-2.2, 1.7, z], [-1.0, 1.7, z], [-1.0, 2.35, z], [-2.2, 2.35, z], { two: true }); bt('glass').quad([-0.785, 1.7, -0.6], [-0.785, 1.7, 0.6], [-0.785, 2.35, 0.6], [-0.785, 2.35, -0.6], { two: true });
      bt('plain').box(-2.42, 0.72, -0.3, -2.39, 2.3, 0.3, { c: rgb('#8a6a48') });
      // いけす・あみ・ねどこ
      bt('plain').box(-0.2, 0.7, -0.55, 0.9, 1.38, 0.55, { c: rgb('#d9dcd6') }); bt('planks').box(-0.24, 1.3, -0.59, 0.94, 1.385, 0.59, { c: rgb('#b89468') });
      bt('cloth').box(-3.9, 0.69, -0.5, -2.75, 0.755, 0.5, { c: rgb('#2f9af0') });
      // マスト
      const cy = new THREE.CylinderGeometry(1, 1, 1, 8); bt('metal').add(cy, mat4(-2.62, 2.4, 0, 0, 0, 0, 0.045, 3.4, 0.045), { c: GR }); bt('metal').add(cy, mat4(-2.62, 3.5, 0, Math.PI / 2, 0, 0, 0.03, 1.5, 0.03), { c: GR });
      for (const z of [-0.6, 0, 0.6]) bt('glow').add(new THREE.SphereGeometry(0.1, 8, 6), mat4(-2.62, 3.4, z), { c: rgb('#ffe8b0') });
      bt('cloth').quad([-2.62, 3.65, 0], [-3.35, 3.62, 0.08], [-3.35, 4.0, 0.08], [-2.62, 4.05, 0], { two: true, c: rgb('#c8382c') });
      for (const x of [-3.2, -1.2, 1.0, 2.4]) for (const s of [-1, 1]) bt('plain').add(new THREE.TorusGeometry(0.2, 0.07, 6, 12), mat4(x, 0.42, s * 1.42), { c: rgb('#26272a') });
    }, g);
    for (const m of g.children) m.matrixAutoUpdate = true;
  }

  // ================= 灯台の あかり =================
  makeLamp() {
    const L = (this.lamp = new THREE.Group()); L.position.set(LIGHT.x, LIGHT.top + 0.85, LIGHT.z); this.scene.add(L);
    this.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0' })); L.add(this.bulb);
    const geo = new THREE.CylinderGeometry(3.4, 0.16, 46, 20, 1, true); geo.translate(0, 23, 0); geo.rotateZ(-Math.PI / 2);
    const mat = (this.beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0 } }, vertexShader: 'varying float vX; varying vec3 vN, vV; void main(){ vX = position.x/46.0; vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }', fragmentShader: 'varying float vX; varying vec3 vN, vV; uniform float uA; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 1.5); gl_FragColor = vec4(vec3(1.0,0.93,0.72)*e*pow(1.0-vX,1.6)*uA, 1.0); }' }));
    for (const r of [0, Math.PI]) { const b = new THREE.Mesh(geo, mat); b.rotation.y = r; b.renderOrder = 3; b.frustumCulled = false; L.add(b); }
  }

  // ================= カモメ =================
  makeGulls() {
    const n = 7, R = rng(5); this.gulls = [];
    for (let i = 0; i < n; i++) this.gulls.push({ cx: -28 + R() * 52, cz: 78 + R() * 16, r: 7 + R() * 13, h: 8 + R() * 9, sp: (0.22 + R() * 0.16) * (R() < 0.5 ? -1 : 1), ph: R() * 6.28 });
    const geo = (this.gullGeo = new THREE.BufferGeometry()); const tri = 8;
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * tri * 9), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * tri * 9), 3));
    this.gullMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, flatShading: true })); this.gullMesh.frustumCulled = false; this.scene.add(this.gullMesh);
  }
  updateGulls() {
    const P = this.gullGeo.attributes.position, C = this.gullGeo.attributes.color; let k = 0;
    const W = [0.92, 0.93, 0.93], G = [0.5, 0.54, 0.58], D = [0.1, 0.1, 0.12], Y = [0.85, 0.55, 0.12];
    for (const u of this.gulls) {
      const a = u.ph + this.t * u.sp, x = u.cx + Math.cos(a) * u.r, z = u.cz + Math.sin(a) * u.r, y = u.h + Math.sin(this.t * 0.3 + u.ph) * 1.4, d = Math.sign(u.sp);
      const fx = -Math.sin(a) * d, fz = Math.cos(a) * d, rx = fz, rz = -fx, bank = d * 0.3, gl = Math.sin(this.t * 0.23 + u.ph * 3) > 0.1 ? 1 : 0.15, fl = Math.sin(this.t * 7 + u.ph) * 0.42 * gl + 0.12;
      const pt = (f, r, h) => [x + fx * f + rx * r, y + h + r * bank, z + fz * f + rz * r];
      const add = (p, q, s, c) => { for (const v of [p, q, s]) { P.setXYZ(k, v[0], v[1], v[2]); C.setXYZ(k, c[0], c[1], c[2]); k++; } };
      const nose = pt(0.34, 0, 0), tail = pt(-0.34, 0, 0.02), up = pt(0.02, 0, 0.09), dn = pt(0.02, 0, -0.09);
      add(nose, pt(0, 0.09, 0), up, W); add(nose, up, pt(0, -0.09, 0), W); add(tail, up, pt(0, 0.09, 0), W); add(tail, pt(0, 0.09, 0), dn, W);
      for (const s of [1, -1]) { const el = pt(0.03, s * 0.42, fl * 0.42 + 0.05), er = pt(-0.17, s * 0.42, fl * 0.42 + 0.04), tp = pt(-0.2, s * 0.92, fl * 0.75); add(pt(0.12, s * 0.05, 0.03), el, er, G); add(el, tp, er, s ? D : Y); }
    }
    P.needsUpdate = true; C.needsUpdate = true;
  }

  // ================= 雨 =================
  makeRain() {
    const n = 2600, geo = new THREE.BufferGeometry(), p = new Float32Array(n * 6), e = new Float32Array(n * 2), R = rng(3);
    for (let i = 0; i < n; i++) { const x = R(), y = R(), z = R(); p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('e', new THREE.BufferAttribute(e, 1));
    const U = (this.rainU = { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uA: { value: 0 }, uCol: { value: new THREE.Color('#c8d6e2') } });
    const m = (this.rain = new THREE.LineSegments(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: 'attribute float e; uniform float uT; uniform vec3 uC; varying float vA; void main(){ vec3 B = vec3(16.0, 9.0, 16.0); vec3 q = position*B; q.y -= uT*(9.0+position.x*3.0); q.x += uT*0.8; vec3 r = mod(q - uC + B*0.5, B) - B*0.5; vec3 w = uC + r; w.y += e*0.5; w.x -= e*0.045; vA = (1.0-e*0.75)*(1.0-smoothstep(5.0, 8.0, length(r.xz)))*smoothstep(0.3, 1.2, length(r.xz)); gl_Position = projectionMatrix*viewMatrix*vec4(w,1.0); }',
      fragmentShader: 'uniform float uA; uniform vec3 uCol; varying float vA; void main(){ gl_FragColor = vec4(uCol, uA*vA); }' })));
    m.frustumCulled = false; m.renderOrder = 4; m.visible = false; this.scene.add(m);
  }
  // 雨の つよさ（0〜1）。4日に いちど、ひるまえから ゆうがたまで
  rainAt(day, c) {
    if (this.noRain) return 0;
    if (this.forceRain !== null) return this.forceRain;
    if (day % 4 !== 3) return 0;
    return clamp((c - 11.3) / 0.6, 0, 1) * clamp((18.4 - c) / 0.7, 0, 1);
  }
  get raining() { return this.wet > 0.35; }

  // ================= 花火 =================
  makeFireworks() {
    const n = (this.fwN = 1800), geo = (this.fwGeo = new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const m = (this.fw = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.5, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, map: dot() })));
    m.frustumCulled = false; m.visible = false; this.scene.add(m);
    this.fwP = []; this.fwRise = []; this.fwOn = false; this.fwT = 0;
  }
  burst(x, y, z, hue, big = 1, kind = 0) {
    const N = Math.round((kind === 1 ? 110 : 200) * big), c = new THREE.Color(), c2 = new THREE.Color().setHSL((hue + 0.12) % 1, 0.9, 0.62);
    for (let i = 0; i < N && this.fwP.length < this.fwN; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - u * u), inner = i % 3 === 0, s = (inner ? 14 : 27) * big * (kind === 1 ? rand(0.5, 1) : rand(0.94, 1.04));
      c.setHSL(kind === 1 ? 0.11 : hue, kind === 1 ? 0.75 : 0.95, 0.58); const cc = inner && kind !== 1 ? c2 : c;
      this.fwP.push({ x, y, z, vx: q * Math.cos(a) * s, vy: u * s, vz: q * Math.sin(a) * s, t: 0, life: kind === 1 ? rand(2.6, 3.8) : rand(1.6, 2.3), r: cc.r, g: cc.g, b: cc.b, drag: kind === 1 ? 1.9 : 1.5, gr: kind === 1 ? 3.4 : 2.2 });
    }
    const v = 0.24 * big; if (this.g.audio.ctx) { this.g.audio.tone(75, 0.7, { to: 34, vol: v, at: 0.35 }); this.g.audio.noise(0.9, { type: 'lowpass', f: 520, to: 120, vol: v * 0.7, at: 0.35 }); this.g.audio.noise(0.8, { type: 'highpass', f: 4200, vol: 0.02, at: 1.0 }); }
  }
  updateFireworks(dt) {
    if (this.fwOn) { this.fwT -= dt; if (this.fwT <= 0) { this.fwT = rand(0.5, 1.3); const k = Math.random() < 0.2 ? 2 : 1; for (let i = 0; i < k; i++) this.fwRise.push({ x: rand(-62, 24), z: rand(150, 175), y: 0, to: rand(38, 58), hue: Math.random(), big: rand(0.8, 1.3), kind: Math.random() < 0.25 ? 1 : 0 }); if (this.g.audio.ctx) this.g.audio.tone(900, 0.9, { to: 1500, vol: 0.012 }); } }
    for (let i = this.fwRise.length - 1; i >= 0; i--) { const r = this.fwRise[i]; r.y += (r.to - r.y + 5) * 1.3 * dt; if (r.y > r.to - 1) { this.fwRise.splice(i, 1); this.burst(r.x, r.y, r.z, r.hue, r.big, r.kind); } }
    const any = this.fwP.length + this.fwRise.length > 0; this.fw.visible = any; if (!any) return;
    const P = this.fwGeo.attributes.position, C = this.fwGeo.attributes.color; let n = 0;
    for (let i = this.fwP.length - 1; i >= 0; i--) {
      const q = this.fwP[i]; q.t += dt; if (q.t > q.life) { this.fwP[i] = this.fwP[this.fwP.length - 1]; this.fwP.pop(); continue; }
      const d = Math.exp(-q.drag * dt); q.vx *= d; q.vz *= d; q.vy = q.vy * d - q.gr * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
    }
    for (const q of this.fwP) { const f = 1 - q.t / q.life, k = Math.pow(f, 0.8) * 2.0 * (q.t > q.life * 0.65 ? 0.6 + 0.4 * Math.random() : 1); P.setXYZ(n, q.x, q.y, q.z); C.setXYZ(n, q.r * k, q.g * k, q.b * k); n++; }
    for (const r of this.fwRise) { if (n >= this.fwN) break; P.setXYZ(n, r.x + Math.sin(this.t * 22) * 0.12, r.y, r.z); C.setXYZ(n, 1.2, 0.85, 0.45); n++; }
    this.fwGeo.setDrawRange(0, n); P.needsUpdate = true; C.needsUpdate = true;
  }

  // ================= ネズミ =================
  makeMice() {
    this.mice = []; const mat = new THREE.MeshStandardMaterial({ color: '#7a6f66', roughness: 0.9 }), pink = new THREE.MeshStandardMaterial({ color: '#d8a09a', roughness: 0.7 }), blk = new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.3 }), S = new THREE.SphereGeometry(1, 12, 8);
    for (let i = 0; i < 3; i++) {
      const grp = new THREE.Group(), add = (m, x, y, z, a, b, c) => { const q = new THREE.Mesh(S, m); q.position.set(x, y, z); q.scale.set(a, b, c); q.castShadow = true; grp.add(q); return q; };
      add(mat, 0, 0.035, 0, 0.03, 0.03, 0.052); add(mat, 0, 0.042, 0.052, 0.021, 0.02, 0.03); add(pink, 0, 0.04, 0.084, 0.005, 0.005, 0.005);
      for (const s of [1, -1]) { add(pink, s * 0.018, 0.064, 0.04, 0.013, 0.014, 0.004); add(blk, s * 0.013, 0.05, 0.068, 0.004, 0.005, 0.004); }
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.03, -0.045), new THREE.Vector3(0.012, 0.015, -0.09), new THREE.Vector3(-0.012, 0.008, -0.14), new THREE.Vector3(0.006, 0.01, -0.18)]); grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.0035, 5), pink));
      grp.visible = false; grp.scale.setScalar(1.35); this.scene.add(grp); this.mice.push({ g: grp, x: 0, z: 0, yaw: 0, sp: 0, run: 0, rest: 0, alive: false, tx: 0, tz: 0, idle: 1 });
    }
  }
  spawnMice(n) { const pts = this.g.town.points.mice; this.mice.forEach((m, i) => { m.alive = i < n; m.g.visible = m.alive; m.x = pts[i][0]; m.z = pts[i][1]; m.sp = 0; m.run = 0; m.rest = 0; }); }
  updateMice(dt) {
    const g = this.g, f = g.state.flags, p = g.player.pos, col = g.town.col, want = f.miceAsk && !f.miceDone;
    if (!want) { if (this.miceOn) { this.miceOn = false; for (const m of this.mice) { m.alive = false; m.g.visible = false; } } return; }
    if (!this.miceOn) { this.miceOn = true; this.spawnMice(3 - (f.mice || 0)); }
    if (g.mode !== 'play' || g.story.busy) return;
    for (const m of this.mice) {
      if (!m.alive) continue;
      const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz), see = g.player.sneak ? 0.8 : 2.3;
      m.rest -= dt;
      if (p.y < 0.6 && d < see && m.run <= 0 && m.rest <= 0) {
        m.run = 1.15; let best = -1; for (let k = 0; k < 10; k++) { const a = Math.atan2(dx, dz) + rand(-1.5, 1.5), far = col.ray(m.x, 0.06, m.z, Math.sin(a), 0, Math.cos(a), 3.6, true), q = { x: m.x + Math.sin(a) * far, z: m.z + Math.cos(a) * far }, s = Math.hypot(q.x - p.x, q.z - p.z) + far * 0.4; if (s > best) { best = s; m.tx = q.x; m.tz = q.z; } }
        if (d < 6 && g.audio.ctx) g.audio.tone(3100, 0.06, { to: 3900, vol: 0.03 });
      }
      if (m.run > 0) { m.run -= dt; m.sp = 3.9; if (m.run <= 0) m.rest = 1.1; }
      else { m.idle -= dt; if (m.idle < 0) { m.idle = rand(0.6, 2.4); m.sp = Math.random() < 0.6 ? 0.5 : 0; m.tx = m.x + rand(-1.5, 1.5); m.tz = m.z + rand(-1.5, 1.5); } }
      const tx = m.tx - m.x, tz = m.tz - m.z, td = Math.hypot(tx, tz);
      if (td < 0.12) { m.sp = 0; if (m.run > 0) { m.run = 0; m.rest = 1.5; } }
      else if (m.sp > 0) { m.yaw += clamp(angDiff(m.yaw, Math.atan2(tx, tz)), -14 * dt, 14 * dt); const q = { x: m.x, y: 0.02, z: m.z }; col.move(q, 0.07, 0.1, (tx / td) * m.sp * dt, (tz / td) * m.sp * dt, 0.03, null); m.x = clamp(q.x, 28.4, 43.6); m.z = clamp(q.z, 17.4, 37.6); }
      m.g.position.set(m.x, 0.012 + (m.sp > 1 ? Math.abs(Math.sin(this.t * 24)) * 0.014 : 0), m.z); m.g.rotation.y = m.yaw;
      if (d < 0.4 && p.y < 0.55) { m.alive = false; m.g.visible = false; g.player.cat.play('swipe', 0.4); g.audio.swipe(); g.audio.tone(3600, 0.12, { to: 2200, vol: 0.05 }); g.story.caughtMouse(); }
    }
  }

  // ================= えきちょうの ふえ =================
  makeFue() {
    const P = this.g.town.points.fue, grp = (this.fue = new THREE.Group()); grp.position.set(P.x, P.y + 0.05, P.z); grp.rotation.y = 0.7;
    const m = new THREE.MeshStandardMaterial({ color: '#e8c24a', metalness: 0.8, roughness: 0.25, emissive: '#7a5a10', emissiveIntensity: 0.6 });
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 14), m); a.rotation.x = Math.PI / 2; const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.035, 0.045), m); b.position.set(0.075, 0.022, 0); grp.add(a, b);
    this.glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color: '#ffe9a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.glint.position.y = 0.06; grp.add(this.glint); this.scene.add(grp);
  }

  // ================= 電車の まど（のって いるとき） =================
  makeWindow() {
    const g = (this.win = new THREE.Group()); g.visible = false; this.scene.add(g);
    const wall = rgb('#fff0c8'), wood = rgb('#d08a50'), seat = rgb('#18a080'), gray = rgb('#9aa0a2');
    // まどは z=0、ねこは てまえ（z が ちいさいほう）。y=0 が ゆか
    this.build((bt) => {
      const P = bt('plain');
      P.box(-4, 0, 0, 4, 0.78, 0.12, { c: wall }); P.box(-4, 1.75, 0, 4, 2.7, 0.12, { c: wall });
      for (const x of [-4, -1.35, 1.1, 3.6]) P.box(x, 0.78, 0, x + 0.25, 1.75, 0.12, { c: wall });
      for (const [a, b] of [[-3.75, -1.35], [-1.1, 1.1], [1.35, 3.6]]) { bt('metal').box(a, 1.24, 0.03, b, 1.28, 0.08, { c: gray }); }
      bt('planks').box(-4, 0.74, -0.4, 4, 0.8, 0.02, { c: wood });
      P.box(-4, 0.0, -0.95, 4, 0.42, 0, { c: seat }); P.box(-4, 0.42, -0.3, 4, 0.74, 0, { c: seat }); for (let x = -3.4; x < 4; x += 0.85) P.box(x - 0.008, 0.42, -0.306, x + 0.008, 0.74, -0.3, { c: rgb('#127a62') });
      P.box(-4, -0.06, -3, 4, 0, 0, { c: rgb('#c89a6a') }); P.box(-4, 2.7, -3, 4, 2.76, 0.12, { c: wall });
      for (const x of [-2.4, 0, 2.4]) { P.box(x - 0.015, 2.05, -1.0, x + 0.015, 2.7, -0.97, { c: rgb('#efe9d8') }); bt('plain').add(new THREE.TorusGeometry(0.09, 0.014, 6, 16), mat4(x, 1.96, -0.985), { c: rgb('#efe9d8') }); }
    }, g, { cast: false });
    for (const m of g.children) m.matrixAutoUpdate = true;
  }

  // ねこを のりものに のせる
  seat(m, cat, x, y, z, yaw) { m.frozen = true; m.pos.set(x, y, z); m.visY = y; m.yaw = yaw; cat.group.position.set(x, y, z); cat.group.rotation.y = yaw; }
  rideStart(fo) { this.ride = { x: -40, fo }; this.win.visible = true; this.g.player.pose = 'sit'; if (fo) { fo.hold = true; fo.forcePose = 'sit'; } this.g.rig.cine = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 52, snap: true }; this.g.rig.fov = 52; }
  rideEnd(fo) { this.ride = null; this.win.visible = false; const pl = this.g.player; pl.m.frozen = false; pl.pose = 'stand'; if (fo) { fo.m.frozen = false; fo.hold = false; fo.forcePose = null; } this.g.rig.cine = null; }
  sailStart(h, fo) { this.boatAway = true; this.sail = { x: -6, h, fo, a: 0, t: 0 }; this.camSide = 0; this.g.player.pose = 'sit'; h.sit = false; h.slot = 'sail'; h.path = null; if (fo) { fo.hold = true; fo.forcePose = 'sit'; } this.g.rig.cine = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 50, snap: true }; this.g.rig.fov = 50; }
  sailEnd(h, fo) { this.sail = null; this.boatAway = false; h.slot = 'x'; const pl = this.g.player; pl.m.frozen = false; pl.pose = 'stand'; if (fo) { fo.m.frozen = false; fo.hold = false; fo.forcePose = null; } this.g.rig.cine = null; }
  camTo(px, py, pz, lx, ly, lz) { const c = this.g.rig.cine; if (c) { c.pos.set(px, py, pz); c.look.set(lx, ly, lz); c.snap = true; } const k = this.g.camera; k.position.set(px, py, pz); k.lookAt(lx, ly, lz); }
  updateVehicles(dt) {
    const pl = this.g.player, t = this.t;
    if (this.ride) {
      const r = this.ride; r.x += (52 - r.x) * 0.045 * dt; const y = 1.0 + Math.abs(Math.sin(t * 3.4)) * 0.006, z = 63.4;
      this.win.position.set(r.x, y, z); this.seat(pl.m, pl.cat, r.x + 0.1, y + 0.8, z - 0.2, 0.12); if (r.fo) this.seat(r.fo.m, r.fo.cat, r.x - 0.34, y + 0.8, z - 0.2, -0.1);
      this.camTo(r.x + 0.75, y + 1.42, z - 1.75, r.x - 0.12, y + 1.12, z);
      r.b = (r.b || 0) - dt; if (r.b < 0) { r.b = 0.85; const au = this.g.audio; if (au.ctx) { au.noise(0.09, { type: 'lowpass', f: 300, vol: 0.1 }); au.noise(0.09, { type: 'lowpass', f: 240, vol: 0.1, at: 0.13 }); } }
    }
    if (this.sail) {
      const s = this.sail; s.t += dt; s.x += 1.9 * dt; const z = 178, b = this.boat, by = SEA + Math.sin(t * 1.3) * 0.07;
      b.position.set(s.x, by, z); b.rotation.set(Math.sin(t * 0.9) * 0.035, 0, Math.sin(t * 1.15) * 0.03 + 0.015);
      this.seat(pl.m, pl.cat, s.x + 2.55, by + 1.13 + b.rotation.z * 2.5, z, Math.PI / 2); if (s.fo) this.seat(s.fo.m, s.fo.cat, s.x + 0.35, by + 1.39, z + 0.1, 1.4);
      s.h.active = true; s.h.group.visible = true; s.h.yaw = 1.1; s.h.group.position.set(s.x - 3.3, by + 0.76, z + 0.1);
      s.a += dt * 0.055; const side = this.camSide ? 1 : 0; s.k = damp(s.k ?? 0, side, 0.5, dt); const a = lerp(0.95 + s.a, 2.5 + s.a, s.k), R = lerp(6.4, 7.6, s.k);
      this.camTo(s.x + 1.2 + Math.sin(a) * R, SEA + lerp(2.6, 2.2, s.k), z + Math.cos(a) * R, s.x + 0.9, SEA + 1.35, z);
      s.b = (s.b || 0) - dt; if (s.b < 0) { s.b = 0.2; if (this.g.audio.ctx) this.g.audio.noise(0.05, { type: 'lowpass', f: 380, vol: 0.05 }); }
    }
    this.seaU.uBoat.value.set(this.boat.position.x, this.boat.position.z, this.sail ? 1 : 0);
  }

  // ---- まいフレーム ----
  update(dt) {
    const g = this.g, st = g.state, p = g.player.pos, night = g.env.night, au = g.audio; this.t += dt;
    const clock = st && g.mode !== 'title' && g.mode !== 'make' ? st.clock : 17.5;
    this.seaU.uT.value = this.t; this.seaU.uWet.value = this.wet;
    this.islandMat.color.copy(g.env.skyU.uHor.value).lerp(g.env._c.set('#2f9a78'), 0.5).multiplyScalar(1 - night * 0.55);
    this.updateTrain(dt); this.updateCrossing(dt); this.updateVehicles(dt);
    if (!this.boatAway) { const b = this.boat, at = this.boatAt || BOAT; b.position.set(at.x, SEA + Math.sin(this.t * 0.9) * 0.025, at.z); b.rotation.set(Math.sin(this.t * 0.7) * 0.012, at.yaw || 0, Math.sin(this.t * 0.55 + 1) * 0.008); }
    this.lamp.rotation.y = this.t * 0.55; this.beamMat.uniforms.uA.value = night * 0.3; this.bulb.material.color.setRGB(0.5 + night * 3, 0.48 + night * 2.8, 0.4 + night * 2);
    const day = clock > 5.3 && clock < 18.6 && this.wet < 0.3; this.gullMesh.visible = day; if (day) this.updateGulls();
    // 雨
    const want = g.mode === 'title' || g.mode === 'make' ? 0 : this.rainAt(st.day, clock); this.wet = Math.abs(want - this.wet) < 0.002 ? want : damp(this.wet, want, 0.8, dt);
    g.env.wet = this.wet; this.rainU.uT.value = this.t; this.rainU.uC.value.copy(g.camera.position);
    const cp = g.camera.position, cover = this.wet > 0.02 && g.town.col.ceiling(cp.x, cp.z, cp.y) < 50; this.cov = damp(this.cov ?? 1, cover ? 0.0 : 1, 6, dt);
    this.rainU.uA.value = this.wet * 0.62 * this.cov * (1 - night * 0.45); this.rain.visible = this.rainU.uA.value > 0.01;
    this.updateFireworks(dt); this.updateMice(dt);
    this.fue.visible = !!st.flags && !st.flags.fueGot; if (this.fue.visible) this.glint.scale.setScalar(0.22 + Math.max(0, Math.sin(this.t * 2.4)) * 0.3);
    // まわりの 音
    if (au.ctx && g.mode === 'play') {
      this.waveT -= dt; if (this.waveT <= 0) { this.waveT = rand(2.6, 4.2); const v = clamp((p.z - 56) / 16, 0, 1); if (v > 0.02) au.noise(2.8, { type: 'lowpass', f: 700, to: 260, vol: 0.05 * v, a: 1.1 }); }
      this.sndT -= dt; if (this.sndT <= 0) { this.sndT = 0.45; if (this.wet > 0.05) au.noise(0.75, { type: 'highpass', f: 2600, vol: 0.022 * this.wet * lerp(0.4, 1, this.cov), a: 0.25, q: 0.3 }); }
      if (day && p.z > 56) { this.gullT -= dt; if (this.gullT <= 0) { this.gullT = rand(5, 13); for (let i = 0; i < 3; i++) au.tone(1500, 0.2, { to: 1050, type: 'sawtooth', lp: 2600, vol: 0.018, at: i * 0.27 }); } }
    }
  }
}

let _dot;
function dot() {
  if (_dot) return _dot;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  _dot = new THREE.CanvasTexture(c); return _dot;
}
