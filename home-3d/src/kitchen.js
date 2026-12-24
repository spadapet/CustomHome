import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CEIL } from './plan.js';

const G = 'furn', TOE = 0.35, BASE = 2.87, TOP = 3.02, HIGH = CEIL - 0.04; // toe kick, cabinet top, counter top, tall cabinet top
const WALL = 0.91; // inside face of the rear wall
const GAP = 0.012; // space around each door and drawer
const SLAB = 0.03; // stone on the walls, thinner than the door and window trim

export function kitchen(B, P, o) {
  const k = 39.25 - P.m; // cooktop wall
  const box = (m, x1, x2, y1, y2, z1, z2) => B.box(G, m, x1, x2, y1, y2, z1, z2);
  const round = (m, x1, x2, y1, y2, z1, z2, r = 0.03) => B.place(G, m, new RoundedBoxGeometry(x2 - x1, z2 - z1, y2 - y1, 3, r), (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  const lathe = (m, x, y, z, pts) => B.place(G, m, new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 28), x, y, z);
  const rod = (m, x, y, z1, z2, r) => lathe(m, x, y, z1, [[0.001, 0], [r, 0], [r, z2 - z1], [0.001, z2 - z1]]);
  const ball = (m, x, y, z, r) => B.place(G, m, new THREE.SphereGeometry(r, 20, 14), x, y, z);

  // Works on one cabinet face. `u` runs along the face, `d` is the distance out from it, and `dir` is the way it faces.
  const face = (dir, at) => {
    const s = dir[0] === '-' ? -1 : 1, alongX = dir[1] === 'y';
    const put = (m, u1, u2, d1, d2, z1, z2, shape = box, r) => {
      const [a, b] = [at + s * d1, at + s * d2].sort((p, q) => p - q);
      alongX ? shape(m, u1, u2, a, b, z1, z2, r) : shape(m, a, b, u1, u2, z1, z2, r);
    };
    // Edge pull: a strip along the edge of a door or drawer with a short lip to grip. It has no loop or open bar ends to
    // catch clothes, and stops short of the counter edge. `edge` is that edge, and `dir` points from it across the front.
    const lip = (span) => { for (const [d1, d2, v] of [[0.06, 0.074, 0.1], [0.062, 0.115, 0.018], [0.099, 0.115, 0.045]]) span(d1, d2, v); };
    const pull = (edge, dir, z, len) => lip((d1, d2, v) => put('brass', ...[edge, edge + dir * v].sort((p, q) => p - q), d1, d2, z - len / 2, z + len / 2, round, 0.006));
    const drawerPull = (u, top, len) => lip((d1, d2, v) => put('brass', u - len / 2, u + len / 2, d1, d2, top - v, top, round, 0.006));
    // Shaker front: a slim frame around a recessed panel, with the grain moved so no two panels match.
    const front = (u1, u2, z1, z2) => {
      const g = GAP, w = Math.min(0.17, (z2 - z1) * 0.24), [a, b, c, d] = [u1 + g, u2 - g, z1 + g, z2 - g];
      put('oakPanel', a + w, b - w, 0, 0.03, c + w, d - w); B.shiftGrain(G, 'oakPanel', u1 * 1.7 + z1 * 0.9, u1 * 2.3 + z1);
      put('oak', a, a + w, 0, 0.065, c, d); put('oak', b - w, b, 0, 0.065, c, d);
      put('oakAcross', a + w, b - w, 0, 0.065, c, c + w); put('oakAcross', a + w, b - w, 0, 0.065, d - w, d);
    };
    return {
      put, pull, front,
      // `hang` is the height of the pulls: near the top of base doors, near the bottom of wall doors.
      doors(u1, u2, z1, z2, hang, n = 2) {
        const w = (u2 - u1) / n;
        for (let i = 0; i < n; i++) front(u1 + i * w, u1 + (i + 1) * w, z1, z2);
        pull(u1 + w - GAP, -1, hang, 0.6); if (n === 2) pull(u1 + w + GAP, 1, hang, 0.6);
      },
      drawers(u1, u2, zs) {
        for (let i = 0; i < zs.length - 1; i++) { front(u1, u2, zs[i], zs[i + 1]); drawerPull((u1 + u2) / 2, zs[i + 1] - GAP, Math.min(1.2, (u2 - u1) * 0.45)); }
      },
    };
  };
  const ROWS = [TOE, 1.35, 2.35, BASE];
  // Soft pool of lamp light on a surface. `rect` limits it to that surface, so it never spills over an opening.
  const glow = (axis, at, [u1, u2], [v1, v2], [cu, cv], ru, rv = ru) => {
    const a = Math.max(u1, cu - ru), b = Math.min(u2, cu + ru), c = Math.max(v1, cv - rv), d = Math.min(v2, cv + rv);
    if (b <= a || d <= c) return;
    const at3 = { x: (u, v) => [at, u, v], y: (u, v) => [u, at, v], z: (u, v) => [u, v, at] }[axis];
    B.decal(G, 'glow', [[a, c], [b, c], [b, d], [a, d]].map(([u, v]) => ({ p: at3(u, v), uv: [0.5 + (u - cu) / (2 * ru), 0.5 + (v - cv) / (2 * rv)] })));
  };

  // Stone on both walls, cut around the openings and the window.
  const passages = [[3.34, 6], [16.34, 19]], wx = [32.21 - P.sink, 38.54 - P.sink], x0 = 31.13 - P.d;
  let y = WALL;
  for (const [a, b] of passages) { box('quartz', k - SLAB, k, y, a, 0, CEIL); box('quartz', k - SLAB, k, a, b, 8, CEIL); y = b; }
  box('quartz', k - SLAB, k, y, 19.4, 0, CEIL);
  box('quartz', x0, wx[0], WALL, WALL + SLAB, 0, CEIL); box('quartz', wx[1], k, WALL, WALL + SLAB, 0, CEIL);
  box('quartz', ...wx, WALL, WALL + SLAB, 0, 3.5); box('quartz', ...wx, WALL, WALL + SLAB, 8, CEIL);

  sinkRun(); cooktopRun(); tallBank(); island();

  function sinkRun() {
    const back = WALL + SLAB, at = 2.93, s = (wx[0] + wx[1]) / 2, [a, b] = [s - 1.5, s + 1.5], dw = b + 2, f = face('+y', at), under = o.undermount, end = x0 + Math.min(1.5, (a - x0) * 0.55);
    box('oak', x0, a, back, at, TOE, BASE); box('oak', a, b, back, at, TOE, 2); box('oak', a, b, at - 0.06, at, 2, under ? BASE : 2.08); box('oak', b, k, back, at, TOE, BASE);
    box('oakDark', x0 + 0.02, k, back, at - 0.25, 0, TOE);
    f.put('gap', x0 + 0.02, a, 0, 0.004, TOE, BASE); f.put('gap', a, b, 0, 0.004, TOE, under ? BASE : 2.08); f.put('gap', b, k, 0, 0.004, TOE, BASE);
    f.drawers(x0, end, ROWS); f.doors(end, a, TOE, BASE, 2.45, 1); if (under) { f.front(a, b, 2.35, BASE); f.doors(a, b, TOE, 2.35, 1.9); } else f.doors(a, b, TOE, 2.08, 1.65);
    dishDrawers(f, b, dw, at);
    f.front(dw, k, TOE, BASE); if (k - dw > 0.3) f.pull(dw + GAP, 1, 2.45, 0.6);

    const lip = at + 0.11, rim = 1.42;
    if (under) undermount(s, back, lip, rim); else {
      round('quartz', x0 - 0.05, a, back, lip, BASE, TOP, 0.025); round('quartz', b, k - SLAB, back, lip, BASE, TOP, 0.025); box('quartz', a - 0.03, b + 0.03, back, rim, BASE, TOP);
      // Apron sink, one deep bowl.
      const t = 0.09, out = at + 0.2, top = TOP - 0.015;
      round('porcelain', a, b, out - t - 0.03, out, 2.08, top); round('porcelain', a, a + t, rim, out - 0.02, 2.08, top); round('porcelain', b - t, b, rim, out - 0.02, 2.08, top); round('porcelain', a, b, rim, rim + t, 2.08, top);
      box('porcelain', a + 0.03, b - 0.03, rim + 0.03, out - 0.05, 2.1, 2.2); rod('steel', s, 2.2, 2.2, 2.215, 0.12); rod('dark', s, 2.2, 2.21, 2.222, 0.07);
    }

    // Brass faucet, and a soap bottle.
    const y1 = 1.18, z1 = TOP + 1.25, y2 = y1 + 0.8, soap = s - 0.78;
    rod('brass', s, y1, TOP, TOP + 0.05, 0.09); rod('brass', s, y1, TOP, z1, 0.045);
    B.beam(G, 'brass', [s, y1 - 0.045, z1 - 0.045], [s, y2, z1 - 0.045], 0.09); rod('brass', s, y2 - 0.045, z1 - 0.27, z1, 0.045);
    B.beam(G, 'brass', [s, y1, TOP + 0.3], [s + 0.28, y1, TOP + 0.36], 0.04);
    lathe('amber', soap, y1, TOP, [[0.001, 0], [0.11, 0], [0.12, 0.02], [0.12, 0.34], [0.05, 0.42], [0.05, 0.45], [0.001, 0.45]]);
    rod('matteBlack', soap, y1, TOP + 0.44, TOP + 0.5, 0.055); rod('matteBlack', soap, y1, TOP + 0.5, TOP + 0.58, 0.015); box('matteBlack', soap - 0.025, soap + 0.025, y1 - 0.03, y1 + 0.13, TOP + 0.57, TOP + 0.6);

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
  function dishDrawers(f, u1, u2, at) {
    const c = (u1 + u2) / 2, h = 23.5625 / 24, top = BASE - 0.015, split = top - 17.45 / 12;
    f.put('matteBlack', u1, u2, 0, 0.01, TOE, BASE); f.put('matteBlack', c - h, c + h, 0, 0.07, split - 0.03, split + 0.003); f.put('matteBlack', c - h, c + h, -0.25, -0.235, 0, TOE);
    for (const [z1, z2] of [[TOE, split - 0.027], [split, top]]) {
      f.put('stainless', c - h, c + h, 0.01, 0.075, z1, z2);
      const z = z2 - 2.75 / 12, y = at + 0.2, bar = new THREE.CylinderGeometry(0.021, 0.021, 21.3 / 12, 20); bar.rotateZ(Math.PI / 2);
      B.place(G, 'bar', bar, c, y, z);
      for (const u of [c - 0.8, c + 0.8]) f.put('bar', u - 0.02, u + 0.02, 0.07, 0.2, z - 0.014, z + 0.014);
      const dial = new THREE.CylinderGeometry(0.021, 0.021, 0.012, 24), ring = new THREE.CylinderGeometry(0.026, 0.026, 0.006, 24); dial.rotateX(Math.PI / 2); ring.rotateX(Math.PI / 2);
      B.place(G, 'bar', dial, c + 0.82, at + 0.078, z2 - 0.107); B.place(G, 'dark', ring, c + 0.82, at + 0.076, z2 - 0.107); f.put('dark', c + 0.855, c + 0.875, 0.075, 0.077, z2 - 0.112, z2 - 0.102);
    }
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

  function plant(x, y, z, r, pot) {
    lathe(pot, x, y, z, [[0.001, 0], [r * 0.72, 0], [r, r * 1.7], [r * 0.86, r * 1.7], [r * 0.8, r * 1.4], [0.001, r * 1.4]]);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, q = r * (0.25 + 0.09 * i), h = r * (3.6 - 0.2 * i), leaf = new THREE.SphereGeometry(r * 0.36, 8, 6); leaf.scale(1, 1.5, 0.5); leaf.rotateY(a);
      B.beam(G, 'herb', [x, y, z + r * 1.4], [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7, z + h], 0.012); B.place(G, 'herb', leaf, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7, z + h);
    }
  }

  function cooktopRun() {
    const wall = k - SLAB, at = k - 2.0, [a, b] = [6.42, 15.92], c = (a + b) / 2, w = (b - a) / 3, f = face('-x', at);
    box('oak', at, wall, a, b, TOE, BASE); box('oakDark', at + 0.25, wall, a + 0.02, b - 0.02, 0, TOE); f.put('gap', a + 0.02, b - 0.02, 0, 0.004, TOE, BASE);
    for (let i = 0; i < 3; i++) f.drawers(a + i * w, a + (i + 1) * w, ROWS);
    round('quartz', at - 0.12, wall, a - 0.04, b + 0.04, BASE, TOP, 0.025);

    // Induction cooktop with six marked zones.
    const [p, q] = [k - 1.86, k - 0.24], z = TOP + 0.02;
    round('blackGlass', p, q, c - 1.5, c + 1.5, TOP - 0.01, z, 0.012);
    const ring = (x1, x2, y1, y2) => { const t = 0.012, h = z + 0.002; box('zone', x1, x2, y1, y1 + t, z - 0.005, h); box('zone', x1, x2, y2 - t, y2, z - 0.005, h); box('zone', x1, x1 + t, y1, y2, z - 0.005, h); box('zone', x2 - t, x2, y1, y2, z - 0.005, h); };
    for (let i = 0; i < 3; i++) for (const x of [p + 0.24, p + 0.9]) ring(x, x + 0.58, c - 1.36 + i * 0.94, c - 0.52 + i * 0.94);
    for (let i = 0; i < 9; i++) box('zone', p + 0.1, p + 0.13, c - 0.5 + i * 0.12, c - 0.46 + i * 0.12, z - 0.005, z + 0.002);

    // Plaster hood between two-tier wall cabinets.
    const h = 2, hood = k - 1.75, low = 5.75, u = face('-x', k - 1.0), [z1, z2] = [4.55, 7.5];
    round('hood', hood, wall, c - h, c + h, low + 0.24, HIGH, 0.03); round('hood', hood - 0.05, wall, c - h + 0.001, c + h - 0.001, low, low + 0.27, 0.025);
    box('steel', hood + 0.25, wall - 0.2, c - 1.5, c + 1.5, low - 0.02, low + 0.01);
    for (const [y1, y2] of [[a, c - h], [c + h, b]]) {
      box('oak', k - 1.0, wall, y1, y2, z1, HIGH); u.put('gap', y1 + 0.02, y2 - 0.02, 0, 0.004, z1, HIGH - 0.1);
      u.doors(y1, y2, z1, z2, z1 + 0.42); u.doors(y1, y2, z2, HIGH - 0.1, z2 + 0.38); u.put('oakAcross', y1, y2, 0, 0.075, HIGH - 0.1, HIGH);
      const m = (y1 + y2) / 2;
      box('lamp', k - 0.62, k - 0.5, y1 + 0.3, y2 - 0.3, z1 - 0.03, z1);
      glow('z', TOP + 0.004, [at - 0.1, wall], [a, b], [k - 0.75, m], 1.5, 1.9); glow('x', wall - 0.004, [a, b], [TOP, z1], [m, z1 - 0.2], 1.8, 1.7);
    }
    glow('x', wall - 0.004, [a, b], [TOP, low], [c, low - 0.9], 2.2, 2.1); glow('z', TOP + 0.004, [at - 0.1, wall], [a, b], [k - 1, c], 1.3, 2.4);

    // Boards and utensils on one side, oils on the other.
    for (const [yy, len, wide, m, d] of [[c - 2.05, 1.25, 0.72, 'walnut', 0.1], [c - 2.35, 0.95, 0.6, 'board', 0.2]]) {
      const board = new RoundedBoxGeometry(0.07, len, wide, 3, 0.03); board.rotateZ(-0.12); B.place(G, m, board, wall - d - len * 0.06, yy, TOP + len / 2);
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

  // Freezer and refrigerator behind oak panels, with the ovens between them.
  function tallBank() {
    const at = 19.5, back = 21.84, a = k - 9, e = 0.06, f = face('-y', at), mid = 2.76, split = 7.02;
    box('oak', a, k, at, back, TOE, HIGH); box('oakDark', a, k, at + 0.25, back, 0, TOE); f.put('gap', a + e, k - e, 0, 0.004, TOE, HIGH - 0.1); f.put('oakAcross', a, k, 0, 0.075, HIGH - 0.1, HIGH);
    const o1 = a + e * 2 + 3, o2 = o1 + mid;
    for (const x of [a, o1 - e, o2, k - e]) f.put('oak', x, x + e, 0, 0.065, TOE, HIGH - 0.1);
    for (const [x, hinge] of [[a + e, 1], [o2 + e, -1]]) {
      f.front(x, x + 3, TOE, split); f.doors(x, x + 3, split, HIGH - 0.1, split + 0.4);
      f.pull(hinge > 0 ? x + 3 - GAP : x + GAP, -hinge, 3.7, 3);
    }
    f.drawers(o1, o2, [TOE, 0.87]);
    const w = 0.13;
    f.put('oak', o1, o1 + w, 0, 0.065, 0.87, 4.72); f.put('oak', o2 - w, o2, 0, 0.065, 0.87, 4.72);
    f.put('gap', o1 + w, o2 - w, 0, 0.012, 0.87, 4.72); f.put('dark', o1 + w + 0.012, o2 - w - 0.012, 0, 0.098, 36.3 / 12, 36.57 / 12);
    // Thermador Professional: MC30WP speed oven above the PODS301B steam oven, 1/4 in apart.
    oven(f, at, (o1 + o2) / 2, 56.1875 / 12, 19.625, 'speedView', [315, 555], [247, 753, 332, 508]);
    oven(f, at, (o1 + o2) / 2, 36.3125 / 12, 25.8125, 'steamView', [314, 782], [222, 778, 347, 716]);
    f.doors(o1, o2, 4.72, split, 5.14); f.doors(o1, o2, split, HIGH - 0.1, split + 0.4);
  }

  // One oven face, laid out in the pixels of the maker's front photo: 1000 across is 29 3/4 in, measured from the top left.
  function oven(f, at, c, top, tall, view, glass, [wl, wr, wt, wb]) {
    const k = 29.75 / 12000, X = (p) => c - (p - 500) * k, Z = (p) => top - p * k, end = tall / 12 / k, low = view === 'steamView' ? end - 27 : end;
    const put = (m, l, r, t, b, d1, d2) => f.put(m, X(r), X(l), d1, d2, Z(b), Z(t));
    const flat = (m, l, r, t, b, d) => B.decal(G, m, [[l, b, 0, 0], [r, b, 1, 0], [r, t, 1, 1], [l, t, 0, 1]].map(([p, q, u, v]) => ({ p: [X(p), at - d, Z(q)], uv: [u, v] })));
    const disc = (m, p, q, r, d1, d2, r2 = r) => { const g = new THREE.CylinderGeometry(r * k, r2 * k, d2 - d1, 36); g.rotateX(-Math.PI / 2); B.place(G, m, g, X(p), at - (d1 + d2) / 2, Z(q)); };
    put('stainless', 0, 1000, 0, 180, 0, 0.1); put('stainless', 0, 1000, 196, low, 0, 0.12); put('dark', 6, 994, 180, 196, 0, 0.05);
    if (low < end) { put('stainless', 30, 970, low + 4, end, 0, 0.07); for (let i = 0; i < 4; i++) put('dark', 292 + i * 105, 393 + i * 105, low + 8, low + 16, 0.06, 0.073); }

    put('bezel', 343, 659, 44, 170, 0.09, 0.112); flat('clock', 407, 593, 64, 117, 0.114);
    for (let i = 0; i < 6; i++) put('dark', 366 + i * 50, 383 + i * 50, 142, 145, 0.11, 0.114);
    for (const p of [213, 786]) {
      disc('bar', p, 100, 46, 0.09, 0.125); disc('stainless', p, 100, 36, 0.12, 0.2, 40); put('bar', p - 11, p + 11, 64, 136, 0.19, 0.235);
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, [x, y] = [p + Math.sin(a) * 57, 100 - Math.cos(a) * 57]; put('dark', x - 2.5, x + 2.5, y - 2.5, y + 2.5, 0.095, 0.103); }
    }

    put('bezel', 77, 923, glass[0] - 3, glass[1] + 3, 0.11, 0.124); put('ovenGlass', 82, 918, glass[0] + 3, glass[1] - 3, 0.12, 0.128);
    put('dark', wl - 3, wr + 3, wt - 3, wb + 3, 0.12, 0.13); flat(view, wl, wr, wt, wb, 0.132);

    // Round bar handle with a heavier cap and a post at each end.
    const out = 0.32, roll = (l, r, q) => { const g = new THREE.CylinderGeometry(q * k, q * k, (r - l) * k, 28); g.rotateZ(Math.PI / 2); B.place(G, 'bar', g, X((l + r) / 2), at - out, Z(257)); };
    roll(140, 860, 19); for (const [l, r] of [[66, 148], [852, 934]]) { roll(l, r, 25); disc('bar', (l + r) / 2, 257, 20, 0.11, out); }
  }

  // Stone top that turns down to the floor at both ends, with drawers facing the cooktop and four stools behind.
  function island() {
    const [x1, x2, y1, y2] = [28.09 - P.m, 32.09 - P.m, 7.19, 15.19], t = 0.21, at = x2 - 0.12, back = x1 + 1.2, f = face('+x', at), r = face('-x', back), w = (y2 - y1 - 2 * t) / 3;
    round('quartz', x1, x2, y1, y2, TOP - 0.17, TOP, 0.025); for (const [p, q] of [[y1, y1 + t], [y2 - t, y2]]) round('quartz', x1 + 0.002, x2 - 0.002, p + 0.001, q - 0.001, 0, TOP - 0.03, 0.02);
    box('oak', back, at, y1 + t, y2 - t, TOE, TOP - 0.17); box('oakDark', back + 0.05, at - 0.25, y1 + t, y2 - t, 0, TOE);
    f.put('gap', y1 + t, y2 - t, 0, 0.004, TOE, TOP - 0.17); r.put('gap', y1 + t, y2 - t, 0, 0.004, TOE, TOP - 0.17);
    for (let i = 0; i < 3; i++) { const p = y1 + t + i * w; f.drawers(p, p + w, [TOE, 1.35, 2.33, TOP - 0.18]); r.front(p, p + w, TOE, TOP - 0.18); }
    for (const d of [-3, -1, 1, 3]) stool(x1 + 0.18, (y1 + y2) / 2 + d * 0.95);

    const [bx, by] = [(x1 + x2) / 2 + 0.2, y1 + 1.55];
    lathe('porcelain', bx, by, TOP, [[0.001, 0], [0.26, 0], [0.3, 0.04], [0.52, 0.2], [0.62, 0.36], [0.59, 0.37], [0.48, 0.23], [0.26, 0.08], [0.001, 0.07]]);
    for (const [m, dx, dy, h, q] of [['apple', -0.2, -0.14, 0.25, 0.15], ['orange', 0.17, -0.17, 0.25, 0.15], ['pear', -0.03, 0.2, 0.25, 0.15], ['lemon', 0.24, 0.12, 0.27, 0.12], ['apple', -0.25, 0.14, 0.27, 0.13], ['orange', 0, -0.01, 0.43, 0.14]]) ball(m, bx + dx, by + dy, TOP + h, q);
  }

  // Counter stool facing the island: leather seat, low curved-in back and a black frame.
  function stool(x, y) {
    const h = 0.72, z = 2.12, r = 0.032, m = 'matteBlack', b = x - 0.68;
    round('leather', x - 0.66, x + 0.62, y - h, y + h, z, z + 0.17, 0.07); box(m, x - 0.64, x + 0.6, y - h + 0.03, y + h - 0.03, z - 0.05, z + 0.02);
    for (const s of [-1, 1]) {
      const q = y + s * (h - 0.06), foot = y + s * h;
      B.beam(G, m, [x + 0.56, q, z], [x + 0.68, foot, 0], r * 2); B.beam(G, m, [x - 0.6, q, z], [x - 0.76, foot, 0], r * 2);
      B.beam(G, m, [x - 0.6, q, z - 0.03], [b - 0.1, q, z + 0.92], r * 2); B.beam(G, m, [x + 0.65, y + s * (h - 0.01), 0.62], [x - 0.71, y + s * (h - 0.01), 0.62], r * 1.6);
    }
    B.beam(G, m, [x + 0.65, y - h, 0.62], [x + 0.65, y + h, 0.62], r * 1.8); B.beam(G, m, [x - 0.71, y - h, 0.62], [x - 0.71, y + h, 0.62], r * 1.6);
    const rest = new RoundedBoxGeometry(0.11, 0.5, h * 2 - 0.06, 3, 0.05); rest.rotateZ(0.1); B.place(G, 'leather', rest, b - 0.02, y, z + 0.68);
  }
}
