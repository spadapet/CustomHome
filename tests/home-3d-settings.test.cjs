'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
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
