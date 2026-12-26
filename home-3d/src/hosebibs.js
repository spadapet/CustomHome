import * as THREE from 'three';
import { GRADE, HEARTH } from './plan.js';
import { diningWall } from './airconditioners.js';

// Frost-free hose bibs, 19 inches above the ground. That is level with the first floor's joists, and there is basement behind each, so the pipes stay inside.
const Z = GRADE + 1.6;
// `out` is the way each faces: beside the garage for the front, past the chimney for the left side and the patio, and beside the dining room for the vegetables and the back.
export const hoseBibs = (P) => [
  { id: 'front', at: [32.92, 48.95, Z], out: 1 },
  { id: 'left', at: [0, HEARTH + 3.8, Z], out: -1 },
  { id: 'garden', at: [diningWall(P), P.dz - 4.35, Z], out: 1 },
];

export function drawHoseBibs(B, P) {
  B.section('hose bibs', [P.d, P.dz], () => {
    for (const { at, out } of hoseBibs(P)) {
      const put = (m, g) => B.place('f1', m, g.rotateY((out * Math.PI) / 2), ...at, true), turned = (points, n = 20) => new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), n); // drawn facing +z
      put('brass', new THREE.CylinderGeometry(0.115, 0.115, 0.02, 24).rotateX(Math.PI / 2).translate(0, 0, 0.01));
      put('brass', turned([[0.045, 0], [0.045, 0.2], [0.062, 0.21], [0.062, 0.29], [0.035, 0.31], [0.001, 0.31]]).rotateX(Math.PI / 2));
      // Spout, bent down and out, with the vacuum breaker and the hose thread at its end.
      put('brass', turned([[0.001, 0], [0.047, 0], [0.047, 0.055], [0.06, 0.06], [0.06, 0.125], [0.042, 0.13], [0.042, 0.23], [0.001, 0.23]]).rotateX(0.5).translate(0, -0.21, 0.13));
      // Round handle on its stem.
      put('metal', new THREE.CylinderGeometry(0.016, 0.016, 0.08, 10).rotateX(Math.PI / 2).translate(0, 0, 0.34)); put('rust', new THREE.TorusGeometry(0.095, 0.018, 8, 28).translate(0, 0, 0.385));
      for (let i = 0; i < 2; i++) put('rust', new THREE.BoxGeometry(0.19, 0.03, 0.016).rotateZ((i * Math.PI) / 2).translate(0, 0, 0.385)); put('rust', new THREE.CylinderGeometry(0.03, 0.03, 0.036, 14).rotateX(Math.PI / 2).translate(0, 0, 0.389));
    }
  });
}