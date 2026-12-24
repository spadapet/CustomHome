import * as THREE from 'three';
import { FLOOR2, CEIL, GARAGE_FLOOR, RECESS, CUBBY, DECK } from './plan.js';
import { pieces, FACING } from './pieces.js';
import { dice } from './shapes.js';

const { FRONT, RIGHT, REAR, LEFT } = FACING;

// Furniture for every room except the family room and the kitchen, which have their own files.
// Measurements are plan feet. A piece against a wall is placed by the middle of its back and the way it faces.
export function rooms(B, P, o) {
  first(B, pieces(B, 'furn', 0, o.hardware), P, o);
  second(B, pieces(B, 'furn2', FLOOR2, o.hardware), P, o);
  if (o.deck) B.section('deck furniture', [], () => deck(pieces(B, 'furn2', DECK.z, o.hardware)));
}

// Row of base cabinets under a stone top. Each part is [from, to, kind, count].
function baseRun(F, s, u1, u2, d, parts, sinks = [], open = false) {
  const top = 2.87, f = s.cab(d - 0.07); s.box('oakDark', u1, u2, 0.02, d - 0.3, 0, 0.36);
  for (const [a, b, kind, n = 1] of parts) {
    const w = (b - a) / n, sink = kind === 'sink', full = open && kind === 'dishwasher' ? 0.36 : open && kind === 'microwave' ? 1.48 : top; s.box('oak', a, b, 0.02, d - 0.07, 0.34, sink ? 1.8 : full); if (sink) s.box('oak', a, b, d - 0.12, d - 0.07, 1.8, top);
    if (kind === 'dishwasher' || kind === 'microwave') {
      const low = kind === 'microwave' ? 1.5 : 0.4, w = s.works(d - 0.08), face = () => { s.round('stainless', a + 0.02, b - 0.02, d - 0.08, d, low, top - 0.03, 0.02); s.beam('bar', [a + 0.2, d + 0.12, top - 0.32], [b - 0.2, d + 0.12, top - 0.32], 0.07); for (const e of [a + 0.3, b - 0.3]) s.beam('bar', [e, d - 0.02, top - 0.32], [e, d + 0.12, top - 0.32], 0.05); if (kind === 'microwave') s.box('blackGlass', a + 0.2, b - 0.2, d - 0.01, d + 0.012, 1.68, 2.3); };
      if (!open) face(); else if (kind === 'dishwasher') { w.shell('steel', [a + 0.02, b - 0.02, low, top - 0.03], 1.8); w.drop(0.08, low, () => { face(); s.box('steel', a + 0.08, b - 0.08, d - 0.12, d - 0.079, low + 0.05, top - 0.08); s.box('charcoal', a + 0.7, a + 1, d - 0.13, d - 0.119, 1.4, 1.8); }); for (const z of [0.55, 1.65]) w.dishes(a + 0.12, b - 0.12, -1.65, -0.1, z, z > 1 ? 4 : 6); }
      else { w.shell('charcoal', [a + 0.02, b - 0.02, low, top - 0.03], 1.7, 0.02); w.pull(1.15, () => { face(); w.tray('porcelain', a + 0.12, b - 0.12, low + 0.08, top - 0.2, 1.4); s.lathe('crock', (a + b) / 2, d - 0.75, low + 0.12, [[0.001, 0], [0.2, 0], [0.36, 0.26], [0.33, 0.26], [0.18, 0.04], [0.001, 0.04]]); }); }
      if (kind === 'microwave') { f.drawers(a, b, [0.36, 1.48]); }
    } else for (let i = 0; i < n; i++) { const p = a + i * w; s.box('gap', p + 0.01, p + w - 0.01, d - 0.07, d - 0.066, 0.36, top); if (kind === 'drawers') f.drawers(p, p + w, [0.36, 1.25, 2.1, top]); else f.doors(p, p + w, 0.36, top, 2.42); }
  }
  F.stoneTop(s, u1, u2, 0.02, d + 0.05, top, sinks);
}
function wallCabinets(s, u1, u2, z1, z2, n, d = 1.12) {
  const f = s.cab(d - 0.07), w = (u2 - u1) / n; s.box('oak', u1, u2, 0.02, d - 0.07, z1, z2); s.box('gap', u1 + 0.01, u2 - 0.01, d - 0.07, d - 0.066, z1, z2); s.box('oak', u1, u2, 0.02, d + 0.04, z2, z2 + 0.14);
  for (let i = 0; i < n; i++) f.doors(u1 + i * w, u1 + (i + 1) * w, z1, z2, z1 + 0.5);
}

function first(B, F, P, o) {
  const { spot } = F, { m, d, dz } = P;

  B.section('dining room', [dz], () => {
    const ty = dz - 1.5, tx = 24.085, s = spot(tx, 1.38 + ty), chairs = [[-1.3, -1.67, FRONT], [1.3, -1.67, FRONT], [-1.3, 1.67, REAR], [1.3, 1.67, REAR], [-3, 0, RIGHT], [3, 0, LEFT]];
    s.round('mantel', -3, 3, -1.67, 1.67, 2.34, 2.5, 0.05); s.round('mantel', -2.75, 2.75, -1.4, 1.4, 2.24, 2.36, 0.03);
    for (const u of [-1.75, 1.75]) { s.round('mantel', u - 0.17, u + 0.17, -1.15, 1.15, 0, 0.2, 0.04); s.round('mantel', u - 0.15, u + 0.15, -1.1, 1.1, 2.08, 2.26, 0.04); for (const k of [-1, 1]) s.beam('mantel', [u, k * 0.95, 0.12], [u, k * 0.3, 2.16], 0.22); }
    s.beam('mantel', [-1.75, 0, 0.62], [1.75, 0, 0.62], 0.2);
    for (const [u, v, turn] of chairs) F.chair(tx + u, 1.38 + ty + v, turn); // half of each seat is under the table
    s.round('linen', -2.3, 2.3, -0.42, 0.42, 2.5, 2.52, 0.005); F.vase(s, 0, 0, 2.52, 0.75, 1.15, 7); for (const [u, h] of [[-0.85, 0.75], [-1.15, 0.5], [0.95, 0.6]]) { s.rod('brass', u, 0, 2.52, 2.58, 0.16); s.rod('candle', u, 0, 2.58, 2.58 + h, 0.05); }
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
    const L = 39.69 - m, R = 55.06, s = spot(0, 0.93), wide = 45.9 - L - 2.1; // `u` is the plan's x
    baseRun(F, s, L, R, 2.05, [[L, L + 2.1, 'drawers'], [L + 2.1, 45.9, 'doors', wide > 5 ? 3 : 2], [45.9, 49.1, 'sink'], [49.1, 51.1, 'dishwasher'], [51.1, 53.1, 'microwave'], [53.1, R, 'doors']], [[47.5, 1.12, 2.4, 1.35]], o.appliances);
    F.faucet(s, 47.5, 0.28, 3.0, 1.15, 0.72);
    for (const [a, b, z] of [[L, 43.95, 4.5], [43.95, 51.04, 3.2], [51.04, R, 4.5]]) s.box('wallTile', a, b, 0, 0.03, 3.0, z);
    wallCabinets(s, L, 43.85, 4.5, 8.1, 2 + (m > 1)); wallCabinets(s, 51.15, R, 4.5, 8.1, 2);
    for (const [u, r, h] of [[L + 0.4, 0.24, 0.72], [L + 0.93, 0.2, 0.58], [L + 1.38, 0.17, 0.46]]) { s.lathe('porcelain', u, 0.62, 3, [[0.001, 0], [r * 0.95, 0], [r, 0.05], [r, h], [0.001, h]]); s.rod('board', u, 0.62, 3 + h, 3 + h + 0.07, r * 1.02, 20); s.ball('brass', u, 0.62, 3.1 + h, 0.045); }
    { // stand mixer
      const u = 42.9, v = 0.85; s.round('sage', u - 0.38, u + 0.72, v - 0.36, v + 0.36, 3, 3.12, 0.06); s.round('sage', u - 0.36, u - 0.02, v - 0.2, v + 0.2, 3.1, 3.95, 0.1); s.round('sage', u - 0.42, u + 0.72, v - 0.21, v + 0.21, 3.85, 4.27, 0.18); s.rod('bar', u + 0.42, v, 3.6, 3.9, 0.05); s.lathe('bar', u + 0.42, v, 3.12, [[0.001, 0], [0.18, 0], [0.33, 0.26], [0.35, 0.5], [0.33, 0.5], [0.001, 0.12]]);
    }
    s.round('walnut', 53.2, 54.7, 0.08, 0.16, 3, 4.2, 0.05); s.round('board', 53.7, 54.55, 0.16, 0.24, 3, 3.85, 0.05); F.pot(s, 49.6, 0.5, 3, 0.18);
    F.box('couch', 43.2, 51.2, 4.3, 6.6, 0.021, 0.05);
  });

  B.section('pantry', [], () => pantry(F, spot(0, 8.9, REAR), -55.06, -CUBBY - 0.05));

  B.section('mud room', [m, P.py, P.closet], () => {
    const s = spot(45.64, 0, LEFT), c1 = 9.83 + P.py, c2 = RECESS - 0.5, from = P.closet.y[1] + 0.42, w = (c2 - from) / 5, D = 45.64 - CUBBY, r = dice(41); // `u` is the plan's y
    s.box('sage', c1, from, 0, D - 0.02, 0, 7.6); s.box('sage', c1, c2, 0, 0.06, 0, 7.6); s.box('sage', c1, c2, 0, 1.5, 7.5, 7.62); s.box('sage', from, c2, 0, D - 0.12, 0, 0.18);
    for (let i = 0; i < 24; i++) s.box('sage', from + (i * (c2 - from)) / 24 + 0.015, from + ((i + 1) * (c2 - from)) / 24 - 0.015, 0.05, 0.085, 1.6, 6.2);
    s.round('board', from, c2, 0.02, D + 0.03, 1.46, 1.6, 0.04); s.box('sage', from, c2, 0, 1.42, 6.2, 6.3); s.box('sage', from, c2, 0.08, 0.13, 5.0, 5.4);
    for (let i = 0; i <= 5; i++) { const u = Math.min(c2 - 0.04, Math.max(from + 0.04, from + i * w)); s.box('sage', u - 0.04, u + 0.04, 0, D - 0.03, 0, 1.46); s.box('sage', u - 0.04, u + 0.04, 0, 1.42, 1.6, 7.5); }
    for (let i = 0; i < 5; i++) {
      const a = from + i * w, u = a + w / 2; F.basket(s, a + 0.12, a + w - 0.12, 0.2, 1.35, 6.3, 0.85); if (i % 2) F.basket(s, a + 0.12, a + w - 0.12, 0.5, D - 0.12, 0.2, 0.95); else F.shoes(s, u, 1.4, 0.2, ['leather', 'charcoal', 'rust'][i / 2]);
      for (const e of [-0.3, 0.3]) { s.beam('brass', [u + e, 0.13, 5.24], [u + e, 0.42, 5.28], 0.05); s.ball('brass', u + e, 0.44, 5.3, 0.055); s.beam('brass', [u + e, 0.13, 5.12], [u + e, 0.3, 5.06], 0.04); }
      if (i !== 2) { F.garment(s, ['denim', 'rust', '', 'moss', 'cream'][i], u, 0.42, 5.2, 2.5 + r() * 0.5, 0.2, true); } else { s.round('leather', u - 0.42, u + 0.42, 0.25, 0.6, 3.5, 4.5, 0.1); for (const e of [-0.28, 0.28]) s.beam('leather', [u + e, 0.42, 4.45], [u + e * 0.4, 0.42, 5.28], 0.06); }
    }
    s.soft('linen', from + w * 2 + 0.05, from + w * 4 - 0.05, 0.16, D - 0.05, 1.58, 1.86, 0.08, 0.03); F.box('couch', 40.3 - m / 2, 42.9 - m / 2, 11.6, 16.6, 0.021, 0.05);
    const west = 39.67 - m; F.art(spot(west, 14.7, RIGHT), 'leaves', 1.7, 2.2, 5.3);
    const [a, b] = P.closet.x; F.closet((a + b) / 2, P.closet.y[0], FRONT, [[b - a, 'long']], { d: 1.65, seed: 11 });
  });

  B.section('kids study', [m], () => {
    for (const [x, kid, k] of [[24.85, 'rust', 1], [28.95, 'moss', -1]]) { F.desk(x, 28.84, REAR, 3.94, 2.1, { m: 'board', leg: 'casing', drawers: k }); F.deskChair(x, 26.05, FRONT, kid); }
    F.art(spot(24.85, 28.84, REAR), 'hills', 2, 2, 5.3); F.art(spot(28.95, 28.84, REAR), 'arches', 2, 2, 5.3);
    F.bookcase(32, 23.9, LEFT, { w: 2.5, d: 1, h: 6, rows: 5, m: 'board', back: 'casing', kids: true, seed: 4 });
    const b = spot(20, 27.2, RIGHT); b.round('board', -1.5, 1.5, 0.01, 0.1, 2, 4.5, 0.02); b.pic('chalk', -1.4, 1.4, 0.105, 2.1, 4.4); b.box('board', -1.4, 1.4, 0.08, 0.3, 2.0, 2.06); for (const [u, m2] of [[-0.6, 'pearl'], [-0.3, 'rust'], [0.1, 'pearl']]) b.beam(m2, [u, 0.2, 2.085], [u + 0.22, 0.2, 2.085], 0.04);
    const r = spot(26.6 - m / 2, 23.75); r.rod('rugEdge', 0, 0, 0.021, 0.04, 2.05, 48); r.rod('knit', 0, 0, 0.03, 0.055, 1.95, 48); r.lathe('leather', 1.0, -0.3, 0.05, [[0.001, 0], [0.7, 0], [0.86, 0.3], [0.8, 0.75], [0.5, 0.95], [0.001, 0.98]], 24); F.stack(r, -0.7, 0.5, 0.055, dice(77), 2, 0.9);
    F.bookcase(29.81 - m, 21.0, LEFT, { w: 2.3, d: 1.05, h: 2.6, rows: 2, m: 'board', back: 'casing', kids: true, seed: 8 }); const t = spot(29.81 - m, 21.0, LEFT); t.lathe('rust', -0.6, 0.55, 2.6, [[0.001, 0], [0.3, 0.02], [0.32, 0.3], [0.001, 0.58]], 16); F.pot(t, 0.55, 0.5, 2.6, 0.17);
  });

  B.section('guest room', [o.appliances], () => {
    F.shower(20, 23, 29.25, 34.42, { glass: [['S', 31, 34.42]], tiled: ['N', 'E', 'W', ['S', 29.25, 31]], head: [21.5, 29.25, FRONT] });
    F.washer(20.02, 36.61, RIGHT, { open: o.appliances }); F.washer(20.02, 36.61, RIGHT, { z0: 3.22, open: o.appliances });
    F.closet(27.5, 36.745, RIGHT, [[2.3, 'double'], [1.53, 'shelves']], { d: 1.4, seed: 21 }); F.closet(30.48, 34.83, FRONT, [[3.04, 'long']], { d: 1.45, seed: 22 });
    F.bed(32, 46.1, LEFT, { w: 5, l: 6.65, cover: 'cream', throwOver: 'moss', accents: ['rust', 'linen', 'rust'] }); for (const y of [42.65, 49.55]) F.nightstand(32, y, LEFT);
    F.art(spot(32, 45.9, LEFT), 'hills', 2.9, 1.9, 6.2); F.mediaConsole(20, 45.8, RIGHT, 4.2, 50); F.swivel(21.75, 49.25, 0, -0.55, 'rust');
  });

  B.section('guest bath', [o.hardware], () => {
    F.vanity(26, 29.25, FRONT, 5.12, 1.85, [0]); F.toilet(30.4, 29.25, FRONT); F.art(spot(30.4, 29.25), 'sea', 1.5, 1.9, 5.1); F.towel(spot(27.7, 34.42, REAR), 0, 1.4, 4.3); F.rug(24.3, 27.7, 31.5, 33.2, 'cream', 'linen');
  });

  B.section('library', [], () => { // two plain desks on different walls, so nobody sits side by side
    const desk = { setup: 'work', drawers: 0 };
    F.desk(8.2, 38.08, FRONT, 4.6, 2.25, desk); F.deskChair(8.2, 41.15, REAR); F.art(spot(8.2, 38.08), 'hills', 3, 1.9, 5.7);
    F.desk(1.2, 45.95, RIGHT, 4.6, 2.25, desk); F.deskChair(4.27, 45.95, LEFT);
    elliptical(spot(1.98, 40.9, FRONT)); F.patternRug(5.7, 10.3, 42.9, 47.2); F.sofa(7.9, 50.65, REAR, { w: 5, d: 2.8, n: 2, m: 'cream', accents: ['rust', 'moss'] }); F.tree(11.95, 49.75, 5.6);
  });

  B.section('foyer', [o.hardware], () => {
    const s = spot(19.58, 45.3, LEFT); s.put('brass', new THREE.CylinderGeometry(1.25, 1.25, 0.08, 48).rotateX(Math.PI / 2), 0, 0.05, 5.3); s.put('mirror', new THREE.CylinderGeometry(1.19, 1.19, 0.03, 48).rotateX(Math.PI / 2), 0, 0.09, 5.3);
    F.patternRug(15.1, 18, 40.6, 47.4); F.bench(13.6, 40, RIGHT, 2.8, 'leather', 1.2); F.art(spot(13.58, 40, RIGHT), 'arches', 1.9, 2.4, 5.2);
    const u = spot(19.1, 42.85); u.lathe('basket', 0, 0, 0, [[0.001, 0], [0.33, 0], [0.36, 1.5], [0.31, 1.5], [0.28, 0.1], [0.001, 0.1]]); for (const [a, k] of [['rust', 0.12], ['denim', -0.1]]) { u.beam(a, [k, 0, 0.1], [k * 2, k, 2.3], 0.13); u.beam('walnut', [k * 2, k, 2.3], [k * 2.3, k * 1.2, 2.85], 0.05); }
    F.toilet(2.7, 31.66, FRONT); F.vanity(5.55, 31.66, FRONT, 2.84, 1.65, [0]); F.art(spot(2.7, 31.66), 'leaves', 1.5, 1.9, 5.1); F.towel(spot(3.6, 37.67, REAR), 0, 1.4, 4.3, 'linen');
    F.closet(10.46, 31.66, FRONT, [[3.04, 'long'], [3.04, 'long']], { d: 1.6, seed: 31, set: ['charcoal', 'denim', 'rust', 'couch', 'moss', 'leather'] });
  });

  B.section('garage', [], () => garage(F, spot));
}

// White-backed open shelves, stocked. `s` faces the room.
function pantry(F, s, u1, u2) {
  const r = dice(53), n = 4, w = (u2 - u1) / n, D = 1.1, H = [0.2, 1.75, 3.05, 4.2, 5.35, 6.5, 7.5]; s.box('casing', u1, u2, 0, 0.04, 0, 7.6); s.box('casing', u1, u2, 0, D - 0.08, 0, 0.16);
  for (let i = 0; i <= n; i++) { const u = Math.min(u2 - 0.04, Math.max(u1 + 0.04, u1 + i * w)); s.box('casing', u - 0.04, u + 0.04, 0, D, 0, 7.58); }
  for (const z of H) s.box('board', u1, u2, 0.03, D + 0.01, z - 0.07, z);
  const jar = (u, z, k) => { const c = ['cream', 'amber', 'boucle', 'rust', 'walnut', 'pearl'][Math.floor(r() * 6)]; s.rod(c, u, D * 0.55, z, z + k * 0.78, 0.18, 14); s.rod('crystal', u, D * 0.55, z + k * 0.78, z + k, 0.18, 14); s.rod('board', u, D * 0.55, z + k, z + k + 0.07, 0.17, 14); };
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) {
    const a = u1 + i * w + 0.12, b = a + w - 0.24, z = H[j], tall = H[j + 1] - z - 0.15, kind = j < 1 || j === 5 ? 'basket' : ['jars', 'cans', 'boxes', 'jars', 'dishes'][(i * 2 + j) % 5];
    if (kind === 'basket') for (let k = 0; k < 2; k++) F.basket(s, a + (k * (b - a)) / 2 + 0.03, a + ((k + 1) * (b - a)) / 2 - 0.03, 0.12, D - 0.06, z, Math.min(1.05, tall * 0.8));
    else if (kind === 'jars') for (let u = a + 0.24; u < b - 0.15; u += 0.45) jar(u, z, 0.5 + Math.floor(r() * 3) * 0.12);
    else if (kind === 'cans') for (let u = a + 0.16; u < b - 0.1; u += 0.3) for (let k = 0; k < (r() > 0.35 ? 2 : 1); k++) { s.rod(['rust', 'moss', 'cream', 'denim'][Math.floor(r() * 4)], u, D * 0.6, z + k * 0.37 + 0.03, z + k * 0.37 + 0.33, 0.128, 14); s.rod('bar', u, D * 0.6, z + k * 0.37, z + k * 0.37 + 0.36, 0.125, 14); }
    else if (kind === 'boxes') for (let u = a; u < b - 0.2;) { const t = 0.2 + r() * 0.35, h = Math.min(tall, 0.6 + r() * 0.4); s.box(['rust', 'cream', 'moss', 'boucle', 'denim', 'leather'][Math.floor(r() * 6)], u, Math.min(b, u + t), 0.25, D - 0.12, z, z + h); u += t + 0.03; }
    else for (const u of [a + 0.45, b - 0.5]) for (let k = 0; k < 6; k++) s.rod(k % 2 ? 'porcelain' : 'crock', u, D * 0.52, z + k * 0.07, z + k * 0.07 + 0.055, 0.4, 24);
  }
}

function elliptical(s) { // faces the rear windows, 5'-5" x 1'-10"
  for (const v of [-2.5, 2.3]) s.round('dark', -0.85, 0.85, v - 0.12, v + 0.12, 0, 0.2, 0.06); s.beam('charcoal', [0, -2.5, 0.22], [0, 2.3, 0.22], 0.26, 0.2);
  s.put('charcoal', new THREE.CylinderGeometry(0.88, 0.88, 0.5, 32).rotateZ(Math.PI / 2), 0, 1.6, 1.15); s.put('bar', new THREE.CylinderGeometry(0.56, 0.56, 0.53, 32).rotateZ(Math.PI / 2), 0, 1.6, 1.15);
  s.beam('charcoal', [0, 1.75, 1.6], [0, 1.0, 4.7], 0.24); s.put('matteBlack', new THREE.BoxGeometry(1.25, 0.85, 0.12).rotateX(0.35), 0, 0.98, 4.95, false); s.put('screen', new THREE.BoxGeometry(1.08, 0.66, 0.02).rotateX(0.35), 0, 0.912, 4.975, false);
  for (const [u, k] of [[-0.58, 1], [0.58, -1]]) {
    s.beam('bar', [u * 0.6, -2.3, 0.4], [u * 0.6, 0.2, 0.55 + k * 0.2], 0.12); s.beam('bar', [u * 0.7, 0.2, 0.55 + k * 0.2], [u * 0.65, 1.5, 1.15 + k * 0.45], 0.12); s.round('dark', u * 0.65 - 0.24, u * 0.65 + 0.24, -0.9 + k * 0.35, 0.3 + k * 0.35, 0.66 + k * 0.1, 0.78 + k * 0.1, 0.05);
    s.beam('bar', [u * 1.1, 1.1, 0.9], [u * 1.2, 1.0 - k * 0.1, 3.4], 0.1); s.beam('dark', [u * 1.2, 1.0 - k * 0.1, 3.35], [u * 1.3, 0.55 - k * 0.35, 5.2], 0.13);
  }
}

function garage(F, spot) {
  const g = GARAGE_FLOOR, r = dice(67);
  { // workbench with a pegboard, in the corner in front of the car
    const s = spot(35.62, 22.42, FRONT, g); s.round('board', -3, 3, 0.02, 2, 2.95, 3.15, 0.03); for (const u of [-2.85, -0.6, 2.85]) for (const v of [0.2, 1.82]) s.box('metal', u - 0.08, u + 0.08, v - 0.08, v + 0.08, 0, 2.95); s.box('board', -2.9, -0.6, 0.1, 1.9, 0.6, 0.7);
    for (const u of [-2.3, -1.25]) s.round('basket', u - 0.45, u + 0.45, 0.3, 1.7, 0.7, 1.55, 0.05); s.round('rust', -0.45, 2.7, 0.15, 1.85, 0.35, 2.85, 0.04); for (const [a, b] of [[0.45, 1.2], [1.28, 1.95], [2.03, 2.4], [2.48, 2.78]]) { s.box('dark', -0.38, 2.63, 1.84, 1.856, a - 0.02, b + 0.02); s.round('rust', -0.36, 2.61, 1.84, 1.89, a, b, 0.01); s.beam('bar', [-0.1, 1.93, b - 0.07], [2.35, 1.93, b - 0.07], 0.05); }
    s.box('slat', -2.9, 2.9, 0.01, 0.06, 3.7, 6.5); for (let i = 0; i < 9; i++) { const u = -2.5 + i * 0.62, z = 6.1 - (i % 3) * 0.12; s.beam(['rust', 'walnut', 'dark'][i % 3], [u, 0.14, z], [u, 0.14, z - 0.55], 0.11); s.beam('bar', [u, 0.14, z - 0.5], [u, 0.14, z - 1.1 - (i % 2) * 0.35], 0.06); if (i % 4 === 1) s.round('metal', u - 0.27, u + 0.27, 0.08, 0.24, z - 1.3, z - 1.08, 0.03); }
    for (let i = 0; i < 5; i++) s.rod(['amber', 'crystal', 'steel'][i % 3], -2.6 + i * 0.34, 0.35, 3.15, 3.5, 0.12); s.round('dark', 1.7, 2.5, 0.5, 1.1, 3.15, 3.55, 0.05); s.rod('bar', 0.6, 1.7, 3.15, 3.55, 0.12);
  }
  { // steel shelving
    const s = spot(46.27, 13.5, RIGHT, g); for (const u of [-3.5, 0, 3.5]) for (const v of [0.08, 1.52]) s.box('metal', u - 0.05, u + 0.05, v - 0.05, v + 0.05, 0, 7);
    for (const z of [0.4, 2.3, 4.2, 6.1]) { s.box('board', -3.5, 3.5, 0.04, 1.58, z, z + 0.08); for (const v of [0.05, 1.55]) s.beam('metal', [-3.5, v, z - 0.04], [3.5, v, z - 0.04], 0.07, 0.14); for (let i = 0; i < 4; i++) { const u = -2.62 + i * 1.75, h = 0.9 + r() * 0.35, c = ['denim', 'charcoal', 'sage', 'basket'][Math.floor(r() * 4)]; if (r() < 0.12) continue; s.round(c, u - 0.72, u + 0.72, 0.15, 1.45, z + 0.08, z + 0.08 + h, 0.06); s.round(c === 'basket' ? 'boucle' : 'dark', u - 0.76, u + 0.76, 0.11, 1.49, z + 0.08 + h, z + 0.17 + h, 0.03); } }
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
    const [u, v, z] = at(w), ring = (m, r, t, n) => s.put(m, new THREE.TorusGeometry(r, t, n, 36).rotateY(Math.PI / 2), u, v, z); ring('dark', R * k - 0.07, 0.07, 8); ring('bar', R * k - 0.17, 0.03, 6);
    for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 8, e = R * k - 0.16; s.beam('bar', [u, v - Math.cos(t) * e, z - Math.sin(t) * e], [u, v + Math.cos(t) * e, z + Math.sin(t) * e], 0.014); }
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
    F.bed(0.92, 9.2, RIGHT, { w: 5, l: 6.67, cover: 'cream', throwOver: 'rust', accents: ['moss', 'rust', 'moss'] }); for (const y of [5.4, 13]) F.nightstand(0.92, y, RIGHT, { w: 1.8 });
    F.bench(8.45, 9.2, RIGHT, 4); F.mediaConsole(16.92, 8.8, LEFT, 4.2, 55); F.tree(15.85, 2.1, 5.8);
    F.swivel(3.0, 19.35, up, -1.05, 'moss'); F.swivel(7.5, 19.35, up, -2.1, 'rust'); sideTable(F, spot(5.25, 19.9)); F.art(spot(5.25, 21.5, REAR), 'sea', 3.6, 2.4, 5.7);

    F.shower(23.67, 27.67, 10.66, 16.66, { glass: [['N', 10.66, 14.2], 'E'], tiled: ['S', 'W'], head: [27.67, 13.3, LEFT], bench: [23.95, 27.64, 15.35, 16.63] }); tub(F, spot(0, 16.66, REAR), -23.67, -17.34);

    F.closet(29.57, 0.91, FRONT, [[2.96, 'double']], { d: 1.65, seed: 51 }); F.closet(32.6, 0.91, FRONT, [[1.55, 'drawers'], [1.55, 'drawers']], { d: 1.65, h: 3.62, seed: 52 }); F.closet(34.8, 0.91, FRONT, [[1.3, 'shelves']], { d: 1.65, seed: 53 });
    F.closet(37.08, 7.58, LEFT, [[2.64, 'shelves'], [2.6, 'long'], [2.9, 'shoes'], [2.6, 'double'], [2.58, 'shelves']], { d: 1.6, seed: 54 }); F.closet(31.77, 14.25, REAR, [[2.46, 'double'], [2.45, 'long'], [2.45, 'double']], { d: 1.45, seed: 55 }); F.closet(28.09, 4.35, RIGHT, [[3.3, 'shelves']], { d: 1, seed: 56 });
    F.bench(32.4, 5.9, FRONT, 2.8, 'boucle', 1.8); { const s = spot(32.6, 0.91), z = 3.62; s.round('mantel', -0.9, 0.1, 0.5, 1.2, z, z + 0.05, 0.02); s.rod('amber', -0.62, 0.8, z + 0.05, z + 0.38, 0.09); s.rod('crystal', -0.3, 0.85, z + 0.05, z + 0.28, 0.08); F.vase(s, 0.95, 0.75, z, 0.5, 0.8, 4); }
    F.closet(32.585, 14.66, FRONT, [[3, 'bins'], [2.98, 'bins'], [3, 'bins']], { d: 1.4, seed: 57 });
    F.mirror(spot(28.09, 11.77, RIGHT), 0, 1.75, 0.45, 6.95); // full length, between the closet door and the hanging clothes
  });

  B.section('loft', [], () => {
    F.patternRug(18.9, 27.9, 19.9, 27); F.mediaConsole(23.4, 17.08, FRONT, 6.1, 75); F.sofa(23.4, 28.4, REAR, { w: 8, d: 3.25, n: 3 }); F.swivel(28.1, 21.9, up, -2.45, 'moss'); F.tree(18.35, 18.2, 6);
    F.bookcase(37.08, 26.8, LEFT, { w: 4.2, h: 2.8, rows: 2, cols: 2, seed: 12 }); F.art(spot(37.08, 26.8, LEFT), 'hills', 3, 2.2, 5.3);
  });

  B.section('bedroom 2', [], () => {
    F.bed(41.7, 12.07, FRONT, { cover: 'cream', throwOver: 'denim', accents: ['denim', 'rust'], head: 'mantel' }); F.nightstand(44.9, 12.07, FRONT); F.art(spot(41.7, 12.07), 'arches', 2.4, 2.4, 5.7); F.wovenShade('x', 11.79, 45.54, 48.77, up + 7.5);
    F.desk(43.6, 24.83, REAR, 4, 1.8); F.deskChair(43.6, 22.3, FRONT, 'couch'); F.art(spot(43.6, 24.83, REAR), 'sea', 2.6, 1.9, 5.3); F.bookcase(49.66, 18.3, LEFT, { w: 4.2, h: 2.8, rows: 2, cols: 2, seed: 13 }); topper(F, spot(49.66, 18.3, LEFT));
    F.closet(55.08, 24.33, LEFT, [[2.5, 'double'], [2.5, 'long']], { d: 1.6, seed: 61 }); F.closet(51.77, 26.83, REAR, [[1.68, 'shelves'], [1.7, 'shoes']], { d: 1.3, seed: 62 });
  });

  B.section('master bath and bath 2', [o.hardware], () => {
    F.vanity(17.34, 4.93, RIGHT, 7.94, 1.83, [2.83, -2.77], { mirrorTop: 7 }); F.rug(19.8, 21.9, 1.9, 8, 'cream', 'linen'); linenCabinet(spot(24.25, 2.02, LEFT)); F.toilet(26.2, 0.91, FRONT); F.towel(spot(26.1, 7.33), 0, 2, 4.4);
    F.vanity(55.08, 13.85, LEFT, 3.5, 1.75, [0]); F.toilet(55.08, 17, LEFT); F.shower(50.08, 55.08, 18.41, 21.41, { glass: ['E'], tiled: ['N', 'S', 'W'], head: [55.08, 19.9, LEFT] }); F.rug(51.1, 53.1, 12.6, 15.1, 'cream', 'linen'); F.towel(spot(50.08, 16.7, RIGHT), 0, 1.5, 4.3);
  });

  B.section('laundry', [P.bay5, o.hardware, o.appliances], () => {
    const s = spot(0, 25.27); baseRun(F, s, 37.52, 44.5, 2.05, [[37.52, 40.2, 'sink'], [40.2, 42.35, 'drawers'], [42.35, 44.5, 'doors']], [[38.85, 1.12, 1.9, 1.3]]); F.faucet(s, 38.85, 0.28, 3, 1.05, 0.68); for (const x of [45.72, 48.32]) F.washer(x, 25.27, FRONT, { open: o.appliances });
    s.box('wallTile', 37.52, 49.64, 0, 0.03, 3, 4.75); wallCabinets(s, 37.52, 49.64, 4.75, 7.9, 5); F.folded(s, 42.0, 1.1, 3, 1.15, 0.95, 4, dice(5), ['cream', 'linen', 'couch']); s.rod('porcelain', 43.4, 0.6, 3, 3.6, 0.2); s.rod('board', 43.4, 0.6, 3.6, 3.67, 0.2); s.rod('amber', 40.45, 0.45, 3, 3.5, 0.11); F.basket(s, 47.7, 49.0, 0.7, 1.9, 3.22, 0.7);
    const x = (P.bay5[0] + P.bay5[1]) / 2, b = spot(x, 33.2, REAR); for (const u of [-1.6, 0, 1.6]) { F.basket(b, u - 0.68, u + 0.68, 0.15, 1.35, 0, 1.6); b.soft('linen', u - 0.6, u + 0.6, 0.22, 1.28, 1.3, 1.75, 0.15, 0.08); } F.rug(39.6, 47.6, 28.2, 30.6, 'couch', 'charcoal');
    const f = spot(55.06, 29.75, LEFT); f.round('steel', -0.95, 0.95, 0.1, 2.5, 0.05, 4.8, 0.03); f.box('dark', -0.8, 0.8, 2.49, 2.51, 0.5, 0.56); f.box('dark', -0.8, 0.8, 2.49, 2.51, 2.3, 2.34); f.box('steel', -0.75, 0.75, 0.3, 2.3, 4.8, CEIL);
  });

  B.section('bedrooms 3 and 4', [], () => {
    F.bed(32, 46.9, LEFT, { cover: 'linen', throwOver: 'moss', accents: ['moss', 'cream'], head: 'couch' }); F.nightstand(32, 43.65, LEFT, { shade: 'crock' }); F.art(spot(32, 46.9, LEFT), 'leaves', 2, 2.4, 6.1); F.desk(19.5, 43.6, RIGHT, 4, 1.8); F.deskChair(22.05, 43.6, LEFT, 'moss'); F.art(spot(19.5, 43.6, RIGHT), 'hills', 2.6, 1.9, 5.3);
    F.bookcase(25.4, 38.08, FRONT, { w: 4.2, h: 2.8, rows: 2, cols: 2, seed: 14 }); topper(F, spot(25.4, 38.08));
    F.closet(16.3, 45.54, FRONT, [[2.8, 'double'], [2.78, 'double']], { d: 1.6, seed: 71 }); F.closet(13.5, 49.2, RIGHT, [[1.88, 'shelves'], [1.86, 'long']], { d: 1.4, seed: 72 });

    F.bed(0.92, 45.75, RIGHT, { cover: 'cream', throwOver: 'rust', accents: ['rust', 'denim'], head: 'mantel' }); F.nightstand(0.92, 42.5, RIGHT, { shade: 'denim' }); F.art(spot(0.92, 45.75, RIGHT), 'sea', 2.8, 2.1, 5.8); F.desk(13.09, 47.4, LEFT, 4, 1.8); F.deskChair(10.55, 47.4, RIGHT, 'rust'); F.art(spot(13.09, 47.4, LEFT), 'arches', 2, 2, 5.3);
    F.bookcase(8, 37.07, FRONT, { w: 4.2, h: 2.8, rows: 2, cols: 2, seed: 15 }); topper(F, spot(8, 37.07));
    F.closet(16.3, 40.49, FRONT, [[2.8, 'double'], [2.78, 'shelves']], { d: 1.6, seed: 73 }); F.closet(19.09, 43.62, LEFT, [[2.94, 'double']], { d: 1.4, seed: 74 });
    F.closet(10.84, 34.16, RIGHT, [[2.48, 'linens'], [2.48, 'linens']], { d: 0.95, seed: 75 });
  });

  B.section('window seats and baths 3 and 4', [P.bay3, P.bay4, o.hardware], () => {
    const seat = (bay, m, accents) => { const x = (bay[0] + bay[1]) / 2; F.windowSeat(x, 52.08, REAR, 5.8, m, accents); for (const k of [-1, 0]) F.wovenShade('x', 52.3, x + k * 2.72 + 0.07, x + (k + 1) * 2.72 - 0.07, up + 8); };
    seat(P.bay3, 'boucle', ['moss', 'rust', 'cream']);
    F.shower(22.5, 25.5, 32.66, 37.66, { glass: ['S'], tiled: ['N', 'E', 'W'], head: [24, 32.66, FRONT] }); F.toilet(27.2, 32.66, FRONT); F.vanity(30.33, 32.66, FRONT, 3.3, 1.75, [0]); F.towel(spot(27.1, 37.66, REAR), 0, 1.6, 4.3); F.rug(28.9, 31.6, 34.8, 36.5, 'cream', 'linen');
    seat(P.bay4, 'couch', ['rust', 'denim', 'cream']);
    F.shower(7.42, 10.42, 31.66, 36.66, { glass: ['N'], tiled: ['S', 'E', 'W'], head: [8.92, 31.66, FRONT] }); F.toilet(6.2, 31.66, FRONT); F.vanity(2.66, 31.66, FRONT, 3.44, 1.75, [0]); F.towel(spot(5.6, 36.66, REAR), 0, 1.6, 4.3); F.rug(1.4, 4, 33.8, 35.5, 'cream', 'linen');
  });
}

function topper(F, s) { F.lamp(s, -1.5, 0.52, 2.8, 'crock', 0.8); F.pot(s, 1.45, 0.52, 2.8, 0.2); F.stack(s, 0.2, 0.55, 2.8, dice(83), 3, 0.9); }
function sideTable(F, s) { s.lathe('mantel', 0, 0, 0, [[0.001, 0], [0.62, 0], [0.62, 0.08], [0.14, 0.22], [0.1, 1.75], [0.78, 1.88], [0.8, 1.96], [0.001, 1.96]], 28); F.lamp(s, 0, -0.1, 1.96, 'clay', 0.9); F.stack(s, 0.3, 0.42, 1.96, dice(29), 2, 0.55); }
function linenCabinet(s) { const f = s.cab(1.0); s.box('oak', -1.05, 1.05, 0.02, 1.0, 0.3, 7.4); s.box('oakDark', -1.02, 1.02, 0.02, 0.8, 0, 0.32); s.box('gap', -1.04, 1.04, 1.0, 1.004, 0.32, 7.38); f.doors(-1.05, 1.05, 2.1, 7.38, 3.6); f.drawers(-1.05, 1.05, [0.32, 1.22, 2.1]); }
// Built-in tub in a tiled alcove. `u1` is the shower end, where a tiled wall stands as tall as the shower glass.
function tub(F, s, u1, u2) {
  const h = 1.78, t = 0.1, front = 2.46, w = 0.35, a = u1 + w, mid = (a + u2) / 2, half = (u2 - a) / 2 - 0.3, v1 = 0.42, v2 = front - 0.24, H = 7;
  s.box('wallTile', u1, a, 0, front, 0, H); s.box('quartz', u1 - 0.02, a + 0.02, 0, front + 0.02, H, H + 0.08);
  s.box('wallTile', a, u2, 0, 0.03, h, H); s.box('wallTile', u2 - 0.03, u2, 0.03, front, h, H); for (const [p, q, d1, d2] of [[a, u2, 0, 0.05], [u2 - 0.05, u2, 0, front]]) s.box('quartz', p, q, d1, d2, H, H + 0.05);
  s.box('wallTile', a, u2, front - 0.1, front, 0, h);
  // Stone deck with a rounded opening, and the tub hanging in it.
  const oval = (T, g, r) => { const [x, y] = [half - g, (v2 - v1) / 2 - g], p = new T(); p.moveTo(-x + r, -y); p.lineTo(x - r, -y); p.absarc(x - r, -y + r, r, -Math.PI / 2, 0); p.lineTo(x, y - r); p.absarc(x - r, y - r, r, 0, Math.PI / 2); p.lineTo(-x + r, y); p.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); p.lineTo(-x, -y + r); p.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return p; };
  const ring = (m, shape, hole, z1, z2) => { shape.holes.push(hole); s.put(m, new THREE.ExtrudeGeometry(shape, { depth: z2 - z1, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), mid, (v1 + v2) / 2, z1, false); };
  const y1 = (v1 + v2) / 2 - front - 0.03, y2 = (v1 + v2) / 2, e = (u2 - a) / 2; // the shape's y points to the wall
  ring('quartz', new THREE.Shape([[-e, y1], [e, y1], [e, y2], [-e, y2]].map(([x, y]) => new THREE.Vector2(x, y))), oval(THREE.Path, 0, 0.45), h, h + t);
  ring('porcelain', oval(THREE.Shape, -0.07, 0.5), oval(THREE.Path, 0.07, 0.4), h + t, h + t + 0.05); ring('porcelain', oval(THREE.Shape, 0.01, 0.44), oval(THREE.Path, 0.07, 0.4), 0.3, h + t);
  s.put('porcelain', new THREE.ExtrudeGeometry(oval(THREE.Shape, 0.04, 0.4), { depth: 0.06, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), mid, (v1 + v2) / 2, 0.3, false); s.rod('brass', a + 0.95, (v1 + v2) / 2, 0.36, 0.38, 0.1);
  F.faucet(s, a + 1.3, 0.2, h + t, 0.75, 0.62);
  s.round('walnut', mid + 0.35, mid + 0.95, v1 - 0.2, v2 + 0.2, h + t + 0.05, h + t + 0.12, 0.02); s.rod('candle', mid + 0.65, v1 + 0.3, h + t + 0.12, h + t + 0.4, 0.1); F.folded(s, mid + 0.65, 1.55, h + t + 0.12, 0.5, 0.6, 2, dice(3), ['cream', 'linen']);
  // Shelf set into the back wall.
  s.box('quartz', mid - 0.75, mid + 0.75, 0.03, 0.06, 3.6, 4.7); s.box('slatBack', mid - 0.68, mid + 0.68, 0.05, 0.065, 3.67, 4.63); for (const [u, m, k] of [[-0.45, 'amber', 0.45], [-0.2, 'porcelain', 0.38], [0.35, 'moss', 0.42]]) s.rod(m, mid + u, 0.12, 3.67, 3.67 + k, 0.07);
}

function deck(F) { // seating outside the loft door
  F.rug(38.4, 47.4, 35.6, 42.6, 'couch', 'charcoal'); F.sofa(42.9, 43.2, REAR, { w: 7, d: 2.9, n: 3, m: 'linen', accents: ['rust', 'moss', 'rust'] });
  for (const [x, turn] of [[40.2, 0.9], [45.6, 2.2]]) F.swivel(x, 37.2, DECK.z, turn, 'moss'); sideTable(F, F.spot(42.9, 37)); F.tree(48.9, 42.9, 5.5, 'crock'); F.tree(36.9, 42.9, 5, 'crock');
}
