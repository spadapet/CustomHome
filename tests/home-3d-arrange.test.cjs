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

const element = () => { const on = {}; return { on, style: {}, hidden: true, disabled: false, addEventListener: (type, f) => (on[type] ??= []).push(f), send(type, e) { for (const f of on[type] ?? []) f(e); }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 800 }) }; };

async function setUp(change = {}, start) {
  const [THREE, { createHouse, defaults }, { createArrange, parse, format }, { Solid }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'arrange.js', 'solid.js'].map(load));
  const house = createHouse(new Proxy({ ready() {} }, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), choices = { ...defaults(), ...change };
  const draw = more => { Object.assign(choices, more); house.update(choices, 45, 38); for (const g of Object.values(house.groups)) g.updateMatrixWorld(true); };
  draw(); for (const g of ['f2', 'cap2', 'furn2', 'roofLow', 'roof', 'lids']) house.groups[g].visible = false; // the first floor, from above
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500), canvas = element(), bar = element(), controls = { enabled: true }, buttons = {}, saved = [];
  bar.querySelector = s => (buttons[s.match(/=(\w+)/)[1]] ??= element());
  const arrange = createArrange({ house, scene: new THREE.Scene(), canvas, bar, camera: () => camera, controls, redraw() {}, start, changed: text => saved.push(text) });
  const piece = id => house.furniture.find(it => it.id === id);
  // Where a piece is drawn: the middle of its corners, in feet.
  const spot = id => { const box = new THREE.Box3(), v = new THREE.Vector3(), it = piece(id); for (const s of it.spans) for (let i = s.from; i < s.to; i++) box.expandByPoint(v.fromBufferAttribute(s.mesh.geometry.attributes.position, i).add(s.mesh.position)); return box.getCenter(v); };
  const above = id => { const p = spot(id); camera.position.set(p.x, 40, p.z + 0.01); camera.lookAt(p); camera.updateMatrixWorld(true); };
  const at = p => { const v = p.clone().project(camera); return { clientX: (v.x + 1) * 400, clientY: (1 - v.y) * 400, isPrimary: true, button: 0, pointerId: 1 }; };
  return { THREE, house, draw, camera, canvas, bar, controls, buttons, saved, arrange, piece, spot, above, at, parse, format, Solid };
}
const near = (a, b, message) => assert.ok(Math.abs(a - b) < 0.05, `${message ?? 'position'}: ${a.toFixed(2)} is not ${b.toFixed(2)}`);

test('A layout is kept as short text, and broken text is ignored', options, async () => {
  const { parse, format } = await load('arrange.js'), text = 'dining room/chair1:x;guest room/bed1:-6,12,45;sofa/sofa1:3';
  assert.equal(format(parse(text)), text);
  assert.equal(format(parse('')), '');
  assert.equal(format(parse('sofa/sofa1:a,b;junk;:4;rug/rug1:99999;sofa/sofa1:2,0,0,0')), 'sofa/sofa1:2');
});

test('Every piece of furniture that can move is really drawn, once', options, async () => {
  const { house } = await setUp(), ids = house.furniture.map(it => it.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(house.furniture.filter(it => !it.spans.some(s => s.to > s.from)).map(it => it.id), []);
});

test('Furniture is dragged, turned, deleted and put back, and only while editing', options, async () => {
  const { canvas, controls, buttons, saved, arrange, piece, spot, above, at } = await setUp(), bed = 'guest room/bed1', start = spot(bed);
  const drag = (dx, dz) => { const p = spot(bed), to = p.clone(); to.x += dx; to.z += dz; canvas.send('pointerdown', at(p)); assert.equal(controls.enabled, !arrange.on); canvas.send('pointermove', at(to)); canvas.send('pointerup', at(to)); assert.equal(controls.enabled, true); };
  arrange.show('1', true); above(bed); drag(-1, 0);
  near(spot(bed).x, start.x, 'not editing'); assert.deepEqual(saved, []);

  arrange.start(); drag(-1, 0);
  assert.equal(arrange.id, bed); assert.ok(spot(bed).x < start.x - 0.8); near(spot(bed).z, start.z); assert.equal(arrange.blocked, false);
  assert.equal(saved.length, 1);
  drag(-5, 0);
  assert.equal(arrange.blocked, true, 'into the wall with the television');
  arrange.undo(); arrange.undo();
  near(spot(bed).x, start.x, 'undone'); assert.equal(saved.at(-1), ''); assert.equal(buttons.undo.disabled, true);

  arrange.pick(bed); arrange.rotate(); arrange.rotate();
  assert.equal(saved.at(-1), `${bed}:0,0,90`);
  const key = k => arrange.key({ key: k, target: {} });
  assert.equal(key('ArrowRight'), true); near(spot(bed).x, start.x + 1 / 12, 'an inch');
  key('Delete'); assert.equal(piece(bed).gone, true); assert.equal(saved.at(-1), `${bed}:x`); assert.equal(arrange.id, null);
  arrange.reset(); assert.equal(piece(bed).gone, false); near(spot(bed).x, start.x); assert.equal(saved.at(-1), '');
  arrange.undo(); assert.equal(piece(bed).gone, true);
  arrange.stop(); assert.equal(key('Delete'), false);
});

test('The bench, ball locker, firewood rack and garbage cans outside can be moved', options, async () => {
  const { canvas, saved, arrange, spot, above, at } = await setUp(); arrange.show('1', true); arrange.start();
  for (const [id, dx, dz] of [['shoe bench/box1', -2, -3], ['ball locker/locker1', 2, -3], ['firewood/rack1', -2, 0], ['cans/can1', 2, 0], ['cans/can3', 2, 0]]) {
    const start = spot(id); arrange.pick(id); assert.equal(arrange.blocked, false, `${id} where it stands`);
    above(id); const p = spot(id), to = p.clone(); to.x += dx; to.z += dz; canvas.send('pointerdown', at(p)); assert.equal(arrange.id, id); canvas.send('pointermove', at(to)); canvas.send('pointerup', at(to));
    for (const [k, d] of [['x', dx], ['z', dz]]) assert.ok(Math.abs(spot(id)[k] - start[k] - d) < 0.4, `${id} ${k}: ${(spot(id)[k] - start[k]).toFixed(2)}`);
    near(spot(id).y, start.y, `${id} height`); assert.ok(saved.at(-1).includes(id));
  }
  arrange.pick('firewood/rack1'); arrange.load('firewood/rack1:12'); assert.equal(arrange.blocked, true, 'into the fence');
});

test('What is kept in the garage can be moved, the bikes together, without leaving its floor', options, async () => {
  const { canvas, saved, arrange, spot, above, at, house } = await setUp(); arrange.show('1', true); arrange.start();
  for (const g of Object.values(house.groups)) for (const m of g.children) if (/^(canned lights|garage lights)/.test(m.name)) m.visible = false;
  for (const [id, dx, dz] of [['garage/workbench1', 1, 1], ['garage/mower1', 0, 1], ['garage/snowblower1', -1, 2], ['garage/shopvac1', 0.5, 1], ['garage/bikes1', 0, 2], ['vehicles/car1', 0, -1], ['vehicles/truck1', 0.5, -1], ['bike shelves/topshelf1', -1, 0], ['garage/pegboard1', 1, 0], ['garage/yardtools1', 0, 1], ['garage/leafblower1', 0, -2], ['bike shelves/shelves1', -1, 0]]) {
    const start = spot(id); arrange.pick(id); assert.equal(arrange.id, id); assert.equal(arrange.blocked, false, `${id} where it stands`);
    const p = start.clone(); above(id); canvas.send('pointerdown', at(p)); if (arrange.id !== id) { canvas.send('pointerup', at(p)); arrange.pick(id); for (const [key, n] of [[dx < 0 ? 'ArrowLeft' : 'ArrowRight', Math.abs(dx)], [dz < 0 ? 'ArrowUp' : 'ArrowDown', Math.abs(dz)]]) for (let i = 0; i < n * 12; i++) arrange.key({ key, target: {} }); } // something else hangs over its middle, or it is open there
    else { const to = p.clone(); to.x += dx; to.z += dz; canvas.send('pointermove', at(to)); canvas.send('pointerup', at(to)); }
    for (const [k, d] of [['x', dx], ['z', dz]]) assert.ok(Math.abs(spot(id)[k] - start[k] - d) < 0.4, `${id} ${k}: ${(spot(id)[k] - start[k]).toFixed(2)}`);
    near(spot(id).y, start.y, `${id} height`); assert.ok(saved.at(-1).includes(id)); arrange.reset();
  }
});

test('Moved furniture stays moved when the house is drawn again, and follows its room', options, async () => {
  const { draw, arrange, piece, spot } = await setUp(), chair = 'dining room/chair1', bed = 'guest room/bed1', from = spot(chair), home = spot(bed);
  arrange.load(`${chair}:12;${bed}:-6;dining room/chair2:x`);
  near(spot(chair).x, from.x + 1); near(spot(bed).x, home.x - 0.5);
  draw({ deck: true }); near(spot(bed).x, home.x - 0.5, 'after another option'); assert.equal(piece('dining room/chair2').gone, true);
  draw({ deck: false, dining: true }); const long = spot(chair); assert.ok(Math.abs(long.z - from.z) > 0.1, 'the room grew'); arrange.load(''); near(long.x, spot(chair).x + 1, 'in a room of another size'); near(long.z, spot(chair).z);
});

test('Someone walking around bumps into furniture where it now is', options, async () => {
  const { house, arrange, spot, Solid } = await setUp(), bed = 'guest room/bed1', p = spot(bed), solid = new Solid(), free = (x, y) => { solid.build(house.groups); return solid.free(x, y, 0); };
  const x = p.x + 28, y = p.z + 26; assert.equal(free(x, y), false); assert.equal(free(x - 4.2, y), true);
  arrange.load(`${bed}:x`); assert.equal(free(x, y), true, 'deleted');
  arrange.load(`${bed}:-24`); assert.equal(free(x - 4.2, y), false, 'moved');
});

test('Every piece in the layout the page opens with is in that house, and Reset goes back to it', options, async () => {
  const { OPENING, opening } = await load('designs.js'), { defaults } = await load('house.js');
  const { arrange, buttons, piece, parse, format, saved } = await setUp(opening(defaults()), OPENING.layout), all = [...parse(OPENING.layout)];
  assert.equal(format(parse(OPENING.layout)), OPENING.layout);
  const sofa = (await setUp({ ...opening(defaults()), seating: 'rear' })).piece; // the layout also keeps the L-shaped sofa's place, for whoever goes back to it
  assert.deepEqual(all.map(([id]) => id).filter(id => !piece(id) && !sofa(id)), []);
  arrange.load(OPENING.layout); arrange.start(); assert.equal(buttons.reset.disabled, true);
  arrange.load(''); assert.equal(buttons.reset.disabled, false);
  arrange.reset(); assert.equal(saved.at(-1), OPENING.layout); assert.equal(piece('loft/swivel2').gone, true); assert.equal(buttons.reset.disabled, true);
});

test('The whole-house generator is off until chosen, stands where Birmingham allows and keeps its clear space', options, async () => {
  const [{ THREE, house, draw, piece }, { GENERATOR }, { GRADE, LOT }, { CX, CY }] = await Promise.all([setUp(), load('generator.js'), load('plan.js'), load('builder.js')]), id = 'generator/unit1';
  assert.equal(piece(id), undefined); draw({ generator: true }); assert.ok(piece(id));
  const { long, deep, clear, back, y } = GENERATOR, left = back - deep, near = y + long / 2, rear = y - long / 2, v = new THREE.Vector3(), box = (a, c, b, d, high) => new THREE.Box3(new THREE.Vector3(a - CX, GRADE + 0.35, c - CY), new THREE.Vector3(b - CX, GRADE + high, d - CY));
  assert.ok(LOT.right - back >= 3, 'at least 3 ft from the lot line');
  const space = box(left - clear, rear - clear, back, near + clear, 7), city = box(left - 5, rear - 5, back + 5, near + 5, 40);
  const middle = new THREE.Box3(); for (const s of piece(id).spans) for (let i = s.from; i < s.to; i++) middle.expandByPoint(v.fromBufferAttribute(s.mesh.geometry.attributes.position, i).applyMatrix4(s.mesh.matrixWorld)); assert.ok(space.containsPoint(middle.getCenter(v).clone().setY(GRADE + 1)), 'the unit is in the space that is checked');
  for (const g of Object.values(house.groups)) for (const q of g.children) {
    if (/^generator:/.test(q.name) || !q.geometry) continue;
    const limit = /^(fence|street|lot line|neighbor)/.test(q.name) ? space : city, at = q.geometry.attributes.position; // the city counts from the house; people need the clear space whatever is in it
    for (let i = 0; i < at.count; i++) assert.ok(!limit.containsPoint(v.fromBufferAttribute(at, i).applyMatrix4(q.matrixWorld)), `${q.name} is too close, at ${v.toArray().map((n) => n.toFixed(1))}`);
  }
});
