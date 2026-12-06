'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const layout=require('../assets/js/kitchen-study-layout.js'), planApi=require('../assets/js/kitchen2-plan.js'),
  geometry=require('../assets/js/kitchen2-geometry.js');
// Dependency-free constituent geometry harness; real Three.js Box3 is additionally checked in browser.
class Vector3 {
  constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}
  set(x,y,z){Object.assign(this,{x,y,z});return this;}
  clone(){return new Vector3(this.x,this.y,this.z);}
  copy(v){return this.set(v.x,v.y,v.z);}
  sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this;}
  add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;}
  multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this;}
  length(){return Math.hypot(this.x,this.y,this.z);}
  normalize(){return this.multiplyScalar(1/this.length());}
}
class Group {
  constructor(){this.children=[];this.position=new Vector3();this.rotation={};this.quaternion={setFromUnitVectors(){}};this.visible=true;}
  add(x){this.children.push(x);}
  remove(x){this.children=this.children.filter(c=>c!==x);}
  updateMatrixWorld(){}
  attach(x){this.add(x);}
}
class Mesh extends Group{constructor(geometry,material){super();Object.assign(this,{geometry,material});}}
class BoxGeometry{constructor(width,height,depth){this.parameters={width,height,depth};}}
const T={Group,Mesh,Vector3,BoxGeometry,CylinderGeometry:class {constructor(top,bottom,height){this.height=height;}},TorusGeometry:class {},GridHelper:Group,PointLight:Group,
  BufferGeometry:class {
    setAttribute(name,value){(this.attributes||={})[name]=value;}
    setIndex(value){this.index=value;}
    computeVertexNormals(){}
  },Float32BufferAttribute:class {constructor(array,itemSize){Object.assign(this,{array,itemSize});}},
  Color:class {},MeshStandardMaterial:class {constructor(o){Object.assign(this,o);}}};
function build(){const p=planApi.createPlan(), before=JSON.stringify(p), m=geometry.build(T,layout,p);assert.equal(JSON.stringify(p),before);return {p,...m};}
function box(m,name){const part=m.parts.find(f=>f.name===name);assert.ok(part,name);const {width:w,height:h,depth:d}=part.geometry.parameters;
  return {x:part.position.x-w/2,z:part.position.z-d/2,b:part.position.y-h/2,w,h,d};}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('Single basin has no solid at the old divider and two upper-inner base-door grips',()=>{
  const m=build(),bowl=m.p.sinkBowl;
  const point={x:bowl.x+bowl.w*.30+.01,z:bowl.z+bowl.d/2,y:2.55};
  for(const part of m.parts.filter(part=>part.geometry.parameters)){
    const b=box(m,part.name);
    assert.ok(!(point.x>b.x&&point.x<b.x+b.w&&point.z>b.z&&point.z<b.z+b.d&&point.y>b.b&&point.y<b.b+b.h),'old divider location occupied by '+part.name);
  }
  for(const id of ['sink-door-0','sink-door-1']){
    close(box(m,id).w*12,17.875);
    const pull=m.parts.find(part=>part.name===id+'-pull');
    close((pull.position.y-pull.geometry.height/2)*12,19.4375);
    close((pull.position.y+pull.geometry.height/2)*12,25.4375);
  }
});
test('PowerFlex areas are actual rectangular geometry and primary freezer assembly owns all six components',()=>{
  const m=build();
  for(let pair=0;pair<3;pair++){
    close(box(m,'induction-powerflex-'+pair).w*304.8,390);
    close(box(m,'induction-powerflex-'+pair).d*304.8,230);
  }
  assert.equal(m.freezerDoor.children.length,6);
  assert.ok(m.freezerDoor.children.every(part=>/^freezer-(integrated-door|long-pull)/.test(part.name)));
  m.setFreezerAngle(90);close(m.freezerDoor.rotation.y,-Math.PI/2);
  m.setFreezerAngle(0);close(m.freezerDoor.rotation.y,0);
});
test('Real constituent boxes preserve island bases, panels, four seat footprints and counter elevations',()=>{
  const m=build();
  for(const f of m.p.islandDrawers){const b=box(m,f.id+'-box');close(b.d*12,30);close(b.w*12,24);close((b.b+b.h)*12,34.5);close(b.z,f.z);close(b.x,f.x);
    for(let i=0;i<3;i++){const front=box(m,f.id+'-front-'+i);close(front.h*12, f.frontZones[i]-.125);close(front.x,f.x+f.w);}}
  const seats=m.parts.filter(f=>/^stool-seat-/.test(f.name));assert.equal(seats.length,4);
  for(let i=0;i<4;i++){const s=box(m,'stool-seat-'+i);close(s.w*12,18);close(s.d*12,18);close(s.x,26.53);close(s.z,m.p.cookingCenter-3+i*2-.75);}
  close(box(m,'island').b+box(m,'island').h,m.p.island.h);
});
test('105 inch bank, four shared panels, steam elevation and distinct speed envelope',()=>{
  const m=build();close(box(m,'Kitchen south').w*12,105);
  assert.equal(m.parts.filter(f=>/^bank-panel-/.test(f.name)).length,4);
  for(let i=0;i<4;i++)close(box(m,'bank-panel-'+i).w*12,.75);
  close(box(m,'fridge-carcass').w*12,36);close(box(m,'steam-carcass').w*12,30);close(box(m,'freezer-upper-carcass').w*12,36);
  const steam=box(m,'steam-envelope'),speed=box(m,'speed-envelope');close(steam.b*12,12);close((steam.b+steam.h)*12,37.8125);
  close(speed.b*12,40);close((speed.b+speed.h)*12,59.625);close(speed.w*12,29.75);close(steam.w*12,29.75);
  assert.ok(box(m,'tower-storage-low').b+box(m,'tower-storage-low').h<steam.b);
  assert.ok(box(m,'tower-storage-top').b>speed.b+speed.h);
  assert.ok(speed.b>steam.b+steam.h);assert.notEqual(speed.h,steam.h);
});
test('Full-width straight hood meets both cabinets and retains a 30-inch glass-to-wood clearance',()=>{
  const m=build(), p=m.p;
  const hood=m.parts.find(part=>part.name==='hood').geometry;
  const v=hood.attributes.position.array;
  close((v[8]-v[2])*12,36);close((v[3]-v[0])*12,24);
  close(v[2],p.cookingUppers[0].z+p.cookingUppers[0].d);close(v[8],p.cookingUppers[1].z);
  const top = v.length - 12;
  close((v[top+8]-v[top+2])*12,36);close((v[top+3]-v[top])*12,12);
  const middle = Math.floor((v.length / 12 - 1) / 2) * 12;
  close(v[middle], (v[0] + v[top]) / 2);
  const edges=new Map();
  let signedVolume = 0;
  for(let i=0;i<hood.index.length;i+=3){
    const ids=hood.index.slice(i,i+3),points=ids.map(id=>v.slice(id*3,id*3+3));
    const [a,b,c] = points;
    signedVolume += a[0]*(b[1]*c[2]-b[2]*c[1]) + a[1]*(b[2]*c[0]-b[0]*c[2]) + a[2]*(b[0]*c[1]-b[1]*c[0]);
    for(const [a,b] of [[ids[0],ids[1]],[ids[1],ids[2]],[ids[2],ids[0]]]){
      const key=[a,b].sort((a,b)=>a-b).join(':'), edge=edges.get(key)||{count:0,balance:0};
      edge.count++;edge.balance+=a<b?1:-1;edges.set(key,edge);
    }
  }
  assert.ok([...edges.values()].every(edge=>edge.count===2&&edge.balance===0),'closed consistently wound manifold');
  assert.ok(signedVolume>0,'outward surface orientation');
  const glass=box(m,'induction'),base=box(m,'hood-base');
  close((base.b-glass.b-glass.h)*12,30);close(base.b*12,66.9);close(base.h*12,3);
  assert.equal(m.parts.find(part=>part.name==='hood-base').material,m.parts.find(part=>part.name==='sink-carcass-side').material);
  for(const part of m.parts.filter(part=>part.name.startsWith('hood-')))
    assert.ok(box(m,part.name).b>=p.hood.bottom-1e-8,'no trim or light hangs below the clearance target');
  for(const u of p.cookingUppers){const lower=box(m,u.id+'-tier-0'),upper=box(m,u.id+'-tier-1');
    close(lower.d*12,36);close(lower.w*12,12);close(lower.b*12,55);close(lower.h*12,36);close(upper.h*12,15);close((upper.b+upper.h)*12,106);}
  assert.ok(!m.parts.some(f=>f.name==='Kitchen west corner'));assert.ok(m.parts.some(f=>f.name==='Kids refrigeration return'));
  for(let i=0;i<3;i++){const w=box(m,'window-glass-'+i);close(w.w*12,[18,54,18][i]);close(w.b*12,42);close(w.h*12,54);}
  const heads=m.parts.filter(f=>f.name==='passage-head');assert.equal(heads.length,2);
  for(const part of heads){close(part.geometry.parameters.depth*12,30);close(part.position.y-part.geometry.parameters.height/2,8);}
});
test('Sink aperture and hollow carcass leave the single white apron bowl visible',()=>{
  const m=build(),p=m.p;
  const x=p.sinkBowl.x+p.sinkBowl.w/2,z=p.sinkBowl.z+p.sinkBowl.d/2;
  const occupying=m.parts.filter(part=>part.geometry.parameters).filter(part=>{
    const {width:w,height:h,depth:d}=part.geometry.parameters;
    return part.position.x-w/2<x&&part.position.x+w/2>x&&part.position.z-d/2<z&&part.position.z+d/2>z&&
      part.position.y+h/2>2.46&&part.position.y-h/2<3.05;
  });
  assert.deepEqual(occupying.map(p=>p.name),[]);
  close(box(m,'sink-bottom').w,p.sinkBowl.w);close(box(m,'sink-bottom').d,p.sinkBowl.d);
});
test('Full-height slab strips preserve window apertures and substantial casing stays outside clear openings',()=>{
  const m=build(),p=m.p,b=p.bank;
  const cook=box(m,'cook-backsplash');close(cook.b+cook.h,9);
  for(const part of m.parts.filter(part=>part.name==='cook-backsplash')){
    const g=part.geometry.parameters,z=part.position.z-g.depth/2,y=part.position.y-g.height/2;
    close(y+g.height,9);
    for(const passage of p.passages.passages)
      assert.ok(z+g.depth<=passage.startZ+1e-8||z>=passage.endZ-1e-8||y>=8);
  }
  const slabs=m.parts.filter(part=>part.name==='sink-backsplash');
  assert.equal(slabs.length,4);
  for(const part of slabs){
    const g=part.geometry.parameters, x=part.position.x-g.width/2, y=part.position.y-g.height/2;
    assert.ok(x+g.width<=b.x-b.width/2+1e-8||x>=b.x+b.width/2-1e-8||y+g.height<=b.sill+1e-8||y>=b.sill+b.height-1e-8);
  }
  for(const part of m.parts.filter(part=>part.name==='window-casing')){
    const g=part.geometry.parameters,x=part.position.x-g.width/2,y=part.position.y-g.height/2;
    assert.ok(x+g.width<=b.x-b.width/2+1e-8||x>=b.x+b.width/2-1e-8||y+g.height<=b.sill+1e-8||y>=b.sill+b.height-1e-8);
  }
  close(box(m,'window-casing').b,p.bank.sill+p.bank.height);
});
test('Finished plinths, exposed unequal steel drawers, one soap pump and two in-footprint waterfalls',()=>{
  const m=build();
  const oak=m.parts.find(part=>part.name==='sink-carcass-side').material;
  for(const part of m.parts.filter(part=>part.name.endsWith('-toe')))assert.equal(part.material,oak);
  assert.ok(!m.parts.some(part=>/^dishwasher-front/.test(part.name)));
  const upper=box(m,'dishdrawer-upper'),lower=box(m,'dishdrawer-lower');
  close(upper.h*12,17.1875);close(lower.h*12,12.25);close(upper.w*12,23.5625);
  assert.ok(upper.h>lower.h);assert.ok(upper.b>lower.b+lower.h);
  assert.equal(m.parts.find(part=>part.name==='dishdrawer-upper').material.color,'#c3c9cb');
  assert.equal(m.parts.filter(part=>part.name==='soap-pump-stem').length,1);
  close(box(m,'sink-apron').w*12,32.64);
  for (const id of ['sink-door-0','sink-door-1'])
    assert.ok(box(m,id).b+box(m,id).h<box(m,'sink-apron').b);
  const falls=m.parts.filter(part=>part.name==='island-waterfall');assert.equal(falls.length,2);
  for(const part of falls){
    const g=part.geometry.parameters;close(g.depth*12,1.5);close(g.width,m.p.island.w);close(part.position.y-g.height/2,0);
    assert.ok(part.position.z-g.depth/2>=m.p.island.z-1e-8);
    assert.ok(part.position.z+g.depth/2<=m.p.island.z+m.p.island.d+1e-8);
  }
  const glass=box(m,'induction');close(glass.w*12,21.25);close(glass.d*12,35.875);
  assert.equal(m.parts.filter(part=>/^induction-zone-/.test(part.name)).length,6);
  assert.ok(!m.parts.some(part=>part.name==='fridge-integrated-door-pull'));
  const pull=m.parts.find(part=>part.name==='fridge-long-pull'),f=m.p.columns.find(f=>f.id==='fridge');
  // Facing +z from inside, screen-left is world +x.
  assert.ok(pull.position.x>f.x+f.w/2);assert.ok(pull.position.z<f.z);
});
test('2D remains default and mode switching calls the actual UI handler; load failure is explicit',async()=>{
  const elements={},events={};
  function element(id){return elements[id]||=( {value:id==='kitchen2-view'?'Room':'',hidden:false,checked:false,
    addEventListener(name,fn){events[id+':'+name]=fn;}});}
  const context=vm.createContext({document:{getElementById:element},location:{search:''},URLSearchParams});
  const source=fs.readFileSync(require.resolve('../assets/js/kitchen2-3d.js'),'utf8');
  vm.runInContext(source,context);
  assert.equal(element('kitchen2-mode').value,'2d');assert.equal(element('kitchen2-3d').hidden,true);
  element('kitchen2-mode').value='3d';events['kitchen2-mode:change']();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(element('prep-kitchen-plan').hidden,true);assert.equal(element('kitchen2-controls').hidden,false);
  assert.equal(element('kitchen2-error').hidden,false);assert.match(element('kitchen2-error').textContent,/could not load/);
  element('kitchen2-mode').value='2d';events['kitchen2-mode:change']();assert.equal(element('prep-kitchen-plan').hidden,false);
});

test('Slim Shaker frames enclose genuinely recessed contrasting panels on all three front orientations', () =>
{
  const m = build();
  for (const [id, axis, positive] of [
    ['island-drawers-1-front-0', 'x', true],
    ['cooking-upper-1-door-0-0', 'x', false],
    ['fridge-integrated-door', 'z', false]
  ])
  {
    const panel = box(m, id), top = box(m, id + '-rail-top'), stile = box(m, id + '-stile-left');
    close(top.h * 12, 1);
    close((axis === 'x' ? stile.d : stile.w) * 12, 1);
    const panelFace = positive ? panel.x + panel.w : panel[axis];
    const frameFace = positive ? top.x + top.w : top[axis];
    close(Math.abs(panelFace - frameFace) * 12, 3 / 16);
    assert.equal(Math.sign(frameFace - panelFace), positive ? 1 : -1);
    close(panel.h, top.b + top.h - box(m, id + '-rail-bottom').b);
    assert.notEqual(m.parts.find(part => part.name === id).material, m.parts.find(part => part.name === id + '-stile-left').material);
  }
  assert.ok(!m.parts.some(part => /^dishdrawer-(upper|lower)-(rail|stile)/.test(part.name)), 'exposed appliance fronts stay stainless');
});

test('Andersen integrated sill is flush, without horns or obstruction', () =>
{
  const m = build(), stool = box(m, 'window-stool'), p = m.p;
  close(stool.b + stool.h, p.bank.sill);
  close((stool.z + stool.d - p.windowStool.finishFace) * 12, 0);
  close(stool.h * 12, 5);
  close(stool.b*12,37);
  close((stool.b-p.sinkCounter.h)*12,.4);
  const lower = m.parts.filter(part=>part.name==='sink-backsplash').map(part=>{
    const g=part.geometry.parameters;
    return {x:part.position.x-g.width/2,w:g.width,top:part.position.y+g.height/2};
  }).find(part=>Math.abs(part.x-stool.x)<1e-8&&Math.abs(part.w-stool.w)<1e-8&&part.top<p.bank.sill);
  close(lower.top,stool.b);
  close(stool.x,p.bank.x-p.bank.width/2);close(stool.w,p.bank.width);
  for (const glass of m.parts.filter(part => part.name.startsWith('window-glass-')))
    assert.deepEqual(glass.userData.frameMaterial, 'Fibrex');
  assert.equal(p.bank.manufacturer, 'Andersen');
  assert.equal(p.bank.series, '100 Series');
  assert.equal(layout.createPlan().bank.manufacturer, undefined, 'Kitchen2 metadata does not mutate the source study');
});

test('Counter profile vertices form a 3/8 inch upper arc while joins and waterfall undersides stay square', () =>
{
  const m=build(),p=m.p,r=3/8/12;
  for(const name of ['island','counter','sink-counter-left','sink-counter-right'])
  {
    const part=m.parts.find(part=>part.name===name),v=part.geometry.attributes.position.array;
    const g=part.geometry.parameters,last=v.length-12;
    close(v[1],-g.height/2);
    close(v[last+1],g.height/2);
    // South edge roundover has true intermediate curved vertices, not flags.
    close(v[last+5],g.depth/2-r);
    for(let row=1;row<=13;row++)
    {
      const y=v[row*12+4],z=v[row*12+5];
      close((z-(g.depth/2-r))**2+(y-(g.height/2-r))**2,r*r);
    }
  }
  for(const name of ['sink-counter-left','sink-counter-right'])
  {
    const part=m.parts.find(part=>part.name===name),v=part.geometry.attributes.position.array,g=part.geometry.parameters;
    const joinX=name.endsWith('left')?g.width/2:-g.width/2;
    const corner=name.endsWith('left')?2:0;
    for(let row=0;row<14;row++)close(v[row*12+corner*3],joinX);
  }
  const top=m.parts.find(part=>part.name==='island'),v=top.geometry.attributes.position.array;
  const bottom=v[1]+top.position.y;
  for(const slab of p.islandWaterfalls)close(slab.bottom+slab.height,bottom);
});

test('Both source-width Professional oven fronts have substantial round handles, two dials and light displays', () =>
{
  const m=build(),stack=m.p.columns.find(c=>c.id==='steam').applianceStack;
  assert.deepEqual(stack.map(a=>[a.model,a.family]),[['PODS301B','Professional'],['MC30WP','Professional']]);
  assert.deepEqual(stack[1].standardCutoutInches,{width:28.5,height:19.25,depth:22});
  for(const id of ['steam','speed'])
  {
    const handle=m.parts.find(part=>part.name===id+'-handle');
    close(handle.geometry.height*12,25.2);
    assert.equal(m.parts.filter(part=>part.name===id+'-professional-dial').length,2);
    assert.equal(m.parts.filter(part=>part.name===id+'-handle-endcap').length,2);
    assert.equal(m.parts.find(part=>part.name===id+'-control-display').material.color,'#ffffff');
    close(box(m,id+'-envelope').w*12,29.75);
  }
});

test('The 18-inch end base has three standard drawer fronts instead of a door', () =>
{
  const m = build(), f = m.p.fronts.find(front => front.id === 'end-base');
  assert.equal(f.kind, 'drawers');
  close(f.w * 12, 18);
  for (const [index, height] of [6, 12, 12].entries())
    close(box(m, 'end-base-front-' + index).h * 12, height - .125);
  assert.ok(!m.parts.some(part => part.name === 'end-base-front-3'));
  assert.equal(layout.createPlan().fronts.find(front => front.id === 'end-base').kind, 'doors');
});

test('Wall-cabinet pulls are vertical at the lower inner stiles and toe runs meet their side panels', () =>
{
  const m = build();
  for (const u of m.p.cookingUppers)
  {
    for (const [tier, b] of [[0, u.bottom], [1, u.bottom + 3]])
    {
      const left = m.parts.find(part => part.name === `${u.id}-door-${tier}-0-pull`);
      const right = m.parts.find(part => part.name === `${u.id}-door-${tier}-1-pull`);
      close(left.geometry.height * 12, 6);
      close((left.position.y - left.geometry.height / 2 - b) * 12, 1.5625);
      close(right.position.y, left.position.y);
      assert.ok(Math.abs(left.position.z - (u.z + 1.5)) < .1 && Math.abs(right.position.z - (u.z + 1.5)) < .1);
    }
  }
  const bankToe=box(m,'bank-continuous-toe');
  close(bankToe.w*12,105);close(bankToe.z,m.p.columns[0].z+.25);
  for (const f of m.p.fronts.filter(front => front.id.startsWith('cooking-')))
  {
    const toe = box(m, f.id + '-toe');
    close(toe.z, f.z);close(toe.d, f.d);
  }
});

test('Seven-and-a-half-inch floor boards cover the unchanged stepped footprint without oversized boards', () =>
{
  const m = build();
  const boards = m.parts.filter(part => part.name === 'floor-board').map(part => {
    const { width, height, depth } = part.geometry.parameters;
    return { width, depth, top: part.position.y + height / 2 };
  });

  test('Both sink sconces move up six inches as complete assemblies', () =>
  {
    const m = build();
    const shades = m.parts.filter(part => part.name === 'sconce-shade');
    assert.equal(shades.length, 2);
    for (const shade of shades)
    {
      close(shade.position.y * 12, 73.8);
      close((shade.position.y - shade.geometry.parameters.height / 2) * 12, 70.2);
    }
    for (const back of m.parts.filter(part => part.name === 'sconce-back'))
      close((back.position.y - back.geometry.parameters.height / 2) * 12, 68.4);
    for (const arm of m.parts.filter(part => part.name === 'sconce-arm'))
      close(arm.position.y * 12, 72);
  });
  assert.ok(boards.filter(board => Math.abs(board.width * 12 - 7.5) < 1e-8).length > 10);
  assert.ok(boards.every(board => board.width > 0 && board.width * 12 <= 7.5 + 1e-8 && board.depth > 0 && board.depth <= 6 + 1e-8));
  boards.forEach(board => close(board.top, 0));
  close(boards.reduce((area, board) => area + board.width * board.depth, 0), m.p.floors.reduce((area, floor) => area + floor.w * floor.d, 0));
});
