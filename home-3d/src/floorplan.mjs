// Draws the floor plan of each level as the page opens, with its choices and with the furniture where the owner put it, as pictures for the site's home page.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { measure } from './measure.mjs';
import { defaults } from './house.js';
import { OPENING, opening as chosen } from './designs.js';
import { parse } from './arrange.js';
import { inside, outside } from './flooring.js';
import { FLIGHT0, PORCH_SEATS, turned } from './plan.js';
import { PLACES, Y as COLUMN } from './columns.js';
import { wellsOf } from './wells.js';

export const PLANS = ['floor-plan-basement.svg', 'floor-plan-first.svg', 'floor-plan-second.svg'];
const S = 24, INK = '#2b3238', LINE = '#707a80', FAINT = '#a9b1b5', GLASS = '#6f93a8', WOOD = 'url(#wood)', TILE = 'url(#tile)', BARE = '#eeeeec', PAPER = '#fff', SOFT = '#f4f2ee', SHELF = '#ebe5da', WATER = '#e3eef2';
const LEFT = -3, WIDE = 63, VIEW = [[-6.6, 54], [-15.6, 59.6], [-2, 54]]; // the plan feet each drawing shows: every one is as wide, so all three have one scale

// What a room is called on the drawing, and where its name goes when the middle of the label in the 3D model is taken by furniture.
const NAMES = { 'Prep kitchen and pantry': 'Pantry / prep', 'Dining area': 'Dining', 'Guest room closet': 'Closet', 'Guest washer and dryer': 'Laundry', 'Foyer and hall': 'Foyer', 'Powder room': 'Powder', 'Coat closet': 'Closet', 'Storage closet': 'Closet', 'Bedroom 2 closet': 'Closet', 'Bedroom 3 closet': 'Closet', 'Bedroom 4 closet': 'Closet', 'Bedroom 5 closet': 'Closet', 'Linen closet': 'Linen', 'Closet under the stairs': 'Closet', 'Storage and furnace room': 'Storage', 'Mechanical room': 'Mech' };
const SPOTS = {
  'Family room': [7.2, 11.4], 'Dining area': [23.1, 4.6], Kitchen: [33.2, 17.6], 'Prep kitchen and pantry': [47, 5], 'Mud room': [41.4, 14.2], 'Kids study': [25, 21.6], 'Guest bath': [26, 32.7], 'Guest room': [25.7, 40.95], 'Guest room closet': [30.42, 37.2], 'Guest washer and dryer': [21.67, 38.43], Library: [8.2, 45.4], 'Foyer and hall': [16.6, 45], 'Powder room': [2.7, 36.6], 'Coat closet': [10.5, 32.7], Garage: [44.4, 23.6],
  'Master bedroom': [12.4, 8.5], 'Master bath': [22.6, 9.3], 'Master closet': [32.3, 7.2], 'Storage closet': [30.55, 16.6], Loft: [32.4, 21], 'Bedroom 2': [46.3, 18], 'Bath 2': [51.7, 13.6], 'Bedroom 2 closet': [51.9, 23.6], Laundry: [43.6, 30], 'Mechanical room': [52.5, 31.2], 'Bedroom 3': [25.5, 43.4], 'Bedroom 4': [8, 40.6], 'Bath 3': [28.6, 36.2], 'Bath 4': [4, 35.1], 'Linen closet': [11.87, 34.4], 'Bedroom 4 closet': [16.35, 42.35], 'Bedroom 3 closet': [16.4, 48],
  'Rec room': [20.4, 21.5], 'Game area': [18.7, 1.9], 'Bedroom 5': [38.8, 13], 'Bedroom 5 closet': [38.8, 19.4], 'Bath 5': [4, 35.3], 'Closet under the stairs': [4.2, 28.9], 'Storage and furnace room': [13, 45.6],
};

const n = (v) => +(v * S).toFixed(1), tag = (name, at, inner) => `<${name}${Object.entries(at).map(([k, v]) => (v === undefined ? '' : ` ${k}="${v}"`)).join('')}${inner === undefined ? '/>' : `>${inner}</${name}>`}`;
const rect = (x1, y1, x2, y2, fill = PAPER, more = {}) => tag('rect', { x: n(x1), y: n(y1), width: n(x2 - x1), height: n(y2 - y1), fill, ...more });
const piece = (x1, y1, x2, y2, fill = PAPER, r = 0.08, more = {}) => rect(x1, y1, x2, y2, fill, { stroke: LINE, rx: n(r), ...more });
const line = (x1, y1, x2, y2, stroke = LINE, more = {}) => tag('path', { d: `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, stroke, ...more });
const path = (points, more = {}) => tag('path', { d: `M${points.map((p) => p.map(n).join(' ')).join('L')}`, stroke: LINE, ...more });
const oval = (x, y, rx, ry = rx, fill = PAPER, more = {}) => tag('ellipse', { cx: n(x), cy: n(y), rx: n(rx), ry: n(ry), fill, stroke: LINE, ...more });
const words = (x, y, text, size, more = {}) => tag('text', { x: n(x), y: n(y), fill: INK, 'font-size': size, 'text-anchor': 'middle', ...more }, text.replaceAll('&', '&amp;'));
// Draws `inner` in feet around (0, 0), with its back up the page, then turns it to face `way`: 0 down the page, 90 left, 180 up, 270 right.
const put = (x, y, way, inner) => tag('g', { transform: `translate(${n(x)} ${n(y)})${way ? ` rotate(${+way.toFixed(1)})` : ''}` }, inner);

// An opened door: its leaf, and the path of its edge from closed.
function leaf(hinge, shut, open) {
  const r = Math.hypot(open[0] - hinge[0], open[1] - hinge[1]), turn = (shut[0] - hinge[0]) * (open[1] - hinge[1]) - (shut[1] - hinge[1]) * (open[0] - hinge[0]);
  return tag('path', { d: `M${shut.map(n).join(' ')}A${n(r)} ${n(r)} 0 0 ${turn > 0 ? 1 : 0} ${open.map(n).join(' ')}`, stroke: FAINT }) + path([hinge, open], { stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'butt' });
}

// One opening in a wall that runs along `along`, between `lo` and `hi` across it. `out` is the direction to the outside, or 0 between rooms.
function opening(o, along, lo, hi, out, floor0) {
  const at = (u, v) => (along === 'x' ? [u, v] : [v, u]), box = (a, b, c, d, ...more) => { const [p, q] = [at(a, c), at(b, d)]; return rect(...p, ...q, ...more); }, { a, b, kind } = o, mid = (lo + hi) / 2, long = b - a, face = out ? (out > 0 ? hi : lo) : o.swing > 0 ? hi : lo, away = out || o.swing;
  const swing = (h, z, way, from = face) => leaf(at(h, from), at(z, from), at(h, from + way * Math.abs(z - h)));
  if (kind === 'window' || kind === 'picture') {
    const units = o.units ?? 1; let s = box(a, b, lo, hi, PAPER, { stroke: INK, 'stroke-width': 1.2 }); for (const v of [mid - 0.1, mid + 0.1]) s += line(...at(a, v), ...at(b, v), GLASS);
    for (let i = 1; i < units; i++) { const m = kind === 'picture' && units === 3 ? [0, a + long * 0.27, a + long * 0.73][i] : a + (long * i) / units; s += box(m - 0.06, m + 0.06, lo, hi, INK); } return s;
  }
  const floor = box(a, b, lo, hi, out ? PAPER : floor0((a + b) / 2, lo, hi, along)), jambs = [a, b].map((u) => line(...at(u, lo), ...at(u, hi), INK)).join('');
  if (kind === 'garage') return box(a, b, lo, hi, BARE) + box(a, b, mid - 0.1, mid + 0.1, PAPER, { stroke: LINE });
  if (kind === 'cased') return floor + [lo, hi].map((v) => line(...at(a, v), ...at(b, v), FAINT, { 'stroke-dasharray': '5 4' })).join('');
  const pocket = (a, b, slide, l = b - a) => { const [p, q] = slide < 0 ? [a - l + 0.1, a + l * 0.3] : [b - l * 0.3, b + l - 0.1]; return box(p, q, mid - 0.07, mid + 0.07, PAPER, { stroke: INK, 'stroke-width': 0.8 }); };
  if (kind === 'pocket') return floor + jambs + pocket(a, b, o.slide);
  if (kind === 'pockets') return floor + jambs + pocket(a, (a + b) / 2, -1) + pocket((a + b) / 2, b, 1);
  if (kind === 'bypass') { const m = (a + b) / 2; return floor + jambs + box(a, m + 0.1, mid - 0.13, mid - 0.01, PAPER, { stroke: INK, 'stroke-width': 0.8 }) + box(m - 0.1, b, mid + 0.01, mid + 0.13, PAPER, { stroke: INK, 'stroke-width': 0.8 }); }
  if (kind === 'hatch') return box(a, b, lo, hi, PAPER) + jambs + line(...at(a, mid), ...at(b, mid), INK, { 'stroke-dasharray': '4 3' }); // a pass-through above the floor
  if (kind === 'entry') { const m = (a + b) / 2, side = 0.35, back = -out; return floor + jambs + swing(a + side, m, back, lo) + swing(b - side, m, back, lo); }
  if (kind === 'pair') { const m = (a + b) / 2; return floor + jambs + swing(a, m, away) + swing(b, m, away); }
  if (kind === 'slabDoor' || kind === 'glassDoor' || kind === 'door') { const h = kind === 'slabDoor' || o.hinge === 'b'; return floor + jambs + swing(h ? b : a, h ? a : b, away); }
  throw new Error(`The floor plan can't draw a ${kind}`);
}

function walls(P, level, rooms) {
  const at = (x, y) => { const r = rooms.find((q) => q.cells.some(([x1, x2, y1, y2]) => x >= x1 && x <= x2 && y >= y1 && y <= y2)); return r ? surface(r) : WOOD; }; // the floor in a doorway: wood when either room has it
  const under = (u, lo, hi, along) => { const two = [lo - 0.4, hi + 0.4].map((v) => (along === 'x' ? at(u, v) : at(v, u))); return two.includes(WOOD) ? WOOD : two.includes(TILE) ? TILE : BARE; };
  const solid = [], open = [], outer = P[`ext${level}`], add = (box, along, a, b, ops, out) => {
    const [x1, x2, y1, y2] = box, [lo, hi] = along === 'x' ? [y1, y2] : [x1, x2], list = ops.filter((o) => !o.continued).sort((p, q) => p.a - q.a), ends = [a, ...list.map((o) => o.b)];
    ends.forEach((from, i) => { const to = list[i]?.a ?? b; if (to > from) solid.push(along === 'x' ? [from, to, lo, hi] : [lo, hi, from, to]); }); for (const o of list) open.push(opening(o, along, lo, hi, out, under));
  };
  for (const w of outer) { const upright = w.side === 'N' || w.side === 'S'; add(outside(w), upright ? 'y' : 'x', w.a, w.b, w.ops ?? [], w.side === 'N' || w.side === 'E' ? -1 : 1); }
  for (const w of outer) if (w.side === 'N' || w.side === 'S') for (const q of outer) if ((q.side === 'E' || q.side === 'W') && [w.a, w.b].some((v) => Math.abs(v - q.f) < 0.7) && [q.a, q.b].some((v) => Math.abs(v - w.f) < 0.7)) { const [x1, x2] = outside(w), [, , y1, y2] = outside(q); solid.push([x1, x2, y1, y2]); }
  for (const w of P[`int${level}`]) add(inside(w), w[0], w[3], w[4], w[5] ?? [], 0);
  const draw = () => tag('path', { d: solid.map(([x1, x2, y1, y2]) => `M${n(x1)} ${n(y1)}H${n(x2)}V${n(y2)}H${n(x1)}Z`).join(''), fill: INK }) + open.join(''); let s = draw();
  if (level === 2) { const { pin, degrees, wall } = P.angled; solid.length = open.length = 0; add(inside(wall), 'x', wall[3], wall[4], wall[5], 0); s = tag('g', { transform: `rotate(${-degrees} ${n(pin[0])} ${n(pin[1])})` }, draw()) + s; }
  return s;
}

const WET = /bath|toilet|powder|laundry|washer|mechanical|mud room/i, ROUGH = /garage|storage and furnace/i;
const surface = (r) => (ROUGH.test(r.name) ? BARE : WET.test(r.name) ? TILE : WOOD);
const floors = (rooms) => rooms.map((r) => { const e = 0.03; return tag('path', { d: r.cells.map(([x1, x2, y1, y2]) => `M${n(x1 - e)} ${n(y1 - e)}H${n(x2 + e)}V${n(y2 + e)}H${n(x1 - e)}Z`).join(''), fill: surface(r) }); }).join('');

// Furniture. Each piece is drawn on its own footprint in the model; which way it faces comes from the wall behind it, or from what it stands around.
const cushions = (w, d, k, fill = PAPER) => { const arm = 0.45, u = (w - 2 * arm) / k; return piece(-w / 2, 0, w / 2, d, fill, 0.25) + piece(-w / 2 + arm, 0.08, w / 2 - arm, 0.75, fill, 0.15) + [...Array(k)].map((_, i) => piece(-w / 2 + arm + i * u, 0.75, -w / 2 + arm + (i + 1) * u, d - 0.05, fill, 0.15)).join(''); };
const sink = (x, y, rx = 0.62, ry = 0.45) => oval(x, y, rx, ry, WATER) + oval(x, y - ry * 0.25, 0.06, 0.06, LINE);
const DRAW = {
  bed: (w, d) => piece(-w / 2, 0, w / 2, d, PAPER, 0.15) + rect(-w / 2, 0, w / 2, 0.3, SHELF, { stroke: LINE }) + (w > 4.5 ? [-w / 4, w / 4] : [0]).map((x) => piece(x - Math.min(w * 0.4, 1.1), 0.5, x + Math.min(w * 0.4, 1.1), 1.85, SOFT, 0.25)).join('') + line(-w / 2, 2.3, w / 2, 2.3) + line(-w / 2, 2.9, w / 2, 2.9, FAINT),
  nightstand: (w, d) => piece(-w / 2, 0, w / 2, d, SHELF) + oval(0, d / 2, 0.42) + oval(0, d / 2, 0.12),
  sofa: (w, d) => cushions(w, d, w > 7 ? 3 : 2, SOFT),
  chair: (w, d) => piece(-w / 2, 0.15, w / 2, d, SOFT, 0.2) + piece(-w / 2, 0, w / 2, 0.24, SHELF, 0.1),
  deskChair: () => oval(0, 1, 0.78, 0.74, SOFT) + tag('path', { d: `M${n(-0.72)} ${n(0.62)}Q0 ${n(-0.3)} ${n(0.72)} ${n(0.62)}`, stroke: LINE, 'stroke-width': 3 }),
  armchair: () => piece(-1.02, 0.4, 1.02, 2.5, SOFT, 0.2) + piece(-1.02, 0, 1.02, 0.5, SHELF, 0.12) + [-1.25, 1].map((u) => piece(u, 0.15, u + 0.25, 2.45, SHELF, 0.06)).join(''),
  swivel: () => oval(0, 0, 1.2, 1.2, SOFT) + tag('path', { d: `M${n(-1.0)} ${n(0.62)}A${n(1.18)} ${n(1.18)} 0 1 1 ${n(1.0)} ${n(0.62)}L${n(0.68)} ${n(0.5)}A${n(0.82)} ${n(0.82)} 0 1 0 ${n(-0.68)} ${n(0.5)}Z`, stroke: LINE, fill: SHELF }),
  desk: (w, d) => piece(-w / 2, 0, w / 2, d, SHELF) + piece(-0.8, 0.35, 0.8, 0.55, PAPER, 0.03), standingDesk: (w, d) => DRAW.desk(w, d),
  bookcase: (w, d) => piece(-w / 2, 0, w / 2, d, SHELF, 0) + line(-w / 2, d * 0.7, w / 2, d * 0.7, FAINT) + line(-w / 2, 0, w / 2, d, FAINT) + line(w / 2, 0, -w / 2, d, FAINT),
  bench: (w, d) => piece(-w / 2, 0, w / 2, d, SOFT, 0.25), mediaConsole: (w, d) => piece(-w / 2, 0, w / 2, d, SHELF) + piece(-Math.min(w * 0.42, 2.7), 0.3, Math.min(w * 0.42, 2.7), 0.5, INK, 0.03),
  vanity: (w, d) => piece(-w / 2, 0, w / 2, d, PAPER, 0) + (w > 6 ? [-w / 4, w / 4] : [0]).map((x) => sink(x, d / 2 + 0.05)).join(''), gavino: (w, d) => DRAW.vanity(w, d),
  toilet: (w, d) => piece(-w / 2, 0, w / 2, 0.62, PAPER, 0.08) + oval(0, 0.62 + (d - 0.62) / 2, 0.58, (d - 0.62) / 2),
  washer: (w, d) => piece(-w / 2, 0, w / 2, d, PAPER) + oval(0, d / 2 + 0.1, 0.8, 0.8, WATER) + line(-w / 2, 0.42, w / 2, 0.42), washTower: (w, d) => DRAW.washer(w, d),
  closet: (w, d) => rect(-w / 2, 0, w / 2, d, SHELF, { stroke: FAINT }) + line(-w / 2, d * 0.5, w / 2, d * 0.5, FAINT, { 'stroke-dasharray': '6 4' }),
};
const SIDES = [[0, 1], [90, 0], [180, 1], [270, 0]]; // which way a piece faces, and the axis its back is on

const UNDRAWN = /^(cans|firewood|ball locker|bike shelves|generator)\/|^garage\/(pegboard|mower|shopvac|yardtools|leafblower|snowblower)/; // things in the yard and the garage that the plans leave out
function furniture(m, level, own) {
  const { P } = m, items = m.furniture.filter((f) => f.level === level && !/porch|patio|cans|firewood|ball locker|shoe bench/.test(f.section)), solid = [...P[`ext${level}`].map((w) => outside(w)), ...P[`int${level}`].map((w) => inside(w))];
  const middle = (f) => [(f.min[0] + f.max[0]) / 2, (f.min[1] + f.max[1]) / 2];
  // How far each edge of a footprint is from a wall behind it: back up the page, right, down, left.
  const gaps = ({ min: [x1, y1], max: [x2, y2] }) => { const [x, y] = [(x1 + x2) / 2, (y1 + y2) / 2], g = [99, 99, 99, 99]; for (const [p, q, r, s] of solid) { if (x > p && x < q) { if (s < y1 + 0.6) g[0] = Math.min(g[0], Math.max(0, y1 - s)); if (r > y2 - 0.6) g[2] = Math.min(g[2], Math.max(0, r - y2)); } if (y > r && y < s) { if (q < x1 + 0.6) g[3] = Math.min(g[3], Math.max(0, x1 - q)); if (p > x2 - 0.6) g[1] = Math.min(g[1], Math.max(0, p - x2)); } } return g; };
  const placed = (f, way) => { const { min: [x1, y1], max: [x2, y2] } = f, [x, y] = middle(f), k = way / 90, side = k % 2; return put(...[[x, y1], [x2, y], [x, y2], [x1, y]][k], way, DRAW[f.kind](...(side ? [y2 - y1, x2 - x1] : [x2 - x1, y2 - y1]))); };
  const against = (f, long, more = 1e-6) => { const g = gaps(f), w = f.max[0] - f.min[0], d = f.max[1] - f.min[1], ways = [0, 1, 2, 3].filter((k) => long === undefined || Math.abs(w - d) < 0.05 || (k % 2 === 1) === (long ? w > d : w < d)); return ways.reduce((p, k) => (g[k] < g[p] - more ? k : p)) * 90; };
  const toward = (f, list) => { const [x, y] = middle(f), near = (q) => [Math.max(q.min[0], Math.min(q.max[0], x)), Math.max(q.min[1], Math.min(q.max[1], y))], far = (q) => { const [u, v] = near(q); return Math.hypot(u - x, v - y); }; const q = list.reduce((p, r) => (!p || far(r) < far(p) ? r : p), null); return q && { q, at: near(q) }; };
  const heading = ([x, y], [u, v]) => (Math.atan2(v - y, u - x) * 180) / Math.PI - 90;
  const drawn = (f) => {
    const { kind, min: [x1, y1], max: [x2, y2], section } = f, [x, y] = middle(f), mates = (test) => items.filter((q) => q !== f && q.section === section && test(q));
    if (kind === 'closetCorner') { const g = gaps(f), d = Math.min(1.45, x2 - x1, y2 - y1), up = g[0] <= g[2], left = g[3] <= g[1]; const [p, q] = up ? [y1, y1 + d] : [y2 - d, y2], [r, s] = left ? [x1, x1 + d] : [x2 - d, x2]; return tag('path', { d: `M${n(r)} ${n(y1)}H${n(s)}V${n(up ? q : p)}H${n(left ? x2 : x1)}V${n(up ? p : q)}H${n(r)}Z`.replace(/^.*$/, () => (up ? `M${n(x1)} ${n(y1)}H${n(x2)}V${n(left ? q : y2)}H${n(left ? s : r)}V${n(left ? y2 : q)}H${n(x1)}Z` : `M${n(x1)} ${n(y2)}H${n(x2)}V${n(left ? p : y1)}H${n(left ? s : r)}V${n(left ? y1 : p)}H${n(x1)}Z`)), fill: SHELF, stroke: FAINT }); }
    if (kind === 'shower' && f.args[4].tub) { const [a, b, p, q, { tub }] = f.args; return rect(a, p, b - 5, q, SHELF, { stroke: LINE }) + piece(b - 5, p, b, q, PAPER, 0) + piece(b - 4.7, p + 0.24, b - 0.32, q - 0.24, WATER, 0.4) + oval(b - 1, (p + q) / 2, 0.1) + line(b - tub, p + 0.12, b, p + 0.12, GLASS, { 'stroke-width': 3 }); }
    if (kind === 'shower') { const g = gaps(f), glass = [[x1, y1, x2, y1], [x2, y1, x2, y2], [x1, y2, x2, y2], [x1, y1, x1, y2]].filter((_, k) => g[k] > 0.2); return shower(x1, y1, x2, y2, glass); }
    if (kind === 'chair') { const { q, at } = toward(f, mates((r) => r.kind === 'spot' && r.max[0] - r.min[0] > 3 && r.min[2] < f.min[2] + 1)), round = Math.abs(q.max[0] - q.min[0] - q.max[1] + q.min[1]) < 0.2; const way = round ? heading([x, y], middle(q)) : Math.round(heading([x, y], at) / 90) * 90; return put(x, y, way, tag('g', { transform: `translate(0 ${n(-0.8)})` }, DRAW.chair(1.5, 1.6))); }
    if (kind === 'deskChair') { const t = toward(f, mates((r) => /desk$/i.test(r.kind))), way = t ? Math.round(heading([x, y], t.at) / 90) * 90 : 270; return put(x, y, way, tag('g', { transform: `translate(0 ${n(-1)})` }, DRAW.deskChair())); }
    if (DRAW[kind] && (section?.startsWith('sitting') || (section === 'master bedroom' && kind !== 'closet'))) { // these stand where the layout says, not against the nearest wall
      const way = (720 - Math.round((f.args[2] * 180) / Math.PI)) % 360; if (kind === 'chair' || kind === 'armchair') return put(x, y, way, tag('g', { transform: `translate(0 ${n(kind === 'chair' ? -0.8 : -1.25)})` }, DRAW[kind](1.5, 1.6)));
      return placed(f, way);
    }
    if (kind === 'swivel') { const table = items.find((q) => q.section === section && q.kind === 'spot' && q.max[2] - q.min[2] < 1.5 && q.max[0] - q.min[0] > 1.5), to = table ? middle(table) : middle({ min: [20, 34.6], max: [32, 51.1] }); return put(x, y, heading([x, y], to), DRAW.swivel()); }
    if (kind === 'sofa') { const tv = mates((q) => q.kind === 'mediaConsole')[0]; if (tv) { const [u, v] = middle(tv), across = x2 - x1 > y2 - y1; return placed(f, across ? (v < y ? 180 : 0) : u < x ? 90 : 270); } return placed(f, against(f, false)); }
    if (['bed', 'toilet'].includes(kind)) return placed(f, against(f, true));
    if (['vanity', 'gavino', 'desk', 'standingDesk', 'bookcase', 'bench', 'mediaConsole', 'closet'].includes(kind)) return placed(f, against(f, false));
    if (kind === 'washTower') return placed(f, 270);
    if (['nightstand', 'washer'].includes(kind)) return placed(f, against(f, undefined, 0.3));
    return '';
  };
  const count = {}; return items.map((f) => { const k = `${f.section}/${f.kind}`, id = k + (count[k] = (count[k] ?? 0) + 1), s = drawn(f); return s && own(id, s); }).join('');
}

const shower = (x1, y1, x2, y2, glass) => { const [x, y] = [(x1 + x2) / 2, (y1 + y2) / 2]; return rect(x1, y1, x2, y2, WATER, { stroke: LINE }) + [[x1, y1], [x2, y1], [x1, y2], [x2, y2]].map(([u, v]) => line(u, v, x, y, '#c3d3d9')).join('') + oval(x, y, 0.16) + glass.map((g) => line(...g, GLASS, { 'stroke-width': 3 })).join(''); };
// Furniture as the owner arranged it: `own(id, drawn)` puts a piece drawn at its usual spot where the page opens with it, or leaves it out. `ids` are the ones in `arrange.js`.
function arranged(m, layout) {
  const edits = parse(layout), drawn = new Set();
  const own = (id, inner) => { const e = edits.get(id), at = m.movable.find((q) => q.id === id)?.middle; drawn.add(id); if (!e) return inner; if (e.gone || !inner) return ''; const [x, y] = at; return tag('g', { transform: `translate(${n(x + e.x)} ${n(y + e.y)})${e.turn ? ` rotate(${e.turn})` : ''} translate(${n(-x)} ${n(-y)})` }, inner); };
  return { own, missed: () => [...edits].filter(([id, e]) => !e.gone && !drawn.has(id)).map(([id]) => id) };
}

// The couch in front of the fireplace when it isn't the usual L: the U, at the size it has in the model.
function couch(m, own) {
  const q = m.movable.find((e) => e.id.startsWith('seating ')); if (!q) return null; if (q.id !== 'seating ushape/sofa1') throw new Error(`The floor plan can't draw ${q.id}`);
  const [tip, y0] = q.low, [back, y1] = q.high, D = 3.66, e = 0.75, x0 = back - D, mid = (tip + 0.55 + x0) / 2, half = (y0 + y1) / 2;
  return own(q.id, tag('path', { d: `M${n(tip)} ${n(y0)}H${n(back)}V${n(y1)}H${n(tip)}V${n(y1 - D)}H${n(x0)}V${n(y0 + D)}H${n(tip)}Z`, fill: SOFT, stroke: LINE }) + line(back - e, y0 + e, back - e, y1 - e) + [y0 + D, half, y1 - D].map((y) => line(x0, y, back - e, y)).join('')
    + [[y0 + e, y0 + D], [y1 - e, y1 - D]].map(([y, in_]) => line(tip, y, back - e, y) + [tip + 0.55, mid, x0].map((x) => line(x, y, x, in_)).join('')).join(''));
}

// The master bedroom's sitting area, without what `furniture` draws: tables, ottomans and lamps are round.
function sitting(m, own) {
  return m.movable.filter((q) => q.id.startsWith('sitting ')).map((q) => {
    const kind = q.id.split('/')[1], [x, y] = q.middle, r = (q.high[0] - q.low[0]) / 2; if (q.id === 'sitting sectional/sofa1') return sectional(q, own);
    if (/^(side|table|ottoman|lamp)/.test(kind)) return own(q.id, oval(x, y, r, r, kind.startsWith('ottoman') ? SOFT : SHELF) + (/^(side|lamp)/.test(kind) ? oval(x, y, r * 0.42) : ''));
    return kind.startsWith('chaise') ? own(q.id, piece(...q.low, ...q.high, SOFT, 0.25) + line(q.low[0], q.high[1] - 1.1, q.high[0], q.high[1] - 1.1) + line(q.low[0], q.high[1] - 3, q.high[0], q.high[1] - 3)) : '';
  }).join('');
}
// Its sectional, in the corner of the left and the front wall.
function sectional(q, own) {
  const [x0, y0] = q.low, [x1, y1] = q.high, D = 2.9, e = 0.42, a = 0.62;
  return own(q.id, tag('path', { d: `M${n(x0)} ${n(y0)}H${n(x0 + D)}V${n(y1 - D)}H${n(x1)}V${n(y1)}H${n(x0)}Z`, fill: SOFT, stroke: LINE }) + line(x0 + e, y0, x0 + e, y1 - e) + line(x0 + e, y1 - e, x1, y1 - e) + line(x0 + e, y0 + a, x0 + D, y0 + a) + line(x0 + e, y1 - D, x0 + D, y1 - D) + [x0 + D, x1 - a].map((x) => line(x, y1 - D, x, y1 - e)).join(''));
}
const bike = (x, y) => piece(x - 0.09, y, x + 0.09, y + 2.2, PAPER, 0.09) + piece(x - 0.09, y + 3.1, x + 0.09, y + 5.3, PAPER, 0.09) + line(x, y + 1.1, x, y + 4.2, LINE, { 'stroke-width': 2 }) + line(x - 0.42, y + 1.5, x + 0.42, y + 1.5, LINE, { 'stroke-width': 1.6 }) + oval(x, y + 3.4, 0.14, 0.32, SHELF);
const stool = (x, y) => oval(x, y, 0.62, 0.62, SOFT) + tag('path', { d: `M${n(x - 0.35)} ${n(y - 0.5)}A${n(0.62)} ${n(0.62)} 0 0 0 ${n(x - 0.35)} ${n(y + 0.5)}`, stroke: LINE, 'stroke-width': 3 });
const table = (x, y, r = 0.72) => oval(x, y, r, r, SHELF) + oval(x, y, 0.34), counter = (...at) => piece(...at, PAPER, 0), door = (x1, y1, x2, y2, name) => counter(x1, y1, x2, y2) + words((x1 + x2) / 2, (y1 + y2) / 2 + 0.17, name, 14, { fill: '#59636a' });
const car = (x, tail, long, wide, pickup) => { const w = wide / 2, y = tail - long; return tag('g', { stroke: FAINT }, tag('path', { d: `M${n(x - w)} ${n(y + 1.7)}Q${n(x - w + 0.1)} ${n(y)} ${n(x)} ${n(y)}T${n(x + w)} ${n(y + 1.7)}V${n(tail - 0.7)}Q${n(x + w)} ${n(tail)} ${n(x + w - 0.8)} ${n(tail)}H${n(x - w + 0.8)}Q${n(x - w)} ${n(tail)} ${n(x - w)} ${n(tail - 0.7)}Z`, fill: '#f8f8f7' })
  + tag('path', { d: `M${n(x - w + 0.35)} ${n(y + 5.2)}Q${n(x)} ${n(y + 4.2)} ${n(x + w - 0.35)} ${n(y + 5.2)}L${n(x + w - 0.75)} ${n(y + 6.9)}Q${n(x)} ${n(y + 6.3)} ${n(x - w + 0.75)} ${n(y + 6.9)}Z`, fill: '#e6eaec' })
  + (pickup ? rect(x - w + 0.45, y + 13.4, x + w - 0.45, tail - 0.4, '#efefee') + rect(x - w + 0.7, y + 12.2, x + w - 0.7, y + 13, '#e6eaec') : tag('path', { d: `M${n(x - w + 0.75)} ${n(tail - 4.2)}H${n(x + w - 0.75)}L${n(x + w - 0.45)} ${n(tail - 2.3)}Q${n(x)} ${n(tail - 1.9)} ${n(x - w + 0.45)} ${n(tail - 2.3)}Z`, fill: '#e6eaec' }))
  + [-1, 1].map((e) => tag('path', { d: `M${n(x + e * w)} ${n(y + 5.4)}l${n(e * 0.5)} ${n(0.15)}v${n(0.35)}l${n(-e * 0.5)} 0`, fill: '#f8f8f7' })).join('')); };

// Stairs. Seven or eight treads on each side of the wall between the flights, and a landing by the outside wall.
const TREAD = 10 / 12, X0 = 4.91, TOP = 11.58, BACK = [21.91, 26.41], NEAR = [26.74, 31.24];
function flight([y1, y2], count, from = X0) { return rect(from, y1, from + count * TREAD, y2, PAPER) + [...Array(count + 1)].map((_, i) => line(from + i * TREAD, y1, from + i * TREAD, y2, FAINT)).join(''); }
const arrow = (points, text, at) => { const [[a, b], [x, y]] = points.slice(-2), l = Math.hypot(x - a, y - b), [u, v] = [(x - a) / l, (y - b) / l], w = 0.17, t = 0.45; return path(points, { stroke: INK, 'stroke-width': 1.3 }) + tag('path', { d: `M${n(x)} ${n(y)}L${n(x - u * t - v * w)} ${n(y - v * t + u * w)}L${n(x - u * t + v * w)} ${n(y - v * t - u * w)}Z`, fill: INK }) + words(...at, text, 15, { 'font-weight': 600, 'letter-spacing': 1 }); };
const well = () => rect(0.92, 21.91, TOP, 31.24, PAPER), landing = () => line(X0, BACK[0], X0, NEAR[1], FAINT), rail = (...at) => line(...at, INK, { 'stroke-width': 2.4 });
const STAIRS = [
  () => rect(...[0, 2].map((i) => FLIGHT0[i]), X0, BACK[1], PAPER, { stroke: FAINT, 'stroke-dasharray': '5 4' }) + flight(FLIGHT0.slice(2), 7) + rail(FLIGHT0[1], FLIGHT0[2], 0.92, FLIGHT0[2]) + arrow([[TOP + 0.3, 24.16], [3, 24.16]], 'UP', [12.7, 24.34]),
  () => well() + landing() + flight(BACK, 8) + flight(NEAR, 8) + rail(TOP, 26.6, X0, 26.6) + arrow([[10.9, 24.16], [3, 24.16], [3, 28.99], [10.4, 28.99]].slice(0, 2), 'UP', [11.4, 24.34].map((v, i) => (i ? v : 12.35))) + arrow([[10.9, 28.99], [3, 28.99]], 'DN', [12.35, 29.17]) + rail(TOP, BACK[0], X0, BACK[0]) + rail(X0, BACK[0], 0.92, BACK[0]),
  () => well() + landing() + flight(BACK, 8) + flight(NEAR, 7) + rail(X0, 26.57, X0 + 7 * TREAD, 26.57) + arrow([[10.2, 28.99], [2.9, 28.99], [2.9, 24.16], [10.6, 24.16]], 'DN', [12.3, 29.17]) + rail(X0 + 7 * TREAD, 26.57, 11.75, 26.57) + rail(11.75, 26.57, 11.75, BACK[0]),
];

// Pieces the model builds without a footprint of their own, at the places its code gives them.
const FIXED = [
  (P, own) => {
    const [well] = wellsOf(P);
    return piece(56, well.a, 56 + well.out, well.b, SOFT, 0.1) + [0.9, 1.8, 2.7].map((d) => line(56 + d, well.a, 56 + d, well.b, FAINT)).join('')
      + own('game table/table1', oval(23.1, -1.25, 2.02, 2.02, SHELF)) + own('rec room/table1', piece(7.45, 7.9, 9.35, 11.4, SHELF, 0.15)) + own('rec room/side1', table(14.4, 14.45))
      + own('rec room/foosball1', piece(22.78, 9.85, 26.42, 14.55, SHELF, 0.1) + piece(23.4, 10.3, 25.8, 14.1, PAPER, 0) + [...Array(8)].map((_, i) => line(22.6, 10.64 + i * 0.45, 26.6, 10.64 + i * 0.45, LINE, { 'stroke-width': 0.8 })).join(''))
      + own('rec room/table2', piece(30, 35.82, 32, 39.95, SHELF) + piece(30.7, 37, 31.3, 38.3, PAPER, 0.1)) + own('rec room/dressform1', piece(30.4, 33.94, 31.7, 35.66, SHELF)) // sewing
      + piece(30.95, 28.05, 32, 32.77, SHELF) + own('rec room/barber1', oval(28.8, 30, 1.0, 1.0, SOFT) + oval(28.8, 30, 0.55, 0.55)) // haircuts
      + piece(27.75, 48.01, 29.8, 50.96, PAPER) + line(27.75, 48.7, 29.8, 48.7) + oval(23.8, 49.6, 0.88) + oval(23.8, 49.6, 0.17) + oval(2.3, 49.8, 0.8) + piece(0.94, 45.8, 1.34, 47, PAPER, 0) + piece(4.4, 49.36, 22.4, 51.06, SHELF, 0) + [1, 2, 3, 4, 5].map((i) => line(4.4 + i * 3, 49.36, 4.4 + i * 3, 51.06, FAINT)).join('');
  },
  ({ d }, own, m) => {
    const c = 11.42, back = 17.08 - d, x0 = back - 3.66, y0 = c - 5.63, y1 = c + 5.63, tip = back - 7.66, D = 3.66;
    const family = piece(0.92, c - 3.75, 2, c + 3.75, SHELF, 0) + rect(0.92, c - 1.75, 1.7, c + 1.75, INK)
      + (couch(m, own) ?? own('sofa/sofa1', tag('path', { d: `M${n(tip)} ${n(y0)}H${n(back)}V${n(y1)}H${n(x0)}V${n(y0 + D)}H${n(tip)}Z`, fill: SOFT, stroke: LINE }) + line(tip, y0 + 0.75, back - 0.75, y0 + 0.75) + line(back - 0.75, y0 + 0.75, back - 0.75, y1) + line(tip + 0.55, y0 + 0.75, tip + 0.55, y0 + D) + line(x0, y1 - 0.55, back - 0.75, y1 - 0.55) + line(x0, y0 + 0.75, x0, y0 + D) + line((tip + 0.55 + x0) / 2, y0 + 0.75, (tip + 0.55 + x0) / 2, y0 + D) + [0, 1, 2].map((i) => line(x0, y0 + D + (i * (y1 - 0.55 - y0 - D)) / 3, back - 0.75, y0 + D + (i * (y1 - 0.55 - y0 - D)) / 3)).join(''))
      + own('sofa/side1', table(back - 1.15, y1 + 0.85))) + [[4.75, -0.95], [8.55, -2]].map(([x, a], i) => own(`rug and chairs/swivel${i + 1}`, put(x, c + 4.55, (a * 180) / Math.PI - 90, tag('g', { transform: `translate(0 ${n(-1.25)})` }, DRAW.armchair())))).join('')
      + (m.movable.some((e) => e.id === 'tree and piano/tree1') ? own('tree and piano/tree1', oval(2.78, 2.78, 1.75, 1.75, '#eaf0e6') + [...Array(12)].map((_, i) => line(2.78, 2.78, 2.78 + 1.7 * Math.cos((i * Math.PI) / 6), 2.78 + 1.7 * Math.sin((i * Math.PI) / 6), '#b9c8b0')).join('')) : '')
      + own('tree and piano/piano1', piece(1.44, 20.63, 6.56, 21.85, INK, 0.05) + piece(1.5, 19.66, 6.5, 20.65, PAPER, 0.03) + [...Array(25)].map((_, i) => line(1.7 + i * 0.19, 19.72, 1.7 + i * 0.19, 20.3, LINE, { 'stroke-width': 0.6 })).join('') + piece(2.42, 18.37, 5.58, 19.35, SOFT, 0.1));
    const burner = (x, y, r) => oval(x, y, r) + oval(x, y, r * 0.55, r * 0.55, 'none', { stroke: FAINT });
    const kitchen = counter(29.6, 0.91, 38.75, 3.04) + piece(33.5, 1.15, 36.25, 2.85, WATER, 0.2) + oval(34.875, 1.35, 0.1, 0.1, LINE) + door(36.55, 0.91, 38.55, 3.04, 'DW') + counter(36.63, 6.38, 38.75, 15.96) + piece(36.85, 9.67, 38.6, 12.67, '#e8eaeb', 0.08) + burner(37.3, 10.35, 0.38) + burner(38.12, 10.35, 0.33) + burner(37.72, 11.17, 0.5) + burner(37.3, 12, 0.33) + burner(38.12, 12, 0.38)
      + door(29.75, 19.5, 32.81, 21.84, 'Freezer') + door(32.81, 19.5, 35.87, 21.84, 'Fridge') + door(35.87, 19.5, 38.75, 21.84, 'Ovens') + [-3, -1, 1, 3].map((k, i) => own(`island/stool${i + 1}`, stool(27.35, 11.19 + k * 0.95))).join('') + piece(27.59, 7.19, 31.59, 15.19, PAPER, 0.08) + line(28.79, 7.19, 28.79, 15.19, FAINT, { 'stroke-dasharray': '5 4' });
    const dining = own('dining room/table1', piece(20.09, -1.79, 26.08, 1.55, SHELF, 0.12));
    const pantry = counter(39.19, 0.93, 55.06, 3.14) + piece(46.3, 1.25, 48.7, 2.75, WATER, 0.15) + door(49.1, 0.93, 51.1, 3.14, 'DW') + rect(39.19, 7.06, 46.45, 8.67, SHELF, { stroke: FAINT }) + rect(49.7, 7.06, 55.06, 8.67, SHELF, { stroke: FAINT }) + [line(39.19, 7.86, 46.45, 7.86, FAINT), line(49.7, 7.86, 55.06, 7.86, FAINT)].join('');
    const mud = rect(43.61, 10.54, 45.64, 17.67, SHELF, { stroke: LINE }) + [1, 2, 3, 4].map((i) => line(43.61, 10.54 + i * 1.426, 45.64, 10.54 + i * 1.426, LINE)).join('');
    const library = own('library/elliptical1', piece(7.82, 49.1, 12.92, 50.8, SOFT, 0.3) + oval(9, 49.95, 0.78, 0.35) + line(9.8, 49.6, 12.2, 49.6) + line(9.8, 50.3, 12.2, 50.3));
    const [bench, bikes] = ['workbench', 'bikes'].map((k) => m.movable.find((q) => q.id === `garage/${k}1`)), garage = own('garage/workbench1', piece(...bench.low, ...bench.high, SHELF)) + piece(32.59, 24.62, 33.5, 44.62, PAPER, 0) + own('vehicles/car1', car(39.4, 45.32, 15.69, 6.07)) + own('vehicles/truck1', car(49.5, 45.32, 19.45, 6.98, true)) + own('garage/bikes1', [0, 1, 2, 3, 4].map((i) => bike(bikes.high[0] - 0.84 - i, bikes.low[1] + (i % 2) * 0.35)).join(''));
    return family + kitchen + dining + pantry + mud + library + garage;
  },
  (P, own, m) => {
    const side = (x) => piece(x, 26.5, x + 1.6, 28.1, SHELF, 0.8) + oval(x + 0.8, 27.3, 0.34);
    return own('loft/table1', piece(23.1, 22.85, 26.1, 24.65, SHELF, 0.15)) + own('loft/side1', side(19.95)) + own('loft/side2', side(27.65)) + sitting(m, own)
      + piece(17.36, 14.47, 23.62, 17.5, PAPER, 0) + piece(17.8, 14.8, 23.2, 17.2, WATER, 1.1) + oval(18.5, 16, 0.1) + shower(23.67, P.steam.y[0], 27.67, 17.5, [[23.67, P.steam.y[0], 23.67, 17.5], [23.67, P.steam.y[0], 27.67, P.steam.y[0]]])
      + counter(37.5, 25.25, 44.58, 27.3) + piece(38, 25.6, 39.9, 26.95, WATER, 0.12) + oval(38.95, 25.72, 0.09, 0.09, LINE) + rect(28.09, 14.68, 31.59, 16.06, SHELF, { stroke: FAINT }) + piece(52.55, 28.65, 54.96, 30.55, PAPER) + line(53.2, 28.65, 53.2, 30.55);
  },
];

// The porches around the first floor, and the ground floor's steps.
function porches(own) {
  const post = (x, y, r) => rect(x - r, y - r, x + r, y + r, PAPER, { stroke: INK, 'stroke-width': 1.4 }), [a, b] = [13.835, 19.335], pave = (d) => tag('path', { d, fill: '#f3f3f0', stroke: FAINT }), chair = (x, y) => put(x, y, 0, piece(-1.02, 0, 1.02, 2.2, PAPER, 0.15) + piece(-0.7, 0.45, 0.7, 2.1, SOFT, 0.15));
  const front = pave(`M${n(0)} ${n(51.6)}H${n(33)}V${n(57.1)}H${n(0)}Z`) + [57.1, 58.1].map((y) => rect(a, y, b, y + 1, '#f3f3f0', { stroke: FAINT })).join('') + PLACES.map((x) => post(x, COLUMN, 0.72)).join('') + PORCH_SEATS.flatMap((x) => [x - 1.85, x + 1.85]).map((x, i) => own(`porch chairs/chair${i + 1}`, chair(x, 52.4))).join('') + PORCH_SEATS.map((x, i) => own(`porch chairs/table${i + 1}`, oval(x, 53.4, 0.6))).join('');
  const rear = pave(`M${n(0)} ${n(0.4)}V${n(-13.77)}H${n(16.01)}V${n(-5)}H${n(15.16)}V${n(0.4)}Z`) + line(0, -6, 15.16, -6, FAINT, { 'stroke-dasharray': '8 5' }) + [0, 1].map((k) => rect(10.17, -1.17 * (k + 1), 15.16, -1.17 * k, '#f3f3f0', { stroke: FAINT })).join('') + post(1, -4.44, 0.33) + own('patio furniture/table1', oval(6.5, -1.4, 1.2)) + [[4.2, 270], [8.8, 90]].map(([x, way], i) => own(`patio furniture/chair${i + 1}`, put(x + (way === 90 ? 0.9 : -0.9), -1.4, way, DRAW.chair(1.7, 1.7)))).join('') + own('patio furniture/grill1', piece(0.75, -13.29, 5.45, -11.26, PAPER, 0.15) + line(1.7, -13.29, 1.7, -11.26) + line(4.5, -13.29, 4.5, -11.26)) + own('fire pit/pit1', oval(13.7, -11.5, 10 / 12) + oval(13.7, -11.5, 0.7)) + own('shoe bench/box1', piece(13.66, -4.98, 15.03, -3.02, SHELF));
  return front + rear + words(16.6, 55.2, 'PORCH', 16, { 'letter-spacing': 1.4, fill: '#59636a' }) + words(8.6, -9, 'PATIO', 16, { 'letter-spacing': 1.4, fill: '#59636a' });
}

export const SMALL = ['Linen closet', 'Guest washer and dryer']; // no space for their size
const label = (r) => {
  const [x, y] = SPOTS[r.name] ?? [r.plan ? r.plan[0] : 0, 0], big = r.area > 90, size = !SMALL.includes(r.name) && /^\d+'-\d+" x/.test(r.plan ?? '') ? r.plan.replace(' x ', ' × ') : ''; return words(x, y, (NAMES[r.name] ?? r.name).toUpperCase(), big ? 20 : SMALL.includes(r.name) ? 14 : 16, { 'font-weight': 600, 'letter-spacing': 1 }) + (size ? words(x, y + (big ? 0.92 : 0.75), size, big ? 17 : 14, { fill: '#59636a' }) : '');
};

// The house as the page opens.
export const home = () => measure(chosen(defaults()));
export function floorplan(level, m = home(), layout = OPENING.layout) {
  const { own, missed } = arranged(m, layout), { P, rooms } = m, [top, bottom] = VIEW[level], mine = rooms.filter((r) => r.floor === level), sq = (v) => Math.round(v).toLocaleString('en-US');
  const area = [`${sq(P.cellar.living)} sq ft finished, ${sq(P.cellar.unfinished)} unfinished`, `${sq(P.living[0])} sq ft`, `${sq(P.living[1])} sq ft, ${sq(P.living[0] + P.living[1])} with the first floor`][level], w = n(WIDE), h = n(bottom - top);
  const parts = [level === 1 ? porches(own) : '', floors(mine), furniture(m, level, own), FIXED[level](P, own, m), STAIRS[level](), walls(P, level, mine)].join('\n');
  const lost = missed().filter((id) => !UNDRAWN.test(id) && m.movable.find((q) => q.id === id)?.level === level); if (lost.length) throw new Error(`The floor plan doesn't draw ${lost.join(', ')}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(LEFT)} ${n(top)} ${w} ${h}" width="${w}" height="${h}" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" fill="none" stroke-linejoin="round">
<title>${['Basement', 'First floor', 'Second floor'][level]}</title>
<defs><pattern id="wood" width="${n(4)}" height="16" patternUnits="userSpaceOnUse"><path fill="#f8f3ea" d="M0 0H96V16H0Z"/><path stroke="#ece3d3" d="M0 .5H96M0 8.5H96M20.5 0V8M68.5 8V16"/></pattern><pattern id="tile" width="24" height="24" patternUnits="userSpaceOnUse"><path fill="#f0f4f5" d="M0 0H24V24H0Z"/><path stroke="#dbe4e7" d="M0 .5H24M.5 0V24"/></pattern></defs>
<path fill="${PAPER}" d="M${n(LEFT)} ${n(top)}h${w}v${h}h${-w}Z"/>
${parts}
<g fill="${INK}" paint-order="stroke" stroke="${PAPER}" stroke-width="4.5">${mine.filter((r) => NAMES[r.name] || SPOTS[r.name]).map(label).join('')}</g>
<text x="${n(LEFT + WIDE - 1)}" y="${n(top + 1.1)}" text-anchor="end" font-size="22" fill="#59636a">${area}</text>
</svg>
`;
}

export function write() { PLANS.forEach((name, level) => writeFileSync(new URL(`../../assets/images/plans/${name}`, import.meta.url), floorplan(level))); console.log('Wrote the floor plans'); }
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) write();
