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

test('Appliance names follow the layout, and only a click on a name or an appliance opens its page', options, async () => {
  const [THREE, { createHouse, defaults }, { createNames }, { PRODUCTS }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'names.js', 'products.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const build = (choices = {}) => { house.update({ ...defaults(), ...choices }, 54, 34); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true); return Object.fromEntries(house.appliances.map(a => [a.id, a])); };

  // Every chosen appliance is somewhere in the house, once.
  const other = build({ fridgePair: false }).fridge.at.clone(), items = build();
  assert.deepEqual(house.appliances.map(a => a.id).sort(), Object.keys(PRODUCTS).sort());
  assert.ok(items.fridge.at.distanceTo(other) > 1, 'the name moves with the refrigerator');

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500), on = {}, opened = [], canvas = { style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 800 }), addEventListener: (type, f) => (on[type] = f) };
  const sprite = () => { const s = new THREE.Sprite(); s.userData = { lines: 2, aspect: 4 }; return s; };
  const names = createNames({ house, canvas, sprite, camera: () => camera, open: url => opened.push(url) });
  // Looks at the front of an appliance from 5 ft away, then presses there and lets go `drag` pixels away.
  const click = (id, drag = 0) => {
    const mid = items[id].box.getCenter(new THREE.Vector3()); camera.position.copy(mid).add(new THREE.Vector3(0, 0, 5)); camera.lookAt(mid); camera.updateMatrixWorld(true);
    on.pointerdown({ clientX: 400, clientY: 400 }); on.click({ clientX: 400 + drag, clientY: 400 }); return opened.splice(0);
  };
  names.show('1', false, false);
  assert.deepEqual(click('dishwasher'), []);
  names.show('1', true, false);
  assert.deepEqual(click('dishwasher'), [PRODUCTS.dishwasher[2]]);
  assert.deepEqual(click('dishwasher', 30), []);

  // The name itself, which is above the appliance.
  names.place([]);
  const { spot } = names.group.children.find(s => s.userData.item === items.dishwasher).userData;
  assert.equal(names.find((spot.x + 1) * 400, (1 - spot.y) * 400), PRODUCTS.dishwasher[2]);
  // Nothing opens through a wall: the dishwasher from outside.
  camera.position.z = items.dishwasher.box.min.z - 8; camera.lookAt(items.dishwasher.box.getCenter(new THREE.Vector3())); camera.updateMatrixWorld(true);
  names.group.children.forEach(s => (s.visible = false));
  assert.equal(names.find(400, 400), null);
});
