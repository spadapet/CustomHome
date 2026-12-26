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
  house.update({ ...defaults(), walk: true }, 54, 34);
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

test('With the back patio steps only at the walkway, the other two edges cannot be climbed', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { GRADE }] = await Promise.all([import(pathToFileURL(path.join(src, 'node_modules', 'three', 'build', 'three.module.js')).href), load('solid.js'), load('house.js'), load('plan.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // From the walkway, the lawn and the left pavers, each to the middle of the patio.
  const starts = [[26, -8], [8, -18], [-5, -8]];
  const climbs = walkSteps => {
    house.update({ ...defaults(), walk: true, walkSteps }, 54, 34);
    const solid = new Solid();
    solid.build(house.groups);
    return starts.map(([x, y]) => {
      let z = GRADE;
      for (let k = 1; k <= 200; k++) { const p = x + ((8 - x) * k) / 200, q = y + ((-8 - y) * k) / 200; if (!solid.free(p, q, z)) return false; z = solid.floor(p, q, z); }
      return Math.abs(z + 0.3) < 0.05;
    });
  };
  assert.deepEqual(climbs(false), [true, true, true]);
  assert.deepEqual(climbs(true), [true, false, false]);
});
