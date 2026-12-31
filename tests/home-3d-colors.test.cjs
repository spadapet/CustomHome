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

test('Every color dropdown has the full selection of paints and woods', options, async () => {
  const { COLORS, DORMER_COLORS } = await load('colors.js');
  const lists = Object.entries({ ...COLORS, ...Object.fromEntries(Object.entries(DORMER_COLORS).map(([key, list]) => [`dormer ${key}`, list])) });
  const shared = ['Bright white', 'Greige', 'Charcoal', 'Sage', 'Navy', 'Barn red', 'White oak', 'Honey oak', 'Walnut', 'Cherry', 'Mahogany', 'Driftwood', 'Charred black'];
  for (const [key, list] of lists) {
    const names = list.map(color => color.name);
    assert.equal(new Set(names).size, names.length, `${key} repeats a name`);
    assert.ok(list.length >= 75, `${key} has only ${list.length} colors`);
    assert.deepEqual(shared.filter(name => !names.includes(name)), [], `${key} is missing colors`);
  }
});

test('No color dropdown shares an id with another part of the page', options, async () => {
  const { COLORS } = await load('colors.js');
  const ids = [...fs.readFileSync(path.join(src, 'template.html'), 'utf8').matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(Object.keys(COLORS).filter(key => ids.includes(key)), []);
});

test('The inside window color stays behind the glass', options, async () => {
  const [THREE, { createHouse, defaults }, { PANE }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'plan.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update(defaults(), 54, 34);
  // How far out from the face of the front wall each part of the big front windows is.
  const depths = name => house.groups.f1.children.filter(m => m.name === `walls 1: ${name}`).flatMap(({ geometry: { attributes: { position: p } } }) => Array.from({ length: p.count }, (_, i) => p.getZ(i) + 26 - 51.66)).filter(d => Math.abs(d) < 0.6);
  const inside = depths('frameIn'), outside = depths('frame');
  assert.ok(inside.length && outside.length);
  assert.ok(Math.max(...inside) < PANE + 1e-4 && Math.min(...outside) > PANE - 1e-4, `${Math.max(...inside)}, ${Math.min(...outside)}`);
});

test('Closets, pantry shelves and mud room are drawn in the built-ins color, and the cabinets in the prep kitchen and laundry are not', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update(defaults(), 54, 34);
  const used = {}; for (const g of Object.values(house.groups)) g.traverse(m => { const [section, material] = m.name.split(': '); if (material) (used[section] ??= new Set()).add(material); });
  const has = (section, ...names) => names.forEach(n => assert.ok(used[section].has(n), `${section} has no ${n}`)), lacks = (section, ...names) => names.forEach(n => assert.ok(!used[section].has(n), `${section} has ${n}`));
  has('pantry', 'built', 'builtAcross'); has('mud room', 'builtMud', 'builtMudAcross'); has('master bedroom', 'built', 'builtAcross'); has('bedroom 5 closet', 'built');
  for (const section of ['prep kitchen', 'laundry']) { has(section, 'oak'); lacks(section, 'built', 'builtMud'); }
});
