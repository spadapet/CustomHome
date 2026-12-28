// Writes measurements.html from the model's own sizes. `build.mjs` runs this too.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { measure } from './measure.mjs';
import { BRICK, CEIL, GARAGE_FLOOR, GRADE, LOT, PATIO, STREET, STUD } from './plan.js';
import { HIGH, REACH, SHELF } from './pieces.js';
import { BIKE_SHELVES, TOOLS } from './tools.js';
import { GATES, PAVED, SIDE_WALK, STRIP, YARD } from './fence.js';
import { RACK } from './firewood.js';
import { garden } from './garden.js';
import { wellsOf } from './wells.js';
import { units } from './airconditioners.js';
import { opening } from './designs.js';
import { defaults } from './house.js';

const FRACTION = ['', ' 1/4', ' 1/2', ' 3/4'];
const parts = (v, step) => { const n = Math.round(v * 12 * step) / step, whole = Math.floor(n + 1e-9); return [whole, FRACTION[Math.round((n - whole) * 4)]]; };
const inch = (v) => { const [n, f] = parts(v, 4); return `${n}${f}"`; }; // to a quarter inch
const feet = (v, step = 2) => { const [n, f] = parts(v, step); return `${Math.floor(n / 12)}'-${n % 12}${f}"`; }; // to a half inch
const by = (...v) => v.map((v) => feet(v)).join(' x ');
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (all) => (all.length < 3 ? all.join(' and ') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);
const sum = (all, f) => all.reduce((n, v) => n + f(v), 0);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const id = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
// Collects what matches, keeping the order they were found in.
const group = (all, key) => { const m = new Map(); for (const v of all) { const k = key(v); m.set(k, [...(m.get(k) ?? []), v]); } return [...m.values()]; };

const row = ([head, ...cells]) => `<tr><th scope="row">${head}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
const table = (heads, rows, total) => `<div class="measure-scroll"><table class="measure"><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>\n${rows.map(row).join('\n')}\n</tbody>${total ? `<tfoot>${row(total)}</tfoot>` : ''}</table></div>`;
const facts = (rows) => `<table class="measure facts"><tbody>\n${rows.filter(Boolean).map(row).join('\n')}\n</tbody></table>`;

// ---- Windows ----
const TYPES = [['crank', 'Crank', 'Opens with a handle'], ['picture', 'Picture', 'Fixed glass'], ['high', 'High picture', 'Fixed glass, sill at 5 ft or higher'], ['front', 'Tall front', 'Fixed glass, nearly to the floor']];
// One entry for each sash, since two or three stand side by side in most openings.
const sashes = (w) => Array.from({ length: w.units }, (_, i) => {
  const front = w.kind === 'picture', wide = (w.b - w.a) / (front ? 1 : w.units), type = front ? 'front' : w.opens?.includes(i) ? 'crank' : w.s >= 5 ? 'high' : 'picture';
  return { type, front, wide, high: w.h - w.s, sill: w.s, head: w.h, floor: w.floor, room: w.rooms[0].name };
});
const typeName = (type) => TYPES.find(([t]) => t === type)[1];
const sashSize = (s) => by(s.wide, s.high) + (s.front ? ' for all three' : ''); // the three front windows are one wide frame

// ---- Doors ----
const DOOR = { entry: 'Front double door', glassDoor: 'Glass patio door', glassDoors: 'Glass patio doors', slabDoor: 'Garage side door', garage: 'Garage door', door: 'Single door', pair: 'Double door', pocket: 'Pocket door', cased: 'Open doorway, no door' };
const doorName = (d) => (d.kind === 'pair' && d.glass ? 'Double glass door' : DOOR[d.kind]);
const doorSize = (d) => by(d.b - d.a, d.kind === 'entry' ? d.bar ?? 8 : d.h - d.s);
const beyond = (d, room) => d.rooms.find((r) => r !== room)?.name ?? (d.kind.startsWith('glassDoor') ? 'Patio' : 'Outside');

// ---- Cabinets ----
const STANDARD = 3 / 12;
function cabinets(room) {
  const boxes = [];
  for (const c of room.notes.filter((n) => n.kind === 'cabinet').sort((a, b) => a.z1 - b.z1)) {
    const under = boxes.find((b) => b.drawers && !b.joined && c.doors && Math.hypot(b.at[0] - c.at[0], b.at[1] - c.at[1]) < 0.01 && Math.abs(b.w - c.w) < 0.01); // drawers with doors above them are one tall cabinet
    if (under && c.z1 < 7) { under.z2 = c.z2; under.joined = true; under.gap = c.z1 - under.z1 > 3; } else boxes.push({ ...c });
  }
  const bath = room.notes.some((n) => n.kind === 'vanity');
  return boxes.map((c) => {
    const low = c.z1 < 0.6, top = c.z2 > 8.8, name = c.joined ? (c.gap ? 'Tall oven cabinet' : 'Tall linen cabinet') : low ? `${bath ? 'Vanity' : 'Base'}, ${c.sink ? 'sink' : c.drawers ? count(c.drawers, 'drawer') : count(c.doors, 'door')}` : top ? 'Top cabinet, to the ceiling' : 'Wall cabinet';
    return { room: room.name, name, w: c.w, h: (top ? CEIL : c.z2) - (low ? 0 : c.z1), d: c.deep, z1: c.z1, low, order: low ? 0 : top ? 2 : 1 };
  });
}
const standard = (w) => inch(Math.floor((w + 0.02) / STANDARD) * STANDARD);

// ---- Closets ----
const INSIDE = { long: 'long hanging', dresses: 'long hanging for dresses', double: 'double hanging', combo: 'hanging over 3 baskets', folded: '4 shelves over 3 baskets', baskets: '3 pull-out baskets', shelves: 'shelves', shoes: 'shoe shelves', empty: 'open shelves', linens: 'linen shelves' };
const LONG = (kind) => kind === 'long' || kind === 'dresses';
const inside = (c) => c.sections.map(([w, kind]) => (c.corner ? `Corner, ${c.corner.map(inch).join(' x ')} along the walls, ${INSIDE[kind]}; ${inch(c.corner[1] - c.deep)} open beside the rods` : `${inch(w)} ${INSIDE[kind]}${LONG(kind) ? `, ${inch(c.rods[0] - c.below)} from rod to ${c.below ? 'shoe shelf' : 'floor'}` : ''}`)).join('<br>');
const rods = (c) => sum(c.sections, ([w, kind]) => w * ({ long: 1, dresses: 1, combo: 1, double: 2 }[kind] ?? 0));

// The lines in a room's box beyond its size, windows and doors.
function extras(room, all) {
  const get = (kind) => room.notes.filter((n) => n.kind === kind), one = (kind) => all.find((n) => n.kind === kind), rows = [], boxes = cabinets(room);
  if (boxes.length) rows.push(['Cabinets', boxes.length]);
  const uppers = boxes.filter((c) => c.order === 1).map((c) => c.z1), low = uppers.length ? Math.min(...uppers) : null;
  const counters = room.name === 'Kitchen' ? all.filter((n) => n.kind === 'counter' && !n.at) : get('counter');
  for (const c of counters) {
    rows.push([c.name, `${inch(c.top)} high, ${inch(c.deep)} deep, ${feet(c.long)} long`]);
    if (low && c.name !== 'Sink counter') rows.push([`${c.name} to cabinets above`, inch(low - c.top)]);
  }
  if (room.name === 'Kitchen') {
    const h = one('hood'), t = one('tall'), i = one('island'), d = all.find((n) => n.kind === 'dishwasher' && !n.at), s = all.find((n) => n.kind === 'sink' && !n.at);
    rows.push(['Cooktop', `${inch(h.cooktop)} wide`], ['Hood', `${inch(h.w)} wide, ${inch(h.deep)} deep`], ['Counter to hood', inch(h.gap)], ['Floor to hood', inch(h.z)]);
    rows.push([s.name, `${inch(s.w)} wide`], [d.name, `${inch(d.w)} wide`], ['Fridge and freezer', `${inch(t.fridge[0])} wide each, ${inch(t.fridge[1])} high`], ['Ovens', `${inch(t.ovens[0])} wide, ${inch(t.ovens[1])} high for both, bottom ${inch(t.ovens[2])} from the floor`], ['Oven and fridge wall', `${feet(t.long)} long, ${inch(t.deep)} deep`]);
    rows.push(['Island', `${by(i.deep, i.long)}, ${inch(i.top)} high`], ['Island seating overhang', inch(i.seating)], ['Island to cooktop counter', inch(i.cooktop)], ['Island to sink counter', inch(i.sink)], ['Island to oven wall', inch(i.tall)]);
  }
  for (const s of get('sink')) rows.push([s.name, `${inch(s.w)} wide`]);
  for (const d of get('dishwasher')) rows.push([d.name, `${inch(d.w)} wide, ${inch(d.h)} high`]);
  if (room.name.startsWith('Prep')) {
    const p = one('pantry'); rows.push(['Pantry shelves', `${feet(p.long)} long, ${inch(p.deep)} deep, ${p.bays} bays ${inch(p.bay)} wide and one ${inch(p.cleaning)} wide for cleaning tools`], ['Pantry shelf heights', p.shelves.map(inch).join(', ')], ['Room for the vacuum, wet mop and broom', `${inch(p.vacuum)} high`], ['Room for the robot vacuum', `${inch(p.robot)} high`]);
  }
  if (room.name === 'Mud room') {
    const c = one('cubbies'), j = one('jackets');
    rows.push(['Cubbies', c.widths.length], ['Cubby width', `${inch(Math.min(...c.widths))} inside`], ['Cubby height', `${inch(c.hang)} from bench to shelf`], ['Cubby depth', inch(c.deep)], ['Bench height', inch(c.bench)], ['Shoe space under the bench', `${inch(c.shoes)} high`], ['Shelves above', `${list(c.shelves.map(inch))} from the floor, ${inch(c.shelfDeep)} deep`], ['Basket tower', `${inch(c.tower)} wide inside`], ['Whole storage wall', `${feet(c.long)} long, ${feet(c.high)} high`], ['Jacket rod', `${feet(j.long)} long, ${inch(j.high)} from the floor`]);
  }
  if (room.name === 'Family room') {
    const f = one('fireplace'); rows.push(['Fireplace opening', `${inch(f.opening[0])} wide, ${inch(f.opening[1])} high, ${inch(f.opening[2])} from the floor`], ['Fireplace wall', `${feet(f.wide)} wide, ${inch(f.deep)} deep`], ['Mantel height', `${inch(f.mantel)} to the ledge`]);
  }
  if (room.name === 'Foyer and hall') {
    const s = one('stairs'); rows.push(['Stairs', `${feet(s.wide)} wide, ${s.risers} steps up`], ['Each step', `${inch(s.rise)} rise, ${inch(s.run)} run`], ['Stair landing', `after ${s.landing} steps, ${inch(s.landing * s.rise)} up`]);
  }
  for (const v of get('vanity')) rows.push(['Vanity', `${v.product ? `${v.product}: ` : ''}${inch(v.w)} wide, ${inch(v.d)} deep, ${inch(v.top)} high`], ['Sinks', v.sinks], ['Vanity drawers', v.drawers], ['Trash can', `inside the sink door${v.sinks > 1 ? 's' : ''}, 8 quarts`]);
  for (const g of get('generator')) rows.push(['Steam generator', `${inch(g.w)} wide, ${inch(g.h)} high, ${inch(g.d)} deep, with ${inch(g.side)} clear at each end`]);
  for (const s of get('shower')) rows.push(['Shower', `${by(s.w, s.d)}${s.seat ? ', with a bench across the end' : s.stool ? `, with a built-in stool ${by(...s.stool)}` : ''}`], ...(s.steam ? [['Steam shower ceiling', `${inch(s.steam.ceiling[1])} high at the glass, sloping to ${inch(s.steam.ceiling[0])} at the wall`], ['Shower bench', `${inch(s.steam.seat[0])} deep, ${inch(s.steam.seat[1])} high`], ['Half walls behind the bench and beside the tub', `${inch(s.steam.half)} high, with glass from there to the ceiling`], ['Shower door', `${inch(s.door)} wide, opens out, sealed on all four sides`], ['Glass panel over the door', `${inch(s.steam.over)} high with its frame, tilts open to let steam out`], ['Hand shower at the bench', `slides from ${inch(s.steam.bar[0])} to ${inch(s.steam.bar[1])} from the floor`]] : []), ['Shower glass', `${inch(s.glass)} high`], ['Shower head', `${inch(s.head)} from the floor`]);
  for (const t of get('tub')) rows.push(['Tub', `${by(t.long, t.deep)}, rim ${inch(t.rim)} high${t.product ? `, like ${t.product}` : ''}`], ['Tile around the tub', `${inch(t.tile)} high`]);
  const [w] = get('washer'); if (w) rows.push(['Washer and dryer', `${inch(w.w)} wide, ${inch(w.d)} deep, ${inch(w.h)} high each${room.name.startsWith('Guest') ? ', stacked' : ''}`]);
  if (room.name === 'Garage') {
    rows.push(['Floor', `${inch(-GARAGE_FLOOR)} below the house floor`], ['Ceiling', `${feet(CEIL - GARAGE_FLOOR)} above the garage floor`], ['Tool wall', `${feet(TOOLS.wide)} long; shelves ${list(TOOLS.shelves.map(inch))} from the garage floor, ${inch(TOOLS.deep)} deep`], ['Bike shelves', `${feet(BIKE_SHELVES.wide)} long; ${list(BIKE_SHELVES.shelves.map(inch))} from the garage floor, ${inch(BIKE_SHELVES.deep)} deep`]);
  }
  const closets = get('closet'); if (closets.length) { const hang = sum(closets, rods); rows.push(['Closet shelving', closets.map((c) => `${feet(c.long)} long, ${inch(c.deep)} deep`).join('<br>')]); if (hang) rows.push(['Hanging rod', `${feet(hang)} in all`], ['Hanging rod height', `${list([...new Set(closets.flatMap((c) => c.rods).map(inch))])} from the floor`]); const long = sum(closets, (c) => sum(c.sections, ([w, kind]) => (LONG(kind) ? w : 0))); if (long) rows.push(['For long clothes', `${feet(long)} of that`]); }
  return rows;
}

function roomBox(room, all) {
  const glass = room.windows.flatMap(sashes), size = room.name === 'Upstairs hall' ? 'Open to the loft and stairs' : by(room.wide, room.long);
  return `<section class="measure-room" id="${id(room.name)}"><h4>${room.name}</h4>${facts([
    ['Size', size], ['Floor area', `${Math.round(room.area)} sq ft${{ Garage: ', with the bike space', 'Foyer and hall': ', with the stairs', 'Upstairs hall': ', with the stair opening', 'Guest room': ', with its entry' }[room.name] ?? ''}`],
    ['Windows', glass.length ? `${glass.length}<br>${group(glass, (s) => s.type + sashSize(s) + s.sill).map((g) => `${g.length} ${typeName(g[0].type).toLowerCase()}, ${sashSize(g[0])}`).join('<br>')}` : 'None'],
    ['Doors', room.doors.map((d) => `${beyond(d, room)}: ${doorSize(d)}${d.kind === 'cased' ? ', open' : ''}`).join('<br>') || 'None'],
    ...extras(room, all),
  ])}</section>`;
}

export function page() {
  const m = measure(opening(defaults())), { P, rooms, notes } = m, glass = m.windows.flatMap(sashes), boxes = rooms.flatMap(cabinets), floors = [1, 2, 0], floorName = { 0: 'Basement', 1: 'First', 2: 'Second' }, real = m.doors.filter((d) => d.kind !== 'cased'), area = [...P.living, P.cellar.living].map(Math.round), under = P.cellar;
  const stairs = notes.find((n) => n.kind === 'stairs'), spots = rooms.flatMap((r) => r.notes.filter((n) => n.kind === 'closet').map((c) => ({ ...c, room: r }))), cubbies = notes.find((n) => n.kind === 'cubbies');
  const span = (key, near, far) => { const all = P.ext1.filter((w) => w.side === key).map((w) => w.f); return key === near ? Math.min(...all) : Math.max(...all); };
  const wide = span('S') - span('N', 'N') + 2 * BRICK, deep = span('W') - 0.33 + 2 * BRICK;
  const jump = [['rooms', 'Rooms'], ['windows', 'Windows'], ['doors', 'Doors'], ['cabinets', 'Cabinets'], ['closets', 'Closets'], ['outside', 'Outside']];
  const doorRows = group([...m.doors].sort((a, b) => (a.floor || 3) - (b.floor || 3)), (d) => `${d.floor}${doorName(d)}${doorSize(d)}`);
  const body = `<h1 id="measurements">Measurements</h1>
<p>Every size here is read from the <span><a href="home-3d/index.html">3D model</a></span>, with the choices it opens with. They are finished sizes for planning and quotes. Window and door makers and the builder set the rough openings, so confirm each size before ordering or building.</p>
<p class="measure-jump">${jump.map(([a, name]) => `<a href="#${a}">${name}</a>`).join(' ')}</p>
<h2 id="house">The house</h2>
${facts([
    ['Living area', `${sum(area, (v) => v).toLocaleString('en-US')} sq ft: ${area[0].toLocaleString('en-US')} first floor, ${area[1].toLocaleString('en-US')} second floor, ${area[2].toLocaleString('en-US')} finished basement`],
    ['Unfinished basement', `${Math.round(under.unfinished)} sq ft, the storage and furnace room`],
    ['Flooring', Object.entries({ hardwood: 'hardwood', bath: 'bathroom tile', tile: 'other tile (mud room, laundry and mechanical room)', vinyl: 'luxury vinyl in the basement' }).map(([k, name]) => `${Math.round(m.flooring[k]).toLocaleString('en-US')} sq ft ${name}`).join(', ') + '. Floor only, with what is under cabinets and tubs, without stairs or cutting waste.'],
    ['House, outside of brick', `${by(wide, deep)}, plus the dining room and dormers`],
    ['Windows', `${glass.length}: ${list(TYPES.map(([t, name]) => `${glass.filter((s) => s.type === t).length} ${name.toLowerCase()}`))}`],
    ['Doors', `${real.length}, all ${feet(8)} high except the front door, and ${count(m.doors.length - real.length, 'open doorway')}`],
    ['Cabinets', `${boxes.length}, not counting closets or cubbies`],
    ['Ceilings', `${feet(CEIL)} on all three floors, ${feet(CEIL - GARAGE_FLOOR)} in the garage`],
    ['Floor to floor', feet(m.FLOOR2, 4)],
    ['Stairs', `${stairs.risers} steps, ${inch(stairs.rise)} rise, ${inch(stairs.run)} run, ${feet(stairs.wide)} wide`],
    ['First floor above the ground', inch(-GRADE)],
    ['Roof', `30&deg; slope, top ${feet(m.ridge - GRADE)} above the ground`],
    ['Walls', `${inch(STUD + BRICK)} thick outside with brick, ${inch(0.42)} inside`],
    ['Trim', '8" baseboards, 3 1/2" around doors'],
  ])}
<h2 id="rooms">Rooms</h2>
<p>Sizes are wall to wall, side to side and then front to back. Ceilings are ${feet(CEIL)} except in the garage and over the stairs.</p>
${floors.map((f) => `<h3>${f ? `${floorName[f]} floor` : 'Basement'}</h3>\n<div class="measure-rooms">\n${rooms.filter((r) => r.floor === f).map((r) => roomBox(r, notes)).join('\n')}\n</div>`).join('\n')}
<h2 id="windows">Windows</h2>
<p>Windows that stand side by side are counted one by one. Sill and top are measured from that floor.</p>
${table(['Type', 'What it is', 'First floor', 'Second floor', 'Basement', 'Total'], TYPES.map(([t, name, what]) => [name, what, ...floors.map((f) => glass.filter((s) => s.type === t && s.floor === f).length), glass.filter((s) => s.type === t).length]), ['Total', '', ...floors.map((f) => glass.filter((s) => s.floor === f).length), glass.length])}
${table(['Room', 'Type', 'Count', 'Each, width x height', 'Sill', 'Top'], group(rooms.flatMap((r) => r.windows).flatMap(sashes), (s) => s.room + s.type + sashSize(s) + s.sill).map((g) => [g[0].room, typeName(g[0].type), g.length, sashSize(g[0]), feet(g[0].sill), feet(g[0].head)]))}
<h2 id="doors">Doors</h2>
<p>Widths are the whole opening, so each side of a double door is half.</p>
${table(['Type', 'Floor', 'Width x height', 'Count', 'Where'], doorRows.map((g) => [doorName(g[0]), floorName[g[0].floor], doorSize(g[0]), g.length, [...new Set(g.map((d) => `${d.rooms[0].name} to ${beyond(d, d.rooms[0]).toLowerCase()}`))].join('<br>')]), ['Total', '', '', m.doors.length, ''])}
<h2 id="cabinets">Cabinets</h2>
<p>Heights of base cabinets include the toe kick, and depths include the doors. The last column is the widest standard cabinet that fits each space; fillers take up the rest.</p>
${table(['Room', 'Cabinets'], group(boxes, (c) => c.room).map((g) => [g[0].room, g.length]), ['Total', boxes.length])}
${table(['Room', 'Cabinet', 'Count', 'Width', 'Height', 'Depth', 'Standard width'], group([...boxes].sort((a, b) => rooms.findIndex((r) => r.name === a.room) - rooms.findIndex((r) => r.name === b.room) || a.order - b.order), (c) => [c.room, c.name, inch(c.w), inch(c.h), inch(c.d)].join()).map((g) => [g[0].room, g[0].name, g.length, inch(g[0].w), inch(g[0].h), inch(g[0].d), standard(g[0].w)]))}
<h2 id="closets">Closets</h2>
<p>High rods are ${inch(HIGH - 0.24)} from the floor and low rods ${inch(SHELF - 0.24)}. In bedrooms 2, 3, 4 and 5 the rods for dresses are lower, at ${inch(REACH)}, with one more shelf at ${inch(REACH + 0.24)}. The top shelves in all of them are at ${inch(HIGH)} and ${inch(HIGH + 1)}.</p>
${table(['Closet', 'Room size', 'Shelving', 'Depth', 'Sections, clear width'], spots.map((c, i) => [spots[i - 1]?.room === c.room ? '' : c.room.name, spots[i - 1]?.room === c.room ? '' : by(c.room.wide, c.room.long), feet(c.long), inch(c.deep), inside(c)]))}
<p>The mud room also has ${cubbies.widths.length} cubbies, listed with the <a href="#mud-room">mud room</a>.</p>
<h2 id="outside">Outside</h2>
${facts([
    ['Lot', `${by(LOT.right - LOT.left, LOT.front - LOT.back)}, from the county map`],
    ['House to the lot line', `front ${feet(LOT.front - 52)}, back ${feet(-LOT.back)}, left ${feet(-LOT.left)}, garage side ${feet(LOT.right - 56)}`],
    ...[['Roof coverage', 'roof', 'with eaves and porches'], ['Building coverage', 'buildings', 'without open porches and eaves'], ['Impervious coverage', 'hard', 'roofs and paving'], ['Front yard paving', 'front', 'in front of the front wall']]
      .map(([name, k, what]) => { const { area, share, limit } = m.cover[k]; return [name, `${Math.round(area).toLocaleString('en-US')} sq ft, ${(share * 100).toFixed(1)}%${limit ? ` of the ${limit * 100}% allowed` : ''}, ${what}`]; }),
    ['Sidewalk', `${feet(STREET.walk[1] - STREET.walk[0])} wide, ${feet(STREET.walk[0] - LOT.front)} outside the lot line`],
    ['Back patio', by(PATIO.x - P.d + (P.lowPatio ? 0.34 - STRIP.inner.left : 0.44), 0.1 - PATIO.y)],
    [garden(P).beds.length > 1 ? 'Vegetable beds' : 'Vegetable bed', garden(P).beds.map((w) => by(w, garden(P).deep)).join(' and ')],
    ['Walkway to the back patio', `${feet(garden(P).path)} wide along the garden, ${feet(garden(P).beside)} along the dining room`],
    ['Walkway on the garage side', `${feet(GATES[0].b - 56)} wide in front of the gate, ${feet(PAVED - 56)} behind it`],
    ['Walkway on the left side', `${feet(SIDE_WALK)} wide along the house`],
    ['Fence', `${feet(YARD.high)} high, ${feet(YARD.right - YARD.left)} side to side, ${feet(-YARD.back)} behind the house`],
    ['Pavers along the fence', `${feet(STRIP.wide)} wide around the back yard`],
    ['Fence gates', GATES.map((g) => `${feet(g.b - g.a)} ${g.pair ? 'double' : 'single'}`).join(' and ')],
    ['Firewood rack', `${inch(RACK.wide)} wide, ${inch(RACK.deep)} deep, ${inch(RACK.high)} high`],
    ['Two air conditioners', (({ size, wall, apart }) => `${by(size, size)} each, ${inch(wall)} from the brick and ${inch(apart)} apart`)(units(P))],
    ['Basement window wells', wellsOf(P).map((w) => `${by(w.b - w.a - 0.7, w.out - 0.35)} inside, with a ladder`).join('<br>')],
    ['Garage doors', `${m.doors.filter((d) => d.kind === 'garage').length}, ${doorSize(m.doors.find((d) => d.kind === 'garage'))} each`],
  ])}`;
  // The head, menus and footer are the doors page's.
  const shell = readFileSync(new URL('../../doors.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n').replaceAll('class="nav-link active"', 'class="nav-link"').replaceAll('class="nav-link" href="measurements.html"', 'class="nav-link active" href="measurements.html"');
  return shell.replace('style.css?v=room-photos-wide', 'style.css?v=measurements').replace(/<title>[^<]*<\/title>/, '<title>Measurements | Spada Custom Home</title>').replace(/(<meta name="description" content=")[^"]*/, '$1Sizes and counts for every room: windows, doors, cabinets, counters, cubbies and closets.')
    .replace(/<div class="crumb">[^]*?<\/article>/, () => `<div class="crumb"><a href="index.html">Home vision</a> / Measurements</div><article class="content measurements">\n${body}\n</article>`);
}

export function write() { writeFileSync(new URL('../../measurements.html', import.meta.url), page()); console.log('Wrote measurements.html'); }
if (import.meta.url === pathToFileURL(process.argv[1]).href) write();
