import * as THREE from 'three';
import { CX, CY } from './builder.js';
import { FLOOR2 } from './plan.js';

const FLOORS = { ext1: 0, ext2: FLOOR2 }, NEAR = 0.3; // feet added around each opening
const STAIRS = [1, 11.8, 21.9, 31.3]; // the opening in the first floor, in plan feet
const RIGHT = 56; // the right wall

// Furniture that can't be seen from the camera while someone walks around, so it isn't worth drawing. The basement shows only down its stairs and, from outside,
// through its rear and side windows, however far away. What stands upstairs can't be seen from the basement except up the stairs. `solid.js` still needs all of it, so hide it only while drawing.
export function unseen({ groups }, { position: { x, y, z } }) {
  const u = x + CX, v = z + CY, [x1, x2, y1, y2] = STAIRS, stairs = Math.hypot(Math.max(x1 - u, 0, u - x2), Math.max(y1 - v, 0, v - y2)), outside = v < 1 || u < 0.5 || u > RIGHT - 0.5;
  const hide = y < -1.5 && !outside ? (stairs > 0.5 ? ['furn', 'furn2'] : []) : outside || (y < 9 && stairs < 12) ? [] : ['furn0'];
  return hide.map((k) => groups[k]).filter((g) => g.visible);
}

// Furniture that can't be seen from outside the house: what stands indoors, where no line from the camera through a window or door reaches it. Each opening lets
// through a pyramid that starts at the camera, and a mesh that touches none of them isn't drawn. Returns meshes to hide only while drawing.
const way = new THREE.Vector3(), point = new THREE.Vector3();
export function indoors({ groups, plan }, camera) {
  const { position: p } = camera, far = camera.isOrthographicCamera ? 1e5 : 0; camera.getWorldDirection(way); // in a flat view every line runs the same way, as from a camera very far off
  const eye = [p.x - way.x * far + CX, p.z - way.z * far + CY, p.y - way.y * far], rooms = inside(plan), openings = plan.openings ??= open(plan);
  if (rooms.some(([a, b, c, d]) => eye[0] > a - 1 && eye[0] < b + 1 && eye[1] > c - 1 && eye[1] < d + 1)) return []; // over or in the house
  const facing = openings.map(({ across, f, out, spans }) => ({ across, d: (eye[1 - across] - f) * out, out, spans })).filter(({ d }) => d > 0.01);
  const seen = ([low, high]) => facing.some(({ across, d, out, spans }) => {
    const deep = 1 - across, near = Math.max(d, out > 0 ? eye[deep] - high[deep] : low[deep] - eye[deep]), last = out > 0 ? eye[deep] - low[deep] : high[deep] - eye[deep]; if (last < d) return false;
    return spans.every(([a, b], i) => { const k = i ? 2 : across, e = eye[k], at = (v, t) => e + ((v - e) * t) / d; return Math.min(at(a, near), at(a, last)) < high[k] && Math.max(at(b, near), at(b, last)) > low[k]; });
  });
  const hidden = []; for (const k of ['furn', 'furn2']) if (groups[k].visible) for (const m of groups[k].children) { if (!m.visible) continue; const box = extent(m, rooms); if (box && !seen(box)) hidden.push(m); }
  return hidden;
}
// The rooms, as rectangles that leave no gap: the main part, the garage's side and the dining room, each [left, right, rear, front].
let last = [], key = '';
const inside = (plan) => {
  if (plan.indoors) return plan.indoors; const f = Object.groupBy(plan.ext1, (w) => w.side), [[main, garage], [rear, dining], [left, near], [far, right, step]] = ['W', 'E', 'N', 'S'].map((k) => f[k].map((w) => w.f)).map((v, i) => (i ? v : [v[1], v[0]]));
  const rooms = [[left, step, rear, main], [step, right, rear, garage], [near, far, dining, rear]], now = rooms.join(); if (now !== key) { key = now; last = rooms; } return (plan.indoors = last);
};
// Everything in the outside walls that can be looked through. `across` is the plan axis an opening runs along.
const open = (plan) => Object.entries(FLOORS).flatMap(([k, z]) => plan[k].flatMap((w) => w.ops.map((o) => ({ across: w.side === 'E' || w.side === 'W' ? 0 : 1, f: w.f, out: w.side === 'N' || w.side === 'E' ? -1 : 1, spans: [[o.a - NEAR, o.b + NEAR], [z + o.s - NEAR, z + o.h + NEAR]] }))));
// How far a mesh reaches in plan feet, or null for one with any part outdoors, which is always drawn.
function extent(m, rooms) {
  const { geometry: g, userData: u } = m, moved = u.moved ?? 0; if (u.reach?.moved === moved && u.reach.rooms === rooms) return u.reach.box;
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity], { array: v } = g.attributes.position; let home = true;
  for (let i = 0; i < v.length; i += 3) { point.fromArray(v, i); const q = [point.x + m.position.x + CX, point.z + CY, point.y]; for (let k = 0; k < 3; k++) { if (q[k] < low[k]) low[k] = q[k]; if (q[k] > high[k]) high[k] = q[k]; } home &&= rooms.some(([a, b, c, d]) => q[0] > a - 0.1 && q[0] < b + 0.1 && q[1] > c - 0.1 && q[1] < d + 0.1); }
  u.reach = { moved, rooms, box: home ? [low, high] : null }; return u.reach.box;
}
