import * as THREE from 'three';
import { CEIL } from './plan.js';

// What a camera sees, in degrees: a common 4 MP one with a 2.8 mm lens.
export const VIEW = { wide: 105, high: 56 };
const SOFFIT = CEIL - 0.04, WALL = 8.4, IN = 0.4; // heights, and how far the ones under an eave are from its edge
const REACH = 0.3, LENS = 0.4; // from the wall or soffit to the swivel, and from there to the lens

// Wired cameras around the house. `out` is the way each stands off what it is on, `turn` is the way it faces on the plan, in degrees from the right toward the street, and `down` is how far it tilts.
// The aims came from a search for those that cover the most of the lot. The sides have a pair by the gate, one each way, so that the fence hides nothing from them.
export function cameras({ over, dz }) {
  const under = (id, x, y, turn, down) => ({ id, group: 'roofLow', at: [x, y, SOFFIT], out: [0, 0, -1], turn, down }), wall = (id, x, y, out, turn, down) => ({ id, group: 'f1', at: [x, y, WALL], out: [...out, 0], turn, down });
  return [
    under('porch', 0.35, 57.8 - IN, 40, 31),
    under('garage', 55.85, over.edge - IN, 165, 31),
    under('rear left', 0.2, dz - 5.8 + IN, -15, 34), // under the back porch's corner, because the dining room hides the patio from its own wall
    wall('rear right', 54.4, 0, [0, -1], -145, 24),
    wall('left to street', 0, 36.6, [-1, 0], 130, 34),
    wall('left to yard', 0, 40.2, [-1, 0], -140, 32),
    wall('right to street', 56, 31.4, [1, 0], 40, 34),
    wall('right to yard', 56, 34.4, [1, 0], -45, 30),
  ].map((c) => {
    const [a, b] = [c.turn, c.down].map(THREE.MathUtils.degToRad), way = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), -Math.sin(b)], pivot = c.at.map((v, i) => v + c.out[i] * REACH);
    return { ...c, pivot, way, lens: pivot.map((v, i) => v + way[i] * LENS) };
  });
}

const turned = (points, n = 24) => new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), n).rotateX(Math.PI / 2); // around the way it points
const world = ([x, y, z]) => new THREE.Vector3(x, z, y), UP = new THREE.Vector3(0, 1, 0);
// Turns a shape that points along +z to point along `way`, with its top up.
const facing = (way) => { const z = world(way), x = (Math.abs(z.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3().crossVectors(UP, z)).normalize(); return new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(z, x), z); };

export function securityCameras(B, list) {
  B.section('cameras', [list], () => {
    for (const { group, at, out, pivot, way } of list) {
      const base = facing(out), body = facing(way), put = (m, g, frame, p, smooth = true) => B.place(group, m, g.applyMatrix4(frame), ...p, smooth);
      put('metal', turned([[0.17, 0], [0.17, 0.05], [0.14, 0.08], [0.05, 0.09], [0.04, REACH]]), base, at); put('metal', new THREE.SphereGeometry(0.075, 16, 12), body, pivot);
      put('metal', turned([[0.001, -0.2], [0.09, -0.2], [0.12, -0.16], [0.12, 0.36], [0.1, 0.36], [0.1, 0.33]]), body, pivot);
      put('dark', turned([[0.1, 0.33], [0.001, 0.33]]), body, pivot); put('steel', turned([[0.062, 0.33], [0.062, 0.35], [0.045, 0.35], [0.045, 0.33]]), body, pivot, false); put('dark', turned([[0.045, 0.335], [0.025, 0.352], [0.001, 0.358]]), body, pivot);
      // Shade over the top, a little past the lens.
      put('metal', new THREE.CylinderGeometry(0.145, 0.145, 0.62, 20, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0, 0.13), body, pivot); put('metal', new THREE.CylinderGeometry(0.135, 0.135, 0.62, 20, 1, true, Math.PI / 2, Math.PI).scale(-1, 1, 1).rotateX(Math.PI / 2).translate(0, 0, 0.13), body, pivot);
    }
  });
}