import * as THREE from 'three';
import { FLOOR2, BRICK, STUCCO, GARAGE_FLOOR } from './plan.js';
import { CY } from './builder.js';

const FOYER = 48; // how far the front doors turn before they meet the foyer walls, which stand closer together than the doors do

// Every hinged door in the house, closed or open. Each is drawn closed, then turned around its hinges.
// They are kept apart from the walls, so opening them all redraws only the doors.
export function doors(B, P, { doors: open, walk }, arc) {
  if (walk) return moving(B, P, arc);
  B.section('doors 1', [P.ext1, P.int1, open], () => { P.ext1.forEach((w) => outside(B, 'f1', w, 0, open, arc)); P.int1.forEach((w) => inside(B, 'f1', w, 0, open)); });
  B.section('doors 2', [P.ext2, P.int2, open], () => { P.ext2.forEach((w) => outside(B, 'f2', w, FLOOR2, open, arc)); P.int2.forEach((w) => inside(B, 'f2', w, FLOOR2, open)); });
}

// The same doors as separate sections, each with the middle of its doorway, for `openDoor` to move.
function moving(B, P, arc) {
  const list = [];
  for (const [n, group, base, ext, int] of [[1, 'f1', 0, P.ext1, P.int1], [2, 'f2', FLOOR2, P.ext2, P.int2]]) {
    const add = (id, op, at, draw) => { B.door = `door ${n}-${id}`; B.doorway = op; B.leaves = []; try { draw(); } finally { if (B.leaves.length) list.push({ name: B.door, at: [...at, base + op.s], leaves: B.leaves }); B.leaves = null; } };
    ext.forEach((w, i) => w.ops.forEach((o, j) => add(`e${i}.${j}`, o, w.side === 'N' || w.side === 'S' ? [w.f, (o.a + o.b) / 2] : [(o.a + o.b) / 2, w.f], () => outside(B, group, { ...w, ops: [o] }, base, false, arc))));
    int.forEach(([axis, c1, c2, a, b, ops = []], i) => ops.forEach((o, j) => add(`i${i}.${j}`, o, axis === 'x' ? [(o.a + o.b) / 2, (c1 + c2) / 2] : [(c1 + c2) / 2, (o.a + o.b) / 2], () => inside(B, group, [axis, c1, c2, a, b, [o]], base, false))));
  }
  return list;
}

// Opens a door part way, from 0 (closed) to 1.
const turn = new THREE.Matrix4(), back = new THREE.Matrix4();
export function openDoor({ leaves }, t) {
  for (const { meshes, pin, axis, turn: angle, roll } of leaves) {
    if (roll) { meshes.forEach((m) => rollUp(m, roll, t)); continue; }
    turn.makeRotationAxis(axis, angle * t).setPosition(pin).multiply(back.makeTranslation(-pin.x, -pin.y, -pin.z));
    for (const m of meshes) { m.matrix.copy(turn); m.matrixWorldNeedsUpdate = true; }
  }
}

function inside(B, group, [axis, c1, c2, , , ops = []], base, open) {
  for (const o of ops) {
    if (o.kind !== 'door' && o.kind !== 'pair') continue;
    const face = o.swing > 0 ? c2 : c1, z = base + 0.03, h = base + o.h - 0.025, along = axis === 'x' ? [1, 0] : [0, 1], away = axis === 'x' ? [0, o.swing] : [o.swing, 0];
    // One door, `len` wide, hung at `at` and reaching toward `e`. `u` is measured from the hinge, and `d` from the wall face on the side it opens to.
    const leaf = (at, e, len) => {
      const point = (u, d) => (axis === 'x' ? [at + e * u, face + o.swing * d] : [face + o.swing * d, at + e * u]);
      const put = (m, u1, u2, d1, d2, s, t) => { const [p, q] = [point(u1, d1), point(u2, d2)]; B.box(group, m, Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), s, t); };
      B.hang(point(0, 0), along.map((v) => v * e), away, 90, open, () => {
        const w = o.glass ? 0.25 : Math.min(0.38, len * 0.17), rails = o.glass ? [[z, z + 0.6], [h - 0.3, h]] : [[z, z + 0.7], [h - 0.42, h]];
        for (const [p, q] of [[0, w], [len - w, len]]) put('leaf', p, q, -0.12, 0, z, h);
        for (const [s, t] of rails) put('leaf', w, len - w, -0.12, 0, s, t);
        for (let i = 1; i < rails.length; i++) {
          const s = rails[i - 1][1], t = rails[i][0], g = 0.02; if (o.glass) { put('glass', w, len - w, -0.08, -0.04, s, t); continue; }
          put('riser', w, len - w, -0.077, -0.043, s, t); put('leaf', w + g, len - w - g, -0.08, -0.04, s + g, t - g); // one flat panel, set back 1/2" from the frame
        }
        const k = len - w * 0.5, y = base + 3.12;
        for (const s of [1, -1]) {
          const from = s > 0 ? 0 : -0.12, stem = (r, d1, d2) => { const g = new THREE.CylinderGeometry(r, r, d2 - d1, 14); axis === 'x' ? g.rotateX(Math.PI / 2) : g.rotateZ(Math.PI / 2); B.place(group, 'metal', g, ...point(k, from + (s * (d1 + d2)) / 2), y); };
          stem(0.095, 0, 0.02); stem(0.035, 0, 0.13); B.place(group, 'metal', new THREE.SphereGeometry(0.09, 14, 10), ...point(k, from + s * 0.17), y);
        }
      });
    };
    if (o.kind === 'pair') { const w = (o.b - o.a) / 2 - 0.024; leaf(o.a + 0.02, 1, w); leaf(o.b - 0.02, -1, w); } else o.hinge === 'a' ? leaf(o.a + 0.02, 1, o.b - o.a - 0.04) : leaf(o.b - 0.02, -1, o.b - o.a - 0.04);
  }
}

// Front, patio, deck and garage side doors. `y` is measured out from the wall's inside face of brick, as in `exterior`.
function outside(B, group, w, base, open, arc) {
  const x = w.side === 'N' || w.side === 'S', out = w.side === 'N' || w.side === 'E' ? -1 : 1, skin = (w.skin ?? 'brick') === 'brick' ? BRICK : STUCCO;
  const at = (u, y) => (x ? [w.f + out * y, u] : [u, w.f + out * y]), along = (e) => (x ? [0, e] : [e, 0]), away = (e) => (x ? [out * e, 0] : [0, out * e]);
  const put = (m, a, b, p, q, s, h) => { const [i, j] = [at(a, p), at(b, q)]; B.box(group, m, Math.min(i[0], j[0]), Math.max(i[0], j[0]), Math.min(i[1], j[1]), Math.max(i[1], j[1]), s, h); };
  for (const { kind, a, b, s: s0, h: h0 } of w.ops) {
    const s = s0 + base, h = h0 + base;
    if (kind === 'glassDoor') B.hang(at(a, 0.02), along(1), away(1), 90, open, () => {
      const f = 0.17; for (const [p, q] of [[a, a + f], [b - f, b]]) put('frame', p, q, -0.22, 0.02, s, h);
      put('frame', a + f, b - f, -0.22, 0.02, h - f, h); put('frame', a + f, b - f, -0.22, 0.02, s, s + 0.7); put('glass', a + f, b - f, -0.13, -0.08, s + 0.7, h - f);
      for (const [p, q] of [[0.02, 0.14], [-0.34, -0.22]]) put('metal', b - 0.12, b - 0.05, p, q, s + 3, s + 3.6);
    });
    else if (kind === 'slabDoor') B.hang(at(b - 0.15, skin), along(-1), away(1), 90, open, () => {
      put('door', a + 0.15, b - 0.15, -0.22, -0.08, s, h - 0.15); for (const [p, q] of [[-0.08, 0.1], [-0.4, -0.22]]) put('metal', a + 0.35, a + 0.5, p, q, s + 3, s + 3.15);
    });
    else if (kind === 'entry') {
      const y = (p) => w.f + p, m = (a + b) / 2, c = 0.15, d = 6.67;
      for (const [p, q, e] of [[a + c, m - 0.004, 1], [m + 0.004, b - c, -1]]) B.hang(at(e > 0 ? p : q, -0.36), along(e), away(-1), FOYER, open, () => {
        const l = p + 0.48, r = q - 0.48, z = s + 0.95; put('door', p, q, -0.36, -0.1, s + 0.02, d);
        for (const [k, t] of [[-0.1, 1], [-0.36, -1]]) { // the same glass on both sides
          const span = (i, j) => [y(k + t * i), y(k + t * j)].sort((g, n) => g - n);
          B.prism(group, 'frame', [...arc(l - 0.07, r + 0.07, 5.97, 6.3), [r + 0.07, z - 0.07], [l - 0.07, z - 0.07]], ...span(0, 0.03)); B.prism(group, 'glassSolid', [...arc(l, r, 5.92, 6.23), [r, z], [l, z]], ...span(0.03, 0.05));
          const bar = (u1, u2, z1, z2) => put('frame', u1, u2, ...[k + t * 0.05, k + t * 0.08].sort((g, n) => g - n), z1, z2), half = (l + r) / 2; bar(half - 0.03, half + 0.03, z, 6); for (const g of [0.25, 0.5, 0.75]) bar(l, r, z + (6 - z) * g - 0.03, z + (6 - z) * g + 0.03);
          const n = e > 0 ? q - 0.23 : p + 0.15; put('metal', n, n + 0.08, ...[k, k + t * 0.16].sort((g, v) => g - v), s + 2.8, s + 4.2);
        }
      });
    }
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
