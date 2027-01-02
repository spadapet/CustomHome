import * as THREE from 'three';
import { showerDoors, FLOOR0, FLOOR2, BRICK, STUCCO, GARAGE_FLOOR, colonial, PANE, BARS, turned } from './plan.js';
import { CY } from './builder.js';
import { lever, pairPull, flushPull } from './doorhandles.js';
import { frontDoors } from './frontdoors.js';
import { steamDoor, steamVent, showerDoor, STEAM_DOOR, STEAM_AT } from './steam.js';

// Every hinged or sliding door in the house, closed or open. Each is drawn closed, then turned around its hinges or slid into its wall.
// They are kept apart from the walls, so opening them all redraws only the doors.
export function doors(B, P, { doors: open, walk, doorHandles }) {
  B.handles = doorHandles;
  if (walk) return moving(B, P);
  const showers = (n) => showerDoors(P).filter((d) => d.floor === n).forEach((d) => showerDoor(B, d, open));
  B.section('doors 0', [P.ext0, P.int0, open, B.handles], () => { P.int0.forEach((w) => inside(B, 'f0', w, FLOOR0, open)); showers(0); });
  B.section('doors 1', [P.ext1, P.int1, open, B.grids, B.handles], () => { P.ext1.forEach((w) => outside(B, 'f1', w, 0, open)); P.int1.forEach((w) => inside(B, 'f1', w, 0, open)); showers(1); });
  B.section('doors 2', [P.ext2, P.int2, P.angled, P.bath2, open, B.grids, B.handles], () => { P.ext2.forEach((w) => outside(B, 'f2', w, FLOOR2, open)); P.int2.forEach((w) => inside(B, 'f2', w, FLOOR2, open)); inside(B, 'f2', P.angled.wall, FLOOR2, open, P.angled); steamDoor(B, open); steamVent(B, open); showers(2); });
}

// The same doors as separate sections, each with the middle of its doorway, for `openDoor` to move. The leaf that "Doors open" leaves closed is listed by itself, with its own middle as `shut`.
function moving(B, P) {
  const list = [];
  for (const [n, group, base, ext, int] of [[0, 'f0', FLOOR0, P.ext0, P.int0], [1, 'f1', 0, P.ext1, P.int1], [2, 'f2', FLOOR2, P.ext2, P.int2]]) {
    const add = (id, op, at, draw) => { B.door = `door ${n}-${id}`; B.doorway = [op, at, B.handles]; B.leaves = []; try { draw(); } finally { const spot = [...at, base + (op.kind === 'hatch' ? 0 : op.s)], [first, last] = B.leaves; if (op.only) list.push({ name: B.door, at: spot, leaves: [first] }, { name: `${B.door} shut`, at: spot, leaves: [last], shut: [at[0], (op.a + 3 * op.b) / 4] }); else if (first) list.push({ name: B.door, at: spot, leaves: B.leaves, faced: op.faced }); B.leaves = null; } };
    ext.forEach((w, i) => w.ops.forEach((o, j) => add(`e${i}.${j}`, o, w.side === 'N' || w.side === 'S' ? [w.f, (o.a + o.b) / 2] : [(o.a + o.b) / 2, w.f], () => outside(B, group, { ...w, ops: [o] }, base, false))));
    int.forEach(([axis, c1, c2, a, b, ops = []], i) => ops.forEach((o, j) => add(`i${i}.${j}`, o, axis === 'x' ? [(o.a + o.b) / 2, o.kind === 'hatch' ? c2 + 1.6 : (c1 + c2) / 2] : [(c1 + c2) / 2, (o.a + o.b) / 2], () => inside(B, group, [axis, c1, c2, a, b, [o]], base, false))));
    for (const d of showerDoors(P)) if (d.floor === n) { const [a, b] = d.door, m = (a + b) / 2; add(d.id, { a, b, s: 0 }, d.axis === 'y' ? [d.face, m] : [m, d.face], () => showerDoor(B, d, false)); }
    if (n === 2) { const [, c1, c2, , , [o]] = P.angled.wall; add('angled', o, turned(P.angled, [(o.a + o.b) / 2, (c1 + c2) / 2]), () => inside(B, group, P.angled.wall, base, false, P.angled)); add('steam', STEAM_DOOR, STEAM_AT, () => steamDoor(B, false)); }
  }
  return list;
}

// Opens a door part way, from 0 (closed) to 1.
const turn = new THREE.Matrix4(), back = new THREE.Matrix4();
export function openDoor({ leaves }, t) {
  for (const { meshes, pin, axis, turn: angle, roll, move } of leaves) {
    if (roll) { meshes.forEach((m) => rollUp(m, roll, t)); continue; }
    if (move) turn.makeTranslation(move.x * t, move.y * t, move.z * t);
    else turn.makeRotationAxis(axis, angle * t).setPosition(pin).multiply(back.makeTranslation(-pin.x, -pin.y, -pin.z));
    for (const m of meshes) { m.matrix.copy(turn); m.matrixWorldNeedsUpdate = true; }
  }
}

// Frame and flat panels of a door, `len` wide. `grid` puts bars across the glass. `put` takes a span along the door, a depth from its front, and heights. `louvers` are slats instead, which let air through to a washer and dryer.
function panels(put, len, z, h, glass, louvers, grid) {
  const w = glass ? 0.25 : Math.min(0.38, len * 0.17), rails = glass ? [[z, z + 0.6], [h - 0.3, h]] : louvers ? [[z, z + 0.4], [z + 2.92, z + 3.26], [h - 0.35, h]] : [[z, z + 0.7], [h - 0.42, h]];
  for (const [p, q] of [[0, w], [len - w, len]]) put('leaf', p, q, -0.12, 0, z, h);
  for (const [s, t] of rails) put('leaf', w, len - w, -0.12, 0, s, t);
  for (let i = 1; i < rails.length; i++) {
    const s = rails[i - 1][1], t = rails[i][0], g = 0.02; if (glass) { put('glass', w, len - w, -0.08, -0.04, s, t); if (grid) { const [us, zs] = colonial(len - 2 * w, t - s); for (const k of us) { const u = w + (len - 2 * w) * k; put('leaf', u - 0.035, u + 0.035, -0.1, -0.02, s, t); } for (const k of zs) { const v = s + (t - s) * k; put('leaf', w, len - w, -0.1, -0.02, v - 0.035, v + 0.035); } } continue; }
    if (louvers) { const n = Math.round((t - s) / 0.15), p = (t - s) / n; for (let j = 0; j < n; j++) { for (const [d, e] of [[0, 0], [0.032, 0.42]]) put('leaf', w, len - w, -0.1 + d, -0.052 + d, s + p * (j + 0.42 - e), Math.min(t, s + p * (j + 1.04 - e))); for (const [d, e] of [[-0.05, 0.62], [-0.07, 0.28]]) put('riser', w, len - w, d - 0.002, d, s + p * (j + e), s + p * (j + e + 0.14)); } continue; } // each slat is in two steps, lower in front, with a line of shade
    put('riser', w, len - w, -0.07, -0.05, s, t); put('leaf', w + g, len - w - g, -0.08, -0.04, s + g, t - g); // one flat panel, set back 1/2" from the frame
  }
  return w;
}

const HANDLE = 3.12; // height of a handle's middle
// Hinges on the edge of a door from `z` to `h`: a barrel in the corner and a plate that shows when the door is open. `at` gives the plan point for a distance along the door and out from its face.
function hinges(B, group, at, z, h, thick) {
  const n = h - z > 4 ? 4 : 2, end = n > 2 ? 0.6 : 0.4; for (let i = 0; i < n; i++) {
    const m = z + end + ((h - z - 2 * end) * i) / (n - 1), [x, y] = at(-0.006, 0.014), [p, q] = [at(-0.006, 0.004 - thick), at(0.002, -0.004)]; // the plate stops short of both faces of the door
    B.cyl(group, 'bronze', x, y, m - 0.17, m + 0.17, 0.021, 0.021, 10); B.box(group, 'bronze', Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), m - 0.165, m + 0.165);
  }
}

// A panel that someone doesn't walk through, or that something stands against. While someone walks around it is a section of its own, which is not named as a door, so it is in the way.
const shut = (B, o, draw) => (B.leaves ? B.section(`shut ${B.door}`, [o, B.doorway], draw) : draw());
// A pocket door runs in the middle of its wall. Open, its edge still shows by half an inch, or by 4" when it has `pulls`, which can't go into the wall. Two that pass each other run `shift` to each side of the middle, and the one at the back stays, with no `slide`.
function sliding(B, group, axis, c1, c2, { a, b, h, slide, glass, grid, pulls }, base, open, shift = 0) {
  const mid = (c1 + c2) / 2 + 0.06 + shift, far = slide * (b - a - (pulls ? 0.33 : 0.04)), len = b - a, put = (m, u1, u2, d1, d2, s, t) => (axis === 'x' ? B.box(group, m, a + u1, a + u2, mid + d1, mid + d2, s, t) : B.box(group, m, mid + d1, mid + d2, a + u1, a + u2, s, t));
  const move = (draw) => (slide ? B.glide(axis === 'x' ? [far, 0, 0] : [0, far, 0], open, draw) : shut(B, { a, b, h }, draw));
  move(() => {
    const w = panels(put, len, base + 0.03, base + h - 0.025, glass, false, grid), k = !slide || slide > 0 && !shift ? w / 2 : len - w / 2, y = base + HANDLE;
    for (const [face, s] of [[0, 1], [-0.12, -1]]) (pulls ? pairPull : flushPull)(B, group, (u, d) => (axis === 'x' ? [a + k + u, mid + face + s * d] : [mid + face + s * d, a + k + u]), y);
  });
}

// `angled` tells how a wall that isn't square with the others is turned.
function inside(B, group, [axis, c1, c2, , , ops = []], base, open, angled) {
  const place = (p) => (angled ? turned(angled, p) : p), heading = (v) => (angled ? turned({ degrees: angled.degrees }, v) : v), slant = (draw) => (angled ? () => B.swing(angled.pin, [1, 0], [0, -1], angled.degrees, draw) : draw);
  for (const o of ops) {
    if (o.kind === 'pocket') sliding(B, group, axis, c1, c2, o, base, open);
    if (o.kind === 'pockets') { const m = (o.a + o.b) / 2; sliding(B, group, axis, c1, c2, { ...o, b: m - 0.005, slide: -1 }, base, open); sliding(B, group, axis, c1, c2, { ...o, a: m + 0.005, slide: 1 }, base, open); }
    if (o.kind === 'bypass') { const m = (o.a + o.b) / 2; sliding(B, group, axis, c1, c2, { ...o, b: m + 0.06 }, base, open, 0.065); sliding(B, group, axis, c1, c2, { ...o, a: m - 0.06, slide: -0.95 }, base, open, -0.065); }
    if (!['door', 'pair', 'hatch'].includes(o.kind)) continue;
    const face = o.swing > 0 ? c2 : c1, z = base + o.s + 0.03, h = base + o.h - 0.025, along = axis === 'x' ? [1, 0] : [0, 1], away = axis === 'x' ? [0, o.swing] : [o.swing, 0];
    // One door, `len` wide, hung at `at` and reaching toward `e`. `u` is measured from the hinge, and `d` from the wall face on the side it opens to.
    // A `flat` door opens all the way, back against the wall. In a pair, `flat: 'a'` or `'b'` means just the leaf at that end. In a pair with `only`, "Doors open" opens just the leaf at the 'a' end, back against the wall. Its pin stands out from the wall, so that it clears the trim and its pull clears the wall.
    const leaf = (at, e, len) => {
      const flat = 'ab'.includes(o.flat) ? (o.flat === 'a') === e > 0 : o.flat || (o.only && e > 0);
      const point = (u, d) => (axis === 'x' ? [at + e * u, face + o.swing * d] : [face + o.swing * d, at + e * u]);
      const put = (m, u1, u2, d1, d2, s, t) => { const [p, q] = [point(u1, d1), point(u2, d2)]; B.box(group, m, Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), s, t); };
      B.hang(place(point(0, flat ? 0.07 : 0)), heading(along.map((v) => v * e)), heading(away), flat ? 175 : 90, open && (flat || !o.only), slant(() => {
        const w = panels(put, len, z, h, o.glass, o.louvers, o.grid), k = len - w * 0.5, y = base + (o.kind === 'hatch' ? (o.s + o.h) / 2 : HANDLE); hinges(B, group, point, z, h, 0.12);
        for (const [face, s] of [[0, 1], [-0.12, -1]]) (o.pulls ? pairPull : lever)(B, group, (u, d) => point(k - u, face + s * d), y);
      }));
    };
    if (o.kind === 'pair') { const w = (o.b - o.a) / 2 - 0.024; leaf(o.a + 0.02, 1, w); leaf(o.b - 0.02, -1, w); } else o.hinge === 'a' ? leaf(o.a + 0.02, 1, o.b - o.a - 0.04) : leaf(o.b - 0.02, -1, o.b - o.a - 0.04);
  }
}

// Front, patio, deck and garage side doors. `y` is measured out from the wall's inside face of brick, as in `exterior`.
function outside(B, group, w, base, open) {
  const x = w.side === 'N' || w.side === 'S', out = w.side === 'N' || w.side === 'E' ? -1 : 1, skin = (w.skin ?? 'brick') === 'brick' ? BRICK : STUCCO;
  const at = (u, y) => (x ? [w.f + out * y, u] : [u, w.f + out * y]), along = (e) => (x ? [0, e] : [e, 0]), away = (e) => (x ? [out * e, 0] : [0, out * e]);
  const put = (m, a, b, p, q, s, h) => { const [i, j] = [at(a, p), at(b, q)]; B.box(group, m, Math.min(i[0], j[0]), Math.max(i[0], j[0]), Math.min(i[1], j[1]), Math.max(i[1], j[1]), s, h); };
  // A lever on both faces of a door, at `k` along the wall and pointing toward `e`.
  const handles = (k, e, front, rear, z, tall) => { for (const [f, s] of [[front, 1], [rear, -1]]) lever(B, group, (u, d) => at(k + e * u, f + s * d), z, tall); };
  for (const o of w.ops) {
    const { kind, a, b, s: s0, h: h0 } = o, far = o.hinge === 'b';
    const s = s0 + base, h = h0 + base;
    // A glass door between `p1` and `p2`, hung at the end that `far` tells.
    const glazed = (p1, p2, far, bars) => B.hang(at(far ? p2 : p1, 0.02), along(far ? -1 : 1), away(1), 90, open, () => {
      const f = 0.17, k = far ? p1 + 0.085 : p2 - 0.085;
      for (const [p, q, r, u] of [[p1, p1 + f, s, h], [p2 - f, p2, s, h], [p1 + f, p2 - f, h - f, h], [p1 + f, p2 - f, s, s + 0.7]]) { put('frameIn', p, q, -0.22, PANE, r, u); put('frame', p, q, PANE, 0.02, r, u); }
      put('glass', p1 + f, p2 - f, -0.13, -0.08, s + 0.7, h - f);
      if (bars) { const [p, q, r, u] = [p1 + f, p2 - f, s + 0.7, h - f], [vs, hs] = colonial(q - p, u - r); for (const [m, y1, y2] of BARS) { for (const k of vs) put(m, p + (q - p) * k - 0.03, p + (q - p) * k + 0.03, y1, y2, r, u); for (const k of hs) put(m, p, q, y1, y2, r + (u - r) * k - 0.03, r + (u - r) * k + 0.03); } }
      handles(k, far ? 1 : -1, 0.02, -0.22, s + HANDLE, true); hinges(B, group, (u, d) => at(far ? p2 - u : p1 + u, 0.02 + d), s, h, 0.24);
    });
    if (kind === 'glassDoor') glazed(a, b, far, B.grids);
    // The garage's side door is like the inside doors, as the one to the mud room is.
    else if (kind === 'slabDoor') B.hang(at(b - 0.15, skin), along(-1), away(1), 90, open, () => {
      const len = b - a - 0.3, w = panels((m, u1, u2, d1, d2, z1, z2) => put(m, b - 0.15 - u2, b - 0.15 - u1, d1 - 0.08, d2 - 0.08, z1, z2), len, s, h - 0.15);
      handles(a + 0.15 + w / 2, 1, -0.08, -0.2, s + HANDLE); hinges(B, group, (u, d) => at(b - 0.15 - u, d - 0.08), s, h - 0.15, 0.12);
    });
    else if (o.kind === 'entry') frontDoors(B, w, o, open);
  }
}

// Moves an overhead garage door up its tracks, to lie flat under the ceiling with its outside face up.
export const raise = (B, face, open, draw) => (open ? B.swing([0, face, GARAGE_FLOOR + 8.3], [0, 0, 1], [0, -1, 0], 90, draw, [0, 0, 8.3]) : draw());

// The same door on its way up: four stiff panels that follow the tracks one after another. The first call cuts the door where the panels meet.
const LIFT = 8.3, PANELS = 4, TALL = 8.02 / PANELS;
function rollUp(m, face, t) {
  const g = m.geometry, bottom = GARAGE_FLOOR; if (!g.userData.closed) cut(g, bottom);
  const p = g.attributes.position, n = g.attributes.normal, { closed, facing } = g.userData, bend = 0.25 + 0.75 * Math.min(1, t * 4); // small at first, because a shut door stands straight and leaves no gap over it
  // A point on the tracks, `s` feet along them: straight up, around a bend, then level toward the back of the garage.
  const track = (s) => { const up = LIFT - bend, arc = (bend * Math.PI) / 2; if (s < up) return [0, s]; if (s > up + arc) return [bend + s - up - arc, LIFT]; const a = (s - up) / bend; return [bend * (1 - Math.cos(a)), up + bend * Math.sin(a)]; };
  const path = Array.from({ length: PANELS }, (_, i) => { const a = track(i * TALL + t * LIFT * 1.07), b = track((i + 1) * TALL + t * LIFT * 1.07), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, along: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
  for (let i = 0; i < closed.length; i += 9) {
    const k = Math.max(0, Math.min(PANELS - 1, Math.floor(((closed[i + 1] + closed[i + 4] + closed[i + 7]) / 3 - bottom) / TALL))), { a, along: [r, u] } = path[k];
    for (let j = i; j < i + 9; j += 3) {
      const s = closed[j + 1] - bottom - k * TALL, d = closed[j + 2] - (face - CY), ny = facing[j + 1], nz = facing[j + 2]; // `d` is out toward the driveway, which ends up on top
      p.array[j + 1] = bottom + a[1] + s * u + d * r; p.array[j + 2] = face - CY - a[0] - s * r + d * u; n.array[j + 1] = ny * u + nz * r; n.array[j + 2] = nz * u - ny * r;
    }
  }
  p.needsUpdate = n.needsUpdate = true; g.boundingSphere = null;
}
function cut(g, bottom) {
  const w = [3, 3, 2], from = ['position', 'normal', 'uv'].map((k) => g.attributes[k].array), out = [[], [], []];
  const emit = (poly) => { for (let i = 1; i < poly.length - 1; i++) for (const v of [poly[0], poly[i], poly[i + 1]]) v.forEach((c, k) => out[k].push(...c)); };
  const side = (poly, z, s) => poly.flatMap((v, i) => { const q = poly[(i + 1) % poly.length], a = s * (v[0][1] - z), b = s * (q[0][1] - z), mix = () => v.map((c, k) => c.map((e, j) => e + (q[k][j] - e) * (a / (a - b)))); return [...(a >= 0 ? [v] : []), ...((a > 0 && b < 0) || (a < 0 && b > 0) ? [mix()] : [])]; });
  for (let i = 0; i < from[0].length / 3; i += 3) {
    let rest = [0, 1, 2].map((j) => from.map((a, k) => [...a.subarray((i + j) * w[k], (i + j + 1) * w[k])]));
    for (let k = 1; k < PANELS && rest.length > 2; k++) { const z = bottom + k * TALL; emit(side(rest, z, -1)); rest = side(rest, z, 1); }
    emit(rest);
  }
  ['position', 'normal', 'uv'].forEach((k, i) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(out[i]), w[i])));
  g.userData = { closed: g.attributes.position.array.slice(), facing: g.attributes.normal.array.slice() };
}
