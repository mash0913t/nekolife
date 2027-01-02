// ちず：まちの 3Dモデルを まうえから うつして、ばしょの なまえ・じぶん・ともだちを かさねる
import * as THREE from './three.js';
import { CAST } from './npc.js';
import { CITY, ISLAND, ARENA, SNOW, CLOUD, ORIGIN, areaAt } from './areas.js';

const $ = (id) => document.getElementById(id);
const FONT = '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
// エリアごとの はんい（せかいの ざひょう）と、えの こまかさ（1mあたりの ドット）
const AREAS = {
  town: { name: 'ねこのまち', x0: -116, z0: -130, x1: 116, z1: 114, ppm: 6 },
  city: { name: 'ひかりまち', x0: CITY.x - 44, z0: CITY.z - 50, x1: CITY.x + 101, z1: CITY.z + 48, ppm: 9 },
  island: { name: 'ねこじま', x0: ISLAND.x - 52, z0: ISLAND.z - 42, x1: ISLAND.x + 52, z1: ISLAND.z + 54, ppm: 10 },
  arena: { name: 'ぶとうじま', x0: ARENA.x - 54, z0: ARENA.z - 46, x1: ARENA.x + 54, z1: ARENA.z + 52, ppm: 10 },
  snow: { name: 'ゆきやま', x0: SNOW.x - 58, z0: SNOW.z - 72, x1: SNOW.x + 58, z1: SNOW.z + 50, ppm: 9 },
  cloud: { name: 'くもの くに', x0: CLOUD.x - 62, z0: CLOUD.z - 62, x1: CLOUD.x + 62, z1: CLOUD.z + 62, ppm: 9 },
};
// ひろすぎて まんなかに かくと わかりにくい ばしょは、だす いちを きめておく（null は かかない）
const AT = { y_yama: [36, -106], r_higashi: [98, -66], r_kawa: [76, -44], r_dote: [65, 32], w_oka: [-80, -36], rail: null, street: [0, 0], north: [30, -37], south: [-4, 30], i_all: null, c2_east: null };
const areaOf = areaAt, SEEN = { city: 'cityIn', island: 'islandIn', arena: 'arenaIn', snow: 'snowIn', cloud: 'cloudIn' };

export class MapView {
  constructor(g) {
    this.g = g; this.shots = {}; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 300); this.cam.up.set(0, 0, -1);
    this.cv = $('map-cv'); this.area = 'town'; this.cx = this.cz = 0; this.z = 3; this.ptr = new Map(); this.on = false;
    const cv = this.cv, ptr = this.ptr;
    cv.addEventListener('pointerdown', (e) => { try { cv.setPointerCapture(e.pointerId); } catch (_) { /* なし */ } ptr.set(e.pointerId, [e.clientX, e.clientY]); });
    cv.addEventListener('pointermove', (e) => {
      const p = ptr.get(e.pointerId); if (!p) return;
      const o = [...ptr.entries()].find(([k]) => k !== e.pointerId), nx = e.clientX, ny = e.clientY;
      if (o) { // つまんで ひろげる
        const q = o[1], r = cv.getBoundingClientRect(), d0 = Math.hypot(p[0] - q[0], p[1] - q[1]), d1 = Math.hypot(nx - q[0], ny - q[1]);
        this.cx -= (nx - p[0]) / 2 / this.z; this.cz -= (ny - p[1]) / 2 / this.z;
        if (d0 > 8) this.zoom(d1 / d0, (nx + q[0]) / 2 - r.left, (ny + q[1]) / 2 - r.top);
      } else { this.cx -= (nx - p[0]) / this.z; this.cz -= (ny - p[1]) / this.z; }
      p[0] = nx; p[1] = ny; this.dirty = true;
    });
    const up = (e) => ptr.delete(e.pointerId); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); this.zoom(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    const bt = (id, fn) => $(id).addEventListener('click', (e) => { e.currentTarget.blur(); fn(); });
    bt('map-in', () => this.zoom(1.5)); bt('map-out', () => this.zoom(1 / 1.5)); bt('map-me', () => { this.show(areaOf(g.player.pos.x, g.player.pos.z), true); g.audio.ui('move'); }); bt('map-close', () => g.ui.closeMenu());
  }

  // ---- ひらく・とじる ----
  open() {
    this.on = true; this.z = 0; $('map').hidden = false; this.show(areaOf(this.g.player.pos.x, this.g.player.pos.z), true);
    this.g.ui.openOver(this);
  }
  close() { this.on = false; this.ptr.clear(); $('map').hidden = true; }
  get ready() { return this.on && !!this.shots[this.area]; }
  input(b) {
    if (b.navX || b.navY) { this.cx += (b.navX || 0) * 70 / this.z; this.cz += (b.navY || 0) * 70 / this.z; this.dirty = true; }
    if (b.jumpHit) this.zoom(1.5);
    if (b.meow) this.zoom(1 / 1.5);
  }
  fit() { const A = AREAS[this.area]; this.zMin = Math.min(((this.cv.clientWidth || innerWidth) - 20) / (A.x1 - A.x0), ((this.cv.clientHeight || innerHeight) - 20) / (A.z1 - A.z0)); }
  show(area, me) {
    const p = this.g.player.pos, A = AREAS[area]; this.area = area; this.hold = 2; this.dirty = true; this.fit();
    if (me && areaOf(p.x, p.z) === area) { this.cx = p.x; this.cz = p.z; this.z = Math.max(this.z, this.zMin, 3.6); } else { this.cx = (A.x0 + A.x1) / 2; this.cz = (A.z0 + A.z1) / 2; this.z = this.zMin; }
    const f = this.g.state.flags, here = areaOf(p.x, p.z), box = $('map-tabs'); box.textContent = '';
    for (const k in AREAS) {
      if (k !== here && SEEN[k] && !f[SEEN[k]]) continue;
      const b = document.createElement('button'); b.type = 'button'; b.textContent = AREAS[k].name; b.classList.toggle('sel', k === area);
      b.addEventListener('click', () => { this.g.audio.ui('move'); this.show(k, true); }); box.appendChild(b);
    }
  }
  zoom(f, sx, sy) {
    const W = this.cv.clientWidth, H = this.cv.clientHeight; if (sx === undefined) { sx = W / 2; sy = H / 2; }
    const z = Math.min(14, Math.max(this.zMin, this.z * f)), wx = this.cx + (sx - W / 2) / this.z, wz = this.cz + (sy - H / 2) / this.z;
    this.cx = wx - (sx - W / 2) / z; this.cz = wz - (sy - H / 2) / z; this.z = z; this.dirty = true;
  }

  // ---- まうえから うつす（エリアごとに 1かいだけ） ----
  shoot(area) {
    const g = this.g, R = g.renderer, S = g.scene, T = g.town, env = g.env, L = g.live, A = AREAS[area], ppm = A.ppm;
    T.need(area); const grp = area === 'town' ? T.group : T[area].group, ox = ORIGIN[area].x;
    const out = document.createElement('canvas'); out.width = Math.round((A.x1 - A.x0) * ppm); out.height = Math.round((A.z1 - A.z0) * ppm);
    const ctx = out.getContext('2d'), pr = R.getPixelRatio(), el = R.domElement, css = Math.floor(Math.min(el.width, el.height) / pr), px = Math.floor(css * pr), m = px / ppm;
    // まちと うみと ひかり だけに する
    const vis = S.children.map((o) => [o, o.visible]), keep = new Set(area === 'cloud' ? [grp] : [grp, L.land]);
    // うみは ひかりの てりかえしが ないように、ひらたい いろで ぬる
    const sea = new THREE.Mesh(L.sea.geometry, new THREE.MeshBasicMaterial({ color: '#1fb2f2', fog: false, toneMapped: false })); sea.scale.copy(L.sea.scale); sea.rotation.copy(L.sea.rotation); sea.position.copy(L.sea.position); sea.position.x = ox;
    if (area === 'cloud') { sea.geometry = new THREE.PlaneGeometry(600, 600); sea.scale.setScalar(1); sea.rotation.set(-Math.PI / 2, 0, 0); sea.position.set(ox, -40, ORIGIN.cloud.z); sea.material.color.set('#7cc8f6'); }
    for (const o of S.children) if (!o.isLight) o.visible = keep.has(o);
    S.add(sea);
    const lx = L.land.position.x, sc = env.sun.shadow.camera, old = [sc.left, sc.right, sc.top, sc.bottom], ind = env.indoor, wet = env.wet, tm = env.time;
    L.land.position.x = ox; env.indoor = 0; env.wet = 0;
    const r = Math.max(40, m * 0.75); sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.updateProjectionMatrix();
    const cam = this.cam; cam.left = cam.bottom = -m / 2; cam.right = cam.top = m / 2; cam.updateProjectionMatrix();
    R.setViewport(0, 0, css, css);
    try {
      for (let z = A.z0; z < A.z1; z += m) for (let x = A.x0; x < A.x1; x += m) {
        cam.position.set(x + m / 2, 150, z + m / 2); cam.lookAt(x + m / 2, 0, z + m / 2);
        env.update(10.5, { x: x + m / 2, y: 0, z: z + m / 2 }, 0); S.fog.near = 5000; S.fog.far = 9000;
        R.render(S, cam);
        ctx.drawImage(el, 0, el.height - px, px, px, Math.round((x - A.x0) * ppm), Math.round((z - A.z0) * ppm), px, px);
      }
    } finally {
      for (const [o, v] of vis) o.visible = v;
      S.remove(sea); sea.material.dispose(); L.land.position.x = lx; [sc.left, sc.right, sc.top, sc.bottom] = old; sc.updateProjectionMatrix();
      env.indoor = ind; env.wet = wet; env.time = tm; g.resize(); env.update(g.state.clock, g.player.pos, 0);
    }
    this.shots[area] = { cv: out, labels: this.labels(area) };
  }
  labels(area) {
    const L = [];
    for (const q of this.g.town.zones) {
      const cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2; if (areaOf(cx, cz) !== area || AT[q.id] === null) continue;
      const at = AT[q.id] || [cx, cz], small = q.y0 !== undefined;
      if (L.some((l) => l.name === q.name && Math.hypot(l.x - at[0], l.z - at[1]) < 50)) continue; // おなじ なまえが ちかくに あれば ひとつだけ
      L.push({ name: q.name, x: at[0], z: at[1], small, w: (small ? 0 : 1e5) + (q.x1 - q.x0) * (q.z1 - q.z0) });
    }
    return L.sort((a, b) => b.w - a.w);
  }

  // ---- かく（まいフレーム よばれる） ----
  draw(dt) {
    const g = this.g, cv = this.cv, c = cv.getContext('2d'), A = AREAS[this.area], W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); this.fit(); this.z = Math.max(this.z, this.zMin); this.dirty = true; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!this.shots[this.area]) { // さきに ことばを だしてから うつす
      c.fillStyle = '#2f93e0'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = `700 17px ${FONT}`; c.textAlign = 'center'; c.fillText('ちずを ひろげています…', W / 2, H / 2);
      if (--this.hold <= 0) { this.shoot(this.area); this.dirty = true; }
      return;
    }
    this.tick = (this.tick || 0) + dt; if (!this.dirty && this.tick < 0.5) return; this.dirty = false; this.tick = 0;
    const st = g.state, s = this.shots[this.area], z = this.z;
    const lim = (v, a, b, half) => (b - a <= half * 2 ? (a + b) / 2 : Math.min(b - half, Math.max(a + half, v)));
    this.cx = lim(this.cx, A.x0, A.x1, (W / 2 - 10) / z); this.cz = lim(this.cz, A.z0, A.z1, (H / 2 - 76) / z);
    const X = (x) => (x - this.cx) * z + W / 2, Y = (v) => (v - this.cz) * z + H / 2;
    c.fillStyle = '#2f93e0'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; c.fillRect(X(A.x0) - 5, Y(A.z0) - 5, (A.x1 - A.x0) * z + 10, (A.z1 - A.z0) * z + 10);
    c.imageSmoothingQuality = 'high'; c.drawImage(s.cv, X(A.x0), Y(A.z0), (A.x1 - A.x0) * z, (A.z1 - A.z0) * z);
    // なまえは かさならない ように、ひろい ばしょから じゅんに だす（ひろげると ふえる）
    const used = [], marks = [], free = (x, y, w, h, soft) => { if (x < -w || x > W || y < -h || y > H) return false; for (const u of used) if (x < u[0] + u[2] && x + w > u[0] && y < u[1] + u[3] && y + h > u[1]) return false; if (!soft) for (const u of marks) if (x < u[0] + 8 && x + w > u[0] - 8 && y < u[1] + 8 && y + h > u[1] - 8) return false; used.push([x, y, w, h]); return true; };
    // しるし（ほし・ねこ）を よけて、すこし うえか したに ずらす
    const put = (x, y, w, h) => { for (const d of [0, -14, 14, -24, 24, -34, 34]) if (free(x - w / 2, y + d - h / 2, w, h)) return y + d; return free(x - w / 2, y - h / 2, w, h, true) ? y : null; };
    const text = (t, x, y, col) => { c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const pl = g.player, me = areaOf(pl.pos.x, pl.pos.z) === this.area; if (me) used.push([X(pl.pos.x) - 15, Y(pl.pos.z) - 15, 30, 30]);
    const big = W > 760 ? 15 : 13;
    const [spots, got] = this.area === 'city' ? [g.town.city.spots, st.cspots] : this.area === 'island' ? [g.town.island.spots, st.ispots || {}] : this.area === 'town' ? [g.town.spots, st.spots] : [g.town[this.area].spots, st.xspots || {}];
    const stars = spots.filter((q) => got[q.id]), cats = Object.keys(g.npcs.cats).filter((id) => { const k = g.npcs.cats[id]; return k.active && CAST[id] && (st.rel[id] !== undefined || st.daily['t_' + id]) && areaOf(k.pos.x, k.pos.z) === this.area; });
    for (const q of stars) marks.push([X(q.x), Y(q.z)]); for (const id of cats) marks.push([X(g.npcs.cats[id].pos.x), Y(g.npcs.cats[id].pos.z)]);
    for (const q of s.labels) {
      if (q.small && z < 5) continue;
      const size = q.small ? big - 2 : big; c.font = `900 ${size}px ${FONT}`;
      const w = c.measureText(q.name).width + 8, px = X(q.x), py = Y(q.z); if (px < 0 || px > W || py < 0 || py > H) continue;
      const x = Math.min(W - w / 2 - 2, Math.max(w / 2 + 2, px)), y = put(x, py, w, size * 1.3); if (y !== null) text(q.name, x, y, q.small ? '#7a3c00' : '#20325e');
    }
    // みつけた おきにいりの ばしょ
    for (const q of stars) {
      const x = X(q.x), y = Y(q.z); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      c.closePath(); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#8a5a00'; c.stroke(); c.fillStyle = '#ffd02e'; c.fill();
    }
    // あったことの ある ねこ
    for (const id of cats) {
      const k = g.npcs.cats[id];
      const x = X(k.pos.x), y = Y(k.pos.z); c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ff5f96'; c.fill();
      if (z >= 3) { c.font = `900 ${big - 2}px ${FONT}`; const n = CAST[id].name, w = c.measureText(n).width + 6; const o = free(x - w / 2, y + 9, w, 13) ? 15 : free(x - w / 2, y - 22, w, 13) ? -15 : 0; if (o) text(n, x, y + o, '#d8266a'); }
    }
    // じぶん（むいている ほうを さす）
    if (me) {
      c.save(); c.translate(X(pl.pos.x), Y(pl.pos.z)); c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fillStyle = 'rgba(255,74,90,0.25)'; c.fill();
      c.rotate(Math.PI - pl.m.yaw); c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 9); c.lineTo(0, 4); c.lineTo(-9, 9); c.closePath(); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ff2f45'; c.fill(); c.restore();
    }
  }
}
