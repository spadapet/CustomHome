import { FLOOR2 } from './plan.js';
import { FACING } from './pieces.js';
import { sectional } from './seating.js';

// Ways to furnish the free part of the master bedroom, around the bed, nightstands and TV, which stay. The three places for it are the front left corner by the side window,
// the foot of the bed across from the TV, and the rear right corner by the big windows. The way from the door across the corner to the bath and around the bed stays open.
export const SITTING = {
  Couches: [['sectional', 'Small sectional'], ['love', 'Love seat and coffee table'], ['foot', 'Love seat facing the TV'], ['talk', 'Love seat and two chairs']],
  Chairs: [['chairs', 'Two chairs by the side window'], ['windows', 'Two chairs at the back windows']],
  Reading: [['chaise', 'Chaise by the side window'], ['reading', 'Reading chair and a bed bench']],
  None: [['open', 'Open floor']],
};
export const SITTING_VIEW = { id: 'sitting', level: '2', at: [8.4, 11.3, 10.8], from: [19.5, 11.9, 38] };

const { FRONT, RIGHT, REAR } = FACING, M = 'couch', LIGHT = 'boucle';
const LOVE = { w: 6, d: 2.9, n: 2, m: M };

export const sideTable = (F, s) => F.item('side', () => F.slim(() => { s.lathe('mantel', 0, 0, 0, [[0.001, 0], [0.62, 0], [0.62, 0.08], [0.14, 0.22], [0.1, 1.75], [0.78, 1.88], [0.8, 1.96], [0.001, 1.96]], 28); F.lamp(s, 0, -0.1, 1.96, 'clay', 0.9); })());
const side = (F, x, y) => sideTable(F, F.spot(x, y));
// Round coffee table, and a small one for a cup and a book.
const coffee = (F, x, y, r = 0.95) => { const s = F.spot(x, y); F.item('table', () => F.slim(() => s.lathe('mantel', 0, 0, 0, [[0.001, 0], [r * 0.62, 0], [r * 0.62, 0.07], [0.16, 0.2], [0.14, 1.12], [r * 0.55, 1.22], [r, 1.26], [r, 1.36], [0.001, 1.36]], 36))()); };
const small = (F, x, y) => { const s = F.spot(x, y); F.item('table', () => F.slim(() => { s.lathe('brass', 0, 0, 0, [[0.001, 0], [0.42, 0], [0.42, 0.04], [0.05, 0.08], [0.05, 1.78], [0.001, 1.78]], 24); s.lathe('mantel', 0, 0, 1.78, [[0.001, 0], [0.52, 0], [0.55, 0.03], [0.55, 0.09], [0.001, 0.09]], 28); })()); };
const ottoman = (F, x, y) => { const s = F.spot(x, y); F.item('ottoman', () => F.slim(() => { s.rod('walnut', 0, 0, 0, 0.18, 0.62, 28); s.lathe(LIGHT, 0, 0, 0.18, [[0.001, 0], [0.74, 0], [0.8, 0.07], [0.8, 0.98], [0.72, 1.12], [0.4, 1.18], [0.001, 1.19]], 32); })()); };
// Reading lamp on a slim brass pole, 5'-4" high.
const floorLamp = (F, x, y) => { const s = F.spot(x, y); F.item('lamp', () => { s.lathe('brass', 0, 0, 0, [[0.001, 0], [0.46, 0], [0.46, 0.05], [0.04, 0.09], [0.001, 0.09]], 28); s.rod('brass', 0, 0, 0.05, 4.9, 0.032, 10); s.lathe('shade', 0, 0, 4.45, [[0.66, 0], [0.5, 0.88], [0.49, 0.88], [0.65, 0]], 28); s.light('table', 0, 0, 4.85); }); };
// Chaise longue, 5'-6" by 2'-6", with its back at the spot and an arm on the left as you lie on it, toward -u.
const chaise = (F, x, y, turn) => {
  const s = F.spot(x, y, turn), e = 1.25, long = 5.5, arm = 0.46;
  F.item('chaise', () => F.slim(() => {
    s.round(M, -e + 0.05, e - 0.05, 0.05, long - 0.1, 0.3, 1.02, 0.06); for (const u of [0.28 - e, e - 0.28]) for (const v of [0.3, long - 0.4]) s.rod('walnut', u, v, 0, 0.32, 0.08);
    s.soft(M, -e, e, 0, 0.48, 0.34, 2.7, 0.14, 0); s.soft(M, -e, arm - e, 0.05, 3, 0.34, 2, 0.15, 0.02); s.soft(M, arm - e + 0.01, e, 0.45, 3.02, 1, 1.52, 0.12, 0.04); s.soft(M, 0.02 - e, e, 3.03, long, 1, 1.52, 0.12, 0.04);
    s.soft(M, arm - e + 0.03, e - 0.02, 0.48, 1.12, 1.48, 2.9, 0.19, 0.1, -0.2); s.soft(LIGHT, -0.5, 0.75, 1.1, 1.42, 1.54, 2.42, 0.14, 0.08, -0.26); s.sit(arm / 2, 1.75, 1.52, [2.7, 1.58], -0.3);
  })());
};
const swivel = (F, x, y, [tx, ty]) => F.swivel(x, y, FLOOR2, Math.atan2(ty - y, tx - x)); // turned toward a point

const LAYOUTS = {
  sectional: (F) => { F.item('sofa', () => F.slim(() => sectional(F, 0.98, 21.44, 5.6, 5.6))()); side(F, 7.5, 20.6); },
  love: (F) => { F.sofa(5.75, 21.5, REAR, LOVE); side(F, 1.85, 20.6); coffee(F, 5.75, 16.3); },
  foot: (F) => { F.sofa(8.4, 8.87, RIGHT, LOVE); coffee(F, 13.1, 8.87, 0.85); },
  talk: (F) => { F.sofa(5.6, 21.5, REAR, LOVE); coffee(F, 5.6, 16.5, 0.85); swivel(F, 2.45, 15.55, [5.6, 16.9]); swivel(F, 8.75, 15.55, [5.6, 16.9]); },
  chairs: (F) => { side(F, 2.05, 20.35); swivel(F, 2.45, 17.1, [7.6, 14.8]); swivel(F, 5.3, 19.95, [7.9, 15.2]); ottoman(F, 5.45, 16.85); },
  windows: (F) => { swivel(F, 11.2, 3.1, [13.4, 7]); swivel(F, 15.1, 3.1, [12.6, 7]); side(F, 13.15, 2.05); },
  chaise: (F) => { chaise(F, 2.35, 21.2, REAR); floorLamp(F, 4.35, 20.7); small(F, 4.3, 19.1); },
  reading: (F) => { swivel(F, 3.1, 18.7, [8.6, 13.6]); ottoman(F, 5.35, 16.75); floorLamp(F, 1.6, 20.75); small(F, 5.2, 19.9); F.bench(8.35, 8.87, RIGHT, 4.6, LIGHT, 1.5); },
  open: () => {},
};

// Each one is a section of its own, so moves saved in the furniture layout stay with the one they were made in.
export function sitting(B, F, o) { for (const [id, draw] of Object.entries(LAYOUTS)) B.section(`sitting ${id}`, [o.sitting === id], () => { if (o.sitting === id) draw(F); }); }
