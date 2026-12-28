import * as THREE from 'three';
import { GRADE, PAVER } from './plan.js';
import { FACING, pieces } from './pieces.js';
import { basketball, soccerBall } from './tools.js';

// Things kept in the garage besides tools, and the ball locker outside.
const across = (r, t, n = 18) => new THREE.CylinderGeometry(r, r, t, n).rotateZ(Math.PI / 2); // lying along `u`
const small = (s, m, u, v, z, r) => s.put(m, new THREE.SphereGeometry(r, 12, 8), u, v, z);

// Two-stage snow blower, 24" wide and 4'-3" long. `v` runs from its handles to its front.
export function snowBlower(s) {
  s.box('orange', -1, 1, 1.05, 1.13, 0.12, 1.75); for (const e of [-1, 1]) { s.box('orange', e * 0.97 - 0.03, e * 0.97 + 0.03, 1.1, 2.05, 0.08, 1.5); s.round('bar', e * 1.03 - 0.04, e * 1.03 + 0.04, 1.2, 1.8, 0, 0.3, 0.03); }
  s.box('orange', -1, 1, 1.1, 1.75, 1.7, 1.76); s.box('metal', -0.98, 0.98, 1.1, 1.2, 0.04, 0.14); s.put('bar', across(0.07, 1.9), 0, 1.62, 0.78);
  for (let i = 0; i < 8; i++) { const u = -0.82 + i * 0.234; s.put('metal', new THREE.TorusGeometry(0.5, 0.045, 5, 20).rotateY(Math.PI / 2 + (u < 0 ? 0.28 : -0.28)), u, 1.62, 0.78); }
  s.rod('orange', 0, 0.8, 1.5, 2.45, 0.22, 18); s.beam('orange', [0, 0.8, 2.4], [0.12, 1.12, 2.85], 0.36, 0.2);
  s.round('matteBlack', -0.5, 0.5, -0.45, 0.85, 0.55, 1.05, 0.05); s.round('matteBlack', -0.55, 0.5, -0.4, 0.6, 1.05, 1.95, 0.12); s.round('orange', -0.42, 0.38, -0.3, 0.5, 1.93, 2.08, 0.05); s.rod('bar', 0.3, -0.15, 2.05, 2.15, 0.08, 12);
  for (const e of [-1, 1]) { s.put('tire', across(0.62, 0.36, 22), e * 0.76, -0.15, 0.62); s.put('bar', across(0.3, 0.38), e * 0.76, -0.15, 0.62); s.beam('matteBlack', [e * 0.5, -0.3, 1], [e * 0.62, -1.85, 3.05], 0.09); s.beam('matteBlack', [e * 0.62, -1.83, 3.05], [e * 0.62, -2.2, 3.1], 0.12); s.beam('bar', [e * 0.62, -1.7, 3.2], [e * 0.62, -2.15, 3.24], 0.04); }
  s.round('matteBlack', -0.62, 0.62, -1.72, -1.4, 2.72, 2.92, 0.04); for (const u of [-0.25, 0.1]) s.beam('orange', [u, -1.55, 2.9], [u, -1.62, 3.15], 0.05);
}

// ---- Bats, rackets, mitts and small balls, on the pegboard ----
function racket(s, u, v, z, m) { // stands on two pegs at `z`, with its head up
  s.put(m, new THREE.TorusGeometry(1, 0.07, 6, 30).scale(0.4, 0.53, 0.6), u, v, z + 0.8); for (const e of [-1, 1]) s.beam(m, [u + e * 0.22, v, z + 0.36], [u, v, z - 0.06], 0.045);
  for (let i = -4; i <= 4; i++) { const a = i / 5, h = 0.51 * Math.sqrt(1 - a * a), w = 0.38 * Math.sqrt(1 - a * a); s.wire('pearl', [u + a * 0.38, v, z + 0.8 - h], [u + a * 0.38, v, z + 0.8 + h], 0.012); s.wire('pearl', [u - w, v, z + 0.8 + a * 0.51], [u + w, v, z + 0.8 + a * 0.51], 0.012); }
  s.beam(m, [u, v, z], [u, v, z - 0.3], 0.07); s.rod('matteBlack', u, v, z - 0.92, z - 0.28, 0.055, 10);
}
function mitt(s, u, v, z) { // hangs from a hook at `z`, fingers down
  s.beam('metal', [u, 0.08, z], [u, v + 0.06, z], 0.04); s.beam('leather', [u - 0.17, v, z - 0.06], [u + 0.17, v, z - 0.06], 0.16, 0.1);
  s.put('leather', new THREE.SphereGeometry(1, 16, 10).scale(0.33, 0.33, 0.15), u, v, z - 0.36); for (let i = 0; i < 4; i++) { const k = i - 1.2; s.beam('leather', [u + k * 0.13, v, z - 0.5], [u + k * 0.17, v + 0.03, z - 0.88 + Math.abs(k) * 0.05], 0.135, 0.12); }
  s.beam('leather', [u - 0.24, v, z - 0.34], [u - 0.43, v + 0.05, z - 0.66], 0.15, 0.13); s.put('walnut', new THREE.TorusGeometry(0.17, 0.016, 5, 16), u, v + 0.145, z - 0.4);
}
function ballBasket(s, u, z, m, r) { // wire basket on the wall, open at the top
  const w = 0.62, d = 0.62, h = 0.5; for (const k of [z, z + h / 2, z + h]) { for (const v of [0.05, d]) s.beam('metal', [u - w, v, k], [u + w, v, k], 0.025); for (const e of [-w, w]) s.beam('metal', [u + e, 0.05, k], [u + e, d, k], 0.025); }
  for (let i = 0; i <= 8; i++) { const x = u - w + (i * w) / 4; s.wire('metal', [x, d, z], [x, d, z + h], 0.016); s.wire('metal', [x, 0.05, z], [x, d, z], 0.016); }
  for (let k = 0; k < 2; k++) for (let i = 0; i < 5 - k; i++) for (let j = 0; j < 2; j++) small(s, m, u - 0.46 + i * 0.23 + k * 0.115, 0.2 + j * 0.25 + k * 0.03, z + r + 0.02 + k * r * 1.6, r);
}
// Both of these go on the tool wall, with their middle at `c`. Their hooks stay clear of the brackets of the shelves above.
export function sportsBoard(s, c) {
  const pegs = (u, half, z) => { for (const e of [-half, half]) s.beam('metal', [u + e, 0.06, z - 0.03], [u + e, 0.36, z], 0.035); };
  for (const [u, m] of [[-1.15, 'denim'], [-0.2, 'apple']]) { pegs(c + u, 0.1, 4.33); racket(s, c + u, 0.24, 4.4, m); }
  pegs(c + 0.5, 0.085, 5.58); s.lathe('board', c + 0.5, 0.24, 2.98, [[0.001, 0], [0.09, 0.02], [0.11, 0.25], [0.11, 0.9], [0.06, 1.7], [0.045, 2.3], [0.045, 2.62], [0.09, 2.66], [0.09, 2.73], [0.001, 2.75]], 14);
  mitt(s, c + 1.2, 0.22, 5.55); mitt(s, c + 1.2, 0.22, 4.4); ballBasket(s, c - 0.9, 2.35, 'lemon', 0.108); ballBasket(s, c + 0.9, 2.35, 'pearl', 0.12);
}

// ---- Car washing, on the pegboard by the garage door ----
function bucket(s, u, v, z, m) { s.lathe(m, u, v, z, [[0.001, 0], [0.38, 0], [0.47, 1.12], [0.5, 1.12], [0.5, 1.2], [0.44, 1.2], [0.36, 0.06], [0.001, 0.06]], 24); s.put('metal', new THREE.TorusGeometry(0.47, 0.012, 4, 20, Math.PI).rotateX(1.15), u, v, z + 1.12); }
function bottle(s, u, v, z, m, trigger) { s.rod(m, u, v, z, z + 0.55, 0.13, 14); s.lathe(m, u, v, z + 0.55, [[0.13, 0], [0.05, 0.12], [0.001, 0.12]], 14); s.rod('matteBlack', u, v, z + 0.65, z + 0.78, 0.055, 10); if (trigger) { s.beam('matteBlack', [u, v - 0.06, z + 0.8], [u, v + 0.17, z + 0.8], 0.08); s.beam('matteBlack', [u, v + 0.08, z + 0.78], [u, v + 0.13, z + 0.62], 0.03); } }
export function washBoard(s, c) {
  const z = 4.75, mid = 0.3; s.box('board', c - 1.3, c + 1.3, 0.07, 0.56, z - 0.06, z); s.box('board', c - 1.3, c + 1.3, 0.53, 0.56, z, z + 0.1); for (const e of [-1.1, 1.1]) s.beam('metal', [c + e, 0.08, z - 0.4], [c + e, 0.5, z - 0.08], 0.05);
  for (const [i, [m, spray]] of [['denim', 0], ['lemon', 0], ['apple', 1], ['pearl', 1], ['orange', 1]].entries()) bottle(s, c - 1.1 + i * 0.3, mid, z, m, spray);
  for (const [i, m] of ['lemon', 'denim', 'lemon', 'denim'].entries()) s.soft(m, c + 0.4, c + 1.2, 0.09, 0.52, z + i * 0.11, z + 0.12 + i * 0.11, 0.05, 0.01); // drying towels
  // One bucket inside the other on a hook, and a wheel brush.
  const b = c - 0.45; s.beam('metal', [b, 0.06, 4.28], [b, 0.66, 4.28], 0.05); s.beam('metal', [b, 0.65, 4.26], [b, 0.65, 4.38], 0.05); bucket(s, b, 0.6, 2.62, 'denim'); bucket(s, b, 0.6, 2.8, 'apple');
  const w = c + 0.8; s.beam('metal', [w, 0.06, 4.2], [w, 0.24, 4.2], 0.04); s.beam('board', [w, 0.2, 4.24], [w, 0.2, 3.1], 0.07); s.round('pearl', w - 0.13, w + 0.13, 0.12, 0.3, 2.6, 3.15, 0.06);
}

// ---- Outside: cedar ball locker in the back right corner of the house, beside the egress well ----
// It has a roof, a back and closed sides. The front is elastic cords, so that a ball goes in and out without opening anything.
export const LOCKER = { wide: 1.9, deep: 1.7, high: 4.4, y: 1.1 };
export function ballLocker(B) {
  const s = pieces(B, 'base', GRADE).spot(56.12, LOCKER.y, FACING.RIGHT, PAVER - GRADE), { wide, deep, high } = LOCKER, w = wide / 2, front = high - 0.35, floors = [0.2, 2.1], post = 0.14, slope = Math.atan(0.35 / deep);
  for (const e of [-1, 1]) { for (const [v, h] of [[post / 2, high - 0.02], [deep - post / 2, front]]) s.box('cedarDark', e * (w - post / 2) - post / 2, e * (w - post / 2) + post / 2, v - post / 2, v + post / 2, 0, h); for (let i = 0; i < 9; i++) { const z = 0.2 + i * 0.425; s.box('cedar', e * (w - 0.05) - 0.03, e * (w - 0.05) + 0.03, post, deep - post, z, z + 0.41); } }
  for (let i = 0; i < 9; i++) { const z = 0.2 + i * 0.44; s.box('cedar', post - w, w - post, 0.03, 0.08, z, z + 0.425); }
  for (const z of floors) { s.box('cedar', post - w, w - post, 0.08, deep - 0.05, z - 0.06, z); s.box('cedarDark', post - w, w - post, deep - 0.1, deep, z - 0.12, z + 0.16); } s.box('cedarDark', post - w, w - post, deep - 0.1, deep, front - 0.18, front);
  s.put('cedarDark', new THREE.BoxGeometry(wide + 0.14, 0.07, deep + 0.35).rotateX(slope), 0, deep / 2 + 0.08, high - 0.14, false);
  for (const [z1, z2] of [[floors[0] + 0.1, floors[1] - 0.08], [floors[1] + 0.1, front - 0.1]]) for (let i = 0; i < 6; i++) { const u = (post - w) * 0.86 + (i * (w - post) * 1.72) / 5; s.rod('matteBlack', u, deep - 0.05, z1, z2, 0.018, 6); }
  basketball(s, -0.4, 0.75, floors[0]); basketball(s, 0.4, 0.85, floors[0]); soccerBall(s, -0.38, 0.75, floors[1]); soccerBall(s, 0.4, 0.8, floors[1]); const [u, v, z] = [0, 0.8, floors[0] + 0.66]; s.ball('lemon', u, v, z + 0.37, 0.35); // a volleyball on top
}
