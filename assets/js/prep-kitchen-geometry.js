(function (root)
{
  'use strict';

  function build(THREE, layout, plan)
  {
    layout.validatePlan(plan);
    const group = new THREE.Group(), parts = [];
    const materials = {};
    for (const [key, color] of Object.entries({
      cabinet: plan.finishes.cabinetry, wall: plan.finishes.wall, counter: plan.finishes.countertop,
      white: plan.finishes.trim, shelving: '#F3EFE6', steel: plan.finishes.sink, gold: plan.finishes.hardware,
      glass: '#b8d5dc', grid: '#486f69', tile: '#d3c9b8',
      dark: '#292c2b', wood: '#c4a47b', woodLight: '#cbae88', woodDark: '#b99b77'
    })) materials[key] = new THREE.MeshStandardMaterial({
      color, roughness: key === 'gold' ? .3 : .65,
      metalness: key === 'steel' ? .15 : key === 'gold' ? .65 : 0,
      transparent: key === 'glass', opacity: key === 'glass' ? .45 : 1
    });

    let boundaryWall = null;
    function box(id, x, z, width, depth, bottom, height, finish = 'cabinet', target = group)
    {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width / 12, height / 12, depth / 12), materials[finish]);
      mesh.name = id;
      if (boundaryWall) mesh.userData.boundaryWall = boundaryWall;
      mesh.position.set((x + width / 2) / 12, (bottom + height / 2) / 12, (z + depth / 2) / 12);
      target.add(mesh); parts.push(mesh); return mesh;
    }

    // One-sided finish inspection surface, not a structural shell thickness.
    // Downward front face leaves the above-room model intentionally open.
    const ceilingShape = new THREE.Shape();
    ceilingShape.moveTo(0, 0);
    ceilingShape.lineTo(plan.room.width / 12, 0);
    ceilingShape.lineTo(plan.room.width / 12, plan.room.depth / 12);
    ceilingShape.lineTo(0, plan.room.depth / 12);
    ceilingShape.closePath();
    for (const fixture of plan.ceilingLights)
    {
      const hole = new THREE.Path();
      hole.absarc(fixture.x / 12, fixture.y / 12, fixture.diameter / 24, 0, Math.PI * 2, true);
      ceilingShape.holes.push(hole);
    }
    const ceiling = new THREE.Mesh(new THREE.ShapeGeometry(ceilingShape),
      new THREE.MeshStandardMaterial({ color: plan.finishes.ceiling, roughness: .65, side: THREE.FrontSide }));
    ceiling.name = 'ceiling-finish';
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = plan.room.height / 12;
    ceiling.userData = { finishInspectionSurface: true, structuralThicknessModeled: false };
    group.add(ceiling); parts.push(ceiling);

    // Illustrative 5-inch boards with staggered ends, not a flooring selection.
    box('floor', 0, 0, plan.room.width, plan.room.depth, -.16, .08, 'woodDark');
    for (let z = 0, row = 0; z < plan.room.depth; z += 5, row++)
      for (let x = -(row % 3) * 16; x < plan.room.width; x += 48)
      {
        const start = Math.max(0, x), end = Math.min(plan.room.width, x + 48);
        box(`hardwood-${row}-${start}`, start + .025, z + .025, end - start - .05,
          Math.min(5, plan.room.depth - z) - .05, -.08, .08,
          ['wood', 'woodLight', 'woodDark'][(row + Math.floor((x + 48) / 48)) % 3]);
      }
    const passage = plan.openings.find(opening => opening.id === 'kitchen-passage');
    const top = plan.walls.north.thickness, right = plan.walls.east.thickness, bottom = plan.walls.south.thickness, left = plan.walls.west.thickness;
    const windows = plan.openings.filter(opening => opening.id.startsWith('east-window')).sort((a, b) => a.start - b.start);
    const southWindow = plan.openings.find(opening => opening.id === 'south-window');
    const trim = plan.entranceTrim;
    boundaryWall = 'west';
    box('wall-west-north', -left, -top, left, top + trim.roughStart, 0, plan.room.height, 'wall');
    box('wall-west-south', -left, trim.roughStart + trim.roughWidth, left, plan.room.depth - trim.roughStart - trim.roughWidth, 0, plan.room.height, 'wall');
    let cursor = 0;
    boundaryWall = 'north';
    for (const window of windows)
    {
      if (window.start > cursor) box(`wall-north-${cursor}`, cursor, -top, window.start - cursor, top, 0, plan.room.height, 'wall');
      box(`wall-north-sill-${window.id}`, window.start, -top, window.width, top, 0, window.sill, 'wall');
      box(`wall-north-head-${window.id}`, window.start, -top, window.width, top, window.sill + window.height, plan.room.height - window.sill - window.height, 'wall');
      cursor = window.start + window.width;
    }
    if (cursor < plan.room.width) box('wall-north-end', cursor, -top, plan.room.width - cursor, top, 0, plan.room.height, 'wall');
    boundaryWall = 'east';
    box('wall-east-north', plan.room.width, -top, right, top + southWindow.start, 0, plan.room.height, 'wall');
    box('wall-east-south', plan.room.width, southWindow.start + southWindow.width, right, plan.room.depth - southWindow.start - southWindow.width, 0, plan.room.height, 'wall');
    box('wall-east-sill', plan.room.width, southWindow.start, right, southWindow.width, 0, southWindow.sill, 'wall');
    box('wall-east-head', plan.room.width, southWindow.start, right, southWindow.width, southWindow.sill + southWindow.height, plan.room.height - southWindow.sill - southWindow.height, 'wall');
    // The continuous seven-inch west exterior wall owns BOTH corner returns.
    // It is sectioned only in Top; side walls stop at z90 without duplicate tails.
    boundaryWall = 'south';
    box('wall-south', -left, plan.room.depth, plan.room.width + left + right, bottom, 0, plan.room.height, 'wall');
    boundaryWall = 'west';
    box('passage-head', -left, trim.roughStart, left, trim.roughWidth, trim.roughHeight, plan.room.height - trim.roughHeight, 'wall');
    // Finished faces stay z33/63 and AFF96. Full wall-depth liners touch,
    // rather than overlap, the face casings at x0/-5. No floor member.
    box('entrance-liner-left', -left, trim.roughStart, left, trim.linerThickness, 0, trim.height, trim.finish);
    box('entrance-liner-right', -left, trim.start + trim.width, left, trim.linerThickness, 0, trim.height, trim.finish);
    box('entrance-liner-head', -left, trim.roughStart, left, trim.roughWidth, trim.height, trim.linerThickness, trim.finish);
    trim.faces.forEach((x, i) => {
      const face = i === 0 ? 'interior' : 'front';
      box(`entrance-${face}-side-left`, x, trim.start - trim.side, trim.projection, trim.side, 0, trim.height, trim.finish);
      box(`entrance-${face}-side-right`, x, trim.start + trim.width, trim.projection, trim.side, 0, trim.height, trim.finish);
      box(`entrance-${face}-head`, x, trim.start - trim.side, trim.projection, trim.width + 2 * trim.side, trim.height, trim.head, trim.finish);
      if (trim.height + trim.head + trim.capHeight <= plan.room.height)
        box(`entrance-${face}-cap`, i === 0 ? 0 : -left - trim.capProjection,
          trim.start - trim.side - trim.capOverhang, trim.capProjection,
          trim.width + 2 * (trim.side + trim.capOverhang),
          trim.height + trim.head, trim.capHeight, trim.finish);
    });

    // All window parts use wall-tangent coordinates; the south assembly is
    // rotated once as a group. Opening dimensions remain nominal, not frames.
    function windowAssembly(opening, south = false)
    {
      boundaryWall = south ? 'east' : 'north';
      const assembly = new THREE.Group();
      assembly.name = `${opening.id}-assembly`;
      assembly.userData = { proxy: true, operation: opening.operation, productVerified: false, boundaryWall };
      group.add(assembly);
      if (south) { assembly.rotation.y = -Math.PI / 2; assembly.position.set(plan.room.width / 12, 0, 0); }
      const inset = opening.frameInset || 0;
      const a = opening.start + inset, w = opening.frameWidth || opening.width,
        b = opening.sill + inset, h = opening.frameHeight || opening.height;
      const part = (id, x, z, width, depth, bottom, height, finish = 'white') =>
        box(`${opening.id}-${id}`, x, z, width, depth, bottom, height, finish, assembly);
      part('glass', a + 1.75, -3.25, w - 3.5, .2, b + 1.75, h - 3.5, 'glass');
      part('frame-left', a, -4.25, 1.75, 2.5, b, h);
      part('frame-right', a + w - 1.75, -4.25, 1.75, 2.5, b, h);
      part('frame-bottom', a + 1.75, -4.25, w - 3.5, 2.5, b, 1.75);
      part('frame-top', a + 1.75, -4.25, w - 3.5, 2.5, b + h - 1.75, 1.75);
      part('jamb-left', a, -1.75, .5, 2.5, b + 1.75, h - 3.5);
      part('jamb-right', a + w - .5, -1.75, .5, 2.5, b + 1.75, h - 3.5);
      part('jamb-head', a, -1.75, w, 2.5, b + h - .5, .5);
      // Level return from the frame rail to the casing face, not a second
      // lowered shelf. Close the south frame's nominal RO inset as well.
      part('jamb-sill', opening.start, -1.75, opening.width, 2.5,
        opening.sill, b + 1.75 - opening.sill);
      if (opening.operation === 'crank')
      {
        part('operator', a + w / 2 - 2, -.5, 4, 1.5, b + 1, .75, 'steel');
        part('crank-arm', a + w / 2, .5, .5, 1.5, b + 1.2, .5, 'steel');
        part('crank-grip', a + w / 2, 1.5, 1.5, .5, b + 1.2, .65, 'steel');
        part('lock', a + 2, -.5, .5, .75, b + h / 2, 3, 'steel');
      }
      if (south)
      {
        const { start: a, width: w, sill: b, height: h } = opening;
        part('casing-left', a - 3.5, 0, 3.5, .75, b, h);
        part('casing-right', a + w, 0, 3.5, .75, b, h);
        part('casing-head', a - 3.5, 0, w + 7, .75, b + h, 3.5);
        part('casing-apron', a - 3.5, 0, w + 7, .75, b - 3.5, 3.5);
      }
    }
    windows.forEach(opening => windowAssembly(opening));
    windowAssembly(southWindow, true);
    boundaryWall = 'north';
    const first = windows[0], last = windows.at(-1), sill = first.sill, height = first.height;
    box('east-casing-left', first.start - 3.5, 0, 3.5, .75, sill, height, 'white');
    box('east-casing-right', last.start + last.width, 0, 3.5, .75, sill, height, 'white');
    windows.slice(0, -1).forEach((opening, index) =>
      box(`east-shared-mullion-${index}`, opening.start + opening.width, 0,
        windows[index + 1].start - opening.start - opening.width, .75, sill, height, 'white'));
    // Continuous flat lower casing: same face as sides/mullions, no stool lip.
    // Its underside still leaves eleven inches above counter top37.
    box('east-sill-edge', first.start - 3.5, 0, last.start + last.width - first.start + 7, .75, sill - 1, 1, 'white');
    for (const [id, bottom] of [['head', sill + height]])
      box(`east-casing-${id}`, first.start - 3.5, 0, last.start + last.width - first.start + 7, .75, bottom, 3.5, 'white');
    boundaryWall = null;
    const splash = plan.backsplash;
    materials.backsplash = new THREE.MeshStandardMaterial({ color: splash.color, roughness: .6 });
    // One procedural repeat shared by four slabs, not hundreds of tile meshes.
    // The dependency-free Node harness omits the browser-only texture.
    let tileTexture;
    if (typeof document !== 'undefined')
    {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = splash.color; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = splash.groutColor;
      const joint = 256 * splash.groutWidth / splash.tileWidth;
      ctx.fillRect(0, 0, 256, joint); ctx.fillRect(0, 128, 256, joint);
      ctx.fillRect(0, 0, joint, 128); ctx.fillRect(128, 128, joint, 128);
      tileTexture = new THREE.CanvasTexture(canvas);
      tileTexture.wrapS = tileTexture.wrapT = THREE.RepeatWrapping;
      tileTexture.colorSpace = THREE.SRGBColorSpace;
    }
    splash.segments.forEach((s, i) =>
    {
      const slab = box(`east-tile-backsplash-${i}`, s.x, splash.y, s.width, splash.depth, s.bottom, s.height, 'backsplash');
      slab.userData.tile = { width: splash.tileWidth, height: splash.tileHeight, grout: splash.groutWidth };
      if (tileTexture)
      {
        const map = tileTexture.clone();
        map.repeat.set(s.width / splash.tileWidth, s.height / (2 * splash.tileHeight));
        map.offset.set(s.x / splash.tileWidth, s.bottom / (2 * splash.tileHeight));
        slab.material = materials.backsplash.clone();
        // Box front (+z) uses x increasing and y increasing: continuous wall datum.
        slab.material.color.set('#FFFFFF'); slab.material.map = map;
      }
    });
    splash.south.segments.forEach((s, i) =>
    {
      // Same tangent-space assembly as the south window: local +z faces room.
      const assembly = new THREE.Group();
      assembly.rotation.y = -Math.PI / 2;
      assembly.position.set(plan.room.width / 12, 0, 0);
      group.add(assembly);
      const slab = box(`south-tile-backsplash-${i}`, s.y, 0, s.depth, splash.depth,
        s.bottom, s.height, 'backsplash', assembly);
      slab.userData.tile = { width: splash.tileWidth, height: splash.tileHeight, grout: splash.groutWidth };
      if (tileTexture)
      {
        const map = tileTexture.clone();
        map.repeat.set(s.depth / splash.tileWidth, s.height / (2 * splash.tileHeight));
        map.offset.set(s.y / splash.tileWidth, s.bottom / (2 * splash.tileHeight));
        slab.material = materials.backsplash.clone();
        slab.material.color.set('#FFFFFF'); slab.material.map = map;
      }
    });
    for (const outlet of plan.outlets)
    {
      box(outlet.id, outlet.x, outlet.y, outlet.width, outlet.depth, outlet.bottom, outlet.height, 'white');
      for (const offset of [1.1, 3])
        box(`${outlet.id}-socket-${offset}`, outlet.x + 1, outlet.wall === 'south' ? outlet.y - .04 : outlet.y + outlet.depth, .75, .04, outlet.bottom + offset, .4, 'dark');
    }
    splash.north.segments.forEach((s, i) => {
      const assembly = new THREE.Group();
      assembly.rotation.y = Math.PI / 2;
      group.add(assembly);
      // Local -x is world +z, local +z is world +x.
      const slab = box(`north-tile-backsplash-${i}`, -s.y - s.depth, 0, s.depth, splash.depth,
        s.bottom, s.height, 'backsplash', assembly);
      slab.userData.tile = { width: splash.tileWidth, height: splash.tileHeight, grout: splash.groutWidth };
      if (tileTexture) {
        const map = tileTexture.clone();
        map.repeat.set(s.depth / splash.tileWidth, s.height / (2 * splash.tileHeight));
        map.offset.set((-s.y - s.depth) / splash.tileWidth, s.bottom / (2 * splash.tileHeight));
        slab.material = materials.backsplash.clone();
        slab.material.color.set('#FFFFFF'); slab.material.map = map;
      }
    });
    const lights = [], ceilingFixtures = [];
    materials.lamp = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#000000', emissiveIntensity: 0, roughness: .6 });
    for (const fixture of plan.ceilingLights)
    {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(fixture.diameter / 24, fixture.diameter / 24, fixture.height / 12, 32), materials.lamp);
      mesh.name = fixture.id;
      mesh.userData.ceilingFixture = true;
      ceilingFixtures.push(mesh);
      mesh.position.set(fixture.x / 12, (fixture.bottom + fixture.height / 2) / 12, fixture.y / 12);
      group.add(mesh); parts.push(mesh);
      const light = new THREE.SpotLight('#fff1d6', fixture.intensity, 15, fixture.angle, .65, 2);
      light.name = `${fixture.id}-illumination`;
      light.userData.nominalIntensity = fixture.nominalIntensity;
      light.position.set(fixture.x / 12, fixture.bottom / 12 - .01, fixture.y / 12);
      light.target.position.set(fixture.targetX / 12, fixture.targetHeight / 12, fixture.targetY / 12);
      group.add(light, light.target); lights.push(light);
    }

    function pull(id, x, z, width, bottom, target)
    {
      box(`${id}-pull`, x + width / 2 - 2.5, z, 5, .5, bottom, .5, 'gold', target);
      for (const offset of [-2, 2])
        box(`${id}-mount-${offset}`, x + width / 2 + offset - .2, z - .5, .4, .5, bottom, .5, 'gold', target);
    }
    const run = plan.fixtures.filter(f => f.y === 0 && !['counter-run', 'sink-basin'].includes(f.id));
    for (const f of run)
    {
      const cabinet = new THREE.Group(); cabinet.name = f.id; group.add(cabinet);
      cabinet.userData = { proxy: true, nominalInches: [f.x, f.y, f.width, f.depth, f.height] };
      const part = (id, x, z, w, d, b, h, finish = 'cabinet') =>
        box(`${f.id}-${id}`, x, z, w, d, b, h, finish, cabinet);
      part('toe', f.x + .75, 0, f.width - 1.5, 21, 0, 4, 'dark');
      part('left', f.x, 0, .75, 23.25, 4, f.height - 4);
      part('right', f.x + f.width - .75, 0, .75, 23.25, 4, f.height - 4);
      part('bottom', f.x + .75, 0, f.width - 1.5, 23.25, 4, .75);
      part('back', f.x + .75, 0, f.width - 1.5, .5, 4.75, f.height - 4.75);
      if (f.id === 'dishwasher')
      {
        part('appliance-front', f.x + .125, 23.25, f.width - .25, .75, 4, 31.25, 'steel');
        part('control-strip', f.x + .25, 24, f.width - .5, .1, 32, 2, 'dark');
        pull(f.id, f.x, 24.625, f.width, 30.5, cabinet);
      }
      else if (f.id === 'sink-base')
      {
        part('false-front', f.x + .125, 23.25, f.width - .25, .75, 29.25, 6);
        for (let i = 0; i < 2; i++)
        {
          const x = f.x + i * f.width / 2 + .125;
          part(`door-${i}`, x, 23.25, f.width / 2 - .25, .75, 4.25, 24.75);
          pull(`${f.id}-door-${i}`, x, 24.625, f.width / 2 - .25, 26, cabinet);
        }
      }
      else
        for (const [i, b, h] of [[0, 4.25, 11.75], [1, 16.25, 11.75], [2, 28.25, 7]])
        {
          part(`drawer-${i}`, f.x + .125, 23.25, f.width - .25, .75, b, h);
          pull(`${f.id}-drawer-${i}`, f.x, 24.625, f.width, b + h - 2, cabinet);
        }
    }
    // Open cleaning access and ceiling-height pantry, with floor dock access.
    for (const f of plan.fixtures.filter(f => f.y >= 70))
    {
      const storage = new THREE.Group(); storage.name = f.id; group.add(storage);
      storage.userData = { proxy: true, equipmentFitVerified: false };
      const part = (id, x, z, w, d, b, h) => box(`${f.id}-${id}`, x, z, w, d, b, h, 'shelving', storage);
      // Separate half-inch wood backs for each box. Butt joints sit behind
      // shelf boards; no second global skin and no room-wall cutaway tags.
      const backCells = (bay, x, width, levels) => {
        for (let cell = 0; cell < levels.length - 1; cell++) {
          const panel = part(`back-${bay}-${cell}`, x, 89.5, width, .5,
            levels[cell], levels[cell + 1] - levels[cell]);
          panel.userData = { cabinetBack: true, bay, cell };
        }
      };
      const pantry = plan.fixtures.find(item => item.id === 'pantry-shelf');
      const cleaning = plan.storage.cleaningAlcove;
      const lowerHeight = f.id === 'pantry-shelf' ? f.height : cleaning.upperBottom;
      // Cleaning's lower left end is the room wall, not a projecting panel:
      // keep the full broom on x0 without burying its shaft in a .75 board.
      if (f.id === 'pantry-shelf') part('left', f.x, pantry.y, .75, pantry.depth, 0, lowerHeight);
      part('right', f.x + f.width - .75, pantry.y, .75, pantry.depth, 0, lowerHeight);
      if (f.id === 'pantry-shelf')
      {
        for (let bay = 0; bay < 4; bay++) {
          const x = bay === 0 ? f.x + .75 : f.x + f.width * bay / 4 + .375;
          const end = bay === 3 ? f.x + f.width - .75 : f.x + f.width * (bay + 1) / 4 - .375;
          backCells(bay, x, end - x, [0, ...plan.storage.pantryShelves.levels, f.height]);
        }
        for (let i = 1; i < 4; i++)
          part(`upright-${i}`, f.x + f.width * i / 4 - .375, f.y, .75, f.depth - .5, 0, f.height);
        // Four supported bays; open air between real shelf boards.
        for (const b of [...plan.storage.pantryShelves.levels, plan.storage.pantryShelves.capBottom])
          for (let i = 0; i < 4; i++)
          {
            const x = i === 0 ? f.x + .75 : f.x + f.width * i / 4 + .375;
            const end = i === 3 ? f.x + f.width - .75 : f.x + f.width * (i + 1) / 4 - .375;
            part(`shelf-${b}-${i}`, x, f.y, end - x, f.depth - .5, b, .75);
          }
      }
      else
      {
        // Full-height nominal pantry-depth end panels; 20-deep lower space is equipment
        // reservation, not a projecting vertical panel. Support sizing pending.
        part('left-upper', f.x, pantry.y, .75, pantry.depth, lowerHeight, f.height - lowerHeight);
        const returnLiner = part('left-return-backing', f.x, pantry.y, .75, pantry.depth, 0, lowerHeight);
        returnLiner.userData = { cabinetReturn: true };
        part('right-upper', f.x + f.width - .75, pantry.y, .75, pantry.depth, lowerHeight, f.height - lowerHeight);
        part('top', f.x + .75, pantry.y, f.width - 1.5, pantry.depth - .5, f.height - .75, .75);
        backCells(0, f.x + .75, f.width - 1.5, [0, ...cleaning.shelfLevels, f.height]);
        for (const b of cleaning.shelfLevels)
          part(`shelf-${b}`, f.x + .75, pantry.y, f.width - 1.5, pantry.depth - .5, b, .75);
        // Full17-inch head on the opposite x0 wall, hardware mirrored too.
        // Its z71 front projects3 beyond the panel74 into the open reserve.
        const broom = plan.storage.broom;
        box('broom-head-proxy', broom.x, broom.y, broom.depth, broom.headWidth, broom.bottom, 2, 'dark', storage);
        const shaftZ = broom.y + (broom.headWidth - .75) / 2;
        box('broom-handle-proxy', broom.panelX, shaftZ, .75, .75, broom.bottom + 2, broom.length - 2, 'wood', storage);
        box('broom-hook-mount', broom.panelX, shaftZ - .25, .25, 1.25, broom.hookHeight + 1, 1, 'steel', storage);
        box('broom-hook-arm', broom.panelX + .25, shaftZ - .25, .75, .25, broom.hookHeight, 1, 'steel', storage);
        box('broom-hook-tip', broom.panelX + .75, shaftZ - .25, .25, 1.25, broom.hookHeight, .25, 'steel', storage);
      }
    }
    const dock = plan.storage.robotDock;
    const dockPose = new THREE.Group(); dockPose.name = 'dreame-sideways-pose';
    dockPose.position.set((dock.x + dock.depth / 2) / 12, 0, (dock.y + dock.width / 2) / 12);
    dockPose.rotation.y = dock.rotation; group.add(dockPose);
    const dockMesh = box('dreame-dock-proxy', -dock.width / 2, -dock.depth / 2, dock.width, dock.depth, 0, dock.height, 'white', dockPose);
    dockMesh.userData = { ownerReportedEnvelope: true, productVerified: false, upperAccessVerified: false };
    box('dreame-dock-front', -dock.width / 2 + 1, -dock.depth / 2, dock.width - 2, .15, 2, 10, 'dark', dockPose);
    plan.baseboard.runs.forEach((run, i) => {
      const add = (suffix, x, z, w, d, b, h) => {
        const mesh = box(`wall-base-${i}${suffix}`, x, z, w, d, b, h, 'white');
        mesh.userData = { wall: run.wall, wallBase: true, boundaryWall: run.wall };
      };
      const r = run.relief, b = plan.baseboard.bottom, h = plan.baseboard.height;
      if (!r) add('', run.x, run.y, run.width, run.depth, b, h);
      else {
        add('-left', run.x, run.y, r.x - run.x, run.depth, b, h);
        add('-right', r.x + r.width, run.y, run.x + run.width - r.x - r.width, run.depth, b, h);
        add('-upper', r.x, run.y, r.width, run.depth, b + r.height, h - r.height);
        add('-relief', r.x, r.rear, r.width, run.y + run.depth - r.rear, b, r.height);
      }
    });
    const counter = plan.fixtures.find(fixture => fixture.id === 'counter-run');
    const basin = plan.fixtures.find(fixture => fixture.id === 'sink-basin');
    // Four slab pieces leave an actual opening, rather than a solid countertop
    // hidden beneath a raised metal block.
    box('counter-left', counter.x, 0, basin.x - counter.x, counter.depth, counter.bottom, counter.height, 'counter');
    box('counter-right', basin.x + basin.width, 0, counter.x + counter.width - basin.x - basin.width, counter.depth, counter.bottom, counter.height, 'counter');
    box('counter-back', basin.x, 0, basin.width, basin.y, counter.bottom, counter.height, 'counter');
    box('counter-front', basin.x, basin.y + basin.depth, basin.width, counter.depth - basin.y - basin.depth, counter.bottom, counter.height, 'counter');
    const b = counter.bottom + counter.height;
    box('sink-floor', basin.x, basin.y, basin.width, basin.depth, b - 8, .25, 'steel');
    box('sink-left', basin.x, basin.y, .25, basin.depth, b - 8, 8, 'steel');
    box('sink-right', basin.x + basin.width - .25, basin.y, .25, basin.depth, b - 8, 8, 'steel');
    box('sink-back', basin.x + .25, basin.y, basin.width - .5, .25, b - 8, 8, 'steel');
    box('sink-front', basin.x + .25, basin.y + basin.depth - .25, basin.width - .5, .25, b - 8, 8, 'steel');
    box('sink-drain', plan.sink.centerX - 1, basin.y + basin.depth / 2 - 1, 2, 2, b - 7.75, .05, 'dark');
    // Three separate geometric fixture concepts; not selected plumbing products.
    for (const f of plan.sinkHardware)
    {
      const base = box(`${f.id}-base`, f.x - f.width / 2, f.y - f.depth / 2, f.width, f.depth, b, .5, 'gold');
      base.userData = { sinkFixture: f.id, productVerified: false };
      const stem = f.id === 'faucet' ? .7 : .45;
      box(`${f.id}-stem`, f.x - stem / 2, f.y - stem / 2, stem, stem, b + .5, f.height - .5, 'gold');
      box(`${f.id}-spout`, f.x - stem / 2, f.y - stem / 2, stem, f.reach, b + f.height - .7, .7, 'gold');
      box(`${f.id}-outlet`, f.x - stem / 2, f.y + f.reach - stem / 2 - .7, stem, .7, b + f.height - 1.7, 1, 'gold');
      if (f.id !== 'soap')
        for (const side of f.id === 'drinking-water' ? [-1, 1] : [1])
          box(`${f.id}-lever-${side}`, f.x + side * (f.width / 2 + .3) - .2, f.y, .4, 1.5, b + .5, .4, 'gold');
    }

    // Simple recognizable silhouettes entirely inside the canonical envelopes.
    // No invisible full-size envelope meshes and no powered cords on shelves.
    function label(id, value, x, z, width, bottom, height, target)
    {
      if (typeof document === 'undefined' || !THREE.CanvasTexture) return;
      const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ede7db'; ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = '#202926'; ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(value, 256, 80, 490);
      const mesh = box(`${id}-label`, x, z, width, .015, bottom, height, 'white', target);
      mesh.material = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(canvas), roughness: .8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    }
    for (const e of plan.equipment)
    {
      const item = new THREE.Group(); item.name = e.id; item.userData = { equipment: e.id, ...e }; group.add(item);
      const part = (id, x, z, w, d, h, tall, finish = 'dark') =>
        box(`${e.id}-${id}`, e.x + x, e.y + z, w, d, e.bottom + h, tall, finish, item);
      const w = e.width, d = e.depth, h = e.height;
      if (e.kind === 'vacuum')
      {
        part('head', 0, 0, w, d, 0, 3, 'dark');
        part('body', 1, 2, w - 2, d - 3, 3, 18, 'steel');
        part('shaft', w / 2 - .45, d / 2, .9, .9, 21, h - 23, 'dark');
        part('grip', w / 2 - 2, d / 2, 4, 1, h - 2, 2, 'steel');
      }
      else if (e.kind === 'blender')
      {
        part('base', 0, 0, w, d, 0, 7, 'dark');
        part('jar', 1, 1, w - 2, d - 3, 7, h - 8, 'glass');
        part('lid', 1, 1, w - 2, d - 3, h - 1, 1, 'dark');
        part('handle', w - 1, d - 3, 1, 3, 9, 6, 'steel');
      }
      else if (e.kind === 'mixer')
      {
        part('foot', 0, 0, w, d, 0, 1, 'steel');
        part('column', 0, 0, w * .25, d * .7, 1, h - 2, 'cabinet');
        part('head', 0, 0, w, d * .65, h - 3, 3, 'cabinet');
        part('bowl', w * .35, d * .2, w * .65, d * .8, 1, h * .45, 'steel');
      }
      else
      {
        part('body', 0, 0, w, d, 0, h - .7, e.kind === 'coffee' || e.kind === 'air-fryer' ? 'dark' : 'steel');
        part('top', 0, 0, w, d, h - .7, e.kind === 'toaster' ? .68 : .7, e.kind === 'toaster' ? 'steel' : 'dark');
        if (e.kind === 'toaster')
          for (const x of [.2, .6]) part(`slot-${x}`, w * x, .5, w * .15, d - 1, h - .02, .02, 'dark');
        else if (e.kind === 'coffee')
          part('cup-recess', .5, 0, w - 1, .15, 1, h * .45, 'steel');
        else part('handle', w * .35, e.bottom === 37 ? d - .3 : 0, w * .3, .3, h * .35, .6, 'gold');
      }
      label(e.id, e.label, e.x + .15, e.bottom === 37 ? e.y + d - .015 : e.y, w - .3, e.bottom + 1, Math.min(1.3, h / 5), item);
    }
    const stool = plan.storage.stepStool, stoolGroup = new THREE.Group();
    stoolGroup.name = stool.id; stoolGroup.userData = { ...stool }; group.add(stoolGroup);
    materials.bolmen = new THREE.MeshStandardMaterial({ color: stool.color, roughness: .7 });
    materials.bolmenGrip = new THREE.MeshStandardMaterial({ color: '#9ddce0', roughness: .95 });
    materials.bolmenFeet = new THREE.MeshStandardMaterial({ color: '#737b7c', roughness: .95 });
    const step = (id, x, z, w, d, b, h, finish = 'bolmen') =>
      box(`bolmen-${id}`, x - stool.width / 2, z - stool.depth / 2, w, d, b, h, finish, stoolGroup);
    const sw = stool.width, sd = stool.depth, sh = stool.height;
    // One low moulded step, NOT seating geometry. Four tapered corner
    // supports and high perimeter skirt leave an open cutout base.
    for (const [i, right, back] of [[0,false,false],[1,true,false],[2,false,true],[3,true,true]]) {
      step(`foot-${i}`, right ? sw-2 : 0, back ? sd-2 : 0, 2, 2, 0, .3, 'bolmenFeet');
      const support=step(`support-${i}`,right ? sw-2.4 : .2,back ? sd-2.4 : .2,
        2.2,2.2,.3,sh-1.05);
      // Sloping moulded corners, not stacked blocks. The Node box harness
      // conservatively checks the untrimmed constituent bounds as well.
      const vertices=support.geometry.attributes?.position;
      if(vertices) {
        for(let v=0;v<vertices.count;v++) if(vertices.getY(v)>0) {
          vertices.setX(v,vertices.getX(v)*1.6/2.2+(right ? -.3 : .3)/12);
          vertices.setZ(v,vertices.getZ(v)*1.6/2.2+(back ? -.3 : .3)/12);
        }
        vertices.needsUpdate=true;support.geometry.computeVertexNormals();
      }
    }
    step('skirt-front', .8,.8,sw-1.6,.55,sh-3,2.25);
    step('skirt-back', .8,sd-1.35,sw-1.6,.55,sh-3,2.25);
    step('skirt-left', .8,1.35,.55,sd-2.7,sh-3,2.25);
    step('skirt-right', sw-1.35,1.35,.55,sd-2.7,sh-3,2.25);
    const round = (id,x,z,r,b,h,finish) => {
      const p=new THREE.Mesh(new THREE.CylinderGeometry(r/12,r/12,h/12,24),materials[finish]);
      p.name=`bolmen-${id}`; p.position.set((x-sw/2)/12,(b+h/2)/12,(z-sd/2)/12);
      stoolGroup.add(p);parts.push(p);
    };
    // Rounded rectangular single tread: rectangular cores + quarter-end
    // circles (overlap is intentional moulded joinery within the same item).
    step('tread-core',1.4,.8,sw-2.8,sd-1.6,sh-.75,.71);
    step('tread-cross',.8,1.4,sw-1.6,sd-2.8,sh-.75,.71);
    for (const x of [1.4,sw-1.4]) for(const z of [1.4,sd-1.4])
      round(`tread-corner-${x}-${z}`,x,z,.6,sh-.75,.71,'bolmen');
    for(let x=2;x<sw-1.5;x+=1.1) for(let z=2;z<sd-1.5;z+=1.1)
      round(`grip-${x}-${z}`,x,z,.12,sh-.04,.04,'bolmenGrip');
    stoolGroup.rotation.y = stool.rotation;
    stoolGroup.position.set((stool.x + stool.footprintWidth / 2)/12, stool.bottom/12,
      (stool.y + stool.footprintDepth / 2)/12);
    for (const f of plan.foodContainers) {
      const item = new THREE.Group(); item.name = f.id; item.userData = { ...f }; group.add(item);
      if (f.kind === 'cereal')
        box(`${f.id}-body`, f.x, f.y, f.width, f.depth, f.bottom, f.height, 'cabinet', item);
      else {
        box(`${f.id}-body`, f.x, f.y, f.width, f.depth, f.bottom, f.height-.75, 'glass', item);
        box(`${f.id}-lid`, f.x, f.y, f.width, f.depth, f.bottom+f.height-.75, .5, 'white', item);
        box(`${f.id}-button`, f.x+f.width/2-.5, f.y+f.depth/2-.5, 1, 1, f.bottom+f.height-.25, .25, 'white', item);
        for (let i=0;i<8;i++)
          box(`${f.id}-pasta-${i}`, f.x+.5+i*.4, f.y+1, .12, .12, f.bottom+.3, 10.5, 'woodLight', item);
      }
      label(f.id, f.label, f.x+.1, f.y, f.width-.2, f.bottom+2, 1.2, item);
      if (f.kind === 'cereal') {
        // Rotate every constituent, including the printed broad face, around
        // its original center, then relocate the new 3x9 footprint to x/y.
        const cx = (f.x + f.width / 2) / 12, cz = (f.y + f.depth / 2) / 12;
        for (const mesh of item.children) {
          mesh.position.x -= cx; mesh.position.z -= cz;
        }
        item.rotation.y = f.rotation;
        item.position.set((f.x + f.depth / 2) / 12, 0, (f.y + f.width / 2) / 12);
      }
    }
    for (const can of plan.cans)
    {
      const item = new THREE.Group(); item.name = `can-${can.id}`; item.userData = { cannedFood: true }; group.add(item);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(can.diameter / 24, can.diameter / 24, can.height / 12, 32), materials.steel);
      mesh.name = `can-${can.id}-body`;
      mesh.position.set((can.x + can.diameter / 2) / 12, (can.bottom + can.height / 2) / 12, (can.y + can.diameter / 2) / 12);
      item.add(mesh); parts.push(mesh);
      label(`can-${can.id}`, can.id.toUpperCase(), can.x + .1, can.y, can.diameter - .2, can.bottom + .3, Math.min(1.5, can.height - .5), item);
    }

    const grid = new THREE.Group(); grid.name = 'floor-grid'; group.add(grid);
    for (let x = plan.grid; x < plan.room.width; x += plan.grid)
      box(`grid-x-${x}`, x - .04, 0, .08, plan.room.depth, .025, .015, 'grid', grid);
    for (let z = plan.grid; z < plan.room.depth; z += plan.grid)
      box(`grid-z-${z}`, 0, z - .04, plan.room.width, .08, .025, .015, 'grid', grid);
    grid.visible = false;

    function setView(view)
    {
      // Only remove near shell walls in inspection views; fixtures and low
      // window geometry are never hidden to make conflicts appear resolved.
      for (const mesh of parts)
      {
        if (mesh.userData.wallBase)
          mesh.visible = mesh.userData.wall === 'south' ? view !== 'Top'
            : mesh.userData.wall !== 'west' || view !== 'Top';
        if (mesh.name === 'wall-south') mesh.visible = view !== 'Top';
        if (['wall-west-north', 'wall-west-south', 'passage-head'].includes(mesh.name))
          mesh.visible = view !== 'Top';
        // Backings are finish boards, not shell cutaways. Keep the existing
        // opaque panels in every view, including the equipment Top section.
        if (mesh.userData.cabinetBack)
          mesh.visible = true;
        // Top is an equipment inspection section, not a view of opaque caps.
        if (/^pantry-shelf-shelf-/.test(mesh.name))
          mesh.visible = view !== 'Top' || Number(mesh.name.split('-')[3]) === 32;
        if (/^cleaning-alcove-(shelf-|top$)/.test(mesh.name))
          mesh.visible = view !== 'Top';
      }
    }
    function updateCutaway(camera, target)
    {
      group.updateMatrixWorld(true);
      const position = group.worldToLocal(camera.getWorldPosition(new THREE.Vector3()));
      const aim = group.worldToLocal(target.clone());
      const w = plan.room.width / 12, d = plan.room.depth / 12;
      // Outside the finished room AND looking inward across that boundary.
      const hidden = {
        west: position.x < -.001 && aim.x >= -.001 && w / 2 - position.x > .001,
        east: position.x > w + .001 && aim.x <= w + .001 && position.x - w / 2 > .001,
        north: position.z < -.001 && aim.z >= -.001 && d / 2 - position.z > .001,
        south: position.z > d + .001 && aim.z <= d + .001 && position.z - d / 2 > .001
      };
      group.traverse(node => {
        if (node.userData.boundaryWall) node.visible = !hidden[node.userData.boundaryWall];
      });
    }
    function setCeilingLightsVisible(visible)
    {
      for (const fixture of ceilingFixtures) fixture.visible = visible;
      // Visibility is not a power control. Daylight is independent.
      for (const light of lights) light.intensity = 0;
      materials.lamp.emissiveIntensity = 0;
    }
    setCeilingLightsVisible(false);
    return { group, parts, lights, ceilingFixtures, grid, setView, updateCutaway, setCeilingLightsVisible };
  }

  const api = { build };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PrepKitchenGeometry = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
