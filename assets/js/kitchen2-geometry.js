(function(root) {
  'use strict';
  function build(T, layout, p) {
    const group = new T.Group(), parts = [], walls = [];
    const material = (color, roughness = .65, metalness = 0) => new T.MeshStandardMaterial({color, roughness, metalness});
    const m = {oak: material('#ccb28a'), stone: material('#f4efe5', .32), wall: material('#e5dfd4'),
      white: material('#fffaf2'), gold: material('#b99a59', .28, .72), dark: material('#222725', .75),
      seat: material('#77503a'), steel: material('#929e9e', .3, .65), floor: material('#b99b77'),
      glass: material('#b9d5db', .18), ovenGlass: material('#172626', .35), glow: material('#fff1d5')};
    m.glow.emissive = new T.Color('#ffcf87'); m.glow.emissiveIntensity = .7;
    // Original deterministic procedural grain and veining, no downloaded imagery.
    if (typeof document !== 'undefined') {
      for (const kind of ['oak', 'floor', 'stone']) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 512;
        const ctx = c.getContext('2d');
        ctx.fillStyle = kind === 'stone' ? '#f4efe5' : kind === 'oak' ? '#ccb28a' : '#b99b77'; ctx.fillRect(0,0,256,512);
        for (let i=0;i<150;i++) {
          ctx.strokeStyle = kind === 'stone' ? `rgba(151,130,105,${i%9===0?.17:.025})` : `rgba(94,65,34,${.02+(i%5)*.012})`;
          ctx.lineWidth = kind === 'stone' ? .6 : .4;
          ctx.beginPath();
          for (let y=0;y<=512;y+=8) {
            const x = kind === 'stone' ? (i*71%320)-40+y*.24+12*Math.sin(y/70+i) : i*256/150+1.5*Math.sin(y/35+i);
            if(y===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
          } ctx.stroke();
        }
        const tex = new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace;
        m[kind].map=tex; m[kind].color.set('#ffffff');
      }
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
    for (const f of p.floors) {
      box('floor',f.x,f.z,f.w,f.d,-.08,.08,'floor');
      // Real plank seams; no oversized repeating texture stretched across the room.
      let plank=0;
      for(let x=f.x;x<f.x+f.w;x+=.6) {
        box('plank-joint',x,f.z,.008,f.d,.004,.003,'floor');
        for(let z=f.z+2+(plank%3)*1.3;z<f.z+f.d;z+=5)
          box('plank-end',x,z,Math.min(.6,f.x+f.w-x),.012,.004,.003,'floor');
        plank++;
      }
    }
    for(const w of layout.wallPieces(p)) {
      const mesh=box(w.wall,w.x,w.z,w.w,w.d,w.bottom,w.height,'wall'); walls.push(mesh);
    }
    function front(id,f,b,h,finish='oak') {
      const gap=.035, side=f.face==='west'||f.face==='east', east=f.face==='east', north=f.face==='north';
      const x=side?(east?f.x+f.w:f.x-.045):f.x+gap;
      const z=side?f.z+gap:north?f.z-.045:f.z+f.d;
      box(id,x,z,side?.06:f.w-2*gap,side?f.d-2*gap:.06,b+gap,h-2*gap,finish);
      const cy=b+h-.13;
      if(side)rod(id+'-pull',[x+(east?.135:-.075),cy,f.z+f.d/2-.3],[x+(east?.135:-.075),cy,f.z+f.d/2+.3],.022);
      else rod(id+'-pull',[f.x+f.w/2-.3,cy,z+(north?-.075:.135)],[f.x+f.w/2+.3,cy,z+(north?-.075:.135)],.022);
    }
    function base(f) {
      if(f.kind==='sink') {
        // Hollow cabinet and an actual open bowl, not an oak cube through the basin.
        for(const x of [f.x,f.x+f.w-.0625])box('sink-carcass-side',x,f.z,.0625,f.d,.375,f.h-.375);
        box('sink-carcass-back',f.x,f.z,f.w,.0625,.375,f.h-.375);
        box('sink-carcass-floor',f.x,f.z,f.w,f.d,.375,.0625);
      } else box(f.id+'-box',f.x,f.z,f.w,f.d,.375,f.h-.375);
      box(f.id+'-toe',f.x+.12,f.z+.12,f.w-.24,f.d-.24,0,.375,'dark');
      const zones=f.frontZones|| (f.kind==='drawers'?[6,12,12]:[30]);
      let b=f.h;
      for(const [i,inches] of zones.entries()){b-=inches/12;front(f.id+'-front-'+i,f,b,inches/12);}
    }
    p.fronts.forEach(base);
    p.islandDrawers.forEach(f=>base({...f,face:'east'}));
    p.islandPanels.forEach((f,i)=>box('island-panel-'+i,f.x,f.z,f.w,f.d,0,34.5/12));
    for(const f of [p.cookingCounter,p.counterScribe,p.island]) box(f.id||'counter',f.x,f.z,f.w,f.d,2.875,f.h-2.875,'stone');
    // Four slab pieces leave a real aperture through the sink worktop.
    const c=p.sinkCounter, {x:bx,z:bz,w:bw,d:bd}=p.sinkBowl;
    box('sink-counter-left',c.x,c.z,bx-c.x,c.d,2.875,c.h-2.875,'stone');
    box('sink-counter-right',bx+bw,c.z,c.x+c.w-bx-bw,c.d,2.875,c.h-2.875,'stone');
    box('sink-counter-back',bx,c.z,bw,bz-c.z,2.875,c.h-2.875,'stone');
    box('sink-counter-front',bx,bz+bd,bw,c.z+c.d-bz-bd,2.875,c.h-2.875,'stone');
    box('sink-bottom',bx,bz,bw,bd,2.4,.045,'steel');
    for(const [x,z,w,d] of [[bx,bz,.035,bd],[bx+bw-.035,bz,.035,bd],[bx,bz,bw,.035],[bx,bz+bd-.035,bw,.035]])
      box('sink-side',x,z,w,d,2.4,.63,'steel');
    rod('tap-rise',[p.bank.x,3.05,bz-.08],[p.bank.x,3.8,bz-.08],.035);
    const tap=new T.Mesh(new T.TorusGeometry(.25,.035,10,32,Math.PI),m.gold);
    tap.name='tap-arch';tap.rotation.y=Math.PI/2;tap.position.set(p.bank.x,3.8,bz+.17);group.add(tap);parts.push(tap);
    rod('tap-outlet',[p.bank.x,3.8,bz+.42],[p.bank.x,3.65,bz+.42],.035);
    rod('sink-drain',[p.bank.x,2.449,bz+bd/2],[p.bank.x,2.453,bz+bd/2],.065,'dark');
    for(const [i,f] of p.columns.entries()) {
      box(f.id+'-carcass',f.x,f.z,f.w,f.d,0,9);
      if(f.id==='steam') {
        front('tower-storage-low',f,.375,2.125);
        const steam=f.applianceStack[0];
        box('steam-envelope',f.x,f.z-.07,f.w,.09,steam.bottomInches/12,(steam.topInches-steam.bottomInches)/12,'steel');
        box('steam-glass',f.x+.13,f.z-.09,f.w-.26,.03,2.75,1.28,'dark');
        rod('steam-handle',[f.x+.2,4.15,f.z-.18],[f.x+f.w-.2,4.15,f.z-.18],.025,'steel');
        // Generic upper envelope: deliberately distinct from the lower steam provision.
        box('speed-envelope',f.x,f.z-.07,f.w,.09,4.7,1.65,'dark');
        box('speed-glass',f.x+.15,f.z-.095,f.w-.3,.03,4.88,1.02,'ovenGlass');
        rod('speed-handle',[f.x+.2,6.1,f.z-.18],[f.x+f.w-.2,6.1,f.z-.18],.025,'steel');
        front('tower-storage-top',f,6.5,2.33);
      } else {
        front(f.id+'-integrated-door',f,.375,6.625);
        front(f.id+'-top',f,7,1.83);
        rod(f.id+'-long-pull',[f.x+.25,3.3,f.z-.16],[f.x+.25,5.2,f.z-.16],.025);
      }
      box('bank-closure-'+i,f.x,f.z,f.w,f.d,8.83,.17);
    }
    p.bankPanels.forEach((f,i)=>box('bank-panel-'+i,f.x,f.z,f.w,f.d,0,9));
    for(const u of p.cookingUppers) {
      let b=u.bottom;
      u.tiers.forEach((tier,i)=>{
        box(u.id+'-tier-'+i,u.x,u.z,u.w,u.d,b,tier/12);
        for(let j=0;j<2;j++)front(u.id+'-door-'+i+'-'+j,{...u,face:'west',z:u.z+j*1.5,d:1.5},b,tier/12);
        b+=tier/12;
      });
      box(u.id+'-closure',u.x,u.z,u.w,u.d,b,9-b);
      box(u.id+'-task',u.x+.07,u.z+.08,.06,u.d-.16,u.bottom-.025,.025,'glow');
      const light=new T.PointLight('#ffe3b5',3,5,2);light.position.set(u.x-.15,u.bottom-.18,u.z+u.d/2);group.add(light);
    }
    const h=p.hood;
    box('hood',h.x,h.z,h.w,h.d,55/12,1.25,'stone');
    box('hood-chimney',p.faces.east-.95,h.z+.55,.95,1.9,55/12+1.25,9-55/12-1.25,'stone');
    box('hood-brass-edge',h.x-.012,h.z,.025,h.d,55/12,.065,'gold');
    box('hood-task',h.x+.1,h.z+.3,.06,h.d-.6,55/12-.025,.025,'glow');
    const ct=p.cooktop;
    box('induction',ct.x-ct.depth/2,ct.z-ct.width/2,ct.depth,ct.width,p.cookingCounter.h,.025,'dark');
    for(let i=0;i<6;i++){
      const ring=new T.Mesh(new T.TorusGeometry(.27,.009,6,40),m.steel);ring.rotation.x=-Math.PI/2;
      ring.position.set(ct.x+(i%2? .43:-.43),p.cookingCounter.h+.03,ct.z+(Math.floor(i/2)-1)*.88);group.add(ring);parts.push(ring);
    }
    // Backing finishes stop at the window aperture and the two passages.
    box('cook-backsplash',p.faces.east-.028,p.cookingCounter.z,.028,p.cookingCounter.d,3.05,55/12-3.05,'stone');
    box('sink-backsplash',p.faces.counterLeft,p.faces.north-.015,9,.03,3.05,.45,'stone');
    const bank=p.bank;
    for(const [i,u] of bank.units.entries()){
      const x=u.x-u.width/2, z=p.faces.north-.18, t=.06;
      box('window-glass-'+i,x,z,u.width,.035,u.sill,u.height,'glass');
      for(const edge of [x,x+u.width-t])box('window-jamb-'+i,edge,z+.04,t,.12,u.sill,u.height,'white');
      for(const y of [u.sill,u.sill+u.height-t])box('window-rail-'+i,x,z+.04,u.width,.12,y,t,'white');
    }
    for(const y of [bank.sill-.1,bank.sill+bank.height])box('window-casing',bank.x-bank.width/2-.15,p.faces.north-.02,bank.width+.3,.12,y,.1,'white');
    for(const x of [bank.x-bank.width/2-.15,bank.x+bank.width/2])box('window-casing',x,p.faces.north-.02,.15,.12,bank.sill,bank.height,'white');
    for(const passage of p.passages.passages){
      for(const z of [passage.startZ-.0625,passage.endZ])box('passage-liner',p.faces.east,z,5/12,.0625,0,8,'white');
      box('passage-head',p.faces.east,passage.startZ,5/12,2.5,8,.0625,'white');
    }
    for(const x of p.sconceCenters){
      box('sconce-back',x-.07,p.faces.north,.14,.06,5.2,.65,'gold');
      rod('sconce-arm',[x,5.5,p.faces.north],[x,5.5,p.faces.north+.3],.025);
      box('sconce-shade',x-.14,p.faces.north+.2,.28,.22,5.35,.6,'glow');
      const light=new T.PointLight('#ffe1ab',8,7,2);light.position.set(x,5.6,p.faces.north+.6);group.add(light);
    }
    for(const [i,seat] of p.stools.entries()){
      const {x,z,w,d}=seat;
      box('stool-seat-'+i,x,z,w,d,2,.12,'seat');
      box('stool-back-'+i,x,z,.10,d,2.1,.85,'seat');
      for(const dx of [.12,1.33])for(const dz of [.12,1.33])rod('stool-leg-'+i,[x+dx,0,z+dz],[x+dx,2,z+dz],.026,'dark');
      rod('stool-footrest-'+i,[x+1.33,.75,z+.12],[x+1.33,.75,z+1.33],.023,'dark');
    }
    const task=new T.PointLight('#ffe3b5',12,10,2);task.position.set(p.faces.east-1.6,4.5,p.cookingCenter);group.add(task);
    const grid=new T.GridHelper(24,24,'#547b79','#96a5a0');grid.position.set(32,.012,p.cookingCenter);grid.visible=false;group.add(grid);
    return {group,parts,grid,walls};
  }
  const api={build};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Kitchen2Geometry=api;
})(typeof globalThis!=='undefined'?globalThis:this);
