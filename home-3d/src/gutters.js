import { CEIL, PLATE2, GRADE, STUCCO } from './plan.js';

const HEEL = 0.27, MAT = 'trim', INSIDE = 'trimShade';
const PIPE = [0.25, 1 / 3], OFF = PIPE[0] / 2 + 0.02; // 3 x 4 inch downspouts, and how far their middle stands off the wall
// A gutter's outside from the top back, down and around the curved front, then its inside. Fractions of its width out and its height down.
const OUTER = [[0, 0], [0, 1], [0.6, 1], [0.63, 0.8], [0.7, 0.62], [0.82, 0.5], [0.92, 0.42], [0.97, 0.3], [0.97, 0.15], [1, 0.13], [1, 0]];
const INNER = [[0.93, 0], [0.91, 0.36], [0.66, 0.56], [0.57, 0.95], [0.04, 0.95], [0.04, 0]];
const BIG = [6 / 12, 4.6 / 12], SMALL = [5 / 12, 3.8 / 12]; // width and height for the main roof and the low roofs

const minus = (a, b) => a.map((v, i) => v - b[i]), cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d], unit = (v) => { const l = Math.hypot(...v); return v.map((k) => k / l); };
// Runs an outline along a path with mitred corners. Each outline point is a distance to the side of the path, and one along `up`,
// which is square to the whole path. `cap` is how many of the points close the ends; sides between later points are an inside, in shade.
function sweep(B, g, path, up, outline, cap = outline.length) {
  const sides = path.slice(1).map((p, i) => cross(unit(minus(p, path[i])), up));
  const rings = path.map((p, i) => {
    const a = sides[Math.max(0, i - 1)], b = sides[Math.min(i, sides.length - 1)], k = 1 + a.reduce((t, v, j) => t + v * b[j], 0);
    return outline.map(([d, h]) => p.map((v, j) => v + ((a[j] + b[j]) / k) * d + up[j] * h));
  });
  for (let i = 1; i < rings.length; i++) outline.forEach((_, j) => { const k = (j + 1) % outline.length; B.poly(g, j >= cap && k ? INSIDE : MAT, [rings[i - 1][j], rings[i][j], rings[i][k], rings[i - 1][k]]); });
  for (const r of [rings[0], rings.at(-1)]) B.poly(g, MAT, r.slice(0, cap));
}

// A gutter along the plan points `path`, on the left of someone walking it. `z` is its top.
const gutter = (B, g, [w, h], z, path) => sweep(B, g, path.map((p) => [...p, z]), [0, 0, 1], [...OUTER, ...INNER].map(([a, b]) => [a * w, -b * h]), OUTER.length);

const pipe = (B, g, path, up, [w, h] = PIPE) => sweep(B, g, path, up, [[-w, -h], [w, -h], [w, h], [-w, h]].map((c) => c.map((v) => v / 2)));

// The straight part of a downspout, from `z1` down to `z2`, with straps and a foot that turns away from the wall. It hangs on the wall at the plan point given first.
function down(B, [x, y], [ox, oy], z1, z2) {
  const c = (d, z) => [x + ox * d, y + oy * d, z], foot = z2 + 0.42, g = (z) => (z < CEIL ? 'f1' : 'f2');
  const box = (group, e, a, b) => { const [p, q] = [PIPE[0] / 2 + e, PIPE[1] / 2 + e], [dx, dy] = ox ? [p, q] : [q, p], [m, n] = c(OFF); B.box(group, MAT, m - dx, m + dx, n - dy, n + dy, a, b); };
  if (z1 > CEIL) box('f2', 0, Math.max(CEIL, foot), z1); if (foot < CEIL) box('f1', 0, foot, Math.min(CEIL, z1));
  const n = Math.max(2, Math.round((z1 - foot) / 4.5)); for (let i = 0; i < n; i++) { const z = foot + 0.5 + ((z1 - foot - 1) * i) / (n - 1); box(g(z), 0.018, z - 0.05, z + 0.05); }
  pipe(B, g(foot), [c(OFF, foot), c(OFF, z2 + 0.3), c(OFF + 0.42, z2 + 0.1)], [oy, ox, 0]);
}

// A downspout from a gutter whose bottom is `z`. It starts `far` from the wall, and bends back to it.
function spout(B, g, at, out, far, z, z2) {
  const c = (d, h) => [at[0] + out[0] * d, at[1] + out[1] * d, h], low = z - 0.15 - (far - OFF) * 0.75;
  pipe(B, g, [c(far, z + 0.03), c(far, z - 0.15), c(OFF, low), c(OFF, low - 0.15)], [out[1], out[0], 0]);
  down(B, at, out, low - 0.15, z2);
}

export function gutters(B, P, o) {
  const { bay3, bay4, bay5, d, dz } = P;
  B.section('gutters', [bay3, bay4, bay5, d, dz, o.deck], () => {
    // Main roof. The gutters stop at the dormers, whose gables reach 1.25 ft past their walls.
    const ov = 1.25, L = -1.35, R = 57.01, F = 52.7, [w, h] = BIG, z = PLATE2 + HEEL - 0.02, bottom = z - h, mid = w * 0.32, far = 1.35 + mid;
    gutter(B, 'roof', BIG, z, [[bay4[0] - ov, F], [L, F], [L, L], [39.02, L], [39.02, 10.14], [R, 10.14], [R, 33.53], [bay5[1] + ov, 33.53]]);
    gutter(B, 'roof', BIG, z, [[bay5[0] - ov, 33.53], [34.27, 33.53], [34.27, F], [bay3[1] + ov, F]]);
    gutter(B, 'roof', BIG, z, [[bay3[0] - ov, F], [bay4[1] + ov, F]]);
    for (const y of [0.8, 51.2]) spout(B, 'roof', [0, y], [-1, 0], far, bottom, GRADE);
    spout(B, 'roof', [56, 32.4], [1, 0], 1.01 + mid, bottom, GRADE);
    // These end on the lower roofs.
    const garage = o.deck ? 1.5 / 7 : 1.67 / 12;
    spout(B, 'roof', [38.01, 1], [1, 0], 1.01 + mid, bottom, CEIL + HEEL + 0.5);
    spout(B, 'roof', [54.9, 11.15], [0, -1], 1.01 + mid, bottom, CEIL + HEEL + 2.95);
    spout(B, 'roof', [32.92, 50.6], [1, 0], far, bottom, CEIL + HEEL + 1.4 * garage);
    // Between the dormers it slips sideways under the end of the gable, to the brick beside the window.
    const x1 = bay4[1] + ov + 0.22, x2 = (bay4[1] + STUCCO + 15) / 2, y1 = F + mid, y2 = 52 + OFF, turn = unit([y1 - y2, x2 - x1, 0]);
    pipe(B, 'roof', [[x1, y1, bottom + 0.03], [x1, y1, 18.72], [x2, y2, 18.2], [x2, y2, 18.05]], turn); down(B, [x2, 52], [0, 1], 18.05, CEIL + HEEL + 1.38);

    // Low roofs. The arch over the front doors has none.
    const low = CEIL + HEEL - 0.02, [sw, sh] = SMALL, under = low - sh, m = sw * 0.32;
    const run = (path) => gutter(B, 'roofLow', SMALL, low, path);
    run([[33.2, 57.82], [21.17, 57.82]]); run([[11.93, 57.82], [-0.3, 57.82]]); run([[56.35, 52.02], [33.22, 52.02]]);
    run([[37.67, -1.02], [56.35, -1.02]]); run([[-0.35, dz - 5.82], [32.35 - d, dz - 5.82]]);
    spout(B, 'roofLow', [55.3, -0.01], [0, -1], 1.01 + m, under, GRADE); spout(B, 'roofLow', [31.5 - d, dz - 5.01], [0, -1], 0.81 + m, under, GRADE);
    // The front eaves are far from the walls, so their pipes slope back under the ends of the roofs. The left one joins the main downspout.
    const back = (x, y, wall, end = []) => pipe(B, 'roofLow', [[x, y + m, under + 0.03], [x, y + m, under - 0.2], [x, wall, 8.2], ...end], [1, 0, 0], [PIPE[1], PIPE[0]]);
    back(-OFF, 57.82, 51.2);
    for (const [face, y, wall] of [[32.92, 57.82, 51.2], [56, 52.02, 46.2]]) { back(face + OFF, y, wall, [[face + OFF, wall, 8.05]]); down(B, [face, wall], [1, 0], 8.05, GRADE + 0.08); }
  });
}
