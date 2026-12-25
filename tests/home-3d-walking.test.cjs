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