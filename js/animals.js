// ねこ いがいの どうぶつ：ねこの ほねぐみと うごきを そのまま つかって、からだの ぶひん・みみ・もようだけ いれかえる
import * as THREE from './three.js';
import { Batch, mat4, rgb } from './geom.js';
import { ell, cap } from './sdfmesh.js';
import { B, TAIL_N, TAIL_SEG } from './catshape.js';

const c = (o) => Object.assign({ pattern: 0, dark: o.base, belly: '#fffaf0', ear: o.base, nose: '#3a2c2c', eye: '#5a3a22', white: 0 }, o);
export const ANIMAL_COATS = {
  shiba: c({ name: 'しばいぬ', base: '#e09a4c', belly: '#fff6e6', white: 1, eye: '#6a3f1c' }),
  saint: c({ name: 'おおいぬ', pattern: 3, base: '#a8582c', dark: '#a8582c', belly: '#fffaf2', ear: '#7a3c1e', white: 1, eye: '#5a3418' }),
  poodle: c({ name: 'トイプードル', base: '#c98a5a', belly: '#dba57a', eye: '#3a2416' }),
  usagi: c({ name: 'うさぎ', base: '#fffaf6', belly: '#ffffff', ear: '#fff2ee', nose: '#f79aa2', eye: '#e0405a' }),
  usachairo: c({ name: 'うさぎ', base: '#c8a07a', belly: '#fff4e4', nose: '#e08a8a', eye: '#4a2c1c', white: 1 }),
  hamu: c({ name: 'ハムスター', pattern: 3, base: '#f0b060', dark: '#f0b060', belly: '#fffdf8', ear: '#e0a088', nose: '#f58f97', white: 1, eye: '#2a1c18' }),
  kame: c({ name: 'かめ', base: '#8fbf5a', dark: '#5f9440', belly: '#e8e08a', nose: '#6a9a44', eye: '#3a2c18' }),
  inko: c({ name: 'インコ', base: '#4cc46a', dark: '#2f9a50', belly: '#ffe24a', nose: '#ffb020', eye: '#2a1c18' }),
  hari: c({ name: 'はりねずみ', base: '#f2dcc0', belly: '#fff4e4', ear: '#d0a888', eye: '#2a1c18' }),
  ferret: c({ name: 'フェレット', pattern: 4, base: '#f6ead2', dark: '#7a5c48', belly: '#fffaf0', ear: '#fff2e0', nose: '#e89a94', eye: '#2c1e18' }),
  buta: c({ name: 'ミニブタ', base: '#f9b8b4', belly: '#ffd6d0', ear: '#f09c9c', nose: '#e88a90', eye: '#2c1e18' }),
  kapi: c({ name: 'カピバラ', base: '#a87c50', belly: '#c49a6c', ear: '#7e5a38', eye: '#2c1e18' }),
  robo: c({ name: 'ロボット', base: '#30343c', eye: '#40e0ff' }),
  kumo: c({ name: 'くもねこ', base: '#ffffff', belly: '#f2f8ff', ear: '#eaf4ff', nose: '#f7b0c0', eye: '#7ac0ff' }),
  kaminari: c({ name: 'かみなりねこ', pattern: 1, base: '#ffd23c', dark: '#3a3450', belly: '#fff6c8', ear: '#3a3450', nose: '#5a4050', eye: '#ffe860', white: 0 }),
  tsuki: c({ name: 'つきねこ', pattern: 4, base: '#c9d2f4', dark: '#4a5496', belly: '#f4f6ff', ear: '#4a5496', nose: '#8a88c0', eye: '#ffe680' }),
  yuki: c({ name: 'ゆきねこ', base: '#f4f9ff', belly: '#ffffff', ear: '#dcecfa', nose: '#9ab0d8', eye: '#58b4f5' }),
  kin: c({ name: 'きんいろ', pattern: 1, base: '#ffd97a', dark: '#e8a830', belly: '#fffbe8', ear: '#f4c050', nose: '#f0888a', eye: '#58d0f0', white: 0.95 }),
};

// ---- からだの ぶひんを いれかえる（catPrims の ならび：0-2 どう、3-4 くび、5 あたま、6-9 ほお、10-14 はなまわり、15-32 あし、33- しっぽ） ----
const H = (x, y, z, rx, ry, rz, k = 0.012) => ell([x, y, z], [rx, ry, rz], B.head, k);
const noTail = (P) => P.slice(0, 33), puffTail = (P, r) => [...noTail(P), ell([0, 0.216, -0.166], [r, r, r], B.hips, 0.008)];
// ふとさ r の しっぽに つけかえる
const thinTail = (P, r) => { const o = noTail(P); for (let i = 0; i < TAIL_N; i++) o.push(cap([0, 0.215, -0.152 - i * TAIL_SEG], [0, 0.215, -0.152 - (i + 1) * TAIL_SEG], r, r * 0.95, B.tail + i, 0.006)); return o; };
export const KINDS = {
  dog: {
    ear: 'flop', tail: 'curl', whisker: false,
    prims: (P) => { P = P.slice(); P[10] = H(0, 0.2965, 0.284, 0.029, 0.0205, 0.04); P[11] = H(0.011, 0.2955, 0.306, 0.0145, 0.0125, 0.014, 0.008); P[12] = H(-0.011, 0.2955, 0.306, 0.0145, 0.0125, 0.014, 0.008); P[13] = H(0, 0.3045, 0.321, 0.0105, 0.0072, 0.0075, 0.005); P[14] = H(0, 0.281, 0.286, 0.0165, 0.011, 0.03); return P; },
  },
  rabbit: {
    ear: 'long', whisker: true,
    prims: (P) => { P = puffTail(P, 0.032); P[10] = H(0, 0.2955, 0.264, 0.03, 0.021, 0.022); return P; },
  },
  hamster: {
    ear: 'round', whisker: true,
    prims: (P) => { P = puffTail(P, 0.012); P.push(H(0.05, 0.287, 0.222, 0.036, 0.033, 0.04, 0.016), H(-0.05, 0.287, 0.222, 0.036, 0.033, 0.04, 0.016)); return P; },
  },
  turtle: {
    ear: '', whisker: false, extra: 'shell',
    prims: (P) => { P = noTail(P); P.push(ell([0, 0.2, -0.175], [0.014, 0.012, 0.03], B.hips, 0.01)); return P; },
  },
  bird: {
    ear: '', whisker: false, extra: 'beak',
    prims: (P) => {
      const out = [ell([0, 0.19, 0.03], [0.07, 0.076, 0.1], B.chest, 0.022), ell([0, 0.19, -0.06], [0.062, 0.06, 0.09], B.hips, 0.022), P[3], P[4], P[5], ...P.slice(6, 10)];
      out.push(H(0, 0.299, 0.255, 0.024, 0.018, 0.018));
      for (const s of [1, -1]) { out.push(ell([s * 0.066, 0.196, -0.005], [0.018, 0.05, 0.1], B.spine, 0.01)); out.push(ell([s * 0.05, 0.19, -0.105], [0.012, 0.026, 0.06], B.hips, 0.01)); }
      // うしろあし だけ（ほそい）
      for (const k of [28, 29, 30, 31, 32, 19, 20, 21, 22, 23]) if (P[k]) out.push(P[k]);
      for (let i = 33; i < P.length - 3; i++) out.push(P[i]);
      return out;
    },
  },
  hedgehog: {
    ear: 'round', whisker: false, extra: 'spike',
    prims: (P) => { P = puffTail(P, 0.01); P[10] = H(0, 0.296, 0.272, 0.021, 0.0165, 0.034); P[11] = H(0.006, 0.296, 0.296, 0.01, 0.009, 0.012, 0.008); P[12] = H(-0.006, 0.296, 0.296, 0.01, 0.009, 0.012, 0.008); P[13] = H(0, 0.3035, 0.309, 0.0085, 0.0075, 0.0075, 0.004); return P; },
  },
  ferret: { ear: 'round', whisker: true, prims: (P) => P },
  pig: {
    ear: 'flopS', tail: 'curl', whisker: false, extra: 'snout',
    prims: (P) => { P = thinTail(P, 0.0075); P[10] = H(0, 0.2965, 0.276, 0.026, 0.021, 0.026); P[11] = P[12] = H(0, 0.297, 0.29, 0.02, 0.017, 0.01, 0.006); P[13] = P[11]; return P; },
  },
  kapi: {
    ear: 'tiny', whisker: false,
    prims: (P) => { P = noTail(P); P[10] = H(0, 0.298, 0.268, 0.04, 0.033, 0.046, 0.02); P[11] = H(0.014, 0.297, 0.3, 0.02, 0.02, 0.014, 0.012); P[12] = H(-0.014, 0.297, 0.3, 0.02, 0.02, 0.014, 0.012); P[13] = H(0, 0.3045, 0.311, 0.012, 0.007, 0.006, 0.006); return P; },
  },
  robot: { ear: '', whisker: false, extra: 'robot', hide: true, prims: (P) => P },
};
export const KIND_TAILS = { curl: [58, 92, 126, 158, 188, 214, 238, 256] };

// ---- みみ と くっつける もの ----
let _sph, _cone;
const sph = () => _sph || (_sph = new THREE.SphereGeometry(1, 14, 10));
const toon = (color, o) => new THREE.MeshToonMaterial(Object.assign({ color }, o));
const ball = (m, x, y, z, rx, ry, rz) => { const q = new THREE.Mesh(sph(), m); q.position.set(x, y, z); q.scale.set(rx, ry, rz); q.castShadow = true; return q; };
// cat：Cat の じったい。head からの いち は rest の ざひょうで かく
export function dressKind(cat, kind, earGeo, earMat, lineMat) {
  const K = KINDS[kind], head = cat.bones[B.head], hj = cat.rest[B.head], at = (bone, x, y, z) => { const r = cat.rest[bone]; return [x - r.x, y - r.y, z - r.z]; }, base = cat.coat;
  const em = toon(base.ear), pink = toon('#f7b4b0'); cat.faceMats.push(em, pink);
  for (const s of [1, -1]) {
    const g = new THREE.Group(); let add = true;
    if (K.ear === 'long') { g.position.set(s * 0.03, 0.372, 0.19).sub(hj); g.rotation.set(-0.16, s * 0.15, -s * 0.16, 'YXZ'); const a = new THREE.Mesh(earGeo, earMat), b = new THREE.Mesh(earGeo, lineMat); a.castShadow = true; for (const m of [a, b]) m.scale.set(0.78, 2.35, 1.1); g.add(a, b); }
    else if (K.ear === 'flop') {
      if (base === ANIMAL_COATS.shiba) { g.position.set(s * 0.05, 0.364, 0.196).sub(hj); g.rotation.set(0.05, s * 0.35, -s * 0.34, 'YXZ'); const a = new THREE.Mesh(earGeo, earMat), b = new THREE.Mesh(earGeo, lineMat); a.castShadow = true; for (const m of [a, b]) m.scale.set(0.82, 0.78, 1); g.add(a, b); }
      else { g.position.set(s * 0.066, 0.362, 0.19).sub(hj); g.rotation.set(0.1, 0, s * 0.3, 'YXZ'); g.add(ball(em, s * 0.014, -0.036, 0.004, 0.015, 0.05, 0.031)); }
    } else if (K.ear === 'flopS') { g.position.set(s * 0.05, 0.366, 0.21).sub(hj); g.rotation.set(0.9, s * 0.3, -s * 0.35, 'YXZ'); const a = new THREE.Mesh(earGeo, earMat); a.castShadow = true; a.scale.set(0.85, 0.75, 1); g.add(a); }
    else if (K.ear === 'round') { const r = kind === 'ferret' ? 0.019 : kind === 'hedgehog' ? 0.02 : 0.024; g.position.set(s * 0.054, 0.374, 0.195).sub(hj); g.rotation.set(-0.1, s * 0.35, -s * 0.4, 'YXZ'); g.add(ball(em, 0, r * 0.5, 0, r, r, 0.008), ball(pink, 0, r * 0.5, 0.005, r * 0.68, r * 0.68, 0.005)); }
    else if (K.ear === 'tiny') { g.position.set(s * 0.05, 0.38, 0.175).sub(hj); g.add(ball(em, 0, 0.004, 0, 0.014, 0.016, 0.009)); }
    else add = false;
    if (add) { head.add(g); cat.ears.push({ g, s, base: g.rotation.clone() }); }
  }
  const mesh = (b, m) => { const q = b.build(m); q.matrixAutoUpdate = true; return q; };
  const vm = () => { const m = toon('#ffffff', { vertexColors: true }); cat.faceMats.push(m); return m; };
  if (K.extra === 'shell') {
    const b = new Batch(), G = rgb('#7a5a30'), D = rgb('#5a3f20'), L = rgb('#a8843c'), dome = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);
    b.add(dome, mat4(0, 0.185, -0.012, 0, 0, 0, 0.112, 0.105, 0.145), { c: G }); b.add(new THREE.TorusGeometry(1, 0.1, 8, 26), mat4(0, 0.19, -0.012, Math.PI / 2, 0, 0, 0.113, 0.146, 0.12), { c: L });
    // こうらの もよう
    const hex = new THREE.CylinderGeometry(1, 1.1, 1, 6);
    for (const [u, v, r] of [[0, 0, 0.036], [0, 0.55, 0.03], [0, -0.55, 0.03], [0.72, 0.28, 0.028], [-0.72, 0.28, 0.028], [0.72, -0.28, 0.028], [-0.72, -0.28, 0.028], [0.5, 0.95, 0.022], [-0.5, 0.95, 0.022], [0.5, -0.95, 0.022], [-0.5, -0.95, 0.022]]) {
      const l = Math.hypot(u, v), y = Math.cos(l), k = l ? Math.sin(l) / l : 1, nx = (u * k) / 0.112, ny = y / 0.105, nz = (v * k) / 0.145, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, ny, nz).normalize());
      b.add(hex, new THREE.Matrix4().compose(new THREE.Vector3(u * k * 0.112, 0.185 + y * 0.105, -0.012 + v * k * 0.145), q, new THREE.Vector3(r, 0.008, r)), { c: l > 0.9 ? D : L });
    }
    const m = mesh(b, vm()), p = at(B.spine, 0, 0.012, 0); m.position.set(p[0], p[1], p[2]); cat.bones[B.spine].add(m);
  } else if (K.extra === 'beak') {
    const b = new Batch(), Y = rgb('#ffb020'), O = rgb('#e88a10'), cone = new THREE.ConeGeometry(1, 1, 12);
    b.add(cone, mat4(0, 0.3, 0.284, Math.PI / 2 + 0.22, 0, 0, 0.016, 0.034, 0.014), { c: Y }); b.add(cone, mat4(0, 0.289, 0.276, Math.PI / 2 + 0.1, 0, 0, 0.011, 0.022, 0.008), { c: O });
    for (const [s, r, h] of [[0, 0, 0.05], [0.35, 0.012, 0.04], [-0.35, -0.012, 0.04]]) b.add(cone, mat4(r, 0.398, 0.185, -0.45, 0, -s, 0.011, h, 0.009), { c: rgb('#ffe24a') });
    const m = mesh(b, vm()), p = at(B.head, 0, 0, 0); m.position.set(p[0], p[1], p[2]); head.add(m);
  } else if (K.extra === 'spike') {
    const cone = _cone || (_cone = new THREE.ConeGeometry(1, 1, 5)), b = new Batch(), up = new THREE.Vector3(0, 1, 0), cols = [rgb('#6a4a34'), rgb('#8a6444'), rgb('#4e3626')];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) {
      const a = ((j + (i % 2) * 0.5) / 13 - 0.5) * 3.5, z = 0.1 - i * 0.031, w = Math.sqrt(Math.max(0.2, 1 - ((z + 0.02) / 0.17) ** 2)), R = 0.108 * w, x = Math.sin(a) * R, y = 0.192 + Math.cos(a) * R * 0.98;
      const n = new THREE.Vector3(Math.sin(a), Math.cos(a), -0.55 - (0.03 - z) * 1.5).normalize(), q = new THREE.Quaternion().setFromUnitVectors(up, n);
      b.add(cone, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z).addScaledVector(n, 0.006), q, new THREE.Vector3(0.0085, 0.05, 0.0085)), { c: cols[(i * 3 + j) % 3] });
    }
    b.add(sph(), mat4(0, 0.192, -0.02, 0, 0, 0, 0.1, 0.1, 0.15), { c: rgb('#5a4030') });
    const m = mesh(b, vm()), p = at(B.spine, 0, 0, 0); m.position.set(p[0], p[1], p[2]); cat.bones[B.spine].add(m);
  } else if (K.extra === 'snout') {
    const b = new Batch(), cy = new THREE.CylinderGeometry(1, 1.06, 1, 18); b.add(cy, mat4(0, 0.3, 0.3, Math.PI / 2, 0, 0, 0.0215, 0.018, 0.0175), { c: rgb('#f29aa0') }); for (const s of [1, -1]) b.add(sph(), mat4(s * 0.0075, 0.301, 0.309, 0, 0, 0, 0.0036, 0.0055, 0.002), { c: rgb('#8a4048') });
    const m = mesh(b, vm()), p = at(B.head, 0, 0, 0); m.position.set(p[0], p[1], p[2]); head.add(m);
  } else if (K.extra === 'robot') {
    const b = new Batch(), cy = new THREE.CylinderGeometry(1, 1, 1, 30), D = rgb('#2c3038'), S = rgb('#c8d0da');
    b.add(cy, mat4(0, 0.06, 0, 0, 0, 0, 0.24, 0.1, 0.24), { c: S }); b.add(cy, mat4(0, 0.115, 0, 0, 0, 0, 0.215, 0.02, 0.215), { c: D }); b.add(cy, mat4(0, 0.145, 0.02, 0, 0, 0, 0.06, 0.05, 0.06), { c: S }); b.add(cy, mat4(0, 0.03, 0, 0, 0, 0, 0.225, 0.05, 0.225), { c: D });
    b.add(sph(), mat4(0, 0.07, 0.235, 0, 0, 0, 0.13, 0.03, 0.02), { c: D }); for (const s of [1, -1]) b.add(cy, mat4(s * 0.2, 0.012, 0.16, 0, 0, 0, 0.05, 0.012, 0.05), { c: rgb('#ffd028') });
    const m = mesh(b, vm()); cat.group.add(m);
    const red = new THREE.MeshBasicMaterial({ color: '#ff3a3a', toneMapped: false }); cat.faceMats.push(red);
    for (const s of [1, -1]) cat.group.add(Object.assign(ball(red, s * 0.07, 0.132, 0.17, 0.024, 0.014, 0.024), { castShadow: false })); cat.robot = m;
  }
}
