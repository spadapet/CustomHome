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
