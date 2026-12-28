import * as THREE from 'three';
import { stonework } from './stonework.js';

// Styles by group. The color goes on everything but the brick and stone.
export const COLUMNS = {
  Square: [['groove', 'Recessed center'], ['square', 'Plain'], ['panels', 'Panels'], ['flutes', 'Fluted'], ['pedestal', 'On a paneled base']],
  Round: [['round', 'Smooth'], ['roundFlutes', 'Fluted'], ['scrolls', 'Fluted with scrolls'], ['turned', 'Turned'], ['twist', 'Spiral']],
  Craftsman: [['taperBrick', 'Tapered on brick'], ['taperStone', 'Tapered on stone'], ['twin', 'Two posts on stone'], ['squareBrick', 'Square on brick'], ['squareStone', 'Square on stone']],
  Timber: [['timber', 'Timber post'], ['braces', 'Straight braces'], ['curves', 'Curved braces'], ['cluster', 'Four posts']],
  Masonry: [['brick', 'Brick'], ['bands', 'Brick with stone bands'], ['stone', 'Stone']],
  Modern: [['steel', 'Slim posts'], ['frame', 'Open frame'], ['slats', 'Slats']],
};
// How many times wider than usual, and how much taller the parts at the top and bottom are.
export const COLUMN_SIZES = { regular: ['Regular', 1], large: ['Large', 1.25], grand: ['Grand', 1.5] };
export const COLUMN_VIEW = { id: 'columnStyle', level: 'all', at: [10, 55.9, 3.9], from: [3, 80, 4.6] };
// The color that "Suits the style" picks. Other styles use the roof trim color.
export const COLUMN_COLORS = Object.fromEntries([['Timber', 'Cedar'], ['Modern', 'Black']].flatMap(([group, color]) => COLUMNS[group].map(([id]) => [id, color])));

// The corners, and the two that frame the front door.
export const PLACES = [1, 12.58, 20.58, 31.92], Y = 55.9;
const G = 'site', FLOOR = -0.3, LOW = FLOOR - 0.02, TOP = 8.5; // from just into the porch floor to the beam. `rise` puts FLOOR at the real porch's height
const LIGHT = 5.9, OUT = 0.02; // height of the lights, and how far their plates sink into the column

// How far out the foremost parts are just below the light, where that is not where the light is.
const FRONT = { twin: 0.2, cluster: 0.46, frame: 0.4, taperBrick: 0.44, taperStone: 0.44 };

// Draws the four porch columns and the one at the back porch, `rear` as [x, y, floor] or null, then a light on each of the middle two. `lantern(x, y, z)` hangs a light of the style `light` on a face at depth y.
// With `number`, the house number goes under the light on the right: `sign(x, y, face)`, where `face` is the front's distance from the middle.
export function columns(B, style, size, light, lantern, number, sign, porch, rear) {
  B.section('porch columns', [style, size, light, number, porch, rear], () => {
    if (rear) column(B, style, size, ...rear); for (const x of PLACES) { const face = column(B, style, size, x, Y, porch); if (x > 5 && x < 28) lantern(x, Y + face - OUT, LIGHT); if (number && x === PLACES[2]) sign(x, Y, (FRONT[style] ?? face / size) * size); }
  });
}

// Returns how far the front face is from the middle, at the height of the light.
function column(B, style, size, x, Y, porch) {
  // Every style is drawn at its usual size. These make it wider, and its foot and top taller, and leave the heights between them alone.
  const marks = [[FLOOR, porch], [0.6, porch + (0.6 - FLOOR) * size], [2.4, 2.4], [6.5, 6.5], [TOP - 0.8, TOP - 0.8 * size], [TOP, TOP]];
  const rise = (z) => { const i = Math.max(1, marks.findIndex(([q], n) => z <= q || n === marks.length - 1)), [[a, c], [b, d]] = [marks[i - 1], marks[i]]; return c + ((z - a) * (d - c)) / (b - a); };
  const part = (m, a, b, c, d, z1, z2) => B.box(G, m, x + a * size, x + b * size, Y + c * size, Y + d * size, rise(z1), rise(z2));
  const box = (m, h, z1, z2, k = h) => part(m, -h, h, -k, k, z1, z2); // h and k are half widths
  const place = (m, g, z, smooth = true, dx = 0, dy = 0) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * size, rise(p.getY(i) + z), p.getZ(i) * size); B.place(G, m, g, x + dx * size, Y + dy * size, 0, smooth); };
  const lathe = (m, pts, dx, dy, seg = 40) => place(m, new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg), 0, true, dx, dy);
  const taper = (m, h1, h2, z1, z2, dx = 0) => place(m, new THREE.CylinderGeometry(h2 * Math.SQRT2, h1 * Math.SQRT2, z2 - z1, 4, 1).rotateY(Math.PI / 4), (z1 + z2) / 2, false, dx);
  // The same piece on all four faces. `a` to `b` runs along a face, and the depths are from the middle.
  const around = (m, a, b, d1, d2, z1, z2) => { part(m, a, b, d1, d2, z1, z2); part(m, a, b, -d2, -d1, z1, z2); part(m, d1, d2, a, b, z1, z2); part(m, -d2, -d1, a, b, z1, z2); };
  const foot = (h = 0.52) => { box('stone', h + 0.1, LOW, -0.02); box('column', h, -0.02, 0.32); box('column', h - 0.05, 0.32, 0.42); };
  const cap = (h = 0.52, z = TOP) => { box('column', h, z - 0.26, z); box('column', h - 0.05, z - 0.36, z - 0.26); if (size > 1) box('column', h - 0.07, z - 0.46, z - 0.41); };
  // Frame with a recessed panel on every face, and a shadow line around the panel.
  const paneled = (h, z1, z2, stiles = 0.11, splits = []) => {
    const e = h - 0.035, zs = [z1, ...splits, z2]; box('column', e, z1, z2);
    for (const [a, b] of [[-h, -h + stiles], [h - stiles, h]]) for (const [c, d] of [[-h, -h + stiles], [h - stiles, h]]) part('column', a, b, c, d, z1, z2);
    zs.forEach((z, i) => { const p = i ? z - stiles / (i < zs.length - 1 ? 2 : 1) : z, q = i < zs.length - 1 ? z + stiles / (i ? 2 : 1) : z; around('column', -h + stiles, h - stiles, e, h, p, q); });
    for (let i = 0; i < zs.length - 1; i++) {
      const p = zs[i] + stiles / (i ? 2 : 1), q = zs[i + 1] - stiles / (i < zs.length - 2 ? 2 : 1), w = h - stiles, t = 0.018;
      around('columnShade', -w, -w + t, e, e + 0.004, p, q); around('columnShade', w - t, w, e, e + 0.004, p, q); around('columnShade', -w, w, e, e + 0.005, q - t, q); around('columnShade', -w, w, e, e + 0.005, p, p + t);
    }
  };
  // Round shaft with hollow flutes between narrow flats.
  const fluted = (r, z1, z2, n = 18) => {
    const s = new THREE.Shape();
    for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const k = Math.max(0, (j - 1) / 7), a = ((i + (j ? 0.16 + 0.84 * k : 0)) * 2 * Math.PI) / n, q = r - (j > 1 ? 0.045 * Math.sin(k * Math.PI) : 0); s.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    place('column', new THREE.ExtrudeGeometry(s, { depth: z2 - z1, bevelEnabled: false }).rotateX(-Math.PI / 2), z1, false);
    lathe('columnShade', [[r - 0.028, z1], [r - 0.028, z2]]); // darkens the bottom of each flute
  };
  const roundBase = (r) => { box('stone', r + 0.26, LOW, -0.02); box('column', r + 0.17, -0.02, 0.16); lathe('column', [[r + 0.15, 0.16], [r + 0.17, 0.22], [r + 0.15, 0.3], [r + 0.07, 0.33], [r + 0.06, 0.38], [r + 0.1, 0.42], [r + 0.08, 0.48], [r, 0.52], [r, 0.6]]); };
  const roundCap = (r, z = TOP) => { box('column', r + 0.17, z - 0.16, z); lathe('column', [[r, z - 0.72], [r + 0.05, z - 0.7], [r + 0.05, z - 0.64], [r, z - 0.62], [r, z - 0.42], [r + 0.04, z - 0.38], [r + 0.13, z - 0.2], [r + 0.14, z - 0.16]]); };
  const rocks = (h, z1, z2) => stonework(B, G, x - h * size, x + h * size, Y - h * size, Y + h * size, rise(z1), rise(z2));
  const pier = (m, h, z) => { const t = z + 0.17 * size; if (m) box(m, h, LOW, z); else rocks(h, LOW, z); box('stone', h + 0.07, z, t); if (size > 1) { box('stone', h + 0.07, LOW, 0); box('stone', h + 0.03, z - 0.06 * size, z); } return t; };
  // Bolted plate at the foot of a post.
  const shoe = (h, dx = 0, dy = 0) => {
    part('metal', dx - h - 0.02, dx + h + 0.02, dy - h - 0.02, dy + h + 0.02, LOW, 0.32);
    for (const s of [-0.5, 0.5]) for (const z of [0.02, 0.2]) part('dark', dx + s * h - 0.03, dx + s * h + 0.03, dy + h + 0.02, dy + h + 0.05, z - 0.03, z + 0.03);
  };
  const sides = x < 5 ? [1] : x > 28 ? [-1] : x < 16 ? [-1] : [1]; // braces hold up the straight beams, and leave the arch clear

  const draw = {
    groove() {
      const c = 0.385, e = 0.12; box('column', c - 0.05, LOW, TOP);
      for (const [p, q] of [[-c, -e], [e, c]]) for (const [r, s] of [[-c, -e], [e, c]]) part('column', p, q, r, s, LOW, TOP);
      box('stone', 0.62, LOW, -0.02); box('column', 0.52, TOP - 0.3, TOP); return c;
    },
    square() { box('column', 0.38, 0.42, TOP - 0.36); foot(0.49); cap(0.49); return 0.38; },
    panels() { paneled(0.42, 0.42, TOP - 0.36, 0.11, [3]); foot(0.53); cap(0.53); return 0.385; },
    flutes() {
      const h = 0.4, n = 5, w = 0.055; box('column', h - 0.03, 0.42, TOP - 0.36); box('column', h, 0.42, 0.8); box('column', h, TOP - 0.8, TOP - 0.36);
      box('columnShade', h - 0.026, 0.8, TOP - 0.8);
      const step = (2 * h - 0.1) / n; for (let i = 0; i <= n; i++) { const a = -h + 0.1 / 2 + i * step; around('column', i ? a - (step - w) / 2 : -h, i < n ? a + (step - w) / 2 : h, h - 0.03, h, 0.8, TOP - 0.8); }
      foot(0.51); cap(0.51); return h;
    },
    pedestal() { const t = 0.15 * size; box('stone', 0.66, LOW, -0.02); box('column', 0.6, -0.02, 0.2); paneled(0.53, 0.2, 2.5, 0.12); box('column', 0.6, 2.5, 2.5 + t); box('column', 0.41, 2.5 + t, 2.5 + 2 * t); box('column', 0.35, 2.5 + 2 * t, TOP - 0.36); cap(0.47); return 0.35; },
    round() { const r = 0.37; roundBase(r); lathe('column', [[r, 0.6], [r, 3], [r * 0.97, 5], [r * 0.88, TOP - 0.72]]); roundCap(r * 0.88); return r * 0.93; },
    roundFlutes() { const r = 0.38; roundBase(r); fluted(r - 0.01, 0.6, TOP - 0.72); roundCap(r - 0.02); return r - 0.01; },
    scrolls() {
      const r = 0.38, z = TOP - 0.38, k = 0.155; roundBase(r); fluted(r - 0.01, 0.6, TOP - 0.62); box('column', r + 0.12, TOP - 0.12, TOP);
      lathe('column', [[r - 0.02, TOP - 0.68], [r + 0.03, TOP - 0.66], [r + 0.03, TOP - 0.6], [r - 0.01, TOP - 0.58], [r + 0.05, TOP - 0.4], [r + 0.06, TOP - 0.2]]);
      part('column', -r + 0.02, r - 0.02, -r - 0.05, r + 0.05, TOP - 0.24, TOP - 0.12);
      for (const s of [-1, 1]) {
        const roll = (m, q, d) => place(m, new THREE.CylinderGeometry(q, q, 2 * (r + d), 32).rotateX(Math.PI / 2), z, false, s * (r + 0.02));
        roll('column', k, 0.05); roll('columnShade', k * 0.76, 0.054); roll('column', k * 0.56, 0.06); roll('columnShade', k * 0.3, 0.064); roll('column', k * 0.17, 0.07);
      }
      return r - 0.01;
    },
    turned() {
      const h = 0.3; box('stone', h + 0.12, LOW, -0.02); box('column', h, -0.02, 2.1); box('column', h, 5.2, TOP); box('column', h + 0.08, TOP - 0.2, TOP); box('column', h + 0.06, -0.02, 0.3);
      const z = (t) => 2.1 + 3.1 * t;
      lathe('column', [[0.3, 0], [0.2, 0.012], [0.2, 0.03], [0.27, 0.045], [0.27, 0.06], [0.17, 0.08], [0.16, 0.1], [0.25, 0.17], [0.29, 0.25], [0.28, 0.33], [0.2, 0.52], [0.16, 0.7], [0.15, 0.86], [0.22, 0.88], [0.24, 0.9], [0.22, 0.92], [0.16, 0.94], [0.17, 0.96], [0.29, 0.99], [0.29, 1]].map(([r, t]) => [r, z(t)])); return h;
    },
    twist() {
      const r = 0.31, z1 = 0.6, z2 = TOP - 0.72, g = new THREE.CylinderGeometry(1, 1, z2 - z1, 48, 96, true), p = g.attributes.position; roundBase(r); roundCap(r);
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), end = Math.min(1, ((z2 - z1) / 2 - Math.abs(y)) / 0.35), q = r - 0.02 + 0.065 * end * Math.sin(3 * a + y * 3.4); p.setX(i, Math.cos(a) * q); p.setZ(i, Math.sin(a) * q); }
      place('column', g, (z1 + z2) / 2); return r + 0.02;
    },
    taperBrick() { const z = pier('pier', 0.68, 2.7); box('column', 0.5, z, z + 0.14 * size); taper('column', 0.46, 0.33, z + 0.14 * size, TOP - 0.3); cap(0.47); return 0.395; },
    taperStone() { const z = pier(null, 0.7, 2.9); box('column', 0.5, z, z + 0.14 * size); taper('column', 0.46, 0.33, z + 0.14 * size, TOP - 0.3); cap(0.47); return 0.395; },
    twin() {
      const z = pier(null, 0.7, 2.9); part('column', -0.56, 0.56, -0.3, 0.3, z, z + 0.16 * size); part('column', -0.58, 0.58, -0.4, 0.4, TOP - 0.24, TOP);
      for (const s of [-1, 1]) part('column', s * 0.34 - 0.18, s * 0.34 + 0.18, -0.2, 0.2, z + 0.16 * size, TOP - 0.24);
      for (const h of [3.7, LIGHT - 0.35, LIGHT + 0.25, 7.6]) part('column', -0.18, 0.18, -0.09, 0.09, h, h + 0.2); part('column', -0.17, 0.17, 0.05, 0.12, LIGHT - 0.55, LIGHT + 1.35); return 0.12;
    },
    squareStone() { const z = pier(null, 0.68, 2.7); box('column', 0.47, z, z + 0.3 * size); box('column', 0.41, z + 0.3 * size, TOP - 0.36); cap(0.5); return 0.41; },
    squareBrick() { const z = pier('pier', 0.62, 2.5); paneled(0.38, z, TOP - 0.36, 0.1); cap(0.49); return 0.345; },
    timber() { box('column', 0.33, 0.3, TOP); shoe(0.33); part('column', -0.62, 0.62, -0.33, 0.33, TOP - 0.36, TOP); return 0.33; },
    braces() { box('column', 0.33, 0.3, TOP); shoe(0.33); for (const s of sides) B.beam(G, 'column', [x + s * 0.24 * size, Y, TOP - 1.95 * size], [x + s * 1.75 * size, Y, TOP + 0.02], 0.4 * size, 0.36 * size); return 0.33; },
    curves() {
      box('column', 0.33, 0.3, TOP); shoe(0.33);
      for (const s of sides) { // quarter ring from the post up to the beam
        const c = 1.75, at = (r, n) => Array.from({ length: 17 }, (_, i) => { const a = ((n ? 16 - i : i) / 16) * (Math.PI / 2); return [x + s * size * (0.3 + c - Math.cos(a) * r), TOP + 0.03 + size * (Math.sin(a) * r - c)]; });
        B.prism(G, 'column', [...at(c), ...at(c - 0.4, true)], Y - 0.18 * size, Y + 0.18 * size);
      }
      return 0.33;
    },
    cluster() {
      const d = 0.31, h = 0.15; for (const a of [-d, d]) for (const b of [-d, d]) { part('column', a - h, a + h, b - h, b + h, 0.3, TOP); shoe(h, a, b); }
      for (const z of [2.2, LIGHT - 0.3, 7.7]) box('column', d + h - 0.06, z, z + 0.3); part('column', -d + h, d - h, d - 0.05, d + 0.09, LIGHT - 0.55, LIGHT + 1.35); return d + 0.09;
    },
    brick() { box('pier', 0.56, 0.3, TOP - 0.42); box('pier', 0.62, LOW, 0.3); box('pier', 0.6, TOP - 0.42, TOP - 0.2); box('column', 0.66, TOP - 0.2, TOP); return 0.56; },
    bands() { box('pier', 0.54, 0.4, TOP - 0.3); box('stone', 0.62, LOW, 0.4); for (const z of [2.6, 7]) box('stone', 0.57, z, z + 0.24); box('stone', 0.6, TOP - 0.42, TOP - 0.18); box('column', 0.66, TOP - 0.18, TOP); return 0.54; },
    stone() { // a cap as wide as the shaft, under a thin molding
      rocks(0.667, 0.6, TOP - 0.52); box('stone', 0.73, LOW, 0.6); box('stone', 0.667, TOP - 0.52, TOP - 0.25); taper('column', 0.667, 0.73, TOP - 0.25, TOP - 0.18); box('column', 0.73, TOP - 0.18, TOP); return 0.667;
    },
    steel() { const h = 0.17; box('column', h, LOW, TOP); box('column', 0.36, LOW, -0.22); box('column', 0.36, TOP - 0.09, TOP); for (const s of [-0.27, 0.27]) for (const t of [-0.27, 0.27]) part('metal', s - 0.03, s + 0.03, t - 0.03, t + 0.03, -0.22, -0.18); return h; },
    frame() {
      const h = 0.4, w = 0.075; for (const a of [-h, h - 2 * w]) for (const b of [-h, h - 2 * w]) part('column', a, a + 2 * w, b, b + 2 * w, LOW, TOP);
      for (const z of [LOW, 2.75, LIGHT - 0.3, TOP - 0.15]) { around('column', -h + 2 * w, h - 2 * w, h - 2 * w, h, z, z + 0.15); } part('column', -0.16, 0.16, h - 0.1, h - 0.02, LIGHT - 0.35, LIGHT + 1.35); return h - 0.02;
    },
    slats() {
      const h = 0.42, n = 5, w = 0.1; box('columnShade', h - 0.12, LOW, TOP); box('column', h + 0.02, LOW, 0.04); box('column', h + 0.02, TOP - 0.24, TOP);
      for (let i = 0; i < n; i++) { const a = -h + ((2 * h - w) * i) / (n - 1); around('column', a, a + w, h - 0.09, h, 0.04, TOP - 0.24); } return h;
    },
  }[style];
  return draw() * size;
}
