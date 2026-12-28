import * as THREE from 'three';
import { CX, CY } from './builder.js';
import { BRICK, LOT } from './plan.js';

const PORCH = 57, FRONT = 52, GARAGE = 47; // front faces of the porch base, the front wall and the garage doors, along the plan's y
const LEFT = 32.92; // the front part's right side, where the garage begins, along x
const NOTCH = { side: 37.67, rear: 11.49, garage: 33.17 }; // upstairs: the notch in the rear right corner, inside its brick, and the front wall over the garage

// How far some meshes reach, in plan feet.
const box = new THREE.Box3(), reach = (meshes) => { box.makeEmpty(); for (const m of meshes) box.expandByObject(m); return { x: [box.min.x + CX, box.max.x + CX], y: [box.min.z + CY, box.max.z + CY] }; };
const walls = ({ groups: { f1 } }) => reach(f1.children.filter((m) => m.name === 'walls 1: brick'));

// The sizes drawn on the lot from above: its width and depth, and how far the house is from each property line, measured on the outside of the brick.
// Each is a line from `a` to `b` with its text at `at`, or in its middle, and `up` turns the text along a line that runs up.
export function lotSizes(house) {
  const { left, right, back, front } = LOT, { x: [x1, x2], y: [dining] } = walls(house), out = 7, bay = 24.09 - house.plan.d, y = 41;
  return [
    { name: 'Lot width', a: [left, back - out], b: [right, back - out] }, { name: 'Lot depth', a: [left - out, back], b: [left - out, front], up: true },
    { name: 'Front setback', a: [7.5, FRONT], b: [7.5, front], at: [7.5, 77] }, { name: 'To porch', a: [24.5, PORCH], b: [24.5, front], at: [24.5, 77] },
    { name: 'Rear setback', a: [bay, back], b: [bay, dining], at: [bay, -23] }, { name: 'To main wall', a: [bay - 17, back], b: [bay - 17, 0], at: [bay - 17, -23] },
    { name: 'Left setback', a: [left, y], b: [x1, y], at: [x1 + 9.5, y] }, { name: 'Right setback', a: [x2, y], b: [right, y], at: [x2 - 9.5, y] },
  ].map((s) => ({ ...s, at: s.at ?? [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2], size: Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) }));
}

// The sizes drawn around each elevation, in plan feet and measured on the outside of the brick: x for the front and rear, y for the sides.
// Each row is a list of points and the names of the stretches between them. Pavers, steps and planting are left out.
// `lot` is the property lines, where a line goes up to the ground. The row with them is to the half inch (`half`).
export function dimensions(house) {
  const { d, push } = house.plan, side = NOTCH.side + BRICK, notch = NOTCH.rear - push - BRICK, { roof, roofLow } = house.groups;
  const brick = walls(house), shingles = reach([...roof.children, ...roofLow.children].filter((m) => /: shingle$/.test(m.name) && !m.name.startsWith('gutters')));
  const [left, right] = brick.x, [dining] = brick.y, row = (at, ...names) => ({ at, names });
  const depth = { house: row([dining, FRONT], 'House'), all: row([dining, PORCH], 'With porch'), roof: row(shingles.y, 'Roof') }, width = row([left, right], 'House'), eaves = row(shingles.x, 'Roof'), upstairs = row([0, FRONT], 'Upstairs');
  return {
    front: { below: [{ ...row([LOT.left, left, LEFT, right, LOT.right], 'To property line', '', 'Garage', 'To property line'), half: true }, width], above: [eaves], lot: [LOT.left, LOT.right] },
    rear: { below: [row([left, 16.16 - d, 32.01 - d, right], '', 'Dining', ''), width], above: [row([left, side, right], '', ''), row([left, right], 'Upstairs'), eaves] },
    left: { below: [row([dining, 0, FRONT, PORCH], 'Dining', '', 'Porch'), depth.house, depth.all], above: [upstairs, depth.roof] },
    right: { below: [row([dining, 0, GARAGE, FRONT, PORCH], 'Dining', '', '', 'Porch'), depth.house, depth.all], above: [row([0, notch, NOTCH.garage, FRONT], '', '', ''), upstairs, depth.roof] },
  };
}
