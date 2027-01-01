import * as THREE from 'three';
import { PORCH_SEATS } from './plan.js';
import { FACING } from './pieces.js';

// The chairs on the front porch. None of them rock, and only the last group has cushions, since they stay out all year.
export const PORCH_CHAIRS = {
  Metal: [['slats', 'Black metal with wood slats'], ['hoop', 'Black metal, round back'], ['curved', 'Curved slats on black hoops']],
  Wood: [['spindle', 'Tall spindle back'], ['cross', 'X back'], ['plank', 'Modern wide boards']],
  Adirondack: [['adirondack', 'Upright Adirondack'], ['fan', 'Low Adirondack, round back']],
  Cushions: [['club', 'Deep club chairs']],
};
export const PORCH_CHAIR_VIEW = { id: 'porchChairs', level: 'all', at: [5.2, 53, 1.4], from: [8.6, 62.5, 4.2] };

const BLACK = 'matteBlack', WARM = 'cedar', BROWN = 'walnut';
// Each style draws one chair with its back to the wall, within 1.05 ft to each side and 2.4 ft out, and names the top and legs of the table beside it.
const STYLES = {
  slats: [slats, WARM, BLACK], hoop: [hoop, BLACK, BLACK], curved: [curved, WARM, BLACK], spindle: [spindle, BROWN, BROWN], cross: [cross, WARM, WARM], plank: [plank, WARM, WARM],
  adirondack: [adirondack, BROWN, BROWN], fan: [fan, BROWN, BROWN], club: [club, WARM, WARM],
};

// Two pairs against the front wall, one on each side of the door, each with a small table between them. A saved layout knows them by their order, so every style has the same pieces.
export function porchChairs(B, F, style) {
  const [chair, top, legs] = STYLES[style] ?? STYLES.slats;
  for (const x of PORCH_SEATS) { for (const e of [-1, 1]) B.item('chair', () => B.slim(() => chair(F.spot(x + e * 1.85, 52.3, FACING.FRONT)))); B.item('table', () => slatTable(F.spot(x, 52.75, FACING.FRONT), top, legs)); }
}

function slatTable(s, m, legs) {
  const w = 0.62, d = 1.24, h = 1.6; for (const u of [-w + 0.07, w - 0.07]) { for (const v of [0.07, d - 0.07]) s.box(legs, u - 0.06, u + 0.06, v - 0.06, v + 0.06, 0, h - 0.07); s.box(legs, u - 0.04, u + 0.04, 0.13, d - 0.13, h - 0.24, h - 0.07); s.box(legs, u - 0.04, u + 0.04, 0.13, d - 0.13, 0.4, 0.52); }
  for (let i = 0; i < 5; i++) { const v = 0.02 + i * 0.244; s.box(m, -w, w, v, v + 0.224, h - 0.07, h); if (i && i < 4) s.box(m, -w + 0.05, w - 0.05, v, v + 0.224, 0.52, 0.58); }
}
const line = (points, tight = 0.5) => new THREE.CatmullRomCurve3(points.map(([u, v, z]) => new THREE.Vector3(u, z, v)), false, 'catmullrom', tight);
const tube = (s, m, points, r, n = 40, tight) => s.put(m, new THREE.TubeGeometry(line(points, tight), n, r, 8), 0, 0, 0);
// Boards across the seat from `v1` to `v2`, at the height `z(v)`.
const boards = (s, m, w, v1, v2, n, z, thick = 0.06) => { const each = (v2 - v1) / n; for (let i = 0; i < n; i++) { const v = v1 + each * (i + 0.5); s.beam(m, [-w, v, z(v)], [w, v, z(v)], each - 0.055, thick); } };

// Square black frame, with upright slats in the back and wood on the arms.
function slats(s) {
  const w = 0.92, back = (z) => 0.56 - (z - 1.3) * 0.2, seat = (v) => 1.33 + (v - 0.6) * 0.05;
  for (const e of [-w, w]) {
    s.beam(BLACK, [e, 2.12, 0], [e, 2.12, 2.12], 0.1); s.beam(BLACK, [e, 0.4, 0], [e, 0.56, 1.32], 0.1); s.beam(BLACK, [e, 0.56, 1.28], [e, back(3.2), 3.2], 0.1);
    s.beam(BLACK, [e, 0.5, seat(0.5) - 0.09], [e, 2.12, seat(2.12) - 0.09], 0.08, 0.12); s.beam(BLACK, [e, back(2.1), 2.1], [e, 2.16, 2.1], 0.08, 0.05); s.round(WARM, e - 0.13, e + 0.13, 0.46, 2.24, 2.125, 2.195, 0.02);
  }
  for (const v of [0.56, 2.12]) s.beam(BLACK, [-w, v, seat(v) - 0.09], [w, v, seat(v) - 0.09], 0.08, 0.12); for (const z of [1.55, 3.17]) s.beam(BLACK, [-w, back(z), z], [w, back(z), z], 0.07, 0.07);
  boards(s, WARM, w - 0.05, 0.64, 2.16, 6, seat); for (let i = -3; i <= 3; i++) s.beam(WARM, [i * 0.245, back(1.58) + 0.03, 1.58], [i * 0.245, back(3.14) + 0.03, 3.14], 0.2, 0.045);
  s.sit(0, 1.15, seat(1.15) + 0.03, [1.4, 0], -0.18);
}
// Round black bars: one bent into the back, one on each side for the arm and the front leg.
function hoop(s) {
  const w = 0.84, back = (z) => 0.6 - (z - 1.3) * 0.21, seat = (v) => 1.34 + (v - 0.6) * 0.04, top = (u) => 2.45 + 0.82 * Math.sqrt(Math.max(0, 1 - (u / w) ** 2)), arc = Array.from({ length: 13 }, (_, i) => -w * Math.cos((i * Math.PI) / 12));
  tube(s, BLACK, [[-w, 0.42, 0], [-w, 0.6, 1.3], [-w, back(1.9), 1.9], ...arc.map((u) => [u, back(top(u)), top(u)]), [w, back(1.9), 1.9], [w, 0.6, 1.3], [w, 0.42, 0]], 0.05, 90);
  for (const e of [-1, 1]) { tube(s, BLACK, [[e * w, back(2.15), 2.15], [e * 0.93, 0.9, 2.17], [e * 0.96, 1.7, 2.14], [e * 0.95, 2.14, 1.98], [e * 0.92, 2.2, 1.6], [e * 0.9, 2.18, 0.8], [e * 0.9, 2.2, 0]], 0.05, 50); s.beam(BLACK, [e * 0.86, 0.6, seat(0.6) - 0.05], [e * 0.88, 2.18, seat(2.18) - 0.05], 0.07); }
  for (const v of [0.6, 2.17]) s.beam(BLACK, [-0.88, v, seat(v) - 0.05], [0.88, v, seat(v) - 0.05], 0.07); boards(s, BLACK, 0.84, 0.66, 2.14, 9, seat, 0.03);
  s.beam(BLACK, [-w, back(1.62), 1.62], [w, back(1.62), 1.62], 0.06); for (let i = -3; i <= 3; i++) { const u = i * 0.21, z = top(u); s.beam(BLACK, [u, back(1.62), 1.62], [u, back(z), z], 0.042); }
  s.sit(0, 1.15, seat(1.15) + 0.02, [1.4, 0], -0.18);
}
// Wood slats along one curve, from the top of the back down and over the front of the seat, between two black hoops.
function curved(s) {
  const w = 0.86, at = line([[0, 0.14, 3.15], [0, 0.34, 2.5], [0, 0.56, 1.85], [0, 0.78, 1.38], [0, 1.15, 1.24], [0, 1.65, 1.34], [0, 2.1, 1.4], [0, 2.3, 1.26]]), n = 21;
  for (let i = 0; i < n; i++) { const a = at.getPointAt(i / n + 0.006), b = at.getPointAt((i + 1) / n - 0.006), g = new THREE.BoxGeometry(2 * w, 0.055, a.distanceTo(b)); g.rotateX(-Math.atan2(b.y - a.y, b.z - a.z)); s.put(WARM, g, 0, (a.z + b.z) / 2, (a.y + b.y) / 2, false); }
  for (const e of [-w - 0.04, w + 0.04]) {
    s.put(BLACK, new THREE.TubeGeometry(at.clone(), 50, 0.05, 8), e, 0, -0.03); tube(s, BLACK, [[e, 0.42, 2.12], [e, 0.8, 2.16], [e, 1.9, 2.14], [e, 2.22, 2], [e, 2.3, 1.6], [e, 2.28, 0.35], [e, 2.14, 0.05], [e, 1.8, 0.05], [e, 0.8, 0.05], [e, 0.48, 0.1], [e, 0.42, 0.4], [e, 0.62, 1.66]], 0.05, 90);
    s.round(WARM, e - 0.1, e + 0.1, 0.6, 2, 2.19, 2.25, 0.02);
  }
  for (const [v, z] of [[0.7, 0.05], [2, 0.05]]) s.beam(BLACK, [-w, v, z], [w, v, z], 0.07); s.sit(0, 1.15, 1.28, [1.4, 0], -0.22);
}
// Farmhouse chair with a tall back of thin spindles under a curved rail.
function spindle(s) {
  const w = 0.88, back = (z) => 0.58 - (z - 1.35) * 0.19, seat = () => 1.38;
  for (const e of [-w, w]) {
    s.rod(BROWN, e, 2.06, 0, 2.14, 0.075); for (const z of [0.3, 1.1, 1.72]) s.rod(BROWN, e, 2.06, z, z + 0.07, 0.095); s.beam(BROWN, [e, 0.44, 0], [e, 0.58, 1.38], 0.13); s.beam(BROWN, [e, 0.58, 1.34], [e, back(3.5), 3.5], 0.13); s.ball(BROWN, e, back(3.56), 3.56, 0.085);
    s.round(BROWN, e - 0.14, e + 0.14, 0.44, 2.28, 2.14, 2.22, 0.03); s.beam(BROWN, [e, 0.5, 0.62], [e, 2.06, 0.62], 0.07); for (const v of [0.95, 1.35, 1.72]) s.beam(BROWN, [e, v, 1.4], [e, v, 2.15], 0.05);
  }
  s.beam(BROWN, [-w, 2.06, 0.5], [w, 2.06, 0.5], 0.07); for (const v of [0.6, 2.08]) s.beam(BROWN, [-w, v, 1.28], [w, v, 1.28], 0.08, 0.14); for (const e of [-w, w]) s.beam(BROWN, [e, 0.6, 1.28], [e, 2.08, 1.28], 0.08, 0.14);
  boards(s, BROWN, w + 0.06, 0.62, 2.2, 5, seat);
  for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map((k) => -w + (k * 2 * w) / 8), z = (u) => 3.36 + 0.13 * (1 - (u / w) ** 2); s.beam(BROWN, [a, back(z(a)), z(a)], [b, back(z(b)), z(b)], 0.08, 0.3); } // the rail over the spindles
  s.beam(BROWN, [-w, back(1.66), 1.66], [w, back(1.66), 1.66], 0.08, 0.14); for (let i = -4; i <= 4; i++) s.beam(BROWN, [i * 0.175, back(1.7), 1.7], [i * 0.175, back(3.3), 3.3], 0.05);
  s.sit(0, 1.15, 1.42, [1.4, 0], -0.15);
}
function cross(s) {
  const w = 0.9, back = (z) => 0.56 - (z - 1.35) * 0.18, seat = (v) => 1.36 + (v - 0.6) * 0.04;
  for (const e of [-w, w]) {
    s.beam(WARM, [e, 2.08, 0], [e, 2.08, 2.14], 0.17); s.beam(WARM, [e, 0.42, 0], [e, 0.56, 1.37], 0.17); s.beam(WARM, [e, 0.56, 1.32], [e, back(3.25), 3.25], 0.17, 0.15);
    s.beam(WARM, [e, 0.56, 1.24], [e, 2.08, 1.3], 0.1, 0.2); s.round(WARM, e - 0.15, e + 0.15, 0.44, 2.3, 2.14, 2.23, 0.02); s.beam(WARM, [e, 0.48, 0.5], [e, 2.08, 0.5], 0.09, 0.14);
  }
  s.beam(WARM, [-w, 1.28, 0.5], [w, 1.28, 0.5], 0.09, 0.14); s.beam(WARM, [-w, 2.1, 1.3], [w, 2.1, 1.3], 0.1, 0.2); boards(s, WARM, w - 0.02, 0.62, 2.18, 5, seat);
  for (const [z, h] of [[3.17, 0.24], [1.68, 0.2]]) s.beam(WARM, [-w, back(z), z], [w, back(z), z], 0.11, h);
  for (const [e, d] of [[1, 0.02], [-1, -0.03]]) { s.beam(WARM, [-e * (w - 0.06), back(1.76) + d, 1.76], [e * (w - 0.06), back(3.07) + d, 3.07], 0.05, 0.17); } s.round(WARM, -0.14, 0.14, back(2.415) - 0.06, back(2.415) + 0.07, 2.275, 2.555, 0.02);
  s.sit(0, 1.15, seat(1.15) + 0.03, [1.4, 0], -0.15);
}
// Low and square: thick side frames, and a few wide boards for the back and the seat.
function plank(s) {
  const w = 0.94, back = (z) => 0.62 - (z - 1.2) * 0.25, seat = (v) => 1.14 + (v - 0.6) * 0.1;
  for (const e of [-w, w]) { for (const [v1, v2] of [[0.34, 0.6], [2, 2.26]]) s.box(WARM, e - 0.06, e + 0.06, v1, v2, 0, 1.98); s.box(WARM, e - 0.11, e + 0.11, 0.3, 2.34, 1.98, 2.09); s.box(WARM, e - 0.055, e + 0.055, 0.6, 2, 0.8, 1.05); }
  for (const e of [-0.72, 0.72]) s.beam('cedarDark', [e, back(0.95) - 0.06, 0.95], [e, back(2.98) - 0.06, 2.98], 0.13, 0.07);
  boards(s, WARM, w - 0.07, 0.62, 2.28, 4, seat, 0.08); s.beam(WARM, [-w + 0.06, 2.24, 1.14], [w - 0.06, 2.24, 1.14], 0.08, 0.3);
  for (let i = 0; i < 4; i++) { const z = 1.42 + i * 0.46; s.beam(WARM, [-w + 0.07, back(z), z], [w - 0.07, back(z), z], 0.07, 0.42); } s.sit(0, 1.22, seat(1.22) + 0.04, [1.3, 0], -0.24);
}
// On four straight legs, with a fanned back that leans toward the wall and wide, flat arms. Solid plastic lumber.
function adirondack(s) {
  const m = BROWN, w = 0.86, back = (z) => 0.66 - (z - 1.2) * 0.23, seat = (v) => 1.14 + (v - 0.6) * 0.15; // half its width, how far out the back is at height z, and the height of the seat
  for (const e of [-w, w]) {
    s.box(m, e - 0.06, e + 0.06, 1.8, 2.16, 0, 2.02); s.beam(m, [e, 0.36, 0], [e, 0.52, 2.02], 0.12, 0.3); s.beam(m, [e * 0.9, 0.4, seat(0.4) - 0.16], [e * 0.9, 2.12, seat(2.12) - 0.16], 0.09, 0.28);
    s.round(m, e - 0.19, e + 0.19, 0.24, 2.36, 2.02, 2.11, 0.03); s.beam(m, [e * 1.12, 1.98, 1.62], [e * 1.12, 1.98, 2.02], 0.09, 0.2); // arm, and a block that holds up its front
  }
  for (let i = 0; i < 6; i++) { const v = 0.72 + i * 0.27; s.beam(m, [-w + 0.07, v, seat(v)], [w - 0.07, v, seat(v)], 0.24, 0.07); }
  s.beam(m, [-w + 0.06, 2.14, seat(2.14) - 0.14], [w - 0.06, 2.14, seat(2.14) - 0.14], 0.07, 0.3); // front edge
  for (let i = -3; i <= 3; i++) { const top = 3.72 - 0.045 * i * i; s.beam(m, [i * 0.205, back(1.05), 1.05], [i * 0.27, back(top), top], 0.2 + 0.015 * Math.abs(i), 0.07); }
  for (const [z, k] of [[1.6, 0.78], [2.95, 0.88]]) s.beam(m, [-k, back(z) - 0.07, z], [k, back(z) - 0.07, z], 0.08, 0.22);
  s.sit(0, 1.25, seat(1.25) + 0.04, [1.35, 0], -0.22);
}
// The classic low one: the seat slopes down to the back, which is cut to a half circle, and the arms are wider in front.
function fan(s) {
  const m = BROWN, w = 0.8, back = (z) => 0.74 - (z - 0.8) * 0.28, seat = (v) => 0.78 + (v - 0.6) * 0.3;
  for (const e of [-1, 1]) {
    s.box(m, e * w - 0.06, e * w + 0.06, 1.84, 2.16, 0, 1.76); s.beam(m, [e * (w - 0.1), 0.34, 0.1], [e * (w - 0.1), 2.2, seat(2.2) - 0.16], 0.09, 0.3); s.beam(m, [e * w, 0.42, 0], [e * w, 0.42, 1.76], 0.1, 0.24);
    const g = new THREE.Shape(); g.moveTo(-0.1, 0.22); g.lineTo(-0.15, 1.9); g.quadraticCurveTo(-0.15, 2.38, 0.02, 2.38); g.quadraticCurveTo(0.22, 2.38, 0.22, 2); g.quadraticCurveTo(0.2, 1.3, 0.1, 0.22);
    s.put(m, new THREE.ExtrudeGeometry(g, { depth: 0.09, bevelEnabled: false }).rotateX(Math.PI / 2).scale(e, 1, 1), e * w, 0, 1.85, false);
  }
  boards(s, m, w - 0.07, 0.68, 2.24, 7, seat, 0.07); s.beam(m, [-w + 0.06, 2.24, seat(2.24) - 0.14], [w - 0.06, 2.24, seat(2.24) - 0.14], 0.07, 0.28);
  for (let i = -3; i <= 3; i++) { const top = 2.35 + 0.82 * Math.sqrt(1 - (i / 3.7) ** 2); s.beam(m, [i * 0.2, back(0.8), 0.8], [i * 0.25, back(top), top], 0.215, 0.065); }
  for (const [z, k] of [[1.72, 0.8], [2.35, 0.74]]) s.beam(m, [-k, back(z) - 0.07, z], [k, back(z) - 0.07, z], 0.07, 0.18);
  s.sit(0, 1.2, seat(1.2) + 0.04, [1.3, 0], -0.28);
}
// A wide frame with slatted sides and thick cushions, for fabric that may get wet.
function club(s) {
  const w = 0.96, m = WARM; for (const e of [-w, w]) { for (const v of [0.18, 2.24]) s.box(m, e - 0.08, e + 0.08, v - 0.08, v + 0.08, 0, 1.98); s.round(m, e - 0.1, e + 0.1, 0.08, 2.36, 1.98, 2.08, 0.02); s.box(m, e - 0.04, e + 0.04, 0.26, 2.16, 0.66, 0.84); for (let i = 0; i < 7; i++) s.box(m, e - 0.025, e + 0.025, 0.36 + i * 0.27, 0.5 + i * 0.27, 0.84, 1.98); }
  for (const v of [0.18, 2.24]) s.box(m, -w + 0.08, w - 0.08, v - 0.05, v + 0.05, 0.62, 0.84); s.box(m, -w + 0.05, w - 0.05, 0.24, 2.2, 0.78, 0.84); s.box(m, -w + 0.08, w - 0.08, 0.13, 0.23, 1.84, 1.98); for (let i = 0; i < 6; i++) s.box(m, -0.75 + i * 0.27, -0.6 + i * 0.27, 0.15, 0.21, 0.84, 1.84);
  s.soft('linen', -w + 0.07, w - 0.07, 0.42, 2.34, 0.85, 1.37, 0.12, 0.05); s.soft('linen', -w + 0.09, w - 0.09, 0.24, 0.74, 1.32, 2.5, 0.14, 0.05, -0.14); s.sit(0, 1.2, 1.38, [1.4, 0], -0.14);
}
