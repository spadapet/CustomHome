import * as THREE from 'three';
import { Builder, CX, CY, toWorld } from './builder.js';
import { NICHE, PICTURE, POST, hingedFar, unitsOf, buildPlan, joined, OPTIONS, FLOOR2, CEIL, PLATE2, FLOOR0, FLIGHT0, CEIL0, GRADE, GARAGE_FLOOR, STUD, BRICK, BRICKS, SKIRT, FRONT, STUCCO, HIGH, colonial, PANE, BARS, PATIO, PAVER, STOOP, STEP, RECESS, BACK, LONG, HEARTH, DRIVE, STREET, SHRUBS, lump } from './plan.js';
import { christmasLights } from './christmas.js';
import { kitchen } from './kitchen.js';
import { stonework } from './stonework.js';
import { living } from './living.js';
import { seating } from './seating.js';
import { shapes } from './shapes.js';
import { rooms } from './rooms.js';
import { LOOKS } from './dormers.js';
import { deck, diningRoof, hipped, patioPost, porch, roof, shed } from './roofs.js';
import { garageDoors } from './garage.js';
import { columns, COLUMN_SIZES, Y as COLUMNS } from './columns.js';
import { doors } from './doors.js';
import { baseboards } from './baseboards.js';
import { vehicles } from './vehicles.js';
import { gutters } from './gutters.js';
import { lantern, rearLights } from './lights.js';
import { cameras, securityCameras } from './cameras.js';
import { drawHoseBibs } from './hosebibs.js';
import { meters } from './meters.js';
import { firewood } from './firewood.js';
import { TILE_ROOMS } from './floortile.js';
import { ballLocker } from './gear.js';
import { cans, fence, GATES, gates, PAVED, SIDE_WALK, STRIP } from './fence.js';
import { lawn, lotLine, street } from './lot.js';
import { vegetables, gardenPath } from './garden.js';
import { airConditioners } from './airconditioners.js';
import { generator } from './generator.js';
import { isCased, windowTrims } from './windowtrim.js';
import { frontDoorway } from './frontdoors.js';
import { columnNumber, houseNumber } from './housenumber.js';
import { cannedLights0, cannedLights1, cannedLights2, fitRooms, stripLights } from './lighting.js';
import { basement } from './basement.js';
import { wells, holes } from './wells.js';

// A straight wall with openings cut out. `axis` is the direction the wall runs.
function wall(B, group, mat, axis, c1, c2, a, b, z1, z2, ops = []) {
  const put = (p, q, s, t) => (axis === 'x' ? B.box(group, mat, p, q, c1, c2, s, t) : B.box(group, mat, c1, c2, p, q, s, t));
  let at = a;
  for (const o of ops.filter((o) => o.h > z1 && o.s < z2 && o.b > a && o.a < b).sort((m, n) => m.a - n.a)) {
    put(at, o.a, z1, z2);
    put(o.a, o.b, z1, Math.max(z1, o.s));
    put(o.a, o.b, Math.min(z2, o.h), z2);
    at = o.b;
  }
  put(at, b, z1, z2);
}

const SILL = 5 / 12; // from the inside wall face to the window frame
const LIP = 0.06; // the edge of a window's frame that stays in the wall when it opens
const PICTURE_BAR = 6.4; // the big front windows have a bar across at this height

// White inside trim around an opening, and only around the outside of a window with several parts: flat boards at the sides, and a header with a thin bead below and a projecting cap.
// `put` takes a span along the wall, a depth out from the wall face, and heights. `jamb` is how deep to line the opening.
// `left` and `right` are openings that touch this one: the one on the right draws the post between them.
function casing(put, { a, b, s, h, left, right }, jamb, floor, sill = false) {
  const w = 3.5 / 12, t = 0.02, p = a - (left ? POST : w), q = b + (right ? 0 : w), d = 1 / 16, foot = sill ? s < floor || sill === 'low' ? s - w : Math.max(floor, s - w) : s;
  const room = floor + CEIL - h - 1 / 12, top = h + (room > 0 ? Math.min(5.5 / 12, room) : 5.5 / 12); // a window that carries on upstairs has its header there
  put(p, a + (left ? t : 0.004), 0, d, foot, h); if (!right) put(b - 0.004, q, 0, d, foot, h); // a hair past the wall's edge
  put(p - d / 2, q + d / 2, 0, 0.1, h, h + d); put(p, q, 0, d, h, top); put(p - d, q + d, 0, 2 * d, top, top + 1 / 12);
  if (jamb) { put(a, a + t, -jamb, 0, s, h); put(b - (right ? POST : t), b, right ? 0.014 - jamb : -jamb, 0, s, h); put(a, b, -jamb, 0, h - t, h); }
  if (!sill) return;
  put(a, b, 0, d, foot, s); put(a, b, -jamb, d, s, s + t);
}

// Plastered stud wall with an outside skin, plus its windows and doors.
function exterior(B, group, w, base, z1, z2, porch = 0) {
  const along = w.side === 'N' || w.side === 'S' ? 'y' : 'x';
  const out = w.side === 'N' || w.side === 'E' ? -1 : 1;
  const skin = w.skin ?? 'brick';
  const t = w.thick ?? { brick: BRICK, concrete: 0.29 }[skin] ?? STUCCO; // basement walls stay just inside the foundation above them
  const span = (p, q) => [Math.min(w.f + out * p, w.f + out * q), Math.max(w.f + out * p, w.f + out * q)];
  const own = group;
  let cut = false; // set for a window that carries on into the other floor's wall
  const put = (mat, a, b, p, q, s, h) => {
    if (cut) { s = Math.max(s, z1); h = Math.min(h, z2); if (s >= h) return; }
    const [c, d] = span(p, q); along === 'x' ? B.box(group, mat, a, b, c, d, s, h) : B.box(group, mat, c, d, a, b, s, h);
  };
  const ops = w.ops.map((o) => ({ ...o, s: o.s + base, h: o.h + base }));
  const under = ops.map((o) => (['window', 'picture'].includes(o.kind) ? o : { ...o, s: o.s - 0.03 })); // the floor covers the wall in a doorway
  const s0 = w.a - (w.e0 ?? t), s1 = w.b + (w.e1 ?? t);

  wall(B, group, 'plaster', along, ...span(base < 0 ? -STUD - 0.012 : -STUD, 0), w.a, w.b, base === 0 ? Math.max(z1, BRICKS) : z1, z2, under);
  if (base === 0) {
    // Set back 0.03 from the brick, so inside corners need a little extra length to meet.
    wall(B, group, 'concrete', along, ...span(-STUD, t - 0.03), s0 - (w.e0 < 0 ? 0.05 : 0), s1 + (w.e1 < 0 ? 0.05 : 0), z1 - 0.1, BRICKS, [...under, ...(w.low ?? [])]);
    wall(B, group, skin, along, ...span(0, t), s0, s1, BRICKS, z2, ops);
  } else if (skin.startsWith('clad') && ops.length) B.panel(group, skin, [s0, s1, z1, z2 - 0.01], ops.map((o) => [o.a, o.b, o.s, o.h]), ...span(0, t)); // one piece, so no light shows through joints
  else wall(B, group, skin, along, ...span(0, t), s0, s1, z1, skin === 'brick' ? z2 : z2 - 0.01, ops);
  // Stone stands out from the foot of the brick all around the house.
  // It stops beside the trim of a garage door, and none of it crosses the ground under a door. Its top edge is dark, or it catches the light and looks like a pale band of trim.
  const clear = ops.map((o) => (o.s > GARAGE_FLOOR ? o : { ...o, s: -9, ...(o.kind === 'garage' && { a: o.a - 0.2, b: o.b + 0.2 }) }));
  // On the front porch the brick goes down to its floor, and the stone around the corner ends at the brick.
  const front = base === 0 && w.f === FRONT, foot = front ? Math.min(SKIRT, porch) : SKIRT, turn = w.b === FRONT ? [{ a: FRONT + t - 0.01, b: FRONT + 1, s: porch - 0.02, h: 1 }] : [];
  if (base === 0) for (const [m, low, top] of front ? [['ashlar', z1 - 0.1, foot - 0.02]] : [['ashlar', z1 - 0.1, SKIRT], ['ashlarJoint', SKIRT, SKIRT + 0.012]]) wall(B, group, m, along, ...span(t - 0.03, t + 0.1), w.a - ((w.e0 ?? t) >= 0 ? t + 0.1 : -0.34), w.b + ((w.e1 ?? t) >= 0 ? t + 0.1 : -0.34), low, top, [...clear, ...(w.low ?? []), ...turn]);
  // Siding ends at a board on each outside corner. A brick wall that stops at another one's back still turns the corner there.
  if (B.sided && skin === 'brick') { const [c, d] = span(t - 0.02, t + 0.06), low = base ? z1 : foot; for (const [e, p, q] of [[w.e0, w.a - t - 0.06, w.a - t + 0.4], [w.e1, w.b + t - 0.4, w.b + t + 0.06]]) if ((e ?? t) >= 0) along === 'x' ? B.box(group, 'dormerTrim', p, q, c, d, low, z2) : B.box(group, 'dormerTrim', c, d, p, q, low, z2); }
  along === 'x' ? B.box('cap' + group[1], 'cap', w.a, w.b, ...span(-STUD, 0), z2, z2 + 0.03) : B.box('cap' + group[1], 'cap', ...span(-STUD, 0), w.a, w.b, z2, z2 + 0.03);

  // Folding crank on the inside sill, at the bottom middle of a unit that opens.
  const crank = (m, s, y) => {
    put('bronze', m - 0.17, m + 0.17, y - 0.11, y, s, s + 0.065); put('bronze', m - 0.05, m + 0.05, y - 0.16, y - 0.05, s + 0.065, s + 0.11);
    put('bronze', m - 0.03, m + 0.3, y - 0.13, y - 0.08, s + 0.11, s + 0.14); put('bronze', m + 0.25, m + 0.31, y - 0.24, y - 0.08, s + 0.1, s + 0.15);
  };

  // Frosted glass from `r` to `z`: even, in ribs 3/4 in wide, or with stripes above it that get thinner toward the top at `u`.
  const frost = (p, q, r, z, u, look) => {
    if (look !== 'ribs') put('frosted', p, q, -0.13, -0.08, r, z);
    else for (let n = Math.round((q - p) * 16), k = 0; k < n; k++) { const a = p + ((q - p) * k) / n, w = (q - p) / n; put('frosted', a, a + w * 0.6, -0.14, -0.07, r, z); put('frostedEdge', a + w * 0.6, a + w, -0.13, -0.08, r, z); }
    if (look === 'stripes') for (let n = 16, k = 0, step = ((u - z) * 0.8) / n; k < n; k++) put('frosted', p, q, -0.135, -0.075, z + step * (k + 0.25), z + step * (k + 0.25 + 0.7 * (1 - k / n)));
  };
  // Grid bars at the given fractions of a pane, 3/4 in wide.
  const bars = (p, q, r, u, vs, hs) => {
    for (const [m, y1, y2] of BARS) { for (const k of vs) put(m, p + (q - p) * k - 0.03, p + (q - p) * k + 0.03, y1, y2, r, u); for (const k of hs) put(m, p, q, y1, y2, r + (u - r) * k - 0.03, r + (u - r) * k + 0.03); }
  };
  const grid = (p, q, r, u) => bars(p, q, r, u, ...colonial(q - p, u - r));
  // A piece of window frame from depth `p` to `q`, with the inside color up to the middle of the glass.
  const frame = (a, b, p, q, s, h) => { put('frameIn', a, b, p, PANE, s, h); put('frame', a, b, PANE, q, s, h); };

  // A short high window, too low for the usual frame and casing. The first floor's wall has all of it, and the basement's has what is left below its cut top, for when it is looked at alone.
  for (const { a, b, s, h, frosted } of base < 0 ? ops.filter((o) => o.slit) : w.low ?? []) {
    if (base < 0) { group = 'cap0'; cut = true; }
    const k = 0.05, e = 0.29, i = -STUD - 0.012, ring = (m, r, p, q) => { put(m, a, a + r, p, q, s, h); put(m, b - r, b, p, q, s, h); put(m, a, b, p, q, h - r, h); put(m, a, b, p, q, s, s + r); };
    ring('frameIn', k, 0.06, 0.155); ring('frame', k, 0.155, e); put(frosted ? 'frosted' : 'glass', a + k, b - k, 0.14, 0.17, s + k, h - k); ring('casing', 0.015, i, 0.06);
    put('casing', a - 0.25, a, i - 0.06, i, s - 0.25, h); put('casing', b, b + 0.25, i - 0.06, i, s - 0.25, h); put('casing', a, b, i - 0.06, i, s - 0.25, s);
    put('casing', a, b, i, 0.06, h - 0.066, h); // just below the pocket in the ceiling, below the first floor
    group = own; cut = false;
  }

  for (const o of ops) {
    if (o.slit) continue;
    cut = o.kind === 'window' && (o.s < z1 || o.h > z2);
    const { a, b, s, h } = o, f = 0.17, isWin = o.kind === 'window' || o.kind === 'picture', inner = isWin ? STUD - SILL : 0.22;
    const lite = (p, q, r, u, e = 0) => { // `e` leaves out the outer part of the frame
      for (const [i, j, z, y] of [[p + e, p + f, r + e, u - e], [q - f, q - e, r + e, u - e], [p + f, q - f, u - f, u - e], [p + f, q - f, r + e, r + f]]) frame(i, j, -inner, 0.02, z, y);
      const { part = 0, look } = o.frosted ?? {}, clear = r + f + (u - r - 2 * f) * part; if (part) frost(p + f, q - f, r + f, clear, u - f, look);
      if (part < 1) put('glass', p + f, q - f, -0.13, -0.08, clear, u - f);
    };
    // Bug screen on the inside of a unit that opens. It stays in the wall when the sash swings out.
    const screen = (p, q, r, u) => {
      for (const [i, j, z, y] of [[p + LIP, p + f, r + LIP, u - LIP], [q - f, q - LIP, r + LIP, u - LIP], [p + f, q - f, u - f, u - LIP], [p + f, q - f, r + LIP, r + f]]) put('frameIn', i, j, -inner - 0.012, -inner, z, y);
      put('bugScreen', p + f, q - f, -inner - 0.006, -inner, r + f, u - f);
    };
    // The gables' windows, until a trim is chosen for them, and the garage doors are simply cased, as on the elevation. `windowtrim.js` draws around the others.
    if (isCased(w, o) && o.kind !== 'entry' && !w.dressed) {
      const tr = skin === 'brick' ? 0.05 : 0.06, c = 0.2, mat = o.kind === 'garage' ? (B.sided ? 'dormerTrim' : 'trim') : 'frame';
      const k = isWin ? 0.03 : 0, y = isWin ? 0 : t - 0.02; // window casings also line the opening
      put(mat, a - c, a + k, y, t + tr, s, h); put(mat, b - k, b + c, y, t + tr, s, h); put(mat, a - c, b + c, y, t + tr, h - k, h + c);
      if (isWin) put(mat, a - c, b + c, y, t + tr, s - c, s + k);
    }
    if (o.kind !== 'garage' && !o.spring) casing((p, q, r, u, z, y) => put('casing', p, q, -STUD - u, -STUD - r, z, y), { ...o, ...joined(ops, o) }, STUD - ({ entry: 0.5, slabDoor: 0.3 }[o.kind] ?? inner), base, isWin); // an arched opening has its own trim
    const k = isWin ? unitsOf(o) : []; for (const e of k.slice(1, -1)) { const m = a + (b - a) * e; put('casing', m - POST / 2, m + POST / 2, -STUD - 1 / 16, -inner, s, h); }
    for (const i of o.opens ?? []) crank(a + (b - a) * (k[i] + k[i + 1]) / 2, s + 0.02, -inner);
    if (!isWin) put('stone', a, b, -0.38, 0.04, s - 0.08, s + 0.02);
    // Draws unit `i`, from `p` to `q` and `r` to `u`. Cranked open, its sash stands straight out and an edge of the frame stays.
    const sash = (i, p, q, r, u, unit) => {
      if (!o.opens?.includes(i)) return unit(0);
      screen(p, q, r, u);
      if (!B.airing) return unit(0);
      const e = LIP, far = hingedFar(ops, o, i), pin = far ? q - e : p + e, turn = far ? -1 : 1, edge = w.f + out * 0.02;
      frame(p, p + e, -inner, 0.02, r, u); frame(q - e, q, -inner, 0.02, r, u); frame(p + e, q - e, -inner, 0.02, u - e, u); frame(p + e, q - e, -inner, 0.02, r, r + e);
      along === 'x' ? B.swing([pin, edge], [turn, 0], [0, out], 90, () => unit(e)) : B.swing([edge, pin], [0, turn], [out, 0], 90, () => unit(e));
    };
    if (o.kind === 'picture') {
      const x = PICTURE.map((k) => a + (b - a) * k), z = PICTURE_BAR + base;
      for (let i = 0; i < 3; i++) {
        lite(x[i], x[i + 1], z, h);
        sash(i, x[i], x[i + 1], s, z, (e) => { lite(x[i], x[i + 1], s, z, e); if (B.grids) bars(x[i] + f, x[i + 1] - f, s + f, z - f, i === 1 ? [1 / 3, 2 / 3] : [0.5], [0.2, 0.8]); });
      }
    } else if (isWin) {
      const n = o.units, uw = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const p = a + i * uw, q = p + uw;
        sash(i, p, q, s, h, (e) => {
          lite(p, q, s, h, e);
          if (B.grids && base >= 0 && (cut || s - base < HIGH)) grid(p + f, q - f, s + f, h - f);
        });
      }
    } else if (o.kind === 'entry') frontDoorway(B, w, o, skin, t, STUD);
    else if (o.kind === 'slabDoor') {
      put('casing', a, a + 0.15, -0.3, 0.05, s, h); put('casing', b - 0.15, b, -0.3, 0.05, s, h); put('casing', a, b, -0.3, 0.05, h - 0.15, h);
    } else if (o.kind === 'garage') {
      put('trim', a, a + 0.12, -0.2, t, s, h); put('trim', b - 0.12, b, -0.2, t, s, h); put('trim', a, b, -0.2, t, h - 0.12, h);
    }
  }
}

const slanted = (B, { pin, degrees }, draw) => B.swing(pin, [1, 0], [0, -1], degrees, draw);

function interior(B, group, [axis, c1, c2, a, b, ops = [], niches = [], high], base) {
  const top = high ?? base + CEIL; // lower under the garage's floor
  const lifted = ops.map((o) => ({ ...o, s: o.s + base, h: o.h + base }));
  const set = niches.map((o) => ({ ...o, s: o.s + base, h: o.h + base })); wall(B, group, 'plaster', axis, c1, c2, a, b, base, top, [...lifted, ...set]);
  for (const { a: p, b: q, s, h, side } of set) { const [d, e] = side ? [c1, c2 - NICHE.deep] : [c1 + NICHE.deep, c2]; axis === 'x' ? B.box(group, 'plaster', p, q, d, e, s, h) : B.box(group, 'plaster', d, e, p, q, s, h); }
  const cap = 'cap' + group[1];
  axis === 'x' ? B.box(cap, 'cap', a, b, c1, c2, top, top + 0.03) : B.box(cap, 'cap', c1, c2, a, b, top, top + 0.03);
  for (const o of lifted) {
    for (const [face, dir, jamb] of [[c1, -1, 0], [c2, 1, c2 - c1]]) if (jamb || o.kind !== 'hatch') casing((p, q, r, u, z, y, mat = 'casing') => {
      const [d, e] = [face + dir * r, face + dir * u].sort((m, n) => m - n);
      axis === 'x' ? B.box(group, mat, p, q, d, e, z, y) : B.box(group, mat, d, e, p, q, z, y);
    }, o, jamb, base, o.kind === 'hatch' && 'low'); // its board goes below the sill, since the garage's floor is lower
  }
}

// Black metal mailbox on the brick between the front door and the column to its right, 15" wide, with a sloped lid at chest height.
function mailbox(B, floor) {
  const x = 20.4, y = 52, z = floor + 3.85, w = 0.625, side = (mat, x1, x2, pts) => { // an outline of [out from the wall, up], carried from x1 to x2
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([p, u]) => new THREE.Vector2(CY - y - p, z + u))), { depth: x2 - x1, bevelEnabled: false }); B.add('f1', mat, g.rotateY(Math.PI / 2).translate(x1 - CX, 0, 0));
  };
  side('metal', x - w, x + w, [[-0.02, 0], [0.4, 0], [0.4, 0.76], [-0.02, 0.98]]);
  side('dark', x - w + 0.012, x + w - 0.012, [[0, 0.7], [0.412, 0.7], [0.412, 0.79], [0, 1]]); // gap under the lid
  side('metal', x - w - 0.03, x + w + 0.03, [[-0.02, 1.0], [0.45, 0.78], [0.45, 0.71], [0.475, 0.71], [0.475, 0.8], [-0.02, 1.035]]);
  B.box('f1', 'brass', x - 0.05, x + 0.05, y + 0.47, y + 0.52, z + 0.725, z + 0.765);
  const line = (p, q) => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.009, [u, v] = [(p[1] - q[1]) / n, (q[0] - p[0]) / n]; B.prism('f1', 'brass', [[p[0] - u, p[1] - v], [q[0] - u, q[1] - v], [q[0] + u, q[1] + v], [p[0] + u, p[1] + v]].map(([i, j]) => [x + i, z + 0.36 + j]), y + 0.39, y + 0.412); };
  const e = [[-0.24, -0.15], [0.24, -0.15], [0.24, 0.15], [-0.24, 0.15]]; e.forEach((p, i) => line(p, e[(i + 1) % 4])); line(e[3], [0, -0.03]); line([0, -0.03], e[2]); // an envelope on the front
}

// The undersides of the treads of the first flight down, from the first floor to the landing.
const under = ({ rise, run, x0, x1 }) => Array.from({ length: 8 }, (_, i) => [x1 - i * run, -(i + 1) * rise - 0.12]).flatMap(([x, z], i) => [[x, z], [i === 7 ? x0 : x - run, z]]);

// The wall between the flights down is cut to the first one's steps, which end on top of it, just behind their risers.
function middleWall(B, [, c1, c2, x0, b]) {
  const x1 = 11.6; B.prism('f0', 'plaster', [[b, FLOOR0], [b, CEIL0], [x1, CEIL0], ...under({ rise: 7.25 / 12, run: 10 / 12, x0: x0 + 0.02, x1 }), [x0 + 0.02, FLOOR0]], c1, c2);
  B.box('cap0', 'cap', x1, b, c1, c2, CEIL0, CEIL0 + 0.03);
}

// Landing and walls of the flights going down. The steps themselves are drawn with the ones going up.
function basementStairs(B, { rise, run, x0, up, dn, land, nose }) {
  const x1 = 11.58, low = -9 * rise, slope = rise / run, mid = ([a, b]) => (a + b) / 2, p = 'plaster';
  B.beam('f1', p, [x1, mid(up), -0.35], [x0, mid(up), land - rise - 0.35], up[1] - up[0], 0.15); B.beam('f0', p, [x1, mid(dn), -rise - 0.35], [x0, mid(dn), low - 0.35], dn[1] - dn[0], 0.15); // undersides
  B.box('f0', 'wood', 0.9, x0, 21.91, 31.24, low - 0.12, low); B.box('f0', 'wood', 0.92, x0 - 0.25, FLIGHT0[2] - 0.088, 21.91, low - 0.12, low); B.box('f0', p, 0.9, x0, 21.91, 31.24, low - 0.9, low - 0.12);
  B.tread('f0', x0 - 0.3, x0 + nose, FLIGHT0[2] - 0.09, 26.41, low + 0.004, 25); B.box('f0', 'casing', x0 - 0.05, x0 + 0.01, FLIGHT0[2], 26.41, low - rise, low - 0.12);
  B.box('f0', p, 7.2, 7.6, dn[0], 31.25, FLOOR0, -rise - (x1 - 7.6) * slope - 0.3); // low side of the closet under the stairs
  // A white board under the open ends of the first flight's treads, on the middle wall, and the edge of the first floor above them.
  const board = [[x1 + 0.01, -rise - 0.12], ...under({ rise, run, x0, x1 }), [x0, low], [x1 - (-low - 0.75) / slope, low], [x1 + 0.01, -0.75]]; B.prism('f0', 'casing', board, up[1] - 0.045, up[1]);
  B.box('f1', 'casing', x1 - 0.04, x1 + 0.01, up[1] - 0.045, dn[1], -rise - 0.02, -0.12); B.tread('f1', x1 - nose, x1 + 0.3, up[1] + 0.05, dn[1], 0.004, 33);
  // Thin plates cover the edges of that floor, flush with the walls above and below.
  B.box('f1', p, 0.92, x1, 21.9, 21.91, CEIL0, -0.005); B.box('f1', p, 0.92, x1 + 0.5, 31.24, 31.26, CEIL0 - 0.01, 0.01); B.box('f1', p, 0.9, 0.942, 21.91, 31.24, CEIL0, land - 0.9); B.box('f0', p, 0.9, 0.942, 21.91, 31.24, low, CEIL0);
  B.box('f1', p, x1 - 0.03, x1 + 0.005, 21.91, up[1], CEIL0 - 0.01, -0.3); B.box('f1', p, x1 - 0.03, x1 + 0.005, ...dn, CEIL0 - 0.01, -0.12);
  // The rec room's side of the second flight is open like the first floor's: a low wall cut to the steps, with the treads and the landing over it and a white board under their ends.
  const [, end, side] = FLIGHT0, steps = Array.from({ length: 7 }, (_, k) => 6 - k).flatMap((i) => [[x0 + (i + 1) * run, -(10 + i) * rise - 0.12], [x0 + i * run, -(10 + i) * rise - 0.12]]), out = steps.map(([x, z]) => [x + 0.01, z]);
  B.prism('f0', p, [[end, FLOOR0], ...steps, [x0, low - 0.12], [0.92, low - 0.12], [0.92, FLOOR0]], side, 21.91);
  B.prism('f0', 'casing', [[end + 0.01, FLOOR0], ...out, [x0 + 0.01, low - 0.12], [0.92, low - 0.12], [0.92, low - 0.75], [x0 - run, low - 0.75], [end - 0.75 / slope, FLOOR0]], side - 0.045, side);
}

function stairs(B) {
  const rise = 7.25 / 12, run = 10 / 12, x0 = 4.91, w = 4.5, land = 9 * rise;
  const up = [21.91, 21.91 + w], dn = [31.24 - w, 31.24], wide = ([a, b]) => [a - 0.09, b + (b === 31.24 ? 0.03 : 0.08)], nose = 0.09; B.note('stairs', { rise, run, wide: w, risers: 17, landing: 9 }); // treads overhang the open sides and the risers by an inch
  // An LED strip under the front edge of each step, against its riser. `face` is the riser's front, which looks toward `dir`, and z the top of the step.
  const led = (g, face, dir, [a, b], z) => { const [p, q] = [face + dir * 0.012, face + dir * 0.048].sort((i, j) => i - j); B.box(g, 'lamp', p, q, a + 0.1, b - 0.1, z - 0.142, z - 0.12); B.light('step', [face + dir * 0.03, (a + b) / 2, z - 0.15], [0, (b - a) / 2 - 0.1]); const m = (a + b) / 2, foot = z - rise; shapes(B, g).glow('x', face + dir * 0.004, [a + 0.05, b - 0.05], [foot, z - 0.12], [m, z - 0.12], 6, 0.6); shapes(B, z > 0 ? 'f1' : 'f0').glow('z', foot + 0.004, [face, face + dir * 0.72].sort((i, j) => i - j), [a + 0.05, b - 0.05], [face, m], 0.72, 6); }, deep = [FLIGHT0[2], up[1]];
  led('f1', x0 + 0.01, 1, up, land); led('f2', x0 + 7 * run, -1, dn, FLOOR2); led('f1', 11.54, -1, [up[1], dn[1]], 0); led('f0', x0 + 0.01, 1, deep, -land);
  const below = (x) => (11.58 - x) * (rise / run) - 0.35; // the inner side of the lower flight stops at the slope under it, so the way down is open
  for (let i = 0; i < 8; i++) {
    const x = 11.58 - (i + 1) * run, z = (i + 1) * rise;
    B.tread('f1', x - 0.02, x + run + nose, ...wide(up), z, i);
    B.box('f1', 'plaster', x, x + run, up[0] - 0.01, up[0], -0.01, z - 0.12); B.prism('f1', 'plaster', [[x, below(x)], [x + run, below(x + run)], [x + run, z - 0.12], [x, z - 0.12]], up[1] - 0.06, up[1]); B.box('f1', 'casing', x + run, x + run + 0.01, up[0] - 0.01, up[1], z - rise, z - 0.12);
    const x2 = x0 + i * run, z2 = land + (i + 1) * rise; led('f1', x + run + 0.01, 1, up, z); led('f0', x, -1, [up[1], dn[1]], -z); if (i < 7) { led('f1', x2, -1, dn, z2); led('f0', x2 + run + 0.01, 1, deep, -(10 + i) * rise); }
    if (i < 7) { B.tread('f1', x2 - nose, x2 + run + 0.02, ...wide(dn), z2, i + 9); B.box('f1', 'casing', x2, x2 + 0.06, ...dn, z2 - rise - 0.02, z2 - 0.12); }
    B.tread('f0', x - nose, x + run + 0.02, up[1] - 0.09, dn[1], -z, i + 18); B.box('f0', 'casing', x, x + 0.06, up[1], dn[1], -z - rise - 0.02, -z - 0.12); // these reach over the middle wall, to its far side
    if (i < 7) { const z3 = -(10 + i) * rise; B.tread('f0', x2 - 0.02, x2 + run + nose, FLIGHT0[2] - 0.09, 26.41, z3, i + 26); B.box('f0', 'casing', x2 + run - 0.05, x2 + run + 0.01, FLIGHT0[2], 26.41, z3 - rise, z3 - 0.12); }
  }
  basementStairs(B, { rise, run, x0, up, dn, land, nose });
  B.beam('f1', 'plaster', [x0, (dn[0] + dn[1]) / 2, land - 0.35], [x0 + 7 * run, (dn[0] + dn[1]) / 2, land + 7 * rise - 0.35], dn[1] - dn[0], 0.15);
  const head = x0 + 7 * run; B.box('f2', 'wood', head + 0.03, 11.58, ...dn, FLOOR2 - 0.9, FLOOR2);
  B.box('f2', 'casing', head, head + 0.06, ...dn, FLOOR2 - rise - 0.02, FLOOR2 - 0.12); B.box('f2', 'plaster', head - 0.02, head + 0.01, ...dn, CEIL - 0.01, FLOOR2 - rise - 0.3); // the last riser, and the edge of the floor under it
  B.box('f1', 'wood', 0.9, x0, 21.91, 31.24, land - 0.12, land);
  B.tread('f1', x0 - 0.3, x0 + nose, ...wide(up), land + 0.004, 8); B.tread('f1', x0 + 7 * run - nose, x0 + 7 * run + 0.3, ...wide(dn), FLOOR2 + 0.004, 17); // edges of the landing and the upstairs floor
  B.box('f1', 'plaster', 0.9, x0, 21.9, 31.24, land - 0.9, land - 0.12); B.box('f1', 'casing', x0, x0 + 0.01, up[0] - 0.01, up[1], land - rise, land - 0.12);
  B.box('f1', 'plaster', 0.9, x0, 21.9, 21.91, -0.01, land - 0.9); // wall under the landing, behind the piano
  for (const r of [[11.56, 11.76, 21.91, dn[0]], [head + 0.03, 11.76, dn[0] - 0.05, dn[0] + 0.13]]) B.box('f2', 'cap', ...r, FLOOR2 - 0.92, FLOOR2 + 0.02); // stair opening edge
  B.box('f2', 'plaster', 0.92, head, 31.24, 31.28, CEIL - 0.02, FLOOR2 + 0.02); B.box('f2', 'plaster', 0.92, 11.57, 21.88, 21.91, CEIL - 0.0195, FLOOR2 + 0.02); // the walls beside the stairs carry on between the floors
  // White boards under the ends of the treads, cut to the steps above and sloped below. The one on the living room side goes on under the edge of the landing.
  const board = 0.045, slope = rise / run, low = (x, d) => (11.58 - x) * slope - d, high = (x, d) => land + (x - x0) * slope - d;
  const steps = Array.from({ length: 8 }, (_, i) => [11.58 - i * run, (i + 1) * rise - 0.12]).flatMap(([x, z], i) => [[x + 0.01, z], [i === 7 ? x0 + 0.01 : x - run + 0.01, z]]);
  B.prism('f1', 'casing', [[11.59, 0], ...steps, [x0 + 0.01, land - 0.12], [0.92, land - 0.12], [0.92, land - 0.75], [11.58 - land / slope, land - 0.75], [11.58 - 0.75 / slope, 0]], up[0] - 0.01 - board, up[0] - 0.01);
  B.prism('f1', 'casing', [[11.59, 0], ...steps, [x0, low(x0, 0.46)], [11.59, -0.46]], up[1], up[1] + board);
  B.prism('f1', 'casing', [[x0, high(x0, 0.46)], ...Array.from({ length: 7 }, (_, i) => [x0 + i * run, land + (i + 1) * rise - 0.12]).flatMap(([x, z]) => [[x, z], [x + run, z]]), [head, high(head, 0.46)]], dn[0] - board, dn[0]);
  B.box('f1', 'wood', 0.92, x0 - 0.25, up[0] - 0.088, up[0], land - 0.12, land); // the landing's floor overhangs its board too
  // Black posts and seven slim bars under a wood handrail. On the flights p and q follow the tread edges, and `foot` gives the step a post stands on.
  const rail = (p, q, { g = 'f1', foot, past = [0, 0] } = {}) => { // `past` carries the handrail on over the post at either end
    const up = (v, h) => [v[0], v[1], v[2] + h], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.6)), k = 0.065;
    const l = Math.hypot(...q.map((v, i) => v - p[i])), on = (t) => up(p.map((v, i) => v + (q[i] - v) * t), 3); B.beam(g, 'handrail', on(-past[0] / l), on(1 + past[1] / l), 0.2, 0.14);
    for (let i = 1; i <= 7; i++) B.beam(g, 'metal', up(p, i * 0.365), up(q, i * 0.365), 0.05);
    for (let i = 0; i <= n; i++) { const [x, y, z] = p.map((v, j) => v + ((q[j] - v) * i) / n); B.box(g, 'metal', x - k, x + k, y - k, y + k, foot ? foot(x) : z, z + 2.97); }
  };
  const u = up[1] - 0.06, d = dn[0] + 0.06, r = up[0] + 0.09, top = head, first = (x) => (Math.floor((11.58 - x) / run + 0.01) + 1) * rise, second = (x) => land + (Math.floor((x - x0) / run + 0.01) + 1) * rise;
  rail([11.5, u, rise], [x0, u, land], { foot: first, past: [0.3, 0.12] }); rail([x0, d, land + rise], [top, d, FLOOR2], { foot: second, past: [0.12, 0] }); // their posts stand side by side on the landing
  rail([11.5, r, rise], [x0, r, land], { foot: first, past: [0.3, 0] }); rail([x0, r, land], [1, r, land]); // living room side, then along the landing to the outside wall
  const down = up[1] + 0.19, at = (x) => [x, down, (x - 11.58) * slope]; rail(at(11.66), at(5.05), { g: 'f0', past: [0.3, 0.3], foot: (x) => (x > 11.58 ? 0 : -(Math.floor((11.58 - x) / run + 0.01) + 1) * rise) }); // beside the first flight down
  const [, end, side] = FLIGHT0, s = side + 0.1; rail([end - 0.08, s, FLOOR0 + rise], [x0, s, -land], { g: 'f0', past: [0.3, 0], foot: (x) => FLOOR0 + (Math.floor((end - x) / run + 0.01) + 1) * rise }); rail([x0, s, -land], [1, s, -land], { g: 'f0' }); // beside the second flight down, on the rec room's side, and along its landing
  rail([11.7, 22.0, FLOOR2], [11.7, d, FLOOR2], { g: 'f2' }); rail([top, d, FLOOR2], [11.7, d, FLOOR2], { g: 'f2' });
}

function shrub(B, x, y, r) {
  const s = new THREE.IcosahedronGeometry(r, 2), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...lump(x, y, p.getX(i), p.getY(i), p.getZ(i)));
  const w = toWorld(x, y, GRADE + r * 0.55); s.translate(w.x, w.y, w.z); B.add('base', 'shrub', s, true);
}

const notch = (size) => [2.3, COLUMNS - 0.85 * size]; // the porch's side steps are cut this far in, and forward to the corner column
const treads = (top) => [1, 2].map((k) => top - ((top - PAVER) * k) / 3); // the steps up to the porch have three equal risers
const ENTRY = { a: 11.93, b: 21.24, y: 58.96 }; // the front steps' ends, and how far out they reach
const entryDoor = (P) => P.ext1.flatMap((w) => w.ops).find((o) => o.kind === 'entry');
const CUTS = [-2, -1, 0, 1, 2].map((k) => (ENTRY.a + ENTRY.b) / 2 + 5.5 * k); // joints cut across the porch's concrete, one in the middle of the front door
// Exposed aggregate concrete, with joints cut across it at each of `xs` and `ys` that crosses it.
function poured(B, g, x1, x2, y1, y2, z1, z2, xs = [], ys = []) {
  const r = 0.014, low = z2 - 0.008, inside = (list, a, b) => list.filter((v) => v > a + r && v < b - r), cx = inside(xs, x1, x2), cy = inside(ys, y1, y2);
  const spans = (a, b, cuts) => [a, ...cuts].map((v, i) => [i ? v + r : v, i < cuts.length ? cuts[i] - r : b]);
  for (const [a, b] of spans(x1, x2, cx)) { for (const [c, d] of spans(y1, y2, cy)) B.box(g, 'concretePebble', a, b, c, d, z1, z2); for (const y of cy) B.box(g, 'concreteCut', a + (a === x1 && 0.008), b - (b === x2 && 0.008), y - r, y + r, z1, low); }
  for (const x of cx) B.box(g, 'concreteCut', x - r, x + r, y1 + 0.008, y2 - 0.008, z1, low);
}

// Driveway, walks, front porch and planting. With `wrap`, the left walk carries on around the porch to the front walk, and the porch has no side steps. The front steps stand out from the porch. The steps are aggregate like its top, and its base is stone.
function yard(B, P, wrap, size) {
  const [cut, side] = notch(size), [upper, lower] = treads(P.porch), under = P.porch - 0.34;
  B.box('base', 'drive', ...DRIVE, 47, STREET.walk[0], GRADE - 0.3, GRADE + 0.08);
  // Front walk: out from the porch steps and as wide as they are, then right to the driveway, 3 ft from the porch.
  const w = new THREE.Shape(), e = -SIDE_WALK, near = 60, far = 64, { a, b, y: from } = ENTRY; w.moveTo(a, from); w.lineTo(b, from); w.lineTo(b, near); w.lineTo(33.4, near); w.lineTo(33.4, far); if (!wrap) w.lineTo(a, far);
  // Side pavers: from the garage side of the house to the fence behind the gate, as wide as the gate in front of it, then left to the driveway.
  const { y: at, b: edge } = GATES[0], v = new THREE.Shape(); v.moveTo(56, 0); v.lineTo(PAVED, 0); v.lineTo(PAVED, at); v.lineTo(edge, at); v.lineTo(edge, 52.7); v.lineTo(55.6, 52.7); v.lineTo(55.6, 47); v.lineTo(56, 47);
  // Left side: from the front walk or the porch's side steps around the corner, along the house and through the gate, then as wide as the yard, out to the pavers by the fence, down to the back patio, which is that wide too.
  const l = wrap ? w : new THREE.Shape(); if (wrap) l.lineTo(e, far); else { l.moveTo(0, side); l.lineTo(e, side); }
  const c = STRIP.inner.left, gate = STRIP.outer.front; l.lineTo(e, gate); l.lineTo(c, gate); l.lineTo(c, 0); l.lineTo(0, 0);
  if (wrap) { l.lineTo(0, near); l.lineTo(a, near); } // back along the porch, in front of the shrubs
  for (const [side, walk] of [['N', l], ['S', v]]) for (const r of holes(P, -0.02, side)) walk.holes.push(new THREE.Path(r.map(([x, y]) => new THREE.Vector2(x, y))));
  for (const path of new Set([w, v, l])) { const walk = new THREE.ExtrudeGeometry(path, { depth: 0.37, bevelEnabled: false, curveSegments: 16 }); walk.rotateX(Math.PI / 2); walk.translate(-CX, GRADE + 0.07, -CY); B.add('base', 'walk', walk); }
  // Porch. The plan shows the front steps and the elevations don't, so those are left out of the flat elevations.
  const base = (x1, x2, y2 = 57, y1 = 52) => stonework(B, 'site', x1, x2, y1, y2, GRADE - 0.1, under, true), slab = (x1, x2, y2 = 57.12, y1 = 52) => poured(B, 'site', x1, x2, y1, y2, under, P.porch, CUTS);
  const paving = 'concretePebble', step = (y1, y2, z) => B.box('base', paving, a, b, y1, y2, GRADE - 0.3, z);
  const front = (x, edge) => { base(x, 32.91); slab(edge, 33.03); };
  if (wrap) front(0, -0.12); else {
    front(cut, cut - 0.06); base(0, cut, 57, side); slab(-0.12, cut - 0.06, 57.12, side - 0.06);
    B.box('site', paving, cut / 2 - 0.03, cut, 52, side, GRADE - 0.3, upper); B.box('site', paving, 0, cut / 2 - 0.03, 52, side, GRADE - 0.3, lower); // side steps, set into the porch between the house and the corner column
  }
  const door = entryDoor(P); B.box('f1', 'brick', door.a, door.b, 51.6, 52, P.porch - 0.01, -0.08); B.box('f1', 'stone', door.a - 0.06, door.b + 0.06, 51.6, 52.14, -0.08, 0.006); // brick under the front door, and its sill
  step(57, from, lower); step(57, from - 0.99, upper);
  for (const s of SHRUBS) shrub(B, ...s);
  shrub(B, -6.4, 45, 1.47);
}

// Back porch, level with the walks and reaching left to the pavers by the fence, with two steps straight down to it from its one door. All of it is aggregate, up to the pavers of the walks, with joints in line with the back of the dining room and at thirds.
function patio(B, P) {
  const { x: px, right } = PATIO, back = PATIO.y - 0.1, side = -5 + P.dz, left = STRIP.inner.left, t = STOOP.tread, joints = [[left / 2, 0, px / 3, (px * 2) / 3], [side]], box = (x1, x2, y1, y2, z, ...cuts) => poured(B, 'site', x1, x2, y1, y2, GRADE - 0.3, z, ...cuts);
  box(left, px, back, 0, PAVER, ...joints); box(px, right, back, side, PAVER);
  for (const k of [1, 2]) box(STOOP.x, px, -k * t, (1 - k) * t, (PAVER * k) / 3); // three equal risers from the door's floor to the patio
}

function floors(B, o, P) {
  const slab = (g, m, x1, y1, x2, y2, z, t) => B.box(g, m, x1, x2, y1, y2, z - t, z);
  const f1 = (x1, y1, x2, y2) => slab('f1', 'wood', x1, y1, x2, y2, 0, 0.95);
  const garage = (x1, y1, x2, y2) => { slab('f1', 'concreteLight', x1, y1, x2, y2, GARAGE_FLOOR - 0.01, 0.49); slab('f1', 'epoxy', x1, y1, x2, y2, GARAGE_FLOOR, 0.01); }, skirt = (x1, x2, y1, y2) => B.box('f1', 'plaster', x1, x2, y1, y2, GARAGE_FLOOR, 0); // the garage-side walls continue down to the lower garage floor
  const step = (x1, x2, y1, y2, z) => B.box('f1', 'concrete', x1, x2, y1, y2, GARAGE_FLOOR, z);
  const x = 46.25 - P.inset, y = RECESS - 0.25, k = P.longMud ? 39.2 : 39.67; // the door wall and the wall beside the garage steps stand on the edges of the floor
  f1(0.4, 0.4, 17.08, 21.9); f1(17.08, 0.4, k, 21.91); f1(16.6 - P.d, -4.6 + P.dz, 31.6 - P.d, 0.4); f1(k, 0.4, 55.6, BACK + 0.43); f1(11.58, 21.89, 32.3, 31.26); f1(0.4, 31.26, 32.5, 51.6);
  garage(32.4, 22.42, 55.2, 46.68); skirt(32.02, 32.58, 22.42, 46.6);
  if (P.longMud) {
    f1(32.3, 21.91, k, 22.3); f1(k, BACK + 0.43, 55.6, LONG[1] - 0.1); garage(39.25, LONG[1] - 0.05, 55.2, 22.42); skirt(39.1, 55.08, LONG[1] - 0.15, LONG[1]); skirt(39.1, 39.33, LONG[1], 22.42); skirt(32.02, 39.33, 21.9, 22.42);
    step(39.33, 42.95, LONG[1], LONG[1] + STEP, -0.58); step(39.33, 42.95, LONG[1] + STEP, LONG[1] + 2 * STEP, -1.17);
  } else {
  f1(32.3, 21.91, x - 0.1, 22.3); f1(39.67, BACK + 0.43, 46.1, y); f1(39.67, y, x - 0.1, 21.91);
  for (const [k, near, low, top] of [[0.3, 0.5, CEIL0 + 0.3, 0], [0.1, 0.25, GARAGE_FLOOR, CEIL0 + 0.3]]) { B.box('f1', 'plaster', x - k, x, RECESS - near, 22.41, low, top); B.box('f1', 'plaster', x, 46.25, RECESS - near, RECESS, low, top); } // the part below the basement's ceiling stays inside the wall of the closet there
  step(x, x + STEP, RECESS, 22.42, -0.58); step(x + STEP, 46.25, RECESS, 22.42, -1.17);
  garage(46.25, BACK + 0.55, 55.2, 22.42); skirt(32.02, x, 21.9, 22.42); skirt(46.25, 55.08, BACK + 0.15, BACK + STUD); wall(B, 'f1', 'plaster', 'y', 45.72, 46.25, BACK + STUD, RECESS, GARAGE_FLOOR, 0);
  }

  const f2 = (x1, y1, x2, y2) => slab('f2', 'wood', x1, y1, x2, y2, FLOOR2, 1.15);
  f2(0.4, 0.4, 37.6, 21.9); f2(11.58, 21.89, 37.6, 31.26); f2(0.4, 31.26, 32.5, 51.6); f2(37.6, 11.6 - P.push, 55.6, 32.75); f2(32.5, 31.26, 37.6, 32.75);

  const lay = (g, z, m, list) => list.forEach(([x1, y1, x2, y2]) => B.box(g, m, x1, x2, y1, y2, z, z + 0.02));
  const mud = 39.67 - P.m, sill = 45.66 - P.inset;
  lay('f1', 0, 'tileGuest', [[20, 29.25, 32, P.guestBath]]); lay('f1', 0, 'tileMud', P.longMud ? [[mud, BACK + 0.41, 55.08, LONG[0]], [39.75, LONG[0], 42.75, LONG[1] + 0.01]] : [[mud, BACK + 0.41, 45.66, RECESS - 0.5], [mud, RECESS - 0.5, sill, 21.84], [sill, 18.5, sill + 0.59, 21.5]]);
  for (const [m, ...list] of [['tileMaster', [17.34, 0.91, 27.67, 17.5]], ['tileBath2', [50.08, 12.07 - P.push, 55.08, P.bath2]], ['tileBath4', [0.92, 31.66, 10.42, 36.67]], ['tileBath3', [22.5, 32.66, 32, 37.67]], ['tileLaundry', [37.5, 25.25, 49.67, 32.25], [50.08, P.mech, 55.08, 32.25]]]) lay('f2', FLOOR2, m, list); // the mechanical room's goes with the laundry's
}

// Flat white ceilings, shown only while someone walks around. From outside, the floor above or the roof is all there is to see.
function ceilings(B, P) {
  const y0 = 21.91, y1 = 31.24 - 4.5, x1 = 11.58, x0 = 4.91 + 70 / 12, lay = (z, list) => list.forEach(([a, b, c, d]) => B.box('lids', 'ceiling', a, c, b, d, z, z + 0.03));
  lay(CEIL - 0.02, [[0.4, 0.4, 39.6, y0 - 0.0005], [16.6 - P.d, -4.6 + P.dz, 31.6 - P.d, 0.4], [39.6, 0.4, 55.6, BACK + 0.45], [39.6, BACK + 0.45, 46.2, 22.4], [46.2, BACK + 0.45, 55.6, 22.4], [32.3, 22.4, 55.6, 46.7], [x1, y0 - 0.0005, 32.3, 31.3], [x0, y1, x1, 31.24], [0.4, 31.3, 32.3, 51.6]]);
  lay(PLATE2 - 0.35, [[0.4, 0.4, 32.6, 51.6], [32.6, 0.4, 37.6, 32.8], [37.6, 11.6 - P.push, 55.6, 32.8]]);
  for (const [a, b, c, d] of [[x1 - 0.03, 11.78, y0, y1], [x0 + 0.02, 11.78, y1 - 0.06, y1 + 0.14]]) B.box('lids', 'ceiling', a, b, c, d, CEIL - 0.02, FLOOR2 + 0.03); // edge of the stair opening
}

export const ROOFINGS = { shingles: 'Shingles', metal: 'Standing seam metal', low: 'Shingles, metal on the low roofs' }, HOUSE_WALLS = { brick: 'Brick', lap: 'Lap siding', batten: 'Board and batten' };
// The choices the page opens with, which the measurements page describes.
export const defaults = () => ({ ...Object.fromEntries(OPTIONS.map((c) => [c.id, !!c.on])), hardware: 'fluted', doorHandles: 'tube', garageDoor: 'plain', frontDoor: 'drawn', windowTrim: 'sill', columnStyle: 'stone', columnSize: 'regular', lightStyle: 'lantern', numberPlace: 'door', fireplace: 'ledge', seating: 'rear', sitting: 'sectional', chandelier: 'shades', officeDoor: 'swing', powderWindow: 'tallMost', porchChairs: 'slats', rightRoof: 'upright', floorTile: 'square', ...Object.fromEntries(Object.keys(TILE_ROOMS).map((k) => [k, 'same'])), twoTone: false, entryInside: false, christmas: false, roofing: 'shingles', siding: 'brick', doors: false, windowsOpen: false, appliances: false, dormer: { ...LOOKS.blueprint.choices } });

// What the page draws before its first picture, which is from the front.
const STREET_SIDE = /^(walls [12]|doors 1|dormer|roof|porch|garage (doors|roof)|dining roof|gutters|house number|mailbox|flood|cameras|lawn|street|yard|lot line|fence|gates|patio post|christmas)/;

export function createHouse(materials) {
  const groups = Object.fromEntries(['ground', 'site', 'base', 'f0', 'cap0', 'furn0', 'f1', 'cap1', 'furn', 'f2', 'cap2', 'furn2', 'roofLow', 'roof', 'lids', 'cans0', 'cans', 'cans2'].map((n) => [n, new THREE.Group()])), B = new Builder(materials, groups);
  const house = { groups };
  // Redraws the parts that these choices change. `maxHeight` is the highest the roof may go, in feet above grade. `rightAngle` is for a right dormer unlike the other two.
  // With `soon`, only what shows from the street is drawn now, and `more` draws the rest.
  house.update = (o, dormerAngle, maxHeight, rightAngle = dormerAngle, soon = false) => {
    const P = buildPlan(o), size = COLUMN_SIZES[o.columnSize][1]; fitRooms(P);
    B.walking = !!o.walk; B.roofing = o.roofing; B.sided = o.siding !== 'brick'; B.grids = o.grids; B.airing = o.windowsOpen; B.start(soon ? STREET_SIDE : null);
    B.section('walls 1', [P.ext1, P.int1, P.porch, o.siding, o.grids, B.airing], () => { P.ext1.forEach((w) => exterior(B, 'f1', w, 0, GRADE, CEIL, P.porch)); P.int1.forEach((w) => interior(B, 'f1', w, 0)); });
    B.section('walls 0', [P.ext0, P.int0, B.airing], () => { P.ext0.forEach((w) => exterior(B, 'f0', w, FLOOR0, FLOOR0 - 0.33, w.top ?? CEIL0)); P.int0.forEach((w) => (w[0] === 'x' && w[1] === 26.41 ? middleWall(B, w) : interior(B, 'f0', w, FLOOR0))); });
    B.section('walls 2', [P.ext2, P.int2, P.angled, B.sided, o.grids, B.airing], () => { P.ext2.forEach((w) => exterior(B, 'f2', w, FLOOR2, w.bottom ?? CEIL, PLATE2)); P.int2.forEach((w) => interior(B, 'f2', w, FLOOR2)); slanted(B, P.angled, () => interior(B, 'f2', P.angled.wall, FLOOR2)); });
    windowTrims(B, P, o.windowTrim); baseboards(B, P); const swinging = doors(B, P, o);
    B.section('floors', [P.m, P.d, P.dz, P.push, P.mech, P.guestBath, P.longMud], () => floors(B, o, P));
    B.section('stairs', [], () => stairs(B));
    living(B, P, o); seating(B, o); kitchen(B, P, o); rooms(B, P, o); basement(B, P, o); B.section('wells', [P.rearEgress], () => wells(B, P));
    const rolling = garageDoors(B, P, o.garageDoor, o.doors, o.walk); const yardGates = gates(B, o.doors, o.walk); house.moving = o.walk ? [...swinging, ...rolling, ...yardGates] : [];
    if (o.walk) B.section('ceilings', [P.d, P.dz, P.push], () => ceilings(B, P));
    B.section('canned lights 0', [P.d, P.dz, P.longMud], () => cannedLights0(B, P)); B.section('canned lights', [P.longMud, P.split], () => cannedLights1(B, P)); B.section('garage lights', [P.longMud], () => stripLights(B, P)); B.section('canned lights 2', [P.bath2, P.mech, P.steam], () => cannedLights2(B, P)); vehicles(B, P.garage);
    B.section('lawn', [P.dz, P.rearEgress], () => lawn(B, P)); B.section('street', [], () => street(B)); B.section('lot line', [], () => lotLine(B)); B.section('yard', [P.rearEgress, o.wrapWalk, !o.wrapWalk && size, P.porch, entryDoor(P).a], () => yard(B, P, o.wrapWalk, size)); B.section('fence', [], () => fence(B)); B.section('cans', [], () => cans(B)); B.section('firewood', [], () => B.item('rack', () => firewood(B))); B.section('ball locker', [], () => B.item('locker', () => ballLocker(B))); B.section('air conditioners', [P.rearEgress], () => airConditioners(B, P)); B.section('generator', [o.generator], () => { if (o.generator) B.item('unit', () => generator(B)); }); B.section('patio', [P.dz], () => patio(B, P)); B.section('garden path', [P.dz, P.rearEgress], () => gardenPath(B, P)); B.section('garden', [P.rearEgress], () => vegetables(B, P));

    house.ridge = roof(B, P, o, dormerAngle, maxHeight, rightAngle); if (o.christmas) christmasLights(B, P);
    B.section('porch', [o.roofing, o.siding, size, P.push], () => {
      porch(B, size);
      // Fireplace bump-out on the left wall.
      B.box('f1', 'brick', -0.17, 0.1, HEARTH - 3, HEARTH + 3, GRADE - 0.15, 8.2); B.box('f1', B.sided ? 'dormerTrim' : 'stone', -0.24, 0.1, HEARTH - 3.07, HEARTH + 3.07, 8.2, 8.36);
      B.box('f1', 'ashlar', -0.27, 0.1, HEARTH - 3.1, HEARTH + 3.1, GRADE - 0.15, SKIRT); B.box('f1', 'ashlarJoint', -0.27, 0.1, HEARTH - 3.1, HEARTH + 3.1, SKIRT, SKIRT + 0.012);
      hipped(B, [37.97, 56.47], 11.5 - P.push, -1, 0.178, [0, 0.178], [0, 56, 0]);
    });
    B.section('mailbox', [P.porch], () => mailbox(B, P.porch)); houseNumber(B, P, o);
    columns(B, o.columnStyle, size, o.lightStyle, (x, y, z) => lantern(B, 'site', o.lightStyle, x, y, z, 1, 1, 6), o.numberPlace === 'column', (x, y, face) => columnNumber(B, x, y, face, size), P.porch);
    B.section('garage roof', [o.roofing, o.deck, o.lightStyle, P.garage.doors], () => {
      // The garage roof reaches a foot past the garage doors, like the other low roofs.
      shed(B, [32.9, 56.51], P.over.back, 47, P.over.edge, P.over.pitch, [[56, 'brick']]); if (o.deck) deck(B, P.over.back);
      const [[a1], [, b2]] = P.garage.doors; for (const x of [(32.92 + a1 - 0.2) / 2, (b2 + 0.2 + 56) / 2]) lantern(B, 'f1', o.lightStyle, x, 47, GARAGE_FLOOR + 6.3);
    });
    B.section('dining roof', [o.roofing, P.dz], () => diningRoof(B, P)); B.section('patio post', [P.dz], () => patioPost(B, P));
    gutters(B, P, o); rearLights(B, P, o.lightStyle); house.cameras = cameras(P); securityCameras(B, house.cameras); drawHoseBibs(B, P); meters(B);
    B.end();
    house.plan = P; list();
  };
  house.more = (ms) => { const left = B.more(ms); if (!left) list(); return left; };
  // The meshes that `more` has drawn and nobody has taken yet. All of them are hidden.
  house.fresh = () => { const made = B.fresh; B.fresh = []; return made.filter((m) => m.parent); };
  // Moves or removes furniture, as described at `arrange` in `builder.js`.
  const list = () => { house.uses = B.uses; house.furniture = B.furniture; house.appliances = B.appliances; house.lights = B.lamps; };
  // Makes the cabinets of one section ready to open. Returns whether it was drawn again for that.
  house.wake = (name) => { if (!B.wake(name)) return false; list(); for (const g of Object.values(groups)) g.updateMatrixWorld(); return true; };
  house.arrange = (edits) => { B.arrange(edits); house.uses = B.uses; house.lights = B.lamps; };
  return house;
}
