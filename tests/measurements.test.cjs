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

test('The measurements page is up to date with the 3D model', options, async () => {
  const { page } = await load('measurements.mjs');
  const saved = fs.readFileSync(path.join(root, 'measurements.html'), 'utf8');
  assert.equal(lines(saved), lines(page()), 'run node build.mjs in home-3d/src');
  assert.doesNotMatch(saved, /NaN|undefined|Infinity/);
});

test('The design file is up to date with the 3D model and names every piece of furniture', options, async () => {
  const { page } = await load('spec.mjs');
  const saved = fs.readFileSync(path.join(root, 'home-3d', 'house-design.md'), 'utf8');
  assert.equal(lines(saved), lines(page()), 'run node build.mjs in home-3d/src');
  assert.doesNotMatch(saved, /\bNaN\b|undefined|\bInfinity\b|\[object|Other piece/);
});

test('Every window and door belongs to a room, and counters sit 20 inches below the cabinets', options, async () => {
  const { measure } = await load('measure.mjs');
  const { rooms, windows, doors } = measure();
  const listed = key => new Set(rooms.flatMap(room => room[key]));
  assert.equal(listed('windows').size, windows.length);
  assert.equal(listed('doors').size, doors.length);
  const page = fs.readFileSync(path.join(root, 'measurements.html'), 'utf8');
  for (const name of ['Cooktop counter to cabinets above', 'Counter to cabinets above']) {
    assert.match(page, new RegExp(`${name}</th><td>20(?:"|&quot;)`));
  }
});

test('Bedroom walk-in closets are 16 inches deep with corners left open', options, async () => {
  const { measure } = await load('measure.mjs');
  const [side, rear] = [true, false].map((sideEgress) => measure({ sideEgress }).rooms.filter(({ name }) => /^(Guest room|Master|Bedroom \d) closet$/.test(name)));
  assert.deepEqual([side.length, rear.length], [6, 6]);
  for (const { name, notes } of [...side, ...rear]) {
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

test('Every bedroom closet has room to hang dresses', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const room of measure().rooms.filter(({ name }) => /^(Guest room|Master|Bedroom \d) closet$/.test(name))) {
    const wide = room.notes.filter(({ kind }) => kind === 'closet').flatMap(({ sections }) => sections).filter(([, kind]) => kind === 'dresses').reduce((sum, [width]) => sum + width, 0);
    assert.ok(wide * 12 >= 18, `${room.name} has only ${wide * 12} inches`);
  }
});

test("In the kids' closets dresses hang at 68 inches, the corner rods keep the usual heights, and the baskets have only shelves above", options, async () => {
  const { measure } = await load('measure.mjs');
  const closets = [true, false].flatMap((sideEgress) => measure({ sideEgress }).rooms.filter(({ name }) => /^Bedroom \d closet$/.test(name)));
  for (const room of closets) {
    const runs = room.notes.filter(({ kind }) => kind === 'closet'), kinds = runs.flatMap(({ sections }) => sections.map(([, kind]) => kind));
    const heights = (kind) => runs.filter(({ sections }) => sections.some(([, k]) => k === kind)).flatMap(({ rods }) => rods.map((z) => Math.round(z * 24) / 2)).filter((z, i, all) => all.indexOf(z) === i);
    assert.deepEqual([heights('dresses'), heights('double')], [[68], [81, 38.5]], room.name);
    assert.ok(kinds.includes('folded') && !kinds.includes('combo'), room.name);
  }
});

test('Each basement window has a well deep enough to climb out, or is above the ground', options, async () => {
  const [{ measure }, { wellsOf }, { FLOOR0, GRADE, CEIL }] = await Promise.all([load('measure.mjs'), load('wells.js'), load('plan.js')]);
  for (const [sideEgress, recEgress] of [[true, true], [false, true], [true, false], [false, false]]) {
    const { P, rooms, windows: every } = measure({ sideEgress, recEgress }), wells = wellsOf(P), all = every.filter(({ floor }) => floor === 0), windows = all.filter(({ s }) => FLOOR0 + s < GRADE + 0.1);
    assert.equal(windows.length, wells.length);
    assert.equal(rooms.find(({ name }) => name === 'Rec room').windows.filter(({ s }) => FLOOR0 + s >= GRADE + 0.1).length, recEgress ? 0 : 2, 'two high windows take the place of the way out');
    assert.equal(rooms.find(({ name }) => name === 'Game area').windows.length, 2);
    assert.ok(all.length > windows.length && all.every(({ s, h }) => h > s && h <= CEIL));
    for (const { a, b, s } of windows) {
      const well = wells.find((w) => w.sill === s && w.a < a && w.b > b);
      assert.ok(well, `no well around the window at ${a}`);
      if (well.ladder) assert.ok(well.out - 0.35 >= 3 && s * 12 <= 44, 'too tight for a way out');
    }
    const [own] = rooms.find(({ name }) => name === 'Bedroom 5').windows, well = wells.at(-1);
    assert.ok(own && well.ladder && well.a < own.a && well.b > own.b && well.side === (sideEgress ? 'S' : 'E'), 'bedroom 5 needs its own way out');
  }
});

test('The air conditioners have room to breathe and stay clear of the way out of the basement', options, async () => {
  const [{ units, diningWall }, { BED_WELL }, { garden }, { measure }] = await Promise.all(['airconditioners.js', 'wells.js', 'garden.js', 'measure.mjs'].map(load));
  const [side, rear] = [true, false].map((sideEgress) => { const { P } = measure({ sideEgress }); return { ac: units(P), ...garden(P), wall: diningWall(P) }; });
  for (const { ac } of [side, rear]) assert.ok(ac.wall >= 1 && ac.apart >= 2);
  assert.ok(rear.ac.at[0] - BED_WELL.b >= 1);
  assert.ok(rear.beds.length === 2 && rear.beds.every((wide) => wide > 3));
  assert.ok(54.6 - rear.beds[1] - rear.ac.end >= 1 - 1e-6);
  assert.ok(side.ac.at[0] - side.wall >= 1 && 54.6 - side.beds[0] - side.ac.end >= 1 - 1e-6);
  assert.ok(side.beds.length === 1 && side.beds[0] > rear.beds[0] + rear.beds[1] && side.deep > rear.deep + 1);
  assert.ok(side.path >= 3, 'the walkway passes in front of the deeper bed');
});

test('Closet doors open out of the closet or slide into the wall, except into the big master closet', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const room of [true, false].flatMap((sideEgress) => measure({ sideEgress }).rooms).filter(({ name }) => /closet/i.test(name))) {
    assert.ok(room.doors.length, `${room.name} has no door`);
    for (const door of room.doors) if (door.kind !== 'pocket' && room.name !== 'Master closet') assert.notEqual(door.rooms[door.swing > 0 ? 1 : 0].name, room.name, `${room.name} door opens inward`);
  }
});

test('The master closet door is centered between the toilet room and the shower', options, async () => {
  const [{ measure }, { STEAM }] = await Promise.all([load('measure.mjs'), load('plan.js')]);
  const { doors, P } = measure(), door = doors.find(({ rooms }) => ['Master bath', 'Master closet'].every((name) => rooms.some((room) => room.name === name)));
  const toilet = P.int2.find(([axis, , face, a, b]) => axis === 'x' && a < 25 && b === STEAM.x[1] && face < door.a);
  assert.ok(Math.abs(door.a - toilet[2] - (STEAM.y[0] - door.b)) < 0.01);
});

test('Upstairs only the laundry and mechanical rooms have 3 ft doors, and bedroom doors are 2.5 ft', options, async () => {
  const { measure } = await load('measure.mjs');
  const doors = measure().doors.filter(({ floor, kind }) => floor === 2 && (kind === 'door' || kind === 'pocket')), wide = ({ a, b }) => Math.round((b - a) * 120) / 10;
  const into = (pattern) => doors.filter(({ rooms }) => rooms.some(({ name }) => pattern.test(name)));
  assert.deepEqual(doors.filter((d) => wide(d) === 36).map((d) => d.rooms.map(({ name }) => name).filter((name) => /^(Laundry|Mechanical)/.test(name)).length > 0), [true, true]);
  assert.ok(doors.every((d) => wide(d) <= 36));
  const bedrooms = into(/^(Master bedroom|Bedroom [234])$/);
  assert.ok(bedrooms.length >= 10 && bedrooms.every((d) => wide(d) === 30), bedrooms.map(wide).join());
});

test('The house, porch and fence stay on the lot, and the driveway reaches the sidewalk', options, async () => {
  const [{ LOT, STREET, DRIVE }, { STRIP }, THREE, { createHouse, defaults }] = await Promise.all([load('plan.js'), load('fence.js'), load('node_modules/three/build/three.module.js'), load('house.js')]);
  assert.deepEqual([LOT.right - LOT.left, LOT.front - LOT.back], [75, 130]);
  assert.ok(STRIP.outer.left > LOT.left && STRIP.outer.right < LOT.right && STRIP.outer.back > LOT.back);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update({ ...defaults() }, 54, 34);
  const box = new THREE.Box3(), named = (part) => house.groups.base.children.filter((m) => m.name.startsWith(part));
  for (const m of named('yard')) box.expandByObject(m);
  assert.ok(Math.abs(box.max.z + 26 - STREET.walk[0]) < 0.01, 'the driveway ends at the sidewalk');
  assert.ok(DRIVE[1] < LOT.right);
});

test('Lot coverage counts walls, roofs and paving on the lot once, and follows the options', options, async () => {
  const { measure } = await load('measure.mjs');
  const { roof, buildings, hard, front } = measure().cover, less = measure({ wrapWalk: false }).cover, wide = measure({ dining: true }).cover, short = measure({ shortEave: true }).cover;
  // The brick footprint less the open corner beside the garage doors, the dining room, and the garage roof past its eave.
  const walls = 56 * 52 - 23.1 * 5 + 15.85 * 5, awning = 23.4 * 3;
  assert.ok(Math.abs(buildings.area - walls - awning) < 12, `buildings ${buildings.area}`);
  assert.ok(buildings.area < roof.area && roof.area < hard.area && hard.area < 9750);
  assert.equal(buildings.share, buildings.area / 9750);
  assert.ok(less.hard.area < hard.area - 80 && less.front.area < front.area && less.roof.area === roof.area);
  assert.ok(wide.buildings.area > buildings.area + 10);
  // A garage roof that ends within an eave of the doors adds nothing to the buildings, and the driveway is under what it loses.
  assert.ok(Math.abs(short.buildings.area - walls) < 12 && !short.buildings.over, `buildings ${short.buildings.area}`);
  assert.ok(Math.abs(roof.area - short.roof.area - 23.4 * 4) < 8 && Math.abs(hard.area - short.hard.area) < 6);
  assert.deepEqual([roof, buildings, hard, front].map(({ limit }) => limit), [undefined, 0.3, 0.6, 0.35]);
  for (const c of [buildings, hard, front]) assert.equal(c.over, c.share > c.limit);
});

test('The main roof keeps its angle up to a gentle top under the height limit, and the garage side has one slope', options, async () => {
  const [{ GRADE }, THREE, { createHouse, defaults }] = await Promise.all([load('plan.js'), load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })), ray = new THREE.Raycaster();
  const build = (angle, limit) => {
    house.update(defaults(), angle, limit);
    const mesh = house.groups.roof.children.find((m) => m.name === 'roof: shingle'); mesh.updateMatrixWorld(true);
    const height = (x, y) => { ray.set(new THREE.Vector3(x - 28, 99, y - 26), new THREE.Vector3(0, -1, 0)); return 99 - ray.intersectObject(mesh)[0].distance; };
    const slope = (x, y) => (Math.atan(height(x, y + 1) - height(x, y)) * 180) / Math.PI; // of the back, which has no gables
    return { top: house.ridge - GRADE, main: [slope(16, 1), slope(16, 13)], garage: [slope(48, 12), slope(48, 18)] };
  };
  for (const [angle, limit] of [[54, 34], [60, 34], [54, 38]]) {
    const { top, main, garage } = build(angle, limit);
    assert.ok(Math.abs(top - limit) < 0.01 && Math.abs(main[0] - angle) < 0.1 && Math.abs(main[1] - 14.04) < 0.1, `main roof ${main} at ${angle}`);
    assert.ok(Math.abs(garage[0] - garage[1]) < 0.1 && garage[0] > 40 && garage[0] < angle, `garage ${garage}`);
  }
  const low = build(30, 34);
  assert.ok(low.top < 34 && [...low.main, ...low.garage].every((a) => Math.abs(a - 30) < 0.1));
});

test('Everything flat outdoors is counted as paving or known not to be', options, async () => {
  const [{ PAVING }, THREE, { createHouse, defaults }] = await Promise.all([load('coverage.js'), load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // Off the lot, or standing on ground that is counted by itself, or planted. Add new paving to PAVING in coverage.js, and anything else here.
  const other = /^((street|lot line|fence|gates|cans|firewood|porch columns): |air conditioners: (crock|dark|matteBlack|metal)$|(yard|garden): (shrub|mulch|cedarDark|leaf\w+)$)/;
  const flat = ({ geometry }) => { const p = geometry.attributes.position.array; let sum = 0; for (let i = 0; i < p.length; i += 9) sum += Math.max(0, (p[i + 5] - p[i + 2]) * (p[i + 6] - p[i]) - (p[i + 3] - p[i]) * (p[i + 8] - p[i + 2])) / 2; return sum; };
  for (const chosen of [{}, { lowPatio: true, sideEgress: false, recEgress: false, dropSteps: false }]) {
    house.update({ ...defaults(), ...chosen }, 54, 34);
    const names = [...house.groups.base.children, ...house.groups.site.children].filter((m) => m.geometry && flat(m) > 2).map((m) => m.name);
    assert.ok(names.filter((name) => PAVING.test(name)).length >= 6);
    assert.deepEqual(names.filter((name) => !PAVING.test(name) && !other.test(name)), [], 'not in the impervious coverage');
  }
});

test('The sizes on the elevations are of the house, without the patio, and follow the dining room, and the front has the space to the property lines', options, async () => {
  const [{ dimensions }, { feet }, THREE, { createHouse, defaults }] = await Promise.all([load('dimensions.js'), load('plan.js'), load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const sizes = (chosen) => {
    house.update({ ...defaults(), ...chosen }, 54, 34);
    return Object.fromEntries(Object.entries(dimensions(house)).map(([view, { below }]) => [view, below.map(({ at, half }) => at.slice(1).map((q, i) => feet(q - at[i], half)).join(' '))]));
  };
  const plain = sizes({});
  assert.deepEqual(plain, {
    front: ['9\'-10 1/2" 32\'-11" 23\'-1" 9\'-1 1/2"', '56\'-0"'],
    rear: ['15\'-2" 15\'-10" 25\'-0"', '56\'-0"'],
    left: ['5\'-0" 52\'-0" 5\'-0"', '57\'-0"', '62\'-0"'],
    right: ['5\'-0" 47\'-0" 5\'-0" 5\'-0"', '57\'-0"', '62\'-0"'],
  });
  assert.deepEqual(sizes({ lowPatio: true }), plain);
  assert.equal(sizes({ dining: true }).left[1], '58\'-0"');
  // The points between the ends are where the drawn walls stand.
  const corners = (group, name, axis, shift) => house.groups[group].children.filter((m) => m.name === name).flatMap((m) => [...m.geometry.attributes.position.array].filter((_, i) => i % 3 === axis).map((v) => v + shift));
  const [x, y, x2, y2] = [['f1', 'walls 1: brick', 0, 28], ['f1', 'walls 1: brick', 2, 26], ['f2', 'walls 2: brick', 0, 28], ['f2', 'walls 2: brick', 2, 26]].map((a) => corners(...a));
  const { front, rear, right } = dimensions(house), stands = (set, points) => { for (const q of points) assert.ok(set.some((v) => Math.abs(v - q) < 0.05), `no wall at ${q}`); };
  stands(x, [...front.below[0].at.slice(1, -1), ...rear.below[0].at]); stands(y, right.below[0].at.slice(0, -1)); stands(x2, rear.above[0].at); stands(y2, right.above[0].at);
});
