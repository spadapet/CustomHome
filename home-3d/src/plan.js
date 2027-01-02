import { frontDoor } from './frontdoors.js';

// House data in feet, measured from the vector linework of the architect's 12.28.26 set: the basement, first and second floor plans and all four elevations.
// Walls and most openings are where the plans draw them. Heights, and the widths of the windows seen from the street and the sides, are the elevations'.
// x runs left to right on the sheet (north to south), y runs rear to front (east to west).
// The origin is the rear-left outside face of brick. z = 0 is the first-floor finish.

export const FLOOR2 = (17 * 7.25) / 12;
export const CEIL = 9;
// The master bath's steam shower: its walls, where the half wall beside the tub starts and how thick it is, its door, the front edge of the seat at the rear end, the half wall behind the seat as [thickness, height], which is also the height of the one beside the tub, the middle of the steam outlet on the front wall, the top of the door, and the ceiling's height. Glass and tile go all the way up.
export const STEAM = { x: [23.67, 27.67], y: [11, 17.5], tub: 14.7, thick: 0.35, door: [12.6, 14.65], seat: 12.6, half: [0.375, 3.5], outlet: 24.3, doorTop: 8, high: CEIL };
// The same shower 6" shorter, for a wider way to the closet. Its door stays, so the seat's corner beside the door is cut back to the door's edge. `cut` is how far along the seat that goes.
const SHORT_STEAM = { ...STEAM, y: [11.5, 17.5], seat: 13.1, cut: 0.85 };
// The showers' glass doors, without the master bath's (`STEAM`). Each is in the plane `face`, which runs along `axis`, hangs at the end `pin` of its doorway and opens toward `out`, into the bath.
// They clear the toilets by about 2". `rim` is the height of the tub that one stands on; the others have a curb to step over.
export const showerDoors = ({ bath2 }) => [
  { id: 'guest shower', floor: 1, axis: 'y', face: GUEST_SHOWER.x - 0.045, door: GUEST_SHOWER.door, pin: 'a', out: 1 },
  { id: 'bath 2 shower', floor: 2, axis: 'x', face: bath2 - 2.99, door: [50.28, 52.25], pin: 'b', out: -1 },
  { id: 'bath 3 shower', floor: 2, axis: 'y', face: 25.455, door: [35.5, 37.5], pin: 'a', out: 1 },
  { id: 'bath 4 shower', floor: 2, axis: 'y', face: 7.43, door: [34.5, 36.5], pin: 'a', out: -1 },
  { id: 'bath 5 shower', floor: 0, axis: 'x', face: 37.49, door: [2.14, 4.6], pin: 'b', out: -1, rim: 19 / 12 },
];
export const GUEST_SHOWER = { x: 23, door: [31.5, 33.85], curb: 0.2, top: 6.9 }; // the glass side of the guest bath's shower: its door, hinged at the rear end, where it clears the vanity and doesn't stand in front of the bath's door
export const PLATE2 = FLOOR2 + CEIL;
export const HEEL = 0.51; // how far a roof's face is above the wall's top at the edge of its eaves
export const FLOOR0 = -FLOOR2; // the basement stairs have as many steps as the ones going up
export const CEIL0 = FLOOR0 + CEIL;
export const FLIGHT0 = [0.92, 4.91 + 70 / 12, 21.5, 26.41]; // the second flight down with its landing, as [x1, x2, y1, y2]. It has no wall in the plan on its open side, y1
export const GRADE = -2;
export const PORCHES = -0.5, FLUSH = -0.04; // top of both porches as drawn, and of the front one half an inch below the front door's sill, where nobody trips
export const GARAGE_FLOOR = -1.9;
export const STUD = 0.58; // interior face of brick to interior face of wall, used where walls meet
export const BRICK = 0.34;
export const STUCCO = 0.08;
export const DECK = { x: [32.92, 55.66], y: [33.17, 41], z: FLOOR2 - 0.1, curb: 10.77, rail: 3 }; // over the garage, behind a shingled skirt roof
export const PATIO = { x: 15.16, right: 16.01, y: -13.67, roof: -6 }; // back porch, level with the pavers: the brick of the dining room beside it, its right edge behind that room, its rear edge, and the edge of the roof over the part by the house
export const PORCH_SEATS = [5, 27.95]; // middle of each pair of chairs on the front porch, with a heater above, clear of where the front windows swing
export const SHRUBS = [2.4, 5, 7.6, 10.2, 23, 25.5, 28, 30.5].map((x) => [x, 58.4, 1.0 + 0.12 * Math.sin(x * 3)]); // in front of the porch: middle and radius
export const lump = (x, y, a, b, c) => { const k = 1 + 0.07 * Math.sin(a * 9 + x) * Math.cos(b * 8 + y) + 0.05 * Math.sin(c * 13); return [a * k, b * k * 0.85, c * k]; }; // makes a round shrub at (x, y) uneven
export const BENCH_DEEP = 1.33; // depth of the shoe bench
export const PAVER = GRADE + 0.07, STOOP = { x: 10.17, tread: 1.17 }; // top of the pavers on the ground; and the left edge of the steps at the back door, and their depth
// The lot is 75 by 130 ft, with the fence on its side and back lines. The street in front is as in the county's map and aerial photo: a 5 ft sidewalk 1 ft outside the lot,
// 12 ft of grass, and a road 33 ft wide between the curbs, half a foot lower. Each pair is a near and a far edge; `dip` is how far the driveway slopes down at the road.
export const LOT = { left: -9.875, right: 65.125, back: -35.035, front: 94.965 };
export const STREET = { walk: [95.965, 100.965], curb: [112.965, 113.465], far: [146.465, 146.965], road: GRADE - 0.5, dip: 2 };
export const DRIVE = [33.4, 55.6]; // sides of the driveway
export const STEP = 1; // tread depth of the garage steps
export const RECESS = 18.17; // near side of the garage door recess in the mud room
export const BACK = 8.67; // pantry side of the wall behind the pantry shelves, which runs straight across behind the mud room and the garage
export const CUBBY = 43.64; // front of the mud room cubbies, in line with the wall of the garage door
export const LONG = [14.58, 15.16]; // front wall of the long mud room
export const UNDER = { x: 39.05, y: 14.9, z: -2.9, top: -1.95 }; // where the garage's floor in front of the long mud room lowers the basement's ceiling: its left and rear edges, that ceiling, and the top of the walls there
export const HEARTH = 11.42; // middle of the fireplace
export const BAYS = [0.17, 0.17, 0.085]; // how far the front gables' walls stand out from the brick beside them
export const BAY_HALVES = [2.955, 2.96, 3.085]; // half the width of the windows there

// A plan point [x, y] on a wall that is drawn along x and then turned, or a direction when there is no `pin`.
export const turned = ({ pin: [p, q] = [0, 0], degrees }, [x, y]) => { const a = (degrees * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p + (x - p) * c + (y - q) * s, q - (x - p) * s + (y - q) * c]; };
export const feet = (v, half = false) => { const h = half ? Math.round(Math.abs(v) * 24) : Math.round(Math.abs(v) * 12) * 2, n = Math.floor(h / 2); return `${Math.floor(n / 12)}'-${n % 12}${h % 2 ? ' 1/2' : ''}"`; }; // to the inch, or to the half inch

// `at` and `from` are [x, y, z] for the Show button. `level` is the floor view it opens.
export const OPTIONS = [
  { id: 'grids', level: 'all', title: 'Grids in the windows', on: true, at: [24, 0, 6], from: [6, -34, 11] },
  { id: 'dining', level: 'all', title: 'Dining room 1 ft deeper', at: [24, -1, 2], from: [6, -34, 11] },
  { id: 'stairWindow', level: 'all', title: 'Lower stair window, across both floors', at: [0, 26.5, 10], from: [-34, 34, 13] },
  { id: 'bathWindow', level: '2', title: 'Taller master bath window', at: [21.6, 0, 15], from: [21.6, 13, 17] },
  { id: 'masterWindow', level: '2', title: 'Window in the master closet', on: true, at: [32.2, 0.9, 15], from: [32.6, 9.2, 16] },
  { id: 'closetWindow', level: '2', title: 'High window in Bedroom 2\'s closet', at: [55, 22.8, 17.7], from: [50.9, 23.2, 16] },
  { id: 'frosting', level: 'all', title: 'Frosted windows', on: true, at: [28, 0, 14.5], from: [28, -19, 17] },
  { id: 'shortShower', level: '2', title: 'Shorter master bath shower', at: [25.6, 10.4, 11.5], from: [19.8, 8.4, 20.5] },
  { id: 'shortFront', level: 'all', title: 'Shorter office and guest room windows', at: [16.5, 51.7, 4], from: [16.5, 78, 5.5] },
  { id: 'plainFront', level: 'all', title: 'No front windows in the loft and mechanical room', at: [44.5, 33, 14.5], from: [44.5, 76, 17] },
  { id: 'rearEgress', level: 'all', title: 'Basement bedroom window on the back', at: [40.5, -2, -1.5], from: [38.5, -17, 8] },
  { id: 'noDormers', level: 'all', title: 'No dormers', at: [27, 45, 14], from: [36, 98, 22] },
  { id: 'wrapWalk', level: 'all', title: 'Walkway around the front porch', on: true, at: [6, 58, -1], from: [-14, 84, 17] },
  { id: 'flushPorch', level: 'all', title: 'Front porch level with the front door', at: [16.6, 54, -0.3], from: [10, 68, 5] },
  { id: 'slimEntry', level: 'all', title: '2 ft wide front doors', at: [16.585, 52, 4.2], from: [16.585, 70, 5] },
  { id: 'generator', level: 'all', title: 'Whole-house generator', at: [57.5, -13, -1], from: [39, -29, 10] },
  { id: 'deck', level: 'all', title: 'Deck above the garage', at: [44, 40, 12], from: [50, 84, 30] },
  { id: 'guestSplit', level: '1', title: 'Separate guest closet and laundry', at: [25.8, 37.8, 0], from: [26.4, 42.2, 21] },
  { id: 'officeMoved', level: '1', title: 'Office doors at the rear wall', at: [12.6, 41.2, 3.5], from: [19.2, 44, 5.4] },
  { id: 'studyWall', level: '1', title: 'Wall between the hall and the kids study', at: [20, 24, 2.5], from: [10.5, 26.5, 17] },
  { id: 'studyDoors', level: '1', title: 'Glass pocket doors to the kids study', at: [24.9, 20, 3.5], from: [27.5, 10.5, 9] },
  { id: 'longMud', level: '1', title: 'Long mud room with a window', at: [47, 13, 0], from: [47, 18.5, 25] },
  { id: 'sideDoor', level: '1', title: 'Garage side door centered between the windows', at: [55.5, 20.75, 2.5], from: [40, 21.5, 15] },
  { id: 'undermount', level: '1', title: 'Undermount kitchen sink', at: [35.2, 1.9, 2.7], from: [33.8, 8, 6.8] },
  { id: 'diningLamps', level: '1', title: 'Dining room wall lamps', on: true, at: [23.1, -4, 4.6], from: [23.1, 9, 5.6] },
  { id: 'sinkLamps', level: '1', title: 'Kitchen wall lamps', on: true, at: [34.6, 1, 4.9], from: [34.2, 9.5, 5.6] },
  { id: 'christmasTree', level: '1', title: 'Christmas tree', on: true, at: [2.8, 2.8, 3.6], from: [12, 12.5, 6] },
];

// A niche for bottles in a shower's wall: how wide it is, its bottom and top above the floor, and how deep. It fits between two studs of an inside wall and leaves the other side of that wall closed.
export const NICHE = { w: 1, low: 3.9, high: 5, deep: 0.3 };
// An inside wall lists its niches after its openings. `side` is 0 when the niche opens toward the wall's first face, and 1 for the other.
const niche = (mid, side) => ({ a: mid - NICHE.w / 2, b: mid + NICHE.w / 2, s: NICHE.low, h: NICHE.high, side });

const win = (a, b, units = 1, sill = 2.5, head = 8) => ({ kind: 'window', a, b, units, s: sill, h: head });

// Bars of Andersen's Colonial pattern, as fractions of a pane's width and height: panes about 16 in wide and 17 in tall, the same in every window and glass door.
const split = (n) => Array.from({ length: n - 1 }, (_, i) => (i + 1) / n);
// Depths in a window frame, out from the face of the wall: the middle of the glass, where the inside color ends, and the grid bars on each side of it.
export const PANE = -0.105, BARS = [['frameIn', -0.145, -0.13], ['frame', -0.08, -0.05]];
export const colonial = (wide, tall) => [split(Math.max(2, Math.round(wide / 1.35))), split(Math.max(1, Math.round(tall / 1.4)))];
export const HIGH = 5; // windows with a sill this high or higher are short, and have no grids

const picture = (a, b, e = {}) => ({ kind: 'picture', units: 3, a, b, s: 0.25, h: 8, ...e });
export const BAY_SILLS = [1.7, 1.7, 3.6]; // of the windows under the front gables: left, middle, and the laundry's, which is above its counter
const sash = (a, b, units, sill = 1.7) => win(a, b, units, sill, 8);
const door = (a, b, hinge, swing) => ({ kind: 'door', a, b, hinge, swing, s: 0, h: 8 });
const pair = (a, b, swing, glass = false) => ({ kind: 'pair', a, b, swing, glass, s: 0, h: 8 });
const pocket = (a, b, slide) => ({ kind: 'pocket', a, b, slide, s: 0, h: 8 }); // slides into the wall, toward + or - along it
const pockets = (a, b) => ({ kind: 'pockets', a, b, glass: true, s: 0, h: 8 }); // two glass ones that meet in the middle
// The double doors between the office and the hall. Outward, both open: the rear one back against the wall, and the other only halfway, since the open front door stands behind it. Pocket doors with handles stay out of the wall far enough to reach them.
export const OFFICE_DOORS = {
  'Large glass': [['swing', 'Swinging doors'], ['swingOut', 'Swinging doors, outward'], ['pocket', 'Pocket doors'], ['pulls', 'Pocket doors with handles']],
  'Glass grid': [['swingGrid', 'Swinging doors, grid'], ['swingOutGrid', 'Swinging doors, outward, grid'], ['pocketGrid', 'Pocket doors, grid'], ['pullsGrid', 'Pocket doors with handles, grid']],
};
// Whether they stand at the office's rear wall, with just room for their trim. The rear one then opens straight out, along that wall, and the other all the way. Pocket doors have no wall to slide into there.
export const officeMoved = ({ officeMoved: moved, officeDoor: style = 'swing' }) => !!moved && style.startsWith('swing');
export const officeDoorView = (o) => { const y = officeMoved(o) ? 41.09 : 44.58; return { id: 'officeDoor', level: '1', at: [12.2, y, 3.8], from: [19.1, y + 1, 5.3] }; };
const office = (o, style = o.officeDoor ?? 'swing', moved = officeMoved(o), a = moved ? 38.42 : 41.91, b = a + 5.34) => ({ ...(moved ? { ...pair(a, b, style.startsWith('swingOut') ? 1 : -1, true), flat: 'b' } : style.startsWith('swingOut') ? { ...pair(a, b, 1, true), flat: 'a' } : style.startsWith('swing') ? { ...pair(a, b, -1, true), only: 'a' } : pockets(a, b)), pulls: !style.startsWith('pocket'), grid: style.endsWith('Grid') });
const cased = (a, b) => ({ kind: 'cased', a, b, s: 0, h: 8 });
const bypass = (a, b) => ({ kind: 'bypass', a, b, s: 0, h: 8 }); // two sliding panels, one in front of the other
export const HATCH = [46.59, 49.59, 0, 2.5]; // the low door for groceries between the garage and the pantry, at the pantry's floor: from x to x, and its sill and top

// Windows are fixed glass unless marked. `opens` lists the units that crank open. Of two side by side, only one does.
// The hinge is at the outer side of a row, but never beside a door. A single one has it at its rear or left side, or with `far` at the other, as on both sides of the corner over the garage. The front ones on the porch are hinged on the side away from the front door, so that open ones stand beside the chairs and leave the way to the door free.
const opens = (w, units = [0]) => ({ ...w, opens: units });
export const hingedFar = (ops, o, i) => o.far ?? (o.units > 1 && i === o.units - 1 && !joined(ops, o).right);
// Where the units of a window start and end, as fractions of its width. Those side by side are separate windows, with a post between each two inside, POST wide, so that each can have its own shade.
export const PICTURE = [0, 0.31, 0.69, 1], unitsOf = (o) => (o.kind === 'picture' ? PICTURE : Array.from({ length: o.units + 1 }, (_, i) => i / o.units)); // `PICTURE` is for the big front windows. Its sides are just wide enough to climb out of
// The openings that touch this one, to its left and right. They share a post, POST wide, which covers the window's frame beside a door and nothing of the door.
export const POST = 0.17, joined = (ops, o) => { const meets = (p, q) => ops.find((n) => !n.slit && Math.abs(n[p] - o[q]) < 0.01); return { left: meets('b', 'a'), right: meets('a', 'b') }; };
const SIDES = [0, 2]; // the outer two of three, beside a fixed middle

const garageDoors = [[34.91, 43.92], [45, 54]];
const garage = { doors: garageDoors, face: 46.66, mid: garageDoors.map(([a, b]) => (a + b) / 2) };

export const BRICKS = -0.9, SKIRT = 0; // where the brick would start, on the concrete; the top of the stone base around the house
export const FRONT = 51.66; // the wall behind the front porch
// Short high windows on the left, in the concrete between the pavers and the brick: two in the rec room and one in the bath. They reach above the basement's ceiling, which has a raised pocket at each (`basement.js`).
// The powder room's window. `frosted` says how much of the glass is covered from the bottom up, as a fraction, and how: even when there is no `look`.
export const POWDER_WINDOWS = {
  Tall: [['tallMost', 'Tall, frosted up to the top row'], ['tall', 'Tall, lower half frosted'], ['tallFade', 'Tall, frost fading out in stripes'], ['tallRibs', 'Tall, lower half ribbed glass'], ['tallAll', 'Tall, all frosted']],
  Wide: [['wide', 'Wide, lower part frosted'], ['wideAll', 'Wide, all frosted']],
  Small: [['small', 'Small, lower part frosted'], ['smallAll', 'Small, all frosted'], ['smallClear', 'Small, clear glass']],
};
export const POWDER_VIEW = { id: 'powderWindow', level: '1', at: [0.9, 34.6, 4], from: [6.8, 35.4, 5.2] };
export const powderTall = ({ powderWindow: id = 'tallMost' }) => id.startsWith('tall');
const FROSTS = { tall: { part: 1 / 2 }, tallMost: { part: 3 / 4 }, tallFade: { part: 1 / 2, look: 'stripes' }, tallRibs: { part: 1 / 2, look: 'ribs' }, wide: { part: 2 / 3 }, small: { part: 2 / 3 } };
const powder = (o, id = o.powderWindow ?? 'tallMost') => ({ ...opens(id.startsWith('wide') ? win(33.1, 37.1, 2, 3.6) : win(33.1, 35.78, 1, powderTall(o) ? 1.67 : 3.6)), ...(id !== 'smallClear' && { frosted: FROSTS[id] ?? { part: 1 } }) });
// The windows of the baths and closets are frosted up to the top row of panes, which is above everyone's head.
const frosted = (w) => { const rows = colonial(1, w.h - w.s - 0.34)[1].length + 1; return { ...w, frosted: { part: (rows - 1) / rows } }; };
// The same walls with clear glass in every window.
const unfrosted = (walls) => { const clear = ({ frosted, ...w }) => w; return walls.map((w) => ({ ...w, ops: w.ops.map(clear), ...(w.low && { low: w.low.map(clear) }) })); };
const slit = (c) => ({ ...win(c - 1.335, c + 1.335, 1, BRICKS - 0.875 - FLOOR0, BRICKS - FLOOR0), slit: true });
const slits = [4.665, 17.88, 35.325].map(slit); slits[2].frosted = { part: 1 }; // the bath's has only one row, at the height of someone's feet outside
// The middle one is drawn at 14.665, behind the foot of the fireplace's bump-out, so it stands under the first floor's window instead
function basement(o, d, dz) {
  const at = (side, f, a, b, ops = [], e = {}) => ({ side, f, a, b, ops, ...e, skin: 'concrete' }), inner = { e0: -STUD }, under = { e0: 0, top: UNDER.top }, egress = (a, b, units) => opens(win(a, b, units, 3.5, 8), units > 1 ? [0, 1] : [0]);
  return [[
    at('N', 0.34, 0.33, 51.66, slits),
    at('E', 0.33, 0.34, 17.08 - d, [], { e1: -0.91 }),
    at('N', 16.5 - d, -4.67 + dz, 0.91, [], { e1: -0.91 }), at('E', -4.67 + dz, 16.5 - d, 31.67 - d), at('S', 31.67 - d, -4.67 + dz, 0.91, [], { e1: -0.91 }),
    at('E', 0.33, 31.09 - d, 55.66, o.rearEgress ? [egress(36.7, 40.8, 2)] : [], { e0: -0.92 }),
    at('S', 55.66, 0.33, 9, o.rearEgress ? [] : [egress(3.26, 7.27, 2)]), at('W', 9, 45.5, 55.66, [], inner), ...(o.longMud ? [at('S', 46.08, 8.42, UNDER.y + 0.1, [], { ...inner, e1: 0 }), at('S', 46.08, UNDER.y + 0.1, 22.41, [], under), at('W', 22.41, 32, UNDER.x, [], { ...inner, e1: 0 }), at('W', 22.41, UNDER.x, 46.08, [], under)] : [at('S', 46.08, 8.42, 22.41, [], inner), at('W', 22.41, 32, 46.08, [], inner)]), at('S', 32.58, 21.83, 51.66, [], inner), at('W', 51.66, 0.34, 32.58),
  ], [
    ['y', 32, 32.41, 0.91, 21.83, [door(1.85, 4.51, 'a', 1)]], // in line with the outer wall in front of it
    ...(o.longMud ? [['x', 17.75, 18.17, 32.41, UNDER.x, [bypass(33.7, 38.7)]], ['x', 17.75, 18.17, UNDER.x, 45.5, [], [], UNDER.top]] : [['x', 17.75, 18.17, 32.41, 45.5, [bypass(36.75, 41.75)]]]), // bedroom 5's closet
    ['x', 26.41, 26.74, 4.91, 12.5],
    ['y', 12.1, 12.5, 26.74, 31.24, [door(27.8, 30.47, 'b', 1)]],
    ['x', 31.24, 31.66, 0.92, 12.5],
    ['y', 7.1, 7.5, 31.66, 40.05, [door(34.2, 36.87, 'a', 1)]],
    ['x', 40.05, 40.46, 0.92, 32, [door(12.31, 15.31, 'a', 1)], [niche(5.2, 0)]],
  ]];
}

// The left and middle gables can have walls of their own. Gives the material they are drawn with, or null when they match the others.
export const ownWalls = (d, i) => (i < 2 && (d?.[['left', 'middle'][i]] ?? 'same') !== 'same' ? ['cladLeft', 'cladMiddle'][i] : null);

export function buildPlan(o) {
  const dz = o.dining ? -1 : 0, longMud = !!o.longMud; // the mud room behind the whole prep kitchen, instead of in front of its left half
  // How far left the kitchen's wall to the mud room, the dining room and the kitchen sink stand of where the rooms' files measure them from.
  const m = 0.5, d = 1, sink = 0.5;
  const side = win(-4 + dz / 2, -1 + dz / 2, 1, 1.67); // in each side wall of the dining room
  const split = !!o.guestSplit, guestBath = split ? 34.42 : 34.25; // the guest room's closet and laundry apart, and the front end of its bath
  const inset = 2 * STEP; // how far the garage door sits inside the mud room
  const high = [10.9, 24.6, 36.39], sideDoor = o.sideDoor && !longMud ? (high[0] + 6 + high[1] - 3) / 2 : 18.5; // where the garage's high windows and its side door start
  const west = 39.67 - m; // mud room side of the kitchen wall
  // The stair window is upstairs only. Lower, it is centered on the second floor's level, so its sill is 2 ft above the landing. It then crosses both floors' walls, and each wall draws its own part.
  const landing = win(23.52, 29.52, 2, FLOOR2 - 2.75, FLOOR2 + 2.75), landing2 = { ...landing, s: -2.75, h: 2.75, continued: true };
  // The one door to the back porch is beside the dining room and opens against its wall, with a window to its left.
  const LOW = 1.67, wide = opens(win(2.17, 11.17, 3, LOW), SIDES), big = (a, b, unit, far) => ({ ...opens(o.shortFront ? win(a, b, 3, LOW) : picture(a, b), [unit]), far }), // the office's and the guest room's, as high as the living room's with the option
     patioDoor = { kind: 'glassDoor', a: 11.17, b: 14.17, s: 0, h: 8, hinge: 'b' };

  const ext1 = [
    { side: 'N', f: 0.34, a: 0.33, b: 51.66, low: slits.map((w) => ({ ...w, s: w.s + FLOOR0, h: w.h + FLOOR0 })), ops: [opens(win(3.47, 6.47, 1, 1.67)), { ...opens(win(16.38, 19.38, 1, 1.67)), far: true }, ...(o.stairWindow ? [landing] : []), powder(o), opens(win(40.67, 48.33, 3, 3.25), SIDES)] },
    { side: 'E', f: 0.33, a: 0.34, b: 17.08 - d, e1: -0.91, ops: [wide, patioDoor] },
    { side: 'N', f: 16.5 - d, a: -4.67 + dz, b: 0.91, e1: -0.91, ops: [side] },
    { side: 'E', f: -4.67 + dz, a: 16.5 - d, b: 31.67 - d, ops: [opens(win(19.58 - d, 28.58 - d, 3, 1.67), SIDES)] },
    { side: 'S', f: 31.67 - d, a: -4.67 + dz, b: 0.91, e1: -0.91, ops: [side] },
    { side: 'E', f: 0.33, a: 31.09 - d, b: 55.66, e0: -0.92, ops: [opens(win(32.21 - sink, 38.54 - sink, 2, 3.33), [1]), opens(win(44.33, 50.66, 2, 3.33), [1])] },
    // The garage has high fixed windows, 6 ft by 2 ft, with their tops in line with the other windows on this floor. The long mud room takes the place of the rear one. Its side door is as drawn, or in the middle between the rear two.
    { side: 'S', f: 55.66, a: 0.33, b: 46.66, ops: [win(3.67, 6.67, 1, 1.67), { kind: 'slabDoor', a: sideDoor, b: sideDoor + 3, s: GARAGE_FLOOR, h: GARAGE_FLOOR + 8 }, ...(longMud ? [opens(win(11.21, 13.87, 1, 1.67))] : []), ...(longMud ? high.slice(1) : high).map((a) => win(a, a + 6, 1, 6))] },
    { side: 'W', f: garage.face, a: 32.0, b: 55.66, e0: -0.92, ops: garage.doors.map(([a, b]) => ({ kind: 'garage', a, b, s: GARAGE_FLOOR, h: GARAGE_FLOOR + 8 })) },
    { side: 'S', f: 32.58, a: 46.66, b: 51.66, e0: -0.34, ops: [] },
    { side: 'W', f: 51.66, a: 0.34, b: 32.58, ops: [big(2.75, 10.42, 2, false), frontDoor(o.frontDoor, o.slimEntry, o.entryInside), big(22.59, 30.17, 0, true)] },
  ];

  const int1 = [
    ...(longMud ? [
      ['y', 39.25 - m, west, 0.91, LONG[0], [cased(3.33, 6.0)]], ['y', 39.25 - m, 39.33, LONG[0], 22.42],
      ['x', BACK, BACK + 0.41, west, 55.08, [cased(39.75, 42.42)]], ['x', ...LONG, west, 55.08, [door(39.75, 42.75, 'a', -1)]], ['x', 21.84, 22.42, 29.83 - m, 39.33],
    ] : [
    ['y', 39.25 - m, 39.67 - m, 0.91, 21.84, [cased(3.33, 6.0), cased(16.33, 19.0)]],
    ['x', BACK, BACK + STUD, 45.67, 55.08, [{ kind: 'hatch', a: HATCH[0], b: HATCH[1], s: HATCH[2], h: HATCH[3], hinge: 'a', swing: 1 }]],
    ['x', BACK, BACK + 0.41, west, 45.67],
    ['y', 45.67, 46.25, BACK + STUD, RECESS],
    ['x', RECESS - 0.42, RECESS, 43.66, 46.25],
    ['y', 43.66, 46.25 - inset, RECESS, 22.42, [door(18.5, 21.5, 'b', -1)]],
    ['x', 21.84, 22.42, 29.83 - m, 46.25 - inset],
    ]),
    ['y', 29.83 - m, 30.25 - m, 19.34, 22.25],
    ['x', 19.34, 19.75, 19.58, 30.25 - m, [o.studyDoors ? pockets(23.0, 26.84) : cased(23.0, 26.84)]],
    ['y', 19.58, 20.0, 19.34, 51.08, [...(o.studyWall ? [] : [cased(22.25, 25.58)]), door(39.41, 42.08, 'a', 1)], [niche(32, 1)]],
    ['y', 32.0, 32.58, 21.84, 46.66],
    ['x', 28.84, 29.25, 20, 32],
    ['y', 23.0, 23.42, 29.25, 31.0],
    ['y', 28.58, 29.0, 29.25, guestBath, [pocket(guestBath - 2.62, guestBath - 0.29, -1)]], // the toilet's door slides behind the vanity's end; the wall is just long enough
    ['x', guestBath, guestBath + (split ? 0.41 : 0.42), 20, 32, [pocket(24.08, 26.75, 1)]], // slides to the right, because the shower's pipes are in the wall to the left
    ...(split ? [ // as first drawn: a laundry closet on the left, a hall to the bath, and a walk-in closet on the right. The laundry's doors have slats, because the dryer needs air
      ['y', 23.34, 23.75, 34.83, 39.09, [{ ...pair(35.17, 38.17, 1), louvers: true, faced: true }]], ['x', 38.66, 39.09, 20, 23.75],
      ['y', 27.08, 27.5, 34.83, 39.09], ['x', 38.66, 39.09, 27.08, 32, [door(29.0, 31.67, 'b', 1)]],
    ] : [['x', 38.67, 39.08, 20, 32, [door(24.06, 26.71, 'a', 1)]]]), // one closet across the whole room between the guest room and its bath, with the washer and dryer in it
    ['x', 31.24, 31.66, 0.92, 13.92],
    ['y', 7.0, 7.42, 31.66, 37.67, [door(34.67, 37.33, 'b', -1)]],
    ['x', 33.91, 34.34, 7.42, 13.92, [pair(8.46, 12.46, 1)]],
    ['y', 13.5, 13.92, 31.24, 34.34],
    ['x', 37.67, 38.08, 0.92, 13.58],
    ['y', 13.17, 13.58, 37.67, 51.08, [office(o)]],
  ];

  // `push` is how far back bedroom 2's rear wall stands of where the rooms' files measure it from, `rear2` that wall, `bath2` the front wall of its bath and `mech` the mechanical room's rear wall.
  // The laundry's machines are on its rear wall, and both of its doors at the front, clear of them.
  const push = 1, rear2 = 11.49 - push, bath2 = rear2 + STUD + 9.5, mech = 28.25, BY_FRONT = [28.86, 31.86, 'b'];
  const overShirts = (bath2 + mech) / 2 - 1.9425; // the middle of the long rods in bedroom 2's closet, where `closetWindow` puts a high window over them, above everyone's head and so not frosted

  // The front has two gables, on the same wall as everything beside them but standing out from its brick, and a third one over the laundry room. Without them these walls are brick like the rest.
  const bay4 = [2, 11.91], bay3 = [21.25, 31.17], bay5 = [38.65, 50.27];
  const ext2 = [
    { side: 'N', f: 0.34, a: 0.33, b: 51.66, ops: [opens(win(16.87, 19.53, 1, 3.16)), o.stairWindow ? landing2 : win(23.52, 29.52, 2, 3.16), frosted(opens(win(33.69, 36.35, 1, 3.75)))] },
    { side: 'E', f: 0.33, a: 0.34, b: 37.67, e1: 0, ops: [opens(win(4.46, 13.13, 3, 3.16), SIDES), frosted(opens(win(20.07, 23.07, 1, o.bathWindow ? 1.7 : 3.75))), frosted(opens(win(24.88, 27.56, 1, 3.75))), ...(o.masterWindow ? [frosted(win(30.5, 33.5, 1, 3.75))] : [])] },
    { side: 'S', f: 37.67, a: 0.33, b: rear2 + STUD, e0: 0.34, e1: -0.58, ops: [] },
    { side: 'E', f: rear2, a: 37.09, b: 55.66, e0: -0.58, ops: [opens(win(45.49, 48.83, 1, 3.16)), frosted(opens(win(50.73, 53.41, 1, 3.16)))] },
    { side: 'S', f: 55.66, a: rear2, b: 32.83, ops: o.closetWindow ? [win(overShirts - 1.12, overShirts + 1.12, 1, 7.1, 8.6)] : [] },
    { side: 'W', f: 32.83, a: 32, b: bay5[0], e0: -0.92, e1: 0, ops: [o.deck ? { kind: 'glassDoor', a: 33.55, b: 36.55, s: 0, h: 8 } : { ...opens(sash(34.1, 36.95, 1, 3.6)), far: true }].filter((q) => !o.plainFront || q.kind !== 'window') }, // the deck keeps its door
    { side: 'W', f: 32.83, a: bay5[1], b: 55.66, e0: 0, ops: o.plainFront ? [] : [sash(51.95, 54.8, 1, 3.6)] },
    { side: 'S', f: 32.58, a: 32.25, b: 51.66, e0: -0.66, ops: [{ ...frosted(opens(win(34.67, 37.33, 1, 3.75))), far: true }] },
    { side: 'W', f: 51.66, a: 0.34, b: bay4[0], e1: 0, ops: [] },
    { side: 'W', f: 51.66, a: bay4[1], b: bay3[0], e0: 0, e1: 0, ops: [frosted(sash(15.1, 18.06, 1))] },
    { side: 'W', f: 51.66, a: bay3[1], b: 32.58, e0: 0, ops: [] },
    ...[[bay4, 51.66], [bay3, 51.66], [bay5, 32.83]].map(([[a, b], f], i, _, half = BAY_HALVES[i]) => ({ side: 'W', f, a, b, e0: 0, e1: 0, ...(!o.noDormers && { thick: BRICK + BAYS[i], skin: ownWalls(o.dormer, i) ?? 'clad', ...((o.dormer?.window ?? 'plain') !== 'plain' && { dressed: true }) }), ops: [opens(sash((a + b) / 2 - half, (a + b) / 2 + half, 2, BAY_SILLS[i]), [i === 1 ? 1 : 0])] })), // Bedroom 3's opens on the right, the other two on the left
  ];

  const steam = o.shortShower ? SHORT_STEAM : STEAM, toCloset = o.shortShower ? (7.33 + steam.y[0] - 2.66) / 2 : 7.67; // the closet's door is where it is drawn, or in the middle between the toilet room and the shorter shower

  // Doors are 2'-8" wide unless the plan says otherwise. The laundry and mechanical rooms have 3 ft doors.
  const int2 = [
    ['y', 16.92, 17.34, 0.91, 18.5, [door(11.41, 14.08, 'b', 1)]],
    ['x', 21.5, 21.91, 0.92, 14],
    ['x', 3.58, 4, 17.34, 19.17],
    ['y', 18.75, 19.17, 0.91, 4, [door(1.25, 3.25, 'a', 1)]],
    ['y', 24.25, 24.67, 0.91, 7.33, [door(4.08, 6.58, 'b', 1)]],
    ['x', 6.91, 7.33, 24.25, 27.67],
    ['y', 27.67, 28.09, 0.91, 17.91, [door(toCloset, toCloset + 2.66, 'a', -1)], [niche(16.85, 0)]],
    ['x', 17.5, 17.91, 17, 37.5, [door(29.09, 31.59, 'a', 1), door(33.91, 36.58, 'a', -1)]],
    ['x', 14.25, 14.67, 28.09, 37.5],
    ['y', 33.17, 33.58, 14.67, 17.5],
    ['y', 37.08, 37.5, rear2 + STUD, 14.67],
    ['y', 37.08, 37.5, 17.5, 32.25, [door(...BY_FRONT, 1)]],
    ['x', 24.83, 25.25, 37.5, 49.67],
    ['y', 49.67, 50.08, rear2 + STUD, 32.25, [door(12.41 - push, 15.08 - push, 'a', 1), door(21.67, 24.17, 'b', -1), door(...BY_FRONT, -1)]],
    ['x', bath2, bath2 + 0.41, 50.08, 55.08, [], [niche(53.2, 0)]],
    ['x', mech - 0.41, mech, 50.08, 55.08],
    ['x', 31.24, 31.66, 0.92, 13.25, [], [niche(8.02, 1)]],
    ['y', 10.42, 10.84, 31.66, 36.67],
    ['y', 12.83, 13.25, 31.24, 36.67, [pair(32.58, 35.58, 1)]],
    ['x', 36.67, 37.08, 0.92, 22.08, [door(1.25, 3.91, 'a', 1), door(14.83, 17.5, 'b', 1), door(18.54, 21.21, 'a', 1)]],
    ['x', 32.25, 32.66, 22.08, 32.0, [], [niche(23.1, 1)]],
    ['y', 22.08, 22.5, 32.25, 38.08],
    ['x', 37.67, 38.08, 22.08, 32.0, [door(28.58, 31.25, 'b', 1)]],
    ['y', 17.79, 18.2, 37.08, 40.08],
    ['x', 40.08, 40.5, 13.08, 19.5],
    ['y', 13.08, 13.5, 40.08, 51.08, [door(42.13, 44.79, 'b', 1)]],
    ['y', 19.08, 19.5, 40.08, 51.08, [door(48.08, 50.75, 'b', -1)]],
    ['x', 45.58, 46, 13.5, 19.08],
  ];
  // The wall across the corner of the master bedroom, with its door. It is laid out along x, then turned around `pin`.
  // `beside` is where the walls it joins are hidden behind it, as [x1, x2, y1, y2], and `boards` is how far its own baseboards reach on each face.
  const angled = { pin: [13.93, 21.7], degrees: 45, wall: ['x', 21.49, 21.91, 13.84, 18.55, [door(14.86, 17.52, 'a', -1)]], beside: [13.84, 17.25, 18.42, 21.91], boards: [[14.008, 18.364], [13.84, 18.55]] };

  // Its outer walls are concrete and follow the first floor, without the garage.
  const [ext0, int0] = basement(o, d, dz);

  // Sizes are width x depth as printed on the plans. Where the plans print none, they are measured from the linework.
  const rooms0 = [
    ['REC ROOM', 23, 13, `31'-1" x 39'-2"`], ['GAME AREA', 24 - d, 0.6 + dz, `14'-0" wide`], ['BEDROOM 5', 38.9, 12, `13'-1" x 16'-10"`], ['CLOSET', 38.9, 20, `13'-1" x 3'-8"`], ['BATH 5', 4, 35.8, `6'-2" x 8'-5"`],
    ['CLOSET', 9.8, 29, `4'-6" x 4'-6"`], ['STORAGE / FURNACE', 18, 46, `31'-1" x 10'-7"`],
  ];
  const rooms1 = [
    ['FAMILY ROOM', 8, 12.5, `${feet(16 + 2 / 12 - d)} x 21'-0"`], ['DINING', 24 - d, 1.4 + dz, `14'-0" wide`], ['KITCHEN', 34 - m, 11, `${feet(12 + 7 / 12)} x 20'-11"`],
    ['PANTRY / PREP', 47 - m / 2, 5, `${feet(15 + 5 / 12 + m)} x ${feet(BACK - 0.91)}`], longMud ? ['MUD ROOM', 47.1, 12.85, `${feet(55.08 - west)} x ${feet(LONG[0] - BACK - 0.41)}`] : ['MUD ROOM', 42.6 - m / 2, 14.5, `6'-6" x ${feet(21.84 - BACK - 0.41)}`],
    ['KIDS STUDY', 26, 25, `12'-0" x 9'-1"`], ['BATH', 26, 32.2, `12'-0" x ${split ? `5'-4"` : `5'-0"`}`], ['GUEST ROOM', 26, 45, `12'-0" x 12'-0"`], ...(split ? [['WIC', 29.8, 37, `4'-6" x 3'-8"`], ['W/D', 21.7, 36.6, `3'-4" x 3'-10"`]] : [['WIC / W/D', 25.4, 36.7, `12'-0" x 4'-0"`]]),
    ['LIBRARY', 6.6, 44.5, `12'-3" x 13'-0"`], ['FOYER', 16.6, 46.5, `6'-0" wide`],
    ['PWDR', 3.9, 35.6, `6'-1" x 6'-0"`], ['CLOSET', 10.6, 32.3, `6'-1" x 2'-3"`], ['GARAGE', 44, 31, `22'-6" x 23'-8"`],
  ];
  // The low roof in front of the garage, or of the deck above it. Its top stays below the windows, or meets the deck's curb.
  const over = { back: o.deck ? DECK.y[1] : DECK.y[0], edge: 48 }; over.pitch = (o.deck ? 1.26 : 3.72) / (over.edge - over.back);
  const rooms2 = [
    ['MASTER BEDROOM', 11.5, 8, `16'-0" x 20'-7"`], ['MASTER BATH', 21.6, 12.6, `10'-4" x 16'-7"`], ['MASTER WIC', 32.6, 7.8, `9'-0" x 13'-4"`], ['CLOSET', 30.6, 16.1, `5'-1" x 2'-10"`],
    ['LOFT', 26, 21.6, `19'-9" x 14'-4"`], ['BEDROOM 2', 44.5, 18.4, `12'-2" x ${feet(12.75 + push)}`], ['BATH 2', 52.6, 19.4 - push, `5'-0" x ${feet(bath2 - rear2 - STUD)}`], ['WIC', 52.2, 23.4 + (mech - 26.08 - push) / 2, `5'-0" x ${feet(mech - bath2 - 0.82)}`],
    ['LAUNDRY', 43.6, 29.6, `12'-2" x 7'-0"`], ['MECH', 51.4, 30.4, `5'-0" x ${feet(32.25 - mech)}`], ['BEDROOM 3', 26, 43.8, `12'-6" x 13'-0"`], ['BEDROOM 4', 7.6, 42.4, `12'-2" x 14'-0"`],
    ['BATH 3', 27.4, 35.6, `9'-6" x 5'-0"`], ['BATH 4', 5.2, 35, `9'-6" x 5'-0"`], ['CLOSET', 11.6, 34, `2'-0" x 5'-0"`], ['WIC', 16.3, 43, `5'-7" x 5'-1"`], ['WIC', 16.3, 48.5, `5'-7" x 5'-1"`],
    ...(o.deck ? [['DECK', 44.3, (DECK.y[0] + over.back) / 2 + 0.4, `22'-7" x ${feet(over.back - DECK.y[0] - 0.25)}`]] : []),
  ];

  // Living area as printed on the plans, plus a deeper dining room.
  const living = [1994 - dz * (31.09 - 17.08), 2001];
  const windows = [ext1, ext2].map((walls) => walls.flatMap((w) => w.ops).reduce((n, q) => n + (q.continued ? 0 : q.units ?? 0), 0)); // side-by-side windows count separately

  const under = 31.08 * 50.17 + 14.01 * (5 - dz) + 13.5 * 20.59 + 9.58 * 7.01, unfinished = 31.08 * 11.03, stairwell = 10.66 * 9.33; // the stairs are already in the first floor's total
  const cellar = { living: under - unfinished - stairwell, unfinished, windows: ext0.flatMap((w) => w.ops).reduce((n, q) => n + q.units, 0) };

  const glazed = (walls) => (o.frosting ? walls : unfrosted(walls));
  return { over, porch: o.flushPorch ? FLUSH : PORCHES, porch0: PORCHES, ext0: glazed(ext0), int0, rooms0, cellar, ext1: glazed(ext1), int1, ext2: glazed(ext2), int2, angled, bay3, bay4, bay5, dz, m, d, push, bath2, mech, steam, toCloset, sink, inset, guestBath, split, longMud, rearEgress: o.rearEgress, garage, rooms1, rooms2, living, windows };
}
