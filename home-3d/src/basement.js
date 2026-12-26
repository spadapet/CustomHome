import * as THREE from 'three';
import { CEIL, CEIL0, FLOOR0 } from './plan.js';
import { pieces, FACING, PANEL, REACH } from './pieces.js';
import { bin, cooler, paint, roll, shelf, suitcase } from './tools.js';
import { dice } from './shapes.js';

const { FRONT, RIGHT, REAR, LEFT } = FACING, WALK_IN = 16 / 12, UNFINISHED = [40.46, 51.08], BEAM = 44.6; // the unfinished rooms from y to y, and the middle of the duct that crosses them

// The basement below the house: a rec room, bedroom 5 with its closet and bath, two closets, and the unfinished furnace and storage rooms.
export function basement(B, P, o) {
  const F = pieces(B, 'furn0', FLOOR0, o.hardware);
  shell(B, P, o); B.section('furnace', [], () => furnace(pieces(B, 'f0', FLOOR0))); recRoom(B, F, P); bedroom(B, F, o); storage(B, F);
}

function shell(B, { d, dz }, o) {
  const [y1, y2] = UNFINISHED;
  B.section('basement floors', [d, dz], () => {
    const slab = (m, x1, y1, x2, y2, thick = 0.05) => B.box('f0', m, x1, x2, y1, y2, FLOOR0 - thick, FLOOR0), vinyl = (...a) => { slab('wood', ...a); const [x1, y1, x2, y2] = a; B.box('f0', 'concrete', x1, x2, y1, y2, FLOOR0 - 0.38, FLOOR0 - 0.05); };
    vinyl(0.4, 0.4, 32.3, 40.25); vinyl(16.6 - d, -4.6 + dz, 31.6 - d, 0.4); vinyl(32.3, 0.4, 45.9, 21.9); vinyl(45.9, 0.4, 55.5, 9.4); slab('concreteLight', 0.4, 40.25, 32.4, 51.5, 0.38);
    B.box('f0', 'tile', 0.92, 7.1, 31.66, 40.05, FLOOR0, FLOOR0 + 0.02);
    // Bare concrete on the outer walls of the unfinished rooms.
    for (const [a, b, c, e] of [[0.92, 0.94, y1, y2], [0.92, 10.98, y2 - 0.02, y2], [11.4, 32, y2 - 0.02, y2], [31.98, 32, y1, y2]]) B.box('f0', 'concrete', a, b, c, e, FLOOR0, CEIL0 + 0.35);
    for (const y of [1.25, 18]) { // posts under the first floor's beams; a third is inside the wall of the storage room
      const box = (r, z1, z2) => B.box('f0', 'casing', 19.8 - r, 19.8 + r, y - r, y + r, z1, z2); box(0.25, FLOOR0, CEIL0); box(0.31, FLOOR0, FLOOR0 + 0.6); box(0.31, CEIL0 - 0.3, CEIL0);
    }
  });
  if (o.walk) B.section('basement ceilings', [d, dz, o.dropSteps], () => {
    const lay = (x1, y1, x2, y2) => B.box('lids', 'ceiling', x1, x2, y1, y2, CEIL0, CEIL0 + 0.03);
    lay(0.4, 0.4, 32.3, 21.7); lay(11.58, 21.7, 32.3, 31.45); lay(0.4, 31.45, 32.3, 40.25); lay(16.6 - d, -4.6 + dz, 31.6 - d, 0.4); lay(32.3, 0.4, 45.9, 21.9); lay(45.9, 0.4, 55.5, 9.4);
    if (o.dropSteps) B.box('lids', 'ceiling', 44.1, 45.52, 17.4, 21.52, -1.95, CEIL0 + 0.02); // under the mud room's garage steps
    // Open joists over the unfinished rooms.
    B.box('lids', 'board', 0.9, 32, y1 - 0.05, y2, -0.99, -0.95); for (let x = 1.6; x < 31.9; x += 4 / 3) if (Math.abs(x - 11.19) > 0.3) B.box('lids', 'oak', x - 0.06, x + 0.06, y1, y2, -1.75, -0.98);
    B.box('lids', 'bar', 8.3, 10.98, BEAM - 0.7, BEAM + 0.7, -2.55, -1.8); B.box('lids', 'bar', 11.4, 31, BEAM - 0.7, BEAM + 0.7, -2.55, -1.8); B.box('lids', 'bar', 8.35, 10.05, BEAM, 50.35, -2.55, -1.8); // main duct
    for (const x of [14, 17.5, 21, 24.5, 28]) B.box('lids', 'steel', x - 0.02, x + 0.02, BEAM - 0.72, BEAM + 0.72, -2.57, -1.78);
    for (const [m, y] of [['amber', 41.35], ['denim', 41.6], ['pearl', 42]]) B.beam('lids', m, [1.4, y, -1.84], [31.4, y, -1.84], m === 'pearl' ? 0.2 : 0.07, m === 'pearl' ? 0.2 : 0.07); // copper, water and drain pipes
    for (const [x, y] of [[5.5, 47.6], [16.4, 48], [26.4, 48]]) { B.cyl('lids', 'porcelain', x, y, -1.88, -1.75, 0.2, 0.2, 16); B.place('lids', 'glow', new THREE.SphereGeometry(0.13, 12, 8), x, y, -1.98); }
  });
}

// Furnace, water heater, electric panel, floor drain and sump.
function furnace({ spot }) {
  const s = spot(9.2, 51.06, REAR); s.round('steel', -0.85, 0.85, 0.5, 2.9, 0.12, 4.6, 0.03); s.box('concrete', -1, 1, 0.35, 3.05, 0, 0.12); for (const z of [1.6, 3.1]) s.box('dark', -0.84, 0.84, 2.895, 2.91, z, z + 0.02); for (let i = 0; i < 6; i++) s.box('dark', -0.5, 0.5, 2.895, 2.915, 3.6 + i * 0.12, 3.65 + i * 0.12);
  s.box('bar', -0.85, 0.85, 0.7, 2.7, 4.6, FLOOR0 * -1 - 2.5); s.box('pearl', -1.05, -0.85, 0.7, 2.6, 0.3, 1.7); s.beam('pearl', [0.6, 0.5, 4.2], [0.6, 0.18, 4.2], 0.2); s.beam('pearl', [0.6, 0.2, 4.2], [0.6, 0.2, 8.4], 0.2);
  const w = spot(2.2, 42.7); w.rod('steel', 0, 0, 0.1, 5.1, 0.86, 28); w.rod('dark', 0, 0, 0, 0.1, 0.7, 20); w.rod('bar', 0, 0, 5.1, 5.16, 0.88, 28); w.rod('bar', 0, 0, 5.16, 8.4, 0.17, 14); for (const [u, m] of [[-0.45, 'amber'], [0.45, 'denim']]) w.rod(m, u, -0.1, 5.1, 8.4, 0.045); w.round('dark', -0.25, 0.25, 0.8, 0.95, 0.9, 1.4, 0.03);
  const p = spot(0.94, 46.8, RIGHT); p.box('board', -1.4, 1.4, 0.005, 0.05, 2.6, 6.8); p.round('metal', -0.6, 0.6, 0.05, 0.36, 3.4, 6, 0.02); p.round('bar', -0.52, 0.52, 0.355, 0.375, 3.5, 5.9, 0.01); p.box('matteBlack', 0.36, 0.42, 0.37, 0.4, 4.6, 4.85); for (const u of [-0.35, 0, 0.3]) p.beam('pearl', [u, 0.15, 6], [u, 0.15, 8.4], 0.06);
  const f = spot(5.5, 48); f.rod('steel', 0, 0, 0.001, 0.012, 0.3, 20); for (const u of [-0.15, 0, 0.15]) f.box('dark', u - 0.03, u + 0.03, -0.2, 0.2, 0.012, 0.014);
  const q = spot(2, 50); q.rod('matteBlack', 0, 0, 0.001, 0.06, 0.8, 24); q.rod('pearl', 0.2, 0, 0.06, 8.4, 0.08);
}

function recRoom(B, F, { d, dz, int0 }) {
  const { spot } = F;
  B.section('rec room', [], () => {
    F.patternRug(4.2, 14, 6.6, 15.4); F.mediaConsole(0.92, 10.95, RIGHT, 6.1, 75); F.sofa(15.2, 10.95, LEFT, { w: 8.5, d: 3.25, n: 3, m: 'couch', accents: ['denim', 'cream', 'rust'] }); F.swivel(8.2, 4.6, FLOOR0, 0.35, 'rust'); F.tree(2.3, 1.95, 6);
    B.slim(() => { const s = spot(8.4, 10.95); s.round('mantel', -0.95, 0.95, -1.75, 1.75, 1.22, 1.38, 0.05); s.round('mantel', -0.8, 0.8, -1.55, 1.55, 0.35, 0.43, 0.03); for (const u of [-0.78, 0.78]) for (const v of [-1.55, 1.55]) s.beam('mantel', [u, v, 0], [u, v, 1.3], 0.17); F.stack(s, 0.1, 0.8, 1.38, dice(31), 3); F.pot(s, -0.1, -0.7, 1.38, 0.18, 'porcelain'); s.round('basket', -0.6, 0.6, -1.2, 1.2, 0.43, 0.95, 0.06); });
    B.slim(() => { const s = spot(14.4, 16.2); s.lathe('mantel', 0, 0, 0, [[0.001, 0], [0.55, 0], [0.55, 0.08], [0.12, 0.2], [0.1, 1.75], [0.68, 1.86], [0.7, 1.95], [0.001, 1.95]], 24); F.lamp(s, 0, 0, 1.95, 'clay', 0.9); });
    F.bookcase(31.59, 10.2, LEFT, { w: 7, h: 2.8, rows: 2, cols: 3, seed: 81 }); F.art(spot(31.59, 8.6, LEFT), 'sea', 2.6, 1.9, 5.3); F.art(spot(31.59, 11.8, LEFT), 'hills', 2.6, 1.9, 5.3);
    arcade(B, spot(31.59, 15.8, LEFT), 'denim', 'apple'); arcade(B, spot(31.59, 18.5, LEFT), 'charcoal', 'lemon');
    foosball(B, F, spot(24.6, 12.2, RIGHT)); pingPong(B, spot(25, 29.6));
    F.rug(26.6, 31.4, 35.4, 39.8, 'moss', 'charcoal'); beanbag(B, spot(30.2, 38.6, -2.5), 'denim'); beanbag(B, spot(27.9, 38.2, 2.9), 'rust'); F.bookcase(24.4, 40.05, REAR, { w: 3.2, h: 4.6, rows: 3, seed: 83, kids: true }); F.art(spot(29.2, 40.05, REAR), 'arches', 2.6, 2.2, 5.4);
    F.bench(18.8, 40.05, REAR, 4, 'leather'); F.art(spot(18.8, 40.05, REAR), 'hills', 3, 2, 5.4);
  });
  B.section('game table', [dz], () => {
    const s = spot(23.1, dz - 1.7); F.rug(18.2, 28, dz - 3.9, dz + 0.8, 'charcoal', 'linen');
    B.slim(() => {
      s.lathe('walnut', 0, 0, 0, [[0.001, 0], [1.05, 0], [1.05, 0.12], [0.3, 0.32], [0.22, 2.1], [0.9, 2.25], [0.001, 2.25]], 28); s.lathe('walnut', 0, 0, 2.25, [[0.001, 0], [1.95, 0], [2.02, 0.08], [2.02, 0.2], [1.75, 0.22], [0.001, 0.2]], 40); s.rod('moss', 0, 0, 2.44, 2.46, 1.72, 40);
      const r = dice(37); for (const [u, v, m] of [[-0.5, 0.2, 'apple'], [-0.32, 0.36, 'denim'], [-0.62, 0.4, 'pearl'], [0.4, -0.5, 'matteBlack'], [0.58, -0.36, 'apple']]) s.rod(m, u, v, 2.46, 2.5 + r() * 0.12, 0.075, 14);
      for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2 + 0.7; for (const k of [-0.09, 0, 0.09]) s.put('pearl', new THREE.BoxGeometry(0.2, 0.008, 0.29).rotateY(t + k * 2), Math.sin(t + k) * 1.35, Math.cos(t + k) * 1.35, 2.47 + k * 0.05, false); }
      s.put('pearl', new THREE.BoxGeometry(0.2, 0.12, 0.29), 0.1, 0.05, 2.52, false);
      for (const t of [0, 1, 2, 3].map((k) => Math.PI / 4 + (k * Math.PI) / 2)) { const [x, y] = s.X(Math.sin(t) * 2.35, Math.cos(t) * 2.35); F.chair(x, y, t + Math.PI, { m: 'leather' }); }
    });
    s.rod('brass', 0, 0, CEIL - 0.06, CEIL, 0.28); s.rod('brass', 0, 0, 6.2, CEIL, 0.022, 8); s.lathe('shade', 0, 0, 5.65, [[0.85, 0], [0.6, 0.55], [0.595, 0.55], [0.84, 0]], 32);
    F.bookcase(16.08, dz - 1.6, RIGHT, { w: 3.6, h: 6.5, rows: 5, cols: 1, seed: 85 }); F.art(spot(23.1, dz - 4.09), 'sea', 3.4, 2.3, 5.2);
  }, 1 - d);
  B.section('basement closets', [int0], () => {
    const y1 = int0.find((w) => w[0] === 'x' && w[1] === 26.41)[2], w = 31.24 - y1; F.closet(7.6, y1 + w / 2, RIGHT, [[w - 2 * PANEL, 'bins']], { d: WALK_IN, h: 6.3, seed: 91 });
    const s = F.closet(6.045, 21.5, REAR, [[2.7, 'bins'], [4.1, 'games'], [2.7, 'bins']], { d: WALK_IN, seed: 92 }), r = dice(93), set = ['apple', 'denim', 'lemon', 'moss', 'rust', 'charcoal', 'sage', 'pearl'];
    for (const z of [0, 1.3, 2.6, 3.9, 5.4]) { if (z) s.box('casing', -2.05, 2.05, 0.005, WALK_IN - 0.015, z - 0.1, z); for (let i = 0; i < 4; i++) { const u = -1.53 + i * 1.02; let up = z; for (let k = 0, n = 2 + Math.floor(r() * 3); k < n; k++) { const h = 0.17 + r() * 0.12, m = set[Math.floor(r() * set.length)]; s.round(m, u - 0.42, u + 0.42, 0.25, 1.15, up, up + h - 0.01, 0.01); s.box('pearl', u - 0.25, u + 0.25, 1.15, 1.153, up + 0.05, up + h - 0.06); up += h; } } }
  });
}

function pingPong(B, s) {
  B.slim(() => {
    s.round('denim', -2.5, 2.5, -4.5, 4.5, 2.41, 2.5, 0.015); const line = (u1, u2, v1, v2) => s.box('pearl', u1, u2, v1, v2, 2.5, 2.505); for (const e of [-1, 1]) { line(e * 2.45 - 0.04, e * 2.45 + 0.04, -4.5, 4.5); line(-2.5, 2.5, e * 4.45 - 0.04, e * 4.45 + 0.04); } line(-0.012, 0.012, -4.4, 4.4);
    for (const v of [-3, -0.6, 0.6, 3]) for (const u of [-1.9, 1.9]) s.beam('metal', [u, v, 0], [u, v, 2.42], 0.12); for (const v of [-3, -0.6, 0.6, 3]) s.beam('metal', [-1.9, v, 2.33], [1.9, v, 2.33], 0.12);
  });
  for (const u of [-2.9, 2.9]) s.beam('matteBlack', [u, 0, 2.42], [u, 0, 3.02], 0.06); s.beam('pearl', [-2.9, 0, 2.99], [2.9, 0, 2.99], 0.05); for (let i = 0; i <= 5; i++) s.box('matteBlack', -2.9, 2.9, -0.004, 0.004, 2.54 + i * 0.08, 2.548 + i * 0.08); for (let i = 0; i <= 58; i++) s.box('matteBlack', -2.9 + i * 0.1, -2.892 + i * 0.1, -0.004, 0.004, 2.52, 2.98);
  for (const [u, v, m, t] of [[1.1, 3.6, 'apple', 0.5], [-1.2, -3.5, 'matteBlack', 2.6]]) { s.rod(m, u, v, 2.505, 2.545, 0.26, 24); s.beam('oak', [u, v, 2.53], [u + Math.sin(t) * 0.5, v + Math.cos(t) * 0.5, 2.53], 0.1, 0.05); } s.ball('orange', 0.5, 3.2, 2.57, 0.065);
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

function arcade(B, s, side, trim) {
  const solid = (pts, u1, u2, m) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([v, z]) => new THREE.Vector2(v, z))), { depth: u2 - u1, bevelEnabled: false }); g.rotateY(-Math.PI / 2); s.put(m, g, u2, 0, 0, false); };
  const outline = [[0.05, 0.08], [2.1, 0.08], [2.1, 2.75], [2.45, 3], [2.4, 3.25], [1.7, 3.45], [1.35, 4.85], [1.8, 5.1], [1.8, 5.85], [0.05, 5.85]], inner = [[0.08, 0.02], [2.02, 0.02], [2.02, 2.8], [2.36, 3.03], [2.31, 3.17], [1.62, 3.37], [1.27, 4.82], [1.72, 5.12], [1.72, 5.8], [0.08, 5.8]];
  solid(inner, -1.02, 1.02, 'matteBlack'); for (const e of [-1, 1]) solid(outline, e * 1.07 - 0.05, e * 1.07 + 0.05, side); s.round('glow', -1, 1, 1.72, 1.75, 5.2, 5.72, 0.01); s.round(trim, -0.75, 0.75, 1.75, 1.765, 5.34, 5.58, 0.005);
  s.beam('screen', [0, 1.6, 3.55], [0, 1.31, 4.75], 1.7, 0.03); for (const e of [-0.55, 0.45]) { s.beam('bar', [e, 1.98, 3.28], [e, 1.98, 3.56], 0.035); s.ball('apple', e, 1.98, 3.6, 0.075); for (const [k, m] of [[0.22, trim], [0.38, 'pearl']]) s.rod(m, e + k, 1.95, 3.26, 3.32, 0.055, 14); } s.box('dark', -0.45, 0.45, 2.02, 2.04, 1.2, 2.2); for (const e of [-0.2, 0.2]) s.box('glow', e - 0.05, e + 0.05, 2.04, 2.05, 1.8, 1.95);
}

function beanbag(B, s, m) { B.slim(() => { s.lathe(m, 0, 0, 0, [[0.001, 0], [1.1, 0], [1.32, 0.12], [1.45, 0.4], [1.42, 0.72], [1.25, 1], [0.9, 1.18], [0.4, 1.22], [0.001, 1.2]], 32); s.put(m, new THREE.SphereGeometry(1, 28, 18).scale(1.12, 1.05, 0.62).rotateX(-0.28), 0, -0.72, 1.35); s.sit(0, 0.25, 1.35, [1.7, 0], -0.35); }); }

function bedroom(B, F, o) {
  const { spot } = F;
  B.section('bedroom 5', [], () => {
    F.rug(33.6, 43.9, 12.2, 19.2, 'couch', 'charcoal'); F.bed(38.75, 21.5, REAR, { w: 5, l: 6.67, cover: 'cream', throwOver: 'denim', accents: ['denim', 'rust', 'denim'] }); for (const x of [35.3, 42.2]) F.nightstand(x, 21.5, REAR); F.art(spot(38.75, 21.5, REAR), 'sea', 2.9, 1.9, 6.2); F.bench(38.75, 14.55, REAR, 4);
    F.desk(32, 9.4, RIGHT, 3.67, 1.8); F.deskChair(34.55, 9.4, LEFT, 'couch'); F.art(spot(32, 9.4, RIGHT), 'arches', 2, 2, 5.3); F.bookcase(32, 13.8, RIGHT, { w: 3, h: 4.6, rows: 3, seed: 87 }); F.sofa(45.5, 11.6, LEFT, { w: 4.4, d: 2.75, n: 2, m: 'boucle', accents: ['denim', 'rust'] }); F.tree(33, 20.3, 5.2);
    for (const x of [36.7, 38.75]) F.wovenShade('x', 0.63, x + 0.07, x + 1.98, FLOOR0 + 7.5);
  });
  B.section('bedroom 5 closet', [], () => {
    const run = { d: WALK_IN, reach: REACH };
    F.closet(48.36, 0.91, FRONT, [[2, 'folded'], [2.505, 'dresses']], { ...run, seed: 101 }); F.closetCorner(55.08, 0.91, FRONT, LEFT, [4.28, 2.6], { d: WALK_IN, seed: 102 }); F.closet(55.08, 4.955, LEFT, [[2.64, 'dresses']], { ...run, seed: 103 });
    F.closetCorner(55.08, 9, REAR, LEFT, [4.28, 2.6], { d: WALK_IN, seed: 104 }); F.closet(49.55, 9, REAR, [[2.255, 'shoes']], { d: WALK_IN, seed: 105 }); F.bench(50, 5.5, FRONT, 2.6, 'boucle', 1.3);
  });
  B.section('bath 5', [o.hardware], () => {
    F.toilet(2.4, 31.66, FRONT); F.vanity(5.45, 31.66, FRONT, 3, 1.75, [0]); F.shower(0.92, 7.1, 37, 40.05, { glass: ['E'], tiled: ['N', 'S', 'W'], head: [7.1, 38.5, LEFT] }); F.towel(spot(0.92, 35.3, RIGHT), 0, 1.6, 4.2); F.rug(4, 6.7, 33.9, 35.5, 'cream', 'linen');
  });
}

function storage(B, F) {
  B.section('storage room', [], () => {
    const s = F.spot(22.6, 51.06, REAR), v = 0.85, D = 1.7; for (const z of [2, 4, 6]) shelf(s, 18, D, z, 3);
    // Along the front wall, from the right end of the room.
    for (const [i, m] of ['crock', 'crock', 'moss', 'denim'].entries()) bin(s, -7.9 + i * 2, v, 0, 1.8, m, ['apple', 'apple', 'matteBlack', 'matteBlack'][i], 1.15);
    for (const [u, m, h] of [[0.4, 'charcoal', 1.6], [2, 'rust', 1.45], [3.5, 'denim', 1.7]]) suitcase(s, u, v, 0, 1.3, h, m); cooler(s, 5.6, v, 0, 'denim'); cooler(s, 7.7, v, 0, 'apple');
    for (const [i, m] of ['sage', 'sage', 'crock', 'crock', 'charcoal'].entries()) bin(s, -7.9 + i * 2, v, 2, 1.8, m, 'matteBlack', 1.05); for (const [i, m] of ['pearl', 'moss', 'rust', 'denim', 'crock'].entries()) paint(s, 2.1 + i * 0.68, 0.75, 2, m); for (let i = 0; i < 3; i++) F.basket(s, 5.6 + i * 1.15, 6.6 + i * 1.15, 0.3, 1.45, 2, 0.9);
    roll(s, -7.6, v, 4, 0.45, 2, 'moss', 'matteBlack'); roll(s, -5.2, v, 4, 0.45, 2, 'denim', 'matteBlack'); roll(s, -2.9, v, 4, 0.36, 1.9, 'orange', 'matteBlack'); for (const [i, m] of ['denim', 'moss', 'crock', 'crock', 'crock'].entries()) bin(s, -0.6 + i * 2, v, 4, 1.8, m, 'matteBlack', 1.05);
    for (let i = 0; i < 9; i++) if (i % 4 !== 3) bin(s, -7.9 + i * 1.97, v, 6, 1.75, i % 2 ? 'charcoal' : 'crock', i % 2 ? 'orange' : 'apple', 0.95);
    // Chest freezer and folding tables on the right wall.
    const f = F.spot(31.96, 45.6, LEFT); f.round('casing', -2.2, 2.2, 0.15, 2.45, 0.08, 2.75, 0.05); f.round('casing', -2.24, 2.24, 0.12, 2.5, 2.77, 2.98, 0.05); f.beam('bar', [-0.35, 2.53, 2.82], [0.35, 2.53, 2.82], 0.06); f.box('dark', 1.5, 1.95, 2.45, 2.46, 0.4, 0.7);
    const w = F.spot(30, 40.48); for (const k of [0, 1]) { w.round('pearl', -1.3, 1.3, 0.12 + k * 0.2, 0.26 + k * 0.2, 0.05, 5.9, 0.04); w.beam('metal', [-1.1, 0.28 + k * 0.2, 1], [1.1, 0.28 + k * 0.2, 1], 0.05); }
  });
}