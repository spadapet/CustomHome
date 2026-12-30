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
