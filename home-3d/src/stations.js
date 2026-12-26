import * as THREE from 'three';
import { FACING } from './pieces.js';

const { FRONT, RIGHT, REAR, LEFT } = FACING, TOP = 2.46; // the height of the sewing table

// Two places in the front right corner of the rec room, whose walls are at `x` and `y`: a sewing table on the right wall around `sew`, and a haircut station on the front wall around `cut`.
export const STATIONS = { x: 32, y: 40.05, sew: 37.9, cut: 24.9, chair: 3 }; // the barber chair's middle is `chair` from the wall, which leaves room to walk around it

export function stations(B, F) {
  const { x, y, sew, cut, chair } = STATIONS;
  sewing(B, F, F.spot(x, sew, LEFT)); F.deskChair(x - 2.95, sew - 0.45, RIGHT, 'boucle'); dressForm(B, F.spot(x - 0.95, sew - 3.1, LEFT));
  haircut(F, F.spot(cut, y, REAR)); B.slim(() => barberChair(F.spot(cut, y - chair, FRONT)));
}

// A round bar or wheel lying along `u`.
const lying = (r, long, n = 20) => new THREE.CylinderGeometry(r, r, long, n).rotateZ(Math.PI / 2);

function scissors(s, u, z, m = 'apple') { // hung on the wall, points down
  for (const k of [-1, 1]) { s.beam('metal', [u - k * 0.03, 0.12, z - 0.12], [u + k * 0.05, 0.12, z - 0.52], 0.045, 0.02); s.put(m, new THREE.TorusGeometry(0.075, 0.02, 6, 16), u + k * 0.08, 0.12, z); }
}

function sewing(B, F, s) {
  const w = 2.05, d = 2;
  B.slim(() => {
    s.round('oak', -w, w, 0.04, d, TOP - 0.13, TOP, 0.02); for (const v of [0.18, d - 0.16]) s.beam('casing', [-w + 0.14, v, TOP - 0.12], [-w + 0.14, v, 0], 0.15);
    s.round('casing', 0.9, w - 0.05, 0.1, d - 0.1, 0.12, TOP - 0.13, 0.02); s.box('dark', 0.96, w - 0.1, 0.14, d - 0.2, 0, 0.13);
    for (const [z1, z2] of [[0.2, 1], [1.06, 1.62], [1.68, 2.24]]) { s.box('slatBack', 0.96, w - 0.11, d - 0.11, d - 0.095, z1 - 0.02, z2 + 0.02); s.round('casing', 0.98, w - 0.13, d - 0.11, d - 0.07, z1, z2, 0.01); s.beam('brass', [1.24, d - 0.04, z2 - 0.14], [1.68, d - 0.04, z2 - 0.14], 0.035); }
  });
  machine(s, -0.45, 1.02, TOP);

  // Work on the table: fabric under the needle, with more folded beside it.
  s.round('denim', -1.35, -0.42, 0.55, 1.6, TOP, TOP + 0.015, 0.005); s.round('sage', 1.2, 1.9, 0.95, 1.55, TOP, TOP + 0.09, 0.04); s.round('rust', 1.22, 1.88, 0.97, 1.53, TOP + 0.09, TOP + 0.18, 0.04); s.round('cream', 1.21, 1.86, 0.98, 1.54, TOP + 0.18, TOP + 0.27, 0.04);
  s.put('apple', new THREE.SphereGeometry(0.13, 16, 10).scale(1, 0.75, 1), 0.72, 1.55, TOP + 0.08); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.03 + (i % 3) * 0.03; s.beam('steel', [0.72 + Math.cos(a) * r, 1.55 + Math.sin(a) * r, TOP + 0.14], [0.72 + Math.cos(a) * r * 1.5, 1.55 + Math.sin(a) * r * 1.5, TOP + 0.25], 0.008); s.ball(['pearl', 'lemon', 'denim'][i % 3], 0.72 + Math.cos(a) * r * 1.5, 1.55 + Math.sin(a) * r * 1.5, TOP + 0.255, 0.014); }
  s.beam('lemon', [-1.3, 1.78, TOP + 0.006], [0.1, 1.86, TOP + 0.006], 0.055, 0.008); F.lamp(s, -1.72, 0.42, TOP, 'brass', 0.85);

  // Fabric rolls in a basket under the left end.
  B.slim(() => { F.basket(s, -1.8, -1.2, 0.3, 1.2, 0, 0.95); [['rust', -1.62, 0.5], ['sage', -1.38, 0.55], ['denim', -1.6, 0.8], ['cream', -1.38, 0.95]].forEach(([m, u, v], i) => s.rod(m, u, v, 0.3, 1.5 + (i % 3) * 0.16, 0.095, 14)); });

  // Pegboard with thread, scissors, rulers and hoops, and a shelf of fabric above.
  s.round('casing', -w, w, 0.01, 0.05, 3.55, 5.75, 0.01); s.box('pegboard', -w + 0.07, w - 0.07, 0.05, 0.07, 3.62, 5.68);
  const threads = ['rust', 'lemon', 'moss', 'denim', 'apple', 'pearl', 'orange', 'charcoal', 'sage', 'clay'];
  for (const [row, z] of [4.5, 4.95, 5.4].entries()) {
    s.round('oak', -1.85, 0.35, 0.07, 0.27, z - 0.06, z - 0.02, 0.01);
    for (let i = 0; i < 10; i++) { const u = -1.73 + i * 0.218; s.rod('oak', u, 0.17, z - 0.02, z + 0.25, 0.05, 10); s.rod(threads[(i + row * 3) % 10], u, 0.17, z + 0.015, z + 0.21, 0.077, 14); }
  }
  scissors(s, 0.68, 5.35); scissors(s, 1.02, 5.35, 'matteBlack'); s.round('lemon', 1.32, 1.5, 0.08, 0.1, 3.85, 5.5, 0.005); for (let i = 0; i < 12; i++) s.box('dark', 1.32, i % 2 ? 1.37 : 1.4, 0.1, 0.103, 3.95 + i * 0.13, 3.955 + i * 0.13);
  for (const [u, z, r, m] of [[0.85, 4.25, 0.3, 'cream'], [1.74, 5.2, 0.17, 'sage'], [1.74, 4.55, 0.17, 'rust']]) { s.put('oak', new THREE.TorusGeometry(r, 0.022, 6, 28), u, 0.11, z); s.put(m, new THREE.CylinderGeometry(r, r, 0.015, 28).rotateX(Math.PI / 2), u, 0.1, z); }
  for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; s.ball('rust', 0.85 + Math.cos(a) * 0.085, 0.11, 4.25 + Math.sin(a) * 0.085, 0.05); } s.ball('lemon', 0.85, 0.125, 4.25, 0.045);
  s.round('oak', -w, w, 0.01, 1, 6.05, 6.15, 0.01); for (const u of [-1.7, 0, 1.7]) { s.beam('matteBlack', [u, 0.03, 5.8], [u, 0.03, 6.05], 0.06, 0.03); s.beam('matteBlack', [u, 0.03, 5.8], [u, 0.75, 6.04], 0.05, 0.03); }
  [['denim', 'cream', 'sage'], ['rust', 'linen', 'clay', 'cream'], ['moss', 'sage'], ['charcoal', 'denim', 'cream']].forEach((list, k) => list.forEach((m, i) => s.round(m, -1.92 + k * 0.72, -1.27 + k * 0.72, 0.15, 0.88, 6.15 + i * 0.16, 6.305 + i * 0.16, 0.06))); F.basket(s, 1.08, 1.92, 0.12, 0.9, 6.15, 0.6);
}

// Seen from the chair, the needle is at the left and the wheel at the right.
function machine(s, u, v, z) {
  s.round('pearl', u - 0.42, u + 0.95, v - 0.3, v + 0.3, z, z + 0.22, 0.04); s.round('pearl', u + 0.52, u + 0.93, v - 0.25, v + 0.25, z + 0.18, z + 1, 0.07); s.round('pearl', u - 0.32, u + 0.93, v - 0.22, v + 0.22, z + 0.68, z + 1.02, 0.08); s.round('pearl', u - 0.33, u + 0.02, v - 0.21, v + 0.21, z + 0.46, z + 1, 0.06);
  s.box('metal', u - 0.34, u + 0.1, v - 0.2, v + 0.22, z + 0.22, z + 0.226); s.beam('steel', [u - 0.14, v, z + 0.24], [u - 0.14, v, z + 0.48], 0.018); s.beam('metal', [u - 0.2, v, z + 0.25], [u - 0.2, v, z + 0.48], 0.035); s.round('metal', u - 0.23, u - 0.08, v - 0.08, v + 0.14, z + 0.232, z + 0.25, 0.008);
  s.put('sage', lying(0.17, 0.08), u + 0.97, v, z + 0.8); s.put('metal', lying(0.07, 0.1), u + 0.98, v, z + 0.8);
  s.round('dark', u + 0.56, u + 0.88, v + 0.25, v + 0.256, z + 0.62, z + 0.86, 0.003); for (const k of [0.62, 0.82]) s.put('sage', new THREE.CylinderGeometry(0.06, 0.06, 0.05, 18).rotateX(Math.PI / 2), u + k, v + 0.27, z + 0.42); s.round('sage', u + 0.1, u + 0.46, v + 0.215, v + 0.225, z + 0.78, z + 0.92, 0.004);
  s.rod('steel', u + 0.5, v - 0.05, z + 1, z + 1.3, 0.012, 8); s.rod('rust', u + 0.5, v - 0.05, z + 1.03, z + 1.24, 0.075, 14); s.beam('rust', [u + 0.5, v - 0.05, z + 1.2], [u - 0.1, v, z + 1.03], 0.008);
}

function dressForm(B, s) {
  B.slim(() => {
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3 + 0.5; s.beam('walnut', [0, 0, 0.45], [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.04], 0.09); } s.rod('walnut', 0, 0, 0.3, 2.95, 0.05);
    s.lathe('linen', 0, 0, 2.85, [[0.001, 0], [0.56, 0], [0.6, 0.18], [0.57, 0.45], [0.4, 0.88], [0.42, 1.05], [0.55, 1.4], [0.56, 1.6], [0.52, 1.85], [0.36, 2.02], [0.17, 2.1], [0.155, 2.3], [0.001, 2.32]], 32, 0.72); s.lathe('walnut', 0, 0, 5.16, [[0.001, 0], [0.15, 0], [0.14, 0.05], [0.03, 0.08], [0.06, 0.15], [0.001, 0.2]], 18);
    s.lathe('denim', 0, 0, 1.5, [[0.86, 0], [0.8, 0.5], [0.63, 1.5], [0.59, 1.8], [0.415, 2.24], [0.41, 2.3]], 32, 0.75); s.lathe('rust', 0, 0, 3.7, [[0.41, 0], [0.425, 0.04], [0.43, 0.12], [0.41, 0.16]], 32, 0.75); // a skirt being made
  });
}

function haircut(F, s) {
  // Mirror between two lights, over a hanging shelf with drawers. Feet fit below it.
  F.mirror(s, 0, 2.5, 3.5, 6.8, 'matteBlack'); for (const u of [-1.65, 1.65]) F.sconce(s, u, 5.5);
  s.round('walnut', -1.95, 1.95, 0.02, 1.2, 2.98, 3.1, 0.02); s.round('walnut', -1.9, 1.9, 0.02, 1.12, 2.42, 2.98, 0.02);
  for (const u of [-1.26, 0, 1.26]) { s.box('slatBack', u - 0.61, u + 0.61, 1.11, 1.126, 2.46, 2.95); s.round('walnut', u - 0.59, u + 0.59, 1.11, 1.15, 2.48, 2.93, 0.01); s.beam('brass', [u - 0.2, 1.18, 2.72], [u + 0.2, 1.18, 2.72], 0.035); }
  const z = 3.1;
  for (const [i, m] of ['cream', 'pearl', 'cream', 'pearl'].entries()) s.round(m, -1.85, -1.15, 0.2, 0.85, z + i * 0.13, z + i * 0.13 + 0.125, 0.045);
  s.round('matteBlack', -0.98, -0.62, 0.35, 0.75, z, z + 0.09, 0.03); s.round('matteBlack', -0.9, -0.7, 0.42, 0.62, z + 0.08, z + 0.55, 0.05); s.round('metal', -0.91, -0.69, 0.44, 0.6, z + 0.53, z + 0.63, 0.015); // clippers on their charger
  s.lathe('glass', -0.35, 0.5, z, [[0.13, 0], [0.13, 0.55], [0.12, 0.55]], 20); s.rod('denim', -0.35, 0.5, z + 0.01, z + 0.38, 0.12, 20); s.rod('metal', -0.35, 0.5, z + 0.55, z + 0.6, 0.14, 20); for (const [i, m] of ['matteBlack', 'pearl', 'matteBlack'].entries()) s.beam(m, [-0.41 + i * 0.06, 0.5, z + 0.05], [-0.45 + i * 0.1, 0.5, z + 0.78], 0.05, 0.02); // combs in a jar
  s.lathe('pearl', 0.05, 0.5, z, [[0.001, 0], [0.13, 0], [0.13, 0.4], [0.05, 0.52], [0.05, 0.58], [0.001, 0.58]], 20); s.round('matteBlack', 0.0, 0.1, 0.42, 0.72, z + 0.58, z + 0.68, 0.02); s.beam('matteBlack', [0.05, 0.66, z + 0.6], [0.05, 0.62, z + 0.46], 0.03); // spray bottle
  s.lathe('walnut', 0.45, 0.55, z, [[0.001, 0], [0.09, 0], [0.07, 0.16], [0.1, 0.24], [0.001, 0.26]], 16); s.lathe('cream', 0.45, 0.55, z + 0.24, [[0.09, 0], [0.15, 0.26], [0.001, 0.3]], 16); // neck brush
  s.put('matteBlack', new THREE.CylinderGeometry(0.13, 0.17, 0.62, 20).rotateZ(Math.PI / 2), 1.35, 0.55, z + 0.17); s.put('brass', lying(0.135, 0.05), 1.05, 0.55, z + 0.17); s.beam('matteBlack', [1.45, 0.62, z + 0.12], [1.5, 0.98, z + 0.06], 0.11); // hair dryer
  // A cape on its hook.
  s.round('brass', 2.36, 2.46, 0.01, 0.05, 5.55, 5.75, 0.01); s.beam('brass', [2.41, 0.03, 5.62], [2.41, 0.2, 5.68], 0.035); s.lathe('charcoal', 2.41, 0.16, 2.85, [[0.36, 0], [0.33, 0.7], [0.24, 1.9], [0.1, 2.68], [0.05, 2.8], [0.001, 2.82]], 20, 0.38);
}

// On a pump base, with a footrest toward the mirror. The dark mat keeps cut hair in one place.
function barberChair(s) {
  s.round('dark', -1.95, 1.95, -1.7, 1.45, 0.003, 0.04, 0.015);
  s.lathe('metal', 0, 0, 0.04, [[0.001, 0], [0.98, 0], [0.98, 0.05], [0.85, 0.11], [0.3, 0.19], [0.19, 0.26], [0.19, 0.75], [0.001, 0.75]], 36); s.rod('steel', 0, 0, 0.78, 1.42, 0.13, 20); s.beam('metal', [0.15, -0.2, 0.62], [0.85, -0.55, 0.78], 0.06); s.ball('dark', 0.85, -0.55, 0.79, 0.08);
  s.round('metal', -0.72, 0.72, -0.68, 0.72, 1.4, 1.52, 0.03); s.soft('leather', -0.76, 0.76, -0.7, 0.8, 1.5, 1.95, 0.13, 0.06); s.soft('leather', -0.74, 0.74, -0.98, -0.68, 1.95, 3.55, 0.12, 0.05, -0.1);
  for (const u of [-0.22, 0.22]) s.beam('metal', [u, -0.88, 3.4], [u, -0.95, 3.85], 0.05); s.soft('leather', -0.44, 0.44, -1.1, -0.82, 3.72, 4.16, 0.1, 0.04, -0.1);
  for (const u of [-0.88, 0.88]) { s.beam('metal', [u, 0.42, 1.48], [u, 0.42, 2.55], 0.09); s.beam('metal', [u, -0.62, 1.48], [u, -0.7, 2.55], 0.09); s.beam('metal', [u, -0.66, 1.52], [u, 0.46, 1.52], 0.09); s.soft('leather', u - 0.12, u + 0.12, -0.78, 0.6, 2.52, 2.7, 0.07, 0.02); }
  for (const u of [-0.42, 0.42]) s.beam('metal', [u, 0.68, 1.45], [u, 1.2, 0.62], 0.07); s.beam('metal', [-0.5, 1.2, 0.62], [0.5, 1.2, 0.62], 0.07); s.round('metal', -0.55, 0.55, 1.08, 1.5, 0.52, 0.58, 0.02);
  s.sit(0, -0.3, 1.95, [1.55, 0.58], -0.1);
}
