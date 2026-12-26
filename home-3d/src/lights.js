import * as THREE from 'three';
import { BRICK } from './plan.js';

// Wall lantern on a surface at depth y, facing the front, or the rear with `out` -1.
export function lantern(B, group, x, y, z, out = 1) {
  const box = (m, x1, x2, p, q, z1, z2) => B.box(group, m, x1, x2, y + Math.min(out * p, out * q), y + Math.max(out * p, out * q), z + z1, z + z2), bx = (m, w, ...r) => box(m, x - w, x + w, ...r);
  bx('metal', 0.14, 0, 0.05, -0.3, 0.5); bx('metal', 0.04, 0.05, 0.32, 0.58, 0.64); bx('metal', 0.04, 0.0, 0.08, 0.4, 0.62);
  bx('lamp', 0.15, 0.12, 0.42, -0.42, 0.34);
  bx('metal', 0.21, 0.06, 0.48, -0.5, -0.42); bx('metal', 0.22, 0.05, 0.49, 0.34, 0.42); bx('metal', 0.13, 0.14, 0.4, 0.42, 0.52); bx('metal', 0.05, 0.22, 0.32, 0.52, 0.6);
  for (const s of [-1, 1]) for (const p of [0.09, 0.41]) box('metal', x + s * 0.17 - 0.025, x + s * 0.17 + 0.025, p, p + 0.05, -0.42, 0.34);
}

// Floodlight wired to a round box on the wall, with two heads on swivels. `turn` faces it away from the wall, and the heads point `aside` to each side and `down`, in degrees.
const FACE = { E: Math.PI, N: -Math.PI / 2, S: Math.PI / 2 }, rad = THREE.MathUtils.degToRad;
const turned = (points, n = 28) => new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), n).rotateX(Math.PI / 2); // around the way it points
const HEAD = [[0.001, -0.06], [0.07, -0.06], [0.085, -0.03], [0.1, 0.05], [0.17, 0.2], [0.2, 0.26]];
function floodlight(B, group, [x, y, z], side, aside, down) {
  const put = (m, g, smooth = true) => B.place(group, m, g.rotateY(FACE[side]), x, y, z, smooth);
  put('metal', turned([[0.21, 0], [0.21, 0.06], [0.18, 0.09], [0.001, 0.095]]));
  for (const e of [-1, 1]) {
    const pivot = new THREE.Vector3(e * 0.2, -0.05, 0.25), head = (m, g, smooth) => put(m, g.rotateX(rad(down)).rotateY(e * rad(aside)).translate(...pivot), smooth);
    put('metal', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[e * 0.06, 0, 0.07], [e * 0.1, 0, 0.17], [e * 0.15, -0.02, 0.22]].map((p) => new THREE.Vector3(...p)).concat(pivot)), 10, 0.035, 10)); put('metal', new THREE.SphereGeometry(0.07, 14, 10).translate(...pivot));
    head('metal', turned(HEAD)); for (const k of [0.09, 0.13, 0.17]) head('metal', turned([[k + 0.02, k], [k + 0.055, k], [k + 0.055, k + 0.018], [k + 0.02, k + 0.018]]), false); // cooling fins
    head('metal', turned([[0.19, 0.26], [0.215, 0.26], [0.215, 0.32], [0.19, 0.32], [0.19, 0.26]]), false); head('lamp', turned([[0.192, 0.295], [0.1, 0.305], [0.001, 0.308]]));
  }
}

// By the patio door, and floodlights at the rear, on the left side under the stair window, between its two cameras, and over the garage's side door.
export function rearLights(B, P) {
  const [family, door] = P.ext1[1].ops, dining = P.ext1[3], sideDoor = P.ext1[6].ops.find((o) => o.kind === 'slabDoor');
  B.section('porch light', [family, door], () => lantern(B, 'f1', (family.b + door.a) / 2, -0.01, 6.05, -1));
  // Beside the dining room's window, at the end by the patio. There is too little wall above it.
  B.section('floodlights', [dining, sideDoor], () => {
    floodlight(B, 'f1', [(dining.a - BRICK + dining.ops[0].a) / 2, dining.f - BRICK, 8], 'E', 42, 32);
    floodlight(B, 'f1', [0, 27.65, 6.4], 'N', 55, 40); floodlight(B, 'f1', [56, (sideDoor.a + sideDoor.b) / 2, 8], 'S', 55, 40);
  });
}
