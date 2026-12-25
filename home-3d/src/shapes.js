import * as THREE from 'three';
import { roundedBox } from './builder.js';

// Small repeatable random numbers, so nothing moves when the model rebuilds.
export const dice = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Furniture shapes shared by the rooms. Everything goes in group `G`.
export function shapes(B, G) {
  const box = (m, x1, x2, y1, y2, z1, z2) => B.box(G, m, x1, x2, y1, y2, z1, z2);
  const round = (m, x1, x2, y1, y2, z1, z2, r = 0.03) => B.place(G, m, roundedBox(x2 - x1, z2 - z1, y2 - y1, r > 0.01 ? 3 : 1, r), (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  const lathe = (m, x, y, z, pts) => B.place(G, m, new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 28), x, y, z);
  const rod = (m, x, y, z1, z2, r) => lathe(m, x, y, z1, [[0.001, 0], [r, 0], [r, z2 - z1], [0.001, z2 - z1]]);
  const ball = (m, x, y, z, r) => B.place(G, m, new THREE.SphereGeometry(r, 20, 14), x, y, z);
  const plant = (x, y, z, r, pot) => {
    lathe(pot, x, y, z, [[0.001, 0], [r * 0.72, 0], [r, r * 1.7], [r * 0.86, r * 1.7], [r * 0.8, r * 1.4], [0.001, r * 1.4]]);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, q = r * (0.25 + 0.09 * i), h = r * (3.6 - 0.2 * i), leaf = new THREE.SphereGeometry(r * 0.36, 8, 6); leaf.scale(1, 1.5, 0.5); leaf.rotateY(a);
      B.beam(G, 'herb', [x, y, z + r * 1.4], [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7, z + h], 0.012); B.place(G, 'herb', leaf, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7, z + h);
    }
  };
  // Soft pool of light on a surface. The two spans limit it to that surface, so it never spills over an opening.
  const glow = (axis, at, [u1, u2], [v1, v2], [cu, cv], ru, rv = ru, m = 'glow') => {
    const a = Math.max(u1, cu - ru), b = Math.min(u2, cu + ru), c = Math.max(v1, cv - rv), d = Math.min(v2, cv + rv);
    if (b <= a || d <= c) return;
    const at3 = { x: (u, v) => [at, u, v], y: (u, v) => [u, at, v], z: (u, v) => [u, v, at] }[axis];
    B.decal(G, m, [[a, c], [b, c], [b, d], [a, d]].map(([u, v]) => ({ p: at3(u, v), uv: [0.5 + (u - cu) / (2 * ru), 0.5 + (v - cv) / (2 * rv)] })));
  };
  // Stoneware vase with olive branches.
  const vase = (x, y, z, k, tall, n) => {
    lathe('crock', x, y, z, [[0.001, 0], [0.2, 0], [0.32, 0.22], [0.33, 0.42], [0.2, 0.72], [0.12, 0.82], [0.14, 0.92], [0.1, 0.9], [0.001, 0.7]].map(([r, h]) => [r * k, h * k]));
    const r = dice(3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + 0.4, q = tall * (0.12 + r() * 0.2), top = [x + Math.cos(a) * q * 0.8, y + Math.sin(a) * q, z + k * 0.85 + tall * (0.6 + r() * 0.4)], low = [x, y, z + k * 0.7];
      B.beam(G, 'walnut', low, top, 0.012);
      for (let j = 3; j < 11; j++) { const t = j / 10, s = j % 2 ? 1 : -1, leaf = new THREE.SphereGeometry(0.075, 6, 5); leaf.scale(0.35, 1, 0.2); leaf.rotateZ(s * 0.9); leaf.rotateY(a + j); B.place(G, 'olive', leaf, ...low.map((v, d) => v + (top[d] - v) * t + (d < 2 ? s * 0.035 : 0.03))); }
    }
  };
  // Round swivel chair. `turn` is the way it faces, clockwise from the right.
  const swivel = (x, y, z0, turn, accent) => {
    B.use({ kind: 'sit', at: [x + Math.cos(turn) * 0.1, y + Math.sin(turn) * 0.1], z: z0 + 1.42, floor: z0, face: [Math.cos(turn), Math.sin(turn)], feet: [1.5, 0], lean: -0.14 });
    const place = (m, g, z) => { g.rotateY(-turn); B.place(G, m, g, x, y, z0 + z); };
    const r = 1.32, t = 0.34, a = 0.95, s = new THREE.Shape(), e = 0.09; // the open side faces `turn`
    s.absarc(0, 0, r - e, a, 2 * Math.PI - a, false); s.absarc(0, 0, r - t + e, 2 * Math.PI - a, a, true);
    const shell = new THREE.ExtrudeGeometry(s, { depth: 1.72, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 4, curveSegments: 36 }); shell.rotateX(-Math.PI / 2);
    const p = shell.attributes.position; // higher at the back than at the arms
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 1) p.setY(i, p.getY(i) - 0.3 * (1 + p.getX(i) / r) + 0.12);
    place('boucle', shell, 0.42);
    lathe('boucle', x, y, z0 + 0.33, [[0.001, 0], [1.02, 0], [1.07, 0.06], [1.07, 0.6], [1.0, 0.66], [0.001, 0.66]]);
    const q = 0.98; lathe('boucle', x + Math.cos(turn) * 0.08, y + Math.sin(turn) * 0.08, z0 + 0.98, [[0.001, 0], [q - 0.1, 0], [q, 0.1], [q + 0.01, 0.24], [q - 0.07, 0.38], [q - 0.3, 0.45], [0.001, 0.48]]);
    rod('walnut', x, y, z0 + 0.05, z0 + 0.34, 0.85);
    const g = pillow(1.25, 0.42); g.rotateZ(0.28); g.translate(-0.52, 0, 0); place(accent, g, 1.95);
  };
  // Woven wood shade, raised to the top of its window. `m` is the plane it hangs in.
  const wovenShade = (axis, m, a, b, top) => {
    const z = top - 1.55;
    const g = (n, p, q, d1, d2, s, t, r) => (axis === 'y' ? round(n, m + d1, m + d2, p, q, s, t, r) : round(n, p, q, m + d1, m + d2, s, t, r));
    g('woven', a, b, -0.01, 0.02, z, top - 0.02, 0.004); g('woven', a, b, -0.02, 0.08, top - 0.5, top - 0.02, 0.01); for (const k of [0, 0.13]) g('woven', a, b, -0.03, 0.07 - k * 0.2, z - 0.02 + k, z + 0.11 + k, 0.03);
  };
  return { box, round, lathe, rod, ball, plant, glow, vase, swivel: (...a) => B.slim(() => swivel(...a)), wovenShade };
}

// Block with rounded edges and a stuffed look. `crown` is how far the middle of each large face bulges, w x h x d along x, z and y.
export function cushion(w, h, d, r = 0.1, crown = 0.05, n = 12) {
  const g = new THREE.BoxGeometry(2, 2, 2, n, n / 2, n), p = g.attributes.position, half = [w / 2, h / 2, d / 2], v = new THREE.Vector3(), q = new THREE.Vector3();
  r = Math.min(r, ...half);
  for (let i = 0; i < p.count; i++) {
    const t = [p.getX(i), p.getY(i), p.getZ(i)].map((c) => Math.sign(c) * (1 - (1 - Math.abs(c)) ** 1.7)); // more points near the edges, for the rounding
    v.set(...t.map((c, k) => c * half[k])); q.set(...v.toArray().map((c, k) => THREE.MathUtils.clamp(c, r - half[k], half[k] - r)));
    if (v.distanceTo(q) > 1e-6) v.sub(q).setLength(r).add(q);
    const bulge = (a, b) => crown * (1 - t[a] ** 2) * (1 - t[b] ** 2), thin = half.indexOf(Math.min(...half)), [a, b] = [0, 1, 2].filter((k) => k !== thin);
    v.setComponent(thin, v.getComponent(thin) + t[thin] * bulge(a, b)); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

// Throw pillow: full in the middle and pinched at the seams, standing upright and facing x.
export function pillow(size, thick, n = 24) {
  const g = new THREE.SphereGeometry(1, n, Math.round(n * 0.67)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = Math.hypot(y, z) < 1e-6 ? 0 : Math.hypot(y, z) / Math.max(Math.abs(y), Math.abs(z)), e = Math.hypot(y, z) ** 6;
    const s = 1 + (k - 1) * 0.86 * e || 1; // round in the middle, square at the edge
    p.setXYZ(i, (x * thick) / 2, (y * s * size) / 2, (z * s * size) / 2);
  }
  return g;
}
