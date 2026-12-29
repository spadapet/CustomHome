import { frontDoor } from './frontdoors.js';

// House data in feet, measured from the vector linework of the architect's 12.27.26 set: the basement, first and second floor plans and all four elevations.
// Walls and most openings are where the plans draw them. Heights, and the widths of the windows seen from the street and the sides, are the elevations'.
// x runs left to right on the sheet (north to south), y runs rear to front (east to west).
// The origin is the rear-left outside face of brick. z = 0 is the first-floor finish.

export const FLOOR2 = (17 * 7.25) / 12;
export const CEIL = 9;
// The master bath's steam shower: its walls, where the half wall beside the tub starts and how thick it is, its door, the front edge of the seat at the rear end, the half wall behind the seat as [thickness, height], which is also the height of the one beside the tub, the middle of the steam outlet on the front wall, the top of the door, the ceiling's height at the glass, and how far it drops to the far wall. Glass and tile go all the way up.
export const STEAM = { x: [23.67, 27.67], y: [11, 17.5], tub: 14.7, thick: 0.35, door: [12.6, 14.65], seat: 12.6, half: [0.375, 3.5], outlet: 24.3, doorTop: 8, high: CEIL, drop: 4 / 12 };
export const PLATE2 = FLOOR2 + CEIL;
export const HEEL = 0.51; // how far a roof's face is above the wall's top at the edge of its eaves
export const FLOOR0 = -FLOOR2; // the basement stairs have as many steps as the ones going up
export const CEIL0 = FLOOR0 + CEIL;
export const GRADE = -2;
export const PORCHES = -0.5, FLUSH = -0.04; // top of both porches as drawn, and of the front one half an inch below the front door's sill, where nobody trips
export const GARAGE_FLOOR = -1.9;
export const STUD = 0.58; // interior face of brick to interior face of wall, used where walls meet
export const BRICK = 0.34;
export const STUCCO = 0.08;
export const DECK = { x: [32.92, 55.66], y: [33.17, 41], z: FLOOR2 - 0.1, curb: 10.77, rail: 3 }; // over the garage, behind a shingled skirt roof
export const PATIO = { x: 16.16, y: -13.57, roof: -6 }; // back porch, from the rear-left corner of the house, and the edge of the roof over the part by the house
export const PATIO_SET = 3.3, BENCH_DEEP = 1.33; // half the width of the patio table with its two chairs, and the depth of the shoe bench
export const PAVER = GRADE + 0.07, STOOP = { x: 12.5, tread: 1 }; // top of the pavers on the ground; and the left edge of the steps at the door when the patio is that low, and the depth of the back steps
// The lot is 75 by 130 ft, with the fence on its side and back lines. The street in front is as in the county's map and aerial photo: a 5 ft sidewalk 1 ft outside the lot,
// 12 ft of grass, and a road 33 ft wide between the curbs, half a foot lower. Each pair is a near and a far edge; `dip` is how far the driveway slopes down at the road.
export const LOT = { left: -9.875, right: 65.125, back: -35.035, front: 94.965 };
export const STREET = { walk: [95.965, 100.965], curb: [112.965, 113.465], far: [146.465, 146.965], road: GRADE - 0.5, dip: 2 };
export const DRIVE = [33.4, 55.6]; // sides of the driveway
export const STEP = 13 / 12; // tread depth of the garage steps
export const RECESS = 18.17; // near side of the garage door recess in the mud room
export const BACK = 8.17; // pantry side of the wall behind the pantry shelves, which runs straight across behind the mud room and the garage
export const CUBBY = 43.64; // front of the mud room cubbies, in line with the wall of the garage door
export const HEARTH = 10.87; // middle of the fireplace
export const BAYS = [0.17, 0.17, 0.085].map((d) => d + BRICK); // how far the front gables' walls stand out from the brick beside them: as the plans draw them, which leave out their brick, and that brick

// A plan point [x, y] on a wall that is drawn along x and then turned, or a direction when there is no `pin`.
export const turned = ({ pin: [p, q] = [0, 0], degrees }, [x, y]) => { const a = (degrees * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p + (x - p) * c + (y - q) * s, q - (x - p) * s + (y - q) * c]; };
export const feet = (v, half = false) => { const h = half ? Math.round(Math.abs(v) * 24) : Math.round(Math.abs(v) * 12) * 2, n = Math.floor(h / 2); return `${Math.floor(n / 12)}'-${n % 12}${h % 2 ? ' 1/2' : ''}"`; }; // to the inch, or to the half inch

// `at` and `from` are [x, y, z] for the Show button. `level` is the floor view it opens. One with `needs` can only be chosen while that other option is on, and one with `not` turns that other one off.
export const OPTIONS = [
  { id: 'grids', level: 'all', title: 'Grids in the windows', on: true, at: [24, 0, 6], from: [6, -34, 11] },
  { id: 'dining', level: 'all', title: 'Dining room 1 ft deeper', at: [24, -1, 2], from: [6, -34, 11] },
  { id: 'stairWindow', level: 'all', title: 'Lower stair window, across both floors', at: [0, 26.5, 10], from: [-34, 34, 13] },
  { id: 'bathWindow', level: '2', title: 'Master bath window as tall as the bedroom\'s', at: [21.6, 0, 15], from: [21.6, 13, 17] },
  { id: 'plainFront', level: 'all', title: 'No front windows in the loft and mechanical room', at: [44.5, 33, 14.5], from: [44.5, 76, 17] },
  { id: 'deepBed2', level: '2', title: 'Bedroom 2 and its closet 1 ft deeper', at: [46, 17.5, 10.3], from: [46, 5, 42] },
  { id: 'flipLaundry', level: '2', title: 'Laundry on the rear wall, bedroom 2 closet larger', at: [47.5, 26.5, 11], from: [46.5, 33.5, 35] },
  { id: 'wrapWalk', level: 'all', title: 'Walkway around the front porch', on: true, at: [6, 58, -1], from: [-14, 84, 17] },
  { id: 'flushPorch', level: 'all', title: 'Front porch level with the front door', at: [16.6, 54, -0.3], from: [10, 68, 5] },
  { id: 'insetSteps', level: 'all', title: 'Front steps set into the porch', at: [16.6, 55.5, -0.5], from: [9, 74, 8] },
  { id: 'pebblePorch', level: 'all', title: 'Whole front porch and steps in aggregate', at: [14, 57, -0.8], from: [8, 73, 6] },
  { id: 'lowPatio', level: 'all', title: 'Back patio at ground level, with one door', at: [9, -4, 1.5], from: [-5, -25, 13] },
  { id: 'deck', level: 'all', title: 'Deck above the garage', at: [44, 40, 12], from: [50, 84, 30] },
  { id: 'noSpouts', level: 'all', title: 'Gutters without downspouts', at: [30, 0, 9], from: [22, -40, 16] },
  { id: 'undermount', level: '1', title: 'Undermount kitchen sink', at: [35.2, 1.9, 2.7], from: [33.8, 8, 6.8] },
  { id: 'fridgePair', level: '1', title: 'Fridge and freezer together, ovens on the left', at: [34.75, 19.5, 3.9], from: [33.1, 6, 7.4] },
  { id: 'guestSuite', level: '1', title: 'Guest laundry and closet as one room, with pocket doors', not: 'guestLong', at: [25.8, 37.8, 0], from: [26.4, 42.2, 21] },
  { id: 'guestLong', level: '1', title: 'Long guest closet, across from the laundry', not: 'guestSuite', at: [25.8, 38.6, 0], from: [26.4, 43, 23] },
  { id: 'sideEgress', level: '0', title: 'Basement bedroom window on the side', at: [43.5, 9.5, -8], from: [36, 27, 18] },
  { id: 'recEgress', level: '0', title: 'Egress window in the basement living area', at: [2, 10.5, -7.5], from: [21, 17, 5] },
];
export const MUD = { min: 72, max: 96, start: 72 }; // mud room width in inches
export const DINE = { min: 0, max: 36, start: 0 }; // how far the dining room moves toward the fireplace, in inches

const win = (a, b, units = 1, sill = 2.5, head = 8) => ({ kind: 'window', a, b, units, s: sill, h: head });

// Bars of Andersen's Colonial pattern, as fractions of a pane's width and height: panes about 16 in wide and 17 in tall, the same in every window and glass door.
const split = (n) => Array.from({ length: n - 1 }, (_, i) => (i + 1) / n);
// Depths in a window frame, out from the face of the wall: the middle of the glass, where the inside color ends, and the grid bars on each side of it.
export const PANE = -0.105, BARS = [['frameIn', -0.145, -0.13], ['frame', -0.08, -0.05]];
export const colonial = (wide, tall) => [split(Math.max(2, Math.round(wide / 1.35))), split(Math.max(1, Math.round(tall / 1.4)))];
export const HIGH = 5; // windows with a sill this high or higher are short, and have no grids

const picture = (a, b, e = {}) => ({ kind: 'picture', units: 3, a, b, s: 0.25, h: 8, ...e });
export const BAY_SILLS = [1.7, 1.7, 3.6]; // of the windows under the front gables: left, middle, and the laundry's, which is above its counter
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

export const BRICKS = -0.9, SKIRT = 0.9; // where the brick starts, on the concrete, and the top of a stone base
// Short high windows on the left, in the concrete between the pavers and the brick: one in the rec room, unless it has an egress window, and one in the bath. They reach above the basement's ceiling, which has a raised pocket at each (`basement.js`).
const slit = (c) => ({ ...win(c - 1.335, c + 1.335, 1, BRICKS - 0.875 - FLOOR0, BRICKS - FLOOR0), slit: true });
const slits = (o) => [...(o.recEgress ? [] : [4.665]), 35.325].map(slit);
function basement(o, d, dz) {
  const at = (side, f, a, b, ops = [], e = {}) => ({ side, f, a, b, ops, ...e, skin: 'concrete' }), inner = { e0: -STUD }, egress = (a, b, units) => opens(win(a, b, units, 3.5, 8), units > 1 ? [0, 1] : [0]);
  return [[
    at('N', 0.34, 0.33, 51.66, [...(o.recEgress ? [egress(3.3, 5.95, 1)] : []), ...slits(o)]),
    at('E', 0.33, 0.34, 17.08 - d, [], { e1: -0.91 }),
    at('N', 16.5 - d, -4.67 + dz, 0.91, [], { e1: -0.91 }), at('E', -4.67 + dz, 16.5 - d, 31.67 - d), at('S', 31.67 - d, -4.67 + dz, 0.91, [], { e1: -0.91 }),
    at('E', 0.33, 31.09 - d, 55.66, o.sideEgress ? [] : [egress(36.7, 40.8, 2)], { e0: -0.92 }),
    at('S', 55.66, 0.33, 8.5, o.sideEgress ? [egress(2.9, 7, 2)] : []), at('W', 8.5, 45.5, 55.66, [], inner), at('S', 46.08, 7.92, 22.08, [], inner), at('W', 22.08, 32, 46.08, [], inner), at('S', 32.58, 21.5, 51.66, [], inner), at('W', 51.66, 0.34, 32.58),
  ], [
    ['y', 32, 32.41, 0.91, 21.5, [door(1.85, 4.51, 'a', 1)]], // in line with the outer wall in front of it
    // With its window on the side, bedroom 5 takes in the walk-in closet and gets another one along the front wall instead.
    ...(o.sideEgress ? [['x', 16.4, 16.82, 32.41, 45.5, [door(42.1, 44.77, 'b', -1)]]] : [['y', 45.5, 45.92, 0.91, 7.92, [door(3.8, 6.47, 'a', 1)]]]),
    ['x', 21.5, 21.91, 0.92, 11.58],
    ['x', 26.41, 26.74, 4.91, 12.5],
    ['y', 12.1, 12.5, 26.74, 31.25, [door(27.8, 30.47, 'b', 1)]],
    ['x', 31.25, 31.66, 0.92, 12.5],
    ['y', 7.1, 7.5, 31.66, 40.05, [door(34.2, 36.87, 'a', 1)]],
    ['x', 40.05, 40.46, 0.92, 32, [door(12.31, 15.31, 'a', 1)]],
  ]];
}

// The left and middle gables can have walls of their own. Gives the material they are drawn with, or null when they match the others.
export const ownWalls = (d, i) => (i < 2 && (d?.[['left', 'middle'][i]] ?? 'same') !== 'same' ? ['cladLeft', 'cladMiddle'][i] : null);

export function buildPlan(o) {
  const dz = o.dining ? -1 : 0;
  // A wider mud room moves the kitchen wall left. The kitchen and dining room move with it, so the sink counter keeps its 8 ft.
  const m = (o.mud - MUD.min) / 12;
  const stretch = o.dine / 12, d = m + stretch; // the dining room can also move away from the kitchen, which gains the space
  const sink = m + stretch / 2; // the sink and its window stay centered on the counter
  const side = opens(win(-4 + dz / 2, -1 + dz / 2, 1, 1.67)); // in each side wall of the dining room
  const inset = 2 * STEP; // how far the garage door sits inside the mud room
  const west = 39.67 - m; // mud room side of the kitchen wall
  // The stair window is upstairs only. Lower, it is centered on the second floor's level, so its sill is 2 ft above the landing. It then crosses both floors' walls, and each wall draws its own part.
  const landing = win(23.52, 29.52, 2, FLOOR2 - 2.75, FLOOR2 + 2.75), landing2 = { ...landing, s: -2.75, h: 2.75, continued: true };
  const patioDoors = { kind: 'glassDoors', units: 4, a: Math.max(1.4, 2.42 - d), b: 14.75 - d, s: 0, h: 8 }; // they slide with the dining room, then narrow
  // The patio table and chairs stand against the left pair, clear of the swing of the right one. `set` is their middle, or null when there is no room for them there.
  const beside = (patioDoors.a + patioDoors.b) / 2 - 0.2 - PATIO_SET; patioDoors.set = beside > PATIO_SET + 0.1 ? beside : null;
  // With `lowPatio` there is a window instead, and one door beside the dining room, which opens against its wall. The window slides with the dining room, then narrows. The table is under it, 2 ft from the shoe bench beside the steps, or null when there is no room.
  const slide = Math.min(d, 1.5), wide = opens(win(2.85 - slide, Math.min(11.85 - slide, 12.35 - d), 3, 1.67), SIDES), patioDoor = { kind: 'glassDoor', a: 12.95 - d, b: 15.95 - d, s: 0, h: 8, hinge: 'b' };
  const spare = Math.min((wide.a + wide.b) / 2, STOOP.x - d - BENCH_DEEP - 2.05 - PATIO_SET), patioSet = !o.lowPatio ? patioDoors.set : spare > PATIO_SET + 0.3 ? spare : null;

  const ext1 = [
    { side: 'N', f: 0.34, a: 0.33, b: 51.66, low: slits(o).map((w) => ({ ...w, s: w.s + FLOOR0, h: w.h + FLOOR0 })), ops: [win(3.55, 6.55, 1, 1.67), win(15.88, 18.88, 1, 1.67), ...(o.stairWindow ? [landing] : []), opens(win(33.1, 35.78, 1, 3.6))] },
    { side: 'E', f: 0.33, a: 0.34, b: 17.08 - d, e1: -0.91, ops: o.lowPatio ? [wide, patioDoor] : [patioDoors] },
    { side: 'N', f: 16.5 - d, a: -4.67 + dz, b: 0.91, e1: -0.91, ops: [side] },
    { side: 'E', f: -4.67 + dz, a: 16.5 - d, b: 31.67 - d, ops: [win(19.58 - d, 28.58 - d, 3, 1.67)] },
    { side: 'S', f: 31.67 - d, a: -4.67 + dz, b: 0.91, e1: -0.91, ops: [side] },
    { side: 'E', f: 0.33, a: 31.09 - d, b: 55.66, e0: -0.92, ops: [opens(win(32.21 - sink, 38.54 - sink, 2, 3.33)), opens(win(44.33, 50.66, 2, 3.33))] },
    { side: 'S', f: 55.66, a: 0.33, b: 46.66, ops: [opens(win(3.45, 6.45, 1, 1.67)), { kind: 'slabDoor', a: 18.5, b: 21.5, s: GARAGE_FLOOR, h: GARAGE_FLOOR + 8 }] },
    { side: 'W', f: garage.face, a: 32.0, b: 55.66, e0: -0.92, ops: garage.doors.map(([a, b]) => ({ kind: 'garage', a, b, s: GARAGE_FLOOR, h: GARAGE_FLOOR + 8 })) },
    { side: 'S', f: 32.58, a: 46.66, b: 51.66, e0: -0.34, ops: [] },
    { side: 'W', f: 51.66, a: 0.34, b: 32.58, ops: [picture(2.75, 10.42), frontDoor(o.frontDoor), picture(22.59, 30.17)] },
  ];

  const long = o.guestLong && !o.guestSuite; // only one of the two guest layouts can be used
  const entry = o.guestSuite ? 1 : 0; // how far the guest room's door moves with the wall beside it
  const int1 = [
    ['y', 39.25 - m, 39.67 - m, 0.91, 21.84, [cased(3.33, 6.0), cased(16.33, 19.0)]],
    ['x', BACK, BACK + STUD, 46.25, 55.08],
    ['x', BACK, BACK + 0.41, west, 46.25],
    ['y', 45.66, 46.25, BACK, RECESS],
    ['x', RECESS - 0.42, RECESS, 43.66, 46.25],
    ['y', 43.66, 46.25 - inset, RECESS, 22.42, [door(18.5, 21.5, 'b', -1)]],
    ['x', 21.84, 22.42, 29.83 - m, 46.25],
    ['y', 29.83 - m, 30.25 - m, 19.34, 22.25],
    ['x', 19.34, 19.75, 19.58, 30.25 - m, [cased(23.0, 26.84)]],
    ['y', 19.58, 20.0, 19.34, 51.08, [cased(22.25, 25.58), long ? { ...door(38.59, 41.26, 'b', 1), flat: true } : door(38.59 + entry, 41.26 + entry, 'a', 1)]], // the guest room's door opens along the laundry's wall, or back against its own wall
    ['y', 32.0, 32.58, 21.84, 46.66],
    ['x', 28.84, 29.25, 20, 32],
    ['y', 23.0, 23.42, 29.25, 31.0],
    ['y', 28.58, 29.0, 29.25, 34.42, [pocket(31.8, 34.13, -1)]], // the toilet's door slides behind the vanity's end; the wall is just long enough
    ['x', 34.42, 34.83, 20, 32, [o.guestSuite ? pocket(24.08, 26.75, 1) : long ? pocket(23.71, 26.38, 1) : door(24.08, 26.75, 'b', 1)]], // a pocket door slides behind the closet; the hinged one opens away from the laundry's doors
    ...(o.guestSuite ? [
      ['x', 38.83, 39.26, 20, 32, [pocket(24.08, 26.75, -1)]], // one room for laundry and clothes, 12 ft x 4 ft, with its doors straight across from each other
    ] : long ? [
      ['y', 23.0, 23.42, 34.83, 38.26, [{ ...door(35.17, 37.5, 'a', 1), louvers: true }]], // the same 3 ft x 3 ft laundry with one door, hinged at the bath's end to leave the way in from the bedroom clear
      ['x', 37.83, 38.26, 20, 23.42],
      ['y', 26.67, 27.09, 34.83, 37.26],
      ['x', 36.83, 37.26, 26.67, 32, [pair(27.38, 31.71, 1)]], // a closet 2 ft deep along the bath's wall
    ] : [
      ['y', 23.0, 23.42, 34.83, 38.26, [{ ...pair(35.17, 37.5, 1), louvers: true }]], // the guest laundry, 3 ft x 3 ft
      ['x', 37.83, 38.26, 20, 23.42],
      ['y', 27.08, 27.5, 34.83, 40.26],
      ['x', 39.83, 40.26, 27.08, 32, [door(27.8, 30.3, 'b', 1)]], // the guest closet, 5 ft deep; its open door stands just clear of the nightstand
    ]),
    ['x', 31.25, 31.66, 0.92, 13.92],
    ['y', 7.0, 7.42, 31.66, 37.67, [door(34.67, 37.33, 'b', -1)]],
    ['x', 33.91, 34.34, 7.42, 13.92, [pair(8.46, 12.46, 1)]],
    ['y', 13.5, 13.92, 31.25, 34.34],
    ['x', 37.67, 38.08, 0.92, 13.58],
    ['y', 13.17, 13.58, 37.67, 51.08, [{ ...pair(41.91, 47.25, -1, true), pulls: true, only: 'a' }]],
  ];

  // Bedroom 2's rear wall can move back. Its bath moves along and becomes 9 ft long, and its closet gains the rest. `bath2` is the bath's front wall.
  const push = o.deepBed2 ? 1 : 0, rear2 = 11.49 - push, bath2 = push ? rear2 + STUD + 9 : 20.92;
  // The laundry's machines can stand on its rear wall instead. Both of its doors then go to the front, clear of them, so the mechanical room can be shallower and bedroom 2's closet gets the rest. `mech` is the mechanical room's rear wall, for a room 4 ft long when bedroom 2 is also deeper.
  const flip = !!o.flipLaundry, mech = flip ? (push ? 28.25 : 28.5) : 26.08, BY_FRONT = [28.86, 31.86, 'b'];

  // The front has two gables, on the same wall as everything beside them but standing out from its brick, and a third one over the laundry room.
  const bay4 = [2, 11.91], bay3 = [21.25, 31.17], bay5 = [38.65, 50.27];
  const ext2 = [
    { side: 'N', f: 0.34, a: 0.33, b: 51.66, ops: [win(4.87, 12.87, 1, 6.16), opens(win(16.87, 19.53, 1, 3.16)), o.stairWindow ? landing2 : win(23.52, 29.52, 2, 3.16), opens(win(33.69, 36.35, 1, 3.75)), win(40.08, 48.08, 1, 6.16)] },
    { side: 'E', f: 0.33, a: 0.34, b: 37.67, e1: 0, ops: [opens(win(4.46, 13.13, 3, 3.16), SIDES), { ...opens(win(20.07, 23.07, 1, o.bathWindow ? 3.16 : 3.75)), frosted: true }, opens(win(24.88, 27.56, 1, 3.75)), win(30.5, 33.5, 1, 3.75)] },
    { side: 'S', f: 37.67, a: 0.33, b: rear2 + STUD, e0: 0.34, e1: -0.58, ops: [] },
    { side: 'E', f: rear2, a: 37.09, b: 55.66, e0: -0.58, ops: [opens(win(45.49, 48.83, 1, 3.16))] },
    { side: 'S', f: 55.66, a: rear2, b: 32.83, ops: [] },
    { side: 'W', f: 32.83, a: 32, b: bay5[0], e0: -0.92, e1: 0, ops: [o.deck ? { kind: 'glassDoor', a: 33.55, b: 36.55, s: 0, h: 8 } : opens(sash(34.1, 36.95, 1, 3.6))].filter((q) => !o.plainFront || q.kind !== 'window') }, // the deck keeps its door
    { side: 'W', f: 32.83, a: bay5[1], b: 55.66, e0: 0, ops: o.plainFront ? [] : [sash(51.95, 54.8, 1, 3.6)] },
    { side: 'S', f: 32.58, a: 32.25, b: 51.66, e0: -0.66, ops: [opens(win(34.67, 37.33, 1, 3.75))] },
    { side: 'W', f: 51.66, a: 0.34, b: bay4[0], e1: 0, ops: [] },
    { side: 'W', f: 51.66, a: bay4[1], b: bay3[0], e0: 0, e1: 0, ops: [sash(15.1, 18.06, 1)] },
    { side: 'W', f: 51.66, a: bay3[1], b: 32.58, e0: 0, ops: [] },
    ...[[bay4, 51.66, 2.955], [bay3, 51.66, 2.96], [bay5, 32.83, 3.085]].map(([[a, b], f, half], i) => ({ side: 'W', f, a, b, e0: 0, e1: 0, thick: BRICK + BAYS[i], skin: ownWalls(o.dormer, i) ?? 'clad', ops: [opens(sash((a + b) / 2 - half, (a + b) / 2 + half, 2, BAY_SILLS[i]))] })),
  ];

  // Doors are 2'-8" wide unless the plan says otherwise. The laundry and mechanical rooms have 3 ft doors.
  const int2 = [
    ['y', 16.92, 17.34, 0.91, 18.5, [door(11.41, 14.08, 'b', 1)]],
    ['x', 21.5, 21.91, 0.92, 14],
    ['x', 3.58, 4, 17.34, 19.17],
    ['y', 18.75, 19.17, 0.91, 4, [door(1.25, 3.25, 'a', 1)]],
    ['y', 24.25, 24.67, 0.91, 7.33, [door(4.08, 6.58, 'b', 1)]],
    ['x', 6.91, 7.33, 24.25, 27.67],
    ['y', 27.67, 28.09, 0.91, 17.91, [door(7.67, 10.33, 'a', -1)]],
    ['x', 17.5, 17.91, 17, 37.5, [door(29.09, 31.59, 'a', 1), door(33.91, 36.58, 'a', -1)]],
    ['x', 14.25, 14.67, 28.09, 37.5],
    ['y', 33.17, 33.58, 14.67, 17.5],
    ['y', 37.08, 37.5, rear2 + STUD, 14.67],
    ['y', 37.08, 37.5, 17.5, 32.25, [flip ? door(...BY_FRONT, 1) : door(26.58, 29.58, 'a', 1)]],
    ['x', 24.83, 25.25, 37.5, 49.67],
    ['y', 49.67, 50.08, rear2 + STUD, 32.25, [door(12.41 - push, 15.08 - push, 'a', 1), door(21.67, 24.17, 'b', -1), flip ? door(...BY_FRONT, -1) : door(26.41, 29.41, 'a', -1)]],
    ['x', bath2, bath2 + 0.41, 50.08, 55.08],
    ['x', mech - 0.41, mech, 50.08, 55.08],
    ['x', 31.24, 31.66, 0.92, 13.25],
    ['y', 10.42, 10.84, 31.66, 36.67],
    ['y', 12.83, 13.25, 31.24, 36.67, [pair(32.58, 35.58, 1)]],
    ['x', 36.67, 37.08, 0.92, 22.08, [door(1.25, 3.91, 'a', 1), door(14.83, 17.5, 'b', 1), door(18.54, 21.21, 'a', 1)]],
    ['x', 32.25, 32.66, 22.08, 32.0],
    ['y', 22.08, 22.5, 32.25, 38.08],
    ['x', 37.67, 38.08, 22.08, 32.0, [door(28.58, 31.25, 'b', 1)]],
    ['y', 17.79, 18.2, 37.08, 40.08],
    ['x', 40.08, 40.5, 13.08, 19.5],
    ['y', 13.08, 13.5, 40.08, 51.08, [door(42.13, 44.79, 'b', 1)]],
    ['y', 19.08, 19.5, 40.08, 51.08, [door(48.08, 50.75, 'b', -1)]],
    ['x', 45.13, 45.54, 13.5, 19.08],
  ];
  // The wall across the corner of the master bedroom, with its door. It is laid out along x, then turned around `pin`.
  // `beside` is where the walls it joins are hidden behind it, as [x1, x2, y1, y2], and `boards` is how far its own baseboards reach on each face.
  const angled = { pin: [13.93, 21.7], degrees: 45, wall: ['x', 21.49, 21.91, 13.84, 18.55, [door(14.86, 17.52, 'a', -1)]], beside: [13.84, 17.25, 18.42, 21.91], boards: [[14.008, 18.364], [13.84, 18.55]] };

  // Its outer walls are concrete and follow the first floor, without the garage.
  const [ext0, int0] = basement(o, d, dz);

  // Sizes are width x depth as printed on the plans. Where the plans print none, they are measured from the linework.
  const rooms0 = [
    ['REC ROOM', 23, 13, `31'-1" x 39'-2"`], ['GAME AREA', 24 - d, 0.6 + dz, `14'-0" wide`], ...(o.sideEgress ? [['BEDROOM 5', 38.9, 12, `13'-1" x 15'-6"`], ['WIC', 38.9, 18.5, `13'-1" x 4'-8"`]] : [['BEDROOM 5', 38.9, 11, `13'-1" x 20'-7"`], ['WIC', 50.5, 4.5, `9'-2" x 7'-0"`]]), ['BATH 5', 4, 35.8, `6'-2" x 8'-5"`],
    ['CLOSET', 9.8, 29, `4'-6" x 4'-6"`], ['STORAGE / FURNACE', 18, 46, `31'-1" x 10'-7"`],
  ];
  const rooms1 = [
    ['FAMILY ROOM', 8, 12.5, `${feet(16 + 2 / 12 - d)} x 21'-0"`], ['DINING', 24 - d, 1.4 + dz, `14'-0" wide`], ['KITCHEN', 34 - m, 11, `${feet(12 + 1 / 12 + stretch)} x 20'-11"`],
    ['PANTRY / PREP', 47 - m / 2, 5, `${feet(15 + 5 / 12 + m)} x ${feet(BACK - 0.91)}`], ['MUD ROOM', 42.6 - m / 2, 14.5, `${feet(6 + m)} x ${feet(21.84 - BACK - 0.41)}`],
    ['KIDS STUDY', 26, 25, `12'-0" x 9'-1"`], ['BATH', 26, 32.2, `12'-0" x 5'-4"`], ['GUEST ROOM', 26, 45, `12'-0" x ${o.guestSuite ? `11'-10"` : long ? `13'-10"` : `10'-10"`}`], ...(o.guestSuite ? [['WIC / W/D', 25.4, 36.8, `12'-0" x 4'-0"`]] : long ? [['CLOSET', 29.5, 35.8, `4'-11" x 2'-0"`], ['W/D', 21.5, 36.3, `3'-0" x 3'-0"`]] : [['WIC', 29.8, 37.3, `4'-6" x 5'-0"`], ['W/D', 21.5, 36.3, `3'-0" x 3'-0"`]]),
    ['LIBRARY', 6.6, 44.5, `12'-3" x 13'-0"`], ['FOYER', 16.6, 46.5, `6'-0" wide`],
    ['PWDR', 3.9, 35.6, `6'-1" x 6'-0"`], ['CLOSET', 10.6, 32.3, `6'-1" x 2'-3"`], ['GARAGE', 44, 31, `22'-6" x 23'-8"`],
  ];
  // The low roof in front of the garage, or of the deck above it. Its top stays below the windows, or meets the deck's curb.
  const over = { back: o.deck ? DECK.y[1] : DECK.y[0], edge: 48 }; over.pitch = (o.deck ? 1.26 : 3.72) / (over.edge - over.back);
  const rooms2 = [
    ['MASTER BEDROOM', 11.5, 8, `16'-0" x 20'-7"`], ['MASTER BATH', 21.6, 12.6, `10'-4" x 16'-7"`], ['MASTER WIC', 32.6, 7.8, `9'-0" x 13'-4"`], ['CLOSET', 30.6, 16.1, `5'-1" x 2'-10"`],
    ['LOFT', 26, 21.6, `19'-9" x 14'-4"`], ['BEDROOM 2', 44.5, 18.4, `12'-2" x ${feet(12.75 + push)}`], ['BATH 2', 52.6, 19.4 - push, `5'-0" x ${feet(bath2 - rear2 - STUD)}`], ['WIC', 52.2, 23.4 + (mech - 26.08 - push) / 2, `5'-0" x ${feet(mech - bath2 - 0.82)}`],
    ['LAUNDRY', 43.6, flip ? 29.6 : 27.6, `12'-2" x 7'-0"`], ['MECH', ...(flip ? [51.4, 30.4] : [52.8, 28.4]), `5'-0" x ${feet(32.25 - mech)}`], ['BEDROOM 3', 26, 43.8, `12'-6" x 13'-0"`], ['BEDROOM 4', 7.6, 42.4, `12'-2" x 14'-0"`],
    ['BATH 3', 27.4, 35.6, `9'-6" x 5'-0"`], ['BATH 4', 5.2, 35, `9'-6" x 5'-0"`], ['CLOSET', 11.6, 34, `2'-0" x 5'-0"`], ['WIC', 16.3, 42.8, `5'-7" x 4'-7"`], ['WIC', 16.3, 48.3, `5'-7" x 5'-6"`],
    ...(o.deck ? [['DECK', 44.3, (DECK.y[0] + over.back) / 2 + 0.4, `22'-7" x ${feet(over.back - DECK.y[0] - 0.25)}`]] : []),
  ];

  // Living area as printed on the plans, plus a deeper dining room or bedroom 2.
  const living = [1994 - dz * (31.09 - 17.08), 1983 + push * (55.66 - 37.67)];
  const windows = [ext1, ext2].map((walls) => walls.flatMap((w) => w.ops).reduce((n, q) => n + (q.continued ? 0 : q.units ?? 0), 0)); // side-by-side windows count separately

  const under = 31.08 * 50.17 + 14.01 * (5 - dz) + 13.5 * 20.59 + 9.58 * 7.01, unfinished = 31.08 * 11.03, stairwell = 10.66 * 9.33; // the stairs are already in the first floor's total
  const cellar = { living: under - unfinished - stairwell, unfinished, windows: ext0.flatMap((w) => w.ops).reduce((n, q) => n + q.units, 0) };

  return { over, guestSuite: o.guestSuite, sideEgress: o.sideEgress, recEgress: o.recEgress, lowPatio: o.lowPatio, patioSet, porch: o.flushPorch ? FLUSH : PORCHES, porch0: PORCHES, ext0, int0, rooms0, cellar, ext1, int1, ext2, int2, angled, bay3, bay4, bay5, dz, m, d, push, bath2, flip, mech, sink, inset, garage, rooms1, rooms2, living, windows };
}
