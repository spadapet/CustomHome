'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const src = path.resolve(__dirname, '..', 'home-3d', 'src');

test('Panel choices survive a refresh, and a section resets on its own', async t => {
  const { createSettings } = await import(pathToFileURL(path.join(src, 'settings.js')).href);
  const stored = new Map();
  globalThis.localStorage = { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
  t.after(() => delete globalThis.localStorage);
  const visit = () => {
    const state = { options: { deck: false, door: 'arched' }, roofAngle: 54 };
    const settings = createSettings(state, { roof: ['roofAngle'], options: ['options.deck', 'options.door'] },
      { pack: (_, value) => value, unpack: (_, value) => (value === 'gone' ? undefined : value) });
    settings.load();
    return { state, settings };
  };

  const first = visit();
  first.state.roofAngle = 45; first.state.options.deck = true;
  first.settings.save();
  assert.deepEqual(JSON.parse([...stored.values()][0]), { roofAngle: 45, 'options.deck': true });

  const second = visit();
  assert.deepEqual(second.state, { options: { deck: true, door: 'arched' }, roofAngle: 45 });
  assert.deepEqual(second.settings.write(second.settings.sections.roof), ['roofAngle']);
  assert.deepEqual(second.state, { options: { deck: true, door: 'arched' }, roofAngle: 54 });

  const [key] = stored.keys();
  stored.set(key, JSON.stringify({ 'options.door': 'gone', 'options.deck': true, unknown: 1 }));
  assert.deepEqual(visit().state.options, { deck: true, door: 'arched' });
  stored.set(key, '{broken');
  assert.equal(visit().state.roofAngle, 54);
  globalThis.localStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.doesNotThrow(() => visit().settings.save());
});

test('A shared link shows the same house on another computer', async t => {
  const { createSettings } = await import(pathToFileURL(path.join(src, 'settings.js')).href);
  globalThis.localStorage = { getItem: () => JSON.stringify({ 'options.deck': true }), setItem() {} };
  t.after(() => delete globalThis.localStorage);
  const names = ['Tan', 'Red & white'];
  const page = () => {
    const state = { options: { deck: false, doors: true, door: 'arched' }, roofAngle: 54, brick: 0 };
    const settings = createSettings(state, { all: ['options.deck', 'options.doors', 'options.door', 'roofAngle', 'brick'] },
      { pack: (key, value) => (key === 'brick' ? names[value] : value), unpack: (key, value, start) => (key === 'brick' ? [names.indexOf(value)].find(i => i >= 0) : typeof value === typeof start ? value : undefined) });
    return { state, settings };
  };
  const from = page(), changed = { options: { deck: false, doors: false, door: 'half round' }, roofAngle: 45.5, brick: 1 };
  Object.assign(from.state, structuredClone(changed));
  const open = hash => { const to = page(); to.settings.load(to.settings.shared(hash)); return to.state; };
  assert.deepEqual(open(from.settings.link()), changed);
  // An unchanged house still has a link of its own, which wins over the choices saved on that computer.
  assert.deepEqual(open(page().settings.link()), page().state);
  assert.deepEqual(open('#shared=&roofAngle=steep&options.doors=maybe&__proto__=1&brick=Gone').options, page().state.options);
  assert.equal(page().settings.shared(''), null);
  assert.equal(page().settings.shared('#roofAngle=45'), null);
});

test('The page opens with a house of its own, and a design, an older link or older saved choices still start from the house as drawn', async t => {
  const { createSettings } = await import(pathToFileURL(path.join(src, 'settings.js')).href);
  const stored = new Map();
  globalThis.localStorage = { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
  t.after(() => delete globalThis.localStorage);
  const visit = hash => {
    const state = { deck: false, angle: 45, trim: undefined, level: 'all' };
    const settings = createSettings(state, { view: ['level'], house: ['deck', 'angle', 'trim'] }, { pack: (_, value) => value, unpack: (_, value) => value }, { angle: 54, trim: 'Cream' });
    settings.load(hash && settings.shared(hash)); return { state, settings };
  };
  const drawn = { deck: false, angle: 45, trim: undefined, level: 'all' }, opening = { ...drawn, angle: 54, trim: 'Cream' };
  assert.deepEqual(visit().state, opening);

  const first = visit(); first.settings.write(first.settings.sections.house, {}); first.settings.save();
  assert.deepEqual(first.state, drawn);
  assert.deepEqual(visit().state, drawn, 'a color as drawn is lost in a refresh');
  assert.deepEqual(visit(first.settings.link()).state, drawn, 'a color as drawn is lost in a link');
  first.settings.write(first.settings.sections.house, first.settings.opening);
  assert.deepEqual(first.state, opening);
  assert.deepEqual(visit(first.settings.link()).state, opening);

  assert.deepEqual(visit('#shared=&deck=true').state, { ...drawn, deck: true });
  assert.deepEqual(visit('#shared=2&deck=true').state, { ...opening, deck: true });

  stored.clear(); stored.set('home3d', JSON.stringify({ deck: true }));
  assert.deepEqual(visit().state, { ...drawn, deck: true });
  stored.set('home3d', JSON.stringify({ level: '2' }));
  assert.deepEqual(visit().state, { ...opening, level: '2' });
});

test('What the page always opens with is not saved, shared or taken from older choices', async t => {
  const { createSettings } = await import(pathToFileURL(path.join(src, 'settings.js')).href);
  const stored = new Map([['home3d-2', JSON.stringify({ level: '2', deck: true })]]);
  globalThis.localStorage = { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
  t.after(() => delete globalThis.localStorage);
  const visit = hash => {
    const state = { deck: false, level: 'all' }, settings = createSettings(state, { view: ['level'], house: ['deck'] }, { pack: (_, value) => value, unpack: (_, value) => value, brief: path => path === 'level' });
    settings.load(hash && settings.shared(hash)); return { state, settings };
  };
  const first = visit(); assert.deepEqual(first.state, { deck: true, level: 'all' });
  first.state.level = '1'; first.settings.save(); assert.deepEqual(JSON.parse(stored.get('home3d-2')), { deck: true });
  assert.deepEqual(visit(first.settings.link() + '&level=1').state, { deck: true, level: 'all' });
  assert.deepEqual(first.settings.write(['level']), ['level'], 'Reset leaves it alone');
});

// The model needs its own packages: npm install in home-3d/src.
const needsModel = { skip: !fs.existsSync(path.join(src, 'node_modules', 'three')) && 'home-3d/src packages are not installed' };
test('Every choice for the house is in one place in the panel', needsModel, async () => {
  const load = file => import(pathToFileURL(path.join(src, file)).href);
  const [{ PANEL, placeOf, rowsOf }, { defaults }, { COLORS }] = await Promise.all(['panel.js', 'house.js', 'colors.js'].map(load));
  const elsewhere = ['dormer', 'rightRoof', 'doors', 'windowsOpen', 'appliances', 'christmas']; // in the markup of Roof, View and Lighting
  const choices = [...Object.keys(defaults()).filter(id => !elsewhere.includes(id)).map(id => `options.${id}`), ...Object.keys(COLORS).map(id => `colors.${id}`), 'floorWidth'];
  assert.deepEqual(Object.keys(PANEL).flatMap(rowsOf).map(placeOf).sort(), choices.sort());
  const markup = fs.readFileSync(path.join(src, 'template.html'), 'utf8');
  for (const section of Object.keys(PANEL)) for (const kind of ['rows', 'reset']) assert.equal(markup.split(`data-${kind}="${section}"`).length, 2, `${kind} of ${section}`);
});
