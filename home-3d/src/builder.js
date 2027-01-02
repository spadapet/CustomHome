import * as THREE from 'three';

export const CX = 28, CY = 26;
export const toWorld = (x, y, z) => new THREE.Vector3(x - CX, z, y - CY);

// Round shapes get only as many sides as anyone can see: enough to stay within half a millimeter of a true curve, up to `most`.
export const sides = (r, most = 28) => Math.min(most, Math.max(6, Math.ceil(Math.PI / Math.acos(1 - Math.min(1, 0.0015 / r)))));
// Shape turned around its middle, from [radius, height] points. A radius of 0.001 closes it to a point.
export const lathed = (points, most) => new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r <= 0.001 ? 0 : r, h)), sides(Math.max(...points.map(([r]) => r)), most));
export const sphere = (r, most = 14) => { const n = sides(r, most); return new THREE.SphereGeometry(r, n, Math.ceil(n * 0.68)); };

const rows = [0, 0, 0];
// Eight corners of three points each, one on every face they touch, joined by a single sloped strip along each edge.
const BEVELED = (() => {
  const sign = [], normal = [], index = [], point = (s, a) => ((s[0] > 0) * 4 + (s[1] > 0) * 2 + (s[2] > 0)) * 3 + a, both = [-1, 1];
  for (const x of both) for (const y of both) for (const z of both) for (let a = 0; a < 3; a++) { sign.push(x, y, z); normal.push(...[x, y, z].map((v, k) => (k === a ? v : 0))); }
  const face = (...p) => { const [a, b, c] = p.map((i) => new THREE.Vector3(...[0, 1, 2].map((k) => sign[i * 3 + k] + normal[i * 3 + k]))), out = b.clone().sub(a).cross(c.clone().sub(a)).dot(a.add(b).add(c)) > 0; for (let i = 2; i < p.length; i++) index.push(p[0], ...(out ? [p[i - 1], p[i]] : [p[i], p[i - 1]])); };
  for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3, c = (a + 2) % 3, at = (sa, sb, sc) => { const s = []; s[a] = sa; s[b] = sb; s[c] = sc; return s; };
    for (const s of both) { face(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => point(at(s, p, q), a))); for (const e of both) face(point(at(s, e, -1), a), point(at(s, e, 1), a), point(at(s, e, 1), b), point(at(s, e, -1), b)); }
  }
  for (const x of both) for (const y of both) for (const z of both) face(...[0, 1, 2].map((a) => point([x, y, z], a)));
  return { sign, normal, index: new THREE.BufferAttribute(Uint16Array.from(index), 1) };
})();
const TEMPLATES = [BEVELED];
// Box with rounded edges, like three's RoundedBoxGeometry but only points and faces. The builder works out the rest.
// `segments` is the most it may use for the rounding. Small edges use fewer, and the smallest are a slope that is shaded to look round.
export function roundedBox(w, h, d, segments, r) {
  const small = Math.min(w, h, d); segments = Math.min(segments, r <= 0.05 ? 0 : r <= 0.07 ? 1 : r <= 0.16 ? 2 : 3); if (!segments) r = Math.min(r, small * 0.293);
  const n = segments * 2 + 1, t = TEMPLATES[segments] ??= (() => {
    const g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position.array, normal = new Float64Array(p.length), v = new THREE.Vector3(), step = 0.5 / n;
    for (let i = 0; i < p.length; i += 3) { v.fromArray(p, i); v.set(...v.toArray(rows).map((c) => c - Math.sign(c) * step)).normalize().toArray(normal, i); }
    return { sign: Int8Array.from(p, Math.sign), normal, index: g.index };
  })();
  r = Math.min(small / 2, r);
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

// One shape from several parts, with the color and roughness of each at its points.
function blended(list) {
  const n = list.reduce((sum, { part }) => sum + part.n, 0), g = new THREE.BufferGeometry(), color = new Uint16Array(n * 4), finish = list[0].blend.finish && new Uint16Array(n * 2);
  for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * w); for (const { part, from } of list) a.set(part[k].subarray(0, part.n * w), from * w); g.setAttribute(k, new THREE.BufferAttribute(a, w)); }
  for (const { part, from, blend } of list) for (let i = from; i < from + part.n; i++) { color.set(blend.tone, i * 4); finish?.set(blend.finish, i * 2); }
  if (finish) g.setAttribute('finish', new THREE.BufferAttribute(finish, 2, true));
  return g.setAttribute('color', new THREE.BufferAttribute(color, 4, true));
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
// `turned` runs the texture front to back on level faces. Triangles that close up to nothing, as at the tip of a turned shape, are left out.
function write(part, p, index, smooth, turned) {
  let count = index ? index.length : p.length / 3;
  if (smooth) {
    sums.fill(0, 0, weld(p, index, count) * 3); let kept = 0;
    for (let i = 0; i < count; i += 3) { const a = ids[i], b = ids[i + 1], c = ids[i + 2]; if (a !== b && b !== c && a !== c) { ids[kept++] = a; ids[kept++] = b; ids[kept++] = c; } }
    count = kept;
  }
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
const BOARDS = new Set(['wood', 'vinyl']), GRAINED = new Set(['frame', 'frameIn', 'dormerTrim', 'shutter']), low = [0, 0, 0], high = [0, 0, 0];
function alongSide(part) {
  const { start, n, position: p } = part; low.fill(Infinity); high.fill(-Infinity);
  for (let i = start * 3; i < n * 3; i++) { const k = i % 3; if (p[i] < low[k]) low[k] = p[i]; if (p[i] > high[k]) high[k] = p[i]; }
  const [x, y, z] = low.map((v, i) => high[i] - v); along(part, y >= x && y >= z ? [0, 1, 0] : x >= z ? [1, 0, 0] : [0, 0, 1]);
}
function along({ start, n, position: p, uv }, [dx, dy, dz]) {
  for (let i = start; i < n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; uv[i * 2] = dz ? x + y : y * dx - x * dy + z; uv[i * 2 + 1] = x * dx + y * dy + z * dz; }
}

const plan = ([x, y, z = 0]) => new THREE.Vector3(x, z, y), hinge = (from, to) => plan(from).cross(plan(to)).normalize();
const spot = new THREE.Vector3(), AWAY = 20; // deleted furniture shrinks to a point at this height, over everything a walker can bump into
// Where a piece of furniture goes when it is moved from its usual spot: `e` as described at `arrange` below.
export function placed({ box }, e) {
  const mid = box.getCenter(new THREE.Vector3()), m = new THREE.Matrix4(); if (!e || e.gone) return m;
  return m.makeRotationY((-e.turn * Math.PI) / 180).setPosition(mid.x + e.x, e.z, mid.z + e.y).multiply(new THREE.Matrix4().makeTranslation(-mid.x, 0, -mid.z));
}
// Moves a seat or bed that someone can use along with its furniture.
function follow(f, m) {
  f.home ??= { at: f.at, z: f.z, floor: f.floor, face: f.face, ways: f.ways, box: f.box, leaves: f.leaves?.map(({ pin, axis, tuck }) => ({ pin, axis, tuck })) };
  const h = f.home, up = m.elements[13], at = ([x, y]) => { const v = toWorld(x, y, 0).applyMatrix4(m); return [v.x + CX, v.z + CY]; }, turned = (v) => v?.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(m)), way = ([x, y]) => { const v = turned(plan([x, y])); return [v.x, v.z]; };
  f.at = h.at && at(h.at); f.z = h.z + up; f.floor = h.floor + up; f.face = h.face && way(h.face); f.ways = h.ways?.map((w) => ({ ...w, at: at(w.at), out: way(w.out), to: at(w.to) })); f.box = h.box?.clone().applyMatrix4(m);
  f.leaves?.forEach((l, i) => { l.pin = h.leaves[i].pin.clone().applyMatrix4(m); l.axis = turned(h.leaves[i].axis); l.tuck = turned(h.leaves[i].tuck); for (const s of l.spans) delete s.position, delete s.normal; });
}
const CUBE = Int8Array.from(new THREE.BoxGeometry(1, 1, 1).toNonIndexed().attributes.position.array, Math.sign), corners = new Float32Array(CUBE.length);

// Helpers of `pieces.js` that draw a whole piece of loose furniture.
const LOOSE = ['bed', 'nightstand', 'bench', 'desk', 'standingDesk', 'chair', 'deskChair', 'armchair', 'sofa', 'mediaConsole', 'bookcase'];

// Draws the house in sections. A section is drawn again only when the inputs it was drawn from change.
export class Builder {
  constructor(materials, groups) { this.materials = materials; this.groups = groups; this.sections = new Map(); this.edits = new Map(); this.live = new Set(); this.later = []; this.fresh = []; }
  // True while someone walks around. A section that asks is drawn again when the answer changes.
  get walk() { this.asked = true; return !!this.walking; }
  // True while the cabinets of the section being drawn can be opened: during a walk, and in a section that `wake` was called for.
  get opens() { this.askedOpen = true; return !!this.walking || this.live.has(this.drawing); }
  // Draws a section with cabinets again so that they can be opened. Returns whether it had to.
  wake(name) { const s = this.sections.get(name); if (!s?.cabinets || s.opens !== false) return false; this.live.add(name); this.section(name, s.inputs, s.draw, s.right); return true; }
  // With `first`, sections whose names don't match it are left for `more`, unless they are drawn already. Their meshes wait in `fresh`, hidden, until `main.js` has the graphics card ready for them.
  start(first = null) { for (const s of this.sections.values()) s.used = false; this.first = first; this.later = []; }
  // Draws what was left, for about `ms` milliseconds. Returns how many sections are still to come.
  more(ms) { const end = performance.now() + ms; this.first = null; this.filling = true; while (this.later.length && performance.now() < end) this.section(...this.later.shift()); this.filling = false; return this.later.length; }
  // `inputs` must list everything `draw` depends on that can change. `right` slides the finished section sideways, in feet.
  section(name, inputs, draw, right = 0) {
    if (this.first && !this.first.test(name) && !this.sections.has(name)) { this.later.push([name, inputs, draw, right]); return; }
    const key = JSON.stringify(inputs, (k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)), old = this.sections.get(name), opens = !!this.walking || this.live.has(name);
    if (old?.key === key && (old.walk ?? !!this.walking) === !!this.walking && (old.opens ?? opens) === opens) {
      old.used = true; old.draw = draw; old.inputs = inputs; if (old.right !== right) { old.right = right; for (const m of old.meshes) { m.position.x = right; m.updateMatrix(); } }
      return;
    }
    this.parts = new Map(); this.found = []; this.named = []; this.slims = []; this.items = []; this.lights = []; this.asked = this.askedOpen = this.cabinets = false; this.drawing = name; draw(); if (old) this.remove(old);
    // Parts of one kind in a group share a mesh, and `at` tells which one and where in it. Garage doors reshape their meshes as they roll, so theirs stay apart.
    const kinds = new Map(), at = new Map(), meshes = [];
    for (const [k, part] of this.parts) {
      const [group, mat] = k.split('|'), blend = name.startsWith('garage door') ? null : this.materials.blend?.[mat], kind = blend?.tone ? `${group}|${blend.kind}` : k, list = kinds.get(kind) ?? []; kinds.set(kind, list);
      list.push({ k, part, group, mat, blend, from: list.reduce((n, e) => n + e.part.n, 0) });
    }
    for (const list of kinds.values()) {
      const [{ part, group, mat, blend }] = list, one = list.length === 1, m = new THREE.Mesh(one ? part.geometry() : blended(list), one ? this.materials[mat] : blend.mat);
      m.position.x = right; m.updateMatrix(); m.matrixAutoUpdate = false; m.name = `${name}: ${one ? mat : blend.kind}`; m.renderOrder = m.material.userData.order ?? 0; this.groups[group].add(m); meshes.push(m); if (this.filling) { m.visible = false; this.fresh.push(m); } for (const e of list) at.set(e.k, [m, e.from]);
    }
    const done = { key, meshes, right, used: true, walk: this.asked ? !!this.walking : null, opens: this.askedOpen ? opens : null, cabinets: this.cabinets, inputs, draw, found: this.found, named: this.named, items: this.items, lights: this.lights }; this.sections.set(name, done); this.parts = null;
    for (const { part, from, to } of this.slims) { const [m, n] = at.get(part); (m.userData.slim ??= []).push([from + n, to + n]); }
    for (const m of meshes) m.userData.slim?.sort((a, b) => a[0] - b[0]);
    for (const f of done.found) { f.section = done; if (f.leaves) { f.box = new THREE.Box3(); for (const l of f.leaves) for (const s of l.spans) { const [m, n] = at.get(s.part); s.mesh = m; s.from += n; s.to += n; const p = s.mesh.geometry.attributes.position; for (let i = s.from; i < s.to; i++) f.box.expandByPoint(spot.fromBufferAttribute(p, i)); } } }
    for (const it of done.items) {
      it.section = done; it.id = `${name}/${it.kind}${done.items.filter((o) => o.kind === it.kind).indexOf(it) + 1}`; it.floor = +(it.spans[0]?.part.match(/^[a-z]+(\d)/)?.[1] ?? 1); it.box = new THREE.Box3();
      for (const s of it.spans) { const [m, n] = at.get(s.part); s.mesh = m; s.from += n; s.to += n; const p = m.geometry.attributes.position; for (let i = s.from; i < s.to; i++) it.box.expandByPoint(spot.fromBufferAttribute(p, i)); }
      this.shift(it);
    }
  }
  // Draws a piece of furniture that `arrange.js` can move. Its name is its section, kind and number, so it is found again after the section is redrawn. Anything drawn inside belongs to it.
  item(kind, draw) {
    if (!this.parts || this.within) return draw(); let made; const uses = this.found.length, lights = this.lights.length;
    this.within = true; let spans; try { spans = this.spans(() => { made = draw(); }); } finally { this.within = false; }
    this.items.push({ kind, spans, uses: this.found.slice(uses), lights: this.lights.slice(lights) }); return made;
  }
  // Moves furniture. `edits` has the pieces that aren't in their usual spot, by name: feet right, back and up from it, degrees turned, or `gone`.
  arrange(edits) { this.edits = edits; for (const s of this.sections.values()) for (const it of s.items) this.shift(it); }
  shift(it) {
    const e = this.edits.get(it.id) ?? null, now = e && (e.gone ? 'gone' : [e.x, e.y, e.z, e.turn].join()); if (now === (it.now ?? null)) return; it.now = now; it.gone = !!e?.gone;
    const mid = it.box.getCenter(new THREE.Vector3()), m = placed(it, e);
    for (const s of it.spans) {
      const g = s.mesh.geometry, n = s.to - s.from;
      for (const k of ['position', 'normal']) {
        const a = g.attributes[k], size = a.itemSize; s[k] ??= a.array.slice(s.from * size, s.to * size); a.array.set(s[k], s.from * size);
        if (e?.gone) { if (k === 'position') for (let i = s.from; i < s.to; i++) a.setXYZ(i, mid.x, AWAY, mid.z); } else if (e) for (let i = s.from; i < s.to; i++) { spot.fromBufferAttribute(a, i); if (k === 'normal') spot.transformDirection(m); else spot.applyMatrix4(m); a.setXYZ(i, spot.x, spot.y, spot.z); }
        a.addUpdateRange(s.from * size, n * size); a.needsUpdate = true;
      }
      g.boundingSphere = g.boundingBox = null; g.userData.roomy = false; s.mesh.userData.moved = (s.mesh.userData.moved ?? 0) + 1;
    }
    for (const f of it.uses) follow(f, m);
  }
  // Every piece of furniture that can move.
  get furniture() { return [...this.sections.values()].flatMap((s) => s.items); }
  // What a person walking around can use, without what was deleted.
  get uses() { const gone = new Set(this.furniture.filter((it) => it.gone).flatMap((it) => it.uses)); return [...this.sections.values()].flatMap((s) => s.found).filter((f) => !gone.has(f)); }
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
    const name = `${this.door} ${this.leaves.length}`; this.section(name, [pin, from, to, this.doorway, this.grids], draw);
    this.leaves.push({ meshes: this.sections.get(name).meshes, pin: toWorld(pin[0], pin[1], 0), axis: hinge(from, to), turn: (degrees * Math.PI) / 180 });
  }
  // A door leaf that slides by `move` when `open`, in the same way.
  glide(move, open, draw) {
    if (!this.leaves) return open ? this.slide(move, draw) : draw();
    const name = `${this.door} ${this.leaves.length}`; this.section(name, [move, this.doorway], draw);
    this.leaves.push({ meshes: this.sections.get(name).meshes, move: plan(move) });
  }
  // Reports a size to `measure.mjs`, which replaces this. The page itself ignores it.
  note() {}
  // Hands `record.mjs` the drawing helpers of a floor, to list the furniture. The page itself uses them as they are.
  made(tools) {
    const all = { ...tools }; for (const k of LOOSE) all[k] = (...a) => this.item(k, () => tools[k](...a));
    return all;
  }
  // Notes something that a person walking around can use, like a seat or a sink.
  use(item) { this.found.push(item); }
  // Notes a lamp, one of those in `lighting.js`, at a plan point and height. A long one reaches `half` to each side, as plan feet right and forward.
  light(name, at, half, more) { this.lights.push({ name, at, half, ...more }); } // `more` is for the ones outside: which way is `out` from the wall, where a floodlight aims, and how `near` nothing shades it
  // Every lamp in the house, where it is now.
  get lamps() {
    return [...this.sections.values()].flatMap((s) => s.lights.flatMap(({ name, at: [x, y, z], half: [u, v] = [0, 0], ...more }) => {
      const it = s.items.find((i) => i.lights.some((l) => l.name === name && l.at[0] === x && l.at[1] === y && l.at[2] === z)); if (it?.gone) return [];
      const m = placed(it ?? { box: new THREE.Box3() }, it && this.edits.get(it.id)), p = toWorld(x, y, z).applyMatrix4(m), h = new THREE.Vector3(u, 0, v).transformDirection(m).multiplyScalar(Math.hypot(u, v));
      return [{ name, at: [p.x + CX + s.right, p.z + CY, p.y], half: [h.x, h.z], ...more }];
    }));
  }
  // Notes where an appliance from `products.js` stands, between two plan points and two heights.
  name(id, group, [x1, y1], [x2, y2], z1, z2) { this.named.push({ id, group, x: [x1, x2], y: [y1, y2], z: [z1, z2] }); }
  // Every appliance in the house, where it is now. `at` is the middle of its top.
  get appliances() {
    return [...this.sections.values()].flatMap((s) => s.named.map(({ id, group, x, y, z }) => {
      const box = new THREE.Box3().setFromPoints([0, 1].map((i) => toWorld(x[i] + s.right, y[i], z[i]))), at = box.getCenter(new THREE.Vector3()); at.y = box.max.y;
      return { id, floor: +(group.match(/\d/) ?? 1), box: box.expandByScalar(0.06), at };
    }));
  }
  // Draws something, and lists the corners it added to each part.
  spans(draw) {
    const before = new Map([...this.parts].map(([k, p]) => [k, p.n])); draw();
    return [...this.parts].filter(([k, p]) => p.n > (before.get(k) ?? 0)).map(([k, p]) => ({ part: k, from: before.get(k) ?? 0, to: p.n }));
  }
  // Draws a chair, couch or table, which someone walking around can brush past. `solid.js` gives it a smaller hit box.
  slim(draw) { if (this.slimming) return draw(); let made; this.slimming = true; this.slims.push(...this.spans(() => { made = draw(); })); this.slimming = false; return made; }
  // Doors that open together, or whatever else `unit` needs moved while it is used.
  pair(draw, unit = { kind: 'open' }) {
    if (!this.opens || this.unit) return draw();
    this.unit = { ...unit, leaves: [], start: false }; draw(); this.found.push(this.unit); this.unit = null;
  }
  // A cabinet or appliance door that turns like `swing`, or a drawer that slides by `move`. While it can be used it is drawn closed, and remembers which triangles it owns so they can be moved. `tuck` is how far the hinges pull an open door back in.
  leaf({ pin = [0, 0, 0], from = [1, 0, 0], to, degrees = 0, move, tuck, side, cabinet }, open, draw) {
    if (cabinet) this.cabinets = true; if (!this.opens) return open ? this.swing(pin, from, to ?? [0, 1, 0], degrees, draw, move) : draw();
    this.pair(() => {
      const spans = this.spans(draw);
      this.unit.leaves.push({ spans, pin: toWorld(pin[0], pin[1], pin[2] ?? 0), axis: hinge(from, to ?? [0, 1, 0]), turn: (degrees * Math.PI) / 180, move: move && plan(move), tuck: tuck && plan(tuck), side }); this.unit.out = move ?? to; this.unit.start ||= open; this.unit.cabinet ||= !!cabinet;
    });
  }
  // Draws something moved by [x, y, z] feet, like an open drawer.
  slide(move, draw) { this.swing([0, 0, 0], [1, 0, 0], [0, 1, 0], 0, draw, move); }
  add(group, mat, geo, smooth = false) { this.write(group, mat, geo.attributes.position.array, geo.index?.array, smooth, BOARDS.has(mat)); } // floor boards run front to back
  box(group, mat, x1, x2, y1, y2, z1, z2) {
    if (x2 - x1 < 1e-4 || y2 - y1 < 1e-4 || z2 - z1 < 1e-4) return;
    for (let i = 0; i < corners.length; i += 3) { corners[i] = (CUBE[i] < 0 ? x1 : x2) - CX; corners[i + 1] = CUBE[i + 1] < 0 ? z1 : z2; corners[i + 2] = (CUBE[i + 2] < 0 ? y1 : y2) - CY; }
    this.write(group, mat, corners, null, false, BOARDS.has(mat));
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
  tris(group, mat, pts) { this.write(group, mat, Float32Array.from(pts.flatMap(([x, y, z]) => [x - CX, z, y - CY])), null, false, BOARDS.has(mat)); }
  poly(group, mat, pts) { for (let i = 1; i < pts.length - 1; i++) this.tris(group, mat, [pts[0], pts[i], pts[i + 1]]); }
  beam(group, mat, p, q, w, h = w) {
    const a = toWorld(...p), b = toWorld(...q), d = b.clone().sub(a);
    const g = new THREE.BoxGeometry(w, h, d.length());
    g.lookAt(d.clone().normalize());
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    this.add(group, mat, g);
  }
  // A thin wire or stem, `w` wide. It has three sides and no ends, half the triangles of a beam.
  wire(group, mat, p, q, w) {
    const a = toWorld(...p), b = toWorld(...q), d = b.clone().sub(a);
    this.add(group, mat, new THREE.CylinderGeometry(w * 0.6, w * 0.6, d.length(), 3, 1, true).rotateX(Math.PI / 2).lookAt(d.normalize()).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2));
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
