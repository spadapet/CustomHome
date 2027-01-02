import * as THREE from 'three';
import { roundedBox, lathed } from './builder.js';
import { GRADE } from './plan.js';

// On the left wall by the library. The electric one is between its window and the front corner. The gas one is low enough to go under the fixed part of the window, which keeps its vent 3 ft from the electric one and from the part that opens.
// The fiber box is in front of the gate, so that the internet company needs no key, and right outside the internet panel in the basement.
const FIBER = 41.2, ELECTRIC = 49.4, GAS = 45, EYE = 3.5; // the electric company wants the middle of its meter 3'-6" above the ground
const turned = (points, n = 32) => lathed(points, n).rotateX(Math.PI / 2); // around the way out from the wall

export function meters(B) {
  B.section('meters', [], () => {
    // Points are along the wall toward the street, up from the ground, and out from the wall.
    const at = (y) => { const put = (m, g, smooth = true) => B.place('f1', m, g.rotateY(-Math.PI / 2), 0, y, GRADE, smooth), box = (m, w, h, d, x, z, o, r = 0.02) => put(m, roundedBox(w, h, d, 2, r).translate(x, z, o)); return { put, box }; };
    const rod = (put, m, p, q, r, n = 16) => { const a = new THREE.Vector3(...p), d = new THREE.Vector3(...q).sub(a); put(m, new THREE.CylinderGeometry(r, r, d.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(...a.addScaledVector(d, 0.5))); };

    // Electric: a box fed from underground, with the round meter behind glass.
    const e = at(ELECTRIC);
    e.box('crock', 0.84, 1.26, 0.38, 0, 3.31, 0.19); e.box('crock', 0.78, 0.4, 0.02, 0, 2.93, 0.385, 0.008); rod(e.put, 'crock', [0, 0.02, 0.19], [0, 2.7, 0.19], 0.1); rod(e.put, 'crock', [0, 2.6, 0.19], [0, 2.7, 0.19], 0.13);
    const eye = (m, g, smooth) => e.put(m, g.translate(0, EYE, 0.38), smooth);
    eye('steel', turned([[0.3, 0], [0.3, 0.07], [0.27, 0.09], [0.25, 0.09]])); eye('rackGray', turned([[0.25, 0.05], [0.25, 0.16], [0.225, 0.17], [0.001, 0.17]])); eye('pearl', turned([[0.205, 0.17], [0.205, 0.2], [0.001, 0.2]]), false);
    e.box('screen', 0.24, 0.1, 0.02, 0, EYE + 0.05, 0.585, 0.006); e.box('dark', 0.2, 0.035, 0.01, 0, EYE - 0.08, 0.583, 0.003); eye('crystal', turned([[0.245, 0.09], [0.24, 0.27], [0.21, 0.31], [0.001, 0.32]]));

    // Fiber: a small gray box, with its conduit from the street underground. It goes into the wall behind the box, level with the first floor's joists.
    const f = at(FIBER); f.box('crock', 0.66, 0.84, 0.3, 0, 2.05, 0.15, 0.04); f.box('crock', 0.72, 0.9, 0.05, 0, 2.05, 0.29, 0.02); f.box('dark', 0.05, 0.1, 0.02, 0.26, 2.05, 0.318, 0.006); f.box('pearl', 0.3, 0.09, 0.006, -0.02, 2.24, 0.318, 0.002); rod(f.put, 'rackGray', [0, 0.02, 0.15], [0, 1.66, 0.15], 0.085); rod(f.put, 'crock', [0, 1.55, 0.15], [0, 1.66, 0.15], 0.11);

    // Gas: up out of the ground through a shut-off and a regulator, into the meter, then behind it into the wall, level with the first floor's joists.
    const g = at(GAS), O = 0.55, U = 0.75, P = 0.26, TOP = 2.8, pipe = (...pts) => { for (let i = 1; i < pts.length; i++) rod(g.put, 'rackGray', pts[i - 1], pts[i], 0.052); for (const p of pts.slice(1, -1)) g.put('rackGray', new THREE.SphereGeometry(0.075, 16, 12).translate(...p)); };
    pipe([U, 0.02, O], [U, TOP, O], [P, TOP, O], [P, 2.2, O]); pipe([-P, 2.2, O], [-P, 2.5, O], [-P, 2.5, 0.12], [-P, 1.6, 0.12], [-P, 1.6, 0]);
    g.box('crock', 0.84, 0.94, 0.56, 0, 1.7, O, 0.09); g.box('crock', 0.92, 0.05, 0.64, 0, 1.78, O); for (const x of [-P, P]) { rod(g.put, 'crock', [x, 2.12, O], [x, 2.24, O], 0.09); rod(g.put, 'steel', [x, 2.22, O], [x, 2.32, O], 0.095, 6); }
    g.box('pearl', 0.44, 0.24, 0.05, 0, 1.97, O + 0.28); for (let i = 0; i < 4; i++) g.put('dark', new THREE.TorusGeometry(0.033, 0.007, 4, 14).translate(-0.15 + i * 0.1, 1.99, O + 0.307)); g.box('dark', 0.26, 0.018, 0.01, 0, 1.91, O + 0.305, 0.003);
    rod(g.put, 'steel', [U, 0.72, O], [U, 0.94, O], 0.085, 6); g.box('steel', 0.05, 0.17, 0.05, U, 0.83, O + 0.1, 0.01); // the shut-off, open
    const cap = (m, pts) => g.put(m, turned(pts).translate(U, 2.2, O)); cap('crock', [[0.001, -0.14], [0.14, -0.12], [0.24, -0.02], [0.27, -0.02], [0.27, 0.03], [0.24, 0.03], [0.13, 0.13], [0.1, 0.14], [0.1, 0.27], [0.001, 0.28]]);
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * Math.PI) / 4; g.put('steel', new THREE.CylinderGeometry(0.018, 0.018, 0.08, 6).rotateX(Math.PI / 2).translate(U + Math.cos(a) * 0.25, 2.2 + Math.sin(a) * 0.25, O + 0.005)); }
    rod(g.put, 'crock', [U + 0.17, 2.1, O + 0.08], [U + 0.17, 1.86, O + 0.08], 0.035, 12); // its vent, pointing down
  });
}
