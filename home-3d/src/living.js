import * as THREE from 'three';
import { roundedBox, sphere, lathed } from './builder.js';
import { HEARTH, POST } from './plan.js';
import { fireplace } from './fireplaces.js';
import { shapes, cushion, dice } from './shapes.js';
import { pieces } from './pieces.js';

const G = 'furn', WALL = 0.92, REAR = 0.91; // inside faces of the left and rear walls

export function living(B, P, o) {
  const { box, round, lathe, rod, glow, wovenShade } = shapes(B, G), c = HEARTH;
  const put = (m, geo, x, y, z, smooth) => B.place(G, m, geo, x, y, z, smooth);
  const back = 17.08; // back of the couch, in line with the dining room wall before it slides
  const tip = Math.max(back - 7.66, 5.6 + P.d); // the couch's side section shortens when it would crowd the fire

  B.section('fireplace', [o.fireplace], () => fireplace(B, o.fireplace));
  const usual = o.seating === 'rear'; B.section('sofa', [tip, usual], () => { if (usual) B.slim(() => { B.item('sofa', couch); B.item('side', lampTable); }); }, -P.d);
  B.section('rug and chairs', [P.d, usual], () => { if (usual) chairs(); }); // the rug is gone; saved furniture layouts find the chairs by this name
  B.section('living room shades', P.ext1.slice(0, 2), shades);
  B.section('tree and piano', [o.christmasTree], () => { if (o.christmasTree) B.item('tree', tree); B.item('piano', piano); });

  // L-shaped sectional, 11'-3" along the back and 7'-8" down the side.
  function couch() {
    const m = 'couch', y0 = c - 5.63, y1 = c + 5.63, D = 3.66, x0 = back - D, arm = 0.62, bk = 0.42, seat = 1.02, top = 1.56;
    const pad = (x1, x2, p, q, z1, z2, r = 0.13, crown = 0.05, tilt = 0, about = 'z') => {
      const g = cushion(x2 - x1 - 0.02, z2 - z1, q - p - 0.02, r, crown); if (tilt) about === 'z' ? g.rotateZ(tilt) : g.rotateX(tilt);
      put(m, g, (x1 + x2) / 2, (p + q) / 2, (z1 + z2) / 2);
    };
    round(m, x0 + 0.1, back - 0.03, y0 + 0.03, y1 - 0.03, 0.26, seat, 0.06); round(m, tip + 0.03, x0 + 0.2, y0 + 0.03, y0 + D - 0.1, 0.26, seat, 0.06); // base
    for (const [x, y] of [[tip + 0.3, y0 + 0.3], [tip + 0.3, y0 + D - 0.35], [back - 0.3, y0 + 0.3], [back - 0.3, y1 - 0.3], [x0 + 0.4, y1 - 0.3], [x0 + 0.4, c]]) rod('walnut', x, y, 0, 0.28, 0.08);
    pad(back - bk, back, y0, y1, 0.3, 2.5, 0.12, 0); pad(tip, back - 0.05, y0, y0 + bk, 0.3, 2.5, 0.12, 0); // back frames
    pad(x0, back - 0.05, y1 - arm, y1, 0.3, 2.08, 0.16, 0.02); pad(tip, tip + arm, y0 + 0.05, y0 + D, 0.3, 2.08, 0.16, 0.02); // arms

    const run = (a, b, n) => Array.from({ length: n }, (_, i) => [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n]);
    const main = run(y0 + D, y1 - arm, 3), side = run(tip + arm, x0, x0 - tip - arm > 2.9 ? 2 : 1), sit = (x, y, face) => B.use({ kind: 'sit', at: [x, y], z: top, floor: 0, face, feet: [1.8, 0], lean: -0.24 });
    for (const [a, b] of main) sit(x0 + 1.6, (a + b) / 2, [-1, 0]); for (const [a, b] of side) sit((a + b) / 2, y0 + D - 1.6, [0, 1]);
    pad(x0, back - bk, y0 + bk, y0 + D, seat, top); for (const [a, b] of main) pad(x0, back - bk, a, b, seat, top); for (const [a, b] of side) pad(a, b, y0 + bk, y0 + D, seat, top);
    const cx = back - bk - 0.36, cy = y0 + bk + 0.36, up = [top - 0.04, 2.86];
    for (const [a, b] of [[y0 + bk + 0.72, y0 + D], ...main]) pad(cx - 0.33, cx + 0.33, a, b, ...up, 0.2, 0.1, -0.16);
    for (const [a, b] of [...side, [x0, back - bk]]) pad(a, b, cy - 0.33, cy + 0.33, ...up, 0.2, 0.1, -0.16, 'x');
  }

  // Armchairs across from the side of the couch. The second one leaves when the couch comes closer.
  function chairs() {
    const y = c + 4.55, room = back - P.d - 3.66;
    const F = pieces(B, G, 0), chair = (x, a) => B.item('swivel', () => F.armchair(x, y, Math.PI / 2 - a)); chair(4.75, -0.95); if (room > 10.4) chair(8.55, -2); // named for the round chairs they were, which saved furniture layouts know them by
  }

  // Small table and lamp at the open end of the couch.
  function lampTable() {
    const x = back - 1.15, y = c + 5.63 + 0.85;
    const h = 1.95, r = 0.72; lathe('mantel', x, y, h - 0.1, [[0.001, 0], [r - 0.04, 0], [r, 0.03], [r, 0.08], [r - 0.02, 0.1], [0.001, 0.1]]);
    for (let i = 0; i < 3; i++) { const a = 0.6 + (i * Math.PI * 2) / 3; B.beam(G, 'mantel', [x + Math.cos(a) * 0.34, y + Math.sin(a) * 0.34, h - 0.08], [x + Math.cos(a) * 0.6, y + Math.sin(a) * 0.6, 0], 0.085); }
    lathe('mantel', x, y, 0.62, [[0.001, 0], [0.46, 0], [0.46, 0.05], [0.001, 0.05]]);
    lathe('clay', x, y, h, [[0.001, 0], [0.17, 0], [0.19, 0.03], [0.3, 0.2], [0.33, 0.38], [0.27, 0.58], [0.12, 0.75], [0.07, 0.84], [0.07, 0.9], [0.001, 0.9]]); rod('brass', x, y, h + 0.88, h + 1.12, 0.025);
    lathe('shade', x, y, h + 1.0, [[0.55, 0], [0.42, 0.72], [0.41, 0.72], [0.54, 0]]); glow('z', h + 0.004, [x - 0.5, x + 0.5], [y - 0.5, y + 0.5], [x, y], 1.0); B.light('table', [x, y, h + 1.35]);
  }

  // Woven wood shades, raised to the top of each window.
  function shades() {
    const [left, rear] = P.ext1, ops = left.ops.filter((w) => w.kind === 'window').slice(0, 2);
    for (const w of ops) wovenShade('y', WALL - 0.28, w.a + 0.05, w.b - 0.05, w.h);
    const w = rear.ops[0], u = (w.b - w.a) / w.units, gap = 0.05, post = POST / 2 + gap;
    for (let i = 0; i < w.units; i++) wovenShade('x', WALL - 0.28, w.a + i * u + (i ? post : gap), w.a + (i + 1) * u - (i < w.units - 1 ? post : POST + gap), w.h); // the last one stops at the patio door's post
  }

  // Christmas tree in the rear corner, 7'-6" tall, with an angel on top.
  function tree() {
    const x = 2.78, y = 2.78, foot = 0.85, top = 7.5, wide = 1.72, r = dice(41), turn = 2.39996; // golden angle, so nothing lines up
    const reach = (z) => wide * ((top - z) / (top - foot)) ** 0.88, at = (a, q, z) => [x + Math.cos(a) * q, y + Math.sin(a) * q, z];
    lathe('walnut', x, y, 0, [[0.001, 0], [0.92, 0], [0.76, 0.62], [0.72, 0.62], [0.72, 0.5], [0.001, 0.5]]); rod('walnut', x, y, 0.4, foot + 0.2, 0.12); rod('pineDark', x, y, foot, top - 0.2, 0.05);
    lathe('pineDark', x, y, foot - 0.1, [[0.001, 0], [wide * 0.62, 0.12], [0.001, top - foot - 0.25]]);
    const n = 430; // each branch is two crossed sheets, plus a drooping tip that faces outward
    for (let i = 0; i < n; i++) {
      const t = (i / n) ** 1.45, z = top - 0.12 - (1 - t) * (top - foot - 0.12), q = reach(z) * (0.86 + r() * 0.24) + 0.08, a = i * turn + r() * 0.3, l = Math.min(q, 1.0), s = 0.13 + l * 0.27, drop = 0.1 + (1 - t) * 0.16 - t * 0.2;
      const base = at(a, q - l, z + drop * 0.6), tip = at(a, q, z - drop * 0.4), side = [-Math.sin(a) * s, Math.cos(a) * s, 0], up = [0, 0, s * 0.8];
      const sheet = (p1, p2, v) => B.decal(G, 'pine', [[p1, -1, 0, 0], [p1, 1, 1, 0], [p2, 1, 1, 1], [p2, -1, 0, 1]].map(([p, k, u, w]) => ({ p: p.map((c, d) => c + v[d] * k), uv: [u, w] })));
      sheet(base, tip, side); sheet(base, tip, up); sheet(at(a, q * 0.72 - 0.03, z + s * 1.1), at(a, q * 0.97, z - s * 0.9), side);
    }
    for (let i = 0; i < 190; i++) { const z = foot + 0.05 + (top - foot - 0.35) * (1 - Math.sqrt(1 - i / 190)) , p = at(i * 0.36, reach(z) * 0.97 + 0.03, z); put('lamp', new THREE.IcosahedronGeometry(0.026, 0), ...p); }
    for (let i = 0; i < 72; i++) {
      const z = foot + 0.1 + (top - foot - 0.75) * (1 - Math.sqrt(1 - i / 72)), k = 0.075 + r() * 0.045 - (z / top) * 0.02, [bx, by, bz] = at(i * turn + 0.5, reach(z) * 0.98 + 0.02, z - 0.06);
      put(['brass', 'bauble', 'pearl', 'brass', 'bauble', 'copper'][i % 6], sphere(k, 12), bx, by, bz); rod('brass', bx, by, bz + k - 0.01, bz + k + 0.03, 0.016);
    }
    angel(x, y, top - 0.22);
  }
  // Drawn facing +z, then turned to face the room.
  function angel(x, y, z) {
    const add = (m, g, dx, dy, dz) => { g.translate(dx, dy, dz); g.rotateY(Math.PI / 4); put(m, g, x, y, z); };
    const turned = (pts) => lathed(pts, 24);
    const limb = (m, p, q, r) => { const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), d = b.clone().sub(a), g = new THREE.CapsuleGeometry(r, d.length(), 3, 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); add(m, g, ...a.add(b).multiplyScalar(0.5).toArray()); };
    add('pearl', turned([[0.001, 0], [0.27, 0], [0.265, 0.05], [0.2, 0.26], [0.13, 0.46], [0.115, 0.56], [0.06, 0.63], [0.001, 0.64]]), 0, 0, 0);
    add('brass', turned([[0.26, 0], [0.285, 0], [0.28, 0.045], [0.26, 0.045]]), 0, 0, 0); add('brass', turned([[0.12, 0], [0.138, 0], [0.132, 0.035], [0.115, 0.035]]), 0, 0.44, 0);
    add('skin', sphere(0.088), 0, 0.73, 0.01); const hair = sphere(0.1); hair.scale(1.04, 1.12, 0.86); add('hair', hair, 0, 0.735, -0.032);
    const halo = new THREE.TorusGeometry(0.105, 0.011, 5, 20); halo.rotateX(Math.PI / 2 + 0.25); add('lamp', halo, 0, 0.89, -0.02);
    for (const s of [-1, 1]) {
      limb('pearl', [s * 0.11, 0.55, 0.02], [s * 0.15, 0.42, 0.1], 0.042); limb('pearl', [s * 0.15, 0.42, 0.1], [s * 0.03, 0.44, 0.2], 0.034); limb('skin', [s * 0.018, 0.45, 0.215], [s * 0.012, 0.49, 0.225], 0.018);
      for (const [m, k, dz] of [['brass', 1, -0.135], ['pearl', 0.9, -0.118]]) { // feathered wing with a gold edge
        const w = new THREE.Shape(), p = (a, b) => [s * (0.03 + a * k), 0.45 + b * k]; w.moveTo(...p(0, 0.1));
        for (const [a, b, c, d] of [[0.1, 0.42, 0.42, 0.44], [0.45, 0.32, 0.38, 0.2], [0.42, 0.12, 0.33, 0.06], [0.35, -0.02, 0.26, -0.06], [0.26, -0.14, 0.17, -0.16], [0.08, -0.16, 0, -0.06]]) w.quadraticCurveTo(...p(a, b), ...p(c, d));
        const g = new THREE.ExtrudeGeometry(w, { depth: 0.018, bevelEnabled: false, curveSegments: 8 }); g.rotateY(s * 0.22); add(m, g, 0, 0, dz);
      }
    }
  }

  // Upright piano against the stair wall, facing the room.
  function piano() {
    const [x1, x2, y1, yb, y2] = [1.5, 6.5, 19.68, 20.71, 21.85], m = 'ebony', key = 2.36;
    round(m, x1, x2, yb, y2, 0.05, 3.95, 0.03); round(m, x1 - 0.06, x2 + 0.06, yb - 0.08, y2, 3.93, 4.02, 0.03); // body and lid
    for (const x of [x1, x2 - 0.2]) { round(m, x, x + 0.2, y1 - 0.02, yb + 0.1, 2.0, 2.62, 0.05); round(m, x + 0.02, x + 0.18, y1 + 0.04, y1 + 0.2, 0.18, 2.05, 0.03); round(m, x, x + 0.2, y1, yb, 0.02, 0.2, 0.04); }
    round(m, x1 + 0.1, x2 - 0.1, y1, yb, 2.05, 2.28, 0.03);
    const a = x1 + 0.24, w = (x2 - x1 - 0.48) / 52; // 52 white keys, starting at A
    for (let i = 0; i < 52; i++) { box('ivory', a + i * w + 0.004, a + (i + 1) * w - 0.004, y1 + 0.05, y1 + 0.6, 2.28, key); if (i && [0, 1, 3, 4, 6].includes((i - 1) % 7)) box('dark', a + i * w - w * 0.28, a + i * w + w * 0.28, y1 + 0.23, y1 + 0.6, key, key + 0.04); }
    box('rust', a, x2 - 0.24, y1 + 0.6, y1 + 0.62, 2.28, key + 0.03); round(m, x1 + 0.2, x2 - 0.2, y1 + 0.62, yb + 0.05, 2.25, 2.62, 0.04);
    const desk = roundedBox(2.6, 0.95, 0.05, 2, 0.02); desk.rotateX(-0.18); put(m, desk, 4, yb - 0.12, 3.12);
    for (const dx of [-0.24, 0, 0.24]) round('brass', 4 + dx - 0.045, 4 + dx + 0.045, yb - 0.3, yb + 0.02, 0.16, 0.2, 0.015);
    B.use({ kind: 'sit', at: [4, 18.8], z: 1.65, floor: 0, face: [0, 1], feet: [1.35, 0], lean: 0, music: { deep: 2.45, top: 4.02 } }); // `music`: how far in front of the seat the lid is, and how high, where the notes float out
    B.slim(() => { // bench
      put('leather', cushion(3.3, 0.3, 1.08, 0.09, 0.04), 4, 18.86, 1.5); round(m, 2.42, 5.58, 18.37, 19.35, 1.18, 1.37, 0.02);
      for (const x of [2.55, 5.45]) for (const y of [18.5, 19.22]) B.beam(G, m, [x, y, 1.2], [x, y, 0], 0.13);
    });
  }
}
