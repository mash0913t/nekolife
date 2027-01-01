// 距離の式（だ円体・カプセル）をなめらかにつないで、1枚の肌のメッシュにする。
// 依存なし。猫の体づくりに使う。

export function ell(c, r, bone, k) {
  const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2];
  const rmin = Math.min(rx, ry, rz);
  return {
    bone, k,
    min: [cx - rx, cy - ry, cz - rz], max: [cx + rx, cy + ry, cz + rz],
    dist(x, y, z) {
      const px = x - cx, py = y - cy, pz = z - cz;
      const k0 = Math.hypot(px / rx, py / ry, pz / rz);
      if (k0 < 1e-6) return -rmin;
      const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
      return (k0 * (k0 - 1)) / k1;
    },
  };
}

export function cap(a, b, ra, rb, bone, k) {
  const ax = a[0], ay = a[1], az = a[2];
  const dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az;
  const len2 = dx * dx + dy * dy + dz * dz || 1e-9;
  const rm = Math.max(ra, rb);
  return {
    bone, k,
    min: [Math.min(ax, b[0]) - rm, Math.min(ay, b[1]) - rm, Math.min(az, b[2]) - rm],
    max: [Math.max(ax, b[0]) + rm, Math.max(ay, b[1]) + rm, Math.max(az, b[2]) + rm],
    dist(x, y, z) {
      let t = ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = ax + dx * t - x, qy = ay + dy * t - y, qz = az + dz * t - z;
      return Math.hypot(qx, qy, qz) - (ra + (rb - ra) * t);
    },
  };
}

function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

// prims: 上の ell / cap の配列。 opt: { cell, k, sigma, bones }
export function buildSurface(prims, opt = {}) {
  const h = opt.cell || 0.004;
  const kDef = opt.k || 0.014;
  const sigma = opt.sigma || 0.01;
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const p of prims) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p.min[a]); mx[a] = Math.max(mx[a], p.max[a]); }
  const pad = kDef + h * 3;
  for (let a = 0; a < 3; a++) { mn[a] -= pad; mx[a] += pad; }
  const nx = Math.ceil((mx[0] - mn[0]) / h) + 1, ny = Math.ceil((mx[1] - mn[1]) / h) + 1, nz = Math.ceil((mx[2] - mn[2]) / h) + 1;
  const F = new Float32Array(nx * ny * nz).fill(1e3);
  const sx = 1, sy = nx, sz = nx * ny;

  for (const p of prims) {
    const kk = p.k || kDef, m = kk + h * 2;
    const i0 = Math.max(0, Math.floor((p.min[0] - m - mn[0]) / h)), i1 = Math.min(nx - 1, Math.ceil((p.max[0] + m - mn[0]) / h));
    const j0 = Math.max(0, Math.floor((p.min[1] - m - mn[1]) / h)), j1 = Math.min(ny - 1, Math.ceil((p.max[1] + m - mn[1]) / h));
    const k0 = Math.max(0, Math.floor((p.min[2] - m - mn[2]) / h)), k1 = Math.min(nz - 1, Math.ceil((p.max[2] + m - mn[2]) / h));
    for (let k = k0; k <= k1; k++) {
      const z = mn[2] + k * h;
      for (let j = j0; j <= j1; j++) {
        const y = mn[1] + j * h;
        let idx = i0 + j * sy + k * sz;
        for (let i = i0; i <= i1; i++, idx++) {
          const d = p.dist(mn[0] + i * h, y, z);
          const f = F[idx];
          F[idx] = f > 100 ? d : smin(f, d, kk);
        }
      }
    }
  }

  // surface nets
  const cellV = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const cx = nx - 1, cxy = (nx - 1) * (ny - 1);
  const pos = [];
  const corner = new Float32Array(8);
  const EDGES = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const b = i + j * sy + k * sz;
    let mask = 0;
    for (let c = 0; c < 8; c++) {
      const v = F[b + (c & 1) * sx + ((c >> 1) & 1) * sy + ((c >> 2) & 1) * sz];
      corner[c] = v;
      if (v < 0) mask |= 1 << c;
    }
    if (mask === 0 || mask === 255) continue;
    let px = 0, py = 0, pz = 0, n = 0;
    for (let e = 0; e < 24; e += 2) {
      const a = EDGES[e], c2 = EDGES[e + 1];
      const fa = corner[a], fb = corner[c2];
      if ((fa < 0) === (fb < 0)) continue;
      const t = fa / (fa - fb);
      px += (a & 1) + ((c2 & 1) - (a & 1)) * t;
      py += ((a >> 1) & 1) + (((c2 >> 1) & 1) - ((a >> 1) & 1)) * t;
      pz += ((a >> 2) & 1) + (((c2 >> 2) & 1) - ((a >> 2) & 1)) * t;
      n++;
    }
    cellV[i + j * cx + k * cxy] = pos.length / 3;
    pos.push(mn[0] + (i + px / n) * h, mn[1] + (j + py / n) * h, mn[2] + (k + pz / n) * h);
  }

  const idx = [];
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d);
  };
  const cv = (i, j, k) => cellV[i + j * cx + k * cxy];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const b = i + j * sy + k * sz;
    const f0 = F[b] < 0;
    if (f0 !== (F[b + sx] < 0)) quad(cv(i, j - 1, k - 1), cv(i, j, k - 1), cv(i, j, k), cv(i, j - 1, k), !f0);
    if (f0 !== (F[b + sy] < 0)) quad(cv(i - 1, j, k - 1), cv(i - 1, j, k), cv(i, j, k), cv(i, j, k - 1), !f0);
    if (f0 !== (F[b + sz] < 0)) quad(cv(i - 1, j - 1, k), cv(i, j - 1, k), cv(i, j, k), cv(i - 1, j, k), !f0);
  }

  const nv = pos.length / 3;
  const positions = new Float32Array(pos);
  const normals = new Float32Array(nv * 3);
  const sample = (x, y, z) => {
    const gx = (x - mn[0]) / h, gy = (y - mn[1]) / h, gz = (z - mn[2]) / h;
    const i = Math.max(0, Math.min(nx - 2, Math.floor(gx))), j = Math.max(0, Math.min(ny - 2, Math.floor(gy))), k = Math.max(0, Math.min(nz - 2, Math.floor(gz)));
    const fx = gx - i, fy = gy - j, fz = gz - k;
    const b = i + j * sy + k * sz;
    const c = (o) => Math.min(F[b + o], 0.05);
    const x00 = c(0) + (c(sx) - c(0)) * fx, x10 = c(sy) + (c(sy + sx) - c(sy)) * fx;
    const x01 = c(sz) + (c(sz + sx) - c(sz)) * fx, x11 = c(sz + sy) + (c(sz + sy + sx) - c(sz + sy)) * fx;
    const y0 = x00 + (x10 - x00) * fy, y1 = x01 + (x11 - x01) * fy;
    return y0 + (y1 - y0) * fz;
  };
  for (let v = 0; v < nv; v++) {
    const x = positions[v * 3], y = positions[v * 3 + 1], z = positions[v * 3 + 2];
    let gx = sample(x + h, y, z) - sample(x - h, y, z);
    let gy = sample(x, y + h, z) - sample(x, y - h, z);
    let gz = sample(x, y, z + h) - sample(x, y, z - h);
    const l = Math.hypot(gx, gy, gz) || 1;
    normals[v * 3] = gx / l; normals[v * 3 + 1] = gy / l; normals[v * 3 + 2] = gz / l;
  }

  // 骨ごとの重み（近い部品ほど強く）
  const skinIndex = new Uint16Array(nv * 4), skinWeight = new Float32Array(nv * 4);
  const nb = opt.bones || 1 + Math.max(...prims.map((p) => p.bone));
  const w = new Float32Array(nb);
  for (let v = 0; v < nv; v++) {
    const x = positions[v * 3], y = positions[v * 3 + 1], z = positions[v * 3 + 2];
    w.fill(0);
    for (const p of prims) {
      const m = 0.05;
      if (x < p.min[0] - m || x > p.max[0] + m || y < p.min[1] - m || y > p.max[1] + m || z < p.min[2] - m || z > p.max[2] + m) continue;
      const d = p.dist(x, y, z);
      const ww = Math.exp(-Math.max(d, 0) / sigma) * (p.w || 1);
      if (ww > w[p.bone]) w[p.bone] = ww;
    }
    let tot = 0;
    for (let s = 0; s < 4; s++) {
      let bi = 0, bw = -1;
      for (let b = 0; b < nb; b++) if (w[b] > bw) { bw = w[b]; bi = b; }
      if (bw <= 0.02 && s > 0) { skinIndex[v * 4 + s] = skinIndex[v * 4]; skinWeight[v * 4 + s] = 0; continue; }
      skinIndex[v * 4 + s] = bi; skinWeight[v * 4 + s] = bw; tot += bw; w[bi] = -1;
    }
    for (let s = 0; s < 4; s++) skinWeight[v * 4 + s] /= tot || 1;
  }

  return { positions, normals, indices: new Uint32Array(idx), skinIndex, skinWeight, count: nv };
}
