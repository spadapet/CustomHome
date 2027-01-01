import * as THREE from 'three';
import { FLOOR2, CEIL, GARAGE_FLOOR, STEAM, BACK, LONG, STUD, GUEST_SHOWER, PORCH_SEATS, officeMoved, powderTall } from './plan.js';
import { counterRow, underLight } from './counter.js';
import { drum } from './hall.js';
import { beside, cubbies, wrap } from './mudroom.js';
import { BROOM, broom, broomClip, dock, pantry, tools } from './pantry.js';
import { chandelier, diningLamps, islandLight, stairGlobes } from './chandeliers.js';
import { charging } from './cookware.js';
import { snowBlower, sportsBoard, washBoard } from './gear.js';
import { benchTools, bikeShelves, toolWall } from './tools.js';
import { pieces, essa, soapPump, FACING, PANEL, REACH } from './pieces.js';
import { steamShower, steamGenerator, layStone } from './steam.js';
import { patioFurniture } from './patio.js';

const { FRONT, RIGHT, REAR, LEFT } = FACING, HIGH = CEIL - 0.04; // top of cabinets that reach the ceiling
const WALK_IN = 16 / 12; // depth of the bedrooms' walk-in closet shelves

// Furniture for every room except the family room and the kitchen, which have their own files.
// Measurements are plan feet. A piece against a wall is placed by the middle of its back and the way it faces.
// 6 x 4 ft in a wood frame, with a tray for the chalk and an eraser, on the part of the rear wall that the desk leaves free in the owner's layout.
function blackboard(s) {
  const w = 3, z1 = 3.1, z2 = 7.1, f = 0.13; s.box('dark', -w + 0.05, w - 0.05, 0.005, 0.05, z1 + 0.05, z2 - 0.05); s.pic('chalk', -w + f, w - f, 0.055, z1 + f, z2 - f);
  for (const [u1, u2, a, b] of [[-w, w, z1, z1 + f], [-w, w, z2 - f, z2], [-w, -w + f, z1 + f, z2 - f], [w - f, w, z1 + f, z2 - f]]) s.box('walnut', u1, u2, 0.005, 0.09, a, b);
  s.box('walnut', -1.5, 1.5, 0.09, 0.32, z1, z1 + 0.04); s.box('walnut', -1.5, 1.5, 0.3, 0.32, z1 + 0.04, z1 + 0.08);
  for (const [u, m] of [[-1.2, 'pearl'], [-0.85, 'pearl'], [-0.5, 'lemon'], [-0.15, 'rust']]) s.beam(m, [u, 0.19, z1 + 0.06], [u + 0.24, 0.2, z1 + 0.06], 0.036); s.round('oak', 0.7, 1.15, 0.12, 0.28, z1 + 0.09, z1 + 0.15, 0.02); s.box('charcoal', 0.71, 1.14, 0.125, 0.275, z1 + 0.04, z1 + 0.09);
}

export function rooms(B, P, o) {
  first(B, pieces(B, 'furn', 0, o.hardware), P, o);
  second(B, pieces(B, 'furn2', FLOOR2, o.hardware), P, o);
  B.section('porch chairs', [P.porch], () => porch(B, pieces(B, 'furn', P.porch, o.hardware)));
  patioFurniture(B, P, o);
}

// Row of base cabinets under a stone top. Each part is [from, to, kind, count], and drawers can add `holds` as in `cabinets.js`. The top can reach past them, over an open space.
function baseRun(B, F, s, u1, u2, d, parts, sinks = [], open = false) {
  const top = 2.87, f = s.cab(d - 0.07), walk = B.opens; s.box('oakDark', Math.min(...parts.map((p) => p[0])), Math.max(...parts.map((p) => p[1])), 0.02, d - 0.3, 0, 0.36);
  for (const [a, b, kind, n = 1, more] of parts) {
    const w = (b - a) / n, sink = kind === 'sink', dish = kind === 'dishwasher', inside = open || walk; if (dish) s.box('oak', a, b, 0.02, d - 0.07, 0.34, inside ? 0.36 : top); else f.body(a, b, 0.34, !sink ? top : walk ? 2.36 : 1.8); if (sink && !walk) s.box('oak', a, b, d - 0.12, d - 0.07, 1.8, top);
    if (dish) {
      F.note('dishwasher', { name: 'Dishwasher', at: s.X((a + b) / 2, d), w: b - a, h: top });
      const low = 0.4, w = s.works(d - 0.08, open), face = () => { s.round('stainless', a + 0.02, b - 0.02, d - 0.08, d, low, top - 0.03, 0.02); s.beam('bar', [a + 0.2, d + 0.12, top - 0.32], [b - 0.2, d + 0.12, top - 0.32], 0.07); for (const e of [a + 0.3, b - 0.3]) s.beam('bar', [e, d - 0.02, top - 0.32], [e, d + 0.12, top - 0.32], 0.05); };
      if (!inside) face(); else { w.shell('steel', [a + 0.02, b - 0.02, low, top - 0.03], 1.8); w.drop(0.08, low, () => { face(); s.box('steel', a + 0.08, b - 0.08, d - 0.12, d - 0.079, low + 0.05, top - 0.08); s.box('charcoal', a + 0.7, a + 1, d - 0.13, d - 0.119, 1.4, 1.8); }); for (const z of [0.55, 1.65]) w.dishes(a + 0.12, b - 0.12, -1.65, -0.1, z, z > 1 ? 4 : 6); }
    } else for (let i = 0; i < n; i++) { const p = a + i * w; f.gap(p + 0.01, p + w - 0.01, 0.36, top); if (kind === 'drawers') f.drawers(p, p + w, [0.36, 1.25, 2.1, top], 1, more); else f.doors(p, p + w, 0.36, top, 2.42, 2, sink ? 2.36 : undefined); }
  }
  F.stoneTop(s, u1, u2, 0.02, d + 0.05, top, sinks); F.note('counter', { name: 'Counter', at: s.X((u1 + u2) / 2, d), long: u2 - u1, deep: d + 0.05, top: top + 0.13 }); for (const [u, , w] of sinks) F.note('sink', { name: 'Sink bowl', at: s.X(u, d), w });
}
// One row of 42" doors with a rail at the ceiling. They start at `UPPER`.
const UPPER = HIGH - 0.1 - 3.5;
function wallCabinets(s, u1, u2, n, d = 1.12) {
  const f = s.cab(d - 0.07, { fill: 'linens' }), w = (u2 - u1) / n, z1 = UPPER, z2 = HIGH - 0.1; f.body(u1, u2, z1, HIGH); f.gap(u1 + 0.01, u2 - 0.01, z1, z2); s.box('oak', u1, u2, d - 0.07, d + 0.005, z2, HIGH);
  for (let i = 0; i < n; i++) f.doors(u1 + i * w, u1 + (i + 1) * w, z1, z2, z1 + 0.5);
}
// Laundry hamper on wheels, 17" wide, 18" deep and 29" tall: a canvas bag in a metal frame.
function hamper(s) {
  const w = 0.68, a = 0.3, b = 1.8, z1 = 0.24, z2 = 2.4, x = w - 0.03, [p, q] = [a + 0.03, b - 0.03];
  for (const u of [-x, x]) for (const v of [p, q]) { s.ball('dark', u, v, 0.09, 0.085); s.beam('bronze', [u, v, 0.14], [u, v, z2], 0.05); }
  for (const z of [z1, z2]) { for (const v of [p, q]) s.beam('bronze', [-w, v, z], [w, v, z], 0.05); for (const u of [-x, x]) s.beam('bronze', [u, p, z], [u, q, z], 0.05); }
  const [i, e, g] = [w - 0.06, a + 0.06, b - 0.06]; s.box('linen', -i, i, e, g, z1 + 0.02, z1 + 0.06); for (const u of [-i, i - 0.03]) s.box('linen', u, u + 0.03, e, g, z1, z2 - 0.02); for (const v of [e, g - 0.03]) s.box('linen', -i, i, v, v + 0.03, z1, z2 - 0.02);
  for (const u of [-0.24, 0.24]) s.beam('leather', [u, b - 0.05, z2 - 0.42], [u, b + 0.03, z2 - 0.5], 0.06); s.beam('leather', [-0.27, b + 0.03, z2 - 0.5], [0.27, b + 0.03, z2 - 0.5], 0.06);
}
// Two rows of doors, a 36" cabinet under a 15" one, with a rail at the ceiling like the main kitchen's.
function ceilingCabinets(s, u1, u2, z1, n, d = 1.12) {
  const f = s.cab(d - 0.07), w = (u2 - u1) / n, mid = z1 + 3, end = HIGH - 0.1; f.body(u1, u2, z1, HIGH); f.gap(u1 + 0.01, u2 - 0.01, z1, end); s.box('oak', u1, u2, d - 0.07, d + 0.005, end, HIGH);
  for (let i = 0; i < n; i++) { const a = u1 + i * w; f.doors(a, a + w, z1, mid, z1 + 0.5); f.doors(a, a + w, mid, end, mid + 0.38); }
}

function first(B, F, P, o) {
  const { spot } = F, { m, d, dz } = P;

  B.section('dining room', [dz], () => {
    const ty = dz - 1.5, tx = 24.085, s = spot(tx, 1.38 + ty), chairs = [[-1.3, -1.67, FRONT], [1.3, -1.67, FRONT], [-1.3, 1.67, REAR], [1.3, 1.67, REAR], [-3, 0, RIGHT], [3, 0, LEFT]];
    B.item('table', () => B.slim(() => {
      s.round('mantel', -3, 3, -1.67, 1.67, 2.34, 2.5, 0.05); s.round('mantel', -2.75, 2.75, -1.4, 1.4, 2.24, 2.36, 0.03);
      for (const u of [-1.75, 1.75]) { s.round('mantel', u - 0.17, u + 0.17, -1.15, 1.15, 0, 0.2, 0.04); s.round('mantel', u - 0.15, u + 0.15, -1.1, 1.1, 2.08, 2.26, 0.04); for (const k of [-1, 1]) s.beam('mantel', [u, k * 0.95, 0.12], [u, k * 0.3, 2.16], 0.22); }
      s.beam('mantel', [-1.75, 0, 0.62], [1.75, 0, 0.62], 0.2);
    }));
    for (const [u, v, turn] of chairs) F.chair(tx + u, 1.38 + ty + v, turn); // half of each seat is under the table
  }, -d);
  B.section('dining light', [dz, o.chandelier], () => chandelier(spot(24.085, dz - 0.12), o.chandelier), -d);
  B.section('island light', [m], () => islandLight(spot(30.09 - m, 11.19, RIGHT)));
  B.section('dining wall lamps', [o.diningLamps, ...P.ext1.slice(2, 5)], () => o.diningLamps && diningLamps(B, F, P.ext1.slice(2, 5)));

  B.section('dining room shades', P.ext1.slice(2, 5), () => {
    const [, , left, rear, right] = P.ext1, [a, b] = [left.ops[0], right.ops[0]], w = rear.ops[0], unit = (w.b - w.a) / w.units, wall = rear.f + 0.58;
    for (const [q, x] of [[a, left.f + 0.3], [b, right.f - 0.3]]) F.wovenShade('y', x, q.a + 0.05, q.b - 0.05, q.h);
    for (let i = 0; i < w.units; i++) F.wovenShade('x', wall - 0.28, w.a + i * unit + (i ? 0.135 : 0.05), w.a + (i + 1) * unit - (i < w.units - 1 ? 0.135 : 0.05), w.h);
  });

  B.section('prep kitchen', [m, o.hardware, o.appliances], () => {
    const L = 39.69 - m, R = 55.06, s = spot(0, 0.93), low = 3 + 20 / 12; // `u` is the plan's x, and the wall cabinets start 20" above the counter
    baseRun(B, F, s, L, R, 2.05, [[L, L + 2.1, 'drawers', 1, { holds: [, , charging] }], [L + 2.1, 45.9, 'doors', 2], [45.9, 49.1, 'sink'], [49.1, 51.1, 'dishwasher'], [51.1, 53.1, 'drawers'], [53.1, R, 'doors']], [[47.5, 1.12, 2.4, 1.35]], o.appliances);
    essa(s, 47.5, 0.28, 3.0); B.use({ kind: 'sink', at: s.X(47.5, 1.052), z: 3.73, low: 2.49, out: [0, 1] }); soapPump(s, 46.68, 0.28, 3.0); F.waterDispenser(s, 48.36, 0.28, 3.0); s.name('waterTap', 48.14, 48.58, 0.16, 0.64, 3, 3.76); s.name('dishwasher', 49.1, 51.1, 0, o.appliances ? 4.5 : 2.16, 0.35, 2.87);
    for (const [a, b, z] of [[L, 43.95, low], [43.95, 51.04, 3.2], [51.04, R, low]]) s.box('wallTile', a, b, 0, 0.03, 3.0, z);
    ceilingCabinets(s, L, 43.85, low, 2); ceilingCabinets(s, 51.15, R, low, 2);
    counterRow(s, L, R, 3); underLight(F, s, L, 43.85, low, 3, L, 46); underLight(F, s, 51.15, R, low, 3, 49, R);
  });

  const long = P.longMud, shelves = long ? -42.84 : m - 39.69, hung = spot(-tools(shelves)[2], BACK - 0.04, REAR); // the kitchen end of the pantry shelves, and the broom's place there
  B.section('pantry', [m, long], () => { pantry(F, spot(0, BACK, REAR), -55.06, shelves, !long); broomClip(hung); });
  B.section('broom', [m, long], () => { broom(hung); B.use({ kind: 'broom', at: hung.X(0, 0.2), z: BROOM, out: [0, -1] }); });

  B.section('mud room', [m, long], () => {
    if (long) { const y = BACK + 0.43; cubbies(spot(0, y, FRONT), (u, v, k) => spot(u, y + v, k > 0 ? RIGHT : LEFT), F, 43.1, true); beside(F, 50.24, 55.06, y, WALK_IN); return; }
    cubbies(spot(45.64, 0, LEFT), (u, v, k) => spot(45.64 - v, u, k > 0 ? FRONT : REAR), F);
    wrap(F, 39.67 - m, 45.66, BACK + 0.41, WALK_IN);
  });

  B.section('kids study', [m], () => {
    for (const [x, kid, k] of [[24.85, 'rust', 1], [28.95, 'moss', -1]]) { F.desk(x, 28.84, REAR, 3.94, 2.1, { m: 'board', leg: 'casing', drawers: k }); F.deskChair(x, 26.05, FRONT, kid); }
    F.bookcase(32, 23.9, LEFT, { w: 2.5, d: 1, h: 6, rows: 5, m: 'board', back: 'casing', seed: 4 });
    const r = spot(26.6 - m / 2, 23.75); B.item('beanbag', () => B.slim(() => r.lathe('leather', 1.0, -0.3, 0.05, [[0.001, 0], [0.7, 0], [0.86, 0.3], [0.8, 0.75], [0.5, 0.95], [0.001, 0.98]], 24)));
    F.bookcase(29.81 - m, 21.0, LEFT, { w: 2.3, d: 1.05, h: 2.6, rows: 2, m: 'board', back: 'casing', seed: 8 });
  });

  B.section('guest room', [o.appliances, P.split], () => {
    const bath = P.guestBath; F.shower(20, 23, 29.25, bath, { glass: [['S', 31, bath, GUEST_SHOWER.door]], tiled: ['N', 'E', 'W', ['S', 29.25, 31]], head: [21.5, bath, REAR], seat: [20, 23, 29.25, 30.25], controls: [20, 29.8, RIGHT], bottles: [20, 32, RIGHT] }); // the bench goes all the way across the rear end, behind the tiled part of the right side, and the handle, hand shower and bottles are on the left wall
    F.washTower(20 + 4 / 12, P.split ? 36.745 : 36.7, RIGHT, { open: o.appliances, name: 'washTower' }); // 4" behind it for the hoses and the dryer's duct, as LG asks
    // The closet's shelves are on its right and front walls, clear of both doors, or on the left and rear walls of the separate one.
    if (P.split) { F.closet(30.865, 34.83, FRONT, [[2, 'combo']], { d: WALK_IN, seed: 21 }); F.closetCorner(27.5, 34.83, RIGHT, FRONT, [3.82, 2.24], { d: WALK_IN, kind: 'dresses', seed: 22, end: true }); }
    else { F.closetCorner(32, 38.67, LEFT, REAR, [2.5, 2.65], { d: WALK_IN, kind: 'dresses', seed: 22 }); F.closet(32, 35.42, LEFT, [[1.5 - 2 * PANEL, 'long']], { d: WALK_IN, seed: 23 }); F.closet(28.225, 38.67, REAR, [[2, 'combo']], { d: WALK_IN, seed: 21 }); }
    F.bed(32, 46.1, LEFT, { w: 5, l: 6.65, cover: 'cream' }); for (const y of [42.65, 49.55]) F.nightstand(32, y, LEFT);
    F.mediaConsole(20, 46.2, RIGHT, 4.2, 50); F.swivel(23, 49.7, 0, -0.55);
  });

  B.section('guest bath', [o.hardware, P.guestBath], () => {
    F.vanity(26, 29.25, FRONT, 5.12, 1.85, [['drawers', 18], ['sink', 24], ['drawers', 18]], { wall: -1 }); F.toilet(30.4, 29.25, FRONT); F.towelHook(spot(27.7, P.guestBath, REAR), 0, 5); F.paperHolder(spot(32, 31.5, LEFT), 0);
  });

  B.section('stair light 0', [], () => F.sconce(spot(0.92, 26.52, RIGHT), 0, 0.3)); // 5'-9" over the landing on the way down, which is as high as the first floor
  // Rooms with a door that people live in, on every floor, have one light in the middle of the ceiling, as the owner asked. The halls have no wall lights: he had them removed.
  B.section('ceiling lights', [], () => { for (const [x, y] of [[7.1, 44.65], [26, 44.95], [26, 24.35]]) drum(spot(x, y), 'bigDrum'); });

  const moved = officeMoved(o), desk = moved ? 5.26 : 7.95; // in the owner's layout the back desk stands 30" farther right, up to the wall with the doors, so it makes room for the one that opens along the rear wall
  B.section('library', [moved], () => { // two desks on different walls, so nobody sits side by side
    F.standingDesk(desk, 38.09, FRONT); F.deskChair(desk, 41.3, REAR);
    F.standingDesk(0.99, 47.91, RIGHT, 3); F.deskChair(4.2, 47.91, LEFT); F.sofa(0.99, 42.33, RIGHT, { w: 5, d: 2.8, n: 2, m: 'cream' }); // front wall, desk, couch, with no gaps
    B.item('elliptical', () => elliptical(spot(10.3, 49.95, LEFT))); B.item('blackboard', () => blackboard(spot(4.4, 38.09, FRONT)));
  });

  const outward = !moved && o.officeDoor?.startsWith('swingOut'); // the office doors would hit the hall's light, which is then centered between them, 4" clear of both
  B.section('foyer', [o.hardware, outward, powderTall(o)], () => {
    drum(spot(16.58, outward ? 44.58 : 46.55));
    F.toilet(2.7, 31.66, FRONT); F.gavino(5.48, 31.66, FRONT); F.towelRing(spot(3.6, 37.67, REAR), 0, 4.5, 'linen'); powderTall(o) ? F.paperStand(spot(1.1, 34, RIGHT), 0) : F.paperHolder(spot(0.92, 34, RIGHT), 0); // the tall window takes its place on the wall
    F.closet(10.46, 31.66, FRONT, [[2.84, 'long'], [2.84, 'long']], { d: 1.6, seed: 31, set: ['charcoal', 'denim', 'rust', 'couch', 'moss', 'leather'] });
  });

  B.section('garage', [long], () => garage(F, spot, long)); B.section('tool wall', [], () => { const s = spot(32.58, 34.62, RIGHT, GARAGE_FLOOR); toolWall(s); sportsBoard(s, -4.55); washBoard(s, -8.35); }); B.section('bike shelves', [long], () => bikeShelves(...(long ? [46.3, 47.8] : [52.5, 51]).map((x) => spot(x, long ? LONG[1] : BACK + STUD, FRONT, GARAGE_FLOOR))));
}

function elliptical(s) { // 5'-5" x 1'-10"; the rider faces away from the wall behind `s`
  for (const v of [-2.5, 2.3]) s.round('dark', -0.85, 0.85, v - 0.12, v + 0.12, 0, 0.2, 0.06); s.beam('charcoal', [0, -2.5, 0.22], [0, 2.3, 0.22], 0.26, 0.2);
  s.put('charcoal', new THREE.CylinderGeometry(0.88, 0.88, 0.5, 32).rotateZ(Math.PI / 2), 0, 1.6, 1.15); s.put('bar', new THREE.CylinderGeometry(0.56, 0.56, 0.53, 32).rotateZ(Math.PI / 2), 0, 1.6, 1.15);
  s.beam('charcoal', [0, 1.75, 1.6], [0, 1.0, 4.7], 0.24); s.put('matteBlack', new THREE.BoxGeometry(1.25, 0.85, 0.12).rotateX(0.35), 0, 0.98, 4.95, false); s.put('screen', new THREE.BoxGeometry(1.08, 0.66, 0.02).rotateX(0.35), 0, 0.912, 4.975, false);
  for (const [u, k] of [[-0.58, 1], [0.58, -1]]) {
    s.beam('bar', [u * 0.6, -2.3, 0.4], [u * 0.6, 0.2, 0.55 + k * 0.2], 0.12); s.beam('bar', [u * 0.7, 0.2, 0.55 + k * 0.2], [u * 0.65, 1.5, 1.15 + k * 0.45], 0.12); s.round('dark', u * 0.65 - 0.24, u * 0.65 + 0.24, -0.9 + k * 0.35, 0.3 + k * 0.35, 0.66 + k * 0.1, 0.78 + k * 0.1, 0.05);
    s.beam('bar', [u * 1.1, 1.1, 0.9], [u * 1.2, 1.0 - k * 0.1, 3.4], 0.1); s.beam('dark', [u * 1.2, 1.0 - k * 0.1, 3.35], [u * 1.3, 0.55 - k * 0.35, 5.2], 0.13);
  }
}

function garage(F, spot, long) {
  const g = GARAGE_FLOOR;
  { // workbench with a pegboard, in the middle of the wall in front of the car. Only the shop vac stands along this wall, in the corner, so there is room to work.
    const s = spot((32.58 + (long ? 39.33 : 46.25)) / 2, 22.42, FRONT, g); s.round('board', -3, 3, 0.02, 2, 2.95, 3.15, 0.03); for (const u of [-2.85, -0.6, 2.85]) for (const v of [0.2, 1.82]) s.box('metal', u - 0.08, u + 0.08, v - 0.08, v + 0.08, 0, 2.95); s.box('board', -2.9, -0.6, 0.1, 1.9, 0.6, 0.7);
    s.round('rust', -0.45, 2.7, 0.15, 1.85, 0.35, 2.85, 0.04); for (const [a, b] of [[0.45, 1.2], [1.28, 1.95], [2.03, 2.4], [2.48, 2.78]]) { s.box('dark', -0.38, 2.63, 1.84, 1.856, a - 0.02, b + 0.02); s.round('rust', -0.36, 2.61, 1.84, 1.89, a, b, 0.01); s.beam('bar', [-0.1, 1.93, b - 0.07], [2.35, 1.93, b - 0.07], 0.05); }
    s.box('pegboard', -2.9, 2.9, 0.01, 0.06, 3.7, 6.5); benchTools(s);
  }
  // The mower and the snow blower stand one behind the other in the back corner, in front of the door for groceries. The mower faces the wall, so that door opens over its deck and just clears its handle.
  // In front of the long mud room, everything stands along its wall: the bikes beside the steps, then the snow blower and the mower.
  mower(long ? spot(52.6, 16.75, REAR, g) : spot(48.1, 11.15, REAR, g)); shopVac(long ? spot(40.3, 21.5, FRONT, g) : spot(33.5, 23.25, FRONT, g)); yardTools(long ? spot(39.33, 19.1, RIGHT, g) : spot(46.25, 16.2, RIGHT, g)); leafBlower(spot(55.08, 16.65, LEFT, g));
  // Two adult and three teenager bikes on the floor. They alternate directions, so the handlebars clear.
  [[1, 'charcoal'], [0.9, 'car'], [1, 'rust'], [0.9, 'moss'], [0.9, 'truck']].forEach(([k, c], i) => bike(spot((long ? 48.1 : 54.2) - i, long ? 18.2 : 12.17, i % 2 ? FRONT : REAR, g), k, c));
  snowBlower(long ? spot(50.1, 17.5, REAR, g) : spot(48.1, 15.1, REAR, g));
}

// Points are [across, along, up from the tires], for a bike 5'-9" long.
function bike(s, k, c) {
  const at = ([l, a, h]) => [l * k, a * k, h * k], beam = (m, p, q, t) => s.beam(m, at(p), at(q), t);
  const R = 1.12, a = [0, -1.75, R], b = [0, 1.75, R], seat = [0, -0.65, 2.55], head = [0, 1.25, 2.6], crank = [0, -0.2, 0.95];
  for (const w of [a, b]) {
    const [u, v, z] = at(w), ring = (m, r, t, n) => s.put(m, new THREE.TorusGeometry(r, t, n, 28).rotateY(Math.PI / 2), u, v, z); ring('dark', R * k - 0.07, 0.07, 6); ring('bar', R * k - 0.17, 0.03, 4);
    for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 8, e = R * k - 0.16; s.wire('bar', [u, v - Math.cos(t) * e, z - Math.sin(t) * e], [u, v + Math.cos(t) * e, z + Math.sin(t) * e], 0.014); }
  }
  for (const [p, q] of [[seat, head], [seat, crank], [crank, head], [crank, a], [seat, a], [head, b]]) beam(c, p, q, 0.1 * k);
  beam('bar', head, [0, 1.12, 3.05], 0.07); beam('bar', [-0.75, 1.05, 3.1], [0.75, 1.05, 3.1], 0.07); for (const e of [-0.68, 0.68]) beam('leather', [e - 0.14, 1.03, 3.1], [e + 0.14, 1.03, 3.1], 0.11);
  beam('bar', seat, [0, -0.72, 2.85], 0.07); const p = at([-0.2, -1.15, 2.83]), q = at([0.2, -0.3, 3]); s.round('leather', p[0], q[0], p[1], q[1], p[2], q[2], 0.07);
  const [, v, z] = at(crank); s.put('bar', new THREE.CylinderGeometry(0.28 * k, 0.28 * k, 0.05, 20).rotateZ(Math.PI / 2), 0.09, v, z);
  beam('metal', crank, [-0.42 / k, -0.35, 0], 0.05);
}

// Cordless leaf blower on a hook, nozzle down.
function leafBlower(s) {
  s.box('board', -0.35, 0.35, 0.01, 0.09, 5.6, 5.9); s.beam('metal', [0, 0.08, 5.75], [0, 0.42, 5.75], 0.05); s.beam('metal', [0, 0.42, 5.73], [0, 0.42, 5.86], 0.05);
  for (const [p, q] of [[[0, 0.62, 5.05], [0, 0.6, 5.62]], [[0, 0.6, 5.62], [0, 0.3, 5.66]], [[0, 0.3, 5.66], [0, 0.26, 5.05]]]) s.beam('dark', p, q, 0.12);
  s.round('moss', -0.3, 0.3, 0.12, 0.76, 4.5, 5.15, 0.14); s.round('dark', -0.2, 0.2, 0.62, 0.9, 4.6, 5.05, 0.05); s.put('dark', new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20).rotateZ(Math.PI / 2), 0.3, 0.42, 4.82);
  s.lathe('dark', 0, 0.42, 2.75, [[0.001, 0], [0.11, 0], [0.13, 0.1], [0.15, 1.0], [0.2, 1.75], [0.001, 1.75]], 20); s.round('dark', -0.2, 0.2, 0.33, 0.51, 2.6, 2.9, 0.05);
}

// Push mower with its handle folded up. `v` runs from the back of the deck to the front.
function mower(s) {
  s.round('truck', -0.85, 0.85, -1.15, 1.35, 0.34, 0.8, 0.12); s.round('truck', -0.6, 0.6, -0.75, 1.0, 0.76, 0.92, 0.06); s.round('dark', -0.62, 0.62, -1.62, -1.1, 0.42, 1.25, 0.1);
  s.rod('dark', 0, 0.15, 0.9, 1.25, 0.46, 20); s.rod('steel', 0, 0.15, 1.24, 1.33, 0.4, 20); s.round('dark', -0.17, 0.17, 0.62, 0.95, 0.9, 1.2, 0.04); s.rod('bar', 0.38, -0.42, 0.9, 1.12, 0.09, 10);
  for (const u of [-0.94, 0.94]) for (const [v, r] of [[-0.95, 0.42], [1.05, 0.33]]) { s.put('dark', new THREE.CylinderGeometry(r, r, 0.18, 20).rotateZ(Math.PI / 2), u, v, r); s.put('steel', new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.2, 16).rotateZ(Math.PI / 2), u, v, r); }
  const low = -1.0, top = [-1.45, 3.7]; for (const u of [-0.72, 0.72]) s.beam('metal', [u, low, 0.7], [u, ...top], 0.08); s.beam('dark', [-0.76, ...top], [0.76, ...top], 0.12); s.beam('metal', [-0.72, -1.27, 2.35], [0.72, -1.27, 2.35], 0.06);
}

function shopVac(s) {
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; s.beam('dark', [0, 0, 0.27], [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.27], 0.13); s.ball('dark', Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.12, 0.12); }
  s.lathe('steel', 0, 0, 0.26, [[0.001, 0], [0.56, 0], [0.64, 0.12], [0.66, 1.2], [0.001, 1.2]], 28); s.lathe('dark', 0, 0, 1.46, [[0.7, 0], [0.7, 0.14], [0.58, 0.34], [0.001, 0.34]], 28); s.lathe('truck', 0, 0, 1.8, [[0.5, 0], [0.46, 0.32], [0.3, 0.42], [0.001, 0.42]], 24);
  s.beam('dark', [-0.26, 0, 2.4], [0.26, 0, 2.4], 0.1); for (const u of [-0.24, 0.24]) s.beam('dark', [u, 0, 2.15], [u, 0, 2.42], 0.09);
  const hose = new THREE.CatmullRomCurve3([[0, 1.15, 0.62], [0.1, 1.25, 1.0], [0.62, 0.8, 1.05], [0.95, 0.35, 0.55], [0.72, 0.12, -0.1], [0.92, 0.6, -0.5], [0.8, 1.7, -0.62], [0.5, 2.05, -0.35]].map((p) => new THREE.Vector3(...p))); s.put('dark', new THREE.TubeGeometry(hose, 48, 0.075, 8), 0, 0, 0);
}

// Leaf rake, garden rake and snow shovel on a rail, heads up.
function yardTools(s) {
  s.box('board', -1.75, 1.75, 0.01, 0.09, 5.55, 5.95); const pole = (u, m, z1) => { s.rod(m, u, 0.25, z1, 6.1, 0.05, 10); for (const e of [-0.09, 0.09]) s.beam('metal', [u + e, 0.08, 5.72], [u + e, 0.34, 5.72], 0.035); };
  pole(-1.15, 'board', 1.5); for (let i = -6; i <= 6; i++) { const u = -1.15 + i * 0.115, z = 7.45 - Math.abs(i) * 0.035; s.beam('moss', [-1.15 + i * 0.02, 0.25, 6.05], [u, 0.25, z], 0.035); s.beam('moss', [u, 0.25, z], [u, 0.42, z + 0.05], 0.035); } s.beam('moss', [-1.6, 0.25, 6.8], [-0.7, 0.25, 6.8], 0.06);
  pole(0.02, 'walnut', 1.5); s.beam('metal', [0.02, 0.25, 6.05], [0.02, 0.25, 6.62], 0.06); s.beam('metal', [-0.58, 0.25, 6.62], [0.62, 0.25, 6.62], 0.09); for (let i = 0; i < 12; i++) s.beam('metal', [-0.55 + i * 0.104, 0.25, 6.62], [-0.55 + i * 0.104, 0.5, 6.58], 0.035);
  pole(1.15, 'board', 1.75); s.beam('dark', [0.95, 0.25, 1.62], [1.35, 0.25, 1.62], 0.1); for (const u of [0.95, 1.35]) s.beam('dark', [u, 0.25, 1.62], [1.15, 0.25, 1.95], 0.06);
  for (let i = 0; i < 6; i++) { const t = (i - 2.5) / 2.5, u = 1.15 + (i - 2.5) * 0.25, v = 0.14 + 0.12 * t * t; s.box('car', u - 0.13, u + 0.13, v, v + 0.05, 6.0, 7.35); } s.beam('metal', [0.4, 0.2, 7.36], [1.9, 0.2, 7.36], 0.05);
}

function second(B, F, P, o) {
  const { spot } = F, up = FLOOR2;

  const moved = P.toCloset - 7.67; // how far the option moves the door between the master bath and its closet. The shelves on both sides of it follow
  B.section('master bedroom', [moved], () => {
    F.bed(0.92, 8.87, RIGHT, { w: 5, l: 6.67, cover: 'cream' }); for (const y of [5.07, 12.67]) F.nightstand(0.92, y, RIGHT, { w: 1.8 });
    F.television(spot(16.92, 8.4, LEFT), 55);
    F.sofa(5.2, 21.5, REAR, { w: 6.6, d: 2.8, n: 2, m: 'couch' }); sideTable(F, spot(9.6, 20.6));

    F.closet(32.49, 0.91, FRONT, [[2, 'baskets'], [2, 'baskets']], { d: WALK_IN, h: 3.62, seed: 52 }); { const s = spot(32.49, 0.91); for (const e of [-2.1875, 2.0625]) s.box('built', e, e + PANEL, 0.005, WALK_IN, 3.62, CEIL - 0.02); } // baskets under the window, between the two corners
    F.closetCorner(28.09, 0.91, RIGHT, FRONT, [3.785, 2.2125], { d: WALK_IN, seed: 51 }); F.closetCorner(37.08, 0.91, LEFT, FRONT, [3.2, 2.4025], { d: WALK_IN, seed: 53 }); F.closetCorner(37.08, 14.25, REAR, LEFT, [3.1, 2.9], { d: WALK_IN, seed: 58 });
    F.closetCorner(28.09, 14.25, RIGHT, REAR, [3.52 - moved, 3], { d: WALK_IN, seed: 59, end: true }); // up to the trim of the bath door
    F.closet(37.08, 7.73, LEFT, [[2.2467, 'shelves'], [2.2467, 'dresses'], [2.2467, 'shoes']], { d: WALK_IN, seed: 54 }); F.closet(32.535, 14.25, REAR, [[2.64, 'long']], { d: WALK_IN, seed: 55 }); F.closet(28.09, 5.92 + moved / 2, RIGHT, [[2.2 + moved, 'shelves']], { d: WALK_IN, seed: 56 });
    steamGenerator(F); F.closet(32.38, 14.68, FRONT, [[1.3, 'empty']], { d: 1.4, seed: 57 });
  });

  // Each bedroom has one light in the middle of its ceiling, and so has the laundry, clear of the doors of its wall cabinets. The loft has canned lights.
  B.section('ceiling lights 2', [P.push], () => { const top = CEIL - 0.37; drum(spot(8.9, 11.2), 'wideDrum', top, 4 / 3); for (const [x, y] of [[43.55, (36.94 - P.push) / 2], [25.75, 44.6], [7, 44.1], [43.6, 29.35]]) drum(spot(x, y), 'bigDrum', top); });

  B.section('stair globes', [], () => stairGlobes(spot(3.9, 26.52), CEIL - 0.37)); // in the middle of the window
  B.section('stair light', [o.stairWindow], () => F.sconce(spot(0.92, o.stairWindow ? 22.65 : 26.52, RIGHT), 0, 0.9)); // 5'-9" over the landing, between the flights and under the window, or beside the lower one

  B.section('loft', [], () => {
    F.mediaConsole(24.6, 17.92, FRONT, 6.1, 75); F.sofa(24.6, 28.6, REAR, { w: 6, d: 3.1, n: 2 }); for (const x of [20.75, 28.45]) sideTable(F, spot(x, 27.3)); coffeeTable(F, spot(24.6, 22.85)); F.swivel(20.3, 23.5, up, -0.25); F.swivel(28.9, 23.5, up, -2.9);
    F.bookcase(37.08, 23.9, LEFT, { w: 4.2, h: 2.8, rows: 2, cols: 2, seed: 12 });
  });

  const loveSeat = { w: 4.4, d: 2.75, n: 2, m: 'boucle' }; // one in each kids' bedroom
  const { push, bath2 } = P, rear = 12.07 - push, gain = 20.92 - bath2, more = P.mech - 26.08; // bedroom 2's rear wall, and how much its closet gains from the bath's side and from the mechanical room
  B.section('bedroom 2', [push, more], () => {
    F.bed(37.5, 23.1, RIGHT, { w: 3.17, cover: 'cream', head: 'mantel' }); F.nightstand(37.5, 20.45, RIGHT); F.wovenShade('x', rear - 0.28, 45.54, 48.78, up + 8);
    F.desk(41, rear, FRONT, 3.67, 1.8); F.deskChair(41, rear + 2.53, REAR, 'couch'); F.sofa(45.6, rear, FRONT, loveSeat); // clear of the bath door
    F.closet(55.08, 22.37 + (more - gain) / 2, LEFT, more ? [[more + gain - 0.375, 'dresses'], [2, 'folded']] : [[1.75 + gain, 'dresses']], { d: WALK_IN, seed: 61, reach: REACH }); F.closetCorner(55.08, 25.67 + more, REAR, LEFT, [2.74, 2.3], { d: WALK_IN, seed: 63 }); F.closet(51.215, 25.67 + more, REAR, [[2, 'folded']], { d: WALK_IN, seed: 62, reach: REACH });
  });

  B.section('master bath and bath 2', [o.hardware, push, P.steam], () => {
    F.vanity(17.34, 7.56, RIGHT, 7.1, 1.83, [['drawers', 12], ['sink', 24], ['drawers', 12], ['sink', 24], ['drawers', 12]], { mirrorTop: 7 }); F.closet(17.34, 2.23, RIGHT, [[2.39, 'linens']], { d: 0.95, seed: 78 }); F.toilet(26.2, 0.91, FRONT); F.paperHolder(spot(27.67, 3.2, LEFT), 0); F.mirror(spot(25.96, 7.33, FRONT), 0, 2.2, 0.92, 7.42); // full length, on the toilet room's wall, 3" over the baseboard
    steamShower(B, F, P.steam); tub(B, F, spot(0, STEAM.y[1], REAR), -STEAM.x[0], -17.34);
    F.gavino(55.08, 13.6 - push, LEFT); F.toilet(55.08, 16.5 - push, LEFT); F.shower(50.08, 55.08, bath2 - 3, bath2, { glass: ['E'], tiled: ['N', 'S', 'W'], head: [55.08, bath2 - 1.5, LEFT], bottles: [53.2, bath2, REAR] }); F.towelHook(spot(50.08, 16.4 - push, RIGHT), 0, 5); F.paperHolder(spot(53.75, 15.05 - push, FRONT), 0); // on the vanity's side, like in Baths 3 and 4, because the shower's glass is on the other side
  });

  // The counter and machines stand along the rear wall. `r` turns a span of the house into one along that wall.
  B.section('laundry', [o.hardware, o.appliances], () => {
    const [x1, x2] = [37.5, 49.67], wall = 25.25, s = spot(x1, wall, FRONT), u = (x) => x - x1, r = (p, q) => [u(p), u(q)], a = x1 + 2.83, m = a + 1.25, c = m + 3, sink = u(a - 1.375); // a 33" and a 15" cabinet from the left wall, then an open 36" up to the machines
    baseRun(B, F, s, ...r(x1, c), 2.05, [[...r(a - 2.75, a), 'sink'], [...r(a, m), 'drawers']], [[sink, 1.12, 1.9, 1.3]]); F.faucet(s, sink, 0.28, 3, 1.05, 0.68);
    for (const [x, name] of [[c + 1.36, 'washer'], [c + 3.73, 'dryer']]) F.washer(x, wall + 0.17, FRONT, { open: o.appliances, name, dryer: name === 'dryer' });
    s.box('quartz', ...r(c, c + 0.11), 0.03, 2.56, 0.02, 3.44); s.box('quartz', ...r(x2 - 0.05, x2 - 0.01), 0.03, 2.5, 3.24, 3.44); F.stoneTop(s, ...r(c - 0.04, x2 - 0.01), 0.02, 2.62, 3.44); F.note('counter', { name: 'Folding counter', at: s.X(u(c + 2.5), 2), long: x2 - c, deep: 2.62, top: 3.57 }); // folding counter over both, on an end panel and a wall strip
    wallCabinets(s, ...r(x1 + 0.085, x2 - 0.085), 4); // four 36" ones
    for (const [p, q, z1, z2] of [[x1, c, 3, UPPER], [c, x2, 3.57, UPPER]]) s.box('wallTile', ...r(p, q), 0, 0.03, z1, z2);
    underLight(F, s, ...r(x1 + 0.085, c), UPPER, 3, ...r(x1, c)); underLight(F, s, ...r(c, x2 - 0.085), UPPER, 3.57, ...r(c, x2));
    dock(spot(m + 0.75, wall, FRONT), 0, 'robot2'); hamper(spot(c - 0.8, wall, FRONT)); // both roll out from under the counter
    const f = spot(55.06, 29.6, LEFT); f.round('steel', -0.95, 0.95, 0.1, 2.5, 0.05, 4.8, 0.03); f.box('dark', -0.8, 0.8, 2.49, 2.51, 0.5, 0.56); f.box('dark', -0.8, 0.8, 2.49, 2.51, 2.3, 2.34); f.box('steel', -0.75, 0.75, 0.3, 2.3, 4.8, CEIL);
  });

  B.section('bedrooms 3 and 4', [], () => {
    // In both, the bed is under the front window with its head at the side wall, and the love seat and desk are along the side walls.
    F.bed(31.98, 49.38, LEFT, { w: 3.17, cover: 'linen', head: 'couch' }); F.nightstand(32, 46.75, LEFT);
    F.desk(19.5, 44.35, RIGHT, 3.67, 1.8); F.deskChair(22.05, 44.35, LEFT, 'moss'); F.sofa(32, 43.2, LEFT, loveSeat);
    F.closet(17.955, 46, FRONT, [[2, 'folded']], { d: WALK_IN, seed: 71, reach: REACH }); F.closetCorner(13.5, 46, FRONT, RIGHT, [3.33, 2.81], { d: WALK_IN, seed: 76 }); F.closet(13.5, 49.94, RIGHT, [[2.01, 'dresses']], { d: WALK_IN, seed: 72, reach: REACH });

    F.bed(13.07, 49.38, LEFT, { w: 3.17, cover: 'cream', head: 'mantel' }); F.nightstand(13.09, 46.75, LEFT);
    F.desk(0.92, 43.9, RIGHT, 3.67, 1.8); F.deskChair(3.47, 43.9, LEFT, 'rust'); F.sofa(0.92, 48.2, RIGHT, loveSeat);
    F.closet(14.635, 40.51, FRONT, [[2, 'folded']], { d: WALK_IN, seed: 73, reach: REACH }); F.closetCorner(19.08, 40.51, FRONT, LEFT, [3.32, 2.87], { d: WALK_IN, seed: 77 }); F.closet(19.08, 44.48, LEFT, [[1.95, 'dresses']], { d: WALK_IN, seed: 74, reach: REACH });
    F.closet(10.84, 34.16, RIGHT, [[2.29, 'linens'], [2.29, 'linens']], { d: 0.95, seed: 75 });
  });

  B.section('front shades and baths 3 and 4', [P.bay3, P.bay4, o.hardware], () => {
    for (const [a, b] of [P.bay3, P.bay4]) for (const k of [-1, 0]) F.wovenShade('x', 51.36, (a + b) / 2 + k * 2.96 + (k ? 0.05 : 0.135), (a + b) / 2 + (k + 1) * 2.96 - (k ? 0.135 : 0.05), up + 8);
    F.shower(22.5, 25.5, 32.66, 37.66, { glass: ['S'], tiled: ['N', 'E', 'W'], head: [24, 32.66, FRONT] }); F.toilet(27.2, 32.66, FRONT); F.gavino(30.4, 32.66, FRONT); F.towelHook(spot(27.1, 37.66, REAR), 0, 5); F.paperHolder(spot(28.95, 33.99, LEFT), 0);
    F.shower(7.42, 10.42, 31.66, 36.66, { glass: ['N'], tiled: ['S', 'E', 'W'], head: [8.92, 31.66, FRONT] }); F.toilet(6.2, 31.66, FRONT); F.gavino(2.69, 31.66, FRONT); F.towelHook(spot(5.6, 36.66, REAR), 0, 5); F.paperHolder(spot(4.14, 32.99, RIGHT), 0);
  });
}

const sideTable = (F, s) => F.item('side', () => F.slim(() => { s.lathe('mantel', 0, 0, 0, [[0.001, 0], [0.62, 0], [0.62, 0.08], [0.14, 0.22], [0.1, 1.75], [0.78, 1.88], [0.8, 1.96], [0.001, 1.96]], 28); F.lamp(s, 0, -0.1, 1.96, 'clay', 0.9); })());
const coffeeTable = (F, s) => F.item('table', () => { for (const u of [-1.35, 1.35]) for (const v of [0.12, 1.68]) s.box('oakDark', u - 0.07, u + 0.07, v - 0.07, v + 0.07, 0, 1.2); s.round('oak', -1.5, 1.5, 0, 1.8, 1.2, 1.35, 0.03); s.box('oak', -1.35, 1.35, 0.15, 1.65, 0.4, 0.47); });
// Built-in tub in a tiled alcove. `u1` is the end where the steam shower's half wall stands. The tub is a standard 60" x 32" like Kohler's Archer K-1123, 19" high. The stone goes on past its far end, as a ledge for the faucet.
function tub(B, F, s, u1, u2, front = 3) {
  const t = 0.1, h = 19 / 12 - t - 0.05, a = u1 + STEAM.thick, half = 2.43, mid = a + 2.6, [v1, v2] = [front / 2 - 1.263, front / 2 + 1.263], H = CEIL, rim = 0.22;
  F.note('tub', { at: s.X(mid, front + 0.3), long: 5, deep: 32 / 12, rim: 19 / 12, product: 'Kohler Archer K-1123', tile: H });
  const edge = u1 + 0.05; // over the half wall the tile goes on to the glass
  const tile = (...a) => layStone(B, 'furn2', (m) => s.box(m, ...a));
  tile(edge, u2, 0, 0.03, h, H); tile(u2 - 0.03, u2, 0.03, front, h, H);
  tile(a, u2, front - 0.1, front, 0, h);
  // Stone deck with a rounded opening, and the tub hanging in it.
  const oval = (T, g, r) => { const [x, y] = [half - g, (v2 - v1) / 2 - g], p = new T(); p.moveTo(-x + r, -y); p.lineTo(x - r, -y); p.absarc(x - r, -y + r, r, -Math.PI / 2, 0); p.lineTo(x, y - r); p.absarc(x - r, y - r, r, 0, Math.PI / 2); p.lineTo(-x + r, y); p.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); p.lineTo(-x, -y + r); p.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return p; };
  const ring = (m, shape, hole, z1, z2) => { shape.holes.push(hole); s.put(m, new THREE.ExtrudeGeometry(shape, { depth: z2 - z1, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), mid, (v1 + v2) / 2, z1, false); };
  const y1 = (v1 + v2) / 2 - front - 0.03, y2 = (v1 + v2) / 2, [e1, e2] = [a - mid, u2 - mid]; // the shape's y points to the wall
  ring('quartz', new THREE.Shape([[e1, y1], [e2, y1], [e2, y2], [e1, y2]].map(([x, y]) => new THREE.Vector2(x, y))), oval(THREE.Path, 0, 0.45), h, h + t);
  ring('porcelain', oval(THREE.Shape, -0.07, 0.12), oval(THREE.Path, rim, 0.4), h + t, h + t + 0.05); ring('porcelain', oval(THREE.Shape, 0.01, 0.44), oval(THREE.Path, rim, 0.4), 0.3, h + t);
  s.put('porcelain', new THREE.ExtrudeGeometry(oval(THREE.Shape, 0.04, 0.4), { depth: 0.06, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), mid, (v1 + v2) / 2, 0.3, false); s.rod('bronze', mid + 1.6, (v1 + v2) / 2, 0.36, 0.38, 0.1);
  const [x, y] = s.X(u2, 0), e = F.spot(x, y - front / 2, RIGHT), z = h + t; F.faucet(e, 0, 0.42, z, 0.75, 1); // the ledge
}

// Two pairs of chairs against the front wall, one on each side of the door, each with a small table between them. All of it is solid plastic lumber with no cushions, to stay out all year.
function porch(B, F) {
  for (const x of PORCH_SEATS) { for (const e of [-1, 1]) B.item('chair', () => adirondack(B, F.spot(x + e * 1.85, 52.3, FRONT), 'walnut')); B.item('table', () => slatTable(F.spot(x, 52.75, FRONT), 'walnut')); }
}
// An upright Adirondack chair on four straight legs, with a fanned back that leans toward the wall and wide, flat arms.
function adirondack(B, s, m) {
  B.slim(() => {
    const w = 0.86, back = (z) => 0.66 - (z - 1.2) * 0.23, seat = (v) => 1.14 + (v - 0.6) * 0.15; // half its width, how far out the back is at height z, and the height of the seat
    for (const e of [-w, w]) {
      s.box(m, e - 0.06, e + 0.06, 1.8, 2.16, 0, 2.02); s.beam(m, [e, 0.36, 0], [e, 0.52, 2.02], 0.12, 0.3); s.beam(m, [e * 0.9, 0.4, seat(0.4) - 0.16], [e * 0.9, 2.12, seat(2.12) - 0.16], 0.09, 0.28);
      s.round(m, e - 0.19, e + 0.19, 0.24, 2.36, 2.02, 2.11, 0.03); s.beam(m, [e * 1.12, 1.98, 1.62], [e * 1.12, 1.98, 2.02], 0.09, 0.2); // arm, and a block that holds up its front
    }
    for (let i = 0; i < 6; i++) { const v = 0.72 + i * 0.27; s.beam(m, [-w + 0.07, v, seat(v)], [w - 0.07, v, seat(v)], 0.24, 0.07); }
    s.beam(m, [-w + 0.06, 2.14, seat(2.14) - 0.14], [w - 0.06, 2.14, seat(2.14) - 0.14], 0.07, 0.3); // front edge
    for (let i = -3; i <= 3; i++) { const top = 3.72 - 0.045 * i * i; s.beam(m, [i * 0.205, back(1.05), 1.05], [i * 0.27, back(top), top], 0.2 + 0.015 * Math.abs(i), 0.07); }
    for (const [z, k] of [[1.6, 0.78], [2.95, 0.88]]) s.beam(m, [-k, back(z) - 0.07, z], [k, back(z) - 0.07, z], 0.08, 0.22);
    s.sit(0, 1.25, seat(1.25) + 0.04, [1.35, 0], -0.22);
  });
}
function slatTable(s, m) {
  const w = 0.62, d = 1.24, h = 1.6; for (const u of [-w + 0.07, w - 0.07]) { for (const v of [0.07, d - 0.07]) s.box(m, u - 0.06, u + 0.06, v - 0.06, v + 0.06, 0, h - 0.07); s.box(m, u - 0.04, u + 0.04, 0.13, d - 0.13, h - 0.24, h - 0.07); s.box(m, u - 0.04, u + 0.04, 0.13, d - 0.13, 0.4, 0.52); }
  for (let i = 0; i < 5; i++) { const v = 0.02 + i * 0.244; s.box(m, -w, w, v, v + 0.224, h - 0.07, h); if (i && i < 4) s.box(m, -w + 0.05, w - 0.05, v, v + 0.224, 0.52, 0.58); }
}
