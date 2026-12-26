import * as THREE from 'three';
import { CX, CY } from './builder.js';

const NEAR = 14, APART = 3; // feet

// Mirrors show the room in front of them while someone walks around. A picture of the room is taken once for each mirror,
// the first time someone comes near it, and again only after the house changes.
export function createMirrors({ renderer, scene, house, material }) {
  const usual = material.envMap, intensity = material.envMapIntensity, pictures = new Map(); let spots = null, pmrem = null, now = null;
  function find() {
    spots = [];
    for (const g of [house.groups.furn0, house.groups.furn, house.groups.furn2]) for (const m of g.children) if (m.name.endsWith(': mirror')) {
      const p = m.geometry.attributes.position.array, n = m.geometry.attributes.normal.array;
      for (let i = 0; i < p.length; i += 9) {
        const at = new THREE.Vector3().fromArray(p, i).add(new THREE.Vector3().fromArray(p, i + 3)).add(new THREE.Vector3().fromArray(p, i + 6)).divideScalar(3), area = new THREE.Vector3().fromArray(p, i + 3).sub(new THREE.Vector3().fromArray(p, i)).cross(new THREE.Vector3().fromArray(p, i + 6).sub(new THREE.Vector3().fromArray(p, i))).length() / 2;
        const spot = spots.find((s) => s.at.distanceTo(at) < APART) ?? (spots.push({ at: at.clone(), sum: new THREE.Vector3(), out: new THREE.Vector3(), area: 0 }), spots.at(-1));
        spot.sum.addScaledVector(at, area); spot.out.addScaledVector(new THREE.Vector3().fromArray(n, i), area); spot.area += area;
      }
    }
    spots = spots.filter((s) => s.area > 0.5); for (const s of spots) { s.at = s.sum.divideScalar(s.area); s.out.normalize(); }
  }
  const drop = () => { for (const t of pictures.values()) t.dispose(); pictures.clear(); spots = null; };
  const show = (texture, k) => { if (material.envMap === texture) return false; material.envMap = texture; material.envMapIntensity = k; return true; };
  return {
    changed: drop,
    stop() { drop(); now = null; show(usual, intensity); },
    // Returns true when the mirrors look different than before.
    step(x, y, z) {
      if (!spots) find(); let best = null, far = NEAR;
      for (const s of spots) { const d = Math.hypot(s.at.x + CX - x, s.at.z + CY - y); if (d < far && Math.abs(s.at.y - z - 4) < 5) { far = d; best = s; } }
      if (!best || (best === now && pictures.has(best))) return false; now = best;
      if (!pictures.has(best)) {
        const spot = best.at.clone().addScaledVector(best.out, 2.5), before = material.visible; material.visible = false; pmrem ??= new THREE.PMREMGenerator(renderer);
        pictures.set(best, pmrem.fromScene(scene, 0, 0.3, 300, { size: 256, position: spot })); material.visible = before;
      }
      return show(pictures.get(best).texture, 1);
    },
  };
}
