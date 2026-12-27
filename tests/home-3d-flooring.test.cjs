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

test('The flooring areas add up to the rooms, without the stairs, and follow the options', options, async () => {
  const { measure } = await load('measure.mjs');
  const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, not about ${b}`);
  const { rooms, flooring } = measure(), sum = test => rooms.filter(test).reduce((n, r) => n + r.area, 0);
  const bath = r => /bath|toilet/i.test(r.name), tiled = r => /^(Mud|Laundry|Mechanical)/.test(r.name);
  // Rooms end at their doors, so the doorways are extra. Each stair opening is 10.7 by 9.3 ft.
  near(flooring.bath, sum(bath), 5, 'bathroom tile');
  near(flooring.tile, sum(tiled), 6, 'other tile');
  near(flooring.hardwood, sum(r => r.floor && r.name !== 'Garage' && !bath(r) && !tiled(r)) - 2 * 10.66 * 9.33, 45, 'hardwood');
  near(flooring.vinyl, sum(r => !r.floor && !bath(r) && !r.name.startsWith('Storage')) - 10.66 * 4.5 - 6.7 * 4.8, 15, 'vinyl');

  const wide = measure({ squareCorners: !measure().P.squareCorners }).flooring;
  assert.ok(wide.hardwood > flooring.hardwood && Math.abs(wide.bath - flooring.bath) < 0.01);
});
