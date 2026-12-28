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

test('The stairs lead from the first floor to the basement and back', options, async () => {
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
});

test('The back patio is reached from the walkway, the lawn and the left pavers, at both of its heights, and leads to the door', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { GRADE, PAVER, PORCHES }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('solid.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // From each place to the foot of the right pair of glass doors, or up the steps of the low patio's one door and in. The table and chairs stand to the left.
  const starts = [[26, -7.4, 13, -7.4], [8, -18, 11.7, -9.5], [-5, -8, 11.7, -9.5]];
  const climbs = (lowPatio) => {
    house.update({ ...defaults(), walk: true, lowPatio }, 45, 38);
    const solid = new Solid();
    solid.build(house.groups);
    return starts.map(([x, y, u1, v1]) => {
      let z = GRADE;
      const to = (u, v, high) => { for (let k = 1, a = x, b = y; k <= 200; k++) { x = a + ((u - a) * k) / 200; y = b + ((v - b) * k) / 200; if (!solid.free(x, y, z)) return false; z = solid.floor(x, y, z); } return Math.abs(z - high) < 0.05; };
      return lowPatio ? to(14.3, v1, PAVER) && to(14.3, -2.4, PAVER) && to(14.3, 1.5, 0) : to(u1, v1, PORCHES) && to(u1, -1.2, PORCHES);
    });
  };
  for (const lowPatio of [false, true]) assert.deepEqual(climbs(lowPatio), [true, true, true]);

  // Nothing stands where the working doors swing, however far the dining room is moved over.
  for (const [mud, dine, near] of [[72, 0, true], [78, 6, true], [96, 0, true], [96, 36, false]]) {
    house.update({ ...defaults(), mud, dine }, 45, 38);
    const { ops: [{ a, b, set }] } = house.plan.ext1[1], from = set == null ? a : (a + b) / 2, leaf = (b - a) / 4 + 0.1, box = new THREE.Box3();
    assert.equal(set != null, near, `mud room ${mud}, dining room ${dine}`);
    for (const m of house.groups.furn.children.filter(({ name }) => /^(patio furniture|shoe bench)/.test(name))) {
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 28, y = p.getZ(i) + 26; box.expandByPoint(new THREE.Vector3(x, 0, y)); assert.ok(x < from || x > b || y < -leaf, `${m.name} is in the way of a door at ${x}, ${y}`); }
    }
    assert.ok(box.min.x > 0 && box.max.z < 0, 'the furniture is on the patio, clear of the wall');
  }
});

test('The low patio has one door with steps toward the yard, a window, a shoe bench beside the steps, and no post or landing', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { PAVER, STOOP }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const points = (group, name) => house.groups[group].children.filter((m) => name.test(m.name)).flatMap((m) => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => [p.getX(i) + 28, p.getZ(i) + 26, p.getY(i)]); });
  const post = () => points('site', /^porch columns/).some(([, y]) => y < 0);
  for (const [mud, dine] of [[72, 0], [78, 6], [96, 0], [96, 36]]) {
    house.update({ ...defaults(), mud, dine, lowPatio: true }, 45, 38);
    const { d, ext1: [, { ops: [window, door, ...more] }] } = house.plan, steps = STOOP.x - d, at = `mud room ${mud}, dining room ${dine}`;
    assert.deepEqual([window.kind, window.units, door.kind, more.length], ['window', 3, 'glassDoor', 0], at);
    assert.ok(window.b < door.a - 0.5, at); assert.ok(!post(), `post, ${at}`);
    for (const [x, y, z] of points('site', /^patio:/)) assert.ok(z < PAVER + 0.01 || (x > steps - 0.01 && y > -2 * STOOP.tread - 0.01), `raised at ${x}, ${y}`);
    const bench = points('furn', /^shoe bench/), front = Math.min(...bench.map(([x]) => x)); assert.ok(bench.length && bench.every(([x, y]) => x < steps && x > steps - 1.5 && y < 0 && y > -2 * STOOP.tread), `bench, ${at}`);
    const table = points('furn', /^patio furniture/).filter(([, y]) => y > -5); assert.equal(table.length > 0, d < 2.2, at); assert.ok(table.every(([x, y]) => x > 0 && x < front - 1.9 && y < 0), `table, ${at}`);
  }
  house.update(defaults(), 45, 38);
  assert.deepEqual(house.plan.ext1[1].ops.map((o) => o.kind), ['glassDoors']); assert.ok(post()); assert.ok(points('furn', /^shoe bench/).length);
});

test('The front steps lead to the door, on the porch\'s edge or set into it, with 3 ft in front of the door, 6 inches below it as drawn or level with it', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { GRADE, PORCHES, FLUSH }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('plan.js')]);
  assert.equal(PORCHES, -0.5); assert.ok(FLUSH < 0 && FLUSH > -0.05, 'the porch is not level with the front door');
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const chosen of [{}, { flushPorch: true }, { insetSteps: true }, { flushPorch: true, insetSteps: true }, { insetSteps: true, wrapWalk: false }, { columnStyle: 'taperStone', columnSize: 'grand' }, { columnStyle: 'taperStone', columnSize: 'grand', insetSteps: true, wrapWalk: false }]) {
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

test('With the guest laundry and closet as one room, two pocket doors slide clear of a straight way from the bedroom to the bath', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }, { measure }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('house.js'), load('doors.js'), load('measure.mjs')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update({ ...defaults(), walk: true, guestSuite: true }, 45, 38);
  for (const [y, side] of [[39.045, -1], [34.625, 1]]) { // the bedroom's and the bath's, and the way each slides
    const door = house.moving.find(({ at }) => Math.abs(at[0] - 25.415) < 0.01 && Math.abs(at[1] - y) < 0.01); assert.ok(door, `no door at ${y}`);
    const box = () => { const b = new THREE.Box3(); for (const m of door.leaves.flatMap((l) => l.meshes)) b.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); return [b.min.x + 28, b.max.x + 28, b.min.z + 26, b.max.z + 26]; };
    openDoor(door, 0); const shut = box(); assert.ok(shut[0] < 24.1 && shut[1] > 26.73, 'the closed door leaves a gap');
    openDoor(door, 1); const [x1, x2, y1, y2] = box(); assert.ok(side < 0 ? x2 < 24.13 : x1 > 26.7, 'the open door is in the way');
    assert.ok(y1 > y - 0.21 && y2 < y + 0.21, 'the door sticks out of its wall'); assert.ok(side < 0 ? x1 > 20 : x2 < 32, 'the wall is too short for the door');
  }
  const rods = (guestSuite) => measure({ guestSuite }).rooms.find(({ name }) => name === 'Guest room closet').notes.filter(({ kind }) => kind === 'closet').flatMap(({ sections }) => sections).reduce((n, [w]) => n + w, 0);
  assert.ok(rods(true) > rods(false) - 0.51, 'the closet lost storage'); assert.equal(measure({ guestSuite: true }).rooms.find(({ name }) => name === 'Guest room closet').notes.filter(({ kind }) => kind === 'washer').length, 2);
});

test('With the long guest closet, one laundry door and a pocket door to the bath leave a way in from the bedroom', options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }, { OPTIONS, buildPlan }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('house.js'), load('doors.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update({ ...defaults(), walk: true, guestLong: true }, 45, 38);
  const leaves = (x, y) => { // each open leaf of the door at (x, y), as x1, x2, y1, y2
    const door = house.moving.find(({ at }) => Math.abs(at[0] - x) < 0.02 && Math.abs(at[1] - y) < 0.02); assert.ok(door, `no door at ${x}, ${y}`); openDoor(door, 1);
    return door.leaves.map((l) => { const b = new THREE.Box3(); for (const m of l.meshes) b.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); return [b.min.x + 28, b.max.x + 28, b.min.z + 26, b.max.z + 26]; });
  };
  const [bedroom] = leaves(19.79, 39.925), [bath] = leaves(25.045, 34.625), laundry = leaves(23.21, 36.335), closet = leaves(29.545, 37.045);
  assert.ok(bedroom[1] < 20.7 && bedroom[2] > 41, 'the bedroom door is not back against its wall'); assert.equal(laundry.length, 1, 'the laundry has more than one door');
  assert.ok(laundry[0][3] < 35.7 && laundry[0][1] < 26.67, 'the open laundry door narrows the way in from the bedroom'); assert.ok(Math.min(...closet.map((l) => l[0])) > 26.67, 'the closet doors open into the hall');
  assert.ok(bath[0] > 26.3 && bath[1] < 32 && bath[2] > 34.42 && bath[3] < 34.83, "the bath's door does not slide into its wall");
  for (const { id, not } of OPTIONS) if (not) assert.equal(OPTIONS.find((o) => o.id === not).not, id); assert.deepEqual(buildPlan({ ...defaults(), guestLong: true, guestSuite: true }).int1, buildPlan({ ...defaults(), guestSuite: true }).int1);
});

test("The guest toilet's pocket door closes its doorway and slides clear of it, inside its wall", options, async () => {
  const load = (file) => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }, { openDoor }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('house.js'), load('doors.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update({ ...defaults(), walk: true }, 45, 38);
  const [, c1, c2, from, , [{ a, b }]] = house.plan.int1.find(([axis, c]) => axis === 'y' && c === 28.58), door = house.moving.find(({ at }) => Math.abs(at[0] - (c1 + c2) / 2) < 0.01 && Math.abs(at[1] - (a + b) / 2) < 0.01); assert.ok(door);
  const box = () => { const v = new THREE.Box3(); for (const m of door.leaves.flatMap((l) => l.meshes)) v.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix)); return v; };
  openDoor(door, 0); const shut = box(); assert.ok(shut.min.z + 26 < a + 0.03 && shut.max.z + 26 > b - 0.03, 'the closed door leaves a gap');
  openDoor(door, 1); const open = box(); assert.ok(open.max.z + 26 < a + 0.05, 'the open door is in the way'); assert.ok(open.min.z + 26 > from && open.min.x + 28 > c1 && open.max.x + 28 < c2, 'the door does not fit in its wall');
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
    for (const x of [x1 + 0.1, STEAM.x[1] - 0.1]) for (const y of [y1 + 0.1, STEAM.y[1] - 0.1]) assert.equal(hit(x, y, 7.2, 1)[0], 'wallTile', `no tile overhead at ${x}, ${y}`);
    // Tile and glass go all the way up to it, with no bare wall.
    for (let z = 7; z < top - 0.1; z += 0.1) for (const [m, y, dx, dy] of [['wallTile', 14, 1, 0], ['wallTile', 17, 0, 1], ['showerGlass', 17, -1, 0], ['showerGlass', 12, -1, 0], ['showerGlass', 12, 0, -1]]) {
      ray.set(new THREE.Vector3(x1 + 0.4 - 28, FLOOR2 + z, y - 26), new THREE.Vector3(dx, 0, dy)); const [h] = ray.intersectObjects([house.groups.furn2, house.groups.f2, house.groups.lids]);
      assert.equal(h.object.name.split(': ')[1], m, `bare wall at ${z.toFixed(1)} ft, toward ${dx}, ${dy}`);
    }
  }
  assert.ok(!hit(x1 + 1, y1 + 1, 9, -1).includes('wallTile'));

  // The seat fills the glass end from side to side, and tile then glass closes the space behind it with no gap at the half wall's top.
  const [thick, cap] = STEAM.half, down = (x, y) => { ray.set(new THREE.Vector3(x - 28, FLOOR2 + 2.5, y - 26), new THREE.Vector3(0, -1, 0)); return FLOOR2 + 2.5 - ray.intersectObject(house.groups.furn2)[0].distance - FLOOR2; };
  for (const x of [x1 + thick + 0.05, STEAM.x[1] - 0.1]) for (const y of [y1 + thick + 0.05, STEAM.seat - 0.05]) assert.ok(Math.abs(down(x, y) - 1.5) < 0.06, `no seat at ${x}, ${y}`);
  assert.ok(down(x1 + 2, STEAM.seat + 0.2) < 0.2 && STEAM.seat <= STEAM.door[0], 'the seat is in the way of the door');
  for (let z = 1.62; z < 7; z += 0.05) for (const [dx, dy] of [[-1, 0], [0, -1]]) {
    ray.set(new THREE.Vector3(x1 + 1 - 28, FLOOR2 + z, y1 + 0.9 - 26), new THREE.Vector3(dx, 0, dy)); const [h] = ray.intersectObject(house.groups.furn2), m = h.object.name.split(': ')[1];
    assert.ok(h.distance < 1.05 && (z < cap - 0.1 ? m === 'wallTile' : z > cap + 0.02 ? m === 'showerGlass' : true), `a gap behind the seat at ${z.toFixed(2)} ft, toward ${dx}, ${dy}`);
  }

  // The same beside the tub, from the door's post to the end wall.
  for (let z = 0.3; z < 8.6; z += 0.05) for (const y of [15.4, 16.5, 17.2]) {
    ray.set(new THREE.Vector3(x1 + 0.4 - 28, FLOOR2 + z, y - 26), new THREE.Vector3(-1, 0, 0)); const [h] = ray.intersectObject(house.groups.furn2), m = h?.object.name.split(': ')[1];
    assert.ok(h?.distance < 0.5 && (z < cap - 0.1 ? m === 'wallTile' : z > cap + 0.06 ? m === 'showerGlass' : true), `a gap beside the tub at ${z.toFixed(2)} ft, y ${y}`);
  }

  // Something closes the shower off above eye level, all along both glass sides.
  const wall = (from, way, far) => solid.reach([...from, FLOOR2 + 7], way, far) < far;
  assert.ok(wall([x1 + 1, y1 + 0.8], [0, -1, 0], 1.5) && wall([x1 + 1, y1 + 0.8], [-1, 0, 0], 1.5));
});
