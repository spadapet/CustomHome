'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const load = file => import(pathToFileURL(path.join(root, 'home-3d', 'src', file)).href);
// The model needs its own packages: npm install in home-3d/src.
const options = { skip: !fs.existsSync(path.join(root, 'home-3d', 'src', 'node_modules', 'three')) && 'home-3d/src packages are not installed' };
const lines = text => text.replace(/\r\n/g, '\n').trim();

test('The design file is up to date with the 3D model and names every piece of furniture', options, async () => {
  const { page } = await load('spec.mjs');
  const saved = fs.readFileSync(path.join(root, 'home-3d', 'house-design.md'), 'utf8');
  assert.equal(lines(saved), lines(page()), 'run node build.mjs in home-3d/src');
  assert.doesNotMatch(saved, /\bNaN\b|undefined|\bInfinity\b|\[object|Other piece/);
});

test('The floor plans on the site match the model, label every room and share one scale', options, async () => {
  const { PLANS, SMALL, floorplan, home } = await load('floorplan.mjs');
  const measured = home(), widths = new Set();
  for (const [level, file] of PLANS.entries()) {
    const saved = fs.readFileSync(path.join(root, 'assets', 'images', 'plans', file), 'utf8');
    assert.equal(lines(saved), lines(floorplan(level, measured)), `${file}: run node build.mjs in home-3d/src`);
    assert.doesNotMatch(saved, /NaN|undefined|Infinity/, file);
    widths.add(saved.match(/viewBox="\S+ \S+ (\S+)/)[1]);
    const open = [];
    for (const [, close, name, self] of saved.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) if (close) assert.equal(open.pop(), name, file); else if (!self) open.push(name);
    assert.deepEqual(open, [], `${file}: every tag is closed`);
    for (const room of measured.rooms.filter(({ floor, plan }) => floor === level && /^\d+'-\d+" x/.test(plan ?? ''))) if (!SMALL.includes(room.name)) assert.ok(saved.includes(room.plan.replace(' x ', ' × ')), `${file}: ${room.name}`);
  }
  assert.equal(widths.size, 1);
});

test('The floor plans follow the design and the furniture layout that the page opens with', options, async () => {
  const [{ floorplan, home }, { OPENING }] = await Promise.all([load('floorplan.mjs'), load('designs.js')]);
  const measured = home(), first = layout => floorplan(1, measured, layout), usual = first('');
  assert.equal(measured.P.split, !!OPENING['options.guestSplit']);
  assert.ok(first('tree and piano/piano1:x').length < usual.length, 'a removed piece is left out');
  assert.equal(usual.includes('#eaf0e6'), OPENING['options.christmasTree'], 'the tree is drawn only when the house has it');
  assert.ok(first('seating ushape/sofa1:x').length < usual.length, 'the U-shaped couch is drawn');
  const [x, y] = measured.movable.find(({ id }) => id === 'library/sofa1').middle.map(v => v * 24);
  const [, u, v, turn] = first('library/sofa1:12,-6,90').match(/translate\((\S+) (\S+)\) rotate\((90)\) translate/).map(Number);
  assert.ok(Math.abs(u - x - 24) < 0.1 && Math.abs(v - y + 12) < 0.1 && turn === 90, 'a moved piece is drawn where it stands');
  assert.throws(() => first('kids study/beanbag1:12'), /doesn't draw/);
});

test('Every window and door belongs to a room, and counters sit 20 inches below the cabinets', options, async () => {
  const { measure } = await load('measure.mjs');
  const { rooms, windows, doors, notes: all } = measure();
  const listed = key => new Set(rooms.flatMap(room => room[key]));
  assert.equal(listed('windows').size, windows.length);
  assert.equal(listed('doors').size, doors.length);
  for (const name of ['Kitchen', 'Prep kitchen and pantry']) {
    const { notes } = rooms.find(room => room.name === name);
    const wall = notes.filter(note => note.kind === 'cabinet' && !note.joined && note.z1 >= 0.6 && note.z2 <= 8.8);
    const counters = (name === 'Kitchen' ? all.filter(note => !note.at) : notes).filter(note => note.kind === 'counter' && note.name !== 'Sink counter');
    assert.ok(wall.length && counters.length, name);
    for (const counter of counters) assert.equal(Math.round((Math.min(...wall.map(note => note.z1)) - counter.top) * 12), 20, `${name}: ${counter.name}`);
  }
});

test('Bedroom walk-in closets are 16 inches deep with corners left open', options, async () => {
  const { measure } = await load('measure.mjs');
  const closets = measure().rooms.filter(({ name }) => /^(Guest room|Master|Bedroom \d) closet$/.test(name));
  assert.equal(closets.length, 6);
  for (const { name, notes } of closets) {
    const runs = notes.filter(note => note.kind === 'closet');
    const corners = runs.filter(run => run.corner);
    assert.ok(corners.length, `${name} has no open corner`);
    for (const run of runs) assert.equal(Math.round(run.deep * 12 * 100) / 100, 16, name);
    for (const { corner, deep } of corners) for (const arm of corner) assert.ok((arm - deep) * 12 >= 10.5, `${name} corner is too tight`);
  }
});

test('Every bathroom vanity is the one the owner chose or made of standard cabinets, with drawers and a trash can under each sink', options, async () => {
  const { measure } = await load('measure.mjs');
  const baths = measure().rooms.filter(({ notes }) => notes.some(({ kind }) => kind === 'vanity'));
  assert.equal(baths.length, 7);
  for (const { name, notes } of baths) {
    const boxes = notes.filter(({ kind, z2 }) => kind === 'cabinet' && z2 === 2.76), sinks = boxes.filter(({ sink }) => sink), [vanity] = notes.filter(({ kind }) => kind === 'vanity');
    assert.ok(vanity.drawers, `${name} has no drawers`);
    assert.equal(!!vanity.product, /^Powder|^Bath [234]/i.test(name), name);
    if (vanity.product) { assert.ok(vanity.w === 3 && vanity.middle && vanity.bin, name); continue; }
    assert.equal(sinks.length, vanity.sinks, name);
    assert.ok(sinks.every(({ bin }) => bin), `${name} has no trash can under a sink`);
    for (const { w } of boxes) assert.ok(Math.abs(w * 4 - Math.round(w * 4)) < 1e-6, `${name} has a cabinet ${w * 12} inches wide`);
  }
});

test('Every toilet has a paper holder in reach, beside the front of its seat and clear of the bowl', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const chosen of [{}, { guestSplit: true }, { powderWindow: 'small' }]) {
    const { furniture } = measure(chosen), toilets = furniture.filter(({ kind }) => kind === 'toilet'), holders = furniture.filter(({ kind }) => /^paper(Holder|Stand)$/.test(kind)); assert.equal(toilets.length, 7); assert.equal(holders.length, 7);
    for (const { args: [x, y, turn], level, room } of toilets) {
      const near = holders.filter((h) => h.level === level).map(({ min, max }) => { const corners = [min, max].map(([a, b]) => [(a - x) * Math.cos(turn) - (b - y) * Math.sin(turn), (a - x) * Math.sin(turn) + (b - y) * Math.cos(turn)]), [u, v] = [0, 1].map((k) => corners.map((c) => c[k]).sort((a, b) => a - b)); return { side: Math.min(...u.map(Math.abs)), from: v[0], to: v[1], crosses: u[0] < 0 && u[1] > 0 }; });
      assert.ok(near.some(({ side, from, to, crosses }) => !crosses && side > 0.85 && side < 1.75 && from > 1 && to < 2.8), `${room}: ${JSON.stringify(near)}`);
    }
  }
});

test('The powder room paper holder never hangs in front of its window', options, async () => {
  const [{ measure }, { POWDER_WINDOWS }] = await Promise.all([load('measure.mjs'), load('plan.js')]);
  for (const [powderWindow] of Object.values(POWDER_WINDOWS).flat()) {
    const { furniture, P } = measure({ powderWindow }), window = P.ext1[0].ops.find(({ a }) => a === 33.1), [roll] = furniture.filter(({ kind, room }) => /^paper/.test(kind) && room === 'Powder room');
    assert.ok(roll.kind === 'paperStand' || roll.max[2] < window.s - 0.3, powderWindow);
  }
});

test('Windows side by side each have their own shade, clear of the post between them', options, async () => {
  const [{ measure }, { POST, unitsOf }] = await Promise.all([load('measure.mjs'), load('plan.js')]);
  const { P, furniture } = measure(), shades = furniture.filter(({ kind }) => kind === 'wovenShade'), shaded = [];
  for (const [level, walls] of [P.ext0, P.ext1, P.ext2].entries()) for (const { side, f, ops } of walls) for (const o of ops.filter(({ units }) => units > 1)) {
    const k = 'NS'.includes(side) ? 1 : 0, over = shades.filter(({ level: n, min, max }) => n === level && Math.abs((min[1 - k] + max[1 - k]) / 2 - f) < 1.2 && min[k] > o.a - 0.3 && max[k] < o.b + 0.3);
    if (!over.length) continue;
    shaded.push(level); assert.equal(over.length, o.units, `${o.a} on floor ${level}`);
    for (const e of unitsOf(o).slice(1, -1)) { const m = o.a + (o.b - o.a) * e; for (const { min, max } of over) assert.ok(max[k] <= m - POST / 2 || min[k] >= m + POST / 2, `${o.a} on floor ${level}`); }
  }
  assert.deepEqual(shaded, [0, 1, 2, 2]); // those in the family room are not in the list of furniture
});

test('The Christmas tree can be removed, and the piano stays', options, async () => {
  const { measure } = await load('measure.mjs'), near = more => measure(more).movable.map(p => p.id).filter(id => id.startsWith('tree and piano/'));
  assert.deepEqual(near({}), ['tree and piano/tree1', 'tree and piano/piano1']); assert.deepEqual(near({ christmasTree: false }), ['tree and piano/piano1']);
});

test('Every new way to seat the living room leaves the patio door, fire, piano, tree and walkway clear', options, async () => {
  const [{ measure }, { SEATING }] = await Promise.all([load('measure.mjs'), load('seating.js')]), seen = new Set();
  for (const [id] of Object.values(SEATING).flat()) {
    const { movable } = measure({ seating: id }), seats = movable.filter((p) => /^(sofa|rug and chairs|seating \w+)\//.test(p.id)), others = movable.filter((p) => p.id.startsWith('tree and piano/'));
    assert.ok(seats.length && seats.every((p) => p.id.startsWith(`seating ${id}/`) !== (id === 'rear')), id); seen.add(JSON.stringify(seats.map(({ low, high }) => [low, high])));
    const blocked = [...others, { id: 'patio door', low: [11.17, 0.91], high: [14.17, 4] }, { id: 'fire', low: [0.92, 7.6], high: [5, 15.2] }, { id: 'walkway', low: [16.1, 0.91], high: [19, 21.84] }];
    // The first L was there before, and the saved layout moves it and takes its chairs away. The chair of the small one stands in the L's open corner, inside its box.
    if (id === 'rear') continue;
    seats.forEach((a, i) => { for (const b of [...blocked, ...(id === 'small' ? [] : seats.slice(i + 1))]) assert.ok([0, 1].some((k) => a.high[k] <= b.low[k] || b.high[k] <= a.low[k]), `${id}: ${a.id} is in the way of ${b.id}`); });
  }
  assert.equal(seen.size, 11); // the two with a chaise mirror each other in the same box
});

test('Every style of porch chair keeps its pieces and stays clear of the wall, its table and the open windows', options, async () => {
  const [{ measure }, { PORCH_CHAIRS }] = await Promise.all([load('measure.mjs'), load('porchchairs.js')]);
  for (const [id] of Object.values(PORCH_CHAIRS).flat()) {
    const set = measure({ porchChairs: id }).movable.filter((p) => p.id.startsWith('porch chairs/')), at = Object.fromEntries(set.map((p) => [p.id.slice(13), p]));
    assert.deepEqual(Object.keys(at).sort(), ['chair1', 'chair2', 'chair3', 'chair4', 'table1', 'table2'], id); // the saved layout takes some away by name
    for (const p of set) assert.ok(p.low[1] >= 52.16 && p.high[1] <= 54.72, `${id}: ${p.id} is ${p.low[1]} to ${p.high[1]}`);
    for (const [a, b] of [['chair1', 'table1'], ['table1', 'chair2'], ['chair3', 'table2'], ['table2', 'chair4']]) assert.ok(at[a].high[0] <= at[b].low[0], `${id}: ${a} is in ${b}`);
    assert.ok(at.chair2.high[0] <= 8.04 && at.chair3.low[0] >= 24.95, `${id} is in the way of a window`);
  }
});

test('Every bedroom closet has room to hang dresses, or the few long things of the boys', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const room of measure().rooms.filter(({ name }) => /^(Guest room|Master|Bedroom \d) closet$/.test(name))) {
    const his = /[34]/.test(room.name), wide = room.notes.filter(({ kind }) => kind === 'closet').flatMap(({ sections }) => sections).filter(([, kind]) => kind === (his ? 'long' : 'dresses')).reduce((sum, [width]) => sum + width, 0);
    assert.ok(wide * 12 >= (his ? 11 : room.name === 'Guest room closet' ? 12 : 18), `${room.name} has only ${wide * 12} inches`); // long clothes are rare there
  }
});

test('Both guest closets have two rods for short clothes, a smaller part for long ones, and pull-outs under shelves in the rest', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const guestSplit of [false, true]) {
    const runs = measure({ guestSplit }).rooms.find(({ name }) => name === 'Guest room closet').notes.filter(({ kind }) => kind === 'closet'), wide = Object.fromEntries(runs.flatMap(({ sections }) => sections).map(([w, kind]) => [kind, w]));
    assert.deepEqual(Object.keys(wide).sort(), ['double', 'dresses', 'small']); assert.equal(wide.small, 1.5, 'the drawers are wider than the owner likes'); assert.ok(wide.double > 2 * wide.dresses, 'the long clothes take too much room'); assert.equal(runs.find(({ corner }) => corner).rods.length, 2);
    for (const arm of runs.find(({ corner }) => corner).corner) assert.ok((arm - 16 / 12) * 12 > (guestSplit ? 8.5 : 10.5), 'the corner is too tight');
    assert.ok(wide.double > 3, 'the short clothes are not on the longer wall');
  }
});

test("In the kids' closets long clothes hang at 68 inches, the corner rods keep the usual heights, and the baskets have only shelves above", options, async () => {
  const { measure } = await load('measure.mjs');
  const closets = measure().rooms.filter(({ name }) => /^Bedroom \d closet$/.test(name));
  for (const room of closets) {
    const runs = room.notes.filter(({ kind }) => kind === 'closet'), kinds = runs.flatMap(({ sections }) => sections.map(([, kind]) => kind));
    const heights = (kind) => runs.filter(({ sections }) => sections.some(([, k]) => k === kind)).flatMap(({ rods }) => rods.map((z) => Math.round(z * 24) / 2)).filter((z, i, all) => all.indexOf(z) === i);
    const [long, stack] = { 2: ['dresses', 'mixed'], 5: ['dresses', 'folded'] }[room.name[8]] || ['long', 'trio'];
    assert.deepEqual([heights(long), heights('double')], [[68], [81, 38.5]], room.name);
    assert.ok(kinds.includes(stack), room.name);
  }
});

test("Bedroom 2's closet has dresses in the corner, narrow pull-outs, a shelf each for spare bedding, and room for a window over the shirts", options, async () => {
  const { measure } = await load('measure.mjs');
  const runs = (name) => measure().rooms.find((room) => room.name === name).notes.filter((n) => n.kind === 'closet');
  const wide = (name, kind) => runs(name).flatMap(({ sections }) => sections).filter(([, k]) => k === kind).reduce((sum, [w]) => sum + w, 0), hers = runs('Bedroom 2 closet');
  assert.deepEqual(hers.find(({ corner }) => corner).sections.map(([, kind]) => kind), ['dresses']);
  assert.deepEqual(hers.flatMap(({ sections }) => sections.map(([, kind]) => kind)).sort(), ['double', 'dresses', 'mixed', 'upper']); for (const kind of ['mixed', 'upper']) assert.equal(wide('Bedroom 2 closet', kind), 1.5, 'her two sets of shelves are not the same width');
  const stacks = hers.flatMap(({ stacks = [] }) => stacks); assert.equal(stacks.length, 2); for (const all of stacks) all.slice(1).forEach((z, i) => assert.ok(z - all[i] >= 1, 'the shelves are too tight for a hand'));
  const { bedding, corner, deep } = hers.find((run) => run.corner); assert.ok(bedding && corner[0] - deep > 1.7, 'the pillows and blankets are hard to reach in the corner');
  const room = (chosen) => measure(chosen).rooms.find(({ name }) => name === 'Bedroom 2 closet'), lit = room({ closetWindow: true }), [{ a, b, s }] = lit.windows; assert.ok(!room().windows.length && !hers.some(({ window }) => window), 'the window is there without its option');
  const run = lit.notes.find(({ window }) => window), start = run.at[1] - run.long / 2 + 0.125;
  assert.ok(run.sections[0][1] === 'double' && a > start && b < start + run.sections[0][0], 'the window is not between the panels beside the shirts'); assert.ok(s > run.rods[0] + 0.3, 'the window is behind the shirts');
});

test("The boys' closets have most of their rods for shirts, narrow pull-outs, roomy shelves, high places for spare bedding, and corners open enough to reach into", options, async () => {
  const { measure } = await load('measure.mjs');
  for (const n of [3, 4]) {
    const runs = measure().rooms.find(({ name }) => name === `Bedroom ${n} closet`).notes.filter(({ kind }) => kind === 'closet'), sections = runs.flatMap((run) => run.sections), wide = Object.fromEntries(sections.map(([w, kind]) => [kind, w]));
    assert.deepEqual(sections.map(([, kind]) => kind).sort(), ['double', 'long', 'trio', 'upper']); assert.deepEqual([wide.trio, wide.upper], [1.5, 1.5], 'the shelves and drawers are wider than the owner likes');
    assert.ok(2 * wide.double + wide.upper > 6 * wide.long, 'the long clothes take too much room');
    const stacks = runs.flatMap(({ stacks = [] }) => stacks); assert.equal(stacks.length, 2); for (const all of stacks) all.slice(1).forEach((z, i) => assert.ok(z - all[i] >= 1, 'the shelves are too tight for a hand'));
    const { bedding, corner, deep } = runs.find((run) => run.corner); assert.ok(bedding && runs.some(({ blanket }) => blanket), 'there is no place for the spare bedding');
    for (const arm of corner) assert.ok((arm - deep) * 12 >= 11, 'the corner is too tight');
  }
});

test('The shared master closet has shelves, drawers and long clothes for two, one set of spare bedding, and a window that is an option', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const masterWindow of [true, false]) for (const shortShower of [false, true]) {
    const { P, rooms } = measure({ masterWindow, shortShower }), { notes, windows } = rooms.find(({ name }) => name === 'Master closet'), runs = notes.filter(({ kind }) => kind === 'closet'), sections = runs.flatMap((run) => run.sections), of = (kind) => sections.filter(([, k]) => k === kind).map(([w]) => w);
    assert.deepEqual(['mixed', 'trio', 'upper', 'long', 'low'].map((kind) => of(kind).length), [1, 1, 2, 2, masterWindow ? 2 : 0]); for (const w of [...of('mixed'), ...of('trio'), ...of('upper')]) assert.equal(w, 1.5, 'the shelves and drawers are wider than the owner likes');
    const stacks = runs.flatMap(({ stacks = [] }) => stacks); assert.equal(stacks.length, 4); for (const all of stacks) all.slice(1).forEach((z, i) => assert.ok(z - all[i] >= 1, 'the shelves are too tight for a hand'));
    for (const { rods } of runs.filter((run) => run.sections.some(([, kind]) => kind === 'dresses' || kind === 'long'))) assert.deepEqual(rods.map((z) => Math.round(z * 12)), [68]);
    assert.equal(runs.filter(({ bedding }) => bedding).length, 1, 'one set of spare bedding is enough');
    for (const { at: [x, y], long } of runs.filter(({ at: [x] }) => x < 28.2)) assert.ok(y + long / 2 < P.toCloset - 0.3 || y - long / 2 > P.toCloset + 2.66 + 0.3, `shelves at ${x}, ${y} are in front of the door`);
    assert.equal(windows.length, masterWindow ? 1 : 0);
    if (masterWindow) { const [{ a, b, s }] = windows, run = runs.find((r) => r.sections.some(([, kind]) => kind === 'low')); assert.ok(s > run.rods[0] + 0.3, 'the window is behind the shirts'); assert.ok(a >= run.at[0] - run.long / 2 + 0.125 && b <= run.at[0] + run.long / 2 - 0.125, 'the window is behind the panels'); }
  }
});

test('Each basement window has a well deep enough to climb out, or is above the ground', options, async () => {
  const [{ measure }, { wellsOf }, { FLOOR0, GRADE, PAVER, SKIRT }] = await Promise.all([load('measure.mjs'), load('wells.js'), load('plan.js')]);
  for (const rearEgress of [false, true]) {
    const { P, rooms, windows: every } = measure({ rearEgress }), wells = wellsOf(P), all = every.filter(({ floor }) => floor === 0), windows = all.filter(({ s }) => FLOOR0 + s < GRADE + 0.1);
    assert.equal(windows.length, wells.length);
    const high = all.filter((w) => !windows.includes(w)), left = P.ext1[0];
    assert.equal(high.length, 3);
    for (const { a, b, s, h } of high) {
      assert.ok(FLOOR0 + s > PAVER + 0.1 && FLOOR0 + h <= SKIRT + 1e-9 && h - s > 0.8, 'not in the stone base, above the pavers');
      assert.ok(left.low.some((w) => w.a === a && w.b === b && Math.abs(w.s - FLOOR0 - s) < 1e-9 && Math.abs(w.h - FLOOR0 - h) < 1e-9), 'no opening in the concrete outside');
    }
    for (const [name, count] of [['Rec room', 2], ['Bath 5', 1], ['Bedroom 5', 1], ['Game area', 0]]) assert.equal(rooms.find((room) => room.name === name).windows.length, count, name);
    assert.equal(wells.length, 1);
    for (const { a, b, s } of windows) {
      const well = wells.find((w) => w.sill === s && w.a < a && w.b > b);
      assert.ok(well, `no well around the window at ${a}`);
      assert.ok(well.out - 0.35 >= 3 && s * 12 <= 44, 'too tight for a way out');
    }
    const [own] = rooms.find(({ name }) => name === 'Bedroom 5').windows, well = wells.at(-1);
    assert.ok(own && well.a < own.a && well.b > own.b && well.side === (rearEgress ? 'E' : 'S'), 'bedroom 5 needs its own way out');
  }
});

test('The air conditioners have room to breathe and stay clear of the way out of the basement', options, async () => {
  const [{ units, diningWall }, { garden }, { measure }, { wellsOf }] = await Promise.all(['airconditioners.js', 'garden.js', 'measure.mjs', 'wells.js'].map(load));
  for (const dining of [false, true]) for (const rearEgress of [false, true]) {
    const { P } = measure({ dining, rearEgress }), ac = units(P), { beds, path } = garden(P);
    assert.ok(ac.wall >= 1 && ac.apart >= 2 && ac.at[0] - diningWall(P) >= 1);
    assert.ok(56 - beds.at(-1) - ac.end >= 1 - 1e-6);
    if (rearEgress) { const [{ a, b }] = wellsOf(P); assert.ok(ac.at[0] - b >= 1 && diningWall(P) + beds[0] < a && beds.length === 2, 'something stands on the grate'); } else assert.ok(beds.length === 1 && beds[0] > 15);
    assert.ok(path >= 3, 'the walkway passes in front of the bed');
  }
});

test('Closet doors open out of the closet or slide into the wall, except where the drawings show one inward', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const room of measure().rooms.filter(({ name }) => /closet/i.test(name))) {
    assert.ok(room.doors.length, `${room.name} has no door`);
    for (const door of room.doors) if (door.kind !== 'pocket' && !/^(Bedroom [345]|Guest room) closet$/.test(room.name)) assert.notEqual(door.rooms[door.swing > 0 ? 1 : 0].name, room.name, `${room.name} door opens inward`);
  }
});

test('The separate guest closet and laundry have the sizes of the first blueprint, and the hall leads to the bath', options, async () => {
  const { measure } = await load('measure.mjs');
  const normal = measure().rooms, { rooms } = measure({ guestSplit: true }), room = (name) => rooms.find((r) => r.name === name);
  assert.ok(!normal.some(({ name }) => name === 'Guest washer and dryer'));
  const [closet, laundry, bath] = ['Guest room closet', 'Guest washer and dryer', 'Guest bath'].map(room);
  assert.deepEqual([closet, laundry].map(({ area }) => Math.round(area * 10) / 10), [17.2, 12.8]);
  assert.deepEqual(laundry.notes.filter(({ kind }) => kind === 'washer').length, 1);
  assert.ok(closet.notes.some(({ kind }) => kind === 'closet') && !closet.notes.some(({ kind }) => kind === 'washer'));
  const beside = ({ doors }) => doors.map(({ kind, rooms: sides }) => [kind, ...sides.map(({ name }) => name)].join());
  assert.ok([closet, laundry, bath].every((r) => beside(r).some((s) => s.includes('Guest room,') || s.endsWith('Guest room'))), JSON.stringify([closet, laundry, bath].map(beside)));
});

test('The wall between the hall and the kids study closes only that doorway', options, async () => {
  const { measure } = await load('measure.mjs'), into = (o) => measure(o).doors.filter(({ rooms }) => rooms.some(({ name }) => name === 'Kids study')).map(({ a }) => a);
  assert.deepEqual([into({}), into({ studyWall: true })], [[23, 22.25], [23]]);
});

test('Upstairs only the laundry and mechanical rooms have 3 ft doors, and bedroom doors are 2\'-8" or 2\'-6"', options, async () => {
  const { measure } = await load('measure.mjs');
  const doors = measure().doors.filter(({ floor, kind }) => floor === 2 && (kind === 'door' || kind === 'pocket')), wide = ({ a, b }) => Math.round((b - a) * 120) / 10;
  const into = (pattern) => doors.filter(({ rooms }) => rooms.some(({ name }) => pattern.test(name)));
  assert.deepEqual(doors.filter((d) => wide(d) === 36).map((d) => d.rooms.map(({ name }) => name).filter((name) => /^(Laundry|Mechanical)/.test(name)).length > 0), [true, true]);
  assert.ok(doors.every((d) => wide(d) <= 36));
  const bedrooms = into(/^(Master bedroom|Bedroom [234])$/);
  assert.ok(bedrooms.length >= 10 && bedrooms.every((d) => wide(d) === 30 || Math.abs(wide(d) - 32) < 0.2), bedrooms.map(wide).join());
});

test('The house, porch and fence stay on the lot, and the driveway reaches the sidewalk', options, async () => {
  const [{ LOT, STREET, DRIVE }, { STRIP }, THREE, { createHouse, defaults }] = await Promise.all([load('plan.js'), load('fence.js'), load('node_modules/three/build/three.module.js'), load('house.js')]);
  assert.deepEqual([LOT.right - LOT.left, LOT.front - LOT.back], [75, 130]);
  assert.ok(STRIP.outer.left > LOT.left && STRIP.outer.right < LOT.right && STRIP.outer.back > LOT.back);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update({ ...defaults() }, 45, 38);
  const box = new THREE.Box3(), named = (part) => house.groups.base.children.filter((m) => m.name.startsWith(part));
  for (const m of named('yard')) box.expandByObject(m);
  assert.ok(Math.abs(box.max.z + 26 - STREET.walk[0]) < 0.01, 'the driveway ends at the sidewalk');
  assert.ok(DRIVE[1] < LOT.right);
});

test('Lot coverage counts walls, roofs and paving on the lot once, and follows the options', options, async () => {
  const { measure } = await load('measure.mjs');
  const { roof, buildings, hard, front } = measure().cover, less = measure({ wrapWalk: false }).cover, wide = measure({ dining: true }).cover;
  // The brick footprint less the open corner beside the garage doors, and the dining room.
  const walls = 56 * 52 - 23.1 * 5 + 15.17 * 5;
  assert.ok(Math.abs(buildings.area - walls) < 12, `buildings ${buildings.area}`);
  // Seen from above, the roofs hide the whole house and the front porch.
  assert.ok(roof.area > walls + 33 * 5, `roofs ${roof.area}`);
  assert.ok(buildings.area < roof.area && roof.area < hard.area && hard.area < 9750);
  assert.equal(buildings.share, buildings.area / 9750);
  assert.ok(less.hard.area < hard.area - 80 && less.front.area < front.area && less.roof.area === roof.area);
  assert.ok(wide.buildings.area > buildings.area + 10);
  assert.deepEqual([roof, buildings, hard, front].map(({ limit }) => limit), [undefined, 0.3, 0.6, 0.35]);
  for (const c of [buildings, hard, front]) assert.equal(c.over, c.share > c.limit);
});

test('The rooms that changed have the sizes on the drawings', options, async () => {
  const { measure } = await load('measure.mjs'), { rooms, P } = measure();
  for (const [name, wide, long] of [['Guest room', 12, 12], ['Guest room closet', 12, 4], ['Mud room', 6.5, 12.75], ['Laundry', 12.17, 7], ['Bedroom 2', 12.17, 13.75], ['Bath 2', 5, 9.5], ['Bedroom 2 closet', 5, 6.83], ['Bedroom 3 closet', 5.58, 5.08], ['Bedroom 4 closet', 5.58, 5.08], ['Mechanical room', 5, 4]]) {
    const room = rooms.find((r) => r.name === name); assert.ok(Math.abs(room.wide - wide) < 0.04 && Math.abs(room.long - long) < 0.04, `${name}: ${room.wide} x ${room.long}`);
  }
  assert.ok(P.living[0] + P.living[1] < 4000, `${P.living} sq ft`);
});

test('Both laundry doors clear the machines on the rear wall', options, async () => {
  const { P, rooms } = (await load('measure.mjs')).measure(), machines = rooms.find((r) => r.name === 'Laundry').notes.filter((n) => n.kind === 'washer').map((n) => n.at[1]);
  const doors = P.int2.filter((w) => w[0] === 'y' && [37.08, 49.67].includes(w[1])).flatMap((w) => w[5] ?? []).filter((d) => Math.abs(d.b - d.a - 3) < 0.01);
  assert.equal(machines.length, 2); assert.equal(doors.length, 2);
  for (const { a, b } of doors) assert.ok(a - 0.35 > Math.max(P.mech, ...machines) - 0.01 && b < 32, `door from ${a} to ${b}`);
});

test('The laundry sink is by the wall, its wall cabinets reach the ceiling, and a 3 ft space for the robot vacuum and hamper is open under the counter', options, async () => {
  const { measure } = await load('measure.mjs');
  const { notes } = measure().rooms.find(r => r.name === 'Laundry'), cabinets = notes.filter(n => n.kind === 'cabinet');
  const base = cabinets.filter(n => n.z1 < 1).map(n => [n.at[0] - n.w / 2, n.at[0] + n.w / 2, n.sink]).sort((a, b) => a[0] - b[0]), washer = Math.min(...notes.filter(n => n.kind === 'washer').map(n => n.at[0] - n.w / 2));
  assert.deepEqual(base.map(([, , sink]) => !!sink), [true, false]);
  assert.ok(base[0][0] - 37.5 < 0.1 && washer - base[1][1] >= 3, `${base[0][0]}, ${washer - base[1][1]}`);
  for (const { z1, z2 } of cabinets.filter(n => n.z1 > 1)) assert.ok(Math.abs(z2 - z1 - 3.5) < 0.01 && z2 > 8.8 && z2 < 9, `${z1} to ${z2}`);
});

test('The dormer angle changes only the three front gables, and the main roof stays 7 in 12 with a gentle top under the height limit', options, async () => {
  const [{ GRADE }, THREE, { createHouse, defaults }] = await Promise.all([load('plan.js'), load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })), ray = new THREE.Raycaster();
  const build = (angle, limit, right) => {
    house.update(defaults(), angle, limit, right);
    const mesh = house.groups.roof.children.find((m) => m.name === 'roof: shingle'); mesh.updateMatrixWorld(true);
    const height = (x, y) => { ray.set(new THREE.Vector3(x - 28, 99, y - 26), new THREE.Vector3(0, -1, 0)); return 99 - ray.intersectObject(mesh)[0].distance; };
    const slope = (x, y) => (Math.atan(height(x, y + 1) - height(x, y)) * 180) / Math.PI; // of the back, which has no gables
    return { top: house.ridge - GRADE, main: [slope(16, 0), slope(16, 22)], wing: [slope(54, 12), slope(54, 18)], height,
      gables: [[6.955, 52], [26.21, 52], [44.46, 33]].map(([x, y]) => (Math.atan(height(x - 1, y) - height(x - 2, y)) * 180) / Math.PI) };
  };
  const drawn = build(45, 38), pitch = (Math.atan(7 / 12) * 180) / Math.PI;
  assert.ok(Math.abs(drawn.top - 37.58) < 0.1, `ridge ${drawn.top}`);
  for (const a of [...drawn.main, ...drawn.wing]) assert.ok(Math.abs(a - pitch) < 0.1, `slope ${a}`);
  // Three ridges, each lower than the one to its left, with one plane behind the first two.
  const ridges = [[10, 26.085], [36, 16.415], [54.5, 22.165]].map(([x, y]) => drawn.height(x, y));
  assert.ok(ridges[0] - ridges[1] > 5 && ridges[1] - ridges[2] > 3, `ridges ${ridges}`);
  assert.ok(Math.abs(drawn.height(30, 8) - drawn.height(36, 8)) < 0.01);
  for (const angle of [20, 30, 45, 60]) {
    const { top, main, wing, gables } = build(angle, 38);
    assert.deepEqual([top, main, wing], [drawn.top, drawn.main, drawn.wing], `main roof at ${angle}`);
    for (const a of gables) assert.ok(Math.abs(a - angle) < 0.1, `gables ${gables} at ${angle}`);
  }
  for (const right of [25, 60, 45]) {
    const { top, main, wing, gables } = build(45, 38, right);
    assert.deepEqual([top, main, wing], [drawn.top, drawn.main, drawn.wing], `main roof with the right one at ${right}`);
    [45, 45, right].forEach((angle, i) => assert.ok(Math.abs(gables[i] - angle) < 0.1, `gables ${gables} with the right one at ${right}`));
  }
  const low = build(45, 34);
  assert.ok(Math.abs(low.top - 34) < 0.01 && Math.abs(low.main[0] - pitch) < 0.1 && Math.abs(low.main[1] - 14.04) < 0.1, `main roof ${low.main} under 34 ft`);
});

test('The front gables run into the roof behind them with no opening beside them, at any slope', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), ray = new THREE.Raycaster(); // faces show from one side only, as in the page
  for (const [angle, limit, right] of [[20, 38], [45, 38], [54, 34], [60, 30], [60, 38], [54, 38, 20], [20, 38, 60]]) {
    house.update(defaults(), angle, limit, right);
    const meshes = house.groups.roof.children.filter((m) => m.name === 'roof: shingle'); for (const m of meshes) m.updateMatrixWorld(true);
    const open = [];
    for (const [x1, x2, front] of [[-0.3, 33.2, 53], [37.8, 56.3, 33.6]]) for (let x = x1; x < x2; x += 0.25) for (let y = front - 14; y < front; y += 0.25) { ray.set(new THREE.Vector3(x - 28, 60, y - 26), new THREE.Vector3(0, -1, 0)); if (!ray.intersectObjects(meshes).length) open.push([x, y]); }
    assert.deepEqual(open, [], `open roof at ${angle} degrees`);
  }
});

test('Everything flat outdoors is counted as paving or known not to be', options, async () => {
  const [{ PAVING }, THREE, { createHouse, defaults }] = await Promise.all([load('coverage.js'), load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // Off the lot, or standing on ground that is counted by itself, or planted. Add new paving to PAVING in coverage.js, and anything else here.
  const other = /^((street|lot line|fence|gates|cans|firewood|ball locker|porch columns): |air conditioners: (crock|dark|matteBlack|metal)$|yard: ashlar(Joint|Stone)$|(yard|garden): (shrub|mulch|cedarDark|leaf\w+)$)/;
  const flat = ({ geometry }) => { const p = geometry.attributes.position.array; let sum = 0; for (let i = 0; i < p.length; i += 9) sum += Math.max(0, (p[i + 5] - p[i + 2]) * (p[i + 6] - p[i]) - (p[i + 3] - p[i]) * (p[i + 8] - p[i + 2])) / 2; return sum; };
  for (const chosen of [{}, { dining: true }]) {
    house.update({ ...defaults(), ...chosen }, 45, 38);
    const names = [...house.groups.base.children, ...house.groups.site.children].filter((m) => m.geometry && flat(m) > 2).map((m) => m.name);
    assert.ok(names.filter((name) => PAVING.test(name)).length >= 6);
    assert.deepEqual(names.filter((name) => !PAVING.test(name) && !other.test(name)), [], 'not in the impervious coverage');
  }
});

test('The sizes on the elevations are of the house, without the patio, and follow the dining room, and the front has the space to the property lines', options, async () => {
  const [{ dimensions }, { feet }, THREE, { createHouse, defaults }] = await Promise.all([load('dimensions.js'), load('plan.js'), load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const sizes = (chosen) => {
    house.update({ ...defaults(), ...chosen }, 45, 38);
    return Object.fromEntries(Object.entries(dimensions(house)).map(([view, { below }]) => [view, below.map(({ at, half }) => at.slice(1).map((q, i) => feet(q - at[i], half)).join(' '))]));
  };
  const plain = sizes({});
  assert.deepEqual(plain, {
    front: ['9\'-10 1/2" 32\'-11" 23\'-1" 9\'-1 1/2"', '56\'-0"'],
    rear: ['15\'-2" 15\'-10" 25\'-0"', '56\'-0"'],
    left: ['5\'-0" 52\'-0" 5\'-0"', '57\'-0"', '62\'-0"'],
    right: ['5\'-0" 47\'-0" 5\'-0" 5\'-0"', '57\'-0"', '62\'-0"'],
  });
  assert.equal(sizes({ dining: true }).left[1], '58\'-0"');
  // The points between the ends are where the drawn walls stand.
  const corners = (group, name, axis, shift) => house.groups[group].children.filter((m) => m.name === name).flatMap((m) => [...m.geometry.attributes.position.array].filter((_, i) => i % 3 === axis).map((v) => v + shift));
  const [x, y, x2, y2] = [['f1', 'walls 1: brick', 0, 28], ['f1', 'walls 1: brick', 2, 26], ['f2', 'walls 2: brick', 0, 28], ['f2', 'walls 2: brick', 2, 26]].map((a) => () => corners(...a));
  const stands = (points, wall) => { const set = wall(); for (const q of points) assert.ok(set.some((v) => Math.abs(v - q) < 0.05), `no wall at ${q}`); };
  sizes({});
  const { front, rear, right } = dimensions(house);
  stands([...front.below[0].at.slice(1, -1), ...rear.below[0].at], x); stands(right.below[0].at.slice(0, -1), y); stands(rear.above[0].at, x2); stands(right.above[0].at, y2);
});

test('The guest shower has a slim bench across its rear end, clear of the glass, with the handle and hand shower in reach', options, async () => {
  const [THREE, { createHouse, defaults }, { CX, CY }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'builder.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(defaults(), 45, 38);
  const points = mat => house.groups.furn.children.filter(({ name }) => name === `guest room: ${mat}`).flatMap(({ geometry: { attributes: { position: p } }, position: o }) => Array.from({ length: p.count }, (_, i) => [p.getX(i) + o.x + CX, p.getZ(i) + o.z + CY, p.getY(i) + o.y])).filter(([x, y]) => x > 19.9 && x < 23.1 && y > 29.2 && y < 34.5);
  const top = points('quartz').filter(([, , z]) => z > 1.4 && z < 1.55), reach = k => [Math.min(...top.map(p => p[k])), Math.max(...top.map(p => p[k]))];
  assert.ok(top.length && reach(0)[0] < 20.01 && reach(0)[1] > 22.99, 'all the way across'); assert.ok(reach(1)[0] < 29.26 && reach(1)[1] > 30.2 && reach(1)[1] < 30.5, 'about a foot deep, behind the tiled part of the right side');
  const controls = points('bronze').filter(([x, , z]) => x < 20.5 && z > 2 && z < 6); assert.ok(controls.length && controls.every(([, y]) => y < 31 || (y > 31.4 && y < 32.6)), 'on the left wall, within reach of the bench, and the loofah hook past them');
  for (const bottle of ['amber', 'pearl', 'sage']) assert.ok(points(bottle).some(([x, y]) => x < 20.4 && Math.abs(y - 32) < 0.6), `no ${bottle} bottle on the left wall`);
  assert.ok(!points('bronze').some(([, y, z]) => y > 34 && z > 2 && z < 6.5), 'nothing is left under the head');
});

test('Wall tile goes up to the ceiling in every shower and at the tub, and shower heads are in the middle', options, async () => {
  const [THREE, { createHouse, defaults }, { CX, CY }, { CEIL, CEIL0, FLOOR0, FLOOR2 }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'builder.js', 'plan.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(defaults(), 45, 38);
  const points = (group, mat) => house.groups[group].children.filter(({ name }) => name.endsWith(`: ${mat}`)).flatMap(({ geometry: { attributes: { position: p } }, position: o }) => Array.from({ length: p.count }, (_, i) => [p.getX(i) + o.x + CX, p.getZ(i) + o.z + CY, p.getY(i) + o.y]));
  const { rooms } = (await load('measure.mjs')).measure({}); let found = 0; // a tub is noted at the middle of its front edge
  for (const { name, notes } of rooms) for (const n of notes.filter(({ kind }) => kind === 'shower' || kind === 'tub')) {
    const [group, floor, top] = { furn: ['furn', 0, CEIL], furn0: ['furn0', FLOOR0, CEIL0] }[n.floor] ?? ['furn2', FLOOR2, FLOOR2 + CEIL], w = n.w / 2 || 3.4, d = n.d / 2 || 3.4, inside = ([x, y]) => Math.abs(x - n.at[0]) < w + 0.01 && Math.abs(y - n.at[1]) < d + 0.01; found++;
    assert.ok(Math.abs(Math.max(...['wallTile', 'bathStone'].flatMap((m) => points(group, m)).filter(inside).map((p) => p[2])) - top) < 0.01, `${name}: tile stops short of the ceiling`);
    if (n.kind === 'tub') continue;
    const head = points(group, 'bronze').filter((p) => inside(p) && p[2] > floor + 6.56 && p[2] < floor + 6.64), middle = [0, 1].map((k) => (Math.min(...head.map((p) => p[k])) + Math.max(...head.map((p) => p[k]))) / 2);
    assert.ok(head.length && (Math.abs(middle[0] - n.at[0]) < 0.02 || Math.abs(middle[1] - n.at[1]) < 0.02), `${name}: the head is off to one side`);
  }
  assert.equal(found, 7, 'six showers and a tub');
});

test('The Top view shows the size of the lot and the distance from each property line to the brick', options, async () => {
  const [THREE, { createHouse, defaults }, { lotSizes }, { feet }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'dimensions.js', 'plan.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const sizes = (choices) => { house.update({ ...defaults(), ...choices }, 45, 38); return Object.fromEntries(lotSizes(house).map(({ name, size }) => [name, feet(size, true)])); };
  const drawn = { 'Lot width': `75'-0"`, 'Lot depth': `130'-0"`, 'Front setback': `42'-11 1/2"`, 'To porch': `37'-11 1/2"`, 'Rear setback': `30'-0 1/2"`, 'To main wall': `35'-0 1/2"`, 'Left setback': `9'-10 1/2"`, 'Right setback': `9'-1 1/2"` };
  assert.deepEqual(sizes({}), drawn, 'measured to the brick, not to the stone base');
  assert.deepEqual(sizes({ dining: true }), { ...drawn, 'Rear setback': `29'-0 1/2"` });
});

test('The pantry shelves span the whole straight wall, the cleaning things fit beside each other, and the mud room is built like a walk-in closet', options, async () => {
  const [{ measure }, { buildPlan, BACK, HATCH, RECESS }, { tools }] = await Promise.all([load('measure.mjs'), load('plan.js'), load('pantry.js')]);
  const { rooms, notes } = measure(), left = 39.17;
  const walls = buildPlan({}).int1.filter(([axis, near]) => axis === 'x' && near === BACK).sort((a, b) => a[3] - b[3]), pantry = notes.find(({ kind }) => kind === 'pantry');
  assert.ok(walls[0][3] <= left && walls.at(-1)[4] >= 55.08 && walls.every((wall, i) => !i || wall[3] <= walls[i - 1][4]), 'the wall has a gap');
  assert.ok(Math.abs(pantry.long - (55.08 - left)) < 0.06, 'the shelves stop short');
  const mudRoom = rooms.find(({ name }) => name === 'Mud room'), [stack, corner, ...others] = mudRoom.notes.filter(({ kind }) => kind === 'closet'), cubbies = notes.find(({ kind }) => kind === 'cubbies');
  assert.deepEqual([stack.sections, corner.sections.map(([, kind]) => kind), corner.rods.length, others], [[[1.5, 'narrow']], ['long'], 1, []]);
  assert.ok(Math.abs(stack.long + corner.long - (45.66 - left)) < 0.02 && Math.abs(BACK + 0.41 + corner.corner[1] + cubbies.long - (RECESS - 0.5)) < 0.05, 'the built-ins do not reach from the kitchen wall to the garage door');
  assert.ok(cubbies.widths.length === 5 && Math.min(...cubbies.widths) >= 16 / 12);
  const { each } = notes.find(({ kind }) => kind === 'backpacks'); assert.ok(each.length === 5 && each.reduce((a, b) => a + b) === 4 && Math.max(...each) === 1, 'the three children and their father each have one backpack, in a cubby of their own');
  const [x1, x2, sill, head] = HATCH, bay = pantry.bays.find((wide) => wide > x2 - x1);
  assert.ok(bay, 'a bay goes around the door for groceries'); assert.equal(sill, 0, 'groceries go straight onto the pantry floor');
  for (const { bins, stool: [wide, high] } of [pantry, measure({ longMud: true }).notes.find(({ kind }) => kind === 'pantry')]) assert.ok(bins * 12 >= 17 + 4 && wide * 12 > 17.375 + 2 && high * 12 > 9.875 + 0.5, 'no room for a 25 lb container with its lid open, or for the step stool');
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load)), house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })); house.update(defaults(), 45, 38);
  const drawn = Object.values(house.groups).flatMap((g) => g.children).filter((m) => m.isMesh), into = new THREE.Vector3(0, 0, 1);
  for (const x of [x1 + 0.1, (x1 + x2) / 2, x2 - 0.1]) for (const z of [0.1, 1, head - 0.1]) { const [first] = new THREE.Raycaster(new THREE.Vector3(x - 28, z, BACK - 1.6 - 26), into).intersectObjects(drawn); assert.match(first.object.name, /^doors/, `something is in front of the door at ${x}, ${z}`); }
  const [upright, mop, broom] = tools(10);
  assert.ok(mop - upright >= 0.975 + 0.08 && broom - mop >= 0.95 + 0.08 && broom + 0.45 <= 10 - 0.16);
});

test('The kitchen is made of standard cabinets as drawn and with every option, with trash and recycling beside the sink, pots under the cooktop and trays next to it', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const chosen of [{}, { undermount: true }, { dining: true }]) {
    const { notes } = measure(chosen).rooms.find(({ name }) => name === 'Kitchen'), at = JSON.stringify(chosen);
    const base = notes.filter(({ kind, z1, z2, w }) => kind === 'cabinet' && z1 < 1 && z2 > 2 && z2 < 3), counter = base.filter(({ w }) => w); assert.ok(counter.length >= 11, at);
    for (const { w } of base) assert.ok(Math.abs(w * 4 - Math.round(w * 4)) < 1e-6 && w >= 0.5 && w <= 3, `${at}: a cabinet ${w * 12} inches wide`);
    const row = (test, k) => base.filter(test).sort((p, q) => p.at[k] - q.at[k]), sinkWall = row(({ at: [, y] }) => y < 3.5, 0), i = sinkWall.findIndex(({ sink }) => sink), trash = sinkWall[i - 1];
    assert.ok(trash.pullOut && trash.w === 1.5 && Math.abs(sinkWall[i].at[0] - trash.at[0] - 2.25) < 0.01, `${at}: 18 inches for two bins, right beside the sink`);
    const x = Math.max(...base.filter((n) => n.at[1] > 5).map((n) => n.at[0])), cooking = row((n) => n.at[0] > x - 0.05 && n.at[1] > 5, 1); assert.deepEqual(cooking.map(({ w }) => w * 12), [24, 15, 36, 15, 24], at); assert.deepEqual(cooking.map((n) => !!n.pullOut), [false, true, false, true, false]);
  }
});

test('What is kept in each kitchen drawer fits in it when it is closed', options, async () => {
  const holds = await load('cookware.js'), drawer = (w) => ({ a: 0.13, b: w - 0.13, z: 0, back: -1.86 }), pullOut = (w) => ({ a: 0.08, b: w - 0.08, z: 0, h: 2.3, back: -1.89 }), DEEP = 0.83, TOP = 0.35;
  const kept = { towels: [1.5, DEEP], wraps: [1.5, DEEP], flatware: [1.5, TOP], leftovers: [2, DEEP], mixing: [2, DEEP], knives: [2, TOP], pots: [3, DEEP], bigPans: [3, DEEP], turners: [3, 0.17], dutchOvens: [2, DEEP], bakingDishes: [2, DEEP], mitts: [2, TOP], eatingBowls: [2.5, DEEP], plates: [2.5, DEEP], placemats: [2.5, TOP], canisters: [2.5, DEEP], mixers: [2.5, DEEP], baking: [2.5, TOP], platters: [2.5, DEEP], servingBowls: [2.5, DEEP], servers: [2.5, TOP], charging: [2, 0.63], roaster: [2.75, DEEP], bins: [1.5], cloths: [0.5], fryingPans: [1.25], spices: [2.75, 1.3, 0.92], trays: [1.25] };
  for (const [name, [w, h, deep]] of Object.entries(kept)) {
    const space = deep ? { a: 0.05, b: w - 0.05, z: 0, h, back: 0.05 - deep, i: 0 } : h ? { ...drawer(w), h } : pullOut(w), low = [9, 9, 9], high = [-9, -9, -9], see = (...points) => points.forEach((p) => p.forEach((v, i) => { low[i] = Math.min(low[i], v); high[i] = Math.max(high[i], v); }));
    const put = (m, u1, u2, d1, d2, z1, z2) => { assert.ok(u2 > u1 && d2 > d1 && z2 > z1, `${name}: a box turned inside out`); see([u1, d1, z1], [u2, d2, z2]); };
    holds[name]({ put, round: put, mount: (m, g, u, d, z) => { g.computeBoundingBox(); const { min, max } = g.boundingBox; see([u + min.x, d + min.z, z + min.y], [u + max.x, d + max.z, z + max.y]); }, lathe: (m, u, d, z, pts) => pts.forEach(([r, y]) => see([u - r, d - r, z + y], [u + r, d + r, z + y])) }, space);
    assert.ok(low[0] > space.a - 0.03 && high[0] < space.b + 0.03 && low[1] > space.back - 0.03 && high[1] < 0.001 && low[2] >= -0.001 && high[2] < space.h, `${name} does not fit: ${low.map((v) => v.toFixed(2))} to ${high.map((v) => v.toFixed(2))} in ${JSON.stringify(space)}`);
  }
});

test('The dish rack stands right of the sink, and the caddy for the sponge and brushes behind it, clear of it, the faucet and the wall', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const chosen of [{}, { undermount: true }, { dining: true }]) {
    const caddies = measure(chosen).notes.filter(({ kind }) => kind === 'caddy'), [{ x, y, sink, faucet }] = caddies;
    assert.equal(caddies.length, 1); assert.ok(y[0] > 0.95 && y[1] < sink && x[0] - faucet > 0.4 && x[1] - faucet < 1.5);
    const [rack] = measure(chosen).notes.filter(({ kind }) => kind === 'dishRack'), wall = 39.25; assert.ok(rack.x[0] - faucet > 1.5 && wall - rack.x[1] > 0.03 && wall - rack.x[1] < 0.2 && rack.y[0] > 0.97 && rack.y[0] < 1.1 && rack.x[0] - x[1] > 0.5 && Math.abs(rack.x[1] - rack.x[0] - 16.93 / 12) < 0.01, 'the dish rack stands right of the sink, is in the corner and is clear of the caddy'); // the kitchen is measured before it slides with the mud room's wall
  }
});

test('Every shower has a niche for its bottles set into an inside wall, and the other side of that wall is closed', options, async () => {
  const [THREE, { createHouse, defaults }, { measure }, { NICHE }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'measure.mjs', 'plan.js'].map(load));
  for (const chosen of [{}, { bathWindow: true, stairWindow: true, dining: true }]) {
    const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })); house.update({ ...defaults(), ...chosen }, 45, 38); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true);
    const showers = measure(chosen).rooms.filter(({ notes }) => notes.some(({ kind }) => kind === 'shower')); assert.equal(showers.length, 6);
    for (const { name, notes } of showers) {
      const niches = notes.filter(({ kind }) => kind === 'niche'), [{ floor, at, into, up }] = niches; assert.equal(niches.length, 1, name);
      const level = +(/\d/.exec(floor)?.[0] ?? 1), walls = [`f${level}`, floor].flatMap((g) => house.groups[g].children), l = Math.hypot(into[0] - at[0], into[1] - at[1]), dir = new THREE.Vector3((into[0] - at[0]) / l, 0, (into[1] - at[1]) / l);
      const from = (d, z) => new THREE.Vector3(at[0] - 28 + dir.x * d, z, at[1] - 26 + dir.z * d), hit = (d, z, way) => new THREE.Raycaster(from(d, z), dir.clone().multiplyScalar(way), 0, 1.5).intersectObjects(walls, false)[0];
      const inside = hit(0, up, 1), beside = hit(0, up + 0.4, 1); assert.ok(inside.distance > 0.2 + NICHE.deep - 0.03 && inside.distance < 0.2 + NICHE.deep, `${name}: ${inside.distance.toFixed(2)} ft to the back of the niche`); assert.ok(beside.distance < 0.18 && /: (wallTile|bathStone)$/.test(beside.object.name), `${name}: no tile over the niche`);
      const behind = hit(1, up, -1); assert.ok(behind && Math.abs(1 - behind.distance - 0.61) < 0.03, `${name}: a hole through the wall`);
    }
  }
});

test('Every fireplace has a shelf that keeps the heat off the TV, and nothing in front of the fire or the TV', options, async () => {
  const { createHouse, defaults } = await load('house.js'), { FIREPLACES } = await load('fireplaces.js'), { HEARTH } = await load('plan.js'), THREE = await import(pathToFileURL(path.join(root, 'home-3d', 'src', 'node_modules', 'three', 'build', 'three.module.js')).href);
  const house = createHouse(new Proxy({ ready() {} }, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })), ray = new THREE.Raycaster();
  const hit = (x, y, z, ...way) => { ray.set(new THREE.Vector3(x - 28, z, y - 26), new THREE.Vector3(...way)); return ray.intersectObject(house.groups.furn)[0]?.point; };
  for (const [style] of Object.values(FIREPLACES).flat()) {
    house.update({ ...defaults(), fireplace: style }, 53, 38); const tv = house.uses.filter((u) => u.kind === 'tv').find((u) => u.floor === 0 && Math.abs(u.at[1] - HEARTH) < 0.1), low = tv.z - tv.h / 2;
    for (const y of [-2.2, 0, 2.2]) {
      const shelf = hit(2.3, HEARTH + y, low + 0.2, 0, -1, 0); assert.ok(shelf.y > 2.5 && shelf.y < low, `${style} has no shelf between the fire and the TV at ${y}`);
      for (const z of [low + 0.1, tv.z, low + tv.h - 0.1]) assert.ok(hit(3, HEARTH + y, z, -1, 0, 0).x + 28 < tv.at[0] + 0.01, `${style} has something in front of the TV`);
    }
    for (const y of [-1.8, 0, 1.8]) for (const z of [1.1, 1.6, 2.25]) assert.ok(hit(3, HEARTH + y, z, -1, 0, 0).x + 28 < 1.96, `${style} covers the fire at ${y}, ${z}`);
  }
});
