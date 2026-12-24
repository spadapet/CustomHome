import * as THREE from 'three';

// Canvas helpers for drawn textures.
export function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const reseed = () => { seed = 7; }; // the same pattern every time
export const shade = (hex, k) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;
