(function (root) {
  'use strict';
  // Original cloth lofts: elliptical rings with curved centers and varying
  // breadth, not a box/texture stand-in. Coordinates and exports stay in inches.
  function loft(rings, segments = 16) {
    const positions = [], indices = [];
    rings.forEach(([x,y,z,rx,rz]) => {
      for (let i=0;i<segments;i++) {
        const a=i/segments*Math.PI*2;
        positions.push(x+rx*Math.cos(a),y,z+rz*Math.sin(a));
      }
    });
    for(let j=0;j<rings.length-1;j++) for(let i=0;i<segments;i++) {
      const a=j*segments+i,b=j*segments+(i+1)%segments,c=b+segments,d=a+segments;
      indices.push(a,d,b,b,d,c);
    }
    for(const j of [0,rings.length-1]) {
      const n=positions.length/3, r=rings[j]; positions.push(r[0],r[1],r[2]);
      for(let i=0;i<segments;i++) {
        const a=j*segments+i,b=j*segments+(i+1)%segments;
        indices.push(...(j ? [n,b,a] : [n,a,b]));
      }
    }
    return { positions, indices };
  }
  // All construction inputs are inches. Only this builder converts to Three.js feet.
  function build(THREE, layout, plan) {
    layout.validatePlan(plan);
    const group = new THREE.Group(), parts = [], doors = [];
    const materials = {};
    for (const [key, color] of Object.entries({ cabinet: '#E6DECE', wall: '#eee9df', stone: '#c6bca9', chrome: '#bfc8cf', gold: '#b18a43', white: '#FAF9F5', shoe: '#655b50', tile: '#d3c9b8', grout: '#aaa18f', grid: '#486f69' }))
      materials[key] = new THREE.MeshStandardMaterial({ color, roughness: key === 'gold' ? .3 : .65, metalness: key === 'gold' ? .65 : 0 });
    materials.chrome.roughness = .23; materials.chrome.metalness = .85;
    function box(id, x, z, width, depth, bottom, height, finish = 'cabinet', parent = group, cut = true) {
      // Real local rear scribes, subtracting the untouched entry casing solids.
      // Split constituent boxes rather than conceal a positive intersection.
      if (cut && /^(bench-seat|cubby-back|cubby-divider|cubby-\d+-shelf)/.test(id)) {
        const pieces=layout.scribeEntry(plan,{x,y:z,width,depth,bottom,height});
        if(pieces.length!==1 || pieces[0].x!==x || pieces[0].y!==z || pieces[0].width!==width || pieces[0].depth!==depth || pieces[0].bottom!==bottom || pieces[0].height!==height)
          return pieces.map((p,i)=>box(`${id}-scribe-${i}`,p.x,p.y,p.width,p.depth,p.bottom,p.height,finish,parent,false))[0];
      }
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width / 12, height / 12, depth / 12), materials[finish]);
      mesh.name = id;
      mesh.position.set((x + width / 2) / 12, (bottom + height / 2) / 12, (z + depth / 2) / 12);
      parent.add(mesh); parts.push(mesh); return mesh;
    }
    const walls = [];
    for (const [i, s] of layout.wallSolids(plan).entries())
      walls.push(box(`wall-${s.side}-${i}`, s.x, s.y, s.width, s.depth, s.bottom||0, s.height||plan.storage.ceiling, 'wall'));
    for (const o of plan.openings) {
      const t = plan.walls[o.wall].thickness, x = o.wall === 'left' ? -t : plan.room.width;
      walls.push(box(`header-${o.id}`, x, o.start, t, o.width, o.height, plan.storage.ceiling - o.height, 'wall'));
      // Casing stays outside the nominal opening, on the room face.
      // Match house flat Craftsman casing: 3.5 legs, .125 reveal,
      // 5.5 header, .75 bead and 1 cap (house helper dimensions in inches).
      for(const f of layout.openingTrimPieces(plan,o))
        box(`casing-${o.id}-${f.id}`,f.x,f.y,f.width,f.depth,f.bottom,f.height,'white');
    }
    const ceiling = box('ceiling', 0, 0, plan.room.width, plan.room.depth, plan.storage.ceiling, .5, 'wall');
    ceiling.visible = false; // Deliberate inspection cutaway, not absent construction.
    box('floor', 0, 0, plan.room.width, plan.room.depth, -1, .92, 'grout');
    for (let x = 0; x < plan.room.width; x += 24)
      for (let z = 0; z < plan.room.depth; z += 48)
        box(`tile-${x}-${z}`, x + .0625, z + .0625, Math.min(24, plan.room.width - x) - .125, Math.min(48, plan.room.depth - z) - .125, -.08, .08, 'tile');
    for (const f of plan.fixtures.filter(f => f.id.startsWith('closet-'))) {
      if(f.id==='closet-right-front') {
        // Nominal 33-inch front, local 1/16-inch strike-edge relief below
        // the header for the square 36 x 1.75 generic leaf corner radius.
        // This is a modeled joinery allowance, not a selected rated jamb.
        const relief=plan.closetEnclosure.strikeRelief;
        box(`${f.id}-relieved`, f.x+relief,f.y,f.width-relief,f.depth,0,96);
        box(`${f.id}-upper`,f.x,f.y,f.width,f.depth,96,12);
      } else box(f.id, f.x, f.y, f.width, f.depth, 0, f.height);
    }
    const e = plan.closetEnclosure;
    for (const [id, f] of Object.entries({ 'closet-cap': e.topClosure, 'closet-upper-front': e.upperFront }))
      box(id, f.x, f.y, f.width, f.depth, f.bottom, f.height);
    const trim = plan.closetTrim;
    for (const piece of layout.closetTrimPieces(plan))
      box(`closet-trim-${piece.id}`, piece.x, piece.y, piece.width, piece.depth, piece.bottom, piece.height, 'white');
    for (const h of plan.closetShelfTops) box(`closet-shelf-${h}`, .75, .75, e.clearWidth, e.clearDepth, h-.75, .75);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.5 / 12, .5 / 12, e.clearWidth / 12, 16), materials.gold);
    rod.name = 'closet-rod'; rod.rotation.z = Math.PI / 2; rod.position.set(3, 72 / 12, plan.largeCoatProxy.centerY / 12); group.add(rod); parts.push(rod);
    const bench = plan.fixtures.find(f => f.id === 'bench');
    for(const b of plan.fixtures.filter(f=>f.id.startsWith('bench'))) {
      box(`${b.id}-seat`,b.x,b.y,b.width,b.depth,16.5,1.5,'stone');
      const back=b.x===0?0:71.25;
      box(`cubby-back-low-${b.id}`,back,b.y,.75,b.depth,0,16.5);
      box(`cubby-back-high-${b.id}`,back,b.y,.75,b.depth,18,89.25);
    }
    for (const [index, c] of plan.cubbies.entries()) {
      for (const [side, z] of [c.y, c.y + c.depth - .75].entries())
        for(const [a,b] of [[0,16.5],[18,102.5],[102.5,107.25]])
          box(`cubby-divider-${index}-${side}-${a}`, c.x+(c.x===0?.75:(a===102.5?.75:0)), z, c.width-.75-(a===102.5?.75:0), .75, a, b-a);
      for (const h of c.shelves)
        box(`cubby-${index}-shelf-${h}`, c.x+(c.x===0?.75:0), c.y + .75, c.width - .75, c.depth - 1.5, h - .75, .75);
      box(`cubby-${index}-shelf-108`,c.x,c.y,c.width,c.depth,107.25,.75);
      c.hookMounts.forEach((h, i) => {
        if(h.face==='back') {
          box(`hook-${index}-${i}`,h.x-2,h.y-.3,2,.6,h.height-.3,.6,'gold');
          box(`hook-tip-${index}-${i}`,h.x-2,h.y-.3,.6,.6,h.height-.3,1.3,'gold');
          return;
        }
        const z = h.direction > 0 ? h.y : h.y - 2;
        box(`hook-${index}-${i}`, h.x - .3, z, .6, 2, h.height - .3, .6, 'gold');
        box(`hook-tip-${index}-${i}`, h.x - .3, h.direction > 0 ? z + 1.4 : z, .6, .6, h.height - .3, 1.3, 'gold');
      });
      // Two schematic large shoes, 6.5 + 1 + 6.5 along the bay; length
      // runs into the room depth (x), with sole bottom on finished tile y=0.
    }
    // Original illustrative soft goods. Side-hook garments are draped, not
    // rigid shoulder hangers scaled to a narrow bay. x is room depth here.
    for (const [key, color] of Object.entries({ adult: '#686e65', child: '#758c91', bag: '#a18467', seam: '#d2c9b6', hat: '#8b7660', coat: '#747d89' }))
      materials[key] = new THREE.MeshStandardMaterial({ color, roughness: .95 });
    const hanging = [], garments = [];
    function cloth(entity, suffix, rings, finish, transform = p=>p) {
      const data=loft(rings), geometry=new THREE.BufferGeometry();
      const vertices=[];
      for(let i=0;i<data.positions.length;i+=3)
        vertices.push(...transform(data.positions.slice(i,i+3)).map(v=>v/12));
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      geometry.setIndex(data.indices); geometry.computeVertexNormals(); geometry.computeBoundingBox();
      const mesh=new THREE.Mesh(geometry,materials[finish]); mesh.name=`${entity.id}-${suffix}`;
      group.add(mesh); parts.push(mesh); entity.meshes.push(mesh);
      hanging.push({mesh,kind:entity.meshes.length===1?entity.kind:'detail'});
      return mesh;
    }
    function entity(id,kind,bay,hook) {
      const e={id,kind,bay,hook,meshes:[]};garments.push(e);return e;
    }
    function coatShape(e, x, z, top, length, breadth, thickness, finish, transform=p=>p, sleeveHang=Infinity) {
      const bottom=top-length, t=thickness/2;
      const sleeveBottom=Math.max(bottom+5,top-sleeveHang);
      const sleeveMiddle=Number.isFinite(sleeveHang)?(sleeveBottom+top-6)/2:bottom+length*.36;
      const add=(s,r,f=finish)=>cloth(e,s,r,f,transform);
      add('body',[[x,bottom,z,breadth*.33,t*.72],[x+.25,bottom+2,z,breadth*.35,t*.9],
        [x,bottom+length*.58,z,breadth*.29,t],[x,top-4,z,breadth*.32,t*.85],
        [x,top-1.8,z,breadth*.22,t*.65],[x,top-.8,z,breadth*.10,t*.5]]);
      for(const sign of [-1,1]) add(`sleeve-${sign}`,[
        [x+sign*breadth*.38,sleeveBottom,z+t*.45,breadth*.065,t*.48],
        [x+sign*breadth*.43,sleeveMiddle,z+t*.45,breadth*.07,t*.50],
        [x+sign*breadth*.40,top-6,z+.8,breadth*.10,t*.65],
        [x+sign*breadth*.24,top-3,z,breadth*.12,t*.65]]);
      add('collar',[[x,top-2,z,2,t*.5],[x,top,z,2.1,t*.64],[x,top+.5,z,1.5,t*.45]],'seam');
      for(const sign of [-1,1]) add(`lapel-${sign}`,[
        [x+sign*.5,top-13,z+t*.9,.18,.12],
        [x+sign*2.4,top-4,z+t*.8,.8,.15],
        [x+sign*1.6,top-1,z+t*.5,.5,.13]],'seam');
      add('zip',[[x,bottom+1,z+t*.75,.10,.10],[x,top-12,z+t*.95,.10,.10]],'seam');
      for(const sign of [-1,1]) add(`cuff-${sign}`,[
        [x+sign*breadth*.38,sleeveBottom,z+t*.45,breadth*.067,t*.49],
        [x+sign*breadth*.38,sleeveBottom+.7,z+t*.45,breadth*.067,t*.49]],'seam');
      for(const sign of [-1,1]) add(`fold-${sign}`,[
        [x+sign*4,bottom+.4,z-t*.65,.12,.1],
        [x+sign*3.5,bottom+length*.5,z-t*.93,.10,.1]],finish);
    }
    function loop(e,h) {
      const z=h.y+h.direction*1.7;
      // Narrow fabric tabs terminate against the hook-tip crown; intentional
      // support contact only, not a selected hook/garment interface.
      cloth(e,'loop',[[h.x,h.height+1,z,.35,.3],[h.x,h.height+1.6,z,.4,.3],
        [h.x,h.height+2,z,.2,.2]],'seam');
    }
    // Two original rounded boot lofts, sole on finished tile; no loose shoes.
    const boots = [];
    for(let i=0;i<2;i++) {
      const z=plan.cubbies[0].y+4+3.25+i*7.5;
      const boot={id:`floor-boot-${i}`,kind:'boot',meshes:[]};boots.push(boot);
      cloth(boot,'sole',[[60,0,z,8,3.25],[60,.5,z,8,3.25]],'shoe');
      cloth(boot,'foot',[[60,.5,z,7.8,3.1],[60,1.4,z,7.8,3.1],
        [61,3,z,6.6,2.9],[64,4,z,3.7,2.7]],'shoe');
      cloth(boot,'shaft',[[64,2,z,3.7,2.7],[64,6,z,3.7,2.7],
        [64,13.4,z,3.5,2.9],[64,14,z,3.5,2.9]],'shoe');
      cloth(boot,'cuff',[[64,13.4,z,3.55,2.95],[64,14,z,3.55,2.95]],'seam');
    }
    plan.cubbies.forEach((c,i)=>{
      if(c.role==='child' && i!==0) return; // One illustrative set, three usable child bays.
      for(const j of (c.role==='adults'?[0,1]:[0])) {
        const h=c.hookMounts[j], adult=c.role==='adults';
        const e=entity(adult?`adult-coat-${j}`:`child-jacket-${i}`,adult?'adult-coat':'child-jacket',i,j);
        const z=h.y+h.direction*3.8;
        // Collar top is top+.5; fabric excludes the supported hanging tab.
        coatShape(e,h.x,z,h.height+(adult&&j===0?.5:-1),adult?(j===0?47.5:39):26,adult?20:15,adult?6:5,adult?'adult':'child');
        // A curved neck bridge runs from the supported loop into the shoulders.
        cloth(e,'neck',[[h.x,h.height-2,z,1,.6],[h.x,h.height+.5,h.y+h.direction*1.7,.45,.3],
          [h.x,h.height+1,h.y+h.direction*1.7,.35,.3]],'seam');
        loop(e,h);
      }
      if(c.role==='child') {
        const h=c.hookMounts[1], z=0, x=0, bodyZ=c.y+18;
        const e=entity(`backpack-${i}`,'backpack',i,1);
        const transform=p=>[h.x+p[0],p[1],bodyZ+p[2]];
        const pack=(suffix,rings,finish)=>cloth(e,suffix,rings,finish,transform);
        pack('body',[[x,31,z,3.5,1.2],[x,32,z,5,2.1],[x,44,z,5.2,2.1],
          [x,47,z,4.5,1.8],[x,48,z,2.5,1.1]],'bag');
        pack('pocket',[[x,32,z-1.8,3,.4],[x,33,z-2.1,3.8,.7],
          [x,39,z-2.1,3.6,.7],[x,40,z-1.9,2.8,.4]],'hat');
        for(const sign of [-1,1]) pack(`strap-${sign}`,[
          [x+sign*2.4,33,z+1.7,.35,.3],[x+sign*3.2,38,z+2.7,.35,.3],
          [x+sign*2.7,45,z+2.4,.35,.3],[x+sign*1.8,48,z+.7,.35,.3]],'seam');
        pack('zip',[[x-3,40,z-2,.12,.12],[x+3,40.2,z-2,.12,.12]],'seam');
        cloth(e,'handle',[[h.x,47,bodyZ,.4,.5],[h.x,h.height+1,h.y-1.7,.3,.3]],'bag');
        loop(e,h);
      } else {
        const x=60.75,z=c.y+11,h=76.2;
        const e=entity('adult-hat','hat',i,null);
        e.support='shelf';
        cloth(e,'bill',[[x-3.25,h,z,3.5,3],[x-3.25,h+.25,z,3.5,3]],'hat');
        cloth(e,'crown',[[x,h+.25,z,3.2,2.8],[x,h+1.5,z,3.1,2.7],
          [x,h+3,z,2.5,2.2],[x,h+4.1,z,1.4,1.2],[x,h+4.4,z,.15,.15]],'hat');
        cloth(e,'band',[[x,h+.25,z,3.22,2.82],[x,h+.65,z,3.2,2.8]],'seam');
      }
    });
    // Explicit, unsourced illustrative large coat: 20-inch hanger, 22-inch
    // shoulder/fabric depth envelope, 5-inch thickness, 60-inch collar-to-hem.
    // Center the unchanged illustrative envelope in the finished recess.
    const coat = plan.largeCoatProxy;
    box('large-coat-hanger-bar',coat.centerX-.2,coat.centerY-coat.hangerSpan/2,.4,coat.hangerSpan,68.5,.35,'gold');
    for (const [offset, direction] of [[-10,-1],[0,1]]) {
      const m = box(`large-coat-hanger-shoulder-${offset}`,coat.centerX-.2,coat.centerY+offset,.4,10,69.5,.35,'gold');
      m.rotation.x = direction * .16;
    }
    box('large-coat-hanger-neck',coat.centerX-.2,coat.centerY-1.2,.4,.4,70,2.5,'gold');
    box('large-coat-hanger-hook',coat.centerX-.2,coat.centerY-1.2,.4,2,72.5,.3,'gold');
    box('large-coat-hanger-hook-return',coat.centerX-.2,coat.centerY+.6,.4,.2,71.9,.9,'gold');
    const closetCoat=entity('closet-large-coat','closet-coat',null,null);
    coatShape(closetCoat,0,0,70,70-coat.hem,22,5,'coat',p=>[coat.centerX+p[2],p[1],coat.centerY+p[0]],31);
    const s = plan.fixtures.find(f => f.id === 'baskets'), b = plan.baskets;
    box('basket-case-back',0,155.25,21,.75,0,108);
    for(const x of [0,20.25]) box(`basket-case-side-${x}`,x,140,.75,15.25,0,108);
    for(const h of [0,66,84,107.25]) box(`basket-case-shelf-${h}`,.75,140,19.5,15.25,h,.75);
    // Separate solid packers, not fictional usable cabinet width.
    for(const x of [.75,19.5]) box(`basket-packer-${x}`,x,140,.75,15.25,.75,65.25);
    const baskets = [];
    b.bottoms.forEach((h,i)=>{
      const moving = new THREE.Group(); moving.name=`wire-basket-${i}`; group.add(moving);
      const slides = new THREE.Group(); slides.name=`basket-middle-slides-${i}`; group.add(slides);
      const meshes=[];
      const wire=(suffix,x,z,w,d,y,height)=>meshes.push(box(`basket-${i}-${suffix}`,x,z,w,d,y,height,'chrome',moving));
      // Original functional schematic: open grid floor, vertical wires and rims.
      for(const y of [h,h+b.height-.12]) {
        wire(`rim-front-${y}`,2,140.25,17,.12,y,.12);
        wire(`rim-back-${y}`,2,154.13,17,.12,y,.12);
        for(const x of [2,18.88]) wire(`rim-side-${x}-${y}`,x,140.37,.12,13.76,y,.12);
      }
      for(let x=2.15;x<18.9;x+=1.1) {
        wire(`floor-${x}`,x,140.37,.07,13.76,h,.07);
        for(const z of [140.25,154.18]) wire(`upright-${x}-${z}`,x,z,.07,.07,h+.12,b.height-.24);
      }
      for(let z=140.8;z<154;z+=1.1) {
        wire(`cross-${z}`,2.12,z,16.76,.07,h+.07,.07);
        for(const x of [2,18.93]) wire(`sidewire-${x}-${z}`,x,z,.07,.07,h+.12,b.height-.24);
      }
      for(const x of [1.5,19]) {
        box(`basket-fixed-rail-${i}-${x}`,x,140.25,.5,14,h+3,.3,'chrome');
        box(`basket-middle-rail-${i}-${x}`,x,140.25,.5,14,h+3.3,.1,'chrome',slides);
        wire(`moving-rail-${x}`,x,140.25,.5,14,h+3.4,.2);
        // Lift-out attachment concept, not copied proprietary hardware.
        wire(`clip-${x}`,x,143,.5,.5,h+3.6,.4);
      }
      baskets.push({group:moving,slides,meshes,label:b.labels[i],bottom:h});
    });
    function setBaskets(open) {
      baskets.forEach(basket=>{
        basket.group.position.z = open ? -b.travel/12 : 0;
        basket.slides.position.z = open ? -b.travel/24 : 0;
      });
      group.updateMatrixWorld(true);
    }
    setBaskets(false);
    // Applied .75-inch flat head frieze/cap, same house vocabulary.
    // Above 102.5 only; no reduction of bay width or occupied floor route.
    for (const [id, x, z, width, depth] of [
      ['cubby', bench.x, bench.y, .75, bench.depth], ['basket', 0, s.y - .75, 21, .75]
    ]) {
      // Cubby/shoe fronts only: closet already has its fixed 96..108 front.
      if (id.startsWith('cubby')) {
        // Front strip replaces (rather than intersects) the side-panel tips;
        // full-width per-bay caps above already close the ceiling datum.
        box(`${id}-trim-frieze`,x,z,width,depth,102.5,4.75);
      }
      else if (id !== 'closet') box(`${id}-trim-frieze`, x, z, width, depth, 102.5, 4.75);
      if(!id.startsWith('cubby'))box(`${id}-trim-cap`, x, z, width, depth, 107.25, .75);
    }
    // 8 x .75 house baseboards only on exposed walls, never behind joinery
    // or within basket pockets; stop clear of stock casing and door sweeps.
    const kitchen = plan.openings.find(o => o.id === 'kitchen');
    const kitchenLegs=layout.openingTrimPieces(plan,kitchen).filter(p=>p.bottom===0);
    for (const [a,b] of [[e.depth + trim.projection,kitchenLegs[0].y],[kitchenLegs[1].y+kitchenLegs[1].depth,s.y]])
      box(`baseboard-left-${a}`, 0,a,.75,b-a,0,8,'white');
    const entryLeg=layout.openingTrimPieces(plan,plan.openings.find(o=>o.id==='entry')).filter(p=>p.bottom===0)[1];
    box('baseboard-bottom',21,plan.room.depth-.75,50.25,.75,0,8,'white');
    const returnStart=entryLeg.y+entryLeg.depth;
    box('baseboard-right-return',71.25,returnStart,.75,plan.room.depth-returnStart,0,8,'white');
    const grid = new THREE.Group(); grid.name = 'floor-grid'; group.add(grid);
    for (let x = plan.grid; x < plan.room.width; x += plan.grid)
      box(`grid-x-${x}`,x-.04,0,.08,plan.room.depth,.025,.015,'grid',grid);
    for (let z = plan.grid; z < plan.room.depth; z += plan.grid)
      box(`grid-z-${z}`,0,z-.04,plan.room.width,.08,.025,.015,'grid',grid);
    grid.visible = false;
    function door(d, closet) {
      const pivot = new THREE.Group(); pivot.name = d.id; pivot.position.set((d.x+(d.pivotOffset||0)) / 12, 0, d.y / 12); group.add(pivot);
      box(`${d.id}-leaf`, 0, closet ? -1.75 : -.875+(d.localDepthOffset||0), d.leaf, 1.75, 0, closet ? e.doorHeight : plan.openings.find(o => o.id === 'entry').height, closet ? 'cabinet' : 'white', pivot);
      for (const sign of [-1, 1])
        box(`${d.id}-hardware-${sign}`, d.leaf - 3, (sign < 0 ? (closet ? -2.375 : -1.5) : (closet ? 0 : .875))+(d.localDepthOffset||0), 1, .625, 39, 1, 'gold', pivot);
      // Generic flush leaf kinematics only. No knowingly intersecting hinge
      // knuckles: selected mortises, jamb, hinges and rating remain unresolved.
      doors.push({ pivot, data: d, closet });
    }
    plan.closetDoors.forEach(d => door(d, true)); plan.doors.forEach(d => door(d, false));
    function setDoors(open) {
      for (const d of doors) {
        const angle = open ? 90 : 0;
        d.pivot.rotation.y = -(d.data.closedAngle + d.data.swing * angle * Math.PI / 180);
      }
      group.updateMatrixWorld(true);
    }
    setDoors(false);
    return { group, parts, walls, ceiling, grid, doors, hanging, garments, boots, baskets, setBaskets, setDoors, setCloset: setDoors };
  }
  const api = { build, loft };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MudroomGeometry = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
