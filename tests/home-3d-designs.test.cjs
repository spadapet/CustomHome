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

// The page skips a name it does not know, so a typing mistake in a design would otherwise go unseen.
test('Every ready-made design is different and uses only colors and styles the panel offers', options, async () => {
  const [{ DESIGNS }, { COLORS, DORMER_COLORS }, { STYLES, DRESSING }, { defaults, ROOFINGS, HOUSE_WALLS }, ...styles] = await Promise.all(
    ['designs.js', 'colors.js', 'dormers.js', 'house.js', 'frontdoors.js', 'garage.js', 'columns.js', 'windowtrim.js', 'hardware.js', 'fireplaces.js', 'housenumber.js', 'lights.js', 'chandeliers.js', 'doorhandles.js', 'plan.js'].map(load));
  const [frontDoor, garageDoor, columnStyle, windowTrim, hardware, fireplace] = ['FRONT_DOORS', 'GARAGE_DOORS', 'COLUMNS', 'WINDOW_TRIMS', 'HARDWARE', 'FIREPLACES'].map((name, i) => {
    assert.ok(styles[i][name], name);
    return Object.entries(styles[i][name]).flatMap(([key, group]) => (Array.isArray(group) ? group.map(([id]) => id) : key));
  });
  const offered = { officeDoor: Object.values(styles[10].OFFICE_DOORS).flat().map(([id]) => id), powderWindow: Object.values(styles[10].POWDER_WINDOWS).flat().map(([id]) => id), doorHandles: Object.values(styles[9].DOOR_HANDLES).flat().map(([id]) => id), frontDoor, garageDoor, columnStyle, windowTrim, hardware, fireplace, columnSize: Object.keys(styles[2].COLUMN_SIZES), numberPlace: Object.keys(styles[6].NUMBER_PLACES), lightStyle: Object.keys(styles[7].LIGHT_STYLES), chandelier: Object.keys(styles[8].CHANDELIERS), roofing: Object.keys(ROOFINGS), siding: Object.keys(HOUSE_WALLS) };
  const start = defaults();
  const problem = (key, value) => {
    const [kind, name, list] = key.split('.');
    if (kind === 'colors') return !COLORS[name]?.some(color => color.name === value);
    if (kind === 'dormerColors') return !DORMER_COLORS[list ?? name]?.some(color => color.name === value);
    if (kind !== 'options') return typeof value !== (kind === 'rightDormer' ? 'boolean' : 'number');
    if (name === 'dormer') return list === 'walls' ? !STYLES[value] : ['gable', 'left', 'middle'].includes(list) ? value !== 'same' && !STYLES[value] : DRESSING[list] ? !Object.hasOwn(DRESSING[list][1], value) : typeof value !== 'boolean';
    return offered[name] ? !offered[name].includes(value) : typeof value !== typeof start[name];
  };
  const designs = DESIGNS.flatMap(group => group.designs);
  assert.deepEqual(designs.flatMap(({ name, settings }) => Object.entries(settings).filter(([key, value]) => problem(key, value)).map(entry => [name, ...entry])), []);
  // Blueprint is the house as drawn.
  const { settings: drawn } = designs.find(({ name }) => name === 'Blueprint');
  for (const [key, value] of Object.entries(drawn)) if (!key.startsWith('dormerColors')) assert.equal(value, key.split('.').slice(1).reduce((o, k) => o[k], start), key);
  assert.deepEqual([drawn['options.dormer.walls'], drawn['options.dormer.decor']], ['cut', 'pane']);
  for (const pick of [design => design.name.toLowerCase(), design => JSON.stringify(Object.entries(design.settings).sort())]) assert.equal(new Set(designs.map(pick)).size, designs.length);
});
