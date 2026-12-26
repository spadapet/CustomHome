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
  for (const name of ['Guest room closet', 'Master closet', 'Bedroom 2 closet', 'Bedroom 3 closet', 'Bedroom 4 closet', 'Bedroom 5 closet']) {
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
    const heights = (kind) => runs.filter(({ sections }) => sections.some(([, k]) => k === kind)).flatMap(({ rods }) => rods.map((z) => Math.round(z * 24) / 2)).filter((z, i, all) => all.indexOf(z) === i);
    assert.deepEqual([heights('dresses'), heights('double')], [[68], [81, 38.5]], room.name);
    assert.ok(kinds.includes('folded') && !kinds.includes('combo'), room.name);
  }
});

test('Each basement window has a well deep enough to climb out, or is above the ground', options, async () => {
  const [{ measure }, { WELLS }, { FLOOR0, GRADE, CEIL }] = await Promise.all([load('measure.mjs'), load('wells.js'), load('plan.js')]);
  const all = measure().windows.filter(({ floor }) => floor === 0), windows = all.filter(({ s }) => FLOOR0 + s < GRADE + 0.1);
  assert.equal(windows.length, WELLS.length);
  assert.ok(all.length > windows.length && all.every(({ s, h }) => h > s && h <= CEIL));
  for (const { a, b, s } of windows) {
    const well = WELLS.find((w) => w.sill === s && w.a < a && w.b > b);
    assert.ok(well, `no well around the window at ${a}`);
    if (well.ladder) assert.ok(well.out - 0.35 >= 3 && s * 12 <= 44, 'too tight for a way out');
  }
  assert.ok(measure().rooms.some(({ name, windows: list }) => name === 'Bedroom 5' && list.some((w) => WELLS.some((k) => k.ladder && k.sill === w.s))));
});

test('The air conditioners have room to breathe and stay clear of the way out of the basement', options, async () => {
  const [{ UNITS, AC_END }, { BED_WELL }, { garden }, { measure }] = await Promise.all(['airconditioners.js', 'wells.js', 'garden.js', 'measure.mjs'].map(load));
  assert.ok(UNITS.wall >= 1 && UNITS.apart >= 2 && UNITS.at[0] - BED_WELL.b >= 1);
  assert.ok(garden(measure().P).beds.every((wide) => wide > 3));
  assert.ok(54.6 - garden(measure().P).beds[1] - AC_END >= 1 - 1e-6);
});

test('Closet doors open out of the closet', options, async () => {
  const { measure } = await load('measure.mjs');
  for (const room of measure().rooms.filter(({ name }) => /closet/i.test(name))) {
    assert.ok(room.doors.length, `${room.name} has no door`);
    for (const door of room.doors) assert.notEqual(door.rooms[door.swing > 0 ? 1 : 0].name, room.name, `${room.name} door opens inward`);
  }
});
