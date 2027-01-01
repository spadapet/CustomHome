// Measures the 3D home at the choices it opens with, or with other `choices`. `spec.mjs` turns the result into the tables of house-design.md.
import * as THREE from 'three';
import { Builder, CX, CY } from './builder.js';
import { createHouse, defaults } from './house.js';
import { coverage } from './coverage.js';
import { flooring, inside, outside, strips } from './flooring.js';
import { FLIGHT0, FLOOR2, turned } from './plan.js';
import { record } from './record.mjs';

// The rooms of the basement, first floor and second floor, in the order of the plan's labels.
const NAMES = [
  ['Rec room', 'Game area', 'Bedroom 5', 'Bedroom 5 closet', 'Bath 5', 'Closet under the stairs', 'Storage and furnace room'],
  ['Family room', 'Dining area', 'Kitchen', 'Prep kitchen and pantry', 'Mud room', 'Kids study', 'Guest bath', 'Guest room', 'Guest room closet', 'Guest washer and dryer', 'Library', 'Foyer and hall', 'Powder room', 'Coat closet', 'Garage'],
  ['Master bedroom', 'Master bath', 'Master closet', 'Storage closet', 'Loft', 'Bedroom 2', 'Bath 2', 'Bedroom 2 closet', 'Laundry', 'Mechanical room', 'Bedroom 3', 'Bedroom 4', 'Bath 3', 'Bath 4', 'Linen closet', 'Bedroom 4 closet', 'Bedroom 3 closet'],
];
// Rooms the plan draws without a label, as [label, x, y, the room it is listed after].
const MORE = [[], [['Guest toilet room', 30.5, 32, 'Guest bath']], [['Master toilet room', 26, 4, 'Master bath'], ['Master linen closet', 18.3, 2.2, 'Master toilet room'], ['Upstairs hall', 14, 30, 'Loft']]];
// Better places than the label to measure a room from, clear of an entry or a wide opening.
const from = ({ d }) => ({ 'Guest room': [30.5, 45], 'Dining area': [23 - d, -2] });
// Lines that part rooms with no wall between them, as [x1, x2, y1, y2]. Those around the dining area move with it.
const partsOf = ({ d }) => [[[FLIGHT0[1], FLIGHT0[1], ...FLIGHT0.slice(2)], [0.9, FLIGHT0[1], FLIGHT0[2], FLIGHT0[2]], [17.08 - d, 31.1 - d, 0.91, 0.91]], [[17.08 - d, 17.08 - d, 0.9, 21.84], [17.08 - d, 19.6, 19.34, 19.34], [0.9, 17.08 - d, 21.84, 21.84], [27.17 - d, 27.17 - d, 0.91, 19.4], [27.17 - d, 31.1 - d, 0.91, 0.91]], [[17.34, 17.34, 17.9, 37.1]]];
const EPS = 1e-6, JOIN = 0.03; // walls that meet can stop a hair apart

// Fills each room from its label. Doorways count as wall, so that a room ends at its doors.
function fill(P, n) {
  const named = NAMES[n].filter((name) => P.split || name !== 'Guest washer and dryer');
  const walls = [...P[`ext${n}`].map((w) => outside(w, JOIN)), ...P[`int${n}`].map((w) => inside(w, JOIN)), ...(n === 2 ? strips(P.angled) : [])], FROM = from(P), parts = partsOf(P)[n], names = [...named, ...MORE[n].map(([name]) => name)], labels = [...P[`rooms${n}`], ...MORE[n].map((r) => r.slice(0, 3))]; if (named.length !== P[`rooms${n}`].length) throw new Error('The plan has new labels');
  const cuts = (i) => [...new Set([-20, 80, ...walls.flatMap((w) => [w[i], w[i + 1]]), ...parts.flatMap((w) => [w[i], w[i + 1]])].map((v) => +v.toFixed(3)))].sort((a, b) => a - b), xs = cuts(0), ys = cuts(2);
  const mid = (list, i) => (list[i] + list[i + 1]) / 2, find = (list, v) => list.findIndex((c, i) => v >= c && v < list[i + 1]);
  const solid = (x, y) => walls.some(([x1, x2, y1, y2]) => x > x1 - EPS && x < x2 + EPS && y > y1 - EPS && y < y2 + EPS);
  const parted = (x1, y1, x2, y2) => parts.some(([p, q, r, s]) => (p === q ? (x1 - p) * (x2 - p) < 0 && y1 > r && y1 < s : (y1 - r) * (y2 - r) < 0 && x1 > p && x1 < q));
  const owner = new Map(), key = (i, j) => i * 1000 + j;
  const rooms = labels.map(([label, x0, y0, plan], k) => {
    const name = names[k], [x, y] = FROM[name] ?? [x0, y0], start = [find(xs, x), find(ys, y)], todo = [start], cells = []; let area = 0; if (owner.has(key(...start))) throw new Error(`${name} runs into ${names[owner.get(key(...start))]}`); owner.set(key(...start), k);
    while (todo.length) {
      const [i, j] = todo.pop(), p = mid(xs, i), q = mid(ys, j); area += (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]); cells.push([xs[i], xs[i + 1], ys[j], ys[j + 1]]); if (i === 0 || j === 0) throw new Error(`${name} is open to the outside`);
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (owner.has(key(a, b))) continue; const u = mid(xs, a), v = mid(ys, b); if (solid(u, v) || parted(p, q, u, v)) continue; owner.set(key(a, b), k); todo.push([a, b]); }
    }
    const reach = (dx, dy) => { for (let d = 0; d < 60; d += 0.005) { const [u, v] = [x + dx * d, y + dy * d]; if (solid(u, v) || parted(x, y, u, v)) return d; } return 0; };
    return { floor: n, name, label, plan, area, cells, wide: reach(1, 0) + reach(-1, 0), long: reach(0, 1) + reach(0, -1), windows: [], doors: [], notes: [] };
  });
  const order = [...rooms]; for (const [name, , , after] of MORE[n]) { const r = order.splice(order.findIndex((q) => q.name === name), 1); order.splice(order.findIndex((q) => q.name === after) + 1, 0, ...r); }
  return { rooms: order, at: (x, y) => rooms[owner.get(key(find(xs, x), find(ys, y)))] };
}

// Building the house takes about a second, so the same choices are measured once.
const done = new Map();
export function measure(choices) {
  const all = { ...defaults(), ...choices }, key = JSON.stringify(all); if (!done.has(key)) done.set(key, survey(all)); return done.get(key);
}

function survey(choices) {
  const notes = [], keep = Builder.prototype.note, made = record(); Builder.prototype.note = (kind, data) => { notes.push({ kind, ...data, ...(data.at && { at: [data.at[0] + made.right, data.at[1]] }) }); };
  try {
    const house = createHouse(new Proxy({ ready() {} }, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(choices, 53, 38);
    const P = house.plan, floors = [0, 1, 2].map((n) => fill(P, n)), rooms = [1, 2, 0].flatMap((n) => floors[n].rooms), windows = [], doors = [];
    for (const [i, { at }] of floors.entries()) {
      const near = (x1, x2, y1, y2, along) => { const x = (x1 + x2) / 2, y = (y1 + y2) / 2; return along === 'x' ? [at(x, y1 - 0.2), at(x, y2 + 0.2)] : [at(x1 - 0.2, y), at(x2 + 0.2, y)]; };
      const add = (op, [x1, x2, y1, y2], along, turn) => {
        const box = along === 'x' ? [op.a, op.b, y1, y2] : [x1, x2, op.a, op.b], beside = (turn ? [y1 - 0.2, y2 + 0.2].map((y) => at(...turned(turn, [(op.a + op.b) / 2, y]))) : near(...box, along)).filter(Boolean), item = { ...op, floor: i, rooms: beside };
        if (op.kind === 'window' || op.kind === 'picture') { if (!op.continued) { windows.push(item); beside.forEach((r) => r.windows.push(item)); } } else { doors.push(item); beside.forEach((r) => r.doors.push(item)); }
      };
      for (const w of P[`ext${i}`]) for (const op of w.ops ?? []) add(op, outside(w), w.side === 'N' || w.side === 'S' ? 'y' : 'x');
      for (const w of P[`int${i}`]) for (const op of w[5] ?? []) add(op, inside(w), w[0] === 'y' ? 'y' : 'x');
      if (i === 2) for (const op of P.angled.wall[5]) add(op, inside(P.angled.wall), 'x', P.angled);
    }
    for (const n of notes) { if (!n.at) continue; const room = floors[{ 0: 0, 2: 2 }[n.floor.at(-1)] ?? 1].at(...n.at); if (!room) throw new Error(`No room at ${n.kind} ${n.at}`); room.notes.push(n); }
    const furniture = made.list().map((p) => ({ ...p, level: +(p.group.match(/\d/) ?? 1), room: floors[+(p.group.match(/\d/) ?? 1)].at((p.min[0] + p.max[0]) / 2, (p.min[1] + p.max[1]) / 2)?.name }));
    return { P, rooms, windows, doors, notes, furniture, movable: house.furniture.map(({ id, floor, box, section: { right } }) => ({ id, level: floor, middle: [(box.min.x + box.max.x) / 2 + CX + right, (box.min.z + box.max.z) / 2 + CY], low: [box.min.x + CX + right, box.min.z + CY], high: [box.max.x + CX + right, box.max.z + CY] })), appliances: house.appliances, cover: coverage(house), flooring: flooring(house), ridge: house.ridge, FLOOR2 };
  } finally { Builder.prototype.note = keep; made.stop(); }
}
