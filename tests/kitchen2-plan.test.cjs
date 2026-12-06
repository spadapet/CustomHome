'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const layout = require('../assets/js/kitchen-study-layout.js');
const renderer = require('../assets/js/kitchen2-plan.js');

test('Standalone 2D and 3D passages move three inches inward without mutating the source layout', () =>
{
  const plan = renderer.create2DPlan(), before = JSON.stringify(plan);
  const baseline = renderer.createPlan();
  const svg = renderer.renderPlan(plan);
  const wall = baseline.wallRects.find(wall => wall.id === 'Kitchen east');
  const labels = [...svg.matchAll(/<text x="([^"]+)" y="[^"]+" class="adjacent" >([^<]+)<\/text>/g)];
  assert.deepEqual(labels.map(match => match[2]), ['Prep kitchen', 'Mudroom']);
  labels.forEach((match, index) =>
  {
    const opening = wall.openings[index];
    const oldCenter = (plan.faces.south - wall.z - opening.start - opening.width / 2) * 12;
    assert.ok(Math.abs(Number(match[1]) - oldCenter - (index === 0 ? -3 : 3)) < .001);
    const passage = plan.passages.passages[index], original = baseline.passages.passages[index];
    assert.ok(Math.abs((passage.startZ - original.startZ) * 12 - (index === 0 ? 3 : -3)) < .001);
    assert.ok(Math.abs((passage.endZ - passage.startZ) * 12 - 30) < .001);
  });
  const solids = [...svg.matchAll(/<rect x="([^"]+)" y="[^"]+" width="([^"]+)" height="[^"]+" class="wall" data-wall="Kitchen east"/g)].map(match => match.slice(1).map(Number));
  assert.equal(solids.length, 3);
  for (let index = 0; index < 2; index++)
  {
    const [left, right] = [solids[index + 1], solids[index]];
    const gapStart = left[0] + left[1], gapEnd = right[0];
    assert.ok(Math.abs(gapEnd - gapStart - 31.5) < .001, '30-inch opening plus two 3/4-inch liners');
    assert.ok(Math.abs((gapStart + gapEnd) / 2 - Number(labels[index][1])) < .001);
  }
  const middleSpan = (plan.passages.passages[1].startZ - plan.passages.passages[0].endZ) * 12;
  assert.match(svg, new RegExp(layout.length(middleSpan / 12).replace(/"/g, '&quot;')));
  assert.equal(JSON.stringify(plan), before);
  assert.deepEqual(renderer.createPlan().passages, baseline.passages);
});

test('Served 2D aisle is 60 inches at actual counter edges without changing the 3D plan', () =>
{
  const baseline = renderer.createPlan(), before = JSON.stringify(baseline), plan = renderer.create2DPlan();
  assert.ok(Math.abs((plan.cookingCounter.x - plan.island.x - plan.island.w) * 12 - 60) < .000001);
  for (const key of ['island', 'islandDrawers', 'islandPanels', 'islandWaterfalls', 'stools'])
  {
    const oldItems = Array.isArray(baseline[key]) ? baseline[key] : [baseline[key]];
    const newItems = Array.isArray(plan[key]) ? plan[key] : [plan[key]];
    newItems.forEach((item, index) =>
    {
      assert.ok(Math.abs((item.x - oldItems[index].x) * 12 + 2.4) < .000001);
      assert.deepEqual({ ...item, x: oldItems[index].x }, oldItems[index]);
    });
  }
  for (const key of ['columns', 'sinkCounter', 'floors'])
    assert.deepEqual(plan[key], baseline[key], key);
  assert.equal(JSON.stringify(renderer.createPlan()), before, '3D source remains unchanged after 2D creation');
  const svg = renderer.renderPlan(plan);
  const edge = name => svg.match(new RegExp(`<rect x="[^"]+" y="([^"]+)" width="[^"]+" height="([^"]+)"[^>]*data-counter="${name}"`)).slice(1).map(Number);
  const cooking = edge('cooking'), island = edge('island');
  assert.ok(Math.abs(cooking[0] - island[0] - island[1] - 60) < .001, 'SVG units are inches');
  assert.match(svg, /5' 0&quot; \(60&quot;\)/);
});

test('2D cooking side drawers are 30 inches with centered 36-inch cooktop and no fillers', () =>
{
  const original = renderer.createPlan(), plan = renderer.create2DPlan();
  const banks = plan.fronts.filter(front => /^cooking-\d$/.test(front.id));
  assert.deepEqual(banks.map(front => front.nominal), [30, 36, 30]);
  assert.deepEqual(banks.map(front => front.d * 12), [30, 36, 30]);
  assert.ok(Math.abs(banks[1].z + banks[1].d / 2 - plan.cookingCenter) < .000001);
  const segments = plan.fronts.filter(front => front.id.startsWith('cooking-')).sort((a, b) => a.z - b.z);
  assert.equal(segments.length, 3);
  assert.equal(segments.reduce((sum, front) => sum + front.d * 12, 0), 96);
  assert.ok(!plan.fronts.some(front => front.kind === 'filler'));
  assert.ok(Math.abs(segments[0].z - plan.cookingCounter.z) < .000001);
  assert.ok(Math.abs(plan.cookingCounter.z + plan.cookingCounter.d - segments.at(-1).z - segments.at(-1).d) < .000001);
  assert.equal(plan.cookingCounter.d * 12, 96);
  assert.equal(original.cookingCounter.d * 12, 108);
  assert.ok(Math.abs((plan.cookingCounter.z - original.cookingCounter.z) * 12 - 6) < .000001);
  assert.ok(Math.abs(plan.cookingCounter.z + plan.cookingCounter.d / 2 - plan.cookingCenter) < .000001);
  plan.cookingUppers.forEach((upper, index) =>
  {
    const base = banks[index * 2];
    assert.equal(upper.nominal, 30);
    assert.equal(upper.d, base.d);
    assert.equal(upper.z, base.z);
    assert.equal(upper.w, 1, 'Wall cabinet depth stays 12 inches');
  });

  test('standalone 3D consumes the same revised kitchen plan as the served 2D drawing', () =>
  {
    const source = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'kitchen2-3d.js'), 'utf8');
    assert.match(source, /Kitchen2Plan\.create2DPlan\(\)/);
    assert.doesNotMatch(source, /Kitchen2Plan\.createPlan\(\)/);
  });
  assert.match(renderer.renderPlan(plan), /30&quot; wall cabinet \+ 36&quot; hood \+ 30&quot; wall cabinet/);
  segments.forEach((front, index) =>
  {
    if (index) assert.ok(Math.abs(segments[index - 1].z + segments[index - 1].d - front.z) < .000001);
  });
  assert.deepEqual(original.fronts.filter(front => front.id.startsWith('cooking-')).map(front => front.nominal), [36, 36, 36]);
  assert.ok(Math.abs((plan.cookingCounter.x - plan.island.x - plan.island.w) * 12 - 60) < .000001);
});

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
  assert.equal(container.innerHTML, context.Kitchen2Plan.renderPlan(context.Kitchen2Plan.create2DPlan()));
  assert.ok(Math.abs((context.Kitchen2Plan.createPlan().cookingCounter.x - context.Kitchen2Plan.createPlan().island.x - context.Kitchen2Plan.createPlan().island.w) * 12 - 57.6) < .001);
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

test('Steam stays fixed with restored lower speed and three island drawer bases', () =>
{
  const plan = renderer.createPlan(), tower = plan.columns.find(column => column.id === 'steam');
  assert.equal(tower.w * 12, 30);
  assert.deepEqual(tower.applianceStack.map(a=>[a.type,a.brand,a.model,a.bottomInches,a.topInches,a.faceWidthInches,a.mountingVerified]), [
    ['speed','Thermador','MC30WP',10.5,30.125,29.75,false],
    ['steam','Thermador','PODS301B',30.375,56.1875,29.75,false]
  ]);
  const svg = renderer.renderPlan(plan);
  const group = svg.match(/<g data-appliance-stack="steam-speed">([\s\S]*?)<\/g>/);
  assert.ok(group);
  assert.match(group[1], /PODS301B/);
  assert.match(group[1], /installation unverified/);
  assert.ok(plan.islandDrawers.every(f=>!f.appliance && !f.kind && f.frontZones.join(',')==='6,12,12'));
});
