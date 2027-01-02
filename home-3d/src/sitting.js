import { FACING } from './pieces.js';
import { sectional } from './seating.js';

// Ways to lay out the master bedroom: where the bed and its nightstands, the TV and the sitting area go. The way from the door across the corner to the bath, the windows and both sides of the bed stays open.
export const SITTING = {
  'Bed on the left wall': [['sectional', 'Small sectional'], ['hotel', 'Two armchairs, bed bench and TV console'], ['foot', 'Love seat facing the TV'], ['vanity', 'Vanity desk and reading chair']],
  'Bed in the back left corner': [['lounge', 'Sofa and two armchairs'], ['library', 'Bookcases and two reading chairs']],
  'Bed on the bath wall': [['corner', 'Love seat and an armchair'], ['chaise', 'Chaise and a bed bench']],
  'Bed facing the back windows': [['view', 'Two armchairs at the windows'], ['den', 'Sofa facing the TV']],
  'Bed under the back windows': [['movie', 'Love seat facing the TV'], ['nook', 'Two armchairs and a bed bench']],
  'Bed only': [['open', 'Open floor']],
};
export const SITTING_VIEW = { id: 'sitting', level: '2', at: [8.4, 11.3, 10.8], from: [19.5, 11.9, 38] };

const { FRONT, RIGHT, REAR, LEFT } = FACING, M = 'couch', LIGHT = 'boucle', W1 = 0.92, W2 = 16.92, BACK = 0.91, NEAR = 21.5; // the inside of its walls
const LOVE = { w: 6, d: 2.9, n: 2, m: M };
// Where the bed stands and where the TV hangs across from it. Only the first is where the plans draw it, and the closet's section draws that one, so that moves saved before there was a choice still fit it.
export const BEDS = {
  left: { bed: [W1, 8.87, RIGHT], tv: [W2, 8.4, LEFT] }, corner: { bed: [W1, 5.75, RIGHT], tv: [W2, 5.75, LEFT] }, right: { bed: [W2, 5.75, LEFT], tv: [W1, 5.75, RIGHT] },
  front: { bed: [6.9, NEAR, REAR], tv: [W2, 5.7, LEFT] }, rear: { bed: [8.8, BACK, FRONT], tv: [8.4, NEAR, REAR] },
};
export function masterBed(F, { bed: [x, y, turn] }) {
  F.bed(x, y, turn, { w: 5, l: 6.67, cover: 'cream' }); for (const e of [-3.8, 3.8]) F.nightstand(...(turn === RIGHT || turn === LEFT ? [x, y + e] : [x + e, y]), turn, { w: 1.8 });
}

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
export const turnTo = (x, y, [tx, ty]) => Math.atan2(tx - x, ty - y); // which way something at a point faces to look at another
const armchair = (F, x, y, to, more) => F.armchair(x, y, turnTo(x, y, to), more), reader = (F, x, y, to) => armchair(F, x, y, to, { wing: true });

// Each is [where the bed is, how wide the console under the TV is or 0, the rest].
const LAYOUTS = {
  sectional: ['left', 0, (F) => { F.item('sofa', () => F.slim(() => sectional(F, 0.98, 21.44, 5.6, 5.6))()); side(F, 7.5, 20.6); }],
  hotel: ['left', 5, (F) => { F.bench(8.35, 8.87, RIGHT, 4.6, LIGHT, 1.5); armchair(F, 2.75, 15.9, [8, 17.6]); armchair(F, 2.75, 19.85, [8, 18.2]); small(F, 1.75, 17.9); }],
  foot: ['left', 5, (F) => { F.sofa(8.4, 8.87, RIGHT, LOVE); coffee(F, 12.9, 8.87, 0.85); }],
  vanity: ['left', 5, (F) => { F.desk(W1, 18.2, RIGHT, 3.9, 1.7, { m: 'mantel' }); F.chair(3.15, 18.2, LEFT); reader(F, 8.9, 19.6, [7.4, 13]); floorLamp(F, 6.9, 20.7); ottoman(F, 8.2, 16.6); }],
  lounge: ['corner', 5, (F) => { F.sofa(6.3, NEAR, REAR, { w: 7.2, d: 3, n: 3, m: M }); coffee(F, 6.3, 16.6); armchair(F, 4.5, 13.6, [5.9, 17]); armchair(F, 8.1, 13.6, [6.7, 17]); side(F, 1.8, 20.6); }],
  library: ['corner', 5, (F) => { for (const [i, x] of [3.3, 6.4, 9.5].entries()) F.bookcase(x, NEAR, REAR, { w: 3, h: 6.5, rows: 5, seed: 90 + i }); reader(F, 3.4, 16.3, [7, 13.3]); reader(F, 8.6, 16.3, [5, 13.3]); coffee(F, 6, 15.6, 0.85); floorLamp(F, 1.6, 17.9); }],
  corner: ['right', 5, (F) => { F.sofa(0.98, 16.6, RIGHT, LOVE); coffee(F, 5.7, 16.6, 0.85); armchair(F, 6.9, 19.7, [4.6, 16.4]); side(F, 1.8, 20.6); }],
  chaise: ['right', 5, (F) => { chaise(F, 2.35, 21.2, REAR); floorLamp(F, 4.35, 20.7); small(F, 4.3, 19.1); F.bench(9.5, 5.75, LEFT, 4.6, LIGHT, 1.5); }],
  view: ['front', 5, (F) => { armchair(F, 6.1, 3, [8.4, 8]); armchair(F, 11.3, 3, [9, 8]); coffee(F, 8.7, 4.1, 0.85); F.bench(6.9, 14.05, REAR, 4.6, LIGHT, 1.5); }],
  den: ['front', 5, (F) => { F.sofa(0.98, 5.7, RIGHT, { w: 7.2, d: 3, n: 3, m: M }); coffee(F, 5.9, 5.7); side(F, 1.8, 10.3); reader(F, 7.6, 2.7, [6.4, 8]); }],
  movie: ['rear', 5, (F) => { F.sofa(8.8, 8.4, FRONT, LOVE); coffee(F, 8.8, 13, 0.85); }],
  nook: ['rear', 5, (F) => { armchair(F, 2.75, 15.9, [8, 17.6]); armchair(F, 2.75, 19.85, [8, 18.2]); small(F, 1.75, 17.9); F.bench(8.8, 8.4, FRONT, 4.6, LIGHT, 1.5); }],
  open: ['left', 0, () => {}],
};
export const bedPlace = ({ sitting }) => LAYOUTS[sitting][0];

// Each one is a section of its own, so moves saved in the furniture layout stay with the one they were made in.
export function sitting(B, F, o) {
  for (const [id, [place, console, draw]] of Object.entries(LAYOUTS)) B.section(`sitting ${id}`, [o.sitting === id], () => {
    if (o.sitting !== id) return; const { tv } = BEDS[place]; if (place !== 'left') masterBed(F, BEDS[place]); if (console) F.mediaConsole(...tv, console, 55); else F.television(F.spot(...tv), 55); draw(F);
  });
}
