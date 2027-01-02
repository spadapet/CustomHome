import { FLIGHT0, FLOOR0, FLOOR2, POST, STUD, joined } from './plan.js';

const TALL = 8 / 12, DEEP = 0.033, SHOE = [0.5 / 12, 0.68 / 12], CASING = 3.5 / 12; // the flat board is thinner than the door trim, so it stops cleanly against it. SHOE is the square strip along the floor, as [depth, height]
const HIDE = 1.15; // a sloping board is this tall, plumb, so its low edge stays an inch below the inner corners of the steps
const LAND = (9 * 7.25) / 12, STEPS = [0.9, 10.74, 21.91, 31.24]; // stair landing height, and the stairs as [x1, x2, y1, y2]
const LOW = -LAND, DOWN = [4.36, 11.86], FOOT = 11.3, UP = 11.02; // the landing on the way down, where the sloping boards beside its two flights meet the level ones, and where the one beside the upper flight does

// Tiled showers and tubs, which have no baseboard. Match these to rooms.js and basement.js.
const CELLAR = [[0.92, 7.1, 40.05 - 8 / 3, 40.05], [0.92, 32, 40.46, 51.08]]; // the basement tub and the unfinished room
const TILED = ({ bath2, guestBath, steam }) => [
  [[20, 23, 29.25, guestBath]],
  [[17.34, 23.67, 14.5, 17.5], [...steam.x, ...steam.y], [22.5, 25.5, 32.66, 37.66], [7.42, 10.42, 31.66, 36.66], [50.08, 55.08, bath2 - 3, bath2]],
];

// Inside faces of a floor's walls, found on a grid made from the walls' own edges, so any change to the plan is followed.
// Returns [axis, plane, side, from, to, corners] where `side` is the direction the face looks, and `corners` tells which ends are outside corners.
function faces(ext, int, bare, outside) {
  const walls = [], cuts = []; // cuts: openings that reach the floor, on both faces of their wall
  const add = (axis, c1, c2, a, b, ops = []) => {
    walls.push(axis === 'x' ? [a, b, c1, c2] : [c1, c2, a, b]);
    for (const o of ops) if (o.s < TALL + CASING) for (const c of [c1, c2]) { const { left, right } = joined(ops, o); cuts.push([axis, c, o.a - (left ? POST : CASING), o.b + (right ? POST : CASING)]); }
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
        if (none && from >= 0) { out.push([axis, across[c], side, along[from], along[i], [corner(from - 1), corner(i)]]); from = -1; }
      }
    }
  };
  scan('x', xs, ys, (i, j) => at(i, j)); scan('y', ys, xs, (j, i) => at(i, j));
  return out;
}

export function baseboards(B, P) {
  const run = (g, z, [axis, c, side, from, to, turns = []], board = true) => { // without `board`, only the strip along the floor, under a board that slopes
    for (const [m, d, low, tall] of [...(board ? [['casing', DEEP, 0, TALL]] : []), ['casing', DEEP + SHOE[0], 0, SHOE[1]], ['casingShade', DEEP + 0.008, SHOE[1], SHOE[1] + 0.012]]) { // the last is the shadow where the strip meets the board
      const p = Math.min(c, c + side * d), q = Math.max(c, c + side * d), a = from - (turns[0] ? d : 0), b = to + (turns[1] ? d : 0); axis === 'x' ? B.box(g, m, a, b, p, q, z + low, z + tall) : B.box(g, m, p, q, a, b, z + low, z + tall);
    }
  };
  // The open side of a flight: the board ends behind the one that slopes up under the steps, and the strip goes on around the first step.
  const openSide = (g, z, face, end, back) => {
    const y = face - 0.045, out = DEEP + SHOE[0] - 0.045, x = end + 0.01, low = end - 2, box = (m, a, b, c, d, e, f) => B.box(g, m, a, b, c, d, z + e, z + f);
    run(g, z, ['x', face, -1, 0.92, low + 0.02]); box('casing', low, low + 0.92, face - DEEP, face, 0, TALL);
    box('casing', low, x + out, y - out, y, 0, SHOE[1]); box('casing', x, x + out, y, back, 0, SHOE[1]); box('casingShade', low, x + 0.008, y - 0.008, y, SHOE[1], SHOE[1] + 0.012); box('casingShade', x, x + 0.008, y, back, SHOE[1], SHOE[1] + 0.012);
  };
  const yard = [-10, -10];
  B.section('baseboards 1', [P.ext1, P.int1], () => {
    for (const f of faces(P.ext1, P.int1, [STEPS.with(1, 11.58), [0.9, DOWN[1], 26.74, STEPS[3]], ...TILED(P)[0]], [yard, [44, 35]])) run('f1', 0, f);
    openSide('f1', 0, STEPS[2] - 0.01, 11.58, 26.455);
    run('f1', LAND, ['y', 0.92, 1, STEPS[2], STEPS[3]]);
    // Along the wall beside the upper flight, following the steps.
    const slope = 7.25 / 10, line = (x) => LAND + 7.25 / 12 + 0.4 + (x - 4.82) * slope, meet = (z) => 4.82 + (z - LAND - 7.25 / 12 - 0.4) / slope, x1 = meet(LAND + TALL);
    run('f1', LAND, ['x', STEPS[3], -1, 0.92, x1]); run('f1', LAND, ['x', STEPS[3], -1, x1, 4.91], false); run('f2', FLOOR2, ['x', STEPS[3], -1, STEPS[1], UP], false);
    B.prism('f1', 'casing', [[x1, LAND], [4.91, LAND], [4.91, line(4.91) - HIDE], [STEPS[1], line(STEPS[1]) - HIDE], [STEPS[1], FLOOR2], [UP, FLOOR2], [UP, FLOOR2 + TALL], [x1, LAND + TALL]], STEPS[3] - DEEP, STEPS[3]);
  });
  B.section('baseboards 0', [P.ext0, P.int0], () => {
    const [, y2] = STEPS.slice(2), [, end, side] = FLIGHT0, mid = [26.41, 26.74], wall = 0.942, x0 = 4.91, slope = 7.25 / 10; // the wall between the flights, the outer wall, and the edge of the landing
    for (const f of faces(P.ext0, P.int0, [[0.92, x0, side, y2], [0.92, FOOT, side, mid[0]], [0.92, 12.1, mid[1], y2], ...CELLAR], [yard])) run('f0', FLOOR0, f);
    // Down beside the first flight, around the landing, and down the wall beside the second, whose other side is open.
    const first = (x) => 0.4 + (x - 11.49) * slope, second = (x) => LOW + 0.4 - (x - x0 - 0.09) * slope, foot = [[x0, second(x0) - HIDE], [10.75, second(10.75) - HIDE], [10.75, FLOOR0], [FOOT, FLOOR0], [FOOT, FLOOR0 + TALL]];
    B.prism('f0', 'casing', [[DOWN[0], LOW], [x0, LOW], [x0, first(x0) - HIDE], [11.58, first(11.58) - HIDE], [11.58, first(11.58)], [DOWN[0], LOW + TALL]], y2 - DEEP, y2 + 0.01);
    B.prism('f1', 'casing', [[11.58, 0], [DOWN[1], 0], [DOWN[1], TALL], [11.58, first(11.58)]], y2 - DEEP, y2); run('f1', 0, ['x', y2, -1, 11.58, DOWN[1]], false);
    run('f0', LOW, ['x', y2, -1, wall, DOWN[0]]); run('f0', LOW, ['x', y2, -1, DOWN[0], x0], false); run('f0', LOW, ['y', wall, 1, side, y2]);
    B.prism('f0', 'casing', [...foot, [x0, second(x0)]], mid[0] - DEEP, mid[0]);
    run('f0', FLOOR0, ['x', mid[0], -1, 10.75, FOOT], false); openSide('f0', FLOOR0, side, end, mid[0]);
  });
  B.section('baseboards 2', [P.ext2, P.int2, P.angled], () => {
    const { pin, degrees, wall: [axis, c1, c2, , , [door]], beside, boards } = P.angled; for (const f of faces(P.ext2, P.int2, [[0.9, 11.7, STEPS[2], 26.74], [0.9, UP, 26.74, STEPS[3]], beside, ...TILED(P)[1]], [yard])) run('f2', FLOOR2, f);
    B.swing(pin, [1, 0], [0, -1], degrees, () => [[c1, -1], [c2, 1]].forEach(([c, side], i) => { const [from, to] = boards[i]; run('f2', FLOOR2, [axis, c, side, from, door.a - CASING, [i === 1, false]]); run('f2', FLOOR2, [axis, c, side, door.b + CASING, to]); }));
  });
}