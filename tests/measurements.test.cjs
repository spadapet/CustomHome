'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const load = file => import(pathToFileURL(path.join(root, 'home-3d', 'src', file)).href);
// The model needs its own packages: npm install in home-3d/src.
const options = { skip: !fs.existsSync(path.join(root, 'home-3d', 'src', 'node_modules', 'three')) && 'home-3d/src packages are not installed' };
const lines = text => text.replace(/\r\n/g, '\n').trim();

test('The measurements page is up to date with the 3D model', options, async () => {
  const { page } = await load('measurements.mjs');
  const saved = fs.readFileSync(path.join(root, 'measurements.html'), 'utf8');
  assert.equal(lines(saved), lines(page()), 'run node build.mjs in home-3d/src');
  assert.doesNotMatch(saved, /NaN|undefined|Infinity/);
});

test('Every window and door belongs to a room, and counters sit 20 inches below the cabinets', options, async () => {
  const { measure } = await load('measure.mjs');
  const { rooms, windows, doors } = measure();
  const listed = key => new Set(rooms.flatMap(room => room[key]));
  assert.equal(listed('windows').size, windows.length);
  assert.equal(listed('doors').size, doors.length);
  const page = fs.readFileSync(path.join(root, 'measurements.html'), 'utf8');
  for (const name of ['Cooktop counter to cabinets above', 'Counter to cabinets above']) {
    assert.match(page, new RegExp(`${name}</th><td>20(?:"|&quot;)`));
  }
});
