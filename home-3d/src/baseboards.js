import { FLOOR2, STUD } from './plan.js';

const TALL = 8 / 12, DEEP = 0.038, CASING = 3.5 / 12; // thinner than the door trim, so the ends stop cleanly against it
const LAND = (9 * 7.25) / 12, STEPS = [0.9, 10.74, 21.91, 31.24]; // stair landing height, and the stairs as [x1, x2, y1, y2]

// Tiled showers and the tub, which have no baseboard. Match these to the showers in rooms.js.
const TILED = [
  [[20, 23, 29.25, 34.42]],
  [[17.34, 23.67, 14.2, 16.66], [23.67, 27.67, 10.66, 16.66], [22.5, 25.5, 32.66, 37.66], [7.42, 10.42, 31.66, 36.66], [50.08, 55.08, 18.41, 21.41]],
];

// Inside faces of a floor's walls, found on a grid made from the walls' own edges, so any change to the plan is followed.
// Returns [axis, plane, side, from, to] where `side` is the direction the face looks, and which ends are outside corners.
function faces(ext, int, bare, outside) {
  const walls = [], cuts = []; // cuts: openings that reach the floor, on both faces of their wall
  const add = (axis, c1, c2, a, b, ops = []) => {
    walls.push(axis === 'x' ? [a, b, c1, c2] : [c1, c2, a, b]);
    for (const o of ops) if (o.s < TALL + CASING) for (const c of [c1, c2]) cuts.push([axis, c, o.a - CASING, o.b + CASING]);
  };
  for (const w of ext) { const out = w.side === 'N' || w.side === 'E' ? -1 : 1, [c1, c2] = [w.f, w.f - out * STUD].sort((p, q) => p - q); add(w.side === 'N' || w.side === 'S' ? 'y' : 'x', c1, c2, w.a, w.b, w.ops); }
  for (const w of int) add(...w);

  const line = (list) => [...new Set(list.map((v) => Math.round(v * 1e4) / 1e4))].sort((p, q) => p - q), all = [...walls, ...bare];
  const xs = line([-20, 80, ...all.flatMap((r) => [r[0], r[1]]), ...cuts.flatMap(([k, , a, b]) => (k === 'x' ? [a, b] : []))]), ys = line([-20, 80, ...all.flatMap((r) => [r[2], r[3]]), ...cuts.flatMap(([k, , a, b]) => (k === 'y' ? [a, b] : []))]);
  const nx = xs.length - 1, ny = ys.length - 1, OPEN = 0, WALL = 1, BARE = 2, OUT = 3, cell = new Uint8Array(nx * ny), at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? OUT : cell[j * nx + i]);
  const fill = ([x1, x2, y1, y2], v) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (xs[i] + xs[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2; if (x > x1 && x < x2 && y > y1 && y < y2) cell[j * nx + i] = v; } };
  for (const r of bare) fill(r, BARE); for (const r of walls) fill(r, WALL);
  // The yard and the garage are open areas too, so rule them out by spreading from a point in each.
  for (const [x, y] of outside) {
    const next = [[xs.findIndex((v) => v > x) - 1, ys.findIndex((v) => v > y) - 1]];
    while (next.length) { const [i, j] = next.pop(); if (i < 0 || j < 0 || i >= nx || j >= ny || cell[j * nx + i] !== OPEN) continue; cell[j * nx + i] = OUT; next.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  }

  const out = [];
  const scan = (axis, along, across, get) => {
    for (let c = 1; c < across.length - 1; c++) for (const side of [-1, 1]) {
      const [front, back] = side > 0 ? [c, c - 1] : [c - 1, c]; let from = -1;
      const bare = (i) => get(i, front) !== OPEN || get(i, back) !== WALL || cuts.some(([k, p, a, b]) => k === axis && Math.abs(p - across[c]) < 1e-3 && along[i] > a - 1e-3 && along[i + 1] < b + 1e-3);
      const corner = (i) => get(i, front) === OPEN && get(i, back) !== WALL; // the wall ends here and the board turns
      for (let i = 0; i < along.length; i++) {
        const none = i === along.length - 1 || bare(i);
        if (!none && from < 0) from = i;
        if (none && from >= 0) { out.push([axis, across[c], side, along[from] - (corner(from - 1) ? DEEP : 0), along[i] + (corner(i) ? DEEP : 0)]); from = -1; }
      }
    }
  };
  scan('x', xs, ys, (i, j) => at(i, j)); scan('y', ys, xs, (j, i) => at(i, j));
  return out;
}

export function baseboards(B, P) {
  const run = (g, z, [axis, c, side, a, b]) => {
    for (const [d, z1, z2] of [[DEEP, 0, TALL - 0.07], [DEEP * 0.55, TALL - 0.07, TALL]]) {
      const p = Math.min(c, c + side * d), q = Math.max(c, c + side * d); axis === 'x' ? B.box(g, 'casing', a, b, p, q, z + z1, z + z2) : B.box(g, 'casing', p, q, a, b, z + z1, z + z2);
    }
  };
  const yard = [-10, -10];
  B.section('baseboards 1', [P.ext1, P.int1], () => {
    for (const f of faces(P.ext1, P.int1, [STEPS.with(1, 11.58), ...TILED[0]], [yard, [44, 35]])) run('f1', 0, f);
    run('f1', 0, ['x', STEPS[2], -1, 0.92, STEPS[1] - 0.02]); // side of the stairs, up to the first step
    run('f1', LAND, ['y', 0.92, 1, STEPS[2], STEPS[3]]);
    // Along the wall beside the upper flight, following the steps.
    const slope = 7.25 / 10, line = (x) => LAND + 7.25 / 12 + 0.4 + (x - 4.82) * slope, meet = (z) => 4.82 + (z - LAND - 7.25 / 12 - 0.4) / slope, x1 = meet(LAND + TALL), x2 = meet(FLOOR2 + TALL);
    B.box('f1', 'casing', 0.92, x1, STEPS[3] - DEEP, 31.25, LAND, LAND + TALL);
    B.prism('f1', 'casing', [[x1, LAND], [4.91, LAND], [STEPS[1], line(STEPS[1]) - 1.05], [x2, FLOOR2], [x2, FLOOR2 + TALL], [x1, LAND + TALL]], STEPS[3] - 0.09, 31.25);
  });
  B.section('baseboards 2', [P.ext2, P.int2], () => { for (const f of faces(P.ext2, P.int2, [STEPS, ...TILED[1]], [yard])) run('f2', FLOOR2, f); });
}