import * as THREE from 'three';
import { CEIL } from './plan.js';
import { dice } from './shapes.js';

const HIGH = CEIL - 0.04, D = 1.1, H = [0.2, 1.75, 3.05, 4.2, 5.35, 6.5, 7.5]; // shelf depth and heights

// White-backed open shelves to the ceiling, stocked. The top one is out of reach, so it stays empty. `s` faces the room.
// The last bay has no shelves below 4.2 ft, which leaves room on the floor for the wet mop and the robot vacuum.
export function pantry(s, u1, u2) {
  const r = dice(53), n = 4, w = (u2 - u1) / n, open = u2 - w; s.box('casing', u1, u2, 0, 0.04, 0, HIGH); s.box('casing', u1, u2, 0.03, D, HIGH - 0.1, HIGH); s.box('casing', u1, open, 0, D - 0.08, 0, 0.16);
  for (let i = 0; i <= n; i++) { const u = Math.min(u2 - 0.04, Math.max(u1 + 0.04, u1 + i * w)); s.box('casing', u - 0.04, u + 0.04, 0, D, 0, HIGH); }
  H.forEach((z, j) => s.box('board', u1, j < 3 ? open : u2, 0.03, D + 0.01, z - 0.07, z));
  const jar = (u, z, k) => { const c = ['cream', 'amber', 'boucle', 'rust', 'walnut', 'pearl'][Math.floor(r() * 6)]; s.rod(c, u, D * 0.55, z, z + k * 0.78, 0.18, 14); s.rod('crystal', u, D * 0.55, z + k * 0.78, z + k, 0.18, 14); s.rod('board', u, D * 0.55, z + k, z + k + 0.07, 0.17, 14); };
  const low = [produce, sacks, bottles], high = [cereal, chips, oats, pasta];
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) {
    const a = u1 + i * w + 0.12, b = a + w - 0.24, z = H[j], tall = H[j + 1] - z - 0.15, kind = ['jars', 'cans', 'boxes', 'jars', 'dishes'][(i * 2 + j) % 5]; if (i === n - 1 && j < 3) continue;
    if (j === 0 || j === 5) (j ? high : low)[i](s, a, b, z);
    else if (kind === 'jars') for (let u = a + 0.24; u < b - 0.15; u += 0.45) jar(u, z, 0.5 + Math.floor(r() * 3) * 0.12);
    else if (kind === 'cans') for (let u = a + 0.16; u < b - 0.1; u += 0.3) for (let k = 0; k < (r() > 0.35 ? 2 : 1); k++) { s.rod(['rust', 'moss', 'cream', 'denim'][Math.floor(r() * 4)], u, D * 0.6, z + k * 0.37 + 0.03, z + k * 0.37 + 0.33, 0.128, 14); s.rod('bar', u, D * 0.6, z + k * 0.37, z + k * 0.37 + 0.36, 0.125, 14); }
    else if (kind === 'boxes') for (let u = a; u < b - 0.2;) { const t = 0.2 + r() * 0.35, h = Math.min(tall, 0.6 + r() * 0.4); s.box(['rust', 'cream', 'moss', 'boucle', 'denim', 'leather'][Math.floor(r() * 6)], u, Math.min(b, u + t), 0.25, D - 0.12, z, z + h); u += t + 0.03; }
    else for (const u of [a + 0.45, b - 0.5]) for (let k = 0; k < 6; k++) s.rod(k % 2 ? 'porcelain' : 'crock', u, D * 0.52, z + k * 0.07, z + k * 0.07 + 0.055, 0.4, 24);
  }
  dock(s, open + 0.04 + 0.1 + 0.7375); wetMop(s, u2 - 0.08 - 0.1 - 0.5);
}

// ---- Food, each kind filling one shelf from `a` to `b` ----
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
const label = (s, name, u, half, v, z) => s.pic('label' + name, u - half, u + half, v, z, z + half * 0.75);

function produce(s, a, b, z) { // open crates of potatoes and apples
  const r = dice(17), t = 0.04, [v1, v2] = [0.12, D - 0.06], h = 0.56;
  spread(a, b, 2).forEach((c, k) => {
    const p = c - 0.61, q = c + 0.61; s.box('slat', p, q, v1, v2, z, z + t);
    for (const y of [z + 0.05, z + 0.31]) { for (const v of [v1, v2 - t]) s.box('slat', p, q, v, v + t, y, y + 0.22); for (const u of [p, q - t]) s.box('slat', u, u + t, v1 + t, v2 - t, y, y + 0.22); }
    for (const u of [p + t, q - t - 0.07]) for (const v of [v1 + t, v2 - t - 0.07]) s.box('slat', u, u + 0.07, v, v + 0.07, z + t, z + h - 0.02);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) for (const y of [0.3, 0.5]) {
      const u = p + 0.17 + i * 0.22 + (r() - 0.5) * 0.05, v = v1 + 0.16 + j * 0.2 + (r() - 0.5) * 0.04, up = z + y + (y > 0.4 ? r() * 0.1 : 0);
      if (k) s.ball(r() > 0.3 ? 'apple' : 'pear', u, v, up, 0.115); else s.put('potato', new THREE.SphereGeometry(0.115, 12, 9).scale(1.35, 0.9, 0.95).rotateY(r() * 3), u, v, up);
    }
  });
}
function sacks(s, a, b, z) {
  spread(a, b, 3).forEach((c, i) => { const h = [1.2, 1.1, 0.95][i], m = ['linen', 'cream', 'linen'][i]; s.round(m, c - 0.38, c + 0.38, 0.28, 0.96, z, z + h - 0.12, 0.09); s.round(m, c - 0.35, c + 0.35, 0.5, 0.74, z + h - 0.2, z + h, 0.04); label(s, ['Flour', 'Rice', 'Sugar'][i], c, 0.3, 0.965, z + h * 0.42); });
}
function bottles(s, a, b, z) { // water, juice and oil, two deep
  const shape = (r, h) => [[0.001, 0], [r * 0.92, 0], [r, 0.03], [r, h * 0.66], [r * 0.4, h * 0.88], [r * 0.4, h * 0.92], [0.001, h * 0.92]];
  for (const v of [0.4, 0.82]) spread(a, b, 6).forEach((u, i) => { const [m, h, cap] = i < 2 ? ['crystal', 1.12, 'denim'] : i < 4 ? ['orange', 1.0, 'casing'] : ['oil', 1.08, 'apple']; s.lathe(m, u, v, z, shape(0.17, h)); s.rod(cap, u, v, z + h * 0.9, z + h, 0.08, 14); if (i < 4) s.rod('casing', u, v, z + h * 0.25, z + h * 0.5, 0.173, 20); });
}
function carton(s, m, name, u, half, z, h) { s.box(m, u - half, u + half, 0.62, 0.96, z, z + h); label(s, name, u, half * 0.88, 0.963, z + h * 0.62); s.put('casing', new THREE.CylinderGeometry(half * 0.62, half * 0.62, 0.01, 24).rotateX(Math.PI / 2), u, 0.962, z + h * 0.32); }
function cereal(s, a, b, z) { spread(a, b, 4).forEach((u, i) => carton(s, ['orange', 'apple', 'lemon', 'pear'][i], 'Cereal', u, 0.29, z, 0.84)); }
function pasta(s, a, b, z) { spread(a, b, 5).forEach((u, i) => carton(s, i % 2 ? 'denim' : 'apple', 'Pasta', u, 0.22, z, 0.76)); }
function bag(w, h, d) { // puffed in the middle and flat where it is sealed at the top and bottom
  const g = new THREE.BoxGeometry(w, h, 1, 10, 14, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = (p.getX(i) / w) * 2, y = (p.getY(i) / h) * 2, puff = Math.sqrt(Math.max(0, 1 - Math.abs(y / 0.86) ** 3)) * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** 3)); p.setX(i, p.getX(i) * (1 - 0.07 * (1 - y * y))); p.setZ(i, Math.sign(p.getZ(i)) * (0.008 + (puff * d) / 2)); }
  g.computeVertexNormals(); return g;
}
function chips(s, a, b, z) { spread(a, b, 4).forEach((u, i) => { for (const [v, k] of [[0.36, 1], [0.76, 0]]) s.put(['orange', 'apple', 'pear', 'lemon'][(i + k) % 4], bag(0.56, 0.8, 0.3), u, v, z + 0.4); label(s, 'Chips', u, 0.17, 0.924, z + 0.34); }); }
function oats(s, a, b, z) { spread(a, b, 5).forEach((u) => { s.rod('cream', u, 0.72, z, z + 0.7, 0.21, 24); s.rod('apple', u, 0.72, z + 0.7, z + 0.77, 0.218, 24); label(s, 'Oats', u, 0.16, 0.935, z + 0.34); }); }

// ---- Cleaning ----
// Upright wet mop vacuum, 46" tall, 12" wide and 10.5" deep, on its tray.
function wetMop(s, u) {
  const v = 0.5; s.round('charcoal', u - 0.5, u + 0.5, v - 0.42, v + 0.455, 0.01, 0.1, 0.03);
  s.round('casing', u - 0.46, u + 0.46, v - 0.36, v + 0.4, 0.1, 0.36, 0.08); s.round('blackGlass', u - 0.4, u + 0.4, v + 0.2, v + 0.43, 0.14, 0.32, 0.06); s.box('pear', u - 0.36, u + 0.36, v + 0.05, v + 0.12, 0.35, 0.368);
  s.round('charcoal', u - 0.14, u + 0.14, v - 0.22, v + 0.06, 0.3, 0.62, 0.05);
  s.round('casing', u - 0.27, u + 0.27, v - 0.32, v + 0.12, 0.55, 2.2, 0.1); s.round('smoke', u - 0.21, u + 0.21, v - 0.02, v + 0.26, 0.68, 1.42, 0.09); s.round('charcoal', u - 0.22, u + 0.22, v - 0.02, v + 0.27, 1.38, 1.52, 0.05); // dirty water tank
  s.round('pear', u - 0.15, u + 0.15, v + 0.1, v + 0.14, 1.66, 2.02, 0.02); s.round('crystal', u - 0.2, u + 0.2, v - 0.4, v - 0.24, 1.2, 2.1, 0.05);
  s.rod('steel', u, v - 0.12, 2.15, 3.15, 0.05); s.round('charcoal', u - 0.08, u + 0.08, v - 0.2, v - 0.04, 3.05, 3.3, 0.04);
  for (const k of [-1, 1]) s.beam('charcoal', [u, v - 0.12 + k * 0.1, 3.25], [u, v - 0.12 + k * 0.13, 3.75], 0.07); s.round('charcoal', u - 0.04, u + 0.04, v - 0.29, v + 0.05, 3.72, 3.833, 0.035); s.box('pear', u - 0.02, u + 0.02, v + 0.045, v + 0.056, 3.4, 3.55);
}
// Robot vacuum, 14" across, parked in a self-emptying dock 17.7" wide, 12.4" deep and 18.6" tall.
function dock(s, u) {
  const h = 0.7375, [v1, v2] = [0.05, 1.083], tall = 1.55, up = 0.5; s.round('metal', u - h, u + h, v1, v2, up, tall, 0.09); s.box('dark', u - h + 0.06, u + h - 0.06, v1, v1 + 0.12, 0.02, up + 0.05);
  for (const k of [-1, 1]) s.box('metal', u + k * (h - 0.05) - 0.045, u + k * (h - 0.05) + 0.045, v1 + 0.04, v2 - 0.06, 0.01, up + 0.06); s.round('dark', u - h + 0.08, u + h - 0.08, v1 + 0.05, v2 + 0.1, 0.01, 0.04, 0.012);
  for (let i = 1; i < 14; i++) s.box('dark', u - h + 0.1 + (i * (h * 2 - 0.2)) / 14 - 0.008, u - h + 0.1 + (i * (h * 2 - 0.2)) / 14 + 0.008, v2 - 0.002, v2 + 0.006, up + 0.1, tall - 0.3); s.box('steel', u - h + 0.08, u + h - 0.08, v2 - 0.004, v2 + 0.008, tall - 0.24, tall - 0.22); s.box('lamp', u - 0.05, u + 0.05, v2 - 0.004, v2 + 0.01, tall - 0.17, tall - 0.15);
  const v = 0.83, r = 0.583; s.lathe('dark', u, v, 0.05, [[0.001, 0], [r - 0.03, 0], [r, 0.03], [r, 0.24], [r - 0.03, 0.28], [0.001, 0.28]], 40); s.lathe('metal', u, v, 0.33, [[0.001, 0], [r - 0.09, 0], [r - 0.1, 0.02], [0.001, 0.02]], 40); s.lathe('steel', u, v + 0.38, 0.345, [[0.001, 0], [0.085, 0], [0.08, 0.018], [0.001, 0.018]], 24); s.box('lamp', u - 0.02, u + 0.02, v + 0.36, v + 0.4, 0.36, 0.366);
}
// Corn broom in a wall clip, its bristles just above the baseboard.
export function broom(s) {
  const v = 0.2, z = 0.74; s.lathe('straw', 0, v, z, [[0.001, 0], [0.45, 0], [0.4, 0.45], [0.34, 0.75], [0.2, 0.98], [0.07, 1.12], [0.001, 1.12]], 28, 0.36);
  for (let i = -5; i <= 5; i++) { const k = i / 5, d = (r) => v + 0.36 * r * Math.sqrt(1 - (k * 0.94) ** 2) + 0.002; s.beam('slat', [k * 0.94 * 0.45, d(0.45), z], [k * 0.94 * 0.34, d(0.34), z + 0.75], 0.012); }
  for (const [y, r] of [[0.55, 0.386], [0.68, 0.36]]) s.lathe('apple', 0, v, z + y, [[r - 0.02, 0], [r + 0.008, 0], [r + 0.002, 0.03], [r - 0.02, 0.03]], 28, 0.37); s.rod('apple', 0, v, z + 1.06, z + 1.2, 0.062, 14);
  s.rod('walnut', 0, v, z + 1.1, z + 4.55, 0.042, 12); s.ball('walnut', 0, v, z + 4.55, 0.043);
  s.round('matteBlack', -0.13, 0.13, 0, 0.04, 4.82, 5.06, 0.02); for (const k of [-1, 1]) s.beam('matteBlack', [k * 0.065, 0.03, 4.94], [k * 0.065, v + 0.05, 4.94], 0.035);
}
