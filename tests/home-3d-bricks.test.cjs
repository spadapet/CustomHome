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

test('The brick estimate matches the walls as drawn, and follows the siding, dormers, columns and roof', options, async () => {
  const [THREE, { createHouse, defaults }, { bricks, stones }, { BRICK }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'bricks.js', 'plan.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), base = defaults(); base.dormer.walls = 'stucco'; // the drawn ones are brick, and are counted last
  const count = (choices = {}, dormer = {}, angle = 54) => { const o = { ...base, ...choices, dormer: { ...base.dormer, ...dormer } }; house.update(o, angle, 34); return Object.assign(bricks(house, o), { stone: stones(house, o) }); };
  const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, not about ${b}`);

  const plain = count();
  // Volume of the brick walls as drawn, over their thickness.
  let drawn = 0;
  for (const m of [...house.groups.f1.children, ...house.groups.f2.children].filter(({ name }) => /^walls [12]: brick$/.test(name))) {
    const p = m.geometry.attributes.position.array, v = [0, 3, 6].map(() => new THREE.Vector3());
    for (let i = 0; i < p.length; i += 9) { v.forEach((c, j) => c.fromArray(p, i + j * 3)); drawn += v[0].dot(v[1].cross(v[2])) / 6 / BRICK; }
  }
  // The gables at the ends of the main roof are flat faces. The lower roofs hide about 160 sq ft of the walls, and their ends and the fireplace add about 95.
  const faces = house.groups.roof.children.filter(({ name }) => name === 'roof: brick').flatMap((m) => { const p = m.geometry.attributes.position.array, v = [0, 3, 6].map(() => new THREE.Vector3()); return Array.from({ length: p.length / 9 }, (_, i) => { v.forEach((c, j) => c.fromArray(p, i * 9 + j * 3)); return new THREE.Triangle(...v).getArea(); }); });
  const gable = faces.reduce((n, a) => n + a, 0); assert.ok(gable > 300);
  near(plain.area, drawn + gable - 65, 25, 'area');
  near(plain.count, plain.area * 6.86 * 1.1, 50, 'count');

  assert.deepEqual(count({ siding: 'lap' }), { area: 0, count: 0, stone: [] });
  for (const siding of ['lap', 'lapStone']) { const o = { ...base, siding }; house.update(o, 54, 34); const fire = bricks(house, o, true).area; assert.ok(fire > 30 && fire < 70, `a brick fireplace on ${siding}: ${fire}`); }
  assert.equal(bricks((house.update(base, 54, 34), house), base, true).area, plain.area, 'the fireplace is already counted on a brick house');
  const columns = count({ siding: 'lapStone', columnStyle: 'brick' }).area; assert.ok(columns > 60 && columns < 200, 'brick columns stay with siding');
  assert.ok(count({ columnStyle: 'brick', columnSize: 'grand' }).area > count({ columnStyle: 'brick' }).area);
  const all = count({}, { walls: 'brick' }), long = count({}, { walls: 'longBrick' }), gables = count({}, { gable: 'brick' }), left = count({}, { left: 'brick' });
  assert.ok(all.area > gables.area && gables.area > plain.area && all.area > left.area && left.area > plain.area);
  near(long.area, all.area, 1, 'long brick area'); assert.ok(long.count < all.count && long.count > plain.count);
  assert.ok(count({}, { walls: 'brick' }, 45).area < all.area, 'a flatter roof has smaller gables');

  // Stone covers what brick would, and each kind has its own line.
  const wall = all.area - plain.area, cut = count({}, { walls: 'cut' }), mixed = count({}, { walls: 'ledge', gable: 'slabs' });
  assert.deepEqual(plain.stone, []); assert.equal(cut.area, plain.area); assert.equal(cut.stone.length, 1); near(cut.stone[0].area, wall, 1, 'stone area'); near(cut.stone[0].count, wall * 1.1, 6, 'stones');
  assert.deepEqual(mixed.stone.map((s) => s.style).sort(), ['ledge', 'slabs']); near(mixed.stone.reduce((n, s) => n + s.area, 0), wall, 1, 'mixed stone area'); near(mixed.stone.find((s) => s.style === 'slabs').area, gables.area - plain.area, 1, 'gable stone');
  near(count({}, { left: 'field' }).stone[0].area, left.area - plain.area, 1, 'stone on the left dormer');
});
