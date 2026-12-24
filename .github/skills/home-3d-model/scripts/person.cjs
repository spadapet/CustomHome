'use strict';
// Makes the walking person for home-3d from MakeHuman's CC0 assets, and writes home-3d/src/person.bin and person.webp.
//   node person.cjs ASSETS [--out DIR]
// ASSETS holds base.obj, default.mhskel, default_weights.mhw and the *.target files from the makehuman repository
// (makehuman/data/3dobjs, rigs and targets/macrodetails), low-poly.obj and .mhclo from data/eyes/low-poly, and the unpacked
// makehuman_system_assets_cc0.zip as `pack`. Nothing needs to be installed.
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
const SUIT = options.suit ?? 'male_casualsuit01', SHOES = 'shoes01', HAIR = options.hair ?? 'short02';
// Each part's place in the 1024 x 1024 picture: x, y, width, height.
const PARTS = [
  { name: 'suit', ...wear('clothes', SUIT), ao: true, tone: 'brightness(1.3)', at: [0, 0, 640, 640] },
  { name: 'head', at: [640, 0, 384, 384] },
  { name: 'hands', at: [640, 384, 384, 256] },
  { name: 'shoes', ...wear('clothes', SHOES), tone: 'saturate(0.7) brightness(0.72)', at: [0, 640, 384, 384] },
  { name: 'eyes', base: 'low-poly', image: 'pack/eyes/materials/brown_eye', plain: true, at: [896, 640, 128, 128] },
  { name: 'hair', ...wear('hair', HAIR), clear: true, at: [384, 640, 512, 384] },
  { name: 'brows', ...wear('eyebrows', 'eyebrow001'), clear: true, plain: true, at: [896, 768, 128, 64] },
  { name: 'lashes', ...wear('eyelashes', 'eyelashes01'), clear: true, plain: true, at: [896, 832, 128, 64] },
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

// Collects each part's corners and triangles.
const fits = Object.fromEntries(PARTS.filter((p) => p.base).map((p) => [p.name, fit(`${p.base}.mhclo`)])), hidden = new Set(Object.values(fits).flatMap((f) => [...f.hide])), out = { p: [], n: [], u: [], b: [], i: [[], []] }, images = [];
const bodyTop = Math.max(...base.f.filter((f) => f.group === 'body').flatMap((f) => f.c.map(([v]) => V[v][1]))), bodyLow = Math.min(...base.f.filter((f) => f.group === 'body').flatMap((f) => f.c.map(([v]) => V[v][1]))), SCALE = HEIGHT / (bodyTop - bodyLow);
console.log('Natural height', ((bodyTop - bodyLow) * 0.328084).toFixed(2), 'ft, scaled to', HEIGHT);
for (const part of PARTS) {
  let mesh, refs, pos;
  if (part.base) { mesh = obj(read(`${part.base}.obj`)); const f = fits[part.name]; pos = f.v; refs = f.refs.map(({ r, w }) => r.map((n, i) => [n, w[i]])); }
  else { pos = V; refs = V.map((_, i) => [[i, 1]]); const high = (f) => f.c.reduce((s, [v]) => s + Math.abs(V[v][0]), 0) / f.c.length < 2.2; mesh = { t: base.t, f: base.f.filter((f) => f.group === 'body' && !f.c.every(([v]) => hidden.has(v)) && high(f) === (part.name === 'head')) }; }
  const box = [1, 1, 0, 0]; for (const f of mesh.f) for (const [, t] of f.c) { const [u, v] = mesh.t[t]; box[0] = Math.min(box[0], u); box[1] = Math.min(box[1], v); box[2] = Math.max(box[2], u); box[3] = Math.max(box[3], v); }
  if (!part.base) { const m = 0.004; box[0] -= m; box[1] -= m; box[2] += m; box[3] += m; } else box.splice(0, 4, Math.max(0, box[0] - 0.01), Math.max(0, box[1] - 0.01), Math.min(1, box[2] + 0.01), Math.min(1, box[3] + 0.01));
  const url = (file) => `data:image/png;base64,${fs.readFileSync(file, 'base64')}`; images.push({ at: part.at, tone: part.tone, box, src: url(part.base ? at(`${part.image}${part.plain ? '' : '_diffuse'}.png`) : SKIN), ao: part.ao ? url(at(`${part.image}_ao.png`)) : null });
  const done = new Map(), normals = new Map(), corner = new Map(), put = (v) => { if (!done.has(v)) { const s = skin(refs[v]); done.set(v, { p: bend(pos[v], s.all), few: s.few }); } return done.get(v); }; let tris = [];
  for (const f of mesh.f) for (let k = 2; k < f.c.length; k++) if (f.c[k][0] !== f.c[0][0]) tris.push([f.c[0], f.c[k - 1], f.c[k]]);
  if (part.name === 'shoes') tris = tris.filter((t) => t.some(([v]) => pos[v][1] < bodyLow + 1.05)); // no socks up inside the jeans
  for (const t of tris) { const [a, b, c] = t.map(([v]) => put(v).p), n = cross(sub(b, a), sub(c, a)); for (const [v] of t) normals.set(v, add(normals.get(v) ?? [0, 0, 0], n)); }
  const [x, y, w, h] = part.at;
  for (const t of tris) for (const [v, uv] of t) {
    const key = `${v}/${uv}`; let i = corner.get(key);
    if (i === undefined) { i = out.p.length; corner.set(key, i); const [s, r] = mesh.t[uv]; out.p.push(mul(done.get(v).p, SCALE)); out.n.push(unit(normals.get(v))); out.u.push([(x + ((s - box[0]) / (box[2] - box[0])) * w) / 1024, (y + (1 - (r - box[1]) / (box[3] - box[1])) * h) / 1024]); out.b.push(done.get(v).few); }
    out.i[part.clear ? 1 : 0].push(i);
  }
  part.first = out.p.length - corner.size; part.last = out.p.length; console.log(part.name.padEnd(7), corner.size, 'corners', tris.length, 'triangles', box.map((v) => v.toFixed(2)).join(' '));
}

// Stands the person on the ground, and notes where the sole touches it.
const low = Math.min(...out.p.map((p) => p[1])), centre = mul(posed.root.head, SCALE)[2]; for (const p of out.p) { p[1] -= low; p[2] -= centre; }
const joint = (n) => { const p = mul(posed[n].head, SCALE); return [p[0], p[1] - low, p[2] - centre]; }, shoes = PARTS.find((p) => p.name === 'shoes'), sole = out.p.slice(shoes.first, shoes.last).filter((p) => p[0] > 0 && p[1] < 0.09);
const head = { corners: out.p.length, solid: out.i[0].length, clear: out.i[1].length, box: [0, 1, 2].flatMap((i) => [Math.min(...out.p.map((p) => p[i])), Math.max(...out.p.map((p) => p[i]))]), bones: BONES.map(([n, up, b]) => [n, up, ...joint(b).map((v) => +v.toFixed(4))]), heel: +Math.min(...sole.map((p) => p[2])).toFixed(3), tip: +Math.max(...sole.map((p) => p[2])).toFixed(3) };
console.log('Height with shoes', head.box[3].toFixed(2), 'eyes', (out.p.slice(PARTS[4].first, PARTS[4].last).reduce((s, p) => s + p[1], 0) / (PARTS[4].last - PARTS[4].first)).toFixed(2), 'sole', head.heel, head.tip);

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
  const webp = evaluate(`const images = ${JSON.stringify(images)}, c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const load = (src) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = src; });
    for (const { at: [x, y, w, h], box: [a, b, c, d], src, ao, tone } of images) for (const [k, s] of [src, ao].entries()) if (s) { let i = await load(s); const W = i.width, H = i.height; g.globalCompositeOperation = k ? 'multiply' : 'source-over'; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      let m = document.createElement('canvas'), sw = (c - a) * W, sh = (d - b) * H, first = true; while (sw > w * 2 || sh > h * 2 || first) { const n = document.createElement('canvas'); n.width = Math.max(w, Math.round(first ? sw : sw / 2)); n.height = Math.max(h, Math.round(first ? sh : sh / 2)); const q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; if (first) q.drawImage(i, a * W, (1 - d) * H, sw, sh, 0, 0, n.width, n.height); else q.drawImage(m, 0, 0, n.width, n.height); m = n; sw = n.width; sh = n.height; first = false; }
      g.filter = k ? 'none' : tone ?? 'none'; g.drawImage(m, x, y, w, h); g.restore(); }
    done(c.toDataURL('image/webp', 0.84));`, { html: page, budget: 60000 });
  fs.writeFileSync(path.join(OUT, 'person.webp'), Buffer.from(webp.split(',')[1], 'base64'));
} finally { fs.rmSync(page, { force: true }); }
console.log('person.bin', Math.round(bin.length / 1024), 'KB, person.webp', Math.round(fs.statSync(path.join(OUT, 'person.webp')).size / 1024), 'KB');
