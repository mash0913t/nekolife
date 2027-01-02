// からだから たちのぼる オーラ。ねこの かたちの ひかりの ふち 2まいと、うえへ のぼる ほのお（main.js の setAura で つける・けす）
import * as THREE from './three.js';
import { rand } from './util.js';

let _flame;
function flameTex() {
  if (_flame) return _flame;
  const W = 32, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H);
  // さきの とがった しずくの かたち（まんなかが こく、ふちは すける）
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const v = (j + 0.5) / H, w = v < 0.72 ? 0.46 * Math.pow(v / 0.72, 1.3) : 0.46 * Math.sqrt(Math.max(0, 1 - ((v - 0.72) / 0.27) ** 2)), d = Math.abs((i + 0.5) / W - 0.5), a = w > 0.01 ? Math.max(0, 1 - d / w) : 0, q = (j * W + i) * 4;
    im.data[q] = im.data[q + 1] = im.data[q + 2] = 255; im.data[q + 3] = 255 * Math.min(1, a * 1.7) * Math.min(1, v * 3);
  }
  x.putImageData(im, 0, 0);
  _flame = new THREE.CanvasTexture(c); return _flame;
}

function shellMat(color, push, lick, alpha, u) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = u.t; sh.uniforms.uP = u.p;
    sh.vertexShader = 'uniform float uT; uniform float uP;\n' + sh.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>
      float aw = 0.5 + 0.5 * sin(position.x * 55.0 + position.z * 38.0 + uT * 7.0) * sin(position.z * 23.0 - uT * 5.0);
      transformed += normalize(normal) * ${push.toFixed(4)} * uP * (0.55 + 0.75 * aw);
      transformed.y += max(0.0, normal.y + 0.15) * ${lick.toFixed(4)} * uP * aw;`);
  };
  m.customProgramCacheKey = () => 'aura' + push + '_' + lick; return m;
}

const N = 60, _v = new THREE.Vector3();
export class Aura {
  // who：NpcCat や Player（cat を もつ もの）
  constructor(scene, who, { deep = '#5a12c8', mid = '#8a2cff', light = '#c98cff', n = N, power = 1 } = {}) {
    this.scene = scene; this.who = who; this.cat = who.cat; this.power = power; this.u = { t: { value: 0 }, p: { value: 0 } }; this.k = 0;
    const cat = who.cat, body = cat.mesh;
    this.shells = [shellMat(mid, 0.013, 0.02, 0.7, this.u), shellMat(deep, 0.03, 0.06, 0.34, this.u)].map((m) => {
      const s = new THREE.SkinnedMesh(body.geometry, m); s.frustumCulled = false; s.renderOrder = 3; cat.group.add(s); s.bind(cat.skeleton, new THREE.Matrix4()); return s;
    });
    this.group = new THREE.Group(); scene.add(this.group); this.ps = [];
    for (let i = 0; i < n; i++) {
      const hot = i % 4 === 0, mat = new THREE.SpriteMaterial({ map: flameTex(), color: hot ? light : i % 2 ? mid : deep, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
      const s = new THREE.Sprite(mat); s.visible = false; s.renderOrder = 4; this.group.add(s); this.ps.push({ s, hot, t: rand(0, 1), life: 0, x: 0, y: 0, z: 0, w: 0 });
    }
  }
  spawn(p) {
    const b = this.who.cat.bones; b[(Math.random() * b.length) | 0].getWorldPosition(_v); const r = 0.06 * (this.who.cat.size || 1);
    p.x = _v.x + rand(-r, r); p.y = _v.y + rand(-0.02, 0.05); p.z = _v.z + rand(-r, r); p.t = 0; p.life = rand(0.55, 1.05); p.w = rand(0, 6.28); p.h = rand(0.24, 0.5); p.sz = p.hot ? rand(0.05, 0.08) : rand(0.09, 0.15); p.s.visible = true;
  }
  // cam：ほのおを からだの うしろへ まわして、ねこの もようを かくさない ため
  update(dt, cam) {
    const q = this.cat.group.position, mx = this.px === undefined ? 0 : q.x - this.px, my = this.px === undefined ? 0 : q.y - this.py, mz = this.px === undefined ? 0 : q.z - this.pz;
    this.px = q.x; this.py = q.y; this.pz = q.z; const jump = mx * mx + my * my + mz * mz > 1, fo = jump ? 1 : 0.8; // はしっても ついて くる（ワープしたら まるごと うつす）
    this.u.t.value += dt; this.k = Math.min(1, this.k + dt * 1.6); const pw = this.k * this.power; this.u.p.value += (pw - this.u.p.value) * Math.min(1, dt * 5);
    for (const p of this.ps) {
      if (!p.life) { p.t += dt; if (p.t > 1) this.spawn(p); continue; }
      p.t += dt; const k = p.t / p.life; if (k >= 1) { this.spawn(p); continue; }
      p.x += mx * fo; p.y += my * fo; p.z += mz * fo;
      const up = p.h * k * (0.7 + 0.3 * this.power), sz = p.sz * (0.7 + 0.3 * this.power) * (1 - 0.55 * k);
      p.s.position.set(p.x + Math.sin(p.w + k * 5) * 0.018, p.y + up, p.z + Math.cos(p.w + k * 4) * 0.018); p.s.scale.set(sz * (p.hot ? 0.7 : 1), sz * (p.hot ? 3.2 : 2.4), 1);
      _v.copy(p.s.position).sub(cam.position); const far = _v.length(); p.s.position.addScaledVector(_v, (0.16 * (this.cat.size || 1)) / far);
      p.s.material.opacity = Math.max(0, Math.min(1, (far - 0.35) / 0.5)) * Math.min(1, k * 5) * (1 - k) * (p.hot ? 0.5 : 0.62) * this.k;
    }
  }
  dispose() {
    for (const s of this.shells) { s.parent && s.parent.remove(s); s.material.dispose(); }
    this.scene.remove(this.group); for (const p of this.ps) p.s.material.dispose();
  }
}
