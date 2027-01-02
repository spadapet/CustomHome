import * as THREE from 'three';
import { BRICKS, CEIL0, FLOOR0, UNDER } from './plan.js';
import { pieces, FACING, PANEL, REACH } from './pieces.js';
import { bin, cooler, paint, roll, shelf, suitcase } from './tools.js';
import { dice } from './shapes.js';
import { stations } from './stations.js';
import { drum } from './hall.js';

const { FRONT, RIGHT, REAR, LEFT } = FACING, WALK_IN = 16 / 12, UNFINISHED = [40.46, 51.08], BEAM = 47.9; // the unfinished room from y to y, and the middle of the duct that crosses it, between the bulbs and the shelves without shading them

// The basement below the house: a rec room, bedroom 5 with its closet and bath, a closet under the stairs, and one unfinished room for storage and the furnace. The empty corner beside the stairs is kept for a kitchen later.
export function basement(B, P, o) {
  const F = pieces(B, 'furn0', FLOOR0, o.hardware);
  shell(B, P, o); B.section('furnace', [o.generator], () => furnace(pieces(B, 'f0', FLOOR0), o.generator)); recRoom(B, F, P, o); bedroom(B, F, P, o); storage(B, F);
}

function shell(B, { d, dz, longMud, ext1 }, o) {
  const [y1, y2] = UNFINISHED;
  B.section('basement floors', [d, dz], () => {
    const slab = (m, x1, y1, x2, y2, thick = 0.05) => B.box('f0', m, x1, x2, y1, y2, FLOOR0 - thick, FLOOR0), vinyl = (...a) => { slab('vinyl', ...a); const [x1, y1, x2, y2] = a; B.box('f0', 'concrete', x1, x2, y1, y2, FLOOR0 - 0.38, FLOOR0 - 0.05); };
    vinyl(0.4, 0.4, 32.3, 40.25); vinyl(16.6 - d, -4.6 + dz, 31.6 - d, 0.4); vinyl(32.3, 0.4, 45.9, 21.9); vinyl(45.9, 0.4, 55.5, 8.82); B.box('f0', 'concreteLight', 0.4, 32.4, 40.25, 51.5, FLOOR0 - 0.38, FLOOR0 - 0.01); slab('epoxy', 0.4, 40.25, 32.4, 51.5, 0.01);
    B.box('f0', 'tileBasement', 0.92, 7.1, 31.66, 40.05, FLOOR0, FLOOR0 + 0.02);
    // Bare concrete on the outer walls of the unfinished room.
    for (const [a, b, c, e] of [[0.92, 0.94, y1, y2], [0.92, 32, y2 - 0.02, y2], [31.98, 32, y1, y2]]) B.box('f0', 'concrete', a, b, c, e, FLOOR0, CEIL0 + 0.35);
  });
  B.section('basement pole', [], () => B.cyl('f0', 'casing', 19.74, 18, FLOOR0, CEIL0, 1.75 / 12, 1.75 / 12, 32)); // the steel column drawn under the middle of the beam, a 3 1/2" pipe; the next one is inside the storage room's wall
  if (o.walk) B.section('basement ceilings', [d, dz, longMud], () => {
    const lay = (x1, y1, x2, y2) => B.box('lids', 'ceiling', x1, x2, y1, y2, CEIL0, CEIL0 + 0.03);
    // The ceilings along the left wall, raised 16 inches deep at each short high window, between the last joist and the wall.
    const left = (y1, y2) => {
      const top = BRICKS - 0.06, x = 0.92 + 16 / 12, t = 0.03; let at = y1;
      for (const { a, b } of ext1[0].low.filter((w) => w.a > y1 && w.b < y2).sort((m, n) => m.a - n.a)) {
        const p = a - 0.25, q = b + 0.25; lay(0.4, at, 32.3, p); lay(x, p, 32.3, q); at = q;
        B.box('lids', 'ceiling', 0.92, x, p, q, top, top + 0.01); B.box('lids', 'ceiling', x, x + t, p, q, CEIL0, top + 0.01); for (const y of [p - t, q]) B.box('lids', 'ceiling', 0.92, x + t, y, y + t, CEIL0, top + 0.01);
      }
      lay(0.4, at, 32.3, y2);
    };
    left(0.4, 21.9); left(31.45, 40.25); lay(11.58, 21.9, 32.3, 31.45); lay(16.6 - d, -4.6 + dz, 31.6 - d, 0.4); lay(45.9, 0.4, 55.5, 8.82);
    if (longMud) { // lower under the garage's floor
      const { x, y, z } = UNDER, t = 0.04; lay(32.3, 0.4, 45.9, y + t / 2); lay(32.3, y + t / 2, x + t / 2, 21.9); B.box('lids', 'ceiling', x, 45.52, y, 21.85, z, -2.42); B.box('lids', 'ceiling', x, 45.52, y, y + t, -2.42, CEIL0 + 0.02); B.box('lids', 'ceiling', x, x + t, y + t, 21.85, -2.42, CEIL0 + 0.02);
    } else { lay(32.3, 0.4, 45.9, 21.9); B.box('lids', 'ceiling', 44.08, 45.52, 17.9, 21.85, -1.95, CEIL0 + 0.02); } // under the mud room's garage steps, from inside the closet's front wall
    // Open joists over the unfinished room.
    B.box('lids', 'board', 0.9, 32, y1 - 0.05, y2, -0.99, -0.95); for (let x = 1.6; x < 31.9; x += 4 / 3) B.box('lids', 'oak', x - 0.06, x + 0.06, y1, y2, -1.75, -0.98);
    B.box('lids', 'bar', 5, 31, BEAM - 0.7, BEAM + 0.7, -2.55, -1.8); B.box('lids', 'bar', 27.9, 29.6, BEAM, 50.35, -2.55, -1.8); // main duct
    for (const x of [8, 12, 16, 20, 24]) B.box('lids', 'steel', x - 0.02, x + 0.02, BEAM - 0.72, BEAM + 0.72, -2.57, -1.78);
    for (const [m, y] of [['amber', 41.35], ['denim', 41.6], ['pearl', 42]]) B.beam('lids', m, [1.4, y, -1.84], [31.4, y, -1.84], m === 'pearl' ? 0.2 : 0.07, m === 'pearl' ? 0.2 : 0.07); // copper, water and drain pipes
  });
  // Three bare bulbs, each under a joist, along the middle of the open floor between the rear wall and the shelves.
  B.section('storage lights', [], () => { for (const [x, y] of [[5.6, 44.9], [16.27, 44.9], [26.93, 44.9]]) { B.cyl('cans0', 'porcelain', x, y, -1.88, -1.75, 0.2, 0.2, 16); B.place('cans0', 'lamp', new THREE.SphereGeometry(0.13, 16, 12), x, y, -1.98); B.light('bulb', [x, y, -1.98]); } });
}

// Furnace, water heater, electric panel, floor drain and sump.
function furnace({ spot }, generator) {
  const s = spot(28.75, 51.06, REAR); s.round('steel', -0.85, 0.85, 0.5, 2.9, 0.12, 4.6, 0.03); s.box('concrete', -1, 1, 0.35, 3.05, 0, 0.12); for (const z of [1.6, 3.1]) s.box('dark', -0.84, 0.84, 2.895, 2.91, z, z + 0.02); for (let i = 0; i < 6; i++) s.box('dark', -0.5, 0.5, 2.895, 2.915, 3.6 + i * 0.12, 3.65 + i * 0.12);
  s.box('bar', -0.85, 0.85, 0.7, 2.7, 4.6, FLOOR0 * -1 - 2.5); s.box('pearl', -1.05, -0.85, 0.7, 2.6, 0.3, 1.7); s.beam('pearl', [0.6, 0.5, 4.2], [0.6, 0.18, 4.2], 0.2); s.beam('pearl', [0.6, 0.2, 4.2], [0.6, 0.2, 8.4], 0.2);
  const w = spot(23.8, 49.6); w.rod('steel', 0, 0, 0.1, 5.1, 0.86, 28); w.rod('dark', 0, 0, 0, 0.1, 0.7, 20); w.rod('bar', 0, 0, 5.1, 5.16, 0.88, 28); w.rod('bar', 0, 0, 5.16, 8.4, 0.17, 14); for (const [u, m] of [[-0.45, 'amber'], [0.45, 'denim']]) w.rod(m, u, -0.1, 5.1, 8.4, 0.045); w.round('dark', -0.25, 0.25, 0.8, 0.95, 0.9, 1.4, 0.03);
  const p = spot(0.94, 46.4, RIGHT); p.box('board', -1.4, 1.4, 0.005, 0.05, 2.6, 6.8); p.round('metal', -0.6, 0.6, 0.05, 0.36, 3.4, 6, 0.02); p.round('bar', -0.52, 0.52, 0.355, 0.375, 3.5, 5.9, 0.01); p.box('matteBlack', 0.36, 0.42, 0.37, 0.4, 4.6, 4.85); for (const u of [-0.35, 0, 0.3]) p.beam('pearl', [u, 0.15, 6], [u, 0.15, 8.4], 0.06);
  if (generator) { const t = spot(0.94, 48.75, RIGHT); t.round('metal', -0.56, 0.56, 0.01, 0.6, 3.6, 5.5, 0.02); t.round('bar', -0.48, 0.48, 0.595, 0.615, 3.7, 5.4, 0.01); t.box('moss', -0.05, 0.05, 0.615, 0.62, 5.15, 5.2); t.beam('pearl', [0, 0.2, 5.5], [0, 0.2, 8.4], 0.1); t.beam('pearl', [-0.56, 0.2, 4.6], [-1.2, 0.2, 4.6], 0.08); } // its transfer switch, which moves the house over to it
  const f = spot(24.8, 47.9); f.rod('steel', 0, 0, 0.001, 0.012, 0.3, 20); for (const u of [-0.15, 0, 0.15]) f.box('dark', u - 0.03, u + 0.03, -0.2, 0.2, 0.012, 0.014);
  const q = spot(2.3, 49.8); q.rod('matteBlack', 0, 0, 0.001, 0.06, 0.8, 24); q.rod('pearl', 0.2, 0, 0.06, 8.4, 0.08);
  // Internet panel behind the fiber box outside: the fiber comes down its orange conduit at the right, to the box that ends it and the gateway. Under them a patch panel and a switch for the cables from every room, a battery on a shelf, and an outlet. It stays clear of the space in front of and over the electric panel.
  const n = spot(0.94, 42.6, RIGHT); n.box('board', -1.5, 1.5, 0.005, 0.05, 2.9, 6.9);
  n.beam('orange', [1.25, 0.13, 6.2], [1.25, 0.13, 8.9], 0.13); for (const u of [-1.25, -1]) n.beam('orange', [u, 0.13, 6.95], [u, 0.13, 8.9], 0.11); // the other two are for the cables going up, one of them empty for later
  n.round('pearl', 0.98, 1.4, 0.05, 0.17, 5.65, 6.2, 0.03); n.beam('lemon', [1.05, 0.12, 5.66], [0.62, 0.14, 5.5], 0.02); n.round('pearl', 0.22, 0.72, 0.06, 0.38, 5.45, 6.45, 0.05); n.box('moss', 0.44, 0.5, 0.38, 0.384, 6.2, 6.24);
  n.round('matteBlack', -1.3, 0.05, 0.05, 0.32, 5.9, 6.08, 0.01); n.round('metal', -1.3, 0.05, 0.05, 0.5, 5.5, 5.68, 0.01); for (let i = 0; i < 12; i++) { const u = -1.2 + i * 0.1; for (const [z, v] of [[5.99, 0.32], [5.59, 0.5]]) n.box('gap', u - 0.03, u + 0.03, v, v + 0.005, z - 0.035, z + 0.03); if (i % 4 < 3) n.wire('denim', [u, 0.34, 5.97], [u, 0.52, 5.6], 0.016); }
  for (let i = 0; i < 6; i++) n.wire('denim', [-1.28 + i * 0.05, 0.1 + (i % 2) * 0.05, 6.08], [-1.28 + i * 0.05, 0.1 + (i % 2) * 0.05, 7.05], 0.025);
  n.box('metal', -0.95, 0.35, 0.05, 0.62, 3.6, 3.64); n.round('matteBlack', -0.75, 0.15, 0.1, 0.55, 3.64, 4.25, 0.03); n.box('moss', -0.4, -0.2, 0.55, 0.553, 4.05, 4.08); n.round('casing', 0.72, 1.12, 0.05, 0.075, 4.1, 4.5, 0.01); for (const u of [0.83, 1.01]) for (const z of [4.2, 4.4]) n.box('dark', u - 0.03, u + 0.03, 0.075, 0.078, z - 0.04, z + 0.04);
}

function recRoom(B, F, { d, dz, int0 }, o) {
  const { spot } = F;
  B.section('rec room', [o.hardware], () => {
    const tv = 9.65;
    F.mediaConsole(0.92, tv, RIGHT, 6.1, 75); F.sofa(15.2, tv, LEFT, { w: 8.5, d: 3.25, n: 3, m: 'couch' }); F.swivel(8.2, 4.6, FLOOR0, 0.35);
    B.item('table', () => B.slim(() => { const s = spot(8.4, tv); s.round('mantel', -0.95, 0.95, -1.75, 1.75, 1.22, 1.38, 0.05); s.round('mantel', -0.8, 0.8, -1.55, 1.55, 0.35, 0.43, 0.03); for (const u of [-0.78, 0.78]) for (const v of [-1.55, 1.55]) s.beam('mantel', [u, v, 0], [u, v, 1.3], 0.17); }));
    B.item('side', () => B.slim(() => { const s = spot(14.4, 14.45); s.lathe('mantel', 0, 0, 0, [[0.001, 0], [0.55, 0], [0.55, 0.08], [0.12, 0.2], [0.1, 1.75], [0.68, 1.86], [0.7, 1.95], [0.001, 1.95]], 24); F.lamp(s, 0, 0, 1.95, 'clay', 0.9); }));
    B.item('foosball', () => foosball(B, F, spot(24.6, 12.2, RIGHT))); stations(B, F);
    F.bench(15.6, 40.05, REAR, 4, 'leather');
  });
  B.section('game table', [dz], () => {
    const s = spot(23.1, dz - 1.25);
    B.item('table', () => B.slim(() => {
      s.lathe('walnut', 0, 0, 0, [[0.001, 0], [1.05, 0], [1.05, 0.12], [0.3, 0.32], [0.22, 2.1], [0.9, 2.25], [0.001, 2.25]], 28); s.lathe('walnut', 0, 0, 2.25, [[0.001, 0], [1.95, 0], [2.02, 0.08], [2.02, 0.2], [1.75, 0.22], [1.74, 0.18], [0.001, 0.18]], 40); s.rod('moss', 0, 0, 2.44, 2.46, 1.72, 40);
      const r = dice(37); for (const [u, v, m] of [[-0.5, 0.2, 'apple'], [-0.32, 0.36, 'denim'], [-0.62, 0.4, 'pearl'], [0.4, -0.5, 'matteBlack'], [0.58, -0.36, 'apple']]) s.rod(m, u, v, 2.46, 2.5 + r() * 0.12, 0.075, 14);
      for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2 + 0.7; for (const k of [-0.09, 0, 0.09]) s.put('pearl', new THREE.BoxGeometry(0.2, 0.008, 0.29).rotateY(t + k * 2), Math.sin(t + k) * 1.35, Math.cos(t + k) * 1.35, 2.47 + k * 0.05, false); }
      s.put('pearl', new THREE.BoxGeometry(0.2, 0.12, 0.29), 0.1, 0.05, 2.52, false);
    }));
    for (const t of [0, 1, 2, 3].map((k) => Math.PI / 4 + (k * Math.PI) / 2)) { const [x, y] = s.X(Math.sin(t) * 2.35, Math.cos(t) * 2.35); F.chair(x, y, t + Math.PI, { m: 'leather' }); }
    F.bookcase(16.08, dz - 1.6, RIGHT, { w: 3.6, h: 6.5, rows: 5, cols: 1, seed: 85 });
  }, 1 - d);
  B.section('ceiling lights 0', [], () => drum(spot(38.95, 9.4), 'wideDrum', 8.96, 4 / 3)); // bedroom 5; the open room has canned lights
  B.section('basement closet', [int0], () => {
    const y1 = int0.find((w) => w[0] === 'x' && w[1] === 26.41)[2], w = 31.24 - y1; F.closet(7.6, y1 + w / 2, RIGHT, [[w - 2 * PANEL, 'empty']], { d: WALK_IN, h: 6.3, seed: 91 }); F.sconce(F.spot(10.4, 31.24, REAR), 0, 5.7); // a canned light would not fit in the slope under the stairs
  });
}

function foosball(B, F, s) {
  B.slim(() => {
    for (const e of [-1, 1]) { s.round('walnut', e * 2.33 - 0.07, e * 2.33 + 0.07, -1.25, 1.25, 2.05, 3, 0.02); s.round('walnut', -2.33, 2.33, e * 1.2 - 0.06, e * 1.2 + 0.06, 2.05, 3, 0.02); for (const v of [-1, 1]) s.beam('walnut', [e * 2.05, v * 1.02, 0], [e * 2.05, v * 1.02, 2.2], 0.3); }
    s.box('walnut', -2.3, 2.3, -1.2, 1.2, 2.1, 2.3); s.box('moss', -2.27, 2.27, -1.15, 1.15, 2.3, 2.32); s.box('pearl', -0.015, 0.015, -1.15, 1.15, 2.32, 2.323); s.put('pearl', new THREE.TorusGeometry(0.4, 0.013, 4, 32).rotateX(Math.PI / 2).scale(1, 0.2, 1), 0, 0, 2.322);
    [[1], [2], [3], [5], [5], [3], [2], [1]].forEach(([n], i) => {
      const u = -1.96 + i * 0.56, red = [0, 1, 3, 5].includes(i), e = red ? 1 : -1; s.beam('bar', [u, -1.5, 2.83], [u, 1.5, 2.83], 0.05); s.beam('matteBlack', [u, e * 1.5, 2.83], [u, e * 1.82, 2.83], 0.12);
      for (let k = 0; k < n; k++) { const v = ((k + 0.5) / n - 0.5) * 2; s.round(red ? 'apple' : 'denim', u - 0.045, u + 0.045, v - 0.07, v + 0.07, 2.42, 2.92, 0.03); s.ball('oak', u, v, 2.98, 0.055); }
    });
  });
}

function bedroom(B, F, { longMud, rearEgress }, o) {
  const { spot } = F;
  B.section('bedroom 5', [rearEgress], () => {
    F.bed(40.3, 0.91, FRONT, { w: 5, l: 6.67, cover: 'cream' }); for (const x of [36.85, 43.75]) F.nightstand(x, 0.91, FRONT); F.bench(40.3, 9.25, REAR, 4);
    // A desk and a love seat by the window, with nothing in front of the window, as it is the way out.
    F.sofa(49.6, 8.42, REAR, { w: 4.4, d: 2.75, n: 2, m: 'boucle' }); F.desk(49.6, 0.91, FRONT, 3.67, 1.8); F.deskChair(49.6, 3.46, REAR, 'couch');
    // With the window in the rear wall, the bed's usual spot is in front of it, but the owner's layout has it against the wall across from the door.
    if (rearEgress) for (const x of [36.77, 38.82]) F.wovenShade('x', 0.63, x, x + 1.91, FLOOR0 + 7.5); else for (const [y1, y2] of [[3.31, 5.13], [5.4, 7.22]]) F.wovenShade('y', 55.36, y1, y2, FLOOR0 + 7.5);
  });
  B.section('bedroom 5 closet', [longMud], () => {
    F.closetCorner(32.41, 21.83, REAR, RIGHT, [4.28, 2.42], { d: WALK_IN, seed: 101 }); F.closet(32.41, 18.79, RIGHT, [[1.24 - 2 * PANEL, 'shoes']], { d: WALK_IN, seed: 102 });
    if (longMud) { const h = UNDER.z - FLOOR0 - 0.04; F.closet(37.815, 21.83, REAR, [[2, 'folded']], { d: WALK_IN, reach: REACH, seed: 103 }); F.closet(41.495, 21.83, REAR, [[5.11 - 2 * PANEL, 'dresses']], { d: WALK_IN, reach: REACH, h, seed: 103 }); F.closet(44.775, 21.83, REAR, [[1.45 - 2 * PANEL, 'double']], { d: WALK_IN, h, high: false, seed: 104 }); return; } // the right ones fit under the lower ceiling
    F.closet(40.37, 21.83, REAR, [[2, 'folded'], [5.36 - 3 * PANEL, 'dresses']], { d: WALK_IN, reach: REACH, seed: 103 }); F.closet(44.775, 21.83, REAR, [[1.45 - 2 * PANEL, 'double']], { d: WALK_IN, h: 8.28, high: false, seed: 104 }); // the last one fits below the garage steps
  });
  B.section('bath 5', [o.hardware], () => {
    F.toilet(2.4, 31.66, FRONT); F.vanity(5.52, 31.66, FRONT, 3.14, 1.75, [['sink', 24], ['drawers', 12]], { wall: 1 }); F.shower(0.92, 7.1, 40.05 - 8 / 3, 40.05, { tub: 2.5, door: [2.5, 4.96], tiled: ['N', 'S', 'W'], head: [7.1, 40.05 - 4 / 3, LEFT], bottles: [5.2, 40.05, REAR] }); F.towelHook(spot(0.92, 35.3, RIGHT), 0, 5); F.paperHolder(spot(0.92, 33.8, RIGHT), 0);
  });
}

function storage(B, F) {
  B.section('storage room', [], () => {
    const s = F.spot(13.4, 51.06, REAR), v = 0.85, D = 1.7; for (const z of [2, 4, 6]) shelf(s, 18, D, z, 3);
    // Along the front wall, from the right end of the room.
    for (const [i, m] of ['crock', 'crock', 'moss', 'denim'].entries()) bin(s, -7.9 + i * 2, v, 0, 1.8, m, ['apple', 'apple', 'matteBlack', 'matteBlack'][i], 1.15);
    for (const [u, m, h] of [[0.4, 'charcoal', 1.6], [2, 'rust', 1.45], [3.5, 'denim', 1.7]]) suitcase(s, u, v, 0, 1.3, h, m); cooler(s, 5.6, v, 0, 'denim'); cooler(s, 7.7, v, 0, 'apple');
    for (const [i, m] of ['sage', 'sage', 'crock', 'crock', 'charcoal'].entries()) bin(s, -7.9 + i * 2, v, 2, 1.8, m, 'matteBlack', 1.05); for (const [i, m] of ['pearl', 'moss', 'rust', 'denim', 'crock'].entries()) paint(s, 2.1 + i * 0.68, 0.75, 2, m); for (let i = 0; i < 2; i++) bin(s, 6.2 + i * 1.7, v, 2, 1.55, 'denim', 'matteBlack', 1.05);
    roll(s, -7.6, v, 4, 0.45, 2, 'moss', 'matteBlack'); roll(s, -5.2, v, 4, 0.45, 2, 'denim', 'matteBlack'); roll(s, -2.9, v, 4, 0.36, 1.9, 'orange', 'matteBlack'); for (const [i, m] of ['denim', 'moss', 'crock', 'crock', 'crock'].entries()) bin(s, -0.6 + i * 2, v, 4, 1.8, m, 'matteBlack', 1.05);
    for (let i = 0; i < 9; i++) if (i % 4 !== 3) bin(s, -7.9 + i * 1.97, v, 6, 1.75, i % 2 ? 'charcoal' : 'crock', i % 2 ? 'orange' : 'apple', 0.95);
  });
}