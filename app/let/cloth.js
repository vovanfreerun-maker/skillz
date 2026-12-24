// Látka, kterou strhne vítr. Fyzika se spočítá jednou při načítání a scroll pak jen přehrává uložené snímky tam i zpět.
export const CLOTH_ASPECT = 1024 / 1536;

export async function simulateCloth(nx, ny, frames = 64) {
  const N = nx * ny, H = CLOTH_ASPECT, pos = new Float32Array(N * 3), prev = new Float32Array(N * 3), acc = new Float32Array(N * 3), nor = new Float32Array(N * 3);
  const id = (i, j) => j * nx + i;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = id(i, j) * 3; pos[k] = i / (nx - 1) - .5; pos[k + 1] = H * (.5 - j / (ny - 1)); }
  prev.set(pos);
  const links = []; const link = (a, b, s) => { const dx = pos[a * 3] - pos[b * 3], dy = pos[a * 3 + 1] - pos[b * 3 + 1]; links.push([a, b, Math.hypot(dx, dy), s]); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (i + 1 < nx) link(id(i, j), id(i + 1, j), 1); if (j + 1 < ny) link(id(i, j), id(i, j + 1), 1);
    if (i + 1 < nx && j + 1 < ny) { link(id(i, j), id(i + 1, j + 1), .6); link(id(i + 1, j), id(i, j + 1), .6); }
    if (i + 2 < nx) link(id(i, j), id(i + 2, j), .22); if (j + 2 < ny) link(id(i, j), id(i, j + 2), .22);
  }
  const out = [Float32Array.from(pos)], STEPS = 2, dt = 1 / 60;
  // okraj drží, dokud ho vítr neutrhne: zdola zleva nahoru doprava
  const hold = (i, j) => { const u = i / (nx - 1), v = j / (ny - 1); if (j === 0) return .5 + u * .42; if (i === nx - 1) return .92 - v * .45; if (i === 0) return .34 * (1 - v) + .1; if (j === ny - 1) return .08 + u * .26; return 0; };
  const pin = new Float32Array(N); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pin[id(i, j)] = hold(i, j);
  let t = 0;
  for (let f = 1; f < frames; f++) {
    for (let s = 0; s < STEPS; s++) {
      t += dt; const gust = Math.min(1, t / .3);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { // normály
        const a = id(Math.max(i - 1, 0), j) * 3, b = id(Math.min(i + 1, nx - 1), j) * 3, c = id(i, Math.min(j + 1, ny - 1)) * 3, d = id(i, Math.max(j - 1, 0)) * 3, k = id(i, j) * 3;
        const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[d] - pos[c], vy = pos[d + 1] - pos[c + 1], vz = pos[d + 2] - pos[c + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; nor[k] = x / l; nor[k + 1] = y / l; nor[k + 2] = z / l;
      }
      for (let n = 0; n < N; n++) {
        const k = n * 3, x = pos[k], y = pos[k + 1], z = pos[k + 2];
        const w1 = Math.sin(x * 7 - t * 11 + y * 4), w2 = Math.sin(y * 11 + t * 9 - x * 3), w3 = Math.sin(x * 15 + y * 9 - t * 17);
        const wx = (2.6 + 1.1 * w2) * gust, wy = (1.25 + .8 * w1) * gust, wz = (1.5 + 2.1 * w1 + 1.1 * w3) * gust;
        const vx = (x - prev[k]) / dt, vy = (y - prev[k + 1]) / dt, vz = (z - prev[k + 2]) / dt, rx = wx - vx, ry = wy - vy, rz = wz - vz;
        const press = 5.2 * (rx * nor[k] + ry * nor[k + 1] + rz * nor[k + 2]);
        acc[k] = press * nor[k] + rx * 1.9; acc[k + 1] = press * nor[k + 1] + ry * 1.9 - .9; acc[k + 2] = press * nor[k + 2] + rz * .5;
      }
      for (let n = 0; n < N; n++) { if (pin[n] > t) continue; const k = n * 3; for (let q = 0; q < 3; q++) { const c = pos[k + q]; pos[k + q] = c + (c - prev[k + q]) * .992 + acc[k + q] * dt * dt; prev[k + q] = c; } }
      for (let it = 0; it < 10; it++) for (const [a, b, rest, st] of links) {
        const A = a * 3, B = b * 3, dx = pos[B] - pos[A], dy = pos[B + 1] - pos[A + 1], dz = pos[B + 2] - pos[A + 2], l = Math.hypot(dx, dy, dz) || 1e-6, pa = pin[a] > t ? 0 : 1, pb = pin[b] > t ? 0 : 1; if (!(pa + pb)) continue;
        const m = ((l - rest) / l) * st / (pa + pb); pos[A] += dx * m * pa; pos[A + 1] += dy * m * pa; pos[A + 2] += dz * m * pa; pos[B] -= dx * m * pb; pos[B + 1] -= dy * m * pb; pos[B + 2] -= dz * m * pb;
      }
    }
    out.push(Float32Array.from(pos)); if (f % 6 === 0) await new Promise((r) => setTimeout(r));
  }
  return out;
}
