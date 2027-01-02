import * as THREE from 'three';
import { lathed, roundedBox } from './builder.js';
import { fronts, GAP } from './cabinets.js';
import { cushion, shapes } from './shapes.js';
import { appliance } from './appliances.js';
import { CEIL } from './plan.js';
import { essa, soapPump } from './pieces.js';
import * as holds from './cookware.js';

const G = 'furn', TOE = 0.35, BASE = 2.87, TOP = 3.02, HIGH = CEIL - 0.04; // toe kick, cabinet top, counter top, tall cabinet top
const WALL = 0.91; // inside face of the rear wall
const WIDTHS = [6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36]; // of standard cabinets, in inches
const standard = (space, least = 6) => (WIDTHS.filter((w) => w >= least && w / 12 <= space + 0.01).at(-1) ?? 0) / 12; // the widest one that fits. What is left becomes a filler
const SLAB = 0.03; // stone on the walls, thinner than the door and window trim

export function kitchen(B, plan, o) {
  // Everything here is placed from where the mud room's wall used to be, and moved to where it stands.
  const slide = -plan.m, P = { m: 0, d: plan.d + slide, sink: plan.sink + slide };
  const k = 39.25 - P.m; // cooktop wall
  const { box, round, lathe, rod, glow } = shapes(B, G);

  // Works on one cabinet face. `u` runs along the face, `d` is the distance out from it, and `dir` is the way it faces.
  const face = (dir, at, deep) => {
    const s = dir[0] === '-' ? -1 : 1, alongX = dir[1] === 'y', X = (u, d) => (alongX ? [u, at + s * d] : [at + s * d, u]);
    const put = (m, u1, u2, d1, d2, z1, z2, shape = box, r) => {
      const [a, b] = [at + s * d1, at + s * d2].sort((p, q) => p - q);
      alongX ? shape(m, u1, u2, a, b, z1, z2, r) : shape(m, a, b, u1, u2, z1, z2, r);
    };
    // Stands a piece of hardware on the face. It is drawn facing +z.
    const turn = { '+y': 0, '-y': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[dir];
    const mount = (m, geo, u, d, z, smooth) => B.place(G, m, geo.rotateY(turn), ...X(u, d), z, smooth);
    return fronts(B, G, o.hardware, { put, mount, round, at: X, deep });
  };
  const open = o.appliances;
  // One appliance on the face at `y`, which faces toward `way` along y.
  const works = (f, y, way) => appliance(B, (u, d) => [u, y + way * d], 0, { put: Object.assign((...a) => f.put(...a), { group: G }), turn: (m, u, d, z, pts) => lathe(m, u, y + way * d, z, pts) }, open);
  // A plate or box across a face, with openings cut for the appliances and cabinets that are open or can be opened.
  const cut = (f, y, way, m, [a, b, z1, z2], d1, d2, holes) => (holes.length ? B.panel(G, m, [a, b, z1, z2], holes, ...[y + way * d1, y + way * d2].sort((p, q) => p - q)) : f.put(m, a, b, d1, d2, z1, z2));
  const ROWS = [TOE, 1.35, 2.35, BASE];

  // Stone on both walls, cut around the openings and the window.
  const passages = [[3.34, 6], ...(plan.longMud ? [] : [[16.34, 19]])], wx = [32.21 - P.sink, 38.54 - P.sink], x0 = 31.13 - P.d;
  B.section('kitchen stone', [P.d, P.sink, plan.longMud], () => {
    let y = WALL;
    for (const [a, b] of passages) { box('quartz', k - SLAB, k, y, a - 0.05, 0, CEIL); box('quartz', k - SLAB, k, a - 0.05, b + 0.05, 8.05, CEIL); y = b + 0.05; } // it ends under the trim
    box('quartz', k - SLAB, k, y, 19.4, 0, CEIL);
    box('quartz', x0, wx[0] - 0.05, WALL, WALL + SLAB, 0, CEIL); box('quartz', wx[1] + 0.05, k, WALL, WALL + SLAB, 0, CEIL);
    box('quartz', wx[0] - 0.05, wx[1] + 0.05, WALL, WALL + SLAB, 0, 3.45); box('quartz', wx[0] - 0.05, wx[1] + 0.05, WALL, WALL + SLAB, 8.05, CEIL);
  }, slide);

  B.section('sink wall', [P.d, P.sink, o.undermount, o.sinkLamps, o.hardware, open], sinkRun, slide);
  B.section('cooktop wall', [o.hardware], cooktopRun, slide);
  B.section('ovens and fridge', [o.hardware, open], tallBank, slide);
  B.section('island', [o.hardware], island, slide);

  function sinkRun() {
    const back = WALL + SLAB, at = 2.93, s = (wx[0] + wx[1]) / 2, [a, b] = [s - 1.5, s + 1.5], dw = b + 2, f = face('+y', at, at - back), under = o.undermount;
    // Left of the sink: drawers at the dining room's end, then an 18" pull-out for trash and recycling right beside it. Right of the dish drawers: the widest pull-out or drawers that fit in the corner.
    const trash = a - 1.5, end = trash - standard(trash - x0, 9), spare = standard(k - dw), corner = dw + spare;
    f.body(x0, a, TOE, BASE); f.body(a, b, TOE, 2); box('oak', a, b, at - 0.06, at, under && B.opens ? 2.35 : 2, under ? BASE : 2.08); const tub = open || B.walk ? [[(b + dw) / 2 - 0.97, (b + dw) / 2 + 0.97, TOE + 0.02, BASE - 0.03]] : [], holes = B.opens && spare ? [...tub, [dw + 0.03, corner - 0.03, TOE + 0.03, BASE - 0.03]] : tub; cut(f, at, 1, 'oak', [b, k, TOE, BASE], back - at, 0, holes);
    box('oakDark', x0 + 0.02, k, back, at - 0.25, 0, TOE);
    f.gap(x0 + 0.02, a, TOE, BASE); f.gap(a, b, TOE, under ? BASE : 2.08); cut(f, at, 1, 'gap', [b, k, TOE, BASE], 0, 0.004, holes);
    f.filler(x0, end, TOE, BASE); f.drawers(end, trash, ROWS, 1, { holds: [holds.towels, holds.wraps, holds.flatware] }); f.pullOut(trash, a, TOE, BASE, ROWS[2], holds.bins); if (under) { f.front(a, b, 2.35, BASE); f.doors(a, b, TOE, 2.35, 1.9, 2, 1.98, 0, holds.cleaning, holds.sinkRack); } else f.doors(a, b, TOE, 2.08, 1.65, 2, 1.98, 0, holds.cleaning, holds.sinkRack);
    dishDrawers(f, b, dw, at, tub);
    if (spare >= 1) f.drawers(dw, corner, ROWS, 1, { holds: [holds.towels, holds.towels, holds.wraps] }); else if (spare) f.pullOut(dw, corner, TOE, BASE, ROWS[2], holds.cloths); f.filler(corner, k, TOE, BASE);

    const lip = at + 0.11, rim = 1.42; B.note('counter', { name: 'Sink counter', long: k - x0, deep: lip - WALL, top: TOP }); B.note('dishwasher', { name: 'Dish drawers', w: dw - b, h: BASE - TOE }); B.name('dishDrawers', G, [b, back], [dw, at + (open ? 1.9 : 0.27)], TOE, BASE); B.note('sink', { name: under ? 'Undermount sink' : 'Apron sink', w: b - a });
    if (under) undermount(s, back, lip, rim); else {
      round('quartz', x0 - 0.05, a, back, lip, BASE, TOP, 0.025); round('quartz', b, k - SLAB, back, lip, BASE, TOP, 0.025); box('quartz', a - 0.03, b + 0.03, back, rim, BASE, TOP);
      // Apron sink, one deep bowl.
      const t = 0.09, out = at + 0.2, top = TOP - 0.015;
      round('porcelain', a, b, out - t - 0.03, out, 2.08, top); round('porcelain', a, a + t, rim, out - 0.02, 2.08, top); round('porcelain', b - t, b, rim, out - 0.02, 2.08, top); round('porcelain', a, b, rim, rim + t, 2.08, top);
      box('porcelain', a + 0.03, b - 0.03, rim + 0.03, out - 0.05, 2.1, 2.2); rod('steel', s, 2.2, 2.2, 2.215, 0.12); rod('dark', s, 2.2, 2.21, 2.222, 0.07);
    }

    // Bronze faucet, and a matching soap dispenser built into the counter.
    const y1 = 1.18, soap = s - 0.55; essa({ put: (m, g, x, y, z) => B.place(G, m, g, x, y, z) }, s, y1, TOP); B.use({ kind: 'sink', at: [s, y1 + 0.772], z: TOP + 0.73, low: under ? 2.1 : 2.215, out: [0, 1] });
    soapPump({ rod, beam: (...p) => B.beam(G, ...p) }, soap, y1, TOP);

    // To the right of the faucet, on the counter behind the sink: a bronze caddy with slats, so that what stands in it drains and dries.
    const [c1, c2, c3, c4, wet] = [s + 0.42, s + 1.24, 1.0, 1.32, TOP + 0.05]; box('bronze', c1, c2, c3, c4, TOP + 0.005, TOP + 0.02); for (const [p, q, r, t] of [[c1, c2, c3, c3 + 0.02], [c1, c2, c4 - 0.02, c4], [c1, c1 + 0.02, c3, c4], [c2 - 0.02, c2, c3, c4]]) box('bronze', p, q, r, t, TOP + 0.005, TOP + 0.13); for (let i = 0; i < 9; i++) box('bronze', c1 + 0.06 + i * 0.085, c1 + 0.085 + i * 0.085, c3 + 0.02, c4 - 0.02, wet - 0.012, wet);
    round('lemon', c1 + 0.05, c1 + 0.4, 1.12, 1.185, wet, wet + 0.23, 0.02); box('moss', c1 + 0.055, c1 + 0.395, 1.185, 1.205, wet + 0.005, wet + 0.225); // sponge, on its edge
    const cup = (x, r, h) => lathe('porcelain', x, 1.16, wet, [[0.001, 0], [r, 0], [r, h], [r - 0.015, h], [r - 0.015, 0.02], [0.001, 0.02]]); cup(c2 - 0.21, 0.13, 0.3);
    B.beam(G, 'board', [c2 - 0.24, 1.16, wet + 0.03], [c2 - 0.31, 1.14, wet + 0.62], 0.035); lathe('board', c2 - 0.315, 1.14, wet + 0.6, [[0.001, 0], [0.085, 0.01], [0.085, 0.05], [0.001, 0.07]]); lathe('pearl', c2 - 0.315, 1.14, wet + 0.665, [[0.001, 0], [0.075, 0], [0.085, 0.09], [0.001, 0.09]]); // dish brush
    B.beam(G, 'steel', [c2 - 0.18, 1.17, wet + 0.03], [c2 - 0.13, 1.18, wet + 0.62], 0.016); lathe('pearl', c2 - 0.13, 1.18, wet + 0.56, [[0.001, 0], [0.06, 0.03], [0.075, 0.1], [0.075, 0.34], [0.05, 0.42], [0.001, 0.44]]); // bottle brush
    B.note('caddy', { x: [c1, c2], y: [c3, c4], sink: rim, faucet: s });


    dishRack(k - SLAB - 1 / 12 - 16.93 / 12, back + 0.08);

    // Fabric-shade lights on both sides of the window.
    if (o.sinkLamps) for (const [p, q] of [[x0, wx[0] - 0.29], [wx[1] + 0.29, k - SLAB]]) {
      const x = (p + q) / 2, z = 6.15, yy = back + 0.27, r = Math.min(0.19, (q - p) / 2 - 0.02);
      box('brass', x - 0.06, x + 0.06, back, back + 0.03, z - 0.5, z + 0.42); B.beam(G, 'brass', [x, back, z - 0.36], [x, yy, z - 0.36], 0.035); rod('brass', x, yy, z - 0.38, z + 0.36, 0.018);
      lathe('shade', x, yy, z, [[r * 0.98, -0.28], [r, -0.28], [r, 0.28], [r * 0.98, 0.28], [r * 0.96, -0.28]]);
      glow('y', back + 0.004, [p, q], [TOP, CEIL], [x, z], 1.7, 2.6); B.light('sconce', [x, yy, z]);
      if (q > k - 0.1) glow('x', k - SLAB - 0.004, [WALL, passages[0][0] - 0.3], [TOP, CEIL], [yy, z], 2.1, 2.5);
      glow('z', TOP + 0.004, [Math.max(x0, x - 1), Math.min(k - SLAB, x + 1)], [back, 2.9], [x, yy], 1, 1.4);
    }
  }

  // The Jouzevic dish rack the owner chose, in the corner of the counter, its left rear corner at (x, y): white coated wire with wooden handles, 16.93" x 12" x 5.5", on its own drain tray.
  // The listing gives its size and parts. Its pictures could not be opened, so the bend of the wires is a guess.
  function dishRack(x, y) {
    const [w, d, tall] = [16.93 / 12, 1, 5.51 / 12], m = 'casing', z = TOP + 0.004, low = z + 0.085, high = z + 0.31, e = 0.035, [x1, x2, y1, y2] = [x + e, x + w - e, y + e, y + d - e], wire = (p, q) => B.wire(G, m, p, q, 0.017), bar = (p, q) => B.beam(G, m, p, q, 0.026);
    B.note('dishRack', { x: [x, x + w], y: [y, y + d] }); B.name('dishRack', G, [x, y], [x + w, y + d], TOP, TOP + 0.9);
    box(m, x, x + w, y, y + d, z, z + 0.014); for (const [p, q, r, s] of [[x, x + w, y, y + 0.016], [x, x + w, y + d - 0.016, y + d], [x, x + 0.016, y, y + d], [x + w - 0.016, x + w, y, y + d]]) box(m, p, q, r, s, z, z + 0.055);
    for (const h of [low, high]) { for (const v of [y1, y2]) bar([x1, v, h], [x2, v, h]); for (const u of [x1, x2]) bar([u, y1, h], [u, y2, h]); } for (const u of [x1, x2]) for (const v of [y1, y2]) bar([u, v, z + 0.014], [u, v, high]);
    for (let i = 1; i < 11; i++) { const u = x1 + (i * (x2 - x1)) / 11; wire([u, y1, low], [u, y2, low]); for (const v of [y1, y2]) wire([u, v, low], [u, v, high]); } for (let i = 1; i < 6; i++) for (const u of [x1, x2]) wire([u, y1 + (i * (y2 - y1)) / 6, low], [u, y1 + (i * (y2 - y1)) / 6, high]);
    for (const u of [x1, x2]) { const mid = y + d / 2; for (const v of [mid - 0.24, mid + 0.24]) bar([u, v, high], [u, v, z + tall - 0.03]); B.place(G, 'board', new THREE.CylinderGeometry(0.036, 0.036, 0.52, 16).rotateX(Math.PI / 2), u, mid, z + tall - 0.036); }
    // Slots with plates and two bowls, then glasses and a mug upside down, and the two cutlery cups at the end.
    const slot = (i) => x1 + 0.055 + i * 0.112; for (let i = 0; i < 8; i++) for (const v of [y + 0.3, y + 0.7]) wire([slot(i) - 0.03, v, low], [slot(i) - 0.03, v, low + 0.17]); for (const v of [y + 0.3, y + 0.7]) wire([x1, v, low], [x2, v, low]);
    const standing = (mat, u, r) => B.place(G, mat, lathed([[0.001, 0], [r * 0.6, 0], [r, 0.05], [r * 0.6, 0.025], [0.001, 0.025]]).rotateZ(-Math.PI / 2 + 0.1), u, y + d / 2, low + r + 0.01), over = (mat, u, v, r, h) => lathe(mat, u, v, low + 0.012, [[r - 0.015, 0], [r, 0], [r * 0.82, h], [0.001, h], [0.001, h - 0.02], [r * 0.8 - 0.015, h - 0.02], [r - 0.015, 0]]);
    for (let i = 0; i < 4; i++) standing('porcelain', slot(i), 0.42); for (let i = 4; i < 6; i++) standing('crock', slot(i), 0.33);
    const g = slot(7) + 0.06; for (const v of [0.2, 0.48]) over('crystal', g, y + v, 0.115, 0.4); over('porcelain', g, y + 0.79, 0.125, 0.3);
    for (const [j, v] of [0.29, 0.69].entries()) {
      const u = x2 - 0.15, c = y + v; lathe(m, u, c, low + 0.012, [[0.001, 0], [0.12, 0], [0.12, 0.35], [0.105, 0.35], [0.105, 0.02], [0.001, 0.02]]);
      for (const [i, h] of [0.6, 0.54, 0.64].entries()) { const p = u + (i - 1) * 0.05, q = c + (i % 2 ? 0.05 : -0.03), top = p + (i - 1) * 0.03; B.beam(G, 'steel', [p, q, low + 0.05], [top, q, low + h], 0.022); if (j) box('steel', top - 0.012, top + 0.012, q - 0.028, q + 0.028, low + h - 0.02, low + h + 0.1); else B.place(G, 'steel', new THREE.SphereGeometry(1, 10, 7).scale(0.02, 0.06, 0.036), top, q, low + h + 0.04); }
    }
  }

  // One counter with a rounded cutout, and the bowl hung below it.
  function undermount(s, back, lip, rim) {
    const w = 1.3, front = 2.7, deep = 2.08, x1 = x0 - 0.05, x2 = k - SLAB;
    const path = (P, l, r, p, q, c) => { // rounded rectangle in plan, with y flipped to suit the turn below
      const g = new P(); g.moveTo(r - c, -p); g.lineTo(l + c, -p); g.quadraticCurveTo(l, -p, l, -p - c); g.lineTo(l, -q + c); g.quadraticCurveTo(l, -q, l + c, -q);
      g.lineTo(r - c, -q); g.quadraticCurveTo(r, -q, r, -q + c); g.lineTo(r, -p - c); g.quadraticCurveTo(r, -p, r - c, -p); return g;
    };
    const slab = (m, shape, z1, z2, e = 0) => {
      const g = new THREE.ExtrudeGeometry(shape, { depth: z2 - z1 - 2 * e, bevelEnabled: e > 0, bevelSize: e, bevelOffset: -e, bevelThickness: e, bevelSegments: 3, curveSegments: 10 });
      B.place(G, m, g.rotateX(-Math.PI / 2), 0, 0, z1 + e, false);
    };
    const top = path(THREE.Shape, x1, x2, back, lip, 0.03); top.holes.push(path(THREE.Path, s - w, s + w, rim, front, 0.12)); slab('quartz', top, BASE, TOP, 0.012);
    const i = 0.015, t = 0.07, bowl = path(THREE.Shape, s - w - t, s + w + t, rim - t, front + t, 0.18); bowl.holes.push(path(THREE.Path, s - w - i, s + w + i, rim - i, front + i, 0.13)); slab('porcelain', bowl, deep - 0.06, BASE);
    slab('porcelain', path(THREE.Shape, s - w - t, s + w + t, rim - t, front + t, 0.18), deep - 0.06, deep);
    const y = (rim + front) / 2; rod('steel', s, y, deep, deep + 0.015, 0.14); rod('dark', s, y, deep + 0.01, deep + 0.022, 0.08);
  }

  // Fisher & Paykel DD24DT4DX2: a tall drawer over a shorter one, 23 9/16 in wide in a 24 in space.
  function dishDrawers(f, u1, u2, at, tub) {
    const c = (u1 + u2) / 2, h = 23.5625 / 24, top = BASE - 0.015, split = top - 17.45 / 12;
    const w = works(f, at, 1); if (tub.length) w.shell('charcoal', tub[0], 1.9, 0.02);
    cut(f, at, 1, 'matteBlack', [u1, u2, TOE, BASE], 0, 0.01, tub); f.put('matteBlack', c - h, c + h, 0, 0.07, split - 0.03, split + 0.003); f.put('matteBlack', c - h, c + h, -0.25, -0.235, 0, TOE);
    for (const [z1, z2, far] of [[TOE, split - 0.027, 1.6], [split, top, 0.95]]) w.pull(far, () => {
      if (tub.length) { w.tray('steel', c - 0.9, c + 0.9, z1 + 0.1, z2 - 0.12, 1.75); w.dishes(c - 0.8, c + 0.8, -1.65, -0.1, z1 + 0.16, z1 > 1 ? 3 : 8); }
      f.put('stainless', c - h, c + h, 0.01, 0.075, z1, z2);
      const z = z2 - 2.75 / 12, y = at + 0.2, bar = new THREE.CylinderGeometry(0.021, 0.021, 21.3 / 12, 20); bar.rotateZ(Math.PI / 2);
      B.place(G, 'bar', bar, c, y, z);
      for (const u of [c - 0.8, c + 0.8]) f.put('bar', u - 0.02, u + 0.02, 0.07, 0.2, z - 0.014, z + 0.014);
      const dial = new THREE.CylinderGeometry(0.021, 0.021, 0.012, 24), ring = new THREE.CylinderGeometry(0.026, 0.026, 0.006, 24); dial.rotateX(Math.PI / 2); ring.rotateX(Math.PI / 2);
      B.place(G, 'bar', dial, c + 0.82, at + 0.078, z2 - 0.107); B.place(G, 'dark', ring, c + 0.82, at + 0.076, z2 - 0.107); f.put('dark', c + 0.855, c + 0.875, 0.075, 0.077, z2 - 0.112, z2 - 0.102);
      if (z1 > 1) towel(c - 0.3, y, z);
    });
  }

  // Dish towel thrown over the upper drawer's handle, with a crooked hem. It ends above the lower drawer, so that one still opens.
  function towel(x, y, z) {
    const w = 0.86; for (const [out, long, skew] of [[0.036, 1.14, 0.07], [-0.036, 0.86, -0.05]]) {
      const g = cushion(w, long, 0.022, 0.01, 0, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const down = Math.max(0, 0.5 - p.getY(i) / long), u = p.getX(i); p.setXYZ(i, u * (1 - 0.1 * down) + 0.03 * down, p.getY(i) + u * skew * down, p.getZ(i) + (Math.cos(u * 17 + 0.6) + 1) * 0.013 * down * Math.sign(out)); }
      g.computeVertexNormals(); B.place(G, 'denim', g, x, y + out, z + 0.012 - long / 2);
    }
    B.place(G, 'denim', new THREE.CylinderGeometry(0.046, 0.046, w, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), x, y, z + 0.004);
  }

  function cooktopRun() {
    const wall = k - SLAB, at = k - 2.0, [a, b] = [6.42, 15.92], c = (a + b) / 2, f = face('-x', at, wall - at);
    f.body(a, b, TOE, BASE); box('oakDark', at + 0.25, wall, a + 0.02, b - 0.02, 0, TOE); f.gap(a + 0.02, b - 0.02, TOE, BASE);
    // 24", 15", 36", 15" and 24" fill the 9'-6" exactly, with the pots under the cooktop and what is grabbed while cooking on both sides of it.
    // Wolf wants 2" of air between the cooktop, which is 2" deep, and anything under it that burns, so that drawer is shallow.
    f.drawers(a, a + 2, ROWS, 1, { holds: [holds.leftovers, holds.mixing, holds.knives] }); f.pullOut(a + 2, c - 1.5, TOE, BASE, ROWS[2], holds.fryingPans);
    f.drawers(c - 1.5, c + 1.5, ROWS, 1, { holds: [holds.pots, holds.bigPans, holds.turners], low: [, , BASE - 0.27] });
    f.pullOut(c + 1.5, b - 2, TOE, BASE, ROWS[2], holds.trays); f.drawers(b - 2, b, ROWS, 1, { holds: [holds.dutchOvens, holds.bakingDishes, holds.mitts] });
    round('quartz', at - 0.12, wall, a - 0.04, b + 0.04, BASE, TOP, 0.025); B.note('counter', { name: 'Cooktop counter', long: b - a + 0.08, deep: k - at + 0.12, top: TOP });

    // Wolf induction cooktop, 36" x 21": five zones, a touch screen at the front right, and steel along the front and back. The marks are placed by inches from its left end and its back.
    const [p, q] = [k - 1.97, k - 0.22], z = TOP + 0.03, mark = (m, u1, u2, v1, v2, up = 0.003) => box(m, q - v2 / 12, q - v1 / 12, c - 1.5 + u1 / 12, c - 1.5 + u2 / 12, z - 0.005, z + up);
    round('blackGlass', p + 0.035, q - 0.035, c - 1.495, c + 1.495, TOP - 0.01, z, 0.012); for (const x of [p, q - 0.042]) box('steel', x, x + 0.042, c - 1.5, c + 1.5, TOP - 0.01, z - 0.004); B.name('cooktop', G, [p, c - 1.5], [q, c + 1.5], TOP - 0.01, z);
    mark('cooktop', 0.7, 35.3, 1, 20);
    for (const [u, v, w, d] of [[2.3, 2.1, 8.1, 7.8], [12.55, 2.1, 8.1, 7.8], [2.3, 11.1, 8.1, 7.8], [12.55, 11.1, 8.1, 7.8], [22.6, 2.1, 10.95, 10.65]]) for (const [a, b, e, g] of [[0, w, 0, 0.15], [0, w, d - 0.15, d], [0, 0.15, 0.15, d - 0.15], [w - 0.15, w, 0.15, d - 0.15]]) mark('screen', u + a, u + b, v + e, v + g, 0.008);
    for (const u of [6.27, 16.52]) mark('screen', u, u + 0.15, 9.85, 11.15, 0.008); // the pairs that join into one large zone
    mark('screen', 27.3, 33.55, 15.3, 19, 0.008); mark('screen', 25.35, 25.95, 18.35, 18.95, 0.008); mark('zone', 25.5, 25.8, 18.5, 18.8, 0.013);

    // Plaster hood between two-tier wall cabinets.
    const h = 2, hood = k - 1.75, low = 5.75, u = face('-x', k - 1.0, 1 - SLAB), z1 = TOP + 20 / 12, z2 = z1 + 3; // 20" above the counter, like the prep kitchen: 36" cabinets with 15" ones above
    B.note('hood', { w: 2 * h, deep: k - hood, z: low, gap: low - TOP, cooktop: 3, upper: z1 - TOP });
    round('hood', hood, wall, c - h, c + h, low + 0.24, HIGH, 0.03); round('hood', hood - 0.05, wall, c - h + 0.001, c + h - 0.001, low, low + 0.27, 0.025);
    box('steel', hood + 0.25, wall - 0.2, c - 1.5, c + 1.5, low - 0.02, low + 0.01); B.light('hood', [k - 0.95, c, low - 0.03], [0, 1.2]);
    for (const [y1, y2] of [[a, c - h], [c + h, b]]) {
      u.body(y1, y2, z1, HIGH); u.gap(y1 + 0.02, y2 - 0.02, z1, HIGH - 0.1);
      u.doors(y1, y2, z1, z2, z1 + 0.42, 2, undefined, 0, y1 === a ? holds.drinks : holds.spices); u.doors(y1, y2, z2, HIGH - 0.1, z2 + 0.38); u.put('oakAcross', y1, y2, 0, 0.075, HIGH - 0.1, HIGH);
      const m = (y1 + y2) / 2;
      box('lamp', k - 0.62, k - 0.5, y1 + 0.3, y2 - 0.3, z1 - 0.03, z1); B.light('under', [k - 0.56, m, z1 - 0.04], [0, (y2 - y1) / 2 - 0.3]);
      glow('z', TOP + 0.004, [at - 0.1, wall], [a, b], [k - 0.75, m], 1.5, 1.9); glow('x', wall - 0.004, [a, b], [TOP, z1], [m, z1 - 0.2], 1.8, 1.7);
    }
    glow('x', wall - 0.004, [a, b], [TOP, low], [c, low - 0.9], 2.2, 2.1); glow('z', TOP + 0.004, [at - 0.1, wall], [a, b], [k - 1, c], 1.3, 2.4);
  }

  // Freezer and refrigerator behind oak panels, side by side, with the ovens at the end by the cooktop wall.
  function tallBank() {
    const at = 19.5, back = 21.84, a = k - 9, e = 0.06, f = face('-y', at, back - at), mid = 2.76, split = 7.02, steam = 42.3125, speed = 62.1875, [low, high] = [1.37, 5.22]; // tops of the two ovens in inches, and the bay around them
    box('oakDark', a, k, at + 0.25, back, 0, TOE); f.put('oakAcross', a, k, 0, 0.075, HIGH - 0.1, HIGH);
    const second = a + e * 2 + 3, o1 = second + 3 + e, o2 = o1 + mid, w = 0.13, works1 = works(f, at, -1);
    B.note('tall', { long: 9, deep: back - at, fridge: [3, split - TOE], ovens: [mid - 2 * w, high - low, low] });
    const inside = open || B.walk, cold = inside ? [a + e, second].map((x) => [x + 0.02, x + 2.98, TOE + 0.02, split - 0.02]) : [], hot = inside ? [[speed, 240, 625], [steam, 240, 805]].map(([top, p, q]) => [(o1 + o2) / 2 - 1, (o1 + o2) / 2 + 1, top / 12 - (q * 29.75) / 12000, top / 12 - (p * 29.75) / 12000]) : [];
    const holes = [...cold, ...hot, ...(B.opens ? [[a + e, a + e + 3, split, HIGH - 0.1], [second, second + 3, split, HIGH - 0.1], [o1, o2, split, HIGH - 0.1], [o1, o2, high, split], [o1, o2, TOE, low]].map(([p, q, s, t]) => [p + 0.03, q - 0.03, s + 0.03, t - 0.03]) : [])];
    cut(f, at, -1, 'oak', [a, k, TOE, HIGH], at - back, 0, holes); cut(f, at, -1, 'gap', [a + e, k - e, TOE, HIGH - 0.1], 0, 0.004, holes);
    cold.forEach((r, i) => works1.cold(r, 2.1, !i, 5 + i * 8)); hot.forEach((r, i) => works1.oven(r, 1.6, i + 1));
    for (const x of [a, a + e + 3, o1 - e, k - e]) f.put('oak', x, x + e, 0, 0.065, TOE, HIGH - 0.1);
    for (const [x, hinge] of [[a + e, 1], [second, -1]]) {
      const door = () => { f.front(x, x + 3, TOE, split); f.pull(hinge > 0 ? x + 3 - GAP : x + GAP, -hinge, 3.7, false, true); if (inside) works1.bins(x, x + 3, TOE, split, hinge > 0, 9 + hinge); };
      works1.side(hinge > 0 ? x + GAP : x + 3 - GAP, 0.07, hinge, door);
      f.doors(x, x + 3, split, HIGH - 0.1, split + 0.4, 2, undefined, 0, hinge > 0 ? holds.bigPots : null); B.name(hinge > 0 ? 'freezer' : 'fridge', G, [x, back], [x + 3, at - (open ? 3.1 : 0.2)], TOE, split);
    }
    f.drawers(o1, o2, [TOE, low], 1, { holds: [holds.roaster] });
    f.put('oak', o1, o1 + w, 0, 0.065, low, high); f.put('oak', o2 - w, o2, 0, 0.065, low, high);
    cut(f, at, -1, 'gap', [o1 + w, o2 - w, low, high], 0, 0.012, hot); f.put('dark', o1 + w + 0.012, o2 - w - 0.012, 0, 0.098, (steam - 0.012) / 12, (steam + 0.258) / 12);
    // Thermador Professional: MC30WP speed oven above the PODS301B steam oven, 1/4 in apart.
    oven(f, at, (o1 + o2) / 2, speed / 12, 19.625, 'speedView', [315, 555], [247, 753, 332, 508]);
    oven(f, at, (o1 + o2) / 2, steam / 12, 25.8125, 'steamView', [314, 782], [222, 778, 347, 716]);
    for (const [id, top, tall] of [['speedOven', speed, 19.625], ['steamOven', steam, 25.8125]]) B.name(id, G, [o1 + w, back], [o2 - w, at - (open ? 2 : 0.4)], (top - tall) / 12, top / 12);
    f.doors(o1, o2, high, split, high + 0.42, 2, undefined, 0, holds.cakePans); f.doors(o1, o2, split, HIGH - 0.1, split + 0.4);
  }

  // One oven face, laid out in the pixels of the maker's front photo: 1000 across is 29 3/4 in, measured from the top left.
  function oven(f, at, c, top, tall, view, glass, [wl, wr, wt, wb]) {
    const k = 29.75 / 12000, X = (p) => c - (p - 500) * k, Z = (p) => top - p * k, end = tall / 12 / k, low = view === 'steamView' ? end - 27 : end;
    const put = (m, l, r, t, b, d1, d2) => f.put(m, X(r), X(l), d1, d2, Z(b), Z(t));
    const flat = (m, l, r, t, b, d) => B.decal(G, m, [[l, b, 0, 0], [r, b, 1, 0], [r, t, 1, 1], [l, t, 0, 1]].map(([p, q, u, v]) => ({ p: [X(p), at - d, Z(q)], uv: [u, v] })));
    const disc = (m, p, q, r, d1, d2, r2 = r) => { const g = new THREE.CylinderGeometry(r * k, r2 * k, d2 - d1, 36); g.rotateX(-Math.PI / 2); B.place(G, m, g, X(p), at - (d1 + d2) / 2, Z(q)); };
    put('stainless', 0, 1000, 0, 180, 0, 0.1); put('dark', 6, 994, 180, 196, 0, 0.05);
    if (low < end) { put('stainless', 30, 970, low + 4, end, 0, 0.07); for (let i = 0; i < 4; i++) put('dark', 292 + i * 105, 393 + i * 105, low + 8, low + 16, 0.06, 0.073); }

    put('bezel', 343, 659, 44, 170, 0.09, 0.112); flat('clock', 407, 593, 64, 117, 0.114);
    for (let i = 0; i < 6; i++) put('dark', 366 + i * 50, 383 + i * 50, 142, 145, 0.11, 0.114);
    for (const p of [213, 786]) {
      disc('bar', p, 100, 46, 0.09, 0.125); disc('stainless', p, 100, 36, 0.12, 0.2, 40); put('bar', p - 11, p + 11, 64, 136, 0.19, 0.235);
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, [x, y] = [p + Math.sin(a) * 57, 100 - Math.cos(a) * 57]; put('dark', x - 2.5, x + 2.5, y - 2.5, y + 2.5, 0.095, 0.103); }
    }

    const inside = open || B.walk, door = () => {
    put('stainless', 0, 1000, 196, low, 0, 0.12); if (inside) { put('bezel', 40, 960, 225, low - 25, -0.02, 0); put('ovenGlass', wl, wr, wt, wb, -0.03, -0.02); }
    put('bezel', 77, 923, glass[0] - 3, glass[1] + 3, 0.11, 0.124); put('ovenGlass', 82, 918, glass[0] + 3, glass[1] - 3, 0.12, 0.128);
    put('dark', wl - 3, wr + 3, wt - 3, wb + 3, 0.12, 0.13); if (!open || B.walk) flat(view, wl, wr, wt, wb, 0.132);

    // Round bar handle with a heavier cap and a post at each end.
    const out = 0.32, roll = (l, r, q) => { const g = new THREE.CylinderGeometry(q * k, q * k, (r - l) * k, 28); g.rotateZ(Math.PI / 2); B.place(G, 'bar', g, X((l + r) / 2), at - out, Z(257)); };
    roll(140, 860, 19); for (const [l, r] of [[66, 148], [852, 934]]) { roll(l, r, 25); disc('bar', (l + r) / 2, 257, 20, 0.11, out); }
    };
    works(f, at, -1).drop(0.12, Z(low), door); if (!inside) return;
    for (const [l, r, t, b] of [[0, 97, 196, low], [903, 1000, 196, low], [97, 903, 196, 240], [97, 903, low - 35, low]]) put('stainless', l, r, t, b, 0, 0.02);
  }

  // Stone top that turns down to the floor at both ends, with drawers facing the cooktop and four stools behind.
  function island() {
    const [x1, x2, y1, y2] = [28.09 - P.m, 32.09 - P.m, 7.19, 15.19], t = 0.21, at = x2 - 0.12, back = x1 + 1.2, box24 = at - 1.94, f = face('+x', at, at - box24), r = face('-x', back), w = 2.5, left = y1 + t + (y2 - y1 - 2 * t - 3 * w) / 2;
    B.note('island', { long: y2 - y1, deep: x2 - x1, top: TOP, seating: back - x1, cooktop: k - 2.12 - x2, sink: y1 - 3.04, tall: 19.435 - y2 });
    round('quartz', x1, x2, y1, y2, TOP - 0.17, TOP, 0.025); for (const [p, q] of [[y1, y1 + t], [y2 - t, y2]]) round('quartz', x1 + 0.002, x2 - 0.002, p + 0.001, q - 0.001, 0, TOP - 0.03, 0.02);
    // Three 30" cabinets, 24" deep, with a 1/2" filler at each end. The rest of the depth is closed behind the stools.
    f.body(y1 + t, y2 - t, TOE, TOP - 0.17); box('oak', back, box24, y1 + t, y2 - t, TOE, TOP - 0.17); f.filler(y1 + t, left, TOE, TOP - 0.18); f.filler(left + 3 * w, y2 - t, TOE, TOP - 0.18); box('oakDark', back + 0.05, at - 0.25, y1 + t, y2 - t, 0, TOE);
    f.gap(y1 + t, y2 - t, TOE, TOP - 0.17); r.put('gap', y1 + t, y2 - t, 0, 0.004, TOE, TOP - 0.17);
    const sets = [[holds.eatingBowls, holds.plates, holds.placemats], [holds.canisters, holds.mixers, holds.baking], [holds.platters, holds.servingBowls, holds.servers]], panel = (y2 - y1 - 2 * t) / 3;
    for (let i = 0; i < 3; i++) { const p = left + i * w, q = y1 + t + i * panel; f.drawers(p, p + w, [TOE, 1.35, 2.33, TOP - 0.18], 1, { holds: sets[i] }); r.front(q, q + panel, TOE, TOP - 0.18); }
    for (const d of [-3, -1, 1, 3]) B.item('stool', () => B.slim(() => stool(x1 + 0.18, (y1 + y2) / 2 + d * 0.95)));
  }

  // Counter stool facing the island: leather seat, low curved-in back and a black frame.
  function stool(x, y) {
    B.use({ kind: 'sit', at: [x - 0.3, y], z: 2.29, floor: 0, face: [1, 0], feet: [1.05, 0.66], lean: 0.06 });
    const h = 0.72, z = 2.12, r = 0.032, m = 'matteBlack', b = x - 0.68;
    round('leather', x - 0.66, x + 0.62, y - h, y + h, z, z + 0.17, 0.07); box(m, x - 0.64, x + 0.6, y - h + 0.03, y + h - 0.03, z - 0.05, z + 0.02);
    for (const s of [-1, 1]) {
      const q = y + s * (h - 0.06), foot = y + s * h;
      B.beam(G, m, [x + 0.56, q, z], [x + 0.68, foot, 0], r * 2); B.beam(G, m, [x - 0.6, q, z], [x - 0.76, foot, 0], r * 2);
      B.beam(G, m, [x - 0.6, q, z - 0.03], [b - 0.1, q, z + 0.92], r * 2); B.beam(G, m, [x + 0.65, y + s * (h - 0.01), 0.62], [x - 0.71, y + s * (h - 0.01), 0.62], r * 1.6);
    }
    B.beam(G, m, [x + 0.65, y - h, 0.62], [x + 0.65, y + h, 0.62], r * 1.8); B.beam(G, m, [x - 0.71, y - h, 0.62], [x - 0.71, y + h, 0.62], r * 1.6);
    const rest = roundedBox(0.11, 0.5, h * 2 - 0.06, 3, 0.05); rest.rotateZ(0.1); B.place(G, 'leather', rest, b - 0.02, y, z + 0.68);
  }
}
