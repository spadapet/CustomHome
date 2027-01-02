// Fills the tables of house-design.md from the model's own data. `build.mjs` runs this too.
// The words between the tables are written by hand. Each table stands between `<!-- data:name -->` and `<!-- /data -->`.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { measure } from './measure.mjs';
import * as plan from './plan.js';
import { inside, outside } from './flooring.js';
import { defaults, HOUSE_WALLS, ROOFINGS } from './house.js';
import { FIREPLACES } from './fireplaces.js';
import { SEATING } from './seating.js';
import { SITTING } from './sitting.js';
import { RIGHT_ROOFS } from './roofs.js';
import { PORCH_CHAIRS } from './porchchairs.js';
import { CHANDELIERS } from './chandeliers.js';
import { OFFICE_DOORS, POWDER_WINDOWS } from './plan.js';
import { FLOOR_TILES, TILE_ROOMS } from './floortile.js';
import { FRONT_DOORS } from './frontdoors.js';
import { GARAGE_DOORS } from './garage.js';
import { COLUMN_SIZES, COLUMNS, PLACES } from './columns.js';
import { WINDOW_TRIMS } from './windowtrim.js';
import { HARDWARE } from './hardware.js';
import { DOOR_HANDLES } from './doorhandles.js';
import { LIGHT_STYLES } from './lights.js';
import { NUMBER_PLACES } from './housenumber.js';
import { DRESSING, LOOKS, STYLES } from './dormers.js';
import { DESIGNS, OPENING, opening as chosen } from './designs.js';
import { parse } from './arrange.js';
import { COLORS, DORMER_COLORS } from './colors.js';
import { PRODUCTS } from './products.js';
import { wellsOf } from './wells.js';
import { units } from './airconditioners.js';
import { hoseBibs } from './hosebibs.js';
import { cameras } from './cameras.js';
import { GATES, SIDE_WALK, STRIP, YARD } from './fence.js';
import { garden } from './garden.js';
import { RACK } from './firewood.js';

const FILE = new URL('../house-design.md', import.meta.url), FLOORS = ['Basement', 'First floor', 'Second floor'], Z = [plan.FLOOR0, 0, plan.FLOOR2];
const num = (v) => String(+(+v).toFixed(2)).replace('-0.00', '0'); // decimal feet
const inch = (v) => { const n = Math.round(v * 48) / 4; return `${Math.floor(n)}${['', ' 1/4', ' 1/2', ' 3/4'][Math.round((n % 1) * 4)]}"`; };
const feet = (v) => { const n = Math.round(Math.abs(v) * 24) / 2; return `${v < 0 ? '-' : ''}${Math.floor(n / 12)}'-${Math.floor(n % 12)}${n % 1 ? ' 1/2' : ''}"`; };
const by = (...v) => v.map(feet).join(' x ');
const span = (a, b) => `${num(a)} to ${num(b)}`;
const table = (heads, rows) => [heads, heads.map(() => '---'), ...rows].map((r) => `| ${r.map((c) => String(c ?? '').replaceAll('|', '/').trim()).join(' | ')} |`).join('\n');
const small = (all) => all.map(([k, v]) => `\`${k}\` ${v}`).join(', ');
const byGroup = (groups) => table(['Group', 'Choices (`id` name)'], Object.entries(groups).map(([g, all]) => [g, small(Array.isArray(all) ? all : Object.entries(all))]));
const titled = (o) => Object.entries(o).map(([k, v]) => [k, v]);

// ---- Which way a piece faces ----
const WAYS = ['front', 'front right', 'right', 'rear right', 'rear', 'rear left', 'left', 'front left'];
const faces = (turn) => { const d = ((Math.round((turn * 180) / Math.PI) % 360) + 360) % 360, k = Math.round(d / 45) % 8; return Math.abs(d - k * 45) < 2 || d > 358 ? WAYS[k] : `${WAYS[k]} (${d}°)`; };

// ---- Walls and openings ----
const rect = (w) => (Array.isArray(w) ? inside(w) : outside(w));
const KINDS = { window: 'window', picture: 'front picture window', entry: 'front door', glassDoor: 'glass door, outside', slabDoor: 'side door, outside', garage: 'garage door', door: 'door', pair: 'double door', pocket: 'pocket door', pockets: 'two pocket doors that meet in the middle', bypass: 'two sliding doors that pass each other', hatch: 'small door for passing groceries through', cased: 'open doorway' };
const axisOf = (w) => ((Array.isArray(w) ? w[0] === 'y' : w.side === 'N' || w.side === 'S') ? 'y' : 'x');
const opsOf = (w) => (Array.isArray(w) ? w[5] : w.ops) ?? [];
const TOWARD = { x: { 1: 'front', '-1': 'rear' }, y: { 1: 'right', '-1': 'left' } }, ALONG = { x: ['left', 'right'], y: ['rear', 'front'] };
function opening(w, o) {
  const axis = axisOf(w), notes = [];
  if (o.kind === 'window') notes.push(`${o.units} side by side`.replace(/^1 side by side/, '1 unit') + (o.units > 1 ? ' with a white post between' : ''), o.opens ? `cranks open: ${o.opens.map((i) => `${i + 1}`).join(' and ')}` : 'fixed');
  if (o.kind === 'picture') notes.push(`3 side by side with a white post between; cranks open below the bar: ${o.opens.map((i) => i + 1).join(' and ')}`); if (o.bar) notes.push('doors 6\'-8" high, arched window above');
  if (o.hinge) notes.push(`hinge at the ${ALONG[axis][o.hinge === 'a' ? 0 : 1]} end`);
  if (o.slide) notes.push(`slides into the wall toward the ${ALONG[axis][o.slide < 0 ? 0 : 1]} end`);
  if (o.swing) notes.push(`opens toward the ${TOWARD[axis][Math.sign(o.swing)]}${o.flat ? ', all the way back against the wall' : ''}`);
  if (o.glass) notes.push('glass'); if (o.frosted) notes.push((o.frosted.part < 1 ? `lower ${{ 50: 'half', 67: 'two thirds', 75: 'three quarters' }[Math.round(o.frosted.part * 100)]} ` : '') + ({ ribs: 'ribbed', stripes: 'frosted, with thinning stripes above' }[o.frosted.look] ?? 'frosted')); if (o.slit) notes.push('high short window just above the ground'); if (o.continued) notes.push('upper part of the stair window'); if (o.plain) notes.push('front window');
  if (o.style) notes.push(`style ${o.style}`);
  return [KINDS[o.kind], `${axis} ${span(o.a, o.b)}`, feet(o.b - o.a), num(o.s ?? 0), num(o.h), notes.join('; ')];
}
const wallsOf = (P, n) => [...P[`ext${n}`].map((w, i) => [`${n}${w.side}${i + 1}`, w]), ...P[`int${n}`].map((w, i) => [`${n}i${i + 1}`, w])];
const wallRow = (id, w) => {
  const [x1, x2, y1, y2] = rect(w), notes = [];
  if (!Array.isArray(w)) {
    notes.push(`outer, faces ${{ N: 'left', S: 'right', E: 'the rear', W: 'the front' }[w.side]}`);
    if (w.skin) notes.push({ concrete: 'concrete, no brick', clad: 'dormer cladding, no brick' }[w.skin] ?? 'its own dormer cladding'); else notes.push('brick or siding');
    if (w.e0 !== undefined) notes.push(`e0 ${num(w.e0)}`); if (w.e1 !== undefined) notes.push(`e1 ${num(w.e1)}`);
    if (w.top) notes.push(`skin up to z ${num(w.top)}`); if (w.bottom) notes.push(`from z ${num(w.bottom)}`);
  }
  return [id, span(x1, x2), span(y1, y2), notes.join('; ')];
};
const openings = (P, n) => wallsOf(P, n).flatMap(([id, w]) => opsOf(w).map((o) => [id, ...opening(w, o)]));

function optionChanges(base) {
  const lines = (P) => [0, 1, 2].flatMap((n) => wallsOf(P, n).flatMap(([, w]) => {
    const [x1, x2, y1, y2] = rect(w), place = `${FLOORS[n]}, ${Array.isArray(w) ? 'inner' : 'outer'} wall x ${span(x1, x2)}, y ${span(y1, y2)}`;
    return [place, ...opsOf(w).map((o) => { const [kind, at, , s, h, notes] = opening(w, o); return `${FLOORS[n]}, ${kind} at ${at} in the wall at ${axisOf(w) === 'x' ? `y ${span(y1, y2)}` : `x ${span(x1, x2)}`}, z ${s} to ${h}${notes ? ` (${notes})` : ''}`; })];
  }));
  const start = lines(base), out = [];
  for (const o of plan.OPTIONS) {
    const now = lines(plan.buildPlan({ ...defaults(), [o.id]: !o.on })), gone = start.filter((l) => !now.includes(l)), come = now.filter((l) => !start.includes(l));
    if (gone.length || come.length) out.push(`**\`${o.id}\` turned ${o.on ? 'off' : 'on'}**`, '', ...gone.map((l) => `- Out: ${l}`), ...come.map((l) => `- In: ${l}`), '');
  }
  return out.join('\n').trim();
}

// ---- Furniture ----
// What the pieces drawn by hand are, in the order they are drawn. Null leaves out small things that stand on another piece.
const SPOTS = {
  'dining room': ['Dining table, 6 ft x 3\'-4"'], 'dining light': ['Light over the dining table'], 'island light': ['Three brass domes over the island'], 'stair globes': ['Five white glass globes hanging over the stair landing'], ...Object.fromEntries([['', 3], [' 2', 5], [' 0', 1]].map(([k, n]) => [`ceiling lights${k}`, Array(n).fill('Two-tier ceiling light')])), 'dining wall lamps': ['Wall lamp beside the big window', 'Wall lamp beside the big window'],
  'prep kitchen': ['Counter along the rear wall, with cabinets under and over it'],
  pantry: ['Pantry shelves along the whole wall, in six bays, open to the floor at the small door to the garage'],
  'mud room': ['Cubbies and bench', ...Array(10).fill(null)],
  'kids study': ['Floor cushion'],
  library: ['Elliptical trainer', 'Blackboard, 6 ft x 4 ft'],
  'hall light': ['Two-tier drum light'],
  garage: ['Workbench with a pegboard', 'Lawn mower', 'Shop vac', 'Hanging rail with rakes and a snow shovel', 'Leaf blower, hung up', 'Bike, adult', 'Bike, teenager', 'Bike, adult', 'Bike, teenager', 'Bike, teenager', 'Snow blower'],
  'tool wall': ['Five pegboards with tools, sports and car washing things, and two shelves over them'],
  'bike shelves': ['Two high shelves over the bikes, with a rail of helmet hooks', 'Top shelf, over the bikes and the grocery door'],
  'sitting sectional': ['Sectional couch, the part along the left wall, mushroom', 'Sectional couch, the part along the front wall, mushroom', 'Side table with a lamp'], ...Object.fromEntries([['hotel', ['Small round table']], ['foot', ['Round coffee table']], ['vanity', ['Floor lamp', 'Round ottoman']], ['lounge', ['Round coffee table', 'Side table with a lamp']], ['library', ['Round coffee table', 'Floor lamp']], ['corner', ['Round coffee table', 'Side table with a lamp']], ['chaise', ['Chaise longue, mushroom', 'Floor lamp', 'Small round table']], ['view', ['Round coffee table']], ['den', ['Round coffee table', 'Side table with a lamp']], ['movie', ['Round coffee table']], ['nook', ['Small round table']]].map(([id, all]) => [`sitting ${id}`, all])),
  'master bedroom': [null, 'Steam generator, with two shelves over it'],
  loft: ['Side table with a lamp', 'Side table with a lamp', 'Coffee table'],
  'master bath and bath 2': ['Main shower head, on the end wall', 'Shower handle and bottle niche', 'Hand shower on a slide bar, beside the seat', 'Steam outlet', 'Steam control', 'Tub in its stone deck', 'Tub faucet'],
  laundry: ['Sink counter, folding counter over the machines, wall cabinets', 'Robot vacuum and mop in its dock', 'Laundry hamper on wheels', 'Furnace, with a duct to the ceiling'],
  'porch chairs': ['Porch chair', 'Porch chair', 'Small slatted table', 'Porch chair', 'Porch chair', 'Small slatted table'],
  'patio furniture': ['Round table, 30"', 'Armchair', 'Armchair', 'Gas grill'], 'fire pit': ['Portable fire pit, 20" across, unlit'],
  'shoe bench': ['Cedar shoe bench'],
  'patio heater': ['Electric heater, set into the porch ceiling'],
  'porch heaters': ['Electric heater, set into the porch ceiling', 'Electric heater, set into the porch ceiling'],
  furnace: ['Furnace', 'Water heater', 'Electric panel', 'Floor drain', 'Sump pit', 'Internet panel for the fiber'],
  'rec room': ['Coffee table', 'Side table with a lamp', 'Foosball table', 'Sewing table with a pegboard', 'Dress form', 'Haircut shelf', 'Barber chair'],
  'game table': ['Round card table'],
  'storage room': ['Storage shelves, 18 ft'],
  cans: ['Garbage can', 'Recycling can', 'Yard waste can'],
  firewood: ['Firewood rack with a roof'], 'ball locker': ['Cedar ball locker with a roof and a front of elastic cords'],
};
const OTHER = 'Other piece';
const HANGS = { long: 'long hanging', dresses: 'long hanging for dresses', double: 'double hanging', folded: '4 shelves over 3 baskets', small: '4 shelves over 5 low pull-out baskets', mixed: '3 shelves for pajamas over 4 low pull-out baskets and a deeper one at the bottom', trio: '3 shelves, 2 for pajamas, over 3 pull-out baskets', low: 'one low rod', upper: 'high rod over an empty shelf, 2 for pants and 1 for shorts', baskets: '3 pull-out baskets', narrow: '4 shelves over 5 pull-out baskets', shelves: 'shelves', shoes: 'shoe shelves', empty: 'open shelves', linens: 'linen shelves' };
const FABRIC = { boucle: 'cream boucle', couch: 'mushroom', board: 'white', casing: 'white', mantel: 'light oak', matteBlack: 'black' }, tint = (m) => FABRIC[m] ?? m;
const SIDES = { N: 'left', S: 'right', E: 'rear', W: 'front' };
const DETAILS = {
  bed: ([, , , o]) => ['Bed', `mattress ${by(o.w, o.l ?? 6.25)}; cover ${tint(o.cover)}`],
  nightstand: () => ['Nightstand', ''],
  bench: ([, , , w, m]) => ['Bench', `${feet(w)} wide${m ? `, ${tint(m)}` : ''}`],
  desk: ([, , , w, d, o]) => o?.crank ? ['Kids\' desk, IKEA RELATERA', `white, 35 3/8" x 23 5/8", set 29 1/2" high, crank on the ${o.crank > 0 ? 'right' : 'left'} as you face it`] : ['Desk', `${by(w, d)}${`, drawers on the ${(o?.drawers ?? 1) > 0 ? 'right' : 'left'} as you face it`}`],
  standingDesk: ([, , , n = 2]) => ['Sit/stand desk', n === 3 ? '72" x 30", three monitors' : '63" x 31 1/2", two monitors'],
  chair: ([, , , o]) => ['Chair', o?.m ? tint(o.m) : ''],
  deskChair: ([, , , m]) => ['Desk chair', m ? tint(m) : ''],
  sofa: ([, , , o]) => [o.n === 2 ? 'Love seat' : 'Sofa', `${by(o.w, o.d)}, ${o.n} seats${o.m ? `, ${tint(o.m)}` : ''}`],
  mediaConsole: ([, , , w, tv]) => ['Media console with a TV', `${feet(w)} wide, ${tv}" TV on the wall`],
  television: ([tv]) => ['TV on the wall', `${tv}"`],
  bookcase: ([, , , o]) => ['Bookcase', `${feet(o.w)} wide${o.h ? `, ${feet(o.h)} high` : ''}, ${o.rows} rows`],
  closet: ([, , , all, o]) => ['Closet shelving', `in order from the left as you face it: ${all.map(([w, k]) => `${inch(w)} ${HANGS[k]}`).join(', ')}; ${inch(o.d)} deep${o.reach ? `, rod at ${inch(o.reach)}` : ''}${o.window ? ', no shelves over the double rods, under the window' : ''}${o.blanket ? ', a blanket over the rod' : ''}`],
  closetCorner: ([, , , , [a, b], o]) => ['Closet corner, open L shape', `shelves ${inch(a)} along its own wall and ${inch(b)} along the next; ${HANGS[o.kind ?? 'double']}; ${inch(o.d)} deep${o.reach ? `, rod at ${inch(o.reach)}` : ''}${o.bedding ? (o.reach ? ', 3 shelves over it for a comforter, a blanket and a pillow' : ', 2 shelves over it for a comforter and a pillow') : ''}`],
  vanity: ([, , , w, d, all]) => ['Vanity', `${by(w, d)}; in order from the left as you face it: ${all.map(([k, n]) => `${n}" ${k}`).join(', ')}`],
  gavino: () => ['Vanity, Altair Gavino 36"', '36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right'],
  toilet: () => ['Toilet', ''],
  shower: ([x1, x2, y1, y2, o]) => { const side = (s) => (Array.isArray(s) ? `${SIDES[s[0]]} (${span(s[1], s[2])}${s[3] ? `, with a door at ${span(...s[3])}` : ''})` : SIDES[s]).replace(/\(NaN to NaN, |\(, /, '('); return [o.tub ? 'Tub and shower in one' : 'Shower', `${by(x2 - x1, y2 - y1)}; ${o.tub ? `tub 60" x 32" x 19" at the end with the head, then a ledge ${inch(x2 - x1 - 5)} long; glass: ${inch(o.tub)} on the tub's rim from the head's wall, then a door ${inch(o.door[1] - o.door[0])} wide, and more over the ledge` : `glass: ${o.glass.map(side).join(', ')}`}; tile: ${o.tiled.map(side).join(', ')}; head at ${num(o.head[0])}, ${num(o.head[1])}${o.seat ? `; built-in bench ${by(o.seat[1] - o.seat[0], o.seat[3] - o.seat[2])}, 1'-6" high, at ${span(o.seat[0], o.seat[1])}, y ${span(o.seat[2], o.seat[3])}` : ''}${o.controls ? `; hand shower on a slide bar at ${num(o.controls[0])}, ${num(o.controls[1])}, with the handle beside it` : ''}${o.bottles ? `; bottle niche at ${num(o.bottles[0])}, ${num(o.bottles[1])}` : ''}`]; },
  washer: ([, , , o]) => [o.dryer ? 'Dryer' : 'Washer', '28" x 34" x 39-3/4"'],
  washTower: () => ['Washer and dryer in one tower', '27" x 30-3/8" x 74-3/8", the dryer on top'],
  swivel: () => ['Round swivel chair', ''], armchair: ([, , , o]) => o?.wing ? ['Reading chair', 'high upholstered back, cream'] : ['Armchair', 'walnut frame with flat arms, cream cushions'],
  mirror: ([, w, a, b]) => ['Mirror', `${feet(w)} wide, from ${feet(a)} to ${feet(b)} up`],
  sconce: ([, z]) => ['Wall lamp', `${feet(z)} up`],
  towelRing: ([, z]) => ['Towel ring', `${feet(z)} up`],
  towelHook: ([, z]) => ['Towel hook', `${feet(z)} up`],
  paperHolder: () => ['Toilet paper holder', '26" up'], paperStand: () => ['Toilet paper stand', 'on the floor, its roll 26" up'],
};
const NO_FACE = ['shower'], CLOSETS = ['closet', 'closetCorner'];
function named(furniture) {
  const seen = {}, out = [];
  for (const p of furniture) {
    if (p.kind === 'wovenShade') continue; // on most windows, described in the text
    let name, note = '';
    if (p.kind === 'spot') { const i = (seen[p.section] = (seen[p.section] ?? -1) + 1); name = p.section ? SPOTS[p.section]?.[i] : 'Broom, on a clip in the pantry shelves'; if (name === null) continue; name ??= OTHER; }
    else [name, note] = DETAILS[p.kind](p.args);
    const turn = p.turn ?? (p.kind === 'swivel' ? Math.PI / 2 - p.args[3] : NO_FACE.includes(p.kind) ? null : p.args[2]);
    out.push({ ...p, name, note, face: turn === null || turn === undefined ? '' : faces(turn) });
  }
  return out;
}
const pieceRow = (p) => [p.name, span(p.min[0], p.max[0]), span(p.min[1], p.max[1]), span(p.min[2] - Z[p.level], p.max[2] - Z[p.level]), p.face, p.note];
const HEADS = ['Piece', 'x', 'y', 'Height above the floor', 'Faces', 'Details'];
function rooms(m, only) {
  const all = named(m.furniture), out = [];
  for (const n of [1, 2, 0]) {
    if (!only) out.push(`### ${FLOORS[n]}`, '');
    for (const r of m.rooms.filter((q) => q.floor === n && (!only || only.includes(q.name)))) { const list = all.filter((p) => p.level === n && p.room === r.name); if (list.length) out.push(`**${r.name}**`, '', table(HEADS, list.map(pieceRow)), ''); }
  }
  const out2 = all.filter((p) => !p.room); if (!only && out2.length) out.push('### Outside', '', 'Heights here are above the first floor.', '', table(HEADS, out2.map(pieceRow)), '');
  return out.join('\n').trim();
}

// ---- Colors ----
const shade = (c) => (c.hex ? `${c.name} ${c.hex}` : c.tones?.length ? `${c.name} (${c.mortar ? `joints ${c.mortar}, ` : ''}pieces ${c.tones.join(' ')})` : c.name); // "Same as" colors have none of their own
const shared = COLORS.entry, isShared = (c) => shared.some((s) => s.name === c.name && s.hex === c.hex);
const own = (lists) => table(['List', 'First color, the default', 'Colors of its own, besides the shared ones'], Object.entries(lists).map(([k, all]) => [k, all[0].name, all.filter((c) => !isShared(c)).map(shade).join('; ') || 'none']));

const setting = ([k, v]) => `${k} = ${v}`;
// The house with every option at its default beside the owner's own choices: amounts, and the rooms whose size is not the same.
function compare(drawn, own) {
  const sq = (v) => `${Math.round(v).toLocaleString('en-US')} sq ft`, part = (c) => `${num(c.share * 100)}% (limit ${num(c.limit * 100)}%)`, up = ({ P }) => P.living.reduce((n, v) => n + v, 0), size = (r) => r?.plan || 'none';
  const rows = [['First and second floor living area', (m) => sq(up(m))], ['Finished basement', (m) => sq(m.P.cellar.living)], ['Lot covered by buildings', (m) => part(m.cover.buildings)], ['Lot covered by roofs and paving', (m) => part(m.cover.hard)], ['Front yard paved', (m) => part(m.cover.front)]];
  return table(['What', 'Every option at its default', 'Custom home'], [...rows.map(([name, of]) => [name, of(drawn), of(own)]), ...drawn.rooms.map((r) => [r.name, size(r), size(own.rooms.find((q) => q.name === r.name))]).filter(([, a, b]) => a !== b)]);
}

// Every table by its name in house-design.md.
function tables() {
  const m = measure(), { P } = m, choices = defaults(), custom = measure(chosen(defaults()));
  const box = ({ min, max }) => [span(min.x + 28, max.x + 28), span(min.z + 26, max.z + 26), span(min.y, max.y)];
  const share = (c) => [num(c.share * 100), num(c.limit * 100)];
  return {
    levels: table(['Name in the source', 'z in feet', 'What it is'], [
      ['FLOOR0', num(plan.FLOOR0), 'basement floor'], ['CEIL0', num(plan.CEIL0), 'basement ceiling'], ['GRADE', num(plan.GRADE), 'grass around the house'], ['PAVER', num(plan.PAVER), 'top of the pavers'], ['GARAGE_FLOOR', num(plan.GARAGE_FLOOR), 'garage floor'], ['PORCHES', num(plan.PORCHES), 'front porch'],
      ['', '0', 'first floor'], ['CEIL', num(plan.CEIL), 'first floor ceiling'], ['FLOOR2', num(plan.FLOOR2), 'second floor'], ['PLATE2', num(plan.PLATE2), 'second floor ceiling, where the roof starts'], ['', num(m.ridge), 'highest ridge with the default roof, 38 ft at most above the grass'],
    ]),
    options: table(['`id`', 'Name in the panel', 'Default'], plan.OPTIONS.map((o) => [`\`${o.id}\``, o.title, o.on ? 'on' : 'off'])),
    choices: table(['Setting', 'Default'], Object.entries(choices).filter(([, v]) => typeof v !== 'object' && typeof v !== 'boolean').map(([k, v]) => [`\`${k}\``, String(v)])),
    totals: table(['What', 'Amount'], [
      ['First floor living area', `${Math.round(P.living[0])} sq ft`], ['Second floor living area', `${Math.round(P.living[1])} sq ft`], ['Finished basement', `${Math.round(P.cellar.living)} sq ft`], ['Unfinished basement', `${Math.round(P.cellar.unfinished)} sq ft`],
      ['Windows on the first floor, second floor and in the basement', [...P.windows, P.cellar.windows].join(', ')], ['Hardwood', `${Math.round(m.flooring.hardwood)} sq ft`], ['Bathroom tile', `${Math.round(m.flooring.bath)} sq ft`], ['Other tile', `${Math.round(m.flooring.tile)} sq ft`], ['Luxury vinyl in the basement', `${Math.round(m.flooring.vinyl)} sq ft`],
    ]),
    custom: compare(m, custom),
    coverage: table(['Share of the lot', 'Now, %', 'Limit, %'], [['Buildings', ...share(m.cover.buildings)], ['Roofs and paving (impervious)', ...share(m.cover.hard)], ['Paving in the front yard', ...share(m.cover.front)]]),
    rooms: [1, 2, 0].map((n) => `### ${FLOORS[n]}\n\n${table(['Room', 'Name on the plan', 'A point in it (x, y)', 'Clear width (x)', 'Clear depth (y)', 'Area', 'Printed size'], m.rooms.filter((r) => r.floor === n).map((r) => { const same = (q) => q.floor === n && q.label === r.label && q.plan === r.plan, l = P[`rooms${n}`].filter((q) => q[0] === r.label && q[3] === r.plan)[m.rooms.filter(same).indexOf(r)]; return [r.name, r.label, l ? `${num(l[1])}, ${num(l[2])}` : '', feet(r.wide), feet(r.long), `${Math.round(r.area)} sq ft`, r.plan && l ? r.plan : 'none']; }))}`).join('\n\n'),
    walls: [0, 1, 2].map((n) => `### ${FLOORS[n]}\n\n${table(['Wall', 'x', 'y', 'Notes'], wallsOf(P, n).map(([id, w]) => wallRow(id, w)))}`).join('\n\n'),
    openings: [0, 1, 2].map((n) => `### ${FLOORS[n]}\n\n${table(['Wall', 'Kind', 'From and to', 'Width', 'Sill', 'Head', 'Notes'], openings(P, n))}`).join('\n\n'),
    angled: table(['What', 'Value'], [['Point it is turned about', P.angled.pin.map(num).join(', ')], ['Turned by', `${num(P.angled.degrees)}°`], ['Before turning: x', span(P.angled.wall[3], P.angled.wall[4])], ['Before turning: y', span(P.angled.wall[1], P.angled.wall[2])], ...P.angled.wall[5].map((o) => ['Its door before turning', opening(P.angled.wall, o).filter(Boolean).join(', ')]), ['Its ends after turning', [3, 4].map((i) => plan.turned(P.angled, [P.angled.wall[i], (P.angled.wall[1] + P.angled.wall[2]) / 2]).map(num).join(', ')).join(' and ')]]),
    changes: optionChanges(P),
    furniture: rooms(m),
    appliances: table(['`id`', 'Model', 'Page', 'x', 'y', 'z'], m.appliances.map((a) => { const p = PRODUCTS[a.id]; return [`\`${a.id}\``, p ? `${p[0]} ${p[1]}` : 'none chosen', p?.[2] ?? '', ...box(a.box)]; })),
    site: table(['What', 'Value'], [
      ['Lot', `x ${span(plan.LOT.left, plan.LOT.right)}, y ${span(plan.LOT.back, plan.LOT.front)}`], ['Sidewalk', `y ${span(...plan.STREET.walk)}`], ['Near curb', `y ${span(...plan.STREET.curb)}`], ['Far curb', `y ${span(...plan.STREET.far)}`], ['Road surface', `z ${num(plan.STREET.road)}`], ['Driveway', `x ${span(...plan.DRIVE)}, from y 47 to the road`],
      ['Fence', `x ${num(YARD.left)} and ${num(YARD.right)}, y ${num(YARD.back)}, ${feet(YARD.high)} high`], ['Paver strip inside the fence', `${feet(STRIP.wide)} wide`], ['Left walk', `${feet(SIDE_WALK)} wide`], ...GATES.map((g) => ['Gate', `x ${span(g.a, g.b)}, y ${num(g.y)}, single`]),
      ['Air conditioners', (({ size, at }) => `x ${at.map((v) => span(v, v + size)).join(' and ')}, ${feet(size)} square`)(units(P))], ...wellsOf(P).map((w) => ['Window well', `${SIDES[w.side]} wall, ${w.side === 'N' || w.side === 'S' ? 'y' : 'x'} ${span(w.a, w.b)}, ${feet(w.out)} out, ladder`]),
      ['Garden', `${garden(P).beds.map((b) => by(b, garden(P).deep)).join(' and ')}, with a path ${feet(garden(P).path)} wide in front`], ['Firewood rack', `${by(RACK.wide, RACK.deep)}, ${feet(RACK.high)} high`], ['Porch columns, middles', `x ${PLACES.map(num).join(', ')}`],
      ...hoseBibs(P).map((h) => [`Hose bib, ${h.id}`, h.at.map(num).join(', ')]),
    ]),
    cameras: table(['Camera', 'x, y, z', 'Turned from the right toward the street', 'Tilted down'], cameras(P).map((c) => [c.id, c.at.map(num).join(', '), `${num(c.turn)}°`, `${num(c.down)}°`])),
    roofing: byGroup({ 'Roofing (`roofing`)': titled(ROOFINGS), 'Right dormer roof (`rightRoof`)': RIGHT_ROOFS, 'Walls (`siding`)': titled(HOUSE_WALLS), 'Fireplace (`fireplace`)': Object.values(FIREPLACES).flat(), 'Living room seating (`seating`)': Object.values(SEATING).flat(), 'Master bedroom sitting area (`sitting`)': Object.values(SITTING).flat(), 'Dining room chandelier (`chandelier`)': titled(CHANDELIERS), 'Office doors (`officeDoor`)': Object.values(OFFICE_DOORS).flat(), 'Powder room window (`powderWindow`)': Object.values(POWDER_WINDOWS).flat(), 'Front porch chairs (`porchChairs`)': Object.values(PORCH_CHAIRS).flat(), 'Floor tile (`floorTile`, for every tiled floor)': Object.values(FLOOR_TILES).flat(), 'Tiled rooms (each is `same`, or has a floor tile of its own)': Object.entries(TILE_ROOMS).map(([k, [name]]) => [k, name]), 'Outside lights (`lightStyle`)': titled(LIGHT_STYLES), 'House number (`numberPlace`)': titled(NUMBER_PLACES), 'Column size (`columnSize`)': Object.entries(COLUMN_SIZES).map(([k, [name, scale]]) => [k, `${name} (x${scale})`]) }),
    frontDoors: byGroup(FRONT_DOORS), garageDoors: byGroup(GARAGE_DOORS), columns: byGroup(COLUMNS), windowTrims: byGroup(WINDOW_TRIMS), hardware: byGroup(HARDWARE), doorHandles: byGroup(DOOR_HANDLES),
    dormerWalls: table(['Group', '`id` name'], [...new Set(Object.values(STYLES).map((s) => s.group))].map((g) => [g, small(Object.entries(STYLES).filter(([, s]) => s.group === g).map(([k, s]) => [k, s.name]))])),
    dressing: table(['Part', 'Name', 'Choices'], Object.entries(DRESSING).map(([k, [title, all]]) => [`\`${k}\``, title, small(Object.entries(all))])),
    looks: table(['Group', 'Look', 'Choices', 'Colors'], Object.entries(LOOKS).map(([k, l]) => [l.group, `\`${k}\` ${l.name}`, Object.entries(l.choices).map(setting).join(', '), Object.entries(l.colors).map(([a, v]) => `${a} = ${v && typeof v === 'object' ? JSON.stringify(v).replaceAll('"', '') : v ?? 'suits the walls'}`).join(', ')])),
    designs: designs(),
    layout: table(['Piece', 'Right', 'Toward the front', 'Turned'], [...parse(OPENING.layout)].map(([id, e]) => [id, ...(e.gone ? ['removed', '', ''] : [`${num(e.x * 12)}"`, `${num(e.y * 12)}"`, e.turn ? `${e.turn}°` : ''])])),
    paints: ['Paint', 'Wood'].map((g) => `**${g}** (${shared.filter((c) => c.group === g).length}): ${shared.filter((c) => c.group === g).map(shade).join('; ')}`).join('\n\n'),
    colors: own(COLORS), dormerColors: own(DORMER_COLORS),
  };
}

function designs() {
  const plain = DESIGNS.flatMap((g) => g.designs).find((d) => d.name === 'Blueprint').settings;
  return DESIGNS.map((g) => `**${g.group}**\n\n${table(['Design', 'Settings that differ from the defaults'], g.designs.map((d) => [d.name, Object.entries(d.settings).filter(([k, v]) => plain[k] !== v).map(setting).join('; ') || 'none']))}`).join('\n\n');
}

// The file as it should be: the same words, with the tables made again.
export function page() {
  const all = tables(), used = new Set(), text = readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n').replace(/(<!-- data:(\w+) -->)[^]*?(<!-- \/data -->)/g, (_, open, name, close) => {
    if (!(name in all)) throw new Error(`house-design.md asks for a table that is not made: ${name}`); used.add(name); return `${open}\n\n${all[name]}\n\n${close}`;
  });
  const left = Object.keys(all).filter((k) => !used.has(k)); if (left.length) throw new Error(`house-design.md leaves out: ${left}`);
  return text;
}
export function write() { writeFileSync(FILE, page()); console.log('Wrote house-design.md'); }
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) write();
