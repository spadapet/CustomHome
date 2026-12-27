import * as THREE from 'three';
import { FLOOR2, CEIL, STUD, PORCH, GARAGE_FLOOR, CUBBY, STEAM } from './plan.js';
import { counterRow, underLight } from './counter.js';
import { hall } from './hall.js';
import { cubbies } from './mudroom.js';
import { broom, broomClip, pantry } from './pantry.js';
import { bikeShelves, toolWall } from './tools.js';
import { pieces, essa, soapPump, FACING, PANEL, REACH } from './pieces.js';
import { dice } from './shapes.js';
import { steamShower, steamGenerator } from './steam.js';
import { patioFurniture } from './patio.js';

const { FRONT, RIGHT, REAR, LEFT } = FACING, HIGH = CEIL - 0.04; // top of cabinets that reach the ceiling
const WALK_IN = 16 / 12; // depth of the bedrooms' walk-in closet shelves

// Furniture for every room except the family room and the kitchen, which have their own files.
// Measurements are plan feet. A piece against a wall is placed by the middle of its back and the way it faces.
export function rooms(B, P, o) {
  first(B, pieces(B, 'furn', 0, o.hardware), P, o);
  second(B, pieces(B, 'furn2', FLOOR2, o.hardware), P, o);
  B.section('porch chairs', [], () => porch(B, pieces(B, 'furn', PORCH, o.hardware)));
  patioFurniture(B, P, o);
}

// Row of base cabinets under a stone top. Each part is [from, to, kind, count].
function baseRun(B, F, s, u1, u2, d, parts, sinks = [], open = false) {
  const top = 2.87, f = s.cab(d - 0.07), walk = B.walk; s.box('oakDark', u1, u2, 0.02, d - 0.3, 0, 0.36);
  for (const [a, b, kind, n = 1] of parts) {
    const w = (b - a) / n, sink = kind === 'sink', dish = kind === 'dishwasher', inside = open || walk; if (dish) s.box('oak', a, b, 0.02, d - 0.07, 0.34, inside ? 0.36 : top); else f.body(a, b, 0.34, !sink ? top : walk ? 2.36 : 1.8); if (sink && !walk) s.box('oak', a, b, d - 0.12, d - 0.07, 1.8, top);
    if (dish) {
      F.note('dishwasher', { name: 'Dishwasher', at: s.X((a + b) / 2, d), w: b - a, h: top });
      const low = 0.4, w = s.works(d - 0.08, open), face = () => { s.round('stainless', a + 0.02, b - 0.02, d - 0.08, d, low, top - 0.03, 0.02); s.beam('bar', [a + 0.2, d + 0.12, top - 0.32], [b - 0.2, d + 0.12, top - 0.32], 0.07); for (const e of [a + 0.3, b - 0.3]) s.beam('bar', [e, d - 0.02, top - 0.32], [e, d + 0.12, top - 0.32], 0.05); };
      if (!inside) face(); else { w.shell('steel', [a + 0.02, b - 0.02, low, top - 0.03], 1.8); w.drop(0.08, low, () => { face(); s.box('steel', a + 0.08, b - 0.08, d - 0.12, d - 0.079, low + 0.05, top - 0.08); s.box('charcoal', a + 0.7, a + 1, d - 0.13, d - 0.119, 1.4, 1.8); }); for (const z of [0.55, 1.65]) w.dishes(a + 0.12, b - 0.12, -1.65, -0.1, z, z > 1 ? 4 : 6); }
    } else for (let i = 0; i < n; i++) { const p = a + i * w; f.gap(p + 0.01, p + w - 0.01, 0.36, top); if (kind === 'drawers') f.drawers(p, p + w, [0.36, 1.25, 2.1, top]); else f.doors(p, p + w, 0.36, top, 2.42, 2, sink ? 2.36 : undefined); }
  }
  F.stoneTop(s, u1, u2, 0.02, d + 0.05, top, sinks); F.note('counter', { name: 'Counter', at: s.X((u1 + u2) / 2, d), long: u2 - u1, deep: d + 0.05, top: top + 0.13 }); for (const [u, , w] of sinks) F.note('sink', { name: 'Sink bowl', at: s.X(u, d), w });
}
function wallCabinets(s, u1, u2, z1, z2, n, d = 1.12) {
  const f = s.cab(d - 0.07, { fill: 'linens' }), w = (u2 - u1) / n; f.body(u1, u2, z1, z2); f.gap(u1 + 0.01, u2 - 0.01, z1, z2); s.box('oak', u1, u2, 0.02, d + 0.04, z2, z2 + 0.14);
  for (let i = 0; i < n; i++) f.doors(u1 + i * w, u1 + (i + 1) * w, z1, z2, z1 + 0.5);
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
    B.slim(() => { // table
      s.round('mantel', -3, 3, -1.67, 1.67, 2.34, 2.5, 0.05); s.round('mantel', -2.75, 2.75, -1.4, 1.4, 2.24, 2.36, 0.03);
      for (const u of [-1.75, 1.75]) { s.round('mantel', u - 0.17, u + 0.17, -1.15, 1.15, 0, 0.2, 0.04); s.round('mantel', u - 0.15, u + 0.15, -1.1, 1.1, 2.08, 2.26, 0.04); for (const k of [-1, 1]) s.beam('mantel', [u, k * 0.95, 0.12], [u, k * 0.3, 2.16], 0.22); }
      s.beam('mantel', [-1.75, 0, 0.62], [1.75, 0, 0.62], 0.2);
      for (const [u, v, turn] of chairs) F.chair(tx + u, 1.38 + ty + v, turn); // half of each seat is under the table
      s.round('linen', -2.3, 2.3, -0.42, 0.42, 2.5, 2.52, 0.005); F.vase(s, 0, 0, 2.52, 0.75, 1.15, 7); for (const [u, h] of [[-0.85, 0.75], [-1.15, 0.5], [0.95, 0.6]]) { s.rod('brass', u, 0, 2.52, 2.58, 0.16); s.rod('candle', u, 0, 2.58, 2.58 + h, 0.05); }
    });
    // Slim brass light over the table.
    s.round('brass', -0.75, 0.75, -0.14, 0.14, CEIL - 0.08, CEIL, 0.02); for (const u of [-0.6, 0.6]) s.rod('brass', u, 0, 5.62, CEIL - 0.05, 0.022, 8); s.beam('brass', [-2.05, 0, 5.6], [2.05, 0, 5.6], 0.08);
    for (let i = 0; i < 6; i++) { const u = -1.9 + i * 0.76; s.rod('brass', u, 0, 5.6, 5.76, 0.09); s.lathe('shade', u, 0, 5.74, [[0.24, 0], [0.16, 0.42], [0.155, 0.42], [0.235, 0]]); }
  }, -d);

  B.section('dining room shades', P.ext1.slice(2, 5), () => {
    const [, , left, rear, right] = P.ext1, [a, b] = [left.ops[0], right.ops[0]], w = rear.ops[0], unit = (w.b - w.a) / w.units, wall = rear.f + 0.58;
    for (const [q, x] of [[a, left.f + 0.3], [b, right.f - 0.3]]) F.wovenShade('y', x, q.a + 0.05, q.b - 0.05, q.h);
    for (let i = 0; i < w.units; i++) F.wovenShade('x', wall - 0.28, w.a + i * unit + 0.08, w.a + (i + 1) * unit - 0.08, w.h);
  });

  B.section('prep kitchen', [m, o.hardware, o.appliances], () => {
    const L = 39.69 - m, R = 55.06, s = spot(0, 0.93), wide = 45.9 - L - 2.1, low = 3 + 20 / 12; // `u` is the plan's x, and the wall cabinets start 20" above the counter
    baseRun(B, F, s, L, R, 2.05, [[L, L + 2.1, 'drawers'], [L + 2.1, 45.9, 'doors', wide > 5 ? 3 : 2], [45.9, 49.1, 'sink'], [49.1, 51.1, 'dishwasher'], [51.1, 53.1, 'drawers'], [53.1, R, 'doors']], [[47.5, 1.12, 2.4, 1.35]], o.appliances);
    essa(s, 47.5, 0.28, 3.0); B.use({ kind: 'sink', at: s.X(47.5, 1.052), z: 3.73, low: 2.49, out: [0, 1] }); soapPump(s, 46.68, 0.28, 3.0); F.waterDispenser(s, 48.36, 0.28, 3.0); s.name('waterTap', 48.14, 48.58, 0.16, 0.64, 3, 3.76); s.name('dishwasher', 49.1, 51.1, 0, o.appliances ? 4.5 : 2.16, 0.35, 2.87);
    for (const [a, b, z] of [[L, 43.95, low], [43.95, 51.04, 3.2], [51.04, R, low]]) s.box('wallTile', a, b, 0, 0.03, 3.0, z);
    ceilingCabinets(s, L, 43.85, low, 2 + (m > 1)); ceilingCabinets(s, 51.15, R, low, 2);
    counterRow(s, L, R, 3); underLight(F, s, L, 43.85, low, 3, L, 46); underLight(F, s, 51.15, R, low, 3, 49, R);
    F.pot(s, 49.6, 0.5, 3, 0.18);
    F.box('couch', 43.2, 51.2, 4.3, 6.6, 0.021, 0.05);
  });

  const onCloset = spot(CUBBY - 0.75, P.closet.y[0] - 0.42, REAR); // the broom's place, on the closet's outside wall
  B.section('pantry', [], () => { pantry(F, spot(0, 8.9, REAR), -55.06, -CUBBY - 0.05); broomClip(onCloset); });
  B.section('broom', [P.closet.y[0]], () => { broom(onCloset); B.use({ kind: 'broom', at: onCloset.X(0, 0.2), z: 0.74, out: [0, -1] }); });

  B.section('mud room', [m, P.py, P.closet], () => {
    cubbies(spot(45.64, 0, LEFT), (u, v, k) => spot(45.64 - v, u, k > 0 ? FRONT : REAR), F, P); F.box('couch', 40.3 - m / 2, 42.9 - m / 2, 11.6, 16.6, 0.021, 0.05);
    const west = 39.67 - m; F.art(spot(west, 14.7, RIGHT), 'leaves', 1.7, 2.2, 5.3);
    const [a, b] = P.closet.x; F.closet((a + b) / 2, P.closet.y[0], FRONT, [[b - a - 2 * PANEL - 0.01, 'long']], { d: 1.65, seed: 11, high: false });
  });

  B.section('kids study', [m], () => {
    for (const [x, kid, k] of [[24.85, 'rust', 1], [28.95, 'moss', -1]]) { F.desk(x, 28.84, REAR, 3.94, 2.1, { m: 'board', leg: 'casing', drawers: k }); F.deskChair(x, 26.05, FRONT, kid); }
    F.art(spot(24.85, 28.84, REAR), 'hills', 2, 2, 5.3); F.art(spot(28.95, 28.84, REAR), 'arches', 2, 2, 5.3);
    F.bookcase(32, 23.9, LEFT, { w: 2.5, d: 1, h: 6, rows: 5, m: 'board', back: 'casing', kids: true, seed: 4 });
    const b = spot(20, 27.2, RIGHT); b.round('board', -1.5, 1.5, 0.01, 0.1, 2, 4.5, 0.02); b.pic('chalk', -1.4, 1.4, 0.105, 2.1, 4.4); b.box('board', -1.4, 1.4, 0.08, 0.3, 2.0, 2.06); for (const [u, m2] of [[-0.6, 'pearl'], [-0.3, 'rust'], [0.1, 'pearl']]) b.beam(m2, [u, 0.2, 2.085], [u + 0.22, 0.2, 2.085], 0.04);
    const r = spot(26.6 - m / 2, 23.75); r.rod('rugEdge', 0, 0, 0.021, 0.04, 2.05, 48); r.rod('knit', 0, 0, 0.03, 0.055, 1.95, 48); B.slim(() => r.lathe('leather', 1.0, -0.3, 0.05, [[0.001, 0], [0.7, 0], [0.86, 0.3], [0.8, 0.75], [0.5, 0.95], [0.001, 0.98]], 24)); F.stack(r, -0.7, 0.5, 0.055, dice(77), 2, 0.9);
    F.bookcase(29.81 - m, 21.0, LEFT, { w: 2.3, d: 1.05, h: 2.6, rows: 2, m: 'board', back: 'casing', kids: true, seed: 8 }); const t = spot(29.81 - m, 21.0, LEFT); t.lathe('rust', -0.6, 0.55, 2.6, [[0.001, 0], [0.3, 0.02], [0.32, 0.3], [0.001, 0.58]], 16); F.pot(t, 0.55, 0.5, 2.6, 0.17);
  });

  B.section('guest room', [o.appliances], () => {
    F.shower(20, 23, 29.25, 34.42, { glass: [['S', 31, 34.42]], tiled: ['N', 'E', 'W', ['S', 29.25, 31]], head: [21.5, 29.25, FRONT] });
    F.washer(20.02, 36.61, RIGHT, { open: o.appliances, name: 'washer' }); F.washer(20.02, 36.61, RIGHT, { z0: 3.22, open: o.appliances, name: 'dryer' });
    F.closet(30.865, 34.83, FRONT, [[2, 'combo']], { d: WALK_IN, seed: 21 }); F.closetCorner(27.5, 34.83, RIGHT, FRONT, [3.82, 2.24], { d: WALK_IN, kind: 'dresses', seed: 22, end: true });
    F.bed(32, 46.1, LEFT, { w: 5, l: 6.65, cover: 'cream', throwOver: 'moss', accents: ['rust', 'linen', 'rust'] }); for (const y of [42.65, 49.55]) F.nightstand(32, y, LEFT);
    F.art(spot(32, 45.9, LEFT), 'hills', 2.9, 1.9, 6.2); F.mediaConsole(20, 45.8, RIGHT, 4.2, 50); F.swivel(21.75, 49.25, 0, -0.55, 'rust');
  });

  B.section('guest bath', [o.hardware], () => {
    F.vanity(26, 29.25, FRONT, 5.12, 1.85, [['drawers', 18], ['sink', 24], ['drawers', 18]], { wall: -1 }); F.toilet(30.4, 29.25, FRONT); F.art(spot(30.4, 29.25), 'sea', 1.5, 1.9, 5.1); F.towelRing(spot(27.7, 34.42, REAR), 0, 4.5); F.rug(24.3, 27.7, 31.5, 33.2, 'cream', 'linen');
  });

  B.section('library', [], () => { // two desks on different walls, so nobody sits side by side; the left one touches the window trim, and the back one is 2" clear of the glass door that opens all the way
    F.standingDesk(7.95, 38.09, FRONT); F.deskChair(7.95, 41.3, REAR); F.art(spot(7.95, 38.08), 'hills', 3, 1.9, 5.7);
    F.standingDesk(0.99, 47.91, RIGHT, 3); F.deskChair(4.2, 47.91, LEFT); F.sofa(0.99, 42.33, RIGHT, { w: 5, d: 2.8, n: 2, m: 'cream', accents: ['rust', 'moss'] }); // front wall, desk, couch, with no gaps
    elliptical(spot(10.3, 49.95, LEFT)); F.patternRug(5.7, 10.3, 42.9, 47.2);
  });

  B.section('foyer', [o.hardware], () => {
    hall(F, spot(19.58, 46.73, LEFT), spot(16.58, 46.55)); F.bench(13.6, 40, RIGHT, 2.8, 'leather', 1.2); F.art(spot(13.58, 40, RIGHT), 'arches', 1.9, 2.4, 5.2);
    F.toilet(2.7, 31.66, FRONT); F.gavino(5.48, 31.66, FRONT); F.art(spot(2.7, 31.66), 'leaves', 1.5, 1.9, 5.1); F.towelRing(spot(3.6, 37.67, REAR), 0, 4.5, 'linen');
    F.closet(10.46, 31.66, FRONT, [[2.84, 'long'], [2.84, 'long']], { d: 1.6, seed: 31, set: ['charcoal', 'denim', 'rust', 'couch', 'moss', 'leather'] });
  });

  B.section('garage', [], () => garage(F, spot)); B.section('tool wall', [], () => toolWall(spot(32.58, 34.62, RIGHT, GARAGE_FLOOR))); B.section('bike shelves', [], () => bikeShelves(spot(50.25, 9.5, FRONT, GARAGE_FLOOR)));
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

function garage(F, spot) {
  const g = GARAGE_FLOOR;
  { // workbench with a pegboard, in the corner in front of the car
    const s = spot(35.62, 22.42, FRONT, g); s.round('board', -3, 3, 0.02, 2, 2.95, 3.15, 0.03); for (const u of [-2.85, -0.6, 2.85]) for (const v of [0.2, 1.82]) s.box('metal', u - 0.08, u + 0.08, v - 0.08, v + 0.08, 0, 2.95); s.box('board', -2.9, -0.6, 0.1, 1.9, 0.6, 0.7);
    for (const u of [-2.3, -1.25]) s.round('basket', u - 0.45, u + 0.45, 0.3, 1.7, 0.7, 1.55, 0.05); s.round('rust', -0.45, 2.7, 0.15, 1.85, 0.35, 2.85, 0.04); for (const [a, b] of [[0.45, 1.2], [1.28, 1.95], [2.03, 2.4], [2.48, 2.78]]) { s.box('dark', -0.38, 2.63, 1.84, 1.856, a - 0.02, b + 0.02); s.round('rust', -0.36, 2.61, 1.84, 1.89, a, b, 0.01); s.beam('bar', [-0.1, 1.93, b - 0.07], [2.35, 1.93, b - 0.07], 0.05); }
    s.box('pegboard', -2.9, 2.9, 0.01, 0.06, 3.7, 6.5); for (let i = 0; i < 9; i++) { const u = -2.5 + i * 0.62, z = 6.1 - (i % 3) * 0.12; s.beam(['rust', 'walnut', 'dark'][i % 3], [u, 0.14, z], [u, 0.14, z - 0.55], 0.11); s.beam('bar', [u, 0.14, z - 0.5], [u, 0.14, z - 1.1 - (i % 2) * 0.35], 0.06); if (i % 4 === 1) s.round('metal', u - 0.27, u + 0.27, 0.08, 0.24, z - 1.3, z - 1.08, 0.03); }
    for (let i = 0; i < 5; i++) s.rod(['amber', 'crystal', 'steel'][i % 3], -2.6 + i * 0.34, 0.35, 3.15, 3.5, 0.12); s.round('dark', 1.7, 2.5, 0.5, 1.1, 3.15, 3.55, 0.05); s.rod('bar', 0.6, 1.7, 3.15, 3.55, 0.12);
  }
  mower(spot(40.75, 23.75, RIGHT, g)); shopVac(spot(43.25, 23.45, FRONT, g)); yardTools(spot(40.6, 22.42, FRONT, g)); leafBlower(spot(43.6, 22.42, FRONT, g));
  // Two adult and three teenager bikes on the floor. They alternate directions, so the handlebars clear.
  [[1, 'charcoal'], [0.9, 'car'], [1, 'rust'], [0.9, 'moss'], [0.9, 'truck']].forEach(([k, c], i) => bike(spot(54.2 - i * 1.1, 12.55, i % 2 ? FRONT : REAR, g), k, c));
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

  B.section('master bedroom', [], () => {
    F.bed(0.92, 7.6, RIGHT, { w: 5, l: 6.67, cover: 'cream', throwOver: 'rust', accents: ['moss', 'rust', 'moss'] }); for (const y of [3.8, 11.4]) F.nightstand(0.92, y, RIGHT, { w: 1.8 });
    F.bench(8.45, 7.6, RIGHT, 4); F.mediaConsole(16.92, 7.6, LEFT, 4.2, 55); F.tree(15.85, 2.1, 5.8);
    F.sofa(5.2, 21.5, REAR, { w: 6.6, d: 2.8, n: 2, m: 'couch', accents: ['moss', 'rust'] }); sideTable(F, spot(9.6, 20.6)); F.art(spot(5.2, 21.5, REAR), 'sea', 3.6, 2.4, 5.7);

    F.closet(32.585, 0.91, FRONT, [[2, 'baskets'], [2, 'baskets']], { d: WALK_IN, h: 3.62, seed: 52 }); { const s = spot(32.585, 0.91); for (const e of [-2.1875, 2.0625]) s.box('casing', e, e + PANEL, 0.005, WALK_IN, 3.62, CEIL - 0.02); } // baskets under the window, between the two corners
    F.closetCorner(28.09, 0.91, RIGHT, FRONT, [3.785, 2.3075], { d: WALK_IN, seed: 51 }); F.closetCorner(37.08, 0.91, LEFT, FRONT, [3.2, 2.3075], { d: WALK_IN, seed: 53 }); F.closetCorner(37.08, 15.3, REAR, LEFT, [3.1, 2.9], { d: WALK_IN, seed: 58 }); F.closetCorner(28.09, 15.3, RIGHT, REAR, [2.565, 3], { d: WALK_IN, seed: 59 });
    F.closet(37.08, 8.255, LEFT, [[2.5967, 'shelves'], [2.5967, 'dresses'], [2.5967, 'shoes']], { d: WALK_IN, seed: 54 }); F.closet(32.535, 15.3, REAR, [[2.64, 'long']], { d: WALK_IN, seed: 55 }); F.closet(28.09, 6.22, RIGHT, [[2.8, 'shelves']], { d: WALK_IN, seed: 56 });
    F.bench(32.585, 6.2, FRONT, 2.8, 'boucle', 1.8); { const s = spot(32.6, 0.91), z = 3.62; s.round('mantel', -0.9, 0.1, 0.5, 1.2, z, z + 0.05, 0.02); s.rod('amber', -0.62, 0.8, z + 0.05, z + 0.38, 0.09); s.rod('crystal', -0.3, 0.85, z + 0.05, z + 0.28, 0.08); F.vase(s, 0.95, 0.75, z, 0.5, 0.8, 4); }
    steamGenerator(F); F.closet(32.565, 15.72, FRONT, [[1.7, 'bins']], { d: 1.4, seed: 57 });
    F.closet(28.09, 11.86, RIGHT, [[1.5, 'double']], { d: WALK_IN, seed: 60 }); // up to the trim of the bath door
  });

  B.section('loft', [], () => {
    F.patternRug(20.1, 29.1, 20.7, 28.2); F.mediaConsole(24.6, 18.77, FRONT, 6.1, 75); F.sofa(24.6, 29.4, REAR, { w: 6, d: 3.1, n: 2 }); for (const x of [20.75, 28.45]) sideTable(F, spot(x, 28.1)); coffeeTable(spot(24.6, 23.7)); F.swivel(20.3, 24.4, up, -0.25, 'denim'); F.swivel(28.9, 24.4, up, -2.9, 'denim'); F.tree(20.1, 19.9, 6);
    F.bookcase(37.08, 24.1, LEFT, { w: 4.2, h: 2.8, rows: 2, cols: 2, seed: 12 }); F.art(spot(37.08, 24.1, LEFT), 'hills', 3, 2.2, 5.3);
  });

  const loveSeat = (...accents) => ({ w: 4.4, d: 2.75, n: 2, m: 'boucle', accents }); // one in each kids' bedroom
  B.section('bedroom 2', [], () => {
    F.bed(37.5, 23.1, RIGHT, { w: 3.17, cover: 'cream', throwOver: 'denim', accents: ['denim', 'rust'], head: 'mantel' }); F.nightstand(37.5, 20.45, RIGHT); F.art(spot(37.5, 23.1, RIGHT), 'arches', 2, 2, 5.7); F.wovenShade('x', 11.79, 45.54, 48.77, up + 7.5);
    F.desk(39.45, 12.07, FRONT, 3.67, 1.8); F.deskChair(39.45, 14.6, REAR, 'couch'); F.art(spot(39.45, 12.07), 'sea', 2.6, 1.9, 6.1); F.sofa(44.8, 12.07, FRONT, loveSeat('denim', 'rust')); // clear of the bath door
    F.closet(55.08, 22.495, LEFT, [[2, 'folded']], { d: WALK_IN, seed: 61, reach: REACH }); F.closetCorner(55.08, 26.35, REAR, LEFT, [2.99, 2.73], { d: WALK_IN, seed: 63 }); F.closet(51.09, 26.35, REAR, [[1.75, 'dresses']], { d: WALK_IN, seed: 62, reach: REACH });
  });

  B.section('master bath and bath 2', [o.hardware], () => {
    F.vanity(17.34, 7.5, RIGHT, 7.19, 1.83, [['drawers', 12], ['sink', 24], ['drawers', 12], ['sink', 24], ['drawers', 12]], { mirrorTop: 7 }); F.rug(19.8, 21.9, 4.1, 10.9, 'cream', 'linen'); F.closet(17.34, 2.23, RIGHT, [[2.39, 'linens']], { d: 0.95, seed: 78 }); F.toilet(26.2, 0.91, FRONT); F.mirror(spot(25.96, 7.33, FRONT), 0, 2.2, 0.45, 6.95); // full length, on the toilet room's wall
    steamShower(B, F); tub(F, spot(0, 18.35, REAR), -STEAM.x[0], -17.34); F.towel(spot(24.95, STEAM.y[0], REAR), 0, 1.6, 3.1);
    F.gavino(55.08, 13.6, LEFT); F.toilet(55.08, 16.5, LEFT); F.shower(50.08, 55.08, 17.95, 20.95, { glass: ['E'], tiled: ['N', 'S', 'W'], head: [55.08, 19.45, LEFT] }); F.rug(51.1, 53.1, 12.4, 14.9, 'cream', 'linen'); F.towel(spot(50.08, 16.4, RIGHT), 0, 1.5, 4.3);
  });

  // The counter and machines stand in the bump-out, under its window.
  B.section('laundry', [P.bay5, o.hardware, o.appliances], () => {
    const x1 = P.bay5[0] + STUD, x2 = P.bay5[1] - STUD, s = spot(x1, 33.25, REAR), u = (x) => x1 - x, a = x1 + 0.08, m = a + 2.75, c = m + 3; // sink and door cabinets end at c, 33" and 36" wide
    baseRun(B, F, s, u(c), u(x1), 2.05, [[u(c), u(m), 'doors'], [u(m), u(a), 'sink']], [[u(a + 1.375), 1.12, 1.9, 1.3]]); F.faucet(s, u(a + 1.375), 0.28, 3, 1.05, 0.68);
    for (const [x, name] of [[c + 1.36, 'washer2'], [c + 3.73, 'dryer2']]) F.washer(x, 33.25 - 0.17, REAR, { open: o.appliances, name, w: 2.33, h: 3.31, d: 2.67 }); // GE front loaders
    s.box('quartz', u(c + 0.11), u(c), 0.03, 2.56, 0.02, 3.44); s.box('quartz', u(x2 - 0.01), u(x2 - 0.05), 0.03, 2.5, 3.24, 3.44); F.stoneTop(s, u(x2 - 0.01), u(c - 0.04), 0.02, 2.62, 3.44); F.note('counter', { name: 'Folding counter', at: s.X(u(c + 2.5), 2), long: x2 - c, deep: 2.62, top: 3.57 }); // folding counter over both, on an end panel and a wall strip
    for (const [p, q] of [[x1 + 0.02, x1 + 2.02], [x2 - 2.02, x2 - 0.02]]) wallCabinets(s, u(q), u(p), 4.75, 7.9, 2); s.box('wallTile', u(x1 + 2.35), u(x1), 0, 0.03, 3, 4.75); s.box('wallTile', u(c), u(x1 + 2.35), 0, 0.03, 3, 3.3); s.box('wallTile', u(x2), u(x2 - 2.35), 0, 0.03, 3.57, 4.75);
    F.folded(s, u(c + 3.6), 1.5, 3.57, 1.15, 0.95, 4, dice(5), ['cream', 'linen', 'couch']); F.folded(s, u(c + 2.2), 1.55, 3.57, 0.95, 0.85, 3, dice(9), ['denim', 'moss', 'rust']); F.basket(s, u(c + 1.5), u(c + 0.2), 0.7, 1.9, 3.57, 0.7); s.rod('porcelain', u(c - 0.6), 0.6, 3, 3.6, 0.2); s.rod('board', u(c - 0.6), 0.6, 3.6, 3.67, 0.2); s.rod('amber', u(a + 2.7), 0.45, 3, 3.5, 0.11);
    const b = spot(45.4, 25.25); for (const e of [-1.6, 0, 1.6]) { F.basket(b, e - 0.68, e + 0.68, 0.15, 1.35, 0, 1.6); b.soft('linen', e - 0.6, e + 0.6, 0.22, 1.28, 1.3, 1.75, 0.15, 0.08); } F.rug(40.6, 47.8, 28, 30.2, 'couch', 'charcoal');
    const f = spot(55.06, 31.1, LEFT); f.round('steel', -0.95, 0.95, 0.1, 2.5, 0.05, 4.8, 0.03); f.box('dark', -0.8, 0.8, 2.49, 2.51, 0.5, 0.56); f.box('dark', -0.8, 0.8, 2.49, 2.51, 2.3, 2.34); f.box('steel', -0.75, 0.75, 0.3, 2.3, 4.8, CEIL);
  });

  B.section('bedrooms 3 and 4', [], () => {
    // In both, the bed is under the front window with its head at the side wall, and the love seat and desk are along the side walls.
    F.bed(31.78, 50.4, LEFT, { w: 3.17, cover: 'linen', throwOver: 'moss', accents: ['moss', 'cream'], head: 'couch' }); F.nightstand(32, 47.75, LEFT); F.art(spot(32, 49.7, LEFT), 'leaves', 1.8, 2.2, 5.7);
    F.desk(19.5, 44.35, RIGHT, 3.67, 1.8); F.deskChair(22.05, 44.35, LEFT, 'moss'); F.sofa(32, 43.6, LEFT, loveSeat('moss', 'rust')); F.art(spot(19.5, 44.35, RIGHT), 'hills', 2.6, 1.9, 5.9);
    F.closet(17.955, 45.72, FRONT, [[2, 'folded']], { d: WALK_IN, seed: 71, reach: REACH }); F.closetCorner(13.5, 45.72, FRONT, RIGHT, [3.33, 3.27], { d: WALK_IN, seed: 76 }); F.closet(13.5, 50.03, RIGHT, [[1.82, 'dresses']], { d: WALK_IN, seed: 72, reach: REACH });

    F.bed(13.09, 50.4, LEFT, { w: 3.17, cover: 'cream', throwOver: 'rust', accents: ['rust', 'denim'], head: 'mantel' }); F.nightstand(13.09, 47.75, LEFT); F.art(spot(13.09, 49.9, LEFT), 'arches', 2, 2, 5.7);
    F.desk(0.92, 43.9, RIGHT, 3.67, 1.8); F.deskChair(3.47, 43.9, LEFT, 'rust'); F.sofa(0.92, 48.2, RIGHT, loveSeat('rust', 'denim')); F.art(spot(0.92, 49.4, RIGHT), 'sea', 2.4, 1.9, 5.5);
    F.closet(14.635, 45.3, REAR, [[2, 'folded']], { d: WALK_IN, seed: 73, reach: REACH }); F.closetCorner(19.09, 45.3, REAR, LEFT, [3.33, 2.87], { d: WALK_IN, seed: 77 }); F.closet(19.09, 41.205, LEFT, [[2.2, 'dresses']], { d: WALK_IN, seed: 74, reach: REACH });
    F.closet(10.84, 34.16, RIGHT, [[2.29, 'linens'], [2.29, 'linens']], { d: 0.95, seed: 75 });
  });

  B.section('front shades and baths 3 and 4', [P.bay3, P.bay4, o.hardware], () => {
    for (const [a, b] of [P.bay3, P.bay4]) for (const k of [-1, 0]) F.wovenShade('x', 52.3, (a + b) / 2 + k * 2.72 + 0.07, (a + b) / 2 + (k + 1) * 2.72 - 0.07, up + 8);
    F.shower(22.5, 25.5, 32.66, 37.66, { glass: ['S'], tiled: ['N', 'E', 'W'], head: [24, 32.66, FRONT] }); F.toilet(27.2, 32.66, FRONT); F.gavino(30.4, 32.66, FRONT); F.towel(spot(27.1, 37.66, REAR), 0, 1.6, 4.3); F.rug(28.9, 31.6, 34.8, 36.5, 'cream', 'linen');
    F.shower(7.42, 10.42, 31.66, 36.66, { glass: ['N'], tiled: ['S', 'E', 'W'], head: [8.92, 31.66, FRONT] }); F.toilet(6.2, 31.66, FRONT); F.gavino(2.69, 31.66, FRONT); F.towel(spot(5.6, 36.66, REAR), 0, 1.6, 4.3); F.rug(1.4, 4, 33.8, 35.5, 'cream', 'linen');
  });
}

const sideTable = (F, s) => F.slim(() => { s.lathe('mantel', 0, 0, 0, [[0.001, 0], [0.62, 0], [0.62, 0.08], [0.14, 0.22], [0.1, 1.75], [0.78, 1.88], [0.8, 1.96], [0.001, 1.96]], 28); F.lamp(s, 0, -0.1, 1.96, 'clay', 0.9); F.stack(s, 0.3, 0.42, 1.96, dice(29), 2, 0.55); });
const coffeeTable = (s) => { for (const u of [-1.35, 1.35]) for (const v of [0.12, 1.68]) s.box('oakDark', u - 0.07, u + 0.07, v - 0.07, v + 0.07, 0, 1.2); s.round('oak', -1.5, 1.5, 0, 1.8, 1.2, 1.35, 0.03); s.box('oak', -1.35, 1.35, 0.15, 1.65, 0.4, 0.47); };
// Built-in tub in a tiled alcove. `u1` is the shower end. In an `alcove` that end is a wall of the room with a hand shower on it, and the tub is as long as the space.
// Otherwise the steam shower's half wall stands there, and the tub is a standard 60" x 32" like Kohler's Archer K-1123, 19" high. The stone goes on past its far end, as a ledge for the faucet and towels.
export function tub(F, s, u1, u2, { front = 3, alcove = false } = {}) {
  const t = 0.1, h = alcove ? 1.78 : 19 / 12 - t - 0.05, a = u1 + (alcove ? 0 : STEAM.thick), half = alcove ? (u2 - a) / 2 - 0.3 : 2.43, mid = alcove ? (a + u2) / 2 : a + 2.6, [v1, v2] = alcove ? [0.42, front - 0.24] : [front / 2 - 1.263, front / 2 + 1.263], H = 7, rim = alcove ? 0.07 : 0.22;
  F.note('tub', { at: s.X(mid, front + 0.3), ...(alcove ? { long: u2 - a, deep: front, rim: h } : { long: 5, deep: 32 / 12, rim: 19 / 12, product: 'Kohler Archer K-1123' }), tile: H });
  if (alcove) {
    const c = (v1 + v2) / 2, x = a + 0.13; s.box('wallTile', a, a + 0.03, 0.03, front, h, H); s.box('quartz', a, a + 0.05, 0, front, H, H + 0.05);
    s.beam('bronze', [x, c, 3.7], [x, c, 6], 0.045); for (const z of [3.8, 5.9]) s.beam('bronze', [a + 0.03, c, z], [x, c, z], 0.05); s.beam('bronze', [x, c, 5.45], [x + 0.2, c, 5.7], 0.07); s.beam('bronze', [x + 0.17, c, 5.76], [x + 0.24, c, 5.64], 0.26);
    const hose = [[x + 0.03, c, 5.45], [x + 0.16, c - 0.12, 4.4], [x + 0.17, c - 0.24, 3.3], [x + 0.08, c - 0.36, 2.95], [a + 0.05, c - 0.4, 3.2]]; for (let i = 1; i < hose.length; i++) s.beam('bronze', hose[i - 1], hose[i], 0.035);
    s.box('bronze', a + 0.03, a + 0.06, c - 0.5, c - 0.3, 3.1, 3.3);
  }
  const edge = alcove ? a : u1 + 0.05; // over the half wall the tile goes on to the glass
  s.box('wallTile', edge, u2, 0, 0.03, h, H); s.box('wallTile', u2 - 0.03, u2, 0.03, front, h, H); for (const [p, q, d1, d2] of [[edge, u2, 0, 0.05], [u2 - 0.05, u2, 0, front]]) s.box('quartz', p, q, d1, d2, H, H + 0.05);
  s.box('wallTile', a, u2, front - 0.1, front, 0, h);
  // Stone deck with a rounded opening, and the tub hanging in it.
  const oval = (T, g, r) => { const [x, y] = [half - g, (v2 - v1) / 2 - g], p = new T(); p.moveTo(-x + r, -y); p.lineTo(x - r, -y); p.absarc(x - r, -y + r, r, -Math.PI / 2, 0); p.lineTo(x, y - r); p.absarc(x - r, y - r, r, 0, Math.PI / 2); p.lineTo(-x + r, y); p.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); p.lineTo(-x, -y + r); p.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return p; };
  const ring = (m, shape, hole, z1, z2) => { shape.holes.push(hole); s.put(m, new THREE.ExtrudeGeometry(shape, { depth: z2 - z1, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), mid, (v1 + v2) / 2, z1, false); };
  const y1 = (v1 + v2) / 2 - front - 0.03, y2 = (v1 + v2) / 2, [e1, e2] = [a - mid, u2 - mid]; // the shape's y points to the wall
  ring('quartz', new THREE.Shape([[e1, y1], [e2, y1], [e2, y2], [e1, y2]].map(([x, y]) => new THREE.Vector2(x, y))), oval(THREE.Path, 0, 0.45), h, h + t);
  ring('porcelain', oval(THREE.Shape, -0.07, alcove ? 0.5 : 0.12), oval(THREE.Path, rim, 0.4), h + t, h + t + 0.05); ring('porcelain', oval(THREE.Shape, 0.01, 0.44), oval(THREE.Path, rim, 0.4), 0.3, h + t);
  s.put('porcelain', new THREE.ExtrudeGeometry(oval(THREE.Shape, 0.04, 0.4), { depth: 0.06, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), mid, (v1 + v2) / 2, 0.3, false); s.rod('bronze', alcove ? a + 0.95 : mid + 1.6, (v1 + v2) / 2, 0.36, 0.38, 0.1);
  s.round('walnut', mid + 0.35, mid + 0.95, v1 - 0.2, v2 + 0.2, h + t + 0.05, h + t + 0.12, 0.02); s.rod('candle', mid + 0.65, v1 + 0.3, h + t + 0.12, h + t + 0.4, 0.1); const linens = (u, v, z, w, d, n) => F.folded(s, u, v, z, w, d, n, dice(3), ['cream', 'linen']);
  if (alcove) { F.faucet(s, a + 1.3, 0.2, h + t, 0.75, 0.62); linens(mid + 0.65, 1.55, h + t + 0.12, 0.5, 0.6, 2); }
  else { // the ledge, with a hand shower on one hook above it
    const [x, y] = s.X(u2, 0), e = F.spot(x, y - front / 2, RIGHT), z = h + t; F.faucet(e, 0, 0.42, z, 0.75, 1); linens(u2 - 0.45, 0.45, z, 0.6, 0.7, 4);
    e.rod('bronze', 0.8, 0.42, z, z + 0.04, 0.07); e.rod('bronze', 0.8, 0.42, z, z + 0.12, 0.035); F.hook(e, 0.95, 4.35); F.handShower(e, 0.95, 0.2, 4.2, [[0.95, 0.2, 3.6], [1.05, 0.22, 2.6], [0.95, 0.3, 2], [0.82, 0.42, 1.95], [0.8, 0.42, z + 0.1]]);
  }
  // Shelf set into the back wall.
  s.box('quartz', mid - 0.75, mid + 0.75, 0.03, 0.06, 3.6, 4.7); s.box('slatBack', mid - 0.68, mid + 0.68, 0.05, 0.065, 3.67, 4.63); for (const [u, m, k] of [[-0.45, 'amber', 0.45], [-0.2, 'porcelain', 0.38], [0.35, 'moss', 0.42]]) s.rod(m, mid + u, 0.12, 3.67, 3.67 + k, 0.07);
}

// Two pairs of chairs against the front wall, one on each side of the door, each with a small table between them. All of it is solid plastic lumber with no cushions, to stay out all year.
function porch(B, F) {
  for (const x of [6.3, 26.75]) { for (const e of [-1, 1]) adirondack(B, F.spot(x + e * 1.85, 52.3, FRONT), 'walnut'); slatTable(F.spot(x, 52.75, FRONT), 'walnut'); }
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
