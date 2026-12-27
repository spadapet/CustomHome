import { CX, CY } from './builder.js';
import { BRICK, CEIL, FLOOR2, PLATE2, STUCCO } from './plan.js';

// How many bricks the choices need: the outside brick, with windows, doors and what the lower roofs hide taken out.
// Standard 8" x 2 1/4" bricks with 3/8" joints, as drawn, and long thin ones in their own size. EXTRA is for cuts and breakage.
// The dormers' stones are counted at the sizes drawn in siding.js.
const PER_FOOT = { brick: 6.86, endBrick: 6.86, longBrick: 3.75 }, STONES = { cut: 1, ledge: 3.35, field: 1, slabs: 0.25 }, EXTRA = 1.1, LOW = -0.9, STEP = 0.25;

function triangles(meshes) {
  return meshes.flatMap((m) => {
    const p = m.geometry.attributes.position.array, list = [];
    for (let i = 0; i < p.length; i += 9) {
      const t = [0, 3, 6].map((j) => [p[i + j] + CX + m.position.x, p[i + j + 2] + CY, p[i + j + 1]]), [u, v] = [1, 2].map((k) => t[k].map((c, j) => c - t[0][j]));
      const n = [u[2] * v[1] - u[1] * v[2], u[0] * v[2] - u[2] * v[0], u[1] * v[0] - u[0] * v[1]], twice = Math.hypot(...n); // out of the face
      if (twice > 1e-6) list.push({ t, n: n.map((c) => c / twice), area: twice / 2 });
    }
    return list;
  });
}

// Height of the highest of `roofs` over a point, or -Infinity.
function roofAt(roofs, x, y) {
  let top = -Infinity;
  for (const { t: [a, b, c], n } of roofs) {
    const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), s = [side(a, b), side(b, c), side(c, a)];
    if (s.every((v) => v >= -1e-6) || s.every((v) => v <= 1e-6)) top = Math.max(top, a[2] - (n[0] * (x - a[0]) + n[1] * (y - a[1])) / n[2]);
  }
  return top;
}

// Outside face of a wall from z1 to z2. Its corners are the same as in `exterior` in house.js.
function face(w, t, base, z1, z2, roofs) {
  const a = w.a - (w.e0 ?? t), b = w.b + (w.e1 ?? t), out = (w.side === 'N' || w.side === 'E' ? -1 : 1) * (t + 0.2), n = Math.ceil((b - a) / STEP), wide = (b - a) / n;
  let area = (b - a) * (z2 - z1);
  for (const o of w.ops) area -= Math.max(0, Math.min(b, o.b) - Math.max(a, o.a)) * Math.max(0, Math.min(z2, o.h + base) - Math.max(z1, o.s + base));
  if (base) for (let i = 0; i < n; i++) {
    const u = a + (i + 0.5) * wide, top = Math.min(z2, roofAt(roofs, ...(w.side === 'N' || w.side === 'S' ? [w.f + out, u] : [u, w.f + out]))); if (top <= z1) continue;
    let hidden = top - z1; for (const o of w.ops) if (u > o.a && u < o.b) hidden -= Math.max(0, Math.min(top, o.h + base) - Math.max(z1, o.s + base));
    area -= hidden * wide;
  }
  return area;
}

const named = (g, test) => triangles(g.children.filter((m) => test.test(m.name))), sum = (list) => list.reduce((n, v) => n + v, 0);
const lowRoofs = ({ groups: { roofLow } }) => named(roofLow, /: (shingle|shingleLow|concreteLight)$/).filter(({ n, area }) => n[2] > 0.5 && area > 1);

// Area of each of the `kinds` of dormer wall, gables included.
function dormerWalls({ plan: P, groups: { roof } }, d, kinds, roofs) {
  const own = { clad: d.walls, gable: d.gable === 'same' ? d.walls : d.gable, cladLeft: d.left, cladMiddle: d.middle }, area = {}, add = (style, a) => (area[style] = (area[style] ?? 0) + a);
  for (const w of P.ext2) if (own[w.skin] in kinds) add(own[w.skin], face(w, STUCCO, FLOOR2, w.bottom ?? CEIL, PLATE2, roofs));
  for (const [mat, style] of Object.entries(own)) if (style in kinds) add(style, sum(named(roof, new RegExp(`^roof: ${mat}$`)).filter(({ n }) => n[1] > 0.9).map((f) => f.area)));
  return area;
}

// The stone on the dormers: a line for each kind that is chosen.
export const stones = (house, { dormer }) => Object.entries(dormerWalls(house, dormer, STONES, lowRoofs(house))).filter(([, area]) => area > 1).map(([style, area]) => ({ style, area, count: Math.round((area * STONES[style] * EXTRA) / 10) * 10 }));

// `fire` is true for a brick fireplace on a house with siding.
export function bricks(house, { siding, dormer }, fire = false) {
  const { plan: P, groups: { f1, roof, roofLow, site } } = house, roofs = lowRoofs(house), area = dormerWalls(house, dormer, PER_FOOT, roofs), add = (style, a) => (area[style] = (area[style] ?? 0) + a);
  if (siding === 'brick') {
    add('brick', sum(P.ext1.map((w) => face(w, BRICK, 0, LOW, CEIL))) + sum(P.ext2.filter((w) => !w.skin).map((w) => face(w, BRICK, FLOOR2, w.bottom ?? CEIL, PLATE2, roofs))));
    add('brick', sum(named(roofLow, /: brick$/).filter(({ n }) => n[0] > 0.9).map((f) => f.area))); // ends of the lower roofs, and the deck's curb
    add('brick', sum(named(roof, /: brick$/).map((f) => f.area))); // the main roof's gables
  }
  if (siding === 'brick' || fire) add('brick', sum(named(f1, /^porch: brickFire$/).filter(({ n }) => Math.abs(n[1]) > 0.9 || (siding !== 'brick' && n[0] < -0.9)).map((f) => f.area))); // sides of the fireplace; its front stands for the wall behind it
  // Brick columns. Two sides share the brick at each corner, which matters on something this narrow.
  add('brick', sum(named(site, /^porch columns: pier$/).filter(({ n }) => Math.abs(n[2]) < 0.7).map(({ t, area: a }) => { const wide = Math.max(...t.map((p) => Math.hypot(p[0] - t[0][0], p[1] - t[0][1])), Math.hypot(t[1][0] - t[2][0], t[1][1] - t[2][1])); return a * Math.max(0, 1 - 0.3 / wide); })));
  return { area: sum(Object.values(area)), count: Math.round((sum(Object.entries(area).map(([k, a]) => a * PER_FOOT[k])) * EXTRA) / 100) * 100 };
}
