import * as THREE from 'three';
import { roundedBox, CX, CY } from './builder.js';

// Lever styles by group. Each is a lever on a plate, by the names in `LEVERS` and `PLATES`. The first is Baldwin's Tube lever with the contemporary round rose (PS.TUB.CRR), which the owner picked; `square` is Kwikset's Halifax.
export const DOOR_HANDLES = {
  'Round plate': [['tube', 'Round lever, round plate'], ['bent', 'Bent round lever, round plate'], ['knurled', 'Knurled lever, round plate'], ['wave', 'Curved lever, round plate'], ['flat', 'Flat lever, round plate']],
  'Square plate': [['square', 'Flat lever, square plate'], ['squareTube', 'Round lever, square plate'], ['squareWave', 'Curved lever, square plate']],
  'Long plate': [['longTube', 'Round lever, long plate'], ['longWave', 'Curved lever, long plate'], ['longFlat', 'Flat lever, long square plate']],
};
const STYLES = { tube: ['tube', 'round'], bent: ['bent', 'round'], knurled: ['knurled', 'round'], wave: ['wave', 'round'], flat: ['flat', 'round'], square: ['flat', 'square'], squareTube: ['tube', 'square'], squareWave: ['wave', 'square'], longTube: ['tube', 'long'], longWave: ['wave', 'long'], longFlat: ['flat', 'longSquare'] };
export const DOOR_HANDLE_VIEW = { id: 'doorHandles', level: '1', at: [22, 43.4, 2.24], from: [17, 40.2, 4] }; // looks past the door, since the camera stays 6 ft from what it turns around

// Pieces are drawn pointing along x toward the hinges, with y up and z out from the door.
// A rod through `rows` of [x, y, z, half depth, half height], with flat ends.
function rod(rows, around = 12, bump = () => 1) {
  const pos = [], index = [], n = rows.length;
  rows.forEach(([x, y, z, a, b], i) => {
    const [p, q] = [rows[Math.max(0, i - 1)], rows[Math.min(n - 1, i + 1)]], l = Math.hypot(q[0] - p[0], q[2] - p[2]), [tx, tz] = [(q[0] - p[0]) / l, (q[2] - p[2]) / l];
    for (let j = 0; j < around; j++) { const v = (j / around) * Math.PI * 2, r = bump(i, j), c = Math.cos(v) * a * r; pos.push(x - tz * c, y + Math.sin(v) * b * r, z + tx * c); }
  });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < around; j++) { const a = i * around + j, b = i * around + ((j + 1) % around); index.push(a, a + around, b, b, a + around, b + around); }
  const end = (i, back) => { const c = pos.length / 3; pos.push(...rows[i].slice(0, 3)); for (let j = 0; j < around; j++) { const a = i * around + j, b = i * around + ((j + 1) % around); index.push(...(back ? [c, a, b] : [c, b, a])); } };
  end(0, true); end(n - 1, false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); return g;
}
const slab = (x1, x2, y1, y2, z1, z2, r) => roundedBox(x2 - x1, y2 - y1, z2 - z1, 3, r).translate((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
const disc = (pts, n = 32) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r <= 0.001 ? 0 : r, h)), n).rotateX(Math.PI / 2);
// A rod that leaves the plate, turns a tight corner and runs on, so that its middle ends up `out` from the door.
const elbow = (r, out, turn = 0.05) => [[0, 0, 0.02, r, r], ...[0, 0.25, 0.5, 0.75, 1].map((t) => { const a = (t * Math.PI) / 2; return [turn * (1 - Math.cos(a)), 0, out - turn + turn * Math.sin(a), r, r]; })];
// Its far end, with the edge taken off.
const tip = (x, y, z, a, b = a, d = 0.006) => [[x - d, y, z, a, b], [x, y, z, a - d, b - d]];

const LEVERS = {
  tube: () => [[rod([...elbow(0.031, 0.15), ...tip(0.323, 0, 0.15, 0.031)])], [disc([[0.001, 0.02], [0.048, 0.02], [0.044, 0.042], [0.001, 0.042]])]],
  bent: () => { const r = 0.029, out = 0.15, x = 0.36, t = 0.05; return [[rod([...elbow(r, out), ...[0, 0.25, 0.5, 0.75, 1].map((q) => { const a = (q * Math.PI) / 2; return [x - t + t * Math.sin(a), 0, out - t + t * Math.cos(a), r, r]; }), [x, 0, 0.046, r, r], [x, 0, 0.04, r - 0.006, r - 0.006]])]]; },
  knurled: () => { const n = 28, a = 0.09, b = 0.312, rows = Array.from({ length: n + 1 }, (_, i) => [a + ((b - a) * i) / n, 0, 0.15, 0.031, 0.031]); return [[rod([...elbow(0.029, 0.15), ...tip(0.325, 0, 0.15, 0.029)])], [rod(rows, 20, (i, j) => ((i + j) % 2 ? 1.12 : 1)), true]]; },
  // Rises from the plate, dips and lifts again at the end, getting wider and thinner on the way.
  wave: () => { const at = (t) => [0.05 + 0.305 * t, 0.024 * Math.sin(t * Math.PI * 1.7) - 0.012 * t, 0.15 - 0.012 * Math.sin(t * Math.PI), 0.03 - 0.013 * t, 0.03 + 0.006 * Math.sin(t * Math.PI)]; return [[rod([...elbow(0.03, 0.15).slice(0, -1), ...Array.from({ length: 13 }, (_, i) => at(i / 12)), [0.361, at(1)[1], 0.15, 0.01, 0.022]], 14)]]; },
  flat: () => [[slab(-0.032, 0.032, -0.032, 0.032, 0.02, 0.17, 0.02)], [slab(-0.036, 0.33, -0.034, 0.034, 0.155, 0.205, 0.012)]],
};
// `narrow` is on the frame of a glass door, which has room for a tall, narrow plate only, with a lock below the lever.
const long = (round, w, y1, y2) => {
  if (!round) return [slab(-w, w, y1, y2, 0, 0.025, 0.012)];
  const s = new THREE.Shape(), r = w - 0.006; s.absarc(0, y2 - w, r, 0, Math.PI); s.absarc(0, y1 + w, r, Math.PI, Math.PI * 2); s.closePath();
  return [new THREE.ExtrudeGeometry(s, { depth: 0.017, bevelThickness: 0.007, bevelSize: 0.006, bevelSegments: 2, curveSegments: 14 }), true];
};
const PLATES = {
  round: () => [disc([[0.001, 0], [0.107, 0], [0.107, 0.018], [0.104, 0.025], [0.098, 0.028], [0.001, 0.028]])],
  square: () => [slab(-0.108, 0.108, -0.108, 0.108, 0, 0.026, 0.012)],
  long: () => long(true, 0.075, -0.5, 0.25), longSquare: () => long(false, 0.075, -0.5, 0.25),
};
const made = {};
const parts = (style, narrow) => (made[`${style} ${narrow}`] ??= (() => {
  const [lever, plate] = STYLES[style], round = plate === 'round' || plate === 'long';
  return [...LEVERS[lever](), ...(narrow ? [long(round, 0.06, -0.52, 0.2), [slab(-0.02, 0.02, -0.42, -0.34, 0.02, 0.06, 0.01)]] : [PLATES[plate]()])];
})());
// Straight pull for a pair of doors, and the flush one of a sliding door.
const pull = (round) => (made[`pull ${round}`] ??= round ? (() => { const r = 0.028, e = 0.3, out = 0.17, t = 0.05, bend = (s, back) => [0, 0.25, 0.5, 0.75, 1].map((q) => { const a = ((back ? 1 - q : q) * Math.PI) / 2; return [s * (e - t * (1 - Math.cos(a))), 0, out - t + t * Math.sin(a), r, r]; }); return [[rod([[-e, 0, 0, r, r], ...bend(-1), ...bend(1, true), [e, 0, 0, r, r]]).rotateZ(Math.PI / 2)], ...[-e, e].map((y) => [disc([[0.001, 0], [0.05, 0], [0.05, 0.01], [0.044, 0.015], [0.001, 0.015]]).translate(0, y, 0)])]; })()
  : [[slab(-0.035, 0.035, -0.33, 0.33, 0.15, 0.2, 0.002)], [slab(-0.035, 0.035, -0.33, -0.27, 0, 0.155, 0.002)], [slab(-0.035, 0.035, 0.27, 0.33, 0, 0.155, 0.002)]]);
const flush = (round) => (made[`flush ${round}`] ??= round ? [[disc([[0.095, 0], [0.095, 0.008], [0.088, 0.012], [0.08, 0.008], [0.078, 0.002]])], [disc([[0.079, 0.003], [0.001, 0.003]]), true, 'bronzeShade']] : [[slab(-0.075, 0.075, -0.2, 0.2, -0.004, 0.008, 0.002)]]);

// Puts a set of pieces on a door. `to(u, d)` gives the plan point for a distance along the door toward its hinges and out from its face.
function mount(B, group, pieces, to, y) {
  const o = to(0, 0), [u, d] = [to(1, 0), to(0, 1)].map((p) => [p[0] - o[0], p[1] - o[1]]), flip = u[0] * d[1] - u[1] * d[0] < 0;
  for (const [geo, flat, mat = 'bronze'] of pieces) {
    const p = geo.attributes.position, pos = new Float32Array(p.count * 3), index = geo.index ? [...geo.index.array] : Array.from({ length: p.count }, (_, i) => i), g = new THREE.BufferGeometry();
    for (let i = 0; i < p.count; i++) { const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)]; pos[i * 3] = o[0] + a * u[0] + c * d[0] - CX; pos[i * 3 + 1] = y + b; pos[i * 3 + 2] = o[1] + a * u[1] + c * d[1] - CY; }
    if (flip) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(index); B.add(group, mat, g, !flat);
  }
}
const round = (style) => /round|^long$/.test(STYLES[style][1]);
export const lever = (B, group, to, y, narrow = false) => mount(B, group, parts(B.handles, narrow), to, y);
export const pairPull = (B, group, to, y) => mount(B, group, pull(round(B.handles)), to, y);
export const flushPull = (B, group, to, y) => mount(B, group, flush(round(B.handles)), to, y);
