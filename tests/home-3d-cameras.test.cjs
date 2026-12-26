'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const src = path.resolve(__dirname, '..', 'home-3d', 'src');
// The model needs its own packages: npm install in home-3d/src.
const options = { skip: !fs.existsSync(path.join(src, 'node_modules', 'three')) && 'home-3d/src packages are not installed' };

test('The security cameras see a person almost anywhere on the lot, except beside the garage and at the right rear corner, whatever the garage roof and patio are', options, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [THREE, { Solid }, { createHouse, defaults }, { GRADE, LOT }, { VIEW }] = await Promise.all([load('node_modules/three/build/three.module.js'), load('solid.js'), load('house.js'), load('plan.js'), load('cameras.js')]);
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const half = angle => Math.tan((angle * Math.PI) / 360), dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
  for (const choice of [{}, { shortEave: true }, { lowPatio: true }]) {
    house.update({ ...defaults(), ...choice }, 54, 34);
    // A camera does not block its own view.
    for (const g of Object.values(house.groups)) g.remove(...g.children.filter(m => m.name.startsWith('cameras')));
    const solid = new Solid(), { d, dz } = house.plan;
    solid.build(house.groups);
    const indoors = (x, y) => (x > 0 && x < 56 && y > 0 && y < 47) || (x > 0 && x < 32.92 && y > 0 && y < 52) || (x > 16.16 - d && x < 32.01 - d && y > dz - 5 && y < 1);
    const sees = ({ lens, way }, point) => {
      const to = point.map((v, i) => v - lens[i]), far = Math.hypot(...to), flat = Math.hypot(way[0], way[1]);
      const right = [way[1] / flat, -way[0] / flat, 0], up = [(-way[2] * way[0]) / flat, (-way[2] * way[1]) / flat, flat], ahead = dot(way, to);
      if (ahead <= 0 || Math.abs(dot(right, to)) > ahead * half(VIEW.wide) || Math.abs(dot(up, to)) > ahead * half(VIEW.high)) return false;
      return solid.reach(lens, to.map(v => v / far), far) > far - 0.3;
    };
    // The owner had the camera removed that saw these.
    const given = (x, y) => x > 56 && ((y > 33 && y < 50) || (y > -19 && y < 5));
    let spots = 0;
    const hidden = [];
    for (let x = LOT.left + 1; x < LOT.right; x += 2) for (let y = LOT.back + 1; y < LOT.front; y += 2) {
      const z = solid.floor(x, y, GRADE + 1.2);
      if (indoors(x, y) || given(x, y) || !solid.free(x, y, z)) continue;
      spots++;
      if (!house.cameras.some(camera => sees(camera, [x, y, z + 4]))) hidden.push([Math.round(x), Math.round(y)]);
    }
    assert.ok(hidden.length < spots * 0.035, `${JSON.stringify(choice)}: ${hidden.length} of ${spots} spots are hidden: ${JSON.stringify(hidden)}`);
  }
});
