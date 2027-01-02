'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const src = path.resolve(__dirname, '..', 'home-3d', 'src');
// The model needs its own packages: npm install in home-3d/src.
const options = { skip: !fs.existsSync(path.join(src, 'node_modules', 'three')) && 'home-3d/src packages are not installed' };

test('A walker can brush past chairs, couches and tables, but not through them', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Builder }, { Solid }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('builder.js'), load('solid.js')]);
  const groups = { furn: new THREE.Group() };
  const builder = new Builder({ oak: new THREE.MeshBasicMaterial() }, groups);
  const block = x => builder.box('furn', 'oak', x, x + 2, 10, 12, 0, 2.5);
  // Both share one mesh, as furniture in one room does.
  builder.section('room', [], () => { block(10); builder.slim(() => block(20)); block(30); });
  const solid = new Solid();
  solid.build(groups);
  const free = x => solid.free(x, 11, 0);

  assert.deepEqual([9.7, 11, 12.3, 29.7, 31, 32.3].map(free), Array(6).fill(false));
  assert.deepEqual([19.7, 20.1, 21.9, 22.3].map(free), Array(4).fill(true));
  assert.deepEqual([20.6, 21, 21.4].map(free), Array(3).fill(false));
  assert.ok(solid.reach([18, 11, 1], [1, 0, 0], 5) < 2.2, 'furniture still blocks the view');
});

test('The stairs lead from the first floor to the basement and back, where the pole stands in the way', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { FLOOR0 }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('solid.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update({ ...defaults(), walk: true }, 45, 38);
  const solid = new Solid();
  solid.build(house.groups);
  const walk = (points, z) => {
    for (let i = 1, [x, y] = points[0]; i < points.length; i++) {
      const [u, v] = points[i], n = Math.ceil(Math.hypot(u - x, v - y) / 0.1);
      for (let k = 1; k <= n; k++) { const p = x + ((u - x) * k) / n, q = y + ((v - y) * k) / n; z = solid.floor(p, q, z); assert.ok(solid.free(p, q, z), `blocked at ${p.toFixed(1)}, ${q.toFixed(1)}, ${z.toFixed(1)}`); }
      [x, y] = [u, v];
    }
    return z;
  };
  const route = [[13.5, 29], [3.2, 29], [3.2, 24.2], [14, 24.2]];
  assert.ok(Math.abs(walk(route, 0) - FLOOR0) < 0.1);
  assert.ok(Math.abs(walk([...route].reverse(), FLOOR0)) < 0.1);
  walk([[14, 24.2], [18, 18], [18, 15], [21.5, 15], [21.5, 21]], FLOOR0); assert.throws(() => walk([[18, 18], [21.5, 18]], FLOOR0), /blocked at 19/);
});

test('Looking up from behind, the view stops at the ceiling and the walls on every floor', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { CEIL0, CEIL, FLOOR0, FLOOR2, PLATE2 }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update({ ...defaults(), walk: true }, 45, 38);
  const solid = new Solid(); solid.build(house.groups);
  for (const [name, floor, ceiling, x, y] of [['basement', FLOOR0, CEIL0, 20, 26], ['first', 0, CEIL, 20, 26], ['second', FLOOR2, PLATE2 - 0.35, 20, 26], ['second', FLOOR2, PLATE2 - 0.35, 9, 10], ['second', FLOOR2, PLATE2 - 0.35, 44, 19]]) {
    const from = floor + 5.95;
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) assert.ok(from + Math.sin(1.1) * solid.reach([x, y, from], [u * Math.cos(1.1), v * Math.cos(1.1), Math.sin(1.1)], 9, 0.2) < ceiling + 0.05, `the view goes through the ${name} floor's ceiling at ${x}, ${y}`);
  }
  assert.ok(solid.reach([9, 10, PLATE2 - 0.85], [-1, 0, 0], 20, 0.2) < 9, 'the view goes through an upstairs wall near the ceiling');
});

test('The garage steps lead up into the mud room and back down, from in front and from the side, with nothing on them', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { GARAGE_FLOOR, RECESS, STEP }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update({ ...defaults(), walk: true }, 45, 38);
  const solid = new Solid(); solid.build(house.groups);
  const walk = (points, z) => {
    for (let i = 1; i < points.length; i++) for (let k = 1; k <= 200; k++) { const [x, y] = [0, 1].map(n => points[i - 1][n] + ((points[i][n] - points[i - 1][n]) * k) / 200); z = solid.floor(x, y, z); assert.ok(solid.free(x, y, z), `blocked at ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`); }
    return z;
  };
  for (const route of [[[48, 20], [43, 20]], [[47.6, 19.2], [45, 20], [43, 20]], [[46, 24], [46, 20], [43, 20]]]) {
    assert.ok(Math.abs(walk(route, GARAGE_FLOOR)) < 0.05, 'not up in the mud room'); assert.ok(Math.abs(walk([...route].reverse(), 0) - GARAGE_FLOOR) < 0.05, 'not back down in the garage');
  }
  const door = 46.25 - house.plan.inset;
  for (let x = door + 0.05; x < 46.2; x += 0.1) for (let y = RECESS + 0.1; y < 22.4; y += 0.1) assert.ok(Math.abs(solid.floor(x, y, 0) - (x < door + STEP ? -0.58 : -1.17)) < 0.01, `something is on the steps at ${x.toFixed(1)}, ${y.toFixed(1)}`);
});

test('The long mud room leads from the garage to the prep kitchen, with every door open, and bedroom 5 below it keeps its closet', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { GARAGE_FLOOR, FLOOR0, UNDER }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update({ ...defaults(), longMud: true, doors: true, walk: true }, 45, 38);
  const solid = new Solid(); solid.build(house.groups);
  const walk = (points, z) => {
    for (let i = 1; i < points.length; i++) for (let k = 1; k <= 200; k++) { const [x, y] = [0, 1].map(n => points[i - 1][n] + ((points[i][n] - points[i - 1][n]) * k) / 200); z = solid.floor(x, y, z); assert.ok(solid.free(x, y, z), `blocked at ${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}`); }
    return z;
  };
  const route = [[54, 20], [53, 21.9], [42.3, 21.9], [41.5, 19], [41.5, 13], [41.3, 11], [41.3, 7], [41.3, 4.7], [36.5, 4.7]];
  assert.ok(Math.abs(walk(route, GARAGE_FLOOR)) < 0.05, 'not up from the side door to the kitchen'); assert.ok(Math.abs(walk([...route].reverse(), 0) - GARAGE_FLOOR) < 0.05, 'not back down in the garage');
  assert.ok(Math.abs(walk([[41.5, 12.9], [53.5, 12.9]], 0)) < 0.05, 'the way to the window is blocked');
  assert.ok(!solid.free(38.95, 17.7, 0), 'the kitchen opening is still there');
  assert.ok(Math.abs(walk([[37.5, 14], [37.5, 18.9], [44, 18.9]], FLOOR0) - FLOOR0) < 0.05, "bedroom 5's closet can't be walked into");
  assert.ok(UNDER.z - FLOOR0 >= 7, 'the lowered ceiling leaves 7 ft');
});

test('The back patio is reached from the walkway, the lawn and the left pavers, and its steps lead in at its one door, which nothing blocks', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { GRADE, PAVER, STOOP }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const points = (group, name) => house.groups[group].children.filter((m) => name.test(m.name)).flatMap((m) => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => [p.getX(i) + 28, p.getZ(i) + 26, p.getY(i)]); });
  for (const dining of [false, true]) {
    house.update({ ...defaults(), walk: true, dining }, 45, 38);
    const solid = new Solid(), { ops } = house.plan.ext1[1], [window, door] = ops, middle = (door.a + door.b) / 2, foot = -2 * STOOP.tread;
    solid.build(house.groups);
    assert.deepEqual(ops.map((o) => [o.kind, o.units]), [['window', 3], ['glassDoor', undefined]]);
    for (const [x, y] of [[26, -7.4], [8, -18], [-5, -8]]) {
      let z = GRADE, at = [x, y];
      const to = (u, v, high) => { const [a, b] = at; for (let k = 1; k <= 200; k++) { const p = [a + ((u - a) * k) / 200, b + ((v - b) * k) / 200]; assert.ok(solid.free(...p, z), `blocked at ${p} from ${x}, ${y}`); z = solid.floor(...p, z); } at = [u, v]; assert.ok(Math.abs(z - high) < 0.05, `${z}, not ${high}, at ${at}`); };
      to(middle, -7.4, PAVER); to(middle, foot - 0.5, PAVER); to(middle, 1.5, 0);
    }
    for (const [x, y, z] of points('site', /^patio:/)) assert.ok(z < PAVER + 0.01 || (x > STOOP.x - 0.01 && y > foot - 0.01), `raised at ${x}, ${y}`);
    const furniture = points('furn', /^(patio furniture|shoe bench)/); assert.ok(furniture.length);
    for (const [x, y] of furniture) { assert.ok(x > 0 && y < 0 && (x < STOOP.x || y < foot), `on the steps at ${x}, ${y}`); assert.ok(Math.hypot(x - door.b, y) > door.b - door.a, `in the way of the door at ${x}, ${y}`); }
  }
});

test('The front steps lead to the door, with 3 ft in front of the door, 6 inches below it as drawn or level with it', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { GRADE, PORCHES, FLUSH }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('plan.js')]);
  assert.equal(PORCHES, -0.5); assert.ok(FLUSH < 0 && FLUSH > -0.05, 'the porch is not level with the front door');
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const chosen of [{}, { flushPorch: true }, { wrapWalk: false }, { columnStyle: 'taperStone', columnSize: 'grand' }]) {
    house.update({ ...defaults(), walk: true, ...chosen }, 45, 38);
    const solid = new Solid(), porch = chosen.flushPorch ? FLUSH : PORCHES;
    solid.build(house.groups);
    for (const x of [14.6, 16.6, 18.6]) {
      let z = GRADE;
      const risers = [];
      for (let y = 64; y > 53; y -= 0.05) { assert.ok(solid.free(x, y, z), `blocked at ${x}, ${y}`); const to = solid.floor(x, y, z); if (to > z + 0.2) risers.push(to - z); z = to; if (y < 55) assert.ok(Math.abs(z - porch) < 0.01, `not on the porch at ${x}, ${y}`); }
      assert.equal(risers.length, 3);
      assert.ok(Math.max(...risers) < 7.75 / 12 && Math.max(...risers) - Math.min(...risers) < 3 / 96, `uneven steps: ${risers}`);
    }
  }
});

test('The narrower front doors are 2 ft each, centered on the hall, and a walker gets through them in every style', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { FRONT_DOORS, frontDoor }, { openDoor }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('frontdoors.js'), load('doors.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), solid = new Solid();
  for (const style of Object.values(FRONT_DOORS).flat().map(([id]) => id)) {
    const wide = frontDoor(style), slim = frontDoor(style, true);
    if (wide.single) { assert.deepEqual(slim, wide); continue; }
    assert.ok(Math.abs((slim.a + slim.b) / 2 - (wide.a + wide.b) / 2) < 1e-9 && slim.h === wide.h, style);
    house.update({ ...defaults(), frontDoor: style, slimEntry: true, walk: true }, 45, 38);
    const door = house.moving.find(({ at: [x, y], leaves }) => Math.abs(x - 16.585) < 0.01 && y > 51 && leaves.length === 2), [p, q] = door.leaves.map((l) => l.pin.x).sort((a, b) => a - b);
    assert.ok(Math.abs(q - p - 4.008) < 1e-6 && Math.abs((p + q) / 2 + 28 - 16.585) < 1e-6, `${style}: ${[p, q]}`); // two doors and the joint between them
    openDoor(door, 1); solid.build(house.groups);
    for (let y = 54; y > 48; y -= 0.1) assert.ok(solid.free(16.585, y, solid.floor(16.585, y, 0)), `${style} is blocked at ${y.toFixed(1)}`);
  }
  for (const x of [14.2, 19]) assert.ok(!solid.free(x, 51.5, 0), `open wall at ${x}`);
});

test('The front door is white inside, or the same color as outside, in every style', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { FRONT_DOORS }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('frontdoors.js')]);
  const mats = {}, house = createHouse(new Proxy(mats, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), ray = new THREE.Raycaster();
  // What a look at the bottom of the door shows, from the porch or from the hall.
  const seen = (y, way) => { ray.set(new THREE.Vector3(15.6 - 28, 0.35, y - 26), new THREE.Vector3(0, 0, way)); const { material } = ray.intersectObject(house.groups.f1)[0].object; return Object.keys(mats).find((k) => mats[k] === material); };
  for (const frontDoor of Object.values(FRONT_DOORS).flat().map(([id]) => id)) for (const entryInside of [false, true]) {
    house.update({ ...defaults(), frontDoor, entryInside }, 45, 38); house.groups.f1.updateMatrixWorld(true);
    assert.match(seen(53, -1), /^entry/, frontDoor); assert.match(seen(49, 1), entryInside ? /^entry/ : /^casing/, frontDoor);
  }
});

test('Merged materials keep their own colors, and furniture in them its smaller hit box', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Builder }, { Solid }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('builder.js'), load('solid.js')]);
  const mat = new THREE.MeshBasicMaterial(), groups = { furn: new THREE.Group() }, blend = { red: { kind: 'plain', mat, tone: [65535, 0, 0, 0] }, blue: { kind: 'plain', mat, tone: [0, 0, 65535, 0] } };
  const builder = new Builder({ red: new THREE.MeshBasicMaterial(), blue: new THREE.MeshBasicMaterial(), blend }, groups);
  const block = (color, x) => builder.box('furn', color, x, x + 2, 10, 12, 0, 2.5);
  builder.section('room', [], () => { block('red', 10); builder.slim(() => block('blue', 20)); });

  assert.deepEqual(groups.furn.children.map(m => m.name), ['room: plain']);
  const { position, color } = groups.furn.children[0].geometry.attributes, middle = 16 - 28;
  for (let i = 0; i < position.count; i++) assert.deepEqual([color.getX(i), color.getZ(i)], position.getX(i) < middle ? [1, 0] : [0, 1]);
  const solid = new Solid();
  solid.build(groups);
  assert.deepEqual([9.7, 19.7, 21].map(x => solid.free(x, 11, 0)), [false, true, false]);
});

test('A walk leaves out only furniture that nobody can see', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const { unseen } = await load('sight.js'), groups = Object.fromEntries(['furn0', 'furn', 'furn2'].map(name => [name, { name, visible: true }]));
  const left = (x, y, z) => unseen({ groups }, { position: { x: x - 28, y: z, z: y - 26 } }).map(g => g.name);

  assert.deepEqual(left(33, 14, 5.3), ['furn0'], 'kitchen');
  assert.deepEqual(left(45, 70, 3.4), ['furn0'], 'driveway');
  assert.deepEqual(left(30, 40, -5), ['furn', 'furn2'], 'basement');
  for (const [name, ...at] of [['top of the stairs', 13, 27, 5.3], ['on the stairs', 6, 27, -3], ['far end of the backyard', 30, -34, 3.4], ['left side yard', -5, 20, 3.4], ['right side yard', 60, 20, 3.4], ['low camera in the backyard', 30, -20, -1.8]]) assert.deepEqual(left(...at), [], name);
});

test('No trim of the living room window hangs over the patio door beside it, inside or outside', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const windowTrim of ['sill', 'surround', 'fan', 'frame']) {
    house.update({ ...defaults(), windowTrim }, 45, 38); const door = house.plan.ext1[1].ops[1], over = []; assert.equal(door.kind, 'glassDoor');
    for (const m of house.groups.f1.children) if (/^window trim 1|^walls 1.*casing/.test(m.name)) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i) + 28, p.getZ(i) + 26, p.getY(i)]; if (x > door.a + 0.03 && x < door.b - 0.03 && y > -0.6 && y < 1.2 && z > 0.1 && z < 7.9) over.push([m.name, x, y, z]); } }
    assert.deepEqual(over.slice(0, 3), [], windowTrim);
  }
});

test('"Windows open" opens every window with a crank and no other, clear of each other, the open doors and everything outside', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { FLOOR0, FLOOR2, hingedFar, unitsOf }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })), meshes = () => Object.values(house.groups).flatMap(g => g.children).filter(m => m.isMesh);
  for (const more of [{}, { deck: true, longMud: true, powderWindow: 'wide' }]) {
    const shut = { ...defaults(), ...more, doors: true }; house.update(shut, 45, 38); const before = new Set(meshes());
    house.update({ ...shut, windowsOpen: true }, 45, 38); const all = meshes(), sashes = [];
    assert.deepEqual([...new Set(all.filter(m => !before.has(m)).map(m => m.name.match(/^[a-z ]+\d?/)[0]))].sort(), ['walls 0', 'walls 1', 'walls 2'], 'only the walls are drawn again');
    for (const m of all) m.updateWorldMatrix(true, false);
    const walls = all.filter(m => /^walls/.test(m.name)), rest = all.filter(m => !walls.includes(m)), ray = new THREE.Raycaster();
    for (const [level, list] of [house.plan.ext0, house.plan.ext1, house.plan.ext2].entries()) for (const { side, f, ops } of list) for (const o of ops) if (['window', 'picture'].includes(o.kind) && !o.slit && !o.continued) for (let i = 0, k = unitsOf(o); i < o.units; i++) {
      const [a, b] = [k[i], k[i + 1]].map(e => o.a + (o.b - o.a) * e), out = 'NE'.includes(side) ? -1 : 1, flat = 'EW'.includes(side), q = hingedFar(ops, o, i) ? b - 0.15 : a + 0.15, name = `${o.a} #${i} on floor ${level}`;
      const at = v => (flat ? [q, f + out * v] : [f + out * v, q]), hits = (v, far, list) => { const found = []; for (let z = o.s + 0.1; z < o.h; z += 0.4) { const [x, y] = at(v); ray.set(new THREE.Vector3(x - 28, z + [FLOOR0, 0, FLOOR2][level], y - 26), new THREE.Vector3(flat ? 0 : out, 0, flat ? out : 0)); ray.far = far; found.push(...ray.intersectObjects(list, false).map(h => h.object.name)); } return found; };
      assert.equal(hits(0.6, b - a, walls).length > 0, !!o.opens?.includes(i), name);
      if (o.opens?.includes(i)) { assert.deepEqual(hits(0.5, b - a - 0.4, rest), [], name); sashes.push([level, at(0), at(b - a)]); }
    }
    const turn = ([x, y], [u, v], [p, q]) => Math.sign((u - x) * (q - y) - (v - y) * (p - x));
    for (const [n, p, q] of sashes) for (const [m, r, s] of sashes) if (n === m && p !== r) assert.ok(turn(p, q, r) === turn(p, q, s) || turn(r, s, p) === turn(r, s, q), `${p} meets ${r} on floor ${n}`);
    assert.ok(sashes.length > 20);
  }
});

test('nothing stands where a window swings on its way open', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { FLOOR0, FLOOR2, PICTURE, hingedFar, unitsOf }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })), ray = new THREE.Raycaster(); house.update(defaults(), 45, 38);
  const rest = Object.values(house.groups).flatMap(g => g.children).filter(m => m.isMesh && !/^walls/.test(m.name)), found = new Set(); for (const m of rest) m.updateWorldMatrix(true, false);
  for (const [level, list] of [house.plan.ext0, house.plan.ext1, house.plan.ext2].entries()) for (const { side, f, ops } of list) for (const o of ops) for (const i of o.opens ?? []) {
    const k = unitsOf(o), [a, b] = [k[i], k[i + 1]].map(e => o.a + (o.b - o.a) * e), out = 'NE'.includes(side) ? -1 : 1, flat = 'EW'.includes(side), far = hingedFar(ops, o, i), pin = far ? b - 0.06 : a + 0.06, top = o.kind === 'picture' ? 6.4 : o.h;
    for (let t = 20; t <= 90; t += 5) for (let z = o.s + 0.1; z < top; z += 0.25) {
      const along = Math.cos(t * Math.PI / 180) * (far ? -1 : 1), away = Math.sin(t * Math.PI / 180) * out, from = 0.45 / Math.sin(t * Math.PI / 180), x = pin + along * from, y = f + away * from; if (from > b - a - 0.12) continue;
      ray.set(new THREE.Vector3((flat ? x : y) - 28, z + [FLOOR0, 0, FLOOR2][level], (flat ? y : x) - 26), new THREE.Vector3(flat ? along : away, 0, flat ? away : along)); ray.far = b - a - 0.12 - from;
      for (const h of ray.intersectObjects(rest, false)) found.add(`${o.a} #${i} on floor ${level}: ${h.object.name}`);
    }
  }
  assert.deepEqual([...found], []);
});

test('every window with a crank has a screen inside that stays in place, and no other window has one', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { FLOOR0, FLOOR2, unitsOf }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })), ray = new THREE.Raycaster();
  for (const windowsOpen of [false, true]) {
    house.update({ ...defaults(), windowsOpen }, 45, 38); let count = 0;
    const screens = Object.values(house.groups).flatMap(g => g.children).filter(m => m.isMesh && /: bugScreen$/.test(m.name)); for (const m of screens) m.updateWorldMatrix(true, false);
    for (const [level, list] of [house.plan.ext0, house.plan.ext1, house.plan.ext2].entries()) for (const { side, f, ops } of list) for (const o of ops) if (['window', 'picture'].includes(o.kind) && !o.slit && !o.continued) for (let i = 0, k = unitsOf(o); i < o.units; i++) {
      const [a, b] = [k[i], k[i + 1]].map(e => o.a + (o.b - o.a) * e), out = 'NE'.includes(side) ? -1 : 1, flat = 'EW'.includes(side), v = f - out, q = (a + b) / 2;
      const seen = [0.25, 0.5, 0.75].map(e => { const z = o.s + (o.h - o.s) * e + [FLOOR0, 0, FLOOR2][level]; ray.set(new THREE.Vector3((flat ? q : v) - 28, z, (flat ? v : q) - 26), new THREE.Vector3(flat ? 0 : out, 0, flat ? out : 0)); ray.far = 1; return ray.intersectObjects(screens, false).length > 0; });
      const has = !!o.opens?.includes(i); count += has; assert.deepEqual(seen, [has, has, has], `${side} ${o.a} #${i} on floor ${level}, ${windowsOpen ? 'open' : 'shut'}`);
    }
    assert.ok(count > 20);
  }
});

test('the office and the guest room each have windows that open wide enough to climb out of', options, async () => {
  const { buildPlan, defaults, unitsOf } = { ...await import(pathToFileURL(path.join(src, 'plan.js')).href), ...await import(pathToFileURL(path.join(src, 'house.js')).href) };
  const house = fs.readFileSync(path.join(src, 'house.js'), 'utf8'), bar = Number(house.match(/PICTURE_BAR = ([\d.]+)/)[1]), { ext1 } = buildPlan(defaults());
  const wide = ext1[1].ops.find(o => o.units === 3), front = buildPlan({ ...defaults(), shortFront: true }).ext1.at(-1).ops.filter(o => o.kind !== 'entry');
  assert.deepEqual(front.map(({ kind, units, s, h, opens }) => [kind, units, s, h, opens]), [2, 0].map(i => ['window', wide.units, wide.s, wide.h, [i]]), 'not like the living room, or another one cranks open');
  const big = [...front, ext1[0].ops.at(-1), ...ext1.at(-1).ops.filter(o => o.kind === 'picture')]; assert.equal(big.length, 5);
  for (const o of big) {
    assert.ok(o.opens.length); assert.ok(o.s * 12 <= 44);
    for (const i of o.opens) { // Andersen's 100 Series casement: clear opening in inches, with the widest hinge
      const k = unitsOf(o), wide = (o.b - o.a) * (k[i + 1] - k[i]) * 12 - 7.79, tall = ((o.kind === 'picture' ? bar : o.h) - o.s) * 12 - 5.694;
      assert.ok(wide >= 20 && tall >= 24 && wide * tall / 144 >= 5.7, `${o.a} #${i}: ${wide} by ${tall}`);
    }
  }
});

test('"Doors open" opens one office door flat against the wall, clear of the desk, and leaves the one by the elliptical closed', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // Corners of the door leaves in the office, in plan feet. The wall's face is at x = 13.17, and the opening is y = 41.91 to 47.25.
  const corners = doors => {
    house.update({ ...defaults(), doors }, 45, 38); const found = [];
    for (const m of house.groups.f1.children) if (m.name.startsWith('doors 1')) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 28, y = p.getZ(i) + 26; if (x > 9 && x < 13.6 && y > 38.1 && y < 51) found.push([x, y]); } }
    return found;
  };
  const shut = corners(false), open = corners(true), far = c => c.filter(([, y]) => y > 44.6), near = open.filter(([, y]) => y < 44.5);
  assert.ok(shut.length && shut.every(([x, y]) => x > 12.9 && y > 41.9));
  assert.ok(near.every(([x]) => x > 12.4 && x < 13.17), 'the door by the desk stands out into the room, or is in the wall');
  assert.ok(near.some(([, y]) => y < 39.5), 'the door by the desk is not open all the way');
  assert.equal(far(open).length, far(shut).length); assert.ok(far(open).length > 0, 'the door by the elliptical moved');
  assert.ok(!near.some(([, y]) => y > 42.3), 'the way in is not clear');
});

test('Office pocket doors slide into the wall on both sides, and those with handles keep the handles out of it', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // Everything of the office doors, without the front door that opens beside them: the opening is y = 41.91 to 47.25 in the wall from y = 37.67 to 51.08, and x = 13.17 to 13.58.
  const points = (officeDoor, doors) => {
    house.update({ ...defaults(), officeDoor, doors }, 45, 38); const found = [];
    for (const m of house.groups.f1.children) if (m.name.startsWith('doors 1') && !m.name.includes('casing')) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 28, y = p.getZ(i) + 26; if (x > 12.8 && x < 13.95 && y > 37.7 && y < 51) found.push([x, y]); } }
    return found;
  };
  for (const [style, left] of [['pocket', 0.05], ['pulls', 0.35], ['pocketGrid', 0.05], ['pullsGrid', 0.35]]) {
    const shut = points(style, false), open = points(style, true);
    assert.ok(shut.every(([, y]) => y > 41.9 && y < 47.26) && shut.some(([, y]) => Math.abs(y - 44.58) < 0.03), `${style} does not close the opening`);
    assert.equal(open.length, shut.length, `${style} leaves its wall`);
    assert.ok(open.some(([, y]) => y < 41) && open.some(([, y]) => y > 48), `${style} opens on one side only`);
    assert.ok(open.every(([, y]) => y < 41.91 + left || y > 47.25 - left), `${style} is in the way`);
    const handles = open.filter(([x]) => x < 13.16 || x > 13.59);
    assert.equal(handles.length > 0, style.startsWith('pulls'), `${style} has the wrong handles`);
    assert.ok(handles.every(([, y]) => y > 41.91 && y < 47.25), `${style} pushes its handles into the wall`);
  }
  for (const style of ['swing', 'pocket', 'pulls']) assert.ok(points(`${style}Grid`, false).length > points(style, false).length, `${style} has no grid`);
});

test('Office doors that open outward stay out of the office and clear the hall light and the open front door', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('doors.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), v = new THREE.Vector3();
  const points = (meshes) => meshes.flatMap((m) => { m.updateMatrixWorld(); const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); return [v.x + 28, v.z + 26, v.y]; }); });
  for (const officeDoor of ['swingOut', 'swingOutGrid']) {
    house.update({ ...defaults(), officeDoor, walk: true }, 45, 38);
    const light = []; for (const g of Object.values(house.groups)) g.traverse((m) => { if (m.name === 'hall light: crystal') light.push(...points([m])); });
    const [x, y] = [0, 1].map((k) => (Math.min(...light.map((p) => p[k])) + Math.max(...light.map((p) => p[k]))) / 2), low = Math.min(...light.map((p) => p[2])), wide = Math.max(...light.map((p) => Math.hypot(p[0] - x, p[1] - y)));
    const near = house.moving.filter(({ at, garage }) => !garage && at[0] > 13 && at[0] < 20 && at[1] > 38 && Math.abs(at[2]) < 4), office = near.find(({ at }) => Math.abs(at[1] - 44.58) < 0.1), entry = near.find(({ at }) => at[1] > 51);
    assert.ok(office?.leaves.length === 2 && entry);
    for (const door of near) for (let t = 0; t <= 1; t += 0.05) { openDoor(door, t); for (const p of points(door.leaves.flatMap((l) => l.meshes))) if (p[2] > low - 0.05) assert.ok(Math.hypot(p[0] - x, p[1] - y) > wide + 0.2, `${door.name} hits the hall light`); }
    openDoor(office, 1); openDoor(entry, 1); const [rear, front] = office.leaves.map((l) => points(l.meshes)).sort((a, b) => a[0][1] - b[0][1]);
    assert.ok([...rear, ...front].every((p) => p[0] > 13.4), 'they reach into the office');
    assert.ok(rear.every((p) => p[0] < 14.4 && p[1] < 42.1), 'the rear one is not back against the wall'); assert.ok(front.every((p) => p[1] > 46.8), 'the front one is in the way');
    assert.ok(Math.min(...points(entry.leaves.flatMap((l) => l.meshes)).map((p) => p[1])) > Math.max(...front.map((p) => p[1])) + 0.3, 'the front door hits it');
  }
});

test('Office doors at the rear wall: the rear one opens 90 degrees along it, the other flat, clear of the furniture and hall light', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }, { OPENING }, { parse }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('doors.js'), load('designs.js'), load('arrange.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), v = new THREE.Vector3();
  const points = (meshes) => meshes.flatMap((m) => { m.updateMatrixWorld(); const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); return [v.x + 28, v.z + 26, v.y]; }); });
  const range = (list, k) => [Math.min(...list.map((p) => p[k])), Math.max(...list.map((p) => p[k]))];
  const doors = (more) => { house.update({ ...defaults(), officeMoved: true, walk: true, ...more }, 45, 38); return house.moving.find(({ at, garage }) => !garage && Math.abs(at[0] - 13.4) < 0.5 && at[1] > 40 && at[1] < 46 && Math.abs(at[2]) < 4); };
  house.arrange(parse(OPENING.layout));
  for (const [officeDoor, out] of [['swing', 0], ['swingGrid', 0], ['swingOut', 1], ['swingOutGrid', 1]]) {
    const office = doors({ officeDoor }), light = []; for (const g of Object.values(house.groups)) g.traverse((m) => { if (m.name === 'hall light: crystal') light.push(...points([m])); });
    assert.equal(office.leaves.length, 2); assert.ok(Math.abs(office.at[1] - 41.09) < 0.05, `${officeDoor} did not move`);
    const [lx, ly] = [0, 1].map((k) => { const [a, b] = range(light, k); return (a + b) / 2; }), low = range(light, 2)[0], wide = Math.max(...light.map((p) => Math.hypot(p[0] - lx, p[1] - ly)));
    const near = house.furniture.filter((it) => it.id.startsWith('library/')).map((it) => { const list = it.spans.flatMap((s) => { const p = s.mesh.geometry.attributes.position; return Array.from({ length: s.to - s.from }, (_, i) => [p.getX(s.from + i) + 28, p.getZ(s.from + i) + 26]); }); return [it.id, range(list, 0), range(list, 1)]; });
    assert.ok(near.length >= 5);
    for (let t = 0; t <= 1; t += 0.05) {
      openDoor(office, t); const all = points(office.leaves.flatMap((l) => l.meshes)); assert.ok(range(all, 1)[0] > (out ? 37.9 : 38.12), `${officeDoor} hits the rear wall`);
      for (const p of all) { for (const [id, x, y] of near) assert.ok(!(p[0] > x[0] && p[0] < x[1] && p[1] > y[0] && p[1] < y[1]), `${officeDoor} hits ${id}`); if (p[2] > low - 0.05) assert.ok(Math.hypot(p[0] - lx, p[1] - ly) > wide + 0.2, `${officeDoor} hits the hall light`); }
    }
    openDoor(office, 1); const [rear, front] = office.leaves.map((l) => points(l.meshes)).sort((a, b) => range(a, 1)[0] - range(b, 1)[0]), [x0, x1] = range(rear, 0);
    assert.ok(x1 - x0 > 2.5 && range(rear, 1)[1] < 38.9, `the rear one of ${officeDoor} is not at 90 degrees`); assert.ok(range(front, 0)[1] - range(front, 0)[0] < 0.8 && range(front, 1)[0] > 43.4, `the front one of ${officeDoor} is not flat`);
  }
  for (const officeDoor of ['pocket', 'pullsGrid']) assert.ok(Math.abs(doors({ officeDoor }).at[1] - 44.58) < 0.1, `${officeDoor} moved, where it has no wall to slide into`);
});

test('A shut garage door stands straight during a walk, so no light comes in over it, and still lifts all the way', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('doors.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update({ ...defaults(), walk: true }, 45, 38);
  const doors = house.moving.filter(({ garage }) => garage); assert.ok(doors.length > 1);
  const box = (door) => { const b = new THREE.Box3(); for (const m of door.leaves.flatMap((l) => l.meshes)) { m.updateMatrixWorld(); b.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrixWorld)); } return b; };
  for (const door of doors) {
    openDoor(door, 0); const shut = box(door); openDoor(door, 1); const open = box(door); openDoor(door, 0); const again = box(door);
    const deep = (b) => Math.min(b.max.x - b.min.x, b.max.z - b.min.z);
    assert.ok(deep(shut) < 0.3, `a shut door leans ${deep(shut)} ft`); assert.ok(open.min.y > shut.min.y + 5, 'the door does not lift'); assert.ok(Math.abs(deep(again) - deep(shut)) < 1e-4);
  }
});

test("The guest closet's door clears the washer and shelves, and leaves a straight way from the bedroom to the bath", options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }, { measure }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('doors.js'), load('measure.mjs')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update({ ...defaults(), walk: true }, 45, 38);
  const { notes } = measure().rooms.find(({ name }) => name === 'Guest room closet'), machines = notes.filter(({ kind }) => kind === 'washer'), shelves = notes.filter(({ kind }) => kind === 'closet');
  assert.equal(machines.length, 1); const right = Math.max(...machines.map(({ at }) => at[0] + 0.15)), left = Math.min(...shelves.map(({ at, long }) => at[0] - long / 2));
  for (const y of [38.875]) { // the bedroom's
    const door = house.moving.find(({ at }) => Math.abs(at[0] - 25.4) < 0.05 && Math.abs(at[1] - y) < 0.01); assert.ok(door, `no door at ${y}`);
    for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      openDoor(door, k); const b = new THREE.Box3(); for (const m of door.leaves.flatMap((l) => l.meshes)) b.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix));
      assert.ok(b.min.x + 28 > right && b.max.x + 28 < left, `the door at ${y} hits something`); if (k === 1) assert.ok(b.max.x + 28 < 24.5, 'the open door narrows the way through');
    }
  }
});

test("The pocket doors of the guest bath and its toilet close their doorways and slide clear of them, inside their walls and clear of the shower's pipes", options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('doors.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const guestSplit of [false, true]) {
    house.update({ ...defaults(), guestSplit, walk: true }, 45, 38);
    const walls = house.plan.int1.filter(([, , , , , ops = []]) => ops.some(({ kind }) => kind === 'pocket')); assert.equal(walls.length, 2);
    for (const [axis, c1, c2, from, to, ops] of walls) {
      const { a, b, slide } = ops.find(({ kind }) => kind === 'pocket'), k = axis === 'x' ? 0 : 1, middle = [(a + b) / 2, (c1 + c2) / 2], door = house.moving.find(({ at }) => Math.abs(at[k] - middle[0]) < 0.01 && Math.abs(at[1 - k] - middle[1]) < 0.01); assert.ok(door);
      const box = () => { const v = new THREE.Box3(); for (const m of door.leaves.flatMap((l) => l.meshes)) v.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); const x = [v.min.x + 28, v.max.x + 28], y = [v.min.z + 26, v.max.z + 26]; return axis === 'x' ? [x, y] : [y, x]; };
      openDoor(door, 0); const [shut] = box(); assert.ok(shut[0] < a + 0.03 && shut[1] > b - 0.03, 'the closed door leaves a gap');
      openDoor(door, 1); const [open, across] = box(); assert.ok(slide < 0 ? open[1] < a + 0.05 : open[0] > b - 0.05, 'the open door is in the way');
      assert.ok(open[0] > from && open[1] < to && across[0] > c1 && across[1] < c2, 'the door does not fit in its wall'); if (axis === 'x') assert.ok(open[0] > 23, "the door slides into the shower's pipes");
    }
  }
});

test("The guest laundry's double doors clear the washer behind them and the hall's other wall, and leave room for the 27\" washer between them when open", options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }, { measure }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('doors.js'), load('measure.mjs')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update({ ...defaults(), guestSplit: true, walk: true }, 45, 38);
  const { appliances } = measure({ guestSplit: true }), [door] = house.moving.filter(({ faced }) => faced); assert.equal(door.leaves.length, 2);
  const tower = appliances.find(({ id }) => id === 'washTower').box;
  for (const k of [0, 0.25, 0.5, 0.75, 1]) {
    openDoor(door, k); const [rear, front] = door.leaves.map((l) => { const b = new THREE.Box3(); for (const m of l.meshes) b.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); return b; });
    for (const b of [rear, front]) assert.ok(b.min.x > tower.max.x && b.max.x + 28 < 27.08, `a leaf hits something at ${k}`); assert.ok(rear.min.z + 26 > 34.83, "a leaf hits the bath's wall");
    if (k === 1) assert.ok(front.min.z - rear.max.z > 27 / 12, 'the 27" washer does not fit between the handles of the open doors');
  }
});

test("The kids study's glass pocket doors meet in the middle, and slide clear of the doorway inside its wall", options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('doors.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update({ ...defaults(), studyDoors: true, walk: true }, 45, 38);
  const [, c1, c2, from, to, [{ a, b }]] = house.plan.int1.find(([, , , , , ops = []]) => ops.some(({ kind }) => kind === 'pockets')), door = house.moving.find(({ at }) => Math.abs(at[0] - (a + b) / 2) < 0.01 && Math.abs(at[1] - (c1 + c2) / 2) < 0.01);
  const boxes = (t) => { openDoor(door, t); return door.leaves.map((l) => { const v = new THREE.Box3(); for (const m of l.meshes) v.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); return [v.min.x + 28, v.max.x + 28, v.min.z + 26, v.max.z + 26]; }); };
  const [left, right] = boxes(0); assert.ok(left[0] < a + 0.03 && right[1] > b - 0.03 && right[0] - left[1] < 0.03 && right[0] > left[1], 'the closed doors leave a gap or overlap');
  const [l, r] = boxes(1); assert.ok(l[1] < a + 0.05 && r[0] > b - 0.05, 'the open doors are in the way');
  assert.ok(l[0] > from + 0.42 && r[1] < to - 0.42 && [l, r].every(([, , p, q]) => p > c1 && q < c2), 'the doors do not fit in their wall between the walls at its ends');
});

test('Every door handle style changes the handles during a walk and stands out less than 2 3/4"', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { DOOR_HANDLES }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('doorhandles.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), seen = new Set();
  for (const [doorHandles] of Object.values(DOOR_HANDLES).flat()) {
    house.update({ ...defaults(), walk: true, doorHandles }, 45, 38);
    // The door from the hall to the guest room side, in the wall at x 19.58 to 20.
    const door = house.moving.find(({ at: [x, y, z] }) => Math.abs(x - 19.79) < 0.01 && Math.abs(y - 40.745) < 0.01 && Math.abs(z) < 0.1), box = new THREE.Box3(), list = [];
    for (const { geometry: { attributes: { position: p }, drawRange } } of door.leaves[0].meshes) for (let i = 0; i < Math.min(p.count, drawRange.count); i++) if (p.getZ(i) + 26 > 41.6 && p.getY(i) > 2.5 && p.getY(i) < 3.5) { const v = new THREE.Vector3().fromBufferAttribute(p, i); box.expandByPoint(v); list.push(v.toArray().map((c) => c.toFixed(3))); }
    const wide = (box.max.x - box.min.x - 0.12) / 2; assert.ok(wide > 0.15 && wide < 2.75 / 12, `${doorHandles} stands out ${wide * 12}"`); seen.add(list.join());
  }
  assert.equal(seen.size, Object.values(DOOR_HANDLES).flat().length);
});

test('The steam shower is closed all around, and its door opens out far enough to walk in', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { openDoor }, { FLOOR2, STEAM }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('solid.js'), load('house.js'), load('doors.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update({ ...defaults(), walk: true }, 45, 38);
  const solid = new Solid(), [x1] = STEAM.x, [y1] = STEAM.y, middle = (STEAM.door[0] + STEAM.door[1]) / 2; solid.build(house.groups);
  for (let x = x1 - 2; x < x1 + 2; x += 0.1) assert.ok(solid.free(x, middle, solid.floor(x, middle, FLOOR2)), `the way in is blocked at ${x.toFixed(1)}`);

  const door = house.moving.find(d => d.name === 'door 2-steam'), meshes = door.leaves.flatMap(l => l.meshes);
  const bounds = () => { const box = new THREE.Box3(); for (const m of meshes) box.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); return box; };
  const shut = bounds(); assert.ok(shut.min.z + 26 < STEAM.door[0] + 0.03 && shut.max.z + 26 > STEAM.door[1] - 0.03, 'the closed door leaves a gap');
  const edges = [shut.min.z + 26, shut.max.z + 26, shut.min.y - FLOOR2, shut.max.y - FLOOR2]; [...STEAM.door, 0.2, STEAM.doorTop].forEach((v, i) => assert.ok(i % 2 ? edges[i] > v - 0.005 : edges[i] < v + 0.005, `steam gets out past the door's edge ${i}: ${edges[i]}`));
  openDoor(door, 1); const open = bounds(); assert.ok(open.min.x + 28 < x1 - 2 && open.max.x + 28 < x1 + 0.1, 'the door does not open into the bath'); assert.ok(open.min.z + 26 > STEAM.door[1] - 0.3, 'the open door is in the way');

  // Tile covers the ceiling into every corner, in a walk and outside of one. Outside of one it is out of the way from above.
  const ray = new THREE.Raycaster(), hit = (x, y, z, way) => { ray.set(new THREE.Vector3(x - 28, FLOOR2 + z, y - 26), new THREE.Vector3(0, way, 0)); return ray.intersectObjects(['furn2', 'lids'].map(g => house.groups[g])).map(h => h.object.name.split(': ')[1]); };
  for (const walk of [true, false]) {
    const top = STEAM.high - (walk ? 0.35 : 0); // the ceilings of a walk hang a little lower
    house.update({ ...defaults(), walk }, 45, 38); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true);
    for (let z = STEAM.doorTop + 0.05; z < top - 0.05; z += 0.05) { ray.set(new THREE.Vector3(x1 + 1 - 28, FLOOR2 + z, middle - 26), new THREE.Vector3(-1, 0, 0)); assert.ok(ray.intersectObject(house.groups.f2).concat(ray.intersectObject(house.groups.furn2)).some(h => h.distance < 1.05), `steam gets out over the door at ${z.toFixed(2)}`); }
    for (const x of [x1 + 0.1, STEAM.x[1] - 0.1]) for (const y of [y1 + 0.1, STEAM.y[1] - 0.1]) assert.equal(hit(x, y, 7.2, 1)[0], 'bathStone', `no tile overhead at ${x}, ${y}`);
    // It is level, right under the room's ceiling, so that nothing is open over the glass.
    for (const x of [x1 + 0.1, STEAM.x[1] - 0.1]) for (const y of [y1 + 0.1, STEAM.y[1] - 0.1]) { ray.set(new THREE.Vector3(x - 28, FLOOR2 + 7.2, y - 26), new THREE.Vector3(0, 1, 0)); const [h] = ray.intersectObjects([house.groups.furn2, house.groups.lids]); assert.ok(Math.abs(7.2 + h.distance - top) < 0.03, `the ceiling hangs down at ${x}, ${y}`); }
    // Tile and glass go all the way up to it, with no bare wall.
    for (let z = 7; z < top - 0.1; z += 0.1) for (const [m, y, dx, dy] of [['bathStone', 14, 1, 0], ['bathStone', 17, 0, 1], ['showerGlass', 17, -1, 0], ['showerGlass', 12, -1, 0], ['showerGlass', 12, 0, -1]]) {
      ray.set(new THREE.Vector3(x1 + 0.4 - 28, FLOOR2 + z, y - 26), new THREE.Vector3(dx, 0, dy)); const [h] = ray.intersectObjects([house.groups.furn2, house.groups.f2, house.groups.lids]);
      assert.equal(h.object.name.split(': ')[1], m, `bare wall at ${z.toFixed(1)} ft, toward ${dx}, ${dy}`);
    }
  }
  assert.ok(!hit(x1 + 1, y1 + 1, 9, -1).includes('bathStone'));

  // The seat fills the glass end from side to side, and tile then glass closes the space behind it with no gap at the half wall's top.
  const [thick, cap] = STEAM.half, down = (x, y) => { ray.set(new THREE.Vector3(x - 28, FLOOR2 + 2.5, y - 26), new THREE.Vector3(0, -1, 0)); return FLOOR2 + 2.5 - ray.intersectObject(house.groups.furn2)[0].distance - FLOOR2; };
  for (const x of [x1 + thick + 0.05, STEAM.x[1] - 0.1]) for (const y of [y1 + thick + 0.05, STEAM.seat - 0.05]) assert.ok(Math.abs(down(x, y) - 1.5) < 0.06, `no seat at ${x}, ${y}`);
  assert.ok(down(x1 + 2, STEAM.seat + 0.2) < 0.2 && STEAM.seat <= STEAM.door[0], 'the seat is in the way of the door');
  for (let z = 1.62; z < 7; z += 0.05) for (const [dx, dy] of [[-1, 0], [0, -1]]) {
    ray.set(new THREE.Vector3(x1 + 1 - 28, FLOOR2 + z, y1 + 0.9 - 26), new THREE.Vector3(dx, 0, dy)); const [h] = ray.intersectObject(house.groups.furn2), m = h.object.name.split(': ')[1];
    assert.ok(h.distance < 1.05 && (z < cap - 0.1 ? m === 'bathStone' : z > cap + 0.02 ? m === 'showerGlass' : true), `a gap behind the seat at ${z.toFixed(2)} ft, toward ${dx}, ${dy}`);
  }

  // The same beside the tub, from the door's post to the end wall.
  for (let z = 0.3; z < 8.6; z += 0.05) for (const y of [15.4, 16.5, 17.2]) {
    ray.set(new THREE.Vector3(x1 + 0.4 - 28, FLOOR2 + z, y - 26), new THREE.Vector3(-1, 0, 0)); const [h] = ray.intersectObject(house.groups.furn2), m = h?.object.name.split(': ')[1];
    assert.ok(h?.distance < 0.5 && (z < cap - 0.1 ? m === 'bathStone' : z > cap + 0.06 ? m === 'showerGlass' : true), `a gap beside the tub at ${z.toFixed(2)} ft, y ${y}`);
  }

  // Something closes the shower off above eye level, all along both glass sides.
  const wall = (from, way, far) => solid.reach([...from, FLOOR2 + 7], way, far) < far;
  assert.ok(wall([x1 + 1, y1 + 0.8], [0, -1, 0], 1.5) && wall([x1 + 1, y1 + 0.8], [-1, 0, 0], 1.5));
});

test("The guest shower's glass door closes its doorway and opens clear of the vanity and the bath's own door", options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { openDoor }, { GUEST_SHOWER: { x, door: [a, b] } }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('doors.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const guestSplit of [false, true]) {
    house.update({ ...defaults(), guestSplit, walk: true }, 45, 38); const solid = new Solid(), middle = (a + b) / 2; solid.build(house.groups);
    for (let at = x - 1.5; at < x + 2; at += 0.1) assert.ok(solid.free(at, middle, solid.floor(at, middle, 0)), `the way in is blocked at ${at.toFixed(1)}`);
    const door = house.moving.find((d) => d.name === 'door 1-guest shower'), box = (t) => { openDoor(door, t); const v = new THREE.Box3(); for (const m of door.leaves[0].meshes) v.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); return [v.min.x + 28, v.max.x + 28, v.min.z + 26, v.max.z + 26]; };
    const shut = box(0); assert.ok(shut[2] < a + 0.03 && shut[3] > b - 0.03, 'the closed door leaves a gap');
    const vanity = 29.25 + 1.85 + 0.16, entry = house.plan.guestBath; // the front of its pulls
    for (const t of [0.25, 0.5, 0.75, 1]) { const v = box(t); assert.ok(v[2] > vanity && v[3] < entry - 0.2, `the door hits something at ${t}: ${v}`); }
    const open = box(1); assert.ok(open[1] > x + 2 && open[3] < a + 0.25, 'the open door is in the way');
  }
});

test('Every shower has a glass door that swings clear of everything in its bath, and the ones with a curb can be walked into', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { opening }, { openDoor }, { showerDoors, FLOOR0, FLOOR2 }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('designs.js'), load('doors.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), ray = new THREE.Raycaster();
  for (const chosen of [defaults(), opening(defaults())]) {
    house.update({ ...chosen, walk: true }, 45, 38); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true); const solid = new Solid(); solid.build(house.groups);
    const baths = new Set(showerDoors(house.plan).map((d) => d.floor)); assert.deepEqual([...baths].sort(), [0, 1, 2]); assert.equal(showerDoors(house.plan).length, 5, 'and the steam shower makes six');
    for (const { id, floor, axis, face, door: [a, b], pin, out, rim } of showerDoors(house.plan)) {
      const base = [FLOOR0, 0, FLOOR2][floor], door = house.moving.find((d) => d.name === `door ${floor}-${id}`), at = (along, off) => (axis === 'y' ? [face + off, along] : [along, face + off]); assert.ok(door, id);
      const box = new THREE.Box3(); openDoor(door, 0); for (const m of door.leaves[0].meshes) box.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); const span = axis === 'y' ? [box.min.z + 26, box.max.z + 26] : [box.min.x + 28, box.max.x + 28];
      assert.ok(span[0] < a + 0.03 && span[1] > b - 0.03, `${id} leaves a gap`);
      const hung = pin === 'a' ? a : b, way = pin === 'a' ? 1 : -1, wide = b - a, stays = [house.groups.furn0, house.groups.furn, house.groups.furn2].flatMap((g) => g.children).filter((m) => !/^door|: glow/.test(m.name));
      for (let t = 0.1; t <= 1; t += 0.1) for (const thick of [-0.19, 0.19]) for (const z of [rim ? rim + 0.1 : 0.3, 1.5, 2.6, 3, 3.8, 5, 6.6]) { // the leaf with its handles, from near its hinges to its free end
        const q = (t * Math.PI) / 2, run = [Math.cos(q) * way, Math.sin(q) * out], side = [-run[1], run[0]], from = 0.35, p = at(hung + run[0] * from + side[0] * thick, run[1] * from + side[1] * thick), d = at(run[0], run[1]).map((v, i) => v - at(0, 0)[i]);
        if (z < 2.8 || z > 3.95) { if (thick < 0) continue; p[0] -= (at(side[0], side[1])[0] - at(0, 0)[0]) * thick; p[1] -= (at(side[0], side[1])[1] - at(0, 0)[1]) * thick; }
        ray.set(new THREE.Vector3(p[0] - 28, base + z, p[1] - 26), new THREE.Vector3(d[0], 0, d[1]).normalize()); ray.far = wide - from; const [h] = ray.intersectObjects(stays); assert.ok(!h, `${id} hits ${h?.object.name} at ${t.toFixed(1)} open, ${z} ft up`);
      }
      if (!rim) for (let off = 1.3; off > -1.2; off -= 0.1) { const [x, y] = at((a + b) / 2, off * out); assert.ok(solid.free(x, y, solid.floor(x, y, base)), `the way into the ${id} is blocked at ${off.toFixed(1)}`); }
    }
  }
});

test('Every layout of the master bedroom stands clear of the walls, the door and itself, and leaves the ways through the room open', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { opening }, { createArrange }, { SITTING }, { FLOOR2, turned }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('designs.js'), load('arrange.js'), load('sitting.js'), load('plan.js')]);
  const house = createHouse(new Proxy({ ready() {} }, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), el = () => ({ style: {}, addEventListener() {}, querySelector: el, getBoundingClientRect: () => ({}) });
  const arrange = createArrange({ house, scene: new THREE.Scene(), canvas: el(), bar: el(), camera: () => new THREE.PerspectiveCamera(), controls: {}, redraw() {}, changed() {} });
  for (const [id] of Object.values(SITTING).flat()) {
    house.update({ ...opening(defaults()), sitting: id, doors: true }, 53, 38); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true);
    arrange.load(''); arrange.show('2', true); arrange.start(); const mine = house.furniture.filter((it) => it.id.startsWith(`sitting ${id}/`) || /^master bedroom\/(bed|nightstand)/.test(it.id)); assert.equal(mine.length > 3, id !== 'open', id); assert.equal(mine.filter((it) => /^(bed|nightstand)$/.test(it.kind)).length, 3, `${id}: one bed and two nightstands`);
    const hinge = turned(house.plan.angled, [14.86, 21.49]), bed = mine.find((it) => it.kind === 'bed').box;
    for (const it of mine) { assert.equal(arrange.hits(it), 0, `${id}: ${it.id} stands in something`); assert.ok(Math.abs(it.box.min.y - FLOOR2) < 0.03, `${it.id} is not on the floor`);
      for (const s of it.spans) for (let i = s.from; i < s.to; i++) { const p = s.mesh.geometry.attributes.position; assert.ok(Math.hypot(p.getX(i) + 28 - hinge[0], p.getZ(i) + 26 - hinge[1]) > 2.7, `${id}: the door hits ${it.id}`); } }
    arrange.stop(); house.update({ ...opening(defaults()), sitting: id, walk: true }, 53, 38); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true); const solid = new Solid(); solid.build(house.groups);
    // Floods the room from just inside its door.
    const K = 6, at = (i, j) => [0.9 + i / K, 0.9 + j / K], free = new Map(), go = (i, j) => { const k = i + ',' + j; if (!free.has(k)) { const [x, y] = at(i, j); free.set(k, x < 17 && y < 21.5 && x > 0.9 && y > 0.9 && solid.free(x, y, FLOOR2)); } return free.get(k); };
    const cell = (x, y) => [Math.round((x - 0.9) * K), Math.round((y - 0.9) * K)], start = cell(14, 18.5), been = new Set([start.join()]), todo = [start]; assert.ok(go(...start), `${id}: the door is blocked`);
    while (todo.length) { const [i, j] = todo.pop(); for (const [p, q] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (!been.has(p + ',' + q) && go(p, q)) { been.add(p + ',' + q); todo.push([p, q]); } }
    const long = bed.max.x - bed.min.x > bed.max.z - bed.min.z, [mx, my] = [(bed.min.x + bed.max.x) / 2 + 28, (bed.min.z + bed.max.z) / 2 + 26], sides = long ? [[mx, bed.min.z + 25.1], [mx, bed.max.z + 26.9]] : [[bed.min.x + 27.1, my], [bed.max.x + 28.9, my]];
    for (const [name, x, y] of [['bath door', 15.9, 12.8], ['one side of the bed', ...sides[0]], ['other side of the bed', ...sides[1]]]) assert.ok(been.has(cell(x, y).join()), `${id}: no way to the ${name}`);
  }
});

test('The shorter master shower leaves its own door free and centers the closet door in the wider way', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { FLOOR2, STEAM }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('solid.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), solid = new Solid(), ray = new THREE.Raycaster();
  const hit = (x, y, z, dx, dy, dz) => { ray.set(new THREE.Vector3(x - 28, FLOOR2 + z, y - 26), new THREE.Vector3(dx, dz, dy)); return ray.intersectObjects([house.groups.f2, house.groups.furn2])[0]?.distance; };
  const across = () => { const y = 9.4, x = 27.2 /* over the open door */, toilet = y - hit(x, y, 8.5, 0, -1, 0), shower = y + hit(x, y, 8.5, 0, 1, 0), rear = y - hit(27.9, y, 3, 0, -1, 0), front = y + hit(27.9, y, 3, 0, 1, 0); return { way: shower - toilet, off: (rear + front - toilet - shower) / 2 }; };
  house.update({ ...defaults(), doors: true }, 45, 38); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true); const before = across();
  house.update({ ...defaults(), shortShower: true, doors: true }, 45, 38); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true); const after = across();
  assert.ok(Math.abs(after.way - before.way - 0.5) < 0.01 && Math.abs(after.off) < 0.1, JSON.stringify({ before, after }));

  // The seat keeps its depth, except in the corner by the door.
  const seat = (x, y) => 2.5 - hit(x, y, 2.5, 0, 0, -1);
  for (const [x, y] of [[24.2, 12], [24.2, 12.5], [25.2, 13], [27.5, 13]]) assert.ok(Math.abs(seat(x, y) - 1.5) < 0.06, `no seat at ${x}, ${y}`);
  assert.ok(seat(24.1, STEAM.door[0] + 0.1) < 0.2, 'the seat is in the way of the door');
  house.update({ ...defaults(), shortShower: true, walk: true }, 45, 38); solid.build(house.groups); const middle = (STEAM.door[0] + STEAM.door[1]) / 2;
  for (let x = STEAM.x[0] - 2; x < STEAM.x[0] + 2; x += 0.1) assert.ok(solid.free(x, middle, solid.floor(x, middle, FLOOR2)), `the way in is blocked at ${x.toFixed(1)}`);
});

test('A click opens the cabinet or drawer under it and another closes it, and the walking button leaves cabinets alone', options, async (t) => {
  const [THREE, { createHouse, defaults }, { createOpener }, { createUse }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'opener.js', 'use.js'].map((file) => import(pathToFileURL(path.join(src, file)).href)));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(defaults(), 54, 34); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true);
  for (const g of ['lids', 'roof', 'roofLow', 'f2', 'cap2', 'furn2']) house.groups[g].visible = false;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500), canvas = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 800 }) }, opener = createOpener({ house, canvas, camera: () => camera, redraw() {} });
  const see = ([x, y, z], [a, b, c]) => { camera.position.set(x - house.plan.m - 28, z, y - 26); camera.lookAt(a - house.plan.m - 28, c, b - 26); camera.updateMatrixWorld(true); }, find = () => opener.find(400, 400), wait = () => { for (let i = 0; i < 30; i++) opener.tick(1 / 30); };
  const reach = (use) => { const b = new THREE.Box3(), v = new THREE.Vector3(); for (const s of use.leaves[0].spans) for (let i = s.from; i < s.to; i++) b.expandByPoint(v.fromBufferAttribute(s.mesh.geometry.attributes.position, i)); return b.min.x + 28; };
  assert.ok(!house.uses.some((u) => u.cabinet), 'solid until the pointer gets there');
  see([32, 11.17, 6], [37.2, 11.17, 2.6]); const drawer = find(), shut = reach(drawer); assert.ok(drawer.cabinet);
  opener.toggle(drawer); wait(); assert.ok(shut - reach(drawer) > 1.4, 'pulled out');
  house.update({ ...defaults(), deck: true }, 54, 34); opener.changed(); assert.ok(shut - reach(drawer) > 1.4, 'still open after another part of the house changed');
  see([33, 11.17, 8], [36.6, 11.17, 2.45]); assert.equal(find(), drawer, 'what is in it closes it too'); opener.toggle(drawer); wait(); assert.ok(Math.abs(reach(drawer) - shut) < 1e-4);
  see([32, 11.17, 6], [37.2, 11.17, 0.85]); const low = find(); assert.ok(low && low !== drawer); opener.toggle(low); wait(); opener.close(); assert.ok(Math.abs(reach(low) - shut) < 1e-4, 'all closed at once');
  see([34, 11.17, 9], [30, 11.17, 3.02]); assert.equal(find(), null, 'the island\'s top is not a cabinet');
  const pen = new Proxy({}, { get: () => () => {}, set: () => true }), before = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => pen }) }; t.after(() => { globalThis.document = before; });
  house.update({ ...defaults(), walk: true }, 54, 34); const button = {}, use = createUse({ house, scene: new THREE.Scene(), materials: { fire: { time: {}, power: {} }, ember: new THREE.MeshStandardMaterial(), fireGlow: {}, grillFire: { time: {}, power: {} } }, person: {}, solid: { reach: () => 99, free: () => true }, button, redraw() {}, calm: true }); use.changed();
  const view = { at: { x: 34.5 - house.plan.m, y: 11.17, z: 0 }, yaw: Math.PI / 2, pitch: -0.7 }; use.tick(0.1, view, () => {}); assert.ok(!use.target?.use.cabinet, 'looking at a cabinet does nothing');
  const [clicked] = house.uses.filter((u) => u.cabinet); use.toggle(clicked); use.tick(1, view, () => {}); assert.equal(use.items.find((i) => i.use === clicked).t, 1, 'a click opens it during a walk');
});

test('Notes float up out of the piano only while someone sits at it, wherever it stands, and then disappear', options, async (t) => {
  const [THREE, { createHouse, defaults }, { createNotes }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'notes.js'].map((file) => import(pathToFileURL(path.join(src, file)).href)));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(defaults(), 54, 34);
  const seats = house.uses.filter((u) => u.music); assert.equal(seats.length, 1, 'one piano');
  const pen = new Proxy({}, { get: () => () => {}, set: () => true }), before = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => pen }) }; t.after(() => { globalThis.document = before; });
  const use = seats[0], floating = (scene) => scene.children.filter((s) => s.visible).map((s) => [s.position.x + 28, s.position.z + 26, s.position.y]);
  for (const calm of [false, true]) {
    const scene = new THREE.Scene(), notes = createNotes({ scene, calm }), run = (seconds, seat) => { let moved; for (let i = 0; i < seconds * 30; i++) moved = notes.tick(1 / 30, seat); return moved; };
    run(2, null); assert.equal(scene.children.length, 0, 'nothing is made before someone plays');
    run(20, { use, at: use.at }); const seen = floating(scene); assert.ok(seen.length > 3, 'several at once');
    for (const [x, y, z] of seen) assert.ok(x > 1 && x < 7 && y > 19.5 && y < 21.9 && z > 3.6 && z < 8, `over the piano: ${[x, y, z]}`);
    assert.equal(run(4, null), false, 'nothing left to draw'); assert.equal(floating(scene).length, 0);
    const turned = { ...use, face: [1, 0] }; run(5, { use: turned, at: [20, 10] }); for (const [x, y] of floating(scene)) assert.ok(x > 20.9 && x < 23 && Math.abs(y - 10) < 2.6, 'follows a piano that was moved and turned'); notes.stop(); assert.equal(floating(scene).length, 0);
  }
});

test('The grill opens for someone in front of it, burns and smokes only while its lid is up, and has working doors', options, async (t) => {
  const [THREE, { createHouse, defaults }, { createUse }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'use.js'].map((file) => import(pathToFileURL(path.join(src, file)).href)));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(defaults(), 54, 34); const flames = () => { let n = 0; house.groups.furn.traverse((m) => { n += / grillFlame$/.test(m.name); }); return n; }; assert.equal(flames(), 0, 'solid outside of a walk');
  house.update({ ...defaults(), walk: true }, 54, 34); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true); assert.equal(flames(), 1);
  const pen = new Proxy({}, { get: (t, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true }), before = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => pen }) }; t.after(() => { globalThis.document = before; });
  for (const calm of [false, true]) {
    const scene = new THREE.Scene(), grillFire = { time: { value: 0 }, power: { value: 0 } }, button = {}, use = createUse({ house, scene, materials: { fire: { time: {}, power: {} }, ember: new THREE.MeshStandardMaterial(), fireGlow: {}, grillFire }, person: {}, solid: { reach: () => 99, free: () => true }, button, redraw() {}, calm }); use.changed();
    const lid = use.items.find((i) => i.use.grill), stand = { x: lid.at[0], y: lid.at[1] + 1.8, z: lid.z[0] - 3 }, view = (pitch) => ({ at: stand, yaw: 0, pitch }), run = (seconds, pitch) => { let moved; for (let i = 0; i < seconds * 30; i++) moved = use.tick(1 / 30, view(pitch), () => {}); return moved; };
    const puffs = () => scene.children.filter((s) => s.isSprite && s.visible && s.material.depthWrite === false && s.scale.x > 0.1), top = () => { const b = new THREE.Box3(), v = new THREE.Vector3(); for (const s of lid.use.leaves[0].spans) for (let i = s.from; i < s.to; i++) b.expandByPoint(v.fromBufferAttribute(s.mesh.geometry.attributes.position, i)); return b.max.y; };
    run(0.1, -0.35); assert.equal(use.target, lid, 'someone looks at the lid'); assert.equal(button.textContent, 'Open'); assert.equal(puffs().length, 0); const low = top();
    use.press(); run(6, -0.35); assert.equal(button.textContent, 'Close'); assert.ok(top() > low + 0.6, 'the lid stands up'); assert.equal(grillFire.power.value, 1);
    const seen = puffs().filter((s) => s.material.opacity > 0.01).sort((a, b) => a.scale.x - b.scale.x).slice(calm ? 0 : 3); assert.ok(seen.length > 6, 'smoke over it'); assert.ok(seen.at(-1).position.y > seen[0].position.y + 3 && seen.at(-1).material.opacity < seen[0].material.opacity / 2 && seen.at(-1).scale.x > 1.5, 'it spreads and fades as it rises');
    for (const s of seen) assert.ok(Math.abs(s.position.x + 28 - lid.at[0]) < 2, 'over the grill');
    use.press(); run(1, -0.35); assert.equal(grillFire.power.value, 0, 'out under the lid'); if (!calm) assert.ok(puffs().length, 'the last of it still floats'); assert.equal(run(6, -0.35), false, 'nothing left to draw'); assert.equal(puffs().length, 0); assert.ok(Math.abs(top() - low) < 1e-4);
    run(0.1, -1.1); const doors = use.target; assert.ok(doors && doors !== lid && doors.use.section === lid.use.section && doors.use.leaves.length === 2, 'and lower down at its two doors'); use.press(); run(1, -1.1); assert.equal(doors.t, 1);
    run(0.1, -0.35); assert.equal(use.target, lid); use.press(); run(2, -0.35); use.stop(); assert.equal(puffs().length, 0, 'gone with the walk'); assert.equal(grillFire.power.value, 0); assert.ok(Math.abs(top() - low) < 1e-4);
  }
});

test('A television shows its picture to someone who sits or lies in front of it, and to nobody else', options, async (t) => {
  const [THREE, { createHouse, defaults }, { Solid }, { createScreen, watched }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'solid.js', 'screen.js'].map((file) => import(pathToFileURL(path.join(src, file)).href)));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update({ ...defaults(), walk: true }, 54, 34); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true);
  const solid = new Solid(); solid.build(house.groups); const seats = house.uses.filter((u) => u.kind === 'sit' || u.kind === 'lie'), near = (x, y, floor) => seats.reduce((a, b) => { const far = (s) => Math.hypot(s.at[0] - x, s.at[1] - y) + 9 * Math.abs(s.floor - floor); return far(b) < far(a) ? b : a; }), tvs = house.uses.filter((u) => u.kind === 'tv'), room = (seat) => ['fireplace', 'guest room', 'master bedroom', 'loft', 'rec room'][tvs.indexOf(watched(house, solid, seat))];
  assert.equal(tvs.length, 5);
  for (const [name, ...at] of [['fireplace', 15, 13, 0], ['fireplace', 11, 7.8, 0], ['fireplace', 8.5, 15.9, 0], ['guest room', 28.3, 46.1, 0], ['master bedroom', 4.7, 8.9, 10.27], ['master bedroom', 5.2, 20, 10.27], ['loft', 24, 26.9, 10.27], ['loft', 28.8, 23.5, 10.27], ['rec room', 13.3, 9.7, -10.27]]) assert.equal(room(near(...at)), name, `from ${at}`);
  for (const at of [[4, 18.8, 0], [28, 10, 0], [25.4, 1.9, 0], [8, 41.6, 0], [30.6, 43, 10.27], [28.8, 37.4, -10.27]]) assert.equal(room(near(...at)), undefined, `the piano, kitchen, dining room, library, bedroom 3 and workshop: ${at}`);
  const none = () => {}, pen = new Proxy({}, { get: () => none, set: () => true }), before = [globalThis.document, globalThis.Path2D]; globalThis.document = { createElement: () => ({ getContext: () => pen }) }; globalThis.Path2D = class { ellipse() {} }; t.after(() => { [globalThis.document, globalThis.Path2D] = before; });
  const scene = new THREE.Scene(), screen = createScreen({ scene, house, solid }), sofa = near(15, 13, 0);
  assert.equal(screen.tick(near(4, 18.8, 0)), false); assert.equal(scene.children.length, 0, 'nothing is made before someone watches');
  assert.ok(screen.tick(sofa) && screen.on); assert.equal(screen.tick(sofa), false, 'a still picture is drawn once'); const { x, z } = scene.children[0].position; assert.ok(Math.hypot(x + 28 - 2.18, z + 26 - 11.42) < 0.1, 'on the screen');
  assert.ok(screen.tick(null) && !screen.on, 'off again when he stands up'); house.groups.furn.visible = false; assert.equal(room(sofa), undefined, 'no picture without the furniture');
});
