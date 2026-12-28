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

test('The flooring areas add up to the rooms, without the stairs', options, async () => {
  const { measure } = await load('measure.mjs');
  const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, not about ${b}`);
  const { rooms, flooring } = measure(), sum = test => rooms.filter(test).reduce((n, r) => n + r.area, 0);
  const bath = r => /bath|toilet/i.test(r.name), tiled = r => /^(Mud|Laundry|Mechanical)/.test(r.name);
  // Rooms end at their doors, so the doorways are extra. Each stair opening is 10.7 by 9.3 ft.
  near(flooring.bath, sum(bath), 8, 'bathroom tile');
  near(flooring.tile, sum(tiled), 6, 'other tile');
  near(flooring.hardwood, sum(r => r.floor && r.name !== 'Garage' && !bath(r) && !tiled(r)) - 2 * 10.66 * 9.33, 45, 'hardwood');
  near(flooring.vinyl, sum(r => !r.floor && !bath(r) && !r.name.startsWith('Storage')) - 10.66 * 4.5 - 6.7 * 4.8, 15, 'vinyl');
});

test('Aggregate covers the back patio and, with its option, all of the front porch and its steps, but not the paths', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // The highest point of each paving material inside a part of the plan, in feet, for the yard and the patio.
  const paving = (chosen, x1, x2, y1, y2) => {
    house.update({ ...defaults(), ...chosen }, 54, 34); const top = {};
    for (const g of ['site', 'base']) for (const m of house.groups[g].children) {
      const [, mat] = /^(?:yard|patio|garden path): (walk|ashlarStone|concretePebble)$/.exec(m.name) ?? [], p = m.geometry.attributes.position;
      if (mat) for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 28, y = p.getZ(i) + 26; if (x > x1 && x < x2 && y > y1 && y < y2) top[mat] = Math.max(top[mat] ?? -9, p.getY(i)); }
    }
    return top;
  };
  const porch = [0.05, 32.95, 52.1, 59.2]; // with its steps, up to the walk
  assert.deepEqual(Object.keys(paving({}, ...porch)).sort(), ['ashlarStone', 'concretePebble', 'walk']);
  for (const more of [{}, { insetSteps: true }, { insetSteps: true, wrapWalk: false }]) assert.deepEqual(Object.keys(paving({ pebblePorch: true, ...more }, 0.05, 32.95, 52.1, more.insetSteps ? 56.9 : 59.2)), ['concretePebble'], JSON.stringify(more));
  for (const more of [{}, { lowPatio: true }]) {
    assert.ok(!('walk' in paving(more, 0.1, 16, -13.4, -0.1)), 'pavers on the patio');
    assert.ok(!('concretePebble' in paving(more, -9, -0.2, 1.1, 50)), 'aggregate on the side path');
  }
  // The low patio is as wide as the side path above it, out to the pavers by the fence, and does not lie on top of that path.
  const { STRIP: { inner: { left } } } = await load('fence.js'), beside = [left - 0.01, -0.1, -13.7, -0.1];
  assert.deepEqual(Object.keys(paving({ lowPatio: true }, ...beside)), ['concretePebble']); assert.deepEqual(Object.keys(paving({ lowPatio: true }, left - 1.9, left - 0.1, -13.7, -0.1)), []);
});

test('Every tiled floor has its own material, every tile style can be drawn, and a room follows the choice for all until it has its own', options, async () => {
  const [{ FLOOR_TILES, TILE_ROOMS, floorTile, tileFor }, THREE, { createHouse, defaults }] = await Promise.all(['floortile.js', 'node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })); house.update(defaults(), 45, 38);
  const drawn = Object.values(house.groups).flatMap(g => g.children).map(({ name }) => /floors: (tile(?!Light)\w*)$/.exec(name)?.[1]).filter(Boolean);
  assert.deepEqual([...new Set(drawn)].sort(), Object.keys(TILE_ROOMS).sort());
  const pen = new Proxy({}, { get: (t, k) => t[k] ?? (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } }), before = globalThis.document;
  globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  try { for (const [id] of Object.values(FLOOR_TILES).flat()) { const { ft, rough, picture } = floorTile(id); assert.ok(ft.every(n => n > 1) && rough > 0 && picture.width && picture.height, id); } } finally { globalThis.document = before; }
  assert.equal(tileFor({ ...defaults(), floorTile: 'slate' }, 'tileMud'), 'slate'); assert.equal(tileFor({ ...defaults(), floorTile: 'slate', tileMud: 'brick' }, 'tileMud'), 'brick');
});
