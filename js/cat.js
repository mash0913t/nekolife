// 猫：肌のメッシュ、骨、毛がら、四足の歩き方（すべて手続きで動かす）
import * as THREE from './three.js';
import { clamp, lerp, damp, smooth } from './util.js';
import { B, TAIL_N, TAIL_SEG, BODIES, SEXES, jointsOf, restJoints, buildCatSurface } from './catshape.js';
import { COATS, FACES, coatMaterial, earMaterial, earGeometry, outlineMaterial, contactShadow, whiskerGeometry, lineColor } from './catlook.js';
import { ANIMAL_COATS, KINDS, KIND_TAILS, dressKind } from './animals.js';
export { COATS, FACES, BODIES, SEXES };

const D2R = Math.PI / 180;
const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

const _geos = {};
function catGeometry(low, body, sex, kind) {
  const key = (low ? 'low-' : 'high-') + body + sex + (kind || '');
  if (_geos[key]) return _geos[key];
  const r = buildCatSurface(low ? 0.0058 : 0.004, body, sex, kind ? KINDS[kind].prims : null);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(r.positions, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(r.normals, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(r.skinIndex, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(r.skinWeight, 4));
  g.setIndex(new THREE.BufferAttribute(r.indices, 1));
  g.computeBoundingSphere();
  g.boundingSphere.radius *= 1.6;
  _geos[key] = g;
  return g;
}
let _earGeo = null, _ball = null;
const shared = () => { if (!_earGeo) { _earGeo = earGeometry(); _ball = new THREE.SphereGeometry(1, 14, 10); } };

// 2本の骨で手先を目標に届かせる
const _d = new THREE.Vector3(), _p = new THREE.Vector3();
function solve2(a, c, l1, l2, hint, mid) {
  _d.subVectors(c, a);
  let d = _d.length();
  const maxd = l1 + l2 - 1e-4, mind = Math.abs(l1 - l2) + 0.012;
  if (d < 1e-5) { _d.set(0, -1, 0); d = 1; }
  if (d > maxd) { _d.multiplyScalar(maxd / d); c.copy(a).add(_d); d = maxd; }
  else if (d < mind) { _d.multiplyScalar(mind / d); c.copy(a).add(_d); d = mind; }
  _d.multiplyScalar(1 / d);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const sinA = Math.sqrt(1 - cosA * cosA);
  _p.copy(hint).addScaledVector(_d, -hint.dot(_d));
  if (_p.lengthSq() < 1e-8) _p.set(0, 0, 1);
  _p.normalize();
  mid.copy(a).addScaledVector(_d, l1 * cosA).addScaledVector(_p, l1 * sinA);
}

const LEGS = [{ s: 1, front: false }, { s: 1, front: true }, { s: -1, front: false }, { s: -1, front: true }];
const WALK = [0, 0.25, 0.5, 0.75], TROT = [0, 0.5, 0.5, 1.0], GALLOP = [0, 0.5, 0.1, 0.62];
const TAILS = {
  neutral: [-22, -28, -28, -22, -12, 2, 16, 28],
  up: [55, 72, 80, 84, 86, 90, 98, 112],
  low: [-45, -55, -60, -62, -60, -55, -50, -45],
  arch: [50, 72, 84, 88, 88, 84, 80, 76],
  ground: [-10, -4, -1, 0, 0, 0, 2, 6],
  run: [-6, -9, -9, -7, -4, 0, 3, 6],
};
const X_AXIS = new THREE.Vector3(1, 0, 0), BACK = new THREE.Vector3(0, 0, -1);
const _e = new THREE.Euler(0, 0, 0, 'YXZ');
const _t1 = new THREE.Vector3(), _t2 = new THREE.Vector3(), _t3 = new THREE.Vector3(), _t4 = new THREE.Vector3(), _t5 = new THREE.Vector3();
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();

export class Cat {
  constructor(coatId = 'chatora', opts = {}) {
    this.coatId = coatId;
    this.coat = COATS[coatId] || ANIMAL_COATS[coatId] || COATS.chatora;
    this.kind = KINDS[opts.kind] ? opts.kind : null; // ねこ いがいの どうぶつ（animals.js）
    this.bodyId = BODIES[opts.body] ? opts.body : 'normal';
    this.sexId = SEXES[opts.sex] ? opts.sex : 'm';
    this.faceId = FACES[opts.face] ? opts.face : 'pacchiri';
    this.face = FACES[this.faceId];
    this.size = opts.scale || 1;
    this.group = new THREE.Group();
    this.group.scale.setScalar(this.size);
    shared();
    const J = (this.J = jointsOf(this.bodyId, this.sexId)), seed = opts.seed ?? Math.random() * 40;

    this.rest = restJoints(this.bodyId, this.sexId).map(v3);
    this.bones = this.rest.map((p) => { const b = new THREE.Bone(); b.position.copy(p); this.group.add(b); return b; });
    const inv = this.rest.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
    this.skeleton = new THREE.Skeleton(this.bones, inv);
    this.mat = coatMaterial(this.coat, this.faceId, seed, J);
    this.u = this.mat.userData.u;
    this.lineMat = outlineMaterial(lineColor(this.coat));
    const geo = catGeometry(!!opts.low, this.bodyId, this.sexId, this.kind);
    this.mesh = new THREE.SkinnedMesh(geo, this.mat);
    this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    const line = new THREE.SkinnedMesh(geo, this.lineMat);
    for (const m of [this.mesh, line]) { m.frustumCulled = false; this.group.add(m); m.bind(this.skeleton, new THREE.Matrix4()); }
    if (this.kind && KINDS[this.kind].hide) this.mesh.visible = line.visible = false;

    this.blob = contactShadow(); this.blob.scale.set(0.24 + 0.07 * J.fat, 1, 0.46); this.blob.position.y = 0.006; this.group.add(this.blob);

    // 関節の長さと向き（立ち姿）
    this.L = {};
    for (const s of [1, -1]) {
      const k = s > 0 ? 'L' : 'R';
      const sh = v3(J.sh(s)), el = v3(J.el(s)), wr = v3(J.wr(s)), hp = v3(J.hp(s)), kn = v3(J.kn(s)), hk = v3(J.hk(s)), pw = v3(J.hpaw(s));
      this.L[k] = {
        shOff: sh.clone().sub(this.rest[B.chest]), hpOff: hp.clone().sub(this.rest[B.hips]),
        l1f: sh.distanceTo(el), l2f: el.distanceTo(wr), l1h: hp.distanceTo(kn), l2h: kn.distanceTo(hk), lm: hk.distanceTo(pw),
        r1f: el.clone().sub(sh).normalize(), r2f: wr.clone().sub(el).normalize(),
        r1h: kn.clone().sub(hp).normalize(), r2h: hk.clone().sub(kn).normalize(), rm: pw.clone().sub(hk).normalize(),
        fg: v3(J.fpg(s)), hg: v3(J.hpg(s)),
      };
    }
    this.neckOff = this.rest[B.neck].clone().sub(this.rest[B.chest]);
    this.headOff = this.rest[B.head].clone().sub(this.rest[B.neck]);
    this.tailOff = v3(J.tail0).sub(this.rest[B.hips]);

    this._buildFace(seed);
    // 頭の大きさ（子猫は 大きめ）
    this.bones[B.head].scale.setScalar(this.size < 0.7 ? 1 : 0.885 + 0.018 * J.g);

    // 動きの状態
    this.time = Math.random() * 10;
    this.phase = Math.random();
    this.gait = 0;
    this.w = { sit: 0, loaf: 0, crouch: 0, arch: 0, sleep: 0, air: 0, eat: 0 };
    this.hipYaw = 0; this.squash = 0; this.squashV = 0;
    this.headYaw = 0; this.headPitch = 0;
    this.pawY = [0, 0, 0, 0];
    this.tailE = TAILS.neutral.map((d) => d * D2R);
    this.tailY = new Array(TAIL_N).fill(0);
    this.puff = 1; this.earBack = 0; this.blink = 0; this.blinkT = 2 + Math.random() * 3;
    this.act = null; this.amt = 0; this.joy = 0; this.joyT = 2 + Math.random() * 4; this.tilt = 0; this.tiltT = 0; this.tiltW = 1 + Math.random() * 4; this.open = 0; this.gaze = [0, 0]; this.gazeT = [0, 0]; this.gazeW = 1; this.wasGrounded = true; this.airA = 0;
    this.pupil = this.face.pupil;
    this.update(0, {});
  }

  _buildFace(seed) {
    const head = this.bones[B.head], hj = this.rest[B.head], J = this.J;
    const earMat = earMaterial(this.coat, seed);
    this.faceMats = [this.lineMat, earMat];
    this.ears = [];
    if (this.kind) dressKind(this, this.kind, _earGeo, earMat, this.lineMat);
    else for (const s of [1, -1]) {
      const eg = new THREE.Group();
      eg.position.set(s * (0.0475 + 0.002 * J.fat), 0.3665, 0.198).sub(hj);
      eg.rotation.set(-0.08, s * 0.3, -s * 0.4, 'YXZ');
      const e1 = new THREE.Mesh(_earGeo, earMat), e2 = new THREE.Mesh(_earGeo, this.lineMat);
      e1.castShadow = true; eg.add(e1, e2); head.add(eg);
      this.ears.push({ g: eg, s, base: eg.rotation.clone() });
    }
    const dark = this.coat.white < 0.2 && ['#3f3b43', '#4d3d38'].includes(this.coat.base);
    const wm = new THREE.MeshLambertMaterial({ color: dark ? '#cfc8d2' : '#ffffff', side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.12 });
    this.faceMats.push(wm);
    if (!this.kind || KINDS[this.kind].whisker) head.add(new THREE.Mesh(whiskerGeometry(hj), wm));
    // 首輪（飼い猫になったら見せる）
    const cr = 0.057 + 0.008 * J.fat - 0.005 * J.thin;
    const col = new THREE.Mesh(new THREE.TorusGeometry(cr, 0.0062, 8, 28), new THREE.MeshToonMaterial({ color: '#c0392b' }));
    col.rotation.x = Math.PI / 2 - 0.72; col.position.set(0, 0.012, 0.018); col.visible = false; col.castShadow = true;
    const bell = new THREE.Mesh(_ball, new THREE.MeshStandardMaterial({ color: '#ffd23c', roughness: 0.3, metalness: 0.35, emissive: '#7a5200', emissiveIntensity: 0.35 }));
    bell.scale.setScalar(0.0115); bell.position.set(0, cr + 0.006, 0.004); col.add(bell);
    this.faceMats.push(bell.material);
    this.bones[B.neck].add(col);
    this.collar = col;
  }
  dispose() { this.blob.material.dispose(); this.blob.geometry.dispose(); for (const m of [this.mat, ...this.faceMats, this.collar.material]) m.dispose(); }

  setCollar(color) {
    this.collar.visible = !!color;
    if (color) this.collar.material.color.set(color);
  }
  // 一人称のとき：影だけ残して体を消す
  setGhost(on) {
    this.ghost = !!on;
    for (const m of [this.mat, ...this.faceMats, this.collar.material]) { m.colorWrite = !on; m.depthWrite = !on; }
    this.blob.material.colorWrite = !on;
  }
  play(name, dur = 0.5) { this.act = { name, t: 0, dur }; }
  headWorld(out) { return this.bones[B.head].getWorldPosition(out); }

  // s: { speed, vy, grounded, yawRate, pose, lookYaw, lookPitch, tail, probe(i)->高さの差, night }
  update(dt, s) {
    const w = this.w, sp = s.speed || 0, pose = s.pose || 'stand';
    this.time += dt;
    const grounded = s.grounded !== false;
    // 姿勢の重み
    w.sit = damp(w.sit, pose === 'sit' ? 1 : 0, 9, dt);
    w.loaf = damp(w.loaf, pose === 'loaf' || pose === 'sleep' ? 1 : 0, 7, dt);
    w.sleep = damp(w.sleep, pose === 'sleep' ? 1 : 0, 5, dt);
    w.crouch = damp(w.crouch, pose === 'crouch' ? 1 : 0, 10, dt);
    w.arch = damp(w.arch, pose === 'arch' ? 1 : 0, 9, dt);
    w.eat = damp(w.eat, pose === 'eat' ? 1 : 0, 8, dt);
    w.air = damp(w.air, grounded ? 0 : 1, grounded ? 16 : 12, dt);
    if (grounded && !this.wasGrounded) this.squashV -= Math.min(1.2, Math.abs(s.landV || 3) * 0.16);
    this.wasGrounded = grounded;
    this.squashV += (-this.squash * 320 - this.squashV * 22) * dt;
    this.squash += this.squashV * dt;
    this.airA = damp(this.airA, clamp((s.vy || 0) / 4.5, -1, 1), 10, dt);

    // 歩き方
    const gT = sp < 1.15 ? 0 : sp < 2.7 ? 1 : 2;
    this.gait = damp(this.gait, gT, 7, dt);
    const g = this.gait;
    const stride = clamp(0.3 + 0.19 * sp, 0.3, 1.3);
    this.amt = damp(this.amt, smooth(0.03, 0.4, sp), 12, dt);
    const amt = this.amt * (1 - Math.max(w.sit, w.loaf));
    const turnStep = Math.abs(s.yawRate || 0) * 0.05 * (1 - this.amt);
    this.phase = (this.phase + (sp * dt) / stride + turnStep * dt) % 1;
    const gw = clamp(g - 1, 0, 1);
    const duty0 = g < 1 ? lerp(0.62, 0.5, g) : lerp(0.5, 0.36, g - 1);
    const T = Math.min(duty0 * stride, lerp(0.2, 0.27, gw));
    const duty = T / stride;
    const liftH = g < 1 ? lerp(0.026, 0.04, g) : lerp(0.04, 0.07, g - 1);
    const turnAmt = clamp(turnStep * 1.2, 0, 0.5) * (1 - Math.max(w.sit, w.loaf));
    const ph2 = this.phase * Math.PI * 2;

    // 足先の目標（猫の座標）
    const paws = this._paws || (this._paws = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
    const swing = this._swing || (this._swing = [0, 0, 0, 0]);
    const aa = (this.airA + 1) / 2;
    for (let i = 0; i < 4; i++) {
      const lg = LEGS[i], K = this.L[lg.s > 0 ? 'L' : 'R'];
      const off = g < 1 ? lerp(WALK[i], TROT[i], g) : lerp(TROT[i], GALLOP[i], g - 1);
      let t = (this.phase - off) % 1; if (t < 0) t += 1;
      let z = 0, lift = 0, su = 0;
      if (t < duty) z = T * (0.5 - t / duty);
      else { const u = (t - duty) / (1 - duty); su = u; z = T * (-0.5 + u * u * (3 - 2 * u)); lift = liftH * Math.sin(Math.PI * u); }
      const a2 = Math.max(amt, turnAmt * 0.5);
      z = z * amt + (lg.front ? 0.02 : -0.015) * gw * amt;
      lift = lift * a2;
      swing[i] = su * a2;
      const g0 = lg.front ? K.fg : K.hg;
      const p = paws[i];
      p.set(g0.x, 0, g0.z + z);
      if (lg.front) {
        p.z += -0.004 * w.sit + (0.008 + 0.014 * this.J.fat) * w.loaf; p.x += -lg.s * (0.012 * w.loaf + 0.013 * w.sit);
      } else {
        p.z += 0.088 * w.sit + 0.055 * w.loaf; p.x += lg.s * (0.026 * w.sit + 0.012 * w.loaf);
      }
      const pr = s.probe ? clamp(s.probe(i), -0.22, 0.22) : 0;
      this.pawY[i] = damp(this.pawY[i], pr * (1 - w.air), 20, dt);
      p.y = this.pawY[i] + lift;
      if (w.air > 0.001) {
        const ax = g0.x, ay = lg.front ? lerp(-0.02, 0.085, aa) : lerp(0.07, 0.02, aa);
        const az = g0.z + (lg.front ? lerp(0.045, 0.07, aa) : lerp(0.03, -0.1, aa));
        p.x = lerp(p.x, ax, w.air); p.y = lerp(p.y, ay, w.air); p.z = lerp(p.z, az, w.air);
      }
    }

    // 動作（ねこパンチなど）
    let actZ = 0, actChest = 0, actHead = 0, actX = 0, actHeadYaw = 0;
    let earBackT = pose === 'arch' ? 1 : 0, puffT = pose === 'arch' ? 1.9 : 1;
    if (this.act) {
      const a = this.act; a.t += dt; const u = clamp(a.t / a.dur, 0, 1), bell = Math.sin(Math.PI * u);
      if (a.name === 'swipe') {
        actChest = 0.035 * bell; actZ = 0.05 * bell;
        const p = paws[3]; const up = Math.sin(Math.PI * clamp(u * 1.5, 0, 1));
        p.y += 0.13 * up; p.z += 0.11 * smooth(0.25, 0.6, u) * (1 - smooth(0.75, 1, u));
      } else if (a.name === 'hit') {
        actZ = -0.05 * bell; actChest = -0.02 * bell; actHead = -0.3 * bell; actHeadYaw = 0.5 * bell; earBackT = 1;
      } else if (a.name === 'hiss') {
        actX = Math.sin(this.time * 70) * 0.004 * bell; actHead = -0.15 * bell; actZ = 0.03 * bell; earBackT = 1; puffT = 1.9;
      } else if (a.name === 'meow') {
        actHead = 0.35 * bell;
      } else if (a.name === 'wiggle') {
        actX = Math.sin(this.time * 34) * 0.006;
      } else if (a.name === 'rub') {
        actX = Math.sin(u * Math.PI * 2) * 0.02; actHead = 0.2 * bell; actHeadYaw = Math.sin(u * Math.PI * 2) * 0.5;
      } else if (a.name === 'kick') {
        actChest = -0.03 * bell;
        const k = Math.sin(u * Math.PI * 6);
        paws[0].z -= 0.06 * Math.max(0, k) * bell; paws[2].z -= 0.06 * Math.max(0, -k) * bell;
        paws[0].y += 0.04 * bell; paws[2].y += 0.04 * bell;
      }
      if (u >= 1) this.act = null;
    }
    this.earBack = damp(this.earBack, earBackT, 12, dt);
    this.puff = damp(this.puff, puffT, 8, dt);

    // 胴
    const bob = amt * (g < 1.5 ? 0.004 * Math.sin(ph2 * 2) : 0.016 * Math.sin(ph2 + 1.0));
    const gOsc = amt * gw * Math.sin(ph2 + 0.3);
    const gf = (this.pawY[1] + this.pawY[3]) / 2, gr = (this.pawY[0] + this.pawY[2]) / 2;
    const sq = this.squash;
    let chestY = 0.205 + gf + bob + sq * 0.6 - 0.034 * w.sit - (0.1 - 0.026 * this.J.fat) * w.loaf - 0.055 * w.crouch + 0.012 * w.arch + 0.05 * this.airA * w.air + actChest + 0.03 * gOsc - 0.05 * w.eat;
    let hipY = 0.205 + gr + bob + sq - (0.118 - 0.03 * this.J.fat) * w.sit - (0.105 - 0.022 * this.J.fat) * w.loaf - 0.04 * w.crouch + 0.022 * w.arch - 0.05 * this.airA * w.air - 0.03 * gOsc;
    const alpha = Math.atan2(chestY - hipY, 0.18);
    const sway = amt * (0.005 + 0.007 * this.J.fat) * Math.sin(ph2) * (1 - gw);
    this.hipYaw = damp(this.hipYaw, clamp(-(s.yawRate || 0) * 0.11, -0.55, 0.55) + 0.5 * w.sleep, 8, dt);
    const hy = this.hipYaw;
    const chest = this.bones[B.chest], hips = this.bones[B.hips], spine = this.bones[B.spine];
    const chestZ = 0.085 + actZ + 0.012 * w.sit;
    chest.position.set(sway + actX, chestY, chestZ);
    // 背骨のまん中を基準に、腰はうしろへ少し遅れて回る
    const half = 0.09 * Math.cos(alpha);
    const mx = chest.position.x, mz = chestZ - half;
    hips.position.set(mx - Math.sin(hy) * half - sway * 2, hipY, mz - Math.cos(hy) * half);
    const flex = gw * amt * 0.22 * Math.sin(ph2 + 0.9);
    const roll = clamp(-(s.yawRate || 0) * 0.05, -0.2, 0.2) * this.amt;
    _e.set(-alpha - flex * 0.5, 0, roll); chest.quaternion.setFromEuler(_e);
    _e.set(-alpha + flex, hy, roll * 0.6); hips.quaternion.setFromEuler(_e);
    spine.position.copy(chest.position).add(hips.position).multiplyScalar(0.5);
    spine.position.y += -0.005 + 0.045 * w.arch + 0.012 * w.sit + gw * amt * 0.014 * Math.sin(ph2 + 0.9);
    spine.quaternion.copy(hips.quaternion).slerp(chest.quaternion, 0.5);

    // すわると おしりと ももが ふっくら ひろがる
    const sr = Math.max(w.sit, w.loaf * 0.6);
    hips.scale.set(1 + 0.38 * sr, 1 + 0.14 * sr, 1 + 0.12 * sr); spine.scale.set(1 + 0.22 * sr, 1, 1 + 0.08 * sr);
    for (const i of [B.thL, B.thR]) this.bones[i].scale.set(1 + 0.4 * sr, 1, 1 + 0.25 * sr);

    // 首と頭
    let ly = clamp(s.lookYaw || 0, -1.25, 1.25), lp = clamp(s.lookPitch || 0, -0.7, 0.8);
    if (w.sleep > 0.01) { ly = lerp(ly, 1.2, w.sleep); lp = lerp(lp, -0.75, w.sleep); }
    lp += -0.18 * w.crouch - 0.85 * w.eat + actHead + (w.eat > 0.3 ? Math.sin(this.time * 9) * 0.06 * w.eat : 0);
    ly += actHeadYaw;
    this.headYaw = damp(this.headYaw, ly, 7, dt);
    this.headPitch = damp(this.headPitch, lp, 7, dt);
    const neck = this.bones[B.neck], head = this.bones[B.head];
    // すわっているとき、ときどき 首をかしげる
    this.tiltW -= dt;
    if (this.tiltW < 0) { const on = Math.abs(this.tiltT) < 0.05; this.tiltT = on ? (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.random() * 0.16) : 0; this.tiltW = on ? 1.6 + Math.random() * 2.5 : 3 + Math.random() * 6; }
    const tl = s.tilt !== undefined ? s.tilt : pose === 'sit' || pose === 'loaf' ? this.tiltT : 0;
    this.tilt = damp(this.tilt, tl, 6, dt);
    _e.set(-this.headPitch, this.headYaw, this.tilt); _q1.setFromEuler(_e);
    neck.quaternion.copy(chest.quaternion).slerp(_q1, 0.5);
    neck.position.copy(this.neckOff).applyQuaternion(chest.quaternion).add(chest.position);
    head.quaternion.copy(_q1);
    head.position.copy(this.headOff).applyQuaternion(neck.quaternion).add(neck.position);
    head.position.y -= 0.01 + (0.018 + 0.006 * this.J.fat) * w.sit + (0.03 + 0.012 * this.J.fat) * w.loaf; head.position.z -= 0.012 - 0.026 * w.sit - 0.008 * w.loaf;

    // 足
    for (let i = 0; i < 4; i++) {
      const lg = LEGS[i], K = this.L[lg.s > 0 ? 'L' : 'R'], p = paws[i];
      if (lg.front) {
        const ua = this.bones[lg.s > 0 ? B.uaL : B.uaR], fa = this.bones[lg.s > 0 ? B.faL : B.faR], fp = this.bones[lg.s > 0 ? B.fpL : B.fpR];
        const sh = _t1.copy(K.shOff).applyQuaternion(chest.quaternion).add(chest.position);
        sh.z += (p.z - K.fg.z) * 0.22;
        const fl = Math.sin(Math.PI * swing[i]);
        const wr = _t2.set(p.x, p.y + 0.03 + 0.012 * fl, p.z - 0.014 - 0.012 * fl);
        _t5.set(lg.s * 0.25, 0.1, -1);
        solve2(sh, wr, K.l1f, K.l2f, _t5, _t3);
        ua.position.copy(sh); ua.quaternion.setFromUnitVectors(K.r1f, _t4.subVectors(_t3, sh).normalize());
        fa.position.copy(_t3); fa.quaternion.setFromUnitVectors(K.r2f, _t4.subVectors(wr, _t3).normalize());
        fp.position.copy(wr); fp.quaternion.setFromAxisAngle(X_AXIS, 0.9 * fl + 0.5 * w.air * (1 - aa));
      } else {
        const th = this.bones[lg.s > 0 ? B.thL : B.thR], sn = this.bones[lg.s > 0 ? B.shL : B.shR], mt = this.bones[lg.s > 0 ? B.mtL : B.mtR], hp = this.bones[lg.s > 0 ? B.hpL : B.hpR];
        const hj = _t1.copy(K.hpOff).applyQuaternion(hips.quaternion).add(hips.position);
        const fl = Math.sin(Math.PI * swing[i]);
        const pj = _t2.set(p.x, p.y + 0.016 + 0.01 * fl, p.z - 0.016);
        // かかと（飛節）：足が後ろに行くほど立ち、前に行くほど寝る
        const zo = p.z - K.hg.z;
        let ma = -0.48 - zo * 4.2 + 0.5 * fl - 0.75 * w.sit - 0.6 * w.loaf + 0.5 * w.air * aa;
        ma = clamp(ma, -1.45, 0.5);
        const hk = _t3.set(pj.x, pj.y + Math.cos(ma) * K.lm, pj.z + Math.sin(ma) * K.lm);
        _t5.set(lg.s * 0.2, 0.15, 1);
        const kn = _t4;
        solve2(hj, hk, K.l1h, K.l2h, _t5, kn);
        // solve2 が hk を動かしたら足先も合わせる
        pj.set(hk.x, hk.y - Math.cos(ma) * K.lm, hk.z - Math.sin(ma) * K.lm);
        th.position.copy(hj); th.quaternion.setFromUnitVectors(K.r1h, _t5.subVectors(kn, hj).normalize());
        sn.position.copy(kn); sn.quaternion.setFromUnitVectors(K.r2h, _t5.subVectors(hk, kn).normalize());
        mt.position.copy(hk); mt.quaternion.setFromUnitVectors(K.rm, _t5.subVectors(pj, hk).normalize());
        hp.position.copy(pj); hp.quaternion.setFromAxisAngle(X_AXIS, 0.7 * fl);
      }
    }

    // しっぽ
    let tgt = TAILS[s.tail] || (this.kind && KIND_TAILS[KINDS[this.kind].tail]) || TAILS.neutral, wrap = 0, swayAmp = 5, swayF = 1.6;
    if (pose === 'arch') { tgt = TAILS.arch; swayAmp = 2; }
    else if (pose === 'sit' || pose === 'loaf' || pose === 'sleep') { tgt = TAILS.ground; wrap = pose === 'sit' ? 19 : 22; swayAmp = pose === 'sleep' ? 0 : 3; }
    else if (g > 1.5 && !s.tail) tgt = TAILS.run;
    if (s.tail === 'swish') { tgt = TAILS.neutral; swayAmp = 22; swayF = 5; }
    const yr = clamp((s.yawRate || 0), -4, 4);
    for (let i = 0; i < TAIL_N; i++) {
      const k = (i + 1) / TAIL_N;
      this.tailE[i] = damp(this.tailE[i], tgt[i] * D2R - clamp((s.vy || 0), -5, 5) * 0.03 * k * w.air, 6, dt);
      const ty = ((wrap ? 48 : 0) + wrap * i + swayAmp * Math.sin(this.time * swayF - i * 0.55) * k) * D2R - yr * 0.07 * k;
      this.tailY[i] = damp(this.tailY[i], ty, 6, dt);
    }
    const tp = _t1.copy(this.tailOff).applyQuaternion(hips.quaternion).add(hips.position);
    const minY = (pose === 'sit' || pose === 'loaf' || pose === 'sleep') ? gr + 0.014 : -9;
    for (let i = 0; i < TAIL_N; i++) {
      const b = this.bones[B.tail + i];
      const e = this.tailE[i], y = this.tailY[i] + hy;
      _t2.set(Math.sin(y) * Math.cos(e), Math.sin(e), -Math.cos(y) * Math.cos(e));
      if (tp.y < minY) tp.y = minY;
      if (tp.y + _t2.y * TAIL_SEG < minY) { _t2.y = (minY - tp.y) / TAIL_SEG; _t2.normalize(); }
      b.position.copy(tp);
      b.quaternion.setFromUnitVectors(BACK, _t2);
      b.scale.set(this.puff, this.puff, 1);
      tp.addScaledVector(_t2, TAIL_SEG);
    }

    this.blob.material.uniforms.uA.value = 0.62 * (1 - w.air); this.blob.position.y = 0.006 + (gf + gr) / 2; this.blob.visible = w.air < 0.95 && Math.abs(gf - gr) < 0.05;

    // 耳・目
    for (const ear of this.ears) {
      const tw = Math.sin(this.time * 1.3 + ear.s) > 0.96 ? 0.25 : 0;
      ear.g.rotation.set(ear.base.x - 0.9 * this.earBack, ear.base.y + ear.s * 0.5 * this.earBack + ear.s * tw, ear.base.z - ear.s * 0.55 * this.earBack, 'YXZ');
    }
    this.blinkT -= dt;
    if (this.blinkT < 0) { this.blink = 0.15; this.blinkT = 2 + Math.random() * 4; }
    this.blink = Math.max(0, this.blink - dt);
    // 顔つき（uniform を書きかえるだけ）
    const f = this.face, u = this.u, an = this.act ? this.act.name : '';
    const angry = pose === 'arch' || an === 'hiss' || an === 'swipe', hurt = an === 'hit';
    const shut = Math.max(w.sleep, Math.sin(Math.PI * clamp(this.blink / 0.15, 0, 1)), hurt ? 1 : 0, an === 'rub' ? 1 : 0);
    // にっこり・ウインクの猫は、ふだんは 目を あけていて、ときどき とじる
    this.joyT -= dt;
    if (this.joyT < 0) this.joyT = 4 + Math.random() * 5;
    const joyOn = f.wink && this.joyT < 1.5 && !angry && !hurt && w.sleep < 0.1 && w.eat < 0.1;
    this.joy = damp(this.joy, joyOn ? 1 : 0, 16, dt);
    const lidOf = (i) => Math.max(shut, angry && f.lid[i] < 0.9 ? 0.2 : f.lid[i], f.wink && f.wink[i] ? this.joy : 0);
    u.uLid.value.set(lidOf(0), lidOf(1));
    u.uFace2.value.z = an === 'rub' || joyOn || this.joy > 0.3 ? 1 : 0;
    u.uFace.value.y = damp(u.uFace.value.y, angry ? 0.95 : f.slant, 10, dt);
    this.pupil = damp(this.pupil, s.night ? Math.max(f.pupil, 0.86) : angry ? 0.5 : f.pupil, 4, dt);
    u.uFace.value.z = this.pupil;
    this.open = damp(this.open, an === 'meow' ? 1 : an === 'hiss' ? 1.25 : pose === 'eat' ? 0.45 + 0.45 * Math.sin(this.time * 9) : 0, 16, dt);
    u.uOpen.value = Math.max(0, this.open);
    this.gazeW -= dt;
    if (this.gazeW < 0) { this.gazeT = [(Math.random() - 0.5) * 0.22, (Math.random() - 0.5) * 0.12]; this.gazeW = 0.8 + Math.random() * 2.6; }
    this.gaze[0] = damp(this.gaze[0], this.gazeT[0], 14, dt); this.gaze[1] = damp(this.gaze[1], this.gazeT[1], 14, dt);
    u.uLook.value.set(this.gaze[0], this.gaze[1]);
  }
}
