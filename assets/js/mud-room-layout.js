(function (root)
{
  'use strict';

  function createPlan()
  {
    const closetDepth = 24.75, clearDepth = 23, front = 25.5;
    const closetTrim = { sideWidth: 2.5, reveal: .125, projection: .75, headHeight: 5.5, beadHeight: .75, beadProjection: 1.2, capHeight: 1, capProjection: 1.5 };
    const leftChain = [94.125, 30, 31.875];
    const rightChain = [116, 36, 4];
    const bayWidths = [8, 20, 20, 20, 20];
    const plan = {
      units: 'inches',
      grid: 12,
      source: 'Owner 13-foot clear length revision; garage opening shifted 2 inches toward bottom, 4-inch return, December 2, 2026. Not an architect measurement.',
      sourceRoom: { width: 72, depth: 150.5 },
      sourceLeftChain: [88.625, 30, 31.875],
      orientation: 'Top east, right south, bottom west, left north; derived from the owner-confirmed top/east and right/south directions.',
      room: { width: 72, depth: leftChain.reduce((sum, length) => sum + length, 0) },
      dimensionChains: { left: leftChain, right: rightChain },
      sourceRightChain: [113.75, 36, 0.75],
      walls: {
        top: { thickness: 5, type: 'internal' },
        right: { thickness: 7, type: 'exterior' },
        bottom: { thickness: 7, type: 'exterior' },
        left: { thickness: 5, type: 'internal' }
      },
      openings: [
        { id: 'kitchen', wall: 'left', start: leftChain[0], width: leftChain[1], type: 'passage', label: 'Kitchen passage', height: 96 },
        { id: 'entry', wall: 'right', start: rightChain[0], width: rightChain[1], type: 'door', label: 'Door', height: 96,
          strikeRebate: { length: 3/32, depth: .875 } }
      ],
      fixtures: [
        { id: 'closet-back', x: 0, y: 0, width: 72, depth: .75, height: 108 },
        { id: 'closet-left-side', x: 0, y: .75, width: .75, depth: 23.25, height: 108 },
        { id: 'closet-right-side', x: 71.25, y: .75, width: .75, depth: 23.25, height: 108 },
        { id: 'closet-left-front', x: 0, y: closetDepth - .75, width: 7, depth: .75, height: 108 },
        { id: 'closet-right-front', x: 43, y: closetDepth - .75, width: 29, depth: .75, height: 108 },
        { id: 'bench', x: 50, y: 25.5, width: 22, depth: 88, height: 18 },
        { id: 'baskets', x: 0, y: 135, width: 16, depth: 21, height: 108 }
      ],
      cubbies: ['light-jacket', 'child-2', 'child-3', 'shared-adults', 'child-1'].map((name, index) => ({
        name, role: name === 'shared-adults' ? 'adults' : name === 'light-jacket' ? 'jacket' : 'child',
        x: 55, y: 25.5+bayWidths.slice(0,index).reduce((a,b)=>a+b,0), width: 17, depth: bayWidths[index],
        hooks: [70, 70, 50.4, 50.4],
        shelf: 76.2
      })),
      closetDoors: [
        { id: 'closet-single', x: 7, y: front, leaf: 36, closedAngle: 0, swing: 1, defaultAngle: 0, thickness: 1.75 }
      ],
      closetTrim,
      closetEnclosure: {
        width: 72, depth: closetDepth, height: 108,
        topClosure: { x: .75, y: .75, width: 70.5, depth: 23.25, bottom: 107.25, height: .75 },
        upperFront: { x: 7, y: closetDepth - .75, width: 36, depth: .75, bottom: 96, height: 12 },
        doorHeight: 96, upperPanelHeight: 12, strikeRelief: .0625,
        clearWidth: 70.5, clearDepth
      },
      closetShelfTops: [6,84],
      largeCoatProxy: { hangerSpan: 20, coatDepth: 22, thickness: 5, hem: 10.5, shoulderTop: 70, centerX: 25, centerY: .75 + clearDepth / 2 },
      storage: { seasonalShelf: 84, cap: 108, ceiling: 108 },
      baskets: {
        mountingWidth: 18, internalWidth: 19.5, internalDepth: 15.25,
        packer: .75, bodyWidth: 17, depth: 14, height: 7.3,
        travel: 14, frontMountOffset: 80 / 25.4,
        labels: ['Socks 1', 'Socks 2', 'Socks 3', 'Gloves', 'Hats', 'Spare'],
        gap: 3, floorClearance: 2
      },
      doors: [
        { id: 'entry-leaf', x: 72, y: rightChain[0] + rightChain[1], pivotOffset: -1.5, localDepthOffset: 1.5, leaf: 36, closedAngle: -Math.PI / 2, swing: -1, defaultAngle: 0 }
      ],
      notes: ''
    };
    plan.cubbies.forEach((cubby, index) => {
      cubby.occupation = cubby.role === 'adults' ? 'Two adult coats, one 48-inch fabric length; shelf cap' : cubby.role === 'jacket' ? 'One illustrative folded light jacket; no rigid hanger' : cubby.name === 'child-1' ? 'One sample jacket + right-divider bag' : 'Empty child bay; hooks retained';
      cubby.panelThickness = .75;
      cubby.clearWidth = cubby.depth - 1.5;
      cubby.shelves = [76.2, 86, 96];
      // Separate .75-inch side panels per nominal bay, including the two
      // touching panels at internal joints. Faces are measured from bay ends.
      cubby.hookMounts = cubby.hooks.map((height, hook) => ({
        face: hook % 2 ? 'end' : 'start',
        x: cubby.x + (cubby.width - .75) / 2,
        y: hook % 2 ? cubby.y + cubby.depth - .75 : cubby.y + .75,
        height,
        direction: hook % 2 ? -1 : 1
      }));
    });
    const firstBay=plan.cubbies[0];
    plan.cubbyJoint = { x:firstBay.x, y:closetDepth, width:firstBay.width,
      depth:firstBay.y-closetDepth, bottom:0, height:108 };
    plan.shoeProxy = { width: 14, depth: 16, height: 14, individualWidth: 6.5, gap: 1 };
    plan.hookProfile = { projection: 1.25, tip: .6 };
    plan.finishes = { wall: '#D1C7B8', closetLeaf: '#FAF9F5', storagePaint: '#B8C0AA', storagePaintStudy: 'Photo-inspired pale warm sage; screen approximation, not an identified or selected paint', seat: 'Warm golden-brown oak-like satin wood; original procedural longitudinal grain' };
    plan.cubbyBacking = { style: 'vertical-v-groove', nominalBoardWidth: 4, addedThickness: 0 };
    const pitch = plan.baskets.height + plan.baskets.gap;
    plan.baskets.bottoms = plan.baskets.labels.map((_, i) => Number((plan.baskets.floorClearance + i * pitch).toFixed(1)));
    const top = Number((plan.baskets.bottoms.at(-1) + plan.baskets.height).toFixed(1));
    plan.baskets.shelfBottoms = [Number((top + 2).toFixed(1)), 80];
    plan.study = { version: 31, status: 'Coordinated owner study', back: .75, leafThickness: 1.75,
      doorInner: 23.75, doorOuter: front, doorCenter: 24.625, trimFace: front, caseFront: closetDepth };
    plan.notes = [
      'Version 31 coordinated standalone 2D/3D. Vertical V-grooves routed .125 into the existing .75 back; no added projection or reduced 16.25 clear depth. Builder joinery concept, not a selected product. Accessible Beige SW7036 #D1C7B8 on ALL room walls, headers/returns/end faces AND closet enclosure back/side/front walls, including the surround above and beside its door; matching 2D finishes. Photo-inspired pale warm sage #B8C0AA cubbies and basket case only, approximate screen color, not identified photo paint. Doors/casing/baseboards white, ceiling unchanged, seat wood, baskets chrome; closet shelves/cap remain ivory. Physical samples needed. Both 36 x96 doors default closed.',
      'Fixed room72 x156 x108 assumed; source architect72 x150.5 separate. Kitchen94.125..124.125; entry116..152,return4.',
      'Custom site-built bays8/20/20/20/20 x17 nominal case depth,6.5/18.5 clear width x16.25 finished panel depth. Seat unchanged22 deep,front50; panels/shelves/cap/front frieze start55,5 behind seat (3 additional). Bench(50,25.5),88 long,end113.5,seat18/underside16.5. Real.75 joint scribe y24.75..25.5 closes closet-to-first-panel gap without reducing bay width or closing connected closet recess.',
      'Warm satin wood seat along88 run. Whole bay identities swapped: 8-inch light jacket at closet end y25.5..33.5; child-2 y33.5..53.5; child-3 y53.5..73.5; shared-adults y73.5..93.5; child-1 with ONE jacket/backpack sample and boots at garage entry y93.5..113.5. Twenty identical compact1.25 projection side hooks: upper70/lower50.4 both x63.125, midpoint of finished panel x55..71.25. Actual owner garments and selected hooks/load/blocking/reach require fit review.',
      'Two adult coats: first48 fabric collar-to-hem excluding hanging tab,collar71/hem23,hook70,5 above bench; second unchanged size. Bodies20 breadth x6 thick centered atx61 span51..71:4 proud of setback panel but within seat,NOT contained in16.25 case depth. Neck connects to centered upper hook. Pair separation3.4. Narrow jacket body18 x3.275 centered atx61.625 spans52.625..70.625,2.375 proud,within seat; .3625 side gaps to lower tips; supported neck/tab extends toward upper hook. No garment shrinking.',
      'Cap on76.2 shelf,boot pair14 x16 x14 below child-1 entry bay,sole x55.125..71.125 with.125 depth gaps. Cubby shelves76.2/86/96,cap108.',
      'White FAF9F5 closet leaf and casing,exactly matching garage leaf; enclosure walls Accessible Beige. Closet front7+36+29; leaf x7..43 centered in exposed50,minimum clear70.5 W x23 D,case24.75,leaf inner23.75/outer25.5.',
      'ONLY closet shelf tops6/84,rod72; illustrative60 fabric coat hem10.5,22 D,.5 front/back gaps.',
      'Corner accessory case(0,135),world16 X x21 Y footprint; unit21 W x16 D x108 H faces garage +X at x16. Inside19.5 W alongY x15.25 D alongX; separate.75 packers yield18 NOMINAL rail gap. Baskets static in viewer, no motion control.',
      `Six original chrome wire basket schematics: three socks,gloves,hats,spare; bottoms ${plan.baskets.bottoms.join('/')},7.3 H,17 body W,14 planning D and14 provisional full-extension travel. Floor gap2,vertical gaps3,top60.8,shelf undersides62.8/80,tops63.55/80.75. Packers stop at62.8. Lift-out clearance unverified.`,
      'Manufacturer nominal18 vs455mm rail spacing must follow delivered slide template; front mounting hole80mm from case front,rear per rail template.',
      'Actual SKU,mounting screws/support,lift-out clearance,reach and anti-tip anchorage require installer confirmation. Do not extend multiple loaded baskets without approved anchorage.',
      'Selected offset entry hinges/rated frame remain unverified. Stock casing/rear scribes retained.',
      'Aisle50 minus24 seated proxy leaves26; closet/first bay sequential use. Garage entry and baskets SEQUENTIAL USE: provisional14 travel puts basket front29.75,about4.75 from full-open leaf, not standing/passing clearance or permission to operate entry simultaneously. Not construction drawings or installation approval.'
    ].join(' ');
    plan.notes += ' Generic entry strike rebate 3/32 long x .875 deep below96 lies inside .125 casing reveal; nominal opening unchanged. Selected rated jamb detail unverified.';
    plan.study.fit = studyFit(plan);
    return validatePlan(plan);
  }

  function create2DPlan()
  {
    return createPlan();
  }

  function backingJoints(plan, cubby) {
    const boards = Math.max(2, Math.round(cubby.clearWidth / plan.cubbyBacking.nominalBoardWidth));
    return Array.from({length: boards - 1}, (_, i) => cubby.y + .75 + cubby.clearWidth * (i + 1) / boards);
  }

  function openingTrimPieces(plan, o) {
    const right=o.wall==='right', face=right?plan.room.width:0;
    const piece=(id,y,depth,bottom,height,width)=>({id,x:face-(right?width:0),y,width,depth,bottom,height});
    return [
      ...[o.start-3.625,o.start+o.width+.125].map(y=>piece(`leg-${y}`,y,3.5,0,o.height+.125,.75)),
      piece('head',o.start-3.625,o.width+7.25,o.height+.125,5.5,.75),
      piece('bead',o.start-4,o.width+8,o.height+.125,.75,1.2),
      piece('cap',o.start-4.375,o.width+8.75,o.height+5.625,1,1.5)
    ].map(p=>({...p,depth:Math.min(p.depth,plan.room.depth-p.y)}));
  }

  // Orthogonal subtraction of the unchanged stock entry trim. Shared by the
  // SVG seat and the real segmented mesh, including the upper bead/cap cuts.
  function scribeEntry(plan, part) {
    let pieces=[[part.x,part.y,part.bottom,part.width,part.depth,part.height]];
    for(const f of openingTrimPieces(plan,plan.openings.find(o=>o.id==='entry'))) {
      const c=[f.x,f.y,f.bottom,f.width,f.depth,f.height];
      pieces=pieces.flatMap(p=>{
        const low=[0,1,2].map(i=>Math.max(p[i],c[i]));
        const high=[0,1,2].map(i=>Math.min(p[i]+p[i+3],c[i]+c[i+3]));
        if(high.some((v,i)=>v<=low[i]+1e-9))return [p];
        const out=[],a=p.slice(0,3),b=a.map((v,i)=>v+p[i+3]);
        for(let axis=0;axis<3;axis++) {
          if(a[axis]<low[axis]){const end=b.slice();end[axis]=low[axis];out.push([...a,...end.map((v,i)=>v-a[i])]);a[axis]=low[axis];}
          if(b[axis]>high[axis]){const start=a.slice();start[axis]=high[axis];out.push([...start,...b.map((v,i)=>v-start[i])]);b[axis]=high[axis];}
        }
        return out;
      });
    }
    return pieces.map(p=>({x:p[0],y:p[1],bottom:p[2],width:p[3],depth:p[4],height:p[5]}));
  }

  function leafPolygon(door, angle)
  {
    const theta = door.closedAngle + door.swing * angle * Math.PI / 180;
    // Closet uses a front-edge pivot; the retained entry proxy is centered
    // on its hinge line. Match both real mesh conventions, not a fat buffer.
    const normal = { x: -Math.sin(theta), y: Math.cos(theta) };
    const end = leafEnd(door, angle), thickness = door.thickness || 1.75;
    const start = leafEnd({...door,leaf:0},angle);
    const low=door.id.startsWith('closet-')?-thickness:-thickness/2;
    const high=door.id.startsWith('closet-')?0:thickness/2;
    const offset=(p,d)=>({x:p.x+normal.x*d,y:p.y+normal.y*d});
    return [offset(start,low),offset(end,low),offset(end,high),offset(start,high)];
  }

  function clipToRect(polygon, r)
  {
    let points = polygon;
    for (const [axis, edge, sign] of [['x', r.x, 1], ['x', r.x + r.width, -1], ['y', r.y, 1], ['y', r.y + r.depth, -1]])
    {
      const input = points; points = [];
      input.forEach((b, i) => {
        const a = input[(i + input.length - 1) % input.length];
        const ai = (a[axis] - edge) * sign >= 0, bi = (b[axis] - edge) * sign >= 0;
        if (ai !== bi) {
          const t = (edge - a[axis]) / (b[axis] - a[axis]);
          points.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
        }
        if (bi) points.push(b);
      });
    }
    return points;
  }

  function studyFit(plan)
  {
    const bench = plan.fixtures.find(f => f.id === 'bench'), entry = plan.openings.find(o => o.id === 'entry');
    const overlap = Math.max(0, Math.min(bench.y + bench.depth, entry.start + entry.width) - Math.max(bench.y, entry.start));
    const sweeps = [...plan.closetDoors, ...plan.doors].map(door => {
      let worst = { door: door.id, angle: 0, area: 0, polygon: [] };
      for (let angle = 0; angle <= 90; angle += .5) {
        const polygon = clipToRect(leafPolygon(door, angle), bench);
        const area = Math.abs(polygon.reduce((sum, p, i) => {
          const q = polygon[(i + 1) % polygon.length]; return sum + p.x * q.y - q.x * p.y;
        }, 0)) / 2;
        if (area > worst.area) worst = { door: door.id, angle, area, polygon };
      }
      return worst;
    });
    return { availableRun: entry.start - bench.y, requestedRun: bench.depth,
      shortfall: Math.max(0, bench.depth - (entry.start - bench.y)), entryOverlap: overlap, sweeps };
  }

  function closetTrimPieces(plan)
  {
    const t = plan.closetTrim, e = plan.closetEnclosure;
    const openingLeft = plan.fixtures.find(f => f.id === 'closet-left-front');
    const openingRight = plan.fixtures.find(f => f.id === 'closet-right-front');
    const left = openingLeft.x + openingLeft.width - t.reveal - t.sideWidth;
    const right = openingRight.x + t.reveal + t.sideWidth;
    const headBottom = e.doorHeight + t.reveal;
    return [
      { id: 'left', x: left, y: e.depth, width: t.sideWidth, depth: t.projection, bottom: 0, height: headBottom },
      { id: 'right', x: right - t.sideWidth, y: e.depth, width: t.sideWidth, depth: t.projection, bottom: 0, height: headBottom },
      { id: 'head', x: left, y: e.depth, width: right - left, depth: t.projection, bottom: headBottom, height: t.headHeight },
      { id: 'bead', x: Math.max(0,left-.375), y: e.depth + t.projection, width: Math.min(50,right+.375)-Math.max(0,left-.375), depth: t.beadProjection - t.projection, bottom: headBottom, height: t.beadHeight },
      { id: 'cap', x: Math.max(0,left-.375), y: e.depth, width: Math.min(50,right+.375)-Math.max(0,left-.375), depth: t.capProjection, bottom: headBottom + t.headHeight, height: t.capHeight }
    ];
  }

  function leafEnd(door, angle)
  {
    if (!Number.isFinite(angle) || angle < 0 || angle > 90) throw new RangeError('Door angle must be between 0 and 90 degrees.');
    const theta = door.closedAngle + door.swing * angle * Math.PI / 180;
    return { x: door.x+(door.pivotOffset||0)+Math.cos(theta)*door.leaf-Math.sin(theta)*(door.localDepthOffset||0),
      y: door.y+Math.sin(theta)*door.leaf+Math.cos(theta)*(door.localDepthOffset||0) };
  }

  function validatePlan(plan)
  {
    if (plan.units !== 'inches' || !(plan.grid > 0) || ![plan.room.width, plan.room.depth].every(value => Number.isFinite(value) && value > 0)) throw new Error('Mudroom plan requires inches, a positive grid and valid clear dimensions.');
    for (const side of ['top', 'right', 'bottom', 'left'])
    {
      if (!plan.walls[side] || !Number.isFinite(plan.walls[side].thickness) || plan.walls[side].thickness <= 0) throw new Error(`Invalid ${side} wall thickness.`);
      const length = ['left', 'right'].includes(side) ? plan.room.depth : plan.room.width;
      const openings = plan.openings.filter(opening => opening.wall === side).sort((a, b) => a.start - b.start);
      let end = 0;
      for (const opening of openings)
      {
        if (![opening.start, opening.width].every(Number.isFinite) || opening.start < end || opening.width <= 0 || opening.start + opening.width > length) throw new Error(`Invalid or overlapping ${opening.id} opening.`);
        end = opening.start + opening.width;
      }
    }
    for (const opening of plan.openings)
    {
      if (!plan.walls[opening.wall]) throw new Error(`Unknown wall for ${opening.id}.`);
    }
    for (const [side, chain] of Object.entries(plan.dimensionChains))
    {
      if (!chain.every(length => Number.isFinite(length) && length > 0) || Math.abs(chain.reduce((sum, length) => sum + length, 0) - plan.room.depth) > 0.001) throw new Error(`${side} dimension chain does not reconcile with the clear room length.`);
    }
    for (const fixture of plan.fixtures)
    {
      if (![fixture.x, fixture.y, fixture.width, fixture.depth].every(Number.isFinite) || fixture.width <= 0 || fixture.depth <= 0) throw new Error(`Invalid ${fixture.id} footprint.`);
      if (fixture.x < 0 || fixture.y < 0 || fixture.x + fixture.width > plan.room.width + 0.001 || fixture.y + fixture.depth > plan.room.depth + 0.001) throw new Error(`${fixture.id} extends beyond the finished room.`);
    }
    return plan;
  }

  function wallSegments(plan)
  {
    validatePlan(plan);
    const segments = [];
    for (const [side, wall] of Object.entries(plan.walls))
    {
      const horizontal = ['top', 'bottom'].includes(side);
      let start = horizontal ? -plan.walls.left.thickness : 0;
      const end = horizontal ? plan.room.width + plan.walls.right.thickness : plan.room.depth;
      const openings = plan.openings.filter(opening => opening.wall === side).sort((a, b) => a.start - b.start);
      for (const stop of [...openings, { start: end, width: 0 }])
      {
        if (stop.start > start)
        {
          segments.push({
            side, type: wall.type, thickness: wall.thickness,
            x: horizontal ? start : side === 'left' ? -wall.thickness : plan.room.width,
            y: horizontal ? side === 'top' ? -wall.thickness : plan.room.depth : start,
            width: horizontal ? stop.start - start : wall.thickness,
            depth: horizontal ? wall.thickness : stop.start - start
          });
        }
        start = stop.start + stop.width;
      }
    }
    return segments;
  }

  function formatLength(inches)
  {
    if (!Number.isFinite(inches) || inches < 0) throw new RangeError('A dimension must be a non-negative number of inches.');
    const eighths = Math.round(inches * 8);
    const feet = Math.floor(eighths / 96);
    const remainder = eighths % 96;
    const whole = Math.floor(remainder / 8);
    const fraction = ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'][remainder % 8];
    const showWhole = whole > 0 || feet > 0;
    const inchText = fraction ? `${showWhole ? whole : ''}${showWhole ? ' ' : ''}${fraction}` : String(whole);
    return `${feet ? `${feet}' ` : ''}${inchText}"`;
  }

  // Generic strike-jamb pocket inside the existing .125 casing reveal.
  // Nominal opening remains fixed; selected rated assembly is not established.
  function wallSolids(plan) {
    const o=plan.openings.find(o=>o.id==='entry'), r=o.strikeRebate;
    return wallSegments(plan).flatMap(s=>{
      if(s.side!=='right'||Math.abs(s.y+s.depth-o.start)>1e-8)return [s];
      return [
        {...s,depth:s.depth-r.length},
        {...s,x:s.x+r.depth,y:o.start-r.length,width:s.width-r.depth,depth:r.length},
        {...s,y:o.start-r.length,width:r.depth,depth:r.length,bottom:o.height,height:plan.storage.ceiling-o.height}
      ];
    });
  }
  const api = { createPlan, create2DPlan, backingJoints, leafPolygon, studyFit, leafEnd, validatePlan, wallSegments, wallSolids, formatLength, closetTrimPieces, openingTrimPieces, scribeEntry };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MudroomLayout = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
