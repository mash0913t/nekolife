// 空・太陽と月・時刻による光の変化
import * as THREE from './three.js';
import { clamp, lerp, smooth } from './util.js';
import { TOWN_U } from './tex.js';
import { areaAt } from './areas.js';
const areaAO = (T, p) => { const a = areaAt(p.x, p.z); return a === 'town' ? T.ao : T[a + 'AO']; };

const K = (t, top, hor, sun, sunI, hs, hg, hi, night) => ({ t, top: new THREE.Color(top), hor: new THREE.Color(hor), sun: new THREE.Color(sun), sunI, hs: new THREE.Color(hs), hg: new THREE.Color(hg), hi, night });
const KEYS = [
  K(0, '#0f1f6e', '#4358b8', '#b0c4ff', 1.25, '#8ea4ff', '#5058a8', 1.6, 1),
  K(4.4, '#0f1f6e', '#4358b8', '#b0c4ff', 1.25, '#8ea4ff', '#5058a8', 1.6, 1),
  K(5.3, '#5a66d8', '#ff9fa0', '#ffa878', 1.3, '#ffc8dc', '#c890a8', 1.7, 0.4),
  K(6.2, '#5aa0f8', '#ffd8a0', '#ffc880', 2.2, '#ffe9d8', '#f0c8a0', 2.0, 0.05),
  K(7.6, '#2f9cff', '#a4e6ff', '#fff0cc', 2.7, '#eaf6ff', '#f4e4cc', 2.2, 0),
  K(12, '#0a7cff', '#6ed2ff', '#fffaf0', 2.8, '#eef8ff', '#f8ecd8', 2.35, 0),
  K(15.4, '#2288f8', '#8cdcff', '#fff0c4', 2.8, '#ecf4ff', '#f8e8cc', 2.25, 0),
  K(17.0, '#5a78e8', '#ffc070', '#ffb050', 2.7, '#ffe2c4', '#f4b890', 1.95, 0.05),
  K(17.9, '#6a48c8', '#ff7a50', '#ff8a40', 3.0, '#ffc4b0', '#e88898', 2.1, 0.3),
  K(18.8, '#3a2f9a', '#d85a9c', '#c0a0ff', 0.9, '#c0a0ff', '#7858a8', 1.5, 0.8),
  K(20, '#0f1f6e', '#4358b8', '#b0c4ff', 1.25, '#8ea4ff', '#5058a8', 1.6, 1),
  K(24, '#0f1f6e', '#4358b8', '#b0c4ff', 1.25, '#8ea4ff', '#5058a8', 1.6, 1),
];

const SKY_VS = /* glsl */ `varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`;
const SKY_FS = /* glsl */ `
varying vec3 vDir;
uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uMoonDir;
uniform float uNight; uniform float uTime; uniform float uWet;
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }
float h31(vec3 p){ p = fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
void main(){
  vec3 d = normalize(vDir);
  float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(uHor, uTop, pow(h, 0.5));
  col = mix(col, uHor*0.8, smoothstep(0.0, -0.12, d.y));
  float sd = max(dot(d, uSunDir), 0.0);
  col += uSunCol * (smoothstep(0.9993, 0.9997, sd)*3.0 + pow(sd, 60.0)*0.35 + pow(sd, 6.0)*0.12) * (1.0-uNight);
  float md = max(dot(d, uMoonDir), 0.0);
  col += vec3(0.95,0.95,0.85) * (smoothstep(0.9990, 0.9994, md)*1.6 + pow(md, 200.0)*0.22 + pow(md, 24.0)*0.05) * uNight * (1.0-uWet);
  if (uNight > 0.02 && d.y > 0.0 && uWet < 0.5) {
    vec3 g = floor(d*150.0); vec3 f = fract(d*150.0) - 0.5;
    float s = step(0.994, h31(g)) * smoothstep(0.34, 0.08, length(f));
    col += vec3(s) * uNight * smoothstep(0.0, 0.25, d.y) * (0.6 + 0.4*sin(uTime*2.0 + h31(g+3.0)*40.0));
  }
  if (d.y > 0.01) {
    vec2 p = d.xz/(d.y+0.18)*1.1 + vec2(uTime*0.006, uTime*0.002);
    float c = smoothstep(0.48 - uWet*0.3, 0.8 - uWet*0.1, fbm(p*1.25));
    c *= 1.0 - smoothstep(0.972, 0.9985, md) * uNight * 0.92;
    vec3 cc = mix(vec3(1.06), uHor, 0.18 + 0.25*uNight)*(1.0-uNight*0.62) + uSunCol*0.12*(1.0-uNight);
    cc = mix(cc, uTop*1.05, uWet*0.92);
    col = mix(col, cc, c*0.9*smoothstep(0.01, 0.22, d.y));
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Env {
  constructor(scene, renderer, M, town) {
    this.scene = scene; this.renderer = renderer; this.M = M; this.town = town;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(this.hemi);
    const sun = (this.sun = new THREE.DirectionalLight(0xffffff, 3));
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 160;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.014;
    scene.add(sun, sun.target);
    this.lampLight = new THREE.PointLight(0xffe2b0, 0, 11, 1.4); scene.add(this.lampLight); this.indoor = 0; this.room = null;
    scene.fog = new THREE.Fog(0xaaccee, 45, 210);
    this.skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uMoonDir: { value: new THREE.Vector3(-0.629, 0.559, 0.540).normalize() }, uNight: { value: 0 }, uTime: { value: 0 }, uWet: { value: 0 } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, uniforms: this.skyU, vertexShader: SKY_VS, fragmentShader: SKY_FS }));
    this.sky.scale.setScalar(900); this.sky.frustumCulled = false; this.sky.renderOrder = -10;
    scene.add(this.sky);
    // 遠くの山
    const hills = new THREE.Group();
    // おねの つながった 山なみを 2れつ（おくは 空の色に ちかく）。木の こんもりと 日かげは 頂点の 色で
    const ns = (x) => { const i = Math.floor(x), f = x - i, h = (k) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, u = f * f * (3 - 2 * f); return h(i) + (h(i + 1) - h(i)) * u; };
    const range = (r0, dep, hMin, hAmp, seed, mat) => {
      const NA = 300, NR = 16, pos = [], col = [], idx = [], A0 = Math.PI - 0.22, A1 = Math.PI * 2 + 0.22;
      for (let i = 0; i <= NA; i++) {
        const t = i / NA, a = A0 + (A1 - A0) * t, e = Math.min(1, t * 9, (1 - t) * 9), end = e * e * (3 - 2 * e);
        const H = (hMin + hAmp * (0.55 * ns(t * 9 + seed) + 0.3 * ns(t * 23 + seed * 2) + 0.15 * ns(t * 58 + seed * 3))) * end;
        for (let j = 0; j <= NR; j++) {
          const v = j / NR, rid = ns(t * 46 + seed * 5 + v * 1.4), rid2 = ns(t * 130 + seed + v * 5), tree = ns(t * 900 + v * 77 + seed) - 0.5;
          const y = H * Math.pow(v, 0.8) * (1 - 0.3 * (1 - v) * rid) + tree * 1.5 * Math.min(1, H / 12), r = r0 + dep * v + (rid - 0.5) * 24 * (1 - v);
          pos.push(Math.cos(a) * r, y - 4, Math.sin(a) * r);
          const slope = (ns((t + 0.004) * 46 + seed * 5 + v * 1.4) - rid) * 2.4 + (ns((t + 0.002) * 130 + seed + v * 5) - rid2) * 1.0, l = Math.max(0.62, Math.min(1.24, 0.9 + slope * 0.55 + tree * 0.2 + v * 0.1)), hz = (1 - v) * 0.1; col.push(l + hz, l + hz * 0.9, l * 0.97 + hz * 1.5);
        }
      }
      for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) { const p = i * (NR + 1) + j, q = p + NR + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.frustumCulled = false; hills.add(m);
    };
    const hillM = () => new THREE.MeshBasicMaterial({ color: '#4d6b52', fog: false, vertexColors: true, side: THREE.DoubleSide });
    this.hillMat = hillM(); this.hillFar = hillM(); range(215, 60, 13, 34, 3.7, this.hillMat); range(300, 70, 34, 46, 9.1, this.hillFar);
    scene.add(hills); this.hills = hills;
    this.makeReflect();
    this.night = 0; this.clock = 9; this.time = 0; this.wet = 0; this._g = new THREE.Color(); this._w = 0;
    this._c = new THREE.Color(); this._dir = new THREE.Vector3(); this.moonLight = new THREE.Vector3(-0.435, 0.819, 0.373).normalize();
  }

  // ---- うつりこみ：そらと、まわりの まちなみの かんたんな けしきを ときどき とりなおす ----
  makeReflect() {
    const s = (this.refScene = new THREE.Scene()), sky = new THREE.Mesh(this.sky.geometry, this.sky.material); sky.scale.setScalar(400); sky.frustumCulled = false; s.add(sky);
    this.refGround = new THREE.MeshBasicMaterial({ color: '#8f96a4' }); const g = new THREE.Mesh(new THREE.CircleGeometry(300, 24), this.refGround); g.rotation.x = -Math.PI / 2; g.position.y = -1.0; s.add(g);
    this.refWall = []; const cs = ['#ffe6bc', '#bfe9ff', '#ffd2c4', '#e8f0d0', '#fff4e0', '#d8d0f0'];
    for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, h = 4 + ((i * 7) % 5) * 1.5, m = new THREE.MeshBasicMaterial({ color: cs[i % 6] }), b = new THREE.Mesh(new THREE.BoxGeometry(4.6, h, 3), m); b.position.set(Math.cos(a) * 20, h / 2 - 1, Math.sin(a) * 20); b.rotation.y = -a + Math.PI / 2; s.add(b); this.refWall.push([m, new THREE.Color(cs[i % 6])]); if (i % 3) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), this.refWin || (this.refWin = new THREE.MeshBasicMaterial({ color: '#4a708c' }))); w.position.set(Math.cos(a) * 18.4, 1.6, Math.sin(a) * 18.4); w.lookAt(0, 1.6, 0); s.add(w); } }
    this.pmrem = new THREE.PMREMGenerator(this.renderer); this.refAt = -9; this.refWet = -9; this.refRT = null;
  }
  shootReflect() {
    const n = this.night, day = 1 - n * 0.9, w = 1 - this.wet * 0.35; this.refAt = this.clock; this.refWet = this.wet;
    this.refGround.color.copy(this.skyU.uHor.value).lerp(this._c.set('#8a90a0'), 0.72).multiplyScalar(0.72 * day * w); for (const [m, c] of this.refWall) m.color.copy(c).multiplyScalar(0.92 * day * w); this.refWin.color.set(n > 0.4 ? '#ffc060' : '#4a708c').multiplyScalar(n > 0.4 ? 1.6 : 1);
    const old = this.refRT; this.refRT = this.pmrem.fromScene(this.refScene, 0.01, 0.1, 1000); const R = this.M.reflect;
    for (const k in R) { const m = this.M[k]; if (!m.envMap) m.needsUpdate = true; m.envMap = this.refRT.texture; m.envMapIntensity = R[k]; }
    for (const k of ['asphalt', 'pave', 'concrete']) { const m = this.M[k], on = this.wet > 0.05; if (!!m.envMap !== on) m.needsUpdate = true; m.envMap = on ? this.refRT.texture : null; m.envMapIntensity = this.wet * 0.9; } // ぬれた みち
    if (old) old.dispose();
  }

  // clock: 0..24、focus: 影を合わせる中心
  update(clock, focus, dt) {
    this.clock = clock; this.time += dt;
    let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= clock) i++;
    const a = KEYS[i], b = KEYS[i + 1], t = clamp((clock - a.t) / (b.t - a.t), 0, 1);
    const U = this.skyU;
    U.uTop.value.lerpColors(a.top, b.top, t); U.uHor.value.lerpColors(a.hor, b.hor, t);
    U.uSunCol.value.lerpColors(a.sun, b.sun, t);
    const night = (this.night = lerp(a.night, b.night, t));
    U.uNight.value = night; U.uTime.value = this.time;
    // 太陽：東（+x）から昇り、南（+z）を通って西へ
    const sa = ((clock - 5.4) / 13.2) * Math.PI;
    const day = clock > 5.4 && clock < 18.6;
    const sd = U.uSunDir.value.set(Math.cos(sa) * 0.9, Math.max(Math.sin(sa), -0.2) * 0.95 + 0.03, 0.42).normalize();
    const dir = this._dir.copy(day ? sd : this.moonLight);
    if (dir.y < 0.12) { dir.y = 0.12; dir.normalize(); }
    const edge = day ? Math.min(smooth(5.4, 6.1, clock), 1 - smooth(18.0, 18.6, clock)) : Math.min(smooth(18.6, 19.2, clock) + (clock < 5.4 ? 1 : 0), 1 - smooth(4.9, 5.4, clock) * (clock < 5.4 ? 1 : 0));
    this.sun.color.lerpColors(a.sun, b.sun, t);
    this.sun.intensity = lerp(a.sunI, b.sunI, t) * clamp(edge, 0.15, 1);
    // 影のぶれを減らすため、中心を格子にそろえる
    const g = 0.5;
    const fx = Math.round(focus.x / g) * g, fz = Math.round(focus.z / g) * g, fy = focus.y > 20 ? Math.round(focus.y) : 0;
    this.sun.target.position.set(fx, fy, fz);
    this.sun.position.set(fx + dir.x * 80, fy + dir.y * 80, fz + dir.z * 80);
    this.hemi.color.lerpColors(a.hs, b.hs, t); this.hemi.groundColor.lerpColors(a.hg, b.hg, t);
    this.hemi.intensity = lerp(a.hi, b.hi, t);
    this.scene.fog.color.copy(U.uHor.value);
    this.hillMat.color.copy(U.uHor.value).lerp(this._c.set('#2f9a4c'), 0.8).multiplyScalar(1 - night * 0.74); this.hillFar.color.copy(U.uHor.value).lerp(this._c.set('#4a9ab0'), 0.62).multiplyScalar(1 - night * 0.6);
    if (this.snowy) { this.hillMat.color.copy(U.uHor.value).lerp(this._c.set('#ffffff'), 0.72).multiplyScalar(1 - night * 0.6); this.hillFar.color.copy(U.uHor.value).lerp(this._c.set('#e4f0ff'), 0.55).multiplyScalar(1 - night * 0.55); }
    // 雨の日は 空と 光を しずめる
    const w = this.wet;
    if (w > 0) {
      const gr = this._g.set('#a8bccc').multiplyScalar(1 - night * 0.93);
      U.uHor.value.lerp(gr, w * 0.85); U.uTop.value.lerp(gr.multiplyScalar(0.72), w * 0.9); U.uSunCol.value.multiplyScalar(1 - w * 0.95);
      this.sun.intensity *= 1 - w * 0.78; this.sun.color.lerp(this._c.set('#c8d2dc'), w * 0.7); this.hemi.intensity *= 1 + w * 0.12 * (1 - night);
      this.scene.fog.color.copy(U.uHor.value);
    }
    U.uWet.value = w; this.scene.fog.near = 45 - w * 25; this.scene.fog.far = 210 - w * 95;
    if (Math.abs(w - this._w) > 0.01 || (w === 0 && this._w)) { this._w = w; for (const k of ['asphalt', 'concrete', 'pave', 'gutter', 'stone', 'kawara', 'slate', 'planks']) { const m = this.M[k]; if (m.userData.r0 === undefined) { m.userData.r0 = m.roughness; m.userData.c0 = m.color.clone(); } m.roughness = lerp(m.userData.r0, 0.34, w * 0.9); m.color.copy(m.userData.c0).multiplyScalar(1 - w * 0.34); } }
    this.sky.position.set(focus.x, 0, focus.z);
    { const dc = Math.abs(clock - this.refAt); if (Math.min(dc, 24 - dc) > 0.3 || Math.abs(w - this.refWet) > 0.2) this.shootReflect(); }
    TOWN_U.uT.value = this.time; TOWN_U.uWind.value = 1 + w * 1.6; { const a = areaAO(this.town, focus); if (a) { TOWN_U.uAO.value = a.tex; TOWN_U.uAR.value.copy(a.rect); } }
    this.renderer.toneMappingExposure = lerp(1.0, 1.18, night) * (this.catEye ? 1 + night * 0.8 : 1);
    // いえの なか：てんじょうの あかりに あわせて、まわりを やわらかく てらす
    let rm = null; for (const r of this.town.rooms) if (focus.x > r.x0 && focus.x < r.x1 && focus.z > r.z0 && focus.z < r.z1 && focus.y > r.y0 && focus.y < r.y1) { rm = r; break; }
    this.room = rm; this.indoor += ((rm ? 1 : 0) - this.indoor) * (1 - Math.exp(-5 * dt));
    const q = this.indoor, L = this.lampLight;
    if (rm) { L.position.set(rm.lx, rm.ly, rm.lz); L.color.set(rm.warm ? '#ff9a50' : rm.cool ? '#f4faff' : '#ffe2b0'); this._dim = rm.dim || 1; }
    const dm = this._dim || 1; L.intensity = q * dm * lerp(3.4, 7.5, night);
    if (q > 0.002) { this.hemi.color.lerp(this._c.set('#fff4e2'), q * 0.85); this.hemi.groundColor.lerp(this._c.set('#f2d8b4'), q * 0.85); this.hemi.intensity = lerp(this.hemi.intensity, 2.5 * lerp(0.72, 1, dm), q); }
    const M = this.M;
    M.clearO.emissiveIntensity = night * 1.5; M.clearO.opacity = 0.26 + night * 0.34;
    M.sky.color.copy(U.uHor.value).multiplyScalar(1.5 - night * 0.6);
    M.winLit.emissiveIntensity = night * 1.15; M.hwinL.emissiveIntensity = night * 1.15; M.shoji.emissiveIntensity = night * 0.9;
    M.vending.emissiveIntensity = 0.18 + night * 0.9; M.glow.emissiveIntensity = night * 2.4; M.pool.opacity = night * 0.62;
    for (const s of this.town.signs) s.emissiveIntensity = night * 0.75;
  }
}
