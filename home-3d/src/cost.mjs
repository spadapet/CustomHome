// Writes the owner's page with what the house could cost. The amounts are counted in the 3D model, with the design and furniture that the page opens with, each time the model is built.
// The prices are rough ranges for a custom home near Birmingham, Michigan in 2026, set from published guides and our judgment, except where an item names a product. They are not quotes.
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

export const FILE = new URL('../../cost-dn4ped76gt.html', import.meta.url);
const NOTES = new URL('../../docs/page-notes/appliances.md', import.meta.url), TAX = 1.06;
const sum = (list, f = (v) => v) => list.reduce((n, v) => n + f(v), 0);

// What is counted in the model.
export function amounts(m = home()) {
  const o = opening(defaults()), house = createHouse(new Proxy({ ready() {} }, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(o, 53, 38);
  const meshes = Object.values(house.groups).flatMap((g) => g.children), tri = new THREE.Triangle(), normal = new THREE.Vector3();
  // The area of a material in some sections, all of it or only what faces up.
  const area = (name, up) => sum(meshes.filter((q) => name.test(q.name)), ({ geometry: { attributes: { position: p } } }) => { let n = 0; for (let i = 0; i < p.count; i += 3) { tri.setFromAttributeAndIndices(p, i, i + 1, i + 2); if (!up || tri.getNormal(normal).y > 0.3) n += tri.getArea(); } return n; });
  const long = (walls) => sum(walls, ({ a, b }) => b - a), notes = (kind) => m.notes.filter((n) => n.kind === kind), lights = (...names) => house.lights.filter((l) => names.includes(l.name)).length, { P } = m;
  const gone = parse(OPENING.layout), pieces = (kind) => m.movable.filter(({ id }) => new RegExp(`/${kind}\\d+$`).test(id) && !gone.get(id)?.gone).length, toilets = m.furniture.filter((f) => f.kind === 'toilet').length;
  const sinks = sum(notes('vanity'), (v) => v.sinks) + notes('sink').length + 1, showers = notes('shower').length, leaves = { pair: 2, pockets: 2, bypass: 2 }, outer = ['glassDoor', 'slabDoor', 'garage', 'entry', 'cased', 'hatch'];
  return {
    floors: sum(P.living), cellar: P.cellar.living, bare: P.cellar.unfinished, garage: m.rooms.find((r) => r.name === 'Garage').area, foundation: long(P.ext0),
    roof: area(/: shingle(Low)?$/, true), brick: bricks(house, o).area, stone: sum(stones(house, o), (s) => s.area) + long(P.ext1) * -GRADE + area(/^porch columns: ashlarJoint$/), eaves: long(P.ext2),
    glass: sum(m.windows, (w) => (w.b - w.a) * (w.h - w.s)), windows: m.windows.length, garageDoors: m.doors.filter((d) => d.kind === 'garage').length, doors: sum(m.doors.filter((d) => !outer.includes(d.kind)), (d) => leaves[d.kind] ?? 1),
    pipes: toilets + sinks + showers + notes('tub').length + notes('washer').filter((w) => !w.dryer).length + 2 + hoseBibs(P).length + 2, toilets, showers, baths: toilets,
    cans: lights('can', 'strip', 'bulb'), hanging: lights('chandelier', 'bigDrum', 'wideDrum', 'drum', 'pendant', 'globes'), sconces: lights('sconce', 'vanity'), strips: lights('step', 'under', 'hood'), outside: lights('lantern') + lights('flood') / 2,
    hardwood: m.flooring.hardwood, tile: m.flooring.bath + m.flooring.tile, vinyl: m.flooring.vinyl, cabinets: sum(notes('cabinet'), (c) => c.w), counters: area(/^(sink wall|cooktop wall|island|prep kitchen|laundry): quartz$/, true), slabs: area(/^kitchen stone: quartz$/) / 2,
    vanities: sum(notes('vanity'), (v) => v.w), closets: sum(notes('closet'), (c) => c.long ?? 0), drive: area(/^yard: drive$/, true), pavers: area(/^(yard|garden path): walk$/, true), patio: area(/^(yard|patio): concretePebble$/, true),
    fence: 2 * (LOT.right - LOT.left) - (GATES[0].a - LOT.left) + sum(GATES, (g) => g.y) - 2 * YARD.back, gates: GATES.length, green: (LOT.right - LOT.left) * (LOT.front - LOT.back) - m.cover.hard.area,
    beds: pieces('bed'), stands: pieces('nightstand'), sofas: pieces('sofa'), kidDesks: m.movable.filter(({ id }) => /^(kids study|bedroom 2|bedrooms 3 and 4)\/desk\d/.test(id) && !gone.get(id)?.gone).length, desks: pieces('standingDesk'), deskChairs: pieces('deskChair'), chairs: pieces('chair') + pieces('swivel') + pieces('armchair') + pieces('stool'), cases: pieces('bookcase'), consoles: pieces('mediaConsole'), dining: 2,
  };
}

// The chosen appliances' total, and the two that would be bought later, from the appliance notes.
export function appliances(text = readFileSync(NOTES, 'utf8')) {
  const price = (start) => { const line = text.split(/\r?\n/).find((l) => l.startsWith(`| ${start}`)), v = line?.match(/\$([\d,]+\.\d\d)/); if (!v) throw new Error(`No price for ${start}`); return +v[1].replaceAll(',', ''); };
  return { all: price('Package subtotal') * TAX, washer: price('Optional later: guest washer') * TAX, steam: price('Optional: master shower steam') * TAX };
}

// Groups of [what, how many, unit, low, likely and high price of one].
export function items(n, buy) {
  const inside = n.floors + n.cellar, same = (v) => [v, v, v];
  return {
    'Before building': [
      ['Survey and soil test', 1, '', 3000, 5000, 9000], ['Permits, plan review and inspections', 1, '', 12000, 20000, 35000], ['Water and sewer connection', 1, '', 5000, 12000, 25000], ['Insurance while building', 1, '', 4000, 7000, 12000],
    ],
    'Site and foundation': [
      ['Digging, hauling and backfill', n.cellar + n.bare, 'sq ft', 14, 20, 30], ['Trenches for water, sewer, gas, electric and fiber', 1, '', 12000, 20000, 35000], ['Site fence, dumpsters, toilet and temporary power', 1, '', 12000, 20000, 32000],
      ['Basement walls, poured concrete', n.foundation, 'ft', 170, 215, 280], ['Waterproofing, drains and sump pump', n.foundation, 'ft', 45, 70, 100], ['Basement floor', n.cellar + n.bare, 'sq ft', 8, 10, 14], ['Garage foundation and floor', n.garage, 'sq ft', 26, 36, 50], ['Bedroom window well with ladder', 1, '', 4000, 6000, 9000],
    ],
    'Frame and roof': [
      ['Lumber, steel, trusses and labor', n.floors + n.garage, 'sq ft', 38, 50, 65], ['Basement walls and ceilings', n.cellar, 'sq ft', 6, 9, 13], ['Stairs with railings', 4, 'flights', 5000, 8500, 14000], ['Roof, asphalt shingles', n.roof, 'sq ft', 7, 9.5, 14], ['Gutters, soffits and trim', n.eaves, 'ft', 45, 70, 110],
    ],
    'Outside walls, windows and doors': [
      ['Brick', n.brick, 'sq ft', 14, 19, 26], ['Stone base, columns and gables', n.stone, 'sq ft', 30, 42, 60], ['Stone trim around windows', n.windows, 'windows', 500, 900, 1500], ['Windows', n.glass, 'sq ft', 75, 110, 160], ['Arched double front door', 1, '', 8000, 14000, 25000], ['Glass patio door', 1, '', 4000, 6500, 11000],
      ['Garage doors with openers', n.garageDoors, 'doors', 3500, 5500, 9000], ['Garage side door and grocery door', 2, 'doors', 1000, 1800, 3000], ['Front and back porches', 2, 'porches', 12000, 20000, 34000],
    ],
    'Plumbing, heating and electric': [
      ['Pipes, drains and labor', n.pipes, 'fixtures', 1400, 2000, 2900], ['Water heater', 1, '', 2000, 3500, 6500], ['Furnaces, air conditioners and ducts', inside, 'sq ft', 9, 12.5, 18], ['Electric panel, wiring, outlets and switches', inside + n.garage, 'sq ft', 9, 12.5, 18],
      ['Canned, shop and storage lights', n.cans, 'lights', 90, 140, 220], ['Hanging lights', n.hanging, 'lights', 350, 800, 2000], ['Wall lights', n.sconces, 'lights', 150, 300, 600], ['Step and under-cabinet lights', n.strips, 'strips', 60, 110, 180], ['Outside lights', n.outside, 'lights', 200, 400, 800],
      ['Internet panel, network cables and fiber conduit', 1, '', 6000, 10000, 16000], ['Security cameras', 1, 'set', 2500, 5000, 9000], ['Car charger', 1, '', 1200, 2000, 3500], ['Porch and patio heaters', 3, 'heaters', 600, 1100, 2000],
    ],
    'Inside finishes': [
      ['Insulation', inside, 'sq ft', 3, 4.5, 7], ['Drywall', inside + n.garage, 'sq ft', 9, 12, 16], ['Paint', inside + n.garage, 'sq ft', 5, 7, 11], ['Hardwood floors', n.hardwood, 'sq ft', 12, 16, 24], ['Tile floors', n.tile, 'sq ft', 18, 26, 40], ['Basement vinyl floor', n.vinyl, 'sq ft', 5, 7.5, 11], ['Epoxy floors', n.garage + n.bare, 'sq ft', 5, 8, 12],
      ['Inside doors, 8 ft tall', n.doors, 'doors', 700, 1100, 1900], ['Baseboards, casing and trim', inside, 'sq ft', 5, 8, 13], ['Fireplace and its surround', 1, '', 6000, 11000, 20000], ['Closet shelves and drawers', n.closets, 'ft', 160, 260, 450], ['Pantry shelves and mud room cubbies', 2, 'sets', 5000, 9000, 16000],
    ],
    'Kitchen, laundry and baths': [
      ['Cabinets, upper and lower', n.cabinets, 'ft', 450, 750, 1300], ['Stone counters', n.counters, 'sq ft', 90, 130, 190], ['Stone on the kitchen walls', n.slabs, 'sq ft', 90, 130, 190], ['Kitchen and laundry sinks and faucets', 3, 'sets', 700, 1400, 2800], ['Appliances you picked, with tax', 1, '', ...same(buy.all)], ['Hood, delivery and appliance installation', 1, '', 4000, 7000, 12000],
      ['Bath vanities, tops, faucets and mirrors', n.vanities, 'ft', 600, 1000, 1800], ['Toilets', n.toilets, 'toilets', 500, 900, 2000], ['Showers: tile, glass door and fixtures', n.showers, 'showers', 9000, 15000, 26000], ['Master bathtub in stone', 1, '', 3500, 6500, 12000], ['Towel hooks, rings and paper holders', n.baths, 'baths', 100, 250, 500],
    ],
    Yard: [
      ['Driveway', n.drive, 'sq ft', 11, 15, 22], ['Paver walkways', n.pavers, 'sq ft', 20, 28, 42], ['Patio and front porch paving', n.patio, 'sq ft', 18, 26, 38], ['Cedar fence, 6 ft', n.fence, 'ft', 55, 80, 120], ['Gates', n.gates, 'gates', 700, 1200, 2200], ['Grading, lawn, sprinklers and plants', n.green, 'sq ft', 4, 7, 12],
    ],
  };
}
// Shares of everything above.
export const SHARES = [["Architect and engineers", 4, 7, 10], ["Builder's overhead and profit", 15, 18, 22], ['For surprises (contingency)', 8, 10, 15]];
// Things that are not part of building the house.
export const extras = (n, buy) => [
  ['Beds with mattresses', n.beds, 'beds', 700, 1600, 3500], ['Nightstands', n.stands, '', 120, 300, 700], ['Sofas and love seats', n.sofas, '', 900, 2200, 5000], ['Kids\u2019 desks, IKEA RELATERA', n.kidDesks, '', ...[1, 1, 1].map(() => 159.99 * TAX)], ['Office desks', n.desks, '', 400, 800, 1600], ['Desk chairs', n.deskChairs, '', 120, 300, 900],
  ['Dining, card table and lounge chairs, stools', n.chairs, '', 120, 300, 800], ['Dining and card tables', n.dining, '', 500, 1400, 3500], ['Bookcases', n.cases, '', 120, 350, 900], ['TV consoles with TVs', n.consoles + 1, '', 600, 1300, 2800],
  ['Guest washer and dryer, with tax', 1, '', buy.washer, buy.washer, buy.washer], ['Steam for the master shower, with tax, not installed', 1, '', buy.steam, buy.steam, buy.steam],
];

export function total(groups) {
  const base = [3, 4, 5].map((k) => sum(Object.values(groups).flat(), (row) => row[1] * row[k])), shares = SHARES.map(([name, ...p]) => [name, p, p.map((v, k) => (base[k] * v) / 100)]);
  return { base, shares, all: base.map((v, k) => v + sum(shares, (s) => s[2][k])) };
}

const money = (v, to = 1) => `$${(Math.round(v / to) * to).toLocaleString('en-US')}`, each = (v) => (v < 100 && v % 1 ? `$${v.toFixed(2)}` : money(v));
const row = ([name, count, unit, ...p]) => `<tr><th scope="row">${name}</th><td>${count === 1 ? '' : `${Math.round(count).toLocaleString('en-US')} ${unit}`}</td><td>${count === 1 ? '' : p[0] === p[2] ? each(p[1]) : `${each(p[0])} \u2013 ${each(p[2])}`}</td>${p.map((v) => `<td>${money(v * count, 100)}</td>`).join('')}</tr>`;
const body = (name, rows, sums, label = 'Subtotal') => `<tbody><tr class="group"><th colspan="6" scope="rowgroup">${name}</th></tr>${rows.join('')}<tr class="sum"><th colspan="3" scope="row">${label}</th>${sums.map((v) => `<td>${money(v, 100)}</td>`).join('')}</tr></tbody>`;
const table = (inner) => `<div class="wide"><table><thead><tr><th scope="col">Item</th><th scope="col">How much</th><th scope="col">Price of one</th><th scope="col">Low</th><th scope="col">Likely</th><th scope="col">High</th></tr></thead>${inner}</table></div>`;

export function page(n = amounts(), buy = appliances()) {
  const groups = items(n, buy), { shares, all } = total(groups), more = extras(n, buy), cost = (rows) => [3, 4, 5].map((k) => sum(rows, (r) => r[1] * r[k])), round = (v) => money(v, 10000), inside = n.floors + n.cellar;
  const fees = shares.map(([name, p, v]) => `<tr><th scope="row">${name}</th><td></td><td>${p[0]} \u2013 ${p[2]}%</td>${v.map((x) => `<td>${money(x, 100)}</td>`).join('')}</tr>`);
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
<dl>${['Low', 'Likely', 'High'].map((name, k) => `<div${k === 1 ? ' class="likely"' : ''}><dt>${name}</dt><dd>${round(all[k])}<small>${money(all[k] / inside)} per sq ft</small></dd></div>`).join('')}</dl>
<p class="note">A rough estimate, not a quote. Land is not included. Per sq ft counts all ${(Math.round(inside / 10) * 10).toLocaleString('en-US')} finished sq ft, with the basement. Low and High are if every price came in low, or every one high, so the real cost should land between them.</p>
${table(Object.entries(groups).map(([name, rows]) => body(name, rows.map(row), cost(rows))).join('') + body('Design, builder and surprises', fees, [0, 1, 2].map((k) => sum(shares, (s) => s[2][k]))) + `<tbody><tr class="all"><th colspan="3" scope="row">Total</th>${all.map((v) => `<td>${money(v, 100)}</td>`).join('')}</tr></tbody>`)}
<h2>Not in the total</h2>
<ul><li>The land, and tearing down a house if one stands on it</li><li>Loan interest, property tax and closing costs</li><li>Curtains, decoration and moving</li><li>The cars, bikes, tools and yard machines</li></ul>
<h2>Furniture and things to add later</h2>
${table(body('Not part of building', more.map(row), cost(more), 'Total'))}
<h2>Where the numbers come from</h2>
<ul class="note"><li>The amounts are counted in the 3D model, with the design it opens with.</li><li>The appliances, kids\u2019 desks, guest washer and steam are the prices of the chosen models.</li><li>All other prices are our rough ranges, guided by 2026 guides for <a href="https://remodelcalculators.com/brick-veneer-cost">brick and stone</a>, <a href="https://www.costtorenovate.com/blog/cost-per-square-foot-by-project/">floors, paint and tile</a>, <a href="https://plan7architect.com/architect-fee-calculator-cla1/">architects</a> and <a href="https://draftingbuddies.com/blogs/general-contractor-fee-structures/">builders</a>. A builder\u2019s bid replaces them.</li><li>To compare: one local builder\u2019s guide gives <a href="https://www.reschkadesignbuild.com/articles/cost-to-build-a-house-in-michigan/">$350 to $500 per sq ft</a> for custom homes with high-end finishes in Oakland County.</li></ul>
</main>
</body>
</html>
`;
}
export function write(m) { writeFileSync(FILE, page(amounts(m))); console.log('Wrote the cost page'); }
