import * as THREE from 'three';
import { dice } from './shapes.js';

// What shows when the appliances are open. Everything is measured on the front of one appliance:
// `u` runs along it, `d` is the distance out from it (negative is inside), and `z` is up.
// `put` places a box, `turn` a round shape standing at a point, and `at` gives the plan point for (u, d).
// Doors and drawers are drawn open when `open` is on. While someone walks around they start that way and can be moved.
export function appliance(B, at, z0, { put, turn }, open) {
  const o = at(0, 0), along = [at(1, 0)[0] - o[0], at(1, 0)[1] - o[1]], out = [at(0, 1)[0] - o[0], at(0, 1)[1] - o[1]];
  // A door with hinges at `u`, reaching toward `way`. The pin is at the front of the door, so the open door clears whatever is beside it.
  const side = (u, d, way, draw, degrees = 90) => B.leaf({ pin: at(u, d), from: along.map((v) => v * way), to: out, degrees }, open, draw);
  const drop = (d, z, draw) => B.leaf({ pin: [...at(0, d), z0 + z], from: [0, 0, 1], to: out, degrees: 90 }, open, draw);
  const pull = (far, draw) => B.leaf({ move: out.map((v) => v * far) }, open, draw);

  // The inside of a box, `deep` feet deep.
  const shell = (m, [a, b, z1, z2], deep, t = 0.06) => {
    put(m, a, b, -deep, t - deep, z1, z2); for (const [p, q] of [[a, a + t], [b - t, b]]) put(m, p, q, t - deep, 0, z1, z2);
    put(m, a + t, b - t, t - deep, 0, z1, z1 + t); put(m, a + t, b - t, t - deep, 0, z2 - t, z2);
  };
  const jar = (m, u, d, z, r, h, cap = 'steel') => { turn(m, u, d, z, [[0.001, 0], [r, 0], [r, h * 0.82], [r * 0.7, h * 0.86], [0.001, h * 0.86]]); turn(cap, u, d, z + h * 0.85, [[0.001, 0], [r * 0.72, 0], [r * 0.72, h * 0.15], [0.001, h * 0.15]]); };
  const fruit = (m, u, d, z, r) => turn(m, u, d, z, [[0.001, 0], [r * 0.7, r * 0.25], [r, r], [r * 0.7, r * 1.75], [0.001, r * 1.95]]);
  const rack = (a, b, d1, d2, z, n = 9) => { const w = 0.018; for (const d of [d1, d2 - w]) put('steel', a, b, d, d + w, z, z + w); for (let i = 0; i <= n; i++) { const u = a + ((b - a - w) * i) / n; put('steel', u, u + w, d1, d2, z, z + w); } };

  // A row of food on a shelf, from `a` to `b`.
  const food = (a, b, z, tall, r, d) => {
    for (let u = a + 0.05; u < b - 0.15;) {
      const kind = Math.floor(r() * 5), w = Math.min(b - u, 0.26 + r() * 0.3), c = u + w / 2, h = Math.min(tall, 0.4 + r() * 0.5), pick = (...list) => list[Math.floor(r() * list.length)];
      if (kind < 2) for (const back of [0, 0.42]) jar(pick('porcelain', 'amber', 'moss', 'rust', 'linen', 'bottle'), c, d - back, z, Math.min(0.14, w * 0.42), h, pick('steel', 'porcelain', 'charcoal'));
      else if (kind === 2) { put(pick('sage', 'cream', 'denim', 'rust'), u + 0.02, u + w - 0.02, d - 0.6, d + 0.12, z, z + h * 0.7); put('porcelain', u + 0.01, u + w - 0.01, d - 0.61, d + 0.13, z + h * 0.7, z + h * 0.7 + 0.04); }
      else if (kind === 3) { const m = pick('apple', 'orange', 'lemon', 'pear'); for (const [x, y] of [[-0.07, 0], [0.07, 0.02], [0, -0.16]]) fruit(m, c + x, d + y, z, 0.085); }
      else { put('board', u + 0.02, u + w - 0.02, d - 0.5, d + 0.12, z, z + Math.min(h * 0.5, 0.28)); }
      u += w + 0.05;
    }
  };

  return {
    side, drop, pull, shell, rack,
    // Shelves, lights and food. A freezer has pull-out baskets instead of drawers and fruit.
    cold(rect, deep, freezer, seed = 5) {
      const [a, b, z1, z2] = rect, r = dice(seed), t = 0.06, l = a + t, q = b - t, tall = z2 - z1; shell('porcelain', rect, deep);
      put('lamp', l + 0.2, q - 0.2, -deep * 0.55, -deep * 0.35, z2 - t - 0.02, z2 - t + 0.005);
      const bins = tall > 3 ? Math.min(1.7, tall * 0.28) : 0.6, rows = Math.max(1, Math.round((tall - bins) / 1.15)), step = (tall - bins - t) / rows;
      const n = tall > 3 ? 2 : 1; for (let i = 0; i < n; i++) {
        const s = z1 + t + 0.02 + (i * (bins - 0.05)) / n, e = s + (bins - 0.05) / n - 0.06; food(l + 0.1, q - 0.1, s + 0.03, 0.4, r, -0.45);
        put('showerGlass', l + 0.03, q - 0.03, -0.14, -0.11, s, e - 0.01); put('steel', l + 0.03, q - 0.03, -0.15, -0.1, e - 0.05, e); put('porcelain', l + 0.03, q - 0.03, 0.1 - deep, -0.14, s, s + 0.025);
      }
      for (let i = 0; i < rows; i++) {
        const z = z1 + bins + i * step; put('glassShelf', l, q, 0.1 - deep, -0.22, z, z + 0.03); put('steel', l, q, -0.225, -0.2, z - 0.008, z + 0.038);
        if (freezer) { for (const m of [0, 1]) { const p = l + 0.08 + (m * (q - l)) / 2, w = (q - l) / 2 - 0.16; for (let k = 0; k < 3; k++) if (r() > 0.2) put(['denim', 'cream', 'sage', 'rust', 'porcelain'][Math.floor(r() * 5)], p, p + w * (0.75 + r() * 0.25), -0.95, -0.3, z + 0.035 + k * 0.17, z + 0.19 + k * 0.17); } } else food(l + 0.05, q - 0.05, z + 0.03, step - 0.25, r, -0.45);
      }
    },
    // The back of a refrigerator door with its bins.
    bins(a, b, z1, z2, freezer, seed = 9) {
      const r = dice(seed), n = Math.max(1, Math.round((z2 - z1) / 1.3)); put('porcelain', a + 0.04, b - 0.04, -0.12, -0.001, z1 + 0.03, z2 - 0.03);
      for (let i = 0; i < n; i++) {
        const z = z1 + 0.2 + (i * (z2 - z1 - 0.3)) / n, [p, q] = [a + 0.16, b - 0.16]; put('porcelain', p, q, -0.45, -0.12, z, z + 0.03); put('glassShelf', p, q, -0.46, -0.44, z, z + 0.32); put('steel', p, q, -0.465, -0.435, z + 0.3, z + 0.33);
        for (let u = p + 0.14; u < q - 0.1; u += 0.27) if (r() > 0.25) { const m = freezer ? ['cream', 'denim', 'sage'][Math.floor(r() * 3)] : ['bottle', 'amber', 'porcelain', 'rust', 'lemon'][Math.floor(r() * 5)]; freezer ? put(m, u - 0.1, u + 0.1, -0.4, -0.16, z + 0.03, z + 0.5) : jar(m, u, -0.28, z + 0.03, 0.095, 0.5 + r() * 0.35, 'charcoal'); }
      }
    },
    // An oven's inside: dark walls, racks and something cooking.
    oven(rect, deep, racks) {
      const [a, b, z1, z2] = rect; shell('ovenWall', rect, deep); put('lamp', a + 0.12, a + 0.3, 0.05 - deep, 0.075 - deep, z2 - 0.3, z2 - 0.15);
      for (let i = 0; i < racks; i++) rack(a + 0.07, b - 0.07, 0.1 - deep, -0.12, z1 + 0.16 + (i * (z2 - z1 - 0.2)) / racks, 14);
      const c = (a + b) / 2, z = z1 + 0.18, d = -deep / 2 - 0.05;
      if (racks > 1) { put('porcelain', c - 0.6, c + 0.6, d - 0.4, d + 0.4, z, z + 0.05); for (const [p, q, s, e] of [[-0.6, -0.55, -0.4, 0.4], [0.55, 0.6, -0.4, 0.4], [-0.6, 0.6, -0.4, -0.35], [-0.6, 0.6, 0.35, 0.4]]) put('porcelain', c + p, c + q, d + s, d + e, z, z + 0.24); put('amber', c - 0.55, c + 0.55, d - 0.35, d + 0.35, z + 0.05, z + 0.19); } else turn('porcelain', c, d, z, [[0.001, 0], [0.22, 0], [0.42, 0.24], [0.39, 0.24], [0.2, 0.04], [0.001, 0.04]]);
    },
    // Steel sides and floor of a drawer reaching `deep` behind its front, open on top.
    tray(m, a, b, z1, z2, deep) { const t = 0.04; put(m, a, b, -deep, 0, z1, z1 + t); for (const [p, q] of [[a, a + t], [b - t, b]]) put(m, p, q, -deep, 0, z1, z2); put(m, a, b, -deep, t - deep, z1, z2); put(m, a, b, -t, 0, z1, z2); },
    // Plates standing in a rack, with bowls or glasses along one side.
    dishes(a, b, d1, d2, z, seed = 3) {
      const r = dice(seed); rack(a, b, d1, d2, z, 10); rack(a, b, d1, d2, z + 0.28, 1);
      for (let u = a + 0.12; u < b - 0.6; u += 0.13) if (r() > 0.15) { const g = new THREE.CylinderGeometry(0.36, 0.3, 0.03, 28).rotateZ(Math.PI / 2 - 0.12), turnTo = Math.atan2(-along[1], along[0]); B.place(put.group, ['porcelain', 'crock'][Math.floor(r() * 1.4)], g.rotateY(turnTo), ...at(u, d2 - 0.45), z0 + z + 0.38); }
      for (let d = d2 - 0.2; d > d1 + 0.1; d -= 0.26) for (const u of [b - 0.16, b - 0.42]) turn(u > b - 0.3 ? 'crystal' : 'crock', u, d, z + 0.02, [[0.1, 0], [0.105, 0.34], [0.001, 0.36]]);
    },
  };
}