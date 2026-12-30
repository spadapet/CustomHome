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

test('In the lighting test every first floor lamp belongs to a room, and every room has one, also with the options that move them', options, async () => {
  const { createHouse, defaults } = await load('house.js'), { MeshBasicMaterial } = await import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), { LIT_ROOMS, CANS, firstFloor } = await load('lighting.js');
  for (const chosen of [{}, { stairWindow: true, dining: true }]) {
    const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new MeshBasicMaterial()) })); house.update({ ...defaults(), ...chosen }, 53, 38);
    const lamps = firstFloor(house.lights);
    assert.deepEqual(lamps.filter(l => !l.room).map(l => [l.name, ...l.at]), [], 'lamps in no room can never be turned on');
    for (const [id, name] of LIT_ROOMS) assert.ok(lamps.some(l => l.room === id), `${name} has no light`);
    assert.equal(lamps.filter(l => l.name === 'can').length, CANS.length);
  }
});

test('A lamp shines through doors and windows on the squares around it, but not through walls', options, async () => {
  const { buildPlan } = await load('plan.js'), { defaults } = await load('house.js'), { Bounce, LISTS, reachable } = await load('lighting.js');
  const room = new Bounce(), air = room.air(buildPlan(defaults()), true), shines = (x, y, type = 1) => {
    const on = new Set(reachable(air, room, { x, y, at: { y: 7 }, type })); return (u, v) => on.has(Math.floor((v - LISTS.y) / LISTS.step) * LISTS.w + Math.floor((u - LISTS.x) / LISTS.step));
  };
  const hall = shines(16.6, 44), kitchen = shines(27.2, 7.2, 0), pantry = shines(51, 5, 0);
  assert.ok(hall(16.6, 44) && hall(13.6, 50.8) && hall(16.6, 24), 'the whole hall');
  assert.ok(hall(9, 44), 'the library, through its glass doors'); assert.ok(!hall(26, 32) && !hall(4, 34), 'the baths are behind walls');
  assert.ok(kitchen(37, 18) && kitchen(18, 2) && kitchen(27, -3), 'the kitchen, and the dining room beside it'); assert.ok(kitchen(26, 23) && !kitchen(31, 23), 'the study, only through its opening');
  assert.ok(pantry(54.8, 8.7) && pantry(54.8, 1.2), 'the far end of the pantry');
});
