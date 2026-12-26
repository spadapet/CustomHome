import * as THREE from 'three';
import { FLOOR0, GRADE } from './plan.js';
import { dice } from './shapes.js';

// Window wells of the basement, along the wall from `a` to `b`. The deep ones are ways out: 36" clear in front of the window, a ladder, and a grate that lifts off from below.
const RIM = 0.35, TOP = GRADE + 0.1;
export const WELLS = [
  { side: 'N', a: 2, b: 7.25, out: 3.4, sill: 3.5, ladder: true },
  { side: 'N', a: 33.4, b: 37.2, out: 1.7, sill: 5.5 },
  { side: 'E', a: 36, b: 41.5, out: 3.4, sill: 3.5, ladder: true },
];
export const BED_WELL = WELLS[2]; // in the vegetable garden

// Outlines to cut from the ground, up to `edge` at the house.
export const holes = (edge, side) => WELLS.filter((w) => !side || w.side === side).map(({ side, a, b, out }) => [[a, edge], [b, edge], [b, 0.03 - out], [a, 0.03 - out]].map(([u, v]) => (side === 'N' ? [v, u] : [u, v])));

export function wells(B) {
  for (const { side, a, b, out, sill, ladder } of WELLS) {
    // u runs along the wall, v out from it
    const X = (u, v) => (side === 'N' ? [-v, u] : [u, -v]), box = (m, u1, u2, v1, v2, z1, z2) => { const [p, q] = [X(u1, v1), X(u2, v2)]; B.box('f0', m, Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), z1, z2); };
    const low = FLOOR0 + sill - 0.6, r = dice(Math.round(a) + 11), end = out - RIM, near = -0.05;
    for (const [m, k, z1, z2] of [['concreteLight', 0, low - 0.4, TOP - 0.2], ['walk', 0.03, TOP - 0.2, TOP]]) { box(m, a - k, a + RIM, near, out + k, z1, z2); box(m, b - RIM, b + k, near, out + k, z1, z2); box(m, a + RIM, b - RIM, end, out + k, z1, z2); }
    box('concrete', a + RIM, b - RIM, near, end, low - 0.4, low - 0.05);
    for (let i = 0; i < (b - a) * out * 14; i++) { const k = 0.07 + r() * 0.09, [x, y] = X(a + RIM + k + r() * (b - a - 2 * RIM - 2 * k), k + r() * (end - 2 * k)), g = new THREE.IcosahedronGeometry(k, 0); g.rotateX(r() * 3); g.rotateY(r() * 3); g.scale(1.2, 0.7, 1); B.place('f0', r() < 0.5 ? 'mortar' : 'stone', g, x, y, low - 0.04 + r() * 0.05, false); }
    if (ladder) { const u = b - RIM - 1.1; for (const e of [-0.6, 0.6]) box('metal', u + e - 0.04, u + e + 0.04, end - 0.32, end - 0.24, low, TOP - 0.12); for (let z = low + 0.7; z < TOP - 0.3; z += 1) { box('metal', u - 0.6, u + 0.6, end - 0.31, end - 0.25, z - 0.03, z + 0.03); for (const e of [-0.6, 0.6]) if (z < low + 1 || z > TOP - 1.4) box('metal', u + e - 0.03, u + e + 0.03, end - 0.28, end, z - 0.03, z + 0.03); } }
    // Steel grate, level with the curb. Bars are too thin to stand on in walk mode, so a sheet nobody sees carries the feet.
    const n = Math.round((b - a - 2 * RIM) / 0.3), at = (i) => a + RIM + ((b - a - 2 * RIM) * i) / n; for (let i = 0; i <= n; i++) box('metal', at(i) - 0.025, at(i) + 0.025, 0, end, TOP - 0.13, TOP - 0.01);
    for (const v of [0.03, end / 3, (end * 2) / 3, end - 0.03]) box('metal', a + RIM, b - RIM, v - 0.03, v + 0.03, TOP - 0.13, TOP - 0.01);
    box('unseen', a + RIM, b - RIM, 0, end, TOP - 0.06, TOP - 0.02);
  }
}
