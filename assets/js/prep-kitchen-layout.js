(function (root)
{
  'use strict';

  function createPlan()
  {
    const plan = {
      units: 'inches',
      grid: 12,
      room: { width: 189, depth: 90, height: 108 },
      walls: {
        north: { thickness: 7, type: 'exterior', compass: 'east', label: 'E | 7″ exterior' },
        east: { thickness: 7, type: 'exterior', compass: 'south', label: 'S | 7″ exterior' },
        south: { thickness: 7, type: 'exterior', compass: 'west', label: 'W | 7″ exterior' },
        west: { thickness: 5, type: 'shared-kitchen', compass: 'north', label: 'N | 5″ kitchen' }
      },
      openings: [
        { id: 'kitchen-passage', wall: 'west', start: 33, width: 30, height: 96, type: 'passage', label: 'Kitchen passage' },
        { id: 'east-window-1', wall: 'north', start: 37.5, width: 36, height: 48, sill: 49, type: 'window', label: 'East window', manufacturer: 'Andersen', series: '100 Series', material: 'Fibrex', windowStyle: 'picture', operation: 'fixed', dimensionBasis: 'nominal-study-opening', productVerified: false },
        { id: 'east-window-2', wall: 'north', start: 76.5, width: 36, height: 48, sill: 49, type: 'window', label: 'East window', manufacturer: 'Andersen', series: '100 Series', material: 'Fibrex', windowStyle: 'casement', operation: 'crank', dimensionBasis: 'nominal-study-opening', productVerified: false },
        { id: 'east-window-3', wall: 'north', start: 115.5, width: 36, height: 48, sill: 49, type: 'window', label: 'East window', manufacturer: 'Andersen', series: '100 Series', material: 'Fibrex', windowStyle: 'picture', operation: 'fixed', dimensionBasis: 'nominal-study-opening', productVerified: false },
        { id: 'south-window', wall: 'east', start: 30, width: 36, height: 72, sill: 25, type: 'window', label: 'South window', manufacturer: 'Andersen', series: '100 Series', material: 'Fibrex', windowStyle: 'casement', operation: 'crank', dimensionBasis: 'catalog-minimum-rough-opening', catalogSize: '3060', frameWidth: 35.5, frameHeight: 71.5, frameInset: .25, sizingVerified: true, productVerified: false }
      ],
      fixtures: [
        { id: 'counter-run', x: 0, y: 0, width: 189, depth: 25.5, height: 1.5, bottom: 35.5 },
        { id: 'sink-basin', x: 80.5, y: 4, width: 28, depth: 16, height: 1.5, bottom: 37 },
        { id: 'end-drawer-bank', x: 159, y: 0, width: 30, depth: 24, height: 35.5 },
        { id: 'entry-drawer-bank', x: 0, y: 0, width: 30, depth: 24, height: 35.5 },
        { id: 'left-drawer-bank', x: 30, y: 0, width: 24, depth: 24, height: 35.5 },
        { id: 'dishwasher', x: 54, y: 0, width: 24, depth: 24, height: 35.5 },
        { id: 'sink-base', x: 78, y: 0, width: 33, depth: 24, height: 35.5 },
        { id: 'right-drawer-bank', x: 111, y: 0, width: 24, depth: 24, height: 35.5 },
        { id: 'prep-base-1', x: 135, y: 0, width: 24, depth: 24, height: 35.5 },
        { id: 'cleaning-alcove', x: 0, y: 70, width: 48, depth: 20, height: 108 },
        { id: 'pantry-shelf', x: 48, y: 74, width: 141, depth: 16, height: 108 }
      ],
      sink: { x: 78, y: 4, width: 33, depth: 16, centerX: 94.5, bowl: '33-inch sink base centered on the east wall; 28-inch basin proxy; selected sink minimum 33-inch cabinet unverified' },
      finishes: { wall: '#D1C7B8', wallName: 'Sherwin-Williams Accessible Beige SW 7036 (screen approximation)', cabinetry: '#E6DECE', countertop: '#F4EFE5', trim: '#FFFFFF', sink: '#b9b0a0', hardware: '#b18a43', flooring: { material: 'hardwood', intent: 'Subtle natural hardwood planks in 2D and 3D; species, board size and installation unselected' } },
      appliances: {
        dishwasher: { width: 24, exposedFront: true },
        sink: { width: 28, depth: 16, cabinetWidth: 33, minimumCabinetWidth: 33, minimumCabinetVerified: false, proxy: true },
        noPrepCooktop: true
      }
    };
    const counter = plan.fixtures.find(f => f.id === 'counter-run');
    const pantry = plan.fixtures.find(f => f.id === 'pantry-shelf');
    const cleaning = plan.fixtures.find(f => f.id === 'cleaning-alcove');
    plan.aisle = {
      counterToPantryInches: pantry.y - (counter.y + counter.depth),
      counterToUtilityInches: cleaning.y - (counter.y + counter.depth),
      passageWidthInches: plan.openings.find(o => o.id === 'kitchen-passage').width
    };
    plan.storage = {
      cleaningAlcove: { width: 48, clearWidth: 46.5, depth: 20, height: 108, openFront: true,
        upperBottom: 72, shelfLevels: [72, 90, 100],
        contents: ['17-inch-head, 38-inch-long broom', 'Bissell 4329F upright vacuum'],
        equipmentFitVerified: false },
      broom: { x: 1, y: 86.5, bottom: 10, headWidth: 17, depth: 3, length: 38, backingY: 89.5, hookHeight: 47 },
      robotDock: { x: 169, y: 74.6, width: 13.4, depth: 18, height: 23.2,
        rotation: Math.PI / 2, footprintWidth: 18, footprintDepth: 13.4, front: 'negative-x',
        robotDiameter: 350 / 25.4, robotRendered: false, dockingVerified: false,
        firstShelfUnderside: 32, productVerified: false, upperAccessVerified: false },
      pantryShelves: { width: pantry.width, depth: pantry.depth, height: pantry.height, levels: [32, 46, 60, 74, 88, 100], capBottom: 107.25 }
    };
    // Finished hardwood top is zero (boards -.08 to 0). Cabinets retain
    // their own plinths; west shelf-wall base sits roomside of the backing.
    plan.baseboard = { height: 8, thickness: .75, bottom: 0, finish: 'white', profile: 'flat', quarterRound: false };
    plan.baseboard.runs = baseboardRuns(plan);
    // Canonical storage/display envelopes, inches, shared by both renderers.
    // Manufacturer dimensions are not operating envelopes or owner purchases.
    const equipment = (id, label, model, x, y, width, depth, height, bottom, kind, source) =>
      ({ id, label, model, x, y, width, depth, height, bottom, kind, source, accessed: '2026-12-04', storageOnly: true });
    plan.equipment = [
      equipment('bissell-4329f', 'BISSELL 4329F', '4329F', 24, 78.5, 10.5, 10.8, 43.5, 0, 'vacuum', 'Owner image: unit only, 10 lb; tray and charging/service space unverified'),
      equipment('crockpot', 'CROCK-POT', 'CPSCRM20-BP', 51, 80.5, 9.9, 8.3, 7.9, 32.75, 'slow-cooker', 'https://www.crock-pot.com/slow-cookers/3-quart-under/crock-pot-2-quart-classic-slow-cooker-small-slow-cooker-black/SAP_2121313.html'),
      equipment('coffee-maker', 'COFFEE MAKER', 'Keurig K-Mini', 68, 78.1, 4.5, 11.3, 12.1, 32.75, 'coffee', 'https://www.keurig.com/Home-Coffee-Makers/K-Mini%C2%AE-Single-Serve-Coffee-Maker/p/K-Mini-Coffee-Maker'),
      equipment('vitamix', 'VITAMIX', 'E310', 134.6, .75, 8, 11, 18, 37, 'blender', 'https://www.vitamix.com/vr/en_us/products/e310'),
      equipment('air-fryer', 'AIR FRYER', 'Ninja AF181', 175, .75, 12.6, 16.3, 14.17, 37, 'air-fryer', 'https://www.sharkninja.com/ninja-air-fryer-pro-xl-6-in-1/AF181.html'),
      equipment('toaster', 'TOASTER', 'Cuisinart CPT-122', 24.725, .75, 11, 6.5, 7.2, 37, 'toaster', 'https://www.cuisinart.com/discontinued-2-slice-compact-toaster/CPT-122.html'),
      equipment('rice-cooker', 'RICE COOKER', 'Zojirushi NHS-06', 14.6, .75, 9.125, 7.5, 7.5, 37, 'rice-cooker', 'https://store.zojirushi.com/products/nhs'),
      equipment('mixer', 'MIXER', 'Hamilton Beach 63392', 143.6, .75, 14.4, 10.9, 14.5, 37, 'mixer', 'https://hamiltonbeach.com/7-speed-stand-mixer-4-quart-silver-63392')
    ];
    // Full exposed east face, excluding the existing white bank trim/sill.
    // Shared segments drive both views; nothing is added behind base cabinets.
    const bank = plan.openings.filter(o => o.id.startsWith('east-window'));
    const left = bank[0].start - 3.5, right = bank.at(-1).start + bank.at(-1).width + 3.5;
    const sillBottom = bank[0].sill - 1, headTop = bank[0].sill + bank[0].height + 3.5;
    const counterEnd = counter.x + counter.width;
    plan.backsplash = { x: 0, y: 0, width: counterEnd, depth: .5, bottom: 37, height: 71,
      finish: 'warm-white 2 x 4 inch running-bond tile', color: '#F6F2E9',
      groutColor: '#D9D3C9', tileWidth: 4, tileHeight: 2, groutWidth: .0625,
      segments: [
        { x: 0, bottom: 37, width: counterEnd, height: sillBottom - 37 },
        { x: 0, bottom: sillBottom, width: left, height: headTop - sillBottom },
        { x: right, bottom: sillBottom, width: counterEnd - right, height: headTop - sillBottom },
        { x: 0, bottom: headTop, width: counterEnd, height: 108 - headTop }
      ] };
    // South return: butt the east tile at z.5, stop at pantry front74,
    // and leave the entire white casing/opening rectangle uncovered.
    plan.backsplash.wall = 'north';
    plan.backsplash.south = { wall: 'east', x: 188.5, width: .5, bottom: 37, height: 71,
      segments: [
        { y: .5, depth: 26, bottom: 37, height: 63.5 },
        { y: 69.5, depth: 4.5, bottom: 37, height: 63.5 },
        { y: .5, depth: 73.5, bottom: 100.5, height: 7.5 }
      ] };
    // Proxy faceplates only, not a circuit/spacing/GFCI design.
    plan.outlets = [44, 64, 117].map((x, i) =>
      ({ id: `backsplash-outlet-${i + 1}`, x, y: .75, bottom: 40.75, width: 2.75, depth: .25, height: 4.5 }));
    plan.cans = [
      { id: 'beans', x: 88, y: 81, diameter: 3, height: 4.4, bottom: 32.75 },
      { id: 'tomatoes', x: 94, y: 81, diameter: 4, height: 4.7, bottom: 32.75 },
      { id: 'soup', x: 101, y: 81, diameter: 2.7, height: 4, bottom: 32.75 },
      { id: 'tuna', x: 107, y: 81, diameter: 3.4, height: 1.8, bottom: 32.75 },
      { id: 'fruit', x: 122, y: 81, diameter: 3.4, height: 4.5, bottom: 32.75 },
      { id: 'corn', x: 129, y: 81, diameter: 3, height: 4.4, bottom: 32.75 }
    ];
    plan.sinkHardware = [
      { id: 'faucet', label: 'Main faucet', x: 94.5, y: 3, width: 2, depth: 2, height: 12, reach: 7.5 },
      { id: 'drinking-water', label: 'Hot/cold drinking water', x: 85, y: 2.5, width: 1.5, depth: 1.5, height: 8, reach: 5.5 },
      { id: 'soap', label: 'Deck soap dispenser', x: 104, y: 2.5, width: 1.5, depth: 1.5, height: 3, reach: 3.5 }
    ];
    Object.assign(plan.equipment[0], { weightLb: 10, dimensionBasis: 'owner-image-unit-only', trayVerified: false });
    plan.windowIntent = 'Andersen 100 Series Fibrex: east fixed picture / CENTER crank casement / fixed picture, nominal 36 x48 study openings, raised sill49/head97; reduced height preserves head, not verified product sizes. White sill edge48–49 leaves11 above counter37. Three faceplate proxies center43 AFF on solid backsplash; electrical spacing/circuits/GFCI pending, not approval. South single crank catalog3060: frame35.5 x71.5, minimum flanged RO36 x72, sill25/head97, frame25.25–96.75. Head casing100.5 below108 ceiling. Andersen 2024–25 single-casement chart pp1–2 retrieved2026-12-04; final handing/frame/flashing/order configuration pending. East units/joining, crank access and waterproof detail unverified.';
    plan.notes = 'Standalone 189 x90 x108 inches, east up; exterior walls7, north kitchen wall5; passage30 x96. Owner correction: no prep oven or microwave, no full-height end cabinet. Main-kitchen microwave future only; no placement authorized or modeled. Same east wall: drawers0/30 and30/24, exposed DW54/24 touching sink78/33, drawers111/24,135/24,159/30. All bases24 deep x35.5 high; five drawer banks30/24/24/24/30 total132, maximum33. Total189, no scribes; fabrication fit pending. Sink center94.5 unchanged. Continuous counter x0–189 top37 depth25.5, basin80.5–108.5. White shelving/trim distinct from ivory cabinetry; SW7036 walls. Cleaning open48 x20 reserve,16-deep white panels, broom17 x38 flat on backing89.5; ONE4329F, tray pending. Pantry141 x16 x108, panels74–90, actual boards15.5 deep at74–89.5, backing89.5–90; shelf undersides32/46/60/74/88/100. Cleaning fronts match74 throughout height. Sideways dock nominal13.4 W x18 D x23.2 H, footprint x169–187,y74.6–88; entrance faces negative x. Base gap.75, backing gap1.5, end-panel gap1.25, overhead8.8. Dock-only static aisle49.475 to base pulls25.125; closed-face pantry48.5/cleaning reserve44.5, passage30 limiting. Projections and occupied access are separate. Full350mm robot diameter13.78 exceeds dock width; no separate robot disk added. Centered robot envelope y74.410–88.190 leaves49.285 to base pulls; support x153.375–154.125 blocks direct side approach at y74–89.5. STORAGE POSE ONLY, docking/turning/lid access pending; preserve supports pending approved opening/support redesign. White flat wall base8 high x.75 thick from finished hardwood0, no quarter-round; exposed end runs start at counter depth25.5 and end at shelf front74, excluding passage33–63. Compass-west shelf wall (canonical south) has five scribed bays at z88.75–89.5, roomside of backing89.5–90; abuts sides/uprights. Cleaning base has lower3-inch relief x24–34.5 to z89.3 behind unchanged vacuum head; full8-inch white band above. West base visible in Room/Pantry; only Top cuts it with backing/upper shelves. Shelf loads/anchorage, hook, occupied retrieval, door/drawer motions and services require professional review. High shelves never walk-on. Local standalone only; saved layouts unchanged.';
    plan.notes += ' Candidate equipment, not purchases: north/left rice14.6–23.725 and toaster24.725–35.725; south/right Vitamix134.6–142.6, mixer143.6–158 and air fryer175–187.6. Other x positions unchanged; fryer leaves17 to mixer and .9 to south tile face188.5. All five y.75/bottom37: moved .25 rearward, sizes unchanged. Maximum depth16.3 leaves8.45 to counter front25.5. East tile x0–189,y0–.5,AFF37–108 excludes white bank trim/sill x34–155,AFF48–100.5. Matching south return x188.5–189,y.5–74,AFF37–108 excludes casing/opening y26.5–69.5 below100.5, stops at pantry panel front74, butts east tile with no overlap. Warm-white2x4 running bond,1/16 grout; no tile behind bases or shelving. Rear envelope gap.25 to east tile; blender envelope meets trim face.75 without positive overlap; actual constituent clearance checked separately. Outlets44/64/117, center43 unchanged, unobstructed. South casing begins z26.5 beyond appliances, base handles end25.125 and counter25.5: static gaps1.375 and1; crank reach/sweep pending. Finish concept only; substrate/joints/electrical review pending. Shelf Crock-Pot and K-Mini retained on32.75 top; coffee4.1 front/.1 rear,1.15 overhead; Crock-Pot6.5 front/.7 rear,5.35 overhead; six generic cans and three gold deck fixtures retained. All small appliances STORAGE/DISPLAY ONLY: pull forward or relocate before operation; static gaps are NOT operating clearances. Heat/steam/vents/lids/fill/cords unverified, no shelf operation. Plumbing/tank/filter/soap services and window hand access require review.';
    return plan;
  }

  function baseboardRuns(plan)
  {
    const t = plan.baseboard.thickness, runs = [];
    for (const wall of ['west', 'east'])
    {
      const covered = plan.fixtures.filter(f => (f.bottom || 0) < plan.baseboard.height)
        .filter(f => wall === 'west' ? f.x === 0 : f.x + f.width === plan.room.width)
        .map(f => [f.y >= 70 ? plan.room.depth - plan.storage.pantryShelves.depth : f.y,
          f.y === 0 ? Math.max(f.y + f.depth, plan.fixtures.find(item => item.id === 'counter-run').depth) : f.y + f.depth]);
      for (const opening of plan.openings.filter(o => o.wall === wall && o.type === 'passage'))
        covered.push([opening.start, opening.start + opening.width]);
      covered.sort((a, b) => a[0] - b[0]);
      let end = 0;
      for (const [a, b] of [...covered, [plan.room.depth, plan.room.depth]])
      {
        if (a > end) runs.push({ wall, x: wall === 'west' ? 0 : plan.room.width - t, y: end, width: t, depth: a - end });
        end = Math.max(end, b);
      }
    }
    // Compass WEST is canonical south (z90), not the x0 kitchen passage.
    // Scribe to each floor-reaching side/upright; backing front is z89.5.
    for (const f of plan.fixtures.filter(f => f.y >= 70))
    {
      const bays = f.id === 'pantry-shelf' ? 4 : 1;
      for (let i = 0; i < bays; i++)
      {
        const x = i === 0 ? f.x + .75 : f.x + f.width * i / bays + .375;
        const end = i === bays - 1 ? f.x + f.width - .75 : f.x + f.width * (i + 1) / bays - .375;
        const run = { wall: 'south', x, y: plan.room.depth - .5 - t, width: end - x, depth: t };
        // Keep the owner's vacuum pose: shallow lower relief behind its head.
        if (f.id === 'cleaning-alcove') run.relief = { x: 24, width: 10.5, height: 3, rear: 89.3 };
        runs.push(run);
      }
    }
    return runs;
  }

  function validatePlan(plan)
  {
    if (plan.units !== 'inches') throw new Error('Prep kitchen plan requires inches.');
    if (![plan.room.width, plan.room.depth, plan.room.height].every(value => Number.isFinite(value) && value > 0)) throw new Error('Invalid prep-kitchen room dimensions.');
    for (const fixture of plan.fixtures)
    {
      if (![fixture.x, fixture.y, fixture.width, fixture.depth, fixture.height].every(value => Number.isFinite(value)) || fixture.width <= 0 || fixture.depth <= 0 || fixture.height <= 0) throw new Error(`Invalid ${fixture.id} fixture.`);
      if (fixture.x < 0 || fixture.y < 0 || fixture.x + fixture.width > plan.room.width + 0.001 || fixture.y + fixture.depth > plan.room.depth + 0.001) throw new Error(`${fixture.id} extends outside the prep kitchen.`);
    }
    return plan;
  }

  function formatLength(inches)
  {
    const feet = Math.floor(inches / 12);
    const remainder = inches - feet * 12;
    const whole = Math.floor(remainder);
    const fraction = remainder - whole;
    let label = '';
    if (Math.abs(fraction - 0.5) < 0.001) label = whole ? `${whole} 1/2` : '1/2';
    else if (Math.abs(fraction - 0.25) < 0.001) label = whole ? `${whole} 1/4` : '1/4';
    else label = whole ? String(whole) : '0';
    return `${feet ? `${feet}' ` : ''}${label}"`;
  }

  const api = { createPlan, validatePlan, formatLength };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PrepKitchenLayout = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
