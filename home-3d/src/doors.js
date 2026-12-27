import * as THREE from 'three';
import { FLOOR0, FLOOR2, BRICK, STUCCO, GARAGE_FLOOR, colonial, turned } from './plan.js';
import { CY, sides, sphere } from './builder.js';
import { frontDoors } from './frontdoors.js';

// Every hinged or sliding door in the house, closed or open. Each is drawn closed, then turned around its hinges or slid into its wall.
// They are kept apart from the walls, so opening them all redraws only the doors.
export function doors(B, P, { doors: open, walk }) {
  if (walk) return moving(B, P);
  B.section('doors 0', [P.ext0, P.int0, open], () => P.int0.forEach((w) => inside(B, 'f0', w, FLOOR0, open)));
  B.section('doors 1', [P.ext1, P.int1, open, B.grids], () => { P.ext1.forEach((w) => outside(B, 'f1', w, 0, open)); P.int1.forEach((w) => inside(B, 'f1', w, 0, open)); });
  B.section('doors 2', [P.ext2, P.int2, P.angled, open, B.grids], () => { P.ext2.forEach((w) => outside(B, 'f2', w, FLOOR2, open)); P.int2.forEach((w) => inside(B, 'f2', w, FLOOR2, open)); inside(B, 'f2', P.angled.wall, FLOOR2, open, P.angled); });
}

// The same doors as separate sections, each with the middle of its doorway, for `openDoor` to move. The leaf that "Doors open" leaves closed is listed by itself, with its own middle as `shut`.
function moving(B, P) {
  const list = [];
  for (const [n, group, base, ext, int] of [[0, 'f0', FLOOR0, P.ext0, P.int0], [1, 'f1', 0, P.ext1, P.int1], [2, 'f2', FLOOR2, P.ext2, P.int2]]) {
    const add = (id, op, at, draw) => { B.door = `door ${n}-${id}`; B.doorway = op; B.leaves = []; try { draw(); } finally { const spot = [...at, base + op.s], [first, last] = B.leaves; if (op.only) list.push({ name: B.door, at: spot, leaves: [first] }, { name: `${B.door} shut`, at: spot, leaves: [last], shut: [at[0], (op.a + 3 * op.b) / 4] }); else if (first) list.push({ name: B.door, at: spot, leaves: B.leaves }); B.leaves = null; } };
    ext.forEach((w, i) => w.ops.forEach((o, j) => add(`e${i}.${j}`, o, w.side === 'N' || w.side === 'S' ? [w.f, (o.a + o.b) / 2] : [(o.a + o.b) / 2, w.f], () => outside(B, group, { ...w, ops: [o] }, base, false))));
    int.forEach(([axis, c1, c2, a, b, ops = []], i) => ops.forEach((o, j) => add(`i${i}.${j}`, o, axis === 'x' ? [(o.a + o.b) / 2, (c1 + c2) / 2] : [(c1 + c2) / 2, (o.a + o.b) / 2], () => inside(B, group, [axis, c1, c2, a, b, [o]], base, false))));
    if (n === 2) { const [, c1, c2, , , [o]] = P.angled.wall; add('angled', o, turned(P.angled, [(o.a + o.b) / 2, (c1 + c2) / 2]), () => inside(B, group, P.angled.wall, base, false, P.angled)); }
  }
  return list;
}

// Opens a door part way, from 0 (closed) to 1.
const turn = new THREE.Matrix4(), back = new THREE.Matrix4();
export function openDoor({ leaves }, t) {
  for (const { meshes, pin, axis, turn: angle, roll, move } of leaves) {
    if (roll) { meshes.forEach((m) => rollUp(m, roll, t)); continue; }
    if (move) turn.makeTranslation(move.x * t, move.y * t, move.z * t); else turn.makeRotationAxis(axis, angle * t).setPosition(pin).multiply(back.makeTranslation(-pin.x, -pin.y, -pin.z));
    for (const m of meshes) { m.matrix.copy(turn); m.matrixWorldNeedsUpdate = true; }
  }
}

// Frame and flat panels of a door, `len` wide. `put` takes a span along the door, a depth from its front, and heights.
function panels(put, len, z, h, glass) {
  const w = glass ? 0.25 : Math.min(0.38, len * 0.17), rails = glass ? [[z, z + 0.6], [h - 0.3, h]] : [[z, z + 0.7], [h - 0.42, h]];
  for (const [p, q] of [[0, w], [len - w, len]]) put('leaf', p, q, -0.12, 0, z, h);
  for (const [s, t] of rails) put('leaf', w, len - w, -0.12, 0, s, t);
  for (let i = 1; i < rails.length; i++) {
    const s = rails[i - 1][1], t = rails[i][0], g = 0.02; if (glass) { put('glass', w, len - w, -0.08, -0.04, s, t); continue; }
    put('riser', w, len - w, -0.077, -0.043, s, t); put('leaf', w + g, len - w - g, -0.08, -0.04, s + g, t - g); // one flat panel, set back 1/2" from the frame
  }
  return w;
}

// A pocket door runs in the middle of its wall. Open, its edge still shows by half an inch.
function sliding(B, group, axis, c1, c2, { a, b, h, slide }, base, open) {
  const mid = (c1 + c2) / 2 + 0.06, far = slide * (b - a - 0.04), put = (m, u1, u2, d1, d2, s, t) => (axis === 'x' ? B.box(group, m, a + u1, a + u2, mid + d1, mid + d2, s, t) : B.box(group, m, mid + d1, mid + d2, a + u1, a + u2, s, t));
  B.pocket(axis === 'x' ? [far, 0, 0] : [0, far, 0], open, () => {
    const len = b - a, w = panels(put, len, base + 0.03, base + h - 0.025), k = slide > 0 ? w / 2 : len - w / 2, y = base + 3.12;
    for (const [d1, d2] of [[0, 0.008], [-0.128, -0.12]]) put('metal', k - 0.06, k + 0.06, d1, d2, y - 0.2, y + 0.2); // flush pulls
  });
}

// `angled` tells how a wall that isn't square with the others is turned.
function inside(B, group, [axis, c1, c2, , , ops = []], base, open, angled) {
  const place = (p) => (angled ? turned(angled, p) : p), heading = (v) => (angled ? turned({ degrees: angled.degrees }, v) : v), slant = (draw) => (angled ? () => B.swing(angled.pin, [1, 0], [0, -1], angled.degrees, draw) : draw);
  for (const o of ops) {
    if (o.kind === 'pocket') sliding(B, group, axis, c1, c2, o, base, open);
    if (o.kind !== 'door' && o.kind !== 'pair') continue;
    const face = o.swing > 0 ? c2 : c1, z = base + 0.03, h = base + o.h - 0.025, along = axis === 'x' ? [1, 0] : [0, 1], away = axis === 'x' ? [0, o.swing] : [o.swing, 0];
    // One door, `len` wide, hung at `at` and reaching toward `e`. `u` is measured from the hinge, and `d` from the wall face on the side it opens to.
    // In a pair with `only`, "Doors open" opens just the leaf at the 'a' end, back against the wall. Its pin stands out from the wall, so that it clears the trim and its pull clears the wall.
    const leaf = (at, e, len) => {
      const flat = o.only && e > 0;
      const point = (u, d) => (axis === 'x' ? [at + e * u, face + o.swing * d] : [face + o.swing * d, at + e * u]);
      const put = (m, u1, u2, d1, d2, s, t) => { const [p, q] = [point(u1, d1), point(u2, d2)]; B.box(group, m, Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), s, t); };
      B.hang(place(point(0, flat ? 0.07 : 0)), heading(along.map((v) => v * e)), heading(away), flat ? 175 : 90, open && (flat || !o.only), slant(() => {
        const w = panels(put, len, z, h, o.glass), k = len - w * 0.5, y = base + 3.12;
        if (o.pulls) { // square black pulls
          for (const [n, f] of [[0, 1], [-0.12, -1]]) { const pull = (i, j, r, u) => put('matteBlack', k - 0.035, k + 0.035, n + f * i, n + f * j, r, u); pull(0.15, 0.2, y - 0.33, y + 0.33); pull(0, 0.15, y - 0.33, y - 0.27); pull(0, 0.15, y + 0.27, y + 0.33); }
          return;
        }
        for (const s of [1, -1]) {
          const from = s > 0 ? 0 : -0.12, stem = (r, d1, d2) => { const g = new THREE.CylinderGeometry(r, r, d2 - d1, sides(r, 14)); axis === 'x' ? g.rotateX(Math.PI / 2) : g.rotateZ(Math.PI / 2); B.place(group, 'metal', g, ...point(k, from + (s * (d1 + d2)) / 2), y); };
          stem(0.095, 0, 0.02); stem(0.035, 0, 0.13); B.place(group, 'metal', sphere(0.09, 12), ...point(k, from + s * 0.17), y);
        }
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
  for (const o of w.ops) {
    const { kind, a, b, s: s0, h: h0 } = o, far = o.hinge === 'b';
    const s = s0 + base, h = h0 + base;
    if (kind === 'glassDoor') B.hang(at(far ? b : a, 0.02), along(far ? -1 : 1), away(1), 90, open, () => {
      const f = 0.17, k = far ? a + 0.085 : b - 0.085; for (const [p, q] of [[a, a + f], [b - f, b]]) put('frame', p, q, -0.22, 0.02, s, h);
      put('frame', a + f, b - f, -0.22, 0.02, h - f, h); put('frame', a + f, b - f, -0.22, 0.02, s, s + 0.7); put('glass', a + f, b - f, -0.13, -0.08, s + 0.7, h - f);
      if (B.grids) { const [p, q, r, u] = [a + f, b - f, s + 0.7, h - f], [vs, hs] = colonial(q - p, u - r); for (const k of vs) put('frame', p + (q - p) * k - 0.03, p + (q - p) * k + 0.03, -0.08, -0.05, r, u); for (const k of hs) put('frame', p, q, -0.08, -0.05, r + (u - r) * k - 0.03, r + (u - r) * k + 0.03); }
      for (const [p, q] of [[0.02, 0.14], [-0.34, -0.22]]) put('metal', k - 0.035, k + 0.035, p, q, s + 3, s + 3.6);
    });
    else if (kind === 'slabDoor') B.hang(at(b - 0.15, skin), along(-1), away(1), 90, open, () => {
      put('door', a + 0.15, b - 0.15, -0.22, -0.08, s, h - 0.15); for (const [p, q] of [[-0.08, 0.1], [-0.4, -0.22]]) put('metal', a + 0.35, a + 0.5, p, q, s + 3, s + 3.15);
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
  const p = g.attributes.position, n = g.attributes.normal, { closed, facing } = g.userData, bend = 1;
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
