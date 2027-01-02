// Writes the owner's page with what the house could cost. The amounts are counted in the 3D model, with the design and furniture that the page opens with, each time the model is built.
// The prices are rough ranges for a new custom home in Birmingham, Michigan in 2026, set from published guides and our judgment, except where an item names a product. They are not quotes.
// They are what the work costs the builder. The builder's own overhead and profit is a line of its own, so never use prices from guides for homeowners, which already have it inside.
// The owner doesn't want the page found: never link to it, and never write its address in another file, a commit message or a pull request.
import * as THREE from 'three';
import { readFileSync, writeFileSync } from 'node:fs';
import { home } from './floorplan.mjs';
import { createHouse, defaults } from './house.js';
import { opening, OPENING } from './designs.js';
import { parse } from './arrange.js';
import { bricks, stones } from './bricks.js';
import { hoseBibs } from './hosebibs.js';
import { GRADE, LOT } from './plan.js';
import { GATES, YARD } from './fence.js';

export const FILE = new URL('../../cost.html', import.meta.url);
const NOTES = new URL('../../docs/page-notes/appliances.md', import.meta.url), TAX = 1.06;
const sum = (list, f = (v) => v) => list.reduce((n, v) => n + f(v), 0);

// What is counted in the model.
export function amounts(m = home()) {
  const o = opening(defaults()), house = createHouse(new Proxy({ ready() {} }, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(o, 53, 38);
  const meshes = Object.values(house.groups).flatMap((g) => g.children), tri = new THREE.Triangle(), normal = new THREE.Vector3();
  // The area of a material in some sections, all of it or only what faces up.
  const area = (name, up) => sum(meshes.filter((q) => name.test(q.name)), ({ geometry: { attributes: { position: p } } }) => { let n = 0; for (let i = 0; i < p.count; i += 3) { tri.setFromAttributeAndIndices(p, i, i + 1, i + 2); if (!up || tri.getNormal(normal).y > 0.3) n += tri.getArea(); } return n; });
  const long = (walls) => sum(walls, ({ a, b }) => b - a), all = (kind) => m.notes.filter((n) => n.kind === kind), notes = (kind) => all(kind).filter((n) => n.floor !== 'furn0'), // without the basement, whose finishing is priced apart
     lights = (...names) => house.lights.filter((l) => names.includes(l.name)).length, { P } = m;
  const gone = parse(OPENING.layout), pieces = (kind) => m.movable.filter(({ id }) => new RegExp(`/${kind}\\d+$`).test(id) && !gone.get(id)?.gone).length, toilets = m.furniture.filter((f) => f.kind === 'toilet' && f.group !== 'furn0').length, bath5 = m.rooms.find((r) => r.name === 'Bath 5').area;
  const sinks = sum(notes('vanity'), (v) => v.sinks) + notes('sink').length + 1, showers = notes('shower').length, leaves = { pair: 2, pockets: 2, bypass: 2 }, outer = ['glassDoor', 'slabDoor', 'garage', 'entry', 'cased', 'hatch'];
  return {
    floors: sum(P.living), cellar: P.cellar.living, bare: P.cellar.unfinished, garage: m.rooms.find((r) => r.name === 'Garage').area, foundation: long(P.ext0),
    roof: area(/: shingle(Low)?$/, true), brick: bricks(house, o).area, stone: sum(stones(house, o), (s) => s.area) + long(P.ext1) * -GRADE + area(/^porch columns: ashlarJoint$/), eaves: long(P.ext2),
    glass: sum(m.windows, (w) => (w.b - w.a) * (w.h - w.s)), windows: m.windows.length, garageDoors: m.doors.filter((d) => d.kind === 'garage').length, doors: sum(m.doors.filter((d) => d.floor && !outer.includes(d.kind)), (d) => leaves[d.kind] ?? 1),
    pipes: toilets + sinks + showers + notes('tub').length + notes('washer').filter((w) => !w.dryer).length + 2 + hoseBibs(P).length + 2, toilets, showers, baths: toilets,
    cans: lights('can', 'strip', 'bulb'), hanging: lights('chandelier', 'bigDrum', 'wideDrum', 'drum', 'pendant', 'globes'), sconces: lights('sconce', 'vanity'), strips: lights('step', 'under', 'hood'), outside: lights('lantern') + lights('flood') / 2,
    hardwood: m.flooring.hardwood, tile: m.flooring.bath + m.flooring.tile - bath5, vinyl: m.flooring.vinyl, cabinets: sum(notes('cabinet'), (c) => c.w), counters: area(/^(sink wall|cooktop wall|island|prep kitchen|laundry): quartz$/, true), slabs: area(/^kitchen stone: quartz$/) / 2,
    vanities: sum(notes('vanity'), (v) => v.w), closets: sum(notes('closet'), (c) => c.long ?? 0), cellarClosets: sum(all('closet'), (c) => c.long ?? 0) - sum(notes('closet'), (c) => c.long ?? 0), drive: area(/^yard: drive$/, true), pavers: area(/^(yard|garden path): walk$/, true), patio: area(/^(yard|patio): concretePebble$/, true),
    fence: 2 * (LOT.right - LOT.left) - (GATES[0].a - LOT.left) + sum(GATES, (g) => g.y) - 2 * YARD.back, gates: GATES.length, green: (LOT.right - LOT.left) * (LOT.front - LOT.back) - m.cover.hard.area,
    beds: pieces('bed'), stands: pieces('nightstand'), sofas: pieces('sofa'), kidDesks: m.movable.filter(({ id }) => /^(kids study|bedroom 2|bedrooms 3 and 4)\/desk\d/.test(id) && !gone.get(id)?.gone).length, desks: pieces('standingDesk'), deskChairs: pieces('deskChair'), chairs: pieces('chair') + pieces('swivel') + pieces('armchair') + pieces('stool'), cases: pieces('bookcase'), consoles: pieces('mediaConsole'), dining: 2,
  };
}

// The chosen appliances' total, and the two that would be bought later, from the appliance notes.
export function appliances(text = readFileSync(NOTES, 'utf8')) {
  const price = (start) => { const line = text.split(/\r?\n/).find((l) => l.startsWith(`| ${start}`)), v = line?.match(/\$([\d,]+\.\d\d)/); if (!v) throw new Error(`No price for ${start}`); return +v[1].replaceAll(',', ''); };
  return { all: price('Package subtotal') * TAX, washer: price('Optional later: guest washer') * TAX, steam: price('Optional: master shower steam') * TAX };
}

// The two parts of the cost: what a builder's price usually covers, and what it often leaves out. Each has groups of [what, how many, unit, low, likely and high price of one].
export function parts(n, buy) {
  const same = (v) => [v, v, v];
  return [{ name: 'Builder\u2019s part', groups: {
    'Site and foundation': [
      ['Building permits and inspections', 1, '', 6000, 12000, 25000], ['Digging, hauling and backfill', n.cellar + n.bare, 'sq ft', 8, 12, 20], ['Trenches for water, sewer, gas, electric and fiber', 1, '', 8000, 14000, 25000], ['Site fence, dumpsters, toilet and temporary power', 1, '', 8000, 14000, 24000],
      ['Basement walls, poured concrete', n.foundation, 'ft', 120, 155, 210], ['Waterproofing, drains and sump pump', n.foundation, 'ft', 35, 50, 75], ['Basement floor', n.cellar + n.bare, 'sq ft', 6, 8, 11], ['Garage foundation and floor', n.garage, 'sq ft', 18, 25, 35], ['Bedroom window well with ladder', 1, '', 2500, 4000, 6500],
    ],
    'Frame and roof': [
      ['Lumber, steel, trusses and labor', n.floors + n.garage, 'sq ft', 24, 31, 42], ['Stairs with railings', 4, 'flights', 3000, 5500, 10000], ['Roof, asphalt shingles', n.roof, 'sq ft', 5, 7, 11], ['Gutters, soffits and trim', n.eaves, 'ft', 25, 40, 65],
    ],
    'Outside walls, windows and doors': [
      ['Brick', n.brick, 'sq ft', 11, 15, 20], ['Stone base, columns and gables', n.stone, 'sq ft', 20, 30, 45], ['Stone trim around windows', n.windows, 'windows', 250, 450, 800], ['Windows', n.glass, 'sq ft', 50, 75, 115], ['Arched double front door', 1, '', 5000, 9000, 16000], ['Glass patio door', 1, '', 2500, 4200, 7500],
      ['Garage doors with openers', n.garageDoors, 'doors', 2200, 3500, 6000], ['Garage side door and grocery door', 2, 'doors', 600, 1100, 2000], ['Front and back porches', 2, 'porches', 7000, 13000, 24000],
    ],
    'Plumbing, heating and electric': [
      ['Pipes, drains and labor', n.pipes, 'fixtures', 900, 1300, 2000], ['Water heater', 1, '', 1500, 2500, 4500], ['Furnaces, air conditioners and ducts', n.floors, 'sq ft', 6, 8.5, 13], ['Electric panel, wiring, outlets and switches', n.floors + n.garage, 'sq ft', 6, 8, 12],
      ['Canned, shop and storage lights', n.cans, 'lights', 60, 90, 150], ['Hanging lights', n.hanging, 'lights', 200, 500, 1300], ['Wall lights', n.sconces, 'lights', 80, 180, 400], ['Step and under-cabinet lights', n.strips, 'strips', 40, 70, 120], ['Outside lights', n.outside, 'lights', 120, 250, 500],
    ],
    'Inside finishes': [
      ['Insulation', n.floors, 'sq ft', 2, 3, 5], ['Drywall', n.floors + n.garage, 'sq ft', 6, 8, 11], ['Paint', n.floors + n.garage, 'sq ft', 3.5, 5, 8], ['Hardwood floors', n.hardwood, 'sq ft', 9, 13, 19], ['Tile floors', n.tile, 'sq ft', 14, 20, 32], ['Epoxy floors in the garage and storage room', n.garage + n.bare, 'sq ft', 4, 6, 10],
      ['Inside doors, 8 ft tall', n.doors, 'doors', 450, 750, 1300], ['Baseboards, casing and trim', n.floors, 'sq ft', 4, 6, 10], ['Fireplace and its surround', 1, '', 4000, 7500, 14000], ['Closet shelves and drawers', n.closets, 'ft', 100, 180, 350], ['Pantry shelves and mud room cubbies', 2, 'sets', 3000, 6000, 12000],
    ],
    'Kitchen, laundry and baths': [
      ['Cabinets, upper and lower', n.cabinets, 'ft', 300, 500, 900], ['Stone counters', n.counters, 'sq ft', 65, 95, 150], ['Stone on the kitchen walls', n.slabs, 'sq ft', 65, 95, 150], ['Kitchen and laundry sinks and faucets', 3, 'sets', 400, 900, 2000],
      ['Bath vanities, tops, faucets and mirrors', n.vanities, 'ft', 350, 650, 1200], ['Toilets', n.toilets, 'toilets', 300, 600, 1500], ['Showers: tile, glass door and fixtures', n.showers, 'showers', 6000, 10000, 18000], ['Master bathtub in stone', 1, '', 2500, 4500, 9000], ['Towel hooks, rings and paper holders', n.baths, 'baths', 75, 175, 400],
    ],
  }, shares: [['Builder\u2019s overhead and profit', 10, 15, 20]] },
  { name: 'Often separate', groups: {
    'Before building': [
      ['Tearing down the old house, with asbestos survey and city permit', 1, '', 20000, 35000, 60000], ['Survey and soil test', 1, '', 2000, 4000, 7500], ['Water and sewer connection', 1, '', 5000, 10000, 22000], ['Insurance while building', 1, '', 3000, 5000, 9000],
    ],
    'Finished basement': [
      ['Walls, ceilings, wiring, heat, doors and paint', n.cellar, 'sq ft', 28, 42, 65], ['Vinyl floor', n.vinyl, 'sq ft', 4.5, 7, 10], ['Full bath', 1, '', 15000, 24000, 40000], ['Closet shelves', n.cellarClosets, 'ft', 100, 180, 350],
    ],
    'Appliances and equipment': [
      ['Appliances you picked, with tax', 1, '', ...same(buy.all)], ['Hood, delivery and appliance installation', 1, '', 3000, 5000, 9000], ['Internet panel, network cables and fiber conduit', 1, '', 4000, 7000, 12000], ['Security cameras', 1, 'set', 2000, 4000, 8000], ['Car charger', 1, '', 800, 1500, 3000], ['Porch and patio heaters', 3, 'heaters', 450, 900, 1700],
    ],
    Yard: [
      ['Driveway', n.drive, 'sq ft', 8, 11, 16], ['Paver walkways', n.pavers, 'sq ft', 15, 21, 32], ['Patio and front porch paving', n.patio, 'sq ft', 13, 19, 30], ['Cedar fence, 6 ft', n.fence, 'ft', 45, 65, 100], ['Gates', n.gates, 'gates', 500, 900, 1700], ['Grading, lawn, sprinklers and plants', n.green, 'sq ft', 3, 5, 9],
    ],
  }, shares: [['Architect and engineers, share of the builder\u2019s part', 3, 5, 8], ['For surprises, share of everything above', 5, 10, 15]] }];
}
// Things that are not part of building the house.
export const extras = (n, buy) => [
  ['Beds with mattresses', n.beds, 'beds', 700, 1600, 3500], ['Nightstands', n.stands, '', 120, 300, 700], ['Sofas and love seats', n.sofas, '', 900, 2200, 5000], ['Kids\u2019 desks, IKEA RELATERA', n.kidDesks, '', ...[1, 1, 1].map(() => 159.99 * TAX)], ['Office desks', n.desks, '', 400, 800, 1600], ['Desk chairs', n.deskChairs, '', 120, 300, 900],
  ['Dining, card table and lounge chairs, stools', n.chairs, '', 120, 300, 800], ['Dining and card tables', n.dining, '', 500, 1400, 3500], ['Bookcases', n.cases, '', 120, 350, 900], ['TV consoles with TVs', n.consoles + 1, '', 600, 1300, 2800],
  ['Whole-house generator, 26 kW, with gas and power lines', 1, '', 11000, 15000, 20000], ['Guest washer and dryer, with tax', 1, '', buy.washer, buy.washer, buy.washer], ['Steam for the master shower, with tax, not installed', 1, '', buy.steam, buy.steam, buy.steam],
];

const cost = (rows) => [3, 4, 5].map((k) => sum(rows, (r) => r[1] * r[k])), plus = (a, b) => a.map((v, k) => v + b[k]);
// Adds up both parts. The builder's share is of the builder's work, the architect's is of the builder's part, and the one for surprises is of everything before it.
export function total([builder, apart]) {
  const share = ([name, ...p], of) => ({ name, p, sums: of.map((v, k) => (v * p[k]) / 100) }), work = cost(Object.values(builder.groups).flat()), fee = share(builder.shares[0], work), one = plus(work, fee.sums);
  const rest = cost(Object.values(apart.groups).flat()), plans = share(apart.shares[0], one), spare = share(apart.shares[1], plus(plus(one, rest), plans.sums)), two = plus(plus(rest, plans.sums), spare.sums);
  return { sums: [one, two], shares: [[fee], [plans, spare]], all: plus(one, two) };
}

const money = (v, to = 1) => `$${(Math.round(v / to) * to).toLocaleString('en-US')}`, each = (v) => (v < 100 && v % 1 ? `$${v.toFixed(2)}` : money(v));
const row = ([name, count, unit, ...p]) => `<tr><th scope="row">${name}</th><td>${count === 1 ? '' : `${Math.round(count).toLocaleString('en-US')} ${unit}`}</td><td>${count === 1 ? '' : p[0] === p[2] ? each(p[1]) : `${each(p[0])} \u2013 ${each(p[2])}`}</td>${p.map((v) => `<td>${money(v * count, 100)}</td>`).join('')}</tr>`;
const body = (name, rows, sums, label = 'Subtotal') => `<tbody><tr class="group"><th colspan="6" scope="rowgroup">${name}</th></tr>${rows.join('')}<tr class="sum"><th colspan="3" scope="row">${label}</th>${sums.map((v) => `<td>${money(v, 100)}</td>`).join('')}</tr></tbody>`;
const table = (inner) => `<div class="wide"><table><thead><tr><th scope="col">Item</th><th scope="col">How much</th><th scope="col">Price of one</th><th scope="col">Low</th><th scope="col">Likely</th><th scope="col">High</th></tr></thead>${inner}</table></div>`;

export function page(n = amounts(), buy = appliances()) {
  const both = parts(n, buy), { sums, shares, all } = total(both), more = extras(n, buy), round = (v) => money(v, 10000);
  const fee = ({ name, p, sums: v }) => `<tr><th scope="row">${name}</th><td></td><td>${p[0]} \u2013 ${p[2]}%</td>${v.map((x) => `<td>${money(x, 100)}</td>`).join('')}</tr>`, last = (name, v) => `<tr class="all"><th colspan="3" scope="row">${name}</th>${v.map((x) => `<td>${money(x, 100)}</td>`).join('')}</tr>`;
  const part = ({ name, groups }, k, end = '') => `<h2>${name}</h2>\n${table(Object.entries(groups).map(([title, rows]) => body(title, rows.map(row), cost(rows))).join('') + body(k ? 'Design and surprises' : 'Builder', shares[k].map(fee), shares[k].map((s) => s.sums).reduce(plus)) + `<tbody>${last(name, sums[k])}${end}</tbody>`)}`;
  const tile = (name, v, mark = '') => `<div${mark}><dt>${name}</dt><dd>${round(v[1])}<small>${round(v[0])} to ${round(v[2])}</small></dd></div>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="no-referrer">
<title>Cost to build the house</title>
<style>
:root{color-scheme:light;--line:#dcdfe2;--soft:#f3f4f2;--ink:#22282c;--dim:#5d666c;--on:#24506e}
*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--ink);font:16px/1.45 system-ui,"Segoe UI",sans-serif}main{max-width:1080px;margin:0 auto;padding:32px 20px 64px}
h1{margin:0 0 20px;font-size:30px}h2{margin:44px 0 12px;font-size:21px}p{max-width:72ch}.note{color:var(--dim);font-size:15px}
dl{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 12px}dl div{padding:16px 18px;border:1px solid var(--line);border-radius:10px}dl .likely{background:var(--on);border-color:var(--on);color:#fff}dt{font-size:15px}dd{margin:2px 0 0;font-size:28px;font-weight:650;font-variant-numeric:tabular-nums}dd small{display:block;font-size:14px;font-weight:400}
.wide{overflow-x:auto}table{width:100%;min-width:760px;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{padding:7px 10px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}th:first-child{text-align:left;white-space:normal}tbody th{font-weight:400}td:nth-child(2),td:nth-child(3){color:var(--dim)}td:nth-child(5){font-weight:600}
thead th{background:#fff;color:var(--dim);font-size:14px;font-weight:600}.group th{padding-top:26px;border-bottom:2px solid var(--ink);font-size:17px;font-weight:650}.sum th,.sum td{background:var(--soft);color:var(--ink);font-weight:600}.all th,.all td{background:var(--on);color:#fff;font-size:17px;font-weight:650}
li{margin:4px 0}@media (max-width:640px){dl{grid-template-columns:1fr}}@media print{main{max-width:none;padding:0}tr{break-inside:avoid}}
</style>
</head>
<body>
<main>
<h1>Cost to build the house</h1>
<dl>${tile(both[0].name, sums[0])}${tile(both[1].name, sums[1])}${tile('All together', all, ' class="likely"')}</dl>
<p class="note">A rough estimate for a new house in Birmingham, Michigan, not a quote. Compare a builder\u2019s price with the first number, then ask which things in the second part it includes. The big numbers are the likely ones: ${money(sums[0][1] / n.floors)} per sq ft for the builder\u2019s part and ${money(all[1] / n.floors)} for everything, over the ${(Math.round(n.floors / 10) * 10).toLocaleString('en-US')} sq ft above ground. The ranges are if every price came in low, or every one high.</p>
${part(both[0], 0)}
${part(both[1], 1, last('All together', all))}
<h2>Not in the total</h2>
<ul><li>The land</li><li>The city\u2019s demolition bonds, $2,000 for the house and $500 for a garage, which you get back</li><li>Loan interest, property tax and closing costs</li><li>Curtains, decoration and moving</li><li>The cars, bikes, tools and yard machines</li></ul>
<h2>Furniture and things to add later</h2>
${table(body('Not part of building', more.map(row), cost(more), 'Total'))}
<h2>Where the numbers come from</h2>
<ul class="note"><li>The amounts are counted in the 3D model, with the design it opens with.</li><li>The appliances, kids\u2019 desks, guest washer and steam are the prices of the chosen models.</li><li>All other prices are our rough ranges, guided by 2026 guides for <a href="https://buildmatinsight.com/construction-cost/app-cost/cost-build-new-construction-detailed-breakdown">new houses</a> and <a href="https://remodelcalculators.com/brick-veneer-cost">brick and stone</a>. A builder\u2019s bid replaces them.</li><li>Tearing down is from a <a href="https://kaakarliconstruction.com/guides/custom-home-cost-bloomfield-hills/">local builder\u2019s guide</a>, $20,000 to $60,000. It depends on the old house\u2019s size and any asbestos. Birmingham <a href="https://bhamgov.org/about_birmingham/city_departments/building_department/demolition_requirements.php">asks for</a> an asbestos survey, fences, and the utilities cut off first; its permit is $200 for a house and $200 for a garage.</li><li>Building permits are a guess. We couldn\u2019t find the city\u2019s own list of fees.</li><li><a href="https://anasazibuilders.com/blog/whats-included-custom-home-builder-quote/">What builders often leave out</a> of their price.</li><li>To compare: the same local guide gives $350 to $700 per sq ft for custom homes around Birmingham, and <a href="https://www.reschkadesignbuild.com/articles/cost-to-build-a-house-in-michigan/">another</a> gives $350 to $500 in Oakland County with high-end finishes.</li></ul>
</main>
</body>
</html>
`;
}
export function write(m) { writeFileSync(FILE, page(amounts(m))); console.log('Wrote the cost page'); }
