import * as THREE from 'three';
import { CEIL, CUBBY, RECESS } from './plan.js';
import { dice } from './shapes.js';

// Skin over a row of arches, each [v, half width, bottom, height]. A smaller `square` gives squarer shoulders.
function loft(rows, square = 0.75, n = 8) {
  const at = [], uv = [], index = [], g = new THREE.BufferGeometry(), end = ([v, , z]) => [v, 0, z, 0]; rows = [end(rows[0]), ...rows, end(rows.at(-1))]; // closed at both ends
  for (const [v, w, z, h] of rows) for (let i = 0; i <= n; i++) { const a = (Math.PI * i) / n, c = Math.cos(a), t = Math.max(0, Math.sin(a)); at.push(-w * Math.sign(c) * Math.abs(c) ** square, z + h * t ** square, v); uv.push(i / n, v); }
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * (n + 1) + i, c = a + n + 1; index.push(a, c, a + 1, a + 1, c, c + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeVertexNormals(); return g;
}
const egg = (a, b, c) => new THREE.SphereGeometry(1, 10, 7).scale(a, b, c);

// ---- Things kept in the mud room. `k` scales a piece, 1 for an adult. ----
const LAST = [[-0.46, 0.06, 0.2], [-0.44, 0.105, 0.28], [-0.34, 0.13, 0.32], [-0.16, 0.13, 0.32], [0, 0.135, 0.26], [0.16, 0.155, 0.19], [0.3, 0.155, 0.16], [0.41, 0.12, 0.12], [0.46, 0.05, 0.06]]; // heel to toe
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
  const r = 0.4 * k, deep = 0.42; s.lathe(m, u, v, z - long, [[0.001, 0.02], [r * 1.08, 0], [r * 1.1, 0.08], [r * 0.98, long * 0.5], [r, long - 0.42], [r * 0.82, long - 0.22], [r * 0.4, long - 0.06], [0.001, long - 0.02]], 18, deep);
  s.put(m, egg(0.22 * k, 0.17 * k, 0.13), u, v + 0.02, z - 0.1); s.beam('matteBlack', [u, v + r * deep + 0.03, z - long + 0.06], [u, v + r * deep - 0.01, z - 0.42], 0.022);
  for (const e of [-1, 1]) { const g = new THREE.CylinderGeometry(0.12 * k, 0.095 * k, long * 0.68, 10).rotateZ(e * 0.1); s.put(m, g, u + e * (r + 0.02), v + 0.03, z - 0.26 - long * 0.34); s.put(m, egg(0.14 * k, 0.125 * k, 0.13 * k), u + e * (r + 0.01 - long * 0.034), v + 0.03, z - 0.27); s.box('matteBlack', u + e * r * 0.55 - 0.012, u + e * r * 0.55 + 0.012, v + r * deep * 0.7, v + r * deep * 0.93, z - long * 0.72, z - long * 0.72 + 0.4 * k); }
}
function backpack(s, u, v, z, m, trim) { // hanging by its loop from `z`
  s.round(m, u - 0.42, u + 0.42, v, v + 0.44, z - 1.62, z - 0.2, 0.17); s.round(m, u - 0.33, u + 0.33, v + 0.36, v + 0.6, z - 1.52, z - 0.86, 0.1); s.beam(trim, [u - 0.29, v + 0.595, z - 0.98], [u + 0.29, v + 0.595, z - 0.98], 0.025);
  s.beam(trim, [u - 0.33, v + 0.442, z - 0.62], [u + 0.33, v + 0.442, z - 0.62], 0.025); for (const e of [-1, 1]) { s.beam(trim, [u + e * 0.09, v + 0.12, z - 0.24], [u, v + 0.2, z + 0.02], 0.04); s.beam(trim, [u + e * 0.36, v + 0.02, z - 0.3], [u + e * 0.42, v + 0.02, z - 1.5], 0.1, 0.03); }
}
function tote(s, u, v, z, m) { s.round(m, u - 0.42, u + 0.42, v, v + 0.34, z - 1.78, z - 0.78, 0.08); for (const e of [-0.28, 0.28]) s.beam(m, [u + e, v + 0.17, z - 0.83], [u + e * 0.4, v + 0.17, z], 0.05); }
function beanie(s, u, v, z, m, cuff, pom) { s.lathe(m, u, v, z, [[0.26, 0.1], [0.255, 0.2], [0.2, 0.33], [0.1, 0.4], [0.001, 0.415]], 16); s.lathe(cuff, u, v, z, [[0.25, 0], [0.285, 0.02], [0.285, 0.12], [0.25, 0.145]], 16); if (pom) s.put('boucle', egg(0.09, 0.085, 0.09), u, v, z + 0.45); }
function cap(s, u, v, z, m) { s.lathe(m, u, v, z, [[0.27, 0], [0.27, 0.1], [0.23, 0.21], [0.12, 0.29], [0.001, 0.31]], 16); s.put(m, egg(0.2, 0.022, 0.25), u, v + 0.26, z + 0.035); }
function helmet(s, u, v, z, m) { s.put(m, loft([[-0.42, 0.06, 0.12, 0.1], [-0.38, 0.2, 0.05, 0.3], [-0.22, 0.3, 0.02, 0.45], [0, 0.32, 0.02, 0.5], [0.22, 0.29, 0.05, 0.42], [0.38, 0.19, 0.1, 0.24], [0.43, 0.05, 0.14, 0.08]], 0.85, 12), u, v, z); for (const e of [-0.13, 0, 0.13]) { const y = 0.5 - Math.abs(e) * 0.35; s.beam('matteBlack', [u + e, v + 0.05, z + y + 0.015], [u + e * 0.9, v + 0.3, z + y - 0.13], 0.06, 0.03); } }
function ball(s, u, v, z, r, m, seam) { s.ball(m, u, v, z + r, r); for (const [x, y] of [[0, 0], [0, Math.PI / 2], [Math.PI / 2, 0]]) s.put(seam, new THREE.TorusGeometry(r, 0.012, 4, 28).rotateY(y + 0.5).rotateX(x), u, v, z + r); }
function shoeBox(s, u, v, z, m, lid, h = 0.4) { s.box(m, u - 0.52, u + 0.52, v - 0.38, v + 0.3, z, z + h); s.box(lid, u - 0.54, u + 0.54, v - 0.4, v + 0.32, z + h - 0.12, z + h + 0.01); }
function duffel(s, u, v, z, m, trim) { s.round(m, u - 0.56, u + 0.56, v - 0.36, v + 0.36, z, z + 0.68, 0.26); for (const e of [-0.26, 0.26]) s.round(trim, u + e - 0.035, u + e + 0.035, v - 0.375, v + 0.375, z + 0.02, z + 0.7, 0.26); s.beam(trim, [u - 0.26, v + 0.34, z + 0.6], [u - 0.12, v + 0.42, z + 0.42], 0.05); s.beam(trim, [u - 0.13, v + 0.42, z + 0.42], [u + 0.13, v + 0.42, z + 0.42], 0.05); s.beam(trim, [u + 0.12, v + 0.42, z + 0.42], [u + 0.26, v + 0.34, z + 0.6], 0.05); }

const HAND = (() => { // open glove, fingers up
  const p = [[-0.1, 0], [0.1, 0], [0.13, 0.16], [0.23, 0.3], [0.2, 0.36], [0.15, 0.33], [0.13, 0.28]]; [0.56, 0.63, 0.61, 0.52].forEach((tip, i) => { const x = 0.13 - i * 0.066; p.push([x, tip - 0.03], [x - 0.015, tip], [x - 0.04, tip], [x - 0.056, tip - 0.03], [x - 0.06, 0.34]); });
  return new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a, b)));
})();
function glove(s, u, v, z, m, spin) {
  const lay = (g) => g.rotateX(-Math.PI / 2).rotateY(spin); s.put(m, lay(new THREE.ExtrudeGeometry(HAND, { depth: 0.05, bevelEnabled: false }).translate(0, -0.3, 0)), u, v, z, false);
  s.put('charcoal', lay(new THREE.BoxGeometry(0.23, 0.12, 0.065).translate(0, -0.3, 0.027)), u, v, z, false);
}

// ---- Wire pull-out basket on side runners: Rev-A-Shelf CB-182007CR, 18" wide, 20" deep and 7" high. ----
const WIRE = { w: 1.5, d: 20 / 12, h: 7 / 12 };
function wireBasket(s, u, v, z, fill) { // `v` is its front
  const { d, h } = WIRE, a = u - WIRE.w / 2 + 0.045, b = u + WIRE.w / 2 - 0.045, back = v - d, wire = (p, q, t = 0.014) => s.beam('bar', p, q, t);
  const across = 14, along = 13; for (let i = 0; i <= across; i++) { const x = a + ((b - a) * i) / across; wire([x, v, z + h], [x, v, z]); wire([x, v, z], [x, back, z]); wire([x, back, z], [x, back, z + h]); }
  for (let i = 1; i < along; i++) { const y = back + (d * i) / along; for (const x of [a, b]) wire([x, y, z], [x, y, z + h]); if (i % 3 === 0) wire([a, y, z - 0.012], [b, y, z - 0.012]); }
  for (const [y, t] of [[z + h, 0.032], [z + h * 0.5, 0.018], [z, 0.024]]) { for (const x of [a, b]) wire([x, back, y], [x, v, y], t); for (const e of [back, v]) wire([a - t / 2, e, y], [b + t / 2, e, y], t); }
  for (const e of [-1, 1]) { const x = u + e * (WIRE.w / 2 - 0.018); s.box('steel', x - 0.018, x + 0.018, back, v - 0.03, z + h - 0.13, z + h - 0.03); }
  fill(a + 0.03, b - 0.03, back + 0.04, v - 0.04, z + 0.015);
}
const FILL = {
  socks: (s, r) => (a, b, c, d, z) => { const set = ['ivory', 'charcoal', 'denim', 'rust', 'cream', 'moss', 'clay']; for (let k = 0; k < 2; k++) for (let i = 0; i < 5 - k; i++) for (let j = 0; j < 5 - k; j++) { const p = (i + 0.5 + k / 2) / 5, q = (j + 0.5 + k / 2) / 5; s.put(set[Math.floor(r() * set.length)], egg(0.13, 0.105, 0.16).rotateY(r() * 1.4 - 0.7), a + (b - a) * p, c + (d - c) * q, z + 0.11 + k * 0.17); } },
  gloves: (s, r) => (a, b, c, d, z) => { const set = ['denim', 'rust', 'leather', 'moss', 'cream', 'apple']; for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) for (const e of [0, 1]) { const m = set[(k * 2 + i + e) % set.length]; glove(s, a + 0.24 + ((b - a - 0.48) * i) / 2, c + 0.36 + e * (d - c - 0.72), z + k * 0.075, m, (r() - 0.5) * 0.7 + (e ? 0 : Math.PI)); } },
  hats: (s) => (a, b, c, d, z) => { const l = a + 0.33, q = b - 0.33, m = (a + b) / 2; beanie(s, l, d - 0.32, z, 'rust', 'cream', true); cap(s, q, d - 0.58, z, 'denim'); beanie(s, l + 0.03, d - 0.94, z, 'moss', 'moss'); beanie(s, q, c + 0.32, z, 'charcoal', 'cream', true); beanie(s, m - 0.05, c + 0.3, z + 0.02, 'cream', 'denim'); },
};

// The storage wall. `s` looks along it, so `u` is the plan's y, from the closet to the garage door.
export function cubbies(s, F, P) {
  const start = 9.83 + P.py, end = RECESS - 0.5, corner = P.closet.y[1] + 0.42, D = 45.64 - CUBBY, top = CEIL - 0.02, t = 0.0625, r = dice(41);
  const tall = end - WIRE.w - 2 * t, w = (tall - corner) / 4; // shelving at the garage end has an 18" opening; the cubby by the closet also takes the space behind the closet's side wall
  const edge = [start, 1, 2, 3, 4].map((v, i) => (i ? corner + i * w : v)), H = [6.3, 7.62], UP = 1.42, m = 'sage';
  s.box(m, start, end, 0, 0.05, 0, top); s.box(m, start, start + 0.04, 0, D - 0.01, 0, top); s.box(m, start, tall, 0, D - 0.12, 0, 0.18);
  const boards = Math.round((tall - start) / 0.3), b = (tall - start) / boards; for (let i = 0; i < boards; i++) s.box(m, start + i * b + 0.015, start + (i + 1) * b - 0.015, 0.05, 0.085, 1.6, H[0] - 0.1);
  s.round('board', start, tall, 0.02, D - 0.005, 1.46, 1.6, 0.03); s.round('board', corner, tall, D - 0.1, D + 0.03, 1.46, 1.6, 0.03); s.box(m, start, tall, 0.08, 0.13, 5.0, 5.4);
  for (const z of H) s.box(m, start, tall, 0, UP, z - 0.08, z); s.box(m, start, tall, 0, UP + 0.02, top - 0.22, top);
  for (const u of edge.slice(1, -1)) { s.box(m, u - 0.035, u + 0.035, 0, D - 0.03, 0, 1.46); s.box(m, u - 0.035, u + 0.035, 0, UP, 1.6, top); }
  const mid = edge.slice(1).map((e, i) => (edge[i] + e) / 2), hook = (u) => { s.beam('brass', [u, 0.13, 5.24], [u, 0.42, 5.28], 0.05); s.ball('brass', u, 0.44, 5.3, 0.055); s.beam('brass', [u, 0.13, 5.12], [u, 0.3, 5.06], 0.04); };
  for (const u of [edge[0] + 0.58, mid[0], edge[1] - 0.6, ...mid.slice(1).flatMap((c) => [c - 0.3, c + 0.3])]) hook(u);

  // Coats and bags on the hooks.
  coat(s, edge[1] - 0.6, 0.42, 5.3, 'rust', 2.7, 0.88); coat(s, edge[0] + 0.58, 0.42, 5.3, 'charcoal', 3.2, 0.92); coat(s, mid[1], 0.42, 5.3, 'denim', 2.2, 0.95); backpack(s, mid[2], 0.2, 5.28, 'moss', 'leather'); coat(s, mid[3] - 0.06, 0.42, 5.3, 'cream', 2.3, 0.95);
  // Shoes under the bench, two rows where a shelf divides the space.
  const row = (i, z, v, list) => { const [a, b] = [i ? edge[i] : corner - 0.35, edge[i + 1]], n = list.length; list.forEach(([m2, sole, k], j) => pair(s, a + ((b - a) * (j + 0.5)) / n, v, z, m2, sole, k)); };
  for (const i of [0, 2]) s.box(m, edge[i] + 0.03, edge[i + 1] - 0.03, 0, D - 0.18, 0.8, 0.85);
  row(0, 0.18, 1.35, [['charcoal', 'ivory', 0.98], ['leather', 'tire', 1], ['denim', 'ivory', 0.92]]); row(0, 0.85, 1.32, [['ivory', 'cream', 0.9], ['rust', 'ivory', 0.88], ['moss', 'ivory', 0.92]]);
  boots(s, mid[1] - 0.31, 1.3, 0.18, 'leather', 'boucle', 0.92); pair(s, mid[1] + 0.33, 1.38, 0.18, 'apple', 'ivory', 0.88);
  row(2, 0.18, 1.35, [['ivory', 'denim', 0.88], ['matteBlack', 'ivory', 0.9]]); row(2, 0.85, 1.32, [['sage', 'ivory', 0.84], ['rust', 'cream', 0.84]]);
  pair(s, mid[3] - 0.32, 1.38, 0.18, 'denim', 'ivory', 0.88); boots(s, mid[3] + 0.31, 1.3, 0.18, 'lemon', 'lemon', 0.88);
  // Sports gear, spare shoes and blankets above.
  helmet(s, edge[0] + 0.5, 0.85, H[0], 'denim'); helmet(s, edge[0] + 1.22, 0.9, H[0], 'ivory'); pair(s, edge[1] - 0.38, 0.88, H[0], 'leather', 'tire', 0.95);
  shoeBox(s, mid[1], 0.95, H[0], 'clay', 'rust'); shoeBox(s, mid[1] + 0.02, 0.93, H[0] + 0.41, 'crock', 'crock', 0.36); pair(s, mid[2] - 0.31, 0.88, H[0], 'charcoal', 'ivory', 0.88); pair(s, mid[2] + 0.31, 0.88, H[0], 'cream', 'ivory', 0.88);
  ball(s, mid[3] - 0.25, 0.85, H[0], 0.39, 'orange', 'matteBlack'); cap(s, mid[3] + 0.36, 0.8, H[0], 'moss');
  for (const [e, n] of [[0.62, 5], [1.7, 4]]) F.folded(s, edge[0] + e, 0.78, H[1], 0.95, 0.95, n, r, ['cream', 'couch', 'linen', 'moss']);
  duffel(s, mid[1], 0.88, H[1], 'charcoal', 'leather'); shoeBox(s, mid[2], 0.95, H[1], 'crock', 'cream'); shoeBox(s, mid[2] - 0.03, 0.94, H[1] + 0.41, 'denim', 'denim', 0.34); boots(s, mid[3] - 0.3, 0.85, H[1], 'charcoal', 'boucle', 0.9); boots(s, mid[3] + 0.32, 0.85, H[1], 'rust', 'boucle', 0.82);

  // Floor-to-ceiling shelves with three wire pull-outs: hats, gloves, socks.
  const a = tall + t, z2 = end - t, c = (a + z2) / 2, shelf = (z) => s.box(m, a, z2, 0.05, D - 0.05, z - t, z); for (const u of [tall, z2]) s.box(m, u, u + t, 0, D - 0.02, 0, top);
  s.box(m, a, z2, 0, D - 0.12, 0, 0.3); s.box(m, a, z2, 0, D - 0.02, top - 0.22, top); for (const z of [0.36, 1.5, 4.25, 5.25, H[0], H[1]]) shelf(z);
  for (const [z, what] of [[1.62, 'socks'], [2.48, 'gloves'], [3.34, 'hats']]) wireBasket(s, c, D - 0.06, z, FILL[what](s, r));
  boots(s, c - 0.36, 1.35, 0.36, 'charcoal', 'boucle', 1); boots(s, c + 0.36, 1.35, 0.36, 'moss', 'moss', 0.92);
  pair(s, c - 0.36, 1.42, 4.25, 'ivory', 'rust', 0.95); pair(s, c + 0.35, 1.42, 4.25, 'leather', 'tire', 0.95); F.folded(s, c - 0.34, 1.4, 5.25, 0.62, 0.9, 5, r, ['rust', 'cream', 'moss', 'denim']); F.folded(s, c + 0.36, 1.4, 5.25, 0.6, 0.9, 3, r, ['cream', 'couch', 'denim']);
  duffel(s, c, 1.35, H[0], 'denim', 'leather'); shoeBox(s, c, 1.5, H[1], 'cream', 'clay'); shoeBox(s, c + 0.03, 1.49, H[1] + 0.41, 'sage', 'ivory', 0.36);
}
