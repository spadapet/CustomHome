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

test('The window grid option adds bars to the windows upstairs and downstairs and to the glass doors, but not to the basement or the short high windows', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // Points of the window frames and glass doors, by section, that lie within a box in plan.
  const size = (grids, [x1, x2, y1, y2] = [-99, 99, -99, 99]) => {
    house.update({ ...defaults(), deck: true, grids }, 54, 34);
    return ['walls 0', 'walls 1', 'walls 2', 'doors 1', 'doors 2'].map(name => house.groups[`f${name.at(-1)}`].children.filter(m => m.name === `${name}: frame`).reduce((sum, m) => {
      const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 28, y = p.getZ(i) + 26; if (x > x1 && x < x2 && y > y1 && y < y2) sum++; } return sum;
    }, 0));
  };
  assert.equal(defaults().grids, false);
  const plain = size(false), grids = size(true);
  assert.ok(plain[0] > 0); assert.equal(grids[0], plain[0], 'basement'); grids.slice(1).forEach((n, i) => assert.ok(n > plain[i + 1], ['first floor', 'second floor', 'patio door', 'balcony door'][i]));
  const garage = [55, 57, 8, 45], bedroom = [-1, 0.5, 2, 14]; assert.ok(size(false, garage)[1] > 0 && size(false, bedroom)[2] > 0);
  assert.equal(size(true, garage)[1], size(false, garage)[1], 'garage'); assert.equal(size(true, bedroom)[2], size(false, bedroom)[2], 'high bedroom window');
  assert.deepEqual(size(false), plain);
});

test('Only the lower half of the master bath window is frosted', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update(defaults(), 54, 34);
  const spans = name => house.groups.f2.children.filter(m => m.name === name).map(m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox; });
  const [box, ...more] = spans('walls 2: frosted');
  assert.equal(more.length, 0);
  assert.ok(box.min.x + 28 > 20.4 && box.max.x + 28 < 23.4, 'within the bath window');
  assert.ok(Math.abs(box.max.y - box.min.y - (5 - 2 * 0.17) / 2) < 0.01, 'half of the glass');
});
