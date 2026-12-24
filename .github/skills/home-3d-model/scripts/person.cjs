'use strict';
// Makes the walking person for home-3d from MakeHuman's CC0 assets, and writes home-3d/src/person.bin and person.webp.
//   node person.cjs ASSETS [--out DIR]
// ASSETS holds base.obj, default.mhskel, default_weights.mhw and the *.target files from the makehuman repository
// (makehuman/data/3dobjs, rigs and targets/macrodetails), low-poly.obj and .mhclo from data/eyes/low-poly, and the unpacked
// makehuman_system_assets_cc0.zip as `pack`, and the Visual Studio icon for his shirt as vs.svg (Visual_Studio_Icon_2026.svg on
// Wikimedia Commons). Nothing needs to be installed.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { evaluate, parse } = require('./page.cjs');

const { args: [dir], options } = parse(process.argv.slice(2));
if (!dir) { console.error('Usage: node person.cjs ASSETS [--out DIR]'); process.exit(2); }
const OUT = options.out ?? path.resolve(__dirname, '../../../../home-3d/src'), at = (...p) => path.join(dir, ...p), read = (...p) => fs.readFileSync(at(...p), 'utf8');

const HEIGHT = 5.75; // feet, without shoes
const SHAPE = { 'caucasian-male-young.target': 1, 'male-young-averagemuscle-averageweight-idealproportions.target': 0.6 };
const SKIN = at('pack/skins/young_caucasian_male/young_lightskinned_male_diffuse.png');
const wear = (kind, name) => ({ base: `pack/${kind}/${name}/${name}`, image: `pack/${kind}/${name}/${name}` });
const SUIT = 'male_casualsuit06', SHOES = 'shoes01', WIDE = 2048, HIGH = 1024;
const SHIRT = [66, 64, 74], SKIN_TONE = [226, 172, 138];
// Each part's place in the picture: x, y, width, height. The suit's own picture has the shirt above the jeans,
// and the skin's comes in separate pieces: `skin` tells which one from the box around it.
const PARTS = [
  { name: 'shirt', ...wear('clothes', SUIT), ao: true, only: ([, v]) => v > 0.58, paint: 'shirt', at: [0, 0, 1024, 448] },
  { name: 'jeans', ...wear('clothes', SUIT), ao: true, only: ([, v]) => v < 0.58, tone: 'brightness(1.1)', at: [0, 448, 640, 448] },
  { name: 'head', skin: ([u, v]) => u > 0.6 && v > 0.1, paint: 'head', at: [1024, 0, 480, 896] },
  { name: 'neck', skin: ([u, , U]) => U - u > 0.5, only: ([u]) => Math.abs(u - 0.38) < 0.15, paint: 'head', at: [1504, 0, 400, 200] },
  { name: 'arms', skin: ([u, , U]) => U - u > 0.5, only: ([u]) => Math.abs(u - 0.38) >= 0.15, at: [1504, 200, 544, 160] },
  { name: 'hands', skin: ([u, , U, V]) => u > 0.3 && U < 0.77 && V < 0.2, at: [1504, 360, 448, 224] },
  { name: 'shoes', ...wear('clothes', SHOES), tone: 'saturate(0.7) brightness(0.72)', at: [640, 448, 384, 384] },
  { name: 'eyes', base: 'low-poly', image: 'pack/eyes/materials/brown_eye', plain: true, tone: 'saturate(0.45) brightness(1.1)', at: [1504, 584, 128, 128] },
  { name: 'brows', ...wear('eyebrows', 'eyebrow001'), clear: true, plain: true, at: [1632, 584, 128, 64] },
  { name: 'lashes', ...wear('eyelashes', 'eyelashes01'), clear: true, plain: true, at: [1632, 648, 128, 64] },
];

const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map((v) => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function obj(text) {
  const v = [], t = [], f = []; let group = '';
  for (const line of text.split(/\r?\n/)) {
    const w = line.trim().split(/\s+/);
    if (w[0] === 'v') v.push(w.slice(1, 4).map(Number)); else if (w[0] === 'vt') t.push(w.slice(1, 3).map(Number)); else if (w[0] === 'g') group = w[1];
    else if (w[0] === 'f') f.push({ group, c: w.slice(1).map((s) => s.split('/').map((n) => n - 1)) });
  }
  return { v, t, f };
}

// The body, shaped by the targets.
const base = obj(read('base.obj')), V = base.v;
for (const [file, k] of Object.entries(SHAPE)) for (const line of read(file).split('\n')) { const w = line.trim().split(/\s+/); if (w.length === 4 && w[0] !== '#') for (let i = 0; i < 3; i++) V[w[0]][i] += w[i + 1] * k; }

// Clothes follow the body: each corner hangs on three corners of the body.
function fit(file) {
  const scale = [1, 1, 1], refs = [], hide = new Set(); let mode = '';
  for (const line of read(file).split(/\r?\n/)) {
    const w = line.trim().split(/\s+/); if (!w[0] || w[0] === '#') continue;
    const s = /^([xyz])_scale$/.exec(w[0]); if (s) { const i = 'xyz'.indexOf(s[1]); scale[i] = Math.abs(V[w[1]][i] - V[w[2]][i]) / w[3]; continue; }
    if (w[0] === 'verts') { mode = 'verts'; continue; } if (w[0] === 'delete_verts') { mode = 'hide'; continue; } if (/^[a-z]/i.test(w[0])) { mode = ''; continue; }
    if (mode === 'verts') { const n = w.map(Number); refs.push(n.length === 1 ? { r: [n[0]], w: [1], o: [0, 0, 0] } : { r: n.slice(0, 3), w: n.slice(3, 6), o: n.slice(6, 9) }); }
    if (mode === 'hide') for (let i = 0; i < w.length; i++) { if (w[i] === '-') { for (let n = +w[i - 1]; n <= +w[i + 1]; n++) hide.add(n); } else hide.add(+w[i]); }
  }
  return { refs, hide, v: refs.map(({ r, w, o }) => r.reduce((p, n, i) => add(p, mul(V[n], w[i])), o.map((k, i) => k * scale[i]))) };
}

// Bones, merged to the few that move while walking.
const rig = JSON.parse(read('default.mhskel')), weights = JSON.parse(read('default_weights.mhw')).weights, spot = (n) => mul(rig.joints[n].reduce((p, i) => add(p, V[i]), [0, 0, 0]), 1 / rig.joints[n].length);
const BONES = [['hips', -1, 'root'], ['spine', 0, 'spine04'], ['chest', 1, 'spine02'], ['neck', 2, 'neck01'], ['head', 3, 'head']];
for (const s of ['L', 'R']) { const n = BONES.length; BONES.push([`shoulder${s}`, 2, `clavicle.${s}`], [`upper${s}`, n, `upperarm01.${s}`], [`fore${s}`, n + 1, `lowerarm01.${s}`], [`hand${s}`, n + 2, `wrist.${s}`], [`thigh${s}`, 0, `upperleg01.${s}`], [`shin${s}`, n + 4, `lowerleg01.${s}`], [`foot${s}`, n + 5, `foot.${s}`], [`toe${s}`, n + 6, `toe2-1.${s}`]); }
const index = Object.fromEntries(BONES.map(([n], i) => [n, i]));
function merged(name) {
  for (let n = name; n; n = rig.bones[n].parent) {
    const s = n.slice(-1), k = n.replace(/\.[LR]$/, '');
    const m = { root: 'hips', pelvis: 'hips', spine05: 'hips', spine04: 'spine', spine03: 'spine', spine02: 'chest', spine01: 'chest', neck01: 'neck', neck02: 'neck', neck03: 'neck', head: 'head' }[k]
      ?? { clavicle: 'shoulder', shoulder01: 'shoulder', upperarm01: 'upper', upperarm02: 'upper', lowerarm01: 'fore', lowerarm02: 'fore', wrist: 'hand', upperleg01: 'thigh', upperleg02: 'thigh', lowerleg01: 'shin', lowerleg02: 'shin', foot: 'foot' }[k]?.concat(s) ?? (/^toe\d-1/.test(k) ? `toe${s}` : null);
    if (m) return index[m];
  }
  return 0;
}

// The resting pose: arms down at the sides with a slight bend, curled fingers, and feet under the hips.
const turn = (axis, a) => { const [x, y, z] = unit(axis), c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
const apply = (m, v) => m.map((r) => dot(r, v)), times = (a, b) => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j])), SAME = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const between = (a, b, k = 1) => { const x = cross(unit(a), unit(b)); return len(x) < 1e-6 ? SAME : turn(x, Math.atan2(len(x), dot(unit(a), unit(b))) * k); };
const axes = (d, a) => { const y = unit(d), z = unit(cross(y, a)); return [y, cross(z, y), z]; }, frame = (from, to) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => from.reduce((s, _, k) => s + to[k][i] * from[k][j], 0))); // turns one pair of directions into another
const half = (m) => { const a = Math.acos(Math.max(-1, Math.min(1, (m[0][0] + m[1][1] + m[2][2] - 1) / 2))); return a < 1e-4 ? SAME : turn([m[2][1] - m[1][2], m[0][2] - m[2][0], m[1][0] - m[0][1]], a / 2); }, flip = (m) => m[0].map((_, i) => m.map((r) => r[i]));
const ends = (n) => [spot(rig.bones[n].head), spot(rig.bones[n].tail)], way = (a, b) => sub(ends(b)[0], ends(a)[0]), pose = {}, rad = Math.PI / 180;
for (const [s, o] of [['L', 1], ['R', -1]]) {
  const arm = way(`upperarm01.${s}`, `lowerarm01.${s}`), fore = way(`lowerarm01.${s}`, `wrist.${s}`), down = [o * Math.sin(9 * rad), -1, -0.02], low = [o * 0.03, -1, 0.17];
  pose[`shoulder01.${s}`] = { world: between(arm, down, 0.35) }; pose[`upperarm01.${s}`] = pose[`upperarm02.${s}`] = { world: between(arm, down) };
  const across = way(`finger2-1.${s}`, `finger5-1.${s}`), along = way(`wrist.${s}`, `finger3-1.${s}`), palm = mul(cross(along, across), -o), elbow = between(fore, low), hand = frame(axes(along, across), axes([o * -0.05, -1, 0.14], [o * 0.45, 0, -1]));
  pose[`lowerarm01.${s}`] = { world: elbow }; pose[`wrist.${s}`] = { world: hand }; pose[`lowerarm02.${s}`] = { world: times(half(times(hand, flip(elbow))), elbow) };
  for (let f = 2; f <= 5; f++) for (let j = 1; j <= 3; j++) { const d = sub(...ends(`finger${f}-${j}.${s}`).reverse()), hinge = cross(d, palm), a = [14, 26, 16][j - 1] * rad * (0.8 + f * 0.08); pose[`finger${f}-${j}.${s}`] = { local: turn(hinge, a) }; }
  const hip = ends(`upperleg01.${s}`)[0], leg = sub(ends(`foot.${s}`)[0], hip), straight = [hip[0] * -0.3, leg[1], leg[2]];
  pose[`upperleg01.${s}`] = pose[`upperleg02.${s}`] = pose[`lowerleg01.${s}`] = pose[`lowerleg02.${s}`] = { world: between(leg, straight) }; pose[`foot.${s}`] = { world: turn([0, 1, 0], o * -4 * rad) };
}
const posed = {};
function bone(name) {
  if (posed[name]) return posed[name]; const b = rig.bones[name], up = b.parent ? bone(b.parent) : { m: SAME, t: [0, 0, 0] }, p = spot(b.head), q = add(apply(up.m, p), up.t), how = pose[name], m = how?.world ?? (how?.local ? times(up.m, how.local) : up.m);
  return posed[name] = { m, t: sub(q, apply(m, p)), head: q };
}
Object.keys(rig.bones).forEach(bone);

// Every body corner's bones, before and after merging.
const pull = V.map(() => []); for (const [name, list] of Object.entries(weights)) if (rig.bones[name]) for (const [v, w] of list) if (w > 1e-4) pull[v].push([name, w]);
function skin(refs) { // [[body corner, weight], ...]
  const all = new Map(); for (const [v, k] of refs) for (const [n, w] of pull[v]) all.set(n, (all.get(n) ?? 0) + w * k);
  for (const [n, w] of all) if (w <= 0) all.delete(n); if (!all.size) all.set('root', 1); let sum = 0; for (const w of all.values()) sum += w;
  const few = new Map(); for (const [n, w] of all) { all.set(n, w / sum); const m = merged(n); few.set(m, (few.get(m) ?? 0) + w / sum); }
  const top = [...few].sort((a, b) => b[1] - a[1]).slice(0, 4), t = top.reduce((a, b) => a + b[1], 0), q = top.map(([b, w]) => [b, Math.round((w / t) * 255)]); q[0][1] += 255 - q.reduce((a, b) => a + b[1], 0);
  return { all, few: q.filter(([, w]) => w > 0) };
}
const bend = (p, all) => { let r = [0, 0, 0]; for (const [n, w] of all) { const b = posed[n]; r = add(r, mul(add(apply(b.m, p), b.t), w)); } return r; };

// Where paint goes, by place on the unposed body, so that it doesn't depend on how the pictures are laid out.
const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, along = (list, v) => { for (let i = 2; i < list.length; i += 2) if (v < list[i]) { const k = Math.max(0, (v - list[i - 2]) / (list[i] - list[i - 2])); return list[i - 1] + (list[i + 1] - list[i - 1]) * k; } return list.at(-1); };
const nose = spot(rig.bones['levator06.L'].head)[1], mouth = (spot(rig.bones.oris01.tail)[1] + spot(rig.bones.oris05.tail)[1]) / 2, chin = spot(rig.bones.jaw.tail)[1], eye = spot(rig.bones['eye.L'].head)[1], collar = spot(rig.bones['clavicle.L'].tail)[1];
// Fine skin grain by place on the head, so it carries on across the back, where the two edges of the skin's picture meet.
const speck = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const noise = (p, size) => { const q = p.map((v) => v / size), i = q.map(Math.floor), f = q.map((v, k) => smooth(0, 1, v - i[k])); let sum = 0; for (let c = 0; c < 8; c++) { const o = [c & 1, (c >> 1) & 1, c >> 2]; sum += speck(...i.map((v, k) => v + o[k])) * o.reduce((w, b, k) => w * (b ? f[k] : 1 - f[k]), 1); } return sum; };
const PRINT = { wide: 2.7, top: collar - 0.75 };
const PAINT = {
  // Across and down the print, from 0 to 1, on the chest and on the back.
  shirt: ([x, y], n) => { const u = (n[2] > 0 ? x : -x) / PRINT.wide + 0.5, v = (PRINT.top - y) / PRINT.wide; return Math.abs(n[2]) > 0.25 && Math.abs(x) < 1.6 ? [Math.max(0, Math.min(1, u)), Math.max(0, Math.min(1, v))] : [0, 0]; },
  // How much stubble there is, how much plain skin over the painted hair on the scalp, and that skin's grain.
  head: ([x, y, z]) => {
    const w = Math.abs(x), top = along([0, nose - 0.08, 0.2, nose - 0.1, 0.34, mouth + 0.02, 0.48, mouth + 0.02, 0.6, mouth + 0.2, 0.68, eye - 0.25, 0.8, eye - 0.15], w), lips = Math.hypot(w / 0.27, (y - mouth) / 0.095);
    const beard = smooth(top + 0.08, top - 0.16, y) * smooth(chin - 0.55, chin - 0.1, y) * smooth(0.42, 0.8, z) * smooth(0.9, 1.15, lips);
    const line = along([0.12, mouth - 0.4, 0.26, eye - 0.35, 0.35, eye + 0.1, 0.8, eye + 0.3, 1.2, eye + 0.62, 1.6, eye + 0.7], z);
    const neck = Math.max(smooth(chin + 0.3, chin - 0.1, y), smooth(mouth + 0.1, mouth - 0.3, y) * smooth(0.9, 0.5, z)) * smooth(1.6, 1.2, w); // hides the step between the head's skin and the body's
    return [beard, Math.max(neck, smooth(line - 0.12, line + 0.16, y)), noise([x, y, z], 0.03) * 0.65 + noise([x, y, z], 0.09) * 0.35];
  },
};
// Fills a map of the part's picture with three numbers for each dot, carried on a little past the edges.
function paintMap(part, tris, place, pos) {
  const [, , w, h] = part.at, map = Buffer.alloc(w * h * 6), set = new Uint8Array(w * h);
  for (const t of tris) {
    const p = t.map(([v]) => pos[v]), n = unit(cross(sub(p[1], p[0]), sub(p[2], p[0]))), c = t.map(([, uv]) => place(uv)), area = (c[1][0] - c[0][0]) * (c[2][1] - c[0][1]) - (c[2][0] - c[0][0]) * (c[1][1] - c[0][1]); if (!area) continue;
    for (let y = Math.max(0, Math.floor(Math.min(...c.map((q) => q[1])) - 1)); y <= Math.min(h - 1, Math.max(...c.map((q) => q[1])) + 1); y++) for (let x = Math.max(0, Math.floor(Math.min(...c.map((q) => q[0])) - 1)); x <= Math.min(w - 1, Math.max(...c.map((q) => q[0])) + 1); x++) {
      const px = x + 0.5, py = y + 0.5, b = ((px - c[0][0]) * (c[2][1] - c[0][1]) - (c[2][0] - c[0][0]) * (py - c[0][1])) / area, d = ((c[1][0] - c[0][0]) * (py - c[0][1]) - (px - c[0][0]) * (c[1][1] - c[0][1])) / area, a = 1 - b - d, inside = Math.min(a, b, d) >= 0, i = y * w + x;
      if (!inside && (set[i] === 1 || Math.min(a, b, d) < -0.6)) continue; if (inside) set[i] = 1;
      PAINT[part.paint](add(add(mul(p[0], a), mul(p[1], b)), mul(p[2], d)), n).forEach((v, k) => map.writeUInt16LE(Math.round(v * 65535), i * 6 + k * 2)); set[i] ||= 2;
    }
  }
  if (part.paint === 'head') for (let n = 0; n < 8; n++) { const from = set.slice(); for (let i = 0; i < w * h; i++) { if (from[i]) continue; const x = i % w, j = [x && i - 1, x < w - 1 && i + 1, i >= w && i - w, i < w * (h - 1) && i + w].find((k) => k !== false && from[k]); if (j !== undefined) { map.copy(map, i * 6, j * 6, j * 6 + 6); set[i] = 2; } } }
  return map.toString('base64');
}

// Collects each part's corners and triangles.
const fits = Object.fromEntries(PARTS.filter((p) => p.base).map((p) => [p.name, fit(`${p.base}.mhclo`)])), hidden = new Set(Object.values(fits).flatMap((f) => [...f.hide])), out = { p: [], n: [], u: [], b: [], i: [[], []] }, images = [];
const bodyTop = Math.max(...base.f.filter((f) => f.group === 'body').flatMap((f) => f.c.map(([v]) => V[v][1]))), bodyLow = Math.min(...base.f.filter((f) => f.group === 'body').flatMap((f) => f.c.map(([v]) => V[v][1]))), SCALE = HEIGHT / (bodyTop - bodyLow);
console.log('Natural height', ((bodyTop - bodyLow) * 0.328084).toFixed(2), 'ft, scaled to', HEIGHT);
// The separate pieces of the skin's picture, each as the box around it.
const joined = new Map(), piece = (t) => { while (joined.has(t)) t = joined.get(t); return t; }, bodyFaces = base.f.filter((f) => f.group === 'body'), pieces = new Map();
for (const f of bodyFaces) for (const [, t] of f.c) { const a = piece(f.c[0][1]), b = piece(t); if (a !== b) joined.set(b, a); }
for (const f of bodyFaces) for (const [, t] of f.c) { const k = piece(t), [u, v] = base.t[t], b = pieces.get(k) ?? [1, 1, 0, 0]; pieces.set(k, [Math.min(b[0], u), Math.min(b[1], v), Math.max(b[2], u), Math.max(b[3], v)]); }
// Skin well inside a sleeve could poke through when the arm bends, so it is left out, like the ankles inside the jeans.
const arm = unit(way('upperarm01.L', 'lowerarm01.L')), down = ([x, y, z]) => dot([Math.abs(x), y, z], arm), cuff = Math.max(...fits.shirt.v.filter((p) => Math.abs(p[0]) > 2.1 && p[1] > collar - 2.5).map(down)), covered = (p) => p[1] < 0 || (Math.abs(p[0]) > 1.5 && down(p) < cuff - 0.5);
for (const part of PARTS) {
  let mesh, refs, pos;
  if (part.base) { mesh = obj(read(`${part.base}.obj`)); const f = fits[part.name]; pos = f.v; refs = f.refs.map(({ r, w }) => r.map((n, i) => [n, w[i]])); }
  else { pos = V; refs = V.map((_, i) => [[i, 1]]); mesh = { t: base.t, f: bodyFaces.filter((f) => part.skin(pieces.get(piece(f.c[0][1]))) && !f.c.every(([v]) => hidden.has(v) || covered(V[v]))) }; }
  if (part.only) mesh.f = mesh.f.filter((f) => part.only(mesh.t[f.c[0][1]]));
  const box = [1, 1, 0, 0]; for (const f of mesh.f) for (const [, t] of f.c) { const [u, v] = mesh.t[t]; box[0] = Math.min(box[0], u); box[1] = Math.min(box[1], v); box[2] = Math.max(box[2], u); box[3] = Math.max(box[3], v); }
  if (!part.base) { const m = 0.004; box[0] -= m; box[1] -= m; box[2] += m; box[3] += m; } else box.splice(0, 4, Math.max(0, box[0] - 0.01), Math.max(0, box[1] - 0.01), Math.min(1, box[2] + 0.01), Math.min(1, box[3] + 0.01));
  const url = (file) => `data:image/png;base64,${fs.readFileSync(file, 'base64')}`; const image = { at: part.at, tone: part.tone, box, src: url(part.base ? at(`${part.image}${part.plain ? '' : '_diffuse'}.png`) : SKIN), ao: part.ao ? url(at(`${part.image}_ao.png`)) : null, folds: part.paint === 'shirt' ? url(at(`${part.image}_normal.png`)) : null, paint: part.paint }; images.push(image);
  const done = new Map(), normals = new Map(), corner = new Map(), put = (v) => { if (!done.has(v)) { const s = skin(refs[v]); done.set(v, { p: bend(pos[v], s.all), few: s.few }); } return done.get(v); }, split = (faces) => faces.flatMap((f) => f.c.slice(2).flatMap((c, k) => (c[0] !== f.c[0][0] ? [[f.c[0], f.c[k + 1], c]] : []))); let tris = split(mesh.f);
  if (part.name === 'shoes') tris = tris.filter((t) => t.some(([v]) => pos[v][1] < bodyLow + 1.05)); // no socks up inside the jeans
  if (part.paint) image.map = paintMap(part, tris, (uv) => { const [s, r] = mesh.t[uv]; return [((s - box[0]) / (box[2] - box[0])) * part.at[2], (1 - (r - box[1]) / (box[3] - box[1])) * part.at[3]]; }, pos);
  for (const t of part.base ? tris : split(bodyFaces)) { const [a, b, c] = t.map(([v]) => put(v).p), n = cross(sub(b, a), sub(c, a)); for (const [v] of t) normals.set(v, add(normals.get(v) ?? [0, 0, 0], n)); }
  const [x, y, w, h] = part.at;
  for (const t of tris) for (const [v, uv] of t) {
    const key = `${v}/${uv}`; let i = corner.get(key);
    if (i === undefined) { i = out.p.length; corner.set(key, i); const [s, r] = mesh.t[uv]; out.p.push(mul(done.get(v).p, SCALE)); out.n.push(unit(normals.get(v))); out.u.push([(x + ((s - box[0]) / (box[2] - box[0])) * w) / WIDE, (y + (1 - (r - box[1]) / (box[3] - box[1])) * h) / HIGH]); out.b.push(done.get(v).few); }
    out.i[part.clear ? 1 : 0].push(i);
  }
  part.first = out.p.length - corner.size; part.last = out.p.length; console.log(part.name.padEnd(7), corner.size, 'corners', tris.length, 'triangles', box.map((v) => v.toFixed(2)).join(' '));
}

// Stands the person on the ground, and notes where the sole touches it.
const low = Math.min(...out.p.map((p) => p[1])), centre = mul(posed.root.head, SCALE)[2]; for (const p of out.p) { p[1] -= low; p[2] -= centre; }
const eyes = PARTS.find((p) => p.name === 'eyes'), joint = (n) => { const p = mul(posed[n].head, SCALE); return [p[0], p[1] - low, p[2] - centre]; }, shoes = PARTS.find((p) => p.name === 'shoes'), sole = out.p.slice(shoes.first, shoes.last).filter((p) => p[0] > 0 && p[1] < 0.09);
const head = { corners: out.p.length, solid: out.i[0].length, clear: out.i[1].length, box: [0, 1, 2].flatMap((i) => [Math.min(...out.p.map((p) => p[i])), Math.max(...out.p.map((p) => p[i]))]), bones: BONES.map(([n, up, b]) => [n, up, ...joint(b).map((v) => +v.toFixed(4))]), heel: +Math.min(...sole.map((p) => p[2])).toFixed(3), tip: +Math.max(...sole.map((p) => p[2])).toFixed(3) };
console.log('Height with shoes', head.box[3].toFixed(2), 'eyes', (out.p.slice(eyes.first, eyes.last).reduce((s, p) => s + p[1], 0) / (eyes.last - eyes.first)).toFixed(2), 'sole', head.heel, head.tip);

// Packs the numbers: each column holds the change from one corner to the next, low bytes and then high bytes, which squeezes well.
const chunks = []; const wide = (list) => { let last = 0; const a = Buffer.alloc(list.length), b = Buffer.alloc(list.length); list.forEach((v, i) => { const d = (v - last) & 65535; last = v; a[i] = d & 255; b[i] = d >> 8; }); chunks.push(a, b); }, thin = (list) => { let last = 0; chunks.push(Buffer.from(list.map((v) => { const d = (v - last) & 255; last = v; return d; }))); };
for (let i = 0; i < 3; i++) wide(out.p.map((p) => Math.round(((p[i] - head.box[i * 2]) / (head.box[i * 2 + 1] - head.box[i * 2])) * 65535)));
for (let i = 0; i < 2; i++) wide(out.u.map((p) => Math.round(p[i] * 65535)));
for (let i = 0; i < 3; i++) thin(out.n.map((p) => Math.round(p[i] * 127)));
for (let k = 0; k < 4; k++) thin(out.b.map((b) => b[k]?.[0] ?? 0)); for (let k = 0; k < 4; k++) thin(out.b.map((b) => b[k]?.[1] ?? 0));
wide(out.i.flat());
const text = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(text.length); const bin = zlib.gzipSync(Buffer.concat([size, text, ...chunks]), { level: 9 }); fs.writeFileSync(path.join(OUT, 'person.bin'), bin);

// Draws every part's picture into one.
const page = path.join(os.tmpdir(), `person-${process.pid}.html`); fs.writeFileSync(page, '<!doctype html><body></body>');
try {
  const webp = evaluate(`const images = ${JSON.stringify(images)}, c = document.createElement('canvas'); c.width = ${WIDE}; c.height = ${HIGH}; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
    const load = (src) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = src; });
    // Shrinks part of a picture in steps, which stays sharper than doing it at once.
    const shrink = (i, [a, b, c, d], w, h) => { const W = i.width, H = i.height; let m = null, sw = (c - a) * W, sh = (d - b) * H; while (!m || sw > w * 2 || sh > h * 2) { const n = document.createElement('canvas'); n.width = Math.max(w, Math.round(m ? sw / 2 : sw)); n.height = Math.max(h, Math.round(m ? sh / 2 : sh)); const q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; if (m) q.drawImage(m, 0, 0, n.width, n.height); else q.drawImage(i, a * W, (1 - d) * H, sw, sh, 0, 0, n.width, n.height); m = n; sw = n.width; sh = n.height; } return m; };
    const pixels = (m, w, h) => { const n = document.createElement('canvas'); n.width = w; n.height = h; const q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(m, 0, 0, w, h); return q.getImageData(0, 0, w, h).data; };
    // The print: the icon with the name under it, in a square.
    const print = document.createElement('canvas'), P = print.width = print.height = 420;
    { const q = print.getContext('2d'), icon = await load(${JSON.stringify(`data:image/svg+xml;base64,${fs.readFileSync(at('vs.svg'), 'base64')}`)}), s = P * 0.62; q.imageSmoothingQuality = 'high'; q.drawImage(icon, (P - s) / 2, 0, s, s); q.fillStyle = '#f4f2f7'; q.textAlign = 'center'; const font = (n) => { q.font = '600 ' + n + 'px "Segoe UI", sans-serif'; }; font(100); font(96 * P / q.measureText('Visual Studio').width); q.fillText('Visual Studio', P / 2, P * 0.82); }
    const ink = print.getContext('2d').getImageData(0, 0, P, P).data, inkAt = (u, v, k) => { const x = Math.min(P - 1.001, u * P), y = Math.min(P - 1.001, v * P), i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, at = (a, b) => { const o = ((j + b) * P + i + a) * 4; return ink[o + 3] * (k < 3 ? ink[o + k] / 255 : 1); }; return (at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t; };
    let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const paint = {
      shirt(d, map, w, h, folds) { for (let i = 0; i < w * h; i++) { const u = map[i * 3] / 65535, v = map[i * 3 + 1] / 65535, on = u > 0 && u < 1 && v > 0 && v < 1, a = on ? inkAt(u, v, 3) / 255 : 0, light = 1 + (folds[i * 4 + 1] - 128) / 128 * 0.9 + (folds[i * 4] - 128) / 128 * 0.35; for (let k = 0; k < 3; k++) d[i * 4 + k] = (${JSON.stringify(SHIRT)}[k] * (1 - a) + (a ? inkAt(u, v, k) : 0)) * (1 + (light - 1) * (1 - a * 0.5)); d[i * 4 + 3] = 255; } },
      head(d, map, w, h) { for (let i = 0; i < w * h; i++) { const beard = map[i * 3] / 65535, scalp = map[i * 3 + 1] / 65535, o = i * 4, grain = 1 + (map[i * 3 + 2] / 65535 - 0.5) * 0.09, hair = beard * (0.15 + 0.4 * random() ** 3); for (let k = 0; k < 3; k++) { const v = d[o + k] + (${JSON.stringify(SKIN_TONE)}[k] * grain - d[o + k]) * scalp; d[o + k] = v + ([70, 62, 60][k] - v) * hair; } } },
    };
    for (const { at: [x, y, w, h], box, src, ao, tone, folds, map, paint: how } of images) {
      const m = shrink(await load(src), box, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.filter = tone ?? 'none'; g.drawImage(m, x, y, w, h); g.filter = 'none';
      if (how) { const d = g.getImageData(x, y, w, h), bytes = Uint8Array.from(atob(map), (c) => c.charCodeAt(0)); paint[how](d.data, new Uint16Array(bytes.buffer), w, h, folds ? pixels(shrink(await load(folds), box, w, h), w, h) : null); g.putImageData(d, x, y); }
      if (ao) { g.globalCompositeOperation = 'multiply'; g.drawImage(shrink(await load(ao), box, w, h), x, y, w, h); }
      g.restore();
    }
    done(c.toDataURL('image/webp', 0.84));`, { html: page, budget: 60000 });
  fs.writeFileSync(path.join(OUT, 'person.webp'), Buffer.from(webp.split(',')[1], 'base64'));
} finally { fs.rmSync(page, { force: true }); }
console.log('person.bin', Math.round(bin.length / 1024), 'KB, person.webp', Math.round(fs.statSync(path.join(OUT, 'person.webp')).size / 1024), 'KB');
