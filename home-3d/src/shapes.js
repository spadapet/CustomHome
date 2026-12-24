import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Furniture shapes shared by the rooms. Everything goes in group `G`.
export function shapes(B, G) {
  const box = (m, x1, x2, y1, y2, z1, z2) => B.box(G, m, x1, x2, y1, y2, z1, z2);
  const round = (m, x1, x2, y1, y2, z1, z2, r = 0.03) => B.place(G, m, new RoundedBoxGeometry(x2 - x1, z2 - z1, y2 - y1, 3, r), (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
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
  return { box, round, lathe, rod, ball, plant, glow };
}

// Block with rounded edges and a stuffed look. `crown` is how far the middle of each large face bulges, w x h x d along x, z and y.
export function cushion(w, h, d, r = 0.1, crown = 0.05) {
  const g = new THREE.BoxGeometry(2, 2, 2, 12, 6, 12), p = g.attributes.position, half = [w / 2, h / 2, d / 2], v = new THREE.Vector3(), q = new THREE.Vector3();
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
export function pillow(size, thick) {
  const g = new THREE.SphereGeometry(1, 24, 16), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = Math.hypot(y, z) < 1e-6 ? 0 : Math.hypot(y, z) / Math.max(Math.abs(y), Math.abs(z)), e = Math.hypot(y, z) ** 6;
    const s = 1 + (k - 1) * 0.86 * e || 1; // round in the middle, square at the edge
    p.setXYZ(i, (x * thick) / 2, (y * s * size) / 2, (z * s * size) / 2);
  }
  return g;
}
