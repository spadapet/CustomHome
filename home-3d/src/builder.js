import * as THREE from 'three';

export const CX = 28, CY = 26;
export const toWorld = (x, y, z) => new THREE.Vector3(x - CX, z, y - CY);

const rows = [0, 0, 0];
const TEMPLATES = {};
// Box with rounded edges, like three's RoundedBoxGeometry but only points and faces. The builder works out the rest.
export function roundedBox(w, h, d, segments, r) {
  const n = segments * 2 + 1, t = TEMPLATES[segments] ??= (() => {
    const g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position.array, normal = new Float64Array(p.length), v = new THREE.Vector3(), step = 0.5 / n;
    for (let i = 0; i < p.length; i += 3) { v.fromArray(p, i); v.set(...v.toArray(rows).map((c) => c - Math.sign(c) * step)).normalize().toArray(normal, i); }
    return { sign: Int8Array.from(p, Math.sign), normal, index: g.index };
  })();
  r = Math.min(w / 2, h / 2, d / 2, r);
  const p = new Float32Array(t.sign.length), half = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.length; i++) p[i] = half[i % 3] * t.sign[i] + t.normal[i] * r;
  return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)).setIndex(t.index);
}

// Finished triangles for one material: points, normals and texture positions, in arrays that grow as pieces are added.
class Part {
  n = 0; start = 0; size = 1536;
  position = new Float32Array(this.size * 3); normal = new Float32Array(this.size * 3); uv = new Float32Array(this.size * 2);
  // Makes room for `count` more points and returns where they start.
  piece(count) {
    this.start = this.n; this.n += count;
    if (this.n > this.size) {
      this.size = Math.max(this.n, this.size * 2);
      for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(this.size * w); a.set(this[k].subarray(0, this.start * w)); this[k] = a; }
    }
    return this.start;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(this[k].slice(0, this.n * w), w));
    return g;
  }
}

// Joins points that are within a thousandth of a foot, so light rolls smoothly over a curve. Fills `ids` with the joined
// point for each corner, `first` with a corner that uses each joined point, and returns how many there are.
let table = new Int32Array(0), keys = new Int32Array(0), ids = new Int32Array(0), first = new Int32Array(0), seen = new Int32Array(0), sums = new Float32Array(0);
function weld(p, index, count) {
  let size = 64; while (size < count * 2) size *= 2;
  if (table.length < size) table = new Int32Array(size);
  if (ids.length < count) { ids = new Int32Array(count * 2); first = new Int32Array(count * 2); keys = new Int32Array(count * 6); sums = new Float32Array(count * 6); }
  const points = p.length / 3; if (seen.length < points) seen = new Int32Array(points * 2);
  table.fill(0, 0, size); seen.fill(0, 0, points);
  let next = 0;
  for (let i = 0; i < count; i++) {
    const v = index ? index[i] : i;
    if (seen[v]) { ids[i] = seen[v] - 1; continue; }
    const x = Math.trunc(p[v * 3] * 1000 + 0.5), y = Math.trunc(p[v * 3 + 1] * 1000 + 0.5), z = Math.trunc(p[v * 3 + 2] * 1000 + 0.5);
    let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); h = (h ^ (h >>> 15)) & (size - 1);
    let id;
    while ((id = table[h] - 1) >= 0 && (keys[id * 3] !== x || keys[id * 3 + 1] !== y || keys[id * 3 + 2] !== z)) h = (h + 1) & (size - 1);
    if (id < 0) { id = next++; table[h] = id + 1; keys[id * 3] = x; keys[id * 3 + 1] = y; keys[id * 3 + 2] = z; first[id] = v; }
    ids[i] = id; seen[v] = id + 1;
  }
  return next;
}

// Writes one piece. Texture positions are in feet and come from each face's own plane, so textures line up across pieces.
// `turned` runs the texture front to back on level faces.
function write(part, p, index, smooth, turned) {
  const count = index ? index.length : p.length / 3;
  if (smooth) sums.fill(0, 0, weld(p, index, count) * 3);
  let o = part.piece(count) * 3, t = part.start * 2;
  const { position, normal, uv } = part;
  for (let i = 0; i < count; i += 3, o += 9, t += 6) {
    for (let j = 0; j < 3; j++) { const v = (smooth ? first[ids[i + j]] : index ? index[i + j] : i + j) * 3; for (let k = 0; k < 3; k++) position[o + j * 3 + k] = p[v + k]; }
    const ax = position[o], ay = position[o + 1], az = position[o + 2], bx = position[o + 3], by = position[o + 4], bz = position[o + 5], cx = position[o + 6], cy = position[o + 7], cz = position[o + 8];
    const ex = bx - ax, ey = by - ay, ez = bz - az, fx = cx - ax, fy = cy - ay, fz = cz - az;
    let x = ey * fz - ez * fy, y = ez * fx - ex * fz, z = ex * fy - ey * fx;
    if (smooth) for (let j = 0; j < 3; j++) { const s = ids[i + j] * 3; sums[s] += x; sums[s + 1] += y; sums[s + 2] += z; }
    const l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l;
    if (!smooth) for (let j = 0; j < 9; j += 3) { normal[o + j] = x; normal[o + j + 1] = y; normal[o + j + 2] = z; }
    let ux = turned ? 0 : 1, uz = turned ? 1 : 0, wx = uz, wy = 0, wz = ux;
    if (Math.abs(y) <= 0.999) { const m = Math.sqrt(x * x + z * z) || 1; ux = z / m; uz = -x / m; wx = y * uz; wy = z * ux - x * uz; wz = -y * ux; }
    for (let j = 0; j < 3; j++) { const q = o + j * 3; uv[t + j * 2] = position[q] * ux + position[q + 2] * uz; uv[t + j * 2 + 1] = position[q] * wx + position[q + 1] * wy + position[q + 2] * wz; }
  }
  if (!smooth) return;
  o = part.start * 3;
  for (let i = 0; i < count; i++, o += 3) {
    const s = ids[i] * 3, x = sums[s], y = sums[s + 1], z = sums[s + 2], l = Math.sqrt(x * x + y * y + z * z) || 1;
    normal[o] = x / l; normal[o + 1] = y / l; normal[o + 2] = z / l;
  }
}

// Pieces of one material that lie in every direction. Their grain runs along the longest side.
const GRAINED = new Set(['frame', 'dormerTrim', 'shutter']), low = [0, 0, 0], high = [0, 0, 0];
function alongSide(part) {
  const { start, n, position: p } = part; low.fill(Infinity); high.fill(-Infinity);
  for (let i = start * 3; i < n * 3; i++) { const k = i % 3; if (p[i] < low[k]) low[k] = p[i]; if (p[i] > high[k]) high[k] = p[i]; }
  const [x, y, z] = low.map((v, i) => high[i] - v); along(part, y >= x && y >= z ? [0, 1, 0] : x >= z ? [1, 0, 0] : [0, 0, 1]);
}
function along({ start, n, position: p, uv }, [dx, dy, dz]) {
  for (let i = start; i < n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; uv[i * 2] = dz ? x + y : y * dx - x * dy + z; uv[i * 2 + 1] = x * dx + y * dy + z * dz; }
}

const plan = ([x, y, z = 0]) => new THREE.Vector3(x, z, y), hinge = (from, to) => plan(from).cross(plan(to)).normalize();
const spot = new THREE.Vector3();
const CUBE = Int8Array.from(new THREE.BoxGeometry(1, 1, 1).toNonIndexed().attributes.position.array, Math.sign), corners = new Float32Array(CUBE.length);

// Draws the house in sections. A section is drawn again only when the inputs it was drawn from change.
export class Builder {
  constructor(materials, groups) { this.materials = materials; this.groups = groups; this.sections = new Map(); }
  // True while someone walks around. A section that asks is drawn again when the answer changes.
  get walk() { this.asked = true; return !!this.walking; }
  start() { for (const s of this.sections.values()) s.used = false; }
  // `inputs` must list everything `draw` depends on that can change. `right` slides the finished section sideways, in feet.
  section(name, inputs, draw, right = 0) {
    const key = JSON.stringify(inputs, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)), old = this.sections.get(name);
    if (old?.key === key && (old.walk ?? !!this.walking) === !!this.walking) {
      old.used = true; if (old.right !== right) { old.right = right; for (const m of old.meshes) { m.position.x = right; m.updateMatrix(); } }
      return;
    }
    this.parts = new Map(); this.found = []; this.slims = []; this.asked = false; draw(); if (old) this.remove(old);
    const meshes = [...this.parts].map(([k, part]) => {
      const [group, mat] = k.split('|'), m = new THREE.Mesh(part.geometry(), this.materials[mat]);
      m.position.x = right; m.updateMatrix(); m.matrixAutoUpdate = false; m.name = `${name}: ${mat}`; this.groups[group].add(m); return m;
    });
    const done = { key, meshes, right, used: true, walk: this.asked ? !!this.walking : null, found: this.found }, names = [...this.parts.keys()]; this.sections.set(name, done); this.parts = null;
    for (const { part, from, to } of this.slims) (meshes[names.indexOf(part)].userData.slim ??= []).push([from, to]);
    for (const f of done.found) { f.section = done; if (f.leaves) { f.box = new THREE.Box3(); for (const l of f.leaves) for (const s of l.spans) { s.mesh = meshes[names.indexOf(s.part)]; const p = s.mesh.geometry.attributes.position; for (let i = s.from; i < s.to; i++) f.box.expandByPoint(spot.fromBufferAttribute(p, i)); } } }
  }
  // Clears away sections that this version of the house doesn't have.
  end() { for (const [name, s] of this.sections) if (!s.used) { this.remove(s); this.sections.delete(name); } }
  remove({ meshes }) { for (const m of meshes) { m.removeFromParent(); m.geometry.dispose(); } }

  part(group, mat) { const k = group + '|' + mat; let p = this.parts.get(k); if (!p) this.parts.set(k, (p = new Part())); return p; }
  // Points and texture positions of the piece added last, to change in place.
  last(group, mat) { const { start, n, position, uv } = this.part(group, mat); return { count: n - start, position: position.subarray(start * 3, n * 3), uv: uv.subarray(start * 2, n * 2) }; }
  write(group, mat, ...piece) {
    const part = this.part(group, mat); write(part, ...piece); if (GRAINED.has(mat)) alongSide(part); if (!this.pose) return;
    const { start, n, position, normal } = part;
    for (let i = start * 3; i < n * 3; i += 3) { spot.fromArray(position, i).applyMatrix4(this.pose).toArray(position, i); spot.fromArray(normal, i).transformDirection(this.pose).toArray(normal, i); }
  }
  // Draws something turned around a hinge at the plan point `pin`, so that what points along `from` heads toward `to`. `move` shifts it first.
  // Pieces keep the texture they have before the turn. Turns can be used inside one another.
  swing(pin, from, to, degrees, draw, move) {
    if (!degrees && !move) return draw();
    const at = toWorld(pin[0], pin[1], pin[2] ?? 0), before = this.pose;
    const m = new THREE.Matrix4().makeTranslation(at).multiply(new THREE.Matrix4().makeRotationAxis(hinge(from, to), (degrees * Math.PI) / 180)).multiply(new THREE.Matrix4().makeTranslation(at.negate()));
    if (move) m.multiply(new THREE.Matrix4().makeTranslation(plan(move)));
    this.pose = before ? before.clone().multiply(m) : m; try { draw(); } finally { this.pose = before; }
  }
  // A door leaf, turned by `degrees` when `open`. While someone walks around, `leaves` is a list, and each leaf becomes a closed section of its own that `openDoor` can turn.
  hang(pin, from, to, degrees, open, draw) {
    if (!this.leaves) return this.swing(pin, from, to, open ? degrees : 0, draw);
    const name = `${this.door} ${this.leaves.length}`; this.section(name, [pin, from, to, this.doorway], draw);
    this.leaves.push({ meshes: this.sections.get(name).meshes, pin: toWorld(pin[0], pin[1], 0), axis: hinge(from, to), turn: (degrees * Math.PI) / 180 });
  }
  // Reports a size to `measure.mjs`, which replaces this. The page itself ignores it.
  note() {}
  // Notes something that a person walking around can use, like a seat or a sink.
  use(item) { this.found.push(item); }
  // Draws something, and lists the corners it added to each part.
  spans(draw) {
    const before = new Map([...this.parts].map(([k, p]) => [k, p.n])); draw();
    return [...this.parts].filter(([k, p]) => p.n > (before.get(k) ?? 0)).map(([k, p]) => ({ part: k, from: before.get(k) ?? 0, to: p.n }));
  }
  // Draws a chair, couch or table, which someone walking around can brush past. `solid.js` gives it a smaller hit box.
  slim(draw) { if (this.slimming) return draw(); let made; this.slimming = true; this.slims.push(...this.spans(() => { made = draw(); })); this.slimming = false; return made; }
  // Doors that open together, or whatever else `unit` needs moved while it is used.
  pair(draw, unit = { kind: 'open' }) {
    if (!this.walk || this.unit) return draw();
    this.unit = { ...unit, leaves: [], start: false }; draw(); this.found.push(this.unit); this.unit = null;
  }
  // A cabinet or appliance door that turns like `swing`, or a drawer that slides by `move`. While someone walks around it is drawn closed, and remembers which triangles it owns so they can be moved. `tuck` is how far the hinges pull an open door back in.
  leaf({ pin = [0, 0, 0], from = [1, 0, 0], to, degrees = 0, move, tuck, side }, open, draw) {
    if (!this.walk) return open ? this.swing(pin, from, to ?? [0, 1, 0], degrees, draw, move) : draw();
    this.pair(() => {
      const spans = this.spans(draw);
      this.unit.leaves.push({ spans, pin: toWorld(pin[0], pin[1], pin[2] ?? 0), axis: hinge(from, to ?? [0, 1, 0]), turn: (degrees * Math.PI) / 180, move: move && plan(move), tuck: tuck && plan(tuck), side }); this.unit.out = move ?? to; this.unit.start ||= open;
    });
  }
  // Draws something moved by [x, y, z] feet, like an open drawer.
  slide(move, draw) { this.swing([0, 0, 0], [1, 0, 0], [0, 1, 0], 0, draw, move); }
  add(group, mat, geo, smooth = false) { this.write(group, mat, geo.attributes.position.array, geo.index?.array, smooth, mat === 'wood'); } // floor boards run front to back
  box(group, mat, x1, x2, y1, y2, z1, z2) {
    if (x2 - x1 < 1e-4 || y2 - y1 < 1e-4 || z2 - z1 < 1e-4) return;
    for (let i = 0; i < corners.length; i += 3) { corners[i] = (CUBE[i] < 0 ? x1 : x2) - CX; corners[i + 1] = CUBE[i + 1] < 0 ? z1 : z2; corners[i + 2] = (CUBE[i + 2] < 0 ? y1 : y2) - CY; }
    this.write(group, mat, corners, null, false, mat === 'wood');
  }
  cyl(group, mat, x, y, z1, z2, r1, r2 = r1, seg = 20) {
    const g = new THREE.CylinderGeometry(r2, r1, z2 - z1, seg);
    g.translate(x - CX, (z1 + z2) / 2, y - CY);
    this.add(group, mat, g);
  }
  // Rounded or turned shape, centered on a plan point.
  place(group, mat, geo, x, y, z, smooth = true) { this.add(group, mat, geo.translate(x - CX, z, y - CY), smooth); }
  // Moves the texture on the piece added last.
  shiftGrain(group, mat, u, v) { const { uv } = this.last(group, mat); for (let i = 0; i < uv.length; i += 2) { uv[i] += u; uv[i + 1] += v; } }
  // Turns the grain of the piece added last to run along [x, z] on the front.
  grainAlong(group, mat, [x, z]) { if (GRAINED.has(mat)) along(this.part(group, mat), [x, z, 0]); }
  // Solid stair tread with rounded edges. Its grain runs across the stairs and over the front edge. `n` picks the plank.
  tread(group, x1, x2, y1, y2, z, n) {
    this.place(group, 'tread', roundedBox(x2 - x1, 0.12, y2 - y1, 3, 0.045), (x1 + x2) / 2, (y1 + y2) / 2, z - 0.06);
    const { count, position: p, uv } = this.last(group, 'tread');
    for (let i = 0; i < count; i++) { uv[i * 2] = p[i * 3 + 2] + n * 2.3; uv[i * 2 + 1] = (n % 6) * 1.2 + 0.05 + p[i * 3] - (x1 - CX) + z - p[i * 3 + 1]; }
  }
  // Flat four-sided piece with its own texture corners.
  decal(group, mat, corners) {
    const list = [0, 1, 2, 0, 2, 3].map((i) => corners[i]);
    this.write(group, mat, Float32Array.from(list.flatMap(({ p: [x, y, z] }) => [x - CX, z, y - CY])), null, false); this.last(group, mat).uv.set(list.flatMap((c) => c.uv));
  }
  tris(group, mat, pts) { this.write(group, mat, Float32Array.from(pts.flatMap(([x, y, z]) => [x - CX, z, y - CY])), null, false, mat === 'wood'); }
  poly(group, mat, pts) { for (let i = 1; i < pts.length - 1; i++) this.tris(group, mat, [pts[0], pts[i], pts[i + 1]]); }
  beam(group, mat, p, q, w, h = w) {
    const a = toWorld(...p), b = toWorld(...q), d = b.clone().sub(a);
    const g = new THREE.BoxGeometry(w, h, d.length());
    g.lookAt(d.clone().normalize());
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    this.add(group, mat, g);
  }
  // A front-facing wall, [x1, x2, z1, z2], with openings cut out, given depth from y1 to y2.
  panel(group, mat, [x1, x2, z1, z2], holes, y1, y2) {
    const ring = (T, [a, b, s, t]) => new T([[a, s], [b, s], [b, t], [a, t]].map(([x, z]) => new THREE.Vector2(x - CX, z))), shape = ring(THREE.Shape, [x1, x2, z1, z2]);
    shape.holes = holes.map((o) => ring(THREE.Path, o)); this.add(group, mat, new THREE.ExtrudeGeometry(shape, { depth: y2 - y1, bevelEnabled: false }).translate(0, 0, y1 - CY));
  }
  // A front-facing outline of [x, z] points, given depth from y1 to y2.
  prism(group, mat, pts, y1, y2) {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x - CX, z))), { depth: y2 - y1, bevelEnabled: false });
    g.translate(0, 0, y1 - CY); this.add(group, mat, g);
  }
}
