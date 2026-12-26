import * as THREE from 'three';
import { CX, CY } from './builder.js';
import { BRICK, GRADE, PATIO } from './plan.js';
import { PAVED, SIDE_WALK, STRIP } from './fence.js';
import { dice } from './shapes.js';
import { BED_WELL } from './wells.js';
import { diningWall, units } from './airconditioners.js';

// Behind the house: vegetables, and pavers that carry the side walk around them to the back porch steps. One deep bed runs from the air conditioners to the corner of the house.
// With the basement bedroom's window in the rear wall, the bed at the corner is smaller, and there is another between the window's well and the dining room.
export const OUTER = -10.5; // back edge of the walk to the porch
const G = 'base', END = 54.6, CORNER = 1.5, EDGE = 0.42, SOIL = GRADE + 0.24;
// The bed at the corner runs from `START` to `END`, short of the downspout, and the one beside the dining room ends at `NEAR`. `FRONT` is their front edge.
const layout = (P) => ({ START: units(P).end + 1, ...(P.sideEgress ? { FRONT: -6.5 } : { FRONT: -4.75, NEAR: BED_WELL.a - 0.35 }) });
const place = (P) => ({ wall: diningWall(P), face: -4.67 - BRICK + P.dz, steps: PATIO.x - P.d + 0.34 + 2.4 }); // side and back of the dining room, and the foot of the porch steps
export const garden = (P) => { const { START, NEAR, FRONT } = layout(P), { wall, face } = place(P); return { beds: [...(NEAR ? [NEAR - wall] : []), END - START], deep: -FRONT, path: FRONT - OUTER, beside: face - OUTER }; };

const slab = (B, mat, shape, z1, z2) => { const g = new THREE.ExtrudeGeometry(shape, { depth: z2 - z1, bevelEnabled: false, curveSegments: 16 }); g.rotateX(Math.PI / 2); g.translate(-CX, z2, -CY); B.add(G, mat, g); };

export function gardenPath(B, P) {
  const { START, NEAR, FRONT } = layout(P), { wall, face, steps } = place(P), s = new THREE.Shape(), r = -OUTER - 0.5;
  s.moveTo(END, 0); s.lineTo(PAVED, 0); s.lineTo(PAVED, -0.5); s.absarc(PAVED - r, -0.5, r, 0, -Math.PI / 2, true); s.lineTo(steps, OUTER); s.lineTo(steps, face);
  s.lineTo(wall, face); // then to the wall below the air conditioners, and around the well
  const { a, b, out } = BED_WELL, e = 0.03; for (const [x, y] of NEAR ? [[wall, FRONT], [NEAR, FRONT], [NEAR, 0], [a - e, 0], [a - e, -out - e], [b + e, -out - e], [b + e, 0], [START, 0], [START, FRONT]] : [[wall, 0], [START, 0], [START, FRONT + CORNER]]) s.lineTo(x, y);
  if (!NEAR) s.absarc(START + CORNER, FRONT + CORNER, CORNER, Math.PI, Math.PI * 1.5, false);
  s.lineTo(END - CORNER, FRONT); s.absarc(END - CORNER, FRONT + CORNER, CORNER, -Math.PI / 2, 0, false);
  slab(B, 'walk', s, GRADE - 0.3, GRADE + 0.07);
  // Along the fence, from the curve above around the back yard to the left gate. Its corners are rounded for the mower.
  const o = STRIP.outer, i = STRIP.inner, f = new THREE.Shape(), T = 2, c = PAVED - r, q = Math.PI / 2, turn = Math.acos((i.right - T - c) / (r + T)), low = -0.5 - (r + T) * Math.sin(turn), k = (-SIDE_WALK - i.left) / 2;
  f.moveTo(PAVED, -0.5); f.absarc(c, -0.5, r, 0, -turn, true); f.absarc(i.right - T, low, T, Math.PI - turn, 0, true); f.lineTo(i.right, i.back + T); f.absarc(i.right - T, i.back + T, T, 0, -q, true);
  f.lineTo(i.left + T, i.back); f.absarc(i.left + T, i.back + T, T, -q, -2 * q, true); f.lineTo(i.left, i.front - k); f.absarc(i.left + k, i.front - k, k, 2 * q, 0, true); f.lineTo(-SIDE_WALK, o.front);
  f.lineTo(o.left, o.front); f.lineTo(o.left, o.back); f.lineTo(o.right, o.back);
  slab(B, 'walk', f, GRADE - 0.3, GRADE + 0.07);
}

export function vegetables(B, P) {
  const { START, NEAR, FRONT } = layout(P), { wall } = place(P), r = dice(41), put = (mat, pts) => B.tris(G, mat, pts), mix = (a, b) => a + (b - a) * r();
  // Soil, then a curb of limestone blocks.
  const inside = (e) => { const s = new THREE.Shape(); s.moveTo(START + e, 0); s.lineTo(END - e, 0); s.lineTo(END - e, FRONT + CORNER); s.absarc(END - CORNER, FRONT + CORNER, CORNER - e, 0, -Math.PI / 2, true); if (NEAR) s.lineTo(START + e, FRONT + e); else s.absarc(START + CORNER, FRONT + CORNER, CORNER - e, -Math.PI / 2, -Math.PI, true); return s; };
  slab(B, 'mulch', inside(0.04), GRADE - 0.2, SOIL); if (NEAR) B.box(G, 'mulch', wall, NEAR - 0.04, FRONT + 0.04, 0, GRADE - 0.2, SOIL);
  const block = (pts) => slab(B, 'stone', new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), GRADE - 0.2, GRADE + 0.4), gap = 0.02;
  const curb = (a, b, at) => { const n = Math.round((b - a) / 1.45), w = (b - a) / n; for (let i = 0; i < n; i++) block(at(a + i * w + gap, a + (i + 1) * w - gap)); };
  for (const [p, q] of NEAR ? [[wall, NEAR], [START, END - CORNER]] : [[START + CORNER, END - CORNER]]) curb(p, q, (a, b) => [[a, FRONT], [b, FRONT], [b, FRONT + EDGE], [a, FRONT + EDGE]]);
  for (const x of NEAR ? [NEAR - EDGE, START] : [START]) curb(FRONT + (NEAR ? EDGE : CORNER), 0, (a, b) => [[x, a], [x + EDGE, a], [x + EDGE, b], [x, b]]);
  curb(FRONT + CORNER, 0, (a, b) => [[END - EDGE, a], [END, a], [END, b], [END - EDGE, b]]);
  for (const [x, turn] of NEAR ? [[END - CORNER, 0]] : [[END - CORNER, 0], [START + CORNER, -Math.PI / 2]]) for (let i = 0; i < 2; i++) { const a = (k) => turn - Math.PI / 2 + ((i + 0.015 + k * 0.97) * Math.PI) / 4, at = (k, q) => [x + Math.cos(a(k)) * q, FRONT + CORNER + Math.sin(a(k)) * q], t = [0, 0.25, 0.5, 0.75, 1]; block([...t.map((k) => at(k, CORNER)), ...t.reverse().map((k) => at(k, CORNER - EDGE))]); }
  const ball = (mat, x, y, z, R, h, detail = 1) => B.place(G, mat, new THREE.IcosahedronGeometry(1, detail).scale(R, h, R), x, y, z, false);
  const skip = NEAR ? START - NEAR + 1.1 : 0; for (let i = 0; i < (NEAR ? 130 : 260); i++) { const x = mix(NEAR ? wall + 0.15 : START + 0.6, END - 0.65 - skip); ball('mulch', !NEAR || x < NEAR - 0.55 ? x : x + skip, mix(FRONT + 0.6, -0.1), SOIL, mix(0.03, 0.09), mix(0.02, 0.05), 0); }

  // A flat pointed leaf from `p` along `d`, turned about its length by chance.
  const leaf = (mat, [x, y, z], [a, b, c], len, w) => { const n = Math.hypot(a, b, c), t = r() * 6.283, u = [a / n, b / n, c / n], k = Math.hypot(u[0], u[1]) || 1, p = [-u[1] / k, u[0] / k, 0], q = [-u[2] * p[1], u[2] * p[0], k], s = p.map((v, i) => (v * Math.cos(t) + q[i] * Math.sin(t)) * w * 0.5), m = [x + u[0] * len * 0.45, y + u[1] * len * 0.45, z + u[2] * len * 0.45], o = [x, y, z], e = [x + u[0] * len, y + u[1] * len, z + u[2] * len], l = m.map((v, i) => v + s[i]), g = m.map((v, i) => v - s[i]); put(mat, [o, g, e, o, e, l]); };
  // A long leaf that rises `h`, reaches `out` and bends over by `drop`.
  const blade = (mat, x, y, a, out, h, drop, w, wide = 0.15, n = 4) => { const c = Math.cos(a), s = Math.sin(a), at = (t, e) => { const k = w * 0.5 * e * (t < wide ? 0.4 + (0.6 * t) / wide : ((1 - t) / (1 - wide)) ** 0.7), d = out * t; return [x + c * d - s * k, y + s * d + c * k, SOIL + h * (2 * t - t * t) - drop * t * t * t]; }; for (let i = 0; i < n; i++) { const t = i / n, v = (i + 1) / n; put(mat, i < n - 1 ? [at(t, -1), at(v, -1), at(v, 1), at(t, -1), at(v, 1), at(t, 1)] : [at(t, -1), at(1, 0), at(t, 1)]); } };
  const around = (lo = -0.15) => { const z = mix(lo, 1), a = r() * 6.283, k = Math.sqrt(1 - Math.min(1, z * z)); return [Math.cos(a) * k, Math.sin(a) * k, z]; };
  // An open flower facing `d`.
  const bloom = (mat, [x, y, z], [a, b, c], R, n, eye) => { const k = Math.hypot(a, b, c), u = [a / k, b / k, c / k], f = Math.hypot(u[0], u[2]) || 1, p = [u[2] / f, 0, -u[0] / f], q = [u[1] * p[2], u[2] * p[0] - u[0] * p[2], -u[1] * p[0]], at = (t, l, up) => [x, y, z].map((v, i) => v + (p[i] * Math.cos(t) + q[i] * Math.sin(t)) * l + u[i] * up); for (let i = 0; i < n; i++) { const t = (i * 6.283) / n, w = 2.7 / n; put(mat, [[x, y, z], at(t - w, R * 0.62, 0.01), at(t, R, -0.01), [x, y, z], at(t, R, -0.01), at(t + w, R * 0.62, 0.01)]); } if (eye) ball(eye, x + u[0] * 0.02, y + u[1] * 0.02, z + u[2] * 0.02, R * 0.3, R * 0.25, 0); };

  // A broad lobed leaf that hangs from `p` and faces `a`, tilted up by `tilt`.
  const LOBES = [[-2.7, 0.55], [-2.1, 0.85], [-1.6, 0.66], [-1.0, 0.95], [-0.5, 0.74], [0, 1.08], [0.5, 0.74], [1.0, 0.95], [1.6, 0.66], [2.1, 0.85], [2.7, 0.55]];
  const broad = (mat, [x, y, z], a, tilt, R) => { const c = Math.cos(a), s = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt), roll = mix(-0.5, 0.5), at = ([t, k]) => { const e = Math.sin(t + roll) * k * R, f = Math.cos(t + roll) * k * R, n = -0.16 * k * k * R; return [x - s * e + c * (f * st + n * ct), y + c * e + s * (f * st + n * ct), z - f * ct + n * st]; }; for (let i = 0; i < LOBES.length - 1; i++) put(mat, [[x, y, z], at(LOBES[i]), at(LOBES[i + 1])]); };
  const hung = (mat, g, x, y, z) => B.place(G, mat, g.rotateZ(mix(-0.2, 0.2)).rotateX(mix(-0.12, 0.12)), x, y, z, false);

  // Cedar frame with a wire grid, for climbing plants. It ends below the kitchen and pantry windows.
  const LINE = -1.1, TOP = 4.85;
  const trellis = (a, b) => {
    for (const x of [a, b]) B.box(G, 'cedarDark', x - 0.07, x + 0.07, LINE - 0.07, LINE + 0.07, GRADE - 0.2, SOIL + TOP); for (const z of [0.4, TOP - 0.12]) B.box(G, 'cedarDark', a, b, LINE - 0.045, LINE + 0.045, SOIL + z, SOIL + z + 0.12);
    const n = Math.round((b - a) / 0.5); for (let i = 1; i < n; i++) B.beam(G, 'metal', [a + ((b - a) * i) / n, LINE, SOIL + 0.45], [a + ((b - a) * i) / n, LINE, SOIL + TOP - 0.08], 0.014); for (let z = 1; z < TOP - 0.2; z += 0.5) B.beam(G, 'metal', [a, LINE, SOIL + z], [b, LINE, SOIL + z], 0.014);
  };
  // Stems that wander up the wires from `a` to `b`. `each` draws what grows at one point: which way it faces, and how far up it is, from 0 to 1.
  const climb = (a, b, step, joints, each) => { const n = Math.round((b - a) / step); for (let i = 0; i < n; i++) { const x0 = a + ((i + 0.5) * (b - a)) / n, high = TOP * mix(0.9, 1.04); let p = [x0, LINE - 0.06, SOIL]; for (let j = 1; j <= joints; j++) { const t = j / joints, q = [x0 + mix(-0.22, 0.22), LINE + mix(-0.1, 0.06), SOIL + high * t]; B.beam(G, 'leafFresh', p, q, 0.028); each(q, r() < 0.72 ? -Math.PI / 2 + mix(-0.9, 0.9) : Math.PI / 2 + mix(-0.9, 0.9), t); p = q; } } };
  const off = ([x, y, z], a, d, up = 0) => [x + Math.cos(a) * d, y + Math.sin(a) * d, z + up];
  const climbers = {
    peas: (a, b) => climb(a, b, 0.34, 15, (p, f, t) => {
      for (let i = 0; i < 6; i++) { const q = off(p, f + mix(-0.7, 0.7), mix(0.02, 0.2), mix(-0.12, 0.12)); for (const e of [-1, 1]) leaf(r() < 0.6 ? 'leafPea' : 'leafFresh', q, [Math.cos(f + e * 1.1), Math.sin(f + e * 1.1), mix(-0.2, 0.7)], mix(0.17, 0.26), 0.15); }
      if (t > 0.6 && r() < 0.3) bloom('bloomWhite', off(p, f, 0.26, 0.05), [Math.cos(f), Math.sin(f), 0.3], 0.085, 5);
      if (t > 0.2 && r() < 0.5) for (const e of [-0.06, 0.06]) hung('pod', new THREE.SphereGeometry(1, 6, 4).scale(0.055, 0.15, 0.03), p[0] + e, off(p, f, 0.27)[1], p[2] - 0.16);
    }),
    cucumbers: (a, b) => climb(a, b, 0.62, 13, (p, f, t) => {
      for (let i = 0; i < 2; i++) { const g = f + mix(-0.6, 0.6), q = off(p, g, mix(0.14, 0.36), mix(-0.1, 0.15)); B.beam(G, 'leafFresh', p, q, 0.02); broad(['shrub', 'leafVine', 'leafVine', 'leafFresh'][Math.floor(r() * 4)], q, g, mix(0.15, 0.7), mix(0.24, 0.36) * (1.1 - t * 0.3)); }
      if (r() < 0.35) bloom('lemon', off(p, f, 0.4, 0.06), [Math.cos(f), Math.sin(f), 0.4], 0.12, 5);
      if (t > 0.18 && t < 0.92 && r() < 0.42) { const h = mix(0.32, 0.48); hung('cucumber', new THREE.CapsuleGeometry(0.075, h, 3, 8), p[0] + mix(-0.12, 0.12), LINE - mix(0.4, 0.5), p[2] - 0.3); }
    }),
    beans: (a, b) => climb(a, b, 0.42, 14, (p, f, t) => {
      for (let i = 0; i < 3; i++) { const g = f + mix(-0.8, 0.8), q = off(p, g, mix(0.1, 0.32), mix(-0.12, 0.12)), mat = ['leafVine', 'leafFresh', 'shrub'][Math.floor(r() * 3)]; B.beam(G, 'leafFresh', p, q, 0.015); for (const e of [-1.25, 0, 1.25]) { const w = g + e, len = mix(0.25, 0.33); leaf(mat, q, [Math.cos(w), Math.sin(w), mix(-0.9, -0.2)], len, len * 0.85); } }
      if (t > 0.6 && r() < 0.25) bloom('bloomWhite', off(p, f, 0.34, 0.06), [Math.cos(f), Math.sin(f), 0.3], 0.07, 5);
      if (t > 0.2 && r() < 0.42) for (let i = 0; i < 3; i++) { const h = mix(0.4, 0.58); hung('pod', new THREE.CylinderGeometry(0.024, 0.014, h, 5, 1, true), p[0] + (i - 1) * 0.07 + mix(-0.03, 0.03), LINE - mix(0.34, 0.44), p[2] - h * 0.5); }
    }),
  };

  const crops = {
    lettuce(x, y, k, mat) { for (let i = 0; i < 26; i++) { const o = i / 25; blade(mat, x, y, i * 2.4, (0.16 + o * 0.42) * k, (0.72 - o * 0.3) * k, 0.12 * o, 0.42 * k, 0.65, 4); } },
    carrot(x, y, k) { ball('orange', x, y, SOIL + 0.02, 0.07, 0.07); for (let i = 0; i < 11; i++) { const a = i * 2.4, o = mix(0.12, 0.42) * k, h = mix(0.7, 1.05) * k, tip = [x + Math.cos(a) * o, y + Math.sin(a) * o, SOIL + h]; B.beam(G, 'leafFresh', [x, y, SOIL + 0.05], tip, 0.018); for (let j = 0; j < 7; j++) { const t = 0.45 + j * 0.09, w = j * 2.4; leaf('leafFresh', [x + Math.cos(a) * o * t, y + Math.sin(a) * o * t, SOIL + h * t], [Math.cos(w), Math.sin(w), 0.8], 0.17, 0.05); } } },
    pepper(x, y, k, mat) { B.beam(G, 'shrub', [x, y, SOIL], [x, y, SOIL + 1.1 * k], 0.06); const mid = SOIL + 1.15 * k; for (let i = 0; i < 130; i++) { const d = around(-0.7), q = mix(0.35, 0.95), p = [x + d[0] * 0.62 * k * q, y + d[1] * 0.62 * k * q, mid + d[2] * 0.7 * k * q]; leaf(i % 3 ? 'leafVine' : 'shrub', p, [d[0], d[1], mix(-0.7, 0.2)], mix(0.26, 0.38), 0.18); } for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.75, z = mid + mix(-0.5, 0.15) * k, g = new THREE.SphereGeometry(1, 10, 8), v = g.attributes.position; for (let n = 0; n < v.count; n++) { const t = Math.atan2(v.getZ(n), v.getX(n)), h = v.getY(n), q = (1 + 0.09 * Math.cos(t * 4)) * (0.86 + 0.14 * h); v.setX(n, v.getX(n) * q); v.setZ(n, v.getZ(n) * q); } g.computeVertexNormals(); const px = x + Math.cos(a) * 0.62 * k, py = y + Math.sin(a) * 0.62 * k; B.place(G, i % 3 === 2 ? 'pod' : mat, g.scale(0.125, 0.16, 0.125), px, py, z, false); B.beam(G, 'leafFresh', [px, py, z + 0.13], [px - Math.cos(a) * 0.06, py - Math.sin(a) * 0.06, z + 0.25], 0.03); } },
    zucchini(x, y, k) { for (let i = 0; i < 17; i++) { const a = i * 2.4, o = (0.35 + (i / 16) * 0.65) * k, h = (1.45 - (i / 16) * 0.75) * k, p = [x + Math.cos(a) * o, y + Math.sin(a) * o * 0.9, SOIL + h]; B.beam(G, 'leafFresh', [x, y, SOIL + 0.1], p, 0.05); broad(i % 3 ? 'leafVine' : 'shrub', p, a, 1.25, mix(0.4, 0.52) * k); } for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * 0.8, c = Math.cos(a), s = Math.sin(a), len = mix(0.45, 0.65); B.place(G, 'cucumber', new THREE.CapsuleGeometry(0.09, len, 4, 10).rotateZ(Math.PI / 2).rotateY(-a), x + c * 0.65 * k, y + s * 0.65 * k, SOIL + 0.13, false); const q = 0.7 * k; bloom('lemon', [x + Math.cos(a + 0.4) * q, y + Math.sin(a + 0.4) * q, SOIL + 0.6], [c, s, 0.9], 0.2, 5); } },
    basil(x, y, k) { for (let i = 0; i < 9; i++) { const a = i * 2.4, o = Math.sqrt(i / 9) * 0.32 * k, h = (1.05 - o * 0.8) * k; B.beam(G, 'leafFresh', [x, y, SOIL], [x + Math.cos(a) * o, y + Math.sin(a) * o, SOIL + h], 0.025); for (let j = 0; j < 14; j++) { const w = j * 1.571 + a + (j >> 2) * 0.785, z = h * (0.35 + (j / 13) * 0.65); leaf(j > 9 ? 'leafFresh' : 'leafVine', [x + (Math.cos(a) * o * z) / h, y + (Math.sin(a) * o * z) / h, SOIL + z], [Math.cos(w), Math.sin(w), 0.45], mix(0.18, 0.27), 0.16); } } },
  };
  const row = (kinds, a, b, y, step) => { const n = Math.max(1, Math.round((b - a) / step)); for (let i = 0; i < n; i++) { const [kind, mat] = kinds[i % kinds.length].split(' '); crops[kind](a + ((i + 0.5) * (b - a)) / n + mix(-0.05, 0.05), y + mix(-0.05, 0.05), mix(0.93, 1.06), mat); } };
  if (!NEAR) {
    // Three trellises along the wall, picked from stepping stones with lettuce and basil between them, then low crops in reach of the pavers.
    const a = START + EDGE + 0.2, b = END - EDGE - 0.2, w = (b - a - 0.7) / 3; ['cucumbers', 'beans', 'peas'].forEach((kind, i) => { const p = a + i * (w + 0.35); trellis(p, p + w); climbers[kind](p + 0.1, p + w - 0.1); });
    const n = 6, apart = (b - a) / n; for (let i = 0; i < n; i++) {
      const x = a + (i + 0.5) * apart, y = -2.4 + mix(-0.08, 0.08), t0 = r() * 6; slab(B, 'stone', new THREE.Shape(Array.from({ length: 9 }, (_, j) => { const t = t0 + (j * Math.PI * 2) / 9, q = mix(0.56, 0.68); return new THREE.Vector2(x + Math.cos(t) * q, y + Math.sin(t) * q); })), SOIL - 0.1, SOIL + 0.07);
      if (i) crops[i % 2 ? 'lettuce' : 'basil'](x - apart / 2, y, 0.85, i % 4 === 1 ? 'leafFresh' : 'burgundy');
    }
    const mid = a + (b - a) * 0.62; row(['pepper apple', 'zucchini', 'pepper lemon', 'zucchini'], a, mid, -4.15, 1.45); for (const y of [-3.55, -4.1, -4.65]) row(['carrot'], mid + 0.2, b, y, 0.42);
    row(['lettuce burgundy', 'lettuce leafFresh', 'basil', 'lettuce leafFresh'], a + 0.5, b - 0.5, -5.5, 1); return;
  }
  // Climbers on a trellis along the wall in each bed, with low crops in front that can be picked from the pavers around them.
  const near = [wall + 0.3, NEAR - EDGE - 0.15], far = [START + EDGE + 0.15, END - EDGE - 0.2], mid = (near[0] + near[1]) / 2;
  trellis(...near); climbers.cucumbers(near[0] + 0.1, mid - 0.1); climbers.beans(mid + 0.1, near[1] - 0.1); trellis(...far); climbers.peas(far[0] + 0.1, far[1] - 0.1);
  row(['pepper apple', 'zucchini', 'pepper lemon'], ...near, -2.45, 1.35); row(['lettuce burgundy', 'lettuce leafFresh', 'basil', 'lettuce leafFresh'], ...near, -3.75, 1);
  row(['carrot'], ...far, -2.05, 0.42); row(['carrot'], ...far, -2.6, 0.42); row(['basil', 'lettuce leafFresh', 'lettuce burgundy'], ...far, -3.7, 0.95);
}
