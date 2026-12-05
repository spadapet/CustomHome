(function (root)
{
  'use strict';
  const layout = typeof module !== 'undefined' && module.exports ? require('./prep-kitchen-layout.js') : root.PrepKitchenLayout;
  const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const number = value => Math.round(value * 1000) / 1000;

  // 2D-only joinery intent. Coordinates are inches, east up; do not feed
  // this plan projection into the 3D geometry builder.
  function windowTrim(plan)
  {
    const casing = 3.5, projection = .75;
    return ['north', 'east'].map(wall => {
      const windows = plan.openings.filter(item => item.type === 'window' && item.wall === wall).sort((a, b) => a.start - b.start);
      const horizontal = wall === 'north';
      const thickness = plan.walls[wall].thickness;
      const spans = [
        [windows[0].start - casing, casing],
        ...windows.slice(1).map((item, index) => {
          const end = windows[index].start + windows[index].width;
          return [end, item.start - end]; // one shared board, not two overlapping casings
        }),
        [windows.at(-1).start + windows.at(-1).width, casing]
      ];
      return {
        wall, casing, projection,
        casings: spans.map(([start, length]) => horizontal
          ? { x: start, y: 0, width: length, depth: projection }
          : { x: plan.room.width - projection, y: start, width: projection, depth: length }),
        // Jamb extensions from the room-side glass line to the casing face.
        jambs: windows.flatMap(item => [item.start, item.start + item.width].map(edge => horizontal
          ? [edge, -thickness / 2 + .45, edge, projection]
          : [plan.room.width + thickness / 2 - .45, edge, plan.room.width - projection, edge]))
      };
    });
  }

  function renderPlan(plan)
  {
    layout.validatePlan(plan);
    const { width, depth } = plan.room;
    const top = plan.walls.north, right = plan.walls.east, bottom = plan.walls.south, left = plan.walls.west;
    const passage = plan.openings.find(item => item.id === 'kitchen-passage');
    const windows = plan.openings.filter(item => item.id.startsWith('east-window')).sort((a, b) => a.start - b.start);
    const southWindow = plan.openings.find(item => item.id === 'south-window');
    const windowCuts = [0, ...windows.flatMap(item => [item.start, item.start + item.width]), width];
    const bases = plan.fixtures.filter(item => item.y === 0 && !['counter-run', 'sink-basin'].includes(item.id)).sort((a, b) => a.x - b.x);
    const fillers = plan.fixtures.filter(item => item.type === 'filler');
    const run = [...bases, ...fillers].sort((a, b) => a.x - b.x);
    const pantry = plan.fixtures.find(item => item.id === 'pantry-shelf');
    const utility = ['cleaning-alcove', 'pantry-shelf'].map(id => plan.fixtures.find(item => item.id === id));
    const basin = plan.fixtures.find(item => item.id === 'sink-basin');
    const counter = plan.fixtures.find(item => item.id === 'counter-run');
    const rect = (x, y, w, d, cls, extra = '') => `<rect x="${number(x)}" y="${number(y)}" width="${number(w)}" height="${number(d)}" class="${cls}" ${extra}/>`;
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
    function solids(openings, span)
    {
      const cuts = [0, ...openings.flatMap(item => [item.start, item.start + item.width]), span].sort((a, b) => a - b).filter((value, index, values) => index === 0 || value - values[index - 1] > 0.01);
      const pieces = [];
      for (let index = 0; index < cuts.length - 1; index += 1)
      {
        const start = cuts[index], end = cuts[index + 1];
        if (!openings.some(item => start >= item.start - 0.01 && end <= item.start + item.width + 0.01)) pieces.push({ start, length: end - start });
      }
      return pieces;
    }
    const names = { 'speed-oven': 'Oven+Micro', 'entry-drawer-bank': 'Drawers', 'left-drawer-bank': 'Drawers', 'sink-base': 'Sink', dishwasher: 'Dishwasher', 'right-drawer-bank': 'Drawers', 'prep-base-1': 'Drawers', 'cleaning-alcove': 'Open cleaning' };
    const classes = { 'speed-oven': 'speed-oven', 'entry-drawer-bank': 'drawer-bank', 'left-drawer-bank': 'drawer-bank', 'sink-base': 'sink-base', dishwasher: 'dishwasher', 'right-drawer-bank': 'drawer-bank', 'prep-base-1': 'drawer-bank', 'cleaning-alcove': 'utility', 'pantry-shelf': 'pantry' };
    const glass = (x1, y1, x2, y2, horizontalGlass) => horizontalGlass
      ? line(x1, y1 - .45, x2, y1 - .45, 'window-glass') + line(x1, y1 + .45, x2, y1 + .45, 'window-glass')
      : line(x1 - .45, y1, x1 - .45, y2, 'window-glass') + line(x1 + .45, y1, x1 + .45, y2, 'window-glass');
    const openingData = item => `data-operation="${escape(item.operation)}" data-window-style="${escape(item.windowStyle)}" data-manufacturer="${escape(item.manufacturer)}" data-series="${escape(item.series)}" data-dimension-basis="${escape(item.dimensionBasis)}"`;
    const operationLabel = (item, x, y, extra = '') => text(x, y, item.operation === 'fixed' ? 'Fixed' : 'Crank', 'window-operation', extra);
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-58 -48 ${width + 106} ${depth + 133}" role="img" aria-labelledby="prep-plan-title prep-plan-description" data-units="inches" data-grid-inches="${plan.grid}">`,
      '<title id="prep-plan-title">Prep kitchen 2D plan</title>',
      `<desc id="prep-plan-description">${escape(plan.notes)} ${escape(plan.windowIntent)} Hardwood flooring. Each grid square is one foot. East is up.</desc>`,
      '<defs>',
      '<pattern id="prep-hardwood" width="48" height="10" patternUnits="userSpaceOnUse"><path d="M 0 0 H 48 M 0 5 H 48 M 16 0 V 5 M 40 5 V 10" class="plank-line"/></pattern>',
      `<pattern id="prep-grid" width="${plan.grid}" height="${plan.grid}" patternUnits="userSpaceOnUse"><path d="M ${plan.grid} 0 H 0 V ${plan.grid}" class="grid-line"/></pattern>`,
      '<marker id="prep-arrow" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M 0 0 L 6 3 L 0 6" fill="none" stroke="context-stroke" stroke-width="1"/></marker>',
      '</defs>',
      rect(0, 0, width, depth, 'floor', `data-flooring="${escape(plan.finishes.flooring.material)}"`),
      `<rect x="0" y="0" width="${width}" height="${depth}" fill="url(#prep-hardwood)" data-finish-intent="illustrative-planks"/>`,
      `<rect x="0" y="0" width="${width}" height="${depth}" fill="url(#prep-grid)"/>`,
      ...[{ start: -left.thickness, length: left.thickness }, ...solids(windows, width), { start: width, length: right.thickness }].map(piece => rect(piece.start, -top.thickness, piece.length, top.thickness, 'wall exterior-wall', `data-wall="east" data-wall-inches="${top.thickness}"`)),
      ...windows.map(item => `<g data-opening="${item.id}" data-width="${item.width}" data-height="${item.height}" data-sill="${item.sill}" ${openingData(item)}>${rect(item.start, -top.thickness, item.width, top.thickness, 'window-opening')}${glass(item.start, -top.thickness / 2, item.start + item.width, -top.thickness / 2, true)}${operationLabel(item, item.start + item.width / 2, -top.thickness / 2 + 1)}</g>`),
      ...[{ start: -top.thickness, length: top.thickness }, ...solids([southWindow], depth), { start: depth, length: bottom.thickness }].map(piece => rect(width, piece.start, right.thickness, piece.length, 'wall exterior-wall', `data-wall="south" data-wall-inches="${right.thickness}"`)),
      `<g data-opening="${southWindow.id}" data-width="${southWindow.width}" data-height="${southWindow.height}" data-sill="${southWindow.sill}" ${openingData(southWindow)}>${rect(width, southWindow.start, right.thickness, southWindow.width, 'window-opening')}${glass(width + right.thickness / 2, southWindow.start, width + right.thickness / 2, southWindow.start + southWindow.width, false)}${operationLabel(southWindow, width + right.thickness / 2, southWindow.start + southWindow.width / 2, `transform="rotate(-90 ${width + right.thickness / 2} ${southWindow.start + southWindow.width / 2})"`)}</g>`,
      rect(-left.thickness, depth, width + left.thickness + right.thickness, bottom.thickness, 'wall exterior-wall', `data-wall="west" data-wall-inches="${bottom.thickness}"`),
      ...[{ start: -top.thickness, length: top.thickness }, ...solids([passage], depth), { start: depth, length: bottom.thickness }].map(piece => rect(-left.thickness, piece.start, left.thickness, piece.length, 'wall', `data-wall="north" data-wall-inches="${left.thickness}"`)),
      `<g data-opening="kitchen-passage">${line(-left.thickness, passage.start, 0, passage.start, 'extension')}${line(-left.thickness, passage.start + passage.width, 0, passage.start + passage.width, 'extension')}</g>`,
      ...bases.map(item => `<g>${item.id === 'speed-oven' ? `<title>Regular wall oven${plan.appliances.wallOven.bottom}–${plan.appliances.wallOven.bottom + plan.appliances.wallOven.height} AFF; separate microwave${plan.appliances.microwave.bottom}–${plan.appliances.microwave.bottom + plan.appliances.microwave.height}, dish load${plan.appliances.microwave.dishLoad}; one lower drawer, paired hinged upper doors63–107. Proxies only; owner reach and product cutouts pending.</title>` : ''}${rect(item.x, item.y, item.width, item.depth, classes[item.id], `data-fixture="${item.id}"`)}</g>`),
      ...fillers.map(item => rect(item.x, item.y, item.width, item.depth, 'fixture', `data-fixture="${item.id}" data-type="filler"`)),
      `<g data-finish="east-tile-backsplash"><title>Warm-white 2×4 inch running-bond tile; 1/16 inch grout; exposed east wall AFF37–108 around white window trim; 1/2 inch projection</title>${rect(plan.backsplash.x, plan.backsplash.y, plan.backsplash.width, plan.backsplash.depth, 'window-casing')}</g>`,
      line(counter.x, counter.depth, counter.x + counter.width, counter.depth, 'counter-edge'),
      rect(basin.x, basin.y, basin.width, basin.depth, 'sink-basin', 'data-fixture="sink-basin"'),
      ...utility.map(item => rect(item.x, item.y, item.width, item.depth, classes[item.id], `data-fixture="${item.id}"`)),
      // The 20-deep filled area is equipment reservation, NOT a vertical side.
      ...[0, 47.25].map(x => rect(x, pantry.y, .75, pantry.depth, 'shelving', `data-storage="cleaning-end-panel" data-front="${number(pantry.y)}"`)),
      line(0, pantry.y, 48, pantry.y, 'shelf-line'),
      `<g><title>Hung flat on existing BACK panel89.5, not the16-deep end panel; head17 across bay, depth3 at86.5–89.5, bottom10/top48</title>${rect(plan.storage.broom.x, plan.storage.broom.y, plan.storage.broom.headWidth, plan.storage.broom.depth, 'utility', 'data-storage="17-inch-broom-head"')}</g>`,
      line(pantry.x, pantry.y + pantry.depth / 3, width, pantry.y + pantry.depth / 3, 'shelf-line'),
      line(pantry.x, pantry.y + pantry.depth * 2 / 3, width, pantry.y + pantry.depth * 2 / 3, 'shelf-line'),
      ...plan.baseboard.runs.map(r => rect(r.x, r.y, r.width, r.depth, 'wall-base', `data-wall-base="${r.wall}"`)),
      rect(plan.storage.robotDock.x, plan.storage.robotDock.y, plan.storage.robotDock.footprintWidth, plan.storage.robotDock.footprintDepth, 'utility', 'data-fixture="dreame-dock-proxy" data-front="negative-x"'),
      line(plan.storage.robotDock.x, plan.storage.robotDock.y + 1,
        plan.storage.robotDock.x, plan.storage.robotDock.y + plan.storage.robotDock.footprintDepth - 1, 'window-jamb'),
      text(plan.storage.robotDock.x + plan.storage.robotDock.footprintWidth / 2,
        plan.storage.robotDock.y + plan.storage.robotDock.footprintDepth / 2, '← Dock', 'small'),
      ...windowTrim(plan).map(trim => `<g data-window-trim="${trim.wall === 'north' ? 'east-group' : 'south-window'}" data-casing-width="${trim.casing}" data-projection="${trim.projection}"><title>White interior trim; projected above fixtures, not a floor obstruction</title>${trim.casings.map(item => rect(item.x, item.y, item.width, item.depth, 'window-casing')).join('')}${trim.jambs.map(points => line(...points, 'window-jamb')).join('')}</g>`),
      ...bases.flatMap(item => {
        const center = item.x + item.width / 2;
        // Keep base labels below the appliance footprints, not through them.
        if (item.id === 'speed-oven') return [text(center, 12, names[item.id], 'fixture-name')];
        if (item.x >= 111) return [text(center, 22, names[item.id], 'fixture-name')];
        if (['entry-drawer-bank', 'left-drawer-bank'].includes(item.id)) return [text(center, 20, names[item.id], 'fixture-name'), text(center, 24, `${item.width}"`, 'small')];
        const size = text(center, item.id === 'sink-base' ? 22.5 : 20, `${item.width}"`, 'small');
        if (item.id === 'dishwasher') return [text(center, 8, 'Dish', 'fixture-name'), text(center, 14, 'washer', 'fixture-name'), size];
        return [text(center, item.id === 'sink-base' ? 16 : 11, names[item.id], 'fixture-name'), size];
      }),
      ...plan.equipment.map(e => `<g data-equipment="${e.id}" data-bottom="${e.bottom}"><title>${escape(`${e.model}: ${e.width} W × ${e.depth} D × ${e.height} H; storage/display only`)}</title>${rect(e.x, e.y, e.width, e.depth, 'utility')}${text(e.x + e.width / 2, e.y + e.depth / 2, e.label, 'small', 'style="font-size:1.55px"')}</g>`),
      ...plan.cans.map(c => `<g data-can="${c.id}"><title>Generic ${escape(c.id)} can, ${c.diameter} diameter × ${c.height} tall, shelf top${c.bottom}</title><circle cx="${c.x + c.diameter / 2}" cy="${c.y + c.diameter / 2}" r="${c.diameter / 2}" class="utility"/></g>`),
      ...plan.sinkHardware.map(f => `<g data-sink-hardware="${f.id}"><title>${escape(f.label)} — gold concept; product/services pending</title>${rect(f.x - f.width / 2, f.y - f.depth / 2, f.width, f.depth, 'utility')}${line(f.x, f.y, f.x, f.y + f.reach, 'counter-edge')}</g>`),
      ...plan.outlets.map(o => `<g data-outlet="${o.id}"><title>Backsplash faceplate center43 AFF, bottom40.75/top45.25; electrical design pending</title>${rect(o.x, o.y, o.width, o.depth, 'window-casing')}</g>`),
      text(10.5, 84, 'Hung broom', 'small'),
      horizontal(0, 48, depth + 24, '48" open / 46.5" clear'),
      horizontal(pantry.x, pantry.x + pantry.width, depth + 24, `${pantry.width}" pantry / ${pantry.depth}" deep`),
      text(131, pantry.y - 4, `Open pantry ${pantry.width}" × ${pantry.depth}" deep`, 'fixture-name'),
      text(width / 2, 44, 'Prep kitchen', 'room-name'),
      text(width / 2, 52, `${layout.formatLength(plan.aisle.counterToPantryInches)} pantry aisle`, 'small'),
      text(width / 2, 58, `${layout.formatLength(plan.aisle.counterToUtilityInches)} at utility storage`, 'small'),
      text(16, passage.start + 10, 'Kitchen →', 'small'),
      text(25.5, -top.thickness / 2, top.label, 'wall-label'),
      text(width + right.thickness + 8, 14, 'S | 7″ exterior', 'wall-label', `transform="rotate(-90 ${number(width + right.thickness + 8)} 14)"`),
      text(width + right.thickness + 8, southWindow.start + southWindow.width / 2, `${southWindow.width}" × ${southWindow.height}"`, 'small', `transform="rotate(-90 ${number(width + right.thickness + 8)} ${number(southWindow.start + southWindow.width / 2)})"`),
      text(width / 2, depth + bottom.thickness / 2 + 1, bottom.label, 'wall-label'),
      text(-left.thickness / 2, 80, left.label, 'wall-label', `transform="rotate(-90 ${number(-left.thickness / 2)} 80)"`),
      text(-28, passage.start + passage.width / 2, 'Kitchen', 'adjacent'),
      line(0, -top.thickness, 0, -36, 'extension'),
      line(width, -top.thickness, width, -36, 'extension'),
      ...windowCuts.map(x => line(x, -top.thickness, x, -18, 'extension')),
      ...windowCuts.slice(0, -1).map((start, index) => horizontal(start, windowCuts[index + 1], -16, windowCuts[index + 1] - start >= 12 ? `${windowCuts[index + 1] - start}"` : '')),
      horizontal(0, width, -30, `${layout.formatLength(width)} clear`),
      text(width / 2, -38, `East windows ${windows[0].width}" × ${windows[0].height}" · 3" mullions · sill ${layout.formatLength(windows[0].sill)}`, 'small'),
      line(-left.thickness, 0, -48, 0, 'extension'),
      line(-left.thickness, depth, -48, depth, 'extension'),
      vertical(0, depth, -44, `${layout.formatLength(depth)} clear`),
      vertical(0, passage.start, -16, layout.formatLength(passage.start)),
      vertical(passage.start, passage.start + passage.width, -16, `${passage.width}" passage`),
      vertical(passage.start + passage.width, depth, -16, layout.formatLength(depth - passage.start - passage.width)),
      ...[0, ...run.map(item => item.x + item.width)].map(x => line(x, depth + bottom.thickness, x, depth + 18, 'extension')),
      ...run.map(item => horizontal(item.x, item.x + item.width, depth + 16, `${item.width}"`)),
      text(width / 2, depth + 34, 'Standard bases 24" deep × 35 1/2" high | 189" nominal sum | 1 ft grid', 'legend'),
      text(width / 2, depth + 41, 'White trim: 3 1/2" sides · 3" shared mullions · 3/4" into room; dashed = projected above fixtures', 'legend'),
      text(width / 2, depth + 48, 'Andersen 100 Series · Fixed = picture · Crank = operable casement · Hardwood · East: Nominal study openings', 'legend'),
      text(width / 2, depth + 55, `Oven+Micro tower30 ×24 ×108 · oven${plan.appliances.wallOven.bottom}–${plan.appliances.wallOven.bottom + plan.appliances.wallOven.height} AFF · micro${plan.appliances.microwave.bottom}–${plan.appliances.microwave.bottom + plan.appliances.microwave.height}, dish load${plan.appliances.microwave.dishLoad} · reach/product pending`, 'legend'),
      text(width / 2, depth + 62, 'Cleaning: one4329F unit10.5 W ×10.8 D ×43.5 H, tray pending · broom17 flat on BACK panel89.5', 'legend'),
      text(width / 2, depth + 69, `Pantry x${pantry.x}–${pantry.x + pantry.width}: ${pantry.width} W × ${pantry.depth} D × ${pantry.height} H · shelf undersides32/46/60/74/88/100 · cap107.25–108`, 'legend'),
      text(width / 2, depth + 76, `Dock ↶90° x${plan.storage.robotDock.x}–${plan.storage.robotDock.x + plan.storage.robotDock.footprintWidth}/y${plan.storage.robotDock.y}–${plan.storage.robotDock.y + plan.storage.robotDock.footprintDepth} · aisle49.475 incl pulls · white base8 ×.75 · STORAGE: side approach blocked, review pending`, 'legend'),
      text(width / 2, depth + 83, 'South3060: frame35.5 × 71.5 / min RO36 × 72 · sill25/head97/casing100.5 · SW7036 walls / WHITE trim', 'legend'),
      '</svg>'
    ].join('\n');
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { renderPlan, windowTrim };
  else
  {
    const target = document.getElementById('prep-kitchen-plan');
    if (!target) throw new Error('Prep-kitchen plan container is missing.');
    target.innerHTML = renderPlan(layout.createPlan());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
