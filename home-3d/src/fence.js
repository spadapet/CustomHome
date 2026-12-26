import * as THREE from 'three';
import { GRADE } from './plan.js';
import { pieces } from './pieces.js';

// Wood fence, 6 ft high, along both sides and across the back, 35 ft behind the rear wall, with 9' clear on the left side and 9'-9" on the garage side. Lines are the middle of the fence, in plan feet.
const LEFT_X = -9.09, RIGHT_X = 65.84, BACK_Y = -35, LEFT_Y = 38.5, RIGHT_Y = 31.6, HIGH = 6, G = 'base';
export const YARD = { left: LEFT_X, right: RIGHT_X, back: BACK_Y, high: HIGH };
export const PAVED = RIGHT_X - 0.09; // the side pavers run up to the fence
// Pavers 2 ft wide along the inside of the fence, so that a mower stays clear of it. `outer` is at the boards and `inner` at the grass.
export const STRIP = { wide: 2, outer: { left: LEFT_X + 0.09, right: PAVED, back: BACK_Y + 0.09, front: LEFT_Y - 0.09 } };
STRIP.inner = { left: STRIP.outer.left + STRIP.wide, right: PAVED - STRIP.wide, back: STRIP.outer.back + STRIP.wide, front: STRIP.outer.front - STRIP.wide };
// The right gate is two leaves beside the garage, just behind the downspout. The left one is beside the house, across the side walk.
export const GATES = [{ y: RIGHT_Y, a: 56.36, b: 61.66, pair: true }, { y: LEFT_Y, a: -4.55, b: -0.55 }];
export const SIDE_WALK = 4.8; // width of the walk along the left side of the house

const upright = (B, x, y, top) => { const r = 0.17; B.box(G, 'cedarDark', x - r, x + r, y - r, y + r, GRADE - 0.3, GRADE + top); };
// Boards from `a` to `b`, with a rail along the top and bottom on both sides. `put` takes a material, a span along the fence, a span through it, and heights above the ground.
function boards(B, put, a, b, z1, z2) {
  const n = Math.max(1, Math.round((b - a) / 0.47)), w = (b - a) / n; put('cedarShade', a, b, -0.012, 0.012, z1, z2);
  for (let i = 0; i < n; i++) { put('cedar', a + i * w + (i ? 0.012 : 0), a + (i + 1) * w - (i < n - 1 ? 0.012 : 0), -0.035, 0.035, z1, z2); B.shiftGrain(G, 'cedar', i * 1.37 + a * 0.71, i * 2.9 + a * 1.3); }
  for (const [s, t] of [[z1 + 0.06, z1 + 0.5], [z2 - 0.5, z2 - 0.06]]) for (const e of [-1, 1]) put('cedarDark', a, b, Math.min(e * 0.03, e * 0.09), Math.max(e * 0.03, e * 0.09), s, t);
}
// A straight stretch with posts no more than 8 ft apart and a flat cap. `axis` is the direction it runs, at `c` on the other axis.
function stretch(B, axis, c, a, b) {
  const put = (m, u1, u2, d1, d2, z1, z2) => (axis === 'x' ? B.box(G, m, u1, u2, c + d1, c + d2, GRADE + z1, GRADE + z2) : B.box(G, m, c + d1, c + d2, u1, u2, GRADE + z1, GRADE + z2));
  boards(B, put, a, b, 0.12, HIGH - 0.12); put('cedarDark', a - 0.24, b + 0.24, -0.24, 0.24, HIGH - 0.12, HIGH);
  const n = Math.ceil((b - a) / 8); for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; axis === 'x' ? upright(B, u, c, HIGH - 0.12) : upright(B, c, u, HIGH - 0.12); }
}

export function fence(B) {
  const [right, left] = GATES;
  stretch(B, 'y', RIGHT_X, BACK_Y, RIGHT_Y); stretch(B, 'x', BACK_Y, LEFT_X, RIGHT_X); stretch(B, 'y', LEFT_X, BACK_Y, LEFT_Y);
  stretch(B, 'x', RIGHT_Y, right.b + 0.17, RIGHT_X); stretch(B, 'x', LEFT_Y, LEFT_X, left.a - 0.17);
  for (const [x, y] of [[right.a - 0.17, RIGHT_Y], [right.b + 0.17, RIGHT_Y], [RIGHT_X, RIGHT_Y], [LEFT_X, LEFT_Y], [left.a - 0.17, LEFT_Y], [left.b + 0.17, LEFT_Y]]) { upright(B, x, y, HIGH + 0.25); B.box(G, 'cedarDark', x - 0.23, x + 0.23, y - 0.23, y + 0.23, GRADE + HIGH + 0.25, GRADE + HIGH + 0.34); }
}

// One gate: a leaf with a brace on the back and black hardware. Both gates open into the back yard.
function gate(B, { y, a, b, pair }, open) {
  const leaf = (at, e, len) => B.hang([at, y], [e, 0], [0, -1], 88, open, () => {
    const X = (u) => at + e * u, put = (m, u1, u2, d1, d2, z1, z2) => B.box(G, m, Math.min(X(u1), X(u2)), Math.max(X(u1), X(u2)), y + d1, y + d2, GRADE + z1, GRADE + z2), top = HIGH - 0.1;
    const l = 0.04, r = len - 0.03; boards(B, (m, u1, u2, ...more) => put(m, u1, u2, ...more), l, r, 0.2, top);
    B.beam(G, 'cedarDark', [X(l + 0.15), y - 0.06, GRADE + 0.75], [X(r - 0.15), y - 0.06, GRADE + top - 0.55], 0.06, 0.38);
    for (const z of [0.48, top - 0.28]) for (const d of [0.09, -0.115]) { put('matteBlack', 0, 1.3, d, d + 0.025, z - 0.06, z + 0.06); for (const u of [0.25, 0.7, 1.15]) put('matteBlack', u - 0.025, u + 0.025, d < 0 ? d - 0.012 : d + 0.02, d < 0 ? d + 0.005 : d + 0.037, z - 0.025, z + 0.025); }
    if (pair && e > 0) return; const h = r - 0.2; // the latch is on one leaf of a pair
    for (const d of [0.035, -0.055]) put('matteBlack', h - 0.07, h + 0.07, d, d + 0.02, 2.9, 3.6); for (const d of [0.13, -0.17]) put('matteBlack', h - 0.03, h + 0.03, d, d + 0.04, 3, 3.5);
    for (const z of [3.03, 3.43]) for (const [d1, d2] of [[0.05, 0.14], [-0.14, -0.05]]) put('matteBlack', h - 0.03, h + 0.03, d1, d2, z, z + 0.05);
  });
  if (pair) { const m = (a + b) / 2; leaf(a, 1, m - a); leaf(b, -1, b - m); } else leaf(a, 1, b - a);
}
// While someone walks around, returns the gates as separate sections for `openDoor` to move.
export function gates(B, open, walk) {
  if (!walk) { B.section('gates', [open], () => GATES.forEach((g) => gate(B, g, open))); return []; }
  return GATES.map((g, i) => { const name = B.door = `door gate ${i}`; B.doorway = g; B.leaves = []; try { gate(B, g, false); return { name, at: [(g.a + g.b) / 2, g.y, GRADE], leaves: B.leaves }; } finally { B.leaves = null; } });
}

// Three 64 gallon rolling cans, 2'-1" wide, along the wall behind the garage's side door.
export function cans(B) {
  const { spot } = pieces(B, G, GRADE);
  [['canGray', 'garbage'], ['canBlue', 'recycle'], ['canGreen', 'yardWaste']].forEach(([m, sign], i) => {
    const s = spot(56.12, 16.4 - i * 2.22, Math.PI / 2, 0.07), w = 1.0, d = 2.1; // `v` runs out from the wall, so the lids open toward the walk
    const at = (t) => [w * (0.8 + 0.2 * t), 0.42 - 0.12 * t, d - 0.24 + 0.24 * t], ring = (t, z) => { const [h, p, q] = at(t); return [[-h, p, z], [h, p, z], [h, q, z], [-h, q, z]].map(([u, v, k]) => [...s.X(u, v), s.up(k)]); };
    const low = ring(0, 0.16), high = ring(1, 3.02); for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; B.poly(G, m, [low[k], low[j], high[j], high[k]]); } B.poly(G, m, low);
    s.round(m, -w - 0.05, w + 0.05, 0.25, d + 0.06, 2.9, 3.06, 0.03); s.round(m, -w - 0.04, w + 0.04, 0.2, d + 0.1, 3.08, 3.26, 0.07); s.round(m, -w * 0.72, w * 0.72, 0.4, d - 0.25, 3.22, 3.36, 0.06); s.round(m, -0.4, 0.4, d + 0.04, d + 0.17, 3.06, 3.16, 0.03);
    s.beam('dark', [-w * 0.75, 0.1, 3.0], [w * 0.75, 0.1, 3.0], 0.09); for (const e of [-0.7, 0.7]) s.beam(m, [e * w, 0.1, 3.0], [e * w, 0.34, 2.9], 0.1);
    for (const e of [-0.86, 0.86]) { s.put('tire', new THREE.CylinderGeometry(0.42, 0.42, 0.16, 24).rotateZ(Math.PI / 2), e, 0.42, 0.42); s.put('dark', new THREE.CylinderGeometry(0.2, 0.2, 0.18, 16).rotateZ(Math.PI / 2), e, 0.42, 0.42); }
    const f = (z) => { const t = (z - 0.16) / 2.86; return at(t)[2] + 0.006; }; const [z1, z2] = [1.75, 2.35], corner = (u, z, a, b) => ({ p: [...s.X(u, f(z)), s.up(z)], uv: [a, b] }); B.decal(G, sign, [corner(-0.8, z1, 0, 0), corner(0.8, z1, 1, 0), corner(0.8, z2, 1, 1), corner(-0.8, z2, 0, 1)]);
  });
}
