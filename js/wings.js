// はね：くもの くにの ねこと ひと、じぶんの「てんしの はね」。せなかに つけて、ぱたぱた うごかす
import * as THREE from './three.js';
import { Batch, mat4, rgb } from './geom.js';
import { B } from './catshape.js';
import { damp } from './util.js';
import { outlineMaterial } from './catlook.js';

// いろ：うえの はね・まんなか・さき
export const WING = { white: ['#ffffff', '#e6efff', '#b4d0fa'], pink: ['#fff4f8', '#ffdcea', '#ffb8d4'], moon: ['#fff8dc', '#ffeaa0', '#f0c860'], sky: ['#f4fbff', '#c8e8ff', '#86c4f8'], dawn: ['#fff6e8', '#ffd8b8', '#ffa890'] };
const _geo = {};
// かたほうの はね（ながさ 1）。x が そと、-y が うしろ。つけねは (0, 0)
function wingGeo(c) {
  if (_geo[c]) return _geo[c];
  const b = new Batch(), C = (WING[c] || WING.white).map((q) => rgb(q)), f = new THREE.SphereGeometry(1, 8, 4), at = (t) => [0.62 * t + 0.06 * Math.sin(t * Math.PI), 0.3 * Math.sin(t * 2.1)];
  const row = (n, l0, l1, w, z, k, t0 = 0.06) => { for (let i = 0; i < n; i++) { const t = t0 + (1 - t0) * (i / (n - 1)), [x, y] = at(t), a = -1.75 + 1.95 * t ** 1.5, L = (l0 + (l1 - l0) * t) / 2; b.add(f, mat4(x + Math.cos(a) * L, y + Math.sin(a) * L, z - i * 0.0025, 0, 0, a, L, w, 0.014), { c: C[k] }); } };
  row(9, 0.42, 0.62, 0.062, 0, 2); row(8, 0.3, 0.44, 0.058, 0.014, 1); row(7, 0.19, 0.27, 0.056, 0.028, 0); row(8, 0.3, 0.44, 0.058, -0.03, 1); row(7, 0.19, 0.27, 0.056, -0.046, 0);
  for (let i = 0; i <= 8; i++) { const [x, y] = at(i / 8), r = 0.062 - 0.026 * (i / 8); b.add(f, mat4(x, y, 0.02, 0, 0, 0, r, r, r * 0.8), { c: C[0] }); }
  const m = b.build(new THREE.MeshBasicMaterial()); return (_geo[c] = m.geometry);
}

export class Wings {
  // parent：つける ところ、o：{ c いろ, s おおきさ, x y z つけね, cat ねこむき }
  constructor(parent, o) {
    this.g = new THREE.Group(); this.sides = []; this.t = Math.random() * 9; this.k = 0; this.beat = 0; this.next = 2 + Math.random() * 5; this.cat = !!o.cat;
    this.mat = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.1 });
    for (const s of [1, -1]) { const m = new THREE.Group(), p = new THREE.Group(), w = new THREE.Mesh(wingGeo(o.c), this.mat); m.position.set(s * o.x, o.y, o.z); m.scale.set(s * o.s, o.s, o.s); p.rotation.order = 'YXZ'; w.castShadow = true; p.add(w); if (o.cat) p.add(new THREE.Mesh(w.geometry, this.line || (this.line = outlineMaterial(new THREE.Color('#6a7cae'), 0.0011)))); m.add(p); this.g.add(m); this.sides.push(p); }
    parent.add(this.g); this.update(0, false);
  }
  // fly：とんで いる とき（はばたく）。おりて いる ときは たたんで、たまに ぱたぱた する
  update(dt, fly, speed = 1) {
    this.t += dt; this.k = damp(this.k, fly ? 1 : 0, 6, dt); this.next -= dt; if (this.next < 0) { this.next = 4 + Math.random() * 7; this.beat = 0.9; } this.beat = Math.max(0, this.beat - dt);
    const k = this.k, fl = Math.sin(this.t * 9 * speed), rest = (this.cat ? 0.66 : 0.5) + Math.sin(this.t * 1.7) * 0.05 + (this.beat > 0 ? Math.sin(this.beat * 26) * 0.3 * Math.min(1, this.beat * 3) : 0), up = (this.cat ? 0.34 : 0.22) + fl * 0.62;
    for (const p of this.sides) { p.rotation.y = rest + (up - rest) * k; p.parent.rotation.x = this.cat ? 0.42 + 0.98 * k : 0; p.rotation.z = (this.cat ? 0.42 : 0.3) * (1 - k) + (this.cat ? 0 : 0.15 * k); p.scale.setScalar(0.8 + 0.2 * k); }
  }
  flutter(s = 1) { this.beat = s; }
  dispose() { this.g.removeFromParent(); this.mat.dispose(); if (this.line) this.line.dispose(); }
}
export function catWings(cat, c = 'white', size = 1) {
  const r = cat.rest[B.chest], f = cat.J.fat, w = new Wings(cat.bones[B.chest], { cat: true, c, s: 0.36 * size, x: 0.026 + 0.012 * f, y: 0.262 + 0.016 * f - r.y, z: 0.088 - r.z });
  cat.wings = w; const d = w.dispose.bind(w); w.dispose = () => { d(); if (cat.wings === w) cat.wings = null; }; return w;
}
export function humanWings(h, c = 'white', size = 1) { const w = h.def.wide || 1; h.wings = new Wings(h.body, { c, s: 0.92 * size, x: 0.045, y: 0.34, z: -0.14 * w }); return h.wings; }
// あたまの うえの わっか
export function halo(head) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 28), new THREE.MeshBasicMaterial({ color: '#ffe27a', toneMapped: false })); m.rotation.x = Math.PI / 2 - 0.16; m.position.set(0, 0.5, -0.02); head.add(m); return m; }
