import * as THREE from 'three';
import { CEIL, HATCH } from './plan.js';
import { dice } from './shapes.js';

const HIGH = CEIL - 0.04, D = 1.1, H = [0.2, 2.2, 3.05, 4.2, 5.35, 6.5, 7.5], HOLE = 2, LOW = 0.95; // shelf depth and heights, the bay with the door to the garage in its back, and the lowest shelf over the step stool

// Painted white shelves to the ceiling, stocked. The top one is out of reach, so it stays empty. `s` faces the room.
// The first bay, at the outside wall, starts at 3.05 ft so the robot vacuum's dock fits under it and its water tanks can lift out.
// The bay around the door for groceries is open to the floor, so they can be set down there from the garage. Its shelves start above the door.
// The lowest shelves have 23" of height, for a 25 lb bag of rice standing up and for big containers whose lids open in place. The bay after the door is open to the floor under its lowest shelf, for a step stool.
// The last bay, at the kitchen's wall, is wider and has no shelves below 5.35 ft, which leaves room to lift out the vacuum, the wet mop and the broom.
// Without that door (`hatch`), the back is closed and the other bays are all the same.
export function pantry(F, s, u1, u2, hatch = true) {
  const r = dice(53), open = u2 - CLEANING, [h1, h2, head] = hatch ? [-HATCH[1], -HATCH[0], HATCH[3]] : [u2, u2, 0], gap = hatch ? HOLE : -1, edge = hatch ? [u1, (u1 + h1) / 2 - 0.08, h1 - 0.16, h2 + 0.16, (h2 + 0.16 + open) / 2, open, u2] : [...[0, 1, 2, 3, 4].map((i) => u1 + ((open - u1) * i) / 4), u2], n = edge.length - 1, step = n - 3, [up, mop] = tools(u2);
  for (const b of [[u1, h1, 0, 0.04, 0, HIGH - 0.02], ...(hatch ? [[h2, u2, 0, 0.04, 0, HIGH - 0.02], [h1, h2, 0, 0.04, head, HIGH - 0.02]] : [])]) s.box('built', ...b); s.box('builtAcross', u1, u2, 0.03, D, HIGH - 0.1, HIGH); for (const [a, b] of [[edge[1], edge[2]], [edge[step + 1], open]]) s.box('built', a, b, 0, D - 0.08, 0, 0.16);
  for (let i = 0; i <= n; i++) { const u = i === n ? u2 - 0.04 : Math.max(u1 + 0.04, edge[i]); s.box('built', u - 0.04, u + 0.04, 0, D, 0, HIGH - 0.1); }
  const shelf = (a, b, z) => s.box('builtAcross', a, b, 0.03, D + 0.01, z - 0.07, z);
  H.forEach((z, j) => { const [a, b] = [j < 2 ? edge[1] : u1, j < 4 ? open : u2]; if (!j) { shelf(a, edge[2], z); shelf(edge[step + 1], b, z); shelf(edge[step], edge[step + 1], LOW); } else if (z < head) { shelf(a, edge[HOLE], z); shelf(edge[HOLE + 1], b, z); } else shelf(a, b, z); });
  s.box('builtAcross', open, u2, D - 0.05, D + 0.01, H[4] - 0.13, H[4] - 0.07); // stiffens the long shelf
  F.note('pantry', { long: u2 - u1, bays: edge.slice(1, -1).map((e, i) => e - edge[i] - 0.08), cleaning: CLEANING - 0.12, deep: D, high: HIGH, shelves: H, bins: H[1] - 0.07 - H[0], stool: [edge[step + 1] - edge[step] - 0.08, LOW - 0.07], robot: H[2] - 0.07, vacuum: H[4] - 0.13 });
  const jar = (u, z, k) => { const c = ['cream', 'amber', 'boucle', 'rust', 'walnut', 'pearl'][Math.floor(r() * 6)]; s.rod(c, u, D * 0.55, z, z + k * 0.78, 0.18, 14); s.rod('crystal', u, D * 0.55, z + k * 0.78, z + k, 0.18, 14); s.rod('board', u, D * 0.55, z + k, z + k + 0.07, 0.17, 14); };
  const low = [null, bins, ...(hatch ? [null] : []), bottles, rice], high = [cereal, chips, oats, pasta];
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) {
    const a = edge[i] + 0.12, b = edge[i + 1] - 0.12, z = !j && i === step ? LOW : H[j], food = i === 0 && j === 2 ? produce : j === 0 ? low[i] : j === 5 ? high[i % 4] : null, tall = H[j + 1] - z - 0.15, kind = ['jars', 'cans', 'boxes', 'jars', 'dishes'][(i * 2 + j) % 5]; if ((i === gap && z < head) || (i === n - 1 && j < 4) || (i === 0 && j < 2)) continue;
    if (food) food(s, a, b, z);
    else if (kind === 'jars') for (let u = a + 0.24; u < b - 0.15; u += 0.45) jar(u, z, Math.min(tall - 0.05, 0.5 + Math.floor(r() * 3) * 0.12));
    else if (kind === 'cans') for (let u = a + 0.16; u < b - 0.1; u += 0.3) for (let k = 0; k < (r() > 0.35 ? 2 : 1); k++) { s.rod(['rust', 'moss', 'cream', 'denim'][Math.floor(r() * 4)], u, D * 0.6, z + k * 0.37 + 0.03, z + k * 0.37 + 0.33, 0.128, 14); s.rod('bar', u, D * 0.6, z + k * 0.37, z + k * 0.37 + 0.36, 0.125, 14); }
    else if (kind === 'boxes') for (let u = a; u < b - 0.2;) { const t = 0.2 + r() * 0.35, h = Math.min(tall, 0.6 + r() * 0.4); s.box(['rust', 'cream', 'moss', 'boucle', 'denim', 'leather'][Math.floor(r() * 6)], u, Math.min(b, u + t), 0.25, D - 0.12, z, z + h); u += t + 0.03; }
    else for (const u of [a + 0.45, b - 0.5]) for (let k = 0; k < 6; k++) s.rod(k % 2 ? 'porcelain' : 'crock', u, D * 0.52, z + k * 0.07, z + k * 0.07 + 0.055, 0.4, 24);
  }
  dock(s, (u1 + edge[1]) / 2 + 0.02); stool(s, (edge[step] + edge[step + 1]) / 2); upright(s, up); wetMop(s, mop);
}

// ---- Food, each kind filling one shelf from `a` to `b` ----
const fit = (a, b, n, wide) => spread(a, b, Math.min(n, Math.max(1, Math.floor((b - a + 0.06) / wide)))); // up to `n`, as many as there is room for
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
const label = (s, name, u, half, v, z) => s.pic('label' + name, u - half, u + half, v, z, z + half * 0.75);

function produce(s, a, b, z) { // open crates of potatoes and apples
  const r = dice(17), t = 0.04, [v1, v2] = [0.12, D - 0.06], h = 0.56;
  fit(a, b, 2, 1.24).forEach((c, k) => {
    const p = c - 0.61, q = c + 0.61; s.box('slat', p, q, v1, v2, z, z + t);
    for (const y of [z + 0.05, z + 0.31]) { for (const v of [v1, v2 - t]) s.box('slat', p, q, v, v + t, y, y + 0.22); for (const u of [p, q - t]) s.box('slat', u, u + t, v1 + t, v2 - t, y, y + 0.22); }
    for (const u of [p + t, q - t - 0.07]) for (const v of [v1 + t, v2 - t - 0.07]) s.box('slat', u, u + 0.07, v, v + 0.07, z + t, z + h - 0.02);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) for (const y of [0.3, 0.5]) {
      const u = p + 0.17 + i * 0.22 + (r() - 0.5) * 0.05, v = v1 + 0.16 + j * 0.2 + (r() - 0.5) * 0.04, up = z + y + (y > 0.4 ? r() * 0.1 : 0);
      if (k) s.ball(r() > 0.3 ? 'apple' : 'pear', u, v, up, 0.115); else s.put('potato', new THREE.SphereGeometry(0.115, 8, 6).scale(1.35, 0.9, 0.95).rotateY(r() * 3), u, v, up);
    }
  });
}
// Square 22 quart containers, 11 1/4" x 12 1/4" and 15 3/4" tall, each big enough for 25 lb of rice or flour.
function bins(s, a, b, z) {
  spread(a, b, 2).forEach((c, i) => {
    const w = 0.469, [v1, v2] = [0.06, 1.08], h = 1.25; s.round(i ? 'cream' : 'linen', c - w + 0.03, c + w - 0.03, v1 + 0.03, v2 - 0.03, z + 0.02, z + (i ? 0.98 : 1.08), 0.07); s.round('crystal', c - w, c + w, v1, v2, z, z + h, 0.09);
    s.round('denim', c - w - 0.012, c + w + 0.012, v1 - 0.012, v2 + 0.012, z + h - 0.04, z + 1.3, 0.02); s.round('denim', c - w + 0.09, c + w - 0.09, v1 + 0.09, v2 - 0.09, z + h, z + 1.3125, 0.01); label(s, ['Flour', 'Rice'][i], c, 0.3, v2 + 0.004, z + 0.5);
  });
}
// A 25 lb bag of rice, 13" wide and 19" tall, standing beside the sugar.
function rice(s, a, b, z) {
  const c = a + 0.56; s.round('linen', c - 0.54, c + 0.54, 0.2, 0.74, z, z + 1.34, 0.17); s.round('linen', c - 0.5, c + 0.5, 0.43, 0.51, z + 1.2, z + 1.6, 0.035); s.round('apple', c - 0.505, c + 0.505, 0.425, 0.515, z + 1.5, z + 1.53, 0.01); label(s, 'Rice', c, 0.34, 0.744, z + 0.56);
  const u = (c + 0.54 + b) / 2, w = Math.min(0.3, (b - c - 0.54) / 2 - 0.02); s.round('casing', u - w, u + w, 0.3, 0.9, z, z + 0.82, 0.08); s.round('denim', u - w - 0.01, u + w + 0.01, 0.29, 0.91, z + 0.8, z + 0.88, 0.02); label(s, 'Sugar', u, w * 0.8, 0.904, z + 0.34);
}
function bottles(s, a, b, z) { // water, juice and oil, two deep
  const shape = (r, h) => [[0.001, 0], [r * 0.92, 0], [r, 0.03], [r, h * 0.66], [r * 0.4, h * 0.88], [r * 0.4, h * 0.92], [0.001, h * 0.92]];
  for (const v of [0.4, 0.82]) fit(a, b, 6, 0.36).forEach((u, i) => { const [m, h, cap] = i < 2 ? ['crystal', 1.12, 'denim'] : i < 4 ? ['orange', 1.0, 'casing'] : ['oil', 1.08, 'apple']; s.lathe(m, u, v, z, shape(0.17, h)); s.rod(cap, u, v, z + h * 0.9, z + h, 0.08, 14); if (i < 4) s.rod('casing', u, v, z + h * 0.25, z + h * 0.5, 0.173, 20); });
}
function carton(s, m, name, u, half, z, h) { s.box(m, u - half, u + half, 0.62, 0.96, z, z + h); label(s, name, u, half * 0.88, 0.963, z + h * 0.62); s.put('casing', new THREE.CylinderGeometry(half * 0.62, half * 0.62, 0.01, 18).rotateX(Math.PI / 2), u, 0.962, z + h * 0.32); }
function cereal(s, a, b, z) { fit(a, b, 4, 0.6).forEach((u, i) => carton(s, ['orange', 'apple', 'lemon', 'pear'][i], 'Cereal', u, 0.29, z, 0.84)); }
function pasta(s, a, b, z) { fit(a, b, 5, 0.46).forEach((u, i) => carton(s, i % 2 ? 'denim' : 'apple', 'Pasta', u, 0.22, z, 0.76)); }
function bag(w, h, d) { // puffed in the middle and flat where it is sealed at the top and bottom
  const g = new THREE.BoxGeometry(w, h, 1, 6, 10, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = (p.getX(i) / w) * 2, y = (p.getY(i) / h) * 2, puff = Math.sqrt(Math.max(0, 1 - Math.abs(y / 0.86) ** 3)) * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** 3)); p.setX(i, p.getX(i) * (1 - 0.07 * (1 - y * y))); p.setZ(i, Math.sign(p.getZ(i)) * (0.008 + (puff * d) / 2)); }
  g.computeVertexNormals(); return g;
}
function chips(s, a, b, z) { fit(a, b, 4, 0.58).forEach((u, i) => { for (const [v, k] of [[0.36, 1], [0.76, 0]]) s.put(['orange', 'apple', 'pear', 'lemon'][(i + k) % 4], bag(0.56, 0.8, 0.3), u, v, z + 0.4); label(s, 'Chips', u, 0.17, 0.924, z + 0.34); }); }
function oats(s, a, b, z) { fit(a, b, 5, 0.46).forEach((u) => { s.rod('cream', u, 0.72, z, z + 0.7, 0.21, 24); s.rod('apple', u, 0.72, z + 0.7, z + 0.77, 0.218, 24); label(s, 'Oats', u, 0.16, 0.935, z + 0.34); }); }

// ---- Cleaning ----
// The last bay's width, and the middles of the upright vacuum, the wet mop and the broom in it, evenly spaced.
const CLEANING = 3.4, WIDTHS = [0.95, 1, 0.9];
export function tools(u2) { let u = u2 - CLEANING + 0.04; const gap = (CLEANING - 0.12 - WIDTHS.reduce((a, b) => a + b)) / 4; return WIDTHS.map((w) => { const c = u + gap + w / 2; u += gap + w; return c; }); }
// IKEA BOLMEN step stool, white plastic: 17 3/8" wide, 13 3/4" deep and 9 7/8" tall, with sides that slope in and a gray grip on top.
function stool(s, u) {
  const [w, d, h] = [0.724, 0.573, 0.823], v = 0.03 + d, k = 0.8, side = (half, deep, turn) => { // a sloping side with an arch cut in its foot
    const p = new THREE.Shape(), up = h - 0.05, foot = half - 0.17; p.moveTo(-half, 0); p.lineTo(-foot, 0); p.quadraticCurveTo(-foot * 0.86, up * 0.5, 0, up * 0.5); p.quadraticCurveTo(foot * 0.86, up * 0.5, foot, 0); p.lineTo(half, 0); p.lineTo(half * k, up); p.lineTo(-half * k, up); p.closePath();
    const g = new THREE.ExtrudeGeometry(p, { depth: 0.03, bevelEnabled: false, curveSegments: 10 }), at = g.attributes.position; for (let i = 0; i < at.count; i++) at.setZ(i, at.getZ(i) - 0.03 + deep * (1 - (at.getY(i) / up) * (1 - k))); g.computeVertexNormals(); return g.rotateY(turn);
  };
  for (const turn of [0, Math.PI]) { s.put('porcelain', side(w, d, turn), u, v, 0); s.put('porcelain', side(d, w, turn + Math.PI / 2), u, v, 0); }
  s.round('porcelain', u - w * k - 0.02, u + w * k + 0.02, v - d * k - 0.02, v + d * k + 0.02, h - 0.09, h - 0.008, 0.035); s.round('dockGray', u - w * k + 0.07, u + w * k - 0.07, v - d * k + 0.07, v + d * k - 0.07, h - 0.03, h, 0.012);
}
// Upright wet mop vacuum, 46" tall, 12" wide and 10.5" deep, on its tray.
function wetMop(s, u) {
  s.name('wetMop', u - 0.5, u + 0.5, 0.05, 0.97, 0, 3.84); const v = 0.5; s.round('charcoal', u - 0.5, u + 0.5, v - 0.42, v + 0.455, 0.01, 0.1, 0.03);
  s.round('casing', u - 0.46, u + 0.46, v - 0.36, v + 0.4, 0.1, 0.36, 0.08); s.round('blackGlass', u - 0.4, u + 0.4, v + 0.2, v + 0.43, 0.14, 0.32, 0.06); s.box('pear', u - 0.36, u + 0.36, v + 0.05, v + 0.12, 0.35, 0.368);
  s.round('charcoal', u - 0.14, u + 0.14, v - 0.22, v + 0.06, 0.3, 0.62, 0.05);
  s.round('casing', u - 0.27, u + 0.27, v - 0.32, v + 0.12, 0.55, 2.2, 0.1); s.round('smoke', u - 0.21, u + 0.21, v - 0.02, v + 0.26, 0.68, 1.42, 0.09); s.round('charcoal', u - 0.22, u + 0.22, v - 0.02, v + 0.27, 1.38, 1.52, 0.05); // dirty water tank
  s.round('pear', u - 0.15, u + 0.15, v + 0.1, v + 0.14, 1.66, 2.02, 0.02); s.round('crystal', u - 0.2, u + 0.2, v - 0.4, v - 0.24, 1.2, 2.1, 0.05);
  s.rod('steel', u, v - 0.12, 2.15, 3.15, 0.05); s.round('charcoal', u - 0.08, u + 0.08, v - 0.2, v - 0.04, 3.05, 3.3, 0.04);
  for (const k of [-1, 1]) s.beam('charcoal', [u, v - 0.12 + k * 0.1, 3.25], [u, v - 0.12 + k * 0.13, 3.75], 0.07); s.round('charcoal', u - 0.04, u + 0.04, v - 0.29, v + 0.05, 3.72, 3.833, 0.035); s.box('pear', u - 0.02, u + 0.02, v + 0.045, v + 0.056, 3.4, 3.55);
}
// Shark Navigator Lift-Away, a corded upright vacuum: 11.4" wide, 15" deep and 45.5" tall.
function upright(s, u) {
  const v = 0.42, tube = (m, pts, r, closed = false) => s.put(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), 28, r, 7, closed), u, 0, 0); // points are across, up and out from the wall
  s.name('vacuum', u - 0.48, u + 0.48, 0.05, 1.31, 0, 3.8); s.round('canBlue', u - 0.475, u + 0.475, 0.72, 1.29, 0.04, 0.3, 0.09); s.round('charcoal', u - 0.47, u + 0.47, 1.1, 1.307, 0.03, 0.14, 0.03); s.round('smoke', u - 0.3, u + 0.3, 0.86, 1.16, 0.26, 0.315, 0.03); for (const k of [-1, 1]) s.box('lamp', u + k * 0.3 - 0.07, u + k * 0.3 + 0.07, 1.27, 1.294, 0.17, 0.2);
  s.round('charcoal', u - 0.17, u + 0.17, 0.3, 0.85, 0.1, 0.32, 0.08); s.round('charcoal', u - 0.12, u + 0.12, 0.2, 0.5, 0.2, 0.5, 0.05); for (const k of [-1, 1]) { s.put('charcoal', new THREE.CylinderGeometry(0.17, 0.17, 0.08, 28).rotateZ(Math.PI / 2), u + k * 0.3, 0.32, 0.17); s.put('bar', new THREE.CylinderGeometry(0.08, 0.08, 0.09, 20).rotateZ(Math.PI / 2), u + k * 0.3, 0.32, 0.17); } s.beam('charcoal', [u - 0.3, 0.32, 0.17], [u + 0.3, 0.32, 0.17], 0.06);
  s.round('canBlue', u - 0.27, u + 0.27, v - 0.24, v + 0.25, 0.42, 1.0, 0.12); for (let i = 0; i < 5; i++) s.box('charcoal', u - 0.13, u + 0.13, v + 0.24, v + 0.254, 0.58 + i * 0.055, 0.605 + i * 0.055);
  s.rod('bar', u, v, 1.0, 1.72, 0.11, 24); s.rod('smoke', u, v, 0.99, 1.74, 0.23, 32); s.rod('charcoal', u, v, 1.72, 1.84, 0.24, 32); s.round('canBlue', u - 0.22, u + 0.22, v - 0.22, v + 0.2, 1.82, 2.08, 0.1);
  tube('charcoal', [[0, 1.98, v + 0.16], [0, 2.06, v + 0.3], [0, 1.9, v + 0.36], [0, 1.74, v + 0.24]], 0.032); // carry handle
  s.round('charcoal', u - 0.1, u + 0.1, 0.07, 0.22, 0.45, 2.25, 0.04); s.rod('steel', u, 0.18, 2.2, 3.25, 0.052, 18); s.round('canBlue', u - 0.075, u + 0.075, 0.1, 0.26, 3.1, 3.32, 0.04);
  s.put('charcoal', new THREE.TorusGeometry(0.16, 0.038, 7, 22).rotateY(Math.PI / 2).scale(1, 1.25, 1), u, 0.262, 3.543);
  tube('dark', [[0.03, 3.14, 0.2], [0.18, 3.02, 0.22], [0.3, 2.6, 0.26], [0.33, 1.9, 0.3], [0.33, 1.2, 0.32], [0.3, 0.82, 0.36], [0.22, 0.7, 0.38]], 0.05); // hose
  for (let i = 0; i < 4; i++) tube('dark', [[-0.05 - i * 0.012, 2.92 + i * 0.015, 0.12], [-0.14 - i * 0.012, 2.8, 0.13 + i * 0.012], [-0.15 - i * 0.012, 2.5, 0.13 + i * 0.012], [-0.06 - i * 0.012, 2.36 - i * 0.015, 0.12], [-0.03, 2.64, 0.11]], 0.012, true); // cord on its two hooks
  for (const y of [2.42, 2.88]) s.round('charcoal', u - 0.12, u + 0.04, 0.09, 0.2, y - 0.025, y + 0.025, 0.02);
}
// Roborock Saros 20, a robot vacuum and mop: 14" across and 3.1" tall, parked in a dock 15" wide, 18.7" deep and 19.2" tall.
export function dock(s, u, name = 'robot') {
  const h = 0.625, v1 = 0.05, v2 = v1 + 1.558, face = 1.12, up = 0.5, top = 1.601, r = 0.579, v = v2 - r - 0.03;
  s.name(name, u - h, u + h, v1, v2, 0, top); s.round('dark', u - h + 0.01, u + h - 0.01, v1, v2, 0, 0.035, 0.012); for (const k of [-1, 1]) for (let i = 0; i < 9; i++) s.box('bar', u + k * 0.49 - 0.09, u + k * 0.49 + 0.09, v2 - 0.36 + i * 0.036, v2 - 0.352 + i * 0.036, 0.034, 0.038);
  s.box('dark', u - h + 0.04, u + h - 0.04, v1, v1 + 0.3, 0.02, up + 0.05); for (const k of [-1, 1]) s.box('dark', u + k * (h - 0.05) - 0.03, u + k * (h - 0.05) + 0.03, v1 + 0.05, face - 0.1, 0.02, up + 0.05);
  s.round('dark', u - h + 0.02, u + h - 0.02, v1, face - 0.03, up, top - 0.012, 0.07);
  const p = new THREE.Shape(), c = 0.09, [a, b] = [top - up, h]; p.moveTo(-b + c, 0); p.lineTo(b - c, 0); p.quadraticCurveTo(b, 0, b, c); p.lineTo(b, a - c); p.quadraticCurveTo(b, a, b - c, a); p.lineTo(-b + c, a); p.quadraticCurveTo(-b, a, -b, a - c); p.lineTo(-b, c); p.quadraticCurveTo(-b, 0, -b + c, 0);
  s.put('dockGray', new THREE.ExtrudeGeometry(p, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelOffset: -0.012, bevelSegments: 2, curveSegments: 8 }), u, face - 0.06, up, false);
  s.box('dark', u - h + 0.004, u + h - 0.004, face - 0.02, face - 0.001, up + 0.4, up + 0.408); s.box('lamp', u - 0.03, u + 0.03, face - 0.02, face, up + 0.4, up + 0.408); s.pic('roborock', u - 0.11, u + 0.11, face + 0.001, up + 0.305, up + 0.385);
  s.lathe('dark', u, v, 0.05, [[0.001, 0], [r - 0.04, 0], [r, 0.03], [r, 0.15], [r - 0.02, 0.175], [0.001, 0.175]], 48); s.lathe('blackGlass', u, v, 0.225, [[0.001, 0], [r - 0.03, 0], [r - 0.035, 0.026], [r - 0.07, 0.036], [0.001, 0.036]], 48);
  for (const k of [0, 1]) s.rod('bar', u, v + 0.28 + k * 0.06, 0.258, 0.2635, 0.017, 16); s.round('blackGlass', u - 0.13, u + 0.13, v + r - 0.08, v + r + 0.006, 0.1, 0.18, 0.012); s.box('bar', u - 0.1, u - 0.05, v + r, v + r + 0.009, 0.125, 0.145);
}
// Corn broom, hanging from its clip with its bristles at `BROOM`.
export const BROOM = 0.5;
export function broom(s) {
  const v = 0.2, z = BROOM; s.lathe('straw', 0, v, z, [[0.001, 0], [0.45, 0], [0.4, 0.45], [0.34, 0.75], [0.2, 0.98], [0.07, 1.12], [0.001, 1.12]], 28, 0.36);
  for (let i = -5; i <= 5; i++) { const k = i / 5, d = (r) => v + 0.36 * r * Math.sqrt(1 - (k * 0.94) ** 2) + 0.002; s.beam('slat', [k * 0.94 * 0.45, d(0.45), z], [k * 0.94 * 0.34, d(0.34), z + 0.75], 0.012); }
  for (const [y, r] of [[0.55, 0.386], [0.68, 0.36]]) s.lathe('apple', 0, v, z + y, [[r - 0.02, 0], [r + 0.008, 0], [r + 0.002, 0.03], [r - 0.02, 0.03]], 28, 0.37); s.rod('apple', 0, v, z + 1.06, z + 1.2, 0.062, 14);
  s.rod('walnut', 0, v, z + 1.1, z + 4.55, 0.042, 12); s.ball('walnut', 0, v, z + 4.55, 0.043);
}
export function broomClip(s) {
  s.round('bronze', -0.13, 0.13, 0, 0.04, BROOM + 4.08, BROOM + 4.32, 0.02); for (const k of [-1, 1]) s.beam('bronze', [k * 0.065, 0.03, BROOM + 4.2], [k * 0.065, 0.25, BROOM + 4.2], 0.035);
}
