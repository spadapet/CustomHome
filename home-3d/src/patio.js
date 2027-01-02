import * as THREE from 'three';
import { BENCH_DEEP, CEIL, PATIO, PAVER, PORCH_SEATS } from './plan.js';
import { pieces, FACING } from './pieces.js';
import { LAST, loft } from './mudroom.js';

const { FRONT, REAR, LEFT } = FACING;
const TABLE = [6.5, -1.4], SIDE = 2.32, HEATER = -3.5; // the middle of the table, under the wide window; how far the chairs are from it; and how far out the heater over it is, on the porch ceiling
const PIT = [13.7, -11.5]; // where the fire pit is kept, on the open corner of the patio. Birmingham allows a portable one to burn only 15 ft from buildings, the fence and anything else that burns, so it is drawn unlit
const BENCH = { wide: 1.9, deep: BENCH_DEEP, high: 1.5, y: -4 }; // the shoe bench against the dining room's wall, past the steps and the open door: its size, and its middle

export function patioFurniture(B, P, o) {
  const F = pieces(B, 'furn', PAVER, o.hardware);
  B.section('patio furniture', [], () => { smallTable(B, F, ...TABLE); B.item('grill', () => grill(B, F.spot(3.1, PATIO.y + 0.1, FRONT))); });
  B.section('fire pit', [], () => B.item('pit', () => firePit(F.spot(...PIT))));
  B.section('shoe bench', [], () => B.item('box', () => shoeBench(B, F.spot(PATIO.x - 0.13, BENCH.y, LEFT), BENCH.wide / 2, [-1, 0])));
  const over = pieces(B, 'roofLow', CEIL - 0.04, o.hardware);
  B.section('patio heater', [], () => heater(over.spot(TABLE[0], HEATER, FRONT)));
  B.section('porch heaters', [], () => { for (const x of PORCH_SEATS) heater(over.spot(x, 54.4, FRONT)); }); // over the chairs' front edges, clear of the beams
}

// Five pairs in the bench, standing on their heels in two rows: [size, footbed, straps, kind, how far they are turned, across, out].
const SANDALS = [[1, 'boucle', 'charcoal', 'two', 0.02, -0.505, 0.24], [0.88, 'sage', 'matteBlack', 'thong', -0.03, 0.15, 0.24], [0.58, 'leather', 'denim', 'ankle', 0.03, 0.655, 0.26], [0.88, 'boucle', 'leather', 'two', -0.05, -0.42, 0.64], [0.74, 'cream', 'rust', 'slide', 0.06, 0.4, 0.62]];
const BANDS = { two: [[-0.05, 0.07, 0.22], [0.15, 0.27, 0.18]], slide: [[-0.02, 0.24, 0.2]], ankle: [[-0.2, -0.13, 0.33], [0.1, 0.24, 0.19]], thong: [] }; // straps over the foot, as [from, to, height]
// Cedar box, `w` to each side, with a seat that lifts up. Someone walking around can open it, and only then are there shoes in it.
function shoeBench(B, s, w, out) {
  const { deep: d, high: h } = BENCH, t = 0.06, post = 0.16, strip = 0.17, rows = 3, low = 0.14, tall = (h - 0.09 - low) / rows;
  for (const u of [-w, w - post]) for (const v of [0, d - post]) { s.box('cedar', u, u + post, v, v + post, 0.04, h - 0.09); s.box('matteBlack', u + 0.02, u + post - 0.02, v + 0.02, v + post - 0.02, 0, 0.04); }
  for (let i = 0; i < rows; i++) {
    const a = low + i * tall, b = a + tall - 0.03; for (const v of [0.02, d - t - 0.02]) s.box('cedar', -w + post, w - post, v, v + t, a, b);
    for (const u of [-w + 0.02, w - t - 0.02]) s.box('cedar', u, u + t, post, d - post, a, b);
  }
  for (const v of [0.08, d - 0.1]) s.box('cedarShade', -w + 0.1, w - 0.1, v, v + 0.02, low, h - 0.1); for (const u of [-w + 0.08, w - 0.1]) s.box('cedarShade', u, u + 0.02, 0.1, d - 0.1, low, h - 0.1); s.box('cedar', -w + 0.1, w - 0.1, 0.1, d - 0.1, 0.1, 0.14);
  const [a, b] = [-w - 0.03, w + 0.03];
  s.box('cedar', a, b, 0, strip - 0.015, h - 0.08, h);
  B.leaf({ pin: [...s.X(0, strip), s.up(h)], from: [0, 0, -1], to: out, degrees: 90 }, false, () => {
    const n = 4, each = (d + 0.05 - strip) / n; for (let i = 0; i < n; i++) s.round('cedar', a, b, strip + i * each, strip + (i + 1) * each - 0.015, h - 0.08, h, 0.012);
    for (const u of [-w * 0.6, w * 0.6]) s.box('cedarDark', u - 0.07, u + 0.07, strip + 0.05, d - 0.14, h - 0.13, h - 0.08);
  });
  if (B.walk) for (const [k, bed, strap, kind, turn, u, v] of SANDALS) for (const e of [-1, 1]) sandal(s, u + e * 0.178 * k, v + 0.12 + e * 0.015, k, bed, strap, kind, turn + e * 0.03);
  s.sit(0, 0.72, h, [1.35, 0], 0, true);
}
function sandal(s, u, v, k, bed, strap, kind, turn) {
  const put = (m, g, smooth) => s.put(m, g.scale(k, k, k).rotateY(Math.PI + turn).rotateX(1.36), u, v, 0.12 + 0.54 * k, smooth), sole = (grow, z, h) => loft(LAST.map(([d, w]) => [d * 1.02, w + grow, z, h]), 0.3);
  put('tire', sole(0.012, 0, 0.055)); put(bed, sole(0, 0.05, 0.03));
  for (const [a, b, h] of BANDS[kind]) { const g = new THREE.Shape(), w = 0.168; g.absellipse(0, 0.04, w, h, 0, Math.PI, false); g.absellipse(0, 0.04, w - 0.016, h - 0.016, Math.PI, 0, true); put(strap, new THREE.ExtrudeGeometry(g, { depth: b - a, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, a), false); }
  if (kind === 'thong') for (const e of [-1, 1]) put(strap, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.07, 0.27], [e * 0.02, 0.15, 0.22], [e * 0.1, 0.2, 0.06], [e * 0.138, 0.07, -0.08]].map((p) => new THREE.Vector3(...p))), 12, 0.017, 6));
}

// Round table, 30 inches across, between two armchairs that face the yard. Black metal frames with cedar slats.
function smallTable(B, F, x, y) {
  const s = F.spot(x, y), R = 1.25, m = 'matteBlack', n = 7, w = (2 * R) / n;
  B.item('table', () => B.slim(() => {
    for (let i = 0; i < n; i++) { // slats cut to the circle
      const a = -R + i * w + 0.012, b = a + w - 0.024, g = new THREE.Shape(), arc = Array.from({ length: 7 }, (_, k) => { const u = a + ((b - a) * k) / 6; return [u, Math.sqrt(R * R - u * u)]; });
      for (const [k, [u, v]] of [...arc, ...arc.map(([u, v]) => [u, -v]).reverse()].entries()) k ? g.lineTo(u, v) : g.moveTo(u, v);
      s.put('cedar', new THREE.ExtrudeGeometry(g, { depth: 0.08, bevelEnabled: false }).rotateX(-Math.PI / 2), 0, 0, 2.34, false);
    }
    s.lathe(m, 0, 0, 2.3, [[R - 0.06, 0], [R + 0.03, 0], [R + 0.03, 0.125], [R, 0.125]], 48); s.rod(m, 0, 0, 0.12, 2.32, 0.075, 16);
    for (const t of [0, 1, 2, 3].map((k) => (k * Math.PI) / 2 + Math.PI / 4)) { const c = Math.cos(t), e = Math.sin(t); s.beam(m, [0, 0, 0.2], [c * 0.85, e * 0.85, 0.04], 0.09, 0.07); s.beam(m, [0, 0, 2.27], [c * 1.1, e * 1.1, 2.31], 0.06, 0.05); }
  }));
  for (const u of [-SIDE, SIDE]) B.item('chair', () => B.slim(() => armchair(F.spot(x + u, y, REAR))));
}
function armchair(s) {
  const m = 'matteBlack', w = 0.86, back = (z) => -0.72 - (z - 1.3) * 0.17;
  for (const e of [-w, w]) {
    s.beam(m, [e, 0.72, 0], [e, 0.72, 2.12], 0.09); s.beam(m, [e, -0.8, 0], [e, -0.72, 1.3], 0.09); s.beam(m, [e, -0.72, 1.28], [e, back(2.95), 2.95], 0.09);
    s.beam(m, [e, -0.72, 1.25], [e, 0.72, 1.25], 0.07, 0.1); s.beam(m, [e, back(2.09), 2.09], [e, 0.76, 2.09], 0.08, 0.06); s.round('cedar', e - 0.12, e + 0.12, -0.78, 0.84, 2.12, 2.19, 0.02);
  }
  for (const v of [-0.72, 0.72]) s.beam(m, [-w, v, 1.25], [w, v, 1.25], 0.07, 0.1); s.beam(m, [-w, back(2.92), 2.92], [w, back(2.92), 2.92], 0.07, 0.07);
  for (let i = 0; i < 6; i++) s.beam('cedar', [-w + 0.03, -0.6 + i * 0.24, 1.31], [w - 0.03, -0.6 + i * 0.24, 1.31], 0.2, 0.05);
  for (let i = 0; i < 5; i++) { const z = 1.72 + i * 0.27; s.beam('cedar', [-w + 0.03, back(z) + 0.01, z], [w - 0.03, back(z) + 0.01, z], 0.05, 0.2); }
  s.soft('linen', -0.76, 0.76, -0.66, 0.74, 1.34, 1.58, 0.08, 0.04); s.sit(0, -0.3, 1.58, [1.5, 0], -0.1);
}

// Portable smokeless fire pit, 20" across and 17" high on its stand: a double steel wall with air holes, a rolled rim, two handles to carry it, and split logs laid ready inside.
function firePit(s) {
  const r = 10 / 12, foot = 0.22, top = 17 / 12, deep = 0.5; s.lathe('dark', 0, 0, 0, [[0.5, 0], [0.56, 0], [0.56, foot], [0.5, foot], [0.5, 0]], 32);
  s.lathe('stainless', 0, 0, foot, [[0.001, 0], [r - 0.09, 0], [r, 0.09], [r, top - foot - 0.05], [r - 0.03, top - foot], [r - 0.12, top - foot], [r - 0.13, top - foot - 0.05]], 40);
  s.lathe('charcoal', 0, 0, top - deep, [[r - 0.13, deep - 0.05], [r - 0.15, 0.06], [0.001, 0.06]], 40); s.lathe('char', 0, 0, top - deep + 0.05, [[r - 0.16, 0], [0.45, 0.05], [0.001, 0.07]], 20);
  for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10; s.put('dark', new THREE.CylinderGeometry(0.03, 0.03, 0.012, 8).rotateX(Math.PI / 2).rotateY(a), Math.sin(a) * (r + 0.002), Math.cos(a) * (r + 0.002), foot + 0.17); s.put('dark', new THREE.CylinderGeometry(0.022, 0.022, 0.012, 8).rotateX(Math.PI / 2).rotateY(a), Math.sin(a) * (r - 0.131), Math.cos(a) * (r - 0.131), top - 0.12); }
  for (const e of [-1, 1]) { const z = top - 0.3; for (const v of [-0.17, 0.17]) s.beam('matteBlack', [e * (r - 0.03), v, z], [e * (r + 0.1), v, z + 0.02], 0.035); s.beam('matteBlack', [e * (r + 0.1), -0.185, z + 0.02], [e * (r + 0.1), 0.185, z + 0.02], 0.045); }
  for (const [i, [a, z]] of [[0.3, 0.16], [1.35, 0.16], [2.4, 0.17], [0.85, 0.3], [1.9, 0.31]].entries()) { const h = 0.46, c = Math.cos(a) * h, d = Math.sin(a) * h; s.beam(`split${i % 3}`, [-c, -d, top - deep + z], [c, d, top - deep + z + 0.03], 0.15, 0.13); }
}

// Gas grill on a cart, with a shelf on each side. Someone walking around can lift the lid off the fire and open the doors, and only then is there anything inside.
function grill(B, s) {
  const w = 1.3, disc = (m, u, v, z, r, t) => s.put(m, new THREE.CylinderGeometry(r, r, t, 20).rotateX(Math.PI / 2), u, v, z), inside = B.walk, [a, b] = [s.X(0, 0), s.X(0, 1)], out = [b[0] - a[0], b[1] - a[1]], across = [out[1], -out[0]];
  for (const u of [-w + 0.15, w - 0.15]) for (const v of [0.45, 1.85]) s.put('matteBlack', new THREE.CylinderGeometry(0.13, 0.13, 0.1, 16).rotateZ(Math.PI / 2), u, v, 0.13);
  if (inside) {
    const m = 'matteBlack'; for (const e of [-1, 1]) s.box(m, Math.min(e * w, e * (w - 0.05)), Math.max(e * w, e * (w - 0.05)), 0.3, 2, 0.26, 2.6); s.box(m, -w, w, 0.3, 0.35, 0.26, 2.6); s.box(m, -w, w, 0.3, 2, 0.26, 0.32); s.box(m, -w, w, 0.3, 2, 2.42, 2.5);
    propane(s, -0.45, 1.12, 0.32); firebox(B, s, w);
  } else s.box('matteBlack', -w, w, 0.3, 2, 0.26, 2.6);
  B.pair(() => {
    for (const e of [-1, 1]) B.leaf({ pin: [...s.X(e * w, 2.05), 0], from: [-e * across[0], -e * across[1]], to: out, degrees: 105 }, false, () => {
      s.round('stainless', Math.min(e * 0.015, e * w), Math.max(e * 0.015, e * w), 2, 2.05, 0.32, 2.56, 0.02); s.beam('metal', [e * 0.14, 2.13, 1.5], [e * 0.14, 2.13, 2.35], 0.05); for (const z of [1.55, 2.3]) s.beam('metal', [e * 0.14, 2.04, z], [e * 0.14, 2.13, z], 0.04);
    });
  });
  for (const e of [-1, 1]) { s.round('stainless', Math.min(e * (w + 0.02), e * 2.35), Math.max(e * (w + 0.02), e * 2.35), 0.35, 2.05, 2.8, 2.92, 0.03); s.beam('matteBlack', [e * w, 1.2, 2.3], [e * 2.1, 1.2, 2.8], 0.08); }
  if (!inside) s.round('stainless', -w - 0.02, w + 0.02, 0.28, 2.16, 2.6, 2.98, 0.03);
  for (const u of [-0.9, -0.3, 0.3, 0.9]) { disc('matteBlack', u, 2.19, 2.79, 0.1, 0.1); disc('bar', u, 2.17, 2.79, 0.13, 0.04); }
  // Lid, rounded at the front. `edge` is its outline from the front over the top to the back, `t` inside its outer face.
  const edge = (t) => { const p = new THREE.Path(); p.moveTo(-2.08 + t, 0); p.lineTo(-2.08 + t, 0.18); p.quadraticCurveTo(-2 + t, 0.95 - t, -1.15, 0.98 - t); p.lineTo(-0.7, 0.98 - t); p.quadraticCurveTo(-0.32 - t, 0.94 - t, -0.3 - t, 0.5); p.lineTo(-0.3 - t, 0); return p.getPoints(10); };
  const bent = (m, points, u1, u2, grow = 1) => s.put(m, new THREE.ExtrudeGeometry(new THREE.Shape(points), { depth: u2 - u1, bevelEnabled: false }).rotateY(Math.PI / 2).translate(u1, 0, 0).scale(1, grow, 1), 0, 0, 2.99, false);
  B.pair(() => B.leaf({ pin: [...s.X(0, 0.42), s.up(3.2)], from: [0, 0, -1], to: out, degrees: 85 }, false, () => {
    bent('stainless', inside ? [...edge(0), ...edge(0.05).reverse()] : edge(0), -w + 0.08, w - 0.08); if (inside) bent('char', [...edge(0.052), ...edge(0.065).reverse()], -w + 0.08, w - 0.08);
    bent('matteBlack', edge(0), -w, -w + 0.08, 1.015); bent('matteBlack', edge(0), w - 0.08, w, 1.015);
    s.beam('metal', [-0.95, 2.27, 3.33], [0.95, 2.27, 3.33], 0.075); for (const e of [-0.85, 0.85]) s.beam('matteBlack', [e, 2.02, 3.33], [e, 2.27, 3.33], 0.06);
    s.put('bar', new THREE.CylinderGeometry(0.15, 0.15, 0.05, 20).rotateX(Math.PI / 2 - 0.45), 0, 1.93, 3.62); s.put('matteBlack', new THREE.CylinderGeometry(0.12, 0.12, 0.05, 20).rotateX(Math.PI / 2 - 0.45), 0, 1.937, 3.624);
  }), { kind: 'open', grill: true });
}
// The box under the lid: its rim, four burners, the flames and the grate over them.
function firebox(B, s, w) {
  const [u, v1, v2] = [w - 0.16, 0.44, 1.96], low = 2.5, rim = 2.98; s.round('stainless', -w - 0.02, w + 0.02, v2, 2.16, 2.6, rim, 0.03); s.box('stainless', -w - 0.02, w + 0.02, 0.28, v1, 2.6, rim); for (const e of [-1, 1]) s.box('stainless', Math.min(e * u, e * (w + 0.02)), Math.max(e * u, e * (w + 0.02)), v1, v2, 2.6, rim);
  s.box('char', -u, u, v1, v2, low, low + 0.02); for (const [a, b] of [[v1, v1 + 0.02], [v2 - 0.02, v2]]) s.box('char', -u, u, a, b, low, rim - 0.01); for (const e of [-1, 1]) s.box('char', Math.min(e * u, e * (u - 0.02)), Math.max(e * u, e * (u - 0.02)), v1, v2, low, rim - 0.01);
  for (const x of [-0.84, -0.28, 0.28, 0.84]) s.beam('graphite', [x, v1 + 0.04, 2.64], [x, v2 - 0.04, 2.64], 0.09, 0.09);
  for (let i = 0; i < 24; i++) { const x = -u + 0.05 + (i * (2 * u - 0.1)) / 23; s.beam('matteBlack', [x, v1 + 0.02, 2.93], [x, v2 - 0.02, 2.93], 0.026, 0.03); } for (const v of [v1 + 0.3, (v1 + v2) / 2, v2 - 0.3]) s.beam('matteBlack', [-u + 0.02, v, 2.905], [u - 0.02, v, 2.905], 0.03, 0.03);
  // Rows of flames, each piece with tongues of its own.
  const n = 4, each = (2 * u - 0.1) / n; [0.7, 1.05, 1.4, 1.72].forEach((v, r) => { for (let i = 0; i < n; i++) { const a = -u + 0.05 + i * each, k = r * n + i; B.decal('furn', 'grillFlame', [[a, 2.67, k, 0], [a + each, 2.67, k + 1, 0], [a + each, 3.62, k + 1, 1], [a, 3.62, k, 1]].map(([x, z, p, q]) => ({ p: [...s.X(x, v), s.up(z)], uv: [p, q] }))); } });
}
// The usual 20 lb tank, 12" across and 18" tall, with its collar, valve and hose.
function propane(s, u, v, z) {
  s.lathe('ceramic', u, v, z, [[0.001, 0.08], [0.33, 0.1], [0.46, 0.2], [0.505, 0.34], [0.505, 0.86], [0.46, 1], [0.33, 1.1], [0.001, 1.13]], 28); s.lathe('ceramic', u, v, z, [[0.36, 0], [0.38, 0], [0.38, 0.14], [0.36, 0.14]], 24);
  s.put('ceramic', new THREE.CylinderGeometry(0.33, 0.33, 0.36, 24, 1, true, 0.7, Math.PI * 2 - 1.4), u, v, z + 1.24); s.rod('brass', u, v, z + 1.1, z + 1.3, 0.05); s.rod('matteBlack', u, v, z + 1.3, z + 1.36, 0.1);
  s.put('matteBlack', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.04, 1.24, 0], [0.34, 1.3, 0.02], [0.6, 1.1, 0], [0.72, 1.5, -0.05], [0.6, 2.12, -0.1]].map((p) => new THREE.Vector3(...p))), 30, 0.03, 8), u, v, z);
}

// Electric infrared heater set into the ceiling, 61 by 8 inches. Heights go down from the ceiling.
function heater(s) {
  const w = 61.25 / 24, d = 8.2 / 24, t = 0.07;
  for (const e of [-1, 1]) { s.box('stainless', -w, w, Math.min(e * d, e * (d - t)), Math.max(e * d, e * (d - t)), -0.07, 0); s.box('stainless', Math.min(e * w, e * (w - t)), Math.max(e * w, e * (w - t)), -d + t, d - t, -0.07, 0); }
  s.box('zone', -w + t, w - t, -d + t, d - t, -0.015, 0); for (const v of [-0.11, 0.11]) s.beam('heat', [-w + 0.2, v, -0.042], [w - 0.2, v, -0.042], 0.07, 0.04);
  for (let i = -5; i <= 5; i++) s.beam('stainless', [i * 0.41, -d + t, -0.066], [i * 0.41, d - t, -0.066], 0.014);
}
