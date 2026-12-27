import * as THREE from 'three';
import { Builder, CX, CY, toWorld } from './builder.js';
import { buildPlan, ownWalls, OPTIONS, MUD, DINE, FLOOR2, CEIL, PLATE2, FLOOR0, CEIL0, GRADE, PORCH, GARAGE_FLOOR, STUD, BRICK, STUCCO, HIGH, colonial, DECK, PATIO, PAVER, STOOP, STEP, RECESS, CUBBY, HEARTH, DRIVE, STREET } from './plan.js';
import { kitchen } from './kitchen.js';
import { living } from './living.js';
import { rooms } from './rooms.js';
import { dormers, LOOKS } from './dormers.js';
import { garageDoors } from './garage.js';
import { columns, COLUMN_SIZES, PLACES } from './columns.js';
import { doors } from './doors.js';
import { baseboards } from './baseboards.js';
import { vehicles } from './vehicles.js';
import { gutters } from './gutters.js';
import { lantern, rearLights } from './lights.js';
import { cameras, securityCameras } from './cameras.js';
import { drawHoseBibs } from './hosebibs.js';
import { meters } from './meters.js';
import { firewood } from './firewood.js';
import { cans, fence, GATES, gates, PAVED, SIDE_WALK, STRIP } from './fence.js';
import { lawn, lotLine, street } from './lot.js';
import { vegetables, gardenPath } from './garden.js';
import { airConditioners } from './airconditioners.js';
import { isCased, windowTrims } from './windowtrim.js';
import { frontDoorway } from './frontdoors.js';
import { columnNumber, houseNumber } from './housenumber.js';
import { hallBeams } from './hall.js';
import { basement } from './basement.js';
import { wells, holes } from './wells.js';

// Points along a shallow arch that springs at height `zs` and peaks at `zc`.
function arc(x1, x2, zs, zc, n = 28) {
  const m = (x1 + x2) / 2, half = (x2 - x1) / 2, rise = zc - zs, r = (half * half + rise * rise) / (2 * rise);
  return Array.from({ length: n + 1 }, (_, i) => { const d = -half + (2 * half * i) / n; return [m + d, zc - r + Math.sqrt(r * r - d * d)]; });
}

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
export const PICTURE = [0, 0.28, 0.71, 1], PICTURE_BAR = 6.4; // how the big front windows are divided

// White inside trim around an opening: flat boards at the sides, and a header with a thin bead below and a projecting cap.
// `put` takes a span along the wall, a depth out from the wall face, and heights. `jamb` is how deep to line the opening.
function casing(put, { a, b, s, h }, jamb, floor, { sill = false, posts = [], rails = [] } = {}) {
  const w = 3.5 / 12, t = 0.02, p = a - w, q = b + w, d = 1 / 16, foot = sill ? s < floor ? s - w : Math.max(floor, s - w) : s;
  const room = floor + CEIL - h - 1 / 12, top = h + (room > 0 ? Math.min(5.5 / 12, room) : 5.5 / 12); // a window that carries on upstairs has its header there
  put(p, a, 0, d, foot, h); put(b, q, 0, d, foot, h);
  put(p - d / 2, q + d / 2, 0, 0.1, h, h + d); put(p, q, 0, d, h, top); put(p - d, q + d, 0, 2 * d, top, top + 1 / 12);
  if (jamb) { put(a, a + t, -jamb, 0, s, h); put(b - t, b, -jamb, 0, s, h); put(a, b, -jamb, 0, h - t, h); }
  if (!sill) return;
  put(a, b, 0, d, foot, s); put(a, b, -jamb, d, s, s + t);
  for (const x of posts) put(x - w / 2, x + w / 2, -jamb, d, s, h);
  for (const y of rails) put(a, b, -jamb, d, y - w / 2, y + w / 2);
}

const SKIRT = 0.9; // top of a stone base, above the first floor
// Plastered stud wall with an outside skin, plus its windows and doors.
function exterior(B, group, w, base, z1, z2) {
  const along = w.side === 'N' || w.side === 'S' ? 'y' : 'x';
  const out = w.side === 'N' || w.side === 'E' ? -1 : 1;
  const skin = w.skin ?? 'brick';
  const t = { brick: BRICK, concrete: 0.29 }[skin] ?? STUCCO; // basement walls stay just inside the foundation above them
  const span = (p, q) => [Math.min(w.f + out * p, w.f + out * q), Math.max(w.f + out * p, w.f + out * q)];
  let cut = false; // set for a window that carries on into the other floor's wall
  const put = (mat, a, b, p, q, s, h) => {
    if (cut) { s = Math.max(s, z1); h = Math.min(h, z2); if (s >= h) return; }
    const [c, d] = span(p, q); along === 'x' ? B.box(group, mat, a, b, c, d, s, h) : B.box(group, mat, c, d, a, b, s, h);
  };
  const ops = w.ops.map((o) => ({ ...o, s: o.s + base, h: o.h + base }));
  const under = ops.map((o) => (['window', 'picture'].includes(o.kind) ? o : { ...o, s: o.s - 0.03 })); // the floor covers the wall in a doorway
  const s0 = w.a - (w.e0 ?? t), s1 = w.b + (w.e1 ?? t);

  wall(B, group, 'plaster', along, ...span(base < 0 ? -STUD - 0.012 : -STUD, 0), w.a, w.b, base === 0 ? Math.max(z1, -0.9) : z1, z2, under);
  if (base === 0) {
    // Set back 0.03 from the brick, so inside corners need a little extra length to meet.
    wall(B, group, 'concrete', along, ...span(-STUD, t - 0.03), s0 - (w.e0 < 0 ? 0.05 : 0), s1 + (w.e1 < 0 ? 0.05 : 0), z1 - 0.1, -0.9, [...under, ...(w.low ?? [])]);
    wall(B, group, skin, along, ...span(0, t), s0, s1, -0.9, z2, ops);
  } else if (skin.startsWith('clad') && ops.length) B.panel(group, skin, [s0, s1, z1, z2 - 0.01], ops.map((o) => [o.a, o.b, o.s, o.h]), ...span(0, t)); // one piece, so no light shows through joints
  else wall(B, group, skin, along, ...span(0, t), s0, s1, z1, skin === 'brick' ? z2 : z2 - 0.01, ops);
  if (B.skirt && base === 0) wall(B, group, 'ashlar', along, ...span(t - 0.03, t + 0.1), w.a - ((w.e0 ?? t) >= 0 ? t + 0.1 : -0.34), w.b + ((w.e1 ?? t) >= 0 ? t + 0.1 : -0.34), z1 - 0.1, SKIRT, [...ops, ...(w.low ?? [])]);
  // Siding ends at a board on each outside corner. A brick wall that stops at another one's back still turns the corner there.
  if (B.sided && skin === 'brick') { const [c, d] = span(t - 0.02, t + 0.06), low = base ? z1 : B.skirt ? SKIRT : -0.9; for (const [e, p, q] of [[w.e0, w.a - t - 0.06, w.a - t + 0.4], [w.e1, w.b + t - 0.4, w.b + t + 0.06]]) if ((e ?? t) >= 0) along === 'x' ? B.box(group, 'dormerTrim', p, q, c, d, low, z2) : B.box(group, 'dormerTrim', c, d, p, q, low, z2); }
  along === 'x' ? B.box('cap' + group[1], 'cap', w.a, w.b, ...span(-STUD, 0), z2, z2 + 0.03) : B.box('cap' + group[1], 'cap', ...span(-STUD, 0), w.a, w.b, z2, z2 + 0.03);

  // Folding crank on the inside sill, at the bottom middle of a unit that opens.
  const crank = (m, s, y) => {
    put('bronze', m - 0.17, m + 0.17, y - 0.11, y, s, s + 0.065); put('bronze', m - 0.05, m + 0.05, y - 0.16, y - 0.05, s + 0.065, s + 0.11);
    put('bronze', m - 0.03, m + 0.3, y - 0.13, y - 0.08, s + 0.11, s + 0.14); put('bronze', m + 0.25, m + 0.31, y - 0.24, y - 0.08, s + 0.1, s + 0.15);
  };

  // Grid bars at the given fractions of a pane, 3/4 in wide.
  const bars = (p, q, r, u, vs, hs) => {
    for (const k of vs) put('frame', p + (q - p) * k - 0.03, p + (q - p) * k + 0.03, -0.08, -0.05, r, u);
    for (const k of hs) put('frame', p, q, -0.08, -0.05, r + (u - r) * k - 0.03, r + (u - r) * k + 0.03);
  };
  const grid = (p, q, r, u) => bars(p, q, r, u, ...colonial(q - p, u - r));

  for (const o of ops) {
    if (o.slit) { // too low for the usual frame and casing
      const { a, b, s, h } = o, k = 0.05, e = 0.29, i = -STUD - 0.012, ring = (m, r, p, q) => { put(m, a, a + r, p, q, s, h); put(m, b - r, b, p, q, s, h); put(m, a, b, p, q, h - r, h); put(m, a, b, p, q, s, s + r); };
      ring('frame', k, 0.06, e); put('glass', a + k, b - k, 0.14, 0.17, s + k, h - k); ring('casing', 0.015, i, 0.06);
      put('casing', a - 0.25, a, i - 0.06, i, s - 0.25, h); put('casing', b, b + 0.25, i - 0.06, i, s - 0.25, h); put('casing', a, b, i - 0.06, i, s - 0.25, s); continue;
    }
    cut = o.kind === 'window' && (o.s < z1 || o.h > z2);
    const { a, b, s, h } = o, f = 0.17, isWin = o.kind === 'window' || o.kind === 'picture', inner = isWin ? STUD - SILL : 0.22, plain = isCased(w, o);
    const lite = (p, q, r, u, back = 0) => {
      put('frame', p, p + f, back - inner, back + 0.02, r, u); put('frame', q - f, q, back - inner, back + 0.02, r, u);
      put('frame', p + f, q - f, back - inner, back + 0.02, u - f, u); put('frame', p + f, q - f, back - inner, back + 0.02, r, r + f);
      const half = o.frosted ? (r + u) / 2 : r + f; if (o.frosted) put('frosted', p + f, q - f, back - 0.13, back - 0.08, r + f, half);
      put('glass', p + f, q - f, back - 0.13, back - 0.08, half, u - f);
    };
    // Front openings are simply cased, as on the elevation. `windowtrim.js` draws around the others.
    if (plain && o.kind !== 'entry') {
      const tr = skin === 'brick' ? 0.05 : 0.06, c = 0.2, mat = o.kind === 'garage' ? (B.sided ? 'dormerTrim' : 'trim') : 'frame';
      const k = isWin ? 0.03 : 0, y = isWin ? 0 : t - 0.02; // window casings also line the opening
      put(mat, a - c, a + k, y, t + tr, s, h); put(mat, b - k, b + c, y, t + tr, s, h); put(mat, a - c, b + c, y, t + tr, h - k, h + c);
      if (isWin) put(mat, a - c, b + c, y, t + tr, s - c, s + k);
    }
    if (o.kind !== 'garage' && !o.spring) { // an arched opening has its own trim
      const posts = o.kind === 'picture' ? PICTURE.slice(1, 3) : isWin ? Array.from({ length: o.units - 1 }, (_, i) => (i + 1) / o.units) : [];
      casing((p, q, r, u, z, y) => put('casing', p, q, -STUD - u, -STUD - r, z, y), o, STUD - ({ entry: 0.5, slabDoor: 0.3 }[o.kind] ?? inner), base,
        { sill: isWin, posts: posts.map((k) => a + (b - a) * k), rails: o.kind === 'picture' ? [PICTURE_BAR + base] : [] });
    }
    for (const i of o.opens ?? []) { const k = o.kind === 'picture' ? PICTURE : Array.from({ length: o.units + 1 }, (_, j) => j / o.units); crank(a + (b - a) * (k[i] + k[i + 1]) / 2, s + 0.02, -inner); }
    if (!isWin) put('stone', a, b, -0.38, 0.04, s - 0.08, s + 0.02);
    if (o.kind === 'picture') {
      const x = PICTURE.map((k) => a + (b - a) * k), z = PICTURE_BAR + base;
      for (let i = 0; i < 3; i++) {
        lite(x[i], x[i + 1], s, z); lite(x[i], x[i + 1], z, h);
        if (B.grids) { grid(x[i] + f, x[i + 1] - f, s + f, z - f); grid(x[i] + f, x[i + 1] - f, z + f, h - f); } else bars(x[i] + f, x[i + 1] - f, s + f, z - f, i === 1 ? [1 / 3, 2 / 3] : [0.5], [0.2, 0.8]);
      }
    } else if (isWin) {
      const n = o.units, uw = (b - a) / n;
      for (let i = 0; i < n; i++) {
        lite(a + i * uw, a + (i + 1) * uw, s, h);
        if (B.grids && base >= 0 && s - base < HIGH) grid(a + i * uw + f, a + (i + 1) * uw - f, s + f, h - f); else if (plain) bars(a + i * uw + f, a + (i + 1) * uw - f, s + f, h - f, [0.5], [0.25, 0.5, 0.75]);
      }
    } else if (o.kind === 'entry') frontDoorway(B, w, o, skin, t, STUD);
    else if (o.kind === 'slabDoor') {
      put('frame', a, a + 0.15, -0.3, 0.05, s, h); put('frame', b - 0.15, b, -0.3, 0.05, s, h); put('frame', a, b, -0.3, 0.05, h - 0.15, h);
    } else if (o.kind === 'garage') {
      put('trim', a, a + 0.12, -0.2, t, s, h); put('trim', b - 0.12, b, -0.2, t, s, h); put('trim', a, b, -0.2, t, h - 0.12, h);
    }
  }
}

const slanted = (B, { pin, degrees }, draw) => B.swing(pin, [1, 0], [0, -1], degrees, draw);

function interior(B, group, [axis, c1, c2, a, b, ops = []], base) {
  const lifted = ops.map((o) => ({ ...o, s: o.s + base, h: o.h + base }));
  wall(B, group, 'plaster', axis, c1, c2, a, b, base, base + CEIL, lifted);
  const cap = 'cap' + group[1];
  axis === 'x' ? B.box(cap, 'cap', a, b, c1, c2, base + CEIL, base + CEIL + 0.03) : B.box(cap, 'cap', c1, c2, a, b, base + CEIL, base + CEIL + 0.03);
  for (const o of lifted) {
    for (const [face, dir, jamb] of [[c1, -1, 0], [c2, 1, c2 - c1]]) casing((p, q, r, u, z, y, mat = 'casing') => {
      const [d, e] = [face + dir * r, face + dir * u].sort((m, n) => m - n);
      axis === 'x' ? B.box(group, mat, p, q, d, e, z, y) : B.box(group, mat, d, e, p, q, z, y);
    }, o, jamb, base);
  }
}

const HEEL = 0.27;
const clip = (poly, f) => {
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], a = f(p), b = f(q);
    if (a >= 0) out.push(p);
    if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
};

// One flat face of a roof, facing up. A metal roof has a raised seam every 16" up its slope, in line with the seams of the faces beside it.
const SEAM = 4 / 3, seamed = (B, group) => B.roofing === 'metal' || (B.roofing === 'low' && group === 'roofLow');
function roofing(B, group, pts) {
  B.poly(group, group === 'roofLow' ? 'shingleLow' : 'shingle', pts); if (!seamed(B, group)) return;
  const [a, b, c] = pts, [p, q] = [b, c].map((e) => e.map((v, i) => v - a[i])), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) * Math.sign(n[2]), up = n.map((v) => v / l), h = Math.hypot(up[0], up[1]);
  const across = [-up[1] / h, up[0] / h], u = ([x, y]) => (x - CX) * across[0] + (y - CY) * across[1], us = pts.map(u);
  for (let k = Math.ceil(Math.min(...us) / SEAM); k * SEAM < Math.max(...us); k++) {
    const ends = pts.flatMap((e, i) => { const j = (i + 1) % pts.length, t = (k * SEAM - us[i]) / (us[j] - us[i]); return us[i] !== us[j] && t >= 0 && t <= 1 ? [e.map((v, d) => v + (pts[j][d] - v) * t)] : []; }).sort((s, t) => t[2] - s[2]);
    if (ends.length > 1) seam(B, group, ends[0], ends.at(-1), across, up);
  }
}
function seam(B, group, top, foot, [ax, ay], [nx, ny, nz]) {
  const at = ([x, y, z], side, k) => [x + ax * side * 0.045 + nx * k, y + ay * side * 0.045 + ny * k, z + nz * k], t = 0.13;
  for (const s of [-1, 1]) B.poly(group, 'seam', [at(top, s, 0), at(foot, s, 0), at(foot, s, t), at(top, s, t)]);
  B.poly(group, 'seam', [at(top, -1, t), at(foot, -1, t), at(foot, 1, t), at(top, 1, t)]); B.poly(group, 'seam', [at(foot, -1, 0), at(foot, 1, 0), at(foot, 1, t), at(foot, -1, t)]);
}

// Hip roof made of planes rising from the listed eaves. Unlisted sides butt against a wall. `slopes` gives the
// slope of each side. Above a rise of `knee` the slopes are only `cap` as steep. Overlapping hips on the same
// plate height form correct hips and valleys.
function planeRoof(B, group, r, sides, top, slopes, knee, cap, ov, front = ov) {
  const X1 = r[0] - (sides.includes('N') ? ov : 0), X2 = r[1] + (sides.includes('S') ? ov : 0);
  const Y1 = r[2] - (sides.includes('E') ? ov : 0), Y2 = r[3] + (sides.includes('W') ? front : 0);
  const D = { N: ([x]) => (x - X1) * slopes.N, S: ([x]) => (X2 - x) * slopes.S, E: ([, y]) => (y - Y1) * slopes.E, W: ([, y]) => (Y2 - y) * slopes.W }, height = (d) => Math.min(d, knee) + Math.max(0, d - knee) * cap;
  for (const s of sides) {
    let face = [[X1, Y1], [X1, Y2], [X2, Y2], [X2, Y1]];
    for (const o of sides) if (o !== s) face = clip(face, (p) => D[o](p) - D[s](p) + 1e-6);
    for (const part of [(p) => knee - D[s](p), (p) => D[s](p) - knee]) {
      const poly = clip(face, part);
      if (poly.length > 2) roofing(B, group, poly.map((p) => [...p, top + HEEL + height(D[s](p))]));
    }
  }
  B.box(group, 'trim', X1, X2, Y1, Y2, top - 0.3, top - 0.24);
  const zs = [top - 0.32, top + HEEL + 0.02], t = 0.1;
  if (sides.includes('N')) B.box(group, 'trim', X1 - t, X1, Y1, Y2, ...zs);
  if (sides.includes('S')) B.box(group, 'trim', X2, X2 + t, Y1, Y2, ...zs);
  if (sides.includes('E')) B.box(group, 'trim', X1 - (sides.includes('N') ? t : 0), X2 + (sides.includes('S') ? t : 0), Y1 - t, Y1, ...zs);
  if (sides.includes('W')) B.box(group, 'trim', X1 - (sides.includes('N') ? t : 0), X2 + (sides.includes('S') ? t : 0), Y2, Y2 + t, ...zs);
}

// Gable over a front bay, with short eave returns at its feet. Its ridge runs back to `yBack`, then slopes down like a hip, which
// shows only where the main roof is lower.
function frontGable(B, group, [x1, x2], yFront, yBack, top, pitch, ov, face) {
  const m = (x1 + x2) / 2, half = (x2 - x1) / 2 + ov, H = half * pitch, z = top + HEEL, t = 0.374 * Math.hypot(1, pitch), s = t - 0.06, yf = yFront + 0.6;
  const a = [m - half, z], r = [m, z + H], b = [m + half, z];
  roofing(B, group, [[a[0], yBack - half, a[1]], [a[0], yf, a[1]], [r[0], yf, r[1]], [r[0], yBack, r[1]]]);
  roofing(B, group, [[r[0], yBack, r[1]], [r[0], yf, r[1]], [b[0], yf, b[1]], [b[0], yBack - half, b[1]]]);
  roofing(B, group, [[b[0], yBack - half, b[1]], [a[0], yBack - half, a[1]], [r[0], yBack, r[1]]]);
  B.poly(group, 'dormerTrim', [[r[0], yBack, r[1] - s], [r[0], yf, r[1] - s], [a[0], yf, a[1] - s], [a[0], yBack, a[1] - s]]);
  B.poly(group, 'dormerTrim', [[b[0], yBack, b[1] - s], [b[0], yf, b[1] - s], [r[0], yf, r[1] - s], [r[0], yBack, r[1] - s]]);
  B.poly(group, 'dormerTrim', [[a[0], yf, a[1] - t], [r[0], yf, r[1] - t], [r[0], yf, r[1]], [a[0], yf, a[1]]]);
  B.poly(group, 'dormerTrim', [[r[0], yf, r[1] - t], [b[0], yf, b[1] - t], [b[0], yf, b[1]], [r[0], yf, r[1]]]);
  const w = yFront + STUCCO, e = 0.2;
  B.tris(group, face, [[a[0] + e, w, z - 0.3], [b[0] - e, w, z - 0.3], [m, w, z + H - e * pitch - 0.3]]);
  const back = yFront - 0.7;
  for (const [p, q] of [[a[0], x1 - STUCCO], [x2 + STUCCO, b[0]]]) B.box(group, 'dormerTrim', p, q, back, yf + 0.03, top - 0.4, z + 0.01);
}

// Low single-slope roof from `back` down to `eave`, with square closed ends. `wall` is the wall face under the eave,
// and `ends` lists the [x, skin] of each end wall.
function shed(B, [x1, x2], back, wall, eave, pitch, ends = []) {
  const g = 'roofLow', z = CEIL + HEEL, zAt = (y) => z + Math.abs(eave - y) * pitch, k = 0.24, d = Math.sign(eave - back);
  const poly = (mat, pts) => B.poly(g, mat, d > 0 ? pts : pts.toReversed()), top = [[x1, back, zAt(back)], [x1, eave, z], [x2, eave, z], [x2, back, zAt(back)]];
  roofing(B, g, d > 0 ? top : top.toReversed());
  poly('trim', [[x2, back, zAt(back) - k], [x2, eave, z - k], [x1, eave, z - k], [x1, back, zAt(back) - k]]);
  for (const x of [x1, x2]) poly('trim', [[x, back, zAt(back) - k], [x, eave, z - k], [x, eave, z], [x, back, zAt(back)]]);
  // The overhang is boxed in at both ends, and behind where it passes the end walls. The gutter ends against this.
  for (const x of [x1, x2]) poly('trim', [[x, wall, CEIL - 0.04], [x, eave, CEIL - 0.04], [x, eave, z - 0.02], [x, wall, zAt(wall) - 0.02]]);
  poly('trim', [[x1, wall, CEIL - 0.04], [x2, wall, CEIL - 0.04], [x2, wall, zAt(wall) - 0.02], [x1, wall, zAt(wall) - 0.02]]);
  for (const [x, skin] of ends) {
    const end = [[x, back, CEIL - 0.05], [x, wall, CEIL - 0.05], [x, wall, zAt(wall) - 0.02], [x, back, zAt(back) - 0.02]];
    B.poly(g, skin, end); B.poly(g, skin, end.toReversed());
  }
  const box = (p, q, ...zs) => B.box(g, 'trim', x1, x2, Math.min(p, q), Math.max(p, q), ...zs);
  box(wall - d * 0.1, eave, CEIL - 0.04, CEIL - 0.015); box(eave - d * 0.1, eave + d * 0.02, CEIL - 0.04, z);
}

// Deck over the garage, out to `y2`. A low curb hides the top of the skirt roof and carries the railing.
function deck(B, y2) {
  const g = 'roofLow', { x: [x1, x2], y: [y1], z, curb, rail } = DECK, top = z + rail, c = curb + 0.1;
  B.box(g, 'concreteLight', x1 - 0.02, x2, y1 - 0.4, y2 - 0.1, z - 0.22, z);
  B.box(g, 'brick', x2, x2 + BRICK, y1, y2, CEIL, curb); B.box(g, 'trim', x1, x2, y2 - 0.15, y2, CEIL, curb);
  B.box(g, 'trim', x1, x2 + BRICK + 0.05, y2 - 0.27, y2 + 0.08, curb, c); B.box(g, 'trim', x2 - 0.05, x2 + BRICK + 0.05, y1, y2 - 0.27, curb, c);
  const yr = y2 - 0.1, xr = x2 + BRICK / 2;
  const run = (axis, at, a, b, posts) => {
    const put = (p, q, r, z1, z2) => (axis === 'x' ? B.box(g, 'rail', p, q, at - r, at + r, z1, z2) : B.box(g, 'rail', at - r, at + r, p, q, z1, z2));
    put(a, b, 0.11, top - 0.12, top); put(a, b, 0.06, c + 0.2, c + 0.3);
    for (let i = 0; i <= posts; i++) { const p = a + ((b - a) * i) / posts; put(p - 0.15, p + 0.15, 0.15, c, top + 0.08); }
    const n = Math.round((b - a) / 0.38); for (let i = 1; i < n; i++) { const p = a + ((b - a) * i) / n; put(p - 0.03, p + 0.03, 0.03, c + 0.3, top - 0.12); }
  };
  run('x', yr, x1 + 0.15, xr, 4); run('y', xr, y1 + 0.15, yr, 2);
}

// Black metal mailbox on the brick between the front door and the column to its right, 15" wide, with a sloped lid at chest height.
function mailbox(B) {
  const x = 20.4, y = 52, z = PORCH + 3.65, w = 0.625, side = (mat, x1, x2, pts) => { // an outline of [out from the wall, up], carried from x1 to x2
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([p, u]) => new THREE.Vector2(CY - y - p, z + u))), { depth: x2 - x1, bevelEnabled: false }); B.add('f1', mat, g.rotateY(Math.PI / 2).translate(x1 - CX, 0, 0));
  };
  side('metal', x - w, x + w, [[-0.02, 0], [0.4, 0], [0.4, 0.76], [-0.02, 0.98]]);
  side('dark', x - w + 0.012, x + w - 0.012, [[0, 0.7], [0.412, 0.7], [0.412, 0.79], [0, 1]]); // gap under the lid
  side('metal', x - w - 0.03, x + w + 0.03, [[-0.02, 1.0], [0.45, 0.78], [0.45, 0.71], [0.475, 0.71], [0.475, 0.8], [-0.02, 1.035]]);
  B.box('f1', 'brass', x - 0.05, x + 0.05, y + 0.47, y + 0.52, z + 0.725, z + 0.765);
  const line = (p, q) => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.009, [u, v] = [(p[1] - q[1]) / n, (q[0] - p[0]) / n]; B.prism('f1', 'brass', [[p[0] - u, p[1] - v], [q[0] - u, q[1] - v], [q[0] + u, q[1] + v], [p[0] + u, p[1] + v]].map(([i, j]) => [x + i, z + 0.36 + j]), y + 0.39, y + 0.412); };
  const e = [[-0.24, -0.15], [0.24, -0.15], [0.24, 0.15], [-0.24, 0.15]]; e.forEach((p, i) => line(p, e[(i + 1) % 4])); line(e[3], [0, -0.03]); line([0, -0.03], e[2]); // an envelope on the front
}

// Porch roof: a shed with an eyebrow arch over the entry. Its beams are as wide as the columns need, `size` times the usual.
function porch(B, pitch, size) {
  const top = CEIL, z = top + HEEL, yE = 57.8, yB = 52, [L, R] = [-0.15, 33.2], [a, b] = [PLACES[1] + 0.75, PLACES[2] - 0.75], y1 = 55.8 - 0.4 * size, y2 = 55.8 + 0.4 * size;
  shed(B, [L, a], yB, yB, yE, pitch); shed(B, [b, R], yB, yB, yE, pitch);
  const outer = arc(a, b, z, 10.42), mid = arc(a, b, top, 9.93), under = arc(a, b, 8.5, 9.46), zAt = (y) => z + (yE - y) * pitch, meet = (h) => yE - (h - z) / pitch;
  // The arch keeps the shed's shingle courses. Faces this steep sideways would otherwise turn the shingles on end.
  const course = (p) => ({ p, uv: [p[0] - CX, (zAt(p[1]) * pitch - (p[1] - CY)) / Math.hypot(1, pitch)] });
  for (let i = 0; i < outer.length - 1; i++) {
    const [[p, u], [q, v]] = [outer[i], outer[i + 1]], [[, c], [, d]] = [mid[i], mid[i + 1]];
    roofing(B, 'roofLow', [[p, yB, zAt(yB)], [p, meet(u), u], [q, meet(v), v], [q, yB, zAt(yB)]]);
    B.decal('roofLow', 'shingleLow', [[p, meet(u), u], [p, yE, u], [q, yE, v], [q, meet(v), v]].map(course));
    if (seamed(B, 'roofLow')) for (let k = Math.ceil((p - CX) / SEAM); k * SEAM < q - CX; k++) { const x = CX + k * SEAM, h = u + ((v - u) * (x - p)) / (q - p); seam(B, 'roofLow', [x, meet(h), h], [x, yE, h], [1, 0], [0, 0, 1]); }
    B.poly('roofLow', 'trim', [[q, yB, d], [q, yE, d], [p, yE, c], [p, yB, c]]);
  }
  B.prism('roofLow', 'trim', [...outer.map(([x, u]) => [x, u - 0.03]), ...mid.toReversed()], yE - 0.1, yE + 0.02);
  B.prism('roofLow', 'trim', [...mid, ...under.toReversed()], y1, y2);
  B.box('roofLow', 'trim', 1.5 - 0.5 * size, a, y1, y2, 8.5, top); B.box('roofLow', 'trim', b, 31.4 + 0.5 * size, y1, y2, 8.5, top);
  for (const x of [1.5, 31.4]) B.box('roofLow', 'trim', x - 0.35 * size, x + 0.35 * size, yB, y1 + 0.1, 8.5, top - 0.02);
}

// Landing, walls and handrails of the flights going down. The steps themselves are drawn with the ones going up.
function basementStairs(B, { rise, run, x0, up, dn, land, nose }) {
  const x1 = 11.58, low = -9 * rise, slope = rise / run, mid = ([a, b]) => (a + b) / 2, p = 'plaster';
  B.beam('f1', p, [x1, mid(up), -0.35], [x0, mid(up), land - rise - 0.35], up[1] - up[0], 0.15); B.beam('f0', p, [x1, mid(dn), -rise - 0.35], [x0, mid(dn), low - 0.35], dn[1] - dn[0], 0.15); // undersides
  B.box('f0', 'wood', 0.9, x0, 21.91, 31.24, low - 0.12, low); B.box('f0', p, 0.9, x0, 21.91, 31.24, low - 0.9, low - 0.12);
  B.tread('f0', x0 - 0.3, x0 + nose, 21.91, 26.41, low + 0.004, 25); B.box('f0', 'riser', x0 - 0.05, x0 + 0.01, 21.91, 26.41, low - rise, low - 0.12);
  B.box('f0', p, 7.2, 7.6, dn[0], 31.25, FLOOR0, -rise - (x1 - 7.6) * slope - 0.3); // low side of the closet under the stairs
  // The middle wall comes up to the first floor between the flights, and thin plates cover the edges of that floor.
  B.box('f1', p, x0, x1, up[1], dn[0], CEIL0, -0.03); B.box('f1', 'wood', x0 - 0.02, x1, up[1] - 0.02, dn[0] + 0.02, -0.03, 0);
  B.box('f1', p, 0.92, x1, 21.9, 21.96, CEIL0 - 0.01, -0.005); B.box('f1', p, 0.92, x1 + 0.5, 31.2, 31.25, CEIL0 - 0.01, -0.005); B.box('f1', p, 0.9, 0.935, 21.91, 31.24, CEIL0 - 0.75, land - 0.9);
  B.box('f1', p, x1 - 0.03, x1 + 0.005, 21.91, up[1], CEIL0 - 0.01, -0.3); B.box('f1', p, x1 - 0.03, x1 + 0.005, ...dn, CEIL0 - 0.01, -0.12);
  const rail = (y, wall, a, b) => { B.beam('f0', 'handrail', a, b, 0.13, 0.15); for (const k of [0.08, 0.5, 0.92]) { const [x, , z] = a.map((v, i) => v + (b[i] - v) * k); B.box('f0', 'metal', x - 0.03, x + 0.03, Math.min(y, wall), Math.max(y, wall), z - 0.14, z - 0.08); } };
  rail(31.02, 31.24, [x1 - 0.1, 31.02, 2.9 - rise * 0.2], [x0 + 0.1, 31.02, low + rise + 2.9]); rail(22.13, 21.91, [x0 + 0.1, 22.13, low + 2.85], [x1 - 0.6, 22.13, FLOOR0 + rise + 2.7]);
}

function stairs(B, o) {
  const rise = 7.25 / 12, run = 10 / 12, x0 = 4.91, w = o.stairs ? 4.5 : 4, land = 9 * rise;
  const up = [21.91, 21.91 + w], dn = [31.24 - w, 31.24], wide = ([a, b]) => [a - 0.04, b + 0.03], nose = 0.09; B.note('stairs', { rise, run, wide: w, risers: 17, landing: 9 }); // treads overhang the sides slightly, and the risers by an inch
  for (let i = 0; i < 8; i++) {
    const x = 11.58 - (i + 1) * run, z = (i + 1) * rise;
    B.tread('f1', x - 0.02, x + run + nose, ...wide(up), z, i);
    for (const y of [up[0], up[1] - 0.06]) B.box('f1', 'plaster', x, x + run, y, y + 0.06, 0, z - 0.12); B.box('f1', 'riser', x + run, x + run + 0.01, ...up, z - rise, z - 0.12);
    const x2 = x0 + i * run, z2 = land + (i + 1) * rise;
    if (i < 7) { B.tread('f1', x2 - nose, x2 + run + 0.02, ...wide(dn), z2, i + 9); B.box('f1', 'riser', x2, x2 + 0.06, ...dn, z2 - rise - 0.02, z2 - 0.12); }
    B.tread('f0', x - nose, x + run + 0.02, ...dn, -z, i + 18); B.box('f0', 'riser', x, x + 0.06, ...dn, -z - rise - 0.02, -z - 0.12);
    if (i < 7) { const z3 = -(10 + i) * rise; B.tread('f0', x2 - 0.02, x2 + run + nose, 21.91, 26.41, z3, i + 26); B.box('f0', 'riser', x2 + run - 0.05, x2 + run + 0.01, 21.91, 26.41, z3 - rise, z3 - 0.12); }
  }
  basementStairs(B, { rise, run, x0, up, dn, land, nose });
  B.beam('f1', 'plaster', [x0, (dn[0] + dn[1]) / 2, land - 0.35], [x0 + 7 * run, (dn[0] + dn[1]) / 2, land + 7 * rise - 0.35], dn[1] - dn[0], 0.15);
  B.box('f2', 'wood', x0 + 7 * run, 11.58, ...dn, FLOOR2 - 0.9, FLOOR2);
  B.box('f1', 'wood', 0.9, x0, 21.91, 31.24, land - 0.12, land);
  B.tread('f1', x0 - 0.3, x0 + nose, ...wide(up), land + 0.004, 8); B.tread('f1', x0 + 7 * run - nose, x0 + 7 * run + 0.3, ...wide(dn), FLOOR2 + 0.004, 17); // edges of the landing and the upstairs floor
  B.box('f1', 'plaster', 0.9, x0, 21.91, 31.24, land - 0.9, land - 0.12); B.box('f1', 'riser', x0, x0 + 0.01, ...up, land - rise, land - 0.12);
  B.box('f1', 'plaster', 0.9, x0, 21.91, 22.3, 0, land - 0.9); // wall under the landing, behind the piano
  for (const r of [[11.56, 11.76, 21.91, dn[0]], [1, 11.57, 21.8, 21.98], [x0 + 7 * run - 0.1, x0 + 7 * run + 0.08, dn[0] - 0.05, 31.24], [x0 + 7 * run, 11.76, dn[0] - 0.05, dn[0] + 0.13]]) B.box('f2', 'cap', ...r, FLOOR2 - 0.92, FLOOR2 + 0.02); // stair opening edge
  B.box('f2', 'plaster', 0.92, x0 + 7 * run, 31.22, 31.35, CEIL, FLOOR2 + 0.02); // the wall beside the stairs carries on between the floors
  // Black posts and seven slim bars under a wood handrail. On the flights p and q follow the tread edges, and the posts drop to the treads.
  const rail = (p, q, { g = 'f1', drop = 0 } = {}) => {
    const up = (v, h) => [v[0], v[1], v[2] + h], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.6)), k = 0.065;
    B.beam(g, 'handrail', up(p, 3), up(q, 3), 0.2, 0.14);
    for (let i = 1; i <= 7; i++) B.beam(g, 'metal', up(p, i * 0.365), up(q, i * 0.365), 0.05);
    for (let i = 0; i <= n; i++) { const [x, y, z] = p.map((v, j) => v + ((q[j] - v) * i) / n); B.box(g, 'metal', x - k, x + k, y - k, y + k, z - drop, z + 2.97); }
  };
  const u = up[1] + 0.08, d = dn[0] - 0.08, r = up[0] + 0.09, top = x0 + 7 * run;
  rail([11.5, u, rise], [x0, u, land], { drop: rise }); rail([x0, d, land + rise], [top, d, FLOOR2], { drop: rise });
  rail([x0, u, land], [x0, d, land]);
  rail([11.5, r, rise], [x0, r, land], { drop: rise }); rail([x0, r, land], [1, r, land]); // living room side, then along the landing to the outside wall
  rail([11.45, d, 0], [x0, d, 0]);
  rail([11.7, 22.0, FLOOR2], [11.7, d, FLOOR2], { g: 'f2' }); rail([top, d, FLOOR2], [11.7, d, FLOOR2], { g: 'f2' });
}

function shrub(B, x, y, r) {
  const s = new THREE.IcosahedronGeometry(r, 2), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.07 * Math.sin(a * 9 + x) * Math.cos(b * 8 + y) + 0.05 * Math.sin(c * 13); p.setXYZ(i, a * k, b * k * 0.85, c * k); }
  const w = toWorld(x, y, GRADE + r * 0.55); s.translate(w.x, w.y, w.z); B.add('base', 'shrub', s, true);
}

const notch = (size) => [2.3, 55.8 - 0.85 * size]; // the porch's side steps are cut this far in, and forward to the corner column
const TREADS = [1, 2].map((k) => PORCH - ((PORCH - PAVER) * k) / 3); // the steps up to the porch have three equal risers
const ENTRY = { a: 13.835, b: 19.335, y: 55.06 }; // the front steps' ends, as wide as the front door, and how far back `inset` cuts them into the porch, which leaves 3 ft in front of the door
const CUTS = [-2, -1, 0, 1, 2].map((k) => (ENTRY.a + ENTRY.b) / 2 + 5.5 * k); // joints cut across the porch's concrete, one in the middle of the front door
// Exposed aggregate concrete, with joints cut across it at each of `xs` and `ys` that crosses it.
function poured(B, g, x1, x2, y1, y2, z1, z2, xs = [], ys = []) {
  const r = 0.014, low = z2 - 0.008, inside = (list, a, b) => list.filter((v) => v > a + r && v < b - r), cx = inside(xs, x1, x2), cy = inside(ys, y1, y2);
  const spans = (a, b, cuts) => [a, ...cuts].map((v, i) => [i ? v + r : v, i < cuts.length ? cuts[i] - r : b]);
  for (const [a, b] of spans(x1, x2, cx)) { for (const [c, d] of spans(y1, y2, cy)) B.box(g, 'concretePebble', a, b, c, d, z1, z2); for (const y of cy) B.box(g, 'concreteCut', a + (a === x1 && 0.008), b - (b === x2 && 0.008), y - r, y + r, z1, low); }
  for (const x of cx) B.box(g, 'concreteCut', x - r, x + r, y1 + 0.008, y2 - 0.008, z1, low);
}

// Driveway, walks, front porch and planting. With `wrap`, the left walk carries on around the porch to the front walk, and the porch has no side steps. With `inset`, the front steps are cut into the porch. With `whole`, its base and steps are aggregate like its top.
function yard(B, P, wrap, inset, size, whole) {
  const [cut, side] = notch(size), [upper, lower] = TREADS, under = PORCH - 0.25;
  B.box('base', 'drive', ...DRIVE, 47, STREET.walk[0], GRADE - 0.3, GRADE + 0.08);
  // Front walk: out from the porch steps and as wide as they are, then right to the driveway, 3 ft from the porch.
  const w = new THREE.Shape(), e = -SIDE_WALK, near = 60, far = 64, { a, b } = ENTRY, from = inset ? 57 : 59.3; w.moveTo(a, from); w.lineTo(b, from); w.lineTo(b, near); w.lineTo(33.4, near); w.lineTo(33.4, far); if (!wrap) w.lineTo(a, far);
  // Side pavers: from the garage side of the house to the fence behind the gate, as wide as the gate in front of it, then left to the driveway.
  const { y: at, b: edge } = GATES[0], v = new THREE.Shape(); v.moveTo(56, 0); v.lineTo(PAVED, 0); v.lineTo(PAVED, at); v.lineTo(edge, at); v.lineTo(edge, 52.7); v.lineTo(55.6, 52.7); v.lineTo(55.6, 47); v.lineTo(56, 47);
  // Left side: from the front walk or the porch's side steps around the corner, along the house and through the gate, then as wide as the yard, out to the pavers by the fence, down to the back patio.
  const back = PATIO.y - 0.1, l = wrap ? w : new THREE.Shape(); if (wrap) l.lineTo(e, far); else { l.moveTo(0, side); l.lineTo(e, side); }
  const c = STRIP.inner.left, gate = STRIP.outer.front; l.lineTo(e, gate); l.lineTo(c, gate); l.lineTo(c, back); l.lineTo(0, back); l.lineTo(0, 0);
  if (wrap) { l.lineTo(0, near); l.lineTo(a, near); } // back along the porch, in front of the shrubs
  for (const [side, walk] of [['N', l], ['S', v]]) for (const r of holes(P, -0.02, side)) walk.holes.push(new THREE.Path(r.map(([x, y]) => new THREE.Vector2(x, y))));
  for (const path of new Set([w, v, l])) { const walk = new THREE.ExtrudeGeometry(path, { depth: 0.37, bevelEnabled: false, curveSegments: 16 }); walk.rotateX(Math.PI / 2); walk.translate(-CX, GRADE + 0.07, -CY); B.add('base', 'walk', walk); }
  // Porch. The drawings show no entry steps, so those are left out of the flat elevations, unless they are cut into the porch, where they would leave a hole.
  const base = (x1, x2, y2 = 57, y1 = 52) => (whole ? poured(B, 'site', x1, x2, y1, y2, GRADE - 0.3, under, CUTS) : B.box('site', 'ashlar', x1, x2, y1, y2, GRADE - 0.3, under)), slab = (x1, x2, y2 = 57.12, y1 = 52) => poured(B, 'site', x1, x2, y1, y2, under, PORCH, CUTS);
  const paving = whole ? 'concretePebble' : 'walk', step = (y1, y2, z) => B.box(inset ? 'site' : 'base', paving, ENTRY.a, ENTRY.b, y1, y2, GRADE - 0.3, z);
  const front = (x, edge) => { if (!inset) { base(x, 32.91); slab(edge, 33.03); return; } const { a, b, y } = ENTRY; base(x, a); base(a, b, y - 0.06); base(b, 32.91); slab(edge, a + 0.06); slab(a + 0.06, b - 0.06, y); slab(b - 0.06, 33.03); };
  if (wrap) front(0, -0.12); else {
    front(cut, cut - 0.06); base(0, cut, 57, side); slab(-0.12, cut - 0.06, 57.12, side - 0.06);
    B.box('site', paving, cut / 2 - 0.03, cut, 52, side, GRADE - 0.3, upper); B.box('site', paving, 0, cut / 2 - 0.03, 52, side, GRADE - 0.3, lower); // side steps, set into the porch between the house and the corner column
  }
  B.box('f1', 'bronze', a, b, 51.6, 52.12, PORCH - 0.01, 0.006); // threshold, from the porch up to the front door's sill
  if (inset) { step(ENTRY.y - 0.06, 56.06, upper); step(56.06, 57.12, lower); } else { step(57, 59.4, lower); step(57, 58.2, upper); }
  for (const x of [2.5, 5.2, 7.9, 10.6, 22.6, 25.2, 27.8, 30.4]) shrub(B, x, 58.4, 1.0 + 0.12 * Math.sin(x * 3));
  shrub(B, -6.4, 45, 1.47);
}

// Back patio, a step below the door, with steps down to the walk behind the house. With `lowPatio` it is level with that walk, and the steps are at the door instead: on the left of its landing, or with `yardSteps` at its back. With `noLanding` there are only steps, from the door to the yard. All of it is aggregate, up to the pavers of the walks, with joints in line with the back of the dining room and at thirds.
function patio(B, P) {
  const px = PATIO.x - P.d, right = px + 0.34, back = PATIO.y - 0.1, side = -5 + P.dz, low = P.lowPatio, box = (x1, x2, y1, y2, z, ...cuts) => poured(B, 'site', x1, x2, y1, y2, GRADE - 0.3, z, ...cuts);
  const top = low ? PAVER : -0.3; box(low ? 0 : -0.1, px, back, 0, top, [px / 3, (px * 2) / 3], [side]); box(px, right, back, side, top);
  if (!low) for (const [d, z] of [[1.2, -0.83], [2.4, -1.37]]) box(right + d - 1.2, right + d, back, side, z);
  else if (P.noLanding) for (const k of [1, 2]) box(STOOP.x - P.d, px, -k * STOOP.tread, (1 - k) * STOOP.tread, (PAVER * k) / 3); // three equal risers from the door's floor to the patio
  else for (const k of [0, 1, 2]) { // a landing with room for shoes, out to the dining room's back wall, then two treads down to the left, toward the table, or down to the yard
    const x = STOOP.x - P.d, t = STOOP.tread, z = -0.3 + ((PAVER + 0.3) * k) / 3; if (!k) box(x, px, side, 0, z); else if (P.yardSteps) box(x, px, side - k * t, side - (k - 1) * t, z); else box(x - k * t, x - (k - 1) * t, side, 0, z);
  }
}

function floors(B, o, P) {
  const slab = (g, m, x1, y1, x2, y2, z, t) => B.box(g, m, x1, x2, y1, y2, z - t, z);
  const f1 = (x1, y1, x2, y2) => slab('f1', 'wood', x1, y1, x2, y2, 0, 0.95);
  f1(0.4, 0.4, 17.08, 21.91); f1(17.08, 0.4, 39.67, 21.91); f1(16.6 - P.d, -4.6 + P.dz, 31.6 - P.d, 0.4); f1(39.67, 0.4, 55.6, 9.7 + P.py); f1(11.58, 21.91, 32.3, 31.24); f1(0.4, 31.24, 32.5, 51.6);
  f1(32.3, 21.91, 46.1, 22.3);
  if (o.dropSteps) {
    const x = 46.25 - P.inset, y = RECESS - 0.25; // the door wall and the wall beside the steps stand on the edges of the floor
    f1(39.67, 9.7 + P.py, 46.1, y); f1(39.67, y, x - 0.1, 21.91);
    B.box('f1', 'plaster', x - 0.3, x, RECESS - 0.5, 21.9, GARAGE_FLOOR, 0); B.box('f1', 'plaster', x, 46.25, RECESS - 0.5, RECESS, GARAGE_FLOOR, 0);
    B.box('f1', 'concrete', x, x + STEP, RECESS, 21.9, GARAGE_FLOOR, -0.58); B.box('f1', 'concrete', x + STEP, 46.25, RECESS, 21.9, GARAGE_FLOOR, -1.17);
  } else {
    f1(39.67, 9.7 + P.py, 46.1, 21.91);
    B.box('f1', 'concrete', 46.25, 47.25, 18.05, 22.42, GARAGE_FLOOR, -0.58); B.box('f1', 'concrete', 47.25, 48.25, 18.05, 22.42, GARAGE_FLOOR, -1.17);
  }
  slab('f1', 'concreteLight', 32.4, 22.42, 55.2, 46.68, GARAGE_FLOOR, 0.5); slab('f1', 'concreteLight', 46.25, 9.8 + P.py, 55.2, 22.42, GARAGE_FLOOR, 0.5);
  // The garage-side walls continue down to the lower garage floor.
  B.box('f1', 'plaster', 32.02, 32.58, 22.42, 46.6, GARAGE_FLOOR, 0); B.box('f1', 'plaster', 32.02, 46.25, 21.9, 22.42, GARAGE_FLOOR, 0);
  B.box('f1', 'plaster', 46.25, 55.08, 9.4 + P.py, 9.83 + P.py, GARAGE_FLOOR, 0); wall(B, 'f1', 'plaster', 'y', 45.72, 46.25, 9.83 + P.py, o.dropSteps ? RECESS : 22.42, GARAGE_FLOOR, 0);

  const f2 = (x1, y1, x2, y2) => slab('f2', 'wood', x1, y1, x2, y2, FLOOR2, 1.15);
  f2(0.4, 0.4, 37.6, 21.91); f2(11.58, 21.91, 37.6, 31.24); f2(0.4, 31.24, 32.5, 51.6); f2(37.6, 11.6, 55.6, 32.75); f2(32.5, 31.24, 37.6, 32.75);
  for (const [a, b] of [P.bay3, P.bay4]) slab('f2', 'wood', a + 0.05, 51.6, b - 0.05, 52.6, FLOOR2, 0.3); // thin, to stay above the porch arch
  f2(P.bay5[0] + 0.05, 32.7, P.bay5[1] - 0.05, 33.75);

  const lay = (g, z, m, list) => list.forEach(([x1, y1, x2, y2]) => B.box(g, m, x1, x2, y1, y2, z, z + 0.02));
  const mud = 39.67 - P.m, drop = o.dropSteps ? [[mud, 9.83 + P.py, 45.66, RECESS - 0.5], [mud, RECESS - 0.5, 45.66 - P.inset, 21.84]] : [[mud, 9.83 + P.py, 45.66, 21.84]];
  const sill = 45.66 - (o.dropSteps ? P.inset : 0); drop.push([sill, 18.5, sill + 0.59, 21.5], [mud, P.closet.y[0], P.closet.x[1], 9.83 + P.py]);
  lay('f1', 0, 'tile', [[20, 29.25, 32, 34.42], ...drop]);
  lay('f2', FLOOR2, 'tile', [[19.42, 0.91, 27.67, 3.72], [17.34, 3.72, 27.67, 18.35], [50.08, 12.07, 55.08, 20.95], [0.92, 31.66, 10.42, 36.66], [22.5, 32.66, 32, 37.66], [37.5, 25.25, 49.66, 32.25], [P.laundry[0], 32.25, P.laundry[1], 33.25], [50.08, 26.77, 55.08, 32.25]]);
}

// Flat white ceilings, shown only while someone walks around. From outside, the floor above or the roof is all there is to see.
function ceilings(B, o, P) {
  const w = o.stairs ? 4.5 : 4, y0 = 21.91, y1 = 31.24 - w, x1 = 11.58, x0 = 4.91 + 70 / 12, lay = (z, list) => list.forEach(([a, b, c, d]) => B.box('lids', 'ceiling', a, c, b, d, z, z + 0.03));
  lay(CEIL - 0.02, [[0.4, 0.4, 39.6, y0], [16.6 - P.d, -4.6 + P.dz, 31.6 - P.d, 0.4], [39.6, 0.4, 55.6, 9.7 + P.py], [39.6, 9.7 + P.py, 46.2, 22.4], [46.2, 9.7 + P.py, 55.6, 22.4], [32.3, 22.4, 55.6, 46.7], [x1, y0, 32.3, 31.24], [x0, y1, x1, 31.24], [0.4, 31.24, 32.3, 51.6]]);
  lay(PLATE2 - 0.35, [[0.4, 0.4, 32.6, 51.6], [32.6, 0.4, 37.6, 32.8], [37.6, 11.6, 55.6, 32.8], ...[P.bay3, P.bay4].map(([a, b]) => [a, 51.6, b, 52.6]), [P.bay5[0], 32.8, P.bay5[1], 33.8]]);
  for (const [a, b, c, d] of [[x1 - 0.03, 11.78, y0, y1], [0.92, x1, y0 - 0.12, y0 + 0.08], [x0 - 0.11, x0 + 0.09, y1 - 0.06, 31.24], [x0, 11.78, y1 - 0.06, y1 + 0.14]]) B.box('lids', 'ceiling', a, b, c, d, CEIL - 0.02, FLOOR2 + 0.03); // edge of the stair opening
}

// Upper roof, made of overlapping hips over the second floor: the front block, the wider back, and the wing over the garage.
// The first two rise at the chosen angle on every side. When that would pass `maxHeight`, they stop at `knee` and a gentle 3:12
// top carries on to a ridge at the maximum. The wing has a steep end, and one slope from its eaves to its lower ridge. Returns
// the ridge height.
export const ROOFINGS = { shingles: 'Shingles', metal: 'Standing seam metal', low: 'Shingles, metal on the low roofs' }, HOUSE_WALLS = { brick: 'Brick', lap: 'Lap siding', lapStone: 'Lap siding on a stone base', batten: 'Board and batten', battenStone: 'Board and batten on a stone base' };
function roof(B, P, o, roofAngle, maxHeight) {
  const steep = Math.tan((roofAngle * Math.PI) / 180), ov = 1.25, front = 0.6, blocks = [[0, 32.92, 0, 52], [0, 37.67, 0, 32.83], [16, 55.66, 11.49, 32.83]];
  const rise = maxHeight + GRADE - PLATE2 - HEEL, [run, wing] = [32.92 / 2 + ov, (32.83 - 11.49 + ov + front) / 2], gentle = 3 / 12; // eave to middle
  const cap = gentle / steep, knee = run * steep <= rise ? Infinity : (rise - run * gentle) / (1 - cap);
  const height = (d) => Math.min(d * steep, knee) + Math.max(0, d * steep - knee) * cap, low = height(wing), side = low / wing;
  const slopes = [steep, steep, side].map((k) => ({ N: steep, S: steep, E: k, W: k }));
  // A gable eases off when its ridge would not run into the roof behind it, and its ridge runs back until it does.
  const bays = [[P.bay4, 52.66], [P.bay3, 52.66], [P.bay5, 33.83]].map(([bay, yf], i) => {
    const half = (bay[1] - bay[0]) / 2 + ov, slope = Math.min(steep, (i < 2 ? height(11) : low * 0.93) / half), H = half * slope;
    return { bay, front: yf, slope, back: yf - 0.06 - 0.2 - (i === 2 ? H / side : H <= knee ? H / steep : (H - knee) / gentle + knee / steep) };
  });
  const faces = bays.map((_, i) => ownWalls(o.dormer, i) ?? 'gable');
  B.section('roof', [roofAngle, maxHeight, o.roofing, P.bay3, P.bay4, P.bay5, faces], () => {
    blocks.forEach((r, i) => planeRoof(B, 'roof', r, i < 2 ? 'NSEW' : 'SEW', PLATE2, slopes[i], i < 2 ? knee : Infinity, cap, ov, front));
    bays.forEach(({ bay, front: yf, back, slope }, i) => frontGable(B, 'roof', bay, yf, back, PLATE2, slope, ov, faces[i]));
  });
  dormers(B, bays, o.dormer, { ov, deck: o.deck });
  return PLATE2 + HEEL + height(run);
}

// The choices the page opens with, which the measurements page describes.
export const defaults = () => ({ ...Object.fromEntries(OPTIONS.map((c) => [c.id, !!c.on])), mud: MUD.start, dine: DINE.start, hardware: 'fluted', garageDoor: 'arched', frontDoor: 'arched', windowTrim: 'lintel', columnStyle: 'groove', columnSize: 'regular', lightStyle: 'lantern', numberPlace: 'door', houseNumber: '123', fireplace: 'ledge', roofing: 'shingles', siding: 'brick', doors: false, appliances: false, dormer: { ...LOOKS.plan.choices } });

export function createHouse(materials) {
  const groups = Object.fromEntries(['ground', 'site', 'base', 'f0', 'cap0', 'furn0', 'f1', 'cap1', 'furn', 'f2', 'cap2', 'furn2', 'roofLow', 'roof', 'lids'].map((n) => [n, new THREE.Group()])), B = new Builder(materials, groups);
  const house = { groups };
  // Redraws the parts that these choices change. `maxHeight` is the highest the roof may go, in feet above grade.
  house.update = (o, roofAngle, maxHeight) => {
    const P = buildPlan(o), low = 3 / 12, size = COLUMN_SIZES[o.columnSize][1];
    B.walking = !!o.walk; B.roofing = o.roofing; B.sided = o.siding !== 'brick'; B.grids = o.grids; B.skirt = o.siding.endsWith('Stone'); B.start();
    B.section('walls 1', [P.ext1, P.int1, o.siding, o.grids], () => { P.ext1.forEach((w) => exterior(B, 'f1', w, 0, GRADE, CEIL)); P.int1.forEach((w) => interior(B, 'f1', w, 0)); });
    B.section('walls 0', [P.ext0, P.int0], () => { P.ext0.forEach((w) => exterior(B, 'f0', w, FLOOR0, FLOOR0 - 0.33, CEIL0)); P.int0.forEach((w) => interior(B, 'f0', w, FLOOR0)); });
    B.section('walls 2', [P.ext2, P.int2, P.angled, B.sided, o.grids], () => { P.ext2.forEach((w) => exterior(B, 'f2', w, FLOOR2, w.bottom ?? CEIL, PLATE2)); P.int2.forEach((w) => interior(B, 'f2', w, FLOOR2)); slanted(B, P.angled, () => interior(B, 'f2', P.angled.wall, FLOOR2)); });
    windowTrims(B, P, o.windowTrim); baseboards(B, P); const swinging = doors(B, P, o);
    B.section('floors', [P.m, P.d, P.dz, P.py, P.inset, P.closet, P.bay3, P.bay4, P.bay5, o.dropSteps], () => floors(B, o, P));
    B.section('stairs', [o.stairs], () => stairs(B, o));
    living(B, P, o); kitchen(B, P, o); rooms(B, P, o); basement(B, P, o); B.section('wells', [o.sideEgress, o.recEgress], () => wells(B, P));
    const rolling = garageDoors(B, P, o.garageDoor, o.doors, o.walk); const yardGates = gates(B, o.doors, o.walk); house.moving = o.walk ? [...swinging, ...rolling, ...yardGates] : [];
    if (o.walk) B.section('ceilings', [o.stairs, P.d, P.dz, P.py, P.bay3, P.bay4, P.bay5], () => { ceilings(B, o, P); hallBeams(B, CEIL); });
    vehicles(B, P.garage);
    B.section('lawn', [P.d, P.dz, o.sideEgress, o.recEgress], () => lawn(B, P)); B.section('street', [], () => street(B)); B.section('lot line', [], () => lotLine(B)); B.section('yard', [o.wrapWalk, o.insetSteps, o.sideEgress, o.recEgress, !o.wrapWalk && size, o.pebblePorch], () => yard(B, P, o.wrapWalk, o.insetSteps, size, o.pebblePorch)); B.section('fence', [], () => fence(B)); B.section('cans', [], () => cans(B)); B.section('firewood', [], () => firewood(B)); B.section('air conditioners', [P.d, o.sideEgress], () => airConditioners(B, P)); B.section('patio', [P.d, P.dz, P.lowPatio, P.yardSteps, P.noLanding], () => patio(B, P)); B.section('garden path', [P.d, P.dz, o.sideEgress, o.lowPatio], () => gardenPath(B, P)); B.section('garden', [P.d, P.dz, o.sideEgress], () => vegetables(B, P));

    house.ridge = roof(B, P, o, roofAngle, maxHeight);
    B.section('porch', [o.roofing, o.siding, size], () => {
      porch(B, low, size);
      B.box('roofLow', 'brick', 0, 32.92, 51.66, 52, CEIL, FLOOR2 - 0.03); // front wall behind the porch roof
      // Fireplace bump-out on the left wall.
      B.box('f1', 'brick', -0.5, 0.1, HEARTH - 3, HEARTH + 3, GRADE - 0.15, 8.2); B.box('f1', B.sided ? 'dormerTrim' : 'stone', -0.62, 0.1, HEARTH - 3.12, HEARTH + 3.12, 8.2, 8.5); if (B.skirt) B.box('f1', 'ashlar', -0.6, 0.1, HEARTH - 3.1, HEARTH + 3.1, GRADE - 0.15, SKIRT);
      shed(B, [37.67, 56.35], 11.49, 0, -1, low, [[56, 'brick']]);
    });
    B.section('mailbox', [], () => mailbox(B)); houseNumber(B, P, o); const number = o.numberPlace === 'column' ? o.houseNumber : '';
    columns(B, o.columnStyle, size, o.lightStyle, (x, y, z) => lantern(B, 'site', o.lightStyle, x, y, z), number, (x, y, face) => columnNumber(B, number, x, y, face, size));
    B.section('garage roof', [o.roofing, o.deck, o.shortEave, o.lightStyle, P.garage.doors], () => {
      // The garage roof reaches the front of the house, 5 ft past the garage doors, or stops 1 ft past them like the other low roofs.
      shed(B, [32.9, 56.35], P.over.back, 47, P.over.edge, P.over.pitch, [[56, 'brick']]); if (o.deck) deck(B, P.over.back);
      const [[a1], [, b2]] = P.garage.doors; for (const x of [(32.92 + a1 - 0.2) / 2, (b2 + 0.2 + 56) / 2]) lantern(B, 'f1', o.lightStyle, x, 47, GARAGE_FLOOR + 6.3);
    });
    B.section('dining roof', [o.roofing, P.d, P.dz], () => {
      shed(B, [-0.35, 32.35 - P.d], 0.2, -5 + P.dz, -5.8 + P.dz, low, [[-0.33, 'trim'], [16.16 - P.d, 'brick'], [32.01 - P.d, 'brick']]); // dining room and back porch
      B.box('roofLow', 'trim', -0.33, 16.16 - P.d, -4.9 + P.dz, 0, CEIL - 0.04, CEIL - 0.015); // porch ceiling
    });
    gutters(B, P, o); rearLights(B, P, o.lightStyle); house.cameras = cameras(P); securityCameras(B, house.cameras); drawHoseBibs(B, P); meters(B);
    // Frieze boards under the garage and wing eaves.
    B.section('frieze', [B.sided], () => {
      const board = B.sided ? 'dormerTrim' : 'trim';
      B.box('f1', board, 32.9, 56.05, 46.9, 47.06, 8.45, CEIL - 0.015);
      B.box('f2', board, 32.9, 56.06, 33.1, 33.24, 18.55, PLATE2 - 0.02);
    });
    B.end();
    house.plan = P; house.uses = [...B.sections.values()].flatMap((s) => s.found); house.appliances = B.appliances;
  };
  return house;
}
