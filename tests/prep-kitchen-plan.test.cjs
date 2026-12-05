'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const layout = require('../assets/js/prep-kitchen-layout.js');
const renderer = require('../assets/js/prep-kitchen-plan.js');
test('Latest5 2D shows complete cereal yaw, full seating envelope and upper-only cleaning panel', () => {
  const plan=layout.createPlan(), svg=renderer.renderPlan(plan);
  for(const f of plan.foodContainers.filter(f=>f.kind==='cereal')) {
    const g=svg.match(new RegExp(`<g data-stored-item="${f.id}"[^>]*>([\\s\\S]*?)</g>`))[1];
    assert.ok(g.includes(`<rect x="${f.x}" y="78" width="3" height="9"`));
    assert.match(g,/rotated90, narrow side faces aisle/);
    assert.equal(f.width,9);assert.equal(f.depth,3);assert.equal(f.height,12);
  }
  assert.match(svg,/BOLMEN STEP STOOL — PROVISIONAL SIZE/);
  assert.match(svg,/<rect x="98.25" y="74.75" width="17.25" height="13.75"/);
  assert.match(svg,/data-finished-width="30" data-finished-height="96" data-rough-height="96.75"/);
  assert.match(svg,/<rect x="-5" y="32.25" width="5" height="0.75"/);
  assert.match(svg,/<rect x="-5" y="63" width="5" height="0.75"/);
  assert.match(svg,/data-upper-only="true"/);
  assert.equal((svg.match(/data-ceiling-light=/g)||[]).length,3);
  assert.equal(plan.storage.stepStool.width,13.75);
  assert.equal(plan.storage.stepStool.depth,17.25);
  assert.equal(plan.storage.stepStool.dimensionsVerified,false);
  assert.equal(plan.storage.stepStool.model,'805.949.45');
  assert.equal(plan.storage.stepStool.ratedWeightLb,220);
  assert.doesNotMatch(svg,/KYRRE|BEKVAM|SEATING ONLY/);
});
test('Both entrance faces project white side footprints without extending the clear room', () => {
  const plan = layout.createPlan(), svg = renderer.renderPlan(plan);
  for (const [face, x] of [['interior', 0], ['front', -5.75]]) {
    const group = svg.match(new RegExp(`<g data-entrance-trim="${face}">([\\s\\S]*?)</g>`))[1];
    const rectangles = [...group.matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g)].map(m => m.slice(1).map(Number));
    assert.deepEqual(rectangles, [[x,29.5,.75,3.5], [x,63,.75,3.5]]);
  }
  assert.deepEqual(plan.baseboard.runs.filter(r=>r.wall==='west').map(r=>[r.y,r.depth]), [[25.5,4],[66.5,7.5]]);
  assert.equal(plan.room.width, 189); assert.equal(plan.room.depth, 90);
});

test('Prep Kitchen standalone room retains the corrected 189 by 90 inch clear shell', () => {
  const plan = layout.validatePlan(layout.createPlan());
  assert.equal(plan.room.width, 189);
  assert.equal(plan.room.depth, 90);
  assert.equal(plan.room.height, 108);
  assert.equal(plan.walls.north.thickness, 7);
  assert.equal(plan.walls.north.compass, 'east');
  assert.equal(plan.walls.east.thickness, 7);
  assert.equal(plan.walls.east.compass, 'south');
  assert.equal(plan.walls.south.thickness, 7);
  assert.equal(plan.walls.south.type, 'exterior');
  assert.equal(plan.walls.west.thickness, 5);
  assert.equal(plan.openings.find(opening => opening.id === 'kitchen-passage').width, 30);
  const eastWindows = plan.openings.filter(opening => opening.id.startsWith('east-window')).sort((a, b) => a.start - b.start);
  assert.deepEqual(eastWindows.map(opening => [opening.start, opening.width, opening.height, opening.sill]), [[37.5, 36, 48, 49], [76.5, 36, 48, 49], [115.5, 36, 48, 49]]);
  assert.equal(eastWindows[1].start - (eastWindows[0].start + eastWindows[0].width), 3);
  assert.equal(eastWindows[2].start - (eastWindows[1].start + eastWindows[1].width), 3);
  assert.equal(eastWindows[1].start + eastWindows[1].width / 2, 94.5);
  assert.equal(plan.openings.find(opening => opening.id === 'south-window').width, 36);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'end-drawer-bank').y, 0);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'end-drawer-bank').width, 30);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'left-drawer-bank').width, 24);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'sink-base').width, 33);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'sink-base').x + 16.5, plan.room.width / 2);
  assert.equal(plan.sink.centerX, 94.5);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'dishwasher').width, 24);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'right-drawer-bank').width, 24);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'prep-base-1').width, 24);
  const run = plan.fixtures.filter(f => f.y === 0 && !['counter-run', 'sink-basin'].includes(f.id)).sort((a,b)=>a.x-b.x);
  assert.deepEqual(run.map(f=>[f.id,f.x,f.width]), [
    ['entry-drawer-bank',0,30], ['left-drawer-bank',30,24], ['dishwasher',54,24],
    ['sink-base',78,33], ['right-drawer-bank',111,24], ['prep-base-1',135,24], ['end-drawer-bank',159,30]
  ]);
  run.forEach((f,i)=>assert.equal(f.x+f.width,i===run.length-1 ? 189 : run[i+1].x));
  assert.equal(plan.ovenTower, undefined);
  assert.deepEqual(run.filter(f=>/drawer-bank|prep-base/.test(f.id)).map(f=>f.width),[30,24,24,24,30]);
  const counter = plan.fixtures.find(f=>f.id==='counter-run');
  assert.equal(counter.x,0); assert.equal(counter.x+counter.width,189);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'cleaning-alcove').width, 48);
  assert.equal(plan.storage.cleaningAlcove.clearWidth, 46.5);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'pantry-shelf').width, 141);
  assert.equal(plan.fixtures.some(f => f.id === 'robot-vacuum-bay'), false);
  const pantry = plan.fixtures.find(fixture => fixture.id === 'pantry-shelf');
  assert.equal(pantry.depth, 16);
  assert.equal(pantry.y + pantry.depth, plan.room.depth);
  assert.equal(pantry.y - 25.5, 48.5);
  assert.equal(plan.storage.pantryShelves.depth, 16);
  assert.equal(plan.aisle.counterToPantryInches, 48.5);
  assert.equal(plan.aisle.counterToUtilityInches, 44.5);
  assert.equal(plan.fixtures.find(fixture => fixture.id === 'cleaning-alcove').depth, 20);
});

test('Prep Kitchen 2D SVG stays dimensioned and rooted in the live layout', () => {
  const plan = layout.createPlan();
  const svg = renderer.renderPlan(plan);
  assert.match(svg, /15' 9&quot; clear/);
  assert.match(svg, /7' 6&quot; clear/);
  assert.match(svg, /4' 1\/2&quot; pantry aisle/);
  assert.match(svg, /3' 8 1\/2&quot; at utility storage/);
  assert.match(svg, /Open pantry 141&quot; × 16&quot; deep/);
  assert.doesNotMatch(svg, /data-fixture="(?:north|south)-filler"|data-type="(?:filler|hinged-base)"/);
  assert.match(svg, /30&quot; passage/);
  assert.match(svg, /Open pantry/);
  assert.match(svg, /E \| 7″ exterior/);
  assert.match(svg, /data-wall="east"/);
  assert.match(svg, /East windows 36&quot; × 48&quot; · 3&quot; mullions · sill 4' 1&quot;/);
  assert.match(svg, /W \| 7″ exterior/);
  assert.match(svg, /data-wall="west" data-wall-inches="7"/);
  assert.equal((svg.match(/data-outlet="/g) || []).length, 5);
  const lights=[...svg.matchAll(/<circle\b[^>]*data-ceiling-light="[^"]+"[^>]*>/g)];
  assert.equal(lights.length,3);
  for(const marker of lights) assert.match(marker[0], /stroke-dasharray=/);
  assert.match(svg, /data-fixture="prep-base-1"/);
  assert.match(svg, /<rect x="135" y="0" width="24" height="24" class="drawer-bank" data-fixture="prep-base-1"/);
  assert.match(svg, /<rect x="0" y="0" width="30" height="24" class="drawer-bank" data-fixture="entry-drawer-bank"/);
  assert.equal((svg.match(/class="fixture-name"\s*>Drawers<\/text>/g) || []).length, 5);
  assert.match(svg, /class="fixture-name"\s*>Sink<\/text>/);
  assert.doesNotMatch(svg, /class="fixture-name"\s*>Base<\/text>/);
  assert.equal((svg.match(/class="small"\s*>33&quot;<\/text>/g) || []).length, 1);
  assert.match(svg, /Standard bases 24&quot; deep × 35 1\/2&quot; high/);
  const chain = [...svg.matchAll(/<g class="dimension"><line x1="([\d.]+)" y1="106" x2="([\d.]+)" y2="106"[\s\S]*?<text[^>]*>([\d.]+)&quot;<\/text><\/g>/g)];
  assert.deepEqual(chain.map(match => match.slice(1).map(Number)), [
    [0, 30, 30], [30, 54, 24], [54, 78, 24], [78, 111, 33],
    [111, 135, 24], [135, 159, 24], [159, 189, 30]
  ]);
  assert.match(svg, /data-opening="east-window-2" data-width="36" data-height="48"/);
  assert.match(svg, /data-fixture="cleaning-alcove"/);
  assert.match(svg, /data-fixture="dreame-dock-proxy"/);
  assert.match(svg, /<rect x="169" y="74.6" width="18" height="13.4"[^>]*data-fixture="dreame-dock-proxy" data-front="negative-x"/);
  assert.equal((svg.match(/data-wall-base=/g) || []).length, 3);
  const westBases = [...svg.matchAll(/<rect x="([\d.]+)" y="88.75" width="([\d.]+)" height="0.75" class="wall-base" data-wall-base="south"/g)];
  assert.deepEqual(westBases.map(m => [+m[1], +m[2]]), []);
  assert.match(svg, /<rect x="54" y="0" width="24" height="24"[^>]*data-fixture="dishwasher"/);
  assert.equal((svg.match(/data-storage="cleaning-end-panel" data-front="74"/g) || []).length, 2);
  assert.match(svg, /one4329F unit10.5 W ×10.8 D ×43.5 H/);
  assert.match(svg, /shelf undersides32\/46\/60\/74\/88\/100/);
  assert.match(svg, /End drawers30 ×24 ×35.5/);
  assert.match(svg, /main-kitchen microwave future only, not placed/);
  assert.doesNotMatch(svg.replace(/<desc[\s\S]*?<\/desc>/g, ''), /Micro\+storage|speed-oven|dish load47|hinged storage doors|tower/i);
  assert.equal((svg.match(/data-opening="east-window-/g) || []).length, 3);
  assert.match(svg, /<rect x="159" y="0" width="30" height="24" class="drawer-bank" data-fixture="end-drawer-bank"/);
  assert.match(svg, /data-grid-inches="12"/);
  assert.doesNotMatch(svg, /undefined|NaN/);
});

test('Approved option 2 tiles exactly 189 nominal inches without fillers; sink stays centered', () => {
  const plan = layout.createPlan();
  const run = plan.fixtures.filter(item => item.y === 0 && !['counter-run', 'sink-basin'].includes(item.id)).sort((a, b) => a.x - b.x);
  assert.deepEqual(run.map(item => [item.id, item.x, item.width]), [
    ['entry-drawer-bank', 0, 30], ['left-drawer-bank', 30, 24],
    ['dishwasher', 54, 24], ['sink-base', 78, 33],
    ['right-drawer-bank', 111, 24], ['prep-base-1', 135, 24],
    ['end-drawer-bank', 159, 30]
  ]);
  let end = 0;
  for (const item of run) {
    assert.equal(item.x, end, `${item.id} must abut its neighbor`);
    assert.equal(item.depth, 24);
    assert.equal(item.height, 35.5);
    assert.ok([24, 27, 30, 33].includes(item.width));
    assert.ok(!['filler', 'hinged-base'].includes(item.type));
    end = item.x + item.width;
  }
  assert.equal(end, plan.room.width);
  const drawers = run.filter(item => ['entry-drawer-bank', 'left-drawer-bank', 'right-drawer-bank', 'prep-base-1', 'end-drawer-bank'].includes(item.id));
  assert.deepEqual(drawers.map(item => item.width), [30, 24, 24, 24, 30]);
  assert.ok(drawers.every(item => item.width <= 33));
  const dw = run.find(f => f.id === 'dishwasher'), sink = run.find(f => f.id === 'sink-base');
  assert.equal(dw.x + dw.width, sink.x, 'dishwasher directly abuts sink with no intervening cabinet');
  for (const item of plan.fixtures) {
    assert.ok(item.x >= 0 && item.x + item.width <= 189, item.id);
    assert.ok(item.y >= 0 && item.y + item.depth <= 90, item.id);
  }
  const counter = plan.fixtures.find(item => item.id === 'counter-run');
  const basin = plan.fixtures.find(item => item.id === 'sink-basin');
  assert.equal(basin.x, 80.5);
  assert.equal(basin.width, 28);
  assert.equal(basin.x + basin.width / 2, 94.5);
  assert.equal(plan.sink.x, 78);
  assert.equal(plan.sink.width, 33);
  assert.equal(plan.sink.x + plan.sink.width / 2, plan.sink.centerX);
  assert.equal(plan.appliances.sink.width, basin.width);
  assert.equal(plan.appliances.sink.depth, basin.depth);
  assert.equal(plan.appliances.sink.cabinetWidth, plan.sink.width);
  assert.equal(plan.appliances.sink.minimumCabinetWidth, 33);
  assert.equal(plan.appliances.sink.minimumCabinetVerified, false);
  assert.equal(plan.appliances.sink.proxy, true);
  const west = plan.fixtures.filter(item => item.y === 70).sort((a, b) => a.x - b.x);
  assert.deepEqual(west.map(item => [item.x, item.width, item.depth]), [
    [0, 48, 20]
  ]);
  for (const item of west) assert.equal(item.y - (counter.y + counter.depth), 44.5);
  for (const opening of plan.openings) {
    const span = ['north', 'south'].includes(opening.wall) ? 189 : 90;
    assert.ok(opening.start >= 0 && opening.start + opening.width <= span, opening.id);
  }
  const passage = plan.openings.find(item => item.id === 'kitchen-passage');
  assert.ok(passage.start >= counter.depth && passage.start + passage.width <= 70);
  assert.equal(plan.ovenTower, undefined);
  assert.equal(Object.keys(plan.appliances).some(key => /oven|micro/i.test(key)), false);
  const invalid = layout.createPlan();
  invalid.fixtures.find(item => item.id === 'pantry-shelf').width += 1;
  assert.throws(() => layout.validatePlan(invalid), /pantry-shelf extends outside/);
});

test('Prep Kitchen page and modules are linked together', () => {
  const root = path.resolve(__dirname, '..');
  const page = fs.readFileSync(path.join(root, 'prep-kitchen.html'), 'utf8');
  assert.match(page, /id="prep-kitchen-plan"/);
  assert.match(page, /id="prep-kitchen-3d"/);
  assert.match(page, /assets\/js\/prep-kitchen-layout\.js/);
  assert.match(page, /assets\/js\/prep-kitchen-plan\.js/);
  assert.match(page, /assets\/js\/prep-kitchen-geometry\.js/);
  assert.match(page, /assets\/js\/prep-kitchen-3d\.js/);
});

test('2D trim has shared east mullions, one south surround and true jamb extents', () => {
  const plan = layout.createPlan();
  const before = JSON.stringify(plan);
  const svg = renderer.renderPlan(plan);
  const groups = [...svg.matchAll(/<g data-window-trim="([^"]+)"[^>]*>([\s\S]*?)<\/g>/g)];
  assert.deepEqual(groups.map(match => match[1]), ['east-group', 'south-window']);
  const rectangles = group => [...group.matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)" class="window-casing"/g)].map(match => match.slice(1).map(Number));
  const east = rectangles(groups[0][2]), south = rectangles(groups[1][2]);
  assert.deepEqual(east, [[34, 0, 3.5, .75], [73.5, 0, 3, .75], [112.5, 0, 3, .75], [151.5, 0, 3.5, .75]]);
  assert.deepEqual(south, [[188.25, 26.5, .75, 3.5], [188.25, 66, .75, 3.5]]);
  assert.equal((east[0][0] + east.at(-1)[0] + east.at(-1)[2]) / 2, 94.5);
  const jambs = group => [...group.matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)" class="window-jamb"/g)].map(match => match.slice(1).map(Number));
  assert.deepEqual(jambs(groups[0][2]), [37.5, 73.5, 76.5, 112.5, 115.5, 151.5].map(x => [x, -3.05, x, .75]));
  assert.deepEqual(jambs(groups[1][2]), [[192.05, 30, 188.25, 30], [192.05, 66, 188.25, 66]]);
  const overlap = (a, b) => Math.min(a[0] + a[2], b[0] + b[2]) > Math.max(a[0], b[0]) &&
    Math.min(a[1] + a[3], b[1] + b[3]) > Math.max(a[1], b[1]);
  const all = [...east, ...south];
  all.forEach((rect, index) => all.slice(index + 1).forEach(other => assert.equal(overlap(rect, other), false)));
  // South trim must clear both adjacent full-height storage and the counter.
  for (const rect of south) {
    for (const fixture of plan.fixtures) assert.equal(overlap(rect, [fixture.x, fixture.y, fixture.width, fixture.depth]), false, fixture.id);
  }
  const counter = plan.fixtures.find(item => item.id === 'counter-run');
  const pantry = plan.fixtures.find(item => item.id === 'pantry-shelf');
  assert.equal(south[0][1] - counter.depth, 1);
  assert.equal(pantry.y - (south[1][1] + south[1][3]), 4.5);
  assert.equal(pantry.depth, 16);
  // East side trim projects over the base run in top view; that is intentional,
  // vertical clearance is separately measured at the raised sill in 3D.
  assert.ok(east.every(rect => overlap(rect, [counter.x, counter.y, counter.width, counter.depth])));
  assert.match(svg, /dashed = projected above fixtures/);
  assert.equal(JSON.stringify(plan), before, '2D trim must not mutate shared 3D layout data');
  const css = fs.readFileSync(path.join(__dirname, '../assets/css/prep-kitchen.css'), 'utf8');
  assert.match(css, /\.pantry,\s*#prep-kitchen-plan \.shelving\s*\{[^}]*fill: #FFFFFF;/);
});

test('2D hardwood and exact center/opposite window operations preserve nominal openings', () => {
  const plan = layout.createPlan();
  const expected = [
    ['east-window-1', 37.5, 36, 48, 'picture', 'fixed', 55.5, -2.5],
    ['east-window-2', 76.5, 36, 48, 'casement', 'crank', 94.5, -2.5],
    ['east-window-3', 115.5, 36, 48, 'picture', 'fixed', 133.5, -2.5],
    ['south-window', 30, 36, 72, 'casement', 'crank', 192.5, 48]
  ];
  assert.equal(plan.finishes.flooring.material, 'hardwood');
  const before = JSON.stringify(plan);
  const svg = renderer.renderPlan(plan);
  for (const [id, start, width, height, style, operation, labelX, labelY] of expected) {
    const opening = plan.openings.find(item => item.id === id);
    assert.deepEqual([opening.start, opening.width, opening.height, opening.windowStyle, opening.operation],
      [start, width, height, style, operation]);
    assert.equal(opening.manufacturer, 'Andersen');
    assert.equal(opening.series, '100 Series');
    assert.equal(opening.material, 'Fibrex');
    assert.equal(opening.dimensionBasis, id === 'south-window' ? 'catalog-minimum-rough-opening' : 'nominal-study-opening');
    assert.equal(opening.productVerified, false);
    const group = svg.match(new RegExp(`<g data-opening="${id}"[^>]*>[\\s\\S]*?</g>`))[0];
    assert.ok(group.includes(`data-operation="${operation}"`));
    assert.ok(group.includes(`data-window-style="${style}"`));
    assert.ok(group.includes('data-manufacturer="Andersen" data-series="100 Series"'));
    assert.ok(group.includes(`x="${labelX}" y="${labelY}" class="window-operation"`));
    assert.ok(group.includes(`>${operation === 'fixed' ? 'Fixed' : 'Crank'}</text>`));
    assert.equal((group.match(/class="window-glass"/g) || []).length, 2);
  }
  assert.match(svg, /data-flooring="hardwood"/);
  assert.match(svg, /<pattern id="prep-hardwood"[^>]*>[\s\S]*class="plank-line"/);
  const floor = svg.indexOf('data-flooring="hardwood"');
  const planks = svg.indexOf('fill="url(#prep-hardwood)"');
  const grid = svg.indexOf('fill="url(#prep-grid)"');
  const bases = svg.indexOf('data-fixture="end-drawer-bank"');
  assert.ok(floor < planks && planks < grid && grid < bases, 'grid and opaque cabinet footprints draw above hardwood');
  assert.match(svg, /Fixed = picture · Crank = operable casement/);
  assert.match(svg, /Nominal study openings/);
  assert.equal(JSON.stringify(plan), before);
  const css = fs.readFileSync(path.join(__dirname, '../assets/css/prep-kitchen.css'), 'utf8');
  assert.match(css, /\.plank-line\s*\{[^}]*stroke-width: \.12;[^}]*opacity: \.6;/);
  assert.match(css, /\.grid-line\s*\{[^}]*stroke-width: \.2;/);
});
