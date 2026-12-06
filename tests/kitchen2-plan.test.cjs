'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const layout = require('../assets/js/kitchen-study-layout.js');
const renderer = require('../assets/js/kitchen2-plan.js');

test('Kitchen2 inch projection follows the study cabinet and appliance footprints', () =>
{
  const plan = renderer.createPlan();
  const svg = renderer.renderPlan(plan);
  for (const fixture of [...plan.fronts, ...plan.columns])
  {
    const match = svg.match(new RegExp(`<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"[^>]*data-fixture="${fixture.id}"`));
    assert.ok(match, fixture.id);
    const expected = [(plan.faces.south - fixture.z - fixture.d) * 12, (fixture.x - plan.room.x) * 12, fixture.d * 12, fixture.w * 12];
    match.slice(1).map(Number).forEach((value, index) => assert.ok(Math.abs(value - expected[index]) < .001, `${fixture.id} coordinate ${index}`));
  }
  assert.equal((svg.match(/data-fixture="seat"/g) || []).length, plan.island.seats);
  assert.match(svg, /class="plank-line"/);
  assert.match(svg, /class="measure"/);
  assert.match(svg, /class="fixture-name"/);
  assert.match(svg, /data-grid-inches="12"/);
});

test('Island drawer bases and separate panels fit the unchanged top without moving seats', () =>
{
  const baseline = layout.createPlan(), plan = renderer.createPlan();
  assert.deepEqual(plan.island, baseline.island);
  assert.deepEqual(plan.islandDrawers.map(f => [f.nominal, f.w * 12, f.h * 12, f.frontZones]), [
    [30, 24, 34.5, [6, 12, 12]], [30, 24, 34.5, [6, 12, 12]], [30, 24, 34.5, [6, 12, 12]]
  ]);
  const first = plan.islandDrawers[0], last = plan.islandDrawers.at(-1);
  assert.ok(Math.abs((first.z - .75 / 12 - plan.island.z) * 12 - 2.25) < .001);
  assert.ok(Math.abs((plan.island.z + plan.island.d - last.z - last.d - .75 / 12) * 12 - 2.25) < .001);
  assert.ok(Math.abs((plan.cookingCounter.x - first.x - first.w) * 12 - 59.1) < .001);
  const svg = renderer.renderPlan(plan);
  assert.equal((svg.match(/data-fixture="island-drawers-/g) || []).length, 3);
  assert.match(svg, /Island top 96&quot; × 42&quot;/);
});

test('Shorter bank preserves standard appliance widths, fixed passages and the source layout', () =>
{
  const baseline = layout.createPlan(), plan = renderer.createPlan();
  assert.ok(Math.abs((plan.faces.east - plan.faces.bankLeft) * 12 - 105) < .001);
  assert.deepEqual(plan.columns.map(f => f.w * 12), [36, 30, 36]);
  assert.equal(plan.bankPanels.length, 4);
  plan.bankPanels.forEach(panel => assert.equal(panel.w * 12, .75));
  assert.equal(plan.bankFiller, null);
  const endPanel = plan.bankPanels.at(-1);
  assert.ok(Math.abs(endPanel.x + endPanel.w - plan.faces.east) < .001);
  const wall = plan.wallRects.find(f => f.id === 'Kitchen south');
  assert.ok(Math.abs(wall.w * 12 - 105) < .001);
  assert.equal(wall.thickness, 7);
  assert.equal(plan.floors.at(-1).x, wall.x);
  assert.equal(plan.floors.at(-1).w, wall.w);
  assert.deepEqual(plan.passages, baseline.passages);
  assert.deepEqual(plan.fronts.filter(f => f.id !== 'end-base'), baseline.fronts.filter(f => f.id !== 'end-base'));
  assert.equal(layout.createPlan().faces.bankLeft, baseline.faces.bankLeft);
  const svg = renderer.renderPlan(plan);
  assert.doesNotMatch(svg, /bank-overrun|kitchen2-conflict|this trial does not fit/);
});

test('Kitchen2 loads the shared Prep Kitchen styling and renders without the old Kitchen renderer', () =>
{
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'kitchen.html'), 'utf8');
  assert.ok(!fs.existsSync(path.join(root, 'kitchen2.html')), 'former Kitchen2 URL is removed');
  assert.match(html, /assets\/css\/prep-kitchen\.css/);
  assert.doesNotMatch(html, /kitchen-study-plan\.js|kitchen-study\.css|mud-room\.css/);
  assert.doesNotMatch(html, /kitchen2-view/);
  assert.doesNotMatch(fs.readFileSync(path.join(root,'assets/js/kitchen2-3d.js'),'utf8'), /kitchen2-view|view\.value|view\.addEventListener/);
  const container = { innerHTML: '' };
  const context = vm.createContext({ document: { getElementById(id)
  {
    assert.equal(id, 'prep-kitchen-plan');
    return container;
  } } });
  for (const match of html.matchAll(/<script defer src="([^"]+)"/g))
    if (!match[1].includes('kitchen2-3d.js'))
      vm.runInContext(fs.readFileSync(path.join(root, ...match[1].split('?')[0].split('/')), 'utf8'), context);
  assert.equal(typeof context.Kitchen2Plan.createPlan, 'function');
  assert.match(container.innerHTML, /<title id="kitchen2-title">Kitchen 2D plan<\/title>/);
  assert.match(container.innerHTML, /data-fixture="cooktop"/);
});

test('Kitchen2 omits only the exposed sink-run return without changing the window wall or cabinetry', () =>
{
  const baseline = layout.createPlan(), plan = renderer.createPlan();
  assert.ok(baseline.wallRects.some(wall => wall.id === 'Kitchen west corner'));
  assert.ok(!plan.wallRects.some(wall => wall.id === 'Kitchen west corner'));
  assert.equal(plan.wallRects.length, baseline.wallRects.length - 1);
  assert.deepEqual(plan.wallRects.find(wall => wall.id === 'Kitchen north'), baseline.wallRects.find(wall => wall.id === 'Kitchen north'));
  assert.deepEqual(plan.fronts.filter(f => f.id !== 'end-base'), baseline.fronts.filter(f => f.id !== 'end-base'));
  assert.deepEqual(plan.sinkCounter, baseline.sinkCounter);
  const svg = renderer.renderPlan(plan);
  assert.doesNotMatch(svg, /data-wall="Kitchen west corner"/);
  assert.match(svg, /data-wall="Kitchen north"/);
  assert.match(svg, /data-fixture="end-base"/);
});

test('36-inch hood and adjacent stock uppers align to the retained 108-inch cooking run', () =>
{
  const plan = renderer.createPlan(), baseline = layout.createPlan();
  const ordered = [plan.cookingUppers[0], plan.hood, plan.cookingUppers[1]];
  assert.deepEqual(ordered.map(item => item.d * 12), [36, 36, 36]);
  assert.deepEqual(plan.cookingUppers.map(item => item.w * 12), [12, 12]);
  assert.ok(Math.abs(plan.hood.z + plan.hood.d / 2 - plan.cooktop.z) < .001);
  assert.ok(Math.abs(ordered[0].z - plan.cookingCounter.z) < .001);
  ordered.slice(1).forEach((item, index) => assert.ok(Math.abs(ordered[index].z + ordered[index].d - item.z) < .001));
  assert.ok(Math.abs(ordered.at(-1).z + ordered.at(-1).d - plan.cookingCounter.z - plan.cookingCounter.d) < .001);
  assert.deepEqual(plan.fronts.filter(f => f.id !== 'end-base'), baseline.fronts.filter(f => f.id !== 'end-base'));
  assert.deepEqual(plan.passages, baseline.passages);
  const svg = renderer.renderPlan(plan);
  assert.equal((svg.match(/data-overhead=/g) || []).length, 3);
  assert.match(svg, /stroke-dasharray="1.4 1"/);
  assert.match(svg, /Hood 36&quot;/);
  assert.match(svg, /Liner, ductwork and cabinet contact remain unverified/);
});

test('Speed oven stacks above the retained low steam provision without widening the tower', () =>
{
  const plan = renderer.createPlan(), tower = plan.columns.find(column => column.id === 'steam');
  assert.equal(tower.w * 12, 30);
  assert.deepEqual(tower.applianceStack.map(a=>[a.type,a.brand,a.model,a.bottomInches,a.topInches,a.faceWidthInches,a.mountingVerified]), [
    ['steam','Thermador','PODS301B',12,37.8125,29.75,false],
    ['speed','Thermador','MC30WS',40,59.625,29.75,false]
  ]);
  const svg = renderer.renderPlan(plan);
  const group = svg.match(/<g data-appliance-stack="steam-speed">([\s\S]*?)<\/g>/);
  assert.ok(group);
  assert.match(group[1], /Thermador PODS301B/);
  assert.match(group[1], />Speed<\/text>/);
  assert.match(group[1], />Steam<\/text>/);
  assert.match(group[1], /30&quot; stack/);
  assert.match(group[1], /hot-container reach unverified/);
});
