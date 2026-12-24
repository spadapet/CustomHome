import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Styles by group. The first one is the default.
export const HARDWARE = {
  Simple: [
    ['arch', 'Arched pulls'], ['square', 'Square pulls'], ['bar', 'Bar pulls'], ['cup', 'Cup pulls and knobs'], ['knob', 'Round knobs'],
    ['squareKnob', 'Square knobs'], ['recessed', 'Recessed pulls'], ['edge', 'Edge pulls'], ['none', 'No handles, push to open'],
  ],
  Fancy: [
    ['rope', 'Twisted rope pulls'], ['fluted', 'Fluted pulls'], ['knurled', 'Knurled pulls'], ['bamboo', 'Bamboo pulls'], ['leaf', 'Leaf pulls'], ['french', 'French scroll pulls'],
    ['deco', 'Art deco pulls'], ['plate', 'Pulls on backplates'], ['bail', 'Antique drop pulls'], ['ring', 'Ring pulls'], ['shell', 'Seashell pulls'],
    ['glass', 'Glass and brass pulls'], ['crystal', 'Crystal knobs'], ['porcelain', 'Porcelain knobs'], ['flower', 'Flower knobs'],
  ],
};

const FRAME = 0.065, PANEL = 0.03; // how far the frame and the panel of a door stand out from the cabinet
const STILE = 0.085; // from the edge of a door to the middle of its frame

let detail = 1; // below 1 outside the kitchen, where nobody looks as closely
const sides = (n) => Math.max(8, Math.round((n * detail) / 2) * 2);

// Pieces are drawn lying along x, standing out along z, with y up, then turned to suit the cabinet.
const slab = (w, h, d, z, x = 0, r = 0.006) => new RoundedBoxGeometry(w, h, d, 3, r).translate(x, 0, z + d / 2);
const post = (r, z1, z2, x = 0) => new THREE.CylinderGeometry(r, r, z2 - z1, sides(20)).rotateX(Math.PI / 2).translate(x, 0, (z1 + z2) / 2);
const turned = (pts) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), sides(32)).rotateX(Math.PI / 2);

const rodX = (r, x1, x2, z, seg = sides(24)) => new THREE.CylinderGeometry(r, r, x2 - x1, seg).rotateZ(Math.PI / 2).translate((x1 + x2) / 2, 0, z);
const ball = (r, x, y, z) => new THREE.SphereGeometry(r, sides(18), sides(12)).translate(x, y, z);
// Turned foot that carries a bar of radius `r` whose middle is `out` from the door.
const foot = (r, out, x) => turned([[0.001, 0], [r * 2.3, 0], [r * 2.3, 0.008], [r * 1.7, 0.016], [r * 0.95, 0.03], [r * 0.8, out * 0.6], [r * 1.1, out], [0.001, out]]).translate(x, 0, 0);
// A curved sheet. `f(u, v)` gives a point for u and v from 0 to 1, and `back` faces it the other way.
function sheet(nu, nv, f, back = false) {
  const pos = [], index = [], g = new THREE.BufferGeometry();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...f(i / nu, j / nv, i, j));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    index.push(...(back ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1]));
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index);
  return g;
}
// A rod along `path(t)`, which gives [x, z]. `radius(t, angle)` shapes it.
const sweep = (path, radius, along, around) => sheet(along, around, (t, v, i, j) => {
  const [x, z] = path(t), [x1, z1] = path(t - 1e-3), [x2, z2] = path(t + 1e-3), l = Math.hypot(x2 - x1, z2 - z1), a = v * Math.PI * 2, r = radius(t, a, i, j);
  return [x - ((z2 - z1) / l) * Math.cos(a) * r, Math.sin(a) * r, z + ((x2 - x1) / l) * Math.cos(a) * r];
});
const straight = (x1, x2, z) => (t) => [x1 + (x2 - x1) * t, z];
const bowed = (e, h) => (t) => [e * (-((1 - t) ** 3) - 2.4 * t * (1 - t) ** 2 + 2.4 * t * t * (1 - t) + t ** 3), 3 * h * t * (1 - t)];
// Flat plate with a beveled edge. `pts` are [x, y] corners, or [cx, cy, x, y] for a curve, around the right half from top to bottom.
const plaque = (pts) => {
  const s = new THREE.Shape(), all = [...pts], p = (q) => q.slice(-2);
  for (let i = pts.length - 1; i > 0; i--) { const [x, y] = p(pts[i - 1]), c = pts[i].length > 2 ? [-pts[i][0], pts[i][1]] : []; all.push([...c, -x, y]); }
  s.moveTo(...pts[0]); for (const q of all.slice(1)) q.length > 2 ? s.quadraticCurveTo(...q) : s.lineTo(...q);
  return { flat: true, geo: new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelThickness: 0.007, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10 }) };
};
const sizes = (len, big) => { const r = big ? 0.031 : 0.021, out = big ? 0.15 : 0.1; return { r, out, e: len / 2 - r * 2.3 }; };
// Bar on two turned feet with a ball at each end.
const footed = (len, big, middle) => { const { r, out, e } = sizes(len, big); return [...middle(r, out, e), ...[-e, e].flatMap((x) => [foot(r, out, x), ball(r * 1.4, x, 0, out)])]; };
const collars = (r, out, e) => [-1, 1].flatMap((s) => [0, 1.1].map((q) => { const x = s * (e - r * (2 + q)); return rodX(r * 1.28, x - r * 0.28, x + r * 0.28, out); }));

const PULLS = {
  arch(len, big) {
    const r = big ? 0.032 : 0.02, h = big ? 0.2 : 0.15, e = len / 2 - r * 1.5, v = (x, z) => new THREE.Vector3(x, 0, z);
    const bow = new THREE.CubicBezierCurve3(v(-e, 0), v(-e * 0.8, h), v(e * 0.8, h), v(e, 0));
    return [new THREE.TubeGeometry(bow, 40, r, 14), post(r * 1.5, 0, 0.012, -e), post(r * 1.5, 0, 0.012, e)];
  },
  square(len, big) {
    const t = big ? 0.055 : 0.036, out = big ? 0.17 : 0.115;
    return [slab(len, t, t, out - t), slab(t, t, out - 0.01, 0, -len / 2 + t / 2), slab(t, t, out - 0.01, 0, len / 2 - t / 2)];
  },
  bar(len, big) {
    const r = big ? 0.036 : 0.021, out = big ? 0.17 : 0.115, x = len / 2 - (big ? 0.25 : 0.1);
    return [new THREE.CylinderGeometry(r, r, len, 20).rotateZ(Math.PI / 2).translate(0, 0, out - r), post(r * 0.75, 0, out - r, -x), post(r * 0.75, 0, out - r, x)];
  },
  // A quarter of a hollow ball, open at the bottom for fingers.
  cup() {
    const shell = (x, y, z) => new THREE.SphereGeometry(1, 28, 12, 0, Math.PI, 0, Math.PI / 2).scale(x, y, z).translate(0, -0.06, 0);
    const inside = shell(0.142, 0.112, 0.082), i = inside.index.array;
    for (let n = 0; n < i.length; n += 3) [i[n], i[n + 1]] = [i[n + 1], i[n]];
    return [shell(0.15, 0.12, 0.09), inside, shell(0.172, 0.142, 0.014)];
  },
  knob: () => [turned([[0.001, 0], [0.034, 0], [0.034, 0.008], [0.018, 0.016], [0.017, 0.045], [0.044, 0.062], [0.054, 0.078], [0.047, 0.094], [0.024, 0.102], [0.001, 0.104]])],
  squareKnob: () => [post(0.03, 0, 0.008), post(0.017, 0, 0.06), slab(0.1, 0.1, 0.034, 0.058)],
  // A shallow brass dish with a raised rim. The dish is drawn darker, since the doors are not cut away behind it.
  recessed(len, big) {
    const w = big ? 0.13 : 0.1, t = 0.014, rim = [slab(len, t, 0.01, 0, 0, 0.003).translate(0, w / 2 - t / 2, 0), slab(len, t, 0.01, 0, 0, 0.003).translate(0, t / 2 - w / 2, 0)];
    return [...rim, slab(t, w, 0.01, 0, t / 2 - len / 2, 0.003), slab(t, w, 0.01, 0, len / 2 - t / 2, 0.003), { mat: 'brassShade', geo: slab(len - t, w - t, 0.004, 0, 0, 0.001) }];
  },

  rope: (len, big) => footed(len, big, (r, out, e) => {
    const turns = (e * 2) / (big ? 0.26 : 0.17);
    return [sweep(straight(-e, e, out), (t, a) => r * (0.98 + 0.24 * Math.cos(3 * (a - t * turns * Math.PI * 2))), Math.round(turns * 18), 24)];
  }),
  fluted: (len, big) => footed(len, big, (r, out, e) => [sweep(straight(-e, e, out), (t, a) => r * (1.14 - 0.22 * Math.abs(Math.sin(5 * a))), 1, detail < 1 ? 20 : 60), ...collars(r, out, e)]),
  // The raised points of the grip alternate, which leaves a pattern of small diamonds.
  knurled: (len, big) => footed(len, big, (r, out, e) => {
    const g = e - r * 3, n = Math.round((g * 2) / (r * 0.39) / 2) * 2;
    return [rodX(r, -e, e, out), { flat: true, geo: sweep(straight(-g, g, out), (t, a, i, j) => r * ((i + j) % 2 ? 1.2 : 1.03), n, 16) }, ...collars(r, out, e)];
  }),
  bamboo(len, big) {
    const r = big ? 0.031 : 0.021, e = len / 2 - r * 1.6, n = Math.max(3, Math.round(len / (big ? 0.3 : 0.17)));
    const joint = (t) => { const q = Math.abs(((t * n) % 1) - 0.5) * 2; return 0.86 + 0.14 * q * q + 0.3 * Math.exp(-(((1 - q) * (len / n)) ** 2) / 0.00012); };
    return [sweep(bowed(e, big ? 0.2 : 0.15), (t) => r * joint(t), n * 24, 16), ...[-e, e].map((x) => post(r * 1.6, 0, 0.012, x))];
  },
  leaf(len, big) {
    const W = big ? 0.085 : 0.062, h = big ? 0.15 : 0.11;
    const f = (lift) => (u, v) => {
      const t = v * 2 - 1, w = W * Math.sin(Math.PI * u ** 0.8) ** 0.85, vein = Math.cos((u * len * (big ? 26 : 42) - Math.abs(t) * 2.2) * Math.PI) * 0.0028 * Math.min(1, w / 0.03);
      return [(u - 0.5) * len, t * w, 0.004 + h * Math.sin(Math.PI * u) ** 0.7 - Math.abs(t) * w * 0.42 + 0.007 * Math.exp(-((t / 0.13) ** 2)) * Math.min(1, w / 0.02) + vein + lift];
    };
    return [sheet(90, 24, f(0)), sheet(40, 12, f(-0.012), true), ...[-1, 1].map((s) => post(big ? 0.02 : 0.013, 0, h * 0.6, s * len * 0.3))];
  },
  // Slim at the ends, full in the middle, with a leaf laid flat beyond each foot.
  french(len, big) {
    const k = big ? 1.5 : 1, r = 0.02 * k, tip = 0.1 * k, e = len / 2 - tip, h = big ? 0.2 : 0.14, top = 0.75 * h;
    const spray = (s) => sheet(20, 12, (u, v) => { const t = v * 2 - 1, w = 0.036 * k * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)) ** 0.7 * (1 + 0.12 * Math.cos(u * 22)); return [s * (e - 0.015 + u * (tip + 0.015)), s * t * w, 0.02 * k * Math.sqrt(1 - t * t) * (1 - u * 0.6)]; });
    return [sweep(bowed(e, h), (t) => r * (0.72 + 0.5 * Math.sin(Math.PI * t) ** 2), 40, 18), ...[-1, 1].flatMap((s) => [spray(s), ball(r * 1.35, s * e, 0, 0.012)]),
      ...[[0, 1.75, 0.3], [-1, 1.5, 0.22], [1, 1.5, 0.22]].map(([q, a, w]) => rodX(r * a, q * r * 0.85 - r * w, q * r * 0.85 + r * w, top))];
  },
  // Three rods side by side on stepped feet.
  deco(len, big) {
    const k = big ? 1.35 : 1, out = big ? 0.15 : 0.1, x = len / 2 - 0.05 * k, tiers = (c, q) => [[0.1, 0.13, 0, 0.018], [0.075, 0.105, 0.016, 0.018], [0.05, 0.08, 0.032, out - 0.02]].map(([w, t, z, d]) => slab(w * k * q, t * k, d, z, c, 0.004));
    return [...tiers(-x, 1), ...tiers(x, 1), ...[-1, 0, 1].map((i) => rodX(0.0135 * k, -x, x, out + (i ? 0 : 0.012 * k)).translate(0, i * 0.024 * k, 0)), ...[[0.075, 0.076], [0.045, 0.09]].map(([w, t], i) => slab(w * k, t * k, 0.036 * k + i * 0.012, out - 0.018 * k, 0, 0.004))];
  },
  plate(len, big) {
    const k = big ? 1.25 : 1, y = 0.042 * k, a = len / 2 - 0.008, b = a - 0.085 * k, r = 0.0165 * k, e = b - 0.03;
    return [plaque([[0, y], [b, y], [b + 0.004, y * 0.62, b + 0.022 * k, y * 0.62], [a - 0.02 * k, y * 0.6, a, 0], [a - 0.02 * k, -y * 0.6, b + 0.022 * k, -y * 0.62], [b + 0.004, -y * 0.62, b, -y], [0, -y]]),
      sweep(bowed(e, big ? 0.19 : 0.14), (t) => r * (0.85 + 0.4 * Math.sin(Math.PI * t) ** 2), 36, 16), ...[-e, e].map((x) => post(r * 1.6, 0.012, 0.024, x))];
  },
  // Shaped brass plate with a handle that hangs from two posts.
  bail() {
    const hang = new THREE.CatmullRomCurve3([[-0.13, 0, 0.052], [-0.142, -0.035, 0.056], [-0.115, -0.078, 0.062], [-0.05, -0.083, 0.066], [0, -0.092, 0.068], [0.05, -0.083, 0.066], [0.115, -0.078, 0.062], [0.142, -0.035, 0.056], [0.13, 0, 0.052]].map((p) => new THREE.Vector3(...p)));
    return [plaque([[0, 0.092], [0.03, 0.088, 0.045, 0.062], [0.085, 0.088, 0.125, 0.07], [0.15, 0.06, 0.158, 0.034], [0.19, 0.04, 0.208, 0], [0.19, -0.04, 0.158, -0.034], [0.15, -0.06, 0.125, -0.066], [0.085, -0.07, 0.045, -0.052], [0.03, -0.08, 0, -0.1]]),
      new THREE.TubeGeometry(hang, 56, 0.011, 12), ball(0.017, 0, -0.092, 0.068), ...[-0.13, 0.13].flatMap((x) => [turned([[0.001, 0.01], [0.03, 0.01], [0.027, 0.02], [0.012, 0.026], [0.012, 0.045], [0.001, 0.045]]).translate(x, 0, 0), ball(0.019, x, 0, 0.052)])];
  },
  // The small hanging drop that goes with the antique handles, for doors.
  drop() {
    const tear = new THREE.LatheGeometry([[0.001, -0.125], [0.012, -0.121], [0.024, -0.106], [0.027, -0.09], [0.02, -0.068], [0.01, -0.045], [0.007, -0.015], [0.001, -0.005]].map((p) => new THREE.Vector2(...p)), 24).translate(0, 0, 0.05);
    return [plaque([[0, 0.085], [0.012, 0.06, 0.034, 0.052], [0.05, 0.03, 0.036, 0], [0.034, -0.05, 0.016, -0.07], [0.012, -0.09, 0, -0.105]]), tear, turned([[0.001, 0.01], [0.022, 0.01], [0.019, 0.02], [0.01, 0.026], [0.01, 0.045], [0.001, 0.045]]), ball(0.017, 0, 0, 0.05)];
  },
  ring: () => [turned([[0.001, 0], [0.066, 0], [0.066, 0.008], [0.058, 0.015], [0.05, 0.012], [0.042, 0.02], [0.022, 0.026], [0.013, 0.034], [0.013, 0.046], [0.001, 0.046]]), ball(0.019, 0, 0, 0.05), new THREE.TorusGeometry(0.064, 0.0095, 14, 44).rotateX(-0.1).translate(0, -0.062, 0.053)],
  // A cup pull shaped like a scallop, with ribs that fan out from the bottom.
  shell() {
    const fan = (s, depth, back) => sheet(10, 72, (p, v) => { const a = v * Math.PI, rib = Math.abs(Math.sin(a * 9)), q = p * s * (1 + 0.07 * rib); return [0.155 * q * Math.cos(a), 0.145 * q * Math.sin(a) - 0.065, depth * Math.sqrt(1 - p * p) + 0.011 * rib * Math.sin(Math.PI * p)]; }, back);
    return [fan(1, 0.085), fan(0.95, 0.078, true), fan(1.1, 0.012)];
  },
  shellKnob() {
    const fan = (depth, z, back) => sheet(8, 70, (p, v) => { const a = -0.35 + v * (Math.PI + 0.7), rib = Math.abs(Math.sin(v * Math.PI * 7)), q = p * (1 + 0.09 * rib) * (0.82 + 0.18 * Math.sin(Math.max(0, Math.min(Math.PI, a)))); return [0.074 * q * Math.cos(a), 0.092 * q * Math.sin(a) - 0.035, z + depth * Math.sqrt(1 - p * p) + (depth > 0 ? 0.007 : 0) * rib * Math.sin(Math.PI * p)]; }, back);
    return [post(0.03, 0, 0.008), post(0.014, 0, 0.055), fan(0.032, 0.05), fan(0, 0.05, true), ball(0.018, 0, -0.038, 0.062)];
  },
  glass(len, big) {
    const { r, out, e } = sizes(len, big), g = e - r * 1.4;
    return [{ mat: 'crystal', flat: true, geo: rodX(r * 1.25, -g, g, out, 8) }, ...[-1, 1].flatMap((s) => [foot(r, out, s * e), rodX(r * 1.5, s * e - r * 1.5, s * e + r * 1.5, out), new THREE.TorusGeometry(r * 1.4, r * 0.3, 10, 24).rotateY(Math.PI / 2).translate(s * (e - r * 1.5), 0, out)])];
  },
  crystal: () => [turned([[0.001, 0], [0.036, 0], [0.036, 0.008], [0.02, 0.018], [0.018, 0.034], [0.036, 0.044], [0.036, 0.05], [0.001, 0.05]]),
    { mat: 'crystal', flat: true, geo: new THREE.LatheGeometry([[0.001, 0.05], [0.034, 0.05], [0.061, 0.075], [0.061, 0.083], [0.036, 0.11], [0.001, 0.11]].map((p) => new THREE.Vector2(...p)), 10).rotateX(Math.PI / 2) }],
  porcelain: () => [turned([[0.001, 0], [0.036, 0], [0.036, 0.008], [0.018, 0.018], [0.017, 0.04], [0.05, 0.05], [0.061, 0.056], [0.061, 0.066], [0.001, 0.066]]),
    { mat: 'porcelain', geo: turned([[0.001, 0.06], [0.056, 0.06], [0.056, 0.072], [0.05, 0.085], [0.035, 0.095], [0.016, 0.1], [0.001, 0.1]]) }, turned([[0.001, 0.096], [0.015, 0.096], [0.015, 0.102], [0.009, 0.107], [0.001, 0.108]])],
  flower() {
    const bloom = (R, z, turn, back) => sheet(6, 80, (p, v) => { const a = v * Math.PI * 2, petal = Math.abs(Math.cos(a * 4)) ** 0.55, q = R * p * (0.74 + 0.26 * petal); return [q * Math.cos(a + turn), q * Math.sin(a + turn), z + p * p * 0.014 - p * (1 - petal) * 0.012]; }, back);
    return [post(0.03, 0, 0.008), post(0.015, 0, 0.062), bloom(0.076, 0.058, 0), bloom(0.076, 0.05, 0, true), bloom(0.05, 0.07, Math.PI / 8), bloom(0.05, 0.064, Math.PI / 8, true), ball(0.018, 0, 0, 0.076)];
  },
};
const SMALL = ['cup', 'knob', 'squareKnob', 'bail', 'ring', 'shell', 'crystal', 'porcelain', 'flower']; // one size, so wide drawers get two
const ON_DOORS = { cup: 'knob', bail: 'drop', shell: 'shellKnob' };
const LONG = { cup: 'arch', knob: 'arch', squareKnob: 'square', bail: 'plate', ring: 'arch', shell: 'arch', crystal: 'glass', porcelain: 'french', flower: 'french' }; // a refrigerator door is too heavy for a knob

// Hardware for one cabinet face. `mount(mat, geo, u, d, z, smooth)` puts a piece on the face, and `put` and `round` draw boxes on it.
export function hardware(kind, { mount, put, round, fine = true }) {
  const fit = (name, u, d, z, { len, big = false, upright = false } = {}) => {
    detail = fine ? 1 : 0.4;
    for (const p of PULLS[name](len, big)) { const { mat = 'brass', geo, flat = false } = p.geo ? p : { geo: p }; mount(mat, upright ? geo.rotateZ(Math.PI / 2) : geo, u, d, z, !flat); }
  };
  // Edge pull: a strip along the edge of a door or drawer with a short lip to grip.
  const lip = (span) => { for (const [d1, d2, v] of [[FRAME - 0.005, 0.074, 0.1], [0.062, 0.115, 0.018], [0.099, 0.115, 0.045]]) span(d1, d2, v); };
  const knobs = SMALL.includes(kind);

  return {
    // `edge` is the edge that opens, `dir` points from it across the door, and `base` is true on doors below a counter.
    door(edge, dir, z, base, long) {
      if (kind === 'none') return;
      if (kind === 'edge') { const len = long ? 3 : 0.6; lip((d1, d2, v) => put('brass', ...[edge, edge + dir * v].sort((p, q) => p - q), d1, d2, z - len / 2, z + len / 2, round, 0.006)); return; }
      const u = edge + dir * STILE;
      if (long) fit(LONG[kind] ?? kind, u, FRAME, z, { len: 2, big: true, upright: true });
      else if (knobs) fit(ON_DOORS[kind] ?? kind, u, FRAME, z + (base ? 0.15 : -0.15));
      else fit(kind, u, FRAME, z, { len: 0.55, upright: true });
    },
    drawer(u1, u2, z1, z2) {
      if (kind === 'none') return;
      const u = (u1 + u2) / 2, w = u2 - u1, z = (z1 + z2) / 2, len = Math.min(1, w * 0.45);
      if (kind === 'edge') { const l = Math.min(1.2, w * 0.45); lip((d1, d2, v) => put('brass', u - l / 2, u + l / 2, d1, d2, z2 - v, z2, round, 0.006)); }
      else if (knobs) for (const q of w > 2.4 ? [u - w * 0.27, u + w * 0.27] : [u]) fit(kind, q, PANEL, z);
      else fit(kind, u, PANEL, z, { len });
    },
  };
}
