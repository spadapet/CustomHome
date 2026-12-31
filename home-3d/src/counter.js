import * as THREE from 'three';
import { roundedBox } from './builder.js';

const BACK = 0.045; // how far the appliances stand from the wall, just clear of the tile

// Appliances side by side in the two corners, about 1.5" apart. `left` and `right` are the side walls, `z` is the counter and `s` faces the room.
export function counterRow(s, left, right, z) { blender(s, left + 0.38, z); airFryer(s, left + 1.32, z); riceCooker(s, left + 2.33, z); toaster(s, right - 1.19, z); mixer(s, right - 0.41, z); }

// Light bar under the front of a run of wall cabinets, 0.6" thick, with its light on the counter and the backsplash.
// `lo` and `hi` are how far it can spread along the counter.
export function underLight(F, s, u1, u2, z, counter, lo, hi) {
  const c = (u1 + u2) / 2, r = (u2 - u1) * 0.62, [x, y] = s.X(0, 0), h = s.up(counter), across = (...u) => u.map((v) => x + v); s.box('casing', u1 + 0.12, u2 - 0.12, 0.86, 0.97, z - 0.042, z); s.box('lamp', u1 + 0.14, u2 - 0.14, 0.875, 0.955, z - 0.05, z - 0.042); s.light('under', c, 0.915, z - 0.06, (u2 - u1) / 2 - 0.14);
  for (let i = 0; i < 2; i++) F.glow('z', h + 0.004 + i * 0.002, across(lo, hi), [y + 0.03, y + 2.09], [x + c, y + 0.8], r, 1.5); F.glow('y', y + 0.034, across(u1, u2), [h, s.up(z)], [x + c, s.up(z) - 0.25], r, 1.7);
}

// Rounded box that narrows to `k` of its size at the top.
const taper = (w, h, d, r, k) => { const g = roundedBox(w, h, d, 4, r), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = 1 + (k - 1) * (p.getY(i) / h + 0.5); p.setX(i, p.getX(i) * t); p.setZ(i, p.getZ(i) * t); } return g; };
const knob = (s, m, u, v, z, r, t) => s.put(m, new THREE.CylinderGeometry(r, r, t, 24).rotateX(Math.PI / 2), u, v + t / 2, z);

function mixer(s, u, z) { // faces the room
  const v = BACK + 0.4; s.round('sage', u - 0.36, u + 0.36, v - 0.38, v + 0.72, z, z + 0.12, 0.06); s.round('sage', u - 0.2, u + 0.2, v - 0.36, v - 0.02, z + 0.1, z + 0.95, 0.1); s.round('sage', u - 0.21, u + 0.21, v - 0.4, v + 0.72, z + 0.85, z + 1.27, 0.18);
  s.box('bar', u - 0.212, u + 0.212, v - 0.2, v + 0.5, z + 1.0, z + 1.03); knob(s, 'bar', u, v + 0.715, z + 1.06, 0.07, 0.03); s.rod('bar', u, v + 0.42, z + 0.6, z + 0.9, 0.05); s.lathe('bar', u, v + 0.42, z + 0.12, [[0.001, 0], [0.18, 0], [0.33, 0.26], [0.35, 0.5], [0.33, 0.5], [0.001, 0.12]], 32);
}
function blender(s, u, z) { // Breville Super Q: 8.1" wide, 10.5" deep and 18" tall
  s.name('blender', u - 0.34, u + 0.34, BACK, BACK + 0.88, z, z + 1.5); const v = BACK + 0.4375, up = (m, g, y) => s.put(m, g, u, v, z + y); s.round('charcoal', u - 0.3, u + 0.3, v - 0.4, v + 0.4, z, z + 0.08, 0.03); up('stainless', taper(0.675, 0.53, 0.875, 0.09, 0.74), 0.325);
  up('metal', taper(0.42, 0.2, 0.44, 0.03, 0.94), 0.67); up('crystal', taper(0.39, 0.57, 0.41, 0.03, 1.26), 1.045); up('charcoal', roundedBox(0.5, 0.16, 0.52, 3, 0.03), 1.4); up('dark', roundedBox(0.2, 0.05, 0.2, 2, 0.02), 1.475); s.rod('steel', u, v, z + 0.77, z + 0.83, 0.05);
  for (const [a, b] of [[[0.23, 1.28], [0.33, 1.22]], [[0.33, 1.22], [0.325, 0.98]], [[0.325, 0.98], [0.22, 0.88]]]) s.beam('crystal', [u + a[0], v, z + a[1]], [u + b[0], v, z + b[1]], 0.055);
  const at = (h) => v + 0.4375 * (1 - 0.26 * ((h - 0.06) / 0.53)); s.box('screen', u - 0.085, u + 0.045, at(0.43) - 0.03, at(0.43) + 0.012, z + 0.4, z + 0.46); knob(s, 'bar', u + 0.15, at(0.44) - 0.02, z + 0.44, 0.045, 0.07); knob(s, 'apple', u - 0.18, at(0.42) - 0.02, z + 0.42, 0.028, 0.035);
  for (let i = -2; i <= 2; i++) s.round('bar', u + i * 0.105 - 0.035, u + i * 0.105 + 0.035, at(0.33) - 0.03, at(0.33) + 0.012, z + 0.32, z + 0.35, 0.01);
}
function airFryer(s, u, z) { // Ninja 4 quart: 11" wide, 13.6" deep with its handle, and 13.3" tall
  const w = 0.917, v1 = BACK, v2 = v1 + 0.94; s.name('airFryer', u - w / 2, u + w / 2, v1, v1 + 1.14, z, z + 1.11); s.put('matteBlack', taper(w, 1.09, v2 - v1, 0.17, 0.9), u, (v1 + v2) / 2, z + 0.563); for (const k of [-0.3, 0.3]) for (const y of [v1 + 0.15, v2 - 0.15]) s.rod('dark', u + k, y, z, z + 0.04, 0.05);
  s.round('charcoal', u - 0.34, u + 0.34, v2 - 0.1, v2 + 0.02, z + 0.09, z + 0.6, 0.05); s.box('steel', u - 0.34, u + 0.34, v2 - 0.08, v2 + 0.012, z + 0.625, z + 0.645);
  s.round('charcoal', u - 0.07, u + 0.07, v2, v1 + 1.133, z + 0.4, z + 0.52, 0.04); s.round('bar', u - 0.05, u + 0.05, v2 + 0.03, v1 + 1.12, z + 0.515, z + 0.53, 0.006); s.round('charcoal', u - 0.07, u + 0.07, v1 + 1.05, v1 + 1.133, z + 0.2, z + 0.5, 0.035);
  s.round('blackGlass', u - 0.3, u + 0.3, v2 - 0.12, v2 - 0.012, z + 0.69, z + 0.99, 0.04); s.pic('ninja', u - 0.11, u + 0.11, v2 - 0.01, z + 0.895, z + 0.975); for (let i = 0; i < 2; i++) s.box('lamp', u - 0.11 + i * 0.13, u - 0.02 + i * 0.13, v2 - 0.014, v2 - 0.008, z + 0.845, z + 0.86); for (let i = -2; i <= 2; i++) knob(s, 'bar', u + i * 0.1, v2 - 0.014, z + 0.76, 0.018, 0.006);
}
function toaster(s, u, z) { // two slices, lever toward the room: 7" wide, 11.3" deep and 7.6" tall
  const w = 0.29, v1 = BACK, v2 = v1 + 0.91; s.round('charcoal', u - w + 0.02, u + w - 0.02, v1 + 0.02, v2 - 0.02, z, z + 0.08, 0.02); s.put('stainless', roundedBox(w * 2, 0.57, v2 - v1, 4, 0.09), u, (v1 + v2) / 2, z + 0.345);
  for (const k of [-0.12, 0.12]) { s.box('bar', u + k - 0.065, u + k + 0.065, v1 + 0.12, v2 - 0.12, z + 0.625, z + 0.634); s.box('dark', u + k - 0.045, u + k + 0.045, v1 + 0.14, v2 - 0.14, z + 0.627, z + 0.636); }
  s.box('dark', u - 0.012, u + 0.012, v2 - 0.02, v2 + 0.003, z + 0.26, z + 0.54); s.round('charcoal', u - 0.08, u + 0.08, v2, v2 + 0.075, z + 0.47, z + 0.52, 0.02); knob(s, 'charcoal', u, v2 - 0.005, z + 0.17, 0.05, 0.04); s.box('bar', u - 0.006, u + 0.006, v2 + 0.034, v2 + 0.038, z + 0.17, z + 0.215);
}
function riceCooker(s, u, z) { // Zojirushi 5.5 cup: 10.1" wide, 13" deep and 8.1" tall
  const v = BACK + 1.089 / 2, w = 0.845; s.name('riceCooker', u - w / 2, u + w / 2, BACK, BACK + 1.1, z, z + 0.68); s.round('crock', u - 0.34, u + 0.34, v - 0.44, v + 0.44, z, z + 0.05, 0.02); s.put('casing', roundedBox(w, 0.64, 1.083, 6, 0.2), u, v, z + 0.345); s.put('bezel', roundedBox(w + 0.006, 0.42, 1.089, 6, 0.2).scale(1, 0.03, 1), u, v, z + 0.42);
  s.round('bar', u - 0.26, u + 0.26, v - 0.36, v + 0.2, z + 0.655, z + 0.676, 0.01); s.round('charcoal', u - 0.09, u + 0.09, v - 0.31, v - 0.15, z + 0.66, z + 0.683, 0.01);
  s.round('crock', u - 0.27, u + 0.27, v + 0.4, v + 0.549, z + 0.13, z + 0.36, 0.04); s.box('screen', u - 0.11, u + 0.11, v + 0.54, v + 0.553, z + 0.22, z + 0.33); for (const k of [-0.2, 0.2]) for (const y of [0.2, 0.3]) knob(s, k > 0 && y > 0.25 ? 'orange' : 'casing', u + k, v + 0.545, z + y, 0.028, 0.012);
}
