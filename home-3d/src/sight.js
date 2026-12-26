import { CX, CY } from './builder.js';

const STAIRS = [1, 11.8, 21.9, 31.3]; // the opening in the first floor, in plan feet
const RIGHT = 56; // the right wall

// Furniture that can't be seen from the camera while someone walks around, so it isn't worth drawing. The basement shows only down its stairs and, from outside,
// through its rear and side windows, however far away. What stands upstairs can't be seen from the basement except up the stairs. `solid.js` still needs all of it, so hide it only while drawing.
export function unseen({ groups }, { position: { x, y, z } }) {
  const u = x + CX, v = z + CY, [x1, x2, y1, y2] = STAIRS, stairs = Math.hypot(Math.max(x1 - u, 0, u - x2), Math.max(y1 - v, 0, v - y2)), outside = v < 1 || u < 0.5 || u > RIGHT - 0.5;
  const hide = y < -1.5 && !outside ? (stairs > 0.5 ? ['furn', 'furn2'] : []) : outside || (y < 9 && stairs < 12) ? [] : ['furn0'];
  return hide.map((k) => groups[k]).filter((g) => g.visible);
}
