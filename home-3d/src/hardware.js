import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// The first style is the default.
export const HARDWARE = [
  ['arch', 'Arched pulls'], ['square', 'Square pulls'], ['bar', 'Bar pulls'], ['cup', 'Cup pulls and knobs'], ['knob', 'Round knobs'],
  ['squareKnob', 'Square knobs'], ['recessed', 'Recessed pulls'], ['edge', 'Edge pulls'], ['none', 'No handles, push to open'],
];

const FRAME = 0.065, PANEL = 0.03; // how far the frame and the panel of a door stand out from the cabinet
const STILE = 0.085; // from the edge of a door to the middle of its frame

// Pieces are drawn lying along x, standing out along z, with y up, then turned to suit the cabinet.
const slab = (w, h, d, z, x = 0, r = 0.006) => new RoundedBoxGeometry(w, h, d, 3, r).translate(x, 0, z + d / 2);
const post = (r, z1, z2, x = 0) => new THREE.CylinderGeometry(r, r, z2 - z1, 20).rotateX(Math.PI / 2).translate(x, 0, (z1 + z2) / 2);
const turned = (pts) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 32).rotateX(Math.PI / 2);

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
};
const LONG = { cup: 'arch', knob: 'arch', squareKnob: 'square' }; // a refrigerator door is too heavy for a knob

// Hardware for one cabinet face. `mount(mat, geo, u, d, z)` puts a piece on the face, and `put` and `round` draw boxes on it.
export function hardware(kind, { mount, put, round }) {
  const fit = (name, u, d, z, { len, big = false, upright = false } = {}) => {
    for (const p of PULLS[name](len, big)) { const { mat = 'brass', geo } = p.geo ? p : { geo: p }; mount(mat, upright ? geo.rotateZ(Math.PI / 2) : geo, u, d, z); }
  };
  // Edge pull: a strip along the edge of a door or drawer with a short lip to grip.
  const lip = (span) => { for (const [d1, d2, v] of [[FRAME - 0.005, 0.074, 0.1], [0.062, 0.115, 0.018], [0.099, 0.115, 0.045]]) span(d1, d2, v); };
  const knobs = ['cup', 'knob', 'squareKnob'].includes(kind);

  return {
    // `edge` is the edge that opens, `dir` points from it across the door, and `base` is true on doors below a counter.
    door(edge, dir, z, base, long) {
      if (kind === 'none') return;
      if (kind === 'edge') { const len = long ? 3 : 0.6; lip((d1, d2, v) => put('brass', ...[edge, edge + dir * v].sort((p, q) => p - q), d1, d2, z - len / 2, z + len / 2, round, 0.006)); return; }
      const u = edge + dir * STILE;
      if (long) fit(LONG[kind] ?? kind, u, FRAME, z, { len: 2, big: true, upright: true });
      else if (knobs) fit(kind === 'cup' ? 'knob' : kind, u, FRAME, z + (base ? 0.15 : -0.15));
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
