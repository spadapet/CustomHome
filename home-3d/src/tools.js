import * as THREE from 'three';

// Tool wall along the left side of the garage. `s` faces the room with `u` 0 at the middle of the wall, `z` is up from the garage floor.
// Tools hang from `z` or stand on it. `v` is the back of a hanging tool, or the middle of a standing one.
const shape = (pts) => new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
const plate = (pts, t = 0.03) => new THREE.ExtrudeGeometry(shape(pts), { depth: t, bevelEnabled: false });
const disc = (r, t, n = 24) => new THREE.CylinderGeometry(r, r, t, n).rotateX(Math.PI / 2); // facing the room
const across = (r, t, n = 14) => new THREE.CylinderGeometry(r, r, t, n).rotateZ(Math.PI / 2); // lying along the wall
const ring = (r, t, arc = Math.PI * 2, from = 0) => new THREE.TorusGeometry(r, t, 4, 16, arc).rotateZ(from);

// ---- Hanging tools ----
function wrench(s, u, v, z, len) {
  const r = 0.035 + len * 0.045; s.put('bar', ring(r, 0.022), u, v, z - r); s.beam('bar', [u, v, z - r * 1.9], [u, v, z - len + r * 1.6], 0.03, r * 1.1); s.put('bar', ring(r, 0.03, 4.3, -0.58 - Math.PI / 2 + 1), u, v, z - len + r * 0.8);
}
function hammer(s, u, v, z, m) { s.beam(m, [u, v, z - 1.12], [u, v, z - 0.5], 0.1, 0.08); s.beam('walnut', [u, v, z - 0.52], [u, v, z - 0.06], 0.065); s.beam('metal', [u - 0.2, v, z - 0.05], [u + 0.1, v, z - 0.05], 0.1); s.put('metal', across(0.075, 0.08), u + 0.14, v, z - 0.05); s.beam('metal', [u - 0.18, v, z - 0.04], [u - 0.32, v, z - 0.14], 0.08, 0.05); }
function driver(s, u, v, z, m, len) { s.lathe(m, u, v, z - 0.36, [[0.001, 0], [0.035, 0], [0.055, 0.08], [0.045, 0.2], [0.055, 0.32], [0.001, 0.36]], 10); s.rod('bar', u, v, z - 0.36 - len, z - 0.35, 0.016, 8); }
function pliers(s, u, v, z, m) { for (const e of [-1, 1]) { s.beam(m, [u + e * 0.03, v, z - 0.3], [u + e * 0.12, v, z - 0.52], 0.055); s.beam(m, [u + e * 0.12, v, z - 0.5], [u + e * 0.09, v, z - 0.78], 0.055); s.beam('metal', [u + e * 0.045, v, z - 0.24], [u + e * 0.02, v, z], 0.05); } s.put('metal', disc(0.075, 0.06, 14), u, v, z - 0.26); }
function handSaw(s, u, v, z) { s.put('bar', plate([[-0.75, -0.14], [0.85, -0.02], [0.85, 0.32], [-0.75, 0.05]].map(([a, b]) => [a, b - 0.32]), 0.015), u, v, z, false); s.put('walnut', plate([[0.8, -0.36], [1.16, -0.42], [1.22, -0.3], [1.1, -0.1], [1.18, 0.04], [0.8, 0.02]], 0.07), u, v - 0.03, z, false); s.box('gap', u + 0.9, u + 1.03, v + 0.038, v + 0.045, z - 0.27, z - 0.12); }
function clamp(s, u, v, z, len) { s.beam('metal', [u, v, z], [u, v, z - len], 0.05, 0.08); s.beam('metal', [u, v, z - 0.05], [u, v + 0.36, z - 0.05], 0.08); s.beam('metal', [u, v, z - len * 0.6], [u, v + 0.36, z - len * 0.6], 0.08); s.rod('bar', u, v + 0.31, z - len * 0.6 - 0.35, z - len * 0.6 + 0.2, 0.02, 8); s.rod('orange', u, v + 0.31, z - len * 0.6 - 0.62, z - len * 0.6 - 0.28, 0.05, 10); }
function coil(s, u, v, z, r, m, n = 5) { s.beam('bar', [u, v - 0.06, z], [u, v + 0.3, z + 0.03], 0.04); for (let i = 0; i < n; i++) s.put(m, ring(r + (i % 2) * 0.035, 0.03).scale(0.88, 1.12, 1), u + ((i * 7) % 3 - 1) * 0.025, v + 0.04 + i * 0.045, z - r * 1.08); }
function square(s, u, v, z) { s.put('bar', plate([[0, 0], [0.09, 0], [0.09, -1.21], [0.8, -1.21], [0.8, -1.33], [0, -1.33]], 0.015), u, v, z, false); }
function earmuffs(s, u, v, z) { s.put('matteBlack', ring(0.27, 0.03, Math.PI), u, v + 0.12, z - 0.27); for (const e of [-1, 1]) s.put('apple', new THREE.SphereGeometry(1, 10, 6).scale(0.09, 0.17, 0.13), u + e * 0.27, v + 0.12, z - 0.36); }

// ---- Power tools, standing ----
const battery = (s, u, v, z) => { s.round('matteBlack', u - 0.19, u + 0.19, v - 0.13, v + 0.13, z, z + 0.17, 0.03); s.box('lemon', u - 0.12, u + 0.12, v + 0.12, v + 0.142, z + 0.05, z + 0.12); };
function drill(s, u, v, z, m = 'lemon') {
  battery(s, u, v, z); s.beam(m, [u, v, z + 0.14], [u + 0.05, v, z + 0.52], 0.15, 0.17); s.beam('matteBlack', [u - 0.095, v, z + 0.42], [u - 0.08, v, z + 0.52], 0.06); s.put(m, across(0.13, 0.46), u + 0.04, v, z + 0.62); s.put('matteBlack', across(0.14, 0.09), u + 0.22, v, z + 0.62); s.put('matteBlack', across(0.105, 0.12), u - 0.24, v, z + 0.62); s.put('metal', across(0.06, 0.13), u - 0.36, v, z + 0.62); s.put('bar', across(0.018, 0.26, 6), u - 0.54, v, z + 0.62);
}
function circularSaw(s, u, v, z, m = 'lemon') {
  s.box('bar', u - 0.52, u + 0.44, v - 0.28, v + 0.26, z + 0.1, z + 0.125); s.put('steel', disc(0.33, 0.02, 32), u - 0.08, v + 0.14, z + 0.34); s.put('matteBlack', new THREE.CylinderGeometry(0.36, 0.36, 0.13, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), u - 0.08, v + 0.14, z + 0.35); s.put('metal', disc(0.06, 0.16, 12), u - 0.08, v + 0.15, z + 0.34);
  s.put(m, disc(0.2, 0.34), u - 0.05, v - 0.08, z + 0.44); s.round(m, u - 0.1, u + 0.3, v - 0.18, v + 0.05, z + 0.5, z + 0.74, 0.06); s.beam('matteBlack', [u + 0.02, v - 0.06, z + 0.8], [u + 0.46, v - 0.06, z + 0.66], 0.12); s.beam('matteBlack', [u + 0.44, v - 0.06, z + 0.7], [u + 0.4, v - 0.06, z + 0.36], 0.12); s.beam(m, [u + 0.42, v - 0.06, z + 0.38], [u + 0.14, v - 0.06, z + 0.4], 0.105); s.beam('matteBlack', [u - 0.34, v - 0.06, z + 0.62], [u - 0.2, v - 0.06, z + 0.8], 0.1);
}
function jigsaw(s, u, v, z, m = 'lemon') { s.box('bar', u - 0.3, u + 0.24, v - 0.13, v + 0.13, z, z + 0.03); s.round(m, u - 0.26, u - 0.02, v - 0.11, v + 0.11, z + 0.05, z + 0.52, 0.05); s.round(m, u - 0.22, u + 0.36, v - 0.1, v + 0.1, z + 0.2, z + 0.36, 0.05); s.beam('matteBlack', [u - 0.16, v, z + 0.56], [u + 0.36, v, z + 0.56], 0.125); s.beam(m, [u + 0.34, v, z + 0.58], [u + 0.31, v, z + 0.28], 0.11); }
function sander(s, u, v, z, m = 'lemon') { s.lathe('matteBlack', u, v, z, [[0.001, 0], [0.21, 0], [0.21, 0.07], [0.17, 0.12], [0.001, 0.12]], 18); s.lathe(m, u, v, z + 0.11, [[0.16, 0], [0.16, 0.14], [0.11, 0.24], [0.15, 0.36], [0.12, 0.44], [0.001, 0.46]], 18); s.beam('matteBlack', [u, v, z + 0.24], [u + 0.36, v, z + 0.2], 0.12); }
function miterSaw(s, u, v, z, m = 'lemon') {
  s.round('matteBlack', u - 0.85, u + 0.85, v - 0.42, v + 0.12, z, z + 0.24, 0.04); s.put('bar', new THREE.CylinderGeometry(0.44, 0.44, 0.06, 28), u, v, z + 0.25); s.beam('bar', [u, v, z + 0.2], [u, v + 0.52, z + 0.2], 0.24, 0.1); for (const e of [-1, 1]) s.box('bar', u + (e > 0 ? 0.1 : -0.8), u + (e > 0 ? 0.8 : -0.1), v - 0.2, v - 0.15, z + 0.24, z + 0.55);
  s.round(m, u - 0.16, u + 0.16, v - 0.5, v - 0.2, z + 0.2, z + 0.75, 0.05); const lay = (g) => g.rotateZ(Math.PI / 2); s.put('steel', lay(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 32)), u, v + 0.02, z + 0.86); s.put(m, lay(new THREE.CylinderGeometry(0.45, 0.45, 0.13, 28, 1, false, -Math.PI * 0.6, Math.PI * 1.1)), u, v + 0.01, z + 0.88); s.put('matteBlack', across(0.15, 0.5), u + 0.24, v - 0.04, z + 0.92); s.beam('matteBlack', [u, v + 0.2, z + 1.24], [u, v + 0.48, z + 1.1], 0.12);
}
function compressor(s, u, v, z) { s.lathe('apple', u, v, z + 0.08, [[0.001, 0], [0.4, 0], [0.53, 0.1], [0.53, 0.24], [0.4, 0.35], [0.001, 0.35]], 26); s.round('matteBlack', u - 0.36, u + 0.36, v - 0.3, v + 0.3, z + 0.42, z + 0.8, 0.1); for (const e of [-0.3, 0.3]) s.rod('tire', u + e, v + 0.2, z, z + 0.1, 0.06, 10); s.beam('metal', [u - 0.36, v, z + 0.78], [u - 0.3, v, z + 1], 0.05); s.beam('metal', [u + 0.36, v, z + 0.78], [u + 0.3, v, z + 1], 0.05); s.beam('metal', [u - 0.3, v, z + 1], [u + 0.3, v, z + 1], 0.06); for (const e of [-0.14, 0.1]) { s.put('bar', disc(0.075, 0.05, 16), u + e, v + 0.32, z + 0.64); s.put('porcelain', disc(0.058, 0.056, 16), u + e, v + 0.32, z + 0.64); } }
export function toolCase(s, u, v, z, w, h, m) { s.round(m, u - w / 2, u + w / 2, v - 0.26, v + 0.26, z, z + h, 0.05); s.box('gap', u - w / 2 + 0.02, u + w / 2 - 0.02, v + 0.255, v + 0.263, z + h * 0.6, z + h * 0.6 + 0.015); for (const e of [-0.3, 0.3]) s.box('bar', u + e * w - 0.05, u + e * w + 0.05, v + 0.25, v + 0.285, z + h * 0.5, z + h * 0.72); for (const e of [-0.17, 0.17]) s.beam('matteBlack', [u + e, v + 0.25, z + h * 0.82], [u + e, v + 0.35, z + h * 0.82], 0.05); s.beam('matteBlack', [u - 0.19, v + 0.35, z + h * 0.82], [u + 0.19, v + 0.35, z + h * 0.82], 0.06); }
export function bin(s, u, v, z, w, m, lid = 'matteBlack', h = 0.82) { s.round(m, u - w / 2 + 0.03, u + w / 2 - 0.03, v - 0.5, v + 0.48, z, z + h, 0.05); s.round(lid, u - w / 2, u + w / 2, v - 0.54, v + 0.52, z + h - 0.06, z + h + 0.06, 0.03); for (const e of [-1, 1]) s.beam(m, [u + e * w * 0.28, v + 0.485, z + 0.06], [u + e * w * 0.28, v + 0.485, z + h - 0.1], 0.05, 0.03); s.round('pearl', u - 0.2, u + 0.2, v + 0.47, v + 0.49, z + h * 0.35, z + h * 0.62, 0.005); }
// Clear storage box with a white lid. `inside` has the colors of what is in it.
export function clearBox(s, u, v, z, w, inside, h = 0.95) {
  inside.forEach((m, i) => s.soft(m, u - w / 2 + 0.12, u + w / 2 - 0.12 - (i % 2) * w * 0.18, v - 0.4, v + 0.38, z + 0.04 + i * 0.22, z + 0.27 + i * 0.22, 0.08, 0.02));
  s.round('clearBox', u - w / 2 + 0.03, u + w / 2 - 0.03, v - 0.5, v + 0.48, z, z + h, 0.05); s.round('pearl', u - w / 2, u + w / 2, v - 0.54, v + 0.52, z + h - 0.04, z + h + 0.06, 0.03); for (const e of [-1, 1]) s.box('pearl', u + e * w * 0.3 - 0.09, u + e * w * 0.3 + 0.09, v + 0.49, v + 0.53, z + h - 0.18, z + h);
}
export function paint(s, u, v, z, m) { s.rod('bar', u, v, z, z + 0.62, 0.27, 22); s.rod(m, u, v, z + 0.07, z + 0.53, 0.274, 22); s.lathe('bar', u, v, z + 0.6, [[0.2, 0], [0.275, 0], [0.275, 0.035], [0.2, 0.035]], 22); s.put('bar', ring(0.27, 0.01, Math.PI, Math.PI).rotateX(-0.25), u, v + 0.1, z + 0.52); }
function spray(s, u, v, z, m) { s.rod(m, u, v, z, z + 0.55, 0.1, 14); s.lathe('bar', u, v, z + 0.55, [[0.1, 0], [0.05, 0.06], [0.001, 0.06]], 14); s.rod(m, u, v, z + 0.58, z + 0.72, 0.075, 12); }

// A board on brackets `gap` feet apart, with its top at `z`.
export function shelf(s, wide, deep, z, gap) {
  s.box('board', -wide / 2, wide / 2, 0.02, deep, z - 0.0625, z); s.box('board', -wide / 2, wide / 2, deep - 0.03, deep, z - 0.13, z - 0.06);
  for (let i = 0, n = Math.round(wide / gap); i <= n; i++) { const u = Math.max(-wide / 2 + 0.2, Math.min(wide / 2 - 0.2, -wide / 2 + i * gap)); s.box('metal', u - 0.05, u + 0.05, 0.005, 0.045, z - 0.85, z - 0.06); s.beam('metal', [u, 0.03, z - 0.09], [u, deep - 0.08, z - 0.09], 0.09, 0.05); s.beam('metal', [u, 0.05, z - 0.8], [u, deep - 0.25, z - 0.11], 0.07, 0.05); }
}

export const TOOLS = { wide: 20, panel: 4, low: 2.2, high: 6.2, shelves: [6.65, 8.15], deep: 4 / 3 };
export function toolWall(s) {
  const { wide, panel, low, high, shelves, deep } = TOOLS, n = wide / panel, v = 0.12, at = (i) => -wide / 2 + panel * (i + 0.5);
  for (let i = 0; i < n; i++) { const u = at(i), a = u - panel / 2 + 0.01, b = u + panel / 2 - 0.01; s.box('pegboard', a, b, 0.05, 0.07, low, high); for (const e of [a + 0.05, b - 0.13]) s.box('slatBack', e, e + 0.08, 0.005, 0.05, low + 0.04, high - 0.04); }
  for (const z of shelves) shelf(s, wide, deep, z, panel);

  // One of each tool, on the boards nearest the workbench. The car washing and sports things in `gear.js` hang on the others. The top 6" stays clear for the shelf brackets.
  const top = high - 0.65;
  coil(s, -1.4, v, top, 0.5, 'orange', 6); earmuffs(s, -0.25, v - 0.04, top - 0.05);
  for (const u of [0.75, 1.15]) clamp(s, u, v, top, 2.4); // clamps work in pairs
  const d = 2.75; for (const e of [-0.35, 0.3]) s.beam('bar', [d + e, 0.06, top - 0.9], [d + e, 0.36, top - 0.9], 0.03); s.box('metal', d - 0.4, d + 0.45, 0.06, 0.46, top - 0.89, top - 0.86); drill(s, d, 0.28, top - 0.85);
  handSaw(s, 4.55, v, top - 0.1); s.beam('apple', [3.6, v + 0.03, low + 1.25], [6.8, v + 0.03, low + 1.25], 0.08, 0.2); for (const e of [4.1, 5.2, 6.3]) s.round('pearl', e - 0.12, e + 0.12, v + 0.06, v + 0.078, low + 1.2, low + 1.3, 0.005);
  wrench(s, 6.35, v, top, 1.2); pliers(s, 7.1, v, top, 'apple'); hammer(s, 7.95, v, top, 'orange'); driver(s, 8.75, v, top, 'lemon', 0.6); driver(s, 9.2, v, top, 'denim', 0.45); // a flat one and a Phillips
  for (let i = 0; i < 5; i++) { const x = 4.8 + i * 0.6; s.round(['denim', 'apple', 'lemon'][i % 3], x - 0.24, x + 0.24, 0.07, 0.5, low + 0.25, low + 0.6, 0.03); s.box('gap', x - 0.2, x + 0.2, 0.12, 0.46, low + 0.55, low + 0.605); } // small parts bins

  // Shelves: the power tools within reach, two boxes at the top.
  const [low1, top1] = shelves, mid = 0.72;
  miterSaw(s, -8.8, mid, low1); circularSaw(s, -6.7, mid, low1); jigsaw(s, -4.8, mid, low1); sander(s, -3.2, mid, low1); toolCase(s, -0.35, mid, low1, 1.5, 0.5, 'lemon');
  compressor(s, 1.35, mid, low1); toolCase(s, 2.95, mid, low1, 1.5, 0.95, 'apple'); for (const [i, m] of ['pearl', 'sage', 'denim', 'clay'].entries()) paint(s, 4.25 + i * 0.62, mid, low1, m); for (const [i, m] of ['apple', 'matteBlack', 'pearl', 'orange', 'denim', 'lemon'].entries()) spray(s, 6.75 + (i % 3) * 0.26, mid - 0.15 + (i > 2 ? 0.3 : 0), low1, m);
  clearBox(s, -0.95, mid, top1, 1.75, ['denim', 'orange', 'linen']); clearBox(s, 0.95, mid, top1, 1.75, ['charcoal', 'moss']); s.put('orange', ring(0.4, 0.09), 7.32, mid - 0.2, top1 + 0.49); // the owner keeps only a few boxes, and clear ones
}

// Over the workbench: what is used for measuring and marking there.
export function benchTools(s) { const v = 0.12, z = 6.15; square(s, -2.3, v, z); for (const [u, m] of [[0, 'pearl'], [1.6, 'lemon']]) s.beam('bar', [u, 0.06, z - 0.1], [u, 0.34, z - 0.1], 0.04); s.put('pearl', ring(0.17, 0.06).scale(1, 1, 1.4), 0, v + 0.09, z - 0.25); s.put('lemon', disc(0.15, 0.13), 1.6, v + 0.08, z - 0.27); s.put('matteBlack', disc(0.09, 0.14), 1.6, v + 0.08, z - 0.27); }

// ---- Above the bikes ----
// Hangs by its strap from a hook with its tip at `z`, with its top toward the room.
function helmet(s, u, v, z, m) {
  const low = z - 0.52, out = (g) => g.rotateX(Math.PI / 2);
  s.beam('bar', [u, v, z - 0.05], [u, v + 0.24, z - 0.05], 0.045); s.beam('bar', [u, v + 0.24, z - 0.06], [u, v + 0.27, z + 0.04], 0.045); for (const e of [-1, 1]) s.beam('matteBlack', [u + e * 0.02, v + 0.17, z - 0.03], [u + e * 0.24, v + 0.05, low + 0.12], 0.035, 0.015);
  s.put(m, out(new THREE.SphereGeometry(1, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.29, 0.42, 0.4)), u, v + 0.11, low); s.put('matteBlack', out(new THREE.CylinderGeometry(1, 0.94, 0.09, 20).scale(0.285, 1, 0.395)), u, v + 0.065, low);
  for (const e of [-0.14, 0, 0.14]) s.put('matteBlack', out(new THREE.TorusGeometry(1, 0.055, 4, 9, Math.PI * 0.64).rotateZ(Math.PI * 0.18).rotateY(Math.PI / 2).scale(0.4, 0.42 * Math.sqrt(1 - (e / 0.29) ** 2), 0.4 * Math.sqrt(1 - (e / 0.29) ** 2))), u + e, v + 0.105, low);
}
export function basketball(s, u, v, z) { const r = 0.39; s.ball('orange', u, v, z + r, r); for (const turn of [0, Math.PI / 2]) s.put('matteBlack', new THREE.TorusGeometry(r, 0.01, 3, 24).rotateY(turn + 0.5), u, v, z + r); s.put('matteBlack', new THREE.TorusGeometry(r, 0.01, 3, 24).rotateX(Math.PI / 2 + 0.2), u, v, z + r); }
export function soccerBall(s, u, v, z) { const r = 0.36, p = new THREE.IcosahedronGeometry(1, 0).rotateX(0.3).rotateY(0.4).attributes.position, seen = new Set(); s.ball('porcelain', u, v, z + r, r); for (let i = 0; i < p.count; i++) { const d = new THREE.Vector3().fromBufferAttribute(p, i), key = d.toArray().map((n) => n.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key); d.multiplyScalar(0.175); s.put('matteBlack', new THREE.SphereGeometry(0.2, 8, 5), u + d.x, v + d.z, z + r + d.y); } }
export function cooler(s, u, v, z, m) { s.round(m, u - 0.85, u + 0.85, v - 0.5, v + 0.5, z, z + 0.82, 0.07); s.round('pearl', u - 0.89, u + 0.89, v - 0.54, v + 0.54, z + 0.8, z + 1.02, 0.06); for (const e of [-1, 1]) { s.beam('pearl', [u + e * 0.87, v - 0.22, z + 0.62], [u + e * 0.87, v + 0.22, z + 0.62], 0.08); s.box('matteBlack', u + e * 0.4 - 0.07, u + e * 0.4 + 0.07, v + 0.49, v + 0.555, z + 0.68, z + 0.86); } }
export function roll(s, u, v, z, r, long, m, strap) { s.put(m, across(r, long, 24), u, v, z + r); for (const e of [-0.27, 0.27]) s.put(strap, across(r + 0.012, 0.07, 24), u + e * long, v, z + r); s.beam(strap, [u - 0.16, v + r + 0.04, z + r], [u + 0.16, v + r + 0.04, z + r], 0.05); for (const e of [-1, 1]) for (const k of [0.35, 0.7]) s.put(strap, ring(r * k, 0.012).rotateY(Math.PI / 2), u + (e * long) / 2, v, z + r); }
function lantern(s, u, v, z, m) { s.lathe(m, u, v, z, [[0.001, 0], [0.24, 0], [0.24, 0.16], [0.17, 0.24], [0.001, 0.24]], 18); s.rod('amber', u, v, z + 0.24, z + 0.6, 0.15, 16); s.lathe(m, u, v, z + 0.6, [[0.2, 0], [0.2, 0.05], [0.1, 0.17], [0.001, 0.17]], 18); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.6; s.rod('bar', u + Math.cos(a) * 0.17, v + Math.sin(a) * 0.17, z + 0.2, z + 0.62, 0.012, 6); } s.put('bar', ring(0.19, 0.013, Math.PI), u, v, z + 0.64); }
export function suitcase(s, u, v, z, w, h, m) { s.round(m, u - w / 2, u + w / 2, v - 0.38, v + 0.38, z + 0.05, z + h, 0.1); for (let i = -2; i <= 2; i++) s.round(m, u + i * w * 0.17 - 0.03, u + i * w * 0.17 + 0.03, v + 0.34, v + 0.4, z + 0.18, z + h - 0.14, 0.02); s.beam('matteBlack', [u - 0.22, v, z + h + 0.06], [u + 0.22, v, z + h + 0.06], 0.06); for (const e of [-1, 1]) { s.beam('matteBlack', [u + e * 0.22, v, z + h - 0.02], [u + e * 0.22, v, z + h + 0.08], 0.05); s.round('matteBlack', u + e * w * 0.36 - 0.07, u + e * w * 0.36 + 0.07, v - 0.3, v + 0.3, z, z + 0.08, 0.02); } }

// Three shelves on the back wall. The lower two are 5 ft long, from when the door for groceries was higher, and the top one passes over it. The bottom one is 2 ft above the handlebars. `z` is up from the garage floor.
export function bikeShelves(B, s, top) {
  const deep = 4 / 3, [z1, z2, z3] = [5.1, 6.7, 8.3], mid = 0.72; B.item('shelves', () => {
  for (const z of [z1, z2]) shelf(s, 5, deep, z, 2.3);
  const rail = z1 - 0.38; s.box('board', -2.45, 2.45, 0.046, 0.11, rail - 0.13, rail + 0.13); for (const [i, m] of ['charcoal', 'pearl', 'apple', 'sage', 'denim'].entries()) helmet(s, [-1.86, -1.16, -0.46, 0.46, 1.16][i], 0.11, rail, m); // between the brackets
  clearBox(s, -1.2, mid, z1, 1.8, ['apple', 'cream', 'denim']); clearBox(s, 1.2, mid, z1, 1.8, ['lemon', 'sage']);
  roll(s, -1.35, mid, z2, 0.42, 1.7, 'denim', 'matteBlack'); roll(s, 1.1, mid - 0.24, z2, 0.33, 2.3, 'moss', 'matteBlack'); roll(s, 1.1, mid + 0.34, z2, 0.24, 1.9, 'orange', 'matteBlack'); });
  B.item('topshelf', () => { shelf(top, 8, deep, z3, 8 / 3); cooler(top, -2.8, mid, z3, 'apple'); lantern(top, -1.4, mid - 0.1, z3, 'moss'); lantern(top, -0.8, mid + 0.1, z3, 'orange'); suitcase(top, 1.2, mid, z3, 1.4, 1.5, 'charcoal'); });
}
