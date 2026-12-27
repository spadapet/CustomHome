import * as THREE from 'three';
import { roundedBox } from './builder.js';
import { fronts, GAP } from './cabinets.js';
import { shapes } from './shapes.js';
import { appliance } from './appliances.js';
import { CEIL, MUD } from './plan.js';
import { essa, soapPump } from './pieces.js';

const AT = (MUD.start - MUD.min) / 12;

const G = 'furn', TOE = 0.35, BASE = 2.87, TOP = 3.02, HIGH = CEIL - 0.04; // toe kick, cabinet top, counter top, tall cabinet top
const WALL = 0.91; // inside face of the rear wall
const SLAB = 0.03; // stone on the walls, thinner than the door and window trim

export function kitchen(B, plan, o) {
  // The whole kitchen slides with the mud room wall, so it is drawn for one mud room width and moved into place.
  const slide = AT - plan.m, P = { m: AT, d: plan.d + slide, sink: plan.sink + slide };
  const k = 39.25 - P.m; // cooktop wall
  const { box, round, lathe, rod, ball, plant, glow } = shapes(B, G);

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
  const passages = [[3.34, 6], [16.34, 19]], wx = [32.21 - P.sink, 38.54 - P.sink], x0 = 31.13 - P.d;
  B.section('kitchen stone', [P.d, P.sink], () => {
    let y = WALL;
    for (const [a, b] of passages) { box('quartz', k - SLAB, k, y, a, 0, CEIL); box('quartz', k - SLAB, k, a, b, 8, CEIL); y = b; }
    box('quartz', k - SLAB, k, y, 19.4, 0, CEIL);
    box('quartz', x0, wx[0], WALL, WALL + SLAB, 0, CEIL); box('quartz', wx[1], k, WALL, WALL + SLAB, 0, CEIL);
    box('quartz', ...wx, WALL, WALL + SLAB, 0, 3.5); box('quartz', ...wx, WALL, WALL + SLAB, 8, CEIL);
  }, slide);

  B.section('sink wall', [P.d, P.sink, o.undermount, o.hardware, open], sinkRun, slide);
  B.section('cooktop wall', [o.hardware], cooktopRun, slide);
  B.section('ovens and fridge', [o.fridgePair, o.hardware, open], tallBank, slide);
  B.section('island', [o.hardware], island, slide);

  function sinkRun() {
    const back = WALL + SLAB, at = 2.93, s = (wx[0] + wx[1]) / 2, [a, b] = [s - 1.5, s + 1.5], dw = b + 2, f = face('+y', at, at - back), under = o.undermount, end = x0 + Math.min(1.5, (a - x0) * 0.55);
    f.body(x0, a, TOE, BASE); f.body(a, b, TOE, 2); box('oak', a, b, at - 0.06, at, under && B.walk ? 2.35 : 2, under ? BASE : 2.08); const tub = open || B.walk ? [[(b + dw) / 2 - 0.97, (b + dw) / 2 + 0.97, TOE + 0.02, BASE - 0.03]] : [], last = k - dw > 0.49, holes = B.walk && last ? [...tub, [dw + 0.03, k - 0.03, TOE + 0.03, BASE - 0.03]] : tub; cut(f, at, 1, 'oak', [b, k, TOE, BASE], back - at, 0, holes);
    box('oakDark', x0 + 0.02, k, back, at - 0.25, 0, TOE);
    f.gap(x0 + 0.02, a, TOE, BASE); f.gap(a, b, TOE, under ? BASE : 2.08); cut(f, at, 1, 'gap', [b, k, TOE, BASE], 0, 0.004, holes);
    f.drawers(x0, end, ROWS); f.doors(end, a, TOE, BASE, 2.45, 1); if (under) { f.front(a, b, 2.35, BASE); f.doors(a, b, TOE, 2.35, 1.9, 2, 1.98); } else f.doors(a, b, TOE, 2.08, 1.65, 2, 1.98);
    dishDrawers(f, b, dw, at, tub);
    if (last) f.door(dw, k, TOE, BASE, 2.45); else f.front(dw, k, TOE, BASE);

    const lip = at + 0.11, rim = 1.42; B.note('counter', { name: 'Sink counter', long: k - x0, deep: lip - WALL, top: TOP }); B.note('dishwasher', { name: 'Dish drawers', w: dw - b, h: BASE - TOE }); B.name('dishDrawers', G, [b, back], [dw, at + (open ? 1.9 : 0.16)], TOE, BASE); B.note('sink', { name: under ? 'Undermount sink' : 'Apron sink', w: b - a });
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

    dishRack((b + dw) / 2 + 0.1, 1.95);
    for (const [x, r] of [[s - 0.95, 0.1], [s + 1.05, 0.085]]) plant(x, 0.74, 3.52, r, x < s ? 'clay' : 'porcelain');

    // Fabric-shade lights on both sides of the window.
    for (const [p, q] of [[x0, wx[0] - 0.29], [wx[1] + 0.29, k - SLAB]]) {
      const x = (p + q) / 2, z = 6.15, yy = back + 0.27, r = Math.min(0.19, (q - p) / 2 - 0.02);
      box('brass', x - 0.06, x + 0.06, back, back + 0.03, z - 0.5, z + 0.42); B.beam(G, 'brass', [x, back, z - 0.36], [x, yy, z - 0.36], 0.035); rod('brass', x, yy, z - 0.38, z + 0.36, 0.018);
      lathe('shade', x, yy, z, [[r * 0.98, -0.28], [r, -0.28], [r, 0.28], [r * 0.98, 0.28], [r * 0.96, -0.28]]);
      glow('y', back + 0.004, [p, q], [TOP, CEIL], [x, z], 1.7, 2.6);
      if (q > k - 0.1) glow('x', k - SLAB - 0.004, [WALL, passages[0][0] - 0.3], [TOP, CEIL], [yy, z], 2.1, 2.5);
      glow('z', TOP + 0.004, [Math.max(x0, x - 1), Math.min(k - SLAB, x + 1)], [back, 2.9], [x, yy], 1, 1.4);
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
    });
  }

  function dishRack(x, y) {
    const w = 0.62, d = 0.48, z = TOP;
    round('crock', x - w - 0.04, x + w + 0.04, y - d - 0.04, y + d + 0.04, z, z + 0.05, 0.02);
    for (const h of [0.12, 0.42]) {
      for (const s of [-d, d]) B.beam(G, 'matteBlack', [x - w, y + s, z + h], [x + w, y + s, z + h], 0.018);
      for (const s of [-w, w]) B.beam(G, 'matteBlack', [x + s, y - d, z + h], [x + s, y + d, z + h], 0.018);
    }
    for (let i = 0; i <= 5; i++) for (const s of [-d, d]) B.beam(G, 'matteBlack', [x - w + (i * w) / 2.5, y + s, z + 0.04], [x - w + (i * w) / 2.5, y + s, z + 0.42], 0.014);
    for (let i = 0; i < 4; i++) {
      const plate = new THREE.CylinderGeometry(0.36, 0.3, 0.035, 32); plate.rotateZ(Math.PI / 2 - 0.16);
      B.place(G, 'porcelain', plate, x - 0.44 + i * 0.19, y, z + 0.44);
    }
    for (const s of [-0.2, 0.16]) lathe('porcelain', x + 0.42, y + s, z + 0.08, [[0.001, 0], [0.1, 0], [0.14, 0.34], [0.125, 0.34], [0.09, 0.03], [0.001, 0.03]]);
  }

  function cooktopRun() {
    const wall = k - SLAB, at = k - 2.0, [a, b] = [6.42, 15.92], c = (a + b) / 2, w = (b - a) / 3, f = face('-x', at, wall - at);
    f.body(a, b, TOE, BASE); box('oakDark', at + 0.25, wall, a + 0.02, b - 0.02, 0, TOE); f.gap(a + 0.02, b - 0.02, TOE, BASE);
    for (let i = 0; i < 3; i++) f.drawers(a + i * w, a + (i + 1) * w, ROWS);
    round('quartz', at - 0.12, wall, a - 0.04, b + 0.04, BASE, TOP, 0.025); B.note('counter', { name: 'Cooktop counter', long: b - a + 0.08, deep: k - at + 0.12, top: TOP });

    // Induction cooktop with six marked zones.
    const [p, q] = [k - 1.86, k - 0.24], z = TOP + 0.02;
    round('blackGlass', p, q, c - 1.5, c + 1.5, TOP - 0.01, z, 0.012); B.name('cooktop', G, [p, c - 1.5], [q, c + 1.5], TOP - 0.01, z);
    const ring = (x1, x2, y1, y2) => { const t = 0.012, h = z + 0.002; box('zone', x1, x2, y1, y1 + t, z - 0.005, h); box('zone', x1, x2, y2 - t, y2, z - 0.005, h); box('zone', x1, x1 + t, y1, y2, z - 0.005, h); box('zone', x2 - t, x2, y1, y2, z - 0.005, h); };
    for (let i = 0; i < 3; i++) for (const x of [p + 0.24, p + 0.9]) ring(x, x + 0.58, c - 1.36 + i * 0.94, c - 0.52 + i * 0.94);
    for (let i = 0; i < 9; i++) box('zone', p + 0.1, p + 0.13, c - 0.5 + i * 0.12, c - 0.46 + i * 0.12, z - 0.005, z + 0.002);

    // Plaster hood between two-tier wall cabinets.
    const h = 2, hood = k - 1.75, low = 5.75, u = face('-x', k - 1.0, 1 - SLAB), z1 = TOP + 20 / 12, z2 = z1 + 3; // 20" above the counter, like the prep kitchen: 36" cabinets with 15" ones above
    B.note('hood', { w: 2 * h, deep: k - hood, z: low, gap: low - TOP, cooktop: 3, upper: z1 - TOP });
    round('hood', hood, wall, c - h, c + h, low + 0.24, HIGH, 0.03); round('hood', hood - 0.05, wall, c - h + 0.001, c + h - 0.001, low, low + 0.27, 0.025);
    box('steel', hood + 0.25, wall - 0.2, c - 1.5, c + 1.5, low - 0.02, low + 0.01);
    for (const [y1, y2] of [[a, c - h], [c + h, b]]) {
      u.body(y1, y2, z1, HIGH); u.gap(y1 + 0.02, y2 - 0.02, z1, HIGH - 0.1);
      u.doors(y1, y2, z1, z2, z1 + 0.42); u.doors(y1, y2, z2, HIGH - 0.1, z2 + 0.38); u.put('oakAcross', y1, y2, 0, 0.075, HIGH - 0.1, HIGH);
      const m = (y1 + y2) / 2;
      box('lamp', k - 0.62, k - 0.5, y1 + 0.3, y2 - 0.3, z1 - 0.03, z1);
      glow('z', TOP + 0.004, [at - 0.1, wall], [a, b], [k - 0.75, m], 1.5, 1.9); glow('x', wall - 0.004, [a, b], [TOP, z1], [m, z1 - 0.2], 1.8, 1.7);
    }
    glow('x', wall - 0.004, [a, b], [TOP, low], [c, low - 0.9], 2.2, 2.1); glow('z', TOP + 0.004, [at - 0.1, wall], [a, b], [k - 1, c], 1.3, 2.4);

    // Boards and utensils on one side, oils on the other.
    for (const [yy, len, wide, m, d] of [[c - 2.05, 1.25, 0.72, 'walnut', 0.1], [c - 2.35, 0.95, 0.6, 'board', 0.2]]) {
      const board = roundedBox(0.07, len, wide, 3, 0.03); board.rotateZ(-0.12); B.place(G, m, board, wall - d - len * 0.06, yy, TOP + len / 2);
    }
    const cx = k - 0.75, cy = c - 1.95;
    lathe('crock', cx, cy, TOP, [[0.001, 0], [0.19, 0], [0.2, 0.05], [0.2, 0.52], [0.17, 0.52], [0.17, 0.1], [0.001, 0.1]]);
    [[0.12, 0.03, 1.12], [-0.05, 0.12, 1.2], [-0.1, -0.08, 1.05], [0.04, -0.13, 1.16]].forEach(([dx, dy, len], i) => {
      B.beam(G, i % 2 ? 'board' : 'walnut', [cx - dx * 0.4, cy - dy * 0.4, TOP + 0.12], [cx + dx, cy + dy, TOP + len - 0.12], 0.03);
      const s = new THREE.SphereGeometry(0.075, 12, 8); s.scale(0.35, 1.45, 1); B.place(G, i % 2 ? 'board' : 'walnut', s, cx + dx * 1.08, cy + dy * 1.08, TOP + len - 0.06);
    });
    const ox = k - 0.85, oy = c + 2.0;
    round('walnut', ox - 0.38, ox + 0.38, oy - 0.27, oy + 0.27, TOP, TOP + 0.05, 0.02);
    const bottle = (m, x, yy, r, len) => lathe(m, x, yy, TOP + 0.05, [[0.001, 0], [r, 0], [r, len * 0.58], [r * 0.4, len * 0.74], [r * 0.4, len], [0.001, len]]);
    bottle('bottle', ox + 0.12, oy - 0.1, 0.11, 0.85); bottle('amber', ox + 0.14, oy + 0.13, 0.09, 0.68);
    for (const dy of [-0.09, 0.07]) { rod(dy < 0 ? 'porcelain' : 'walnut', ox - 0.18, oy + dy, TOP + 0.05, TOP + 0.33, 0.055); ball('steel', ox - 0.18, oy + dy, TOP + 0.34, 0.045); }
  }

  // Freezer and refrigerator behind oak panels, with the ovens between them or at the end by the cooktop wall.
  function tallBank() {
    const at = 19.5, back = 21.84, a = k - 9, e = 0.06, f = face('-y', at, back - at), mid = 2.76, split = 7.02, steam = 42.3125, speed = 62.1875, [low, high] = [1.37, 5.22]; // tops of the two ovens in inches, and the bay around them
    box('oakDark', a, k, at + 0.25, back, 0, TOE); f.put('oakAcross', a, k, 0, 0.075, HIGH - 0.1, HIGH);
    const pair = o.fridgePair, o1 = a + e * 2 + 3 + (pair ? 3 + e : 0), o2 = o1 + mid, second = pair ? o1 - e - 3 : o2 + e, w = 0.13, works1 = works(f, at, -1);
    B.note('tall', { long: 9, deep: back - at, fridge: [3, split - TOE], ovens: [mid - 2 * w, high - low, low] });
    const inside = open || B.walk, cold = inside ? [a + e, second].map((x) => [x + 0.02, x + 2.98, TOE + 0.02, split - 0.02]) : [], hot = inside ? [[speed, 240, 625], [steam, 240, 805]].map(([top, p, q]) => [(o1 + o2) / 2 - 1, (o1 + o2) / 2 + 1, top / 12 - (q * 29.75) / 12000, top / 12 - (p * 29.75) / 12000]) : [];
    const holes = [...cold, ...hot, ...(B.walk ? [[a + e, a + e + 3, split, HIGH - 0.1], [second, second + 3, split, HIGH - 0.1], [o1, o2, split, HIGH - 0.1], [o1, o2, high, split], [o1, o2, TOE, low]].map(([p, q, s, t]) => [p + 0.03, q - 0.03, s + 0.03, t - 0.03]) : [])];
    cut(f, at, -1, 'oak', [a, k, TOE, HIGH], at - back, 0, holes); cut(f, at, -1, 'gap', [a + e, k - e, TOE, HIGH - 0.1], 0, 0.004, holes);
    cold.forEach((r, i) => works1.cold(r, 2.1, !i, 5 + i * 8)); hot.forEach((r, i) => works1.oven(r, 1.6, i + 1));
    for (const x of [a, a + e + 3, pair ? o1 - e : o2, k - e]) f.put('oak', x, x + e, 0, 0.065, TOE, HIGH - 0.1);
    for (const [x, hinge] of [[a + e, 1], [second, -1]]) {
      const door = () => { f.front(x, x + 3, TOE, split); f.pull(hinge > 0 ? x + 3 - GAP : x + GAP, -hinge, 3.7, false, true); if (inside) works1.bins(x, x + 3, TOE, split, hinge > 0, 9 + hinge); };
      works1.side(hinge > 0 ? x + GAP : x + 3 - GAP, 0.07, hinge, door);
      f.doors(x, x + 3, split, HIGH - 0.1, split + 0.4); B.name(hinge > 0 ? 'freezer' : 'fridge', G, [x, back], [x + 3, at - (open ? 3.1 : 0.2)], TOE, split);
    }
    f.drawers(o1, o2, [TOE, low]);
    f.put('oak', o1, o1 + w, 0, 0.065, low, high); f.put('oak', o2 - w, o2, 0, 0.065, low, high);
    cut(f, at, -1, 'gap', [o1 + w, o2 - w, low, high], 0, 0.012, hot); f.put('dark', o1 + w + 0.012, o2 - w - 0.012, 0, 0.098, (steam - 0.012) / 12, (steam + 0.258) / 12);
    // Thermador Professional: MC30WP speed oven above the PODS301B steam oven, 1/4 in apart.
    oven(f, at, (o1 + o2) / 2, speed / 12, 19.625, 'speedView', [315, 555], [247, 753, 332, 508]);
    oven(f, at, (o1 + o2) / 2, steam / 12, 25.8125, 'steamView', [314, 782], [222, 778, 347, 716]);
    for (const [id, top, tall] of [['speedOven', speed, 19.625], ['steamOven', steam, 25.8125]]) B.name(id, G, [o1 + w, back], [o2 - w, at - (open ? 2 : 0.4)], (top - tall) / 12, top / 12);
    f.doors(o1, o2, high, split, high + 0.42); f.doors(o1, o2, split, HIGH - 0.1, split + 0.4);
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
    const [x1, x2, y1, y2] = [28.09 - P.m, 32.09 - P.m, 7.19, 15.19], t = 0.21, at = x2 - 0.12, back = x1 + 1.2, f = face('+x', at, at - back), r = face('-x', back), w = (y2 - y1 - 2 * t) / 3;
    B.note('island', { long: y2 - y1, deep: x2 - x1, top: TOP, seating: back - x1, cooktop: k - 2.12 - x2, sink: y1 - 3.04, tall: 19.435 - y2 });
    round('quartz', x1, x2, y1, y2, TOP - 0.17, TOP, 0.025); for (const [p, q] of [[y1, y1 + t], [y2 - t, y2]]) round('quartz', x1 + 0.002, x2 - 0.002, p + 0.001, q - 0.001, 0, TOP - 0.03, 0.02);
    f.body(y1 + t, y2 - t, TOE, TOP - 0.17); box('oakDark', back + 0.05, at - 0.25, y1 + t, y2 - t, 0, TOE);
    f.gap(y1 + t, y2 - t, TOE, TOP - 0.17); r.put('gap', y1 + t, y2 - t, 0, 0.004, TOE, TOP - 0.17);
    for (let i = 0; i < 3; i++) { const p = y1 + t + i * w; f.drawers(p, p + w, [TOE, 1.35, 2.33, TOP - 0.18]); r.front(p, p + w, TOE, TOP - 0.18); }
    for (const d of [-3, -1, 1, 3]) B.slim(() => stool(x1 + 0.18, (y1 + y2) / 2 + d * 0.95));

    const [bx, by] = [(x1 + x2) / 2 + 0.2, y1 + 1.55];
    lathe('porcelain', bx, by, TOP, [[0.001, 0], [0.26, 0], [0.3, 0.04], [0.52, 0.2], [0.62, 0.36], [0.59, 0.37], [0.48, 0.23], [0.26, 0.08], [0.001, 0.07]]);
    for (const [m, dx, dy, h, q] of [['apple', -0.2, -0.14, 0.25, 0.15], ['orange', 0.17, -0.17, 0.25, 0.15], ['pear', -0.03, 0.2, 0.25, 0.15], ['lemon', 0.24, 0.12, 0.27, 0.12], ['apple', -0.25, 0.14, 0.27, 0.13], ['orange', 0, -0.01, 0.43, 0.14]]) ball(m, bx + dx, by + dy, TOP + h, q);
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
