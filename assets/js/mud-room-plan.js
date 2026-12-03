(function (root)
{
  'use strict';
  const layout = typeof module !== 'undefined' && module.exports ? require('./mud-room-layout.js') : root.MudroomLayout;
  const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const number = value => Math.round(value * 1000) / 1000;

  function renderPlan(plan)
  {
    layout.validatePlan(plan);
    const { width, depth } = plan.room;
    const draft = plan.study;
    const singleCloset = plan.closetDoors.length === 1;
    const leftFront = plan.fixtures.find(f => f.id === 'closet-left-front');
    const rightFront = plan.fixtures.find(f => f.id === 'closet-right-front');
    const openingLeft = leftFront.x + leftFront.width, openingWidth = rightFront.x - openingLeft;
    const benchFront = plan.fixtures.find(f => f.id === 'bench').x;
    const sampleBay = plan.cubbies.find(c=>c.name==='child-1');
    const rect = (item, style, extra = '') => `<rect x="${number(item.x)}" y="${number(item.y)}" width="${number(item.width)}" height="${number(item.depth)}" class="${style}" ${extra}/>`;
    const line = (x1, y1, x2, y2, style = '') => `<line x1="${number(x1)}" y1="${number(y1)}" x2="${number(x2)}" y2="${number(y2)}" class="${style}"/>`;
    const text = (x, y, value, style = '', extra = '') => `<text x="${number(x)}" y="${number(y)}" class="${style}" ${extra}>${escape(value)}</text>`;
    function horizontal(x1, x2, y, label)
    {
      return `<g class="dimension">${line(x1, y, x2, y, 'measure')}${line(x1, y - 1.2, x1, y + 1.2)}${line(x2, y - 1.2, x2, y + 1.2)}${text((x1 + x2) / 2, y - 2, label)}</g>`;
    }
    function vertical(y1, y2, x, label, style = '')
    {
      const middle = (y1 + y2) / 2;
      return `<g class="dimension ${style}">${line(x, y1, x, y2, 'measure')}${line(x - 1.2, y1, x + 1.2, y1)}${line(x - 1.2, y2, x + 1.2, y2)}${text(x - 2, middle, label, '', `transform="rotate(-90 ${number(x - 2)} ${number(middle)})"`)}</g>`;
    }
    const kitchen = plan.openings.find(item => item.id === 'kitchen');
    const entry = plan.openings.find(item => item.id === 'entry');
    const door = plan.doors[0];
    const closed = layout.leafEnd(door, 0), opened = layout.leafEnd(door, 90);
    const parts = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -30 158 ${depth + 65}" role="img" aria-labelledby="mudroom-plan-title mudroom-plan-description" data-units="inches" data-grid-inches="${plan.grid}">`,
      `<title id="mudroom-plan-title">Mudroom v${draft.version} — coordinated 2D and 3D</title>`,
      `<desc id="mudroom-plan-description">${escape(plan.notes)} ${escape(plan.orientation)} Each grid square is one foot.</desc>`,
      '<defs>',
      ...(draft ? ['<pattern id="conflict-hatch" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 2 L2 0" stroke="#b12525" stroke-width=".4"/></pattern>'] : []),
      `<pattern id="mudroom-grid" width="${plan.grid}" height="${plan.grid}" patternUnits="userSpaceOnUse"><path d="M ${plan.grid} 0 H 0 V ${plan.grid}" class="grid-line"/></pattern>`,
      '<marker id="mudroom-arrow" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M 0 0 L 6 3 L 0 6" fill="none" stroke="context-stroke" stroke-width="1"/></marker>',
      '</defs>',
      rect({ x: 0, y: 0, width, depth }, 'floor'),
      `<rect x="0" y="0" width="${width}" height="${depth}" fill="url(#mudroom-grid)"/>`,
      ...layout.wallSolids(plan).filter(s=>!s.bottom).map(item => `<g><title>${item.thickness}-inch ${item.type} wall; entry strike reveal includes generic 3/32 rebate</title>${rect(item, `wall ${item.type}-wall`, `data-wall="${item.side}" data-wall-type="${item.type}" data-wall-inches="${item.thickness}"`)}</g>`),
      `<g data-opening="kitchen"><title>30-inch kitchen passage; symbol interpretation pending confirmation</title>${line(-plan.walls.left.thickness, kitchen.start, 0, kitchen.start, 'extension')}${line(-plan.walls.left.thickness, kitchen.start + kitchen.width, 0, kitchen.start + kitchen.width, 'extension')}</g>`,
      `<g data-door="${door.id}" data-default-angle="${door.defaultAngle}"><title>36 × 96 entry; opening 116..152; concept offset pivot 70.5,152 preserves closed plane x72. Selected rated hardware unverified.</title><path d="M ${number(closed.x)} ${number(closed.y)} A ${number(Math.hypot(door.leaf,door.localDepthOffset||0))} ${number(Math.hypot(door.leaf,door.localDepthOffset||0))} 0 0 0 ${number(opened.x)} ${number(opened.y)}" class="door-travel"/><polygon data-entry-leaf="0" points="${layout.leafPolygon(door,0).map(p=>`${number(p.x)},${number(p.y)}`).join(' ')}" class="cabinet-door"/>${line(...Object.values(layout.leafEnd({...door,leaf:0},90)), opened.x, opened.y, 'door-alternate')}<circle cx="${door.x+(door.pivotOffset||0)}" cy="${door.y}" r=".6" class="hinge"/></g>`,
      ...plan.fixtures.flatMap(item => (item.id==='bench'
        ? layout.scribeEntry(plan,{...item,bottom:16.5,height:1.5}) : [item.id==='closet-right-front'
          ? {...item,x:item.x+plan.closetEnclosure.strikeRelief,width:item.width-plan.closetEnclosure.strikeRelief} : item])
        .map(p=>rect(p,item.id==='bench'?'wood-seat':item.id==='baskets'?'painted-storage':item.id.startsWith('closet-')?'room-wall-finish':item.id.includes('filler')?'filler':'fixture',`data-fixture="${escape(item.id)}"`))),
      rect(plan.cubbyJoint,'painted-storage','data-cubby-joint-scribe="true"'),
      ...plan.openings.flatMap(o=>layout.openingTrimPieces(plan,o).filter(p=>p.bottom===0)
        .map(p=>rect(p,'closure',`data-stock-casing="${o.id}"`))),
      `<g class="floor-boot-proxy"><title>Only boot pair: 14 W × 16 D × 14 H on tile</title>${[0,1].map(i => rect({x:sampleBay.hookMounts[0].x-8,y:sampleBay.y+(sampleBay.depth-14)/2+i*7.5,width:16,depth:6.5},'approach')).join('')}</g>`,
      ...plan.cubbies.filter(c=>c.name==='child-1'||c.role==='adults').map((c,i)=>c.role==='child'
        ? `<g data-bag-right-divider="${i}"><title>Bag back parallel to right divider, .25-inch strap gap; loop meets side hook</title>${rect({x:c.hookMounts[3].x-5.2,y:c.y+c.depth-6.8,width:10.4,depth:5.8},'approach')}</g>`
        : `<g data-cap-support="shelf"><title>Cap rests on shelf top 76.2; no hat hook</title>${rect({x:55,y:c.y+c.depth/2-3,width:9.97,depth:6},'approach')}</g>`),
      ...plan.cubbies.filter(c=>c.role==='jacket').map(c=>rect({x:52.625,y:c.y+2.3625,width:18,depth:3.275},'approach','data-light-jacket="folded"')),
      ...plan.cubbies.map((item, index) => `<g data-cubby="bay-${index + 1}">${[item.y, item.y + item.depth - .75].map(y => rect({ x: item.x, y, width: item.width-.75, depth: .75 }, 'painted-storage')).join('')}${text(item.x + item.width / 2, item.y + item.depth / 2, `${item.depth} × ${item.width}`, 'small')}${item.hookMounts.map(h => line(h.x, h.y, h.x, h.y + h.direction * plan.hookProfile.projection, 'side-hook')).join('')}</g>`),
      `<g data-closet-interior="connected">${line(.75, 6, 71.25, 6, 'interior')}${line(.75, plan.largeCoatProxy.centerY, 71.25, plan.largeCoatProxy.centerY, 'interior')}${text(36, 4, 'Continuous rod / shelves', 'small')}${text(36, 11, `70.5 W × ${plan.closetEnclosure.clearDepth} D inside`, 'small')}${text(36, 16, 'Recessed coat storage at sides', 'small')}</g>`,
      ...plan.closetDoors.map(item => {
        const c = layout.leafEnd(item, 0), o = layout.leafEnd(item, 90);
        return `<g data-closet-door="${item.id}" data-default-angle="0"><path d="M ${c.x} ${c.y} A ${item.leaf} ${item.leaf} 0 0 ${item.swing > 0 ? 1 : 0} ${o.x} ${o.y}" class="door-travel"/>${draft ? `<polygon points="${layout.leafPolygon(item, 0).map(p => `${p.x},${p.y}`).join(' ')}" class="cabinet-door"/>` : line(item.x, item.y, c.x, c.y, 'door-leaf')}${line(item.x, item.y, o.x, o.y, 'door-alternate')}</g>`;
      }),
      rect({ x: draft ? benchFront-24 : 30, y: plan.fixtures.find(f => f.id === 'bench').y + 30, width: 24, depth: 18 }, 'approach'),
      text(29, plan.closetEnclosure.depth + 41, 'Seated', 'small'),
      text(openingLeft + openingWidth / 2, plan.closetEnclosure.depth - 3, singleCloset ? '36" single door · closed' : '48" door pair · closed', 'small'),
      text(8, depth - 15, '6 bins', 'small'),
      text(8, depth - 10, '16 × 21', 'small'),
      line(16,145.5,29,145.5,'side-hook'),
      text(32,151,'Front → garage','small'),
      text(36, 82, 'Sequential use', 'small'),
      horizontal(0, 50, 120, '50" case-front aisle'),
      text(35, kitchen.start + 12.375, 'Kitchen →', 'small'),
      text(35, entry.start + 17.5, '36" door · proposal', 'small'),
      text(35, entry.start + 24.5, 'Closed · swing dashed', 'small'),
      text(width / 2, -9, 'Pantry', 'adjacent'),
      text(width / 2, -1, 'E | 5" internal', 'wall-label'),
      text(-2.5, 40, 'N | 5" kitchen', 'wall-label', 'transform="rotate(-90 -2.5 40)"'),
      text(width + 3.5, 52, 'S | 7" garage', 'wall-label', `transform="rotate(-90 ${width + 3.5} 52)"`),
      text(width / 2, depth + 4.7, 'W | 7" exterior', 'wall-label'),
      line(0, -7, 0, -23, 'extension'),
      line(width, -7, width, -23, 'extension'),
      horizontal(0, width, -18, `${layout.formatLength(width)} clear`),
      line(-9, 0, -39, 0, 'extension'),
      line(-9, depth, -39, depth, 'extension'),
      vertical(0, depth, -34, `${layout.formatLength(depth)} clear`),
      vertical(0, kitchen.start, -15, layout.formatLength(kitchen.start)),
      vertical(kitchen.start, kitchen.start + kitchen.width, -15, `${layout.formatLength(kitchen.width)} passage`, 'opening-dimension'),
      vertical(kitchen.start + kitchen.width, depth, -15, layout.formatLength(depth - kitchen.start - kitchen.width)),
      line(width + plan.walls.right.thickness + 1, 0, 98, 0, 'extension'),
      line(width + plan.walls.right.thickness + 1, entry.start, 98, entry.start, 'extension'),
      vertical(0, entry.start, 94, layout.formatLength(entry.start)),
      vertical(entry.start, entry.start + entry.width, 94, `${layout.formatLength(entry.width)} door`, 'opening-dimension'),
      `<path d="M ${width + plan.walls.right.thickness + 1} ${number((entry.start + entry.width + depth) / 2)} L 96 ${depth + 10.5}" class="extension"/>`,
      text(94, depth + 16.5, `${layout.formatLength(depth - entry.start - entry.width)} return`, 'small'),
      text(width / 2, depth + 23.5, 'Case 17 D / clear 16.25; seat 22 D / lip 5', 'legend'),
      text(width / 2, depth + 28.5, 'Hooks x63.125; 8" bay at closet end', 'legend'),
      text(width / 2, depth + 33.5, `1 ft grid | E up, S right, W down, N left | v${draft ? draft.version : 13}`, 'legend'),
      ...(draft && (draft.fit.entryOverlap > .001 || draft.fit.sweeps.some(s=>s.area>.001)) ? [
        rect({x:benchFront,y:entry.start,width:width-benchFront,depth:draft.fit.entryOverlap},'conflict'),
        ...draft.fit.sweeps.filter(s => s.area > .001).map(s => `<g data-sweep-conflict="${s.door}"><title>${escape(s.door)}: ${number(s.area)} square inches overlap at ${s.angle} degrees; sampled 0..90</title><polygon points="${s.polygon.map(p => `${number(p.x)},${number(p.y)}`).join(' ')}" class="conflict"/></g>`),
        text(25, 90, 'UNRESOLVED 2D STUDY', 'conflict-label'),
        text(25, 96, `${draft.fit.requestedRun}" row / ${draft.fit.availableRun}" clear`, 'conflict-label'),
        text(25, 102, `${draft.fit.shortfall}" short / overlap`, 'conflict-label'),
        ...(draft.fit.sweeps.some(s => s.door.startsWith('closet-') && s.area > .001)
          ? [text(26, 48, 'Closet sweep hits bay 1', 'conflict-label')]
          : []),
        text(36, 140, 'Entry sweep hits row', 'conflict-label'),
        text(26, 57, '23" clear · flush face y25.5', 'small')
      ] : []),
      '</svg>'
    ];
    const elevation = (title, w, content, footer, frame = true, painted = false) => `<svg class="storage-elevation${painted ? ' painted-storage-elevation' : ''}" xmlns="http://www.w3.org/2000/svg" viewBox="-8 -14 ${w + 16} 150" role="img" aria-label="${escape(title)}"><title>${escape(title)}</title>${text(w / 2, -6, title, 'small')}${frame ? rect({ x: 0, y: 0, width: w, depth: 108 }, 'fixture') : ''}${content}${line(0, 108, w, 108, 'door-leaf')}${text(w / 2, 118, footer, 'small')}${text(w / 2, 128, '108 ceiling assumed · inches', 'small')}</svg>`;
    const bench = plan.fixtures.find(item => item.id === 'bench');
    const benchElevation = elevation('8 / 20 / 20 / 20 / 20 · custom bays', 88,
      plan.cubbies.map((cubby, index) => {
        const x = cubby.y-bench.y, w = cubby.depth, center = x + w / 2;
        const backing = `<g data-backing="vertical-v-groove">${layout.backingJoints(plan,cubby).map(worldY => {
          const joint = worldY-bench.y;
          return line(joint, .75, joint, 90, 'v-groove') + line(joint + .18, .75, joint + .18, 90, 'v-groove-light');
        }).join('')}</g>`;
        return `<g data-elevation-bay="bay-${index + 1}" data-bay-role="${cubby.role}" data-bay-width="${w}">${backing}${[x, x + w - .75].map(px => rect({ x: px, y: 0, width: .75, depth: 108 }, 'divider')).join('')}${cubby.name==='child-1'?[0,1].map(i => rect({x:x+(w-14)/2+i*7.5,y:108-plan.shoeProxy.height,width:6.5,depth:plan.shoeProxy.height},'approach','data-elevation-boot="true"')).join(''):''}${text(center, 99, w<10?`${w}"`:`${w}" bay`, 'small')}${cubby.shelves.map(height => rect({ x: x + .75, y: 108 - height, width: w - 1.5, depth: .75 }, 'divider', `data-shelf-top="${height}"`)).join('')}${cubby.hookMounts.map(h => {
          const face = x+h.y-cubby.y, z = 108 - h.height, tip = face + h.direction * plan.hookProfile.projection;
          return `<path data-hook-height="${h.height}" data-hook-face="${h.face}" data-mount-position="${h.x},${h.y},${h.height}" d="M ${number(face)} ${number(z + 1)} V ${number(z - 1)} M ${number(face)} ${number(z)} H ${number(tip)} v -1" class="side-hook"/>`;
        }).join('')}${rect({x,y:90,width:w,depth:1.5},'wood-seat')}<title>${escape(cubby.occupation)}</title>${cubby.name==='child-1'||cubby.role==='adults'?rect({x:x+(cubby.role==='adults'?2.3:1.55),y:cubby.role==='adults'?37:58.6,width:6,depth:cubby.role==='adults'?48:26},'approach')+rect({x:x+w-(cubby.role==='adults'?8.3:7.55),y:cubby.role==='adults'?39.5:60,width:6,depth:cubby.role==='adults'?39.5:17},'approach'):''}${cubby.role==='adults'?rect({x:center-3,y:31.8-4.4,width:6,depth:4.4},'approach'):''}${text(center,cubby.role==='adults'?58:68,cubby.role==='adults'?'48″ coat':cubby.name==='child-1'?'Jacket':'','small')}${text(center,cubby.role==='adults'?64:74,cubby.role==='adults'?'+ coat / cap':cubby.name==='child-1'?'+ flat bag':'','small')}</g>`;
      }).join('') + plan.cubbies.filter(c=>c.role==='jacket').map(c=>rect({x:c.y-bench.y+2.3625,y:108-69.5,width:3.275,depth:31.5},'approach','data-elevation-light-jacket="folded"')).join('') + rect({ x: 0, y: 0, width: 88, depth: 5.5 }, 'divider') + text(44, 84, `Wood seat ${bench.height}" · tile below`, 'small') +
      text(44, 11, 'Shelf tops 76.2 / 86 / 96 · cap 108', 'small'),
      plan.cubbyBacking ? 'Vertical V-groove backing · 88″ bench' : '88 bench · one boot pair · cap on shelf', true, true);
    const enclosure = plan.closetEnclosure;
    // All storage shares the assumed 108-inch ceiling datum.
    const closetElevation = `<svg class="storage-elevation" xmlns="http://www.w3.org/2000/svg" viewBox="-8 -14 88 164" role="img" aria-label="Top closet · wall-to-wall built-in"><title>Top closet · wall-to-wall built-in</title>` +
      text(36, -6, 'Top closet · 72 W × 108 H', 'small') +
      rect({ x: leftFront.x, y: 0, width: leftFront.width, depth: 108 }, 'room-wall-finish', 'data-enclosure="left"') +
      rect({ x: rightFront.x, y: 0, width: rightFront.width, depth: 108 }, 'room-wall-finish', 'data-enclosure="right"') +
      rect({ x: openingLeft, y: 0, width: openingWidth, depth: enclosure.upperPanelHeight }, 'room-wall-finish', 'data-enclosure="ceiling"') +
      (singleCloset ? [openingLeft] : [3, 27]).map(x => rect({ x, y: 12, width: singleCloset ? openingWidth : 24, depth: enclosure.doorHeight }, 'cabinet-door', 'data-closet-leaf-height="96"')).join('') +
      (singleCloset ? [openingLeft + openingWidth - 2.5] : [24.5, 29.5]).map(x => `<circle cx="${x}" cy="60" r=".7" class="hook"/>`).join('') +
      layout.closetTrimPieces(plan).map(piece =>
        rect({ x: piece.x, y: enclosure.height - piece.bottom - piece.height, width: piece.width, depth: piece.height },
          'closet-trim-white', `data-closet-trim="${piece.id}"`)).join('') +
      text(openingLeft + openingWidth / 2, 39, singleCloset ? '36 × 96' : '24 + 24 × 96', 'small') +
      text(openingLeft + openingWidth / 2, 46, singleCloset ? 'Single · closed' : 'Solid doors · closed', 'small') +
      text(rightFront.x + rightFront.width / 2, 46, `${rightFront.width}" front`, 'small') +
      text(rightFront.x + rightFront.width / 2, 52, 'panel', 'small') +
      line(0, 0, 72, 0, 'door-leaf') + line(0, 108, 72, 108, 'door-leaf') +
      text(36, 116, '7" front + 36" door + 29" front', 'small') +
      text(36, 122, singleCloset ? '96" door + 12" fixed upper front' : '96" doors + 12" fixed upper front', 'small') +
      text(36, 128, `Inside: ${enclosure.clearWidth} W × ${enclosure.clearDepth} D clear`, 'small') +
      text(36, 134, 'ONLY shelf tops 6 / 84 · rod 72', 'small') +
      text(36, 140, 'Long coat 60 H · hem 10.5 · 22 D', 'small') +
      text(36, 146, 'Gaps .5/.5 D · 4.5 above low shelf', 'small') + '</svg>';
    const shoesElevation = elevation('Wire baskets · face toward garage', 38,
      rect({ x: 8.5, y: 0, width: 21, depth: 108 }, 'fixture') +
      plan.baskets.bottoms.map((h,i)=>{
        const y=108-h-plan.baskets.height;
        return `<g data-wire-basket="${i}">${rect({x:10.5,y,width:17,depth:7.3},'wire-basket')}${[12,15,18,21,24,27].map(x=>line(x,y,x,y+7.3,'wire-grid')).join('')}${text(19,y+4.8,plan.baskets.labels[i],'basket-label')}</g>`;
      }).join('') +
      plan.baskets.bottoms.slice(1).map((bottom,i)=>{
        const lowerTop=plan.baskets.bottoms[i]+plan.baskets.height;
        const gap=bottom-lowerTop;
        return `<g data-basket-gap="${number(gap)}">${vertical(108-bottom,108-lowerTop,4,`${number(gap)}"`)}</g>`;
      }).join('') +
      plan.baskets.shelfBottoms.map(h=>rect({x:9.25,y:108-h-.75,width:19.5,depth:.75},'divider',`data-basket-shelf-bottom="${h}"`)).join('') +
      rect({x:8.5,y:0,width:21,depth:5.5},'divider') +
      text(19,16,'Seasonal','small') + text(19,113,'18″ nominal rail gap','small'),
      `Bottom basket ${plan.baskets.bottoms[0]}″ above floor`, false, true)
      .replace('viewBox="-8 -14 54 150"','viewBox="-45 -14 128 216"')
      .replace('</svg>', [
        'Case 21 W × 16 D × 108 H; room footprint 16 X × 21 Y',
        'Inside 19.5 W × 15.25 D; .75 walls / .75 separate packers',
        'Slide mount gap 18 NOMINAL; wire BODY 17 W',
        'Planning 18 W × 14 D × 7.3 H; site 18 × 13.98 × 7.28',
        'Socks shelf widths: 19.5 inside / 18 between packers',
        `Bottoms ${plan.baskets.bottoms.join(' / ')}; ${number(plan.baskets.height + plan.baskets.gap)} pitch / ${plan.baskets.gap} gap`,
        `Top basket ${number(plan.baskets.bottoms.at(-1) + plan.baskets.height)}; shelf underside ${plan.baskets.shelfBottoms[0]}; 2 clear`,
        'customclosets.com · CC-A-LB5-18-713HC-CL',
        'Spec 01.100: 18/455mm rails; 17/430mm body',
        'Spec depth 13¾/351mm; height 7¼/185mm (roundings)',
        'Front hole 80mm back: room X12.8504; rear per template',
        '14 travel ASSUMED: front X15.75 → 29.75',
        'Entry / baskets SEQUENTIAL: ~4.75 gap is NOT passage',
        'Confirm SKU, actual rail template, anchorage, hook loads'
      ].map((s,i)=>i===7
        ? `<a href="https://customclosets.com/accessories/p/classic-18in-closet-wire-basket-in-chrome-midsize-7-3in-height/cc-a-lb-5-cl/cc-a-lb5-18-713hc-cl" target="_blank" rel="noopener noreferrer">${text(19,138+i*4.5,s,'small basket-source')}</a>`
        : text(19,138+i*4.5,s,'small')).join('')+'</svg>');
    // Section uses true plan depths; vertical separation is diagrammatic.
    const section = draft ? `<svg class="storage-elevation door-section" xmlns="http://www.w3.org/2000/svg" viewBox="-4 -6 92 44" role="img" aria-label="Closed door depth section"><title>Closed door depth section — inches, not selected hinge detail</title>${text(42,-1,'Closed leaf / casing section · y depths', 'small')}${rect({x:0,y:4,width:.75,depth:8},'fixture')}${rect({x:draft.doorInner,y:4,width:draft.leafThickness,depth:8},'cabinet-door')}${rect({x:draft.caseFront,y:17,width:.75,depth:5},'closure')}${line(draft.doorOuter,2,draft.doorOuter,24,'door-leaf')}${horizontal(.75,draft.doorInner,15,'23" minimum clear')}${text(56,7,'Inner 23.75 / center 24.625','small')}${text(56,13,'Outer = trim face 25.5 FLUSH','small')}${text(42,29,'Back .75 · case 24.75 · skin starts 24','small')}${text(42,35,'1.75 leaf · hinge/jamb rebate UNSELECTED','small')}</svg>` : '';
    return parts.join('\n') + `<div class="mudroom-elevations">${benchElevation}${closetElevation}${shoesElevation}${section}</div>`;
  }

  // Vector archive: five nested SVG viewports, never an HTML div in SVG XML.
  function renderStudySVG(plan, css)
  {
    const panels = renderPlan(plan).match(/<svg\b[\s\S]*?<\/svg>/g);
    const frames = [[0, 0, 790, 1065], [790, 0, 485, 700], [1275, 0, 440, 820], [1715, 0, 640, 1065], [790, 830, 925, 235]];
    const styles = (css.match(/\.mudroom-plan (?:\.[^{]+|text)\{[^}]+\}/g) || [])
      .filter(rule => plan.study || !/\.conflict|\.door-section/.test(rule))
      .join('\n').replace(/\.mudroom-plan /g, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="2355" height="1065" viewBox="0 0 2355 1065"><title>Mudroom version ${plan.study.version} · coordinated plan and three elevations</title><style>${styles}</style>${panels.map((panel, i) => {
      const [x, y, width, height] = frames[i];
      return panel.replace('<svg ', `<svg x="${x}" y="${y}" width="${width}" height="${height}" `);
    }).join('\n')}</svg>\n`;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { renderPlan, renderStudySVG };
  else
  {
    const target = document.getElementById('mudroom-plan');
    if (!target) throw new Error('Mudroom plan container is missing.');
    if (!layout)
    {
      target.textContent = 'The mudroom layout could not load. Please refresh the page.';
      target.setAttribute('role', 'alert');
      throw new Error('MudroomLayout dependency is missing.');
    }
    target.innerHTML = renderPlan(layout.create2DPlan());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
