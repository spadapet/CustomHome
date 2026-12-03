'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs');
const layout=require('../assets/js/mud-room-layout.js');
const {build,loft}=require('../assets/js/mud-room-geometry.js');
const {THREE,bounds,fixture,separated,close,clothHitsBox}=require('./mudroom-geometry-helper.cjs');

test('doors and casing stay white while closet walls use Accessible Beige',()=>{
  const {model}=fixture(),part=n=>model.parts.find(m=>m.name===n);
  assert.equal(part('closet-single-leaf').material,part('entry-leaf-leaf').material);
  assert.equal(part('closet-single-leaf').material.color,'#FAF9F5');
  assert.equal(part('closet-back').material.color,'#D1C7B8');
  assert.equal(part('closet-shelf-6').material.color,'#E6DECE');
  for(const p of model.parts.filter(m=>m.name.startsWith('closet-trim-')))assert.equal(p.material,part('entry-leaf-leaf').material);
});

test('sage paint is shared by cubbies and basket cabinetry without recoloring retained finishes',()=>{
  const {plan,model}=fixture(),part=n=>model.parts.find(m=>m.name===n);
  const painted=model.parts.filter(m=>/^(cubby-|basket-(case|packer|trim)-)/.test(m.name));
  assert.ok(painted.some(m=>m.name.startsWith('cubby-divider-')));
  assert.ok(painted.some(m=>m.name.startsWith('basket-case-')));
  const paint=painted[0].material;
  assert.equal(paint.color,plan.finishes.storagePaint);
  assert.ok(painted.every(m=>m.material===paint));
  assert.equal(part('closet-back').material.color,'#D1C7B8');
  assert.equal(part('closet-single-leaf').material.color,'#FAF9F5');
  assert.equal(part('entry-leaf-leaf').material.color,'#FAF9F5');
  assert.equal(part('basket-fixed-rail-0-1.5').material.color,'#bfc8cf');
  assert.ok(model.parts.filter(m=>m.name.startsWith('bench-seat')).every(m=>m.material!==paint && m.material.map));
  assert.equal(paint.color,'#B8C0AA');
  assert.ok(model.walls.every(m=>m.material.color==='#D1C7B8'));
  assert.equal(model.ceiling.material.color,'#eee9df');
  assert.notEqual(model.ceiling.material,model.walls[0].material);
});

test('rotated cabinet real constituents and exposed baseboards meet the new corner footprint',()=>{
  const {model}=fixture(),part=n=>bounds(model.parts.find(m=>m.name===n));
  const back=part('basket-case-back');
  close(back.x,0);close(back.X,.75);close(back.z,135);close(back.Z,156);close(back.Y,108);
  const shelf=part('basket-case-shelf-62.8');
  close(shelf.x,.75);close(shelf.X,16);close(shelf.z,135.75);close(shelf.Z,155.25);
  const bottom=part('baseboard-bottom');close(bottom.x,16);close(bottom.X,71.25);
  const left=model.parts.filter(m=>m.name.startsWith('baseboard-left-')).map(m=>bounds(m));
  close(Math.max(...left.map(b=>b.Z)),135);
  const caseParts=model.parts.filter(m=>/^basket-(case|packer|trim)-/.test(m.name));
  const boards=model.parts.filter(m=>m.name.startsWith('baseboard-'));
  for(const a of caseParts)for(const b of boards)assert.ok(separated(bounds(a),bounds(b)),`${a.name}/${b.name}`);
});

test('five-inch panel setback and real corner scribe preserve seat and full-size coat overhang',()=>{
  const {model,plan}=fixture(),part=n=>bounds(model.parts.find(m=>m.name===n));
  const seat=union(model.parts.filter(m=>m.name.startsWith('bench-seat')).map(m=>bounds(m)));
  close(seat.x,50);close(seat.X,72);close(seat.z,25.5);close(seat.Z,113.5);close(seat.y,16.5);close(seat.Y,18);
  const panels=model.parts.filter(m=>/^cubby-divider-/.test(m.name));
  for(const m of panels) {
    const b=bounds(m);assert.ok(b.x>=55-1e-5,m.name);
    assert.ok(b.X<=71.25+1e-5,m.name);
  }
  for(const name of new Set(panels.map(m=>m.name.split('-scribe-')[0]))){
    const b=union(panels.filter(m=>m.name.split('-scribe-')[0]===name).map(m=>bounds(m)));
    if(b.Y<=102.5)close(b.x-seat.x,5);
  }
  for(const i of [0,1,2,3,4]){
    const c=plan.cubbies[i],shelf=part(`cubby-${i}-shelf-76.2`),cap=part(`cubby-${i}-shelf-108`);
    close(shelf.x,55);close(shelf.X-shelf.x,16.25);close(cap.x,55);close(cap.X,72);
    close(c.hookMounts[0].x,(shelf.x+shelf.X)/2);
  }
  close(part('cubby-trim-frieze').x,55);
  const joint=part('cubby-closet-joint-scribe'),closet=part('closet-right-front-relieved'),first=part('cubby-divider-0-0-18');
  close(joint.x,55);close(joint.X,72);close(joint.z,closet.Z);close(joint.Z,first.z);
  close(joint.Z-joint.z,.75);close(joint.y,0);close(joint.Y,108);
  assert.ok(separated(joint,closet));assert.ok(separated(joint,seat));assert.ok(separated(joint,first));
  close(plan.cubbies[0].clearWidth,6.5);close(plan.closetEnclosure.clearWidth,70.5);
  for(const g of model.garments.filter(g=>g.kind==='adult-coat')){
    const b=union(g.meshes.map(m=>bounds(m)));close(b.x,51);close(b.X,71);
    close(55-b.x,4);assert.ok(b.x>=seat.x && b.X<=71.25);
  }
  const end=plan.cubbies.at(-1);
  assert.equal(end.name,'child-1');close(end.depth,20);close(end.y,93.5);close(end.y+end.depth,113.5);
  assert.ok(model.garments.find(g=>g.kind==='light-jacket' && g.bay===0));
  assert.ok(model.garments.filter(g=>['child-jacket','backpack'].includes(g.kind)).every(g=>g.bay===4));
});

test('all room and closet-surround walls share beige without recoloring doors, trim or shelves',()=>{
  const {model}=fixture(),walls=model.parts.filter(m=>/^(wall-|header-)/.test(m.name));
  assert.ok(walls.length>6);
  assert.ok(walls.every(m=>model.walls.includes(m)));
  const paint=walls[0].material;
  for(const m of walls){assert.equal(m.material,paint);assert.equal(m.material.color,'#D1C7B8');assert.ok(m.geometry.attributes.position.count>=8);}
  const closetWalls=model.parts.filter(m=>/^closet-(back|(left|right)-(side|front)|upper-front)(-|$)/.test(m.name));
  assert.ok(closetWalls.length>=7);
  for(const m of closetWalls)assert.equal(m.material,paint,m.name);
  assert.equal(model.parts.find(m=>m.name==='closet-cap').material.color,'#E6DECE');
  for(const m of model.parts.filter(m=>/^(casing-|baseboard-|closet-trim-)/.test(m.name)))
    assert.equal(m.material.color,'#FAF9F5');
  const css=fs.readFileSync('assets/css/mud-room.css','utf8');
  assert.match(css,/\.internal-wall\{fill:#D1C7B8/);assert.match(css,/\.exterior-wall\{fill:#D1C7B8/);
  assert.match(css,/\.room-wall-finish\{fill:#D1C7B8/);
});

test('production toolbar transitions restore doors/grid and Storage targets the rotated front',()=>{
  const vm=require('node:vm'),source=fs.readFileSync('assets/js/mud-room-3d.js','utf8');
  const start=source.indexOf('    const views = {'),end=source.indexOf('    function resize()',start);
  assert.ok(start>0 && end>start);
  const {model,plan}=fixture(),listeners={},elements={};
  for(const id of ['mudroom-view','mudroom-closet','mudroom-grid-toggle','mudroom-reset'])
    elements[id]={value:id==='mudroom-view'?'Room':'',checked:true,addEventListener:(e,fn)=>{listeners[`${id}:${e}`]=fn;}};
  const camera={position:{fromArray(v){this.value=v;}},updateProjectionMatrix(){}};
  const controls={target:{fromArray(v){this.value=v;}},update(){}};
  let renders=0;
  vm.runInNewContext(source.slice(start,end),{document:{getElementById:id=>elements[id]},model,plan,camera,controls,render(){renders++;}});
  const trigger=(id,e='change')=>listeners[`${id}:${e}`]();
  assert.equal(elements['mudroom-closet'].checked,false);assert.equal(elements['mudroom-grid-toggle'].checked,false);
  elements['mudroom-closet'].checked=true;trigger('mudroom-closet');
  close(model.doors[0].pivot.rotation.y,-Math.PI/2);close(model.doors[1].pivot.rotation.y,Math.PI);
  elements['mudroom-grid-toggle'].checked=true;trigger('mudroom-grid-toggle');assert.equal(model.grid.visible,true);
  elements['mudroom-view'].value='Storage';trigger('mudroom-view');
  assert.ok(camera.position.value[0]>16/12);close(controls.target.value[2],145.5/12);
  assert.equal(model.grid.visible,true);close(model.doors[0].pivot.rotation.y,-Math.PI/2);
  trigger('mudroom-reset','click');assert.equal(elements['mudroom-view'].value,'Room');
  assert.equal(model.grid.visible,false);assert.equal(elements['mudroom-grid-toggle'].checked,false);
  assert.equal(elements['mudroom-closet'].checked,false);close(model.doors[0].pivot.rotation.y,0);
  close(model.doors[1].pivot.rotation.y,Math.PI/2);assert.ok(renders>=4);
});

test('all scribed seat solids have satin procedural wood with continuous longitudinal UVs and eased front',()=>{
  const {model}=fixture(),seats=model.parts.filter(m=>m.name.startsWith('bench-seat'));
  const material=seats[0].material,texture=material.map,{data,width,height}=texture.image;
  assert.equal(width,512);assert.equal(height,128);assert.equal(texture.colorSpace,THREE.SRGBColorSpace);
  assert.equal(texture.needsUpdate,true);close(material.roughness,.43);close(material.metalness,0);
  let along=0,across=0;
  for(let y=1;y<height;y++)for(let x=1;x<width;x++){
    const i=(y*width+x)*4;along+=Math.abs(data[i]-data[i-4]);across+=Math.abs(data[i]-data[i-width*4]);
    assert.equal(data[i+3],255);assert.ok(data[i]>data[i+1]&&data[i+1]>data[i+2]);
  }
  assert.ok(across>along*8,'grain must run along U, not across the seat');
  for(const m of seats) {
    assert.equal(m.material,material);const b=bounds(m);close(b.y,16.5);close(b.Y,18);
    const p=m.geometry.attributes.position,uv=m.geometry.attributes.uv;
    assert.equal(uv.count,p.count);
    for(let i=0;i<p.count;i++){
      close(uv.getX(i),(p.getZ(i)*12+m.position.z*12-25.5)/88);
      close(uv.getY(i),(p.getX(i)*12+m.position.x*12)/22);
    }
  }
  const m=seats.find(m=>Math.abs(bounds(m).x-50)<1e-5),p=m.geometry.attributes.position;
  assert.ok(Array.from({length:p.count},(_,i)=>[p.getX(i)*12+m.position.x*12,p.getY(i)*12+m.position.y*12])
    .some(([x,y])=>Math.abs(x-50.1)<1e-5&&Math.abs(y-18)<1e-5),'real .1-inch eased top front');
});

test('every bay has the same 70/50.4 side-hook pattern, dimensions, inward normals and safe front offset',()=>{
  const {plan,model}=fixture();
  for(const [bay,c] of plan.cubbies.entries()) {
    assert.deepEqual(c.hooks,[70,70,50.4,50.4]);
    assert.deepEqual(c.hookMounts.map(h=>[h.x,h.y-c.y,h.height,h.direction]),
      [[63.125,.75,70,1],[63.125,c.depth-.75,70,-1],[63.125,.75,50.4,1],[63.125,c.depth-.75,50.4,-1]]);
    for(const [i,h] of c.hookMounts.entries()) {
      const b=bounds(model.parts.find(m=>m.name===`hook-${bay}-${i}`));
      close(b.X-b.x,.6);close(b.Y-b.y,.6);close(b.Z-b.z,1.25);
      close((b.x+b.X)/2,h.x);close((b.y+b.Y)/2,h.height);
      close(h.direction>0?b.z:b.Z,h.y);
      const t=bounds(model.parts.find(m=>m.name===`hook-tip-${bay}-${i}`));
      close(t.Y,h.height+1);assert.ok(t.Y<75.45);
      close((b.x+b.X)/2,(55+71.25)/2);
    }
  }
  const n=plan.cubbies[0],j=union(model.garments.find(g=>g.kind==='light-jacket').meshes.filter(m=>!/-neck$|-loop$/.test(m.name)).map(m=>bounds(m)));
  close(n.clearWidth-2*1.25,4);
  close(j.z-(n.y+.75+1.25),.3625);
  close(n.y+n.depth-.75-1.25-j.Z,.3625);
  close(71.25-j.X,.625);
  close(55-j.x,2.375);
});

test('taper-aware cloth collision catches both surface and fully contained hook mutations',()=>{
  const {model}=fixture(),body=model.garments.find(g=>g.id==='adult-coat-0').meshes.find(m=>m.name.endsWith('-body'));
  assert.equal(clothHitsBox(body,{x:60.5,X:61,z:78.55,Z:79.05,y:49,Y:50}),true);
  assert.equal(clothHitsBox(body,{x:66.275,X:66.675,z:78.55,Z:79.05,y:49,Y:50}),true);
  const sleeve=model.garments.find(g=>g.id==='adult-coat-0').meshes.find(m=>m.name.endsWith('sleeve--1'));
  const hook=bounds(model.parts.find(m=>m.name==='hook-3-2'));
  assert.equal(separated(bounds(sleeve),hook),true,'compact lower hook clears the actual sleeve envelope');
  assert.equal(clothHitsBox(sleeve,hook),false);
});

test('five owner-width bays convert once, with a locally scribed seat and open floor',()=>{
  const {plan,model}=fixture();
  const seats=model.parts.filter(m=>m.name.startsWith('bench-seat')).map(m=>bounds(m));
  close(Math.min(...seats.map(b=>b.x)),50);close(Math.max(...seats.map(b=>b.X)),72);
  close(Math.min(...seats.map(b=>b.z)),25.5);close(Math.max(...seats.map(b=>b.Z)),113.5);
  for(const b of seats){close(b.y,16.5);close(b.Y,18);}
  assert.equal(model.parts.filter(m=>/^hook-\d+-\d+$/.test(m.name)).length,20);
  for(const [i,c] of plan.cubbies.entries()) {
    for(const m of model.parts.filter(m=>m.name.startsWith(`cubby-${i}-shelf-`)))assert.ok(bounds(m).y>=75.45-1e-5);
    close(bounds(model.parts.find(m=>m.name===`cubby-${i}-shelf-108`)).Y,108);
  }
  assert.equal(model.parts.filter(m=>/^shoe-cell-shelf-/.test(m.name)).length,0);
  assert.equal(model.baskets.length,6);
  assert.equal(model.parts.filter(m=>/^floor-shoe/.test(m.name)).length,0);
  assert.equal(model.boots.length,2);
  for(const boot of model.boots) {
    const b=union(boot.meshes.map(m=>bounds(m)));
    close(b.y,0);close(b.Y,14);close(16.5-b.Y,2.5);close(b.X-b.x,16);close(b.Z-b.z,6.5);
    const c=plan.cubbies.find(c=>c.name==='child-1');
    assert.ok(b.z>c.y+.75 && b.Z<c.y+c.depth-.75);
    close(b.x-55,.125);close(71.25-b.X,.125);
  }
});

test('unchanged full stock entry trim has zero positive intersections with scribed joinery',()=>{
  const {model}=fixture();
  const trim=model.parts.filter(m=>m.name.startsWith('casing-entry-'));
  const casework=model.parts.filter(m=>/^(bench-seat|cubby-)/.test(m.name));
  assert.equal(trim.length,5);
  for(const a of trim)for(const b of casework)
    assert.ok(separated(bounds(a),bounds(b)),`${a.name} / ${b.name}`);
  const leg=bounds(trim.find(m=>m.name.includes('leg-112.375')));
  close(leg.x,71.25);close(leg.z,112.375);close(leg.Z,115.875);
  const cap=bounds(trim.find(m=>m.name.endsWith('-cap')));
  close(cap.x,70.5);close(cap.y,101.625);close(cap.Y,102.625);
  assert.ok(casework.some(m=>m.name.includes('scribe')));
  // Mutation proves the intersection test sees the originally conflicting corner.
  const uncut={x:71.25,X:72,z:112.75,Z:113.5,y:18,Y:108};
  assert.equal(separated(uncut,leg),false);
});

test('sculpted inventory has ONE child set, TWO adult coats penultimate, new narrow jacket, hat and closet coat',()=>{
  const {model}=fixture(), count=k=>model.garments.filter(g=>g.kind===k).length;
  assert.equal(count('child-jacket'),1);assert.equal(count('backpack'),1);
  assert.equal(count('adult-coat'),2);assert.equal(count('hat'),1);assert.equal(count('closet-coat'),1);
  assert.equal(count('light-jacket'),1);
  assert.equal(model.garments.find(g=>g.kind==='light-jacket').bay,0);
  for(const g of model.garments) {
    assert.ok(g.meshes.length>=3,g.id);
    for(const m of g.meshes) {
      assert.ok(m.geometry.attributes.position.count>30,m.name);
      assert.ok(m.geometry.index.length>50,m.name);
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    }
  }
  assert.ok(model.garments.filter(g=>g.kind==='adult-coat'||g.kind==='hat').every(g=>g.bay===3));
});

test('full garment vertices prove unscaled forward drape within seat rather than shallow case',()=>{
  const {plan,model}=fixture(),narrow=plan.cubbies[0];
  const jacket=model.garments.find(g=>g.kind==='light-jacket');
  const b=union(jacket.meshes.map(m=>bounds(m)));
  const fabric=union(jacket.meshes.filter(m=>!/-neck$|-loop$/.test(m.name)).map(m=>bounds(m)));
  close(b.X-b.x,18);close(fabric.Z-fabric.z,3.275);
  close(b.y,38);close(b.Y,72);
  close(fabric.z-(narrow.y+.75),1.6125);close(narrow.y+narrow.depth-.75-fabric.Z,1.6125);
  close(71.25-b.X,.625);
  assert.equal(jacket.hook,0);assert.deepEqual(narrow.hooks,[70,70,50.4,50.4]);
  // Inspect every actual loft vertex, including sleeves, neck bridge and loop.
  for(const g of model.garments.filter(g=>g.bay!==null)) {
    const c=plan.cubbies[g.bay];
    for(const mesh of g.meshes) {
      const a=mesh.geometry.attributes.position;
      for(let i=0;i<a.count;i++) {
        assert.ok(a.getX(i)*12>=50-1e-5 && a.getX(i)*12<=71.25+1e-5,mesh.name);
        assert.ok(a.getZ(i)*12>=c.y+.75-1e-5 && a.getZ(i)*12<=c.y+c.depth-.75+1e-5,mesh.name);
      }
    }
  }
  const adults=model.garments.filter(g=>g.kind==='adult-coat').map(g=>union(g.meshes.map(m=>bounds(m))));
  close(adults[1].z-adults[0].Z,3.4);
  for(const g of model.garments.filter(g=>g.kind==='adult-coat')){
    const body=union(g.meshes.filter(m=>!/-neck$|-loop$/.test(m.name)).map(m=>bounds(m)));
    close(body.X-body.x,20);close(body.Z-body.z,6);
  }
});

test('fixed case constituents meet at joinery faces without positive overlapping solids',()=>{
  const {model}=fixture(),fixed=model.parts.filter(m=>/^(bench-seat|cubby-|basket-case-|basket-packer-|basket-trim-|closet-(back|left-side|right-side|left-front|right-front|upper-front|cap$|shelf-|trim-))/.test(m.name));
  for(let i=0;i<fixed.length;i++)for(let j=i+1;j<fixed.length;j++)
    assert.ok(separated(bounds(fixed[i]),bounds(fixed[j])),`${fixed[i].name} / ${fixed[j].name}`);
});

test('full sculpted garment vertices stay over the seat, within bay sides and below first shelf',()=>{
  const {plan,model}=fixture();
  for(const g of model.garments.filter(g=>g.bay!==null)) {
    const c=plan.cubbies[g.bay];
    for(const m of g.meshes) {
      const b=bounds(m);
      assert.ok(b.x>=50-1e-5 && b.X<=71.25+1e-5,m.name);
      assert.ok(b.z>=c.y+.75-1e-5 && b.Z<=c.y+c.depth-.75+1e-5,m.name);
      assert.ok(g.support==='shelf' ? b.y>=76.2-1e-5 && b.Y<85.25 : b.y>18 && b.Y<75.45,m.name);
    }
    if(g.kind==='adult-coat') {
      const b=union(g.meshes.map(m=>bounds(m)));
      close(b.X-b.x,20);
      const body=union(g.meshes.filter(m=>!/-neck$|-loop$/.test(m.name)).map(m=>bounds(m)));
      close(body.Z-body.z,6);
      const fabric=union(g.meshes.filter(m=>!/-loop$/.test(m.name)).map(m=>bounds(m)));
      close(fabric.Y-fabric.y,g.id==='adult-coat-0'?48:41);
      close(b.y-18,g.id==='adult-coat-0'?5:12);
    }
  }
});
function union(bs) {return {x:Math.min(...bs.map(b=>b.x)),X:Math.max(...bs.map(b=>b.X)),
  y:Math.min(...bs.map(b=>b.y)),Y:Math.max(...bs.map(b=>b.Y)),
  z:Math.min(...bs.map(b=>b.z)),Z:Math.max(...bs.map(b=>b.Z))};}

test('separate garments do not intersect each other, panels, shelves, trim or wood seat',()=>{
  const {model}=fixture(), gs=model.garments;
  const fixed=model.parts.filter(m=>/^(cubby-|bench-seat|closet-(shelf|back|cap|left-side|right-side)|casing-entry)/.test(m.name));
  for(const g of gs)for(const a of g.meshes)for(const b of fixed)
    assert.ok(separated(bounds(a),bounds(b)),`${a.name} / ${b.name}`);
  for(let i=0;i<gs.length;i++)for(let j=i+1;j<gs.length;j++)for(const a of gs[i].meshes)for(const b of gs[j].meshes)
    assert.ok(separated(bounds(a),bounds(b)),`${a.name} / ${b.name}`);
});

test('all garment loops contact the correct hook-tip crown; no floating supported loops',()=>{
  const {model}=fixture();
  for(const g of model.garments.filter(g=>g.bay!==null && g.support!=='shelf')) {
    const loop=bounds(g.meshes.find(m=>m.name.endsWith('-loop')));
    const tip=bounds(model.parts.find(m=>m.name===`hook-tip-${g.bay}-${g.hook}`));
    close(loop.y,tip.Y);
    assert.ok(loop.x<tip.X && loop.X>tip.x && loop.z<tip.Z && loop.Z>tip.z,g.id);
  }
});

test('unused hooks and other garments hooks do not penetrate full garment geometry',()=>{
  const {model}=fixture(),hooks=model.parts.filter(m=>/^hook-(tip-)?\d+-\d+$/.test(m.name));
  for(const g of model.garments)for(const m of g.meshes)for(const h of hooks) {
    if(h.name===`hook-${g.bay}-${g.hook}`||h.name===`hook-tip-${g.bay}-${g.hook}`)continue;
    assert.ok(separated(bounds(m),bounds(h))||!clothHitsBox(m,bounds(h)),`${m.name} / ${h.name}`);
  }
});

test('right-divider bags have parallel backs, attached loops and shelf-supported cap',()=>{
  const {model,plan}=fixture();
  for(const g of model.garments.filter(g=>g.kind==='backpack')) {
    const c=plan.cubbies[g.bay],body=bounds(g.meshes.find(m=>m.name.endsWith('-body')));
    const straps=union(g.meshes.filter(m=>m.name.includes('-strap-')).map(m=>bounds(m)));
    close(body.X-body.x,10.4);close(body.Z-body.z,4.2);
    close(c.y+c.depth-.75-straps.Z,.25);
    close((body.x+body.X)/2,c.hookMounts[1].x);
    const handle=bounds(g.meshes.find(m=>m.name.endsWith('-handle')));
    assert.ok(handle.z<=body.Z && handle.Z>=c.hookMounts[1].y-1.7);
  }
  const cap=model.garments.find(g=>g.kind==='hat'),b=union(cap.meshes.map(m=>bounds(m)));
  assert.equal(cap.hook,null);assert.equal(cap.support,'shelf');
  close(b.y,76.2);close(85.25-b.Y,4.65);
  assert.ok(cap.meshes.some(m=>m.name.endsWith('-bill')));
  assert.equal(model.parts.filter(m=>/^hook-3-\d+$/.test(m.name)).length,4);
});

test('generic flush closet leaf measures 23 minimum clear, real pulls and connected recess',()=>{
  const {model,plan}=fixture(), d=model.doors[0];
  const leaf=bounds(d.pivot.children.find(m=>m.name.endsWith('-leaf')),0,d.pivot.position);
  close(leaf.Z*1,25.5);close(leaf.z,23.75);close((leaf.z+leaf.Z)/2,24.625);
  close(leaf.z-.75,23);close(leaf.X-leaf.x,36);close(leaf.Y,96);
  assert.equal(model.doors.length,2);
  assert.equal(model.parts.filter(m=>/hinge/.test(m.name)).length,0);
  close(bounds(model.parts.find(m=>m.name==='closet-cap')).X-.75,70.5);
  const coat=union(model.garments.find(g=>g.kind==='closet-coat').meshes.map(m=>bounds(m)));
  close(coat.z-.75,.5);close(leaf.z-coat.Z,.5);
  close(coat.X-coat.x,5);close(coat.Z-coat.z,22);
  close(coat.y,10.5);close(coat.Y-coat.y,60);
  close(coat.y-6,4.5);close(83.25-coat.Y,12.75);
  const cuff=model.garments.find(g=>g.kind==='closet-coat').meshes.find(m=>m.name.endsWith('cuff-1'));
  close(bounds(cuff).y,39); // Long body, not implausibly body-length sleeves.
  assert.deepEqual(plan.closetShelfTops,[6,84]);
  assert.equal(plan.fixtures.filter(f=>f.id.startsWith('closet-')).length,5);
});

test('SAT full 0..90 sweep includes real leaf/pulls against all garments, joinery and exposed trim',()=>{
  const {model}=fixture();
  const fixed=model.parts.filter(m=>!model.doors.some(d=>d.pivot.children.includes(m))&&!/^(grid-|tile-|floor$|ceiling$)/.test(m.name));
  for(const d of model.doors)for(let angle=0;angle<=90;angle+=.5) {
    const theta=-(d.data.closedAngle+d.data.swing*angle*Math.PI/180);
    for(const a of d.pivot.children)for(const b of fixed)
      assert.ok(separated(bounds(a,theta,d.pivot.position),bounds(b)),`${a.name} ${angle}: ${b.name}`);
  }
  model.setDoors(false);close(model.doors[0].pivot.rotation.y,0);close(model.doors[1].pivot.rotation.y,Math.PI/2);
});

test('poses, grid, ceiling cutaway and factory isolation restore without layout mutation',()=>{
  const {model,plan}=fixture(), before=JSON.stringify(plan);
  for(let i=0;i<3;i++){model.setCloset(true);close(model.doors[0].pivot.rotation.y,-Math.PI/2);
    close(model.doors[1].pivot.rotation.y,Math.PI);
    model.setDoors(false);close(model.doors[0].pivot.rotation.y,0);close(model.doors[1].pivot.rotation.y,Math.PI/2);}
  assert.equal(JSON.stringify(plan),before);assert.equal(model.grid.visible,false);assert.equal(model.ceiling.visible,false);
  const xs=model.parts.filter(m=>m.name.startsWith('grid-x-')).map(m=>bounds(m).x);
  for(let i=1;i<xs.length;i++)close(xs[i]-xs[i-1],12);
  plan.cubbies[0].hooks[0]=0;assert.equal(layout.createPlan().cubbies[0].hooks[0],70);
});

test('entry offset pivot preserves closed opening plane and clears own hinge casing',()=>{
  const {model}=fixture(),d=model.doors.find(d=>!d.closet);
  const leaf=d.pivot.children.find(m=>m.name.endsWith('-leaf'));
  const jamb=model.parts.find(m=>m.name==='casing-entry-leg-152.125');
  close(d.pivot.position.x*12,70.5);
  const closed=bounds(leaf,Math.PI/2,d.pivot.position);
  close((closed.x+closed.X)/2,72);close(closed.z,116);close(closed.Z,152);
  assert.equal(separated(bounds(leaf,Math.PI,d.pivot.position),bounds(jamb)),true);
  const {plan}=fixture();
  plan.openings.find(o=>o.id==='entry').strikeRebate.length=0;
  const unreconciled=build(THREE,layout,plan),bad=unreconciled.doors.find(d=>!d.closet);
  assert.ok(unreconciled.parts.filter(m=>m.name.startsWith('wall-right')).some(m=>
    !separated(bounds(bad.pivot.children[0],Math.PI/2+.5*Math.PI/180,bad.pivot.position),bounds(m))),
    'Mutation must detect strike-wall collision without modeled rebate');
});

test('loft export is closed triangulated curved geometry, not an empty mock',()=>{
  const a=loft([[0,0,0,2,1],[.5,4,0,1.5,.75]]);
  assert.equal(a.positions.length,34*3);assert.equal(a.indices.length,64*3);
  assert.ok(new Set(a.positions.map(v=>v.toFixed(5))).size>10);
  assert.ok(a.indices.every(i=>i>=0 && i<a.positions.length/3));
});
test('standalone resources remain independent, on demand and reset grid/closet',()=>{
  for(const file of ['mud-room-geometry.js','mud-room-3d.js'])assert.doesNotMatch(fs.readFileSync(`assets/js/${file}`,'utf8'),/floor-plan-|upstairs-layout|\.json|localStorage|setAnimationLoop|setInterval/);
  const s=fs.readFileSync('assets/js/mud-room-3d.js','utf8');
  assert.match(s,/closet.checked = false; model.setDoors\(false\)/);assert.match(s,/grid.checked = false; model.grid.visible = false/);
  assert.doesNotMatch(s,/drawers|setBaskets/);
  assert.doesNotMatch(fs.readFileSync('mud-room.html','utf8'),/mudroom-drawers|> Drawers/);
  assert.match(s,/ResizeObserver/);assert.match(s,/catch \(cause\)/);
});

test('six static garage-facing wire baskets fit packers and manual operating envelope clears door sweeps',()=>{
  const {model,plan}=fixture(),b=plan.baskets;
  assert.deepEqual(model.baskets.map(x=>x.label),['Socks 1','Socks 2','Socks 3','Gloves','Hats','Spare']);
  const packers=model.parts.filter(m=>m.name.startsWith('basket-packer-')).map(m=>bounds(m));
  assert.equal(packers.length,2);close(packers[1].z-packers[0].Z,18);
  const sides=model.parts.filter(m=>m.name.startsWith('basket-case-side-')).map(m=>bounds(m));
  close(sides[1].z-sides[0].Z,19.5);close(sides[0].X-sides[0].x,15.25);
  close(b.frontMountOffset*25.4,80);
  const moving=model.baskets.flatMap(x=>x.meshes);
  const fixed=model.parts.filter(m=>!moving.includes(m)&&!model.doors.some(d=>d.pivot.children.includes(m))
    && !/^(grid-|tile-|floor$|ceiling$|basket-fixed-rail-|basket-intermediate-rail-)/.test(m.name));
  for(const [i,basket] of model.baskets.entries()) {
    assert.ok(basket.meshes.length>70);
    const closed=union(basket.meshes.map(m=>bounds(m)));
    close(closed.x,1.75);close(closed.X,15.75);close(closed.z,136.5);close(closed.Z,154.5);
    close(closed.y,b.bottoms[i]);close(closed.Y-closed.y,7.3);
    close(closed.x-.75,1);
    close(basket.frontMountX,16-80/25.4);
    for(let travel=0;travel<=14;travel+=.5) {
      const origin={x:travel/12,y:0,z:0};
      for(const m of basket.meshes) {
        const mb=bounds(m,0,origin);
        for(const f of fixed) assert.ok(separated(mb,bounds(f)),`${m.name} at ${travel} / ${f.name}`);
        for(const d of model.doors)for(let angle=0;angle<=90;angle+=3) {
          const theta=-(d.data.closedAngle+d.data.swing*angle*Math.PI/180);
          for(const leaf of d.pivot.children)
            assert.ok(separated(bounds(leaf,theta,d.pivot.position),mb),`${leaf.name} / ${m.name}`);
        }
      }
    }
    close(34.5-(closed.X+14),4.75);
    if(i<5)close(b.bottoms[i+1]-closed.Y,3);
  }
  const snapshot=JSON.stringify(plan);
  assert.equal(model.setBaskets,undefined);
  assert.ok(model.baskets.every(b=>!b.group && !b.slides));
  assert.equal(JSON.stringify(plan),snapshot);
  const trim=model.parts.filter(m=>m.name.startsWith('closet-trim-'));
  assert.ok(trim.length>=5);assert.ok(trim.every(m=>m.material.color==='#FAF9F5'));
});

test('lowered shelf boards and packers meet at 62.8 without positive overlap',()=>{
  const {model}=fixture(),part=n=>bounds(model.parts.find(m=>m.name===n));
  const low=part('basket-case-shelf-62.8'),upper=part('basket-case-shelf-80');
  close(low.y,62.8);close(low.Y,63.55);close(upper.y,80);close(upper.Y,80.75);
  for(const m of model.parts.filter(m=>m.name.startsWith('basket-packer-'))) {
    const b=bounds(m);close(b.y,.75);close(b.Y,low.y);close(b.Y-b.y,62.05);
  }
  const last=union(model.baskets.at(-1).meshes.map(m=>bounds(m)));
  close(last.Y,60.8);close(low.y-last.Y,2);
  for(let i=0;i<6;i++)for(const type of ['fixed','intermediate']) {
    const rails=model.parts.filter(m=>m.name.startsWith(`basket-${type}-rail-${i}-`));
    assert.equal(rails.length,2);
    for(const rail of rails)close(bounds(rail).y,model.baskets[i].bottom+(type==='fixed'?3:3.3));
  }
});

test('actual closed routed backing facets remove material at the shared seventeen joints',()=>{
  const {model,plan}=fixture(),joints=plan.cubbies.flatMap(c=>layout.backingJoints(plan,c));
  assert.equal(joints.length,17);
  let removed=0;const valleys=new Set();
  for(const mesh of model.parts.filter(m=>m.name.startsWith('cubby-back-'))) {
    const a=mesh.geometry.attributes.position,b=bounds(mesh);
    assert.ok(a.count>30);close(b.x,71.25);close(b.X,72);
    const points=Array.from({length:a.count},(_,i)=>[a.getX(i)*12,a.getY(i)*12,a.getZ(i)*12]);
    let volume=0,slopes=0;const edges=new Map();
    const key=p=>p.map(v=>v.toFixed(5)).join(',');
    for(let i=0;i<points.length;i+=3) {
      const [p,q,r]=points.slice(i,i+3);
      volume+=(p[0]*(q[1]*r[2]-q[2]*r[1])+p[1]*(q[2]*r[0]-q[0]*r[2])+p[2]*(q[0]*r[1]-q[1]*r[0]))/6;
      const u=q.map((v,j)=>v-p[j]),v=r.map((v,j)=>v-p[j]);
      const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      if(normal[0]<-1e-8 && Math.abs(normal[2])>1e-8)slopes++;
      for(const [a,b] of [[p,q],[q,r],[r,p]]){const k=[key(a),key(b)].sort().join('|');edges.set(k,(edges.get(k)||0)+1);}
    }
    assert.ok([...edges.values()].every(n=>n===2),'closed triangulated solid');
    for(const p of points) {
      const x=p[0]+mesh.position.x*12,z=p[2]+mesh.position.z*12;
      assert.ok(x>=71.25-1e-5 && x<=72+1e-5);
      if(Math.abs(x-71.375)<1e-5) {
        assert.ok(joints.some(y=>Math.abs(y-z)<1e-5));valleys.add(z.toFixed(5));
      }
    }
    if(b.z<109.05 && b.Z>109.05)assert.ok(slopes>0,'real non-flat V normals');
    removed+=(b.X-b.x)*(b.Y-b.y)*(b.Z-b.z)-Math.abs(volume);
  }
  assert.equal(valleys.size,17);
  close(removed,17*.5*.125*.125*(16.5+89.25));
});

test('production viewer handlers change modes, views, joint doors and grid then restore defaults',async()=>{
  const vm=require('node:vm'),source=fs.readFileSync('assets/js/mud-room-3d.js','utf8');
  assert.equal((source.match(/await import\('three'\)/g)||[]).length,1);
  assert.equal((source.match(/await import\('three\/addons\/controls\/OrbitControls.js'\)/g)||[]).length,1);
  const elements={},vector=()=>({x:0,y:0,z:0,fromArray(a){[this.x,this.y,this.z]=a;},set(x,y,z){Object.assign(this,{x,y,z});}});
  const element=id=>elements[id]||=( {hidden:false,value:'',checked:false,handlers:{},
    addEventListener(name,fn){this.handlers[name]=fn;},replaceChildren(c){this.canvas=c;},
    getBoundingClientRect(){return {width:1200,height:795};},setAttribute(){}} );
  element('mudroom-view').value='Room';element('mudroom-mode').value='3d';
  let camera,model,orbit,renders=0;
  const mock={...THREE,Scene:class{add(){}},Color:class{},HemisphereLight:class{},
    DirectionalLight:class{constructor(){this.position=vector();}},
    PerspectiveCamera:class{constructor(){camera=this;this.position=vector();}updateProjectionMatrix(){}},
    WebGLRenderer:class{constructor(){this.domElement=element('canvas');}setPixelRatio(){}setSize(){}render(){renders++;}}};
  class OrbitControls{constructor(){orbit=this;this.target=vector();}addEventListener(_,fn){this.change=fn;}update(){this.change();}}
  const sandbox={document:{getElementById:element},window:{dispatchEvent(){},addEventListener(){}},Event:class{},devicePixelRatio:1,
    ResizeObserver:class{constructor(fn){this.fn=fn;}observe(){this.fn();}},
    requestAnimationFrame:fn=>fn(),MudroomLayout:layout,
    MudroomGeometry:{build(){model=fixture().model;return model;}},mock,orbitModule:{OrbitControls}};
  await vm.runInNewContext(source.replace("await import('three')",'mock')
    .replace("await import('three/addons/controls/OrbitControls.js')",'orbitModule'),sandbox);
  const change=(id,value)=>{const el=element(id);if(typeof value==='boolean')el.checked=value;else el.value=value;el.handlers.change();};
  assert.equal(element('mudroom-error').textContent,undefined);
  change('mudroom-mode','2d');assert.equal(element('mudroom-3d').hidden,true);assert.equal(element('mudroom-plan').hidden,false);
  change('mudroom-mode','3d');assert.equal(element('mudroom-model-controls').hidden,false);
  change('mudroom-closet',true);change('mudroom-grid-toggle',true);
  assert.equal(model.grid.visible,true);
  const open=model.doors.map(d=>d.pivot.rotation.y);
  assert.ok(open.some(n=>Math.abs(n)>1));
  for(const view of ['Closet','Cubbies','Storage','Top','Room']) {
    change('mudroom-view',view);assert.deepEqual(model.doors.map(d=>d.pivot.rotation.y),open);
    assert.equal(model.grid.visible,true);
    if(view==='Storage') {
      close(camera.position.x,5.5);close(camera.position.z,12.125);close(camera.fov,100);
      close(orbit.target.x,.7);
      // The corrected camera ray is inside the room and behind the cubby run.
      assert.ok(camera.position.x<6 && camera.position.z>113.5/12);
      const visibleHeight=2*(camera.position.x-16/12)*Math.tan(camera.fov*Math.PI/360);
      assert.ok(visibleHeight>9,'full 108-inch tower fits vertical field');
    }
  }
  element('mudroom-reset').handlers.click();
  assert.equal(element('mudroom-view').value,'Room');assert.equal(element('mudroom-closet').checked,false);
  assert.equal(model.grid.visible,false);assert.equal(element('mudroom-grid-toggle').checked,false);
  for(const d of model.doors)close(d.pivot.rotation.y,-d.data.closedAngle);
  assert.ok(renders>10);
});
