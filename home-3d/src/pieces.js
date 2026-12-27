import * as THREE from 'three';
import { roundedBox, sphere, lathed } from './builder.js';
import { fronts } from './cabinets.js';
import { CEIL } from './plan.js';
import { shapes, cushion, pillow, dice } from './shapes.js';
import { appliance } from './appliances.js';

const FRONT = 0, RIGHT = Math.PI / 2, REAR = Math.PI, LEFT = -Math.PI / 2;
export const FACING = { FRONT, RIGHT, REAR, LEFT }; // which way a piece faces

const CLOTHES = ['cream', 'rust', 'moss', 'couch', 'denim', 'charcoal', 'linen', 'boucle', 'denim', 'cream'];
// Rev-A-Shelf CB-241411CR closet basket: width (and opening), depth and height. Each needs 11 1/2" of height.
const BASKET = [24 / 12, 14 / 12, 11 / 12];
export const PANEL = 0.125; // thickness of closet panels
export const SHELF = 3.45, HIGH = 7; // closet shelves that line up from one section to the next: above the baskets and low rods, and above the high rods
export const ROD = HIGH - 0.24, SHOES = 1.3; // the high rods, and the shoe shelf under long clothes
export const REACH = 68 / 12; // the rods for dresses in the kids' closets
const COVERS = ['rust', 'moss', 'cream', 'denim', 'charcoal', 'leather', 'couch', 'linen'];

// Whole pieces of furniture for one floor. `base` is the floor height and `style` the cabinet hardware.
// Soap pump built into a counter at height `z`.
export function soapPump(s, u, v, z) {
  s.rod('bronze', u, v, z, z + 0.03, 0.085); s.rod('bronze', u, v, z, z + 0.24, 0.05); s.rod('bronze', u, v, z + 0.24, z + 0.31, 0.022); s.rod('bronze', u, v, z + 0.3, z + 0.37, 0.055);
  s.beam('bronze', [u, v, z + 0.335], [u, v + 0.46, z + 0.335], 0.042); s.rod('bronze', u, v + 0.44, z + 0.27, z + 0.356, 0.021);
}
// Delta Essa 9113T-DST pull-down touch faucet: 15 3/4" tall with a 9 1/4" reach. Sizes are in inches.
export function essa(s, u, v, z) {
  const tilt = 0.318, R = 4.15, high = 11.05, N = 36, out = [-Math.cos(tilt), Math.sin(tilt)], seam = [high + R * Math.sin(tilt) + 0.8 * out[0], R + R * Math.cos(tilt) + 0.8 * out[1]];
  const put = (m, g) => s.put(m, g.scale(1 / 12, 1 / 12, 1 / 12), u, v, z), turned = (pts, n = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n), at = (a) => new THREE.Vector3(0, high + R * Math.sin(a), R - R * Math.cos(a));
  put('bronzeShade', turned([[0.001, 0], [1.17, 0], [1.17, 0.06], [1.06, 0.3], [1.02, 0.5], [0.001, 0.5]]));
  put('bronze', turned([[0.001, 0.5], [0.98, 0.5], [0.97, 1.5], [0.95, 2.6], [0.91, 3.6], [0.83, 4.7], [0.72, 6], [0.62, 7.3], [0.565, 8.28], [0.53, 8.3]])); put('bronzeShade', turned([[0.545, 8.29], [0.545, 8.35]]));
  // The spout goes straight up, over, and down at a slant.
  const path = new THREE.CurvePath(); path.add(new THREE.LineCurve3(new THREE.Vector3(0, 8.34, 0), at(0))); path.add(new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => at(((Math.PI - tilt) * i) / 24)))); path.add(new THREE.LineCurve3(at(Math.PI - tilt), new THREE.Vector3(0, ...seam))); put('bronze', new THREE.TubeGeometry(path, N, 0.56, 16));
  const head = (m, g) => put(m, g.rotateX(-tilt).translate(0, ...seam)); head('bronzeShade', turned([[0.001, -0.05], [0.545, -0.05], [0.545, 0.01], [0.001, 0.01]]));
  head('bronze', turned([[0.78, -2.98], [0.86, -2.99], [0.885, -2.94], [0.86, -2.5], [0.78, -1.7], [0.67, -0.8], [0.59, -0.2], [0.57, -0.04], [0.001, -0.04]])); head('bronzeShade', turned([[0.001, -2.94], [0.8, -2.94], [0.8, -2.85], [0.001, -2.85]])); head('bronzeShade', roundedBox(0.42, 1.25, 0.34, 2, 0.08).rotateX(0.1).translate(0, -1.3, -0.77));
  const hub = (m, r, a, b) => put(m, new THREE.CylinderGeometry(r, r, b - a, 20).rotateZ(Math.PI / 2).translate((a + b) / 2, 3, 0)); hub('bronze', 0.76, 0.5, 1.9); hub('bronzeShade', 0.73, 1.9, 1.98); hub('bronze', 0.8, 1.98, 2.98); hub('bronze', 0.75, 2.98, 3.02);
  const lever = turned([[0.001, 3.6], [0.17, 3.6], [0.175, 4.6], [0.21, 5.6], [0.27, 6.6], [0.001, 6.6]], 12), p = lever.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 6.5) p.setY(i, 6.6 - p.getX(i) * 0.55); put('bronze', lever.translate(2.72, 0, 0)); // its top is cut at a slant
}
export function pieces(B, G, base, style) {
  const S = shapes(B, G);

  // A place to build one piece. `u` runs across it, `v` comes out from its back, and `z` is up from the floor.
  const spot = (x, y, turn = FRONT, z0 = 0) => {
    const c = Math.cos(turn), s = Math.sin(turn), h = base + z0, X = (u, v) => [x + u * c + v * s, y - u * s + v * c];
    const put = (m, geo, u, v, z, smooth = true) => B.place(G, m, geo.rotateY(turn), ...X(u, v), h + z, smooth);
    const mid = (a, b) => (a + b) / 2;
    const box = (m, u1, u2, v1, v2, z1, z2) => { if (u2 - u1 > 1e-4 && v2 - v1 > 1e-4 && z2 - z1 > 1e-4) put(m, new THREE.BoxGeometry(u2 - u1, z2 - z1, v2 - v1), mid(u1, u2), mid(v1, v2), mid(z1, z2), false); };
    const round = (m, u1, u2, v1, v2, z1, z2, r = 0.03) => put(m, roundedBox(u2 - u1, z2 - z1, v2 - v1, r > 0.07 ? 2 : 1, Math.min(r, (u2 - u1) / 2, (v2 - v1) / 2, (z2 - z1) / 2)), mid(u1, u2), mid(v1, v2), mid(z1, z2));
    const lathe = (m, u, v, z, pts, n = 20, long = 1) => put(m, lathed(pts, n).scale(1, 1, long), u, v, z);
    const rod = (m, u, v, z1, z2, r, n = 12) => lathe(m, u, v, z1, [[0.001, 0], [r, 0], [r, z2 - z1], [0.001, z2 - z1]], n);
    const ball = (m, u, v, z, r) => put(m, sphere(r), u, v, z);
    const beam = (m, p, q, w, t) => B.beam(G, m, [...X(p[0], p[1]), h + p[2]], [...X(q[0], q[1]), h + q[2]], w, t);
    const wire = (m, p, q, w) => B.wire(G, m, [...X(p[0], p[1]), h + p[2]], [...X(q[0], q[1]), h + q[2]], w);
    const soft = (m, u1, u2, v1, v2, z1, z2, r = 0.1, crown = 0.04, tilt = 0) => { const g = cushion(u2 - u1, z2 - z1, v2 - v1, r, crown, 6); if (tilt) g.rotateX(tilt); put(m, g, mid(u1, u2), mid(v1, v2), mid(z1, z2)); };
    const toss = (m, u, v, z, size, lean = -0.3, spin = 0) => { const g = pillow(size, 0.45, 12); g.rotateY(-Math.PI / 2 + spin); g.rotateX(lean); put(m, g, u, v, z + size * 0.46); };
    // A picture that fills its frame.
    const pic = (m, u1, u2, v, z1, z2) => B.decal(G, m, [[u1, z1, 0, 0], [u2, z1, 1, 0], [u2, z2, 1, 1], [u1, z2, 0, 1]].map(([u, z, a, b]) => ({ p: [...X(u, v), h + z], uv: [a, b] })));
    const works = (v, open) => appliance(B, (a, d) => X(a, v + d), h, { put: Object.assign((m, u1, u2, d1, d2, z1, z2) => box(m, u1, u2, v + d1, v + d2, z1, z2), { group: G }), turn: (m, u, d, z, pts) => lathe(m, u, v + d, z, pts) }, open);
    // Cabinet fronts standing at depth `at`, matching the kitchen.
    const cab = (at, { deep = at - 0.02, fill, finish, pulls = style } = {}) => fronts(B, G, pulls, {
      put: (m, u1, u2, d1, d2, z1, z2, shape = box, r) => shape(m, u1, u2, at + d1, at + d2, z1, z2, r),
      mount: (m, geo, u, d, z, smooth) => put(m, geo, u, at + d, z, smooth), round, fine: false, at: (u, d) => X(u, at + d), up: h, deep, fill, finish,
    });
    // A place to sit, with the hips at (u, v) on a seat `z` high. `feet` is how far in front of the hips the feet are, and their height.
    const sit = (u, v, z, feet = [1.45, 0], lean = -0.12, lid = false) => B.use({ kind: 'sit', at: X(u, v), z: h + z, floor: h, face: [s, c], feet, lean, lid }); // a seat that is also a `lid` opens instead when someone looks down at it
    // Marks the space of an appliance in `products.js`.
    const name = (id, u1, u2, v1, v2, z1, z2) => B.name(id, G, X(u1, v1), X(u2, v2), h + z1, h + z2);
    return { sit, name, X, up: (z) => h + z, put, box, round, lathe, rod, ball, beam, wire, soft, toss, pic, cab, works };
  };

  const legs = (s, m, w, v1, v2, z, r = 0.09) => { for (const u of [-w / 2, w / 2]) for (const v of [v1, v2]) s.beam(m, [u, v, z], [u, v, 0], r); };

  // ---- Small things ----
  function lamp(s, u, v, z, m = 'clay', k = 1) {
    s.lathe(m, u, v, z, [[0.001, 0], [0.16, 0], [0.19, 0.03], [0.27, 0.22], [0.25, 0.42], [0.1, 0.62], [0.06, 0.7], [0.001, 0.7]].map(([r, h]) => [r * k, h * k]));
    s.rod('brass', u, v, z + 0.68 * k, z + 0.95 * k, 0.022, 8); s.lathe('shade', u, v, z + 0.82 * k, [[0.42, 0], [0.32, 0.58], [0.312, 0.58], [0.41, 0]].map(([r, h]) => [r * k, h * k]), 24);
  }
  function books(s, u1, u2, v, z, tall, r, deep = 0.62) { // a standing row, with the spines at `v`
    for (let u = u1; u < u2 - 0.05;) { const w = Math.min(0.07 + r() * 0.11, u2 - u), h = tall * (0.72 + r() * 0.28); s.box(COVERS[Math.floor(r() * COVERS.length)], u + 0.004, u + w - 0.004, v - deep, v - r() * 0.06, z, z + h); u += w; }
  }
  function stack(s, u, v, z, r, n = 3, k = 1) { for (let i = 0; i < n; i++) { const g = new THREE.BoxGeometry(0.72 * k, 0.09, 0.52 * k).rotateY((r() - 0.5) * 0.4); s.put(COVERS[Math.floor(r() * COVERS.length)], g, u, v, z + 0.045 + i * 0.092, false); } }
  function basket(s, u1, u2, v1, v2, z, h, m = 'basket') { s.round(m, u1, u2, v1, v2, z, z + h, 0.07); s.round('slatBack', (u1 + u2) / 2 - 0.16, (u1 + u2) / 2 + 0.16, v2 - 0.01, v2 + 0.012, z + h * 0.68, z + h * 0.82, 0.01); }
  function folded(s, u, v, z, w, d, n, r, set = CLOTHES) { for (let i = 0; i < n; i++) s.round(set[Math.floor(r() * set.length)], u - w / 2, u + w / 2, v - d / 2, v + d / 2, z + i * 0.13, z + i * 0.13 + 0.125, 0.045); }
  function shoes(s, u, v, z, m) { for (const d of [-0.17, 0.17]) { s.round(m, u + d - 0.14, u + d + 0.14, v - 0.42, v + 0.42, z, z + 0.16, 0.05); s.round(m, u + d - 0.13, u + d + 0.13, v - 0.42, v - 0.02, z + 0.1, z + 0.34, 0.05); } }
  function vase(s, u, v, z, k = 0.5, tall = 0.9, n = 4) { S.vase(...s.X(u, v), s.up(z), k, tall, n); }
  function pot(s, u, v, z, r = 0.16, m = 'clay') { S.plant(...s.X(u, v), s.up(z), r, m); }
  function art(s, m, w, h, z, u = 0, frame = 'mantel') { // hung on the wall, with a cream mat
    s.round(frame, u - w / 2, u + w / 2, 0.01, 0.1, z - h / 2, z + h / 2, 0.015); s.box('pearl', u - w / 2 + 0.07, u + w / 2 - 0.07, 0.09, 0.105, z - h / 2 + 0.07, z + h / 2 - 0.07);
    const e = 0.07 + Math.min(w, h) * 0.12; s.pic(m, u - w / 2 + e, u + w / 2 - e, 0.11, z - h / 2 + e, z + h / 2 - e);
  }
  function mirror(s, u, w, z1, z2, frame = 'brass') { s.round(frame, u - w / 2, u + w / 2, 0.01, 0.09, z1, z2, 0.04); s.box('mirror', u - w / 2 + 0.06, u + w / 2 - 0.06, 0.08, 0.1, z1 + 0.06, z2 - 0.06); }
  function sconce(s, u, z) { s.round('brass', u - 0.08, u + 0.08, 0.01, 0.05, z - 0.3, z + 0.3, 0.02); s.beam('brass', [u, 0.03, z - 0.12], [u, 0.3, z - 0.12], 0.035); s.lathe('shade', u, 0.3, z - 0.14, [[0.17, 0], [0.12, 0.42], [0.115, 0.42], [0.165, 0]]); }
  function towel(s, u, w, z, m = 'cream') { // on a brass bar
    for (const k of [-1, 1]) s.beam('bronze', [u + k * w / 2, 0, z], [u + k * w / 2, 0.24, z], 0.04); s.beam('bronze', [u - w / 2, 0.22, z], [u + w / 2, 0.22, z], 0.04);
    s.round(m, u - w * 0.34, u + w * 0.34, 0.18, 0.27, z - 1.5, z + 0.035, 0.04); s.round(m, u - w * 0.34, u + w * 0.34, 0.12, 0.2, z - 1.1, z + 0.03, 0.04);
  }
  // A hand towel pulled through a closed ring, so that it cannot slide off. `z` is the top of the ring.
  function towelRing(s, u, z, m = 'cream') {
    const r = 0.25, v = 0.17, low = z - 2 * r; s.put('bronze', new THREE.CylinderGeometry(0.085, 0.085, 0.03, 24).rotateX(Math.PI / 2), u, 0.015, z); s.beam('bronze', [u, 0.02, z], [u, v + 0.02, z], 0.045); s.put('bronze', new THREE.TorusGeometry(r, 0.018, 10, 40), u, v, z - r);
    for (const [out, long] of [[0.045, 1.15], [-0.045, 0.95]]) { // the front and back halves, gathered at the ring and wider below it
      const g = cushion(0.8, long, 0.07, 0.03, 0, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const down = Math.max(0, 0.5 - p.getY(i) / long), x = p.getX(i); p.setXYZ(i, x * (0.42 + 0.58 * down ** 0.8), p.getY(i), p.getZ(i) + Math.cos(x * 23.5) * (0.034 - 0.016 * down)); }
      g.computeVertexNormals(); s.put(m, g, u, v + out, low + 0.05 - long / 2);
    }
  }
  // One hook, `z` high.
  function hook(s, u, z) { s.put('bronze', new THREE.CylinderGeometry(0.085, 0.085, 0.03, 24).rotateX(Math.PI / 2), u, 0.03, z); s.beam('bronze', [u, 0.03, z], [u, 0.17, z - 0.03], 0.045); s.beam('bronze', [u, 0.17, z - 0.045], [u, 0.2, z + 0.06], 0.045); }
  // A bath towel gathered on a hook.
  function towelHook(s, u, z, m = 'cream') {
    hook(s, u, z); for (const [out, long] of [[0.13, 2.5], [0.08, 2.1]]) {
      const g = cushion(0.72, long, 0.08, 0.035, 0, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const down = Math.max(0, 0.5 - p.getY(i) / long), x = p.getX(i); p.setXYZ(i, x * (0.24 + 0.76 * down ** 0.6), p.getY(i), p.getZ(i) + Math.cos(x * 26) * (0.04 - 0.02 * down)); }
      g.computeVertexNormals(); s.put(m, g, u, out, z + 0.04 - long / 2);
    }
  }
  // A hand shower with its head at (u, v, z), and its hose along `hose`, from the handle to the wall or the deck.
  function handShower(s, u, v, z, hose) {
    s.beam('bronze', [u, v, z - 0.4], [u, v + 0.06, z + 0.16], 0.07); s.put('bronze', new THREE.CylinderGeometry(0.16, 0.13, 0.07, 24).rotateX(Math.PI / 2 - 0.5), u, v + 0.11, z + 0.2);
    const path = new THREE.CatmullRomCurve3([[u, v, z - 0.38], ...hose].map(([a, b, c]) => new THREE.Vector3(a, c, b))); s.put('bronze', new THREE.TubeGeometry(path, 40, 0.02, 8), 0, 0, 0);
  }
  function rug(x1, x2, y1, y2, m, edge = 'rugEdge') { S.box(edge, x1, x2, y1, y2, base + 0.021, base + 0.04); S.box(m, x1 + 0.16, x2 - 0.16, y1 + 0.16, y2 - 0.16, base + 0.03, base + 0.055); }
  function patternRug(x1, x2, y1, y2) {
    S.box('rugEdge', x1, x2, y1, y2, base + 0.021, base + 0.04);
    const long = x2 - x1 > y2 - y1; B.decal(G, 'rug', [[x1, y2, 0, 0], [x2, y2, 1, 0], [x2, y1, 1, 1], [x1, y1, 0, 1]].map(([x, y, u, v]) => ({ p: [x, y, base + 0.045], uv: long ? [v, u] : [u, v] })));
  }
  function tree(x, y, tall = 5.2, pots = 'basket') { // potted olive tree
    const r = dice(Math.round(x * 7 + y * 3) + 5), s = spot(x, y); s.lathe(pots, 0, 0, 0, [[0.001, 0], [0.5, 0], [0.62, 0.35], [0.58, 1.05], [0.52, 1.05], [0.5, 0.9], [0.001, 0.9]]);
    s.beam('walnut', [0, 0, 0.9], [0.05, 0.04, tall * 0.62], 0.09);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, q = 0.4 + r() * 0.5, z = tall * (0.6 + 0.05 * i), end = [Math.cos(a) * q, Math.sin(a) * q, Math.min(tall, z + 0.3)]; s.beam('walnut', [0.04, 0.03, tall * (0.42 + i * 0.022)], end, 0.03);
      for (let j = 0; j < 9; j++) { const g = new THREE.SphereGeometry(0.17, 4, 3).scale(0.45, 1, 0.16).rotateZ((r() - 0.5) * 2.6).rotateY(r() * 6), t = 0.45 + r() * 0.62; s.put('olive', g, end[0] * t + (r() - 0.5) * 0.4, end[1] * t + (r() - 0.5) * 0.4, tall * 0.55 + (end[2] - tall * 0.55) * t + (r() - 0.3) * 0.4); }
    }
  }

  // ---- Bedrooms ----
  // `v` = 0 is the wall behind the headboard. A twin is trimmed closer, to stand with one side against a wall.
  function bed(x, y, turn, { w = 4.5, l = 6.25, cover = 'cream', throwOver = 'rust', accents = ['rust', 'moss'], head = 'couch' } = {}) {
    const s = spot(x, y, turn), h = w / 2, wood = head === 'mantel' || head === 'walnut', tall = wood ? 3.5 : 4.3, twin = w < 4, lip = twin ? 0 : 0.08, over = twin ? 0.05 : 0.12;
    if (wood) {
      for (const k of [-1, 1]) s.round(head, k * h - 0.1 + k * lip, k * h + 0.1 + k * lip, 0.06, 0.28, 0, tall, 0.04); s.round(head, -h - 0.1, h + 0.1, 0.05, 0.29, tall - 0.2, tall, 0.04);
      const n = Math.round(w / 0.42); for (let i = 0; i < n; i++) s.round(head, -h + (i * w) / n + 0.02, -h + ((i + 1) * w) / n - 0.02, 0.1, 0.22, 0.9, tall - 0.18, 0.02);
    } else { s.round(head, -h - lip - 0.08, h + lip + 0.08, 0.05, 0.26, 0.1, tall, 0.08); const n = Math.round(w / 0.8), e = h + lip + 0.04; for (let i = 0; i < n; i++) s.soft(head, -e + (i * 2 * e) / n, -e + ((i + 1) * 2 * e) / n, 0.18, 0.46, 0.9, tall - 0.04, 0.1, 0.04); }
    const v0 = 0.45, v1 = v0 + l, side = wood ? head : 'couch';
    s.round(side, -h - 0.1, h + 0.1, v0 - 0.2, v1 + 0.1, 0.5, 1.02, 0.05); legs(s, 'walnut', w - 0.3, v0 + 0.2, v1 - 0.2, 0.52, 0.16);
    s.soft('linen', -h, h, v0, v1, 0.98, 1.72, 0.12, 0.02); // mattress
    s.soft(cover, -h - over, h + over, v0 + 1.9, v1 + 0.13, 0.92, 1.96, 0.15, 0.05); s.soft('linen', -h - over + 0.02, h + over - 0.02, v0 + 1.6, v0 + 2.5, 1.45, 2.02, 0.1, 0.03);
    if (throwOver) s.soft(throwOver, -h - over - 0.05, h + over + 0.05, v1 - 1.65, v1 - 0.4, 0.88, 2.04, 0.13, 0.05);
    // Someone lying down gets in from the nearest open side. The sleeping pillows go flat under the head, and the small ones move down beside the legs.
    const hips = v0 + 3.3, [X0, X1] = [s.X(0, 0), s.X(1, 0)], across = [X1[0] - X0[0], X1[1] - X0[1]], ahead = s.X(0, 1).map((n, i) => n - X0[i]), sides = twin ? [0] : [-1, 1], edge = h + over - 0.5, down = [0, 0, -1], toHead = [-ahead[0], -ahead[1], 0];
    const shift = (u, v, z) => [u * across[0] + v * ahead[0], u * across[1] + v * ahead[1], z];
    B.pair(() => {
      for (const k of sides) for (const [d, z, m] of [[0.55, 2.2, 'linen'], [0.95, 2.12, w > 5 ? cover : 'cream']]) { const low = d < 0.9, tilt = 0.95 - d * 0.2; B.leaf({ pin: [...s.X(k * h * 0.5, v0 + d), s.up(z)], from: toHead, to: down, degrees: tilt / (Math.PI / 180) - (low ? 0 : 6), tuck: shift(0, (low ? 0.72 : 0.8) - d, (low ? 1.9 : 2.2) - z), side: k }, false, () => s.soft(m, k * h * 0.5 - h * (twin ? 0.8 : 0.46), k * h * 0.5 + h * (twin ? 0.8 : 0.46), v0 + d - 0.65, v0 + d + 0.65, z - 0.23, z + 0.23, 0.2, 0.14, tilt)); }
      accents.forEach((m, i) => { const u = (i - (accents.length - 1) / 2) * 1.25, v = v0 + 1.62 - (i % 2) * 0.08, draw = () => s.toss(m, u, v, 1.86, 1.25, -0.5); if (!twin && !u) draw(); else B.leaf({ pin: [...s.X(u, v), s.up(2.435)], from: [0, 0, 1], to: toHead, degrees: 61, tuck: shift((twin ? Math.sign(u) * 1.1 : 0) - u, v0 + 4.75 - v, -0.2), side: twin ? 0 : Math.sign(u) }, false, draw); });
    }, { kind: 'lie', at: s.X(0, hips), z: s.up(1.98), floor: s.up(0), face: ahead, ways: [...[-1, 1].map((k) => ({ at: s.X(k * edge, hips), out: across.map((n) => n * k), to: s.X(twin ? 0 : (k * w) / 4, hips), side: twin ? 0 : k })), ...sides.map((k) => ({ at: s.X((k * w) / 4, v1 - 0.37), out: ahead, to: s.X((k * w) / 4, hips), side: k }))] });
  }
  function nightstand(x, y, turn, { shade = 'clay', m = 'mantel', w = 1.5, reading = true } = {}) {
    const s = spot(x, y, turn), h = 2.05; s.round(m, -w / 2, w / 2, 0.06, 1.36, 0.62, h, 0.03); legs(s, m, w - 0.2, 0.18, 1.24, 0.64, 0.11);
    for (const [a, b] of [[0.72, 1.28], [1.34, 1.93]]) { s.box('slatBack', -w / 2 + 0.07, w / 2 - 0.07, 1.35, 1.366, a - 0.02, b + 0.02); s.round(m, -w / 2 + 0.09, w / 2 - 0.09, 1.35, 1.39, a, b, 0.01); s.ball('bronze', 0, 1.42, (a + b) / 2, 0.045); }
    lamp(s, 0, 0.52, h, shade, 0.95); if (reading) stack(s, 0.24, 1.02, h, dice(Math.round(x * 11)), 2, 0.7);
  }
  function bench(x, y, turn, w = 4, m = 'boucle', d = 1.4) { const s = spot(x, y, turn); for (const u of w > 3 ? [-w / 4, w / 4] : [0]) s.sit(u, d * 0.5, 1.55, [1.4, 0], -0.1); s.soft(m, -w / 2, w / 2, 0, d, 1.02, 1.55, 0.1, 0.05); s.round('walnut', -w / 2 + 0.06, w / 2 - 0.06, 0.06, d - 0.06, 0.92, 1.05, 0.02); legs(s, 'walnut', w - 0.36, 0.2, d - 0.2, 0.94, 0.11); }

  // ---- Desks, tables and chairs ----
  function monitor(s, u, v, z, w = 2.05) { s.round('metal', u - 0.4, u + 0.4, v - 0.25, v + 0.25, z, z + 0.04, 0.02); s.box('metal', u - 0.05, u + 0.05, v - 0.08, v - 0.03, z, z + 0.7); s.round('matteBlack', u - w / 2, u + w / 2, v - 0.04, v + 0.05, z + 0.38, z + 0.38 + w * 0.58, 0.03); s.box('screen', u - w / 2 + 0.03, u + w / 2 - 0.03, v + 0.045, v + 0.054, z + 0.42, z + 0.35 + w * 0.58); }
  function desk(x, y, turn, w = 4, d = 1.9, { m = 'mantel', leg = m, drawers = 1 } = {}) {
    const s = spot(x, y, turn), h = 2.46, k = drawers; s.round(m, -w / 2, w / 2, 0.04, d, h - 0.13, h, 0.03);
    legs(s, leg, w - 0.22, 0.16, d - 0.14, h - 0.12, 0.14);
    if (k) { const a = k * (w / 2 - 0.2), b = k * (w / 2 - 1.45), [p, q] = [Math.min(a, b), Math.max(a, b)]; s.round(m, p, q, 0.14, d - 0.1, 0.55, h - 0.12, 0.02); for (const [z1, z2] of [[0.62, 1.36], [1.42, 1.86], [1.92, 2.28]]) { s.box('slatBack', p + 0.04, q - 0.04, d - 0.11, d - 0.094, z1 - 0.02, z2 + 0.02); s.round(m, p + 0.06, q - 0.06, d - 0.11, d - 0.07, z1, z2, 0.01); s.ball('bronze', (p + q) / 2, d - 0.04, (z1 + z2) / 2, 0.04); } }
    lamp(s, -k * (w / 2 - 0.42), 0.45, h, 'brass', 0.78); const g = new THREE.BoxGeometry(0.72, 0.02, 0.92).rotateY(0.12); s.put('pearl', g, 0.05, 1.18, h + 0.012, false);
    s.lathe('crock', k * (w / 2 - 0.35), 0.42, h, [[0.001, 0], [0.13, 0], [0.13, 0.32], [0.11, 0.32], [0.1, 0.05], [0.001, 0.05]], 14); for (let i = 0; i < 5; i++) s.beam(['rust', 'moss', 'brass', 'denim', 'walnut'][i], [k * (w / 2 - 0.35), 0.42, h + 0.05], [k * (w / 2 - 0.35) + Math.cos(i * 1.3) * 0.13, 0.42 + Math.sin(i * 1.3) * 0.1, h + 0.56], 0.028);
    books(s, k * (w / 2 - 1.5), k * (w / 2 - 1.5) + 0.62, 0.62, h, 0.72, dice(Math.round(x * 5 + y)), 0.46);
    return s;
  }
  // IKEA IDASEN sit/stand desk 892.810.11, brown on dark gray, 63" x 31 1/2", set for sitting (it goes from 24 3/4" to 50"). `v` = 0 is its back edge.
  // With 3 screens it is drawn with a 72" x 30" top instead, a common sit/stand size (UPLIFT V2, Vari), as three 27" screens are wider than 63".
  function standingDesk(x, y, turn, screens = 2) {
    const s = spot(x, y, turn), [w, d] = screens > 2 ? [6, 2.5] : [5.25, 2.625], h = 2.42, t = 0.085, u0 = w / 2 - 0.72, mid = d / 2, m = 'deskFrame'; s.round('deskTop', -w / 2, w / 2, 0, d, h - t, h, 0.012);
    for (const u of [-u0, u0]) {
      s.rod(m, u, mid, 0.05, 1.86, 0.13, 24); s.rod(m, u, mid, 1.86, h - t - 0.05, 0.112, 24); s.box(m, u - 0.14, u + 0.14, mid - 0.95, mid + 0.95, h - t - 0.05, h - t); s.box(m, u - 0.1, u + 0.1, mid - 0.6, mid + 0.6, h - t - 0.1, h - t - 0.04);
      for (const e of [-1, 1]) { s.beam(m, [u, mid + e * 1.02, 0.07], [u, mid + e * 0.07, 1.38], 0.12); s.beam(m, [u, mid + e * 1.02, 0.09], [u, mid, 0.09], 0.12, 0.05); s.put(m, new THREE.CylinderGeometry(0.1, 0.1, 0.06, 18), u, mid + e * 1.04, 0.03); }
    }
    s.box(m, -u0, u0, mid - 0.35, mid - 0.22, h - t - 0.08, h - t); s.round('dark', -u0 + 0.25, u0 - 0.25, mid - 0.2, mid + 0.45, h - t - 0.13, h - t - 0.02, 0.05); s.round('dark', w / 2 - 1.35, w / 2 - 1.08, d - 0.3, d - 0.02, h - t - 0.08, h - t, 0.02);
    workstation(s, h, screens > 2 && ((u, v, a) => spot(...s.X(u, v), turn + a)));
    return s;
  }
  // `angled` gives a turned place on the desk, for a screen in the middle and one on each side turned toward the chair.
  function workstation(s, h, angled) {
    const w = 2.02, a = 0.44; if (angled) { monitor(s, 0, 0.42, h, w); for (const e of [-1, 1]) monitor(angled(e * (w / 2 + 0.03 + (w / 2) * Math.cos(a)), 0.42 + (w / 2) * Math.sin(a), -e * a), 0, 0, h, w); } else for (const e of [-1, 1]) monitor(s, e * 1.06, 0.48, h, w);
    s.round('charcoal', -0.75, 0.62, 1.05, 1.45, h, h + 0.05, 0.02); s.round('charcoal', 0.86, 1.06, 1.08, 1.4, h, h + 0.09, 0.05);
  }
  // The origin is the middle of the seat, and the back is behind it.
  function chair(x, y, turn, { m = 'boucle', leg = 'walnut' } = {}) {
    const s = spot(x, y, turn); s.sit(0, -0.34, 1.66, [1.6, 0], -0.08); s.soft(m, -0.76, 0.76, -0.7, 0.75, 1.36, 1.66, 0.1, 0.05); s.round(leg, -0.68, 0.68, -0.64, 0.68, 1.26, 1.4, 0.03);
    s.soft(m, -0.72, 0.72, -0.86, -0.66, 1.72, 3.02, 0.09, 0.03, -0.1); for (const u of [-0.62, 0.62]) { s.beam(leg, [u, -0.66, 1.3], [u, -0.86, 2.6], 0.1); s.beam(leg, [u, -0.62, 1.32], [u * 1.06, -0.76, 0], 0.11); s.beam(leg, [u, 0.6, 1.32], [u * 1.04, 0.66, 0], 0.11); }
  }
  function deskChair(x, y, turn, m = 'leather') {
    const s = spot(x, y, turn); s.sit(0, -0.3, 1.7, [1.5, 0], -0.08); for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5 + 0.3; s.beam('metal', [0, 0, 0.3], [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.2], 0.09); s.ball('dark', Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.1, 0.1); }
    s.rod('metal', 0, 0, 0.25, 1.4, 0.07); s.soft(m, -0.8, 0.8, -0.76, 0.8, 1.38, 1.7, 0.12, 0.05); s.soft(m, -0.74, 0.74, -0.92, -0.7, 1.82, 3.5, 0.1, 0.05, -0.1); s.beam('metal', [0, -0.6, 1.4], [0, -0.92, 2.3], 0.16, 0.05);
    for (const u of [-0.84, 0.84]) { s.beam('metal', [u, -0.1, 1.5], [u, -0.1, 2.16], 0.06); s.round('dark', u - 0.09, u + 0.09, -0.5, 0.36, 2.14, 2.24, 0.04); }
  }
  function sofa(x, y, turn, { w = 7.5, d = 3.1, n = 3, m = 'couch', accents = ['rust', 'cream', 'moss'] } = {}) {
    const s = spot(x, y, turn), h = w / 2, arm = 0.52, a = -h + arm, k = (w - 2 * arm) / n; s.round(m, -h + 0.06, h - 0.06, 0.05, d - 0.08, 0.3, 1.02, 0.06); legs(s, 'walnut', w - 0.5, 0.3, d - 0.35, 0.32, 0.16);
    s.soft(m, -h, h, 0, 0.5, 0.35, 2.62, 0.14, 0); for (const e of [-1, 1]) s.soft(m, e * (h - arm / 2) - arm / 2, e * (h - arm / 2) + arm / 2, 0.04, d, 0.35, 2.05, 0.15, 0.02);
    for (let i = 0; i < n; i++) { const [p, q] = [a + i * k + 0.01, a + (i + 1) * k - 0.01]; s.sit((p + q) / 2, d - 1.35, 1.52, [1.6, 0], -0.2); s.soft(m, p, q, 0.45, d + 0.03, 1.0, 1.52, 0.12, 0.05); s.soft(m, p, q, 0.46, 1.02, 1.5, 2.82, 0.18, 0.1, -0.16); }
    accents.forEach((c, i) => s.toss(c, [a + 0.6, -a - 0.62, a + 1.55][i], 1.22 + (i > 1 ? 0.16 : 0), 1.5, 1.35, -0.35, [0.12, -0.12, 0.2][i]));
    return s;
  }
  function television(s, inches) { const w = (inches * 0.8716) / 12, h = (inches * 0.4903) / 12, z = 3.05; s.round('matteBlack', -w / 2, w / 2, 0.04, 0.16, z, z + h, 0.02); s.box('screen', -w / 2 + 0.03, w / 2 - 0.03, 0.15, 0.166, z + 0.04, z + h - 0.03); } // hung on the wall
  function mediaConsole(x, y, turn, w = 6, tv = 65) { // walnut, with fluted doors
    const s = spot(x, y, turn), h = 1.95, d = 1.42, n = Math.round(w / 1.5); s.round('mantel', -w / 2, w / 2, 0.05, d, 0.42, h, 0.03); legs(s, 'mantel', w - 0.5, 0.25, d - 0.18, 0.44, 0.13);
    for (let i = 0; i < n; i++) { const a = -w / 2 + 0.06 + (i * (w - 0.12)) / n, b = a + (w - 0.12) / n; s.box('slatBack', a + 0.015, b - 0.015, d - 0.01, d + 0.006, 0.5, h - 0.09); const q = Math.round((b - a) / 0.12); for (let j = 0; j < q; j++) s.box('mantel', a + 0.03 + (j * (b - a - 0.06)) / q, a + 0.03 + ((j + 0.72) * (b - a - 0.06)) / q, d, d + 0.045, 0.52, h - 0.11); }
    television(s, tv); vase(s, -w / 2 + 0.45, 0.72, h, 0.5, 0.95, 4); stack(s, w / 2 - 0.7, 0.75, h, dice(9), 3, 0.9); return s;
  }

  // ---- Shelves and closets ----
  // Open bookcase. Each shelf holds a mix of books, baskets and pottery.
  function bookcase(x, y, turn, { w = 3, d = 1.05, h = 6.5, rows = 5, cols = 1, m = 'mantel', back = m, kids = false, z0 = 0, seed = 3 } = {}) {
    const s = spot(x, y, turn, z0), r = dice(seed * 97 + 11), t = 0.08, H = (h - 0.25) / rows, W = (w - t) / cols; s.box(back, -w / 2 + 0.02, w / 2 - 0.02, 0.02, 0.06, 0.05, h - 0.02);
    for (let i = 0; i <= cols; i++) s.box(m, -w / 2 + i * W, -w / 2 + i * W + t, 0.02, d, 0, h); for (let i = 0; i <= rows; i++) s.box(m, -w / 2, w / 2, 0.02, d + 0.01, 0.17 + i * H, 0.25 + i * H); s.box(m, -w / 2, w / 2, d - 0.1, d - 0.03, 0, 0.2);
    for (let c = 0; c < cols; c++) for (let i = 0; i < rows; i++) {
      const a = -w / 2 + c * W + t + 0.05, b = a + W - t - 0.1, z = 0.25 + i * H, tall = H - 0.2, k = r(), v = d - 0.12;
      if (kids ? i === 0 : i === 0 && k < 0.6) { const n = Math.max(1, Math.round((b - a) / 1.1)); for (let j = 0; j < n; j++) basket(s, a + (j * (b - a)) / n + 0.03, a + ((j + 1) * (b - a)) / n - 0.03, 0.14, v, z, Math.min(tall, 0.85)); } else if (k < 0.62) { const cut = a + (b - a) * (0.55 + r() * 0.4); books(s, a, cut, v, z, Math.min(tall, 0.95), r); if (b - cut > 0.5) stack(s, (cut + b) / 2, v - 0.38, z, r, 2, Math.min(0.9, (b - cut) / 0.8)); } else if (k < 0.8) { books(s, a + (b - a) * 0.45, b, v, z, Math.min(tall, 0.9), r); s.lathe(kids ? 'rust' : 'crock', a + (b - a) * 0.2, v - 0.35, z, [[0.001, 0], [0.14, 0], [0.24, 0.2], [0.2, 0.42], [0.1, 0.52], [0.12, 0.6], [0.001, 0.58]], 16); } else { stack(s, a + (b - a) * 0.28, v - 0.35, z, r, 4, 0.9); if (tall > 0.8) pot(s, a + (b - a) * 0.75, v - 0.35, z, 0.13, 'porcelain'); }
    }
    return s;
  }
  function garment(s, m, u, v, z, len, thick, across = false) { // hanging sideways on a rod, or flat on a hook
    const f = new THREE.Shape([[-0.11, 0], [0.11, 0], [0.7, -0.24], [0.64, -len], [-0.64, -len], [-0.7, -0.24]].map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(f, { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2);
    if (!across) g.rotateY(Math.PI / 2); s.put(m, g, u, v, z, false);
  }
  function dress(s, m, u, v, z, len, thick) { // fitted at the waist, and fuller toward the hem
    const pts = [[-0.3, 0.02], [-0.2, 0.02], [0, -0.3], [0.2, 0.02], [0.3, 0.02], [0.46, -0.45], [0.36, -1.25], [0.52, -2.2], [0.66, -len], [-0.66, -len], [-0.52, -2.2], [-0.36, -1.25], [-0.46, -0.45]].map(([a, b]) => new THREE.Vector2(a, b));
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = -p.getY(i); p.setZ(i, p.getZ(i) * (y < 1.3 ? 0.7 : 0.7 + (y - 1.3) / (len - 1.3))); }
    s.put('brass', new THREE.TorusGeometry(0.07, 0.012, 4, 10), u, v, z + 0.08); s.beam('brass', [u, v - 0.3, z], [u, v + 0.3, z], 0.025); g.computeVertexNormals(); s.put(m, g.rotateY(Math.PI / 2), u, v, z, false);
  }
  // Clothes on a rod. With `dresses`, most of them are floor-length dresses that need all of `len`.
  function hang(s, a, b, v, z, len, r, set = CLOTHES, dresses = false) {
    s.put('bronze', new THREE.CylinderGeometry(0.05, 0.05, b - a, 12, 1, true).rotateZ(Math.PI / 2), (a + b) / 2, v, z); for (let u = a + 0.14; u < b - 0.12;) { const t = (dresses ? 0.12 : 0.09) + r() * 0.09; if (r() > 0.13) (dresses && r() > 0.25 ? dress : garment)(s, set[Math.floor(r() * set.length)], u + t / 2, v, z - 0.1, len * (0.8 + r() * 0.2), t); u += t + 0.07 + r() * 0.05; }
  }
  // Chrome wire basket on side runners. `size` is the width, depth and height it is sold by, and the width is also the opening it needs. `v` is its front.
  function wireBasket(s, u, v, z, [w, d, h], fill) {
    const a = u - w / 2 + 0.045, b = u + w / 2 - 0.045, back = v - d, wire = (p, q, t = 0.014) => s.wire('bar', p, q, t);
    const across = Math.round(w * 9.3), along = Math.round(d * 7.8); for (let i = 0; i <= across; i++) { const x = a + ((b - a) * i) / across; wire([x, v, z + h], [x, v, z]); wire([x, v, z], [x, back, z]); wire([x, back, z], [x, back, z + h]); }
    for (let i = 1; i < along; i++) { const y = back + (d * i) / along; for (const x of [a, b]) wire([x, y, z], [x, y, z + h]); if (i % 3 === 0) wire([a, y, z - 0.012], [b, y, z - 0.012]); }
    for (const [y, t] of [[z + h, 0.032], [z + h * 0.5, 0.018], [z, 0.024]]) { for (const x of [a, b]) wire([x, back, y], [x, v, y], t); for (const e of [back, v]) wire([a - t / 2, e, y], [b + t / 2, e, y], t); }
    for (const e of [-1, 1]) { const x = u + e * (w / 2 - 0.018); s.box('steel', x - 0.018, x + 0.018, back, v - 0.03, z + h - 0.13, z + h - 0.03); }
    fill(a + 0.03, b - 0.03, back + 0.04, v - 0.04, z + 0.015);
  }
  const rodHeights = (sections, reach) => [...new Set(sections.flatMap(([, kind]) => ({ long: [reach ?? ROD], dresses: [reach ?? ROD], combo: [reach ?? ROD], double: [reach ?? ROD, SHELF - 0.24] })[kind] ?? []))];
  const rodAt = (d) => Math.max(d * 0.52, 0.75); // how far out a rod is, with room for hangers behind it
  // Closet a carpenter can build: painted panels and fixed shelves against the wall, dark rods, no doors or drawers. Each section is [clear width, kind],
  // with a panel at both ends and between sections. 'baskets' and 'combo' (clothes above baskets) must be as wide as the pull-outs.
  // With `high` off, the two shelves near the ceiling stay empty. `reach` puts the high rod at that height, with one more shelf over it, and long clothes then hang clear to the floor.
  function closet(x, y, turn, sections, { d = 1.7, h = CEIL - 0.02, seed = 5, set, high = true, reach } = {}) {
    const t = PANEL, total = sections.reduce((n, [w]) => n + w + t, t), s = spot(x, y, turn), r = dice(seed * 131 + 7), v = d * 0.52, rod = rodAt(d), m = 'casing', full = h > 7, top = reach ?? ROD, over = top + 0.24; B.note('closet', { floor: G, at: s.X(0, d / 2), sections, long: total, deep: d, high: h, rods: rodHeights(sections, reach), below: reach ? 0 : SHOES }); const pick = (list) => list[Math.floor(r() * list.length)]; let a = -total / 2;
    s.box(m, a, a + t, 0.005, d, 0, h); s.box(m, a, a + total, 0.005, d + (full ? 0 : 0.04), h - t, h);
    for (const [w, kind] of sections) {
      const p = a + t, q = p + w, mid = (p + q) / 2, shelf = (z) => s.box(m, p, q, 0.005, d - 0.015, z - t * 0.8, z), split = (size) => { const n = Math.max(1, Math.round(w / size)); return Array.from({ length: n }, (_, i) => [p + (i * w) / n + 0.06, p + ((i + 1) * w) / n - 0.06]); };
      const piles = (z, room, linen) => { for (const [e, g] of split(1.2)) folded(s, (e + g) / 2, v, z, Math.min(1.1, g - e), Math.min(1.15, d * 0.75), Math.min(Math.floor(room / 0.13), 3 + Math.floor(r() * 3)), r, linen ? ['cream', 'linen', 'couch', 'moss'] : set); };
      const bins = (z, tall, mats = ['basket']) => { for (const [e, g] of split(1.35)) basket(s, e, g, 0.14, d - 0.12, z, tall, pick(mats)); }, pairs = (z) => { for (const [e, g] of split(0.8)) if (r() > 0.12) shoes(s, (e + g) / 2, v, z, pick(['leather', 'charcoal', 'walnut', 'rust', 'cream', 'denim'])); };
      const pull = () => { const [bw, bd, bh] = BASKET, n = 3, step = (SHELF - t * 0.8 - 0.22) / n; if (Math.abs(w - bw) > 1e-6 || d < bd + 0.04 || step < 11.5 / 12) throw new Error('A pull-out basket does not fit this closet'); for (let i = 0; i < n; i++) wireBasket(s, mid, d - 0.04, 0.22 + i * step, BASKET, (e, g, b1, b2, z) => { for (const k of [0, 1]) folded(s, e + ((g - e) * (k + 0.5)) / 2, (b1 + b2) / 2, z, (g - e) / 2 - 0.08, b2 - b1 - 0.1, 3 + Math.floor(r() * 3), r, set); }); };
      s.box(m, q, q + t, 0.005, d, 0, h);
      if (full) { shelf(HIGH); shelf(HIGH + 1); if (high && kind !== 'shoes') { if (r() > 0.45 || kind === 'bins') bins(HIGH, 0.68); else piles(HIGH, 0.7, kind === 'linens'); } if (high && r() > 0.4) bins(HIGH + 1, 0.62); }
      if (reach && kind !== 'folded') { shelf(over); piles(over, 0.7); }
      if (kind === 'long' || kind === 'dresses') { hang(s, p, q, rod, top, kind === 'long' ? 4.1 : 4.7, r, set, kind === 'dresses'); if (!reach) { shelf(SHOES); pairs(SHOES); } pairs(0); }
      if (kind === 'double') { hang(s, p, q, rod, ROD, 2.6, r, set); shelf(SHELF); hang(s, p, q, rod, SHELF - 0.24, 2.4, r, set); }
      if (kind === 'combo') { hang(s, p, q, rod, ROD, 2.6, r, set); shelf(SHELF); pull(); }
      if (kind === 'baskets') pull();
      if (kind === 'folded') { const step = (over - SHELF) / 3; for (let i = 0; i < 4; i++) { shelf(SHELF + i * step); piles(SHELF + i * step, 0.68); } pull(); }
      if (kind === 'shoes') { pairs(0); for (let z = 0.72; z < HIGH + 0.2; z += 0.7) { if (z < HIGH - 0.3) shelf(z); if (z < HIGH - 0.3) pairs(z); } pairs(HIGH); }
      if (kind === 'shelves' || kind === 'linens' || kind === 'bins') { const z = [0, 1.15, 2.3, SHELF, 4.6, 5.8]; z.forEach((k, i) => { if (i) shelf(k); if (kind === 'bins') bins(k, 0.85, ['basket', 'charcoal', 'sage']); else if (!i) bins(k, 0.8); else piles(k, 0.9, kind === 'linens'); }); }
      a = q;
    }
    return s;
  }
  // The open corner where two closet runs meet at (x, y): L-shaped shelves, and rods on one wall only, so nothing is shut in behind the next run.
  // `turn` is the way the wall with the rods faces and `other` the way the other wall does. `arms` is how far the corner goes along each, up to the end panels of the runs beside it.
  function closetCorner(x, y, turn, other, [long, side], { d, kind = 'double', h = CEIL - 0.02, seed = 5, set, end = false }) {
    const s = spot(x, y, turn), o = spot(x, y, other), r = dice(seed * 131 + 7), t = PANEL, m = 'casing', along = (a, b) => Math.sign([0, 1].reduce((n, i) => n + (a.X(1, 0)[i] - a.X(0, 0)[i]) * (b.X(0, 1)[i] - b.X(0, 0)[i]), 0)), k = along(s, o), far = end ? long - t : long;
    B.note('closet', { floor: G, at: s.X(k * d / 2, d / 2), corner: [long, side], sections: [[far, kind]], long, deep: d, high: h, rods: rodHeights([[far, kind]]) });
    const between = (a, b) => [Math.min(k * a, k * b), Math.max(k * a, k * b)], box = (a, b, v1, v2, z1, z2) => s.box(m, ...between(a, b), v1, v2, z1, z2), shelf = (z, front = d - 0.015, thick = t * 0.8) => { box(0.005, far, 0.005, front, z - thick, z); box(0.005, front, front, side, z - thick, z); };
    const pile = (p, v, z, w, deep) => folded(s, k * p, v, z, w, deep, 3 + Math.floor(r() * 3), r, set), rod = (z, len) => hang(s, ...between(0.02, far), rodAt(d), z, len, r, set, kind === 'dresses'), open = side - d, mid = d + open / 2;
    if (end) box(far, long, 0.005, d, 0, h);
    shelf(h, d, t); shelf(HIGH); shelf(HIGH + 1); rod(ROD, { long: 4.1, dresses: 4.85 }[kind] ?? 2.6);
    if (kind === 'double') { shelf(SHELF); rod(SHELF - 0.24, 2.4); handbag(s, k * d * 0.5, mid, SHELF, Math.min(1.05, open - 0.15), pick(r, ['leather', 'rust', 'cream', 'moss'])); }
    for (let p = d + 0.35; p < far - 0.3; p += 0.8) shoes(s, k * p, d * 0.52, 0, pick(r, ['leather', 'charcoal', 'walnut', 'rust', 'cream', 'denim']));
    for (let p = 0.75; p < far - 0.45; p += 1.25) pile(p, d * 0.52, HIGH, 1.05, 1); basket(s, ...between(far - 1.3, far - 0.1), 0.14, d - 0.12, HIGH + 1, 0.62); if (open > 1.2) { const e = along(o, s), v = [e * (d + 0.12), e * (side - 0.12)]; basket(o, Math.min(...v), Math.max(...v), 0.14, d - 0.12, HIGH, 0.68); }
    return s;
  }
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  // Handbag standing along the wall behind it, with `u` across its thickness.
  function handbag(s, u, v, z, w, m) {
    s.soft(m, u - 0.2, u + 0.2, v - w / 2, v + w / 2, z, z + w * 0.68, 0.1, 0.03);
    for (const e of [-0.1, 0.1]) s.put(m, new THREE.TorusGeometry(w * 0.24, 0.022, 6, 12, Math.PI).rotateY(Math.PI / 2), u + e, v, z + w * 0.62);
  }

  // ---- Baths ----
  function toilet(x, y, turn) {
    const s = spot(x, y, turn), m = 'porcelain'; s.round(m, -0.72, 0.72, 0.04, 0.62, 1.2, 2.42, 0.07); s.round(m, -0.76, 0.76, 0.02, 0.66, 2.41, 2.52, 0.04); s.rod('bronze', 0, 0.34, 2.52, 2.56, 0.09);
    s.round(m, -0.42, 0.42, 0.2, 1.5, 0, 1.2, 0.12); s.lathe(m, 0, 1.38, 0, [[0.001, 0], [0.4, 0], [0.38, 0.3], [0.48, 0.78], [0.6, 1.12], [0.61, 1.26], [0.001, 1.26]], 24, 1.3);
    s.lathe('casing', 0, 1.38, 1.26, [[0.001, 0], [0.61, 0], [0.63, 0.04], [0.6, 0.1], [0.001, 0.12]], 24, 1.3); s.round('casing', -0.5, 0.5, 0.58, 0.8, 1.26, 1.38, 0.04);
  }
  // Stone top with sinks cut in. Each sink is [u, v, width, depth].
  function stoneTop(s, u1, u2, v1, v2, z, sinks = [], { m = 'quartz', t = 0.13, deep = 0.42 } = {}) {
    let at = u1;
    for (const [u, v, w, d] of sinks) {
      const [a, b, c, e] = [u - w / 2, u + w / 2, v - d / 2, v + d / 2], k = 0.05; s.box(m, at, a, v1, v2, z, z + t); s.box(m, a, b, v1, c, z, z + t); s.box(m, a, b, e, v2, z, z + t); at = b;
      s.box('porcelain', a - k, a, c - k, e + k, z - deep, z); s.box('porcelain', b, b + k, c - k, e + k, z - deep, z); s.box('porcelain', a, b, c - k, c, z - deep, z); s.box('porcelain', a, b, e, e + k, z - deep, z); s.box('porcelain', a, b, c, e, z - deep - 0.03, z - deep + 0.02); s.rod('bronze', u, v, z - deep + 0.02, z - deep + 0.035, 0.08);
    }
    s.box(m, at, u2, v1, v2, z, z + t);
  }
  function faucet(s, u, v, z, h = 0.72, reach = 0.5) { // on a stone top with a sink cut in
    const [a, b] = [s.X(0, 0), s.X(0, 1)]; B.use({ kind: 'sink', at: s.X(u, v + reach - 0.04), z: s.up(z + h - 0.18), low: s.up(z - 0.515), out: [b[0] - a[0], b[1] - a[1]] });
    s.rod('bronze', u, v, z, z + 0.04, 0.09); s.rod('bronze', u, v, z, z + h, 0.045); s.beam('bronze', [u, v - 0.045, z + h - 0.045], [u, v + reach, z + h - 0.045], 0.08); s.rod('bronze', u, v + reach - 0.04, z + h - 0.18, z + h, 0.035);
    for (const e of [-0.32, 0.32]) { s.rod('bronze', u + e, v, z, z + 0.14, 0.055); s.beam('bronze', [u + e, v, z + 0.15], [u + e * 1.45, v, z + 0.17], 0.035); }
  }
  // Hot and cold drinking water, after InSinkErator's FHC3010: 9" tall, with a lever on each side and a 4" reach.
  function waterDispenser(s, u, v, z) {
    s.lathe('bronze', u, v, z, [[0.001, 0], [0.081, 0], [0.081, 0.018], [0.064, 0.024], [0.063, 0.314], [0.058, 0.32], [0.001, 0.32]], 28);
    const path = [[0, 0.3], [0, 0.44], [0, 0.55], [0.028, 0.655], [0.095, 0.718], [0.17, 0.724], [0.243, 0.682], [0.3, 0.61], [0.33, 0.535]].map(([a, b]) => new THREE.Vector3(0, b, a)); s.put('bronze', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 40, 0.022, 14), u, v, z);
    for (const e of [-1, 1]) {
      s.put('bronze', new THREE.CylinderGeometry(0.056, 0.056, 0.125, 24).rotateZ(Math.PI / 2), u + e * 0.0675, v, z + 0.215); s.put('bronzeShade', new THREE.CylinderGeometry(0.0545, 0.0555, 0.006, 24).rotateZ(Math.PI / 2), u + e * 0.132, v, z + 0.215); s.put('bronze', new THREE.CylinderGeometry(0.056, 0.056, 0.05, 24).rotateZ(Math.PI / 2), u + e * 0.16, v, z + 0.215);
      s.rod('bronze', u + e * 0.16, v, z + 0.26, z + 0.4, 0.0135);
    }
  }
  // `boxes` are the standard cabinets from left to right, as ['sink' or 'drawers', inches]. What is left of `w` is filler, at the end that meets a wall (`wall` -1 or 1) or split between both.
  // Every sink has a trash can on the inside of its door. A mirror goes over the sink, or over the whole vanity when the sink is off to one side. The light is above the mirror in a narrow vanity.
  function vanity(x, y, turn, w, d, boxes, { mirrorTop = 6.7, wall = 0 } = {}) {
    const s = spot(x, y, turn), h = w / 2, z = 2.76, f = s.cab(d - 0.07), box = z - 0.55, spare = w - boxes.reduce((n, [, i]) => n + i / 12, 0), sinks = [];
    if (!B.walk) { f.body(-h, h, 0.35, box); s.box('oak', -h, h, d - 0.13, d - 0.07, box, z); } s.box('oak', -h, -h + 0.06, 0.02, d - 0.1, box, z); s.box('oak', h - 0.06, h, 0.02, d - 0.1, box, z); s.box('oakDark', -h + 0.03, h - 0.03, 0.02, d - 0.3, 0, 0.36); f.gap(-h + 0.02, h - 0.02, 0.36, z);
    let at = -h + (wall < 0 ? spare : wall ? 0 : spare / 2); if (at + h > 0.02) f.put('oak', -h, at, -0.06, 0.05, 0.36, z);
    boxes.forEach(([kind, inches], i) => {
      const a = at, b = (at += inches / 12), mid = (a + b) / 2, side = mid > 0.01 || (mid > -0.01 && i > boxes.length / 2) ? -1 : 1; // the hinges are at the outer end, so an open door is not in front of the middle drawers
      if (kind === 'drawers') return f.drawers(a, b, [0.36, 1.2, 2.02, z]);
      f.doors(a, b, 0.36, z, 2.3, inches < 24 ? 1 : 2, box + 0.04, side); sinks.push([mid, Math.min(1.45, b - a - 0.25), side]);
    });
    if (h - at > 0.02) f.put('oak', at, h, -0.06, 0.05, 0.36, z);
    B.note('vanity', { floor: G, at: s.X(0, d), w: w + 0.04, d: d + 0.03, top: z + 0.13, sinks: sinks.length, drawers: 3 * boxes.filter(([kind]) => kind === 'drawers').length });
    stoneTop(s, -h - 0.02, h + 0.02, 0.02, d + 0.03, z, sinks.map(([u, bowl]) => [u, d * 0.56, bowl, 0.95])); s.box('quartz', -h, h, 0.01, 0.05, z + 0.13, z + 0.48);
    for (const [u, bowl, side] of sinks) {
      const wide = w > 4, mw = wide ? 2.1 : w - 0.5, c = wide ? u : 0, soap = u + side * (bowl / 2 + 0.135); faucet(s, u, 0.24, z + 0.13); mirror(s, c, mw, 3.55, mirrorTop); if (wide) for (const e of [-1, 1]) sconce(s, c + e * (mw / 2 + 0.27), 5.4); else { s.beam('brass', [c - 0.7, 0.05, mirrorTop + 0.3], [c + 0.7, 0.05, mirrorTop + 0.3], 0.07); for (const e of [-0.5, 0.5]) s.lathe('shade', c + e, 0.2, mirrorTop + 0.14, [[0.15, 0], [0.1, 0.34], [0.095, 0.34], [0.145, 0]]); }
      s.rod('amber', soap, 0.38, z + 0.13, z + 0.46, 0.075); s.rod('bronze', soap, 0.38, z + 0.46, z + 0.58, 0.02);
    }
    if (w > 4) { pot(s, sinks.length > 1 ? 0 : h - 0.45, 0.45, z + 0.13, 0.14, 'porcelain'); s.round('mantel', (sinks.length > 1 ? 0.22 : -h + 0.2), (sinks.length > 1 ? 0.8 : -h + 1.0), 0.3, 0.8, z + 0.13, z + 0.17, 0.02); }
    return s;
  }
  // Altair Gavino 36" vanity, 557036-LB-GW-NM: 36" x 22" x 34" with the sink in the middle, two doors, a small drawer over a deep one with two pulls, and a front below the sink that tips out.
  // It is light brown, whatever the other cabinets look like. The trash can is on the left door.
  const LIGHT = { oak: 'vanityWood', oakPanel: 'vanityWood', oakAcross: 'vanityAcross', gap: 'vanityGap' };
  function gavino(x, y, turn) {
    const s = spot(x, y, turn), i = 1 / 12, h = 17.6 * i, d = 21.625 * i, z = 33.125 * i, t = 0.8 * i, f = s.cab(d - 0.065, { finish: LIGHT, pulls: 'square' }), box = z - 0.6, low = 1.6 * i, wood = 'vanityWood', across = 'vanityAcross';
    if (!B.walk) s.box(wood, 0.05 - h, h - 0.05, 0.02, d - 0.065, low, box); else s.box(wood, 0.05 - h, h - 0.05, 0.02, d - 0.07, low, low + 0.05);
    f.gap(0.05 - h, h - 0.05, low, z); if (!B.walk) s.box('vanityGap', 0.05 - h, h - 0.05, d - 0.075, d - 0.064, box, z);
    s.box(wood, 0.08 - h, h - 0.08, 0.02, d - 0.1, 0, low);
    const a = 2 * i - h, b = h - 2 * i, m1 = a + 21 * i, m2 = m1 + i, z1 = 3.6 * i, z2 = 24.7 * i, z3 = z2 + i, z4 = z - 0.8 * i, back = d - 0.13;
    for (const k of [-1, 1]) { // the sides, each a frame around a panel
      const side = (m, p, q, v1, v2, e, g) => s.box(m, Math.min(k * p, k * q), Math.max(k * p, k * q), v1, v2, e, g);
      side(wood, h - 0.06, h - 0.02, 0.02, d - 0.07, low, z); side(wood, h - 0.06, h, 0.02, 0.19, low, z); side(wood, h - 0.06, h, d - 0.2, back, low, z); side(wood, h - 0.06, h, 0.19, d - 0.2, low, z1); side(wood, h - 0.06, h, 0.19, d - 0.2, z4 - 0.1, z);
      side(wood, h - 2 * i, h, back, d, low, z);
    }
    s.box(across, a, b, back, d, low, z1); s.box(across, a, b, back, d, z2, z3); s.box(across, a, b, back, d, z4, z); s.box(wood, m1, m2, back, d, z1, z2); s.box(across, m2, b, back, d, z2 - 7.4 * i, z2 - 6.4 * i);
    f.doors(a, m1, z1, z2, z2 - 0.42, 2, box, 1); f.drawers(m2, b, [z2 - 6.4 * i, z2]);
    f.drawers(m2, b, [z1, z2 - 7.4 * i], 2); f.tip(a, b, z3, z4);
    B.note('vanity', { floor: G, at: s.X(0, d), product: 'Altair Gavino 36", light brown', w: 3, d: 22 * i, top: z + t, sinks: 1, middle: true, bin: true, drawers: 2 });
    const [bowl, deep] = [18.7 * i, 12.6 * i], v = 1; stoneTop(s, -1.5, 1.5, 0.005, 22 * i, z, [[0, v, bowl, deep]], { m: 'vanityStone', t }); s.box('vanityStone', -1.5, 1.5, 0.005, 0.07, z + t, z + t + 4 * i);
    faucet(s, 0, 0.27, z + t); mirror(s, 0, 1.75, 3.55, 6.7); for (const e of [-1, 1]) sconce(s, e * 1.2, 5.4); s.rod('amber', 1.08, 0.4, z + t, z + t + 0.33, 0.075); s.rod('bronze', 1.08, 0.4, z + t + 0.33, z + t + 0.45, 0.02);
    return s;
  }
  // `glass` and `tiled` list sides: N left, S right, E rear, W front. Glass can start part way along with [side, from, to].
  function shower(x1, x2, y1, y2, { glass, tiled, head }) {
    const t = 0.045, h = 6.9, z = base, side = { N: (a, b, m, w) => [m, x1, x1 + w, a, b], S: (a, b, m, w) => [m, x2 - w, x2, a, b], E: (a, b, m, w) => [m, a, b, y1, y1 + w], W: (a, b, m, w) => [m, a, b, y2 - w, y2] }, span = (k) => ('NS'.includes(k) ? [y1, y2] : [x1, x2]);
    B.note('shower', { floor: G, at: [(x1 + x2) / 2, (y1 + y2) / 2], w: x2 - x1, d: y2 - y1, glass: h, head: 6.6 });
    S.box('showerFloor', x1, x2, y1, y2, z + 0.021, z + 0.08); for (const k of tiled) { const [q, a, b] = [].concat(k), [p0, p1] = span(q); S.box(...side[q](a ?? p0, b ?? p1, 'wallTile', 0.03), z, z + 8.4); }
    for (const k of glass) {
      const [q, a0, b0] = [].concat(k), [p0, p1] = span(q), a = a0 ?? p0, b = b0 ?? p1; S.box(...side[q](a, b, 'quartz', 0.24), z + 0.02, z + 0.26); S.box(...side[q](a, b, 'showerGlass', t), z + 0.26, z + h); S.box(...side[q](a, b, 'bronze', 0.07), z + h, z + h + 0.08);
      for (const e of [a, b - 0.06]) S.box(...side[q](e, e + 0.06, 'bronze', 0.07), z + 0.26, z + h);
    }
    const [hx, hy, turn] = head, s = spot(hx, hy, turn); s.beam('bronze', [0, 0.03, 6.75], [0, 1.0, 6.75], 0.05); s.rod('bronze', 0, 1.0, 6.62, 6.77, 0.03); s.rod('bronze', 0, 1.0, 6.57, 6.63, 0.36, 24); s.round('bronze', -0.2, 0.2, 0.03, 0.06, 3.7, 4.1, 0.02); s.beam('bronze', [0, 0.05, 3.9], [0, 0.2, 3.9], 0.09); s.beam('bronze', [0, 0.18, 3.9], [0.2, 0.18, 3.9], 0.04);
    s.beam('bronze', [0.62, 0.12, 3.6], [0.62, 0.12, 5.8], 0.045); s.beam('bronze', [0.62, 0.12, 5.4], [0.62, 0.32, 5.62], 0.1); s.box('quartz', -1.35, -0.45, 0.02, 0.06, 4.0, 5.1); s.box('slatBack', -1.29, -0.51, 0.05, 0.065, 4.06, 5.04); for (const [u, m, k] of [[-1.12, 'amber', 0.5], [-0.9, 'porcelain', 0.42], [-0.68, 'moss', 0.46]]) s.rod(m, u, 0.12, 4.06, 4.06 + k, 0.07);
  }
  function washer(x, y, turn, { z0 = 0, m = 'casing', open, name, w = 2.24, h = 3.2, d = 2.45 } = {}) {
    const s = spot(x, y, turn, z0), e = w / 2, inside = open || B.walk; if (name) s.name(name, -e, e, 0, d + (open ? 1.8 : 0.14), 0.05, h); B.note('washer', { floor: G, at: s.X(0, d), w, h, d });
    if (inside) { // a box with a round hole, and a steel drum behind it
      const g = new THREE.Shape([[-e, 0.05], [e, 0.05], [e, h], [-e, h]].map(([a, b]) => new THREE.Vector2(a, b))), hole = new THREE.Path(); hole.absarc(0, 1.42, 0.62, 0, Math.PI * 2, true); g.holes.push(hole);
      s.put(m, new THREE.ExtrudeGeometry(g, { depth: d - 0.05, bevelEnabled: false, curveSegments: 32 }), 0, 0.05, 0, false);
      s.put('steel', new THREE.LatheGeometry([[0.001, 0.4], [0.61, 0.4], [0.61, d - 0.01]].map(([r, k]) => new THREE.Vector2(r, k)).reverse(), 32).rotateX(Math.PI / 2), 0, 0, 1.42);
      s.soft('denim', -0.35, 0.2, 1.1, 2.1, 0.86, 1.15, 0.12, 0.05); s.soft('cream', -0.1, 0.4, 1.3, 2.2, 0.9, 1.2, 0.12, 0.05);
    } else s.round(m, -e, e, 0.05, d, 0.05, h, 0.05);
    s.box('charcoal', 0.07 - e, e - 0.07, d - 0.01, d + 0.012, h - 0.5, h - 0.1); s.box('screen', 0.1, 0.8, d, d + 0.018, h - 0.42, h - 0.18);
    const face = (mat, pts) => s.put(mat, new THREE.LatheGeometry(pts.map(([r, k]) => new THREE.Vector2(r, k)), 32).rotateX(Math.PI / 2), 0, d, 1.42); const door = () => { face('steel', [[0.6, 0], [0.86, 0], [0.88, 0.06], [0.8, 0.12], [0.62, 0.1], [0.58, 0.02]]); face('blackGlass', [[0.001, 0.09], [0.4, 0.075], [0.62, 0.03], [0.62, 0]]); if (inside) face('blackGlass', [[0.88, 0], [0.6, 0], [0.5, -0.16], [0.001, -0.2]]); }; s.works(d, open).side(-0.88, 0.1, 1, door, 100); s.rod('steel', -0.72, d + 0.02, h - 0.4, h - 0.2, 0.09);
  }

  const slim = (draw) => (...a) => B.slim(() => draw(...a)); // easy to walk past
  return B.made({ ...S, note: (kind, data) => B.note(kind, { floor: G, ...data }), spot, legs, lamp, books, stack, basket, folded, shoes, vase, pot, art, mirror, sconce, towel, towelRing, hook, towelHook, handShower, rug, patternRug, tree, bed, nightstand: slim(nightstand), bench: slim(bench), monitor, desk: slim(desk), standingDesk: slim(standingDesk), chair: slim(chair), deskChair: slim(deskChair), sofa: slim(sofa), slim, television, mediaConsole, bookcase, garment, hang, wireBasket, closet, closetCorner, toilet, stoneTop, faucet, waterDispenser, vanity, gavino, shower, washer }, G, base);
}
