import * as THREE from 'three';
import { GRADE, HEARTH } from './plan.js';
import { diningWall } from './airconditioners.js';

// Frost-free hose bibs, 19 inches above the ground. That is level with the first floor's joists, with basement behind the left and garden ones, so their pipes stay inside. The right one has the garage behind it.
const Z = GRADE + 1.6;
// `out` is the way each faces, and `rack` is how far along the wall its hose hangs. The garden's hangs above it, because there is an air conditioner beside it. The three are: between the garage's side door and the gate for the front and right side, where the fence hides it from the street and the open gate clears it; past the chimney for the left side and the patio; and beside the dining room for the vegetables and the back.
export const hoseBibs = (P) => [
  { id: 'right', at: [56, 24.9, Z], out: 1, rack: 1.35 },
  { id: 'left', at: [0, HEARTH + 3.8, Z], out: -1, rack: 1.35 },
  { id: 'garden', at: [diningWall(P), P.dz - 4.35, Z], out: 1, rack: 0.05 },
];

// A hose hung in loops on a metal rack, and joined to its hose bib. Measured from the hose bib: along the wall, up, and out. `x` is the middle of the rack, and `s` the side it is on.
const RACK = 2, HOSE = 0.038, FROM = 0.16, LANES = 5, TURNS = 10; // top of the rack; half the hose's thickness; nearest loop to the wall, and loops side by side and in all
function hose(put, x) {
  const s = Math.sign(x), v = (...p) => new THREE.Vector3(...p), curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => v(...p)));
  // From the front loop back to the wall, and then forward again on top of those.
  const loop = (turn) => {
    const a = Math.PI * (1 - 2 * turn), back = Math.abs(turn - LANES), over = Math.min(1, Math.max(0, turn - LANES + 0.5)) * HOSE * 1.8, wide = 0.52 + 0.035 * Math.sin(turn * 1.7 + 1) + over, long = 1.32 + 0.07 * Math.sin(turn * 2.3) + over * 1.6;
    return [x + s * wide * Math.sin(a), RACK + HOSE + over - (long * (1 - Math.cos(a))) / 2, FROM + back * HOSE * 2.1];
  };
  const coil = Array.from({ length: TURNS * 20 + 11 }, (_, i) => loop(i / 20)), [bx, by, bz] = coil[0], near = Math.abs(x) < 0.5;
  const lead = near ? [[0, -0.33, 0.35], [-s * 0.02, -0.46, 0.4], [-s * 0.2, -0.56, 0.5], [-s * 0.4, -0.36, 0.58], [-s * 0.42, 0.1, 0.6], [bx - s * 0.3, by - 0.12, bz + 0.02]] : [[0, -0.33, 0.35], [s * 0.03, -0.6, 0.4], [s * 0.25, -0.88, 0.47], [s * 0.6, -0.68, 0.55], [bx - s * 0.36, by - 0.32, bz + 0.02]];
  const [ex, ey, ez] = coil.at(-1), end = [ex - s * 0.4, ey - 0.34, ez + 0.02], tip = [ex - s * 0.44, ey - 0.75, ez + 0.03];
  put('canGreen', new THREE.TubeGeometry(curve([...lead, ...coil, [ex - s * 0.2, ey - 0.07, ez], end, tip]), TURNS * 26 + 60, HOSE, 8));
  const along = (g, [px, py, pz]) => g.translate(px, py, pz), turned = (points) => new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), 18);
  put('brass', along(turned([[0.001, 0], [0.04, 0], [0.056, 0.02], [0.056, 0.11], [0.001, 0.11]]).rotateX(-0.35), [0, -0.335, 0.352])); // where it screws on
  put('brass', along(turned([[0.001, -0.1], [0.052, -0.1], [0.052, 0], [0.04, 0.03], [0.001, 0.03]]), tip)); put('matteBlack', along(turned([[0.001, -0.42], [0.036, -0.42], [0.04, -0.36], [0.034, -0.3], [0.05, -0.26], [0.05, -0.12], [0.044, -0.1], [0.001, -0.1]]), tip)); // nozzle
  // The rack: a curved shelf with a lip in front, on a plate on the wall.
  const arch = (r, t, half, deep, z) => { const c = new THREE.Shape(); c.absarc(0, 0, r, Math.PI / 2 - half, Math.PI / 2 + half, false); c.absarc(0, 0, r - t, Math.PI / 2 + half, Math.PI / 2 - half, true); put('metal', new THREE.ExtrudeGeometry(c, { depth: deep, bevelEnabled: false, curveSegments: 20 }).translate(x, RACK - R, z), false); }, R = 0.4, OUT = FROM + LANES * HOSE * 2.1 + 0.1;
  arch(R, 0.02, 0.85, OUT, 0); arch(R + 0.1, 0.12, 0.85, 0.02, OUT); arch(R + 0.12, 0.26, 0.85, 0.025, 0);
  for (const e of [-1, 1]) put('steel', new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10).rotateX(Math.PI / 2).translate(x + e * 0.2, RACK + 0.06, 0.03));
}

export function drawHoseBibs(B, P) {
  B.section('hose bibs', [P.d, P.dz], () => {
    for (const { at, out, rack } of hoseBibs(P)) {
      const put = (m, g, smooth = true) => B.place('f1', m, g.rotateY((out * Math.PI) / 2), ...at, smooth), turned = (points, n = 20) => new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), n); // drawn facing +z
      put('brass', new THREE.CylinderGeometry(0.115, 0.115, 0.02, 24).rotateX(Math.PI / 2).translate(0, 0, 0.01));
      put('brass', turned([[0.045, 0], [0.045, 0.2], [0.062, 0.21], [0.062, 0.29], [0.035, 0.31], [0.001, 0.31]]).rotateX(Math.PI / 2));
      // Spout, bent down and out, with the vacuum breaker and the hose thread at its end.
      put('brass', turned([[0.001, 0], [0.047, 0], [0.047, 0.055], [0.06, 0.06], [0.06, 0.125], [0.042, 0.13], [0.042, 0.23], [0.001, 0.23]]).rotateX(-0.35).translate(0, -0.22, 0.31));
      hose(put, -out * rack);
      // Round handle on its stem.
      put('metal', new THREE.CylinderGeometry(0.016, 0.016, 0.08, 10).rotateX(Math.PI / 2).translate(0, 0, 0.34)); put('rust', new THREE.TorusGeometry(0.095, 0.018, 8, 28).translate(0, 0, 0.385));
      for (let i = 0; i < 2; i++) put('rust', new THREE.BoxGeometry(0.19, 0.03, 0.016).rotateZ((i * Math.PI) / 2).translate(0, 0, 0.385)); put('rust', new THREE.CylinderGeometry(0.03, 0.03, 0.036, 14).rotateX(Math.PI / 2).translate(0, 0, 0.389));
    }
  });
}