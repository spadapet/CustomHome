// Editing the furniture: a click picks a piece on the open floor, and it can then be dragged, turned or deleted.
// Changes are kept as one short text, with each piece's distance in inches from its usual spot, so furniture still follows its room when the room's size changes.
import * as THREE from 'three';
import { CX, CY, placed } from './builder.js';
import { STUD } from './plan.js';
import { YARD } from './fence.js';

const INCH = 1 / 12, TURN = 45, SNAP = 4 * INCH, GAP = 0.06; // pieces stop just off a wall, clear of its baseboard
const GROUPS = { 0: ['furn0', 'f0'], 1: ['furn', 'f1', 'site', 'base'], 2: ['furn2', 'f2'] };
const IN_THE_WAY = /^(walls|stairs|porch|patio|fireplace|fence|air conditioners)\b/, SOFT = /: (glow|flame|grass|lamplight)$/, UNDERFOOT = /^(floors|patio|porch|yard|garden path|lawn):/;
const BLUE = 0x1f7fd1, RED = 0xe02818;

// The text: `name:right,back,turn,up;name:x`, where x stands for deleted and zeros at the end are left out.
export const parse = (text) => new Map(text.split(';').flatMap((piece) => {
  const at = piece.lastIndexOf(':'), id = piece.slice(0, at), v = piece.slice(at + 1); if (at < 1) return [];
  if (v === 'x') return [[id, { gone: true }]];
  const [x, y = 0, turn = 0, z = 0] = v.split(',').map(Number); return [x, y, turn, z].every((n) => Math.abs(n) < 2000) ? [[id, { x: x * INCH, y: y * INCH, z: z * INCH, turn }]] : [];
}));
export const format = (edits) => [...edits].map(([id, e]) => `${id}:${e.gone ? 'x' : [e.x / INCH, e.y / INCH, e.turn, e.z / INCH].map((v) => +v.toFixed(1)).join().replace(/(,0)+$/, '')}`).sort().join(';');

// Calls `mark(x, y, z)` for points spread evenly over triangles, about `step` feet apart.
function sample(p, from, to, step, mark) {
  for (let i = from * 3; i < to * 3; i += 9) {
    const side = (j, k) => Math.hypot(p[j] - p[k], p[j + 1] - p[k + 1], p[j + 2] - p[k + 2]), ab = side(i, i + 3), bc = side(i + 3, i + 6), ca = side(i + 6, i), long = Math.max(ab, bc, ca);
    if (long < step) { mark(p[i], p[i + 1], p[i + 2]); continue; }
    const [a, b, c] = long === ab ? [i, i + 3, i + 6] : long === bc ? [i + 3, i + 6, i] : [i + 6, i, i + 3], half = (ab + bc + ca) / 2, high = (2 * Math.sqrt(Math.max(0, half * (half - ab) * (half - bc) * (half - ca)))) / long, rows = Math.ceil(high / step);
    for (let j = 0; j <= rows; j++) {
      const t = rows ? j / rows : 0, n = Math.ceil((long * (1 - t)) / step), u = 1 - t, x = p[a] * u + p[c] * t, y = p[a + 1] * u + p[c + 1] * t, z = p[a + 2] * u + p[c + 2] * t, dx = ((p[b] - p[a]) * u) / (n || 1), dy = ((p[b + 1] - p[a + 1]) * u) / (n || 1), dz = ((p[b + 2] - p[a + 2]) * u) / (n || 1);
      for (let k = 0; k <= n; k++) mark(x + dx * k, y + dy * k, z + dz * k);
    }
  }
}

// What stands where on a floor: 2 inch squares, each with a bit for every 3 inches of height.
const K = 6, X0 = -14, Y0 = -38, NX = 84 * K, NY = 116 * K, STEP = 0.14, LOW = 0.3, PULL = 0.36, MOST = 20; // what is lower than LOW is never in the way. PULL: how far a piece can go into another before it counts, like a bench at a bed. MOST: points that can touch
const cell = (x, y) => { const i = Math.floor((x - X0) * K), j = Math.floor((y - Y0) * K); return i < 0 || j < 0 || i >= NX || j >= NY ? -1 : j * NX + i; };
const bit = (h) => (h < 0 || h >= 8 ? 0 : 1 << Math.floor(h * 4));

// The corners of a piece as seen from above, around its middle.
function hull(points) {
  const list = points.sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (all) => all.reduce((h, p) => { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) <= (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0])) h.pop(); h.push(p); return h; }, []);
  return [...half(list).slice(0, -1), ...half(list.toReversed()).slice(0, -1)];
}

export function createArrange({ house, scene, canvas, bar, camera, controls, redraw, start = '', changed }) {
  const ray = new THREE.Raycaster(), down = new THREE.Raycaster(), shapes = new WeakMap(), w = { on: false, id: null, blocked: false }, undo = [];
  const tint = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false, fog: false }));
  const edge = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ transparent: true, depthTest: false, toneMapped: false, fog: false })), mark = new THREE.Group();
  mark.visible = tint.matrixAutoUpdate = edge.matrixAutoUpdate = false; edge.renderOrder = 5; mark.add(tint, edge); scene.add(mark);
  let edits = new Map(), level = '1', drag = null, over = null, nudged = null, fixed = null, crowd = null;

  const button = (k) => bar.querySelector(`[data-arrange=${k}]`), here = () => house.furniture.filter((it) => String(it.floor) === level && !it.gone);
  const find = (id) => here().find((it) => it.id === id) ?? null, now = (it) => ({ x: 0, y: 0, z: 0, turn: 0, ...edits.get(it.id) });
  const usual = (s) => s.position ?? s.mesh.geometry.attributes.position.array.subarray(s.from * 3, s.to * 3); // a span's corners where the piece is drawn
  const middle = (it) => { const v = it.box.getCenter(new THREE.Vector3()); return [v.x + it.section.right + CX, v.z + CY]; };
  // A piece's outline, and points all over it, around its middle.
  function shape(it) {
    let s = shapes.get(it); if (s) return s; const mid = it.box.getCenter(new THREE.Vector3()), corners = new Map(), seen = new Map(), foot = it.box.min.y, round = (v) => Math.round(v * 200) / 200;
    for (const span of it.spans) {
      const p = usual(span); for (let i = 0; i < p.length; i += 3) { const c = [round(p[i] - mid.x), round(p[i + 2] - mid.z)]; corners.set(c.join(), c); }
      if (!SOFT.test(span.mesh.name)) sample(p, 0, p.length / 3, STEP, (x, z, y) => { const c = [x - mid.x, y - mid.z, z]; if (z - foot > LOW) seen.set(c.map((v) => Math.floor(v * 8)).join(), c); });
    }
    shapes.set(it, (s = { hull: hull([...corners.values()]), points: [...seen.values()] })); return s;
  }
  const turned = ([x, y], degrees) => { const a = (degrees * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };

  // Walls, cabinets and everything else that stays where it is.
  function standing() {
    const grid = new Uint32Array(NX * NY), z0 = base(), mine = new Map();
    for (const it of house.furniture) for (const s of it.spans) mine.set(s.mesh, [...(mine.get(s.mesh) ?? []), [s.from, s.to]]);
    for (const name of GROUPS[level]) for (const m of house.groups[name].children) {
      if (SOFT.test(m.name) || (!name.startsWith('furn') && !IN_THE_WAY.test(m.name))) continue;
      const p = m.geometry.attributes.position.array, dx = CX + m.position.x, put = (x, z, y) => { const c = cell(x + dx, y + CY); if (c >= 0) grid[c] |= bit(z - z0); }; let at = 0;
      for (const [from, to] of (mine.get(m) ?? []).sort((a, b) => a[0] - b[0])) { sample(p, at, from, STEP, put); at = to; } sample(p, at, p.length / 3, STEP, put);
    }
    return grid;
  }
  // Height at the bottom of the grid. The first floor's reaches down to the garage and the ground.
  const base = () => (level === '1' ? -2 : Math.min(...house.furniture.filter((it) => String(it.floor) === level).map((it) => it.box.min.y)));
  // Every other piece where it is now, on top of what stays.
  function filled(it) {
    fixed ??= standing(); const grid = fixed.slice(), z0 = base();
    for (const o of here()) if (o !== it) { const [mx, my] = middle(o), e = now(o); for (const p of shape(o).points) { const [x, y] = turned(p, e.turn), c = cell(mx + e.x + x, my + e.y + y); if (c >= 0) grid[c] |= bit(p[2] + e.z - z0); } }
    return grid;
  }
  // Works out the slow part before a piece is picked.
  const ready = () => setTimeout(() => { if (!w.on) return; fixed ??= standing(); here().forEach(shape); }, 60);
  // How many points of a piece are inside something else.
  w.hits = (it) => {
    if (crowd?.it !== it) crowd = { it, grid: filled(it) }; const [mx, my] = middle(it), e = now(it), z0 = base(), { points } = shape(it), pull = (v) => v - Math.sign(v) * Math.min(Math.abs(v), PULL); let n = 0;
    for (const p of points) { const [x, y] = turned([pull(p[0]), pull(p[1])], e.turn), c = cell(mx + e.x + x, my + e.y + y); if (c >= 0 && crowd.grid[c] & bit(p[2] + e.z - z0)) n++; }
    return n;
  };

  // Inside faces of this floor's walls: which way they run, where, the side the room is on, and from and to.
  function faces() {
    const { [`ext${level}`]: ext, [`int${level}`]: int } = house.plan;
    return [...ext.map(({ side, f, a, b }) => { const out = side === 'N' || side === 'E' ? -1 : 1; return [side === 'N' || side === 'S' ? 0 : 1, f - out * STUD, -out, a, b]; }),
      ...int.flatMap(([axis, c1, c2, a, b]) => [[axis === 'y' ? 0 : 1, c1, -1, a, b], [axis === 'y' ? 0 : 1, c2, 1, a, b]])];
  }
  // Whole inches, or up against a wall that is close.
  function snap(it, x, y, turn) {
    const mid = middle(it), to = [x, y].map((v) => Math.round(v / INCH) * INCH), corners = shape(it).hull.map((p) => turned(p, turn)), lo = [0, 1].map((k) => mid[k] + [x, y][k] + Math.min(...corners.map((p) => p[k]))), hi = [0, 1].map((k) => mid[k] + [x, y][k] + Math.max(...corners.map((p) => p[k]))), best = [SNAP, SNAP];
    for (const [k, c, side, a, b] of faces()) { const d = c + side * GAP - (side > 0 ? lo : hi)[k]; if (Math.abs(d) < best[k] && lo[1 - k] < b && hi[1 - k] > a) { best[k] = Math.abs(d); to[k] = [x, y][k] + d; } }
    return to;
  }
  // Pieces stay on their floor. Outside the first floor they can stand on the porch, the patio and the ground, as far as the fence.
  function within(it, x, y) {
    const [mx, my] = middle(it), ext = house.plan[`ext${level}`], yard = level === '1', xs = ext.flatMap((e) => ('NS'.includes(e.side) ? [e.f] : [e.a, e.b])), ys = ext.flatMap((e) => ('NS'.includes(e.side) ? [e.a, e.b] : [e.f])), hold = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    return [hold(x, (yard ? YARD.left : Math.min(...xs)) - mx, (yard ? YARD.right : Math.max(...xs)) - mx), hold(y, (yard ? YARD.back : Math.min(...ys)) - my, Math.max(...ys) + (yard ? 8 : 0) - my)];
  }
  function ground(x, y) {
    down.set(new THREE.Vector3(x - CX, 3, y - CY), new THREE.Vector3(0, -1, 0));
    return down.intersectObjects(['f1', 'site', 'ground'].flatMap((g) => house.groups[g].children).filter((m) => UNDERFOOT.test(m.name)), false)[0]?.point.y ?? 0;
  }
  function rise(it, x, y) { if (level !== '1') return 0; const [mx, my] = middle(it), up = ground(mx + x, my + y) - ground(mx, my); return Math.abs(up) < 0.1 ? 0 : up; }

  function put(it, e) { const still = !e.gone && [e.x, e.y, e.z, e.turn].every((v) => Math.abs(v) < 1e-4); if (still) edits.delete(it.id); else edits.set(it.id, e); house.arrange(edits); }
  function show() {
    const it = w.on ? find(w.id) : null; w.id = it?.id ?? null; mark.visible = !!it; redraw();
    if (it) {
      if (mark.it !== it) {
        mark.it = it; const list = it.spans.map(usual), p = new Float32Array(list.reduce((n, l) => n + l.length, 0)); let at = 0; for (const l of list) { p.set(l, at); at += l.length; }
        const mid = it.box.getCenter(new THREE.Vector3()), foot = it.box.min.y + 0.05; for (const m of mark.children) m.geometry.dispose();
        tint.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)); edge.geometry = new THREE.BufferGeometry().setFromPoints(shape(it).hull.map(([x, y]) => new THREE.Vector3(mid.x + x, foot, mid.z + y)));
      }
      w.blocked = w.hits(it) > MOST; const m = placed(it, now(it)).premultiply(new THREE.Matrix4().makeTranslation(it.section.right, 0, 0));
      for (const o of mark.children) { o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; o.material.color.set(w.blocked ? RED : BLUE); }
    }
    bar.hidden = !w.on; button('rotate').disabled = button('delete').disabled = !it; button('undo').disabled = !undo.length; button('reset').disabled = format(edits) === start;
  }
  const save = (before) => { const text = format(edits); if (text === before) return show(); undo.push(before); crowd = null; changed(text); show(); };
  const act = (f) => { const it = find(w.id), before = format(edits); nudged = null; if (it) { f(it, now(it)); save(before); } };

  w.load = (text, own) => { edits = parse(text); if (own && own !== text) undo.push(own); crowd = null; house.arrange(edits); show(); };
  w.pick = (id) => { w.id = id; crowd = nudged = null; show(); };
  w.rotate = () => act((it, e) => put(it, { ...e, turn: (e.turn + TURN) % 360 }));
  w.delete = () => act((it) => put(it, { gone: true }));
  w.undo = () => { if (undo.length) { const text = undo.pop(); nudged = null; w.load(text); changed(text); } };
  w.reset = () => { const before = format(edits); edits = parse(start); house.arrange(edits); save(before); };
  // Arrow keys go the way they point on the screen, an inch at a time.
  function nudge(right, back) {
    const it = find(w.id); if (!it) return; const v = new THREE.Vector3().setFromMatrixColumn(camera().matrixWorld, 0), quarter = Math.round(Math.atan2(v.z, v.x) / (Math.PI / 2)), [dx, dy] = turned([right, back], quarter * 90), e = now(it), before = format(edits), again = nudged === it.id;
    const [x, y] = within(it, e.x + dx * INCH, e.y + dy * INCH); put(it, { ...e, x, y, z: rise(it, x, y) }); if (again) { changed(format(edits)); show(); } else save(before); nudged = it.id;
  }

  // The piece at a point of the screen, with nothing in front of it.
  const aim = (x, y) => { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera()); };
  function hit(x, y) {
    aim(x, y); const seen = Object.values(house.groups).filter((g) => g.visible).flatMap((g) => g.children).filter((m) => m.isMesh && !m.material.transparent), [h] = ray.intersectObjects(seen, false);
    const it = h && here().find((o) => o.spans.some((s) => s.mesh === h.object && h.face.a >= s.from && h.face.a < s.to)); return it ? { it, point: h.point } : null;
  }
  const cursor = (c) => { if (canvas.style.cursor !== c) canvas.style.cursor = c; };
  function follow(e) {
    if (!drag.moved && Math.hypot(e.clientX - drag.from[0], e.clientY - drag.from[1]) < 5) return; drag.moved = true; aim(e.clientX, e.clientY);
    const p = ray.ray.intersectPlane(drag.plane, new THREE.Vector3()); if (!p) return; const { it, e: was } = drag;
    const [x, y] = within(it, ...snap(it, ...within(it, was.x + p.x - drag.point.x, was.y + p.z - drag.point.z), was.turn)); put(it, { ...was, x, y, z: rise(it, x, y) }); show();
  }
  function drop(keep) { if (!drag) return; const { it, e, before, moved } = drag; drag = null; controls.enabled = true; cursor('grab'); if (!moved) return; if (keep) save(before); else { put(it, e); show(); } }

  // These come before the ones that turn the view.
  canvas.addEventListener('pointerdown', (e) => {
    if (!w.on || drag || e.button || !e.isPrimary) return; const h = hit(e.clientX, e.clientY); w.pick(h?.it.id ?? null); if (!h) return;
    controls.enabled = false; canvas.setPointerCapture?.(e.pointerId); cursor('grabbing');
    drag = { it: h.it, e: now(h.it), point: h.point, from: [e.clientX, e.clientY], before: format(edits), plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -h.point.y) };
  }, true);
  canvas.addEventListener('pointermove', (e) => { if (drag) { if (e.isPrimary) follow(e); } else if (w.on && !e.buttons) over = [e.clientX, e.clientY]; });
  for (const [type, keep] of [['pointerup', true], ['pointercancel', false]]) canvas.addEventListener(type, (e) => { if (e.isPrimary) drop(keep); });
  bar.addEventListener('click', (e) => { const k = e.target.closest('[data-arrange]')?.dataset.arrange; if (k === 'done') w.stop(); else w[k]?.(); });
  // True when the key was for the furniture.
  w.key = (e) => {
    if (!w.on || e.target.closest?.('input, select, textarea')) return false; const k = e.key.toLowerCase(), step = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if ((e.ctrlKey || e.metaKey) && k === 'z') w.undo(); else if (e.ctrlKey || e.metaKey || e.altKey) return false;
    else if (k === 'escape') { if (drag) drop(false); else if (w.id) w.pick(null); else w.stop(); } else if (!w.id || drag) return false;
    else if (k === 'r') w.rotate(); else if (k === 'delete' || k === 'backspace') w.delete(); else if (step) nudge(...step); else return false;
    e.preventDefault?.(); return true;
  };

  w.start = () => { w.on = true; w.pick(null); };
  w.stop = () => { if (!w.on) return; drop(false); w.on = false; cursor(''); w.pick(null); w.ended?.(); };
  // After the house or the view changes. `open` is whether this floor's furniture can be seen.
  w.show = (floor, open) => { drop(false); if (level !== floor) w.id = null; if (open) level = floor; fixed = crowd = null; if (!open) w.stop(); else { show(); if (w.on) ready(); } };
  // Once a frame: a hand over anything that can be moved.
  w.tick = () => { if (over && w.on && !drag) cursor(hit(...over) ? 'grab' : ''); over = null; };
  return w;
}
