import * as THREE from 'three';
import { CEIL, CUBBY, RECESS } from './plan.js';
import { dice } from './shapes.js';
import { FACING, PANEL } from './pieces.js';

// Skin over a row of arches, each [v, half width, bottom, height]. A smaller `square` gives squarer shoulders.
export function loft(rows, square = 0.75, n = 8) {
  const at = [], uv = [], index = [], g = new THREE.BufferGeometry(), end = ([v, , z]) => [v, 0, z, 0]; rows = [end(rows[0]), ...rows, end(rows.at(-1))]; // closed at both ends
  for (const [v, w, z, h] of rows) for (let i = 0; i <= n; i++) { const a = (Math.PI * i) / n, c = Math.cos(a), t = Math.max(0, Math.sin(a)); at.push(-w * Math.sign(c) * Math.abs(c) ** square, z + h * t ** square, v); uv.push(i / n, v); }
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * (n + 1) + i, c = a + n + 1; index.push(a, c, a + 1, a + 1, c, c + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeVertexNormals(); return g;
}
const egg = (a, b, c) => new THREE.SphereGeometry(1, 8, 6).scale(a, b, c);

// ---- Things kept in the mud room. `k` scales a piece, 1 for an adult. ----
export const LAST = [[-0.46, 0.06, 0.2], [-0.44, 0.105, 0.28], [-0.34, 0.13, 0.32], [-0.16, 0.13, 0.32], [0, 0.135, 0.26], [0.16, 0.155, 0.19], [0.3, 0.155, 0.16], [0.41, 0.12, 0.12], [0.46, 0.05, 0.06]]; // heel to toe
function shoe(s, u, v, z, m, sole, k) {
  s.put(m, loft(LAST.map(([d, w, h]) => [d * k, w * k, 0.05 * k, h * k])), u, v, z); s.put(sole, loft(LAST.map(([d, w]) => [d * 1.03 * k, (w + 0.012) * k, 0, 0.09 * k]), 0.3), u, v, z);
  s.put('gap', egg(0.085 * k, 0.02 * k, 0.12 * k), u, v - 0.25 * k, z + 0.366 * k);
  for (const [d, h] of [[0, 0.31], [0.06, 0.287], [0.12, 0.26]]) s.beam(sole, [u - 0.06 * k, v + d * k, z + h * k], [u + 0.06 * k, v + d * k, z + h * k], 0.022 * k);
}
function boot(s, u, v, z, m, cuff, k) {
  s.put(m, loft(LAST.map(([d, w, h]) => [d * k, (w + 0.008) * k, 0.05 * k, h * k])), u, v, z); s.put('tire', loft(LAST.map(([d, w]) => [d * 1.04 * k, (w + 0.025) * k, 0, 0.1 * k]), 0.3), u, v, z);
  const ring = (p) => p.map(([r, h]) => [r * k, h * k]); s.lathe(m, u, v - 0.24 * k, z + 0.2 * k, ring([[0.13, 0], [0.13, 0.35], [0.14, 0.56], [0.12, 0.56], [0.001, 0.5]]), 14, 1.3);
  s.lathe(cuff, u, v - 0.24 * k, z + 0.68 * k, ring([[0.14, 0], [0.16, 0.03], [0.16, 0.1], [0.135, 0.13], [0.115, 0.1]]), 14, 1.3); s.lathe('gap', u, v - 0.24 * k, z + 0.74 * k, ring([[0.001, 0.01], [0.12, 0]]), 14, 1.3);
}
const pair = (s, u, v, z, m, sole = 'ivory', k = 0.9) => { for (const e of [-0.165, 0.165]) shoe(s, u + e * k, v + e * 0.1, z, m, sole, k); };
const boots = (s, u, v, z, m, cuff = 'boucle', k = 0.95) => { for (const e of [-0.18, 0.18]) boot(s, u + e * k, v - e * 0.1, z, m, cuff, k); };

function coat(s, u, v, z, m, long, k = 1) { // on a hook, zipped up
  const r = 0.4 * k, deep = 0.42, body = Math.min(long, 2.35); s.lathe(m, u, v, z - long, [[0.001, 0.02], [r * 1.08, 0], [r * 1.1, 0.08], [r * 0.98, long * 0.5], [r, long - 0.42], [r * 0.82, long - 0.22], [r * 0.4, long - 0.06], [0.001, long - 0.02]], 18, deep);
  s.put(m, egg(0.22 * k, 0.17 * k, 0.13), u, v + 0.02, z - 0.1); s.beam('matteBlack', [u, v + r * deep + 0.03, z - long + 0.06], [u, v + r * deep - 0.01, z - 0.42], 0.022);
  for (const e of [-1, 1]) { const g = new THREE.CylinderGeometry(0.12 * k, 0.095 * k, body * 0.68, 10).rotateZ(e * 0.1); s.put(m, g, u + e * (r + 0.02), v + 0.03, z - 0.26 - body * 0.34); s.put(m, egg(0.14 * k, 0.125 * k, 0.13 * k), u + e * (r + 0.01 - body * 0.034), v + 0.03, z - 0.27); s.box('matteBlack', u + e * r * 0.55 - 0.012, u + e * r * 0.55 + 0.012, v + r * deep * 0.7, v + r * deep * 0.93, z - body * 0.72, z - body * 0.72 + 0.4 * k); }
}
function backpack(s, u, v, z, m, trim, k = 1) { // hanging by its loop from `z`
  const round = (m2, a, b, c, d, e, f, r) => s.round(m2, u + a * k, u + b * k, v + c * k, v + d * k, z + e * k, z + f * k, r * k), strap = (p, q, w, t) => s.beam(trim, [u + p[0] * k, v + p[1] * k, z + p[2] * k], [u + q[0] * k, v + q[1] * k, z + q[2] * k], w * k, t && t * k);
  round(m, -0.42, 0.42, 0, 0.44, -1.62, -0.2, 0.17); round(m, -0.33, 0.33, 0.36, 0.6, -1.52, -0.86, 0.1); strap([-0.29, 0.595, -0.98], [0.29, 0.595, -0.98], 0.025);
  strap([-0.33, 0.442, -0.62], [0.33, 0.442, -0.62], 0.025); for (const e of [-1, 1]) { strap([e * 0.09, 0.12, -0.24], [0, 0.2, 0.02], 0.04); strap([e * 0.36, 0.02, -0.3], [e * 0.42, 0.02, -1.5], 0.1, 0.03); }
}
function beanie(s, u, v, z, m, cuff, pom) { s.lathe(m, u, v, z, [[0.26, 0.1], [0.255, 0.2], [0.2, 0.33], [0.1, 0.4], [0.001, 0.415]], 16); s.lathe(cuff, u, v, z, [[0.25, 0], [0.285, 0.02], [0.285, 0.12], [0.25, 0.145]], 16); if (pom) s.put('boucle', egg(0.09, 0.085, 0.09), u, v, z + 0.45); }
function cap(s, u, v, z, m) { s.lathe(m, u, v, z, [[0.27, 0], [0.27, 0.1], [0.23, 0.21], [0.12, 0.29], [0.001, 0.31]], 16); s.put(m, egg(0.2, 0.022, 0.25), u, v + 0.26, z + 0.035); }

const HAND = (() => { // open glove, fingers up
  const p = [[-0.1, 0], [0.1, 0], [0.13, 0.16], [0.23, 0.3], [0.2, 0.36], [0.15, 0.33], [0.13, 0.28]]; [0.56, 0.63, 0.61, 0.52].forEach((tip, i) => { const x = 0.13 - i * 0.066; p.push([x, tip - 0.03], [x - 0.015, tip], [x - 0.04, tip], [x - 0.056, tip - 0.03], [x - 0.06, 0.34]); });
  return new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a, b)));
})();
function glove(s, u, v, z, m, spin) {
  const lay = (g) => g.rotateX(-Math.PI / 2).rotateY(spin); s.put(m, lay(new THREE.ExtrudeGeometry(HAND, { depth: 0.05, bevelEnabled: false }).translate(0, -0.3, 0)), u, v, z, false);
  s.put('charcoal', lay(new THREE.BoxGeometry(0.23, 0.12, 0.065).translate(0, -0.3, 0.027)), u, v, z, false);
}

// What is in the pull-out baskets, from the bottom one up.
const HATS = [[['rust', 'cream', true], ['charcoal', 'cream', true], ['denim']], [['moss', 'moss'], ['cream', 'denim', true], ['charcoal', 'charcoal'], ['rust', 'cream', true]]];
const FILL = {
  socks: (s, r) => (a, b, c, d, z) => { const set = ['ivory', 'charcoal', 'denim', 'rust', 'cream', 'moss', 'clay']; for (let k = 0; k < 3; k++) for (let i = 0; i < 5 - (k % 2); i++) for (let j = 0; j < 4 - (k % 2); j++) { const p = (i + 0.5 + (k % 2) / 2) / 5, q = (j + 0.5 + (k % 2) / 2) / 4; s.put(set[Math.floor(r() * set.length)], egg(0.13, 0.105, 0.16).rotateY(r() * 1.4 - 0.7), a + (b - a) * p, c + (d - c) * q, z + 0.11 + k * 0.17); } },
  gloves: (s, r) => (a, b, c, d, z) => { const set = ['denim', 'rust', 'leather', 'moss', 'cream', 'apple']; for (let k = 0; k < 6; k++) for (let i = 0; i < 3; i++) for (const e of [0, 1]) glove(s, a + 0.24 + ((b - a - 0.48) * i) / 2, c + 0.36 + e * (d - c - 0.72), z + k * 0.075, set[(k * 2 + i + e) % set.length], (r() - 0.5) * 0.5 + (e ? 0 : Math.PI));  },
  hats: (s, r, list) => (a, b, c, d, z) => list.forEach(([m, cuff, pom], i) => { const u = a + 0.33 + (b - a - 0.66) * Math.floor(i / 2), v = cuff ? c + 0.31 + (d - c - 0.62) * (i % 2) : (c + d) / 2; if (cuff) beanie(s, u, v, z, m, cuff, pom); else cap(s, u, v - 0.18, z, m); }),
};
const BASKETS = ['socks', 'gloves', 'gloves', 'hats', 'hats'];

const COUNT = 5, CORNER = 10.58; // how many cubbies, and where they start, so that each is 16" wide inside

// The storage wall. `s` looks along it, so `u` is the plan's y, from the corner to the garage door. `side(u, v, k)` faces across it instead, out from a cubby's left wall (1) or right wall (-1). `start` is where they begin, and with `cut` the other end is only as deep as the shelves above the bench too.
export function cubbies(s, side, F, start = CORNER, cut = false) {
  const end = start + RECESS - 0.5 - CORNER, D = 45.64 - CUBBY, top = CEIL - 0.02, t = 0.0625, tall = end - t, w = (tall - start) / COUNT;
  const edge = Array.from({ length: COUNT + 1 }, (_, i) => start + i * w), H = [6.3, 7.62], UP = 1.42, m = 'builtMud', lie = Math.abs(s.X(1, 0)[0] - s.X(0, 0)[0]) > 0.5 ? m + 'Across' : m;
  s.box(m, start, end, 0, 0.05, 0, top - 0.02); s.box(m, tall, end, 0, D - 0.01, 0, cut ? 1.6 : top); if (cut) s.box(m, tall, end, 0, UP, 1.6, top); s.box(lie, start, tall, 0, D - 0.12, 0, 0.18);
  s.box(m, start - 0.03, start + 0.04, 0, D - 0.03, 0, 1.46); s.box(m, start - 0.03, start + 0.04, 0, UP, 1.6, top - 0.02); // the corner's end is only as deep as the shelves above the bench, like the walls between the cubbies
  const boards = Math.round((tall - start) / 0.3), b = (tall - start) / boards; for (let i = 0; i < boards; i++) s.box(m, start + i * b + 0.015, start + (i + 1) * b - 0.015, 0.05, 0.085, 1.6, H[0] - 0.1);
  s.round('board', start - 0.04, tall, 0.02, D - 0.005, 1.46, 1.6, 0.03); s.round('board', start - 0.04, tall, D - 0.1, D + 0.03, 1.46, 1.6, 0.03);
  for (const z of H) s.box(lie, start, tall, 0, UP, z - 0.08, z); s.box(lie, start, tall, 0, UP + 0.02, top - 0.22, top);
  for (const u of edge.slice(1, -1)) { s.box(m, u - 0.035, u + 0.035, 0, D - 0.03, 0, 1.46); s.box(m, u - 0.035, u + 0.035, 0, UP, 1.6, top - 0.02); }
  F.note('cubbies', { widths: edge.slice(1).map((e, i) => e - edge[i] - 0.07), long: end - start, deep: D, high: top, bench: 1.6, hang: H[0] - 0.08 - 1.6, shoes: 1.46 - 0.18, shelves: H, shelfDeep: UP });
  const mid = edge.slice(1).map((e, i) => (edge[i] + e) / 2);

  // Each side wall of a cubby has a jacket on a high hook and a low hook. One backpack for each of the three children and their father, in a cubby of its own; the third cubby has a very long coat instead, so no low hooks.
  const bags = [['charcoal', 'leather'], ['apple', 'charcoal'], null, ['denim', 'matteBlack'], ['lemon', 'charcoal']]; F.note('backpacks', { each: bags.map((b) => (b ? 1 : 0)) });
  const hook = (q, z) => { q.round('bronze', -0.07, 0.07, 0, 0.025, z - 0.16, z + 0.12, 0.02); q.beam('bronze', [0, 0.02, z - 0.02], [0, 0.25, z], 0.045); q.ball('bronze', 0, 0.26, z + 0.02, 0.05); };
  const wears = [['charcoal', 2.35, 1], ['rust', 2.1, 0.94], ['denim', 2.2, 0.96], ['cream', 2.3, 0.95], ['charcoal', 4.05, 1], ['boucle', 2.2, 0.94], ['leather', 2.25, 0.98], ['couch', 2, 0.88], ['moss', 2.2, 0.96], ['denim', 1.95, 0.88]];
  wears.forEach(([jacket, long, k], j) => {
    const i = j >> 1, e = j % 2 ? -1 : 1, wall = e > 0 ? edge[i] + (i ? 0.035 : 0.04) : edge[i + 1] - (i < COUNT - 1 ? 0.035 : 0), q = side(wall, 0.78, e);
    hook(q, 5.85); coat(q, 0, 0.2, 5.87, jacket, long, k); if (bags[i]) { hook(q, 3.32); if (e > 0) backpack(q, 0, 0.03, 3.3, ...bags[i], 0.8); }
  });
  // Shoes under the bench.
  const row = (i, z, v, list) => { const [a, b] = [i ? edge[i] : start + 0.1, edge[i + 1]], n = list.length; list.forEach(([m2, sole, k], j) => pair(s, a + ((b - a) * (j + 0.5)) / n, v, z, m2, sole, k)); };
  row(0, 0.18, 1.35, [['charcoal', 'ivory', 0.98], ['leather', 'tire', 1]]);
  boots(s, mid[1] - 0.31, 1.3, 0.18, 'leather', 'boucle', 0.92); pair(s, mid[1] + 0.33, 1.38, 0.18, 'apple', 'ivory', 0.88);
  row(2, 0.18, 1.35, [['ivory', 'denim', 0.88], ['matteBlack', 'ivory', 0.9]]);
  pair(s, mid[3] - 0.32, 1.38, 0.18, 'denim', 'ivory', 0.88); boots(s, mid[3] + 0.31, 1.3, 0.18, 'lemon', 'lemon', 0.88);
  row(4, 0.18, 1.35, [['denim', 'ivory', 0.92], ['cream', 'ivory', 0.86]]);
  // Spare shoes and boots above, with room left over.
  pair(s, edge[1] - 0.38, 0.88, H[0], 'leather', 'tire', 0.95);
  pair(s, mid[2] - 0.31, 0.88, H[0], 'charcoal', 'ivory', 0.88); pair(s, mid[2] + 0.31, 0.88, H[0], 'cream', 'ivory', 0.88);
  boots(s, mid[3] - 0.3, 0.85, H[1], 'charcoal', 'boucle', 0.9); boots(s, mid[3] + 0.32, 0.85, H[1], 'rust', 'boucle', 0.82);
}

// The rest wraps around the rear like the walk-in closets, in the cubbies' color: five pull-out baskets with shelves over them against the kitchen's wall,
// then one high rod for jackets, long ones too, along the rear wall, and the open corner, whose shelves run on to the side of the cubbies.
const BINS = (i, s, r) => FILL[BASKETS[i]](s, r, HATS[i % 2]);
const JACKETS = ['charcoal', 'denim', 'rust', 'moss', 'couch', 'leather', 'cream'];
export function wrap(F, west, east, back, d) {
  const wide = 18 / 12 + 2 * PANEL, look = { d, m: 'builtMud', set: JACKETS, high: false };
  F.closet(west + wide / 2, back, FACING.FRONT, [[18 / 12, 'narrow']], { ...look, d: d + 1 / 12, fill: BINS }); F.closetCorner(east, back, FACING.FRONT, FACING.LEFT, [east - west - wide, CORNER - 0.03 - back], { ...look, kind: 'long', seed: 67 });
}
// The same in the long mud room, beside the cubbies along the pantry's wall: the baskets, then the rod for jackets with shoes under it, from `x1` to the outer wall.
export function beside(F, x1, x2, back, d) {
  F.closet((x1 + x2) / 2, back, FACING.FRONT, [[18 / 12, 'narrow'], [x2 - x1 - 18 / 12 - 3 * PANEL, 'long']], { d: d + 1 / 12, m: 'builtMud', set: JACKETS, high: false, seed: 67, fill: BINS });
}
