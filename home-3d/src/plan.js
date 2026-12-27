import { frontDoor } from './frontdoors.js';

// House data in feet, measured from the vector linework of the 12.18.26 plan PDFs.
// Front openings, dormers, porch and roof follow the architect's front elevation (sheet A40, drawing 2).
// x runs left to right on the sheet (north to south), y runs rear to front (east to west).
// The origin is the rear-left outside face of brick. z = 0 is the first-floor finish.

export const FLOOR2 = (17 * 7.25) / 12;
export const CEIL = 9;
// The master bath's steam shower: its walls, where the half wall beside the tub starts and how thick it is, its door, the front edge of the seat at the rear end, the half wall behind the seat as [thickness, height], which is also the height of the one beside the tub, the middle of the steam outlet on the front wall, the top of the door, the ceiling's height at the glass, and how far it drops to the far wall. Glass and tile go all the way up.
export const STEAM = { x: [23.67, 27.67], y: [11.4, 18.35], tub: 15.35, thick: 0.35, door: [13.05, 15.25], seat: 13.05, half: [0.375, 3.5], outlet: 24.3, doorTop: 8, high: CEIL, drop: 4 / 12 };
export const PLATE2 = FLOOR2 + CEIL;
export const FLOOR0 = -FLOOR2; // the basement stairs have as many steps as the ones going up
export const CEIL0 = FLOOR0 + CEIL;
export const GRADE = -1.9;
export const PORCH = -0.04; // top of the front porch, half an inch below the front door's sill, so that nobody trips there
export const GARAGE_FLOOR = -1.75;
export const STUD = 0.58; // interior face of brick to interior face of wall, used where walls meet
export const BRICK = 0.34;
export const STUCCO = 0.08;
export const DECK = { x: [32.92, 55.66], y: [33.17, 45], z: FLOOR2 - 0.1, curb: 10.77, rail: 3 }; // over the garage, behind a shingled skirt roof
export const PATIO = { x: 16.16, y: -11.66 }; // back patio, from the rear-left corner of the house
export const PAVER = GRADE + 0.07, STOOP = { x: 12.5, tread: 1.1 }; // top of the pavers on the ground; and, when the patio is that low, the left edge of the landing at its door and the depth of its steps
// The lot is 75 by 130 ft, with the fence on its side and back lines. The street in front is as in the county's map and aerial photo: a 5 ft sidewalk 1 ft outside the lot,
// 12 ft of grass, and a road 33 ft wide between the curbs, half a foot lower. Each pair is a near and a far edge; `dip` is how far the driveway slopes down at the road.
export const LOT = { left: -9.875, right: 65.125, back: -35.035, front: 94.965 };
export const STREET = { walk: [95.965, 100.965], curb: [112.965, 113.465], far: [146.465, 146.965], road: GRADE - 0.5, dip: 2 };
export const DRIVE = [33.4, 55.6]; // sides of the driveway
export const STEP = 11 / 12; // tread depth of the garage steps
export const RECESS = 18.05; // near side of the garage door recess in the mud room
export const CUBBY = 43.61; // front of the mud room cubbies, in line with the closet's side wall
export const HEARTH = 11.21; // middle of the fireplace, centered between its two windows; the plan draws it 4" closer to the rear

// A plan point [x, y] on a wall that is drawn along x and then turned, or a direction when there is no `pin`.
export const turned = ({ pin: [p, q] = [0, 0], degrees }, [x, y]) => { const a = (degrees * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p + (x - p) * c + (y - q) * s, q - (x - p) * s + (y - q) * c]; };
export const feet = (v, half = false) => { const h = half ? Math.round(Math.abs(v) * 24) : Math.round(Math.abs(v) * 12) * 2, n = Math.floor(h / 2); return `${Math.floor(n / 12)}'-${n % 12}${h % 2 ? ' 1/2' : ''}"`; }; // to the inch, or to the half inch

// `at` and `from` are [x, y, z] for the Show button. `level` is the floor view it opens. One with `needs` can only be chosen while that other option is on.
export const OPTIONS = [
  { id: 'dining', level: 'all', title: 'Dining room 1 ft deeper', at: [24, -1, 2], from: [6, -34, 11] },
  { id: 'stairs', level: '1', title: 'Close the stair gap, 4\'-6" treads', on: true, at: [7, 26.5, 2], from: [26, 40, 26] },
  { id: 'wrapWalk', level: 'all', title: 'Walkway around the front porch', on: true, at: [6, 58, -1], from: [-14, 84, 17] },
  { id: 'insetSteps', level: 'all', title: 'Front steps set into the porch', at: [16.6, 55.5, -0.5], from: [9, 74, 8] },
  { id: 'pebblePorch', level: 'all', title: 'Whole front porch and steps in aggregate', at: [14, 57, -0.8], from: [8, 73, 6] },
  { id: 'lowPatio', level: 'all', title: 'Back patio at ground level, steps at the door', at: [10, -5, -0.5], from: [-1, -28, 13] },
  { id: 'yardSteps', level: 'all', title: 'Patio door steps toward the yard', needs: 'lowPatio', at: [12.5, -4, 0], from: [3, -21, 7] },
  { id: 'noLanding', level: 'all', title: 'No landing, steps start at the patio door', needs: 'yardSteps', at: [12.5, -2, 0], from: [3, -19, 7] },
  { id: 'squareCorners', level: 'all', title: 'Square bedroom corners at the front', at: [16, 50, 14], from: [16, 86, 26] },
  { id: 'wideLaundry', level: '2', title: 'Rectangular laundry room, wider dormer', at: [44.2, 32, 12.5], from: [44.2, 48, 30] },
  { id: 'deck', level: 'all', title: 'Deck above the garage', at: [44, 40, 12], from: [50, 84, 30] },
  { id: 'shortEave', level: 'all', title: 'Garage roof overhang cut to 1 ft', at: [44, 47, 7], from: [52, 80, 16] },
  { id: 'grids', level: 'all', title: 'Andersen 100 windows with grids', at: [24, 0, 6], from: [6, -34, 11] },
  { id: 'dropSteps', level: '1', title: 'Garage steps inside the mud room', on: true, at: [43.5, 17, 1], from: [57, 30, 25] },
  { id: 'undermount', level: '1', title: 'Undermount kitchen sink', at: [34.6, 1.9, 2.7], from: [33.2, 8, 6.8] },
  { id: 'fridgePair', level: '1', title: 'Fridge and freezer together, ovens on the left', on: true, at: [34.25, 19.5, 3.9], from: [32.6, 6, 7.4] },
  { id: 'sideEgress', level: '0', title: 'Basement bedroom window on the side', on: true, at: [43.5, 9.5, -8], from: [36, 27, 18] },
  { id: 'recEgress', level: '0', title: 'Egress window in the basement living area', on: true, at: [2, 10.5, -7.5], from: [21, 17, 5] },
];
export const MUD = { min: 72, max: 96, start: 78 }; // mud room width in inches; the plan has 6'-0"
export const DINE = { min: 0, max: 36, start: 6 }; // how far the dining room moves toward the fireplace, in inches

const win = (a, b, units = 1, sill = 2.5, head = 8) => ({ kind: 'window', a, b, units, s: sill, h: head });

// Bars of Andersen's Colonial pattern, as fractions of a pane's width and height: panes about 16 in wide and 17 in tall, the same in every window and glass door.
const split = (n) => Array.from({ length: n - 1 }, (_, i) => (i + 1) / n);
export const colonial = (wide, tall) => [split(Math.max(2, Math.round(wide / 1.35))), split(Math.max(1, Math.round(tall / 1.4)))];
export const HIGH = 5; // windows with a sill this high or higher are short, and have no grids

const picture = (a, b) => ({ kind: 'picture', units: 3, a, b, s: 0.25, h: 8 });
export const BAY_SILLS = [1.7, 1.7, 3.6]; // of the dormer windows: left, middle, and the laundry's, which is above its counter
const sash = (a, b, units, sill = 1.7) => ({ ...win(a, b, units, sill, 8), plain: true });
const door = (a, b, hinge, swing) => ({ kind: 'door', a, b, hinge, swing, s: 0, h: 8 });
const pair = (a, b, swing, glass = false) => ({ kind: 'pair', a, b, swing, glass, s: 0, h: 8 });
const pocket = (a, b, slide) => ({ kind: 'pocket', a, b, slide, s: 0, h: 8 }); // slides into the wall, toward + or - along it
const cased = (a, b) => ({ kind: 'cased', a, b, s: 0, h: 8 });

// Windows are fixed glass unless marked. `opens` lists the units that crank open. Of two side by side, only the first does.
const opens = (w, units = [0]) => ({ ...w, opens: units });
const SIDES = [0, 2]; // the outer two of three, beside a fixed middle

const garageDoors = [[34.91, 43.92], [45, 54]];
const garage = { doors: garageDoors, face: 46.66, mid: garageDoors.map(([a, b]) => (a + b) / 2) };

// The furnace room's wall carries straight on to the right side of the house, as marked on the plan, which makes one big storage room of everything in front of it.
// High basement windows on the left, around the given middles, between the walk outside and the ceiling: one in the bath, and a row in the rec room when it has no egress window.
// The outer two of the row are below the middles of the family room's windows.
const slit = (c) => ({ ...win(c - 1.5, c + 1.5, 1, GRADE + 0.13 - FLOOR0, CEIL), slit: true });
const slits = (o) => [...(o.recEgress ? [] : [-6.7, 6.7].map((k) => HEARTH + k)), 35.5].map(slit);
const gameSlits = (d) => [-3, 3].map((k) => slit(24.085 - d + k)); // two in the game area's rear wall, below the outer units of the dining room's window
const above = (list) => list.map((w) => ({ ...w, s: w.s + FLOOR0, h: w.h + FLOOR0 })); // as holes in the first floor's wall, which covers the foundation
function basement(o, d, dz) {
  const at = (side, f, a, b, ops = [], e = {}) => ({ side, f, a, b, ops, ...e, skin: 'concrete' }), inner = { e0: -STUD }, egress = (a, b, units) => opens(win(a, b, units, 3.5, 8), units > 1 ? [0, 1] : [0]);
  return [[
    at('N', 0.34, 0.33, 51.66, [...(o.recEgress ? [egress(3.3, 5.95, 1)] : []), ...slits(o)]),
    at('E', 0.33, 0.34, 17.08 - d, [], { e1: -0.91 }),
    at('N', 16.5 - d, -4.67 + dz, 0.91, [], { e1: -0.91 }), at('E', -4.67 + dz, 16.5 - d, 31.67 - d, gameSlits(d)), at('S', 31.67 - d, -4.67 + dz, 0.91, [], { e1: -0.91 }),
    at('E', 0.33, 31.09 - d, 55.66, o.sideEgress ? [] : [egress(36.7, 40.8, 2)], { e0: -0.92 }),
    at('S', 55.66, 0.33, 9.58, o.sideEgress ? [egress(2.9, 7, 2)] : []), at('W', 9.58, 45.5, 55.66, [], inner), at('S', 46.08, 9, 22.08, [], inner), at('W', 22.08, 32, 46.08, [], inner), at('S', 32.58, 21.5, 51.66, [], inner), at('W', 51.66, 0.34, 32.58),
  ], [
    ['y', 32, 32.41, 0.91, 21.5, [door(2.5, 5.17, 'a', 1)]], // in line with the outer wall in front of it
    // With its window on the side, bedroom 5 takes in the walk-in closet and gets another one along the front wall instead.
    ...(o.sideEgress ? [['x', 16.4, 16.82, 32.41, 45.5, [door(42.1, 44.77, 'b', -1)]]] : [['y', 45.5, 45.92, 0.91, 9, [door(3.8, 6.47, 'b', -1)]]]),
    ['x', 21.5, 21.91, 0.92, 11.58],
    ['x', 26.41, o.stairs ? 26.74 : 27.24, 4.91, 12.5],
    ['y', 12.1, 12.5, o.stairs ? 26.74 : 27.24, 31.25, [door(27.8, 30.47, 'b', 1)]],
    ['x', 31.25, 31.66, 0.92, 12.5],
    ['y', 7.1, 7.5, 31.66, 40.05, [door(34.2, 36.87, 'a', 1)]],
    ['x', 40.05, 40.46, 0.92, 32, [door(7.85, 10.85, 'b', 1)]],
  ]];
}

// The left and middle dormers can have walls of their own. Gives the material they are drawn with, or null when they match the others.
export const ownWalls = (d, i) => (i < 2 && (d?.[['left', 'middle'][i]] ?? 'same') !== 'same' ? ['cladLeft', 'cladMiddle'][i] : null);

export function buildPlan(o) {
  const dz = o.dining ? -1 : 0;
  const py = -4 / 12; // pantry 8'-0" deep instead of the 8'-4" drawn
  // A wider mud room moves the kitchen wall left. The kitchen and dining room move with it, so the sink counter keeps its 8 ft.
  const m = (o.mud - MUD.min) / 12;
  const stretch = o.dine / 12, d = m + stretch; // the dining room can also move away from the kitchen, which gains the space
  const rear = Math.min(d, 1.5); // family room windows slide with the dining room, then narrow to fit beside the patio door
  const sink = m + stretch / 2; // the sink and its window stay centered on the counter
  const nook = (-4.09 + dz + 0.91) / 2, half = Math.min(1.5, -0.34 - nook); // the side walls of the dining room, inside; 3 ft windows only fit when the room is deeper
  const side = opens(win(nook - half, nook + half)); // one centered in each side wall, with its outside trim clear of the family room brick
  const inset = 2 * STEP; // how far the garage door sits inside the mud room
  const west = 39.67 - m; // mud room side of the kitchen wall
  const closet = { x: [west, CUBBY - 0.42], y: [7.92, 10] }; // inside faces; it reaches back into the pantry and widens with the mud room
  // The stair window is centered on the second floor's level, halfway between the windows above and below, so its sill is 2 ft
  // above the landing. It crosses both floors' walls, and each wall draws its own part.
  const landing = win(24.33, 28.84, 2, FLOOR2 - 2.75, FLOOR2 + 2.75), landing2 = { ...landing, s: -2.75, h: 2.75, continued: true };

  const ext1 = [
    { side: 'N', f: 0.34, a: 0.33, b: 51.66, low: above(slits(o)), ops: [win(HEARTH - 8.45, HEARTH - 4.95), win(HEARTH + 4.95, HEARTH + 8.45), landing, opens(win(33.42, 35.42, 1, 4)), opens(win(41.25, 47.74, 2))] },
    { side: 'E', f: 0.33, a: 0.34, b: 17.08 - d, e1: -0.91, ops: [opens(win(2.85 - rear, Math.min(11.85 - rear, 12.35 - d), 3), SIDES), { kind: 'glassDoor', a: 12.95 - d, b: 15.95 - d, s: 0, h: 8, hinge: 'b' }] }, // the open door stands along the dining room's wall
    { side: 'N', f: 16.5 - d, a: -4.67 + dz, b: 0.91, e1: -0.91, ops: [side] },
    { side: 'E', f: -4.67 + dz, a: 16.5 - d, b: 31.67 - d, low: above(gameSlits(d)), ops: [win(19.58 - d, 28.59 - d, 3)] },
    { side: 'S', f: 31.67 - d, a: -4.67 + dz, b: 0.91, e1: -0.91, ops: [side] },
    { side: 'E', f: 0.33, a: 31.09 - d, b: 55.66, e0: -0.92, ops: [opens(win(32.21 - sink, 38.54 - sink, 2, 3.5)), opens(win(44.33, 50.66, 2, 3.5))] },
    // The garage has high fixed windows, 6 ft by 2 ft, with their tops in line with the other windows on this floor.
    { side: 'S', f: 55.66, a: 0.33, b: 46.66, ops: [opens(win(4.67, 6.67, 1, 3.5)), { kind: 'slabDoor', a: 18.5, b: 21.5, s: GARAGE_FLOOR, h: GARAGE_FLOOR + 8 }, ...[10.9, 24.6, 35.4].map((a) => win(a, a + 6, 1, 6))] },
    { side: 'W', f: garage.face, a: 32.0, b: 55.66, e0: -0.92, ops: garage.doors.map(([a, b]) => ({ kind: 'garage', a, b, s: GARAGE_FLOOR, h: GARAGE_FLOOR + 8 })) },
    { side: 'S', f: 32.58, a: 46.66, b: 51.66, e0: -0.34, ops: [opens(win(48.6, 50.6, 1, 4))] }, // as near the front corner as its trim allows, so that the bed is clear of the glass and the crank
    { side: 'W', f: 51.66, a: 0.34, b: 32.58, top: 10.3, ops: [picture(2.55, 10.05), frontDoor(o.frontDoor), picture(22.7, 30.3)] },
  ];

  const int1 = [
    ['y', 39.25 - m, 39.67 - m, 0.91, 21.84, [cased(3.34, 6.0), cased(16.34, 19.0)]],
    ['x', 9.25 + py, 9.83 + py, CUBBY, 55.08],
    ['x', closet.y[0] - 0.42, closet.y[0], west, closet.x[1]],
    ['x', closet.y[1], closet.y[1] + 0.42, west, closet.x[1], [door(west + 0.45, west + 3.12, 'a', 1)]],
    ['y', closet.x[1], CUBBY, closet.y[0] - 0.42, closet.y[1] + 0.42],
    ...(o.dropSteps ? [
      ['y', 45.66, 46.25, 9.67 + py, RECESS],
      ['x', RECESS - 0.5, RECESS, 45.66 - inset, 46.25],
      ['y', 45.66 - inset, 46.25 - inset, RECESS, 22.42, [door(18.5, 21.5, 'b', -1)]],
    ] : [['y', 45.66, 46.25, 9.67 + py, 22.42, [door(18.5, 21.5, 'b', -1)]]]),
    ['x', 21.84, 22.42, 29.83 - m, 46.25],
    ['y', 29.83 - m, 30.25 - m, 19.34, 22.25],
    ['x', 19.34, 19.75, 19.58, 30.25 - m, [cased(23.0, 26.84)]],
    ['y', 19.58, 20.0, 19.34, 51.08, [cased(22.25, 25.58), door(39.41, 42.08, 'a', 1)]],
    ['y', 32.0, 32.58, 21.84, 46.66],
    ['x', 28.84, 29.25, 20, 32],
    ['y', 23.0, 23.42, 29.25, 31.0],
    ['y', 28.58, 29.0, 29.25, 34.42, [cased(31.75, 34.25)]],
    ['x', 34.42, 34.83, 20, 32, [door(24.08, 26.75, 'a', 1)]],
    ['y', 23.34, 23.75, 34.83, 39.09, [cased(35.17, 38.17)]],
    ['x', 38.66, 39.09, 20, 23.75],
    ['y', 27.08, 27.5, 34.83, 39.09],
    ['x', 38.66, 39.09, 27.08, 32, [door(29.0, 31.67, 'b', 1)]],
    ['x', 31.25, 31.66, 0.92, 13.92],
    ['y', 7.0, 7.42, 31.66, 37.67, [door(34.67, 37.33, 'b', -1)]],
    ['x', 33.91, 34.34, 7.42, 13.92, [pair(8.46, 12.46, 1)]],
    ['y', 13.5, 13.92, 31.25, 34.34],
    ['x', 37.67, 38.08, 0.92, 13.58],
    ['y', 13.17, 13.58, 37.67, 51.08, [{ ...pair(41.91, 47.25, -1, true), pulls: true, only: 'a' }]],
  ];

  const w2 = (a, b, units = 1, sill = 2.5) => win(a, b, units, sill, 7.5);
  const bay4 = o.squareCorners ? [0.34, 13.67] : [1.13, 13.67];
  const bay3 = o.squareCorners ? [18.92, 32.58] : [19.3, 32.38];
  const flush = o.wideLaundry ? 38.25 + STUD - 37.5 : 0; // how far each side of the laundry's bay moves out, to put its left wall in line with the room's
  const bay5 = [38.25 - flush, 50.24 + flush]; // same width as bay 4, ending at the laundry wall
  const laundry = [bay5[0] + STUD, 50.24 - STUD]; // inside of the bay. When it is wider, the wall on its right is solid out to the bay's side
  const ext2 = [
    { side: 'N', f: 0.34, a: 0.33, b: 51.66, ops: [w2(3.6, 11.6, 1, 5.5), opens(w2(17, 19)), landing2, opens(w2(34.16, 36.16, 1, 4)), opens(w2(42.4, 47.4, 2, 3))] },
    { side: 'E', f: 0.33, a: 0.34, b: 37.67, e1: 0, ops: [opens(w2(4.46, 13.13, 3), SIDES), { ...opens(w2(20.4, 23.4)), frosted: true }, opens(w2(25.22, 27.23, 1, 4)), w2(31.1, 34.1, 1, 5)] },
    { side: 'S', f: 37.67, a: 0.33, b: 12.07, e0: 0.34, e1: -0.58, ops: [] },
    { side: 'E', f: 11.49, a: 37.09, b: 55.66, e0: -0.58, ops: [opens(w2(45.49, 48.82, 1, 3.5)), opens(w2(51.58, 53.58, 1, 4))] },
    { side: 'S', f: 55.66, a: 11.49, b: 32.83, ops: [] },
    { side: 'W', f: 32.83, a: 32.0, b: bay5[0] + STUD, e0: -0.92, e1: -STUD, ops: [o.deck ? { kind: 'glassDoor', a: 33.55, b: 36.55, s: 0, h: 8 } : opens(sash(33.8, 36.3, 1, 3.4))] },
    { side: 'W', f: 32.83, a: bay5[1] - STUD, b: 55.66, e0: -STUD, ops: [o.wideLaundry ? sash(52.19, 54.69, 1, 3.4) : sash(51.33, 53.83, 1, 3.4)] }, // beside the wider bay it is as far from it as the loft's window
    { side: 'S', f: 32.58, a: 32.25, b: 51.66, e0: -0.66, ops: [opens(w2(35.16, 37.16, 1, 4.6)), opens(w2(42.2, 47, 2, 3))] }, // the second looks out over the garage roof
    ...(o.squareCorners ? [] : [
      { side: 'W', f: 51.66, a: 0.34, b: 1.71, e1: -0.58, ops: [] },
      { side: 'W', f: 51.66, a: 31.8, b: 32.58, e0: -0.58, ops: [] },
    ]),
    { side: 'W', f: 51.66, a: bay4[1] - STUD, b: bay3[0] + STUD, e0: -STUD, e1: -STUD, ops: [sash(15.2, 18, 1)] },
    ...[[bay4, 52.66], [bay3, 52.66], [bay5, 33.83]].map(([b, f], i) => [b, f, opens(sash((b[0] + b[1]) / 2 - 2.72, (b[0] + b[1]) / 2 + 2.72, 2, BAY_SILLS[i])), ownWalls(o.dormer, i) ?? 'clad']).flatMap(([[a, b], f, w, skin]) => [
      { side: 'W', f, a, b, bottom: 9.7, skin, ops: [w] },
      { side: 'N', f: a, a: f - 1.58, b: f, e0: -0.02, bottom: 9.7, skin, ops: [] }, // the outside stops short of the room behind, or it shows as a thin strip on its wall
      { side: 'S', f: b, a: f - 1.58, b: f, e0: -0.02, bottom: 9.7, skin, ops: [] },
    ]),
  ];

  // Bedroom doors are 2'-6" wide. Only the laundry and the mechanical room have 3 ft doors.
  const int2 = [
    ['y', 16.92, 17.34, 0.91, 18.648, [door(11.5, 14, 'b', 1)]],
    ['x', 21.5, 21.91, 0.92, 14.737],
    ['x', 3.55, 3.9, 17.34, 19.6],
    ['y', 19.25, 19.6, 0.91, 3.9, [door(1.22, 3.22, 'a', 1)]],
    ['y', 24.25, 24.67, 0.91, 7.33, [door(4.25, 6.58, 'b', 1)]],
    ['x', 6.91, 7.33, 24.25, 27.67],
    ['y', 27.67, 28.09, 0.91, 18.35, [door(8.115, 10.615, 'b', 1)]], // the master closet's door, centered between the toilet room and the shower
    ['x', 18.35, 18.77, 17, 37.5, [pair(28.45, 33.2, 1), door(34.28, 36.78, 'a', -1)]],
    ['x', 15.3, 15.72, 28.09, 37.5],
    ['y', 33.55, 33.97, 15.72, 18.35],
    ['y', 37.08, 37.5, 12.07, 15.72],
    ['y', 37.08, 37.5, 18.35, 32.25, [door(26.97, 29.97, 'a', 1)]],
    ['x', 24.83, 25.25, 37.5, 49.66],
    ['y', 49.66, 50.08, 12.07, 32.25, [pocket(12.4, 14.9, 1), pocket(22.1, 24.6, -1), door(27.07, 30.07, 'a', 1)]],
    ['x', 20.95, 21.37, 50.08, 55.08],
    ['x', 26.35, 26.77, 50.08, 55.08],
    ['x', 31.24, 31.66, 0.92, 13.25],
    ['y', 10.42, 10.84, 31.66, 36.66],
    ['y', 12.83, 13.25, 31.24, 36.66, [pair(32.25, 35.9, 1)]],
    ['x', 36.66, 37.07, 0.92, 22.08, [pocket(1.25, 3.75, 1), door(15, 17.5, 'b', 1), door(18.55, 21.05, 'a', 1)]],
    ['x', 32.25, 32.66, 22.08, 32.0],
    ['y', 22.08, 22.5, 32.25, 38.08],
    ['x', 37.66, 38.08, 22.08, 32.0, [pocket(29.3, 31.8, -1)]],
    ['y', 17.78, 18.2, 37.07, 39.98],
    ['x', 39.57, 39.98, 13.09, 19.5],
    ['y', 13.09, 13.5, 39.57, 51.07, [pocket(40.3, 42.8, 1)]],
    ['y', 19.09, 19.5, 39.57, 51.07, [pocket(48.27, 50.77, -1)]],
    ['x', 45.3, 45.72, 13.5, 19.09],
    ...(flush ? [['x', 32.25, 33.25, laundry[1], bay5[1] - STUD]] : []),
  ];
  // The wall across the corner of the master bedroom, with its door. It is laid out along x, then turned around `pin`.
  // `beside` is where the walls it joins are hidden behind it, as [x1, x2, y1, y2], and `boards` is how far its own baseboards reach on each face.
  const angled = { pin: [14.62, 21.72], degrees: 51.4066, wall: ['x', 21.51, 21.93, 14.544, 18.72, [door(15.4, 17.9, 'a', -1)]], beside: [14.527, 17.243, 18.5, 21.91], boards: [[14.734, 18.572], [14.544, 18.562]] };

  // Basement, from the architect's marked-up plan. Its outer walls are concrete and follow the first floor, without the garage.
  const [ext0, int0] = basement(o, d, dz);

  // Sizes are width x depth as printed on the plans. Where the plans print none, they are measured from the linework.
  const rooms0 = [
    ['REC ROOM', 23, 13, `31'-1" x 39'-2"`], ['GAME AREA', 24 - d, 0.6 + dz, `14'-0" wide`], ...(o.sideEgress ? [['BEDROOM 5', 38.9, 12, `13'-1" x 15'-6"`], ['WIC', 38.9, 18.5, `13'-1" x 4'-8"`]] : [['BEDROOM 5', 38.9, 11, `13'-1" x 20'-7"`], ['WIC', 50.5, 5, `9'-2" x 8'-1"`]]), ['BATH 5', 4, 35.8, `6'-2" x 8'-5"`],
    ['CLOSET', 9.8, 29, `4'-6" x 4'-6"`], ['STORAGE / FURNACE', 18, 46, `31'-1" x 10'-7"`],
  ];
  const rooms1 = [
    ['FAMILY ROOM', 8, 12.5, `${feet(16 + 2 / 12 - d)} x 21'-0"`], ['DINING', 24 - d, 1.4 + dz, `14'-0" wide`], ['KITCHEN', 34 - m, 11, `${feet(12 + 1 / 12 + stretch)} x 20'-11"`],
    ['PANTRY / PREP', 47 - m / 2, 5.5, `${feet(15 + 5 / 12 + m)} x 8'-0"`], ['MUD ROOM', 42.6 - m / 2, 14.5, `${feet(6 + m)} x ${feet(21.84 - closet.y[1] - 0.42)}`], ['CLOSET', (closet.x[0] + closet.x[1]) / 2, 8.96, `${feet(closet.x[1] - closet.x[0])} x ${feet(closet.y[1] - closet.y[0])}`],
    ['KIDS STUDY', 26, 25, `12'-0" x 9'-1"`], ['BATH', 26, 32.2, `12'-0" x 5'-4"`], ['GUEST ROOM', 26, 45, `12'-0" x 12'-0"`], ['WIC', 29.8, 37, `4'-6" x 3'-8"`],
    ['W/D', 21.7, 36.6, `3'-4" x 3'-10"`], ['LIBRARY', 6.6, 44.5, `12'-3" x 13'-0"`], ['FOYER', 16.6, 46.5, `6'-0" wide`],
    ['PWDR', 3.9, 35.6, `6'-1" x 6'-0"`], ['CLOSET', 10.6, 32.3, `6'-1" x 2'-3"`], ['GARAGE', 44, 31, `22'-6" x 23'-8"`],
  ];
  // The low roof in front of the garage, or of the deck above it. Its top stays below the windows, or meets the deck's curb, wherever its edge is.
  // The deck's front moves back with that edge, which keeps the slope.
  const cut = o.shortEave ? 4 : 0, over = { back: o.deck ? DECK.y[1] - cut : DECK.y[0], edge: 52 - cut }; over.pitch = (o.deck ? 1.5 : 2.62) / (over.edge - over.back);
  const rooms2 = [
    ['MASTER BEDROOM', 11.5, 8, `16'-0" x 20'-7"`], ['MASTER BATH', 22, 13.2, `10'-4" x 17'-5"`], ['MASTER WIC', 32.6, 8.6, `9'-0" x 14'-5"`], ['STORAGE', 30.8, 16.8, `5'-6" x 2'-8"`],
    ['LOFT', 26, 21.6, `19'-9" x 13'-6"`], ['BEDROOM 2', 44.5, 18.4, `12'-2" x 12'-9"`], ['BATH 2', 52.6, 19.4, `5'-0" x 8'-10"`], ['WIC', 52.2, 23.4, `5'-0" x 5'-0"`],
    ['LAUNDRY', 44.2, 27.6, `12'-2" x 7'-0"`], ['MECH', 52.8, 28.4, `5'-0" x 5'-6"`], ['BEDROOM 3', 26, 43.8, `12'-6" x 14'-0"`], ['BEDROOM 4', 7.6, 42.4, `12'-2" x 15'-0"`],
    ['BATH 3', 27.4, 35.6, `9'-6" x 5'-0"`], ['BATH 4', 5.2, 35, `9'-6" x 5'-0"`], ['CLOSET', 11.6, 34, `2'-0" x 5'-0"`], ['WIC', 16.3, 42.5, `5'-7" x 5'-4"`], ['WIC', 16.3, 48.3, `5'-7" x 5'-4"`],
    ...(o.deck ? [['DECK', 44.3, (DECK.y[0] + over.back) / 2 + 0.4, `22'-7" x ${feet(over.back - DECK.y[0] - 0.25)}`]] : []),
  ];

  // Living area starts from the totals printed on the plans, which match the space inside the outer walls with the stairs
  // counted once. The options that move an outer wall or the garage wall adjust it.
  const bays = bay4[1] - bay4[0] + bay3[1] - bay3[0];
  const living = [1994 - dz * (31.09 - 17.08) + py * (55.08 - 46.25) - (o.dropSteps ? inset * (21.84 - RECESS + 0.5) : 0), 2005 + bays - 24.33 + flush]; // the printed total has bays that are 24.33 ft wide together and 1 ft deep
  const windows = [ext1, ext2].map((walls) => walls.flatMap((w) => w.ops).reduce((n, q) => n + (q.continued ? 0 : q.units ?? 0), 0)); // side-by-side windows count separately

  const under = 31.08 * 50.17 + 14.01 * (5 - dz) + 13.5 * 20.59 + 9.58 * 8.09, unfinished = 31.08 * 11.03, stairwell = 10.66 * 9.33; // the stairs are already in the first floor's total
  const cellar = { living: under - unfinished - stairwell, unfinished, windows: ext0.flatMap((w) => w.ops).reduce((n, q) => n + q.units, 0) };

  return { over, sideEgress: o.sideEgress, recEgress: o.recEgress, lowPatio: o.lowPatio, yardSteps: o.lowPatio && o.yardSteps, noLanding: o.lowPatio && o.yardSteps && o.noLanding, ext0, int0, rooms0, cellar, ext1, int1, ext2, int2, angled, bay3, bay4, bay5, laundry, dz, py, m, d, sink, inset, closet, garage, rooms1, rooms2, living, windows };
}
