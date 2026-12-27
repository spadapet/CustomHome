import { FLOOR2, STEAM } from './plan.js';
import { FACING } from './pieces.js';

const { REAR, LEFT } = FACING, [X1, X2] = STEAM.x, [Y1, Y2] = STEAM.y, [D1, D2] = STEAM.door, [HALF, CAP] = STEAM.half, POST = 0.1;
const CURB = 0.2, OVER = STEAM.doorTop; // a taller curb stops someone walking in

// The master bath's shower, closed on every side so that it holds steam: tile on two walls, and glass on half walls and a door on the other two sides, all of it up to the room's ceiling, which is tiled and sloped here.
// The seat is at the glass end, against a tiled half wall with the glass on top of it, and beside the door. The main shower is at the other end, behind the glass beside the tub, so that it sprays neither the seat nor the door.
// The steam comes out in the corner there, near the floor and as far from the seat as it gets.
export function steamShower(B, F) {
  const TALL = B.walk ? STEAM.high - 0.35 : STEAM.high, LOW = TALL - STEAM.drop; // the ceilings of a walk hang a little lower, clear of the roof
  const { spot } = F, G = 'furn2', z = FLOOR2, bar = (...a) => F.box('bronze', ...a);
  const end = D1 - 0.06, wx = X1 + HALF, wy = Y1 + HALF, cap = z + CAP;
  F.note('shower', { at: [(X1 + X2) / 2, (Y1 + Y2) / 2], w: X2 - X1, d: Y2 - Y1, glass: TALL, head: 6.6, seat: true, door: D2 - D1, steam: { half: CAP, seat: [STEAM.seat - wy, 1.5], over: TALL - OVER, grab: GRAB, ceiling: [LOW, TALL], bar: SEATED } });
  F.box('showerFloor', X1, X2, Y1, Y2, z + 0.021, z + 0.08); F.box('wallTile', X2 - 0.03, X2, Y1, Y2, z, z + TALL); F.box('wallTile', X1, X2, Y2 - 0.03, Y2, z, z + TALL);
  // The half wall goes around the seat, tiled on both sides under a stone cap.
  F.box('wallTile', X1, X2, Y1, wy, z, cap - 0.08); F.box('wallTile', X1, wx, wy, end, z, cap - 0.08); F.box('quartz', X1 - 0.02, X2, Y1 - 0.02, wy + 0.02, cap - 0.08, cap); F.box('quartz', X1 - 0.02, wx + 0.02, wy + 0.02, end, cap - 0.08, cap);
  // The one beside the tub. Its glass is flush with the shower's side, so that no water stands on the cap, and leaves a ledge toward the tub.
  const tx = X1 - STEAM.thick, gx = X1 - 0.07; F.box('wallTile', tx, X1, STEAM.tub, Y2, z, cap - 0.08); F.box('quartz', tx - 0.02, X1 + 0.02, STEAM.tub - 0.02, Y2, cap - 0.08, cap);
  F.box('showerGlass', X1 - 0.055, X1 - 0.01, D2 + POST, Y2 - 0.06, cap, z + TALL - 0.08); bar(gx, X1, D2 + POST, Y2, z + TALL - 0.08, z + TALL); bar(gx, X1, D2 + POST, Y2 - 0.07, cap, cap + 0.05); bar(gx, X1, Y2 - 0.07, Y2, cap, z + TALL - 0.08);
  // The seat's top drains toward the floor, 1/4" per foot.
  const sx = (wx + X2) / 2; F.box('quartz', wx, X2, wy, STEAM.seat - 0.04, z + 0.05, z + 1.44); B.beam(G, 'quartz', [sx, STEAM.seat, z + 1.46], [sx, wy, z + 1.487], X2 - wx, 0.08);

  F.box('quartz', X1, X1 + 0.24, end, STEAM.tub, z + 0.02, z + CURB);
  F.box('showerGlass', X1, X1 + 0.045, Y1, D1 - 0.03, cap, z + TALL); F.box('showerGlass', X1 + 0.045, X2, Y1, Y1 + 0.045, cap, z + TALL);
  bar(X1, X1 + 0.07, Y1, D2, z + TALL - 0.08, z + TALL); bar(gx, X1 + 0.07, D2, D2 + POST, z + 0.02, z + TALL); // the door hangs on this post, from the floor to the ceiling
  bar(X1 + 0.07, X2, Y1, Y1 + 0.07, z + TALL - 0.08, z + TALL);
  for (const [a, b, low] of [[Y1, Y1 + 0.06, cap], [end, D1, z + CURB]]) bar(X1, X1 + 0.07, a, b, low, z + TALL - 0.08); bar(X2 - 0.06, X2, Y1, Y1 + 0.07, cap, z + TALL - 0.08);

  bar(X1, X1 + 0.07, D1, D2, z + OVER, z + OVER + 0.08); if (B.walk) steamVent(B, false, TALL);

  // The main shower's head is in the middle of the end wall. Its handle and shelf are on the wall to the left of it, the handle across from the door, to turn it on from outside the spray.
  const r = spot((X1 + X2) / 2, Y2, REAR), s = spot(X2, 16.6, LEFT), v = 0.12;
  r.beam('bronze', [0, 0.03, 6.75], [0, 1.0, 6.75], 0.05); r.round('bronze', -0.12, 0.12, 0.03, 0.06, 6.63, 6.87, 0.02); r.rod('bronze', 0, 1.0, 6.62, 6.77, 0.03); r.rod('bronze', 0, 1.0, 6.57, 6.63, 0.36, 24); valve(s, -1, 3.9);
  s.box('quartz', 0.5, 1.4, 0.02, 0.06, 3.9, 5); s.box('slatBack', 0.56, 1.34, 0.05, 0.065, 3.96, 4.94); for (const [u, m, k] of [[0.73, 'amber', 0.5], [0.95, 'porcelain', 0.42], [1.17, 'moss', 0.46]]) s.rod(m, u, 0.12, 3.96, 3.96 + k, 0.07);
  // The seat's own shower, on a bar that brings it down to someone sitting or up to someone standing.
  const a = spot(X2, 12.45, LEFT), [low, top] = SEATED, at = 4.45;
  a.beam('bronze', [0, v, low], [0, v, top], 0.045); for (const k of [low + 0.1, top - 0.1]) a.beam('bronze', [0, 0.03, k], [0, v, k], 0.06); a.round('bronze', -0.05, 0.05, v - 0.04, v + 0.09, at - 0.06, at + 0.06, 0.02); valve(a, 0.6, 3.85);
  F.handShower(a, 0, v + 0.1, at, [[0, v + 0.12, at - 0.35], [0.08, v + 0.1, 3.3], [0.1, v + 0.06, 2.4], [0, 0.12, 2.15], [-0.2, 0.05, 2.4]]); a.round('bronze', -0.27, -0.13, 0.03, 0.06, 2.33, 2.47, 0.02);
  const g = spot(X2, 13.55, LEFT); g.beam('bronze', [-0.75, 0.16, GRAB], [0.75, 0.16, GRAB], 0.11); for (const u of [-0.7, 0.7]) { g.beam('bronze', [u, 0, GRAB], [u, 0.16, GRAB], 0.09); g.round('bronze', u - 0.12, u + 0.12, 0, 0.025, GRAB - 0.12, GRAB + 0.12, 0.02); }
  // The steam outlet, and its control beside the seat.
  const o = spot(STEAM.outlet, Y2, REAR); o.round('bronze', -0.17, 0.17, 0.03, 0.1, 0.62, 0.88, 0.02); o.box('dark', -0.12, 0.12, 0.09, 0.103, 0.645, 0.67);
  const c = spot(X2, 13.05, LEFT); c.round('bronze', -0.13, 0.13, 0.03, 0.06, 4.5, 4.95, 0.02); c.box('screen', -0.09, 0.09, 0.055, 0.064, 4.66, 4.9);

  // The tiled ceiling sheds its drips toward the wall. Outside of a walk it shows only from below, so that the shower can still be seen from above. In a walk it is solid.
  if (!B.walk) { B.poly(G, 'wallTile', [[X1, Y1, z + TALL], [X2, Y1, z + LOW], [X2, Y2, z + LOW], [X1, Y2, z + TALL]]); return; }
  const mid = (Y1 + Y2) / 2, light = z + (TALL + LOW) / 2;
  B.beam('lids', 'wallTile', [X1, mid, z + TALL + 0.05], [X2, mid, z + LOW + 0.05], Y2 - Y1, 0.1);
  B.cyl('lids', 'bronze', (X1 + X2) / 2, mid, light - 0.05, light, 0.3); B.cyl('lids', 'ceiling', (X1 + X2) / 2, mid, light - 0.06, light - 0.045, 0.24);
}
const SEATED = [2.9, 5.9]; // bottom and top of the seat shower's bar
const GRAB = 35 / 12; // height of the grab bar beside the seat

function valve(s, u, z) { s.round('bronze', u - 0.2, u + 0.2, 0.03, 0.06, z - 0.2, z + 0.2, 0.02); s.beam('bronze', [u, 0.05, z], [u, 0.2, z], 0.09); s.beam('bronze', [u, 0.18, z], [u + 0.2, 0.18, z], 0.04); }

// Its glass door, hung on the post at the end of the half wall beside the tub. It opens out into the bath. Dark seals close the gaps around the glass on all four sides.
export const STEAM_DOOR = { a: D1, b: D2, s: 0 }, STEAM_AT = [X1, (D1 + D2) / 2];
export function steamDoor(B, open) {
  const G = 'f2', z = FLOOR2, low = z + CURB + 0.03, top = z + OVER - 0.03, x = X1 + 0.012, box = (m, a, b, y1, y2, z1, z2) => B.box(G, m, x + a, x + b, y1, y2, z1, z2);
  B.hang([x, D2], [0, -1], [-1, 0], 90, open, () => {
    box('showerGlass', 0, 0.035, D1 + 0.02, D2 - 0.02, low, top);
    for (const [a, b, s, t] of [[D1, D1 + 0.03, z + CURB, z + OVER], [D2 - 0.03, D2, z + CURB, z + OVER], [D1 + 0.03, D2 - 0.03, z + CURB, low + 0.01], [D1 + 0.03, D2 - 0.03, top - 0.01, z + OVER]]) box('dark', -0.006, 0.041, a, b, s, t);
    for (const h of [z + 1.1, z + 4.3, z + 6.9]) { box('bronze', -0.025, 0.06, D2 - 0.22, D2 - 0.01, h - 0.15, h + 0.15); B.cyl(G, 'bronze', x, D2 - 0.005, h - 0.15, h + 0.15, 0.025, 0.025, 10); }
    const y = D1 + 0.22; for (const [n, k] of [[0, -1], [0.035, 1]]) { const span = (p, q) => [n + k * p, n + k * q].sort((i, j) => i - j); box('bronze', ...span(0.14, 0.19), y - 0.03, y + 0.03, z + 2.9, z + 3.9); for (const h of [z + 3, z + 3.8]) box('bronze', ...span(0, 0.14), y - 0.025, y + 0.025, h - 0.025, h + 0.025); }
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
export function steamGenerator({ spot, basket, note }) {
  const s = spot(28.09, 15.72), W = 3.5, u = W / 2, w = 17 / 24, low = 4.3, top = low + 1.5, deep = 7.875 / 12;
  note('generator', { at: s.X(u, 0.4), w: w * 2, h: top - low, d: deep, side: u - w });
  s.box('board', u - 0.85, u + 0.85, 0.005, 0.05, low - 0.1, top + 0.1); s.round('stainless', u - w, u + w, 0.05, 0.05 + deep, low, top, 0.02); s.box('dark', u - 0.3, u + 0.3, 0.05 + deep, 0.055 + deep, top - 0.45, top - 0.2); s.box('moss', u + 0.42, u + 0.5, 0.05 + deep, 0.056 + deep, top - 0.36, top - 0.28);
  const pipe = (m, k, ...p) => { for (let i = 1; i < p.length; i++) s.beam(m, p[i - 1], p[i], k); };
  pipe('copper', 0.07, [u - w, 0.3, top - 0.25], [0, 0.3, top - 0.29]); pipe('copper', 0.045, [u - w, 0.3, low + 0.45], [0.4, 0.3, low + 0.45], [0.4, 0.3, 0]); s.beam('bronze', [0.4, 0.3, low - 0.6], [0.4, 0.46, low - 0.6], 0.06); s.beam('bronze', [0.3, 0.46, low - 0.6], [0.5, 0.46, low - 0.6], 0.05);
  pipe('pearl', 0.08, [u - w, 0.3, low + 0.15], [0.7, 0.3, low + 0.15], [0.7, 0.3, 0]); pipe('metal', 0.07, [u + w, 0.3, low + 0.3], [u + w + 0.4, 0.3, low + 0.3], [u + w + 0.4, 0.06, low + 0.3]); s.round('bar', u + w + 0.25, u + w + 0.55, 0.005, 0.2, low + 0.1, low + 0.6, 0.02);
  for (const z of [7, 8]) s.box('casing', 0.005, W, 0.005, 1.385, z - 0.1, z);
  for (const z of [7, 8]) for (const k of [0, 1, 2]) if (z === 7 || k !== 1) basket(s, 0.08 + k * 1.14, 1.12 + k * 1.14, 0.14, 1.28, z, 0.66, ['basket', 'charcoal', 'sage'][k]);
  for (const k of [0, 1]) basket(s, 1.05 + k * 1.2, 2.15 + k * 1.2, 0.14, 1.28, 0, 0.85, ['basket', 'sage'][k]);
}
