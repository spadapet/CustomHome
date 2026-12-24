import { CEIL, PLATE2, GRADE } from './plan.js';
import { PLACES, columnSide } from './columns.js';

const HEEL = 0.27, MAT = 'trim', INSIDE = 'trimShade';
const PIPE = [0.25, 1 / 3], OFF = PIPE[0] / 2 + 0.02; // 3 x 4 inch downspouts, and how far their middle stands off the wall
// A gutter's outside from the top back, down and around the curved front, then its inside. Fractions of its width out and its height down.
const OUTER = [[0, 0], [0, 1], [0.6, 1], [0.63, 0.8], [0.7, 0.62], [0.82, 0.5], [0.92, 0.42], [0.97, 0.3], [0.97, 0.15], [1, 0.13], [1, 0]];
const INNER = [[0.93, 0], [0.91, 0.36], [0.66, 0.56], [0.57, 0.95], [0.04, 0.95], [0.04, 0]];
const BIG = [6 / 12, 4.6 / 12], SMALL = [5 / 12, 3.8 / 12]; // width and height for the main roof and the low roofs

const minus = (a, b) => a.map((v, i) => v - b[i]), cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d], unit = (v) => { const l = Math.hypot(...v); return v.map((k) => k / l); };
// Runs an outline along a path with mitred corners. Each outline point is a distance to the side of the path, and one along `up`,
// which is square to the whole path. `cap` is how many of the points close the ends; sides between later points are an inside, in shade.
function sweep(B, g, path, up, outline, cap = outline.length, mat = MAT) {
  const sides = path.slice(1).map((p, i) => cross(unit(minus(p, path[i])), up));
  const rings = path.map((p, i) => {
    const a = sides[Math.max(0, i - 1)], b = sides[Math.min(i, sides.length - 1)], k = 1 + a.reduce((t, v, j) => t + v * b[j], 0);
    return outline.map(([d, h]) => p.map((v, j) => v + ((a[j] + b[j]) / k) * d + up[j] * h));
  });
  for (let i = 1; i < rings.length; i++) outline.forEach((_, j) => { const k = (j + 1) % outline.length; B.poly(g, j >= cap && k ? INSIDE : mat, [rings[i - 1][j], rings[i][j], rings[i][k], rings[i - 1][k]]); });
  B.poly(g, mat, rings[0].slice(0, cap).toReversed()); B.poly(g, mat, rings.at(-1).slice(0, cap));
}

// A gutter along the plan points `path`, on the left of someone walking it. `z` is its top.
const gutter = (B, g, [w, h], z, path) => sweep(B, g, path.map((p) => [...p, z]), [0, 0, 1], [...OUTER, ...INNER].map(([a, b]) => [a * w, -b * h]), OUTER.length);

const pipe = (B, g, path, up, [w, h] = PIPE) => sweep(B, g, path, up, [[-w, -h], [w, -h], [w, h], [-w, h]].map((c) => c.map((v) => v / 2)));

// The straight part of a downspout, from `z1` down to `z2`, with straps. It hangs at the plan point given first and faces `out`.
// It ends in a drain pipe that goes into the ground, or on a lower roof in a foot that turns away from the wall.
function down(B, [x, y], [ox, oy], z1, z2, drain = true) {
  const c = (d, z) => [x + ox * d, y + oy * d, z], foot = drain ? z2 : z2 + 0.42, g = (z) => (z < CEIL ? 'f1' : 'f2');
  const box = (group, e, a, b, mat = MAT) => { const [p, q] = [PIPE[0] / 2 + e, PIPE[1] / 2 + e], [dx, dy] = ox ? [p, q] : [q, p], [m, n] = c(OFF); B.box(group, mat, m - dx, m + dx, n - dy, n + dy, a, b); };
  if (z1 > CEIL) box('f2', 0, Math.max(CEIL, foot), z1); if (foot < CEIL) box('f1', 0, foot, Math.min(CEIL, z1));
  const low = foot + (drain ? 0.9 : 0.5), n = Math.max(2, Math.round((z1 - foot) / 4.5)); for (let i = 0; i < n; i++) { const z = low + ((z1 - 0.5 - low) * i) / (n - 1); box(g(z), 0.018, z - 0.05, z + 0.05); }
  if (drain) { const [m, k] = c(OFF); box('f1', 0.022, z2 - 0.05, z2 + 0.36, 'dark'); box('f1', 0.045, z2 + 0.3, z2 + 0.36, 'dark'); B.cyl('f1', 'dark', m, k, z2 - 0.05, z2 + 0.09, 0.26); }
  else pipe(B, g(foot), [c(OFF, foot), c(OFF, z2 + 0.3), c(OFF + 0.42, z2 + 0.1)], [oy, ox, 0]);
}

// A downspout from a gutter whose bottom is `z`. It starts `far` from the wall, and bends back to it.
function spout(B, g, at, out, far, z, z2, drain) {
  const c = (d, h) => [at[0] + out[0] * d, at[1] + out[1] * d, h], low = z - 0.15 - (far - OFF) * 0.5;
  pipe(B, g, [c(far, z + 0.03), c(far, z - 0.15), c(OFF, low), c(OFF, low - 0.15)], [out[1], out[0], 0]);
  down(B, at, out, low - 0.15, z2, drain);
}

export function gutters(B, P, o) {
  const { bay3, bay4, bay5, d, dz } = P;
  B.section('gutters', [bay3, bay4, bay5, d, dz, o.deck, o.columnStyle], () => {
    // Gutters hang on the fascia a little below the shingles, whose edge laps over them.
    // Main roof. They stop at the dormers, whose gables reach 1.25 ft past their walls.
    const ov = 1.25, L = -1.35, R = 57.01, F = 52.7, [w, h] = BIG, edge = PLATE2 + HEEL, z = edge - 0.06, bottom = z - h, mid = w * 0.32, far = 1.35 + mid;
    const eave = (path) => { gutter(B, 'roof', BIG, z, path); sweep(B, 'roof', path.map((p) => [...p, edge]), [0, 0, 1], [[-0.13, 0.02], [0.09, 0], [0.09, 0.03], [-0.13, 0.055]], 4, 'shingle'); };
    eave([[bay4[0] - ov, F], [L, F], [L, L], [39.02, L], [39.02, 10.14], [R, 10.14], [R, 33.53], [bay5[1] + ov, 33.53]]);
    eave([[bay5[0] - ov, 33.53], [34.27, 33.53], [34.27, F], [bay3[1] + ov, F]]);
    eave([[bay3[0] - ov, F], [bay4[1] + ov, F]]);
    for (const y of [0.8, 51.2]) spout(B, 'roof', [0, y], [-1, 0], far, bottom, GRADE);
    spout(B, 'roof', [56, 32.4], [1, 0], 1.01 + mid, bottom, GRADE);
    // These end on the lower roofs.
    const garage = o.deck ? 1.5 / 7 : 1.67 / 12;
    spout(B, 'roof', [38.01, 1], [1, 0], 1.01 + mid, bottom, CEIL + HEEL + 0.5, false);
    spout(B, 'roof', [54.9, 11.15], [0, -1], 1.01 + mid, bottom, CEIL + HEEL + 2.95, false);
    spout(B, 'roof', [32.92, 50.6], [1, 0], far, bottom, CEIL + HEEL + 1.4 * garage, false);
    // Between the dormers it goes straight back to the brick beside the window. With square corners the window is in the way, so it moves over a little.
    const x1 = bay4[1] + ov + 0.2, x2 = Math.min(x1, 14.85), y1 = F + mid, y2 = 52 + OFF, turn = unit([y1 - y2, x2 - x1, 0]);
    pipe(B, 'roof', [[x1, y1, bottom + 0.03], [x1, y1, bottom - 0.15], [x2, y2, bottom - 0.5], [x2, y2, bottom - 0.65]], turn); down(B, [x2, 52], [0, 1], bottom - 0.65, CEIL + HEEL + 1.38, false);

    // Low roofs. The arch over the front doors has none. The fascia is deeper here, so that the gutter fits on it.
    const top = CEIL + HEEL, [sw, sh] = SMALL, under = top - 0.11 - sh, m = sw * 0.32;
    const run = (from, to, y) => {
      const s = from < to ? -1 : 1, path = [[from, y], [to, y]]; gutter(B, 'roofLow', SMALL, top - 0.11, path);
      sweep(B, 'roofLow', path.map((p) => [...p, top]), [0, 0, 1], [[-0.04, 0], [0.09, -0.03], [0.09, -0.003], [-0.04, 0.022]], 4, 'shingle');
      B.box('roofLow', MAT, Math.min(from, to), Math.max(from, to), Math.min(y, y - s * 0.08), Math.max(y, y - s * 0.08), 8.8, CEIL);
    };
    run(33.2, 21.17, 57.82); run(11.93, -0.15, 57.82); run(56.35, 33.22, 52.02); run(37.67, 56.35, -1.02); run(-0.35, 32.35 - d, dz - 5.82);
    spout(B, 'roofLow', [55.3, -0.01], [0, -1], 1.01 + m, under, GRADE); spout(B, 'roofLow', [31.5 - d, dz - 5.01], [0, -1], 0.81 + m, under, GRADE);
    // The porch drains down the outside of its two end columns.
    for (const [x, s] of [[PLACES[0], -1], [PLACES.at(-1), 1]]) {
      const face = x + s * columnSide(o.columnStyle), at = face + s * OFF, y = 55.88;
      pipe(B, 'roofLow', [[at, 57.82 + m, under + 0.03], [at, 57.82 + m, under - 0.12], [at, y, 8.12], [at, y, 7.97]], [1, 0, 0], [PIPE[1], PIPE[0]]); down(B, [face, y], [s, 0], 7.97, -0.3);
    }
    // The garage gutter ends at the corner of the house, so its pipe goes back and then over to the wall there.
    const gx = 33.45, gy = 51.7, wall = 32.92 + OFF;
    pipe(B, 'roofLow', [[gx, 52.02 + m, under + 0.03], [gx, 52.02 + m, under - 0.12], [gx, gy, 8.5], [gx, gy, 8.35]], [1, 0, 0], [PIPE[1], PIPE[0]]);
    pipe(B, 'roofLow', [[gx, gy, 8.45], [gx, gy, 8.3], [wall, gy, 8.1], [wall, gy, 7.95]], [0, 1, 0]); down(B, [32.92, gy], [1, 0], 7.95, GRADE);
  });
}
