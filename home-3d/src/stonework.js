import * as THREE from 'three';
import { CX, CY } from './builder.js';

// Rough stones of mixed sizes with rounded corners, as the elevations draw the porch.
const WIDE = 0.222, TALL = 0.133, JOINT = 0.036; // the grid that stones are laid on, and the mortar between them, in feet
// Stones as [columns, rows, how often]: long ones, large blocks, flat ones and small fillers.
const SIZES = [[10, 3, 2], [9, 4, 3], [8, 3, 4], [7, 4, 4], [6, 4, 5], [6, 3, 6], [5, 3, 4], [5, 2, 4], [4, 2, 4], [4, 3, 4], [3, 5, 4], [3, 3, 2], [3, 2, 2], [2, 3, 1], [2, 2, 1.5], [3, 1, 1.5], [1, 2, 0.4]];
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Fills a grid with stones, from the bottom up. With `loop` they carry on past the last column into the first. They go around the columns in `corners` rather than end there, and span at most `most` columns.
export function mosaic(cols, rows, rnd, loop = false, corners = [], most = 10) {
  const used = new Uint8Array(cols * rows), list = [], start = (r) => { // the left end of a gap, or anywhere but a corner in an empty row, so joints do not line up all the way up
    for (let i = 0; i < cols; i++) if (used[r * cols + ((i || cols) - 1)] && !used[r * cols + i]) return i;
    let c = Math.floor(rnd() * cols); while (turn.has(c)) c = (c + 1) % cols; return c;
  }, turn = new Set(corners);
  for (let r = 0; r < rows; r++) for (let i = 0, first = loop ? start(r) : 0; i < cols; i++) {
    const c = (i + first) % cols; if (used[r * cols + c]) continue;
    let run = 1; while (run < 12 && (loop || c + run < cols) && !used[r * cols + ((c + run) % cols)]) run++;
    const fits = SIZES.filter(([w, h]) => w <= Math.min(run, most) && r + h <= rows), good = fits.filter(([w]) => run - w !== 1 && (w > 1 || run === 1) && !turn.has((c + w) % cols)), from = good.length ? good : fits.length ? fits : [[1, 1, 1]];
    let k = rnd() * from.reduce((n, s) => n + s[2], 0); const [w, h] = from.find((s) => (k -= s[2]) <= 0) ?? from[0];
    for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) used[(r + a) * cols + ((c + b) % cols)] = 1;
    list.push([c, r, w, h]);
  }
  return list;
}

const RINGS = [0, 0.022, 0.06], RAISED = [-0.2, 0.68, 1], TURN = 0.05; // each stone's edge: how far in, and how much of its full depth
// Stones on the sides of a box, set in mortar. Those at the corners wrap around them. With `open` the side toward the house is left bare.
export function stonework(B, group, x1, x2, y1, y2, z1, z2, open = false) {
  const deep = 0.045, rnd = seeded(Math.round(x1 * 971 + y2 * 389 + z1 * 57)), a1 = x1 + deep, a2 = x2 - deep, b1 = y1 + (open ? 0 : deep), b2 = y2 - deep;
  B.box(group, 'ashlarJoint', a1, a2, b1, b2, z1, z2);
  const spots = open ? [[a1, b1], [a1, b2], [a2, b2], [a2, b1]] : [[a1, b2], [a2, b2], [a2, b1], [a1, b1], [a1, b2]];
  const sides = []; let cols = 0, long = 0;
  for (let i = 1; i < spots.length; i++) {
    const [p, q] = [spots[i - 1], spots[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.round(l / WIDE)), dx = (q[0] - p[0]) / l, dy = (q[1] - p[1]) / l;
    sides.push({ p, l, n, dx, dy, col: cols, u: long }); cols += n; long += l;
  }
  const rows = Math.max(2, Math.round((z2 - z1) / TALL)), tall = (z2 - z1) / rows, turns = sides.map((s) => s.u).slice(open ? 1 : 0); if (!open) turns.push(long, ...turns.map((u) => u + long));
  const along = (c) => { const past = Math.floor(c / cols) * (c >= cols && !open), k = c - past * cols, s = sides.findLast((s) => k >= s.col); return past * long + s.u + ((k - s.col) * s.l) / s.n; };
  // A point `out` from the mortar. On a corner it is pulled in a little, which rounds the stone.
  const at = (u, out) => {
    const k = open ? Math.min(long, Math.max(0, u)) : ((u % long) + long) % long, i = sides.findLastIndex((s) => k >= s.u - 1e-6), s = sides[i], t = k - s.u, x = s.p[0] + s.dx * t, y = s.p[1] + s.dy * t;
    const before = sides[i - 1] ?? (open ? null : sides.at(-1)); if (t > 1e-6 || !before) return [x - s.dy * out, y + s.dx * out];
    return [x - (s.dy + before.dy) * out * 0.74, y + (s.dx + before.dx) * out * 0.74];
  };
  const wave = [1.9, 0.85].map((l) => [(Math.max(1, Math.round(long / l)) * 2 * Math.PI) / long, rnd() * 7, rnd() * 7]), sway = (u, v, k) => wave.reduce((sum, [f, a, b], i) => sum + Math.sin(f * u + (k ? b : a) + v * (3.1 + 2.3 * i)) * (i ? 0.006 : 0.01), 0);
  for (const [c, r, w, h] of mosaic(cols, rows, rnd, !open, sides.map((s) => s.col), open ? 10 : 6)) {
    const u1 = along(c), u2 = along(c + w), v1 = z1 + r * tall, v2 = v1 + h * tall, high = v2 - v1 - JOINT, wide = u2 - u1 - JOINT, small = Math.min(1, high / 0.14, wide / 0.14), ring = RINGS.map((d) => d * small);
    const round = [0, 1, 2, 3].map(() => Math.min(0.085, high * 0.42, wide * 0.42) * (0.45 + rnd() * 0.55)), bow = [0, 1, 2, 3].map(() => rnd() * 0.016 * small), out = deep * (0.8 + rnd() * 0.55), low = 0.012 * small;
    const inner = [], n = Math.max(1, Math.round(wide / 0.3)); for (let i = 1; i < n; i++) inner.push(u1 + ((u2 - u1) * i) / n);
    for (const t of turns) if (t > u1 + 0.1 && t < u2 - 0.1) { for (let i = inner.length; i--;) if (Math.abs(inner[i] - t) < 0.11) inner.splice(i, 1); inner.push(t - TURN, t, t + TURN); }
    inner.sort((a, b) => a - b);
    const lines = [...ring.map((d, i) => [1, d, i]), ...inner.map((u) => [0, u, 2]), ...ring.map((d, i) => [-1, d, i]).reverse()], levels = [...ring.map((d, i) => [1, d, i]), ...(high > 0.3 ? [[0, 0, 2]] : []), ...ring.map((d, i) => [-1, d, i]).reverse()];
    const curve = (R, d) => (d >= R ? 0 : R - Math.sqrt(R * R - (R - d) ** 2)), points = [], index = [];
    for (const [side, d, i] of levels) {
      const s = side ? (side > 0 ? d / high : 1 - d / high) : 0.5, fat = 1 - Math.sin(Math.PI * s), up = s < 0.5 ? s * high : (1 - s) * high, [L, R] = s < 0.5 ? [round[0], round[1]] : [round[2], round[3]];
      const left = u1 + JOINT / 2 + curve(L, up) + bow[0] * fat, right = u2 - JOINT / 2 - curve(R, up) - bow[1] * fat, v0 = v1 + JOINT / 2 + s * high;
      for (const [edge, e, j] of lines) {
        let u = edge > 0 ? left + e : edge < 0 ? right - e : e; if (edge) u += sway(u, v0, 1) * 0.7; if (inner.length && edge) u = edge > 0 ? Math.min(u, inner[0] - 0.004 * (3 - j)) : Math.max(u, inner.at(-1) + 0.004 * (3 - j));
        const f = 1 - Math.sin(Math.PI * Math.min(1, Math.max(0, (u - u1) / (u2 - u1)))), v = Math.min(z2, Math.max(z1, v0 + sway(u, v0, 0) + (s < 0.5 ? bow[2] : -bow[3]) * f)), k = Math.min(i, j);
        const [x, y] = at(u, out * RAISED[k] + (k === 2 ? (rnd() - 0.5) * low : 0)); points.push(x - CX, v, y - CY);
      }
    }
    const m = lines.length; for (let j = 0; j < levels.length - 1; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i, b = a + m; index.push(a, a + 1, b + 1, a, b + 1, b); }
    B.write(group, 'ashlarStone', Float32Array.from(points), index, true);
    // Each stone gets one of the 16 squares of the texture, which are different tones.
    const { count, position: p, uv } = B.last(group, 'ashlarStone'), cell = Math.floor(rnd() * 16), [x0, y0] = at(u1, 0), from = 0.06 + rnd() * 0.05;
    for (let i = 0; i < count; i++) { const d = Math.abs(p[i * 3] + CX - x0) + Math.abs(p[i * 3 + 2] + CY - y0); uv[i * 2] = ((cell % 4) + Math.min(0.95, from + d / 2.6)) / 4; uv[i * 2 + 1] = ((cell >> 2) + Math.min(0.95, from + Math.max(0, p[i * 3 + 1] - v1) / 2.6)) / 4; }
  }
}