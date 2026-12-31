import * as THREE from 'three';
import { sphere, lathed } from './builder.js';
import { BRICK } from './plan.js';

// Outside lights by the front door, the garage doors and the patio door.
export const LIGHT_STYLES = { lantern: 'Large lantern', square: 'Large square lantern', tube: 'Shines up and down', barn: 'Barn light', small: 'Small lantern' };
export const LIGHT_VIEW = { id: 'lightStyle', level: 'all', at: [16.585, 55.8, 5.6], from: [16.585, 71, 5.4] };

// Wall light on a surface at depth y, facing the front, or the rear with `out` -1. All but the small one are about 2 ft tall, `k` times that, and reach from 0.5 below z to 1.6 above it. `back` is how far behind itself it lights, for one on a column.
export function lantern(B, group, style, x, y, z, out = 1, k = 1, back) {
  if (style === 'small') k = 1;
  const METAL = style === 'barn' || style === 'tube' ? 'metal' : 'lampMetal'; // only these two styles have a shade that keeps light in
  const at = (u, p, h) => [x + u * k, y + out * p * k, z + h * k], beam = (m, p, q, w, h = w) => B.beam(group, m, at(...p), at(...q), w * k, h * k);
  const box = (m, x1, x2, p, q, z1, z2) => { const [a, b, c] = at(x1, p, z1), [d, e, f] = at(x2, q, z2); B.box(group, m, a, d, Math.min(b, e), Math.max(b, e), c, f); }, bx = (m, w, ...r) => box(m, -w, w, ...r);
  const put = (m, g, p, h, smooth = true) => { const [a, b, c] = at(0, p, h); B.place(group, m, g.scale(k, k, k), a, b, c, smooth); };
  const tube = (r, pts) => put(METAL, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([p, h]) => new THREE.Vector3(0, h, out * p))), 14, r, 8), 0, 0);
  const pyramid = (w1, w2, h1, h2) => put(METAL, new THREE.CylinderGeometry(w2 * Math.SQRT2, w1 * Math.SQRT2, h2 - h1, 4, 1).rotateY(Math.PI / 4), MID, (h1 + h2) / 2, false);
  // Corner bars from half width w1 at h1 to w2 at h2, with glass between them.
  const cage = (w1, w2, h1, h2, t) => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) beam(METAL, [a * w1, MID + b * w1, h1], [a * w2, MID + b * w2, h2], t);
    put('lanternGlass', new THREE.CylinderGeometry((w2 - 0.01) * Math.SQRT2, (w1 - 0.01) * Math.SQRT2, h2 - h1, 4, 1, true).rotateY(Math.PI / 4), MID, (h1 + h2) / 2, false);
  };
  const candles = (spots, h, tall) => { for (const [u, p] of spots) { const g = (r1, r2, a, b) => new THREE.CylinderGeometry(r2, r1, b - a, 10).translate(u, (a + b) / 2, out * p); put('pearl', g(0.035, 0.035, h, h + tall), MID, 0); put('lamp', sphere(0.075, 12).scale(1, 1.75, 1).translate(u, h + tall + 0.1, out * p), MID, 0); } };
  const MID = 0.52; // how far the middle of a lantern is from the wall
  const light = (name, p, h, more) => B.light(name, at(0, p, h), undefined, { out: [0, out], near: 0.42 * k, back, ...more });
  ({
    lantern() {
      bx(METAL, 0.17, 0, 0.05, 0.1, 1.3); bx(METAL, 0.11, 0.05, 0.08, 0.2, 1.2);
      tube(0.035, [[0.05, 1.0], [0.16, 1.3], [0.34, 1.54], [0.5, 1.5], [MID, 1.36]]);
      pyramid(0.44, 0.13, 0.98, 1.24); pyramid(0.13, 0.1, 1.24, 1.32); bx(METAL, 0.06, MID - 0.06, MID + 0.06, 1.32, 1.4);
      bx(METAL, 0.41, MID - 0.41, MID + 0.41, 0.91, 0.98); cage(0.25, 0.37, -0.3, 0.92, 0.055); bx(METAL, 0.28, MID - 0.28, MID + 0.28, -0.37, -0.3); pyramid(0.06, 0.16, -0.48, -0.37);
      candles([[-0.11, 0.06], [0.11, 0.06], [0, -0.1]], -0.3, 0.45); light('lantern', MID, 0.3);
    },
    square() {
      bx(METAL, 0.17, 0, 0.05, -0.1, 1.2); bx(METAL, 0.05, 0.05, MID - 0.3, 1.0, 1.1);
      bx(METAL, 0.36, MID - 0.36, MID + 0.36, 1.22, 1.3); bx(METAL, 0.2, MID - 0.2, MID + 0.2, 1.3, 1.36); cage(0.3, 0.3, -0.42, 1.22, 0.06); bx(METAL, 0.33, MID - 0.33, MID + 0.33, -0.5, -0.42);
      for (const e of [-1, 1]) for (const h of [-0.02, 0.8]) { bx(METAL, 0.3, MID + e * 0.3 - 0.02, MID + e * 0.3 + 0.02, h, h + 0.035); box(METAL, e * 0.3 - 0.02, e * 0.3 + 0.02, MID - 0.3, MID + 0.3, h, h + 0.035); }
      candles([[-0.11, 0.06], [0.11, 0.06], [0, -0.1]], -0.42, 0.62); light('lantern', MID, 0.35);
    },
    tube() {
      const p = 0.34, r = 0.21; bx(METAL, 0.16, 0, 0.05, 0.15, 0.95); bx(METAL, 0.08, 0.05, p, 0.4, 0.7);
      put(METAL, lathed([[r - 0.03, -0.38], [r - 0.03, -0.45], [r, -0.45], [r, 1.55], [r - 0.03, 1.55], [r - 0.03, 1.48]], 28), p, 0, false);
      for (const [h, up] of [[-0.39, 1], [1.49, -1]]) { put('lamp', new THREE.CylinderGeometry(r - 0.03, r - 0.03, 0.02, 28), p, h + up * 0.01, false); light('upDown', p, h - up * 0.05, { aim: [0, out * 0.02, -up], near: 0.05 }); }
    },
    barn() {
      const p = 0.72; put(METAL, lathed([[0.2, 0], [0.2, 0.05], [0.15, 0.08], [0.001, 0.08]], 22).rotateX(out * Math.PI / 2), 0, 0.95);
      tube(0.04, [[0.05, 0.95], [0.18, 1.0], [0.3, 1.24], [0.46, 1.45], [0.64, 1.42], [p, 1.2], [p, 1.0]]);
      put(METAL, lathed([[0.001, 1.06], [0.09, 1.06], [0.11, 0.86], [0.2, 0.8], [0.36, 0.66], [0.46, 0.44], [0.48, 0.44], [0.48, 0.4], [0.44, 0.4], [0.33, 0.62], [0.1, 0.76], [0.001, 0.76]], 32), p, 0);
      put('lamp', sphere(0.15, 16), p, 0.55); light('barnLight', p, 0.55, { near: 0.17 });
    },
    small() {
      const box = (m, x1, x2, p, q, z1, z2) => B.box(group, m, x1, x2, y + Math.min(out * p, out * q), y + Math.max(out * p, out * q), z + z1, z + z2), bx = (m, w, ...r) => box(m, x - w, x + w, ...r);
      bx(METAL, 0.14, 0, 0.05, -0.3, 0.5); bx(METAL, 0.04, 0.05, 0.32, 0.58, 0.64); bx(METAL, 0.04, 0.0, 0.08, 0.4, 0.62);
      bx('lamp', 0.15, 0.12, 0.42, -0.42, 0.34); light('smallLantern', 0.27, 0, { near: 0.24 });
      bx(METAL, 0.21, 0.06, 0.48, -0.5, -0.42); bx(METAL, 0.22, 0.05, 0.49, 0.34, 0.42); bx(METAL, 0.13, 0.14, 0.4, 0.42, 0.52); bx(METAL, 0.05, 0.22, 0.32, 0.52, 0.6);
      for (const s of [-1, 1]) for (const p of [0.09, 0.41]) box(METAL, x + s * 0.17 - 0.025, x + s * 0.17 + 0.025, p, p + 0.05, -0.42, 0.34);
    },
  })[style]();
}

// Floodlight wired to a round box on the wall, with two heads on swivels. `turn` faces it away from the wall, and the heads point `aside` to each side and `down`, in degrees.
const FACE = { E: Math.PI, N: -Math.PI / 2, S: Math.PI / 2 }, rad = THREE.MathUtils.degToRad, UP = new THREE.Vector3(0, 1, 0), ACROSS = new THREE.Vector3(1, 0, 0);
const turned = (points, n = 18) => lathed(points, n).rotateX(Math.PI / 2); // around the way it points
const HEAD = [[0.001, -0.06], [0.07, -0.06], [0.085, -0.03], [0.1, 0.05], [0.17, 0.2], [0.2, 0.26]];
function floodlight(B, group, [x, y, z], side, aside, down) {
  const put = (m, g, smooth = true) => B.place(group, m, g.rotateY(FACE[side]), x, y, z, smooth);
  put('metal', turned([[0.21, 0], [0.21, 0.06], [0.18, 0.09], [0.001, 0.095]]));
  for (const e of [-1, 1]) {
    const pivot = new THREE.Vector3(e * 0.2, -0.05, 0.25), head = (m, g, smooth) => put(m, g.rotateX(rad(down)).rotateY(e * rad(aside)).translate(...pivot), smooth);
    put('metal', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[e * 0.06, 0, 0.07], [e * 0.1, 0, 0.17], [e * 0.15, -0.02, 0.22]].map((p) => new THREE.Vector3(...p)).concat(pivot)), 6, 0.035, 7)); put('metal', sphere(0.07, 12).translate(...pivot));
    head('metal', turned(HEAD)); for (const k of [0.09, 0.13, 0.17]) head('metal', turned([[k + 0.02, k], [k + 0.055, k], [k + 0.055, k + 0.018], [k + 0.02, k + 0.018]]), false); // cooling fins
    head('metal', turned([[0.19, 0.26], [0.215, 0.26], [0.215, 0.32], [0.19, 0.32], [0.19, 0.26]]), false); head('lamp', turned([[0.192, 0.295], [0.1, 0.305], [0.001, 0.308]]));
    const way = (v) => v.applyAxisAngle(UP, FACE[side]), aim = way(new THREE.Vector3(0, 0, 1).applyAxisAngle(ACROSS, rad(down)).applyAxisAngle(UP, e * rad(aside))), lens = way(pivot.clone()).addScaledVector(aim, 0.33), front = way(new THREE.Vector3(0, 0, 1));
    B.light('flood', [x + lens.x, y + lens.z, z + lens.y], undefined, { out: [Math.round(front.x), Math.round(front.z)], aim: [aim.x, aim.z, aim.y].map((v) => +v.toFixed(4)) });
  }
}

// By the patio door, in the middle of the brick between it and the dining room, and floodlights at the rear, on the left side under the stair window, between its two cameras, over the garage's side door, and between the kitchen and prep kitchen windows.
export function rearLights(B, P, style) {
  const door = P.ext1[1].ops.find((o) => o.kind === 'glassDoor'), dining = P.ext1[3], back = P.ext1[5], sideDoor = P.ext1[6].ops.find((o) => o.kind === 'slabDoor');
  B.section('porch light', [door, dining, style], () => lantern(B, 'f1', style, (door.b + dining.a - BRICK) / 2, -0.01, 6.05, -1, 0.65)); // smaller, to fit there
  // Beside the dining room's window, at the end by the patio. There is too little wall above it.
  B.section('floodlights', [dining, back, sideDoor], () => {
    floodlight(B, 'f1', [(dining.a - BRICK + dining.ops[0].a) / 2, dining.f - BRICK, 8], 'E', 42, 32);
    floodlight(B, 'f1', [0, 27.65, 6.4], 'N', 55, 40); floodlight(B, 'f1', [56, (sideDoor.a + sideDoor.b) / 2, 8], 'S', 55, 40);
    const [kitchen, prep] = back.ops; floodlight(B, 'f1', [(kitchen.b + prep.a) / 2, back.f - BRICK, 6.6], 'E', 55, 40);
  });
}
