import * as THREE from 'three';
import { BRICK, GRADE } from './plan.js';
import { BED_WELL } from './wells.js';

// Two central air conditioners behind the kitchen: beside the basement bedroom's window well, or beside the dining room when that window is on the side. Each blows its hot air straight up, so nothing goes above them.
const G = 'base', PAD = 0.3, SIZE = 2.75, HIGH = 3, BACK = -1.25, APART = 2, HALF = SIZE / 2;
export const diningWall = (P) => 31.67 + BRICK - P.d; // the outside of the dining room's side wall
export const units = (P) => { const first = P.sideEgress ? diningWall(P) - BACK : BED_WELL.b + 1, at = [first, first + SIZE + APART]; return { size: SIZE, wall: -BACK, apart: APART, at, end: at[1] + SIZE }; }; // `at` is the left edge of each

export function airConditioners(B, P) {
  for (const x of units(P).at) {
    const cx = x + HALF, cy = BACK - HALF, z = GRADE + PAD, low = z + 0.3, top = z + HIGH, box = (m, a, b, c, d, e, f) => B.box(G, m, cx + a, cx + b, cy + c, cy + d, e, f), H = HALF;
    const slat = (pts, a, b, right) => { const [p, q, r, s] = pts.map(([u, v]) => [cx + u, cy + v]), low = (c) => [...c, a], high = (c) => [...c, b]; for (const f of [[low(p), low(q), high(q), high(p)], [high(p), high(q), high(r), high(s)]]) B.poly(G, 'crock', right ? f.reverse() : f); };
    B.box(G, 'concreteLight', x - 0.17, x + SIZE + 0.17, BACK - SIZE - 0.17, BACK + 0.17, GRADE - 0.1, z);
    box('crock', -H, H, -H, H, z + 0.04, low); box('dark', -H + 0.1, H - 0.1, -H + 0.1, H - 0.1, low, top - 0.32); // base, and the coil behind the louvers
    for (const e of [-1, 1]) for (const f of [-1, 1]) box('crock', Math.min(e * H, e * (H - 0.17)), Math.max(e * H, e * (H - 0.17)), Math.min(f * H, f * (H - 0.17)), Math.max(f * H, f * (H - 0.17)), low, top - 0.3);
    // Louvers. The backs and undersides, which nobody sees, are left out.
    const n = 19, step = (top - 0.32 - low) / n; for (let i = 0; i < n; i++) { const a = low + (i + 0.3) * step, b = a + step * 0.42; for (const e of [-1, 1]) { const o = e * (H - 0.02), i = e * (H - 0.1), w = H - 0.17; slat([[-w, o], [w, o], [w, i], [-w, i]], a, b, e < 0); slat([[o, -w], [o, w], [i, w], [i, -w]], a, b, e > 0); } }
    // Service panel at the front corner, where it can be reached from the walk.
    box('crock', H - 0.95, H - 0.1, -H - 0.02, -H + 0.12, low, top - 0.34); box('dark', H - 0.62, H - 0.42, -H - 0.024, -H, top - 0.62, top - 0.56); box('pearl', H - 0.72, H - 0.32, -H - 0.024, -H, low + 0.5, low + 0.85);
    // Lid with a round opening, the fan in it, and a wire guard.
    const lid = new THREE.Shape(), hole = new THREE.Path(), R = H - 0.2; lid.moveTo(-H - 0.03, -H - 0.03); lid.lineTo(H + 0.03, -H - 0.03); lid.lineTo(H + 0.03, H + 0.03); lid.lineTo(-H - 0.03, H + 0.03); hole.absarc(0, 0, R, 0, Math.PI * 2, true); lid.holes.push(hole);
    B.place(G, 'crock', new THREE.ExtrudeGeometry(lid, { depth: 0.32, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2), cx, cy, top - 0.32, false);
    B.cyl(G, 'matteBlack', cx, cy, top - 0.32, top - 0.3, R, R, 20); B.cyl(G, 'metal', cx, cy, top - 0.3, top - 0.1, 0.24, 0.24, 12);
    for (let i = 0; i < 4; i++) { const blade = new THREE.BoxGeometry(R - 0.3, 0.02, 0.5).rotateX(0.45).translate((R - 0.3) / 2 + 0.22, 0, 0).rotateY((i * Math.PI) / 2 + 0.3); B.place(G, 'metal', blade, cx, cy, top - 0.2, false); }
    for (let r = 0.3; r < R; r += 0.17) B.place(G, 'metal', new THREE.TorusGeometry(r, 0.012, 3, 24).rotateX(Math.PI / 2), cx, cy, top + 0.012); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4 + 0.2, c = Math.cos(a) * R, s = Math.sin(a) * R; B.beam(G, 'metal', [cx - c, cy - s, top + 0.02], [cx + c, cy + s, top + 0.02], 0.025); }
    // Refrigerant pipes and power come out of the wall behind it, with a shut-off box next to it.
    const u = cx + 0.55; for (const [d, w] of [[0, 0.13], [0.2, 0.05]]) B.beam(G, d ? 'copper' : 'matteBlack', [u + d, 0.02, low + 0.35], [u + d, BACK - 0.1, low + 0.35], w); B.cyl(G, 'crock', u + 0.08, -0.03, low + 0.2, low + 0.5, 0.18, 0.18, 14);
    const e = x + SIZE + 0.45; B.box(G, 'crock', e - 0.25, e + 0.25, -0.28, 0, z + 2.3, z + 3.15); B.box(G, 'dark', e - 0.08, e + 0.08, -0.3, -0.27, z + 2.5, z + 2.56); B.beam(G, 'crock', [e, -0.12, z + 2.3], [e, -0.12, low + 0.15], 0.08); B.beam(G, 'crock', [e, -0.12, low + 0.15], [x + SIZE - 0.2, BACK - 0.1, low + 0.15], 0.08);
  }
}