import * as THREE from 'three';
import { CX, CY } from './builder.js';
import { BRICK, LOT } from './plan.js';

const PORCH = 57, FRONT = 52, GARAGE = 47; // front faces of the porch base, the front wall and the garage doors, along the plan's y
const LEFT = 32.92; // the front part's right side, where the garage begins, along x
const NOTCH = { side: 37.67, rear: 11.49, garage: 33.17 }; // upstairs: the notch in the rear right corner, with siding, and the front wall over the garage

// The sizes drawn around each elevation, in plan feet and measured on the outside of the brick: x for the front and rear, y for the sides.
// Each row is a list of points and the names of the stretches between them. Pavers, steps and planting are left out.
// `lot` is the property lines, where a line goes up to the ground. The row with them is to the half inch (`half`).
export function dimensions(house) {
  const { d, blank } = house.plan, brickwork = blank ? 0 : BRICK, side = NOTCH.side + brickwork, notch = NOTCH.rear - brickwork, box = new THREE.Box3(), { roof, roofLow, f1 } = house.groups;
  const reach = (meshes) => { box.makeEmpty(); for (const m of meshes) box.expandByObject(m); return { x: [box.min.x + CX, box.max.x + CX], y: [box.min.z + CY, box.max.z + CY] }; };
  const brick = reach(f1.children.filter((m) => m.name === 'walls 1: brick')), shingles = reach([...roof.children, ...roofLow.children].filter((m) => /: shingle$/.test(m.name) && !m.name.startsWith('gutters')));
  const [left, right] = brick.x, [dining] = brick.y, row = (at, ...names) => ({ at, names });
  const depth = { house: row([dining, FRONT], 'House'), all: row([dining, PORCH], 'With porch'), roof: row(shingles.y, 'Roof') }, width = row([left, right], 'House'), eaves = row(shingles.x, 'Roof'), upstairs = row([0, FRONT], 'Upstairs');
  return {
    front: { below: [{ ...row([LOT.left, left, LEFT, right, LOT.right], 'To property line', '', 'Garage', 'To property line'), half: true }, width], above: [eaves], lot: [LOT.left, LOT.right] },
    rear: { below: [row([left, 16.16 - d, 32.01 - d, right], '', 'Dining', ''), width], above: [row([left, side, right], '', ''), row([left, right], 'Upstairs'), eaves] },
    left: { below: [row([dining, 0, FRONT, PORCH], 'Dining', '', 'Porch'), depth.house, depth.all], above: [upstairs, depth.roof] },
    right: { below: [row([dining, 0, GARAGE, FRONT, PORCH], 'Dining', '', '', 'Porch'), depth.house, depth.all], above: [row([0, notch, NOTCH.garage, FRONT], '', '', ''), upstairs, depth.roof] },
  };
}
