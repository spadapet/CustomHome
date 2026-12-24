import * as THREE from 'three';
import { FLOOR2, BRICK, STUCCO, GARAGE_FLOOR } from './plan.js';

const FOYER = 48; // how far the front doors turn before they meet the foyer walls, which stand closer together than the doors do

// Every hinged door in the house, closed or open. Each is drawn closed, then turned around its hinges.
// They are kept apart from the walls, so opening them all redraws only the doors.
export function doors(B, P, open, arc) {
  B.section('doors 1', [P.ext1, P.int1, open], () => { P.ext1.forEach((w) => outside(B, 'f1', w, 0, open, arc)); P.int1.forEach((w) => inside(B, 'f1', w, 0, open)); });
  B.section('doors 2', [P.ext2, P.int2, open], () => { P.ext2.forEach((w) => outside(B, 'f2', w, FLOOR2, open, arc)); P.int2.forEach((w) => inside(B, 'f2', w, FLOOR2, open)); });
}

function inside(B, group, [axis, c1, c2, , , ops = []], base, open) {
  for (const o of ops) {
    if (o.kind !== 'door' && o.kind !== 'pair') continue;
    const face = o.swing > 0 ? c2 : c1, z = base + 0.03, h = base + o.h - 0.025, along = axis === 'x' ? [1, 0] : [0, 1], away = axis === 'x' ? [0, o.swing] : [o.swing, 0];
    // One door, `len` wide, hung at `at` and reaching toward `e`. `u` is measured from the hinge, and `d` from the wall face on the side it opens to.
    const leaf = (at, e, len) => {
      const point = (u, d) => (axis === 'x' ? [at + e * u, face + o.swing * d] : [face + o.swing * d, at + e * u]);
      const put = (m, u1, u2, d1, d2, s, t) => { const [p, q] = [point(u1, d1), point(u2, d2)]; B.box(group, m, Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), s, t); };
      B.swing(point(0, 0), along.map((v) => v * e), away, open ? 90 : 0, () => {
        const w = o.glass ? 0.25 : Math.min(0.38, len * 0.17), rails = o.glass ? [[z, z + 0.6], [h - 0.3, h]] : [[z, z + 0.7], [z + 3, z + 3.45], [h - 0.42, h]];
        for (const [p, q] of [[0, w], [len - w, len]]) put('leaf', p, q, -0.12, 0, z, h);
        for (const [s, t] of rails) put('leaf', w, len - w, -0.12, 0, s, t);
        for (let i = 1; i < rails.length; i++) {
          const s = rails[i - 1][1], t = rails[i][0], g = 0.05; if (o.glass) { put('glass', w, len - w, -0.08, -0.04, s, t); continue; }
          put('riser', w, len - w, -0.1, -0.02, s, t); put('leaf', w + g, len - w - g, -0.112, -0.008, s + g, t - g); // a groove around a flat panel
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
    if (kind === 'glassDoor') B.swing(at(a, 0.02), along(1), away(1), open ? 90 : 0, () => {
      const f = 0.17; for (const [p, q] of [[a, a + f], [b - f, b]]) put('frame', p, q, -0.22, 0.02, s, h);
      put('frame', a + f, b - f, -0.22, 0.02, h - f, h); put('frame', a + f, b - f, -0.22, 0.02, s, s + 0.7); put('glass', a + f, b - f, -0.13, -0.08, s + 0.7, h - f);
      for (const [p, q] of [[0.02, 0.14], [-0.34, -0.22]]) put('metal', b - 0.12, b - 0.05, p, q, s + 3, s + 3.6);
    });
    else if (kind === 'slabDoor') B.swing(at(b - 0.15, skin), along(-1), away(1), open ? 90 : 0, () => {
      put('door', a + 0.15, b - 0.15, -0.22, -0.08, s, h - 0.15); for (const [p, q] of [[-0.08, 0.1], [-0.4, -0.22]]) put('metal', a + 0.35, a + 0.5, p, q, s + 3, s + 3.15);
    });
    else if (kind === 'entry') {
      const y = (p) => w.f + p, m = (a + b) / 2, c = 0.15, d = 6.67;
      for (const [p, q, e] of [[a + c, m - 0.004, 1], [m + 0.004, b - c, -1]]) B.swing(at(e > 0 ? p : q, -0.36), along(e), away(-1), open ? FOYER : 0, () => {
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