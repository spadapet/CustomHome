import { CX, CY } from './builder.js';
import { STUD, turned } from './plan.js';

// Plan rectangles of an outer and an inner wall, as [x1, x2, y1, y2]. `j` makes them longer at both ends.
export const outside = ({ side, f, a, b }, j = 0) => ({ N: [f, f + STUD, a - j, b + j], S: [f - STUD, f, a - j, b + j], E: [a - j, b + j, f, f + STUD], W: [a - j, b + j, f - STUD, f] })[side];
export const inside = ([axis, c1, c2, a, b], j = 0) => (axis === 'y' ? [c1, c2, a - j, b + j] : [a - j, b + j, c1, c2]);
// A wall that isn't square with the others, as thin strips with the same area. `gaps` leaves out its doorways.
export const strips = ({ pin, degrees, wall: [, c1, c2, a, b, ops] }, gaps) => {
  const n = 40, [p, q] = [a, b].map((x) => turned({ pin, degrees }, [x, (c1 + c2) / 2])), half = (c2 - c1) / 2 / Math.sin((degrees * Math.PI) / 180);
  return Array.from({ length: n }, (_, i) => { const [s, t, m] = [i, i + 1, i + 0.5].map((k) => k / n), x = p[0] + (q[0] - p[0]) * m, at = a + (b - a) * m, y = [s, t].map((k) => p[1] + (q[1] - p[1]) * k); return gaps && ops.some((o) => at > o.a && at < o.b) ? null : [x - half, x + half, Math.min(...y), Math.max(...y)]; }).filter(Boolean);
};

// The basement's stairs, which stand where its vinyl is drawn. The other floors are open there.
const STEPS = [[0.9, 11.58, 21.91, 26.41], [0.9, 7.6, 26.41, 31.25]];

// Tops of the boxes in the meshes with these names, as plan rectangles.
function tops(group, test) {
  const found = new Map();
  for (const m of group.children.filter((c) => test.test(c.name))) {
    const p = m.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 9) {
      const xs = [0, 3, 6].map((j) => p[i + j] + CX + m.position.x), ys = [2, 5, 8].map((j) => p[i + j] + CY);
      if ((ys[1] - ys[0]) * (xs[2] - xs[0]) - (xs[1] - xs[0]) * (ys[2] - ys[0]) < 1e-4) continue; // only faces that look up
      const r = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; found.set(r.map((v) => v.toFixed(3)).join(), r);
    }
  }
  return [...found.values()];
}

// Floor area of each material between the walls, doorways included, as drawn. Cabinets, tubs and showers stand on it, and stairs are left out.
export function flooring({ plan: P, groups }) {
  const sum = { hardwood: 0, bath: 0, tile: 0, vinyl: 0 };
  for (const [n, section] of [[0, 'basement floors'], [1, 'floors'], [2, 'floors']]) {
    const wood = tops(groups[`f${n}`], new RegExp(`^${section}: wood$`)), tile = tops(groups[`f${n}`], new RegExp(`^${section}: tile`)), baths = P[`rooms${n}`].filter(([name]) => name.includes('BATH'));
    const walls = [...P[`ext${n}`].map((w) => outside(w)), ...P[`int${n}`].flatMap((w) => {
      const [axis, c1, c2, a, b, ops = []] = w, doors = [...ops].sort((p, q) => p.a - q.a); // the stretches between its doorways
      return [a, ...doors.map((d) => d.b)].map((from, i) => inside([axis, c1, c2, from, doors[i]?.a ?? b]));
    }), ...(n ? [] : STEPS), ...(n === 2 ? strips(P.angled, true) : [])];
    const all = [...wood, ...tile, ...walls], cuts = (i) => [...new Set(all.flatMap((r) => [r[i], r[i + 1]]).map((v) => +v.toFixed(3)))].sort((p, q) => p - q), xs = cuts(0), ys = cuts(2);
    const over = (x, y) => ([x1, x2, y1, y2]) => x > x1 && x < x2 && y > y1 && y < y2, isBath = new Set(tile.filter((r) => baths.some(([, x, y]) => over(x, y)(r)))); for (const r of tile) if ([...isBath].some((q) => r[0] <= q[1] && q[0] <= r[1] && r[2] <= q[3] && q[2] <= r[3])) isBath.add(r); // a bath's tile can be in two pieces
    for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) {
      const at = over((xs[i] + xs[i - 1]) / 2, (ys[j] + ys[j - 1]) / 2); if (walls.some(at)) continue;
      const area = (xs[i] - xs[i - 1]) * (ys[j] - ys[j - 1]), t = tile.find(at);
      if (t) sum[isBath.has(t) ? 'bath' : 'tile'] += area; else if (wood.some(at)) sum[n ? 'hardwood' : 'vinyl'] += area;
    }
  }
  return sum;
}
