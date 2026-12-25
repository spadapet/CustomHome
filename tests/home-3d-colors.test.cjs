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
