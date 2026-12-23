import * as THREE from 'three';
import { FLOOR2, GARAGE_FLOOR } from './plan.js';

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const shade = (hex, k) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;

// Texture that covers `ft` = [width, height] feet of surface.
function tex(c, ft, aniso) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / ft[0], 1 / ft[1]);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  return t;
}

// `tones` are the brick colors, mixed at random.
const brick = (tones, mortar) => canvas(512, 512, (g, w, h) => {
  g.fillStyle = mortar; g.fillRect(0, 0, w, h);
  const rows = 24, cols = 8, rh = h / rows, cw = w / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw + (r % 2 ? cw / 2 : 0); g.fillStyle = shade(tones[Math.floor(rnd() * tones.length)], 0.86 + rnd() * 0.28);
    g.fillRect(x + 2, r * rh + 1.6, cw - 4, rh - 3.2); if (x + cw > w) g.fillRect(x - w + 2, r * rh + 1.6, cw - 4, rh - 3.2);
  }
});
const ashlar = (col) => canvas(768, 256, (g, w, h) => {
  g.fillStyle = shade(col, 0.42); g.fillRect(0, 0, w, h);
  const rows = 6, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let x = 0; x < w;) {
    let k = 70 + rnd() * 110; if (w - x - k < 70) k = w - x;
    g.fillStyle = shade(col, 0.74 + rnd() * 0.34); g.fillRect(x + 2, r * rh + 2, k - 4, rh - 4); x += k;
  }
});
const shingle = (col) => canvas(512, 512, (g, w, h) => {
  const rows = 14, rh = h / rows; for (let r = 0; r < rows; r++) { let x = -20; while (x < w) { const k = 22 + rnd() * 34; g.fillStyle = shade(col, 0.72 + rnd() * 0.5); g.fillRect(x, r * rh, k, rh); x += k; } g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, r * rh, w, 3); }
});
const wood = (col) => canvas(512, 512, (g, w, h) => {
  const n = 10, k = h / n; for (let i = 0; i < n; i++) { let x = -rnd() * 300; while (x < w) { const l = 180 + rnd() * 220; g.fillStyle = shade(col, 0.86 + rnd() * 0.26); g.fillRect(x, i * k, l - 1.5, k - 1.5); x += l; } }
});
const tile = (col, n = 4) => canvas(256, 256, (g, w) => { g.fillStyle = shade(col, 0.75); g.fillRect(0, 0, w, w); const k = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade(col, 0.95 + rnd() * 0.1); g.fillRect(i * k + 1.5, j * k + 1.5, k - 3, k - 3); } });
const speckle = (col, amt, n = 9000) => canvas(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = shade(col, 1 - amt + rnd() * amt * 2); g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } });

// Cancels the scene's warm light, so a painted surface looks on screen like the color that was picked.
const TINT = new THREE.Color().setRGB(1.4, 1.6, 1.93);
const over = (a, b) => new THREE.Color().setRGB(a.r / b.r, a.g / b.g, a.b / b.b);

export function createMaterials(aniso) {
  const std = (p) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...p });
  const M = {
    brick: std({ roughness: 0.95 }), ashlar: std({}), stucco: std({ roughness: 1, map: tex(speckle('#e8e8e8', 0.025, 14000), [5, 5], aniso) }), trim: std({ color: 0xf6f3ea, roughness: 0.6 }), stone: std({ color: 0xd8cfbd }), shingle: std({ roughness: 1 }),
    frame: std({ roughness: 0.5 }), rail: std({ color: 0x3a251b, roughness: 0.5 }), batten: std({ roughness: 0.8 }), door: std({ color: 0x26394a, roughness: 0.5 }), garage: std({ roughness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x4f606b, roughness: 0.05, metalness: 0.75, transparent: true, opacity: 0.72, depthWrite: false }),
    glassSolid: new THREE.MeshStandardMaterial({ color: 0x4f606b, roughness: 0.05, metalness: 0.75 }), // over solid door panels
    lamp: std({ color: 0xffe3ad, emissive: 0xffc566, emissiveIntensity: 0.9 }),
    plaster: std({ color: 0xf1eee7 }), cap: std({ color: 0x3c4147 }), leaf: std({ color: 0xffffff, roughness: 0.5 }),
    concrete: std({ map: tex(speckle('#a9a7a1', 0.08), [8, 8], aniso) }), concreteLight: std({ map: tex(speckle('#bcbab4', 0.06), [8, 8], aniso) }), drive: std({ map: tex(speckle('#a3a29d', 0.09), [9, 9], aniso) }),
    walk: std({}), paver: std({ map: tex(tile('#b9b2a5', 4), [6, 6], aniso) }), grass: std({ map: tex(speckle('#6f8a4c', 0.17, 14000), [16, 16], aniso), roughness: 1 }),
    wood: std({ map: tex(wood('#b98a5c'), [5, 5], aniso), roughness: 0.6 }), tile: std({ map: tex(tile('#cdd2d2'), [4, 4], aniso), roughness: 0.4 }), carpet: std({ map: tex(speckle('#c9bfae', 0.07), [4, 4], aniso), roughness: 1 }), tileLight: std({ color: 0xe8ecec, roughness: 0.4 }),
    metal: std({ color: 0x2b2d2f, roughness: 0.4, metalness: 0.6 }), steel: std({ color: 0xb9bdc0, roughness: 0.35, metalness: 0.6 }), dark: std({ color: 0x1f2123, roughness: 0.5 }),
    cabinet: std({ color: 0xe9e6de, roughness: 0.6 }), counter: std({ color: 0x8d8f90, roughness: 0.3 }), ceramic: std({ color: 0xfbfbf9, roughness: 0.25 }), water: std({ color: 0xa9cfdc, roughness: 0.1 }),
    sofa: std({ color: 0x7c8b98, roughness: 1 }), chair: std({ color: 0x54483d }), table: std({ color: 0x7a5233, roughness: 0.6 }), bed: std({ color: 0xaebccb, roughness: 1 }),
    car: std({ color: 0x5b7286, roughness: 0.35, metalness: 0.4 }), truck: std({ color: 0x8c2f2b, roughness: 0.35, metalness: 0.4 }), carGlass: std({ color: 0x20262b, roughness: 0.1, metalness: 0.5 }),
    shrub: std({ color: 0x4d6b38, roughness: 1 }), leafy: std({ color: 0x5b7b41, roughness: 1 }), bark: std({ color: 0x6b5646, roughness: 1 }),
  };
  M.shingle.side = THREE.DoubleSide;
  M.stucco.side = M.trim.side = THREE.DoubleSide;
  // One-foot grid, drawn by the floor materials themselves and only at floor height, so stairs and rails stay plain.
  M.grid = { value: 0 };
  const onFloor = [0, FLOOR2, GARAGE_FLOOR].map((z) => `(vGridPos.y > ${(z - 0.03).toFixed(3)} && vGridPos.y < ${(z + 0.14).toFixed(3)})`).join(' || ');
  const addGrid = (s) => {
    s.uniforms.uGrid = M.grid;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGridPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGridPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGridPos;\nuniform float uGrid;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      vec2 gridPx = max(fwidth(vGridPos.xz), vec2(1e-4));
      if (uGrid > 0.5 && (${onFloor})) {
        vec2 gridLine = 1.0 - smoothstep(vec2(0.0), vec2(1.0), (abs(fract(vGridPos.xz - 0.5) - 0.5) - 0.012) / gridPx);
        gridLine *= min(vec2(1.0), 0.4 / gridPx); // fade where lines would be closer than a few pixels
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.03, 0.05), 0.7 * max(gridLine.x, gridLine.y));
      }`);
  };
  for (const k of ['wood', 'tile', 'carpet', 'tileLight', 'concreteLight']) M[k].onBeforeCompile = addGrid;
  const setMap = (part, c, ft) => { const m = M[part]; m.map?.dispose(); m.map = tex(c, ft, aniso); m.color.copy(TINT); m.needsUpdate = true; };
  const flat = (part, hex, map = '#ffffff') => M[part].color.copy(over(new THREE.Color(hex), new THREE.Color(map))).multiply(TINT);
  // Paints one part with an entry from COLORS.
  M.paint = (part, c) => {
    seed = 7; // the same pattern every time, so only the color changes
    if (part === 'brick') setMap('brick', brick(c.tones, c.mortar), [5.33, 5.33]);
    else if (part === 'shingle') setMap('shingle', shingle(c.hex), [6.5, 6.5]);
    else if (part === 'walk') { setMap('walk', tile(c.hex), [6, 6]); setMap('ashlar', ashlar(c.base ?? c.hex), [7.5, 2.5]); }
    else flat(part, c.hex, part === 'stucco' ? '#e8e8e8' : undefined);
  };
  return M;
}
