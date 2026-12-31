'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const src = path.resolve(__dirname, '..', 'home-3d', 'src');
const load = file => import(pathToFileURL(path.join(src, file)).href);
// The model needs its own packages: npm install in home-3d/src.
const options = { skip: !fs.existsSync(path.join(src, 'node_modules', 'three')) && 'home-3d/src packages are not installed' };

test('In the lighting test every lamp belongs to a room, and every room has one, also with the options that move them', options, async () => {
  const { createHouse, defaults } = await load('house.js'), { MeshBasicMaterial } = await import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), { LIT_ROOMS, LIT_KINDS, cans0, cans1, cans2, strips, litLamps, countLamps } = await load('lighting.js');
  for (const chosen of [{}, { stairWindow: true, dining: true }, { longMud: true, guestSplit: true }]) {
    const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new MeshBasicMaterial()) })); house.update({ ...defaults(), ...chosen }, 53, 38);
    const lamps = litLamps(house.lights), rooms = Object.fromEntries(LIT_ROOMS.map(([id]) => [id, true])), sum = n => Object.values(n).flat().reduce((a, b) => a + b, 0);
    assert.deepEqual(lamps.filter(l => !l.room).map(l => [l.name, ...l.at]), [], 'lamps in no room can never be turned on');
    for (const [id, name] of LIT_ROOMS) assert.ok(lamps.some(l => l.room === id), `${name} has no light`);
    assert.deepEqual(countLamps(house.lights, rooms).litCan, [cans0(house.plan).length, cans1(house.plan).length, cans2(house.plan).length]); assert.deepEqual(Object.keys(countLamps(house.lights, rooms)), Object.keys(LIT_KINDS));
    assert.equal(sum(countLamps(house.lights, rooms)), lamps.length - 4, 'every lamp is counted once, and the two heads of a floodlight together'); assert.equal(sum(countLamps(house.lights, {})), 0);
    assert.deepEqual(countLamps(house.lights, { litBath4: true }), { litWall: [0, 0, 2], litLamp: [0, 0, 0], litHang: [0, 0, 0], litUnder: [0, 0, 0], litCan: [0, 0, 1], litFlood: [0, 0, 0] });
    assert.deepEqual(countLamps(house.lights, { litLoft: true }), { litWall: [0, 0, 0], litLamp: [0, 0, 2], litHang: [0, 0, 0], litUnder: [0, 0, 0], litCan: [0, 0, 7], litFlood: [0, 0, 0] }, 'the loft has canned lights and no fixtures or wall lamps');
    assert.deepEqual(['litStairs0', 'litStairs'].map(id => lamps.filter(l => l.room === id && l.floors.length > 1).map(l => l.floors)), [[[0, 1]], [[1, 2], [1, 2]]], 'each stair landing has a lamp for the floors below and above it, and the upper one a hanging light too');
    assert.deepEqual(countLamps(house.lights, { litGarage: true }).litHang, [0, strips(house.plan).length, 0], 'the garage has its 4 ft lights'); assert.equal(countLamps(house.lights, { litMud: true }).litCan[1], chosen.longMud ? 3 : 2, 'the mud room has its own canned lights');
    assert.equal(countLamps(house.lights, { litCloset: true }).litCan[1], chosen.guestSplit ? 3 : 1, 'the separate guest closet and laundry have their own canned lights, besides the hall to the bath');
    assert.deepEqual(countLamps(house.lights, { litRec: true }).litHang, [0, 0, 0], 'the main basement has canned lights and no ceiling fixtures');
  }
});

test('The lights outside are lamps too, and the floodlights shine down and away from their wall', options, async () => {
  const { createHouse, defaults } = await load('house.js'), { MeshBasicMaterial } = await import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), { litLamps, countLamps, ringed, LIT_ROOMS, LIT_KINDS } = await load('lighting.js'), { LIGHT_STYLES } = await load('lights.js');
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new MeshBasicMaterial()) })), all = Object.fromEntries([...LIT_ROOMS.map(([id]) => id), ...Object.keys(LIT_KINDS)].map(id => [id, true]));
  for (const lightStyle of Object.keys(LIGHT_STYLES)) {
    house.update({ ...defaults(), lightStyle }, 53, 38); const n = countLamps(house.lights, { litOutside: true }), outside = litLamps(house.lights).filter(l => l.room === 'litOutside');
    assert.deepEqual([n.litWall, n.litFlood], [[0, 5, 0], [0, 4, 0]], lightStyle);
    for (const { name, out: [u, v], aim } of outside) { assert.equal(Math.abs(u) + Math.abs(v), 1, name); if (name === 'flood') assert.ok(aim[2] < -0.4 && aim[0] * u + aim[1] * v > 0.3, String(aim)); }
    assert.equal(ringed(house.lights, all, true, [0, 1, 2], true).length, outside.length, 'seen from outside, only these have circles');
  }
});

test('The porch lanterns reach the wall and door behind them, and cast no shadow of their own frames', options, async () => {
  const { createHouse, defaults } = await load('house.js'), { MeshBasicMaterial } = await import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), { litLamps, shell } = await load('lighting.js');
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new MeshBasicMaterial()) })); house.update({ ...defaults(), lightStyle: 'lantern' }, 53, 38);
  const porch = litLamps(house.lights).filter(l => l.room === 'litOutside' && l.at[1] > 54 && l.at[0] < 30); assert.equal(porch.length, 2);
  for (const { at: [, y], back } of porch) assert.ok(y - back < 51.6, 'to the front wall');
  const frames = Object.values(house.groups).flatMap(g => g.children).filter(m => m.name.startsWith('porch columns') && /etal$/.test(m.name)).map(m => m.name); assert.deepEqual(frames, ['porch columns: lampMetal']);
  const boxes = shell(house.plan), inside = (x, y, floor) => boxes.slice(floor * 3, floor * 3 + 3).some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
  for (const [x, y, floor, indoors] of [[16.6, 51, 0, true], [16.6, 52, 0, false], [48, 46, 0, true], [48, 47, 0, false], [23, -4, 0, true], [8, -1, 0, false], [48, 32, 1, true], [48, 40, 1, false], [48, 5, 1, false], [16, 1, 1, true]]) assert.equal(inside(x, y, floor), indoors, `${x}, ${y} on floor ${floor + 1}`);
});

test('A lamp shines through doors and windows on the squares around it, but not through walls', options, async () => {
  const { buildPlan } = await load('plan.js'), { defaults } = await load('house.js'), { Bounce, LISTS, reachable } = await load('lighting.js');
  const room = new Bounce(), { ext0, int0, ext1, int1, ext2, int2, angled } = buildPlan(defaults()), first = room.air(ext1, int1, true), second = room.air(ext2, int2, true, true, angled), below = room.air(ext0, int0, true, true), shines = (x, y, type = 1, air = first) => {
    const on = new Set(reachable(air, room, { x, y, type })); return (u, v) => on.has(Math.floor((v - LISTS.y) / LISTS.step) * LISTS.w + Math.floor((u - LISTS.x) / LISTS.step));
  };
  const hall = shines(16.6, 44), kitchen = shines(27.2, 7.2, 0), pantry = shines(51, 5, 0);
  assert.ok(hall(16.6, 44) && hall(13.6, 50.8) && hall(16.6, 24), 'the whole hall');
  assert.ok(hall(9, 44), 'the library, through its glass doors'); assert.ok(!hall(26, 32) && !hall(4, 34), 'the baths are behind walls');
  assert.ok(kitchen(37, 18) && kitchen(18, 2) && kitchen(27, -3), 'the kitchen, and the dining room beside it'); assert.ok(kitchen(26, 23) && !kitchen(31, 23), 'the study, only through its opening');
  assert.ok(pantry(54.8, 8.7) && pantry(54.8, 1.2), 'the far end of the pantry');
  const sofa = shines(2.6, 21.3, 1, second), loft = shines(24.6, 25.05, 1, second);
  assert.ok(sofa(8, 3) && sofa(15, 10) && !sofa(4, 26), 'the master bedroom, but not the stairs behind its wall');
  assert.ok(loft(35, 30) && loft(5, 26) && !loft(25.7, 14), 'the loft and the space over the stairs, but not the master bath');
  const rec = shines(13.9, 33.6, 1, below), bed = shines(38.95, 9.4, 1, below);
  assert.ok(rec(9, 38) && rec(24, 22) && !rec(4, 33), 'the open basement, but not the bath'); assert.ok(bed(54, 5) && !bed(28, 9), 'bedroom 5 around its corner, but not the rec room');
});

test('Every glow lies on a surface of its own floor, and none hangs in the air', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { createHouse, defaults }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('house.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) })), ray = new THREE.Raycaster(); house.update({ ...defaults(), diningLamps: true, sinkLamps: true }, 45, 38);
  const all = Object.values(house.groups).flatMap(g => g.children.filter(m => m.isMesh)), glows = all.filter(m => /: (glow|fireGlow)$/.test(m.name)), rest = all.filter(m => !glows.includes(m)); for (const m of all) m.updateMatrixWorld(true);
  assert.ok(glows.some(m => m.name.startsWith('laundry')) && glows.some(m => m.name.startsWith('prep kitchen')));
  for (const { name, matrixWorld, geometry: { attributes: { position: p } } } of glows) for (let i = 0; i < p.count; i += 6) {
    const c = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, i + k).applyMatrix4(matrixWorld)), way = c[1].clone().sub(c[0]).cross(c[2].clone().sub(c[0])).normalize(), middle = c[0].clone().lerp(c[2], 0.45);
    assert.ok([1, -1].some(s => { ray.set(middle, way.clone().multiplyScalar(s)); ray.far = 0.08; return ray.intersectObjects(rest, false).length; }), `${name} hangs in the air at ${[middle.x + 28, middle.z + 26, middle.y].map(v => v.toFixed(2))}`);
  }
});

test('Christmas lights follow the roofs with any dormers, and are not lamps', options, async () => {
  const { createHouse, defaults } = await load('house.js'), { strings, outlets } = await load('christmas.js'), { CX, CY } = await load('builder.js'), { MeshBasicMaterial } = await import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new MeshBasicMaterial()) })), named = n => Object.values(house.groups).flatMap(g => g.children).filter(m => m.name.startsWith(n + ':'));
  for (const [chosen, ...angles] of [[{}, 53, 38], [{}, 25, 38, 60], [{ noDormers: true, deck: true }, 53, 34]]) {
    const o = { ...defaults(), ...chosen }; house.update(o, ...angles); const lamps = JSON.stringify(house.lights); assert.equal(named('christmas lights').length, 0);
    house.update({ ...o, christmas: true }, ...angles); assert.equal(JSON.stringify(house.lights), lamps, 'they add no lamps');
    const cords = named('christmas lights').filter(m => m.name.endsWith('xmasCord')), roofs = ['roof', 'gutters', 'porch', 'garage roof', 'dining roof'].flatMap(n => named(n)).map(m => m.geometry.attributes.position.array);
    const near = ([x, y, z]) => Math.min(...roofs.map(p => { let d = Infinity; for (let i = 0; i < p.length; i += 3) d = Math.min(d, Math.hypot(p[i] - x + CX, p[i + 1] - z, p[i + 2] - y + CY)); return d; }));
    // The gables in use are the ones whose peaks the cords pass.
    const gables = ['bay4', 'bay3', 'bay5'].map((k, i) => ({ bay: house.plan[k], edge: i < 2 ? 53.51 : 34.17, slope: Math.tan(((i < 2 ? angles[0] : angles[2] ?? angles[0]) * Math.PI) / 180) })).filter(() => !chosen.noDormers);
    for (const [, run] of strings(house.plan, gables)) for (const p of run) assert.ok(near(p) < 0.6, `a string is off the roof at ${p.map(v => v.toFixed(1))}`);
    const top = Math.max(...cords.map(m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.max.y; })), peak = Math.max(...strings(house.plan, gables).flatMap(([, run]) => run.map(p => p[2]))); assert.ok(Math.abs(top - peak) < 0.05, 'the cords reach the top of the highest gable');
    for (const [, , end] of outlets(house.plan)) assert.ok(strings(house.plan, gables).some(([, run]) => run.slice(1).some((b, i) => { const a = run[i], v = b.map((k, j) => k - a[j]), l2 = v.reduce((s, k) => s + k * k, 0), t = Math.max(0, Math.min(1, v.reduce((s, k, j) => s + k * (end[j] - a[j]), 0) / l2)); return Math.hypot(...a.map((k, j) => k + v[j] * t - end[j])) < 0.1; })), 'each outlet\'s cord meets a string');
  }
});
