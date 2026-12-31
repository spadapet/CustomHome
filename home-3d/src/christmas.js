import * as THREE from 'three';
import { toWorld } from './builder.js';
import { CEIL, GRADE, HEEL, PLATE2, SHRUBS, lump } from './plan.js';
import { EAVE, OVER, archEdge } from './roofs.js';

// Strings of colored bulbs for Christmas, with the outlets that feed them. They are for looks: they aren't lamps, and the lighting test leaves them out.
const COLORS = ['#ff2a1f', '#1fd44a', '#2f6bff', '#ffb01f', '#c04bff'], SOCKET = '#123d1d', CORD = 0.022;
const EVERY = 1, SMALL = 46; // feet between the bulbs along a roof, and how many small ones a shrub has

const bulb = new THREE.LatheGeometry([[0.034, 0], [0.04, 0.07], [0.058, 0.09], [0.052, 0.16], [0.001, 0.25]].map((p) => new THREE.Vector2(...p)), 6);
const UP = new THREE.Vector3(0, 1, 0);

export function christmasMaterials() {
  const rows = [COLORS.map(() => SOCKET), COLORS].flat().flatMap((c) => [...new THREE.Color(c).convertLinearToSRGB().toArray().map((v) => Math.round(v * 255)), 255]);
  const map = new THREE.DataTexture(Uint8Array.from(rows), COLORS.length, 2); map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
  return {
    xmasBulb: new THREE.MeshBasicMaterial({ map, toneMapped: false }),
    // The shine around each bulb always faces the viewer. It is at least a few pixels wide, so that the strings show from the street. By day it is faint. Far away its middle stands in for the bulb.
    xmasGlow: new THREE.ShaderMaterial({ userData: { order: 5 }, // after the window glass behind it
      transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { night: { value: 0 }, colors: { value: COLORS.map((c) => new THREE.Color(c).convertLinearToSRGB()) } },
      vertexShader: `uniform vec3 colors[${COLORS.length}]; varying vec2 at; varying vec3 tone; varying float far;
        void main() {
          int i = int(floor(uv.x / 4.0)); at = vec2(uv.x - 4.0 * float(i) - 1.0, sign(uv.y)); tone = colors[i];
          vec4 p = modelViewMatrix * vec4(position, 1.0); bool flat_ = projectionMatrix[3][3] == 1.0; float unit = (flat_ ? 1.0 : -p.z) / projectionMatrix[1][1];
          if (flat_) p.z += 0.12; else p.xyz *= 1.0 - 0.12 / max(length(p.xyz), 0.5);
          float least = 0.0115 * unit; far = 1.0 - smoothstep(1.0, 3.0, abs(uv.y) / least); p.xy += at * max(abs(uv.y), least); gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: `uniform float night; varying vec2 at; varying vec3 tone; varying float far;
        void main() {
          float d = length(at); if (d > 1.0) discard; float core = far * (1.0 - smoothstep(0.2, 0.42, d)), halo = pow(1.0 - d, 2.0) * mix(0.25, 0.75, night);
          gl_FragColor = vec4(mix(tone, vec3(1.0), 0.3 * night) * core + tone * halo * (1.0 - core), max(core, halo * mix(0.8, 0.2, night)));
        }`,
    }),
  };
}

// The runs along the roofs, each as [group, points]. They follow the gutters' front edges and the front gables. `gables` comes from `roof`.
export function strings({ d, dz, push, over }, gables) {
  const low = CEIL + HEEL - 0.1, lip = 0.43, top = EAVE - 0.05;
  const front = (x1, x2, y, list) => [[x1, y, top], ...list.toSorted((a, b) => a.bay[0] - b.bay[0]).flatMap(({ bay: [p, q], edge, slope }) => {
    const m = (p + q) / 2, half = (q - p) / 2 + OVER, e = edge + 0.03, foot = EAVE + 0.02; return [[m - half, y, top], [m - half, e, foot], [m, e, foot + half * slope], [m + half, e, foot], [m + half, y, top]];
  }), [x2, y, top]];
  return [
    ['roof', front(-0.5, 33.42, 53.19 + 0.52, gables.filter((g) => g.edge > 50))], ['roof', front(32.94, 56.5, 33.85 + 0.52, gables.filter((g) => g.edge < 50))],
    ['roofLow', archEdge().map(([x, z]) => [x, 57.05, z + 0.01])], ['roofLow', [[32.94, over.edge + 0.02 + lip, low], [56.51, over.edge + 0.02 + lip, low]]],
    ['roofLow', [[-1.05 - lip, -0.02, low], [-1.05 - lip, dz - 6.02 - lip, low], [33 - d + lip, dz - 6.02 - lip, low], [33 - d + lip, -0.02, low]]],
    ['roofLow', [[37.97, -1.02 - lip, low], [56.49 + lip, -1.02 - lip, low], [56.49 + lip, 11.12 - push, low]]],
  ];
}

// Where they are plugged in: under the eaves at each run, as [group, the outlet, where its cord meets the string], so that no cord hangs down a wall; and low on the porch's
// base on both sides of the steps, so that none crosses them.
export const outlets = ({ dz, over }) => [
  ['roof', [16.58, 52.85, PLATE2 - 0.04], [16.58, 53.73, EAVE - 0.05]], ['roof', [35.3, 33.5, PLATE2 - 0.04], [35.3, 34.39, EAVE - 0.05]],
  ['roofLow', [21.6, 56.76, CEIL - 0.04], [21.6, 57.06, CEIL + HEEL]], ['roofLow', [44.6, over.edge - 0.45, CEIL - 0.04], [44.6, over.edge + 0.46, CEIL + HEEL - 0.1]],
  ['roofLow', [17.5, dz - 5.5, CEIL - 0.04], [17.5, dz - 6.46, CEIL + HEEL - 0.1]], ['roofLow', [38.7, -0.55, CEIL - 0.04], [38.7, -1.46, CEIL + HEEL - 0.1]],
];
const BASE = [[11.5, 10.2], [21.66, 23]]; // each low outlet, and the shrub beside it

export function christmasLights(B, P, gables) {
  B.section('christmas lights', [P.d, P.dz, P.push, P.over.edge, gables.map(({ bay, edge, slope }) => [bay, edge, slope])], () => {
    let n = 0;
    const paint = (g, group, mat, uv) => { B.add(group, mat, g); const l = B.last(group, mat); for (let i = 0; i < l.count; i++) l.uv.set(uv(i, l.position), i * 2); };
    const glow = (group, at, c, r) => B.decal(group, 'xmasGlow', [[0, -r], [2, -r], [2, r], [0, r]].map(([u, v]) => ({ p: at, uv: [u + 4 * c, v] })));
    // One bulb standing on the cord, away from it in the direction `out`.
    const big = (group, at, out) => {
      const c = n++ % COLORS.length, w = toWorld(...at), o = new THREE.Vector3(out[0], out[2], out[1]).normalize(), turn = new THREE.Quaternion().setFromUnitVectors(UP, o), x = (c + 0.5) / COLORS.length;
      paint(bulb.clone().applyQuaternion(turn).translate(w.x, w.y, w.z), group, 'xmasBulb', (i, p) => [x, (p[i * 3] - w.x) * o.x + (p[i * 3 + 1] - w.y) * o.y + (p[i * 3 + 2] - w.z) * o.z < 0.08 ? 0.25 : 0.75]);
      const e = o.multiplyScalar(0.15); glow(group, [at[0] + e.x, at[1] + e.z, at[2] + e.y], c, 0.42);
    };
    for (const [group, path] of strings(P, gables)) {
      let left = EVERY / 2;
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1], b = path[i], v = b.map((k, j) => k - a[j]), long = Math.hypot(...v), u = v.map((k) => k / long); if (long < 0.01) continue; B.wire(group, 'xmasCord', a, b, CORD);
        for (; left < long; left += EVERY) big(group, a.map((k, j) => k + u[j] * left), [-u[2] * u[0], -u[2] * u[1], 1 - u[2] * u[2]]);
        left -= long;
      }
    }
    for (const [group, [x, y, z], [p, q, h]] of outlets(P)) {
      outlet(B, group, x, y, z); const out = q > y ? 1 : -1, s = q + out * 0.02; let at = [x, y + out * 0.12, z - 0.17]; for (const to of [[p, s, z - 0.05], [p, s, h]]) { B.wire(group, 'xmasCord', at, to, CORD); at = to; }
    }
    for (const [x, near] of BASE) {
      const z = -1; B.box('base', 'trimShade', x - 0.13, x + 0.13, 57, 57.2, z - 0.2, z + 0.2); B.box('base', 'trim', x - 0.17, x + 0.17, 57.2, 57.4, z - 0.24, z + 0.24); // a cover deep enough to close over the plug
      const path = [[x, 57.3, z - 0.24], [x, 57.42, GRADE + 0.05], [near, 57.75, GRADE + 0.05]]; for (let i = 1; i < path.length; i++) B.wire('base', 'xmasCord', path[i - 1], path[i], CORD);
      const row = SHRUBS.filter(([a]) => (a < 16) === (x < 16)); for (let i = 1; i < row.length; i++) B.wire('base', 'xmasCord', [row[i - 1][0], 57.75, GRADE + 0.05], [row[i][0], 57.75, GRADE + 0.05], CORD);
    }
    // Small bulbs all over the shrubs in front, spread evenly from the top down to the ground.
    for (const [x, y, r] of SHRUBS) for (let i = 0; i < SMALL; i++) {
      const up = 1 - ((i + 0.5) / SMALL) * 1.3, s = Math.sqrt(1 - up * up), t = i * 2.39996, [a, b, c] = lump(x, y, r * s * Math.cos(t), r * up, r * s * Math.sin(t)), at = [x + a * 1.02, y + c * 1.02, GRADE + r * 0.55 + b * 1.02], w = toWorld(...at), k = n++ % COLORS.length;
      if (at[2] < GRADE + 0.08) continue; paint(new THREE.OctahedronGeometry(0.035).translate(w.x, w.y, w.z), 'base', 'xmasBulb', () => [(k + 0.5) / COLORS.length, 0.75]); glow('base', at, k, 0.17);
    }
  });
}

// A weatherproof outlet under an eave: its box, then the cover that closes over the plug.
function outlet(B, group, x, y, z) { B.box(group, 'trimShade', x - 0.13, x + 0.13, y - 0.1, y + 0.1, z - 0.08, z); B.box(group, 'trim', x - 0.17, x + 0.17, y - 0.12, y + 0.12, z - 0.24, z - 0.08); }
