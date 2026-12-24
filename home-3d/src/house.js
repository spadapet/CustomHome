import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { buildPlan, FLOOR2, CEIL, PLATE2, GRADE, GARAGE_FLOOR, STUD, BRICK, STUCCO, DECK, PATIO, STEP, RECESS, CUBBY, HEARTH, TRUCK } from './plan.js';
import { kitchen } from './kitchen.js';

const CX = 28, CY = 26;
export const toWorld = (x, y, z) => new THREE.Vector3(x - CX, z, y - CY);

// UVs in feet, taken from each face's own plane, so textures line up across pieces. `turned` runs the texture front to back on level faces.
function worldUV(geo, smooth, turned) {
  if (smooth) { geo = mergeVertices(geo.deleteAttribute('uv').deleteAttribute('normal'), 1e-3); geo.computeVertexNormals(); }
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!smooth) g.computeVertexNormals();
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const v = [0, 1, 2].map(() => new THREE.Vector3()), n = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), e = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    v.forEach((q, j) => q.fromBufferAttribute(p, i + j));
    n.subVectors(v[1], v[0]).cross(e.subVectors(v[2], v[0])).normalize();
    if (Math.abs(n.y) > 0.999) { u.set(+!turned, 0, +!!turned); w.set(+!!turned, 0, +!turned); } else { u.set(n.z, 0, -n.x).normalize(); w.crossVectors(n, u); }
    v.forEach((q, j) => { uv[(i + j) * 2] = q.dot(u); uv[(i + j) * 2 + 1] = q.dot(w); });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

class Builder {
  constructor() { this.parts = new Map(); }
  add(group, mat, geo, smooth = false) {
    const k = group + '|' + mat;
    if (!this.parts.has(k)) this.parts.set(k, []);
    this.parts.get(k).push(worldUV(geo, smooth, mat === 'wood')); // floor boards run front to back
  }
  box(group, mat, x1, x2, y1, y2, z1, z2) {
    if (x2 - x1 < 1e-4 || y2 - y1 < 1e-4 || z2 - z1 < 1e-4) return;
    const g = new THREE.BoxGeometry(x2 - x1, z2 - z1, y2 - y1);
    g.translate((x1 + x2) / 2 - CX, (z1 + z2) / 2, (y1 + y2) / 2 - CY);
    this.add(group, mat, g);
  }
  cyl(group, mat, x, y, z1, z2, r1, r2 = r1, seg = 20) {
    const g = new THREE.CylinderGeometry(r2, r1, z2 - z1, seg);
    g.translate(x - CX, (z1 + z2) / 2, y - CY);
    this.add(group, mat, g);
  }
  // Rounded or turned shape, centered on a plan point.
  place(group, mat, geo, x, y, z, smooth = true) {
    const p = toWorld(x, y, z);
    this.add(group, mat, geo.translate(p.x, p.y, p.z), smooth);
  }
  // Moves the texture on the piece added last.
  shiftGrain(group, mat, u, v) {
    const uv = this.parts.get(group + '|' + mat).at(-1).attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + u, uv.getY(i) + v);
  }
  // Solid stair tread with rounded edges. Its grain runs across the stairs and over the front edge. `n` picks the plank.
  tread(group, x1, x2, y1, y2, z, n) {
    this.place(group, 'tread', new RoundedBoxGeometry(x2 - x1, 0.12, y2 - y1, 3, 0.045), (x1 + x2) / 2, (y1 + y2) / 2, z - 0.06);
    const { position: p, uv } = this.parts.get(group + '|tread').at(-1).attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) + n * 2.3, (n % 6) * 1.2 + 0.05 + p.getX(i) - (x1 - CX) + z - p.getY(i));
  }
  // Flat four-sided piece with its own texture corners.
  decal(group, mat, corners) {
    const list = [0, 1, 2, 0, 2, 3].map((i) => corners[i]), g = new THREE.BufferGeometry().setFromPoints(list.map((c) => toWorld(...c.p)));
    g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(list.flatMap((c) => c.uv), 2));
    const k = group + '|' + mat;
    if (!this.parts.has(k)) this.parts.set(k, []);
    this.parts.get(k).push(g);
  }
  tris(group, mat, pts) {
    const g = new THREE.BufferGeometry().setFromPoints(pts.map((p) => toWorld(...p)));
    this.add(group, mat, g);
  }
  poly(group, mat, pts) { for (let i = 1; i < pts.length - 1; i++) this.tris(group, mat, [pts[0], pts[i], pts[i + 1]]); }
  beam(group, mat, p, q, w, h = w) {
    const a = toWorld(...p), b = toWorld(...q), d = b.clone().sub(a);
    const g = new THREE.BoxGeometry(w, h, d.length());
    g.lookAt(d.clone().normalize());
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    this.add(group, mat, g);
  }
  // A front-facing outline of [x, z] points, given depth from y1 to y2.
  prism(group, mat, pts, y1, y2) {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x - CX, z))), { depth: y2 - y1, bevelEnabled: false });
    g.translate(0, 0, y1 - CY); this.add(group, mat, g);
  }
  finish(materials, groups) {
    for (const [k, list] of this.parts) {
      const [group, mat] = k.split('|');
      list.forEach((g) => Object.keys(g.attributes).forEach((a) => !['position', 'normal', 'uv'].includes(a) && g.deleteAttribute(a)));
      const m = new THREE.Mesh(mergeGeometries(list), materials[mat]);
      list.forEach((g) => g.dispose());
      groups[group].add(m);
    }
  }
}

// Points along a shallow arch that springs at height `zs` and peaks at `zc`.
function arc(x1, x2, zs, zc, n = 28) {
  const m = (x1 + x2) / 2, half = (x2 - x1) / 2, rise = zc - zs, r = (half * half + rise * rise) / (2 * rise);
  return Array.from({ length: n + 1 }, (_, i) => { const d = -half + (2 * half * i) / n; return [m + d, zc - r + Math.sqrt(r * r - d * d)]; });
}

// A straight wall with openings cut out. `axis` is the direction the wall runs.
function wall(B, group, mat, axis, c1, c2, a, b, z1, z2, ops = []) {
  const put = (p, q, s, t) => (axis === 'x' ? B.box(group, mat, p, q, c1, c2, s, t) : B.box(group, mat, c1, c2, p, q, s, t));
  let at = a;
  for (const o of ops.filter((o) => o.h > z1 && o.s < z2 && o.b > a && o.a < b).sort((m, n) => m.a - n.a)) {
    put(at, o.a, z1, z2);
    put(o.a, o.b, z1, Math.max(z1, o.s));
    put(o.a, o.b, Math.min(z2, o.h), z2);
    at = o.b;
  }
  put(at, b, z1, z2);
}

const SILL = 5 / 12; // from the inside wall face to the window frame
const PICTURE = [0, 0.28, 0.71, 1], PICTURE_BAR = 6.4; // how the big front windows are divided

// White inside trim around an opening: flat boards at the sides, and a header with a thin bead below and a projecting cap.
// `put` takes a span along the wall, a depth out from the wall face, and heights. `jamb` is how deep to line the opening.
function casing(put, { a, b, s, h }, jamb, floor, { sill = false, posts = [], rails = [] } = {}) {
  const w = 3.5 / 12, t = 0.02, p = a - w, q = b + w, d = 1 / 16, foot = sill ? Math.max(floor, s - w) : s;
  const top = h + Math.min(5.5 / 12, floor + CEIL - h - 1 / 12);
  put(p, a, 0, d, foot, h); put(b, q, 0, d, foot, h);
  put(p - d / 2, q + d / 2, 0, 0.1, h, h + d); put(p, q, 0, d, h, top); put(p - d, q + d, 0, 2 * d, top, top + 1 / 12);
  if (jamb) { put(a, a + t, -jamb, 0, s, h); put(b - t, b, -jamb, 0, s, h); put(a, b, -jamb, 0, h - t, h); }
  if (!sill) return;
  put(a, b, 0, d, foot, s); put(a, b, -jamb, d, s, s + t);
  for (const x of posts) put(x - w / 2, x + w / 2, -jamb, d, s, h);
  for (const y of rails) put(a, b, -jamb, d, y - w / 2, y + w / 2);
}

// Plastered stud wall with an outside skin, plus its windows and doors.
function exterior(B, group, w, base, z1, z2) {
  const along = w.side === 'N' || w.side === 'S' ? 'y' : 'x';
  const out = w.side === 'N' || w.side === 'E' ? -1 : 1;
  const skin = w.skin ?? 'brick';
  const t = skin === 'brick' ? BRICK : STUCCO;
  const span = (p, q) => [Math.min(w.f + out * p, w.f + out * q), Math.max(w.f + out * p, w.f + out * q)];
  const put = (mat, a, b, p, q, s, h) => { const [c, d] = span(p, q); along === 'x' ? B.box(group, mat, a, b, c, d, s, h) : B.box(group, mat, c, d, a, b, s, h); };
  const ops = w.ops.map((o) => ({ ...o, s: o.s + base, h: o.h + base }));
  const under = ops.map((o) => (['window', 'picture'].includes(o.kind) ? o : { ...o, s: o.s - 0.03 })); // the floor covers the wall in a doorway
  const s0 = w.a - (w.e0 ?? t), s1 = w.b + (w.e1 ?? t);

  wall(B, group, 'plaster', along, ...span(-STUD, 0), w.a, w.b, base === 0 ? Math.max(z1, -0.9) : z1, z2, under);
  if (base === 0) {
    // Set back 0.03 from the brick, so inside corners need a little extra length to meet.
    wall(B, group, 'concrete', along, ...span(-STUD, t - 0.03), s0 - (w.e0 < 0 ? 0.05 : 0), s1 + (w.e1 < 0 ? 0.05 : 0), z1 - 0.1, -0.9, under);
    wall(B, group, skin, along, ...span(0, t), s0, s1, -0.9, z2, ops);
  } else wall(B, group, skin, along, ...span(0, t), s0, s1, z1, skin === 'brick' ? z2 : z2 - 0.01, ops);
  along === 'x' ? B.box('cap' + group[1], 'cap', w.a, w.b, ...span(-STUD, 0), z2, z2 + 0.03) : B.box('cap' + group[1], 'cap', ...span(-STUD, 0), w.a, w.b, z2, z2 + 0.03);

  for (const o of ops) {
    const { a, b, s, h } = o, f = 0.17, isWin = o.kind === 'window' || o.kind === 'picture', inner = isWin ? STUD - SILL : 0.22, plain = o.plain || along === 'x' && ['picture', 'entry', 'garage'].includes(o.kind);
    const lite = (p, q, r, u, back = 0) => {
      put('frame', p, p + f, back - inner, back + 0.02, r, u); put('frame', q - f, q, back - inner, back + 0.02, r, u);
      put('frame', p + f, q - f, back - inner, back + 0.02, u - f, u); put('frame', p + f, q - f, back - inner, back + 0.02, r, r + f);
      put('glass', p + f, q - f, back - 0.13, back - 0.08, r + f, u - f);
    };
    // Grid bars at the given fractions of a pane.
    const bars = (p, q, r, u, vs, hs, y = -0.08) => {
      for (const k of vs) put('frame', p + (q - p) * k - 0.03, p + (q - p) * k + 0.03, y, y + 0.03, r, u);
      for (const k of hs) put('frame', p, q, y, y + 0.03, r + (u - r) * k - 0.03, r + (u - r) * k + 0.03);
    };
    // Head and sill trim over the skin. Front openings are simply cased, as on the elevation.
    const tr = skin === 'brick' ? 0.05 : 0.06;
    if (plain) {
      if (o.kind !== 'entry') {
        const c = 0.2, mat = o.kind === 'garage' ? 'trim' : 'frame';
        const k = isWin ? 0.03 : 0, y = isWin ? 0 : t - 0.02; // window casings also line the opening
        put(mat, a - c, a + k, y, t + tr, s, h); put(mat, b - k, b + c, y, t + tr, s, h); put(mat, a - c, b + c, y, t + tr, h - k, h + c);
        if (isWin) put(mat, a - c, b + c, y, t + tr, s - c, s + k);
      }
    } else if (skin === 'brick') {
      put('stone', a - 0.3, b + 0.3, t - 0.02, t + tr, h - 0.02, h + 0.62);
      if (isWin) put('stone', a - 0.22, b + 0.22, 0, t + 0.12, s - 0.26, s + 0.02);
    }
    if (o.kind !== 'garage') {
      const posts = o.kind === 'picture' ? PICTURE.slice(1, 3) : isWin ? Array.from({ length: o.units - 1 }, (_, i) => (i + 1) / o.units) : [];
      casing((p, q, r, u, z, y) => put('casing', p, q, -STUD - u, -STUD - r, z, y), o, STUD - ({ entry: 0.36, slabDoor: 0.3 }[o.kind] ?? inner), base,
        { sill: isWin, posts: posts.map((k) => a + (b - a) * k), rails: o.kind === 'picture' ? [PICTURE_BAR + base] : [] });
    }
    if (!isWin) put('stone', a, b, -0.38, 0.04, s - 0.08, s + 0.02);
    if (o.kind === 'picture') {
      const x = PICTURE.map((k) => a + (b - a) * k), z = PICTURE_BAR + base;
      for (let i = 0; i < 3; i++) {
        lite(x[i], x[i + 1], s, z); lite(x[i], x[i + 1], z, h);
        bars(x[i] + f, x[i + 1] - f, s + f, z - f, i === 1 ? [1 / 3, 2 / 3] : [0.5], [0.2, 0.8]);
      }
    } else if (isWin) {
      const n = o.units, uw = (b - a) / n;
      for (let i = 0; i < n; i++) {
        lite(a + i * uw, a + (i + 1) * uw, s, h);
        if (plain) bars(a + i * uw + f, a + (i + 1) * uw - f, s + f, h - f, [0.5], [0.25, 0.5, 0.75]);
      }
    } else if (o.kind === 'glassDoor') {
      lite(a, b, s, h); put('frame', a + f, b - f, -0.2, 0, s, s + 0.7); put('metal', b - 0.42, b - 0.34, 0.02, 0.14, s + 3, s + 3.6);
    } else if (o.kind === 'entry') {
      const y = (p) => w.f + p, m = (a + b) / 2, c = 0.15, d = 6.67;
      const outer = arc(a, b, o.spring, o.crown), inner = arc(a + c, b - c, o.spring - 0.04, o.crown - c);
      B.prism(group, skin, [...outer, [b, h], [a, h]], y(0), y(t));
      B.prism(group, 'casing', [...outer, [b, h], [a, h]], y(-0.36), y(-0.01));
      B.prism(group, 'frame', [...outer, ...inner.toReversed()], y(-0.3), y(0.05));
      B.prism(group, 'glass', [...inner, [b - c, d + 0.18], [a + c, d + 0.18]], y(-0.18), y(-0.12));
      put('frame', a, a + c, -0.3, 0.05, s, o.spring); put('frame', b - c, b, -0.3, 0.05, s, o.spring); put('frame', a + c, b - c, -0.3, 0.02, d, d + 0.18);
      put('door', a, b, -0.36, -0.3, s, d + 0.1);
      for (const [p, q] of [[a + c, m - 0.015], [m + 0.015, b - c]]) {
        const l = p + 0.48, r = q - 0.48, z = s + 0.95;
        put('door', p, q, -0.3, -0.1, s, d);
        B.prism(group, 'frame', [...arc(l - 0.07, r + 0.07, 5.97, 6.3), [r + 0.07, z - 0.07], [l - 0.07, z - 0.07]], y(-0.1), y(-0.07));
        B.prism(group, 'glassSolid', [...arc(l, r, 5.92, 6.23), [r, z], [l, z]], y(-0.07), y(-0.05));
        bars(l, r, z, 6.0, [0.5], [0.25, 0.5, 0.75], -0.05);
      }
      for (const x of [m - 0.25, m + 0.17]) put('metal', x, x + 0.08, -0.1, 0.06, s + 2.8, s + 4.2);
    } else if (o.kind === 'slabDoor') {
      put('frame', a, a + 0.15, -0.3, 0.05, s, h); put('frame', b - 0.15, b, -0.3, 0.05, s, h); put('frame', a, b, -0.3, 0.05, h - 0.15, h);
      put('door', a + 0.15, b - 0.15, -0.22, -0.08, s, h - 0.15); put('metal', a + 0.35, a + 0.5, -0.08, 0.1, s + 3, s + 3.15);
    } else if (o.kind === 'garage') {
      put('trim', a, a + 0.12, -0.2, t, s, h); put('trim', b - 0.12, b, -0.2, t, s, h); put('trim', a, b, -0.2, t, h - 0.12, h);
      put('garage', a + 0.12, b - 0.12, -0.34, -0.12, s, h);
      const m = (a + b) / 2, r = h - 1.95, u = h - 0.45;
      for (const [p, q] of [[a + 0.35, m - 0.13], [m + 0.13, b - 0.35]]) {
        put('frame', p - 0.06, q + 0.06, -0.12, -0.08, r - 0.06, u + 0.06); put('glassSolid', p, q, -0.08, -0.06, r, u);
        bars(p, q, r, u, [0.25, 0.5, 0.75], [0.5], -0.06);
      }
    }
  }
}

function interior(B, group, [axis, c1, c2, a, b, ops = []], base) {
  const lifted = ops.map((o) => ({ ...o, s: o.s + base, h: o.h + base }));
  wall(B, group, 'plaster', axis, c1, c2, a, b, base, base + CEIL, lifted);
  const cap = 'cap' + group[1];
  axis === 'x' ? B.box(cap, 'cap', a, b, c1, c2, base + CEIL, base + CEIL + 0.03) : B.box(cap, 'cap', c1, c2, a, b, base + CEIL, base + CEIL + 0.03);
  for (const o of lifted) {
    for (const [face, dir, jamb] of [[c1, -1, 0], [c2, 1, c2 - c1]]) casing((p, q, r, u, z, y) => {
      const [d, e] = [face + dir * r, face + dir * u].sort((m, n) => m - n);
      axis === 'x' ? B.box(group, 'casing', p, q, d, e, z, y) : B.box(group, 'casing', d, e, p, q, z, y);
    }, o, jamb, base);
    if (o.kind !== 'door' && o.kind !== 'pair') continue;
    // Leaves are drawn open at 90 degrees, on the side they swing to.
    const leaf = (at, len) => {
      const c = o.swing > 0 ? c2 : c1, d = c + o.swing * len, [p, q] = [Math.min(c, d), Math.max(c, d)], t0 = at - 0.06, t1 = at + 0.06;
      const mat = o.glass ? 'glass' : 'leaf';
      const put = (m, r, u, z1, z2, e = 0) => (axis === 'x' ? B.box(group, m, t0 + e, t1 - e, r + e, u - e, z1, z2) : B.box(group, m, r + e, u - e, t0 + e, t1 - e, z1, z2));
      put(mat, p, q, o.s + 0.03, o.h - 0.05, o.glass ? 0.04 : 0);
      if (o.glass) { put('leaf', p, p + 0.25, o.s, o.h); put('leaf', q - 0.25, q, o.s, o.h); put('leaf', p, q, o.s, o.s + 0.6); put('leaf', p, q, o.h - 0.3, o.h); }
    };
    if (o.kind === 'door') leaf(o.hinge === 'a' ? o.a + 0.07 : o.b - 0.07, o.b - o.a - 0.1);
    else { leaf(o.a + 0.07, (o.b - o.a) / 2 - 0.05); leaf(o.b - 0.07, (o.b - o.a) / 2 - 0.05); }
  }
}

const HEEL = 0.27;
const clip = (poly, f) => {
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], a = f(p), b = f(q);
    if (a >= 0) out.push(p);
    if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
};

// Hip roof made of planes rising from the listed eaves. Unlisted sides butt against a wall. `height` gives the rise
// at a distance in from the eave, and the slope changes at `knee`. Overlapping hips with the same profile and plate
// height form correct hips and valleys.
function planeRoof(B, group, mat, r, sides, top, height, knee, ov, front = ov) {
  const X1 = r[0] - (sides.includes('N') ? ov : 0), X2 = r[1] + (sides.includes('S') ? ov : 0);
  const Y1 = r[2] - (sides.includes('E') ? ov : 0), Y2 = r[3] + (sides.includes('W') ? front : 0);
  const D = { N: ([x]) => x - X1, S: ([x]) => X2 - x, E: ([, y]) => y - Y1, W: ([, y]) => Y2 - y };
  for (const s of sides) {
    let face = [[X1, Y1], [X1, Y2], [X2, Y2], [X2, Y1]];
    for (const o of sides) if (o !== s) face = clip(face, (p) => D[o](p) - D[s](p) + 1e-6);
    for (const part of [(p) => knee - D[s](p), (p) => D[s](p) - knee]) {
      const poly = clip(face, part);
      if (poly.length > 2) B.poly(group, mat, poly.map((p) => [...p, top + HEEL + height(D[s](p))]));
    }
  }
  B.box(group, 'trim', X1, X2, Y1, Y2, top - 0.3, top - 0.24);
  const zs = [top - 0.32, top + HEEL + 0.02], t = 0.1;
  if (sides.includes('N')) B.box(group, 'trim', X1 - t, X1, Y1, Y2, ...zs);
  if (sides.includes('S')) B.box(group, 'trim', X2, X2 + t, Y1, Y2, ...zs);
  if (sides.includes('E')) B.box(group, 'trim', X1 - (sides.includes('N') ? t : 0), X2 + (sides.includes('S') ? t : 0), Y1 - t, Y1, ...zs);
  if (sides.includes('W')) B.box(group, 'trim', X1 - (sides.includes('N') ? t : 0), X2 + (sides.includes('S') ? t : 0), Y2, Y2 + t, ...zs);
}

// Gable over a front bay, with short eave returns at its feet.
function frontGable(B, group, [x1, x2], yFront, yBack, top, pitch, ov) {
  const m = (x1 + x2) / 2, half = (x2 - x1) / 2 + ov, H = half * pitch, z = top + HEEL, t = 0.374 * Math.hypot(1, pitch), s = t - 0.06, yf = yFront + 0.6;
  const a = [m - half, z], r = [m, z + H], b = [m + half, z];
  B.poly(group, 'shingle', [[a[0], yBack, a[1]], [a[0], yf, a[1]], [r[0], yf, r[1]], [r[0], yBack, r[1]]]);
  B.poly(group, 'shingle', [[r[0], yBack, r[1]], [r[0], yf, r[1]], [b[0], yf, b[1]], [b[0], yBack, b[1]]]);
  B.poly(group, 'trim', [[r[0], yBack, r[1] - s], [r[0], yf, r[1] - s], [a[0], yf, a[1] - s], [a[0], yBack, a[1] - s]]);
  B.poly(group, 'trim', [[b[0], yBack, b[1] - s], [b[0], yf, b[1] - s], [r[0], yf, r[1] - s], [r[0], yBack, r[1] - s]]);
  B.poly(group, 'trim', [[a[0], yf, a[1] - t], [r[0], yf, r[1] - t], [r[0], yf, r[1]], [a[0], yf, a[1]]]);
  B.poly(group, 'trim', [[r[0], yf, r[1] - t], [b[0], yf, b[1] - t], [b[0], yf, b[1]], [r[0], yf, r[1]]]);
  const w = yFront + STUCCO, e = 0.2;
  B.tris(group, 'stucco', [[a[0] + e, w, z - 0.3], [b[0] - e, w, z - 0.3], [m, w, z + H - e * pitch - 0.3]]);
  const back = yFront - 0.7;
  for (const [p, q] of [[a[0], x1 - STUCCO], [x2 + STUCCO, b[0]]]) B.box(group, 'trim', p, q, back, yf + 0.03, top - 0.4, z + 0.01);
}

// Vertical boards on a dormer, stopping at the window casing and following the gable up to its soffit.
function battens(B, [x1, x2], yFront, pitch, ov) {
  const m = (x1 + x2) / 2, W = (x2 - x1) / 2 + STUCCO, y = yFront + STUCCO, r = 0.1, d = 0.08, n = Math.round((W - r) / 1.3);
  const eave = PLATE2 + HEEL + (W - STUCCO + ov) * pitch - (0.374 * Math.hypot(1, pitch) - 0.06) + 0.03, top = (x) => eave - Math.abs(x - m) * pitch;
  const [c, s, h] = [2.92, FLOOR2 + 1.5, FLOOR2 + 8.2], [z1, z2] = [9.68, PLATE2 - 0.03]; // outside edges of the window casing, ends of the boards
  for (let i = -n; i <= n; i++) {
    const x = m + (i * (W - r)) / n, p = x - r, q = x + r, by = [y - 0.02, y + d];
    if (Math.abs(x - m) - r < c) { B.box('f2', 'batten', p, q, ...by, z1, s); B.box('f2', 'batten', p, q, ...by, h - 0.02, z2); }
    else B.box('f2', 'batten', p, q, ...by, z1, z2);
    B.prism('roof', 'batten', [[p, z2], [q, z2], [q, top(q)], ...(p < m && q > m ? [[m, top(m)]] : []), [p, top(p)]], ...by);
  }
  for (const [p, q] of [[x1 - STUCCO - d, x1 - STUCCO + 0.02], [x2 + STUCCO - 0.02, x2 + STUCCO + d]]) B.box('f2', 'batten', p, q, y - 0.2, y + d, z1, z2);
}

// Low single-slope roof from `back` down to `eave`, with square closed ends. `wall` is the wall face under the eave,
// and `ends` lists the [x, skin] of each end wall.
function shed(B, [x1, x2], back, wall, eave, pitch, ends) {
  const g = 'roofLow', z = CEIL + HEEL, zAt = (y) => z + Math.abs(eave - y) * pitch, k = 0.24, d = Math.sign(eave - back);
  const poly = (mat, pts) => B.poly(g, mat, d > 0 ? pts : pts.toReversed());
  poly('shingle', [[x1, back, zAt(back)], [x1, eave, z], [x2, eave, z], [x2, back, zAt(back)]]);
  poly('trim', [[x2, back, zAt(back) - k], [x2, eave, z - k], [x1, eave, z - k], [x1, back, zAt(back) - k]]);
  for (const x of [x1, x2]) poly('trim', [[x, back, zAt(back) - k], [x, eave, z - k], [x, eave, z], [x, back, zAt(back)]]);
  for (const [x, skin] of ends) {
    poly('trim', [[x, wall, CEIL - 0.04], [x, eave, CEIL - 0.04], [x, eave, z - 0.02], [x, wall, zAt(wall) - 0.02]]);
    if (!skin) continue;
    const end = [[x, back, CEIL - 0.05], [x, wall, CEIL - 0.05], [x, wall, zAt(wall) - 0.02], [x, back, zAt(back) - 0.02]];
    B.poly(g, skin, end); B.poly(g, skin, end.toReversed());
  }
  const box = (p, q, ...zs) => B.box(g, 'trim', x1, x2, Math.min(p, q), Math.max(p, q), ...zs);
  box(wall - d * 0.1, eave, CEIL - 0.04, CEIL - 0.015); box(eave - d * 0.1, eave + d * 0.02, CEIL - 0.04, z);
}

// Deck over the garage. A low curb hides the top of the skirt roof and carries the railing.
function deck(B) {
  const g = 'roofLow', { x: [x1, x2], y: [y1, y2], z, curb, rail } = DECK, top = z + rail, c = curb + 0.1;
  B.box(g, 'concreteLight', x1 - 0.02, x2, y1 - 0.4, y2 - 0.1, z - 0.22, z);
  B.box(g, 'brick', x2, x2 + BRICK, y1, y2, CEIL, curb); B.box(g, 'trim', x1, x2, y2 - 0.15, y2, CEIL, curb);
  B.box(g, 'trim', x1, x2 + BRICK + 0.05, y2 - 0.27, y2 + 0.08, curb, c); B.box(g, 'trim', x2 - 0.05, x2 + BRICK + 0.05, y1, y2 - 0.27, curb, c);
  const yr = y2 - 0.1, xr = x2 + BRICK / 2;
  const run = (axis, at, a, b, posts) => {
    const put = (p, q, r, z1, z2) => (axis === 'x' ? B.box(g, 'rail', p, q, at - r, at + r, z1, z2) : B.box(g, 'rail', at - r, at + r, p, q, z1, z2));
    put(a, b, 0.11, top - 0.12, top); put(a, b, 0.06, c + 0.2, c + 0.3);
    for (let i = 0; i <= posts; i++) { const p = a + ((b - a) * i) / posts; put(p - 0.15, p + 0.15, 0.15, c, top + 0.08); }
    const n = Math.round((b - a) / 0.38); for (let i = 1; i < n; i++) { const p = a + ((b - a) * i) / n; put(p - 0.03, p + 0.03, 0.03, c + 0.3, top - 0.12); }
  };
  run('x', yr, x1 + 0.15, xr, 4); run('y', xr, y1 + 0.15, yr, 2);
}

// Wall lantern on a front-facing surface at depth y.
function lantern(B, group, x, y, z) {
  const bx = (m, w, p, q, z1, z2) => B.box(group, m, x - w, x + w, y + p, y + q, z + z1, z + z2);
  bx('metal', 0.14, 0, 0.05, -0.3, 0.5); bx('metal', 0.04, 0.05, 0.32, 0.58, 0.64); bx('metal', 0.04, 0.0, 0.08, 0.4, 0.62);
  bx('lamp', 0.15, 0.12, 0.42, -0.42, 0.34);
  bx('metal', 0.21, 0.06, 0.48, -0.5, -0.42); bx('metal', 0.22, 0.05, 0.49, 0.34, 0.42); bx('metal', 0.13, 0.14, 0.4, 0.42, 0.52); bx('metal', 0.05, 0.22, 0.32, 0.52, 0.6);
  for (const s of [-1, 1]) for (const p of [0.09, 0.41]) B.box(group, 'metal', x + s * 0.17 - 0.025, x + s * 0.17 + 0.025, y + p, y + p + 0.05, z - 0.42, z + 0.34);
}

// Square porch column with a recessed center strip on every face.
const COLUMN = 0.385; // half the width
function column(B, x, y, top) {
  const c = COLUMN, e = 0.12;
  B.box('site', 'trim', x - c + 0.05, x + c - 0.05, y - c + 0.05, y + c - 0.05, -0.3, top);
  for (const [p, q] of [[x - c, x - e], [x + e, x + c]]) for (const [r, s] of [[y - c, y - e], [y + e, y + c]]) B.box('site', 'trim', p, q, r, s, -0.3, top);
  B.box('site', 'stone', x - 0.62, x + 0.62, y - 0.62, y + 0.62, -0.32, -0.02);
  B.box('site', 'trim', x - 0.52, x + 0.52, y - 0.52, y + 0.52, top - 0.3, top);
}

// Porch roof: a shed with an eyebrow arch over the entry.
function porch(B, pitch) {
  const top = CEIL, z = top + HEEL, yE = 57.8, yB = 52, [L, R] = [-0.15, 33.2], [a, b] = [11.95, 21.15];
  shed(B, [L, a], yB, yB, yE, pitch, [[0.02]]); shed(B, [b, R], yB, yB, yE, pitch, [[32.9]]);
  const outer = arc(a, b, z, 10.42), mid = arc(a, b, top, 9.93), under = arc(a, b, 8.5, 9.46), zAt = (y) => z + (yE - y) * pitch, meet = (h) => yE - (h - z) / pitch;
  for (let i = 0; i < outer.length - 1; i++) {
    const [[p, u], [q, v]] = [outer[i], outer[i + 1]], [[, c], [, d]] = [mid[i], mid[i + 1]];
    B.poly('roofLow', 'shingle', [[p, yB, zAt(yB)], [p, meet(u), u], [q, meet(v), v], [q, yB, zAt(yB)]]);
    B.poly('roofLow', 'shingle', [[p, meet(u), u], [p, yE, u], [q, yE, v], [q, meet(v), v]]);
    B.poly('roofLow', 'trim', [[q, yB, d], [q, yE, d], [p, yE, c], [p, yB, c]]);
  }
  B.prism('roofLow', 'trim', [...outer.map(([x, u]) => [x, u - 0.03]), ...mid.toReversed()], yE - 0.1, yE + 0.02);
  B.prism('roofLow', 'trim', [...mid, ...under.toReversed()], 55.4, 56.2);
  B.box('roofLow', 'trim', 1.0, a, 55.4, 56.2, 8.5, top); B.box('roofLow', 'trim', b, 31.9, 55.4, 56.2, 8.5, top);
  for (const x of [1.15, 31.05]) B.box('roofLow', 'trim', x, x + 0.7, yB, 55.5, 8.5, top - 0.02);
  for (const x of [1.5, 11.05, 22.05, 31.4]) {
    column(B, x, 55.8, 8.5);
    if (x > 5 && x < 28) lantern(B, 'site', x, 55.8 + COLUMN, 5.9);
  }
}

function stairs(B, o) {
  const rise = 7.25 / 12, run = 10 / 12, x0 = 4.91, w = o.stairs ? 4.5 : 4, land = 9 * rise;
  const up = [21.91, 21.91 + w], dn = [31.24 - w, 31.24], wide = ([a, b]) => [a - 0.04, b + 0.03], nose = 0.09; // treads overhang the sides slightly, and the risers by an inch
  for (let i = 0; i < 8; i++) {
    const x = 11.58 - (i + 1) * run, z = (i + 1) * rise;
    B.tread('f1', x - 0.02, x + run + nose, ...wide(up), z, i);
    B.box('f1', 'plaster', x, x + run, ...up, 0, z - 0.12); B.box('f1', 'riser', x + run, x + run + 0.01, ...up, z - rise, z - 0.12);
    const x2 = x0 + i * run, z2 = land + (i + 1) * rise;
    if (i < 7) { B.tread('f1', x2 - nose, x2 + run + 0.02, ...wide(dn), z2, i + 9); B.box('f1', 'riser', x2, x2 + 0.06, ...dn, z2 - rise - 0.02, z2 - 0.12); }
    B.tread('base', x - nose, x + run, ...dn, -z, i + 18);
    B.box('base', 'concrete', x, x + run, ...dn, -5, -z - 0.12);
  }
  B.beam('f1', 'plaster', [x0, (dn[0] + dn[1]) / 2, land - 0.35], [x0 + 7 * run, (dn[0] + dn[1]) / 2, land + 7 * rise - 0.35], dn[1] - dn[0], 0.15);
  B.box('f2', 'wood', x0 + 7 * run, 11.58, ...dn, FLOOR2 - 0.9, FLOOR2);
  B.box('f1', 'wood', 1.25, x0, 21.91, 31.24, land - 0.12, land);
  B.tread('f1', x0 - 0.3, x0 + nose, ...wide(up), land + 0.004, 8); B.tread('f1', x0 + 7 * run - nose, x0 + 7 * run + 0.3, ...wide(dn), FLOOR2 + 0.004, 17); // edges of the landing and the upstairs floor
  B.box('f1', 'plaster', 1.25, x0, 21.91, 31.24, land - 0.9, land - 0.12); B.box('f1', 'riser', x0, x0 + 0.01, ...up, land - rise, land - 0.12);
  B.box('f1', 'plaster', 1.25, x0, 21.91, 22.3, 0, land - 0.9); B.box('f1', 'plaster', 0.9, 1.25, 21.91, 22.3, 0, land); // wall under the landing, behind the piano
  B.box('base', 'concrete', 0.92, 11.58, 21.91, 31.24, -5.3, -5);
  B.box('base', 'concrete', 0.6, 0.92, 21.6, 31.5, -5.3, -1); B.box('base', 'concrete', 11.58, 11.9, 21.6, 31.5, -5.3, -1);
  B.box('base', 'concrete', 0.6, 11.9, 21.6, 21.91, -5.3, -1); B.box('base', 'concrete', 0.6, 11.9, 31.24, 31.5, -5.3, -1);
  for (const r of [[11.56, 11.76, 21.91, dn[0]], [1, 11.57, 21.8, 21.98], [1, x0 + 7 * run, 31.17, 31.35], [x0 + 7 * run - 0.1, x0 + 7 * run + 0.08, dn[0] - 0.05, 31.24], [x0 + 7 * run, 11.76, dn[0] - 0.05, dn[0] + 0.13]]) B.box('f2', 'cap', ...r, FLOOR2 - 0.92, FLOOR2 + 0.02); // stair opening edge
  // Black posts and seven slim bars under a wood handrail. On the flights p and q follow the tread edges, and the posts drop to the treads.
  const rail = (p, q, { g = 'f1', drop = 0 } = {}) => {
    const up = (v, h) => [v[0], v[1], v[2] + h], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.6)), k = 0.065;
    B.beam(g, 'handrail', up(p, 3), up(q, 3), 0.2, 0.14);
    for (let i = 1; i <= 7; i++) B.beam(g, 'metal', up(p, i * 0.365), up(q, i * 0.365), 0.05);
    for (let i = 0; i <= n; i++) { const [x, y, z] = p.map((v, j) => v + ((q[j] - v) * i) / n); B.box(g, 'metal', x - k, x + k, y - k, y + k, z - drop, z + 2.97); }
  };
  const u = up[1] + 0.08, d = dn[0] - 0.08, r = up[0] + 0.09, top = x0 + 7 * run;
  rail([11.5, u, rise], [x0, u, land], { drop: rise }); rail([x0, d, land + rise], [top, d, FLOOR2], { drop: rise });
  rail([x0, u, land], [x0, d, land]);
  rail([11.5, r, rise], [x0, r, land], { drop: rise }); rail([x0, r, land], [1, r, land]); // living room side, then along the landing to the outside wall
  rail([11.45, d, 0], [x0, d, 0]);
  rail([11.7, 22.0, FLOOR2], [11.7, d, FLOOR2], { g: 'f2' }); rail([top, d, FLOOR2], [11.7, d, FLOOR2], { g: 'f2' });
}

// Parked nose in, with the tail 1 ft from the inside of the garage door.
function vehicle(B, x, truck) {
  const g = 'furn', L = truck ? TRUCK.length : 15.8, W = truck ? TRUCK.width : 6.1, y0 = 45.32 - L, z = GARAGE_FLOOR, m = truck ? 'truck' : 'car';
  const bx = (mat, a, b, y1, y2, z1, z2) => B.box(g, mat, x + a, x + b, y0 + y1, y0 + y2, z + z1, z + z2);
  const h = W / 2;
  if (truck) {
    bx(m, -h, h, 0, 5.2, 1.4, 3.9); bx(m, -h, h, 5.2, 13.2, 1.4, 4.1); bx(m, -h, -h + 0.3, 13.2, L, 1.4, 4.2); bx(m, h - 0.3, h, 13.2, L, 1.4, 4.2);
    bx(m, -h, h, L - 0.3, L, 1.4, 4.2); bx('dark', -h + 0.02, h - 0.02, 13.2, L - 0.02, 1.42, 2.4);
    bx('carGlass', -h + 0.35, h - 0.35, 6, 13, 4.1, 5.9); bx(m, -h + 0.3, h - 0.3, 6.5, 13, 5.9, 6.25);
    for (const y of [9.6]) { bx(m, -h + 0.3, -h + 0.4, y - 0.15, y + 0.15, 4.1, 5.95); bx(m, h - 0.4, h - 0.3, y - 0.15, y + 0.15, 4.1, 5.95); }
    bx('dark', -h + 0.6, h - 0.6, -0.08, 0.05, 2, 3.5); bx(m, -h - 0.6, -h, 6.1, 6.4, 4.1, 4.8); bx(m, h, h + 0.6, 6.1, 6.4, 4.1, 4.8);
  } else {
    bx(m, -h, h, 0, L, 0.8, 2.7); bx('carGlass', -h + 0.35, h - 0.35, 4.6, 13.6, 2.7, 4.2); bx(m, -h + 0.5, h - 0.5, 5.8, 12.4, 4.2, 4.5);
    bx(m, -h - 0.4, -h, 4.9, 5.2, 2.7, 3.2); bx(m, h, h + 0.4, 4.9, 5.2, 2.7, 3.2);
  }
  const r = truck ? 1.35 : 1.1;
  for (const y of [L * 0.17, L * 0.8]) for (const s of [-1, 1]) {
    const c = new THREE.CylinderGeometry(r, r, 0.8, 24); c.rotateZ(Math.PI / 2); const q = toWorld(x + s * (h - 0.35), y0 + y, z + r); c.translate(q.x, q.y, q.z); B.add(g, 'dark', c);
  }
}

function furniture(B, o, P) {
  let g = 'furn', base = 0;
  const bx = (m, x1, y1, x2, y2, z1, z2) => B.box(g, m, x1, x2, y1, y2, base + z1, base + z2);
  const counter = (x1, y1, x2, y2) => { bx('cabinet', x1, y1, x2, y2, 0, 2.9); bx('counter', x1 - 0.04, y1 - 0.04, x2 + 0.04, y2 + 0.04, 2.9, 3.02); };
  const basin = (x, y, w = 1.4, d = 1.1, z = 3.02) => bx('ceramic', x - w / 2, y - d / 2, x + w / 2, y + d / 2, z, z + 0.06);
  const toilet = (x, y, dir) => {
    const [dx, dy] = { W: [0, 1], N: [-1, 0] }[dir];
    dy ? bx('ceramic', x - 0.75, y, x + 0.75, y + 0.65, 0, 2.6) : bx('ceramic', x - 0.65, y - 0.75, x, y + 0.75, 0, 2.6);
    B.cyl(g, 'ceramic', x + dx * 1.45, y + dy * 1.45, base, base + 1.4, 0.45, 0.68);
  };
  const shower = (x1, y1, x2, y2, open) => {
    bx('tileLight', x1, y1, x2, y2, 0.02, 0.12);
    const t = 0.05, h = 6.6;
    if (open.includes('S')) bx('glass', x2 - t, y1, x2, y2, 0.12, h);
    if (open.includes('N')) bx('glass', x1, y1, x1 + t, y2, 0.12, h);
    if (open.includes('E')) bx('glass', x1, y1, x2, y1 + t, 0.12, h);
  };
  const chair = (x, y, s, end) => { bx('chair', x - 0.75, y - 0.75, x + 0.75, y + 0.75, 1.3, 1.55); end ? bx('chair', x - s * 0.75 - 0.08, y - 0.75, x - s * 0.75 + 0.08, y + 0.75, 1.5, 3) : bx('chair', x - 0.75, y - s * 0.75 - 0.08, x + 0.75, y - s * 0.75 + 0.08, 1.5, 3); for (const a of [-0.65, 0.65]) for (const b of [-0.65, 0.65]) bx('chair', x + a - 0.06, y + b - 0.06, x + a + 0.06, y + b + 0.06, 0, 1.3); };
  const shelf = (x1, y1, x2, y2) => { bx('cabinet', x1, y1, x2, y2, 5.4, 5.5); bx('cabinet', x1, y1, x2, y2, 0, 0.12); bx('cabinet', x1, y1, x2, y2, 2.8, 2.9); };

  // First floor
  const ty = P.dz - 1.5, m = P.m, d = P.d;
  const s = 17.08 - d; // back of the couch, in line with the dining room wall
  const c = HEARTH;
  bx('sofa', s - 3.66, c - 5.63, s, c + 5.63, 0.3, 1.5); bx('sofa', s - 7.66, c - 5.63, s, c - 1.97, 0.3, 1.5); bx('sofa', s - 0.76, c - 5.63, s, c + 5.63, 1.5, 2.8); bx('sofa', s - 7.66, c - 5.63, s, c - 4.87, 1.5, 2.8);
  bx('sofa', s - 3.66, c + 5.23, s, c + 5.63, 1.5, 2.2); bx('sofa', s - 7.66, c - 5.63, s - 7.26, c - 1.97, 1.5, 2.2);
  bx('dark', 1.5, 19.68, 6.5, 21.85, 0, 2.3); bx('dark', 1.5, 20.71, 6.5, 21.85, 2.3, 4); bx('ceramic', 1.75, 19.71, 6.25, 20.51, 2.3, 2.36); bx('dark', 2.33, 18.31, 5.67, 19.41, 1.4, 1.6); // piano and bench
  bx('stone', 0.92, c - 3, 1.42, c + 3, 0, 4.6); bx('dark', 1.38, c - 1.65, 1.46, c + 1.65, 0.9, 2.9); bx('table', 0.92, c - 3.18, 1.7, c + 3.18, 4.6, 4.85);
  const tx = 24.085 - d; // middle of the dining table, room and rear windows
  bx('table', tx - 3, -0.29 + ty, tx + 3, 3.05 + ty, 2.3, 2.5); for (const x of [tx - 1.95, tx + 1.95]) bx('table', x - 0.2, 0.9 + ty, x + 0.2, 1.9 + ty, 0, 2.3);
  for (const x of [tx - 1.3, tx + 1.3]) { chair(x, -0.29 + ty, 1); chair(x, 3.05 + ty, -1); }
  chair(tx - 3, 1.38 + ty, 1, true); chair(tx + 3, 1.38 + ty, -1, true); // half of each seat is under the table
  kitchen(B, P, o);
  counter(39.67 - m, 0.95, 55.08, 3.0); basin(47.5, 2.05, 2.5, 1.5); // prep kitchen
  for (const z of [1.3, 2.8, 4.3, 5.8]) bx('cabinet', CUBBY, 8.2 + P.py, 55.08, 9.25 + P.py, z, z + 0.1);
  const c1 = 9.83 + P.py, c2 = RECESS - 0.5, front = P.closet.y[1] + 0.42; // the cubbies run from the pantry wall, and the first one starts behind the closet
  bx('cabinet', CUBBY, c1, 45.66, c2, 0, 1.5); bx('cabinet', CUBBY + 0.6, c1, 45.66, c2, 5.5, 7.5);
  for (const y of [c1, ...[1, 2, 3, 4].map((i) => front + (i * (c2 - front)) / 5 - 0.05), c2 - 0.1]) bx('cabinet', CUBBY + 0.3, y, 45.66, y + 0.1, 1.5, 5.5);
  bx('cabinet', P.closet.x[0], P.closet.y[0], P.closet.x[1], P.closet.y[0] + 1.2, 5.7, 5.8); bx('metal', P.closet.x[0], P.closet.y[0] + 0.95, P.closet.x[1], P.closet.y[0] + 1.05, 5.4, 5.5);
  toilet(2.7, 31.75, 'W'); counter(4.1, 31.7, 7, 33.3); basin(5.7, 32.6); shelf(7.42, 31.7, 13.5, 32.7);
  shower(20, 29.25, 23, 34.42, ''); bx('glass', 22.95, 31, 23, 34.42, 0.12, 6.6); counter(23.42, 29.3, 28.58, 31.1); basin(26.05, 30.2); toilet(30.4, 29.35, 'W');
  bx('ceramic', 20.13, 35.36, 22.63, 37.86, 0, 3.2); bx('ceramic', 20.13, 35.36, 22.63, 37.86, 3.25, 6.4); shelf(27.5, 35, 28.6, 38.6); shelf(28.6, 35, 32, 36);
  vehicle(B, P.garage.mid[0], false); vehicle(B, P.garage.mid[1], true);

  // Second floor
  g = 'furn2'; base = FLOOR2;
  bx('table', 0.95, 6.0, 1.3, 12.4, 0, 4); bx('bed', 1.3, 6.05, 8, 12.35, 0.6, 2.1); bx('ceramic', 1.4, 6.5, 2.9, 9, 2.1, 2.6); bx('ceramic', 1.4, 9.4, 2.9, 11.9, 2.1, 2.6);
  bx('table', 0.95, 3.8, 2.6, 5.6, 0, 2); bx('table', 0.95, 12.8, 2.6, 14.6, 0, 2);
  const tv = 9; bx('dark', 16.75, tv - 2.02, 16.92, tv + 2.02, 3.4, 5.7);
  bx('sofa', 1.9, 17.9, 4.4, 20.4, 0.4, 1.5); bx('sofa', 1.9, 19.9, 4.4, 20.4, 1.5, 2.8);
  counter(17.34, 0.95, 19.17, 8.9); basin(18.2, 2.1, 1.1, 1.4); basin(18.2, 7.7, 1.1, 1.4); bx('cabinet', 23.2, 0.95, 24.25, 3.1, 0, 7);
  bx('ceramic', 17.69, 14.06, 23.29, 16.54, 0, 1.8); bx('water', 18, 14.35, 23, 16.25, 1.75, 1.82);
  shower(23.67, 10.66, 27.67, 16.66, 'NE'); toilet(26.27, 1, 'W');
  shelf(28.09, 0.95, 37.08, 2.4); shelf(35.6, 2.4, 37.08, 14.25); shelf(28.09, 12.8, 35.6, 14.25); shelf(28.09, 2.4, 29.1, 6.0); shelf(28.09, 14.66, 37.08, 15.7);
  counter(53.3, 12.1, 55.08, 15.6); basin(54.1, 13.8, 1.1, 1.4); toilet(55.05, 17, 'N'); shower(50.08, 18.41, 55.08, 21.41, 'E'); shelf(54, 21.83, 55.08, 26.83);
  counter(37.5, 25.3, 44.45, 27.35); basin(38.85, 26.35); bx('ceramic', 44.5, 25.35, 47, 27.85, 0, 3.2); bx('ceramic', 47.06, 25.35, 49.56, 27.85, 0, 3.2);
  counter(0.95, 31.7, 4.35, 33.4); basin(2.7, 32.6); toilet(6.2, 31.72, 'W'); shower(7.42, 31.66, 10.42, 36.66, 'N'); shelf(10.84, 31.7, 11.8, 36.6);
  shower(22.5, 32.66, 25.5, 37.66, 'S'); toilet(27.2, 32.72, 'W'); counter(28.7, 32.7, 32, 34.4); basin(30.8, 33.6);
  shelf(13.5, 40.49, 18, 41.5); shelf(18, 40.49, 19.09, 45.1); shelf(13.5, 45.54, 19.09, 46.5); shelf(13.5, 46.5, 14.5, 51);
}

function shrub(B, x, y, r) {
  const s = new THREE.IcosahedronGeometry(r, 2), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.07 * Math.sin(a * 9 + x) * Math.cos(b * 8 + y) + 0.05 * Math.sin(c * 13); p.setXYZ(i, a * k, b * k * 0.85, c * k); }
  const w = toWorld(x, y, GRADE + r * 0.55); s.translate(w.x, w.y, w.z); B.add('base', 'shrub', s, true);
}

function site(B, P) {
  const s = new THREE.Shape(); s.absarc(0, 0, 190, 0, Math.PI * 2);
  const ring = [[0.3, 0.3], [16.4 - P.d, 0.3], [16.4 - P.d, -4.6 + P.dz], [31.7 - P.d, -4.6 + P.dz], [31.7 - P.d, 0.3], [55.7, 0.3], [55.7, 46.7], [32.6, 46.7], [32.6, 51.7], [0.3, 51.7]];
  s.holes.push(new THREE.Path(ring.map(([x, y]) => new THREE.Vector2(x - CX, -(y - CY)))));
  const g = new THREE.ShapeGeometry(s, 64); g.rotateX(-Math.PI / 2); g.translate(0, GRADE, 0); B.add('ground', 'grass', g);
  B.box('base', 'drive', 33.4, 55.6, 47, 82, GRADE - 0.3, GRADE + 0.08);
  // Front walk: out from the porch steps, then right to the driveway.
  const w = new THREE.Shape(); w.moveTo(14.1, 59.3); w.lineTo(19.1, 59.3); w.lineTo(19.1, 60.6); w.absarc(20.6, 60.6, 1.5, Math.PI, Math.PI / 2, true); w.lineTo(33.4, 62.1); w.lineTo(33.4, 66.6); w.lineTo(20.1, 66.6); w.absarc(20.1, 60.6, 6, Math.PI / 2, Math.PI, false);
  // Side walk: out from the garage side door, along the wall to the front, then left to the driveway. It stays within 5'-3" of the house, clear of the fence.
  const v = new THREE.Shape(), q = Math.PI / 2; v.moveTo(56, 18.2); v.lineTo(58.2, 18.2); v.absarc(58.2, 21.2, 3, -q, 0, false); v.lineTo(61.2, 49.7); v.absarc(58.2, 49.7, 3, 0, q, false); v.lineTo(55.6, 52.7);
  v.lineTo(55.6, 49.5); v.lineTo(56.8, 49.5); v.absarc(56.8, 48.3, 1.2, q, 0, true); v.lineTo(58, 23); v.absarc(56.8, 23, 1.2, 0, -q, true); v.lineTo(56, 21.8);
  for (const path of [w, v]) { const walk = new THREE.ExtrudeGeometry(path, { depth: 0.37, bevelEnabled: false, curveSegments: 16 }); walk.rotateX(Math.PI / 2); walk.translate(-CX, GRADE + 0.07, -CY); B.add('base', 'walk', walk); }
  // Porch. The drawings show no entry steps, so those are left out of the flat elevations.
  B.box('site', 'ashlar', 0, 32.91, 52, 57, GRADE - 0.3, -0.55); B.box('site', 'walk', -0.12, 33.03, 52, 57.12, -0.55, -0.3);
  B.box('base', 'walk', 12.6, 20.6, 57, 59.4, GRADE - 0.3, -1.37); B.box('base', 'walk', 12.6, 20.6, 57, 58.2, GRADE - 0.3, -0.83);
  // Back porch, with steps around all three open sides.
  const px = PATIO.x - P.d, py = PATIO.y, right = px + 0.34;
  B.box('site', 'paver', -0.1, px, py - 0.1, 0, GRADE - 0.3, -0.3);
  B.box('site', 'paver', px, right, py - 0.1, -5 + P.dz, GRADE - 0.3, -0.3);
  for (const [d, z] of [[1.2, -0.83], [2.4, -1.37]]) {
    B.box('site', 'paver', -0.1 - d, right + d, py - 0.1 - d, py - 0.1 - d + 1.2, GRADE - 0.3, z);
    B.box('site', 'paver', -0.1 - d, -0.1 - d + 1.2, py - 0.1 - d + 1.2, 0, GRADE - 0.3, z);
    B.box('site', 'paver', right + d - 1.2, right + d, py - 0.1 - d + 1.2, -5 + P.dz, GRADE - 0.3, z);
  }
  for (const x of [2.5, 5.2, 7.9, 10.6, 22.6, 25.2, 27.8, 30.4]) shrub(B, x, 58.7, 1.0 + 0.12 * Math.sin(x * 3));
  for (const y of [4, 22, 32, 45]) shrub(B, -2, y, 1.3 + 0.2 * Math.sin(y)); for (const y of [27, 32, 37, 42]) shrub(B, 57, y, 0.85 + 0.08 * Math.sin(y));
}

function floors(B, o, P) {
  const slab = (g, m, x1, y1, x2, y2, z, t) => B.box(g, m, x1, x2, y1, y2, z - t, z);
  const f1 = (x1, y1, x2, y2) => slab('f1', 'wood', x1, y1, x2, y2, 0, 0.95);
  f1(0.4, 0.4, 17.08, 21.91); f1(17.08, 0.4, 39.67, 21.91); f1(16.6 - P.d, -4.6 + P.dz, 31.6 - P.d, 0.4); f1(39.67, 0.4, 55.6, 9.7 + P.py); f1(11.58, 21.91, 32.3, 31.24); f1(4.91, 21.91, 11.58, 27.25); f1(0.4, 31.24, 32.5, 51.6);
  f1(32.3, 21.91, 46.1, 22.3);
  if (o.dropSteps) {
    const x = 46.25 - P.inset, y = RECESS - 0.25; // the door wall and the wall beside the steps stand on the edges of the floor
    f1(39.67, 9.7 + P.py, 46.1, y); f1(39.67, y, x - 0.1, 21.91);
    B.box('f1', 'plaster', x - 0.3, x, RECESS - 0.5, 21.9, GARAGE_FLOOR, 0); B.box('f1', 'plaster', x, 46.25, RECESS - 0.5, RECESS, GARAGE_FLOOR, 0);
    B.box('f1', 'concrete', x, x + STEP, RECESS, 21.9, GARAGE_FLOOR, -0.58); B.box('f1', 'concrete', x + STEP, 46.25, RECESS, 21.9, GARAGE_FLOOR, -1.17);
  } else {
    f1(39.67, 9.7 + P.py, 46.1, 21.91);
    B.box('f1', 'concrete', 46.25, 47.25, 18.05, 22.42, GARAGE_FLOOR, -0.58); B.box('f1', 'concrete', 47.25, 48.25, 18.05, 22.42, GARAGE_FLOOR, -1.17);
  }
  slab('f1', 'concreteLight', 32.4, 22.42, 55.2, 46.68, GARAGE_FLOOR, 0.5); slab('f1', 'concreteLight', 46.25, 9.8 + P.py, 55.2, 22.42, GARAGE_FLOOR, 0.5);
  // The garage-side walls continue down to the lower garage floor.
  B.box('f1', 'plaster', 32.02, 32.58, 22.42, 46.6, GARAGE_FLOOR, 0); B.box('f1', 'plaster', 32.02, 46.25, 21.9, 22.42, GARAGE_FLOOR, 0);
  B.box('f1', 'plaster', 46.25, 55.08, 9.4 + P.py, 9.83 + P.py, GARAGE_FLOOR, 0); wall(B, 'f1', 'plaster', 'y', 45.72, 46.25, 9.83 + P.py, o.dropSteps ? RECESS : 22.42, GARAGE_FLOOR, 0);

  const f2 = (x1, y1, x2, y2) => slab('f2', 'wood', x1, y1, x2, y2, FLOOR2, 1.15);
  f2(0.4, 0.4, 37.6, 21.91); f2(11.58, 21.91, 37.6, 31.24); f2(0.4, 31.24, 32.5, 51.6); f2(37.6, 11.6, 55.6, 32.75); f2(32.5, 31.24, 37.6, 32.75);
  for (const [a, b] of [P.bay3, P.bay4]) slab('f2', 'wood', a + 0.05, 51.6, b - 0.05, 52.6, FLOOR2, 0.3); // thin, to stay above the porch arch
  f2(P.bay5[0] + 0.05, 32.7, P.bay5[1] - 0.05, 33.75);

  const lay = (g, z, m, list) => list.forEach(([x1, y1, x2, y2]) => B.box(g, m, x1, x2, y1, y2, z, z + 0.02));
  const mud = 39.67 - P.m, drop = o.dropSteps ? [[mud, 9.83 + P.py, 45.66, RECESS - 0.5], [mud, RECESS - 0.5, 45.66 - P.inset, 21.84]] : [[mud, 9.83 + P.py, 45.66, 21.84]];
  const sill = 45.66 - (o.dropSteps ? P.inset : 0); drop.push([sill, 18.5, sill + 0.59, 21.5], [mud, P.closet.y[0], P.closet.x[1], 9.83 + P.py]);
  lay('f1', 0, 'tile', [[20, 29.25, 32, 34.42], ...drop]);
  lay('f2', FLOOR2, 'tile', [[17.34, 0.91, 27.67, 16.66], [50.08, 12.07, 55.08, 21.41], [0.92, 31.66, 10.42, 36.66], [22.5, 32.66, 32, 37.66], [37.5, 25.25, 49.66, 32.25], [P.bay5[0] + STUD, 32.25, P.bay5[1] - STUD, 33.25], [50.08, 27.25, 55.08, 32.25]]);
}

// `maxHeight` is the highest the roof may go, in feet above grade.
export function buildHouse(o, materials, roofAngle, maxHeight) {
  const P = buildPlan(o), B = new Builder(), pitch = Math.tan((roofAngle * Math.PI) / 180), low = 3 / 12, ov = 1.25;
  const groups = Object.fromEntries(['ground', 'site', 'base', 'f1', 'cap1', 'furn', 'f2', 'cap2', 'furn2', 'roofLow', 'roof'].map((n) => [n, new THREE.Group()]));

  P.ext1.forEach((w) => exterior(B, 'f1', w, 0, GRADE, CEIL)); P.int1.forEach((w) => interior(B, 'f1', w, 0));
  P.ext2.forEach((w) => exterior(B, 'f2', w, FLOOR2, w.bottom ?? CEIL, PLATE2)); P.int2.forEach((w) => interior(B, 'f2', w, FLOOR2));
  B.box('roofLow', 'brick', 0, 32.92, 51.66, 52, CEIL, 10.3); // front wall behind the porch roof
  // Fireplace bump-out on the left wall.
  B.box('f1', 'brick', -0.5, 0.1, HEARTH - 3, HEARTH + 3, GRADE - 0.15, 8.2); B.box('f1', 'stone', -0.62, 0.1, HEARTH - 3.12, HEARTH + 3.12, 8.2, 8.5);
  floors(B, o, P); stairs(B, o); furniture(B, o, P); site(B, P);

  // Upper roof: one hip per maximal rectangle of the second-floor outline. When the full slope would pass `maxHeight`,
  // it stops at `knee` and a low-slope shingled cap carries on to a ridge at the maximum.
  const rise = maxHeight + GRADE - PLATE2 - HEEL, front = 0.6, main = [[0, 32.92, 0, 52], [0, 37.67, 0, 32.83], [16, 55.66, 11.49, 32.83]];
  const half = (main[0][1] - main[0][0]) / 2 + ov, cap = 3 / 12; // half the widest block, eave to ridge
  const knee = half * pitch <= rise ? half : (rise - half * cap) / (pitch - cap);
  const height = (d) => Math.min(d, knee) * pitch + Math.max(0, d - knee) * cap;
  main.forEach((r, i) => planeRoof(B, 'roof', 'shingle', r, i < 2 ? 'NSEW' : 'SEW', PLATE2, height, knee, ov, front));
  for (const [bay, yf, yb] of [[P.bay4, 52.66, 40], [P.bay3, 52.66, 40], [P.bay5, 33.83, 22]]) {
    // Gables ease off when their ridge would not run into the main roof within 11 ft.
    const slope = Math.min(pitch, height(11) / ((bay[1] - bay[0]) / 2 + ov));
    frontGable(B, 'roof', bay, yf, yb, PLATE2, slope, ov);
    if (o.dormerTrim) battens(B, bay, yf, slope, ov);
  }
  const ridge = PLATE2 + HEEL + height(half);

  porch(B, low);
  // The garage roof reaches the front of the house, 5 ft past the garage doors.
  if (o.deck) { shed(B, [32.9, 56.35], DECK.y[1], 47, 52, 1.5 / 7, [[56, 'brick']]); deck(B); } // the top meets the deck curb
  else shed(B, [32.9, 56.35], DECK.y[0], 47, 52, 1.67 / 12, [[56, 'brick']]); // as steep as the window sills above allow
  shed(B, [37.67, 56.35], 11.49, 0, -1, low, [[37.67], [56, 'brick']]);
  shed(B, [-0.35, 32.35 - P.d], 0.2, -5 + P.dz, -5.8 + P.dz, low, [[-0.33, 'trim'], [16.16 - P.d, 'brick'], [32.01 - P.d, 'brick']]); // dining room and back porch
  B.box('roofLow', 'trim', -0.33, 16.16 - P.d, -4.9 + P.dz, 0, CEIL - 0.04, CEIL - 0.015); // porch ceiling
  const [[a1], [, b2]] = P.garage.doors; for (const x of [(32.92 + a1 - 0.2) / 2, (b2 + 0.2 + 56) / 2]) lantern(B, 'f1', x, 47, GARAGE_FLOOR + 6.3);
  // Frieze boards under the garage and wing eaves, and across the third dormer at the window head.
  B.box('f1', 'trim', 32.9, 56.05, 46.9, 47.06, 8.45, CEIL - 0.015);
  B.box('f2', 'trim', 32.9, 56.06, 33.1, 33.24, 18.55, PLATE2 - 0.02);
  const lip = o.dormerTrim ? 0.1 : 0.02; // the band covers the vertical boards
  for (const [z1, z2, d] of [[18.47, 18.72, 0.07], [18.72, 19.0, 0.11]]) B.box('f2', 'trim', P.bay5[0] - STUCCO - lip, P.bay5[1] + STUCCO + lip, 33.8, 33.91 + d + lip, z1, z2);

  B.finish(materials, groups);
  return { groups, plan: P, ridge };
}
