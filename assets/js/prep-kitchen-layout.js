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
      broom: { x: .75, y: 71, bottom: 10, headWidth: 17, depth: 3, length: 38, panelX: .75, rotation: -Math.PI / 2, hookHeight: 47 },
      robotDock: { x: 169, y: 74.6, width: 13.4, depth: 18, height: 23.2,
        rotation: Math.PI / 2, footprintWidth: 18, footprintDepth: 13.4, front: 'negative-x',
        robotDiameter: 350 / 25.4, robotRendered: false, dockingVerified: false,
        firstShelfUnderside: 32, productVerified: false, upperAccessVerified: false },
      pantryShelves: { width: pantry.width, depth: pantry.depth, height: pantry.height, levels: [32, 46, 60, 74, 88, 100], capBottom: 107.25 }
    };
    // Finished hardwood top is zero (boards -.08 to 0). Cabinets retain
    // their own plinths; west shelf-wall base sits roomside of the backing.
    plan.baseboard = { height: 8, thickness: .75, bottom: 0, finish: 'white', profile: 'flat', quarterRound: false };
    const entrance = plan.openings.find(o => o.id === 'kitchen-passage');
    plan.entranceTrim = {
      side: 3.5, head: 5.5, projection: .75, finish: 'white',
      faces: [0, -plan.walls.west.thickness - .75],
      start: entrance.start, width: entrance.width, height: entrance.height,
      linerThickness: .75,
      roughStart: entrance.start - .75, roughWidth: entrance.width + 1.5,
      roughHeight: entrance.height + .75,
      capHeight: .75, capProjection: 1, capOverhang: .5
    };
    plan.baseboard.runs = baseboardRuns(plan);
    // Canonical storage/display envelopes, inches, shared by both renderers.
    // Manufacturer dimensions are not operating envelopes or owner purchases.
    const equipment = (id, label, model, x, y, width, depth, height, bottom, kind, source) =>
      ({ id, label, model, x, y, width, depth, height, bottom, kind, source, accessed: '2026-12-04', storageOnly: true });
    plan.equipment = [
      equipment('bissell-4329f', 'BISSELL 4329F', '4329F', 35.75, 77.75, 10.5, 10.8, 43.5, 0, 'vacuum', 'Owner image: unit only, 10 lb; tray and charging/service space unverified'),
      equipment('crockpot', 'CROCK-POT', 'CPSCRM20-BP', 51, 80.5, 9.9, 8.3, 7.9, 32.75, 'slow-cooker', 'https://www.crock-pot.com/slow-cookers/3-quart-under/crock-pot-2-quart-classic-slow-cooker-small-slow-cooker-black/SAP_2121313.html'),
      equipment('coffee-maker', 'COFFEE MAKER', 'Keurig K-Mini', 68, 78.1, 4.5, 11.3, 12.1, 32.75, 'coffee', 'https://www.keurig.com/Home-Coffee-Makers/K-Mini%C2%AE-Single-Serve-Coffee-Maker/p/K-Mini-Coffee-Maker'),
      equipment('vitamix', 'VITAMIX', 'E310', 134.6, .75, 8, 11, 18, 37, 'blender', 'https://www.vitamix.com/vr/en_us/products/e310'),
      equipment('air-fryer', 'AIR FRYER', 'Ninja AF181', 175, .75, 12.6, 16.3, 14.17, 37, 'air-fryer', 'https://www.sharkninja.com/ninja-air-fryer-pro-xl-6-in-1/AF181.html'),
      equipment('toaster', 'TOASTER', 'Cuisinart CPT-122', 24.725, .75, 11, 6.5, 7.2, 37, 'toaster', 'https://www.cuisinart.com/discontinued-2-slice-compact-toaster/CPT-122.html'),
      equipment('rice-cooker', 'RICE COOKER', 'Zojirushi NHS-06', 14.6, .75, 9.125, 7.5, 7.5, 37, 'rice-cooker', 'https://store.zojirushi.com/products/nhs'),
      equipment('mixer', 'MIXER', 'Hamilton Beach 63392', 143.6, .75, 14.4, 10.9, 14.5, 37, 'mixer', 'https://hamiltonbeach.com/7-speed-stand-mixer-4-quart-silver-63392')
    ];
    // Lower-half counter backsplash, excluding the white bank trim/sill.
    // Shared segments drive both views; nothing is added behind base cabinets.
    const bank = plan.openings.filter(o => o.id.startsWith('east-window'));
    const left = bank[0].start - 3.5, right = bank.at(-1).start + bank.at(-1).width + 3.5;
    const sillBottom = bank[0].sill - 1;
    const splashBottom = counter.bottom + counter.height, splashTop = plan.room.height / 2;
    const counterEnd = counter.x + counter.width;
    plan.backsplash = { x: 0, y: 0, width: counterEnd, depth: .5, bottom: splashBottom, height: splashTop - splashBottom,
      finish: 'warm-white 2 x 4 inch running-bond tile', color: '#F6F2E9',
      groutColor: '#D9D3C9', tileWidth: 4, tileHeight: 2, groutWidth: .0625,
      segments: [
        { x: 0, bottom: splashBottom, width: counterEnd, height: sillBottom - splashBottom },
        { x: 0, bottom: sillBottom, width: left, height: splashTop - sillBottom },
        { x: right, bottom: sillBottom, width: counterEnd - right, height: splashTop - sillBottom }
      ] };
    // South return butts the east tile and stops exactly at the counter front.
    plan.backsplash.wall = 'north';
    plan.backsplash.south = { wall: 'east', x: counterEnd - plan.backsplash.depth, width: .5, bottom: splashBottom, height: splashTop - splashBottom,
      segments: [
        { y: plan.backsplash.depth, depth: counter.y + counter.depth - plan.backsplash.depth, bottom: splashBottom, height: splashTop - splashBottom }
      ] };
    plan.backsplash.north = { wall: 'west', x: 0, width: .5,
      segments: [{ y: .5, depth: 25, bottom: splashBottom, height: splashTop - splashBottom }] };
    // Proxy faceplates only, not a circuit/spacing/GFCI design.
    plan.outlets = [40, 125, 160].map((x, i) =>
      ({ id: `backsplash-outlet-${i + 1}`, x, y: .5, bottom: 40.75, width: 2.75, depth: .25, height: 4.5 }));
    plan.outlets.push(
      { id: 'vacuum-charging-outlet', x: 18, y: 89.25, bottom: 15.75, width: 2.75, depth: .25, height: 4.5, wall: 'south' },
      { id: 'robot-charging-outlet', x: 163, y: 89.25, bottom: 11.75, width: 2.75, depth: .25, height: 4.5, wall: 'south' });
    // Stored envelopes only: actual shaped constituents must clear the trim.
    for (const e of plan.equipment.filter(e => e.bottom === 37)) e.y = .5;
    // Mixer column reaches above the sill; blender base does not.
    plan.equipment.find(e => e.id === 'mixer').y = .75;
    Object.assign(plan.equipment.find(e => e.id === 'air-fryer'), { x: .5, y: .5 });
    plan.equipment.find(e => e.id === 'rice-cooker').x = 13.6;
    plan.equipment.find(e => e.id === 'toaster').x = 23.225;
    plan.equipment.find(e => e.id === 'vitamix').x = 165.6;
    plan.equipment.find(e => e.id === 'mixer').x = 174.1;
    // Current SKU has an empty product-measurements array. Packaging is NOT
    // a verified assembled size: use its envelope provisionally, not old sizes.
    plan.storage.stepStool = { id: 'bolmen', label: 'BOLMEN STEP STOOL — PROVISIONAL SIZE', model: '805.949.45', x: 98.25,
      y: 74.75, width: 13.75, depth: 17.25, height: 9.75, bottom: 0,
      rotation: Math.PI / 2, footprintWidth: 17.25, footprintDepth: 13.75,
      color: '#81cbd2', colorName: 'light turquoise (screen approximation; sample pending)',
      material: 'Polypropylene, minimum 50% recycled', ratedWeightLb: 220,
      dimensionsVerified: false, dimensionBasis: 'provisional current-SKU packaging envelope, not assembled measurements',
      source: 'https://www.ikea.com/us/en/p/bolmen-step-stool-light-turquoise-80594945/', accessed: '2026-12-05', standingStepStool: true };
    plan.foodContainers = [
      ...[0, 1, 2].map(i => ({ id: `cereal-${i + 1}`, label: `CEREAL ${i + 1}`, kind: 'cereal',
        x: 50 + i * 10, y: 78, width: 9, depth: 3, height: 12, bottom: 46.75, rotation: Math.PI / 2, footprintWidth: 3, footprintDepth: 9, generic: true })),
      { id: 'oxo-spaghetti', label: 'OXO SPAGHETTI', kind: 'spaghetti', x: 87, y: 78,
        width: 4.1, depth: 4.1, height: 13, bottom: 46.75,
        model: 'POP Small Square Tall 2.3 qt', source: 'https://www.oxo.com/oxo-pop-container-small-square-tall-2-3-qt.html',
        accessed: '2026-12-05', storageOnly: true }
    ];
    plan.finishes.ceiling = plan.finishes.wall;
    plan.finishes.ceilingName = plan.finishes.wallName;
    plan.ceilingLights = [
      { id: 'general-light-1', x: 48, y: 48, diameter: 4, bottom: 107.875, height: .125, targetX: 48, targetY: 48, targetHeight: 0, intensity: 0, nominalIntensity: 3, angle: Math.PI / 3 },
      { id: 'general-light-2', x: 141, y: 48, diameter: 4, bottom: 107.875, height: .125, targetX: 141, targetY: 48, targetHeight: 0, intensity: 0, nominalIntensity: 3, angle: Math.PI / 3 },
      { id: 'sink-task-light', x: 94.5, y: 18, diameter: 3, bottom: 107.875, height: .125, targetX: 94.5, targetY: 12, targetHeight: 37, intensity: 0, nominalIntensity: 2.5, angle: Math.PI / 5 }
    ];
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
    plan.notes = [
      'Latest5 December5 standalone189 x90 x108 inches, east up. Flush compact counter-end groups: fryer.5–13.1, rice13.6–22.725, toaster23.225–34.225; blender165.6–173.6, mixer174.1–188.5. Full sizes, .5 static interbody gaps. Four rears tile.5; mixer rear.75 retains trim datum; side contacts north.5/south188.5. Plates40/125/160 between groups, plate.75/socket.79.',
      'STORAGE/DISPLAY ONLY: pull out/relocate for vents, heat, steam, lids and cords before powered use; manufacturer clearances pending.',
      'North/left wall broom unchanged: full17 head x0–3,z71–88,AFF10–12; handle to48, mirrored hook47. ONLY wet vac4329F10.5x10.8x43.5 moves to x35.75–46.25,z77.75–88.55,AFF0–43.5:1 inch before end panel47.25,.2 before base88.75. Outlet18–20.75 unchanged; cord/charging reach unverified. White8-inch base continuous, no relief. Lower left panel below72 remains omitted; upper shelves/panel unchanged, anchorage review pending.',
      'BOLMEN STEP STOOL light turquoise805.949.45, official IKEA US https://www.ikea.com/us/en/p/bolmen-step-stool-light-turquoise-80594945/ retrieved2026-12-05. PROVISIONAL packaging13.75W x17.25D x9.75H, assembled dimensions unverified. Complete group yaw90, footprint17.25 x13.75 at x98.25–115.5,z74.75–88.5, original centerx106.875;22.25 below32, .75 behind shelf74, .25 before base88.75,49.625 to pulls25.125. Nominal storage fit only, not physical fit proof. Rounded tread/open tapered base/grey feet retained. Retrieve into aisle before use; never stand beneath low shelf. Level dry floor per IKEA guide, away from windows/heat. Retrieval, high-shelf reach and occupied use unapproved; reconfirm actual dimensions.',
      'Three full9x3x12 cereal boxes rotate90 including prints:3x9 footprints at50/60/70,z78–87,top58.75,1.25 below60; narrow sides face aisle decreasing z. OXO13H closed-lid gap.25 REMOVE to open; six cans, coffee and Crock-Pot unchanged.',
      'Lights defaults OFF; checkbox toggles three actual spotlights and diffuser glow, preserving selection through orbit/modes/Reset. Ambient/daylight unchanged; no Camera menu. Near-shell cutaway hides walls/trim/windows only. 32 opaque white .5-inch wood compartment backs replace two global skins: four pantry bays x7 height segments plus four cleaning segments, stitched AFF0–108 at z89.5–90, joints behind shelves. All shelf cells and floor-access bays have solid backs independent of room walls and cutaway; shade is not a hole. White .75 jamb/head liners preserve FINISHED passage30x96; no threshold/sill. Framing, fabrication and electrical review pending. SW7036 walls/ceiling and all other stored equipment unchanged.',
      'DREAME STORAGE POSE ONLY: unchanged sideways dock169–187,z74.6–88; support153.375–154.125 blocks approach/docking/lid use. Never walk on shelves. Electrical/GFCI, hook/shelf loads/anchorage, fabrication, wet joints, product fit and occupied access require professional review. Whole-house and saved JSON untouched; local only, no deployment.'
    ].join(' ');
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
        covered.push([opening.start - plan.entranceTrim.side, opening.start + opening.width + plan.entranceTrim.side]);
      covered.sort((a, b) => a[0] - b[0]);
      let end = 0;
      for (const [a, b] of [...covered, [plan.room.depth, plan.room.depth]])
      {
        if (a > end) runs.push({ wall, x: wall === 'west' ? 0 : plan.room.width - t, y: end, width: t, depth: a - end });
        end = Math.max(end, b);
      }
    }
    // Compass-west/south wall is completely covered by floor-reaching
    // compartment backs, including cleaning. No room base over cabinet finish.
    // Exposed side-wall base above remains white, eight inches high.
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
