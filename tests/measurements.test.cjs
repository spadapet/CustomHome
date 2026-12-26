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

test('Bedroom walk-in closets are 16 inches deep with corners left open', options, async () => {
  const { measure } = await load('measure.mjs');
  const { rooms } = measure();
  for (const name of ['Guest room closet', 'Master closet', 'Bedroom 2 closet', 'Bedroom 3 closet', 'Bedroom 4 closet']) {
    const runs = rooms.find(room => room.name === name).notes.filter(note => note.kind === 'closet');
    const corners = runs.filter(run => run.corner);
    assert.ok(corners.length, `${name} has no open corner`);
    for (const run of runs) assert.equal(Math.round(run.deep * 12 * 100) / 100, 16, name);
    for (const { corner, deep } of corners) for (const arm of corner) assert.ok((arm - deep) * 12 >= 10.5, `${name} corner is too tight`);
  }
});

test('Every bedroom closet has room to hang dresses', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const room of measure().rooms.filter(({ name }) => /^(Guest room|Master|Bedroom \d) closet$/.test(name))) {
    const wide = room.notes.filter(({ kind }) => kind === 'closet').flatMap(({ sections }) => sections).filter(([, kind]) => kind === 'dresses').reduce((sum, [width]) => sum + width, 0);
    assert.ok(wide * 12 >= 18, `${room.name} has only ${wide * 12} inches`);
  }
});

test("In the kids' closets dresses hang at 68 inches, the corner rods keep the usual heights, and the baskets have only shelves above", options, async () => {
  const { measure } = await load('measure.mjs');
  for (const room of measure().rooms.filter(({ name }) => /^Bedroom \d closet$/.test(name))) {
    const runs = room.notes.filter(({ kind }) => kind === 'closet'), kinds = runs.flatMap(({ sections }) => sections.map(([, kind]) => kind));
    const heights = (kind) => runs.filter(({ sections }) => sections.some(([, k]) => k === kind)).flatMap(({ rods }) => rods.map((z) => Math.round(z * 24) / 2));
    assert.deepEqual([heights('dresses'), heights('double')], [[68], [81, 38.5]], room.name);
    assert.ok(kinds.includes('folded') && !kinds.includes('combo'), room.name);
  }
});

test('Closet doors open out of the closet', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const room of measure().rooms.filter(({ name }) => /closet/i.test(name))) {
    assert.ok(room.doors.length, `${room.name} has no door`);
    for (const door of room.doors) assert.notEqual(door.rooms[door.swing > 0 ? 1 : 0].name, room.name, `${room.name} door opens inward`);
  }
});
