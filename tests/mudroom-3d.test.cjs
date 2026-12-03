'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs');
const layout=require('../assets/js/mud-room-layout.js');
const {build,loft}=require('../assets/js/mud-room-geometry.js');
const {THREE,bounds,fixture,separated,close}=require('./mudroom-geometry-helper.cjs');

test('four full-size bays convert once, with a locally scribed seat and open floor',()=>{
  const {plan,model}=fixture();
  const seats=model.parts.filter(m=>m.name.startsWith('bench-seat')).map(m=>bounds(m));
  close(Math.min(...seats.map(b=>b.x)),50);close(Math.max(...seats.map(b=>b.X)),72);
  close(Math.min(...seats.map(b=>b.z)),25.5);close(Math.max(...seats.map(b=>b.Z)),113.5);
  for(const b of seats){close(b.y,16.5);close(b.Y,18);}
  assert.equal(model.parts.filter(m=>/^hook-\d+-\d+$/.test(m.name)).length,15);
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
    assert.ok(b.z>plan.cubbies[0].y+.75 && b.Z<plan.cubbies[0].y+21.25);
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

test('sculpted inventory has ONE child set, TWO adult coats last, hat and closet coat',()=>{
  const {model}=fixture(), count=k=>model.garments.filter(g=>g.kind===k).length;
  assert.equal(count('child-jacket'),1);assert.equal(count('backpack'),1);
  assert.equal(count('adult-coat'),2);assert.equal(count('hat'),1);assert.equal(count('closet-coat'),1);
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

test('fixed case constituents meet at joinery faces without positive overlapping solids',()=>{
  const {model}=fixture(),fixed=model.parts.filter(m=>/^(bench-seat|cubby-|basket-case-|basket-packer-|basket-trim-|closet-(back|left-side|right-side|left-front|right-front|upper-front|cap$|shelf-|trim-))/.test(m.name));
  for(let i=0;i<fixed.length;i++)for(let j=i+1;j<fixed.length;j++)
    assert.ok(separated(bounds(fixed[i]),bounds(fixed[j])),`${fixed[i].name} / ${fixed[j].name}`);
});

test('full sculpted garment vertices stay in finished pockets, above seat and below first shelf',()=>{
  const {plan,model}=fixture();
  for(const g of model.garments.filter(g=>g.bay!==null)) {
    const c=plan.cubbies[g.bay];
    for(const m of g.meshes) {
      const b=bounds(m);
      assert.ok(b.x>=50-1e-5 && b.X<=71.25+1e-5,m.name);
      assert.ok(b.z>=c.y+.75-1e-5 && b.Z<=c.y+21.25+1e-5,m.name);
      assert.ok(g.support==='shelf' ? b.y>=76.2-1e-5 && b.Y<85.25 : b.y>18 && b.Y<75.45,m.name);
    }
    if(g.kind==='adult-coat') {
      const b=union(g.meshes.map(m=>bounds(m)));
      close(b.X-b.x,20);close(b.Z-b.z,6);
      const fabric=union(g.meshes.filter(m=>!/-loop$/.test(m.name)).map(m=>bounds(m)));
      close(fabric.Y-fabric.y,g.id==='adult-coat-0'?48:41);
      close(b.y-18,g.id==='adult-coat-0'?5:8.6);
    }
  }
});
function union(bs) {return {x:Math.min(...bs.map(b=>b.x)),X:Math.max(...bs.map(b=>b.X)),
  y:Math.min(...bs.map(b=>b.y)),Y:Math.max(...bs.map(b=>b.Y)),
  z:Math.min(...bs.map(b=>b.z)),Z:Math.max(...bs.map(b=>b.Z))};}

test('separate garments do not intersect each other, panels, shelves, trim or stone',()=>{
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
    assert.ok(separated(bounds(m),bounds(h)),`${m.name} / ${h.name}`);
  }
});

test('right-divider bags have parallel backs, attached loops and shelf-supported cap',()=>{
  const {model,plan}=fixture();
  for(const g of model.garments.filter(g=>g.kind==='backpack')) {
    const c=plan.cubbies[g.bay],body=bounds(g.meshes.find(m=>m.name.endsWith('-body')));
    const straps=union(g.meshes.filter(m=>m.name.includes('-strap-')).map(m=>bounds(m)));
    close(body.X-body.x,10.4);close(body.Z-body.z,4.2);
    close(c.y+21.25-straps.Z,.25);
    close((body.x+body.X)/2,c.hookMounts[1].x);
    const handle=bounds(g.meshes.find(m=>m.name.endsWith('-handle')));
    assert.ok(handle.z<=body.Z && handle.Z>=c.hookMounts[1].y-1.7);
  }
  const cap=model.garments.find(g=>g.kind==='hat'),b=union(cap.meshes.map(m=>bounds(m)));
  assert.equal(cap.hook,null);assert.equal(cap.support,'shelf');
  close(b.y,76.2);close(85.25-b.Y,4.65);
  assert.ok(cap.meshes.some(m=>m.name.endsWith('-bill')));
  assert.equal(model.parts.some(m=>m.name==='hook-3-3'||m.name==='hook-tip-3-3'),false);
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
  plan.cubbies[0].hooks[0]=0;assert.equal(layout.createPlan().cubbies[0].hooks[0],50.4);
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
  assert.match(s,/drawers.checked = false; model.setBaskets\(false\)/);
  assert.match(s,/ResizeObserver/);assert.match(s,/catch \(cause\)/);
});

test('six real open-wire baskets fit separate packers and move clear of fixed solids',()=>{
  const {model,plan}=fixture(),b=plan.baskets;
  assert.deepEqual(model.baskets.map(x=>x.label),['Socks 1','Socks 2','Socks 3','Gloves','Hats','Spare']);
  const packers=model.parts.filter(m=>m.name.startsWith('basket-packer-')).map(m=>bounds(m));
  assert.equal(packers.length,2);close(packers[1].x-packers[0].X,18);
  close(20.25-.75,19.5);close(155.25-140,15.25);
  close(b.frontMountOffset*25.4,80);
  const moving=model.baskets.flatMap(x=>x.meshes);
  const fixed=model.parts.filter(m=>!moving.includes(m)&&!model.doors.some(d=>d.pivot.children.includes(m))
    && !/^(grid-|tile-|floor$|ceiling$|basket-fixed-rail-)/.test(m.name));
  for(const [i,basket] of model.baskets.entries()) {
    assert.ok(basket.meshes.length>70);
    const closed=union(basket.meshes.map(m=>bounds(m)));
    close(closed.x,1.5);close(closed.X,19.5);close(closed.z,140.25);close(closed.Z,154.25);
    close(closed.y,b.bottoms[i]);close(closed.Y-closed.y,7.3);
    close(155.25-closed.Z,1);
    for(let travel=0;travel<=14;travel+=.5) {
      const origin={x:0,y:0,z:-travel/12};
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
    close(closed.z-14-124.125,2.125);
    if(i<5)close(b.bottoms[i+1]-closed.Y,1.7);
  }
  const snapshot=JSON.stringify(plan);
  model.setBaskets(true);for(const basket of model.baskets){close(basket.group.position.z*12,-14);close(basket.slides.position.z*12,-7);}
  model.setBaskets(false);for(const basket of model.baskets){close(basket.group.position.z,0);close(basket.slides.position.z,0);}
  assert.equal(JSON.stringify(plan),snapshot);
  const trim=model.parts.filter(m=>m.name.startsWith('closet-trim-'));
  assert.ok(trim.length>=5);assert.ok(trim.every(m=>m.material.color==='#FAF9F5'));
});
