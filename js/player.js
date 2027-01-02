// 猫の体の動かし方（歩く・跳ぶ・よじのぼる）と、追いかけるカメラ
import * as THREE from './three.js';
import { clamp, lerp, damp, dampAngle, angDiff } from './util.js';

const G = 18, JUMP_V = 7.1;
const _hit = { c: null, nx: 0, nz: 0, top: 0 }, _hit2 = { c: null, nx: 0, nz: 0, top: 0 }, _out = { sup: null };
const _fp = new THREE.Vector3();
// 足先の立ち位置（猫の座標）[左後, 左前, 右後, 右前]
const PAWS = [[0.047, -0.092], [0.041, 0.118], [-0.047, -0.092], [-0.041, 0.118]];

// 自分で動く猫と、まわりの猫の両方が使う体
export class Mover {
  constructor(col) {
    this.col = col; this.pos = new THREE.Vector3(); this.yaw = 0; this.speed = 0; this.vy = 0;
    this.grounded = true; this.r = 0.13; this.h = 0.3; this.yawRate = 0; this.landV = 0; this.climb = null;
    this.sup = null; this.coyote = 0; this.jumped = false; this.visY = 0; this.blocked = false; this.edge = false; this.size = 1;
  }
  place(x, y, z, yaw = this.yaw) { this.pos.set(x, y, z); this.yaw = yaw; this.visY = y; this.vy = 0; this.speed = 0; this.grounded = true; this.climb = null; }

  // (x0, z0) から (x, z) まで、あるいて いけるか。あるいて のぼれない たかさ（0.22 より うえ）の ふちが あれば だめ
  // すすむ むきの すこし さき（まえあしの ところ）まで みる。かいだんや さかは、すこしずつ たどるので とおれる
  // いけるなら、ついた ところの じめんの たかさを this.walkY に いれる
  walkable(x0, z0, x, z) {
    const dx = x - x0, dz = z - z0, d = Math.hypot(dx, dz); if (d < 1e-6) { this.walkY = this.pos.y; return true; }
    const n = Math.ceil(d / 0.05), a = (0.05 * this.size) / d; let y = this.pos.y;
    for (let i = 1; i <= n + 2; i++) {
      const t = i <= n ? i / n : 1 + a * (i - n), g = this.col.ground(x0 + dx * t, z0 + dz * t, y, 0.2, 0.06);
      if (g < y - 0.22) return false; y = g; if (i === n) this.walkY = g;
    }
    return true;
  }
  // ふちから おちないように とめる（ふちに そっては うごける）。とめたら true
  holdEdge(x0, z0, low) {
    const p = this.pos, x = p.x, z = p.z;
    // やねうらの すみなどで、いちどに そとへ おしだされて おちるのを ふせぐ
    if (Math.hypot(x - x0, z - z0) > 0.35 && this.col.ground(x, z, p.y, 0.2, 0.06) < p.y - 0.22) { p.x = x0; p.z = z0; return true; }
    if (low) return false;
    if (this.walkable(x0, z0, x, z)) { p.y = this.walkY; return false; }
    p.x = x; p.z = z0; if (Math.abs(x - x0) > 1e-5 && this.walkable(x0, z0, x, z0)) { p.y = this.walkY; return true; }
    p.x = x0; p.z = z; if (Math.abs(z - z0) > 1e-5 && this.walkable(x0, z0, x0, z)) { p.y = this.walkY; return true; }
    p.x = x0; p.z = z0; return true;
  }

  step(dt, wx, wz, maxSpeed, o = {}) {
    const col = this.col, p = this.pos;
    if (this.frozen) { this.speed = 0; this.vy = 0; this.grounded = true; this.visY = p.y; this.yawRate = 0; return; } // のりものに のっている
    if (this.climb) {
      const c = this.climb; c.t += dt / c.dur;
      const u = Math.min(1, c.t), e = u * u * (3 - 2 * u);
      p.x = lerp(c.x0, c.x1, e); p.z = lerp(c.z0, c.z1, e); p.y = lerp(c.y0, c.y1, Math.min(1, u * 1.4));
      this.vy = 2; this.speed = 1.0; this.grounded = false; this.yawRate = 0; this.visY = p.y;
      if (u >= 1) { this.climb = null; this.grounded = true; this.vy = 0; p.y = c.y1; this.landV = 1; }
      return;
    }
    const has = wx * wx + wz * wz > 1e-4;
    const prevYaw = this.yaw;
    if (has) {
      const d = angDiff(this.yaw, Math.atan2(wx, wz));
      const rate = this.grounded ? (this.speed > 3 ? 6.5 : 10) : 4.5;
      this.yaw += clamp(d, -rate * dt, rate * dt);
      const target = maxSpeed * (0.25 + 0.75 * Math.max(0, Math.cos(d)));
      const acc = this.grounded ? (this.speed < target ? 11 : 16) : 5;
      this.speed += clamp(target - this.speed, -acc * dt, acc * dt);
    } else this.speed = Math.max(0, this.speed - (this.grounded ? 18 : 2) * dt);
    this.yawRate = angDiff(prevYaw, this.yaw) / Math.max(dt, 1e-4);

    if (o.jump && (this.grounded || this.coyote > 0)) {
      this.vy = o.jumpV || JUMP_V; this.grounded = false; this.coyote = 0; this.jumped = true;
      if (has) { this.yaw = Math.atan2(wx, wz); if (this.speed < 1.7) this.speed = 1.7; }
    }
    if (o.jumpCut && this.jumped && this.vy > 2.6) this.vy = 2.6;

    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), sz = this.size;
    const step = this.grounded ? 0.2 : 0.06, x0 = p.x, z0 = p.z;
    col.move(p, this.r * sz, this.h * sz, fx * this.speed * dt, fz * this.speed * dt, step, _hit);
    const hx = p.x + fx * 0.17 * sz, hz = p.z + fz * 0.17 * sz;
    _fp.set(hx, p.y, hz);
    col.move(_fp, 0.09 * sz, this.h * sz, 0, 0, step, _hit2);
    p.x += _fp.x - hx; p.z += _fp.z - hz;
    const hit = _hit.c ? _hit : _hit2.c ? _hit2 : null;
    this.blocked = !!hit;
    if (hit && this.grounded) { const into = -(fx * hit.nx + fz * hit.nz); if (into > 0.3) this.speed = Math.min(this.speed, lerp(maxSpeed, 0.6, into)); }

    // ジャンプで のぼった ところからは、ジャンプしないと おりられない
    this.edge = !!o.edge && this.grounded && this.holdEdge(x0, z0, o.edge === 'low');
    if (this.edge) this.speed = Math.min(this.speed, Math.hypot(p.x - x0, p.z - z0) / Math.max(dt, 1e-4));

    if (!this.grounded) {
      // とびあがる とちゅうで ひさしの下に もぐりこまない（へりに そって上がり、よじのぼる）
      if (this.vy > 0.5) {
        const hh = this.h * sz, apex = p.y + (this.vy * this.vy) / (2 * G) + hh;
        if (col.ceiling(p.x, p.z, p.y + hh * 0.5) < apex && col.ceiling(x0, z0, p.y + hh * 0.5) >= apex) { p.x = x0; p.z = z0; }
      }
      this.vy -= G * dt; if (this.vy < -15) this.vy = -15;
      let ny = p.y + this.vy * dt;
      if (this.vy > 0) { const c = col.ceiling(p.x, p.z, p.y + this.h * sz * 0.5); if (ny + this.h * sz > c) { ny = c - this.h * sz; this.vy = 0; } }
      let g = col.ground(p.x, p.z, Math.max(p.y, ny) + 0.02, 0.06, 0.06, _out);
      if (this.vy <= 0 && ny > g) {
        // 細い足場：すぐ横に のれる面があれば、前足をかけて のる
        const o = 0.15 * sz;
        for (let i = 0; i < 4; i++) {
          const ox = i === 0 ? o : i === 1 ? -o : 0, oz = i === 2 ? o : i === 3 ? -o : 0;
          const g2 = col.ground(p.x + ox, p.z + oz, Math.max(p.y, ny) + 0.02, 0.06, 0.03, _out);
          if (ny <= g2 && g2 > g + 0.3 && g2 <= p.y + 0.05 && col.ceiling(p.x + ox, p.z + oz, g2 + 0.05) - g2 > this.h * sz) { p.x += ox; p.z += oz; g = g2; break; }
        }
        if (ny > g) col.ground(p.x, p.z, Math.max(p.y, ny) + 0.02, 0.06, 0.06, _out);
      }
      if (this.vy <= 0 && ny <= g) { p.y = g; this.landV = -this.vy; this.vy = 0; this.grounded = true; this.jumped = false; this.sup = _out.sup; }
      else p.y = ny;
      this.visY = p.y;
      // へりに手がとどけば、よじのぼる
      if (!this.grounded && hit && has && o.canClimb !== false && this.vy < 4.5) {
        const dh = hit.top - p.y;
        if (dh > 0.03 && dh <= 0.56 * sz) {
          const hc = hit.c, inX = Math.min(0.16 * sz, (hc.x1 - hc.x0) / 2), inZ = Math.min(0.16 * sz, (hc.z1 - hc.z0) / 2);
          const tx = clamp(p.x, hc.x0, hc.x1) - hit.nx * inX, tz = clamp(p.z, hc.z0, hc.z1) - hit.nz * inZ;
          const g2 = col.ground(tx, tz, hit.top + 0.05, 0.1, 0.03);
          if (Math.abs(g2 - hit.top) < 0.14 && col.ceiling(tx, tz, g2 + 0.05) - g2 > this.h * sz + 0.02) {
            this.climb = { t: 0, dur: 0.2 + dh * 0.25, x0: p.x, z0: p.z, y0: p.y, x1: tx, z1: tz, y1: g2 };
            this.yaw = Math.atan2(-hit.nx, -hit.nz);
          }
        }
      }
    } else {
      const g = col.ground(p.x, p.z, p.y, 0.2, 0.06, _out);
      this.sup = _out.sup;
      if (g < p.y - 0.22) { this.grounded = false; this.coyote = 0.1; this.vy = 0; this.jumped = false; }
      else {
        p.y = g;
        // 細いへいの上では、まん中に寄せる
        const s = this.sup;
        if (s && this.speed > 0.2) {
          const wxs = s.x1 - s.x0, wzs = s.z1 - s.z0;
          if (wxs < 0.5 && wzs > 0.9 && Math.abs(fz) > 0.6) p.x = damp(p.x, (s.x0 + s.x1) / 2, 7, dt);
          else if (wzs < 0.5 && wxs > 0.9 && Math.abs(fx) > 0.6) p.z = damp(p.z, (s.z0 + s.z1) / 2, 7, dt);
        }
      }
      this.visY = Math.abs(this.visY - p.y) > 0.4 ? p.y : damp(this.visY, p.y, 26, dt);
    }
    if (this.coyote > 0) this.coyote -= dt;
  }

  // そらを とぶ。up：1 うえ・-1 した、b：とべる はんい [x0, z0, x1, z1, たかさ]、o：エリアの まんなか
  fly(dt, wx, wz, max, up, b, o) {
    const p = this.pos, col = this.col, has = wx * wx + wz * wz > 1e-4, y0 = this.yaw; this.grounded = false; this.climb = null; this.jumped = false; this.coyote = 0; this.edge = false;
    if (has) { const d = angDiff(this.yaw, Math.atan2(wx, wz)); this.yaw += clamp(d, -5 * dt, 5 * dt); this.speed = damp(this.speed, max * Math.max(0.2, Math.cos(d)), 3, dt); } else this.speed = damp(this.speed, 0, 2.6, dt);
    this.yawRate = angDiff(y0, this.yaw) / Math.max(dt, 1e-4); this.vy = damp(this.vy, up > 0 ? 4.4 : up < 0 ? -4.6 : 0, 4, dt);
    const n = Math.max(1, Math.ceil((this.speed * dt) / 0.12)); for (let i = 0; i < n; i++) col.move(p, this.r, this.h, (Math.sin(this.yaw) * this.speed * dt) / n, (Math.cos(this.yaw) * this.speed * dt) / n, 0.06, _hit);
    if (b && o) { p.x = clamp(p.x, o.x + b[0], o.x + b[2]); p.z = clamp(p.z, o.z + b[1], o.z + b[3]); }
    let ny = p.y + this.vy * dt; if (this.vy > 0) { const c = col.ceiling(p.x, p.z, p.y + this.h * 0.5); if (ny + this.h > c) { ny = c - this.h; this.vy = 0; } if (b && ny > b[4]) { ny = b[4]; this.vy = 0; } }
    const g = col.ground(p.x, p.z, Math.max(p.y, ny) + 0.02, 0.06, 0.06, _out); if (ny <= g) { p.y = g; if (up < 0 || this.vy < -0.6) { this.landV = 1; this.grounded = true; this.sup = _out.sup; } this.vy = 0; } else p.y = ny; this.visY = p.y;
  }

  // 足もとの段差（猫の動きに使う）
  probe(i) {
    if (this.frozen) return 0;
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), lx = PAWS[i][0] * this.size, lz = PAWS[i][1] * this.size;
    const x = this.pos.x + lx * c + lz * s, z = this.pos.z - lx * s + lz * c;
    return (this.col.ground(x, z, this.pos.y + 0.03, 0.2, 0.03) - this.visY) / this.size;
  }
}

export class Player {
  constructor(cat, col) {
    this.cat = cat; this.m = new Mover(col);
    this.pose = 'stand'; this.idle = 0; this.lock = false; this.sneak = false; this.jumpBuf = 0;
    this.lookYaw = 0; this.lookPitch = 0; this.lookAt = null; this.tail = undefined; this.forcePose = null;
    this.moving = false; this._probe = (i) => this.m.probe(i);
    this.onJump = null; this.onLand = null; this.wasGrounded = true;
  }
  get pos() { return this.m.pos; }
  stopFly() { if (!this.fly) return; this.fly = false; if (this.onFly) this.onFly(false); }

  update(dt, inp, camYaw, env) {
    const m = this.m, b = inp ? inp.btn : {};
    let wx = 0, wz = 0, max = 0, jump = false, jumpCut = false, edge = 'on';
    if (!this.lock && inp) {
      const mv = inp.move, mag = Math.min(1, Math.hypot(mv.x, mv.y));
      if (mag > 0.05) {
        const fX = -Math.sin(camYaw), fZ = -Math.cos(camYaw), rX = Math.cos(camYaw), rZ = -Math.sin(camYaw);
        wx = fX * mv.y + rX * mv.x; wz = fZ * mv.y + rZ * mv.x;
      }
      // 低いところでは立ち上がれない
      const low = m.col.ceiling(m.pos.x, m.pos.z, m.pos.y + 0.1) - m.pos.y < 0.33;
      this.sneak = (b.sneak || low) && m.grounded;
      m.h = this.sneak ? 0.2 : 0.3;
      edge = low && b.jump ? 'low' : 'on'; // あたまが つかえて とべない ところは、ジャンプを おしながら あるくと おりられる
      max = (this.sneak ? 0.75 : b.run ? 4.9 : 1.95) * (mag > 0.05 ? Math.max(0.35, mag) : 0);
      if (b.jumpHit) this.jumpBuf = 0.13;
      if (this.jumpBuf > 0) { this.jumpBuf -= dt; if ((m.grounded || m.coyote > 0) && !low) { jump = true; this.jumpBuf = 0; } }
      jumpCut = !b.jump;
      if (mag > 0.05 || jump) { if (this.pose !== 'stand') this.pose = 'stand'; this.idle = 0; }
      else this.idle += dt;
      if (b.rest && m.grounded && mag <= 0.05) { this.pose = this.pose === 'stand' ? 'sit' : this.pose === 'sit' ? 'loaf' : 'stand'; this.idle = 0; }
      if (this.idle > 9 && this.pose === 'stand' && m.grounded) this.pose = 'sit';
    }
    // そらとびの じゅつ：くうちゅうで もういちど ジャンプ
    // hover：メニューや、くうちゅうで はじまった おはなしの あいだは、おちないで そのばに うかぶ
    if (this.fly && (!this.canFly || m.frozen || ((this.lock || !inp) && !this.hover))) this.stopFly();
    if (this.canFly && !this.fly && !this.lock && inp && b.jumpHit && !m.grounded && !m.climb && !jump && m.coyote <= 0) { this.fly = true; this.jumpBuf = 0; m.vy = 2.4; if (this.onFly) this.onFly(true); }
    if (this.fly) { m.fly(dt, wx, wz, (b.run ? 9 : 4) * Math.min(1, Math.hypot(wx, wz)), b.jump ? 1 : b.sneak ? -1 : 0, this.air, this.airO); if (m.grounded) { this.fly = false; if (this.onFly) this.onFly(false); } }
    else m.step(dt, wx, wz, max, { jump, jumpCut, edge });
    if (jump && this.onJump) this.onJump();
    if (m.grounded && !this.wasGrounded && this.onLand) this.onLand(m.landV);
    this.wasGrounded = m.grounded;
    this.moving = m.speed > 0.2;

    const cat = this.cat;
    cat.group.position.set(m.pos.x, m.visY + (this.yOff || 0), m.pos.z);
    cat.group.rotation.y = m.yaw;
    let ly = this.lookYaw, lp = this.lookPitch;
    if (this.lookAt) {
      const dx = this.lookAt.x - m.pos.x, dz = this.lookAt.z - m.pos.z, dy = (this.lookAt.y ?? m.pos.y + 0.25) - (m.pos.y + 0.28);
      ly = angDiff(m.yaw, Math.atan2(dx, dz)); lp = Math.atan2(dy, Math.hypot(dx, dz));
    }
    const pose = this.forcePose || (this.sneak ? 'crouch' : this.pose);
    cat.update(dt, { speed: m.speed, vy: m.vy, grounded: m.grounded || (this.fly && m.speed < 0.6), yawRate: m.yawRate, landV: m.landV, pose, lookYaw: ly, lookPitch: lp, tail: this.tail, probe: this._probe, night: env && env.night > 0.5 });
  }
}

export class CameraRig {
  constructor(camera, col) {
    this.cam = camera; this.col = col; this.yaw = Math.PI; this.pitch = 0.2; this.dist = 1.9; this.cur = 1.9;
    this.fp = false; this.target = new THREE.Vector3(); this.quiet = 9; this._h = new THREE.Vector3(); this.fov = 55;
    this.cine = null; this.shake = 0; this._cp = new THREE.Vector3(); this._cl = new THREE.Vector3();
  }
  snap(player) { this.target.set(player.pos.x, player.m.visY + 0.27, player.pos.z); this.yaw = player.m.yaw + Math.PI; this.cur = this.dist; }
  update(dt, inp, player) {
    const cam = this.cam, m = player.m;
    if (this.cine) {
      // 演出：きめられた位置から見る
      const c = this.cine, k = c.snap ? 1 : 1 - Math.exp(-(c.rate || 4) * dt); c.snap = false;
      this._cp.lerp(c.pos, k); this._cl.lerp(c.look, k);
      cam.position.copy(this._cp);
      if (this.shake > 0.002) { cam.position.x += (Math.random() - 0.5) * this.shake; cam.position.y += (Math.random() - 0.5) * this.shake; this.shake *= Math.exp(-9 * dt); }
      cam.lookAt(this._cl);
      this.fov = damp(this.fov, c.fov || 50, 6, dt);
      if (Math.abs(cam.fov - this.fov) > 0.05) { cam.fov = this.fov; cam.updateProjectionMatrix(); }
      return;
    }
    this._cp.copy(cam.position); this._cl.copy(this.target);
    if (inp) {
      this.yaw -= inp.look.x; this.pitch = clamp(this.pitch + inp.look.y, this.fp ? -1.1 : -0.3, this.fp ? 1.1 : 1.25);
      if (inp.look.x || inp.look.y) this.quiet = 0; else this.quiet += dt;
      if (inp.zoom) this.dist = clamp(this.dist * (1 + inp.zoom * 0.0012), 0.9, 4.2);
    }
    if (this.fp) {
      player.cat.headWorld(this._h);
      const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), cp = Math.cos(this.pitch), sp = -Math.sin(this.pitch);
      cam.position.set(this._h.x + fx * 0.03, this._h.y + 0.03, this._h.z + fz * 0.03);
      cam.lookAt(cam.position.x + fx * cp, cam.position.y + sp, cam.position.z + fz * cp);
      player.lookYaw = clamp(angDiff(m.yaw, this.yaw + Math.PI), -1.2, 1.2); player.lookPitch = -this.pitch * 0.6;
      this.fov = damp(this.fov, 80, 8, dt);
    } else {
      // 動いていて、しばらく視点をさわっていなければ後ろに回りこむ
      if (player.moving && this.quiet > 1.3 && m.grounded) this.yaw = dampAngle(this.yaw, m.yaw + Math.PI, 1.5, dt);
      const ty = m.visY + 0.27;
      this.target.x = damp(this.target.x, m.pos.x, 18, dt); this.target.z = damp(this.target.z, m.pos.z, 18, dt);
      this.target.y = damp(this.target.y, ty, m.grounded ? 9 : 14, dt);
      const cp = Math.cos(this.pitch);
      const dx = Math.sin(this.yaw) * cp, dy = Math.sin(this.pitch), dz = Math.cos(this.yaw) * cp;
      const t = this.col.ray(this.target.x, this.target.y, this.target.z, dx, dy, dz, this.dist + 0.25) - 0.2, roof = this.col.roofRay(this.target.x, this.target.y, this.target.z, dx, dy, dz, this.dist + 0.2);
      const want = clamp(Math.min(t, roof), 0.32, this.dist);
      this.cur = want < this.cur ? damp(this.cur, want, 30, dt) : damp(this.cur, want, 3.5, dt);
      cam.position.set(this.target.x + dx * this.cur, Math.max(this.target.y + dy * this.cur, 0.06), this.target.z + dz * this.cur);
      cam.lookAt(this.target.x, this.target.y + 0.04, this.target.z);
      player.lookYaw = 0; player.lookPitch = 0;
      this.fov = damp(this.fov, 55, 8, dt);
    }
    if (Math.abs(cam.fov - this.fov) > 0.05) { cam.fov = this.fov; cam.updateProjectionMatrix(); }
  }
}
