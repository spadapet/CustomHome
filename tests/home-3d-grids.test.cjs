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

test('The window grid option adds bars to the windows upstairs and downstairs and to the patio and balcony doors, but not to the basement', options, async () => {
  const [THREE, { createHouse, defaults }, { BARS }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'plan.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  // Points of the window frames and glass doors, by section.
  const size = grids => {
    house.update({ ...defaults(), deck: true, grids }, 45, 38);
    return ['walls 0', 'walls 1', 'walls 2', 'doors 1', 'doors 2'].map(name => house.groups[`f${name.at(-1)}`].children.filter(m => m.name === `${name}: frame`).reduce((sum, m) => sum + m.geometry.attributes.position.count, 0));
  };
  assert.equal(defaults().grids, true); // as drawn
  const plain = size(false), grids = size(true);
  assert.ok(plain[0] > 0); assert.equal(grids[0], plain[0], 'basement'); for (const i of [1, 2, 3, 4]) assert.ok(grids[i] > plain[i], ['first floor', 'second floor', 'patio door', 'balcony door'][i - 1]);
  assert.deepEqual(size(false), plain);
  // Only the grid's bars reach this depth in the front walls' windows.
  const front = [51.66, 32.83].map(f => f - 26 + BARS[1][2]), bars = chosen => {
    house.update({ ...defaults(), ...chosen }, 45, 38);
    return [1, 2].map(n => house.groups[`f${n}`].children.filter(m => m.name === `walls ${n}: frame`).reduce((sum, { geometry: { attributes: { position: p } } }) => sum + Array.from({ length: p.count }, (_, i) => p.getZ(i)).filter(z => front.some(y => Math.abs(z - y) < 0.001)).length, 0));
  };
  for (const shortFront of [false, true]) { assert.ok(bars({ shortFront }).every(n => n > 0), 'bars in front, as drawn'); assert.deepEqual(bars({ shortFront, grids: false }), [0, 0], 'none in front without grids'); }
});

test('The loft and mechanical room can go without their front windows, and the loft keeps its door to the deck', options, async () => {
  const [{ buildPlan }, { defaults }] = await Promise.all(['plan.js', 'house.js'].map(load));
  const plan = chosen => buildPlan({ ...defaults(), ...chosen }), wall = ({ ext2 }) => ext2.filter(({ side, f, skin }) => side === 'W' && f === 32.83 && !skin).map(({ ops }) => ops.map(({ kind }) => kind));
  assert.deepEqual(wall(plan({})), [['window'], ['window']]); assert.deepEqual(wall(plan({ plainFront: true })), [[], []]); assert.deepEqual(wall(plan({ plainFront: true, deck: true })), [['glassDoor'], []]);
  assert.equal(plan({}).windows[1] - plan({ plainFront: true }).windows[1], 2, 'only these two');
});

test('Without dormers the front is brick with the same windows, and the roof covers where the gables were', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const look = noDormers => {
    house.update({ ...defaults(), noDormers }, 54, 38);
    const { windows, ext2 } = house.plan, meshes = Object.values(house.groups).flatMap(g => g.children);
    const shingles = meshes.filter(m => /^roof: shingle/.test(m.name)).flatMap(m => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => p.getZ(i) + 26); });
    return { windows, front: ext2.filter(({ side, skin }) => side === 'W' && skin).length, dressed: meshes.filter(m => /^dormer/.test(m.name) && m.geometry.attributes.position.count).length, eave: Math.max(...shingles) };
  };
  const drawn = look(false), plain = look(true);
  assert.equal(drawn.front, 3); assert.ok(drawn.dressed > 0);
  assert.equal(plain.front, 0); assert.equal(plain.dressed, 0); assert.deepEqual(plain.windows, drawn.windows);
  assert.ok(plain.eave > 51.66, 'the roof reaches past the front wall');
  assert.deepEqual(look(false), drawn);
});

test('A garage side dormer that passes the ridge behind it ends there in an upright wall with a small square window', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  house.update(defaults(), 53, 38); const ridge = (10.5 - house.plan.push + 33.83) / 2;
  const box = (name, near) => { const b = new THREE.Box3(); for (const m of house.groups.roof.children.filter(m => m.name === name)) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i) + 26 - ridge) < near) b.expandByPoint(new THREE.Vector3().fromBufferAttribute(p, i)); } return b; };
  for (const [angle, height] of [[53, 38], [60, 38], [53, 30]]) {
    house.update({ ...defaults() }, 53, height, angle);
    const wall = box('roof: gable', 0.01), glass = box('roof: glass', 0.1).getSize(new THREE.Vector3());
    assert.ok(!wall.isEmpty() && wall.max.y - wall.min.y > 1, `a wall at ${angle} degrees`); assert.ok(glass.x > 0.4 && Math.abs(glass.x - glass.y) < 0.001, 'a square window');
  }
  house.update({ ...defaults() }, 53, 38, 45); assert.ok(box('roof: gable', 0.01).isEmpty()); assert.ok(box('roof: glass', 0.1).isEmpty(), 'nothing to close at 45 degrees');
});

test('The other roofs for the garage side dormer meet the ridge behind it as named, and only the one just past it keeps an upright back', options, async () => {
  const [THREE, { createHouse, defaults }, { RIGHT_ROOFS }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js', 'roofs.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), look = (rightRoof, angle = 53) => {
    house.update({ ...defaults(), rightRoof }, 53, 38, angle); const points = (name) => house.groups.roof.children.filter(m => m.name === name).flatMap(({ geometry: { attributes: { position: p } } }) => Array.from({ length: p.count }, (_, i) => [p.getX(i) + 28, p.getZ(i) + 26, p.getY(i)]));
    const top = (name, test) => Math.max(...points(name).filter(test).map(([, , z]) => z)), rear = 10.5 - house.plan.push;
    return { gable: top('roof: shingle', ([x]) => Math.abs(x - 44.46) < 0.01), ridge: top('roof: shingle', ([x]) => Math.abs(x - 56.5) < 0.01), glass: points('roof: glass').some(([x, y]) => x > 40 && y < 24), end: Math.min(...points('roof: shingle').filter(([x, , z]) => Math.abs(x - 44.46) < 0.01 && z > top('roof: shingle', ([x]) => Math.abs(x - 44.46) < 0.01) - 0.01).map(([, y]) => y)), rear: top('roof: brick', ([x, y]) => Math.abs(x - 44.46) < 0.01 && y < rear + 1) };
  };
  const drawn = look('upright'), near = (a, b) => Math.abs(a - b) < 0.03; assert.ok(drawn.glass && drawn.gable > drawn.ridge + 1.5);
  for (const [id] of RIGHT_ROOFS.slice(1)) {
    const r = look(id); assert.equal(r.glass, id === 'past', `${id}: a window in the back`);
    assert.ok(near(r.gable, id === 'level' ? drawn.ridge : drawn.gable) && near(r.ridge, id === 'raised' ? drawn.gable : drawn.ridge), `${id}: ${r.gable} over ${r.ridge}`);
    assert.equal(r.rear > r.gable - 1, id === 'through', `${id}: a gable in the rear`);
  }
  assert.ok(near(drawn.end - look('past').end, 2), 'it ends 2 ft further back');
  for (const id of ['past', 'raised', 'level']) assert.deepEqual(look(id, 40), look('upright', 40), `${id} changes nothing when the gable is lower`);
});

test('The master bath window is frosted up to its top row of panes, as drawn or taller', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const [bathWindow, high, rows] of [[false, 4.25, 3], [true, 6.3, 4]]) {
    house.update({ ...defaults(), bathWindow }, 45, 38);
    const spans = (name, near) => house.groups.f2.children.filter(m => m.name === name).flatMap(m => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => i).filter(i => near(p.getX(i) + 28, p.getZ(i) + 26)).map(i => p.getY(i)); });
    const zs = spans('walls 2: frosted', (x, y) => y < 1 && x > 20 && x < 23.2);
    assert.ok(Math.abs(Math.max(...zs) - Math.min(...zs) - (high - 2 * 0.17) * (rows - 1) / rows) < 0.01, 'all but the top row');
  }
});

test('Every bath and closet window is frosted and no other room\'s, and one option makes them all clear', options, async () => {
  const [{ buildPlan }, { defaults }] = await Promise.all(['plan.js', 'house.js'].map(load)), look = more => { const { ext0, ext1, ext2 } = buildPlan({ ...defaults(), ...more }); return [ext0, ext1, ext2].map(walls => walls.flatMap(({ side, ops, low = [] }) => [...ops, ...low].filter(o => o.frosted).map(o => `${side} ${o.a.toFixed(1)}`)).sort()); };
  for (const powderWindow of ['tallMost', 'tallRibs', 'wideAll']) assert.deepEqual(look({ frosting: false, powderWindow }), [[], [], []]);
  assert.deepEqual(look({}), [['N 34.0'], ['N 33.1', 'N 34.0'], ['E 20.1', 'E 24.9', 'E 30.5', 'E 50.7', 'N 33.7', 'S 34.7', 'W 15.1']]);
});

test('The lowered stair window has its grid in the first floor\'s wall too', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const bars = more => { house.update({ ...defaults(), stairWindow: true, ...more }, 45, 38); let n = 0; for (const m of house.groups.f1.children.filter(m => m.name.startsWith('walls 1'))) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getZ(i) + 26, z = p.getY(i); n += p.getX(i) + 28 < 1 && z > 7.6 && z < 10 && [25.02, 28.02].some(c => Math.abs(y - c) < 0.1); } } return n; };
  assert.ok(bars({ grids: true }) > bars({ grids: false }));
});

test('Every window in the brick gets the outside trim, on the front too, and those in the gables only without dormers', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const more of [{}, { noDormers: true }, { siding: 'lap' }]) for (const windowTrim of ['surround', 'none']) {
    house.update({ ...defaults(), ...more, windowTrim }, 45, 38); let front = 0;
    for (const [n, list, base] of [[1, house.plan.ext1, 0], [2, house.plan.ext2, 10.27]]) {
      const points = house.groups[`f${n}`].children.filter(m => m.name.startsWith(`window trim ${n}`)).flatMap(m => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => [p.getX(i) + 28, p.getZ(i) + 26, p.getY(i) - base]); });
      for (const { side, f, skin, ops } of list) for (const o of ops) if (['window', 'picture'].includes(o.kind)) {
        const near = points.some(([x, y, z]) => { const [u, v] = 'EW'.includes(side) ? [x, y] : [y, x]; return u > o.a - 0.4 && u < o.b + 0.4 && Math.abs(v - f) < 0.7 && z > 7.9 && z < 8.7; });
        if (o.h === 8) assert.equal(near, windowTrim !== 'none' && !skin, `${side} ${o.a} on floor ${n}, ${windowTrim}`); front += side === 'W' && near;
      }
    }
    assert.equal(front, windowTrim === 'none' ? 0 : more.noDormers ? 8 : 5);
  }
});

test('Stone all around goes back to the window frame, so no brick shows inside it', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const windowTrim of ['surround', 'quoin']) {
    house.update({ ...defaults(), windowTrim }, 45, 38);
    const points = house.groups.f1.children.filter(m => m.name === 'window trim 1: lintel').flatMap(m => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => [p.getX(i) + 28, p.getZ(i) + 26, p.getY(i)]); });
    const { f, ops } = house.plan.ext1.find(w => w.side === 'E' && w.ops.some(o => o.a === 44.33)), o = ops.find(e => e.a === 44.33), deep = points.filter(([, y]) => Math.abs(y - f) < 0.021);
    for (const [name, near] of [['left', ([x, , z]) => x > o.a + 0.01 && x < o.a + 0.03 && z > o.h - 1], ['right', ([x, , z]) => x < o.b - 0.01 && x > o.b - 0.03 && z > o.h - 1], ['top', ([x, , z]) => x > o.a - 0.01 && x < o.b + 0.01 && z < o.h && z > o.h - 0.03]]) assert.ok(deep.some(near), `${windowTrim}, ${name}`);
  }
});

test('The closet window above the front door is frosted up to its top row of panes, or clear', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  const frost = more => { house.update({ ...defaults(), ...more }, 45, 38); const found = []; for (const m of house.groups.f2.children.filter(m => m.name === 'walls 2: frosted')) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) + 26 > 51) found.push([p.getX(i) + 28, p.getY(i) - 10.27]); } return found; };
  assert.equal(frost({ frosting: false }).length, 0); const on = frost({}), [xs, zs] = [0, 1].map(k => on.map(v => v[k])), low = 1.7 + 0.17;
  assert.ok(Math.min(...xs) > 15.1 && Math.max(...xs) < 18.06); assert.ok(Math.abs(Math.min(...zs) - low) < 0.01 && Math.abs(Math.max(...zs) - (low + (8 - 0.17 - low) * 3 / 4)) < 0.01, `${Math.min(...zs)} to ${Math.max(...zs)}`);
});

test('The powder room window is frosted from the bottom up, as far as each choice says', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) }));
  for (const [powderWindow, sill, top] of [['tall', 1.67, 1 / 2], ['tallMost', 1.67, 3 / 4], ['tallRibs', 1.67, 1 / 2], ['tallAll', 1.67, 1], ['wide', 3.6, 2 / 3], ['small', 3.6, 2 / 3], ['smallAll', 3.6, 1], ['smallClear', 3.6, 0]]) {
    house.update({ ...defaults(), powderWindow }, 45, 38);
    const zs = house.groups.f1.children.filter((m) => m.name === 'walls 1: frosted').flatMap((m) => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => p.getY(i)); }).filter((z) => z > 0); // the basement bath's is below
    assert.equal(zs.length > 0, top > 0, powderWindow); if (!top) continue;
    const low = sill + 0.17, [min, max] = [Math.min(...zs), Math.max(...zs)]; assert.ok(Math.abs(min - low) < 0.01 && Math.abs(max - (low + (8 - 0.17 - low) * top)) < 0.01, `${powderWindow}: ${min} to ${max}`);
  }
});

test('The trim around each dormer window ends at that window, also at the higher one in the laundry', options, async () => {
  const [THREE, { createHouse, defaults }] = await Promise.all(['node_modules/three/build/three.module.js', 'house.js'].map(load));
  const house = createHouse(new Proxy({}, { get: (t, k) => (t[k] ??= new THREE.MeshBasicMaterial()) })), base = defaults();
  house.update({ ...base, dormer: { ...base.dormer, walls: 'slabs', window: 'craftsman', band: 'none', corners: 'none', shutters: 'none', boxes: false } }, 54, 34);
  const trim = house.groups.f2.children.filter(m => m.name === 'dormer walls: dormerTrim');
  // Lowest point of the trim, measured from the second floor.
  const bottom = (x1, x2, y1, y2) => Math.min(...trim.flatMap(m => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => [p.getX(i) + 28, p.getZ(i) + 26, p.getY(i)]).filter(([x, y]) => x > x1 && x < x2 && y > y1 && y < y2).map(([, , z]) => z - 10.27); }));
  for (const [box, sill] of [[[1, 14, 52, 55], 1.7], [[19, 33, 52, 55], 1.7], [[38, 51, 33, 36], 3.6]]) assert.ok(Math.abs(bottom(...box) - (sill - 0.5)) < 0.02, `${bottom(...box)} below a sill at ${sill}`);
  // The windows' dark casing is there only without trim: no dark piece is in front of the wall beside the laundry's window.
  const casing = (window) => { house.update({ ...base, dormer: { ...base.dormer, window } }, 54, 34); return house.groups.f2.children.filter(m => m.name === 'walls 2: frame').some(m => { const p = m.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => [p.getX(i) + 28, p.getZ(i) + 26]).some(([x, y]) => y > 33.28 && y < 34 && Math.abs(x - 44.46) > 3.1 && Math.abs(x - 44.46) < 3.5); }); };
  assert.ok(casing('plain')); for (const window of ['surround', 'keystone', 'box']) assert.ok(!casing(window), window);
});

test('The garage side door can stand midway between the two windows beside it, except with the long mud room', options, async () => {
  const [{ buildPlan }, { defaults }] = await Promise.all(['plan.js', 'house.js'].map(load)), look = more => { const wall = buildPlan({ ...defaults(), ...more }).ext1.find(w => w.ops.some(o => o.kind === 'slabDoor')), door = wall.ops.find(o => o.kind === 'slabDoor'), high = wall.ops.filter(o => o.s === 6).sort((p, q) => p.a - q.a); return { door, high }; };
  const { door, high: [rear, next] } = look({ sideDoor: true }); assert.ok(Math.abs(door.a - rear.b - (next.a - door.b)) < 0.001 && Math.abs(door.b - door.a - 3) < 0.001);
  assert.equal(look({}).door.a, 18.5); assert.equal(look({ sideDoor: true, longMud: true }).door.a, 18.5);
});
