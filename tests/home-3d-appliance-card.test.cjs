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

test('A click on an appliance opens its card, and a click elsewhere, another floor or a hidden appliance closes it', options, async () => {
  const [THREE, { createHouse, defaults }, { createCard }, { PRODUCTS }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'card.js', 'products.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update(defaults(), 54, 34); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true);
  const items = Object.fromEntries(house.appliances.map(a => [a.id, a]));
  // Every chosen appliance is somewhere in the house, once.
  assert.deepEqual(house.appliances.map(a => a.id).sort(), Object.keys(PRODUCTS).sort());

  const element = () => { const on = {}; return { on, style: {}, hidden: true, offsetWidth: 200, offsetHeight: 80, addEventListener: (type, f) => (on[type] = f), getBoundingClientRect: () => ({ left: 0, top: 0, right: 800, bottom: 800, width: 800, height: 800 }) }; };
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500), canvas = element(), box = element(), parts = { a: element(), b: element(), span: element(), button: element() }; box.querySelector = tag => parts[tag];
  const card = createCard({ house, canvas, card: box, camera: () => camera }), shown = () => (box.hidden ? null : [parts.b.textContent, parts.span.textContent, parts.a.href]);
  const see = (id, out) => { const mid = items[id].box.getCenter(new THREE.Vector3()); camera.position.copy(mid); camera.position.z += out; camera.lookAt(mid); camera.updateMatrixWorld(true); };
  // Presses in the middle, and lets go `drag` pixels away.
  const click = (drag = 0) => { canvas.on.pointerdown({ clientX: 400, clientY: 400 }); canvas.on.click({ clientX: 400 + drag, clientY: 400 }); return shown(); };

  see('dishwasher', 5); card.show('all', false);
  assert.equal(click(), null);
  card.show('1', true);
  assert.equal(click(30), null, 'a drag is not a click');
  assert.deepEqual(click(), PRODUCTS.dishwasher);
  camera.rotateY(0.1); camera.updateMatrixWorld(true);
  assert.deepEqual(click(30), PRODUCTS.dishwasher, 'turning the view keeps the card');
  // From behind the wall it is on.
  see('dishwasher', items.dishwasher.box.min.z - items.dishwasher.box.max.z - 8);
  assert.equal(click(), null);
  see('dishwasher', 5); click(); card.show('2', true);
  assert.equal(shown(), null);
});
