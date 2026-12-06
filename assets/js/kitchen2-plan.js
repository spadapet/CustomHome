(function (root)
{
  'use strict';
  const layout = typeof module !== 'undefined' && module.exports ? require('./kitchen-study-layout.js') : root.KitchenStudyLayout;
  const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const number = value => Math.round(value * 1000) / 1000;

  function createPlan()
  {
    const plan = layout.createPlan();
    plan.bank = {
      ...plan.bank, manufacturer: 'Andersen', series: '100 Series', frameMaterial: 'Fibrex',
      units: plan.bank.units.map(unit => ({ ...unit }))
    };
    const endBase = plan.fronts.find(front => front.id === 'end-base');
    Object.assign(endBase, { label: 'Drawers', kind: 'drawers', frontZones: [6, 12, 12] });
    plan.flooring = { plankWidth: 7.5 / 12, plankLength: 6, color: '#bf986d', finish: 'warm natural oak' };
    plan.sinkSconceLift = 6 / 12;
    plan.windowStool = {
      x: plan.bank.x - plan.bank.width / 2, z: plan.faces.north - .18,
      w: plan.bank.width, d: .195,
      bottom: plan.bank.sill - 5 / 12, height: 5 / 12, projection: 0,
      finishFace: plan.faces.north + .015
    };
    plan.wallRects = plan.wallRects.filter(wall => wall.id !== 'Kitchen west corner');
    const reduction = 3 / 12;
    plan.faces.bankLeft += reduction;
    const rearWall = plan.wallRects.find(wall => wall.id === 'Kitchen south');
    rearWall.x += reduction;
    rearWall.w -= reduction;
    plan.wallRects.find(wall => wall.id === 'Kids refrigeration return').x += reduction;
    const rearFloor = plan.floors.at(-1);
    rearFloor.x += reduction;
    rearFloor.w -= reduction;
    const panel = .75 / 12;
    let cursor = plan.faces.bankLeft;
    plan.bankPanels = [];
    for (const column of plan.columns)
    {
      plan.bankPanels.push({ x: cursor, z: column.z, w: panel, d: column.d });
      column.x = cursor + panel;
      column.w = column.applianceWidth / 12;
      cursor = column.x + column.w;
    }
    plan.bankPanels.push({ x: cursor, z: plan.columns[0].z, w: panel, d: plan.columns[0].d });
    plan.bankFiller = null;
    plan.columns.find(column => column.id === 'steam').applianceStack = [
      { type: 'steam', brand: 'Thermador', model: 'PODS301B', series: 'Professional', position: 'upper', bottomInches: 30.375, topInches: 56.1875, faceWidthInches: 29.75,
        bodyWidthInches: 28.4375, bodyHeightInches: 24.0625, bodyDepthInches: 22.4375, overallDepthInches: 23.4375, depthWithHandleInches: 26.0625,
        handleProjectionInches: 2.625, openDoorProjectionInches: 19.375,
        standardCutoutInches: { width: 28.5, heightMin: 24.5, heightMax: 25.4375, depth: 23.5 },
        flushCutoutInches: { width: 30, height: 25.9375, depth: 24.5 },
        dimensionSource: 'https://media3.bsh-group.com/Documents/22877988_PODS301B-30-INCH-STEAM-AND-CONVECTION-SINGLE-BUILT-IN-OVEN-Specifications.pdf',
        installationSource: 'https://media3.bsh-group.com/Documents/8001252110_A.pdf', retrieved: '2026-12-06', mountingVerified: false },
      { type: 'speed', brand: 'Thermador', model: 'MC30WP', series: 'Professional', position: 'lower', bottomInches: 10.5, topInches: 30.125, faceWidthInches: 29.75,
        bodyWidthInches: 27.8125, bodyHeightInches: 19, bodyDepthInches: 21.375, overallDepthInches: 22.375, depthWithHandleInches: 24.5,
        standardCutoutInches: { width: 28.5, height: 19.25, depth: 22 }, flushCutoutInches: { width: 30, height: 20.125, depth: 23.5 },
        dimensionSource: 'https://media3.bsh-group.com/Documents/9001260298_H.pdf', retrieved: '2026-12-06', mountingVerified: false }
    ].sort((a, b) => a.bottomInches - b.bottomInches);

    const ovenTower = plan.columns.find(column => column.id === 'steam');
    plan.towerDrawers = [{
      id: 'tower-storage-low',
      x: ovenTower.x, z: ovenTower.z, w: ovenTower.w, d: ovenTower.d, face: ovenTower.face,
      bottom: 4.5 / 12, height: 6 / 12, nominalWidth: 30,
      boxWidth: 27.5 / 12, boxDepth: 21 / 12, boxHeight: 4.5 / 12
    }];
    const island = plan.island;
    const baseX = island.x + island.w - 1.5 / 12 - 2;
    const baseStart = island.z + 3 / 12;
    plan.islandDrawers = Array.from({ length: 3 }, (_, index) => ({
      id: `island-drawers-${index + 1}`, x: baseX, z: baseStart + index * 2.5,
      w: 2, d: 2.5, h: 34.5 / 12, nominal: 30, frontZones: [6, 12, 12]
    }));
    ovenTower.label = 'Steam / speed';
    plan.islandPanels = [
      { x: baseX, z: baseStart - panel, w: 2, d: panel },
      { x: baseX, z: baseStart + 7.5, w: 2, d: panel },
      { x: baseX - panel, z: baseStart - panel, w: panel, d: 7.5 + 2 * panel }
    ];
    plan.cookingUppers = [-4.5, 1.5].map((offset, index) => ({
      id: `cooking-upper-${index + 1}`, x: plan.faces.east - 1, z: plan.cookingCenter + offset,
      w: 1, d: 3, nominal: 36, bottom: 55 / 12, tiers: [36, 15]
    }));
    plan.cooktop.glassThickness = .025;
    plan.hood = {
      x: plan.faces.east - 2, z: plan.cookingCenter - 1.5, w: 2, d: 3, nominal: 36,
      bottom: plan.cookingCounter.h + plan.cooktop.glassThickness + 30 / 12,
      top: plan.room.height, bandHeight: 3 / 12, topDepth: 12 / 12, clearanceInches: 30
    };
    plan.stools = Array.from({ length: 4 }, (_, seat) => ({
      x: 26.53, z: plan.cookingCenter - 3 + seat * 2 - .75, w: 1.5, d: 1.5
    }));
    plan.sinkBowl = { x: plan.bank.x - 1.36, z: plan.bank.z + 1.2 + plan.sinkShift + .1725 - 1.475 / 2, w: 2.72, d: 1.475 };
    plan.sinkBowl.d = plan.sinkCounter.z + plan.sinkCounter.d - plan.sinkBowl.z;
    plan.cooktop.width = 35.875 / 12;
    plan.cooktop.depth = 21.25 / 12;
    plan.cooktop.model = 'Miele KM7745FL';
    plan.islandWaterfalls=[island.z,island.z+island.d-1.5/12].map(z=>({
      x:island.x,z,w:island.w,d:1.5/12,bottom:0,height:34.5/12
    }));
    return plan;
  }

  function create2DPlan()
  {
    const plan = createPlan();
    const shift = plan.cookingCounter.x - plan.island.x - plan.island.w - 5;
    for (const item of [plan.island, ...plan.islandDrawers, ...plan.islandPanels, ...plan.islandWaterfalls, ...plan.stools])
      item.x += shift;
    for (const front of plan.fronts.filter(front => front.id === 'cooking-0' || front.id === 'cooking-2'))
    {
      front.d = 30 / 12;
      front.nominal = 30;
      if (front.id === 'cooking-0') front.z += 6 / 12;
    }
    plan.cookingCounter.z += 6 / 12;
    plan.cookingCounter.d -= 12 / 12;
    plan.cookingUppers.forEach((upper, index) =>
    {
      const base = plan.fronts.find(front => front.id === `cooking-${index * 2}`);
      upper.z = base.z;
      upper.d = base.d;
      upper.nominal = base.nominal;
    });
    // Screen right runs toward decreasing world Z.
    const offsets = [3 / 12, -3 / 12];
    plan.passages = {
      ...plan.passages,
      passages: plan.passages.passages.map((passage, index) => ({
        ...passage, startZ: passage.startZ + offsets[index], endZ: passage.endZ + offsets[index]
      }))
    };
    plan.wallRects = plan.wallRects.map(wall => wall.id === 'Kitchen east' ? {
      ...wall, openings: wall.openings.map((opening, index) => ({ ...opening, start: opening.start + offsets[index] }))
    } : wall);
    return plan;
  }

  function renderPlan(plan)
  {
    // Project the existing feet-based layout into the Prep Kitchen's inch-based drawing style.
    const sx = z => (plan.faces.south - z) * 12;
    const sy = x => (x - plan.room.x) * 12;
    const width = plan.room.d * 12, depth = plan.room.w * 12;
    const rect = (x, y, w, h, cls, extra = '') => `<rect x="${number(x)}" y="${number(y)}" width="${number(w)}" height="${number(h)}" class="${cls}" ${extra}/>`;
    const footprint = (item, cls, extra = '') => rect(sx(item.z + item.d), sy(item.x), item.d * 12, item.w * 12, cls, extra);
    const line = (x1, y1, x2, y2, cls = '') => `<line x1="${number(x1)}" y1="${number(y1)}" x2="${number(x2)}" y2="${number(y2)}" class="${cls}"/>`;
    const text = (x, y, value, cls = '', extra = '') => `<text x="${number(x)}" y="${number(y)}" class="${cls}" ${extra}>${escape(value)}</text>`;
    function horizontal(x1, x2, y, label)
    {
      return `<g class="dimension">${line(x1, y, x2, y, 'measure')}${line(x1, y - 1.4, x1, y + 1.4)}${line(x2, y - 1.4, x2, y + 1.4)}${text((x1 + x2) / 2, y - 2.4, label)}</g>`;
    }
    function vertical(y1, y2, x, label)
    {
      const middle = (y1 + y2) / 2;
      return `<g class="dimension">${line(x, y1, x, y2, 'measure')}${line(x - 1.4, y1, x + 1.4, y1)}${line(x - 1.4, y2, x + 1.4, y2)}${text(x - 2.4, middle, label, '', `transform="rotate(-90 ${number(x - 2.4)} ${number(middle)})"`)}</g>`;
    }
    function label(item, name, size)
    {
      const x = sx(item.z + item.d / 2), y = sy(item.x + item.w / 2);
      if (name === 'Dishwasher')
        return text(x, y - 6, 'Dish', 'fixture-name') + text(x, y, 'washer', 'fixture-name') + text(x, y + 6, size, 'small');
      if (item.applianceStack)
        return text(x, y - 6, 'Steam', 'fixture-name') + text(x, y, 'Speed', 'fixture-name') + text(x, y + 6, '30" stack', 'small');
      const nameY = item.id && item.id.startsWith('cooking-') ? y - 4 : y - 1;
      return text(x, nameY, name, 'fixture-name') + text(x, y + 5, size, 'small');
    }
    const svg = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-42 -42 ${number(width + 106)} ${number(depth + 140)}" role="img" aria-labelledby="kitchen2-title kitchen2-description" data-units="inches" data-grid-inches="12">`,
      '<title id="kitchen2-title">Kitchen 2D plan</title>',
      '<desc id="kitchen2-description">Standalone Kitchen study, north to the right. Three standard 30-inch island drawer bases. MC30WP speed oven below the unchanged steam oven in the tower. Product pairing and low-reach operation remain unverified; whole-house geometry is unchanged.</desc>',
      '<defs>',
      `<pattern id="prep-hardwood" x="${number(width)}" width="72" height="22.5" patternUnits="userSpaceOnUse"><path d="M0 0H72 M0 7.5H72 M0 15H72 M0 0V7.5 M48 7.5V15 M24 15V22.5" class="plank-line"/></pattern>`,
      '<pattern id="prep-grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" class="grid-line"/></pattern>',
      '<marker id="prep-arrow" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L6 3L0 6" fill="none" stroke="context-stroke" stroke-width="1"/></marker>',
      '</defs>',
      ...plan.floors.flatMap(f => [footprint(f, 'floor'), footprint(f, '', 'fill="url(#prep-hardwood)"'), footprint(f, '', 'fill="url(#prep-grid)"')])
    ];
    for (const wall of plan.wallRects)
    {
      const span = wall.axis === 'x' ? wall.w : wall.d;
      let cursor = 0;
      const solid = (start, end) =>
      {
        if (end <= start) return;
        const part = { x: wall.x, z: wall.z, w: wall.w, d: wall.d };
        if (wall.axis === 'x') { part.x += start; part.w = end - start; }
        else { part.z += start; part.d = end - start; }
        svg.push(footprint(part, 'wall', `data-wall="${escape(wall.id)}" data-wall-inches="${wall.thickness}"`));
      };
      for (const opening of wall.openings)
      {
        const liner = opening.passage ? .75 / 12 : 0;
        solid(cursor, opening.start - liner);
        cursor = opening.start + opening.width + liner;
        if (opening.passage)
        {
          const z = wall.z + opening.start;
          for (const edge of [z - liner, z + opening.width])
            svg.push(footprint({ x: wall.x, z: edge, w: wall.w, d: liner }, 'window-casing'));
          svg.push(text(sx(z + opening.width / 2), depth + 12, opening === wall.openings[0] ? 'Prep kitchen' : 'Mudroom', 'adjacent'));
        }
      }
      solid(cursor, span);
    }
    for (const unit of plan.bank.units)
    {
      const window = { x: unit.x - unit.width / 2, z: plan.bank.z - 7 / 24, w: unit.width, d: 7 / 12 };
      svg.push(footprint(window, 'window-opening'));
      const x = sx(plan.bank.z), y = sy(unit.x);
      svg.push(line(x - .45, sy(window.x), x - .45, sy(window.x + window.w), 'window-glass'));
      svg.push(line(x + .45, sy(window.x), x + .45, sy(window.x + window.w), 'window-glass'));
      svg.push(text(x, y, unit.picture ? 'Fixed' : 'Crank', 'window-operation', `transform="rotate(-90 ${number(x)} ${number(y)})"`));
    }
    for (const counter of [plan.sinkCounter, plan.counterScribe, plan.cookingCounter, plan.island])
      svg.push(footprint(counter, 'fixture', counter === plan.cookingCounter ? 'data-counter="cooking"' : counter === plan.island ? 'data-counter="island"' : ''));
    for (const f of plan.fronts)
    {
      svg.push(footprint(f, f.kind === 'dishwasher' ? 'dishwasher' : 'drawer-bank', `data-fixture="${f.id}"`));
      const names = { 'end-base': 'Drawers', trash: 'Trash', sink: 'Sink', dishwasher: 'Dishwasher', trays: 'Trays' };
      if (f.id !== 'sink') svg.push(label(f, f.kind === 'filler' ? 'Filler' : names[f.id] || 'Drawers', `${f.nominal}"`));
    }
    const sink = plan.fronts.find(f => f.id === 'sink');
    const bowl = plan.sinkBowl;
    svg.push(footprint(bowl, 'sink-basin'));
    svg.push(label(sink, 'Sink', '36"'));
    svg.push(`<g data-window-stool="joined"><title>Integrated flush sill return, zero projection beyond finished wall; flat Prep-matched casing. Andersen nominal dimensions and factory joining need review.</title>${footprint(plan.windowStool, 'window-casing', 'style="fill:none"')}</g>`);
    for (const f of plan.columns)
    {
      const contents = footprint(f, f.id === 'steam' ? 'fixture' : 'dishwasher', `data-fixture="${f.id}"`) + label(f, f.label, `${f.applianceWidth}"`);
      svg.push(f.applianceStack
        ? `<g data-appliance-stack="steam-speed"><title>PODS301B steam retained at 30.375–56.1875 inches AFF. MC30WP speed at 10.5–30.125 inches AFF above one nominal 6-inch drawer. Pairing and installation unverified.</title>${contents}</g>`
        : contents);
    }
    for (const f of [...plan.bankPanels, ...(plan.bankFiller ? [plan.bankFiller] : [])])
      svg.push(footprint(f, 'window-casing'));
    for (const f of plan.islandDrawers)
    {
      svg.push(footprint(f, 'drawer-bank', `data-fixture="${f.id}" data-nominal-width="30" data-nominal-depth="24" data-nominal-height="34.5"`));
      svg.push(label(f, f.kind==='oven'?'Speed oven':'Drawers', '30" × 24"'));
    }
    for (const f of plan.islandPanels)
      svg.push(footprint(f, 'window-casing'));
    for (const f of plan.islandWaterfalls)
      svg.push(footprint(f, 'fixture', 'data-fixture="island-waterfall"'));
    svg.push(horizontal(sx(plan.island.z + plan.island.d), sx(plan.island.z), -12, 'Island top 96" × 42"'));
    for (const f of plan.islandDrawers)
      svg.push(horizontal(sx(f.z + f.d), sx(f.z), sy(f.x + f.w) + 8, '30"'));
    for (const seat of plan.stools)
      svg.push(footprint(seat, 'utility', 'data-fixture="seat"'));
    const cooktop = { x: plan.cooktop.x - plan.cooktop.depth / 2, z: plan.cooktop.z - plan.cooktop.width / 2, w: plan.cooktop.depth, d: plan.cooktop.width };
    svg.push(footprint(cooktop, 'dishwasher', 'data-fixture="cooktop"'));
    for(let pair=0;pair<3;pair++)
    {
      const area={x:cooktop.x+3.5/12,z:plan.cooktop.z+(pair-1)*10.6/12-230/304.8/2,w:390/304.8,d:230/304.8};
      svg.push(footprint(area,'', 'fill="none" stroke="#777" stroke-width=".35" data-powerflex-area="'+pair+'"'));
      svg.push(line(sx(area.z),sy(area.x+area.w/2),sx(area.z+area.d),sy(area.x+area.w/2),'window-glass'));
    }
    for (const upper of plan.cookingUppers)
    {
      svg.push(`<g data-overhead="${upper.id}"><title>Wall cabinet: 36 inches wide × 12 inches deep; 36-inch lower and 15-inch upper tiers. Mounting and clearance review pending.</title>${footprint(upper, '',
        'fill="none" stroke="#496a76" stroke-width=".45" stroke-dasharray="1.4 1"')}</g>`);
      svg.push(text(sx(upper.z + upper.d / 2), depth + 61, 'Wall 36"', 'fixture-name'));
      svg.push(text(sx(upper.z + upper.d / 2), depth + 67, '12" deep', 'small'));
    }
    svg.push(`<g data-overhead="hood"><title>Full-width 36-inch straight tapered plaster hood with oak band, 30 inches above glass provisionally. Liner, ductwork and cabinet contact remain unverified.</title>${footprint(plan.hood, '',
      'fill="none" stroke="#496a76" stroke-width=".55" stroke-dasharray="1.4 1"')}</g>`);
    svg.push(text(sx(plan.cookingCenter), depth + 61, 'Hood 36"', 'fixture-name'));
    svg.push(text(sx(plan.cookingCenter), sy(plan.island.x + plan.island.w) + 14, 'Kitchen', 'room-name'));
    const aisle = plan.cookingCounter.x - plan.island.x - plan.island.w;
    svg.push(vertical(sy(plan.island.x + plan.island.w), sy(plan.cookingCounter.x), sx(plan.cookingCounter.z) + 5, `${layout.length(aisle)} (${number(aisle * 12)}")`));
    svg.push(text(sx(plan.cookingCenter), sy(plan.cookingCounter.x) - 9, `${layout.length(aisle)} island to counter`, 'small'));
    svg.push(text(width + 48, depth / 2, 'North →', 'small', `transform="rotate(-90 ${number(width + 48)} ${number(depth / 2)})"`));

    svg.push(horizontal(0, width, -28, `${layout.length(plan.room.d)} finished length`));
    for (const x of [0, width])
      svg.push(line(x, -7, x, -34, 'extension'));
    const cuts = [plan.faces.north, ...plan.passages.passages.flatMap(p => [p.startZ, p.endZ]), plan.faces.south];
    for (let index = 0; index < cuts.length - 1; index++)
    {
      const start = cuts[index], end = cuts[index + 1];
      svg.push(horizontal(sx(end), sx(start), depth + 28, layout.length(end - start)));
    }
    for (const z of cuts)
      svg.push(line(sx(z), depth + 5, sx(z), depth + 34, 'extension'));
    svg.push(vertical(sy(plan.faces.bankLeft), depth, -28, `${layout.length(plan.faces.east - plan.faces.bankLeft)} bank · 7" wall`));
    svg.push(vertical(sy(plan.faces.counterLeft), depth, width + 38, '9′0″ counter · 7" wall'));
    for (const f of plan.fronts.filter(f => !f.id.startsWith('cooking-')))
    {
      svg.push(vertical(sy(f.x), sy(f.x + f.w), width + 20, `${f.nominal}"`));
      svg.push(line(width + 7, sy(f.x), width + 24, sy(f.x), 'extension'));
    }
    svg.push(line(width + 7, depth, width + 24, depth, 'extension'));
    for (const f of plan.fronts.filter(f => f.id.startsWith('cooking-')))
      svg.push(horizontal(sx(f.z + f.d), sx(f.z), depth + 46, `${f.nominal}"`));
    svg.push(text(width / 2, depth + 81, `Dashed = overhead · ${plan.cookingUppers[0].nominal}" wall cabinet + 36" hood + ${plan.cookingUppers[1].nominal}" wall cabinet · mounting/product clearances pending`, 'legend'));
    svg.push(text(width / 2, depth + 89, 'Standard bases 24" deep · 1 ft grid · finished-face dimensions · product fit pending', 'legend'));
    svg.push('</svg>');
    return svg.join('\n');
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { createPlan, create2DPlan, renderPlan };
  else {
    root.Kitchen2Plan = { createPlan, create2DPlan, renderPlan };
    document.getElementById('prep-kitchen-plan').innerHTML = renderPlan(create2DPlan());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
