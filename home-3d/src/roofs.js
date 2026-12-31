import { CX, CY } from './builder.js';
import { ownWalls, CEIL, DECK, BRICK, GRADE, HEEL, PLATE2, BAYS } from './plan.js';
import { dormers } from './dormers.js';
import { PLACES, Y as COLUMNS } from './columns.js';

// Points along a shallow arch that springs at height `zs` and peaks at `zc`.
function arc(x1, x2, zs, zc, n = 28) {
  const m = (x1 + x2) / 2, half = (x2 - x1) / 2, rise = zc - zs, r = (half * half + rise * rise) / (2 * rise);
  return Array.from({ length: n + 1 }, (_, i) => { const d = -half + (2 * half * i) / n; return [m + d, zc - r + Math.sqrt(r * r - d * d)]; });
}

// One flat face of a roof, facing up. A metal roof has a raised seam every 16" up its slope, in line with the seams of the faces beside it.
const SEAM = 4 / 3, seamed = (B, group) => B.roofing === 'metal' || (B.roofing === 'low' && group === 'roofLow');
function roofing(B, group, pts) {
  B.poly(group, group === 'roofLow' ? 'shingleLow' : 'shingle', pts); if (!seamed(B, group)) return;
  const [a, b, c] = pts, [p, q] = [b, c].map((e) => e.map((v, i) => v - a[i])), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) * Math.sign(n[2]), up = n.map((v) => v / l), h = Math.hypot(up[0], up[1]);
  const across = [-up[1] / h, up[0] / h], u = ([x, y]) => (x - CX) * across[0] + (y - CY) * across[1], us = pts.map(u);
  for (let k = Math.ceil(Math.min(...us) / SEAM); k * SEAM < Math.max(...us); k++) {
    const ends = pts.flatMap((e, i) => { const j = (i + 1) % pts.length, t = (k * SEAM - us[i]) / (us[j] - us[i]); return us[i] !== us[j] && t >= 0 && t <= 1 ? [e.map((v, d) => v + (pts[j][d] - v) * t)] : []; }).sort((s, t) => t[2] - s[2]);
    if (ends.length > 1) seam(B, group, ends[0], ends.at(-1), across, up);
  }
}
function seam(B, group, top, foot, [ax, ay], [nx, ny, nz]) {
  const at = ([x, y, z], side, k) => [x + ax * side * 0.045 + nx * k, y + ay * side * 0.045 + ny * k, z + nz * k], t = 0.13;
  for (const s of [-1, 1]) B.poly(group, 'seam', [at(top, s, 0), at(foot, s, 0), at(foot, s, t), at(top, s, t)]);
  B.poly(group, 'seam', [at(top, -1, t), at(foot, -1, t), at(foot, 1, t), at(top, 1, t)]); B.poly(group, 'seam', [at(foot, -1, 0), at(foot, 1, 0), at(foot, 1, t), at(foot, -1, t)]);
}

// A flat piece whose lit side faces `toward`, a direction in plan [x, y, z]. The points may go around either way.
const facing = (B, group, mat, pts, toward) => {
  const [a, b, c] = pts, [ux, uy, uz] = b.map((v, i) => v - a[i]), [vx, vy, vz] = c.map((v, i) => v - a[i]);
  B.poly(group, mat, (uz * vy - uy * vz) * toward[0] + (ux * vz - uz * vx) * toward[1] + (uy * vx - ux * vy) * toward[2] < 0 ? pts.toReversed() : pts);
};
const DOWN = [0, 0, -1];

// The upper roof: a front-to-back ridge would be higher, so every ridge runs from side to side, with a gable at each end. The main block is over the front and rear rooms, the middle one over the closet and loft, and
// the wing over the garage. Each has the roof's edges, and the faces of the walls under its eaves. The rear slopes of the first two are one plane, and so are the front slopes of the last two.
export const OVER = 1; const RAKE = 0.5; // how far the eaves and the gables' edges reach past the walls
const MAIN = { x: [-RAKE, 33.42], y: [-OVER, 53.17], walls: [0, 52] }, MIDDLE = { x: [32.9, 38.47], y: [-OVER, 33.83], walls: [0, 33.17] };
const wing = (push) => ({ x: [37.6, 56.5], y: [10.5 - push, 33.83], walls: [11.15 - push, 33.17] }); // its rear wall moves with bedroom 2's
export const EAVE = PLATE2 + HEEL; const CLEAR = 1.27; // height of a roof's edge, and how much of the front slopes is left out under the front gables

// Everything of a side gable roof on one plate height. `height` gives how far the roof has risen `d` feet in from the eaves, and `bend` is where its slope eases.
function gabled(B, WING, { height, bend, steep, bays }) {
  const g = 'roof', t = 0.374 * Math.hypot(1, steep), s = t - 0.06, reach = ({ y: [a, b] }) => (b - a) / 2;
  const z = ({ y: [a, b] }, y) => EAVE + height(Math.min(y - a, b - y));
  // Bends of a block's outline from the rear eave to the front one, between two depths.
  const line = (k, from = k.y[0], to = k.y[1]) => [from, ...[k.y[0] + bend, k.y[0] + reach(k), k.y[1] - bend].filter((y, i) => y > from && y < to && (i === 1 || bend < reach(k))), to].map((y) => [y, z(k, y)]);
  const slope = (k, x1, x2, from, to) => { const pts = line(k, from, to); for (let i = 1; i < pts.length; i++) { const [[p, u], [q, v]] = [pts[i - 1], pts[i]], f = [[x1, p, u], [x1, q, v], [x2, q, v], [x2, p, u]]; roofing(B, g, f); } };
  const mid = (k) => k.y[0] + reach(k), [m1, m2] = MAIN.x, [n1, n2] = MIDDLE.x, [w1, w2] = WING.x;
  slope(MAIN, m1, m2, MAIN.y[0], mid(MAIN)); slope(MIDDLE, m2, n2, MIDDLE.y[0], mid(MIDDLE)); slope(WING, w1, w2, WING.y[0], mid(WING));
  slope(MAIN, m1, m2, mid(MAIN), MAIN.y[1] - CLEAR); slope(MIDDLE, n1, n2, mid(MIDDLE), MIDDLE.y[1] - CLEAR); slope(WING, n2, w2, mid(WING), WING.y[1] - CLEAR);
  const fronts = bays.length ? [[MAIN, [[m1, 1.01], [12.9, 20.26], [32.16, m2]]], [WING, [[n1, 37.66], [51.26, w2]]]] : [[MAIN, [[m1, m2]]], [WING, [[n1, w2]]]]; for (const [k, list] of fronts) for (const [a, b] of list) slope(k, a, b, k.y[1] - CLEAR, k.y[1]);
  // Beside each front gable, the front slope goes on to the valley between the two.
  for (const [{ bay: [a, b], slope: s }, k] of bays.map((bay, i) => [bay, i < 2 ? MAIN : WING])) for (const [x, e] of [[a - OVER, 1], [b + OVER, -1]]) {
    const y = k.y[1], low = [x, y, EAVE], high = [x, y - CLEAR, z(k, y - CLEAR)], valley = [x + (e * (high[2] - EAVE)) / s, y - CLEAR, high[2]]; roofing(B, g, e > 0 ? [high, low, valley] : [low, high, valley]);
  }

  // Fascia and a flat soffit along the eaves, from the roof's edge to the wall.
  const eave = (x1, x2, edge, wall) => { const d = Math.sign(wall - edge), box = (p, q, ...zs) => B.box(g, 'trim', x1, x2, Math.min(p, q), Math.max(p, q), ...zs); box(edge, edge + d * 0.1, PLATE2 - 0.02, EAVE - 0.004); box(edge + d * 0.1, wall + d * 0.05, PLATE2 - 0.02, PLATE2 + 0.04); };
  eave(m1, n2, MAIN.y[0], 0); eave(37.7, w2, WING.y[0], WING.walls[0] + BRICK); for (const [k, list] of fronts) for (const [a, b] of list) eave(a, b, k.y[1], k.walls[1]);

  // A gable's edge boards, the slanted soffit behind them, and the wall, down to the roof of the block `under` it. `x` is the edge, `wall` the face of the wall, and the ends of the eaves are boxed in.
  const gable = (k, x, wall, mat, from, to, sides, under) => {
    const out = Math.sign(x - wall), pts = line(k, from, to);
    for (let i = 1; i < pts.length; i++) { const [[p, u], [q, v]] = [pts[i - 1], pts[i]]; facing(B, g, 'trim', [[x, p, u], [x, q, v], [x, q, v - t], [x, p, u - t]], [out, 0, 0]); facing(B, g, 'trim', [[x, p, u - s], [x, q, v - s], [wall, q, v - s], [wall, p, u - s]], DOWN); }
    const [rear, front] = k.walls;
    const low = PLATE2 - 0.04, [a, b] = [Math.max(from, rear), Math.min(to, front)], ends = under ? under.y.flatMap((y) => [y - 0.01, y + 0.01]) : [], foot = (y) => (under && y > under.y[0] && y < under.y[1] ? Math.min(z(under, y) - 0.15, z(k, y) - 0.1) : low);
    const cuts = [...line(k, a, b), ...(under ? line(under) : [])].map(([y]) => y).concat(ends).filter((y) => y >= a && y <= b).sort((p, q) => p - q);
    for (let i = 1; i < cuts.length; i++) { const [p, q] = [cuts[i - 1], cuts[i]]; if (q - p > 1e-6) facing(B, g, mat, [[wall, p, foot(p)], [wall, p, z(k, p) - 0.1], [wall, q, z(k, q) - 0.1], [wall, q, foot(q)]], [out, 0, 0]); }
    for (const [edge, wy] of [[k.y[0], rear], [k.y[1], front]].filter((_, i) => sides[i])) {
      facing(B, g, 'trim', [[x, edge, low + 0.02], [x, wy, low + 0.02], [x, wy, z(k, wy) - t], [x, edge, EAVE - t]], [out, 0, 0]);
      facing(B, g, 'trim', [[x, wy, low + 0.02], [wall, wy, low + 0.02], [wall, wy, z(k, wy) - s], [x, wy, z(k, wy) - s]], [0, Math.sign(wy - edge), 0]);
    }
  };
  gable(MAIN, m1, 0, 'brick', ...MAIN.y, [1, 1]); gable(MAIN, m2, 32.925, 'brick', mid(MIDDLE) - 0.05, MAIN.y[1], [0, 1], MIDDLE);
  gable(MIDDLE, n2, 38.01, 'brick', MIDDLE.y[0], mid(WING) + 0.05, [1, 0], WING); gable(WING, w2, 56, 'brick', ...WING.y, [1, 1]);
}

// Gable over a front bay, with short eave returns at its feet. Its front edge is at `edge`. Its ridge runs back to `yBack`, into the roof behind it. Where it is higher than the
// ridge there, `over` gives that ridge's height, and the gable ends above it in an upright wall with a small square window.
function frontGable(B, group, [x1, x2], wall, edge, yBack, pitch, face, over) {
  const m = (x1 + x2) / 2, half = (x2 - x1) / 2 + OVER, H = half * pitch, z = EAVE, t = 0.374 * Math.hypot(1, pitch), s = t - 0.06, yf = edge;
  const a = [m - half, z], r = [m, z + H], b = [m + half, z], end = over ? yBack - 0.25 : yBack, tail = over ? end : yBack - half;
  roofing(B, group, [[a[0], tail, a[1]], [a[0], yf, a[1]], [r[0], yf, r[1]], [r[0], end, r[1]]]);
  roofing(B, group, [[r[0], end, r[1]], [r[0], yf, r[1]], [b[0], yf, b[1]], [b[0], tail, b[1]]]);
  if (over) backGable(B, group, m, r[1], over, yBack, end, pitch, t, face); else roofing(B, group, [[b[0], tail, b[1]], [a[0], tail, a[1]], [r[0], end, r[1]]]);
  // The undersides and the edge boards stop level with the bottom of the returns, which a steep roof would pass.
  for (const [e, d] of [[a[0], 1], [b[0], -1]]) {
    const base = PLATE2 - 0.02, foot = (deep) => { const cut = Math.max(0, (base + deep - z) / pitch); return [e + d * cut, z + cut * pitch - deep]; }, [ux, uz] = foot(s), [bx, bz] = foot(t);
    facing(B, group, 'dormerTrim', [[r[0], end, r[1] - s], [r[0], yf, r[1] - s], [ux, yf, uz], [ux, end, uz]], DOWN);
    facing(B, group, 'dormerTrim', [[e, yf, bz], [bx, yf, bz], [r[0], yf, r[1] - t], [r[0], yf, r[1]], [e, yf, z]], [0, 1, 0]);
  }
  const low = PLATE2 - 0.03, top = z + H - 0.2 * pitch - 0.3, wide = (x2 - x1) / 2, foot = top - wide * pitch; // the wall goes up behind the edge boards
  B.poly(group, face, [[x1, wall, low], [x2, wall, low], [x2, wall, foot], [m, wall, top], [x1, wall, foot]]);
  for (const [p, q, e, out] of [[a[0], x1, a[0], -1], [x2, b[0], b[0], 1]]) {
    B.box(group, 'dormerTrim', p, q, wall - 0.7, yf - 0.002, PLATE2 - 0.02, PLATE2 + 0.06); B.box(group, 'dormerTrim', p, q, yf - 0.1, yf - 0.002, PLATE2 - 0.02, z - 0.02);
    facing(B, group, 'dormerTrim', [[e, wall - 0.7, PLATE2 - 0.02], [e, yf - 0.002, PLATE2 - 0.02], [e, yf - 0.002, z], [e, wall - 0.7, z]], [out, 0, 0]);
    const n = out < 0 ? x1 : x2; facing(B, group, 'dormerTrim', [[n, wall, PLATE2], [n, yf, PLATE2], [n, yf, z + OVER * pitch - s], [n, wall, z + OVER * pitch - s]], [-out, 0, 0]);
    facing(B, group, 'dormerTrim', [[e, yf - 0.05, PLATE2], [n, yf - 0.05, PLATE2], [n, yf - 0.05, z + OVER * pitch - s], [e, yf - 0.05, Math.max(PLATE2, z - s)]], [0, 1, 0]); // the front of the closed end, up behind the edge board
  }
}

// The upright back of a front gable, from the ridge behind it at height `over` up to its own at `top`: a wall at `y`, edge boards at `end`, and a window as big as the wall allows.
function backGable(B, group, m, top, over, y, end, pitch, t, face) {
  const low = over - 0.2, rise = top - over, out = (z) => Math.max(0, (z - low) / pitch), w = out(top - t + 0.1);
  if (w) facing(B, group, face, [[m - w, y, low], [m + w, y, low], [m, y, top - t + 0.1]], [0, -1, 0]);
  for (const d of [-1, 1]) facing(B, group, 'dormerTrim', [[m + d * out(top), end, low], [m, end, top], [m, end, Math.max(low, top - t)], [m + d * out(top - t), end, low]], [0, -1, 0]);
  const half = Math.min(0.5, rise * 0.15), z = over + rise * 0.07, e = Math.min(0.087, half * 0.3), box = (mat, x1, x2, z1, z2, d) => B.box(group, mat, m + x1, m + x2, y - d, y + 0.02, z + z1, z + z2);
  if (half < 0.2) return;
  box('glass', -half, half, 0, 2 * half, 0.02); box('frame', -half, half, 0, e, 0.07); box('frame', -half, half, 2 * half - e, 2 * half, 0.07); for (const x of [-half, half - e]) box('frame', x, x + e, e, 2 * half - e, 0.07);
}

// Returns the ridge's height. The slopes always rise 7 in 12, as drawn. When that would pass `maxHeight`, they stop short and a gentle 3 in 12 top carries on to a ridge at the maximum. `dormerAngle` is for the front gables alone, and `rightAngle` for the one over the garage side.
export function roof(B, P, o, dormerAngle, maxHeight, rightAngle) {
  const WING = wing(P.push), steep = 7 / 12, run = (MAIN.y[1] - MAIN.y[0]) / 2, rise = maxHeight + GRADE - EAVE, gentle = 3 / 12;
  const cap = gentle / steep, knee = run * steep <= rise ? Infinity : (rise - run * gentle) / (1 - cap), height = (d) => Math.min(d * steep, knee) + Math.max(0, d * steep - knee) * cap;
  const inward = (h) => (h <= knee ? h / steep : (knee + (h - knee) / cap) / steep); // how far in from the eaves the roof is that high
  // The front gables rise at the chosen angles, and stop at the top of the main roof. A ridge runs back until the roof behind it is that high. The one over the garage can pass the ridge behind it, and then ends there upright.
  const bays = (o.noDormers ? [] : [[P.bay4, MAIN], [P.bay3, MAIN], [P.bay5, WING]]).map(([bay, { y, walls }], i) => {
    const deep = (y[1] - y[0]) / 2, half = (bay[1] - bay[0]) / 2 + OVER, slope = Math.min(Math.tan(((i < 2 ? dormerAngle : rightAngle) * Math.PI) / 180), height(run) / half); return { bay, front: walls[1] + BAYS[i], edge: y[1] + BRICK, slope, back: y[1] - Math.min(inward(half * slope), deep), over: half * slope > height(deep) + 0.02 && EAVE + height(deep) };
  });
  B.gables = bays; const faces = bays.map((_, i) => ownWalls(o.dormer, i) ?? 'gable');
  B.section('roof', [dormerAngle, rightAngle, maxHeight, o.roofing, faces, P.push], () => { gabled(B, WING, { height, bend: knee / steep, steep, bays }); bays.forEach(({ bay, front, edge, back, slope, over }, i) => frontGable(B, 'roof', bay, front, edge + 0.004, back, slope, faces[i], over)); });
  dormers(B, bays, o.dormer, { ov: OVER, deck: o.deck });
  return EAVE + height(run);
}

// Low single-slope roof from `back` down to `eave`, with square closed ends. `wall` is the wall face under the eave,
// and `ends` lists the [x, skin] of each end wall.
export function shed(B, [x1, x2], back, wall, eave, pitch, ends = []) {
  const g = 'roofLow', z = CEIL + HEEL, zAt = (y) => z + Math.abs(eave - y) * pitch, k = 0.3, d = Math.sign(eave - back);
  roofing(B, g, d > 0 ? [[x1, back, zAt(back)], [x1, eave, z], [x2, eave, z], [x2, back, zAt(back)]] : [[x2, back, zAt(back)], [x2, eave, z], [x1, eave, z], [x1, back, zAt(back)]]);
  facing(B, g, 'trim', [[x2, back, zAt(back) - k], [x2, eave, z - k], [x1, eave, z - k], [x1, back, zAt(back) - k]], DOWN);
  for (const [x, out] of [[x1, -1], [x2, 1]]) {
    facing(B, g, 'trim', [[x, back, zAt(back) - k], [x, eave, z - k], [x, eave, z], [x, back, zAt(back)]], [out, 0, 0]);
    // The overhang is boxed in at both ends, and behind where it passes the end walls. The gutter ends against this.
    facing(B, g, 'trim', [[x, wall, CEIL - 0.04], [x, eave, CEIL - 0.04], [x, eave, z - 0.02], [x, wall, zAt(wall) - 0.02]], [out, 0, 0]);
  }
  facing(B, g, 'trim', [[x1, wall, CEIL - 0.04], [x2, wall, CEIL - 0.04], [x2, wall, zAt(wall) - 0.02], [x1, wall, zAt(wall) - 0.02]], [0, -d, 0]);
  for (const [x, skin] of ends) { const end = [[x, back, CEIL - 0.05], [x, wall, CEIL - 0.05], [x, wall, zAt(wall) - 0.02], [x, back, zAt(back) - 0.02]]; B.poly(g, skin, end); B.poly(g, skin, end.toReversed()); }
  const box = (p, q, ...zs) => B.box(g, 'trim', x1, x2, Math.min(p, q), Math.max(p, q), ...zs);
  box(wall - d * 0.1, eave, CEIL - 0.04, CEIL - 0.015); box(eave - d * 0.1, eave, CEIL - 0.04, z - 0.004);
}

// Low roof behind the house, from `back` out to `eave`, with hips at the ends that have a slope in `hips`: [left, right]. Another end is square, against a wall. `walls` gives the faces of the walls below, as [left, right, rear], where the soffits end.
export function hipped(B, [x1, x2], back, eave, pitch, hips, walls) {
  const g = 'roofLow', z = CEIL + HEEL, H = (back - eave) * pitch, [l, r] = hips.map((p) => (p ? H / p : 0)), low = CEIL - 0.04;
  roofing(B, g, [[x2, eave, z], [x1, eave, z], [x1 + l, back, z + H], [x2 - r, back, z + H]]);
  if (l) roofing(B, g, [[x1, eave, z], [x1 + l, back, z + H], [x1, back, z]].toReversed()); if (r) roofing(B, g, [[x2, eave, z], [x2 - r, back, z + H], [x2, back, z]]);
  B.box(g, 'trim', x1, x2, eave, eave + 0.1, low, z - 0.004); B.box(g, 'trim', x1, x2, eave, walls[2] + 0.05, low, low + 0.025);
  for (const [x, at, on, d] of [[x1, walls[0], l, 1], [x2, walls[1], r, -1]]) if (on) {
    const [p, q] = [x, x + d * 0.1].sort((a, b) => a - b), [u, v] = [x, at + d * 0.05].sort((a, b) => a - b); B.box(g, 'trim', p, q, eave, back, low, z - 0.004); B.box(g, 'trim', u, v, eave, back, low, low + 0.025);
    facing(B, g, 'trim', [[x, back, low], [at, back, low], [at, back, z + Math.abs(at - x) * (H / on)], [x, back, z]], [0, 1, 0]); // its end beside the wall
  } else facing(B, g, 'trim', [[x, back, z + H], [x, eave, z], [x, eave, low], [x, back, low]], [-d, 0, 0]);
}

// Deck over the garage, out to `y2`. A low curb hides the top of the skirt roof and carries the railing.
export function deck(B, y2) {
  const g = 'roofLow', { x: [x1, x2], y: [y1], z, curb, rail } = DECK, top = z + rail, c = curb + 0.1;
  B.box(g, 'concreteLight', x1 - 0.02, x2, y1 - 0.4, y2 - 0.1, z - 0.22, z);
  B.box(g, 'brick', x2, x2 + BRICK, y1, y2, CEIL, curb); B.box(g, 'trim', x1, x2, y2 - 0.15, y2, CEIL, curb);
  B.box(g, 'trim', x1, x2 + BRICK + 0.05, y2 - 0.27, y2 + 0.08, curb, c); B.box(g, 'trim', x2 - 0.05, x2 + BRICK + 0.05, y1, y2 - 0.27, curb, c);
  const yr = y2 - 0.1, xr = x2 + BRICK / 2;
  const run = (axis, at, a, b, posts) => {
    const put = (p, q, r, z1, z2) => (axis === 'x' ? B.box(g, 'rail', p, q, at - r, at + r, z1, z2) : B.box(g, 'rail', at - r, at + r, p, q, z1, z2));
    put(a, b, 0.11, top - 0.12, top); put(a, b, 0.06, c + 0.2, c + 0.3);
    for (let i = 0; i <= posts; i++) { const p = a + ((b - a) * i) / posts; put(p - 0.15, p + 0.15, 0.15, c, top + 0.08); }
    const n = Math.round((b - a) / 0.38); for (let i = 1; i < n; i++) { const p = a + ((b - a) * i) / n; put(p - 0.03, p + 0.03, 0.03, c + 0.3, top - 0.12); }
  };
  run('x', yr, x1 + 0.15, xr, 4); run('y', xr, y1 + 0.15, yr, 2);
}

// The front edge of the porch roof with its arch, from left to right, as [x, z].
export const archEdge = () => [[0, CEIL + HEEL], ...arc(PLACES[1] + 0.75, PLACES[2] - 0.75, CEIL + HEEL, 10.62), [33.42, CEIL + HEEL]];

// Front porch roof: a shed with an eyebrow arch over the entry. Its beams are as wide as the columns need, `size` times the usual.
export function porch(B, size) {
  const pitch = 0.249, top = CEIL, z = top + HEEL, yE = 57, yB = 52, [L, R] = [0, 33.42], [a, b] = [PLACES[1] + 0.75, PLACES[2] - 0.75], y1 = COLUMNS - 0.4 * size, y2 = COLUMNS + 0.4 * size, [first, last] = [PLACES[0], PLACES.at(-1)];
  shed(B, [L, a], yB, yB, yE, pitch); shed(B, [b, R], yB, yB, yE, pitch);
  const outer = arc(a, b, z, 10.62), mid = arc(a, b, top, 9.95), under = arc(a, b, 8.5, 9.46), zAt = (y) => z + (yE - y) * pitch, meet = (h) => yE - (h - z) / pitch;
  // The arch keeps the shed's shingle courses. Faces this steep sideways would otherwise turn the shingles on end.
  const course = (p) => ({ p, uv: [p[0] - CX, (zAt(p[1]) * pitch - (p[1] - CY)) / Math.hypot(1, pitch)] });
  for (let i = 0; i < outer.length - 1; i++) {
    const [[p, u], [q, v]] = [outer[i], outer[i + 1]], [[, c], [, d]] = [mid[i], mid[i + 1]];
    roofing(B, 'roofLow', [[p, yB, zAt(yB)], [p, meet(u), u], [q, meet(v), v], [q, yB, zAt(yB)]]);
    B.decal('roofLow', 'shingleLow', [[p, meet(u), u], [p, yE, u], [q, yE, v], [q, meet(v), v]].map(course));
    if (seamed(B, 'roofLow')) for (let k = Math.ceil((p - CX) / SEAM); k * SEAM < q - CX; k++) { const x = CX + k * SEAM, h = u + ((v - u) * (x - p)) / (q - p); seam(B, 'roofLow', [x, meet(h), h], [x, yE, h], [1, 0], [0, 0, 1]); }
    B.poly('roofLow', 'trim', [[q, yB, d], [q, yE, d], [p, yE, c], [p, yB, c]]);
  }
  B.prism('roofLow', 'trim', [...outer.map(([x, u]) => [x, u - 0.03]), ...mid.toReversed()], yE - 0.1, yE + 0.02);
  B.prism('roofLow', 'trim', [...mid, ...under.toReversed()], y1, y2);
  B.box('roofLow', 'trim', first - 0.5 * size, a, y1, y2, 8.5, top); B.box('roofLow', 'trim', b, last + 0.5 * size, y1, y2, 8.5, top);
  for (const x of [first, last]) B.box('roofLow', 'trim', x - 0.35 * size, x + 0.35 * size, yB, y1 + 0.1, 8.5, top - 0.02);
}

// Roof over the dining room and the back porch beside it, with the porch's ceiling and the beams that its corner post carries.
const POST = { x: 1, y: -4.44, half: 0.21 };
export function diningRoof(B, { d, dz }) {
  const side = 16.16 - d, wall = -5 + dz, y = POST.y + dz, w = 0.3, g = 'roofLow';
  hipped(B, [-1.03, 32.98 - d], 0, -6 + dz, 0.178, [0.25, 0.25], [0, 32.01 - d, wall]);
  B.box(g, 'trim', -0.93, side, wall, 0, CEIL - 0.04, CEIL - 0.015);
  B.box(g, 'trim', POST.x - w, side, y - w, y + w, 8.5, CEIL - 0.03); B.box(g, 'trim', POST.x - w, POST.x + w, y + w, 0, 8.5, CEIL - 0.03);
}
// The plain square post at that corner, on a pad of stone.
export function patioPost(B, { dz }) {
  const y = POST.y + dz, box = (m, r, z1, z2) => B.box('site', m, POST.x - r, POST.x + r, y - r, y + r, z1, z2), r = POST.half;
  box('stone', r + 0.12, GRADE - 0.3, -1.15); box('trim', r + 0.06, -1.15, -0.75); box('trim', r, -0.75, 8.5); box('trim', r + 0.05, 8.2, 8.42);
}
