(function(root) {
  'use strict';
  function build(T, layout, p) {
    const group = new T.Group(), parts = [], walls = [], fixtureLights = [];
    const material = (color, roughness = .65, metalness = 0) => new T.MeshStandardMaterial({color, roughness, metalness});
    const m = {oak: material('#c39b70', .74), oakPanel: material('#bc946a', .78), oakRail: material('#c39b70', .74),
      stone: material('#f4efe5', .32), wall: material('#e5dfd4'),
      white: material('#ffffff', .3), gold: material('#b99a59', .28, .72), dark: material('#222725', .75),
      seat: material('#77503a'), steel: material('#c3c9cb', .38, .25), floor: material(p.flooring.color, .85),
      floorAlt1: material('#c7b69c', .85), floorAlt2: material('#cdbaa1', .85), floorSeam: material('#af9f88', .9),
      glass: material('#b9d5db', .18), ovenGlass: material('#172626', .35), glow: material('#fff1d5')};
    m.glow.emissive = new T.Color('#ffcf87'); m.glow.emissiveIntensity = .7;
    // Original deterministic procedural grain and veining, no downloaded imagery.
    if (typeof document !== 'undefined') {
      for (const kind of ['oak', 'oakPanel', 'floor', 'stone']) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 512;
        const ctx = c.getContext('2d');
        const oak = kind === 'oak' || kind === 'oakPanel';
        ctx.fillStyle = kind === 'stone' ? '#e4d6bb' : kind === 'oak' ? '#c39b70' : kind === 'oakPanel' ? '#bc946a' : p.flooring.color;
        ctx.fillRect(0,0,256,512);
        for (let i=0;i<150;i++) {
          ctx.strokeStyle = kind === 'stone' ? `rgba(151,130,105,${i%9===0?.35:.04})` : `rgba(74,47,27,${oak?.07+(i%5)*.018:.02+(i%5)*.012})`;
          ctx.lineWidth = kind === 'stone' ? (i%9===0?1.4:.6) : oak ? .65 : .4;
          ctx.beginPath();
          for (let y=0;y<=512;y+=8) {
            const x = kind === 'stone' ? (i*71%320)-40+y*.24+12*Math.sin(y/70+i) : i*256/150+1.5*Math.sin(y/35+i);
            if(y===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
          } ctx.stroke();
        }
        const tex = new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace;
        m[kind].map=tex; m[kind].color.set('#ffffff');
      }
      m.oakRail.map = m.oak.map.clone();
      m.oakRail.map.center.set(.5, .5);
      m.oakRail.map.rotation = Math.PI / 2;
      m.oakRail.color.set('#ffffff');
      m.floor.map.wrapS = m.floor.map.wrapT = T.RepeatWrapping;
      m.floorAlt1.map = m.floorAlt2.map = m.floor.map;
      m.floorAlt1.color.set('#f2eee5');
      m.floorAlt2.color.set('#f9f5ef');
    }
    function box(id,x,z,w,d,b,h,finish='oak',target=group) {
      const shape=finish==='seat'&&T.RoundedBoxGeometry
        ?new T.RoundedBoxGeometry(w,h,d,3,Math.min(.08,h/3)):new T.BoxGeometry(w,h,d);
      const mesh=new T.Mesh(shape,m[finish]);
      mesh.name=id;mesh.position.set(x+w/2,b+h/2,z+d/2);target.add(mesh);parts.push(mesh);return mesh;
    }
    function rod(id,a,b,r,finish='gold') {
      const av=new T.Vector3(...a), bv=new T.Vector3(...b), v=bv.clone().sub(av);
      const mesh=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),12),m[finish]);
      mesh.name=id;mesh.position.copy(av.add(bv).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());group.add(mesh);parts.push(mesh);return mesh;
    }
    // Upper-only 3/8-inch roundover. Unexposed joints stay square; the full
    // underside and footprint remain intact, including waterfall mitres.
    function counter(id, x, z, w, d, top, edges)
    {
      const h = top - 2.875, radius = 3 / 8 / 12, segments = 12;
      const vertices = [], uv = [], indices = [];
      function ring(y, inset)
      {
        const left = -w / 2 + (edges.includes('west') ? inset : 0);
        const right = w / 2 - (edges.includes('east') ? inset : 0);
        const back = -d / 2 + (edges.includes('north') ? inset : 0);
        const front = d / 2 - (edges.includes('south') ? inset : 0);
        for (const [xx, zz] of [[left, back], [left, front], [right, front], [right, back]])
        {
          vertices.push(xx, y, zz);
          uv.push((x + w / 2 + xx) / 4, (z + d / 2 + zz) / 4);
        }
      }
      ring(-h / 2, 0);
      for (let step = 0; step <= segments; step++)
      {
        const angle = step / segments * Math.PI / 2;
        ring(h / 2 - radius + radius * Math.sin(angle), radius * (1 - Math.cos(angle)));
      }
      for (let row = 0; row <= segments; row++)
        for (let side = 0; side < 4; side++)
        {
          const a = row * 4 + side, b = row * 4 + (side + 1) % 4;
          indices.push(a, b, b + 4, a, b + 4, a + 4);
        }
      const last = (segments + 1) * 4;
      indices.push(0, 2, 1, 0, 3, 2, last, last + 1, last + 2, last, last + 2, last + 3);
      const shape = new T.BufferGeometry();
      shape.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      shape.setIndex(indices);shape.computeVertexNormals();
      shape.parameters = { width: w, height: h, depth: d };
      const mesh = new T.Mesh(shape, m.stone);
      mesh.name = id;mesh.position.set(x + w / 2, 2.875 + h / 2, z + d / 2);
      group.add(mesh);parts.push(mesh);return mesh;
    }
    const plankWidth = p.flooring.plankWidth, plankLength = p.flooring.plankLength, seam = 1 / 32 / 12;
    // A shared board grid keeps seams and grain aligned across the stepped floor strips.
    for (const f of p.floors)
    {
      const firstRow = Math.floor((f.x - p.room.x) / plankWidth);
      const lastRow = Math.ceil((f.x + f.w - p.room.x) / plankWidth);
      for (let row = firstRow; row < lastRow; row++)
      {
        const rowX = p.room.x + row * plankWidth;
        const x = Math.max(f.x, rowX), right = Math.min(f.x + f.w, rowX + plankWidth);
        const offset = (row % 3) * plankLength / 3;
        const anchorZ = p.faces.north + offset;
        const firstBoard = Math.floor((f.z - anchorZ) / plankLength);
        const lastBoard = Math.ceil((f.z + f.d - anchorZ) / plankLength);
        for (let index = firstBoard; index < lastBoard; index++)
        {
          const boardZ = anchorZ + index * plankLength;
          const z = Math.max(f.z, boardZ), end = Math.min(f.z + f.d, boardZ + plankLength);
          const finish = ['floor', 'floorAlt1', 'floorAlt2'][Math.abs(row * 7 + index * 5) % 3];
          const board = box('floor-board', x, z, right - x, end - z, -.08, .08, finish);
          const attributes = board.geometry.attributes;
          if (attributes?.uv)
          {
            for (let vertex = 0; vertex < attributes.position.count; vertex++)
            {
              if (attributes.normal.getY(vertex) <= .5) continue;
              attributes.uv.setXY(vertex,
                (attributes.position.getX(vertex) + board.position.x - rowX) / plankWidth,
                (attributes.position.getZ(vertex) + board.position.z - boardZ) / plankLength);
            }
          }
          if (boardZ > f.z + 1e-6)
            box('plank-end', x, boardZ - seam / 2, right - x, seam, 0, .001, 'floorSeam');
        }
        if (rowX > f.x + 1e-6)
          box('plank-joint', rowX - seam / 2, f.z, seam, f.d, 0, .001, 'floorSeam');
      }
    }
    for(const w of layout.wallPieces(p)) {
      const mesh=box(w.wall,w.x,w.z,w.w,w.d,w.bottom,w.height,'wall'); walls.push(mesh);
    }
    function front(id,f,b,h,finish='oak')
    {
      const gap=f.frontReveal??(1 / 16 / 12), side=f.face==='west'||f.face==='east', east=f.face==='east', north=f.face==='north';
      const x=side?(east?f.x+f.w:f.x-.045):f.x+gap;
      const z=side?f.z+gap:north?f.z-.045:f.z+f.d;
      const width = side ? f.d - 2 * gap : f.w - 2 * gap, height = h - 2 * gap;
      const rail = 1 / 12, depth = .06, recess = 3 / 16 / 12, bottom = b + gap;
      if (finish === 'oak' && Math.min(width, height) > 2 * rail + .5 / 12)
      {
        const panelX = side && !east ? x + recess : x;
        const panelZ = !side && north ? z + recess : z;
        box(id, panelX, panelZ, side ? depth - recess : width, side ? width : depth - recess, bottom, height, 'oakPanel');
        function framePiece(suffix, offset, y, w, hh, grain)
        {
          box(id + suffix, side ? x : x + offset, side ? z + offset : z,
            side ? depth : w, side ? w : depth, y, hh, grain);
        }
        framePiece('-rail-bottom', 0, bottom, width, rail, 'oakRail');
        framePiece('-rail-top', 0, bottom + height - rail, width, rail, 'oakRail');
        framePiece('-stile-left', 0, bottom + rail, rail, height - 2 * rail, 'oak');
        framePiece('-stile-right', width - rail, bottom + rail, rail, height - 2 * rail, 'oak');
      }
      else
      {
        box(id,x,z,side?depth:width,side?width:depth,bottom,height,finish);
      }
      const cy=b+h-.13;
      if (side && f.handleEdge)
      {
        const handleX = x + (east ? .135 : -.075);
        const handleZ = f.handleEdge === 'end' ? z + width - rail / 2 : z + rail / 2;
        const low = bottom + 1.5 / 12, high = low + 6 / 12;
        rod(id + '-pull', [handleX, low, handleZ], [handleX, high, handleZ], .022);
        for (const y of [low + .04, high - .04])
          rod(id + '-pull-mount', [east ? x + depth : x, y, handleZ], [handleX, y, handleZ], .012);
      }
      else if (!side && f.handleEdge)
      {
        const hx = f.handleEdge === 'end' ? x + width - rail / 2 : x + rail / 2;
        const hz = z + (north ? -.075 : .135);
        const low = f.handlePlacement === 'upper'
          ? bottom + height - 1.5 / 12 - .5 : bottom + 1.5 / 12;
        rod(id + '-pull', [hx, low, hz], [hx, low + .5, hz], .022);
      }
      else if(side)rod(id+'-pull',[x+(east?.135:-.075),cy,f.z+f.d/2-.3],[x+(east?.135:-.075),cy,f.z+f.d/2+.3],.022,finish==='steel'?'steel':'gold');
      else rod(id+'-pull',[f.x+f.w/2-.3,cy,z+(north?-.075:.135)],[f.x+f.w/2+.3,cy,z+(north?-.075:.135)],.022,finish==='steel'?'steel':'gold');
    }
    function base(f) {
      if(f.kind==='sink') {
        // Hollow cabinet and an actual open bowl, not an oak cube through the basin.
        for(const x of [f.x,f.x+f.w-.0625])box('sink-carcass-side',x,f.z,.0625,f.d,.375,f.h-.375);
        box('sink-carcass-back',f.x,f.z,f.w,.0625,.375,f.h-.375);
        box('sink-carcass-floor',f.x,f.z,f.w,f.d,.375,.0625);
      } else box(f.id+'-box',f.x,f.z,f.w,f.d,.375,f.h-.375);
      const side = f.face === 'west' || f.face === 'east';
      box(f.id+'-toe',f.x+(side?.12:0),f.z+(side?0:.12),f.w-(side?.24:0),f.d-(side?0:.24),0,.375,'oak');
      if(f.kind==='dishwasher')
      {
        const appliance={...f,x:f.x+(f.w-23.5625/12)/2,w:23.5625/12,frontReveal:0};
        front('dishdrawer-lower',appliance,4.5/12,12.25/12,'steel');
        front('dishdrawer-upper',appliance,16.8125/12,17.1875/12,'steel');
        return;
      }
      if (f.kind === 'sink')
      {
        for (let j = 0; j < 2; j++)
          front('sink-door-' + j, {...f, x:f.x+j*f.w/2, w:f.w/2, handleEdge:j===0?'end':'start', handlePlacement:'upper'}, .375, 2.25-.375);
        return;
      }
      const zones=f.frontZones|| (f.kind==='drawers'?[6,12,12]:[30]);
      let b=f.h;
      for(const [i,inches] of zones.entries()){b-=inches/12;front(f.id+'-front-'+i,f,b,f.kind==='sink'?Math.min(inches/12,2.25-b):inches/12);}
    }
    p.fronts.forEach(base);
    p.islandDrawers.forEach(f=>base({...f,face:'east'}));
    p.islandPanels.forEach((f,i)=>box('island-panel-'+i,f.x,f.z,f.w,f.d,0,34.5/12));
    for(const f of [p.cookingCounter,p.counterScribe,p.island])
      counter(f.id||'counter',f.x,f.z,f.w,f.d,f.h,
        f===p.island?['west','east','north','south']:f===p.cookingCounter?['west','north','south']:['south']);
    for(const f of p.islandWaterfalls)
      box('island-waterfall',f.x,f.z,f.w,f.d,f.bottom,f.height,'stone');
    // Four slab pieces leave a real aperture through the sink worktop.
    const c=p.sinkCounter, {x:bx,z:bz,w:bw,d:bd}=p.sinkBowl;
    counter('sink-counter-left',c.x,c.z,bx-c.x,c.d,c.h,['west','south']);
    counter('sink-counter-right',bx+bw,c.z,c.x+c.w-bx-bw,c.d,c.h,['south']);
    const soapX=p.bank.x+.65, soapZ=bz-.08, hole=.125;
    for(const [x,z,w,d] of [
      [bx,c.z,soapX-hole/2-bx,bz-c.z],
      [soapX+hole/2,c.z,bx+bw-soapX-hole/2,bz-c.z],
      [soapX-hole/2,c.z,hole,soapZ-hole/2-c.z],
      [soapX-hole/2,soapZ+hole/2,hole,bz-soapZ-hole/2]])
      counter('sink-counter-back',x,z,w,d,c.h,[]);
    box('sink-bottom',bx,bz,bw,bd,2.4,.045,'white');
    for(const [x,z,w,d] of [[bx,bz,.035,bd],[bx+bw-.035,bz,.035,bd],[bx,bz,bw,.035],[bx,bz+bd-.035,bw,.035]])
      box('sink-side',x,z,w,d,2.4,.63,'white');
    box('sink-apron',bx,bz+bd-.06,bw,.10,2.25,.80,'white');
    rod('soap-pump-stem',[soapX,2.85,soapZ],[soapX,3.30,soapZ],.025);
    rod('soap-pump-spout',[soapX,3.30,soapZ],[soapX,3.30,soapZ+.19],.025);
    rod('soap-pump-collar',[soapX,3.05,soapZ],[soapX,3.07,soapZ],.06);
    rod('tap-rise',[p.bank.x,3.05,bz-.08],[p.bank.x,3.8,bz-.08],.035);
    const tap=new T.Mesh(new T.TorusGeometry(.25,.035,10,32,Math.PI),m.gold);
    tap.name='tap-arch';tap.rotation.y=Math.PI/2;tap.position.set(p.bank.x,3.8,bz+.17);group.add(tap);parts.push(tap);
    rod('tap-outlet',[p.bank.x,3.8,bz+.42],[p.bank.x,3.65,bz+.42],.035);
    rod('sink-drain',[p.bank.x,2.449,bz+bd/2],[p.bank.x,2.453,bz+bd/2],.065,'dark');
    for(const [i,f] of p.columns.entries()) {
      if (f.id === 'freezer')
      {
        for (const x of [f.x, f.x+f.w-.0625])
          box('freezer-interior-side',x,f.z,.0625,f.d,.375,6.625,'white');
        box('freezer-interior-back',f.x,f.z+f.d-.0625,f.w,.0625,.375,6.625,'white');
        for (const y of [.375,1.4,2.4,3.4,4.4,5.4,6.9])
          box('freezer-shelf',f.x+.0625,f.z+.10,f.w-.125,f.d-.1625,y,.045,'white');
        box('freezer-upper-carcass',f.x,f.z,f.w,f.d,7,2);
      }
      else box(f.id+'-carcass',f.x,f.z,f.w,f.d,.375,8.625);
      if(f.id==='steam') {
        front('tower-storage-low',f,.375,.625);
        for(const appliance of f.applianceStack)
        {
          const b=appliance.bottomInches/12,h=(appliance.topInches-appliance.bottomInches)/12;
          const face=box(appliance.type+'-envelope',f.x+.125/12,f.z-.07,appliance.faceWidthInches/12,.09,b,h,'steel');
          face.userData={brand:appliance.brand,model:appliance.model,family:appliance.family,mountingVerified:false};
          const id = appliance.type, controlHeight = (id==='speed'?5.375:6.25) / 12;
          const glassBottom = (id==='speed'?2.8:1.5)/12;
          box(id+'-glass',f.x+.15,f.z-.095,f.w-.3,.03,b+glassBottom,h-controlHeight-(id==='speed'?6.7:4.8)/12,'ovenGlass');
          box(id+'-control-panel',f.x+.125/12,f.z-.10,29.75/12,.035,b+h-controlHeight,controlHeight,'steel');
          const dialY = b+h-controlHeight/2;
          box(id+'-control-bezel',f.x+f.w/2-5/12,f.z-.14,10/12,.025,dialY-2/12,4/12,'steel');
          box(id+'-control-display',f.x+f.w/2-3.5/12,f.z-.17,7/12,.025,dialY-.9/12,1.8/12,'white');
          for (const xx of [f.x+6.3/12,f.x+f.w-6.3/12])
          {
            rod(id+'-professional-dial',[xx,dialY,f.z-.13],[xx,dialY,f.z-.20],1.15/12,'steel');
            box(id+'-dial-grip',xx-.12/12,f.z-.23,.24/12,.04,dialY-1/12,2/12,'steel');
            box(id+'-dial-grip-edge',xx-.15/12,f.z-.232,.03/12,.004,dialY-1/12,2/12,'dark');
          }
          const handleY = b+h-controlHeight-1.1/12, handleZ = f.z-2.75/12;
          rod(id+'-handle',[f.x+2.4/12,handleY,handleZ],[f.x+f.w-2.4/12,handleY,handleZ],.5/12,'steel');
          for (const xx of [f.x+2.8/12,f.x+f.w-2.8/12])
          {
            rod(id+'-handle-mount',[xx,handleY,f.z-.09],[xx,handleY,handleZ],.3/12,'steel');
            rod(id+'-handle-endcap',[xx-.6/12,handleY,handleZ],[xx+.6/12,handleY,handleZ],.7/12,'steel');
          }
          if (typeof document !== 'undefined' && T.CanvasTexture)
          {
            const canvas=document.createElement('canvas');canvas.width=700;canvas.height=180;
            const ctx=canvas.getContext('2d');
            ctx.fillStyle='#f8f8f6';ctx.fillRect(0,0,700,180);
            ctx.strokeStyle='#323b3e';ctx.lineWidth=4;
            for(let tick=0;tick<12;tick++)
            {
              const angle=tick*Math.PI/6;
              ctx.beginPath();ctx.moveTo(350+58*Math.sin(angle),90-58*Math.cos(angle));
              ctx.lineTo(350+63*Math.sin(angle),90-63*Math.cos(angle));ctx.stroke();
            }
            ctx.beginPath();ctx.moveTo(350,90);ctx.lineTo(350,45);
            ctx.moveTo(350,90);ctx.lineTo(325,108);ctx.stroke();
            const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
            const print=new T.Mesh(new T.PlaneGeometry(7/12,1.8/12),new T.MeshStandardMaterial({map:texture,roughness:.4}));
            print.name=id+'-professional-clock';print.rotation.y=Math.PI;
            print.position.set(f.x+f.w/2,dialY,f.z-.172);
            group.add(print);parts.push(print);
          }
          box(appliance.type+'-support',f.x,f.z,f.w,f.d,b-.0625,.0625);
        }
        front('tower-interappliance',f,37.8125/12,2.1875/12);
        front('tower-storage-top',{...f,handleEdge:'start'},59.625/12,8.83-59.625/12);
      } else {
        front(f.id+'-integrated-door',f,.375,6.625);
        const horizontal=parts.find(part=>part.name===f.id+'-integrated-door-pull');
        group.remove(horizontal);parts.splice(parts.indexOf(horizontal),1);
        front(f.id+'-top',{...f,handleEdge:f.id==='fridge'?'end':'start'},7,1.83);
        const pullX=f.id==='fridge'?f.x+f.w-.25:f.x+.25;
        rod(f.id+'-long-pull',[pullX,3.3,f.z-.16],[pullX,5.2,f.z-.16],.025);
      }
      box('bank-closure-'+i,f.x,f.z,f.w,f.d,8.83,.17);
    }
    p.bankPanels.forEach((f,i)=>box('bank-panel-'+i,f.x,f.z,f.w,f.d,.375,8.625));
    const bankFirst = p.bankPanels[0], bankLast = p.bankPanels.at(-1);
    box('bank-continuous-toe',bankFirst.x,bankFirst.z+3/12,bankLast.x+bankLast.w-bankFirst.x,.0625,0,.375);
    for (const f of [bankFirst,bankLast])
      box('bank-toe-return',f.x,f.z+3/12+.0625,f.w,f.d-3/12-.0625,0,.375);
    const freezer = p.columns.find(f => f.id === 'freezer');
    const freezerDoor = new T.Group();
    freezerDoor.name = 'freezer-hinged-assembly';
    freezerDoor.position.set(freezer.x+freezer.w,0,freezer.z);
    group.add(freezerDoor);
    group.updateMatrixWorld(true);
    for (const part of parts.filter(part => part.name.startsWith('freezer-integrated-door') || part.name === 'freezer-long-pull'))
      freezerDoor.attach(part);
    function setFreezerAngle(degrees)
    {
      freezerDoor.rotation.y = -degrees * Math.PI / 180;
      group.updateMatrixWorld(true);
    }
    for(const u of p.cookingUppers) {
      let b=u.bottom;
      u.tiers.forEach((tier,i)=>{
        box(u.id+'-tier-'+i,u.x,u.z,u.w,u.d,b,tier/12);
        for(let j=0;j<2;j++)front(u.id+'-door-'+i+'-'+j,{...u,face:'west',z:u.z+j*1.5,d:1.5,handleEdge:j===0?'end':'start'},b,tier/12);
        b+=tier/12;
      });
      box(u.id+'-closure',u.x,u.z,u.w,u.d,b,9-b);
      box(u.id+'-task',u.x+.07,u.z+.08,.06,u.d-.16,u.bottom-.025,.025,'glow');
      const light=new T.PointLight('#ffe3b5',3,5,2);light.position.set(u.x-.15,u.bottom-.18,u.z+u.d/2);group.add(light);fixtureLights.push(light);
    }
    const h=p.hood;
    const frame = 1.5 / 12, rear = h.x + h.w;
    box('hood-base', h.x, h.z, frame, h.d, h.bottom, h.bandHeight, 'oak');
    box('hood-base-back', rear - frame, h.z, frame, h.d, h.bottom, h.bandHeight, 'oak');
    for (const z of [h.z, h.z + h.d - frame])
      box('hood-base-side', h.x + frame, z, h.w - 2 * frame, frame, h.bottom, h.bandHeight, 'oak');
    box('hood-liner', h.x + frame, h.z + frame, h.w - 2 * frame, h.d - 2 * frame, h.bottom + .01, .035, 'steel');
    // The reference curves in depth; its full-width side faces meet both cabinet stacks.
    const hoodShape = new T.BufferGeometry();
    const bottom = h.bottom + h.bandHeight, top = h.top, segments = 20;
    const vertices = [], indices = [];
    for (let row = 0; row <= segments; row++)
    {
      const t = row / segments, y = bottom + (top - bottom) * t;
      const depth = h.w + (h.topDepth - h.w) * t;
      vertices.push([rear - depth, y, h.z], [rear, y, h.z], [rear, y, h.z + h.d], [rear - depth, y, h.z + h.d]);
      if (row === segments) continue;
      const a = row * 4;
      for (const triangle of [[0, 5, 1], [0, 4, 5], [1, 6, 2], [1, 5, 6], [2, 7, 3], [2, 6, 7], [3, 4, 0], [3, 7, 4]])
        indices.push(...triangle.map(index => a + index));
    }
    indices.push(0, 1, 2, 0, 2, 3);
    const last = segments * 4;
    indices.push(last, last + 2, last + 1, last, last + 3, last + 2);
    hoodShape.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
    hoodShape.setIndex(indices);hoodShape.computeVertexNormals();
    const hood=new T.Mesh(hoodShape,m.white);hood.name='hood';group.add(hood);parts.push(hood);
    for (const y of [h.bottom, h.bottom + h.bandHeight - .065])
      box('hood-wood-edge', h.x - .012, h.z, .025, h.d, y, .065, 'oak');
    box('hood-task',h.x+frame+.01,h.z+.3,.06,h.d-.6,h.bottom+.01,.025,'glow');
    const ct=p.cooktop;
    const induction=box('induction',ct.x-ct.depth/2,ct.z-ct.width/2,ct.depth,ct.width,p.cookingCounter.h,ct.glassThickness,'dark');
    induction.userData={brand:'Miele',model:'KM7745FL',zones:6,powerFlexPairs:3};
    // Original procedural markings from the official sheet, not a photo texture.
    m.powerFlex = material('#292b2c',.35);
    m.inductionMark = material('#090a0b',.4);
    const surface = p.cookingCounter.h + ct.glassThickness;
    const frontEdge = ct.x - ct.depth / 2;
    const areaDepth = 390 / 304.8, areaWidth = 230 / 304.8;
    const areaX = frontEdge + 3.5 / 12;
    for (let pair = 0; pair < 3; pair++)
    {
      const centerZ = ct.z + (pair-1)*10.6/12;
      box('induction-powerflex-'+pair,areaX,centerZ-areaWidth/2,areaDepth,areaWidth,surface+.001,.001,'powerFlex');
      box('induction-bridge-divider-'+pair,areaX+areaDepth/2-.004,centerZ-areaWidth/2+.08,.008,areaWidth-.16,surface+.002,.001,'inductionMark');
      for (let half = 0; half < 2; half++)
        box('induction-zone-'+(pair*2+half),areaX+areaDepth*(half?.75:.25)-.004,centerZ-.055,.008,.11,surface+.002,.001,'inductionMark');
    }
    box('induction-control-strip',frontEdge+.10,ct.z-ct.width/2+.12,.16,ct.width-.24,surface+.001,.001,'dark');
    if (typeof document !== 'undefined' && T.CanvasTexture)
    {
      const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1066;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#aaa9a4';ctx.font='18px sans-serif';ctx.fillText('Induction',24,30);
      ctx.fillStyle='#bd943e';ctx.font='17px sans-serif';
      ctx.fillText('0:00',120,940);ctx.fillText('⏻  ▷  ⏱',120,984);
      for(let pair=0;pair<3;pair++)
        for(let row=0;row<2;row++)
          ctx.fillText('▣ 0 1 2 3 4 5 6 7 8 9 B',440+pair*350,944+row*40);
      ctx.fillStyle='#aaa9a4';ctx.font='bold 23px serif';ctx.fillText('Miele',1640,984);
      const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
      const printMaterial=new T.MeshStandardMaterial({map:texture,transparent:true,roughness:.4,depthWrite:false});
      const print=new T.Mesh(new T.PlaneGeometry(ct.width,ct.depth),printMaterial);
      print.name='induction-procedural-print';
      print.rotation.set(-Math.PI/2,0,-Math.PI/2);
      print.position.set(ct.x,surface+.004,ct.z);group.add(print);parts.push(print);
    }
    // Backing finishes stop at the window aperture and the two passages.
    for(const piece of layout.wallPieces(p).filter(piece=>piece.wall==='Kitchen east'))
    {
      const b=Math.max(3.05,piece.bottom);
      box('cook-backsplash',p.faces.east-.028,piece.z,.028,piece.d,b,9-b,'stone');
    }
    const left=p.bank.x-p.bank.width/2,right=p.bank.x+p.bank.width/2;
    for(const [x,w,b,height] of [
      [p.faces.counterLeft,left-p.faces.counterLeft,3.05,5.95],
      [right,p.faces.east-right,3.05,5.95],
      [left,p.bank.width,3.05,p.windowStool.bottom-3.05],
      [left,p.bank.width,p.bank.sill+p.bank.height,9-p.bank.sill-p.bank.height]])
      box('sink-backsplash',x,p.faces.north-.015,w,.03,b,height,'stone');
    const bank=p.bank;
    for(const [i,u] of bank.units.entries()){
      const x=u.x-u.width/2, z=p.faces.north-.18, t=.06;
      const glass = box('window-glass-'+i,x,z,u.width,.035,u.sill,u.height,'glass');
      glass.userData = { manufacturer: bank.manufacturer, series: bank.series, frameMaterial: bank.frameMaterial, operation: u.picture ? 'picture' : 'casement' };
      for(const edge of [x,x+u.width-t])box('window-jamb-'+i,edge,z+.04,t,.12,u.sill,u.height,'white');
      for(const y of [u.sill,u.sill+u.height-t])box('window-rail-'+i,x,z+.04,u.width,.12,y,t,'white');
    }
    for(const [y,height] of [[bank.sill+bank.height,3.5/12]])
      box('window-casing',left-3.5/12,p.faces.north,bank.width+7/12,.0625,y,height,'white');
    for(const x of [left-3.5/12,right])box('window-casing',x,p.faces.north,3.5/12,.0625,bank.sill,bank.height,'white');
    const stool = p.windowStool;
    box('window-stool', stool.x, stool.z, stool.w, stool.d, stool.bottom, stool.height, 'white');
    for(const passage of p.passages.passages){
      for(const z of [passage.startZ-.0625,passage.endZ])box('passage-liner',p.faces.east,z,5/12,.0625,0,8,'white');
      box('passage-head',p.faces.east,passage.startZ,5/12,2.5,8,.0625,'white');
      for(const x of [p.faces.east-.0625,p.faces.east+5/12])
      {
        for(const z of [passage.startZ-.0625-3.5/12,passage.endZ+.0625])
        {
          let start=z,end=z+3.5/12;
          if(start<p.cookingCounter.z&&end>p.cookingCounter.z)
            end=p.cookingCounter.z-.125/12;
          if(start<p.cookingCounter.z+p.cookingCounter.d&&end>p.cookingCounter.z+p.cookingCounter.d)
            start=p.cookingCounter.z+p.cookingCounter.d+.125/12;
          box('passage-casing',x,start,.0625,end-start,0,3.05,'white');
          box('passage-casing',x,z,.0625,3.5/12,3.05,8-3.05,'white');
        }
        box('passage-casing-head',x,passage.startZ-.0625-3.5/12,.0625,2.5+8.5/12,8+.0625,5.5/12,'white');
        box('passage-casing-cap',x,passage.startZ-.0625-3.5/12,.0625,2.5+8.5/12,8+.0625+5.5/12,.75/12,'white');
      }
    }
    const sconceLift = p.sinkSconceLift;
    for(const x of p.sconceCenters){
      box('sconce-back',x-.07,p.faces.north,.14,.06,5.2+sconceLift,.65,'gold');
      rod('sconce-arm',[x,5.5+sconceLift,p.faces.north],[x,5.5+sconceLift,p.faces.north+.3],.025);
      box('sconce-shade',x-.14,p.faces.north+.2,.28,.22,5.35+sconceLift,.6,'glow');
      const light=new T.PointLight('#ffe1ab',8,7,2);light.position.set(x,5.6+sconceLift,p.faces.north+.6);group.add(light);fixtureLights.push(light);
    }
    for(const [i,seat] of p.stools.entries()){
      const {x,z,w,d}=seat;
      box('stool-seat-'+i,x,z,w,d,2,.12,'seat');
      box('stool-back-'+i,x,z,.10,d,2.1,.85,'seat');
      for(const dx of [.12,1.33])for(const dz of [.12,1.33])rod('stool-leg-'+i,[x+dx,0,z+dz],[x+dx,2,z+dz],.026,'dark');
      rod('stool-footrest-'+i,[x+1.33,.75,z+.12],[x+1.33,.75,z+1.33],.023,'dark');
    }
    const task=new T.PointLight('#ffe3b5',12,10,2);task.position.set(p.faces.east-1.6,h.bottom-.2,p.cookingCenter);group.add(task);fixtureLights.push(task);
    const grid=new T.GridHelper(24,24,'#547b79','#96a5a0');grid.position.set(32,.012,p.cookingCenter);grid.visible=false;group.add(grid);
    function freezerSweep()
    {
      const saved = freezerDoor.rotation.y;
      const moving = parts.filter(part => part.parent === freezerDoor);
      const obstacles = parts.filter(part => part.parent !== freezerDoor &&
        (walls.includes(part) || /passage|casing|liner|island|counter|bank-panel|fridge|tower|steam-handle|speed-handle/.test(part.name)));
      const contacts = [];
      const gapsByObstacle = {};
      let minimumGap = Infinity, closest = null;
      for (let angle = 0; angle <= 90; angle += 1)
      {
        setFreezerAngle(angle);
        for (const leaf of moving)
        {
          const a = new T.Box3().setFromObject(leaf);
          for (const obstacle of obstacles)
          {
            const b = new T.Box3().setFromObject(obstacle);
            const gaps = ['x','y','z'].map(axis => Math.max(a.min[axis]-b.max[axis],b.min[axis]-a.max[axis],0));
            const gap = Math.hypot(...gaps)*12;
            if (!gapsByObstacle[obstacle.name] || gap < gapsByObstacle[obstacle.name].gap)
              gapsByObstacle[obstacle.name] = {gap,angle,leaf:leaf.name};
            if (gap < minimumGap) { minimumGap = gap; closest = {angle,leaf:leaf.name,obstacle:obstacle.name,gap}; }
            if (['x','y','z'].every(axis => Math.min(a.max[axis],b.max[axis])-Math.max(a.min[axis],b.min[axis])>1e-5))
              contacts.push({angle,leaf:leaf.name,obstacle:obstacle.name});
          }
        }
      }
      freezerDoor.rotation.y = saved;group.updateMatrixWorld(true);
      return {minimumGap,closest,contacts,gapsByObstacle};
    }
    return {group,parts,grid,walls,fixtureLights,glowMaterial:m.glow,freezerDoor,setFreezerAngle,freezerSweep};
  }
  const api={build};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Kitchen2Geometry=api;
})(typeof globalThis!=='undefined'?globalThis:this);
