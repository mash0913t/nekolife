// みにつける もの：おうかん・マント・はちまき・チャンピオンベルト・スカーフ・めがね。ねこの ほねに つけるので、どんな うごきにも ついてくる
import * as THREE from './three.js';
import { Batch, mat4, rgb } from './geom.js';
import { B } from './catshape.js';
import { catWings } from './wings.js';

export const CAPES = { red: ['あか', '#d8202c', '#8a0f1c'], blue: ['あお', '#2a5fe0', '#16307e'], purple: ['むらさき', '#8a34d8', '#471680'], green: ['みどり', '#1fa060', '#0e5834'], black: ['くろ', '#3a3644', '#1a1822'], star: ['ほしぞら', '#26306e', '#10153c'] };
const toon = (o) => new THREE.MeshToonMaterial(o);
let _star;
function starTex() {
  if (_star) return _star; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#26306e'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 60; i++) { const r = i % 7 === 0 ? 2.6 : 1.1; x.fillStyle = i % 3 ? '#ffffff' : '#ffe27a'; x.beginPath(); x.arc((i * 47.3) % 128, (i * 81.7) % 128, r, 0, 7); x.fill(); }
  _star = new THREE.CanvasTexture(c); _star.colorSpace = THREE.SRGBColorSpace; _star.wrapS = _star.wrapT = THREE.RepeatWrapping; return _star;
}

function crownMesh() {
  const b = new Batch(), G = rgb('#ffc820'), D = rgb('#e89a10'), cy = new THREE.CylinderGeometry(1, 0.94, 1, 20, 1, true), cone = new THREE.ConeGeometry(1, 1, 4), sp = new THREE.SphereGeometry(1, 10, 8);
  b.add(cy, mat4(0, 0.01, 0, 0, 0, 0, 0.036, 0.022, 0.036), { c: G }); b.add(new THREE.CylinderGeometry(0.92, 0.9, 1, 20, 1, true).scale(-1, 1, 1), mat4(0, 0.01, 0, 0, 0, 0, 0.036, 0.022, 0.036), { c: D });
  b.add(new THREE.TorusGeometry(1, 0.12, 8, 24), mat4(0, 0, 0, Math.PI / 2, 0, 0, 0.0352, 0.0352, 0.03), { c: D });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, x = Math.sin(a) * 0.035, z = Math.cos(a) * 0.035; b.add(cone, mat4(x, 0.032, z, 0, a + Math.PI / 4, 0, 0.0115, 0.026, 0.0115), { c: G }); b.add(sp, mat4(x, 0.047, z, 0, 0, 0, 0.0048), { c: rgb(['#ff3a5a', '#40b0ff', '#3ad07a'][i % 3]) }); }
  b.add(sp, mat4(0, 0.011, 0.0365, 0, 0, 0, 0.0075, 0.0085, 0.004), { c: rgb('#ff2f4a') });
  b.add(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat4(0, 0.004, 0, 0, 0, 0, 0.032, 0.022, 0.032), { c: rgb('#c01830') });
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.25, emissive: '#6a4200', emissiveIntensity: 0.3 }); const q = b.build(m); q.matrixAutoUpdate = true; return q;
}

// マント：せなかに そって たれる ぬの。くび → むね → せなか → おしり の ほねに なめらかに つける
function capeMesh(cat, color, lining, star) {
  const J = cat.J, f = J.fat, nu = 18, nv = 14, pos = [], idx = [], si = [], sw = [], col = [], uv = [], C0 = new THREE.Color(star ? '#ffffff' : color), CW = new THREE.Color('#fffdf6'), CB = new THREE.Color('#2a2428');
  const put = (u, v, off) => {
    const z = 0.128 - v * 0.34, a = u * (1.62 - 0.1 * v), fl = v * v, rx = 0.071 + 0.036 * f + 0.014 * fl + off, ry = 0.076 + 0.024 * f + off, cy = 0.196 - 0.006 * f;
    let x = Math.sin(a) * rx * (1 + 0.3 * fl), y = cy + Math.cos(a) * ry, zz = z;
    if (v < 0.2) { const k = 1 - v / 0.2; y += 0.03 * k * Math.cos(a * 0.8); x *= 1 - 0.12 * k; zz += 0.012 * k * Math.cos(a); }
    if (v > 0.8) { const k = (v - 0.8) / 0.2; y -= 0.055 * k * k * Math.max(0, Math.cos(a)); zz += 0.012 * k; } // しっぽの つけねから たれる
    y += Math.sin(u * 9) * 0.004 * v; pos.push(x, y, zz); uv.push(u * 1.2, v * 1.6);
    const ks = [[B.chest, 0.085], [B.spine, -0.005], [B.hips, -0.095]], z1 = Math.min(0.085, Math.max(-0.095, z)); let i = z1 > -0.005 ? 0 : 1; const t = (ks[i][1] - z1) / (ks[i][1] - ks[i + 1][1]); si.push(ks[i][0], ks[i + 1][0], 0, 0); sw.push(1 - t, t, 0, 0);
  };
  const side = (off, flip, fn) => { const b = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { put((i / nu) * 2 - 1, j / nv, off); const c = fn(i, j); col.push(c.r, c.g, c.b); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = b + j * (nu + 1) + i, q = p + nu + 1; if (flip) idx.push(p, p + 1, q, q, p + 1, q + 1); else idx.push(p, q, p + 1, p + 1, q, q + 1); } };
  const rim = (i, j) => i < 1 || i > nu - 1 || j > nv - 2 || j < 1, L = new THREE.Color(lining);
  side(0.0085, true, (i, j) => (rim(i, j) ? ((i * 7 + j * 5) % 6 === 0 ? CB : CW) : C0)); side(0.0035, false, () => L);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.SkinnedMesh(g, toon({ vertexColors: true, map: star ? starTex() : null, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; return m;
}

// kind：crown cape hachimaki belt scarf shades mask。かえり：けす ための もの
export function wear(cat, kind, o = {}) {
  if (kind === 'wings') return catWings(cat, o.color || 'white', 1.1);
  const made = [], head = cat.bones[B.head], hr = cat.rest[B.head], put = (bone, m, x, y, z) => { const r = cat.rest[bone]; m.position.set(x - r.x, y - r.y, z - r.z); cat.bones[bone].add(m); made.push(m); return m; };
  const J = cat.J;
  if (kind === 'crown') { const m = put(B.head, crownMesh(), 0, 0.387, 0.188); m.rotation.x = -0.14; m.scale.setScalar(1.12); }
  else if (kind === 'cape') {
    const c = CAPES[o.color] || CAPES.red, m = capeMesh(cat, c[1], c[2], o.color === 'star'); cat.group.add(m); m.bind(cat.skeleton, new THREE.Matrix4()); made.push(m);
    const k = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffc820', roughness: 0.3, metalness: 0.3, emissive: '#6a4200', emissiveIntensity: 0.35 })); k.scale.set(0.013, 0.013, 0.007); k.castShadow = true; put(B.neck, k, 0, 0.222, 0.19 + 0.016 * J.fat);
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.061 + 0.01 * J.fat - 0.004 * J.thin, 0.0052, 8, 28), toon({ color: '#ffc820' })); t.rotation.x = Math.PI / 2 - 0.72; put(B.neck, t, 0, 0.244, 0.146);
  } else if (kind === 'hachimaki') {
    const M = toon({ color: o.color || '#ffffff' }), t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 8, 30), M); t.scale.set(0.079, 0.07, 0.07); t.rotation.x = Math.PI / 2 - 0.34; t.castShadow = true; put(B.head, t, 0, 0.349, 0.196);
    for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.05, 0.004), M); q.rotation.set(0.7, 0, s * 0.45); put(B.head, q, s * 0.016, 0.322, 0.118); }
  } else if (kind === 'belt') {
    const b = new Batch(), G = rgb('#ffc820'), cy = new THREE.CylinderGeometry(1, 1, 1, 24), rx = 0.068 + 0.044 * J.fat - 0.012 * J.thin, ry = 0.071 + 0.03 * J.fat - 0.011 * J.thin;
    b.add(new THREE.CylinderGeometry(1, 1, 1, 28, 1, true), mat4(0, 0.19 - 0.014 * J.fat, -0.012, Math.PI / 2, 0, 0, rx + 0.004, 0.036, ry + 0.004), { c: rgb('#8a1c28') }); b.add(cy, mat4(0, 0.19 - 0.014 * J.fat + ry + 0.006, -0.012, 0, 0, 0, 0.034, 0.008, 0.03), { c: G }); b.add(cy, mat4(0, 0.19 - 0.014 * J.fat + ry + 0.011, -0.012, 0, 0, 0, 0.018, 0.006, 0.016), { c: rgb('#ff3a5a') });
    for (const s of [1, -1]) b.add(cy, mat4(s * (rx + 0.005) * 0.78, 0.19 + ry * 0.62, -0.012, 0, 0, -s * 0.9, 0.02, 0.007, 0.018), { c: G });
    const q = b.build(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.2 })); q.matrixAutoUpdate = true; put(B.spine, q, 0, 0, 0);
  } else if (kind === 'scarf') {
    const M = toon({ color: o.color || '#e0303a' }), t = new THREE.Mesh(new THREE.TorusGeometry(0.058 + 0.01 * J.fat, 0.0135, 10, 28), M); t.rotation.x = Math.PI / 2 - 0.72; t.castShadow = true; put(B.neck, t, 0, 0.244, 0.146);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.07, 0.008), M); e.rotation.set(-0.5, 0, 0.25); e.castShadow = true; put(B.neck, e, 0.03, 0.19, 0.186);
  } else if (kind === 'shades') {
    const M = new THREE.MeshStandardMaterial({ color: '#15151c', roughness: 0.2, metalness: 0.3 });
    for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.024, 0.005), M); q.rotation.y = s * 0.42; put(B.head, q, s * 0.033, 0.323, 0.272); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.006, 0.005), M); put(B.head, br, 0, 0.329, 0.28);
  } else if (kind === 'mask') {
    const t = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), toon({ color: o.color || '#3a3470' })); t.scale.set(0.0885, 0.083, 0.0805); t.rotation.x = -0.42; t.castShadow = true; put(B.head, t, 0, 0.324, 0.197); // ずきん
  }
  void hr; void head;
  return { cat, kind, color: o.color, dispose() { for (const m of made) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } } };
}
