'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluate, browser } = require('../.github/skills/home-3d-model/scripts/page.cjs');

// Opens the built page in a real browser. An error anywhere in it fails the test.
test('The page opens on the outside, closed and in daylight, fills in the rest, and leaves out only what can\'t be seen', { skip: !browser() && 'no Edge or Chrome' }, () => {
  const got = evaluate(`
    window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16);
    const nap = (ms) => new Promise((go) => setTimeout(go, ms)), meshes = () => Object.values(H.house.groups).flatMap((g) => g.children).filter((m) => m.isMesh), furn = ['furn', 'furn2'].flatMap((k) => H.house.groups[k].children);
    const { view, level, lightTest, options: { doors, windowsOpen } } = H.state, parts = meshes().length, missing = () => meshes().filter((m) => !m.visible && !m.name.startsWith('christmas')).map((m) => m.name), hanging = missing(); document.getElementById('ceilingLights').click(); const waiting = missing();
    // Draws each view as the page does, and again with everything, and counts the numbers in the picture that differ.
    const gl = H.renderer.getContext(), draw = H.renderer.render.bind(H.renderer), views = []; let next = null;
    const read = () => { const a = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4); gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    H.renderer.render = (s, c) => { draw(s, c); if (!next || s !== H.scene) return; const go = next, hidden = furn.filter((m) => !m.visible), a = read(); next = null; for (const m of hidden) m.visible = true; draw(s, c); const b = read(); for (const m of hidden) m.visible = false; views.push([hidden.length, a.reduce((n, v, i) => n + (Math.abs(v - b[i]) > 2), 0)]); go(); };
    for (const [x, y, z] of [[62, 92, 20], [25, -14, 6]]) { H.camera.position.set(x - 28, z, y - 26); H.controls.target.set(0, 4, 0); H.controls.update(); const shown = new Promise((go) => (next = go)); H.redraw(); await shown; }
    H.renderer.render = draw; for (const l of ['1', 'all']) { H.setLevel(l); await nap(50); }
    for (const id of ['doors', 'windowsOpen']) document.getElementById(id).click(); await nap(100);
    done({ view, level, lightTest, doors, windowsOpen, parts, hanging, waiting, views });`, { gpu: true, size: [700, 450], budget: 60000, before: "localStorage.setItem('home3d-2', JSON.stringify({ view: 'rear', level: '2', lightTest: true, 'options.doors': true, 'options.windowsOpen': true }));" });
  const { parts, hanging, waiting, views, ...opening } = got;
  assert.deepEqual(opening, { view: '3d', level: 'all', lightTest: false, doors: false, windowsOpen: false });
  assert.ok(parts > 500, `${parts} parts`); assert.deepEqual(waiting, [], 'parts that never appeared');
  assert.ok(hanging.length > 10 && hanging.every((name) => /light|globes/.test(name)), `hidden until asked for: ${hanging}`);
  for (const [i, [hidden, changed]] of views.entries()) assert.ok(hidden > 20 && changed < 12, `view ${i}: ${hidden} parts left out, ${changed} differences`);
});

test('The 1 ft grid shows on the grass, the driveway, the pavers and the porch, and goes away again', { skip: !browser() && 'no Edge or Chrome' }, () => {
  const got = evaluate(`
    window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16);
    const gl = H.renderer.getContext(), draw = H.renderer.render.bind(H.renderer), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, grid = document.getElementById('grid'); let next = null;
    H.renderer.render = (s, c) => { draw(s, c); if (!next || s !== H.scene) return; const a = new Uint8Array(w * h * 4), go = next; next = null; gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); go(a); };
    const shot = () => { const shown = new Promise((go) => (next = go)); H.redraw(); return shown; }, changed = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) n += Math.abs(a[i + 1] - b[i + 1]) > 12; return n / (w * h); }, out = {};
    for (const [name, x, y, z] of [['grass', 15, 80, -2], ['driveway', 44, 70, -1.92], ['pavers', 22, 62, -1.93], ['porch', 22.5, 54.8, H.house.plan.porch]]) {
      H.camera.position.set(x - 28, z + 1.6, y - 26 + 0.01); H.controls.target.set(x - 28, z, y - 26); H.controls.update();
      const before = await shot(); grid.click(); const on = await shot(); grid.click(); out[name] = [changed(before, on), changed(before, await shot())];
    }
    done(out);`, { gpu: true, size: [700, 450], budget: 60000 });
  for (const [name, [on, off]] of Object.entries(got)) { assert.ok(on > 0.01 && on < 0.3, `${name}: ${on} of the picture changed`); assert.ok(off < 0.001, `${name}: ${off} still differs`); }
});
