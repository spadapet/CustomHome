import * as THREE from 'three';
import { HEARTH } from './plan.js';
import { pieces, FACING } from './pieces.js';

// Couches and chairs in front of the living room fireplace. `rear` is the one in `living.js`.
export const SEATING = {
  'L-shaped': [['rear', 'L, short side at the back windows'], ['front', 'L, short side at the piano'], ['small', 'Small L and a swivel chair'], ['chaiseRear', 'Chaise at the back windows'], ['chaiseFront', 'Chaise at the piano'], ['ushape', 'U-shaped']],
  Sofas: [['long', 'One long sofa'], ['chairs', 'Sofa and two swivel chairs'], ['love', 'Sofa and love seat'], ['facing', 'Two sofas facing each other']],
  Round: [['curved', 'Curved sofa'], ['round', 'Four swivel chairs']],
};
export const SEATING_VIEW = { id: 'seating', level: '1', at: [9.6, 11.2, 1], from: [15.6, 19.6, 8.2] };

const G = 'furn', M = 'couch', { FRONT, REAR, RIGHT, LEFT } = FACING, c = HEARTH;
const BACK = 15.08, TIP = BACK - 7.66; // the back of every couch, where the owner moved the first one, and how far its short side reaches toward the fire
const DEEP = 3.66, ARM = 0.62, BK = 0.42, LOW = 0.26, SEAT = 1.02, TOP = 1.56;

// A straight part of a couch, from `u` on. An end is an 'arm', or the back of the part around the 'corner', which that part draws.
// Seats are [width, kind, depth]: a 'chaise' is a deep one to lie on, a 'corner' is shared with the next part, and that part has only 'cushions' over it.
function part(s, u, seats, ends, deep = DEEP) {
  const wide = (e) => (e === 'arm' ? ARM : BK), from = u; let at = u + wide(ends[0]);
  const spans = seats.map(([w, kind, d = deep]) => { const a = at; at += w; return [a, at, kind, d]; }), to = at + wide(ends[1]);
  s.soft(M, from, to, 0, BK, 0.3, 2.5, 0.12, 0); ends.forEach((e, i) => { if (e === 'arm') s.soft(M, i ? to - ARM : from, i ? to : from + ARM, 0, deep, 0.3, 2.08, 0.16, 0.02); });
  spans.forEach(([a, b, kind, d], i) => {
    const first = !i, last = i === spans.length - 1, low = a - (first ? wide(ends[0]) - 0.04 : 0), high = b + (last ? wide(ends[1]) - 0.04 : 0);
    if (kind !== 'cushions') { s.round(M, kind === 'chaise' ? a + 0.03 : low, kind === 'chaise' ? b - 0.03 : high, 0.03, d - 0.1, LOW, SEAT, 0.06); s.soft(M, a + 0.01, b - 0.01, BK, d, SEAT, TOP, 0.13, 0.05); }
    const p = kind === 'corner' && first ? a + 0.72 : a, q = kind === 'corner' && !first ? b - 0.72 : b; s.soft(M, p + 0.01, q - 0.01, BK + 0.03, BK + 0.69, TOP - 0.04, 2.86, 0.2, 0.1, -0.16);
    if (!kind) s.sit((a + b) / 2, d - 1.6, TOP, [1.8, 0], -0.24); else if (kind === 'chaise') s.sit((a + b) / 2, 1.6, TOP, [2.7, TOP + 0.06], -0.3);
  });
  const legs = [[from + 0.3, 0.3], [to - 0.3, 0.3], [from + 0.3, deep - 0.35], [to - 0.3, deep - 0.35], ...spans.filter(([, , kind]) => kind === 'chaise').flatMap(([a, b, , d]) => [[a + 0.3, d - 0.35], [b - 0.3, d - 0.35]])]; if (to - from > 7) legs.push([(from + to) / 2, 0.3], [(from + to) / 2, deep - 0.35]);
  for (const [a, v] of legs) s.rod('walnut', a, v, 0, 0.28, 0.08);
}
const row = (n, w) => Array.from({ length: n }, () => [w]);

// A couch along the walkway with its short side at the rear, the front or both, from `y0` to `y1`.
function corner(F, y0, y1, sides, tip, seats) {
  const ends = ['rear', 'front'].map((e) => (sides.includes(e) ? 'corner' : 'arm')), room = y1 - y0 - ends.reduce((n, e) => n + (e === 'corner' ? DEEP : ARM), 0), turn = [DEEP - BK, 'corner'];
  part(F.spot(BACK, 0, LEFT), y0, [...(ends[0] === 'corner' ? [turn] : []), ...row(seats, room / seats), ...(ends[1] === 'corner' ? [turn] : [])], ends);
  const long = BACK - DEEP - tip - ARM, n = long > 2.9 ? 2 : 1, over = [DEEP - BK, 'cushions'];
  if (sides.includes('rear')) part(F.spot(0, y0, FRONT), tip, [...row(n, long / n), over], ['arm', 'corner']); if (sides.includes('front')) part(F.spot(0, y1, REAR), -BACK, [over, ...row(n, long / n)], ['corner', 'arm']);
}
// An L in the corner of a left and a front wall, `left` and `front`: `long` along the front one, with two seats, and `side` along the left one, with a wide seat.
export function sectional(F, left, front, long, side, deep = 3.2) {
  const turn = deep - BK; part(F.spot(left, 0, RIGHT), -front, [[turn, 'corner'], [side - deep - ARM]], ['corner', 'arm'], deep); part(F.spot(0, front, REAR), -left - long, [...row(2, (long - deep - ARM) / 2), [turn, 'cushions']], ['arm', 'corner'], deep);
}
const straight = (F, x, y, turn, seats, deep) => part(F.spot(x, y, turn), -ARM - seats.reduce((n, [w]) => n + w, 0) / 2, seats, ['arm', 'arm'], deep);

// Part of a ring around the place that a curved sofa faces, which is at `R` from its back.
const R = 8, BEND = 0.66;
function curved(B) {
  const x = BACK - R, ring = (r1, r2, a1, a2, z1, z2, e) => {
    const s = new THREE.Shape(), da = e / r2; s.absarc(0, 0, r2 - e, a1 + da, a2 - da, false); s.absarc(0, 0, r1 + e, a2 - da * (r2 / r1), a1 + da * (r2 / r1), true);
    B.place(G, M, new THREE.ExtrudeGeometry(s, { depth: z2 - z1 - 2 * e, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 4, curveSegments: 20 }).rotateX(-Math.PI / 2), x, c, z1 + e);
  };
  ring(R - 3.4, R - 0.1, -BEND + 0.01, BEND - 0.01, LOW, SEAT, 0.06); ring(R - 0.55, R, -BEND, BEND, 0.3, 2.45, 0.14);
  for (let i = 0; i < 3; i++) { const a = BEND * (-1 + (i * 2) / 3), b = a + (BEND * 2) / 3, t = (a + b) / 2, sit = R - 1.95; ring(R - 3.5, R - 0.5, a + 0.001, b - 0.001, SEAT, TOP, 0.11); ring(R - 1.2, R - 0.5, a + 0.001, b - 0.001, TOP - 0.06, 2.75, 0.2); B.use({ kind: 'sit', at: [x + Math.cos(t) * sit, c + Math.sin(t) * sit], z: TOP, floor: 0, face: [-Math.cos(t), -Math.sin(t)], feet: [1.8, 0], lean: -0.24 }); }
  return [-1, 0, 1].flatMap((k) => [R - 0.4, R - 3.1].map((r) => [x + Math.cos(k * (BEND - 0.06)) * r, c + Math.sin(k * (BEND - 0.06)) * r]));
}

const toward = (x, y, tx, ty) => [x, y, 0, Math.atan2(ty - y, tx - x)]; // a swivel chair and the point it is turned to
const LAYOUTS = {
  front: (F, sofa) => sofa(() => corner(F, c - 5.78, c + 5.48, ['front'], TIP, 3)),
  small: (F, sofa) => { sofa(() => corner(F, c - 5, c + 4.3, ['rear'], BACK - 6.8, 2)); F.swivel(...toward(7.6, c + 4.7, 5, c)); },
  chaiseRear: (F, sofa) => sofa(() => straight(F, BACK, c, LEFT, [[2.9, 'chaise', 5.7], [2.7], [2.7]])),
  chaiseFront: (F, sofa) => sofa(() => straight(F, BACK, c, LEFT, [[2.7], [2.7], [2.9, 'chaise', 5.7]])),
  ushape: (F, sofa) => sofa(() => corner(F, c - 6.5, c + 5.9, ['rear', 'front'], TIP, 2)),
  long: (F, sofa) => sofa(() => straight(F, BACK, c, LEFT, row(3, 2.95))),
  chairs: (F, sofa) => { sofa(() => straight(F, BACK, c, LEFT, row(3, 2.3))); for (const e of [-1, 1]) F.swivel(...toward(7.9, c + e * 5, 5.6, c)); },
  love: (F, sofa) => { sofa(() => straight(F, BACK, c + 0.7, LEFT, row(3, 2.3))); sofa(() => straight(F, 8, c - 7, FRONT, row(2, 2.35), 3.4)); },
  facing: (F, sofa) => { for (const [e, turn] of [[-1, FRONT], [1, REAR]]) sofa(() => straight(F, 9.1, c + e * 5.7, turn, row(3, 2.3), 3.3)); },
  curved: (F, sofa, B) => sofa(() => { for (const [x, y] of curved(B)) F.rod('walnut', x, y, 0, 0.3, 0.08); }),
  round: (F) => { for (const [r, a] of [[7.2, -0.86], [7.2, -0.29], [7.2, 0.29], [7.2, 0.86]]) F.swivel(...toward(3.4 + Math.cos(a) * r, c + Math.sin(a) * r, 3.4, c)); },
};

// Each one is a section of its own, so moves saved in the furniture layout stay with the layout of the couches they were made in.
export function seating(B, o) {
  const F = pieces(B, G, 0, o.hardware);
  for (const [id, draw] of Object.entries(LAYOUTS)) B.section(`seating ${id}`, [o.seating === id], () => { if (o.seating === id) draw(F, (make) => B.item('sofa', () => B.slim(make)), B); });
}
