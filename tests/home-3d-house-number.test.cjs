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
    const B = { section: (name, inputs, body) => body(), box: (group, mat, ...at) => { if (mat === 'matteBlack') plates.push(at); }, prism: (group, mat, points) => digits.push(...points), write() {}, last: () => ({ count: 0 }) };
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

test('No outside light reaches the number under it, or the trim beside the patio door', options, async () => {
  const { LIGHT_STYLES, lantern } = await load('lights.js');
  for (const style of Object.keys(LIGHT_STYLES)) for (const [out, k, wide] of [[1, 1, 1], [-1, 0.65, 0.8]]) {
    const at = [], B = {
      box: (group, mat, x1, x2, y1, y2, z1, z2) => at.push([x1, z1], [x2, z2]), beam: (group, mat, p, q) => at.push([p[0], p[2]], [q[0], q[2]]),
      place: (group, mat, geo, x, y, z) => { geo.computeBoundingBox(); const { min, max } = geo.boundingBox; at.push([x + min.x, z + min.y], [x + max.x, z + max.y]); }, light() {},
    };
    lantern(B, 'f1', style, 20, 40, 6, out, k);
    const [xs, zs] = [0, 1].map((i) => at.map((p) => p[i]));
    assert.ok(Math.min(...zs) >= 5.4 && Math.max(...zs) <= 7.65, `${style} height`);
    assert.ok(Math.min(...xs) > 20 - wide / 2 && Math.max(...xs) < 20 + wide / 2, `${style} width`);
  }
});
