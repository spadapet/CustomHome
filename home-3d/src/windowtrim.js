import { BRICK, CEIL, FLOOR2, GRADE, PLATE2, joined } from './plan.js';

// Styles by group, for every window in the brick and the doors on the sides and back. The windows in the front gables have trim of their own (`dormers.js`).
export const WINDOW_TRIMS = {
  Brick: [
    ['none', 'Plain brick wall, no trim'], ['soldier', 'Upright bricks'], ['edge', 'One row of bricks on edge'], ['double', 'Two rows of bricks on edge'], ['fan', 'Fanned bricks'], ['arch', 'Low brick arch'], ['stepped', 'Upright bricks with a stepped cap'], ['frame', 'Bricks all around'], ['longFrame', 'Long bricks all around'],
  ],
  'Brick and stone': [['key', 'Upright bricks, stone keystone'], ['fanKey', 'Fanned bricks, stone keystone'], ['stoneSill', 'Upright bricks, stone sill'], ['blocks', 'Upright bricks, stone end blocks'], ['archKey', 'Brick arch, stone keystone']],
  Stone: [
    ['lintel', 'Plain stone'], ['slim', 'Slim stone'], ['stoneKey', 'Stone with a keystone'], ['voussoir', 'Fanned stone blocks'], ['cap', 'Stone with a stepped cap'], ['joints', 'Separate stone blocks'], ['surround', 'Stone all around'], ['quoin', 'Stone all around, stepped sides'], ['sill', 'Stone sill only'],
  ],
  'Painted trim': [['flat', 'Flat boards'], ['craftsman', 'Craftsman'], ['crown', 'Crown'], ['dentil', 'Crown with dentils'], ['peak', 'Low peak'], ['layered', 'Layered frame']],
  Timber: [['beam', 'Timber beam'], ['strapped', 'Timber beam with iron straps'], ['timber', 'Timber all around']],
  Metal: [['steel', 'Steel beam'], ['box', 'Thin metal frame'], ['ledge', 'Thin metal ledge']],
};
export const WINDOW_TRIM_VIEW = { id: 'windowTrim', level: 'all', at: [8.5, 0, 4.8], from: [6, -13, 5.4] };
const GROUP = Object.fromEntries(Object.entries(WINDOW_TRIMS).flatMap(([g, list]) => list.map(([id]) => [id, g])));
export const allBrick = (style) => GROUP[style] === 'Brick'; // then the color choice is for the bricks
const SUITS = { 'Brick and stone': 'Limestone', Stone: 'Limestone', 'Painted trim': 'Same as roof trim', Timber: 'Natural cedar', Metal: 'Black' };
export const trimColor = (style) => SUITS[GROUP[style]]; // the "Suits the style" color, or none for the house brick

// True for an opening that is framed by its own casing: the windows in the front gables, the front door and the garage doors.
export const isCased = (w, o) => (w.skin ?? 'brick') !== 'brick' || ['entry', 'garage'].includes(o.kind);

// Everything stays within 0.3 ft to each side, 0.62 above and 0.26 below an opening. The patio door, porch roof and low roofs leave no more.
const SIDE = 0.3, HEAD = 0.62, FOOT = 0.26, COURSE = 5.33 / 24, LONG = 2 / 3, JOINT = 0.013;

// The part of an outline to the right of `u`, or to its left when `s` is -1.
const cut = (pts, u, s) => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], e = (p[0] - u) * s, f = (q[0] - u) * s, k = e / (e - f); return [...(e >= 0 ? [p] : []), ...(e * f < 0 ? [[u, p[1] + (q[1] - p[1]) * k]] : [])]; });

// A front gable's window has its own wall `depth` and materials, and `lift` is how much farther out its trim stands at a height, to clear what is on that wall.
function opening(B, group, w, o, base, [low, high], style, { depth = BRICK, mats = {}, lift } = {}) {
  const alongX = w.side === 'E' || w.side === 'W', out = w.side === 'W' || w.side === 'S' ? 1 : -1, flip = w.side === 'E' || w.side === 'S', face = w.f + out * BRICK;
  const { a, b } = o, s = o.s + base, h = o.h + base, mid = (a + b) / 2, isWin = o.kind === 'window' || o.kind === 'picture', IN = -depth, { left, right } = joined(w.ops, o), beside = (n) => n.s + base - FOOT;
  // `u` runs along the wall, `d` out from the face of the brick. A window that carries on into the other floor's wall is cut where the floors meet.
  // Beside an opening that touches this one, nothing goes past the line between them, so a sill can't stop the patio door.
  const box = (mat, u1, u2, d1, d2, z1, z2) => {
    for (const [n, past, p, q] of [[left, u1 < a, Math.max(u1, a + 0.006), u2], [right, u2 > b, u1, Math.min(u2, b - 0.006)]]) if (n && past && z2 > beside(n)) { const under = z1 < beside(n) && box(mat, u1, u2, d1, d2, z1, beside(n)); return p < q && box(mat, p, q, d1, d2, Math.max(z1, beside(n)), z2) || under; }
    z1 = Math.max(z1, low); z2 = Math.min(z2, high); if (z1 >= z2) return false; mat = mats[mat] ?? mat; if (lift && d2 > 0) d2 += lift(z2); const [p, q] = [face + out * d1, face + out * d2].sort((m, n) => m - n);
    alongX ? B.box(group, mat, u1, u2, p, q, z1, z2) : B.box(group, mat, p, q, u1, u2, z1, z2); return true;
  };
  // A block with any outline, listed counterclockwise as [u, z] with `u` to the right.
  const block = (mat, pts, d1, d2) => {
    if (left) pts = cut(pts, a, 1); if (right) pts = cut(pts, b, -1); if (pts.length < 3) return false;
    const m = pts.reduce((t, [, z]) => t + z, 0) / pts.length; if (m < low || m > high) return false; mat = mats[mat] ?? mat; if (lift) d2 += lift(Math.max(...pts.map(([, z]) => z)));
    const at = ([u, z], d) => (alongX ? [u, face + out * d, z] : [face + out * d, u, z]), tris = [], add = (...p) => tris.push(...(flip ? p.toReversed() : p).map(([p2, d]) => at(p2, d)));
    for (let i = 1; i < pts.length - 1; i++) add([pts[0], d2], [pts[i], d2], [pts[i + 1], d2]);
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; add([p, d1], [q, d1], [q, d2]); add([p, d1], [q, d2], [p, d2]); });
    B.tris(group, mat, tris); return true;
  };
  // Gives a brick one of the 64 tones in the picture, the same one each time.
  const tone = (u, z) => { const n = Math.abs(Math.imul(Math.round(u * 50) + 7919 * Math.round(z * 50), 2654435761) >>> 8), { uv } = B.last(group, 'lintelBrick'); for (let i = 0; i < uv.length; i += 2) { uv[i] = (n % 8) + 0.5; uv[i + 1] = ((n >> 3) % 8) + 0.5; } };
  const OUT = 0.035, bed = (d) => d - 0.018; // mortar sits behind the face of the bricks
  // A row of bricks side by side, or a stack of them.
  const course = (u1, u2, z1, z2, d = OUT, back = -0.02) => {
    if (!box('lintelMortar', u1 + 0.004, u2 - 0.004, back, bed(d), z1, z2 - 0.018)) return; const n = Math.max(1, Math.round((u2 - u1) / COURSE)), k = (u2 - u1) / n;
    for (let i = 0; i < n; i++) if (box('lintelBrick', u1 + i * k + (i ? JOINT : 0), u1 + (i + 1) * k - (i < n - 1 ? JOINT : 0), back + 0.01, d, z1 + JOINT, z2 - 0.004)) tone(u1 + i * k, z1);
  };
  const stack = (u1, u2, z1, z2) => { box('lintelMortar', u1, u2, -0.02, bed(OUT), z1, z2); const n = Math.round((z2 - z1) / COURSE), k = (z2 - z1) / n; for (let i = 0; i < n; i++) if (box('lintelBrick', u1 + 0.004, u2 - 0.004, -0.01, OUT, z1 + i * k + JOINT, z1 + (i + 1) * k - JOINT)) tone(u1, z1 + i * k); };
  // Long bricks with wide joints that show from the street: lying end to end, or standing on top of each other with `up`. On a sill the bricks' tops show.
  const long = (up, u1, u2, z1, z2, d = OUT, back = -0.02) => {
    const e = 0.019, sill = d > OUT; box('lintelMortar', u1, u2, back, d - 0.025, z1, z2 - (sill ? 0.022 : 0)); const [from, to] = up ? [z1, z2] : [u1, u2], n = Math.max(1, Math.round((to - from) / LONG)), k = (to - from) / n;
    for (let i = 0; i < n; i++) { const p = from + i * k, q = p + k; if (up ? box('lintelBrick', u1 + e, u2 - e, back + 0.01, d, p + e, q - e) : box('lintelBrick', p + e, q - e, back + 0.01, d, z1 + e, z2 - (sill ? 0 : e))) tone(up ? u1 : p, up ? p : z1); }
  };
  // Blocks that lean outward from the middle.
  const fan = (n, top, blocks, d) => {
    const put = (i, j, e, z1, z2) => { const u = (k, z) => { const t = (z - h) / (top - h), l = a - SIDE * t, r = b + SIDE * t; return l + ((r - l) * k) / n; }; return [[u(i, z1) + e, z1], [u(j, z1) - e, z1], [u(j, z2) - e, z2], [u(i, z2) + e, z2]]; };
    block(blocks ? 'lintelShade' : 'lintelMortar', put(0, n, blocks ? 0.02 : 0, h, top - 0.012), -0.02, d - 0.02);
    for (let i = 0; i < n; i++) if (block(blocks ? 'lintel' : 'lintelBrick', put(i, i + 1, blocks ? 0.008 : JOINT, h + 0.004, top - 0.004), -0.01, d) && !blocks) tone(a + i * 0.3, h);
  };
  const arch = () => {
    const rise = 0.3, thick = HEAD - rise, half = (b - a) / 2, R = (half * half + rise * rise) / (2 * rise), end = Math.asin(half / R), at = (t, r) => [mid + Math.sin(t) * r, h + rise - R + Math.cos(t) * r], n = Math.round((2 * end * R) / COURSE);
    const ring = (t1, t2, r1, r2) => [at(t1, r1), at(t2, r1), at(t2, r2), at(t1, r2)];
    for (let i = 0; i < n; i++) { const t1 = -end + (2 * end * i) / n, t2 = t1 + (2 * end) / n, e = JOINT / R; block('lintelMortar', ring(t1, t2, R, R + thick), -0.02, bed(OUT)); if (block('lintelBrick', ring(t1 + e, t2 - e, R + 0.004, R + thick - 0.004), -0.01, OUT)) tone(mid + t1 * R, h); }
  };
  const keystone = (d = 0.11) => [['lintelShade', 0.018, d - 0.035], ['lintel', 0, d]].forEach(([mat, e, d2]) => block(mat, [[mid - 0.16 - e, h - 0.03], [mid + 0.16 + e, h - 0.03], [mid + 0.27 + e, h + HEAD], [mid - 0.27 - e, h + HEAD]], -0.02 - e / 9, d2));

  const brickSill = () => { if (isWin) course(a - 0.11, b + 0.11, s - FOOT, s + 0.012, 0.09, IN + 0.03); };
  const sill = (tall = FOOT, wide = 0.22, d = 0.12) => { if (isWin) box('lintel', a - wide, b + wide, IN, d, s - tall, s + 0.02); };
  const head = (tall = HEAD, wide = SIDE, d = 0.05, from = 0) => box('lintel', a - wide, b + wide, -0.02, d, h - 0.02 + from, h + tall);
  const sides = (wide, d, from = s, mat = 'lintelUp') => { for (const [p, q] of [[a - wide, a], [b, b + wide]]) box(mat, p, q, -0.02, d, from, h); };
  // Stone that goes back to the window's frame, so no brick shows inside it. None where another opening touches this one.
  const lining = (mat, d, z1, z2, t = 0.02) => { for (const [n, p, q] of [[left, a, a + t], [right, b - t, b]]) box(mat, p, q, IN, d, z1, n ? Math.min(z2, beside(n)) : z2); };
  const ends = () => { box('lintel', a, b, IN, 0, h - 0.02, h + 0.01); if (!isWin) box('lintel', a, b, IN + 0.03, 0.05, s - 0.1, s + 0.012); }; // over it, and under a door
  const under = (tall, wide, d) => { if (isWin) box('lintel', a - wide, b + wide, IN, d, s - tall, s + 0.02); };
  const line = (z, wide, d) => box('lintelShade', a - wide, b + wide, -0.02, d, z - 0.012, z);
  const soldier = (l = a - 0.11, r = b + 0.11, z2 = h + HEAD) => course(l, r, h, z2);

  ({
    none() {},
    soldier() { soldier(); brickSill(); }, edge() { course(a - 0.11, b + 0.11, h, h + 0.31); brickSill(); }, double() { course(a - 0.11, b + 0.11, h, h + 0.31); course(a - 0.11, b + 0.11, h + 0.31, h + HEAD); brickSill(); },
    fan() { fan(2 * Math.round((b - a) / COURSE / 2) + 1, h + HEAD, false, OUT); brickSill(); }, arch() { arch(); brickSill(); },
    stepped() { soldier(a - 0.11, b + 0.11, h + 0.44); box('lintelMortar', a - 0.17, b + 0.17, -0.02, 0.075, h + 0.44, h + HEAD); const n = Math.round((b - a + 0.34) / 0.667), k = (b - a + 0.34) / n; for (let i = 0; i < n; i++) if (box('lintelBrick', a - 0.17 + i * k + (i ? JOINT : 0), a - 0.17 + (i + 1) * k - (i < n - 1 ? JOINT : 0), -0.01, 0.095, h + 0.44 + JOINT, h + HEAD)) tone(a + i * k, h + 0.44); brickSill(); },
    frame() { course(a - SIDE, b + SIDE, h, h + 0.31); stack(a - SIDE, a, s, h); stack(b, b + SIDE, s, h); if (isWin) course(a - SIDE, b + SIDE, s - FOOT, s + 0.012, 0.09, IN + 0.03); },
    longFrame() { const w = FOOT; long(false, a - w, b + w, h, h + w); long(true, a - w, a, s, h); long(true, b, b + w, s, h); if (isWin) long(false, a - w, b + w, s - w, s + 0.012, 0.09, IN + 0.03); },
    key() { soldier(); keystone(); brickSill(); }, fanKey() { fan(2 * Math.round((b - a) / COURSE / 2) + 1, h + HEAD, false, OUT); keystone(); brickSill(); }, stoneSill() { soldier(); sill(); }, archKey() { arch(); keystone(); sill(); },
    blocks() { soldier(a, b); for (const [p, q] of [[a - SIDE, a], [b, b + SIDE]]) box('lintel', p, q, -0.02, 0.07, h, h + HEAD); sill(FOOT, SIDE); },
    lintel() { head(); sill(); }, slim() { head(0.33, 0.2); sill(0.16, 0.2, 0.09); }, sill,
    stoneKey() { head(0.54); keystone(0.11); sill(); }, cap() { head(0.44); line(h + 0.44, 0.24, 0.06); box('lintel', a - 0.26, b + 0.26, -0.02, 0.12, h + 0.44, h + 0.53); box('lintel', a - SIDE, b + SIDE, -0.02, 0.19, h + 0.53, h + HEAD); sill(); },
    voussoir() { fan(2 * Math.round((b - a) / 0.9 / 2) + 1, h + HEAD, true, 0.06); sill(); },
    joints() { const n = Math.max(2, Math.round((b - a + 2 * SIDE) / 1.5)), k = (b - a + 2 * SIDE) / n; box('lintelShade', a - SIDE + 0.004, b + SIDE - 0.004, -0.02, 0.035, h, h + HEAD - 0.004); for (let i = 0; i < n; i++) box('lintel', a - SIDE + i * k + (i ? 0.009 : 0), a - SIDE + (i + 1) * k - (i < n - 1 ? 0.009 : 0), -0.02, 0.06, h - 0.02, h + HEAD); sill(); },
    surround() { head(0.42); ends(); sides(SIDE, 0.05, s, 'lintel'); lining('lintel', 0.05, s, h); under(FOOT, SIDE, 0.12); },
    quoin() { head(0.5, SIDE, 0.06); ends(); under(FOOT, SIDE, 0.12); const n = 2 * Math.round((h - s) / 0.8 / 2) || 2, k = (h - s) / n; for (let i = 0; i < n; i++) { const wide = i % 2 ? 0.17 : SIDE, e = 0.008; for (const [p, q] of [[a - wide, a], [b, b + wide]]) box('lintel', p, q, -0.02, 0.06, s + i * k + e, s + (i + 1) * k - e); lining('lintel', 0.06, s + i * k + e, s + (i + 1) * k - e); } lining('lintelShade', 0.035, s, h, 0.01); for (const [p, q] of [[a - 0.16, a - 0.012], [b + 0.012, b + 0.16]]) box('lintelShade', p, q, -0.02, 0.035, s, h); },
    flat() { head(0.34); sides(SIDE, 0.05); under(FOOT, SIDE, 0.05); under(0.07, SIDE, 0.12); },
    craftsman() { head(0.5, SIDE - 0.05, 0.07); line(h + 0.5, SIDE - 0.045, 0.08); box('lintel', a - SIDE, b + SIDE, -0.02, 0.17, h + 0.5, h + 0.58); sides(SIDE - 0.05, 0.05); under(FOOT, SIDE - 0.05, 0.05); under(0.09, SIDE, 0.15); },
    crown() { head(0.4, 0.24, 0.05); sides(0.24, 0.05); crown(); under(FOOT, 0.24, 0.05); under(0.08, SIDE, 0.14); },
    dentil() { head(0.4, 0.24, 0.05); sides(0.24, 0.05); crown(); const n = Math.round((b - a + 0.44) / 0.2), k = (b - a + 0.44) / n; for (let i = 0; i < n; i++) box('lintel', a - 0.22 + (i + 0.25) * k, a - 0.22 + (i + 0.75) * k, 0.04, 0.1, h + 0.29, h + 0.385); under(FOOT, 0.24, 0.05); under(0.08, SIDE, 0.14); },
    peak() { head(0.24, 0.24, 0.05); sides(0.24, 0.05); line(h + 0.24, 0.245, 0.06); const l = a - SIDE, r = b + SIDE, z = h + 0.24; block('lintel', [[l + 0.05, z], [r - 0.05, z], [mid, h + 0.57]], -0.02, 0.07); box('lintel', l, r, -0.02, 0.15, z, z + 0.05);
      for (const [p, q] of [[l, mid], [mid, r]]) { const y = (u) => z + 0.05 + (u === mid ? HEAD - 0.29 - 0.05 : 0); block('lintel', [[p, y(p) - 0.03], [q, y(q) - 0.03], [q, y(q) + 0.05], [p, y(p) + 0.05]], -0.02, 0.15); } under(FOOT, 0.24, 0.05); under(0.08, SIDE, 0.14); },
    layered() { for (const [wide, tall, d] of [[SIDE, 0.34, 0.1], [0.2, 0.235, 0.065], [0.1, 0.12, 0.035]]) { const inner = wide - 0.1; box('lintel', a - wide, b + wide, -0.02, d, h + tall - 0.115, h + tall); for (const [p, q] of [[a - wide, a - inner], [b + inner, b + wide]]) box('lintelUp', p, q, -0.02, d, isWin ? s - 0.02 : s, h + tall); } under(FOOT, SIDE, 0.1); under(0.08, SIDE, 0.15); },
    beam() { beam(); timberSill(); },
    strapped() { beam(); for (const u of [a - 0.02, b + 0.02]) { box('matteBlack', u - 0.09, u + 0.09, -0.02, 0.225, h - 0.012, h + 0.592); for (const z of [0.14, 0.44]) box('matteBlack', u - 0.03, u + 0.03, 0.2, 0.245, h + z - 0.03, h + z + 0.03); } timberSill(); },
    timber() { beam(); sides(0.24, 0.12); timberSill(); },
    steel() { const l = a - SIDE, r = b + SIDE; box('lintel', l, r, -0.02, 0.03, h, h + 0.56); for (const z of [0, 0.5]) box('lintel', l, r, -0.02, 0.17, h + z, h + z + 0.06); const n = Math.max(2, Math.round((b - a) / 1.6) + 1); for (let i = 0; i < n; i++) { const u = a - 0.12 + ((b - a + 0.24) * i) / (n - 1); for (const z of [0.18, 0.38]) box('lintel', u - 0.028, u + 0.028, 0.02, 0.055, h + z - 0.028, h + z + 0.028); } under(0.07, 0.1, 0.12); },
    box() { const t = 0.05, d = 0.24; box('lintel', a - t, b + t, -0.02, d, h, h + t); for (const [p, q] of [[a - t, a], [b, b + t]]) box('lintel', p, q, -0.02, d, s, h); under(t, t, d); },
    ledge() { box('lintel', a - 0.2, b + 0.2, -0.02, 0.4, h + 0.04, h + 0.1); box('lintel', a - 0.2, b + 0.2, -0.02, 0.02, h, h + 0.3); under(0.06, 0.1, 0.13); },
  })[style]();
  if (lift && !['surround', 'quoin'].includes(style)) { lining('lintel', 0.02, s, h); box('lintel', a, b, IN, 0, h - 0.02, h + 0.01); } // a gable's wall is never seen inside the trim

  function crown() { [[0.4, 0.09, 0.26], [0.45, 0.13, 0.28], [0.5, 0.17, 0.3], [0.56, 0.2, 0.3]].forEach(([z, d, wide], i, all) => box('lintel', a - wide, b + wide, -0.02, d, h + z, h + (all[i + 1]?.[0] ?? HEAD))); line(h + 0.4, 0.245, 0.06); }
  function beam() { box('lintel', a - SIDE, b + SIDE, -0.02, 0.2, h, h + 0.58); }
  function timberSill() { under(0.22, 0.24, 0.17); }
}

// The same trim around the window of a front gable: `half` its width to each side of `m`, in a wall with its face at `y`.
const ON_GABLE = { lintel: 'dormerTrim', lintelUp: 'dormerTrim', lintelShade: 'dormerTrimShade' };
export const gableTrim = (B, { m, half, y, deep, S, H }, style, lift) => { const o = { kind: 'window', a: m - half, b: m + half, s: S, h: H }; opening(B, 'f2', { side: 'W', f: y - BRICK, ops: [o] }, o, 0, [CEIL, PLATE2], style, { depth: deep, mats: ON_GABLE, lift }); };

export function windowTrims(B, P, style) {
  for (const [n, walls, base, range] of [[1, P.ext1, 0, () => [GRADE, CEIL]], [2, P.ext2, FLOOR2, (w) => [w.bottom ?? CEIL, PLATE2]]]) {
    B.section(`window trim ${n}`, [walls, style], () => { for (const w of walls) for (const o of w.ops) if (!isCased(w, o)) opening(B, `f${n}`, w, o, base, range(w), style); });
  }
}
