import * as THREE from 'three';
import { GARAGE_FLOOR } from './plan.js';
import { roundedBox, toWorld } from './builder.js';

const G = 'furn', TAIL = 45.32; // where the back bumpers stop, 1 ft from the inside of the garage doors

// Smooth curve through [at, value] points that never overshoots them.
function curve(pts) {
  const n = pts.length, slope = [], m = [];
  for (let i = 0; i < n - 1; i++) slope.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  for (let i = 0; i < n; i++) { const a = slope[i - 1] ?? slope[i], b = slope[i] ?? a; m.push(a * b <= 0 ? 0 : (2 * a * b) / (a + b)); }
  return (v) => {
    if (v <= pts[0][0]) return pts[0][1]; if (v >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (v > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (v - pts[i][0]) / h, u = 1 - t;
    return pts[i][1] * u * u * (1 + 2 * t) + pts[i + 1][1] * t * t * (3 - 2 * t) + h * (m[i] * t * u * u - m[i + 1] * t * t * u);
  };
}

// A car body with curved sides, hood, glass and roof. Points are [out from the middle, back from the nose, up from the floor],
// and everything is drawn on both sides. `spec` gives these curves by distance from the nose:
//   top: height along the middle; belt: height where the sides end and the windows begin; plan: half the width; bow: how far
//   the middle sticks out ahead of the sides. `inset` narrows the sides by height, from 0 at the sill to 1 at the belt.
function body(B, x0, y0, spec) {
  const { from, to, sill, arches, lean, crown, rail = 0.13, cab } = spec, [top, belt, plan, bow, inset] = [spec.top, spec.belt, spec.plan, spec.bow, spec.inset].map(curve), front = curve(spec.front), rear = curve(spec.rear);
  const fade = (d) => Math.max(0, 1 - d / 1.2) ** 2;
  // Bends the nose, windshield and tail, and leans the bumpers.
  const bend = (x, y, z) => y - bow(y) * (1 - Math.min(1, Math.abs(x) / plan(y)) ** 2) + front(z) * fade(y - from) - rear(z) * fade(to - y);
  const side = (y, z) => plan(y) - inset((z - sill) / (belt(y) - sill)), base = (y) => side(y, belt(y)) - 0.09, glassX = (y, z) => base(y) - lean * (z - belt(y));

  const quads = new Map(), v = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3();
  const world = ([x, y, z]) => toWorld(x0 + x, y0 + bend(x, y, z), GARAGE_FLOOR + z);
  // Adds a triangle on both sides, facing away from `core`.
  const tri = (mat, pts, core) => {
    if (!quads.has(mat)) quads.set(mat, []); const out = quads.get(mat);
    for (const s of [1, -1]) {
      const [a, b, c] = pts.map(([x, y, z]) => world([s * x, y, z])), o = world([s * core[0], core[1], core[2]]);
      const flip = v.copy(e.subVectors(b, a)).cross(f.subVectors(c, a)).dot(e.addVectors(a, b).add(c).divideScalar(3).sub(o)) < 0;
      if (v.lengthSq() > 1e-12) for (const p of flip ? [a, c, b] : [a, b, c]) out.push(p.x, p.y, p.z);
    }
  };
  const quad = (mat, a, b, c, d, core) => { tri(mat, [a, b, c], core); tri(mat, [a, c, d], core); };

  // Stations from nose to tail, closer together where the shape turns. Both edges of a wheel opening get two.
  const ys = [];
  for (let y = from; y < to; y += 0.24) ys.push([y]); ys.push([to]);
  for (const y of spec.cuts) ys.push([y]); for (const d of [0.05, 0.12]) ys.push([from + d], [to - d]);
  for (const [c, r] of arches) { for (let i = 1; i < 18; i++) ys.push([c - r * Math.cos((i * Math.PI) / 18)]); ys.push([c - r, 0], [c - r + 1e-4, 1], [c + r - 1e-4, 1], [c + r, 0]); }
  ys.sort((a, b) => a[0] - b[0]);
  const LEVELS = [0, 0.06, 0.14, 0.26, 0.4, 0.55, 0.7, 0.8, 0.88, 0.93, 0.97, 1], ACROSS = [1, 0.8, 0.6, 0.4, 0.2, 0];
  const foot = (y) => { let z = sill; for (const [c, r, up] of arches) { const d = r * r - (y - c) ** 2; if (d > 0) z = Math.max(z, up + Math.sqrt(d)); } return z; };
  const ring = (y) => {
    const b = belt(y), z0 = foot(y), open = cab && y > cab, sides = LEVELS.map((t) => { const z = z0 + (b - z0) * t; return [side(y, z), y, z]; });
    if (open) return { sides };
    const ze = Math.max(b + 0.02, top(y) - crown), xe = glassX(y, ze), over = ([k, x]) => [x, y, ze + (top(y) - ze) * (1 - k * k)];
    const panes = [0, 0.05, 0.35, 0.65, 0.95, 1].map((t) => { const z = b + 0.02 + (ze - b - 0.02) * t; return [glassX(y, z), y, z]; });
    return { sides, panes, roof: [over([1, xe]), ...ACROSS.map((k) => { const s = (xe - rail) * k; return over([s / xe, s]); })] };
  };
  const { paint } = spec, rings = ys.map(([y]) => ring(y));
  for (let i = 1; i < rings.length; i++) {
    const p = rings[i - 1], q = rings[i], y = (ys[i - 1][0] + ys[i][0]) / 2, core = [0, y, 1.6];
    if (ys[i][0] - ys[i - 1][0] < 2e-4) continue;
    const strip = (mat, a, b) => { for (let j = 1; j < a.length; j++) quad(typeof mat === 'function' ? mat(j) : mat, a[j - 1], a[j], b[j], b[j - 1], core); };
    strip(paint, p.sides, q.sides);
    if (arches.some(([c, r]) => Math.abs(y - c) < r)) { const [a, b] = [p.sides[0], q.sides[0]]; quad('dark', a, b, [b[0] - 1.1, b[1], b[2]], [a[0] - 1.1, a[1], a[2]], [a[0], arches.reduce((m, w) => (Math.abs(w[0] - y) < Math.abs(m - y) ? w[0] : m), 99), 9]); }
    if (!p.roof || !q.roof) continue;
    const above = spec.above(y); strip(paint, [p.sides.at(-1), p.panes[0]], [q.sides.at(-1), q.panes[0]]);
    strip(y > spec.panes[0] && y < spec.panes[1] ? (j) => (j === 1 || j === 5 ? 'matteBlack' : 'carGlass') : paint, p.panes, q.panes); strip((j) => (j === 1 ? spec.rails ?? paint : above), p.roof, q.roof);
  }
  // Closes the nose and the tail.
  for (const [r, y, d] of [[rings[0], from, 1], [rings.at(-1), to, -1]]) {
    const row = (p) => [1, 0.9, 0.75, 0.5, 0.25, 0].map((k) => [p[0] * k, y, p[2]]), rows = r.sides.map(row); if (r.roof) rows.push(r.roof);
    for (let i = 1; i < rows.length; i++) for (let j = 1; j < 6; j++) quad(paint, rows[i - 1][j - 1], rows[i - 1][j], rows[i][j], rows[i][j - 1], [0, y + d * 4, 2]);
    if (r.roof) for (let j = 5; j < 6; j++) tri(paint, [rows.at(-1)[5], rows.at(-1)[6], rows.at(-2)[5]], [0, y + d * 4, 2]);
  }

  // A flat outline laid on the body, `off` out from it. `at` turns outline points into body points.
  const lay = (mat, pts, at, core) => {
    const shape = pts.map((p) => new THREE.Vector2(...p));
    const cut = (a, b, c, n) => {
      const far = [[a, b, c], [b, c, a], [c, a, b]].sort((p, q) => q[0].distanceToSquared(q[1]) - p[0].distanceToSquared(p[1]))[0];
      if (n > 9 || far[0].distanceTo(far[1]) < 0.3) return tri(mat, [a, b, c].map((p) => at(p.x, p.y)), core);
      const m = far[0].clone().add(far[1]).multiplyScalar(0.5); cut(far[0], m, far[2], n + 1); cut(m, far[1], far[2], n + 1);
    };
    for (const t of THREE.ShapeUtils.triangulateShape(shape, [])) cut(...t.map((i) => shape[i]), 0);
  };
  const shapes = {
    nose: (mat, pts, off = 0.015) => lay(mat, pts, (x, z) => [x, from - off, z], [0, from + 4, 2]), // points are [out, up]
    tail: (mat, pts, off = 0.015) => lay(mat, pts, (x, z) => [x, to + off, z], [0, to - 4, 2]),
    flank: (mat, pts, off = 0.012) => lay(mat, pts, (y, z) => [side(y, z) + off, y, z], [0, (from + to) / 2, 2]), // points are [back, up]
    pane: (mat, pts, off = 0.012) => lay(mat, pts, (y, z) => [glassX(y, z) + off, y, z], [0, (from + to) / 2, 2]),
    // A thin line along the flank or the windows.
    seam: (pts, on = 'flank', mat = 'carSeam', wide = 0.018, off = 0.016) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [((b[1] - a[1]) / l) * wide, ((a[0] - b[0]) / l) * wide]; shapes[on](mat, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], off); } },
    free: (mat, pts, core) => { for (let i = 2; i < pts.length; i++) tri(mat, [pts[0], pts[i - 1], pts[i]], core); },
    // Rounded block on both sides.
    block: (mat, [x1, x2, y1, y2, z1, z2], r = 0.05, turn = 0) => { for (const s of [1, -1]) { const p = toWorld(x0 + (s * (x1 + x2)) / 2, y0 + (y1 + y2) / 2, GARAGE_FLOOR + (z1 + z2) / 2); B.add(G, mat, roundedBox(x2 - x1, z2 - z1, y2 - y1, 2, r).rotateY(s * turn).translate(p.x, p.y, p.z), true); } },
    box: (mat, x1, x2, y1, y2, z1, z2) => { B.box(G, mat, x0 + x1, x0 + x2, y0 + y1, y0 + y2, GARAGE_FLOOR + z1, GARAGE_FLOOR + z2); },
    side, glassX, belt, bend,
    finish: () => { for (const [mat, list] of quads) B.add(G, mat, new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from(list), 3)), true); },
  };
  return shapes;
}

// Tire, dark well, rim and spokes. `x` is the outside face, and `spokes` lists [mat, count, angle between a pair, width].
function wheel(B, x0, y0, { x, y, r, rim, wide, spokes, lip = 'steel', brake }) {
  for (const s of [1, -1]) {
    const put = (mat, geo, d = 0, smooth = true) => { const p = toWorld(x0 + s * (x - d), y0 + y, GARAGE_FLOOR + r); B.add(G, mat, geo.translate(p.x, p.y, p.z), smooth); };
    const turned = (mat, pts, n = 48) => { const g = new THREE.LatheGeometry(pts.map(([a, d]) => new THREE.Vector2(a, d)), n); put(mat, g.rotateZ(s > 0 ? -Math.PI / 2 : Math.PI / 2)); };
    turned('tire', [[rim, -wide], [r - 0.06, -wide], [r, -wide + 0.07], [r, -0.09], [r - 0.05, -0.02], [rim + 0.05, 0.005], [rim, -0.02]]);
    turned(lip, [[rim - 0.055, -0.1], [rim - 0.045, -0.02], [rim, -0.005], [rim + 0.012, -0.02]]); turned('dark', [[0.001, -0.42], [rim - 0.05, -0.42], [rim - 0.05, -0.02]]);
    turned('steel', [[0.001, -0.33], [rim * 0.72, -0.33], [rim * 0.72, -0.37]], 32);
    if (brake) { const g = roundedBox(0.16, 0.62, 0.26, 1, 0.04); g.translate(0, 0, rim * 0.6).rotateX(-0.5); put(brake, g, 0.27); }
    for (const [mat, count, pair, w, out] of spokes) for (let i = 0; i < count; i++) for (const k of pair ? [-1, 1] : [0]) {
      const g = new THREE.BoxGeometry(0.07, rim - 0.1, w); g.translate(0, (rim - 0.1) / 2 + 0.06, 0).rotateX(((i * 2) / count) * Math.PI + k * pair); put(mat, g, 0.09 - out, false);
    }
    turned('matteBlack', [[0.001, -0.02], [0.17, -0.02], [0.2, -0.06], [0.2, -0.14]], 24);
  }
}

const mirrored = (pts) => [...pts, ...pts.toReversed().map(([x, z]) => [-x, z])];

// BMW i4 M50: 188.3" long, 72.9" wide without mirrors, 57" high, on a 112.4" wheelbase with 19" wheels.
function i4(B, x) {
  const L = 15.69, y0 = TAIL - L, FRONT = 2.83, REAR = 12.2, R = 1.113, P = 'carPaint';
  const c = body(B, x, y0, {
    paint: P, from: 0.5, to: L - 0.3, sill: 0.5, arches: [[FRONT, 1.24, 1.08], [REAR, 1.25, 1.08]], lean: 0.5, crown: 0.17, panes: [4.5, 13.3], rails: P,
    top: [[0.5, 2.36], [0.75, 2.47], [1.5, 2.62], [3, 2.84], [4.5, 3.02], [5.6, 3.72], [7, 4.5], [7.8, 4.69], [8.8, 4.75], [9.8, 4.68], [11.4, 4.3], [12.7, 3.84], [13.7, 3.5], [14.8, 3.42], [15.2, 3.43], [15.39, 3.38]],
    belt: [[0.5, 2.2], [0.8, 2.32], [2.6, 2.66], [4.5, 2.86], [8, 2.98], [12, 3.1], [14.6, 3.16], [15.39, 3.1]],
    plan: [[0.5, 2.35], [0.62, 2.52], [0.95, 2.72], [1.7, 2.92], [2.9, 3.02], [5, 2.97], [8.5, 2.98], [12.2, 3.038], [13.8, 2.97], [14.8, 2.83], [15.2, 2.68], [15.39, 2.5]],
    bow: [[0.5, 0.5], [2, 0.42], [4.5, 0.3], [7.5, 0.12], [9, 0], [12, -0.12], [14, -0.2], [15.39, -0.3]],
    inset: [[0, 0.2], [0.1, 0.09], [0.24, 0.06], [0.42, 0.01], [0.6, 0], [0.76, 0.04], [0.9, 0.08], [0.96, 0.115], [1, 0.16]],
    front: [[0.5, 0.12], [1, 0], [1.9, 0.02], [2.4, 0.12]], rear: [[0.5, 0.25], [1.1, 0.05], [2.2, 0], [3.4, 0.12]],
    cuts: [4.5, 7.05, 7.35, 9.9, 13.3, 13.55],
    above: (y) => (y < 4.5 ? P : y < 7.05 ? 'carGlass' : y < 7.35 ? P : y < 9.9 ? 'carGlass' : y < 10.3 ? P : y < 13.55 ? 'carGlass' : P),
  });
  // Two tall kidney grilles in one closed panel, slim lights, side air curtains and the lower intake.
  const kidney = (k) => [[0.05, 1.12], [0.05, 2.12], [0.14, 2.24], [0.66, 2.2], [0.86, 2.0], [0.76, 1.2], [0.6, 1.04], [0.15, 1.02]].map(([a, z]) => [0.44 + (a - 0.44) * k, 1.63 + (z - 1.63) * k]);
  c.nose('steel', kidney(1), 0.02); c.nose('blackGlass', kidney(0.92), 0.03); for (let i = 1; i < 6; i++) c.nose('dark', [[0.14, 1.12 + i * 0.17], [0.76, 1.12 + i * 0.17], [0.76, 1.135 + i * 0.17], [0.14, 1.135 + i * 0.17]], 0.036);
  c.nose('blackGlass', [[1.14, 1.93], [1.2, 2.13], [2.35, 2.17], [2.38, 1.98], [1.7, 1.86]], 0.02); for (const a of [1.24, 1.8]) c.nose('headlamp', [[a, 1.95], [a + 0.05, 2.09], [a + 0.46, 2.11], [a + 0.46, 2.05], [a + 0.13, 2.04], [a + 0.09, 1.95]], 0.032);
  c.flank('blackGlass', [[0.52, 1.98], [0.52, 2.17], [1.25, 2.36], [1.55, 2.38], [1.2, 2.17]], 0.014); c.flank('headlamp', [[0.56, 2.08], [0.56, 2.13], [1.15, 2.3], [1.1, 2.23]], 0.022);
  c.nose('matteBlack', mirrored([[0, 0.56], [1.5, 0.56], [1.75, 0.72], [1.35, 0.93], [0, 0.93]]), 0.02); c.nose('matteBlack', [[1.86, 0.72], [2.02, 1.5], [2.22, 1.58], [2.26, 0.76]], 0.02);
  // Tail: L-shaped lights, black diffuser and lip spoiler. An electric car has no tailpipes.
  c.tail('taillamp', [[0.98, 2.62], [1.06, 2.8], [2.46, 2.86], [2.5, 2.42], [2.3, 2.38], [2.2, 2.62]], 0.02); c.tail('blackGlass', [[1.12, 2.67], [1.16, 2.73], [2.3, 2.77], [2.3, 2.71]], 0.03); c.flank('taillamp', [[15.37, 2.42], [15.37, 2.86], [14.75, 2.92], [14.5, 2.86], [15.0, 2.66]], 0.035);
  c.tail('matteBlack', mirrored([[0, 0.55], [1.7, 0.55], [2.1, 0.75], [2.2, 1.12], [1.6, 1.18], [1.4, 1.0], [0, 1.0]]), 0.02); for (const a of [0.25, 0.75, 1.25]) c.tail('dark', [[a, 0.58], [a + 0.04, 0.98], [a + 0.08, 0.98], [a + 0.04, 0.58]], 0.05);
  c.tail('casing', mirrored([[0, 1.75], [0.5, 1.75], [0.5, 2.24], [0, 2.24]]), 0.02); c.tail('carSeam', mirrored([[0, 2.86], [1.7, 2.86], [1.7, 2.875], [0, 2.875]]), 0.012); c.nose('casing', mirrored([[0, 0.98], [0.5, 0.98], [0.5, 1.0], [0, 1.0]]), 0.02);
  c.block('matteBlack', [-0.02, 2.3, 15.28, 15.52, 3.37, 3.42], 0.02);
  // Black sills, doors, flush handles and the painted rear pillar.
  c.flank('matteBlack', [[4.15, 0.5], [4.1, 0.74], [10.9, 0.74], [10.85, 0.5]], 0.02);
  c.seam([[4.75, 2.85], [4.62, 2.2], [4.72, 0.78]]); c.seam([[8.35, 2.97], [8.4, 1.6], [8.3, 0.78]]); c.seam([[11.75, 3.06], [11.5, 2.5], [10.85, 1.6], [10.75, 0.78]]);
  c.seam([[8.12, 2.98], [8.28, 4.4]], 'pane', 'matteBlack', 0.09, 0.014); c.pane(P, [[12.15, 3.13], [11.75, 3.3], [12.05, 3.55], [12.0, 4.04], [13.35, 3.6], [13.35, 3.2]], 0.014);
  for (const a of [7.2, 10.6]) c.block('steel', [c.side(a + 0.3, 2.52) - 0.02, c.side(a + 0.3, 2.52) + 0.035, a, a + 0.62, 2.48, 2.56], 0.02);
  c.block('matteBlack', [2.98, 3.38, 5.1, 5.45, 2.98, 3.32], 0.12); c.block('matteBlack', [2.7, 3.1, 5.2, 5.35, 2.95, 3.03], 0.03);
  c.box('dark', -2.0, 2.0, 1.1, 14.6, 0.42, 2.2);
  c.finish();
  for (const y of [FRONT, REAR]) wheel(B, x, y0, { x: 2.94, y, r: R, rim: 0.79, wide: 0.8, spokes: [['matteBlack', 5, 0.17, 0.12, 0], ['steel', 5, 0.17, 0.045, 0.012]], brake: 'caliper' });
}

// GMC Sierra EV Denali: 233.4" long, 83.8" wide without mirrors, 78" high, on a 146" wheelbase with 24" wheels and a 5'-10" bed.
function sierra(B, x) {
  const L = 19.45, y0 = TAIL - L, FRONT = 3.15, REAR = 15.32, R = 1.45, P = 'truckPaint', CAB = 13.4;
  const c = body(B, x, y0, {
    paint: P, from: 0.42, to: L - 0.16, sill: 1.12, arches: [[FRONT, 1.64, 1.42], [REAR, 1.64, 1.42]], lean: 0.33, crown: 0.2, rail: 0.16, panes: [4.95, CAB], cab: CAB, rails: P,
    top: [[0.42, 4.12], [0.62, 4.28], [1.4, 4.4], [3, 4.5], [4.95, 4.62], [6, 5.36], [7.2, 6.12], [8.1, 6.42], [9.4, 6.5], [12, 6.46], [13.1, 6.34], [13.4, 6.26]],
    belt: [[0.42, 3.94], [0.7, 4.12], [3, 4.3], [5, 4.4], [13.4, 4.5], [16, 4.5], [19.29, 4.52]],
    plan: [[0.42, 3.08], [0.55, 3.24], [0.9, 3.38], [1.6, 3.47], [3.2, 3.49], [15.3, 3.49], [18.4, 3.46], [19.1, 3.38], [19.29, 3.28]],
    bow: [[0.42, 0.42], [2.5, 0.32], [5, 0.28], [8, 0.08], [10, 0], [18, 0], [19.29, -0.1]],
    inset: [[0, 0.2], [0.08, 0.1], [0.2, 0.08], [0.32, 0.02], [0.55, 0], [0.75, 0.03], [0.88, 0.055], [0.95, 0.085], [1, 0.13]],
    front: [[1.1, 0.35], [1.7, 0.05], [2.6, 0], [3.9, 0.08]], rear: [[1.1, 0.1], [2, 0], [4.5, 0.02]],
    cuts: [4.95, 7.2, 7.6, CAB - 0.02, CAB, CAB + 0.02], above: (y) => (y < 4.95 ? P : y < 7.2 ? 'carGlass' : y < 7.6 ? P : y < 12.9 ? 'carGlass' : P),
  });
  // Closed grille panel with a lit outline, C-shaped lights at the corners, and a dark lower bumper.
  const shield = (k) => mirrored([[0, 2.42], [1.95, 2.42], [2.32, 2.75], [2.42, 3.6], [2.3, 3.82], [0, 3.82]].map(([a, z]) => [a * k, 3.12 + (z - 3.12) * (k < 1 ? k - 0.03 : 1)]));
  c.nose('headlamp', shield(1), 0.02); c.nose('blackGlass', shield(0.975), 0.03);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 15; j++) { const a = 0.05 + j * 0.146 + (i % 2) * 0.07, z = 2.58 + i * 0.19; if (a < 1.75 + i * 0.09) c.nose('steel', [[a, z], [a + 0.05, z], [a + 0.05, z + 0.1], [a, z + 0.1]], 0.038); }
  c.nose('blackGlass', [[2.52, 2.3], [2.52, 3.86], [3.06, 3.86], [3.1, 2.3]], 0.02); c.nose('headlamp', [[2.6, 2.38], [2.6, 2.48], [2.93, 2.48], [2.93, 3.68], [2.6, 3.68], [2.6, 3.79], [3.04, 3.79], [3.06, 2.38]], 0.032); for (const z of [2.72, 3.05, 3.37]) c.nose('headlamp', [[2.6, z], [2.6, z + 0.1], [2.82, z + 0.1], [2.82, z]], 0.032);
  c.nose('matteBlack', mirrored([[0, 1.14], [2.6, 1.14], [2.95, 1.5], [2.95, 2.15], [2.45, 2.2], [2.2, 1.95], [0, 1.95]]), 0.02); c.nose('steel', mirrored([[0, 1.2], [1.5, 1.2], [1.65, 1.42], [0, 1.42]]), 0.032);
  // Tall C-shaped tail lights and the stepped tailgate.
  c.tail('taillamp', [[2.78, 2.75], [2.78, 2.9], [3.04, 2.9], [3.04, 4.2], [2.78, 4.2], [2.78, 4.36], [3.24, 4.36], [3.26, 2.75]], 0.02); c.tail('blackGlass', [[2.78, 2.95], [2.78, 4.15], [2.99, 4.15], [2.99, 2.95]], 0.016); c.flank('taillamp', [[19.27, 2.8], [19.27, 4.36], [18.85, 4.36], [19.0, 2.8]], 0.03);
  for (const pts of [[[2.68, 2.2], [2.68, 4.4], [2.7, 4.4], [2.7, 2.2]], [[1.75, 3.05], [1.75, 4.4], [1.77, 4.4], [1.77, 3.05]]]) c.tail('carSeam', pts, 0.012); c.tail('carSeam', mirrored([[0, 3.03], [1.77, 3.03], [1.77, 3.05], [0, 3.05]]), 0.012); c.tail('blackGlass', mirrored([[0, 3.62], [1.25, 3.62], [1.25, 3.84], [0, 3.84]]), 0.014);
  c.tail('matteBlack', mirrored([[0, 1.14], [3.1, 1.14], [3.2, 2.05], [0, 2.05]]), 0.04); c.tail('steel', mirrored([[0, 1.92], [3.12, 1.92], [3.14, 2.02], [0, 2.02]]), 0.055); c.tail('casing', mirrored([[0, 1.32], [0.5, 1.32], [0.5, 1.8], [0, 1.8]]), 0.055);
  // The bed: rails, liner and floor. Behind the cab the roof line runs down to the bed in a sail on each side.
  const end = L - 0.22, inner = 2.85; c.free('matteBlack', [[c.side(CAB, 4.5), CAB, 4.505], [c.side(18.9, 4.5), 18.9, 4.505], [inner, 18.9, 4.505], [inner, CAB, 4.505]], [2, 16, 2]);
  c.box('matteBlack', -3.1, 3.1, 18.92, end, 4.44, 4.53); c.box('dark', -3.1, 3.1, CAB, end - 0.1, 2.6, 2.68); c.free('dark', [[inner, CAB, 2.6], [inner, 18.95, 2.6], [inner, 18.95, 4.505], [inner, CAB, 4.505]], [9, 16, 3]); c.box('dark', -3.0, 3.0, 18.9, 18.95, 2.6, 4.46);
  c.box(P, -3.05, 3.05, CAB - 0.12, CAB - 0.02, 2.6, 4.6); c.free(P, [[0, CAB - 0.01, 4.5], [c.glassX(CAB, 4.5), CAB - 0.01, 4.5], [c.glassX(CAB, 6.06), CAB - 0.01, 6.06], [0, CAB - 0.01, 6.26]], [0, 5, 5]); c.free('carGlass', [[0, CAB + 0.01, 4.72], [2.4, CAB + 0.01, 4.72], [2.2, CAB + 0.01, 5.8], [0, CAB + 0.01, 5.85]], [0, 5, 5]);
  const sail = [[CAB - 0.02, 4.5], [CAB - 0.02, 6.08], [CAB + 0.5, 5.75], [CAB + 1.3, 5.1], [CAB + 2.3, 4.7], [CAB + 3, 4.5]], skin = (k) => sail.map(([y, z]) => [c.glassX(CAB, z) + 0.06 - k, y, z]), [far, near] = [skin(0), skin(0.3)];
  c.free(P, far, [0, 14, 4]); c.free(P, near, [9, 14, 4]); for (let i = 2; i < sail.length; i++) { c.free(P, [far[i - 1], far[i], near[i]], [2.6, 13, 3]); c.free(P, [far[i - 1], near[i], near[i - 1]], [2.6, 13, 3]); }
  // Doors, handles, steps, mirrors and roof marker lights.
  c.seam([[5.35, 4.4], [5.2, 3.2], [5.25, 1.42]]); c.seam([[9.35, 4.45], [9.35, 1.42]]); c.seam([[13.0, 4.48], [13.0, 3.1], [13.3, 2.6]]); c.seam([[5.25, 1.44], [13.2, 1.44]]);
  c.seam([[9.22, 4.52], [9.3, 6.2]], 'pane', 'matteBlack', 0.12, 0.014); c.pane(P, [[12.75, 4.53], [12.55, 5.95], [12.3, 6.2], [13.38, 6.05], [13.38, 4.53]], 0.014);
  for (const a of [8.35, 12.05]) c.block('steel', [c.side(a, 3.85) - 0.02, c.side(a, 3.85) + 0.06, a, a + 0.75, 3.79, 3.9], 0.03);
  c.block('matteBlack', [3.1, 3.6, 5.2, 12.9, 1.02, 1.16], 0.05); c.block('matteBlack', [3.42, 3.95, 5.75, 6.15, 4.5, 5.15], 0.12); c.block('matteBlack', [3.1, 3.5, 5.85, 6.0, 4.5, 4.6], 0.03);
  c.box('dark', -2.3, 2.3, 1.4, 18.4, 0.72, 2.6);
  c.finish();
  for (const y of [FRONT, REAR]) wheel(B, x, y0, { x: 3.4, y, r: R, rim: 1.0, wide: 0.9, spokes: [['matteBlack', 6, 0.13, 0.2, 0], ['steel', 6, 0.2, 0.05, 0.012]], lip: 'matteBlack' });
}

// Wall charger on the inside of the pillar between the garage doors, within reach of both charge ports, with its cable on a hook.
function charger(B, x, y) {
  const z = GARAGE_FLOOR + 4.3, p = toWorld(x, y, z), put = (mat, geo, a, b, c, smooth = true) => B.add(G, mat, geo.translate(p.x + a, p.y + c, p.z - b), smooth);
  put('casing', roundedBox(0.62, 1.05, 0.32, 2, 0.08), 0, 0.16, 0.1); put('blackGlass', roundedBox(0.46, 0.5, 0.02, 1, 0.01), 0, 0.325, 0.28); put('led', new THREE.BoxGeometry(0.3, 0.025, 0.012), 0, 0.34, 0.12, false);
  put('metal', new THREE.BoxGeometry(0.1, 0.1, 0.4), 0, 0.2, -0.62, false); put('metal', new THREE.BoxGeometry(0.1, 0.26, 0.05), 0, 0.42, -0.55, false);
  for (let i = 0; i < 4; i++) put('dark', new THREE.TorusGeometry(0.42 - i * 0.012, 0.032, 8, 40).scale(0.9, 1.35, 1), 0, 0.12 + i * 0.075, -1.12);
  const lead = new THREE.CatmullRomCurve3([[0.12, 0.16, -0.42], [0.14, 0.2, -0.6], [0.3, 0.24, -0.85], [0.37, 0.26, -1.1]].map(([a, b, c]) => new THREE.Vector3(a, c, -b))); put('dark', new THREE.TubeGeometry(lead, 20, 0.032, 8), 0, 0, 0);
  put('dark', roundedBox(0.17, 0.5, 0.2, 1, 0.05).rotateX(0.25), -0.42, 0.2, 0.0); put('steel', new THREE.CylinderGeometry(0.075, 0.075, 0.12, 16), -0.42, 0.2, -0.28);
}

// Both cars are parked nose in. The i4 charges at its right rear, on the charger's side.
export function vehicles(B, { mid, doors, face }) {
  B.section('vehicles', [mid], () => { i4(B, mid[0]); sierra(B, mid[1]); });
  B.section('charger', [doors, face], () => charger(B, (doors[0][1] + doors[1][0]) / 2, face - 0.58));
}
