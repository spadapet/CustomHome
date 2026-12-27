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

test('The window grid option adds bars to the windows of every floor, and turning it off takes them away', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const size = grids => {
    house.update({ ...defaults(), grids }, 54, 34);
    return [0, 1, 2].map(n => house.groups[`f${n}`].children.filter(m => m.name.startsWith(`walls ${n}: `)).reduce((sum, m) => sum + m.geometry.attributes.position.count, 0));
  };
  assert.equal(defaults().grids, false);
  const plain = size(false), grids = size(true);
  grids.forEach((n, i) => assert.ok(n > plain[i], `floor ${i}`));
  assert.deepEqual(size(false), plain);
});
