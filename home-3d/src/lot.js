import * as THREE from 'three';
import { CX, CY } from './builder.js';
import { DRIVE, GRADE, LOT, STREET } from './plan.js';
import { holes } from './wells.js';

const REACH = 190, EDGE = 170, G = 'base'; // how far the lawn goes, and how far the street goes each way

// Grass on both sides of the street, with the house, the window wells and the end of the driveway cut out.
export function lawn(B, P) {
  const at = ([x, y]) => new THREE.Vector2(x - CX, CY - y), angle = (y) => Math.asin((CY - y) / REACH), [near, far] = [STREET.curb[0], STREET.far[1]], dip = near - STREET.dip;
  const yard = new THREE.Shape(), across = new THREE.Shape(); yard.absarc(0, 0, REACH, angle(near), Math.PI - angle(near));
  for (const p of [[DRIVE[0], near], [DRIVE[0], dip], [DRIVE[1], dip], [DRIVE[1], near]]) yard.lineTo(...at(p));
  across.absarc(0, 0, REACH, Math.PI - angle(far), 2 * Math.PI + angle(far));
  const ring = [[0.3, 0.3], [16.4 - P.d, 0.3], [16.4 - P.d, -4.6 + P.dz], [31.7 - P.d, -4.6 + P.dz], [31.7 - P.d, 0.3], [55.7, 0.3], [55.7, 46.7], [32.6, 46.7], [32.6, 51.7], [0.3, 51.7]];
  for (const r of [ring, ...holes(P, 0.28)]) yard.holes.push(new THREE.Path(r.map(at)));
  for (const s of [yard, across]) { const g = new THREE.ShapeGeometry(s, 64); g.rotateX(-Math.PI / 2); g.translate(0, GRADE, 0); B.add('ground', 'grass', g); }
}

// Sidewalk, curbs and road, and the end of the driveway between the sidewalk and the road.
export function street(B) {
  const { walk: [w1, w2], curb: [c1, c2], far: [f1, f2], road, dip } = STREET, [d1, d2] = DRIVE, a = CX - EDGE, b = CX + EDGE, top = GRADE + 0.08;
  B.box(G, 'drive', a, b, w1 + 0.03, w2 - 0.03, GRADE - 0.3, GRADE + 0.03); // shows only in the joints
  for (let x = a; x < b; x += 5) B.box(G, 'concreteLight', x + 0.04, x + 4.96, w1, w2, GRADE, top); // lighter than the driveway, so it is seen to go on across it
  B.box(G, 'drive', d1, d2, w2, c1 - dip, GRADE - 0.3, top);
  B.poly(G, 'drive', [[d1, c2 + 0.1, road - 0.01], [d2, c2 + 0.1, road - 0.01], [d2, c1 - dip, top], [d1, c1 - dip, top]]); // meets the road at the curb cut
  for (const x of [d1, d2]) B.box(G, 'concrete', x - 0.06, x + 0.06, c1 - dip, c1, road, GRADE + 0.02);
  B.box(G, 'concrete', a + 22, d1, c1, c2, road - 0.2, GRADE + 0.02); B.box(G, 'concrete', d2, b - 22, c1, c2, road - 0.2, GRADE + 0.02); B.box(G, 'concrete', a + 22, b - 22, f1, f2, road - 0.2, GRADE + 0.02);
  B.box(G, 'road', a + 22, b - 22, c2, f1, road - 0.2, road);
}

// The lot line, a strip of darker grass just outside the lot, where the fence does not hide it. It stops at the driveway.
export function lotLine(B) {
  const { left, right, back, front } = LOT, w = 0.6, z = [GRADE, GRADE + 0.05];
  B.box(G, 'lotLine', left - w, DRIVE[0], front, front + w, ...z); B.box(G, 'lotLine', DRIVE[1], right + w, front, front + w, ...z); B.box(G, 'lotLine', left - w, right + w, back - w, back, ...z);
  B.box(G, 'lotLine', left - w, left, back, front, ...z); B.box(G, 'lotLine', right, right + w, back, front, ...z);
}