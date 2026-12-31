import * as THREE from 'three';
import { CEIL } from './plan.js';
import { shapes } from './shapes.js';

// The light over the dining table, in the styles the panel offers, and the two wall lamps beside the big window.
export const CHANDELIERS = { shades: 'Brass bar with shades', globes: 'Brass bar with glass globes', domes: 'Three brass domes', drum: 'Fabric drum', candles: 'Bronze candle ring', lantern: 'Bronze lantern box', beads: 'Beaded basket', branches: 'Brass branches with glass balls', rings: 'Two slim light rings' };
export const CHANDELIER_VIEW = { id: 'chandelier', level: '1', at: [24.1, 0.2, 6.2], from: [24.1, 13.5, 7] };
const LOW = 6.5; // the bottom of every one, 4 ft over the table. The owner wants it high.

const dome = (s, u) => s.lathe('brass', u, 0, LOW, [[0.56, 0], [0.54, 0.16], [0.44, 0.34], [0.26, 0.47], [0.07, 0.52], [0.07, 0.64], [0.001, 0.64], [0.001, 0.5], [0.25, 0.44], [0.42, 0.32], [0.52, 0.16], [0.54, 0]], 32);

// `s` is the middle of the table, and `u` runs along it.
export function chandelier(s, style) {
  const top = CEIL - 0.05, bulb = (u, v, z, r = 0.07) => s.ball('lamp', u, v, z, r), ring = (m, r, t, u, v, z) => s.put(m, new THREE.TorusGeometry(r, t, 8, 56).rotateX(Math.PI / 2), u, v, z), rod = (m, u, z) => s.rod(m, u, 0, z, top, 0.022, 8);
  const plate = (m, half) => (half ? s.round(m, -half, half, -0.14, 0.14, CEIL - 0.08, CEIL, 0.02) : s.rod(m, 0, 0, CEIL - 0.08, CEIL, 0.26, 28)), turned = (n, r, draw) => { for (let i = 0; i < n; i++) { const a = (i * Math.PI * 2) / n; draw(Math.cos(a) * r, Math.sin(a) * r, i); } };
  const six = (draw) => { for (let i = 0; i < 6; i++) draw(-1.9 + i * 0.76); };
  ({
    shades() { plate('brass', 0.75); for (const u of [-0.6, 0.6]) rod('brass', u, LOW); s.beam('brass', [-2.05, 0, LOW], [2.05, 0, LOW], 0.08); six((u) => { s.rod('brass', u, 0, LOW, LOW + 0.16, 0.09); s.lathe('shade', u, 0, LOW + 0.14, [[0.24, 0], [0.16, 0.42], [0.155, 0.42], [0.235, 0]]); }); },
    globes() { const z = LOW + 0.85; plate('brass', 0.75); for (const u of [-0.6, 0.6]) rod('brass', u, z); s.beam('brass', [-2.05, 0, z], [2.05, 0, z], 0.07); six((u) => { s.rod('brass', u, 0, z - 0.36, z, 0.03, 8); s.rod('brass', u, 0, z - 0.4, z - 0.3, 0.09); s.ball('lanternGlass', u, 0, LOW + 0.27, 0.27); bulb(u, 0, LOW + 0.27, 0.09); }); },
    domes() { plate('brass', 1.9); for (const u of [-1.7, 0, 1.7]) { rod('matteBlack', u, LOW + 0.5); dome(s, u); bulb(u, 0, LOW + 0.16, 0.13); } },
    drum() { plate('brass'); rod('brass', 0, LOW + 0.5); s.lathe('shade', 0, 0, LOW, [[1.15, 0], [1.15, 0.75], [1.14, 0.75], [1.14, 0]], 48); s.rod('linen', 0, 0, LOW + 0.03, LOW + 0.05, 1.13, 48); for (const z of [LOW, LOW + 0.75]) ring('brass', 1.155, 0.016, 0, 0, z); turned(3, 1.14, (u, v) => s.beam('brass', [0, 0, LOW + 0.72], [u, v, LOW + 0.72], 0.025)); s.ball('brass', 0, 0, LOW, 0.05); },
    candles() { plate('bronze'); rod('bronze', 0, 8.1); ring('bronze', 1.35, 0.045, 0, 0, LOW + 0.06); turned(4, 1.35, (u, v) => s.beam('bronze', [u, v, LOW + 0.08], [0, 0, 8.12], 0.022)); turned(8, 1.35, (u, v) => { s.lathe('bronze', u, v, LOW + 0.1, [[0.001, 0], [0.06, 0], [0.13, 0.05], [0.12, 0.05], [0.001, 0.02]]); s.rod('cream', u, v, LOW + 0.12, LOW + 0.5, 0.045, 10); s.lathe('lamp', u, v, LOW + 0.5, [[0.001, 0], [0.04, 0.05], [0.03, 0.11], [0.001, 0.2]], 10); }); },
    lantern() {
      const L = 1.75, W = 0.42, H = 1.05, t = 0.05; plate('bronze', 0.75); for (const u of [-0.6, 0.6]) rod('bronze', u, LOW + H);
      for (const z of [LOW, LOW + H]) { for (const v of [-W, W]) s.beam('bronze', [-L, v, z], [L, v, z], t); for (const u of [-L, L]) s.beam('bronze', [u, -W, z], [u, W, z], t); } for (const u of [-L, L]) for (const v of [-W, W]) s.beam('bronze', [u, v, LOW], [u, v, LOW + H], t);
      s.beam('bronze', [-L, 0, LOW], [L, 0, LOW], 0.06); for (const u of [-0.6, 0.6]) s.beam('bronze', [u, -W, LOW + H], [u, W, LOW + H], t); for (let i = 0; i < 5; i++) { const u = -1.3 + i * 0.65; s.rod('cream', u, 0, LOW, LOW + 0.42, 0.045, 10); s.lathe('lamp', u, 0, LOW + 0.42, [[0.001, 0], [0.04, 0.05], [0.03, 0.11], [0.001, 0.2]], 10); }
    },
    beads() {
      const bead = (u, v, z, r = 0.05) => s.put('pearl', new THREE.SphereGeometry(r, 7, 5), u, v, z), rows = [[0.62, LOW + 0.18], [0.95, LOW + 0.62]]; plate('brass'); rod('brass', 0, LOW + 1.45); for (const [r, z] of [...rows, [0.4, LOW + 1.45]]) ring('brass', r, 0.022, 0, 0, z); s.ball('pearl', 0, 0, LOW + 0.07, 0.08);
      turned(24, 1, (c, k) => { for (const [[r1, z1], [r2, z2], n, sag] of [[[0.4, LOW + 1.45], rows[1], 9, 0.06], [rows[1], rows[0], 5, 0.05], [rows[0], [0.08, LOW + 0.1], 5, 0.06]]) for (let i = 0; i <= n; i++) { const q = i / n, r = r1 + (r2 - r1) * q, z = z1 + (z2 - z1) * q - Math.sin(q * Math.PI) * sag; if (r > 0.2 || Math.abs(c * k) < 0.01) bead(c * r, k * r, z, r > 0.2 ? 0.046 : 0.04); } }); bulb(0, 0, LOW + 0.75, 0.16);
    },
    branches() {
      const z = LOW + 0.7; plate('brass'); rod('brass', 0, z); s.ball('brass', 0, 0, z, 0.1); s.beam('brass', [-1.5, 0, z], [1.5, 0, z], 0.05);
      for (const [u, v, d, from] of [[-1.95, 0.3, -0.12, -1.4], [-1.45, -0.55, 0.22, -0.9], [-0.75, 0.6, 0.12, -0.35], [-0.2, -0.6, -0.4, 0], [0.45, 0.55, -0.35, 0.1], [0.95, -0.55, 0.15, 0.5], [1.5, 0.5, 0.2, 0.9], [1.95, -0.25, -0.2, 1.4]]) { s.beam('brass', [from, 0, z], [u, v, z + d], 0.03); s.ball('lanternGlass', u, v, z + d, 0.22); bulb(u, v, z + d, 0.08); s.ball('brass', u - (u - from) * 0.12, v * 0.88, z + d * 0.88, 0.055); }
    },
    rings() { plate('brass'); for (const [r, z, u] of [[1.3, LOW + 0.45, 0], [0.85, LOW + 0.05, 0]]) { ring('brass', r, 0.05, u, 0, z); ring('lamp', r, 0.036, u, 0, z - 0.028); turned(3, r, (a, b) => s.wire('brass', [a, b, z], [a * 0.1, b * 0.1, top], 0.012)); } },
  })[style](); s.light('chandelier', 0, 0, LOW + 0.35);
}

// Three brass domes on one ceiling plate, over the middle of the kitchen island. They hang as high as the dining room's light, and the bulbs sit deep in them, so that nobody looks into one.
export function islandLight(s) {
  s.round('brass', -1.9, 1.9, -0.14, 0.14, CEIL - 0.08, CEIL, 0.02);
  for (const u of [-1.7, 0, 1.7]) { s.rod('brass', u, 0, LOW + 0.5, CEIL - 0.05, 0.022, 8); dome(s, u); s.ball('lamp', u, 0, LOW + 0.3, 0.11); s.light('pendant', u, 0, LOW + 0.3); }
}

// Five white glass globes at different heights over the stair landing, which nobody can bump into: the lowest is 7'-7" above it. `top` is the ceiling, above the second floor.
export function stairGlobes(s, top) {
  s.rod('brass', 0, 0, top - 0.09, top, 0.76, 40);
  [3.1, 5.5, 3.9, 6.3, 4.7].forEach((z, i) => { const a = (i * Math.PI * 2) / 5, u = Math.cos(a) * 0.55, v = Math.sin(a) * 0.55; s.rod('brass', u, v, z + 0.3, top - 0.05, 0.018, 8); s.rod('brass', u, v, z + 0.26, z + 0.38, 0.09, 20); s.ball('shade', u, v, z, 0.3); });
  s.light('globes', 0, 0, 4.7);
}

// One on each side of the big window, like the ones beside the fireplace, in the middle of what is left of the wall.
export function diningLamps(B, F, [left, rear, right]) {
  const wall = rear.f + 0.58, w = rear.ops[0], z = 5.5, { glow } = shapes(B, 'furn');
  for (const [a, b] of [[left.f + 0.58, w.a - 0.35], [w.b + 0.35, right.f - 0.58]]) {
    const x = (a + b) / 2, s = F.spot(x, wall); s.round('brass', -0.13, 0.13, 0, 0.05, z - 0.42, z + 0.42, 0.02); s.beam('brass', [0, 0.04, z - 0.2], [0, 0.32, z - 0.2], 0.05); s.rod('brass', 0, 0.32, z - 0.24, z + 0.02, 0.035);
    s.lathe('shade', 0, 0.32, z, [[0.23, 0], [0.15, 0.55], [0.145, 0.55], [0.225, 0]]); glow('y', wall + 0.006, [a + 0.03, b - 0.03], [z - 1.6, z + 2.4], [x, z + 0.35], 0.9, 1.9); s.light('sconce', 0, 0.32, z + 0.28);
  }
}
