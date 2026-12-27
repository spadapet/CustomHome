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

test('The house number is drawn once at every place offered, and only digits are kept', options, async () => {
  const [{ NUMBER_PLACES, digitsOnly, houseNumber, columnNumber }, { buildPlan }, { defaults }] = await Promise.all(['housenumber.js', 'plan.js', 'house.js'].map(load));
  const draw = (numberPlace, number) => {
    const plates = [], digits = [];
    const B = { section: (name, inputs, body) => body(), box: (group, mat, ...at) => { if (mat === 'matteBlack') plates.push(at); }, prism: (group, mat, points) => digits.push(...points) };
    const o = { ...defaults(), numberPlace, houseNumber: number };
    houseNumber(B, buildPlan(o), o);
    if (numberPlace === 'column') columnNumber(B, number, 20.785, 55.8, 0.4, 1.5);
    return { plates, digits };
  };
  for (const place of Object.keys(NUMBER_PLACES)) for (const number of ['7', '1234567890'.slice(0, 5), '67890']) {
    const { plates: [plate], digits } = draw(place, number);
    if (place === 'none') { assert.equal(digits.length, 0); continue; }
    assert.ok(digits.length && digits.every(([x, z]) => x > plate[0] && x < plate[1] && z > plate[4] && z < plate[5]), `${place}: ${number} fits its plate`);
    if (place === 'column') assert.ok(plate[4] > 3.37 && plate[5] < 5.4, 'clear of the light and the tallest base');
  }
  assert.equal(draw('door', '').plates.length, 0);
  assert.equal(digitsOnly(' 12b-3 '), '123');
  assert.equal(digitsOnly('12345678'), '12345');
});
