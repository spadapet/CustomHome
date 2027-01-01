import { CEIL, HEEL, PLATE2 } from './plan.js';

const MAT = 'trim', INSIDE = 'trimShade';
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

export function gutters(B, P, o) {
  const { d, dz, over, push } = P;
  B.section('gutters', [d, dz, push, o.noDormers, o.rightRoof === 'through'], () => {
    // Gutters hang on the fascia a little below the shingles, whose edge laps over them.
    // The upper roof has them along its eaves. In front they stop at the gables, and the pieces between those empty onto the low roofs. There are no downspouts, as the owner asked.
    const edge = PLATE2 + HEEL, z = edge - 0.06, low = CEIL + HEEL, front = 53.19, wing = 33.85;
    const eave = (x1, x2, y) => { const path = [[x1, y], [x2, y]]; gutter(B, 'roof', BIG, z, path); sweep(B, 'roof', path.map((p) => [...p, edge]), [0, 0, 1], [[-0.13, 0.02], [0.09, 0], [0.09, 0.03], [-0.13, 0.055]], 4, 'shingle'); };
    eave(-0.5, 38.47, -1.02); eave(o.rightRoof === 'through' && !o.noDormers ? 51.28 : 38.02, 56.5, 10.48 - push);
    for (const [x1, x2, y] of o.noDormers ? [[33.42, -0.5, front], [56.5, 32.94, wing]] : [[1, -0.5, front], [20.25, 12.92, front], [33.42, 32.18, front], [37.64, 32.94, wing], [56.5, 51.28, wing]]) eave(x1, x2, y);

    // Low roofs. The front porch has none.
    const run = (...path) => { gutter(B, 'roofLow', SMALL, low - 0.11, path); sweep(B, 'roofLow', path.map((p) => [...p, low]), [0, 0, 1], [[-0.04, 0], [0.09, -0.03], [0.09, -0.003], [-0.04, 0.022]], 4, 'shingleLow'); };
    run([56.51, over.edge + 0.02], [32.94, over.edge + 0.02]); run([37.97, -1.02], [56.49, -1.02], [56.49, 11.12 - push]); run([-1.05, -0.02], [-1.05, dz - 6.02], [33 - d, dz - 6.02], [33 - d, -0.02]);
  });
}
