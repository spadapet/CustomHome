import * as THREE from 'three';
import { CX, CY } from './builder.js';
import { FLOOR0, FLOOR2, STEAM, GUEST_SHOWER } from './plan.js';
import { FACING } from './pieces.js';

const { REAR, LEFT } = FACING, [X1, X2] = STEAM.x, [D1, D2] = STEAM.door, [HALF, CAP] = STEAM.half, POST = 0.1;
const CURB = 0.2, OVER = STEAM.doorTop; // a taller curb stops someone walking in

// The large tile around the master bath's shower and tub. Its upright joints are where they line up between walls and leave no narrow strips: 1, 2 and 1 ft across the shower's end wall. Its level joints are 4 and 8 ft up.
const JOINT = [22.67 - CX, 16.5 - CY];
export function layStone(B, group, draw) {
  draw('bathStone'); const { count, position: p, uv } = B.last(group, 'bathStone');
  for (let i = 0; i < count; i += 3) {
    const flat = (k) => [3, 6].every((d) => Math.abs(p[i * 3 + k] - p[i * 3 + d + k]) < 1e-3), side = flat(0) ? 0 : flat(2) ? 2 : 1;
    for (let q = i * 3, t = i * 2; q < i * 3 + 9; q += 3, t += 2) { const x = p[q] - JOINT[0], y = p[q + 2] - JOINT[1], up = p[q + 1] - FLOOR2; [uv[t], uv[t + 1]] = side === 0 ? [y, up] : side === 2 ? [x, up] : [x, y]; }
  }
}

// The master bath's shower, closed on every side so that it holds steam: tile on two walls, and glass on half walls and a door on the other two sides, all of it up to the room's ceiling, which is tiled here and level like the rest.
// The seat is at the glass end, against a tiled half wall with the glass on top of it, and beside the door. The main shower is at the other end, behind the glass beside the tub, so that it sprays neither the seat nor the door.
// The steam comes out in the corner there, near the floor and as far from the seat as it gets.
export function steamShower(B, F, { y: [Y1, Y2], seat, cut = 0 }) {
  const TALL = B.walk ? STEAM.high - 0.35 : STEAM.high, LOW = TALL - 0.02; // the tile's underside. The ceilings of a walk hang a little lower, clear of the roof
  const { spot, valve } = F, G = 'furn2', z = FLOOR2, bar = (...a) => F.box('bronze', ...a), tile = (...a) => layStone(B, G, (m) => F.box(m, ...a));
  const end = D1 - 0.06, wx = X1 + HALF, wy = Y1 + HALF, cap = z + CAP;
  F.note('shower', { at: [(X1 + X2) / 2, (Y1 + Y2) / 2], w: X2 - X1, d: Y2 - Y1, glass: TALL, head: 6.6, seat: true, door: D2 - D1, steam: { half: CAP, seat: [seat - wy, 1.5], over: TALL - OVER, ceiling: TALL, bar: SEATED } });
  F.box('showerFloor', X1 + 0.03, X2, Y1 + 0.03, Y2, z + 0.021, z + 0.08); F.tiledWall((a, b, s, t) => tile(X2 - 0.03, X2, a, b, s, t), Y1 + 0.015, Y2, z, z + TALL, Y2 - 0.65); tile(X1, X2, Y2 - 0.03, Y2, z, z + TALL);
  // The half wall goes around the seat, tiled on both sides under a stone cap.
  tile(X1, X2, Y1, wy, z, cap - 0.08); tile(X1, wx, wy, end, z, cap - 0.08); F.box('quartz', X1 - 0.02, X2, Y1 - 0.02, wy + 0.02, cap - 0.08, cap); F.box('quartz', X1 - 0.02, wx + 0.02, wy + 0.02, end, cap - 0.08, cap);
  // The one beside the tub. Its glass is flush with the shower's side, so that no water stands on the cap, and leaves a ledge toward the tub.
  const tx = X1 - STEAM.thick, gx = X1 - 0.07; tile(tx, X1, STEAM.tub, Y2, z, cap - 0.08); F.box('quartz', tx - 0.02, X1 + 0.02, STEAM.tub - 0.02, Y2, cap - 0.08, cap);
  F.box('showerGlass', X1 - 0.055, X1 - 0.01, D2 + POST, Y2 - 0.06, cap, z + TALL - 0.08); bar(gx, X1, D2 + POST, Y2, z + TALL - 0.08, z + TALL); bar(gx, X1, D2 + POST, Y2 - 0.07, cap, cap + 0.05); bar(gx, X1, Y2 - 0.07, Y2, cap, z + TALL - 0.08);
  // The seat's top drains toward the floor, 1/4" per foot.
  const slab = (lip, z1, z2, slope) => {
    const front = seat - lip, pts = [[wx, wy], [X2, wy], [X2, front], ...(cut ? [[wx + cut, front], [wx, D1 - lip]] : [[wx, front]])], g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x - CX, CY - y))), { depth: z2 - z1, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, z1, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (seat - CY - p.getZ(i)) * slope); B.add(G, 'quartz', g);
  };
  slab(0.04, z + 0.05, z + 1.44, 0); slab(0, z + 1.42, z + 1.5, 1 / 48);

  F.box('quartz', X1, X1 + 0.24, end, STEAM.tub, z + 0.02, z + CURB);
  F.box('showerGlass', X1 + 0.012, X1 + 0.057, Y1 + 0.012, D1 - 0.03, cap, z + TALL - 0.04); F.box('showerGlass', X1 + 0.057, X2, Y1 + 0.012, Y1 + 0.057, cap, z + TALL - 0.04); // set back from the frame's faces
  bar(X1, X1 + 0.07, Y1, D2, z + TALL - 0.08, z + TALL); bar(gx, X1 + 0.07, D2, D2 + POST, z + 0.02, z + TALL); // the door hangs on this post, from the floor to the ceiling
  bar(X1 + 0.07, X2, Y1, Y1 + 0.07, z + TALL - 0.08, z + TALL);
  for (const [a, b, low] of [[Y1, Y1 + 0.06, cap], [end, D1, z + CURB]]) bar(X1, X1 + 0.07, a, b, low, z + TALL - 0.08); bar(X2 - 0.06, X2, Y1, Y1 + 0.07, cap, z + TALL - 0.08);

  bar(X1, X1 + 0.07, D1, D2, z + OVER, z + OVER + 0.08); if (B.walk) steamVent(B, false, TALL);

  // The main shower's head is in the middle of the end wall. Its handle and the bottles' niche are on the wall to the left of it, the handle across from the door, to turn it on from outside the spray.
  const r = spot((X1 + X2) / 2, Y2, REAR), s = spot(X2, Y2 - 1.6, LEFT);
  r.beam('bronze', [0, 0.03, 6.75], [0, 1.0, 6.75], 0.05); r.round('bronze', -0.12, 0.12, 0.03, 0.06, 6.63, 6.87, 0.02); r.rod('bronze', 0, 1.0, 6.62, 6.77, 0.03); r.rod('bronze', 0, 1.0, 6.57, 6.63, 0.36, 24); valve(s, -1, 3.9);
  F.bottleNiche(s, 0.95, (...a) => layStone(B, G, (m) => s.box(m, ...a)));
  // The seat's own shower, on a bar that brings it down to someone sitting or up to someone standing.
  const a = spot(X2, seat - 0.6, LEFT);
  F.seatShower(a, ...SEATED, 4.45); valve(a, 0.6, 3.85);
  // The steam outlet, and its control beside the seat.
  const o = spot(STEAM.outlet, Y2, REAR); o.round('bronze', -0.17, 0.17, 0.03, 0.1, 0.62, 0.88, 0.02); o.box('dark', -0.12, 0.12, 0.09, 0.103, 0.645, 0.67);
  const c = spot(X2, seat, LEFT); c.round('bronze', -0.13, 0.13, 0.03, 0.06, 4.5, 4.95, 0.02); c.box('screen', -0.09, 0.09, 0.055, 0.064, 4.66, 4.9);

  // Outside of a walk the tiled ceiling shows only from below, so that the shower can still be seen from above. In a walk it is solid.
  if (!B.walk) { for (const [a, b] of [[Y1, Y2], [Y2, Y1]]) layStone(B, G, (m) => B.tris(G, m, a < b ? [[X1, a, z + LOW], [X2, a, z + LOW], [X2, b, z + LOW]] : [[X2, a, z + LOW], [X1, a, z + LOW], [X1, b, z + LOW]])); return; }
  layStone(B, 'lids', (m) => B.box('lids', m, X1 + 0.01, X2, Y1 + 0.01, Y2, z + LOW, z + TALL + 0.05));
}
const SEATED = [2.9, 5.9]; // bottom and top of the seat shower's bar


// Its glass door, hung on the post at the end of the half wall beside the tub. It opens out into the bath. Dark seals close the gaps around the glass on all four sides.
export const STEAM_DOOR = { a: D1, b: D2, s: 0 }, STEAM_AT = [X1, (D1 + D2) / 2];
export const steamDoor = (B, open) => glassDoor(B, 'f2', { x: X1 + 0.012, pin: D2, free: D1, out: -1, z: FLOOR2, curb: CURB, top: OVER, sealed: true }, open);
// One of `showerDoors` in `plan.js`, without the seals.
export const showerDoor = (B, { floor, axis, face, door: [a, b], pin, out, rim }, open) => glassDoor(B, ['furn0', 'furn', 'furn2'][floor], { axis, x: face, pin: pin === 'a' ? a : b, free: pin === 'a' ? b : a, out, z: [FLOOR0, 0, FLOOR2][floor], curb: rim ?? GUEST_SHOWER.curb, top: GUEST_SHOWER.top }, open);
// A glass door in the plane x, or y when it runs along the `axis` x, hung at `pin` and opening toward `out`, with a handle on both faces.
function glassDoor(B, G, { axis = 'y', x, pin, free, out, z, curb, top: over, sealed }, open) {
  const low = z + curb + 0.03, top = z + over - 0.03, w = Math.abs(pin - free), way = Math.sign(pin - free), turned = (across, along) => (axis === 'y' ? [...across, ...along] : [...along, ...across]), box = (m, a, b, p, q, z1, z2) => B.box(G, m, ...turned([x + a, x + b], [free + way * p, free + way * q].sort((i, j) => i - j)), z1, z2); // p and q are feet from the free edge
  B.hang(turned([x], [pin]), turned([0], [-way]), turned([out], [0]), 90, open, () => {
    box('showerGlass', 0, 0.035, 0.02, w - 0.02, low, top);
    if (sealed) for (const [a, b, s, t] of [[0, 0.03, z + curb, z + over], [w - 0.03, w, z + curb, z + over], [0.03, w - 0.03, z + curb, low + 0.01], [0.03, w - 0.03, top - 0.01, z + over]]) box('dark', -0.006, 0.041, a, b, s, t);
    for (const h of [z + curb + 0.9, z + (over + curb + 0.4) / 2, z + over - 1.1]) { box('bronze', -0.025, 0.06, w - 0.22, w - 0.01, h - 0.15, h + 0.15); B.cyl(G, 'bronze', ...turned([x], [pin - way * 0.005]), h - 0.15, h + 0.15, 0.025, 0.025, 10); }
    const y = 0.22; for (const [n, k] of [[0, -1], [0.035, 1]]) { const span = (p, q) => [n + k * p, n + k * q].sort((i, j) => i - j); box('bronze', ...span(0.14, 0.19), y - 0.03, y + 0.03, z + 2.9, z + 3.9); for (const h of [z + 3, z + 3.8]) box('bronze', ...span(0, 0.14), y - 0.025, y + 0.025, h - 0.025, h + 0.025); }
  });
}

// The glass panel between the door and the ceiling. Its bottom swings into the shower to let the steam out afterward, so drips stay inside. Closed, it is sealed like the door.
export function steamVent(B, open, tall = STEAM.high) {
  const z = FLOOR2, low = z + OVER + 0.08, top = z + tall - 0.08, box = (m, a, b, y1, y2, z1, z2) => B.box('f2', m, X1 + a, X1 + b, y1, y2, z1, z2);
  B.swing([X1 + 0.03, D1, top], [0, 0, -1], [1, 0, 0], open ? 30 : 0, () => {
    box('showerGlass', 0.012, 0.047, D1 + 0.02, D2 - 0.02, low + 0.02, top - 0.02);
    for (const [a, b, s, t] of [[D1, D1 + 0.03, low, top], [D2 - 0.03, D2, low, top], [D1 + 0.03, D2 - 0.03, low, low + 0.03], [D1 + 0.03, D2 - 0.03, top - 0.03, top]]) box('dark', 0.006, 0.053, a, b, s, t);
    const y = (D1 + D2) / 2; box('bronze', -0.03, 0.012, y - 0.1, y + 0.1, low + 0.03, low + 0.1);
  });
}

// The steam generator, on the wall of the storage closet behind the shower, 17" x 18" x 8" with 12" clear at both ends and above. Pipes go to the shower's wall on the left.
export function steamGenerator({ spot, note }) {
  const s = spot(28.09, 14.67), W = 3.5, u = W / 2, w = 17 / 24, low = 4.3, top = low + 1.5, deep = 7.875 / 12;
  note('generator', { at: s.X(u, 0.4), w: w * 2, h: top - low, d: deep, side: u - w });
  s.box('board', u - 0.85, u + 0.85, 0.005, 0.05, low - 0.1, top + 0.1); s.round('stainless', u - w, u + w, 0.05, 0.05 + deep, low, top, 0.02); s.box('dark', u - 0.3, u + 0.3, 0.05 + deep, 0.055 + deep, top - 0.45, top - 0.2); s.box('moss', u + 0.42, u + 0.5, 0.05 + deep, 0.056 + deep, top - 0.36, top - 0.28);
  const pipe = (m, k, ...p) => { for (let i = 1; i < p.length; i++) s.beam(m, p[i - 1], p[i], k); };
  pipe('copper', 0.07, [u - w, 0.3, top - 0.25], [0, 0.3, top - 0.29]); pipe('copper', 0.045, [u - w, 0.3, low + 0.45], [0.4, 0.3, low + 0.45], [0.4, 0.3, 0]); s.beam('bronze', [0.4, 0.3, low - 0.6], [0.4, 0.46, low - 0.6], 0.06); s.beam('bronze', [0.3, 0.46, low - 0.6], [0.5, 0.46, low - 0.6], 0.05);
  pipe('pearl', 0.08, [u - w, 0.3, low + 0.15], [0.7, 0.3, low + 0.15], [0.7, 0.3, 0]); pipe('metal', 0.07, [u + w, 0.3, low + 0.3], [u + w + 0.4, 0.3, low + 0.3], [u + w + 0.4, 0.06, low + 0.3]); s.round('bar', u + w + 0.25, u + w + 0.55, 0.005, 0.2, low + 0.1, low + 0.6, 0.02);
  for (const z of [7, 8]) s.box('casing', 0.005, W, 0.005, 1.385, z - 0.1, z);
}
