import * as THREE from 'three';
import { CX, CY } from './builder.js';
import { BRICK, GRADE, PATIO } from './plan.js';
import { PAVED } from './fence.js';
import { dice } from './shapes.js';

// Behind the house: a flower bed in the corner beside the dining room, and pavers that carry the side walk around it to the back porch steps.
const G = 'base', END = 54.6, FRONT = -4.75, OUTER = -10.5, CORNER = 1.5, EDGE = 0.42, SOIL = GRADE + 0.24; // the bed stops short of the downspout at the corner of the house
const place = (P) => ({ wall: 31.67 + BRICK - P.d, face: -4.67 - BRICK + P.dz, steps: PATIO.x - P.d + 0.34 + 2.4 }); // side and back of the dining room, and the foot of the porch steps
export const garden = (P) => ({ long: END - place(P).wall, deep: -FRONT, path: FRONT - OUTER, beside: place(P).face - OUTER });

const slab = (B, mat, shape, z1, z2) => { const g = new THREE.ExtrudeGeometry(shape, { depth: z2 - z1, bevelEnabled: false, curveSegments: 16 }); g.rotateX(Math.PI / 2); g.translate(-CX, z2, -CY); B.add(G, mat, g); };

export function gardenPath(B, P) {
  const { wall, face, steps } = place(P), s = new THREE.Shape(), r = -OUTER - 0.5;
  s.moveTo(END, 0); s.lineTo(PAVED, 0); s.lineTo(PAVED, -0.5); s.absarc(PAVED - r, -0.5, r, 0, -Math.PI / 2, true); s.lineTo(steps, OUTER); s.lineTo(steps, face);
  s.lineTo(wall, face); s.lineTo(wall, FRONT); s.lineTo(END - CORNER, FRONT); s.absarc(END - CORNER, FRONT + CORNER, CORNER, -Math.PI / 2, 0, false);
  slab(B, 'walk', s, GRADE - 0.3, GRADE + 0.07);
}

export function gardenBed(B, P) {
  const { wall } = place(P), r = dice(41), put = (mat, pts) => B.tris(G, mat, pts), mix = (a, b) => a + (b - a) * r();
  // Soil, then a curb of limestone blocks.
  const inside = (e) => { const s = new THREE.Shape(); s.moveTo(wall, 0); s.lineTo(END - e, 0); s.lineTo(END - e, FRONT + CORNER); s.absarc(END - CORNER, FRONT + CORNER, CORNER - e, 0, -Math.PI / 2, true); s.lineTo(wall, FRONT + e); return s; };
  slab(B, 'mulch', inside(0.04), GRADE - 0.2, SOIL);
  const block = (pts) => slab(B, 'stone', new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), GRADE - 0.2, GRADE + 0.4), gap = 0.02;
  const row = (a, b, at) => { const n = Math.round((b - a) / 1.45), w = (b - a) / n; for (let i = 0; i < n; i++) block(at(a + i * w + gap, a + (i + 1) * w - gap)); };
  row(wall, END - CORNER, (a, b) => [[a, FRONT], [b, FRONT], [b, FRONT + EDGE], [a, FRONT + EDGE]]); row(FRONT + CORNER, 0, (a, b) => [[END - EDGE, a], [END, a], [END, b], [END - EDGE, b]]);
  for (let i = 0; i < 2; i++) { const a = (k) => -Math.PI / 2 + ((i + 0.015 + k * 0.97) * Math.PI) / 4, at = (k, q) => [END - CORNER + Math.cos(a(k)) * q, FRONT + CORNER + Math.sin(a(k)) * q], t = [0, 0.25, 0.5, 0.75, 1]; block([...t.map((k) => at(k, CORNER)), ...t.reverse().map((k) => at(k, CORNER - EDGE))]); }
  for (let i = 0; i < 420; i++) { const x = mix(wall + 0.15, END - 0.65), y = mix(-4.15, -0.1), a = r() * 6.283, l = mix(0.05, 0.13), c = Math.cos(a) * l, s = Math.sin(a) * l, z = SOIL + 0.012 + r() * 0.03; put(r() < 0.5 ? 'mulch' : 'bark', [[x - c, y - s, z], [x + s * 0.3, y - c * 0.3, z + 0.02], [x + c, y + s, z]]); }

  // A flat pointed leaf from `p` along `d`, turned about its length by chance.
  const leaf = (mat, [x, y, z], [a, b, c], len, w) => { const n = Math.hypot(a, b, c), t = r() * 6.283, u = [a / n, b / n, c / n], k = Math.hypot(u[0], u[1]) || 1, p = [-u[1] / k, u[0] / k, 0], q = [-u[2] * p[1], u[2] * p[0], k], s = p.map((v, i) => (v * Math.cos(t) + q[i] * Math.sin(t)) * w * 0.5), m = [x + u[0] * len * 0.45, y + u[1] * len * 0.45, z + u[2] * len * 0.45], o = [x, y, z], e = [x + u[0] * len, y + u[1] * len, z + u[2] * len], l = m.map((v, i) => v + s[i]), g = m.map((v, i) => v - s[i]); put(mat, [o, g, e, o, e, l]); };
  // A long leaf that rises `h`, reaches `out` and bends over by `drop`.
  const blade = (mat, x, y, a, out, h, drop, w, wide = 0.15, n = 4) => { const c = Math.cos(a), s = Math.sin(a), at = (t, e) => { const k = w * 0.5 * e * (t < wide ? 0.4 + (0.6 * t) / wide : ((1 - t) / (1 - wide)) ** 0.7), d = out * t; return [x + c * d - s * k, y + s * d + c * k, SOIL + h * (2 * t - t * t) - drop * t * t * t]; }; for (let i = 0; i < n; i++) { const t = i / n, v = (i + 1) / n; put(mat, i < n - 1 ? [at(t, -1), at(v, -1), at(v, 1), at(t, -1), at(v, 1), at(t, 1)] : [at(t, -1), at(1, 0), at(t, 1)]); } };
  const around = (lo = -0.15) => { const z = mix(lo, 1), a = r() * 6.283, k = Math.sqrt(1 - Math.min(1, z * z)); return [Math.cos(a) * k, Math.sin(a) * k, z]; };
  const ball = (mat, x, y, z, R, h, detail = 1) => B.place(G, mat, new THREE.IcosahedronGeometry(1, detail).scale(R, h, R), x, y, z, false);
  // A round bush: dark inside, covered with leaves. Returns a point on it in the direction `d`.
  const bush = (x, y, R, h, n, mats, size) => { const mid = SOIL + h * 0.45, on = ([a, b, c], k = 1) => [x + a * R * k, y + b * R * k, mid + c * h * 0.55 * k]; ball('leafDeep', x, y, mid, R * 0.86, h * 0.49); for (let i = 0; i < n; i++) { const d = around(-0.8); leaf(mats[i % mats.length], on(d, 0.84), [d[0] + mix(-0.6, 0.6), d[1] + mix(-0.6, 0.6), d[2] + mix(-0.4, 0.8)], size * mix(0.8, 1.3), size * 0.62); } return on; };
  // An open flower facing `d`.
  const bloom = (mat, [x, y, z], [a, b, c], R, n, eye) => { const k = Math.hypot(a, b, c), u = [a / k, b / k, c / k], f = Math.hypot(u[0], u[2]) || 1, p = [u[2] / f, 0, -u[0] / f], q = [u[1] * p[2], u[2] * p[0] - u[0] * p[2], -u[1] * p[0]], at = (t, l, up) => [x, y, z].map((v, i) => v + (p[i] * Math.cos(t) + q[i] * Math.sin(t)) * l + u[i] * up); for (let i = 0; i < n; i++) { const t = (i * 6.283) / n, w = 2.7 / n; put(mat, [[x, y, z], at(t - w, R * 0.62, 0.01), at(t, R, -0.01), [x, y, z], at(t, R, -0.01), at(t + w, R * 0.62, 0.01)]); } if (eye) ball(eye, x + u[0] * 0.02, y + u[1] * 0.02, z + u[2] * 0.02, R * 0.3, R * 0.25, 0); };

  const plants = {
    hydrangea(x, y, k, mat) { const on = bush(x, y, 1.2 * k, 2.7 * k, 210, ['shrub', 'leafDeep', 'leafFresh'], 0.36); for (let i = 0; i < 13; i++) { const t = i * 2.4, z = 0.98 - (i / 12) * 0.95, w = Math.sqrt(1 - z * z), [a, b, c] = on([Math.cos(t) * w, Math.sin(t) * w, z], 1.04), R = mix(0.25, 0.33); ball(mat, a, b, c, R * 0.8, R * 0.66, 0); for (let j = 0; j < 34; j++) { const d = around(-0.5); bloom(mat, [a + d[0] * R, b + d[1] * R, c + d[2] * R * 0.8], d, 0.095, 4); } } },
    rose(x, y, k, mat) { const on = bush(x, y, 0.95 * k, 2.5 * k, 190, ['leafDeep', 'shrub', 'leafFresh'], 0.24); for (let i = 0; i < 15; i++) { const t = i * 2.4 + 1, z = 0.96 - (i / 14) * 1.05, w = Math.sqrt(1 - z * z), d = [Math.cos(t) * w, Math.sin(t) * w, z], p = on(d, 1.06); ball(mat, ...p, 0.1, 0.1, 0); bloom(mat, p, [d[0], d[1], d[2] + 0.5], 0.21, 6); bloom(mat, [p[0] + d[0] * 0.05, p[1] + d[1] * 0.05, p[2] + 0.05], [d[0], d[1], d[2] + 0.5], 0.14, 5); } },
    grass(x, y, k) { for (let i = 0; i < 120; i++) { const h = mix(2, 3.3) * k; blade(i % 4 ? 'leafFresh' : 'leafSage', x + mix(-0.2, 0.2), y + mix(-0.2, 0.2), r() * 6.283, mix(0.4, 1.3) * k, h, h * mix(0.1, 0.6), 0.055); } for (let i = 0; i < 13; i++) { const a = i * 2.4, o = mix(0.25, 0.75) * k, h = mix(3.4, 4.1) * k, p = [x + Math.cos(a) * o, y + Math.sin(a) * o, SOIL + h]; B.beam(G, 'leafSage', [x, y, SOIL + 0.3], p, 0.022); for (let j = 0; j < 12; j++) leaf('plume', [p[0], p[1], p[2] - 0.3 + j * 0.05], [Math.cos(j * 2.4), Math.sin(j * 2.4), 2.2], 0.22, 0.06); } },
    lavender(x, y, k) { for (let i = 0; i < 60; i++) { const a = r() * 6.283; blade('leafSage', x + mix(-0.2, 0.2), y + mix(-0.2, 0.2), a, mix(0.2, 0.75) * k, mix(0.5, 1) * k, 0.1, 0.06, 0.4, 2); } for (let i = 0; i < 48; i++) { const a = i * 2.4, o = Math.sqrt((i + 0.5) / 48) * 0.85 * k, h = mix(1.35, 1.75) * k - o * 0.35, c = Math.cos(a) * o, s = Math.sin(a) * o, tip = [x + c, y + s, SOIL + h]; put('leafSage', [[x + c * 0.3 - s * 0.02, y + s * 0.3 + c * 0.02, SOIL + 0.3], [x + c * 0.3 + s * 0.02, y + s * 0.3 - c * 0.02, SOIL + 0.3], tip]); for (let j = 0; j < 9; j++) leaf('violet', [x + c * (1 + j * 0.012), y + s * (1 + j * 0.012), tip[2] - 0.08 + j * 0.045], [Math.cos(j * 2.4), Math.sin(j * 2.4), 1.1], 0.115, 0.08); } },
    cone(x, y, k) { for (let i = 0; i < 34; i++) blade(i % 2 ? 'shrub' : 'leafFresh', x + mix(-0.2, 0.2), y + mix(-0.2, 0.2), r() * 6.283, mix(0.3, 0.8) * k, mix(0.5, 1.2) * k, 0.25, 0.16, 0.4, 3); for (let i = 0; i < 14; i++) { const a = i * 2.4, o = Math.sqrt((i + 0.5) / 14) * 0.75 * k, p = [x + Math.cos(a) * o, y + Math.sin(a) * o, SOIL + mix(1.5, 2.2) * k]; B.beam(G, 'shrub', [x + Math.cos(a) * o * 0.4, y + Math.sin(a) * o * 0.4, SOIL], p, 0.03); bloom('bloomPink', p, [Math.cos(a) * 0.35, Math.sin(a) * 0.35, 1], 0.2, 10, 'bark'); } },
    daisy(x, y, k) { for (let i = 0; i < 60; i++) blade(i % 3 ? 'leafFresh' : 'shrub', x + mix(-0.25, 0.25), y + mix(-0.2, 0.2), r() * 6.283, mix(0.15, 0.55) * k, mix(0.35, 0.75) * k, 0.12, 0.07, 0.4, 2); for (let i = 0; i < 20; i++) { const a = i * 2.4, o = Math.sqrt((i + 0.5) / 20) * 0.62 * k, p = [x + Math.cos(a) * o, y + Math.sin(a) * o, SOIL + mix(0.75, 1.1) * k]; bloom('bloomWhite', p, [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 1], 0.135, 9, 'lemon'); } },
    hosta(x, y, k) { for (let i = 0; i < 30; i++) { const o = i / 29; blade(i % 3 ? 'shrub' : 'leafFresh', x, y, i * 2.4, mix(0.45, 0.6) * k + o * 0.35 * k, (1.15 - o * 0.6) * k, 0.3, 0.42 * k, 0.5, 5); } },
    box(x, y, k) { bush(x, y, 0.75 * k, 1.5 * k, 420, ['shrub', 'leafDeep', 'shrub', 'leafFresh'], 0.14); },
  };
  // Tall plants along the wall, below the windows; then the middle; then low ones along the curb. Each row repeats its list for as long as the bed is.
  const plant = (list, a, b, y, step) => { const n = Math.round((b - a) / step); for (let i = 0; i <= n; i++) { const [kind, mat] = list[i % list.length].split(' '); plants[kind](a + ((b - a) * i) / n + mix(-0.12, 0.12), y + mix(-0.1, 0.1), mix(0.93, 1.05), mat); } };
  plant(['hydrangea bloomBlue', 'grass', 'hydrangea bloomWhite', 'rose bloomPink'], wall + 1.5, END - 1.75, -1.45, 2.9);
  plant(['cone', 'lavender', 'lavender', 'daisy'], wall + 2.7, END - 2.6, -2.85, 1.9);
  plant(['daisy', 'hosta', 'lavender', 'lavender', 'hosta', 'daisy'], wall + 2.1, END - 3, -3.65, 1.55);
  plants.box(wall + 0.95, -3.45, 1); plants.box(END - 1.45, -3.3, 1);
}
