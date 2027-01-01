import * as THREE from 'three';
import { lathed } from './builder.js';
import { BRICK, GRADE } from './plan.js';
import { GATES } from './fence.js';
import { diningWall } from './airconditioners.js';

// Frost-free hose bibs, 19 inches above the ground. That is level with the first floor's joists, with basement behind the left and garden ones, so their pipes stay inside. The right one has the garage behind it.
const Z = GRADE + 1.6;
// `out` is the way each faces. The three are: on the garage's side, midway between the right gate's post and the front corner, for washing the cars; between the left gate and the gas meter, under the library's window; and beside the dining room for the vegetables, the patio and the back. Both gates open away from them.
export const hoseBibs = (P) => [
  { id: 'right', at: [56, (GATES[0].y + 0.17 + P.garage.face + BRICK) / 2, Z], out: 1 },
  { id: 'left', at: [0, 43, Z], out: -1 },
  { id: 'garden', at: [diningWall(P), P.dz - 4.45, Z], out: 1 },
];

export function drawHoseBibs(B, P) {
  B.section('hose bibs', [P.d, P.dz], () => {
    for (const { at, out } of hoseBibs(P)) {
      const put = (m, g, smooth = true) => B.place('f1', m, g.rotateY((out * Math.PI) / 2), ...at, smooth), turned = (points, n = 14) => lathed(points, n); // drawn facing +z
      put('brass', new THREE.CylinderGeometry(0.115, 0.115, 0.02, 18).rotateX(Math.PI / 2).translate(0, 0, 0.01));
      put('brass', turned([[0.045, 0], [0.045, 0.2], [0.062, 0.21], [0.062, 0.29], [0.035, 0.31], [0.001, 0.31]]).rotateX(Math.PI / 2));
      // Spout, bent down and out, with the vacuum breaker and the hose thread at its end.
      put('brass', turned([[0.001, 0], [0.047, 0], [0.047, 0.055], [0.06, 0.06], [0.06, 0.125], [0.042, 0.13], [0.042, 0.23], [0.001, 0.23]]).rotateX(-0.35).translate(0, -0.22, 0.31));
      // Round handle on its stem.
      put('metal', new THREE.CylinderGeometry(0.016, 0.016, 0.08, 10).rotateX(Math.PI / 2).translate(0, 0, 0.34)); put('rust', new THREE.TorusGeometry(0.095, 0.018, 5, 18).translate(0, 0, 0.385));
      for (let i = 0; i < 2; i++) put('rust', new THREE.BoxGeometry(0.19, 0.03, 0.016).rotateZ((i * Math.PI) / 2).translate(0, 0, 0.385)); put('rust', new THREE.CylinderGeometry(0.03, 0.03, 0.036, 14).rotateX(Math.PI / 2).translate(0, 0, 0.389));
    }
  });
}