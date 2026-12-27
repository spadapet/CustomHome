import * as THREE from 'three';
import { roundedBox, sphere, toWorld, lathed } from './builder.js';
import { CEIL, HEARTH } from './plan.js';
import { shapes, cushion, pillow, dice } from './shapes.js';

const G = 'furn', WALL = 0.92, REAR = 0.91, HIGH = CEIL - 0.04; // inside faces of the left and rear walls, top of the fireplace

export const FIREPLACES = {
  ledge: 'Honey stacked stone, oak mantel', brown: 'Dark brown stone, oak mantel', plaster: 'Cream plaster, long stone hearth',
  slab: 'Quartzite slab and oak slats', brick: 'Warm red brick, oak mantel', travertine: 'Travertine blocks, bronze trim',
};
export const FIREPLACE_VIEW = { id: 'fireplace', level: '1', at: [1.6, 11.6, 4], from: [16.6, 14.4, 6.6] };

export function living(B, P, o) {
  const { box, round, lathe, rod, plant, glow, vase, swivel, wovenShade } = shapes(B, G), c = HEARTH;
  const put = (m, geo, x, y, z, smooth) => B.place(G, m, geo, x, y, z, smooth);
  const face = 2.0; // front of the fireplace
  const back = 17.08; // back of the couch, in line with the dining room wall before it slides
  const tip = Math.max(back - 7.66, 5.6 + P.d); // the couch's side section shortens when it would crowd the fire

  B.section('fireplace', [o.fireplace], () => { fireplace(o.fireplace); blankets(); });
  B.section('sofa', [tip], () => B.slim(() => { couch(); lampTable(); }), -P.d);
  B.section('rug and chairs', [P.d], () => { rug(); chairs(); });
  B.section('living room shades', P.ext1.slice(0, 2), shades);
  B.section('tree and piano', [], () => { tree(); piano(); });

  // A 48-inch wide gas fire under a 65-inch TV. The mantel styles hang the TV above the mantel; the others hang it lower.
  function fireplace(style) {
    const w = 3.75, f = 2, z1 = 0.95, z2 = 2.35, beam = ['ledge', 'brown', 'brick'].includes(style), low = beam ? 4.72 : 3.72; B.note('fireplace', { wide: 2 * w, opening: [2 * f, z2 - z1, z1], deep: face - WALL, mantel: beam ? 4.5 : null, tv: low });
    const parts = (put) => { // the face around the opening
      put(c - w, c + w, 0, z1); put(c - w, c - f, z1, z2); put(c + f, c + w, z1, z2); put(c - w, c + w, z2, HIGH);
    };
    const solid = (m, x = face, inset = 0) => parts((a, b, p, q) => box(m, WALL, x, a + (a < c - f - 0.01 ? inset : 0), b - (b > c + f + 0.01 ? inset : 0), p, q));
    if (style === 'ledge' || style === 'brown') { solid('mortar', face - 0.07, 0.05); stones(style, w, f, z1, z2, [0.2, 0.42], [0.55, 1.7]); }
    else if (style === 'brick') solid('fireBrick');
    else if (style === 'travertine') { solid('mortarLight', face - 0.02, 0.02); blocks(w, f, z1, z2); }
    else if (style === 'plaster') {
      const e = 0.09; // rounded corners
      solid('limewash', face, e);
      for (const k of [-1, 1]) { const y = c + k * w; box('limewash', WALL, face - e, Math.min(y, y - k * e), Math.max(y, y - k * e), 0, HIGH); rod('limewash', face - e, y - k * e, 0, HIGH, e); }
      const long = 4.72; round('hearthStone', WALL, face + 0.42, c - long, c + long, 0.5, 0.78, 0.03); box('limewash', WALL, face + 0.2, c - long + 0.2, c + long - 0.2, 0, 0.5);
    } else {
      const m = 3.2; // stone in the middle, slats at both sides
      box('quartz', WALL, face, c - m, c + m, 0, z1); box('quartz', WALL, face, c - m, c - f, z1, z2); box('quartz', WALL, face, c + f, c + m, z1, z2); box('quartz', WALL, face, c - m, c + m, z2, HIGH);
      for (const [a, b] of [[c - 4.55, c - m], [c + m, c + 4.55]]) {
        box('slatBack', WALL, face - 0.2, a, b, 0, HIGH); const n = 9, step = (b - a) / n;
        for (let i = 0; i < n; i++) { round('slat', face - 0.25, face - 0.06, a + i * step + 0.025, a + (i + 1) * step - 0.025, 0, HIGH, 0.012); B.shiftGrain(G, 'slat', i * 0.37 + a, i * 0.9); }
        box('lamp', face - 0.2, face - 0.19, a < c ? b - 0.02 : a, a < c ? b : a + 0.02, 0, HIGH);
      }
    }
    if (beam) {
      round('mantel', WALL, face + 0.62, c - w - 0.12, c + w + 0.12, 4.05, 4.5, 0.035); alongWall('mantel'); box('firebox', WALL, face + 0.5, c - w + 0.3, c + w - 0.3, 4.0, 4.05);
      mantelDecor(4.5, w);
    }

    B.use({ kind: 'fire', at: [face, c], z: z1, out: [1, 0] });
    // Firebox: dark lining, stones and driftwood on a glowing bed, and two sheets of flame.
    const deep = 1.0, t = 0.06;
    box('firebox', WALL + 0.02, deep, c - f, c + f, z1, z2); box('firebox', deep, face - 0.03, c - f, c + f, z1 - 0.02, z1 + 0.1); box('firebox', deep, face - 0.03, c - f, c + f, z2 - 0.03, z2 + 0.01);
    for (const s of [-1, 1]) box('firebox', deep, face - 0.03, ...[c + s * f, c + s * (f - 0.03)].sort((a, b) => a - b), z1, z2);
    const trim = style === 'travertine' ? 'bronze' : 'matteBlack', x1 = face - 0.05, x2 = face + 0.035;
    box(trim, x1, x2, c - f - t, c + f + t, z1 - t, z1 + 0.02); box(trim, x1, x2, c - f - t, c + f + t, z2 - 0.02, z2 + t); for (const s of [-1, 1]) box(trim, x1, x2, ...[c + s * (f + t), c + s * (f - 0.02)].sort((a, b) => a - b), z1, z2);
    const mid = (deep + face) / 2, bed = z1 + 0.1, r = dice(11);
    box('ember', mid - 0.1, mid + 0.1, c - f + 0.22, c + f - 0.22, bed, bed + 0.025);
    for (let i = 0; i < 66; i++) { const q = 0.035 + r() * 0.045, s = new THREE.IcosahedronGeometry(q, 0); s.scale(1, 0.75, 1); s.rotateY(r() * 6); put(r() < 0.3 ? 'ember' : 'char', s, mid - 0.32 + r() * 0.62, c - f + 0.15 + r() * (2 * f - 0.3), bed + 0.02, false); }
    for (let i = 0; i < 5; i++) {
      const y = c - f + 0.5 + (i * (2 * f - 1)) / 4, a = (r() - 0.5) * 1.1, l = 0.34 + r() * 0.14, z = bed + 0.11 + r() * 0.05, x = mid + (r() - 0.5) * 0.2;
      B.beam(G, i % 3 ? 'driftwood' : 'char', [x - Math.sin(a) * l, y - Math.cos(a) * l, z], [x + Math.sin(a) * l, y + Math.cos(a) * l, z + (r() - 0.3) * 0.14], 0.085 + r() * 0.03);
    }
    const sheet = (x, u, tall) => B.decal(G, 'flame', [[c - f + 0.12, bed, u, 0], [c + f - 0.12, bed, u + 1, 0], [c + f - 0.12, bed + tall, u + 1, 1], [c - f + 0.12, bed + tall, u, 1]].map(([y, z, p, q]) => ({ p: [x, y, z], uv: [p, q] })));
    glow('x', deep + 0.01, [c - f, c + f], [z1, z2], [c, bed + 0.1], 2.6, 1.1, 'fireGlow'); sheet(mid - 0.12, 0, 1.12); sheet(mid + 0.1, 1, 0.85);
    glow('z', bed + 0.004, [deep, face], [c - f, c + f], [mid, c], 1.2, 2.7, 'fireGlow');
    const edge = style === 'plaster' ? face + 0.42 : face;
    glow('z', 0.055, [edge, face + 5], [c - 5.5, c + 5.5], [face, c], 4, 3.9, 'fireGlow'); if (style === 'plaster') glow('z', 0.785, [face, edge], [c - 4.7, c + 4.7], [face, c], 2, 3.4, 'fireGlow');

    if (style !== 'slab') sconces();

    // TV, 57 x 32.6 inches.
    const [tw, th] = [2.375, 2.72], tv = face + 0.06;
    round('matteBlack', face - 0.03, tv + 0.1, c - tw, c + tw, low, low + th, 0.02);
    box('screen', tv + 0.095, tv + 0.104, c - tw + 0.025, c + tw - 0.025, low + 0.035, low + th - 0.025);
  }

  // Runs the wood grain of the piece added last along the fireplace wall.
  function alongWall(m) {
    const { count, position: p, uv } = B.last(G, m);
    for (let i = 0; i < count; i++) { uv[i * 2] = p[i * 3 + 1] - p[i * 3]; uv[i * 2 + 1] = p[i * 3 + 2]; }
  }

  // Brass wall lights in the strips between the fireplace and the windows.
  function sconces() {
    for (const s of [-1, 1]) {
      const y = c + s * 4.27, z = 5.5; round('brass', WALL, WALL + 0.05, y - 0.13, y + 0.13, z - 0.42, z + 0.42, 0.02);
      B.beam(G, 'brass', [WALL + 0.04, y, z - 0.2], [WALL + 0.32, y, z - 0.2], 0.05); rod('brass', WALL + 0.32, y, z - 0.24, z + 0.02, 0.035);
      lathe('shade', WALL + 0.32, y, z, [[0.23, 0], [0.15, 0.55], [0.145, 0.55], [0.225, 0]]); glow('x', WALL + 0.006, [y - 0.5, y + 0.5], [z - 1.6, z + 2.4], [y, z + 0.35], 0.9, 1.9);
    }
  }

  // Real stones, each with its own size, tone and depth, laid in rows that wrap both sides.
  function stones(style, w, f, z1, z2, [h1, h2], [l1, l2]) {
    const r = dice(style === 'ledge' ? 29 : 57), stops = [z1 - 0.06, z2 + 0.06, HIGH], tone = () => style + Math.floor(r() * 5);
    let z = 0;
    while (z < HIGH - 0.01) {
      const stop = stops.find((s) => s > z + 0.01); let h = h1 + r() * (h2 - h1); if (stop - z - h < h1) h = stop - z > h2 * 1.4 ? (stop - z) / 2 : stop - z;
      const open = z > stops[0] - 0.01 && z < stops[1] - 0.01, spans = open ? [[c - w, c - f - 0.06], [c + f + 0.06, c + w]] : [[c - w, c + w]];
      for (const [a, b] of spans) for (let y = a; y < b - 0.01;) {
        let l = l1 + r() * (l2 - l1); if (b - y - l < l1) l = b - y;
        const e = y === a && a < c - f || y + l > b - 0.01 && b > c + f, m = tone();
        box(m, e ? WALL : face - 0.12, face - 0.035 + r() * 0.085, y + 0.006, y + l - 0.006, z + 0.006, z + h - 0.006); B.shiftGrain(G, m, r() * 6, r() * 6);
        y += l;
      }
      z += h;
    }
  }

  function blocks(w, f, z1, z2) {
    const r = dice(5), gap = 0.008, rows = [0, z1, z2, z2 + 1.65, z2 + 3.3, z2 + 4.95, HIGH];
    for (let i = 0; i < rows.length - 1; i++) {
      const cuts = i === 1 ? [[c - w, c - f], [c + f, c + w]] : (i % 2 ? [-w, -w / 3, w / 3, w] : [-w, -w / 1.6, 0, w / 1.6, w]).map((v) => c + v).flatMap((v, n, all) => (n ? [[all[n - 1], v]] : []));
      for (const [a, b] of cuts) { box('travertine', WALL, face, a + gap, b - gap, rows[i] + gap, rows[i + 1] - gap); B.shiftGrain(G, 'travertine', r() * 8, r() * 8); }
    }
  }

  function mantelDecor(z, w) {
    const x = face + 0.26;
    for (const [y, h, q] of [[c - w + 0.28, 0.75, 0.05], [c - w + 0.56, 0.5, 0.05], [c - w + 0.82, 0.32, 0.05]]) {
      lathe('brass', x, y, z, [[0.001, 0], [0.12, 0], [0.12, 0.025], [0.03, 0.06], [0.022, h * 0.5], [0.035, h * 0.55], [0.022, h * 0.6], [0.022, h - 0.04], [0.07, h], [0.001, h]]);
      rod('candle', x, y, z + h, z + h + 0.34, q * 0.72); const flame = new THREE.SphereGeometry(0.028, 10, 8); flame.scale(1, 2, 1); put('lamp', flame, x, y, z + h + 0.41);
    }
    vase(x, c + w - 0.45, z, 0.62, 1.15, 5);
  }

  function rug() {
    const [x1, x2, y1, y2] = [Math.min(4.1, tip - P.d - 0.6), back - P.d - 1.6, c - 4.5, c + 5.7];
    box('rugEdge', x1, x2, y1, y2, 0.021, 0.04);
    B.decal(G, 'rug', [[x1, y2, 0, 0], [x2, y2, 1, 0], [x2, y1, 1, 1], [x1, y1, 0, 1]].map(([x, y, u, v]) => ({ p: [x, y, 0.045], uv: [u, v] })));
  }

  // L-shaped sectional, 11'-3" along the back and 7'-8" down the side.
  function couch() {
    const m = 'couch', y0 = c - 5.63, y1 = c + 5.63, D = 3.66, x0 = back - D, arm = 0.62, bk = 0.42, seat = 1.02, top = 1.56;
    const pad = (x1, x2, p, q, z1, z2, r = 0.13, crown = 0.05, tilt = 0, about = 'z', mat = m) => {
      const g = cushion(x2 - x1 - 0.02, z2 - z1, q - p - 0.02, r, crown); if (tilt) about === 'z' ? g.rotateZ(tilt) : g.rotateX(tilt);
      put(mat, g, (x1 + x2) / 2, (p + q) / 2, (z1 + z2) / 2);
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

    // Pillows leaning on the back cushions, and a knit throw over the end of the side section.
    const lean = (mat, x, y, size, turn, tilt = 0.3) => { 
      const g = pillow(size, 0.52).rotateZ(-tilt).rotateY(turn), high = top + size * 0.48; put(mat, g, x, y, high);
      const { uv, position } = B.last(G, mat), at = toWorld(x, y, high), v = new THREE.Vector3(), e = new THREE.Euler(0, -turn, tilt, 'ZYX'); // keeps the pattern straight on the curved cloth
      for (let i = 0; i < position.length; i += 3) { v.fromArray(position, i).sub(at).applyEuler(e); uv[(i / 3) * 2] = v.z; uv[(i / 3) * 2 + 1] = v.y; }
    };
    const px = cx - 0.62, py = cy + 0.62;
    lean('rust', px, y1 - arm - 0.72, 1.55, 0.12); lean('stripe', px - 0.28, y1 - arm - 1.5, 1.35, -0.1, 0.36); lean('stripe', px - 0.22, y0 + D + 0.3, 1.45, 0.08); lean('moss', px - 0.1, py + 0.35, 1.5, -0.7);
    lean('rust', x0 - 0.5, py + 0.06, 1.5, -Math.PI / 2); lean('cream', tip + arm + 0.72, py, 1.45, -Math.PI / 2 - 0.12);
    const [a, b] = [y0 + 1.75, y0 + 2.95];
    pad(tip - 0.045, tip + arm + 0.045, a, b, 2.06, 2.14, 0.04, 0.012, 0, 'z', 'knit'); pad(tip - 0.06, tip + 0.02, a, b, 0.75, 2.12, 0.04, 0.01, 0, 'z', 'knit'); pad(tip + arm - 0.02, tip + arm + 0.05, a, b, top, 2.12, 0.03, 0.01, 0, 'z', 'knit');
    for (let i = 0; i <= 14; i++) { const y = a + 0.06 + (i * (b - a - 0.12)) / 14; box('knit', tip - 0.03, tip - 0.01, y - 0.012, y + 0.012, 0.6, 0.78); }
  }

  // Round swivel chairs across from the side of the couch. The second one leaves when the couch comes closer.
  function chairs() {
    const y = c + 4.55, room = back - P.d - 3.66;
    swivel(4.75, y, 0, -0.95, 'rust'); if (room > 10.4) swivel(8.55, y, 0, -2.0, 'moss');
  }
  function books(x, y, z, s) {
    for (const [m, w, d, a] of [['rust', 0.62, 0.86, 0.1], ['cream', 0.56, 0.78, -0.12]]) { const g = roundedBox(w * s * 1.3, 0.085, d * s * 1.3, 2, 0.012); g.rotateY(a); put(m, g, x, y, z + 0.043); z += 0.087; }
  }

  // Small table and lamp at the open end of the couch.
  function lampTable() {
    const x = back - 1.15, y = c + 5.63 + 0.85;
    const h = 1.95, r = 0.72; lathe('mantel', x, y, h - 0.1, [[0.001, 0], [r - 0.04, 0], [r, 0.03], [r, 0.08], [r - 0.02, 0.1], [0.001, 0.1]]);
    for (let i = 0; i < 3; i++) { const a = 0.6 + (i * Math.PI * 2) / 3; B.beam(G, 'mantel', [x + Math.cos(a) * 0.34, y + Math.sin(a) * 0.34, h - 0.08], [x + Math.cos(a) * 0.6, y + Math.sin(a) * 0.6, 0], 0.085); }
    lathe('mantel', x, y, 0.62, [[0.001, 0], [0.46, 0], [0.46, 0.05], [0.001, 0.05]]);
    lathe('clay', x, y, h, [[0.001, 0], [0.17, 0], [0.19, 0.03], [0.3, 0.2], [0.33, 0.38], [0.27, 0.58], [0.12, 0.75], [0.07, 0.84], [0.07, 0.9], [0.001, 0.9]]); rod('brass', x, y, h + 0.88, h + 1.12, 0.025);
    lathe('shade', x, y, h + 1.0, [[0.55, 0], [0.42, 0.72], [0.41, 0.72], [0.54, 0]]); glow('z', h + 0.004, [x - 0.5, x + 0.5], [y - 0.5, y + 0.5], [x, y], 1.0);
    books(x + 0.34, y - 0.36, h, 0.38);
  }

  // Woven wood shades, raised to the top of each window.
  function shades() {
    const [left, rear] = P.ext1, ops = left.ops.filter((w) => w.kind === 'window').slice(0, 2);
    for (const w of ops) wovenShade('y', WALL - 0.28, w.a + 0.05, w.b - 0.05, w.h);
    const w = rear.ops[0], u = (w.b - w.a) / w.units, post = 0.17;
    for (let i = 0; i < w.units; i++) wovenShade('x', WALL - 0.28, w.a + i * u + (i ? post : 0.05), w.a + (i + 1) * u - (i < w.units - 1 ? post : 0.05), w.h);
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

  // Felt bin of blankets beside the fire.
  function blankets() {
    const bx = 1.72, by = c + 4.47 + (o.fireplace === 'plaster' ? 0.92 : 0.4);
    lathe('charcoal', bx, by, 0, [[0.001, 0], [0.5, 0], [0.6, 0.25], [0.6, 0.95], [0.55, 0.98], [0.54, 0.3], [0.001, 0.28]]);
    for (const [m, dy, z] of [['knit', -0.2, 0.62], ['rust', 0.05, 0.68], ['cream', 0.27, 0.6]]) { const g = cushion(0.78, 0.95, 0.24, 0.1, 0.03); g.rotateX(dy * 0.3); put(m, g, bx, by + dy, z + 0.1); }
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
    for (const dx of [-0.52, 0.02]) { const sheet = new THREE.BoxGeometry(0.5, 0.68, 0.01); sheet.rotateX(-0.18); put('porcelain', sheet, 4 + dx + 0.25, yb - 0.16, 3.08, false); }
    for (const dx of [-0.24, 0, 0.24]) round('brass', 4 + dx - 0.045, 4 + dx + 0.045, yb - 0.3, yb + 0.02, 0.16, 0.2, 0.015);
    B.use({ kind: 'sit', at: [4, 18.8], z: 1.65, floor: 0, face: [0, 1], feet: [1.35, 0], lean: 0 });
    B.slim(() => { // bench
      put('leather', cushion(3.3, 0.3, 1.08, 0.09, 0.04), 4, 18.86, 1.5); round(m, 2.42, 5.58, 18.37, 19.35, 1.18, 1.37, 0.02);
      for (const x of [2.55, 5.45]) for (const y of [18.5, 19.22]) B.beam(G, m, [x, y, 1.2], [x, y, 0], 0.13);
    });
    vase(2.2, 21.3, 4.02, 0.5, 0.9, 4); plant(5.9, 21.3, 4.02, 0.16, 'clay');
  }
}
