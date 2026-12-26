import * as THREE from 'three';
import { GRADE, PAVER } from './plan.js';
import { GATES, PAVED } from './fence.js';
import { FACING, pieces } from './pieces.js';
import { dice } from './shapes.js';

const G = 'base', TUBE = 0.1; // 30 mm square tube
// Anleolife 8 ft firewood rack: 98" wide and 18" deep at the roof, 51" high, 15" deep below it. Seen from the front, the left half has a shelf over a log bay and a kindling bay.
export const RACK = { wide: 98 / 12, deep: 18 / 12, high: 51 / 12, eave: 43 / 12 };

// Against the fence behind the garage side's gate, facing the house.
export function firewood(B) {
  const s = pieces(B, G, GRADE).spot(PAVED - 0.25, GATES[0].y - 0.5 - RACK.wide / 2, FACING.LEFT, PAVER - GRADE), m = 'rackGray', r = dice(29);
  const { wide, deep, high, eave } = RACK, L = wide / 2, end = L - 0.14, back = 0.125, front = deep - 0.125, t = TUBE / 2, base = 4 / 12 + TUBE, shelf = 1.5, mid = -end / 2;
  const post = (u, v, z1, z2) => s.box(m, u - t, u + t, v - t, v + t, z1, z2), rail = (u1, u2, z) => { for (const v of [back + t, front - t]) s.box(m, u1, u2, v - t, v + t, z - TUBE, z); };
  const drop = Math.atan((high - eave) / L), under = (u) => high - 0.13 - Math.abs(u) * Math.tan(drop);
  for (const v of [back + t, front - t]) {
    for (const u of [-end + t, 0, end - t]) post(u, v, 0, under(u));
    for (const u of [mid, end / 2]) post(u, v, 0, base - TUBE); post(mid, v, base, shelf - TUBE);
  }
  rail(-end + TUBE, -t, base); rail(t, end - TUBE, base); rail(-end + TUBE, -t, shelf);
  const across = (u, z) => s.box(m, u - t, u + t, back + TUBE, front - TUBE, z - TUBE, z - 0.004);
  for (const u of [-end + t, mid, 0, end / 2, end - t]) across(u, base); for (const u of [-end + t, mid, 0]) across(u, shelf);
  s.box(m, mid + t, -t, back + TUBE, front - TUBE, base - 0.03, base - 0.005); // the kindling bay has a floor

  // Corrugated roof: one wavy sheet on each side, sloping to the ends, under a flat ridge cap.
  const waves = 6.5, n = 78, wave = (i) => 0.032 * Math.cos((i / n) * waves * 2 * Math.PI), across0 = (i) => deep / 2 - (i / n) * deep, sheet = new THREE.Shape();
  for (let i = 0; i <= n; i++) sheet[i ? 'lineTo' : 'moveTo'](across0(i), wave(i)); for (let i = n; i >= 0; i--) sheet.lineTo(across0(i), wave(i) - 0.012);
  for (const e of [-1, 1]) {
    const slope = (g) => g.rotateZ(-e * drop), long = L / Math.cos(drop);
    s.put(m, slope(new THREE.ExtrudeGeometry(sheet, { depth: long, bevelEnabled: false }).rotateY(Math.PI / 2).translate(e < 0 ? -long : 0, 0, 0)), 0, deep / 2, high - 0.07);
    s.put(m, slope(new THREE.BoxGeometry(0.3, 0.015, deep + 0.01).translate(e * 0.15, 0.042, 0)), 0, deep / 2, high - 0.07, false);
    for (const u of [0.07, 0.23]) for (let i = 0; i < 6; i++) s.put('dark', slope(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 8).translate(e * u, 0.055, (i - 2.5) * 0.235)), 0, deep / 2, high - 0.07);
  }

  stack(B, s, r, -end + TUBE, -t, shelf, 1.15); stack(B, s, r, t, end - TUBE, base, 2.15); stack(B, s, r, -end + TUBE, mid - t, base, 0.72);
  for (let i = 0; i < 60; i++) { const u = mid + 0.12 + (i % 15) * 0.117, z = base + 0.035 + Math.floor(i / 15) * 0.075, sway = () => (r() - 0.5) * 0.06; s.beam(`split${i % 3}`, [u + sway(), back + 0.02, z], [u + sway(), front - 0.03 + r() * 0.1, z + r() * 0.02], 0.05 + r() * 0.02); }
}

// Split logs 16 inches long, filling the front from `u1` to `u2` up to about `tall` over `z0`. Each round takes the space nearest its middle, so none overlap, and most are split in two.
function stack(B, s, r, u1, u2, z0, tall) {
  const size = 0.46, rows = Math.round(tall / (size * 0.88)), cols = Math.round((u2 - u1) / size), w = (u2 - u1) / cols, h = tall / rows, sites = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i < cols + (j % 2); i++) sites.push({ u: u1 + (i + (j % 2 ? 0 : 0.5)) * w + (r() - 0.5) * w * 0.45, z: z0 + (j + 0.5) * h + (r() - 0.5) * h * 0.4, top: j === rows });
  for (const a of sites) {
    if (a.top) continue; // only leaves its shape in the row below
    let p = [[u1, z0], [u2, z0], [u2, z0 + tall + h], [u1, z0 + tall + h]];
    for (const b of sites) if (b !== a) p = clip(p, a, b);
    for (let k = 0; k < 2; k++) p = p.flatMap((c, i) => { const d = p[(i + 1) % p.length]; return [0.2, 0.8].map((q) => [c[0] + (d[0] - c[0]) * q, c[1] + (d[1] - c[1]) * q]); }); // cut the corners twice to round it
    const turn = r() * Math.PI, cu = p.reduce((q, c) => q + c[0], 0) / p.length, cz = p.reduce((q, c) => q + c[1], 0) / p.length;
    const half = (e) => clip(p, { u: cu + Math.cos(turn) * e, z: cz + Math.sin(turn) * e }, { u: cu - Math.cos(turn) * e, z: cz - Math.sin(turn) * e });
    if (r() < 0.22) log(B, s, r, p, null); else for (const e of [0.1, -0.1]) log(B, s, r, half(e), ([u, z]) => Math.abs((u - cu) * Math.cos(turn) + (z - cz) * Math.sin(turn)) < 1e-6);
  }
}
// One log with outline `p`: bark all around, except on the face where it was split.
function log(B, s, r, p, cut) {
  const k = p.length, cu = p.reduce((q, c) => q + c[0], 0) / k, cz = p.reduce((q, c) => q + c[1], 0) / k, v1 = 0.09 + r() * 0.04, v2 = v1 + 16 / 12 - r() * 0.07;
  const at = (v) => ([u, z]) => [...s.X(cu + (u - cu) * 0.95, v), s.up(cz + (z - cz) * 0.95)], near = p.map(at(v2)), far = p.map(at(v1)), wood = `split${Math.floor(r() * 3)}`, bark = `bark${Math.floor(r() * 3)}`;
  B.poly(G, wood, near); B.poly(G, wood, far.toReversed());
  for (let i = 0; i < k; i++) { const j = (i + 1) % k; B.poly(G, cut?.(p[i]) && cut(p[j]) ? wood : bark, [near[j], near[i], far[i], far[j]]); }
}
// The part of outline `p` that is nearer to `a` than to `b`.
function clip(p, a, b) {
  const du = b.u - a.u, dz = b.z - a.z, side = ([u, z]) => (u - (a.u + b.u) / 2) * du + (z - (a.z + b.z) / 2) * dz;
  return p.flatMap((c, i) => { const d = p[(i + 1) % p.length], x = side(c), y = side(d), cut = x * y < 0 ? [[c[0] + ((d[0] - c[0]) * x) / (x - y), c[1] + ((d[1] - c[1]) * x) / (x - y)]] : []; return x <= 0 ? [c, ...cut] : cut; });
}
