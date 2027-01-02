// ききゅう と ロープウェイ。のって いる あいだの えんしゅつと、とまって いる すがた
import * as THREE from './three.js';
import { Batch, mat4, rgb } from './geom.js';

const toon = () => new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide });
function balloon() {
  const g = new THREE.Group(), b = new Batch(), CS = ['#ff5a6a', '#fffaf0', '#ffc830', '#fffaf0', '#4aa0ff', '#fffaf0'].map((c) => rgb(c));
  for (let i = 0; i < 12; i++) b.add(new THREE.SphereGeometry(1, 3, 16, (i / 12) * Math.PI * 2, Math.PI / 6 + 0.01, 0, Math.PI * 0.86), mat4(0, 6.4, 0, 0, 0, 0, 2.9, 3.2, 2.9), { c: CS[i % 6] });
  // ねこの みみと かお
  for (const s of [-1, 1]) { b.add(new THREE.ConeGeometry(0.7, 1.2, 4), mat4(s * 1.5, 9.25, 0, 0, 0.78, -s * 0.35), { c: CS[0] }); b.add(new THREE.SphereGeometry(1, 12, 8), mat4(s * 1.0, 6.9, 2.68, 0, 0, 0, 0.26, 0.38, 0.1), { c: rgb('#2a2028') }); }
  b.add(new THREE.SphereGeometry(1, 10, 8), mat4(0, 6.2, 2.9, 0, 0, 0, 0.16, 0.12, 0.1), { c: rgb('#ff8a9a') });
  const W = rgb('#c08a4a'), D = rgb('#8a5a2a'), box = new THREE.BoxGeometry(1, 1, 1);
  b.add(box, mat4(0, 0.12, 0, 0, 0, 0, 1.7, 0.1, 1.5), { c: D });
  for (const s of [-1, 1]) {
    b.add(box, mat4(0, 0.36, s * 0.75, 0, 0, 0, 1.7, 0.5, 0.08), { c: W }); b.add(box, mat4(s * 0.85, 0.36, 0, 0, 0, 0, 0.08, 0.5, 1.5), { c: W });
    b.add(box, mat4(0, 0.62, s * 0.75, 0, 0, 0, 1.84, 0.07, 0.14), { c: D }); b.add(box, mat4(s * 0.85, 0.62, 0, 0, 0, 0, 0.14, 0.07, 1.6), { c: D });
    for (const q of [-1, 1]) b.add(new THREE.CylinderGeometry(0.018, 0.018, 3.0, 5), mat4(s * 0.82, 2.1, q * 0.72), { c: D });
  }
  const m = b.build(toon()); g.add(m);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 8), new THREE.MeshBasicMaterial({ color: '#ffb030', toneMapped: false })); fl.position.y = 2.9; g.add(fl); g.userData.fl = fl;
  return g;
}
function gondola() {
  const g = new THREE.Group(), b = new Batch(), R = rgb('#e0404a'), W = rgb('#fffaf0'), D = rgb('#3a3f4a'), box = new THREE.BoxGeometry(1, 1, 1);
  b.add(box, mat4(0, 0.1, 0, 0, 0, 0, 1.9, 0.14, 2.6), { c: D }); b.add(box, mat4(0, 1.98, 0, 0, 0, 0, 2.0, 0.14, 2.7), { c: R });
  for (const s of [-1, 1]) {
    b.add(box, mat4(s * 0.93, 0.46, 0, 0, 0, 0, 0.07, 0.6, 2.6), { c: R }); b.add(box, mat4(0, 0.46, s * 1.27, 0, 0, 0, 1.9, 0.6, 0.07), { c: R }); b.add(box, mat4(s * 0.96, 0.8, 0, 0, 0, 0, 0.1, 0.08, 2.66), { c: W });
    for (const q of [-1, 1]) b.add(box, mat4(s * 0.92, 1.36, q * 1.26, 0, 0, 0, 0.1, 1.2, 0.1), { c: W });
    b.add(box, mat4(s * 0.55, 0.36, 0, 0, 0, 0, 0.5, 0.1, 2.3), { c: rgb('#c08a4a') });
  }
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8), mat4(0, 2.9, 0), { c: D }); b.add(box, mat4(0, 3.75, 0, 0, 0, 0, 0.2, 0.2, 0.8), { c: D });
  g.add(b.build(toon()));
  const gl = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.1, 2.54), new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: 0.16, depthWrite: false })); gl.position.y = 1.38; g.add(gl);
  const ca = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 260, 6), new THREE.MeshBasicMaterial({ color: '#2a2e36' })); ca.rotation.x = Math.PI / 2; ca.position.y = 3.86; ca.visible = false; g.add(ca); g.userData.cable = ca;
  return g;
}

export class Rides {
  constructor(g) { this.g = g; this.on = null; this.t = 0; this.ball = balloon(); this.gon = gondola(); for (const m of [this.ball, this.gon]) { m.visible = false; g.scene.add(m); } }
  // とまって いる ところ（みせない ときは null）
  park(kind, p) { const m = kind === 'ball' ? this.ball : this.gon; if (this.on && this.on.m === m) return; m.visible = !!p; if (p) { m.position.set(p.x, p.y, p.z); m.rotation.set(0, p.yaw || 0, 0); } }
  // のりこむ。o：{ x, y, z, vx, vy, vz, yaw }、fo：いっしょの ねこ、pilot：ききゅうの ピースケ
  start(kind, o, fo, pilot) {
    const pl = this.g.player, m = kind === 'ball' ? this.ball : this.gon; this.on = { kind, m, fo, pilot, t: 0, ...o }; m.visible = true; if (m.userData.cable) m.userData.cable.visible = true;
    pl.pose = 'sit'; pl.stopFly(); for (const c of [fo, pilot]) if (c) { c.active = true; c.hold = true; c.forcePose = 'sit'; c.cat.group.visible = true; }
    this.g.rig.cine = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 52, snap: true }; this.g.rig.fov = 52; this.place(0);
  }
  end() {
    const o = this.on; if (!o) return; this.on = null; o.m.visible = false; if (o.m.userData.cable) o.m.userData.cable.visible = false;
    const pl = this.g.player; pl.m.frozen = false; pl.pose = 'stand'; for (const c of [o.fo, o.pilot]) if (c) { c.m.frozen = false; c.hold = false; c.forcePose = null; } this.g.rig.cine = null;
  }
  place(dt) {
    const o = this.on, L = this.g.live, pl = this.g.player, ba = o.kind === 'ball'; o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
    const sw = Math.sin(o.t * 0.9) * (ba ? 0.03 : 0.045), y = o.y + Math.sin(o.t * 1.1) * 0.06, yaw = o.yaw || 0;
    o.m.position.set(o.x, y, o.z); o.m.rotation.set(ba ? sw : 0, yaw, sw);
    const f = ba ? 0.42 : 0.41, s = Math.sin(yaw), c = Math.cos(yaw), P = (q) => [o.x + q[0] * c + q[1] * s, y + f, o.z - q[0] * s + q[1] * c];
    const a = ba ? [[0.3, 0.42], [-0.4, 0.4], [0, -0.3]] : [[0.55, 0.3], [0.55, -0.4], [-0.5, 0]];
    L.seat(pl.m, pl.cat, ...P(a[0]), yaw + 0.3); if (o.fo) L.seat(o.fo.m, o.fo.cat, ...P(a[1]), yaw - 0.2); if (o.pilot) L.seat(o.pilot.m, o.pilot.cat, ...P(a[2]), yaw + 0.1);
    const q = (o.cam ?? 0.7) + o.t * 0.05, R = o.R || 4.4, H = ba ? 1.5 : 1.3; L.camTo(o.x + Math.sin(q) * R, y + H + (o.up ?? 0.5), o.z + Math.cos(q) * R, o.x, y + H - 0.3, o.z);
  }
  update(dt) {
    this.t += dt; if (this.ball.visible) this.ball.userData.fl.scale.set(1, 0.7 + 0.5 * Math.abs(Math.sin(this.t * 9)), 1);
    if (!this.on) return; this.place(dt); const o = this.on, au = this.g.audio; o.b = (o.b || 0) - dt;
    if (o.b < 0 && au.ctx) { if (o.kind === 'ball') { o.b = 2.4; au.noise(0.7, { type: 'lowpass', f: 900, to: 300, vol: 0.05 }); } else { o.b = 0.9; au.noise(0.08, { type: 'lowpass', f: 300, vol: 0.05 }); } }
  }
}
