import * as THREE from 'three';

// Canvas helpers for drawn textures. A picture is drawn when `drawNow` is first called for it, so a page opens without drawing what it doesn't show.
// Each has its own place in the random sequence, so the order they are drawn in doesn't matter. One made while drawing another is drawn at once.
const undrawn = new WeakMap(); let seed = 7, given = null, drawing = false;
export function canvas(w, h, draw) {
  const c = document.createElement('canvas'), own = (drawing ? null : given?.next().value) ?? seed; c.width = w; c.height = h;
  if (drawing) draw(c.getContext('2d'), w, h); else undrawn.set(c, () => { const before = seed; seed = own; drawing = true; try { draw(c.getContext('2d'), w, h); } finally { seed = before; drawing = false; } });
  return c;
}
export function drawNow(c) { const draw = undrawn.get(c); if (draw) { undrawn.delete(c); draw(); } return c; }
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const reseed = (places = null) => { seed = 7; given = places?.values(); }; // the same pattern every time. `places` has where the next pictures start in the sequence
export const shade = (hex, k) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;
