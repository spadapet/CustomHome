import { FLOOR2, CEIL, STEAM } from './plan.js';
import { FACING } from './pieces.js';

const { RIGHT, LEFT } = FACING, [X1, X2] = STEAM.x, [Y1, Y2] = STEAM.y, [D1, D2] = STEAM.door, POST = 0.1;
const TALL = STEAM.high, CURB = 0.2, OVER = STEAM.doorTop; // a taller curb stops someone walking in

// The master bath's shower, closed on every side so that it holds steam: tile on two walls and the wall beside the tub, and glass up to a sloped ceiling.
// The seat is at the front end, and the steam comes out at the other end, near the floor and away from the seat and the door.
export function steamShower(B, F) {
  const { spot } = F, G = 'furn2', z = FLOOR2, bar = (...a) => F.box('bronze', ...a);
  F.note('shower', { at: [(X1 + X2) / 2, (Y1 + Y2) / 2], w: X2 - X1, d: Y2 - Y1, glass: TALL, head: 6.6, seat: true, door: D2 - D1, steam: { over: TALL - OVER, grab: GRAB, ceiling: [STEAM.low, TALL], bar: SEATED } });
  F.box('showerFloor', X1, X2, Y1, Y2, z + 0.021, z + 0.08); F.box('wallTile', X2 - 0.03, X2, Y1, Y2, z, z + TALL); F.box('wallTile', X1, X2, Y2 - 0.03, Y2, z, z + TALL);
  // The seat's top drains toward the floor, 1/4" per foot.
  F.box('quartz', X1, X2, STEAM.seat + 0.04, Y2, z + 0.05, z + 1.44); B.beam(G, 'quartz', [(X1 + X2) / 2, STEAM.seat, z + 1.46], [(X1 + X2) / 2, Y2 - 0.03, z + 1.487], X2 - X1, 0.08);

  F.box('quartz', X1, X1 + 0.24, Y1, STEAM.tub, z + 0.02, z + CURB); F.box('quartz', X1 + 0.24, X2, Y1, Y1 + 0.24, z + 0.02, z + CURB);
  F.box('showerGlass', X1, X1 + 0.045, Y1, D1 - 0.03, z + CURB, z + TALL); F.box('showerGlass', X1 + 0.045, X2, Y1, Y1 + 0.045, z + CURB, z + TALL);
  bar(X1, X1 + 0.07, Y1, STEAM.tub, z + TALL - 0.08, z + TALL); bar(X1 + 0.07, X2, Y1, Y1 + 0.07, z + TALL - 0.08, z + TALL);
  for (const [a, b] of [[Y1, Y1 + 0.06], [D1 - 0.06, D1], [D2, D2 + POST]]) bar(X1, X1 + 0.07, a, b, z + CURB, z + TALL - 0.08); bar(X2 - 0.06, X2, Y1, Y1 + 0.07, z + CURB, z + TALL - 0.08);

  bar(X1, X1 + 0.07, D1, D2, z + OVER, z + OVER + 0.08); if (B.walk) steamVent(B, false);

  const s = spot(X2, 14.2, LEFT), v = 0.12;
  s.beam('bronze', [0, 0.03, 6.75], [0, 1.0, 6.75], 0.05); s.rod('bronze', 0, 1.0, 6.62, 6.77, 0.03); s.rod('bronze', 0, 1.0, 6.57, 6.63, 0.36, 24); valve(s, 0, 3.9);
  s.box('quartz', -1.35, -0.45, 0.02, 0.06, 4.0, 5.1); s.box('slatBack', -1.29, -0.51, 0.05, 0.065, 4.06, 5.04); for (const [u, m, k] of [[-1.12, 'amber', 0.5], [-0.9, 'porcelain', 0.42], [-0.68, 'moss', 0.46]]) s.rod(m, u, 0.12, 4.06, 4.06 + k, 0.07);
  // The seat's own shower, on a bar that brings it down to someone sitting or up to someone standing.
  const a = spot(X2, 16.62, LEFT), [low, top] = SEATED, at = 4.45;
  a.beam('bronze', [0, v, low], [0, v, top], 0.045); for (const k of [low + 0.1, top - 0.1]) a.beam('bronze', [0, 0.03, k], [0, v, k], 0.06); a.round('bronze', -0.05, 0.05, v - 0.04, v + 0.09, at - 0.06, at + 0.06, 0.02); valve(a, -0.45, 3.4);
  F.handShower(a, 0, v + 0.1, at, [[0, v + 0.12, at - 0.35], [0.08, v + 0.1, 3.3], [0.1, v + 0.06, 2.4], [0, 0.12, 2.15], [-0.2, 0.05, 2.4]]); a.round('bronze', -0.27, -0.13, 0.03, 0.06, 2.33, 2.47, 0.02);
  const g = spot(X1, 16.65, RIGHT); g.beam('bronze', [-0.75, 0.16, GRAB], [0.75, 0.16, GRAB], 0.11); for (const u of [-0.7, 0.7]) { g.beam('bronze', [u, 0, GRAB], [u, 0.16, GRAB], 0.09); g.round('bronze', u - 0.12, u + 0.12, 0, 0.025, GRAB - 0.12, GRAB + 0.12, 0.02); }
  // The steam outlet and its control.
  const o = spot(X2, STEAM.outlet, LEFT); o.round('bronze', -0.17, 0.17, 0.03, 0.1, 0.62, 0.88, 0.02); o.box('dark', -0.12, 0.12, 0.09, 0.103, 0.645, 0.67);
  const c = spot(X2, 15.4, LEFT); c.round('bronze', -0.13, 0.13, 0.03, 0.06, 4.5, 4.95, 0.02); c.box('screen', -0.09, 0.09, 0.055, 0.064, 4.66, 4.9);

  // The tiled ceiling sheds its drips toward the wall. Outside of a walk it shows only from below, so that the shower can still be seen from above. In a walk it is solid, and so is the wall over the glass.
  if (!B.walk) { B.poly(G, 'wallTile', [[X1, Y1, z + TALL], [X2, Y1, z + STEAM.low], [X2, Y2, z + STEAM.low], [X1, Y2, z + TALL]]); return; }
  const lid = (m, x1, x2, y1, y2, z1, z2) => B.box('lids', m, x1, x2, y1, y2, z + z1, z + z2), mid = (Y1 + Y2) / 2, high = CEIL - 0.35;
  B.beam('lids', 'wallTile', [X1, mid, z + TALL + 0.05], [X2, mid, z + STEAM.low + 0.05], Y2 - Y1, 0.1);
  lid('plaster', X1, X1 + 0.3, Y1, STEAM.tub, TALL, high); lid('plaster', X1 + 0.3, X2, Y1, Y1 + 0.3, TALL, high);
  B.cyl('lids', 'bronze', (X1 + X2) / 2, 14.2, z + (TALL + STEAM.low) / 2 - 0.05, z + (TALL + STEAM.low) / 2, 0.3); B.cyl('lids', 'ceiling', (X1 + X2) / 2, 14.2, z + (TALL + STEAM.low) / 2 - 0.06, z + (TALL + STEAM.low) / 2 - 0.045, 0.24);
}
const SEATED = [2.9, 5.9]; // bottom and top of the seat shower's bar
const GRAB = 35 / 12; // height of the grab bar beside the seat

function valve(s, u, z) { s.round('bronze', u - 0.2, u + 0.2, 0.03, 0.06, z - 0.2, z + 0.2, 0.02); s.beam('bronze', [u, 0.05, z], [u, 0.2, z], 0.09); s.beam('bronze', [u, 0.18, z], [u + 0.2, 0.18, z], 0.04); }

// Its glass door, hung on the tiled wall beside the tub. It opens out into the bath. Dark seals close the gaps around the glass on all four sides.
export const STEAM_DOOR = { a: D1, b: D2, s: 0 }, STEAM_AT = [X1, (D1 + D2) / 2];
export function steamDoor(B, open) {
  const G = 'f2', z = FLOOR2, low = z + CURB + 0.03, top = z + OVER - 0.03, x = X1 + 0.012, box = (m, a, b, y1, y2, z1, z2) => B.box(G, m, x + a, x + b, y1, y2, z1, z2);
  B.hang([x, D2], [0, -1], [-1, 0], 90, open, () => {
    box('showerGlass', 0, 0.035, D1 + 0.02, D2 - 0.02, low, top);
    for (const [a, b, s, t] of [[D1, D1 + 0.03, z + CURB, z + OVER], [D2 - 0.03, D2, z + CURB, z + OVER], [D1 + 0.03, D2 - 0.03, z + CURB, low + 0.01], [D1 + 0.03, D2 - 0.03, top - 0.01, z + OVER]]) box('dark', -0.006, 0.041, a, b, s, t);
    for (const h of [z + 1.1, z + 5.9]) { box('bronze', -0.025, 0.06, D2 - 0.22, D2 - 0.01, h - 0.15, h + 0.15); B.cyl(G, 'bronze', x, D2 - 0.005, h - 0.15, h + 0.15, 0.025, 0.025, 10); }
    const y = D1 + 0.22; for (const [n, k] of [[0, -1], [0.035, 1]]) { const span = (p, q) => [n + k * p, n + k * q].sort((i, j) => i - j); box('bronze', ...span(0.14, 0.19), y - 0.03, y + 0.03, z + 2.9, z + 3.9); for (const h of [z + 3, z + 3.8]) box('bronze', ...span(0, 0.14), y - 0.025, y + 0.025, h - 0.025, h + 0.025); }
  });
}

// The glass panel over the door. Its bottom swings into the shower to let the steam out afterward, so drips stay inside. Closed, it is sealed like the door.
export function steamVent(B, open) {
  const z = FLOOR2, low = z + OVER + 0.08, top = z + TALL - 0.08, box = (m, a, b, y1, y2, z1, z2) => B.box('f2', m, X1 + a, X1 + b, y1, y2, z1, z2);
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
