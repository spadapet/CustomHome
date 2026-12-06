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
  constructor(){this.children=[];this.position=new Vector3();this.scale=new Vector3(1,1,1);this.rotation={};this.quaternion={setFromUnitVectors(){}};this.visible=true;this.userData={};}
  add(x){this.children.push(x);}
  remove(x){this.children=this.children.filter(c=>c!==x);}
  updateMatrixWorld(){}
  attach(x){this.add(x);}
}
class Mesh extends Group{constructor(geometry,material){super();Object.assign(this,{geometry,material});}}
class BoxGeometry{constructor(width,height,depth){this.parameters={width,height,depth};}}
class RoundedBoxGeometry extends BoxGeometry {
  constructor(width,height,depth,segments,radius){super(width,height,depth);Object.assign(this.parameters,{segments,radius});}
}
const T={Group,Mesh,Vector3,BoxGeometry,RoundedBoxGeometry,SphereGeometry:class {constructor(radius){this.parameters={radius};}},CylinderGeometry:class {constructor(top,bottom,height){this.height=height;}},TorusGeometry:class {},GridHelper:Group,PointLight:Group,
  BufferGeometry:class {
    setAttribute(name,value){(this.attributes||={})[name]=value;}
    setIndex(value){this.index=value;}
    computeVertexNormals(){}
  },Float32BufferAttribute:class {constructor(array,itemSize){Object.assign(this,{array,itemSize});}},
  Color:class {},MeshStandardMaterial:class {constructor(o){Object.assign(this,o);}}};
function build(){const p=planApi.createPlan(), before=JSON.stringify(p), m=geometry.build(T,layout,p);assert.equal(JSON.stringify(p),before);return {p,...m};}
test('One six-inch tower drawer sits below restored speed with independent support', () =>
{
  const model = build(), support = box(model, 'speed-support'), speed = box(model, 'speed-envelope');
  assert.equal(model.p.towerDrawers.length, 1);
  close(box(model, 'steam-envelope').b * 12, 30.375);
  close(speed.b * 12, 10.5);
  for (const drawer of model.p.towerDrawers)
  {
    const face = box(model, drawer.id), bottom = box(model, drawer.id + '-bottom');
    assert.ok(face.b >= 4.5 / 12);
    assert.ok(face.b + face.h < speed.b);
    close(face.h * 12, 5.875);
    close(drawer.boxHeight * 12, 4.5);
    close(bottom.w * 12, 27.5);
    close(bottom.d * 12, 21);
    assert.ok(bottom.b + drawer.boxHeight <= speed.b);
    assert.equal(model.parts.filter(part => part.name === drawer.id + '-side').length, 2);
    assert.equal(model.parts.filter(part => part.name === drawer.id + '-end').length, 2);
    assert.ok(model.parts.some(part => part.name === drawer.id + '-pull'));
  }
  assert.ok(!model.parts.some(part => part.name.startsWith('tower-storage-low-upper')));
});
test('59-inch tower figure reaches steam while 55-inch Eye targets low speed glass', () =>
{
  const p = planApi.create2DPlan(), model = geometry.build(T, layout, p);
  const head = model.parts.find(part => part.name === 'person-head');
  close((head.position.y + head.geometry.parameters.radius * head.scale.y) * 12, 59);
  for (const shoe of model.parts.filter(part => part.name === 'person-shoe'))
    close(shoe.position.y - shoe.geometry.parameters.height / 2, 0);
  close(model.reachStudy.eye[1] * 12, 55);
  const handle = model.parts.find(part => part.name === 'speed-handle');
  const steamHandle = model.parts.find(part => part.name === 'steam-handle');
  const hand = model.parts.find(part => part.name === 'person-hand');
  close(hand.position.y * 12, 48.725);
  close(hand.position.z, steamHandle.position.z);
  assert.equal(model.reachStudy.handTarget,'steam-handle');
  close(handle.position.y * 12, 22.35);
  close(steamHandle.position.y * 12, 48.725);
  close((handle.position.z - model.reachStudy.standingCenter[2]) * 12, 20);
  close(model.reachStudy.controlHeightInches, 27.25);
  const glass = model.parts.find(part => part.name === 'speed-glass');
  close((glass.position.y - glass.geometry.parameters.height / 2) * 12, 13.5);
  close((glass.position.y + glass.geometry.parameters.height / 2) * 12, 20.9);
  assert.deepEqual(model.reachStudy.target, [glass.position.x, glass.position.y, glass.position.z]);
  assert.equal(model.reachStudy.reachVerified, false);
  assert.equal(model.reachStudy.cavityVisibilityVerified, false);
  const viewer = fs.readFileSync(require('node:path').join(__dirname, '..', 'assets', 'js', 'kitchen2-3d.js'), 'utf8');
  assert.doesNotMatch(viewer, /kitchen2-eye|Eye:/);
  assert.match(viewer, /personToggle\.addEventListener/);
});
test('Figure inspection view works without the removed Eye button', () =>
{
  const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'assets', 'js', 'kitchen2-3d.js'), 'utf8');
  const match = source.match(/function applyView\(\)\{([\s\S]*?)\n      \}/);
  assert.ok(match, 'Apply-view extraction boundary');
  const { reachStudy } = geometry.build(T, layout, planApi.create2DPlan());
  const camera = { position: { fromArray(value) { this.value = [...value]; } }, up: { set() {} } };
  const controls = {
    minDistance: 2, target: { fromArray(value) { this.value = [...value]; } },
    update()
    {
      const distance = Math.hypot(...camera.position.value.map((value, index) => value - this.target.value[index]));
      assert.ok(distance >= this.minDistance, 'Figure view stays outside the orbit minimum distance');
    }
  };
  vm.runInNewContext(`function applyView(){${match[1]}} applyView();`, {
    views: { Reach: reachStudy.side }, currentView: 'Reach', camera, controls, render() {}
  });
  assert.deepEqual(camera.position.value, reachStudy.side[0]);
  const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'kitchen.html'), 'utf8');
  assert.doesNotMatch(html, /id="kitchen2-eye"/);
});
test('Passage trim has a flat head with projecting lower band and top cap on both faces', () =>
{
  const p = planApi.create2DPlan(), model = geometry.build(T, layout, p);
  const heads = model.parts.filter(part => part.name === 'passage-casing-head');
  const bands = model.parts.filter(part => part.name === 'passage-casing-band');
  const caps = model.parts.filter(part => part.name === 'passage-casing-cap');
  assert.equal(heads.length, 4);
  assert.equal(bands.length, 4);
  assert.equal(caps.length, 4);
  heads.forEach((head, index) =>
  {
    const band = bands[index], cap = caps[index];
    close(head.geometry.parameters.height * 12, 5.5);
    close(band.geometry.parameters.height * 12, .75);
    close(cap.geometry.parameters.height * 12, .75);
    close((band.geometry.parameters.depth - head.geometry.parameters.depth) * 12, 1);
    close(cap.geometry.parameters.depth, band.geometry.parameters.depth);
    close(band.position.z, head.position.z);
    close(cap.position.z, head.position.z);
    close((band.geometry.parameters.width - head.geometry.parameters.width) * 12, .25);
    close(band.position.y - band.geometry.parameters.height / 2, head.position.y - head.geometry.parameters.height / 2);
    close(cap.position.y - cap.geometry.parameters.height / 2, head.position.y + head.geometry.parameters.height / 2);
    close((cap.position.x - head.position.x) * 12, index % 2 === 0 ? -.125 : .125);
    const sides = model.parts.filter(part => part.name === 'passage-casing' &&
      Math.abs(part.position.x - head.position.x) < 1e-8 &&
      Math.abs(part.position.y - part.geometry.parameters.height / 2 - 3.05) < 1e-8 &&
      part.position.z >= head.position.z - head.geometry.parameters.depth / 2 &&
      part.position.z <= head.position.z + head.geometry.parameters.depth / 2);
    assert.equal(sides.length, 2);
    for (const side of sides)
      close(side.position.y + side.geometry.parameters.height / 2, head.position.y - head.geometry.parameters.height / 2);
  });
});
test('Standalone 3D passage liners and heads follow the shifted 30-inch openings', () =>
{
  const p = planApi.create2DPlan(), model = geometry.build(T, layout, p);
  const liners = model.parts.filter(part => part.name === 'passage-liner');
  const heads = model.parts.filter(part => part.name === 'passage-head');
  assert.equal(liners.length, 4);
  assert.equal(heads.length, 2);
  p.passages.passages.forEach((passage, index) =>
  {
    close(liners[index * 2].position.z + liners[index * 2].geometry.parameters.depth / 2, passage.startZ);
    close(liners[index * 2 + 1].position.z - liners[index * 2 + 1].geometry.parameters.depth / 2, passage.endZ);
    close(heads[index].position.z, (passage.startZ + passage.endZ) / 2);
    close(heads[index].position.y - heads[index].geometry.parameters.height / 2, 8);
    const wall = p.wallRects.find(item => item.id === 'Kitchen east');
    close(wall.z + wall.openings[index].start, passage.startZ);
  });
});
test('30-inch upper cabinet doors fit their resized boxes rather than retaining 36-inch fronts', () =>
{
  const p = planApi.create2DPlan(), model = geometry.build(T, layout, p);
  for (const upper of p.cookingUppers)
  {
    const doors = model.parts.filter(part => part.name.startsWith(upper.id + '-door-'));
    assert.ok(doors.length > 0);
    for (const part of doors)
    {
      if (!part.geometry.parameters) continue;
      const depth = part.geometry.parameters.depth;
      assert.ok(part.position.z - depth / 2 >= upper.z - .000001);
      assert.ok(part.position.z + depth / 2 <= upper.z + upper.d + .000001, part.name);
    }
    close(upper.d * 12, 30);
  }
});
test('countertops have actual rounded geometry without changing slab dimensions', () =>
{
  const model = build();
  const counters = model.parts.filter(part => part.userData.countertopEdge === 'Rounded');
  assert.ok(counters.length >= 5);
  for (const part of counters)
  {
    assert.ok(part.geometry.attributes.position.array.length > 24, part.name);
    close(part.userData.edgeRadiusInches, .375);
  }
  const island = counters.find(part => part.name === 'island');
  close(island.geometry.parameters.width, model.p.island.w);
  close(island.geometry.parameters.depth, model.p.island.d);
  const vertices = island.geometry.attributes.position.array, dimensions = island.geometry.parameters, radius = .375 / 12;
  close(vertices[0], -dimensions.width / 2);
  close(vertices[1], -dimensions.height / 2);
  for (let row = 1; row <= 13; row++)
  {
    const y = vertices[row * 12 + 4], z = vertices[row * 12 + 5];
    close((z - (dimensions.depth / 2 - radius)) ** 2 + (y - (dimensions.height / 2 - radius)) ** 2, radius ** 2);
  }
});
function box(m,name){const part=m.parts.find(f=>f.name===name);assert.ok(part,name);let {width:w,height:h,depth:d}=part.geometry.parameters;
  if(Math.abs(part.rotation.y||0)===Math.PI/2) [w,d]=[d,w];
  return {x:part.position.x-w/2,z:part.position.z-d/2,b:part.position.y-h/2,w,h,d};}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('PODS301B retains its Professional geometry and mounting height',()=>{
  const m=build(),tower=m.p.columns.find(f=>f.id==='steam'),steam=tower.applianceStack.find(a=>a.type==='steam');
  const face=box(m,'steam-envelope'),body=box(m,'steam-body');
  close(face.b*12,30.375);close(face.h*12,25.8125);close(face.w*12,29.75);
  close(body.w*12,28.4375);close(body.h*12,24.0625);close(body.d*12,22.4375);
  close((body.z+body.d-face.z)*12,23.4375);
  const handle=m.parts.find(f=>f.name==='steam-handle');
  close((body.z+body.d-handle.position.z+.5/12)*12,26.0625);
  close((face.z-handle.position.z+.5/12)*12,2.625);
  assert.equal(m.parts.filter(f=>f.name==='steam-control-knob').length,2);
  assert.equal(m.parts.filter(f=>f.name==='steam-bottom-vent').length,4);
  assert.ok(box(m,'steam-glass').b+box(m,'steam-glass').h<handle.position.y);
  assert.ok(box(m,'steam-control-display').b>handle.position.y);
  assert.ok(box(m,'steam-door-grey').w>box(m,'steam-glass').w);
  const sides=m.parts.filter(f=>f.name==='steam-carcass-side').map(part=>box(m,part.name));
  close(body.x-tower.x, (30-28.4375)/24);
  assert.ok(body.x>=tower.x+.75/12&&body.x+body.w<=tower.x+tower.w-.75/12);
  assert.ok(body.z+body.d<=box(m,'steam-carcass').z);
  close((tower.d-.75/12)*12,24.25);
  assert.ok(steam.standardCutoutInches.depth<=24.25);
  close(box(m,'speed-envelope').b*12,10.5);
  assert.equal(sides.length,2);assert.equal(steam.mountingVerified,false);
});
test('MC30WP retains detailed body, face and handle projection in the tower',()=>{
  const m=build(), speed=m.p.columns.find(f=>f.id==='steam').applianceStack.find(a=>a.type==='speed');
  const face=box(m,'speed-envelope'), body=box(m,'speed-body');
  assert.equal(m.parts.find(f=>f.name==='speed-envelope').userData.model,'MC30WP');
  close(face.w*12,29.75);close(face.h*12,19.625);close(face.b*12,10.5);
  close(body.w*12,27.8125);close(body.h*12,19);close(body.d*12,21.375);
  close((body.z+body.d-face.z)*12,22.375);
  const handle=m.parts.find(f=>f.name==='speed-handle');
  close((body.z+body.d-handle.position.z+.5/12)*12,24.5);
  assert.equal(m.parts.filter(f=>f.name==='speed-control-knob').length,2);
  assert.ok(box(m,'speed-control-display').b>face.b);
  assert.deepEqual(speed.standardCutoutInches,{width:28.5,height:19.25,depth:22});
  assert.deepEqual(speed.flushCutoutInches,{width:30,height:20.125,depth:23.5});
  assert.equal(speed.mountingVerified,false);
  close(box(m,'steam-envelope').b*12,30.375);close(box(m,'steam-envelope').h*12,25.8125);
});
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
  for(const f of m.p.islandDrawers.filter(f=>f.kind!=='oven')){const b=box(m,f.id+'-box');close(b.d*12,30);close(b.w*12,24);close((b.b+b.h)*12,34.5);close(b.z,f.z);close(b.x,f.x);
    for(let i=0;i<3;i++){const front=box(m,f.id+'-front-'+i);close(front.h*12, f.frontZones[i]-.125);close(front.x,f.x+f.w);}}
  const seats=m.parts.filter(f=>/^stool-seat-/.test(f.name));assert.equal(seats.length,4);
  for(let i=0;i<4;i++){const s=box(m,'stool-seat-'+i);close(s.w*12,18);close(s.d*12,18);close(s.x,26.53);close(s.z,m.p.cookingCenter-3+i*2-.75);}
  close(box(m,'island').b+box(m,'island').h,m.p.island.h);
});
test('Cabinet door pulls sit one-and-a-half inches inboard without moving appliance handles', () =>
{
  const model = build();
  for (const [id, axis, end] of [
    ['tower-storage-top', 'x', false],
    ['fridge-top', 'x', true],
    ['cooking-upper-1-door-0-0', 'z', true],
    ['sink-door-0', 'x', true]
  ])
  {
    const face = box(model, id), pull = model.parts.find(part => part.name === id + '-pull');
    const extent = axis === 'x' ? face.w : face.d;
    close((end ? face[axis] + extent - pull.position[axis] : pull.position[axis] - face[axis]) * 12, 1.5);
  }
  for (const f of model.p.columns.filter(column => column.id !== 'steam'))
  {
    const pull = model.parts.find(part => part.name === f.id + '-long-pull');
    close(pull.position.x, f.id === 'fridge' ? f.x + f.w - .25 : f.x + .25);
  }
});

test('Quarter-inch face reveal allows independent steam support above speed body', () =>
{
  const model = build();
  assert.ok(!model.parts.some(part => part.name === 'tower-interappliance'));
  assert.ok(!model.parts.some(part => part.name.startsWith('tower-interappliance-pull')));
  const steam = box(model, 'steam-envelope'), speed = box(model, 'speed-envelope');
  close(steam.x,speed.x);
  close((steam.b-speed.b-speed.h)*12,.25);
  const support = box(model, 'steam-support'), body = box(model, 'speed-body');
  close(support.b + support.h, steam.b);
  const islandSupport=box(model,'speed-support');
  close(islandSupport.b+islandSupport.h,body.b);
  close((support.b-body.b-body.h)*12,.125);
  assert.ok(!model.parts.some(part=>/^tower-storage-(replacement|floor|shelf)$/.test(part.name)));
  close(box(model, 'tower-storage-top').b, steam.b + steam.h + 1 / 16 / 12);
  for (const name of ['steam-handle', 'speed-handle', 'tower-storage-top-pull'])
    assert.ok(model.parts.some(part => part.name === name), name);
});
test('All three standard island drawer bases return with no island oven geometry',()=>{
  const m=build(), bay=m.p.islandDrawers.at(-1), body=box(m,'speed-body');
  assert.equal(bay.kind,undefined); assert.equal(bay.appliance,undefined);
  close(bay.z,Math.max(...m.p.islandDrawers.map(f=>f.z)));
  assert.equal(m.parts.filter(f=>f.name==='speed-envelope').length,1);
  assert.equal(m.parts.filter(f=>/^island-drawers-\d-box$/.test(f.name)).length,3);
  assert.ok(m.parts.some(f=>f.name===bay.id+'-box'));
  assert.ok(!m.parts.some(f=>/^island-oven-/.test(f.name)));
  close(bay.w*12,24);close(bay.d*12,30);close(bay.h*12,34.5);
  const tower=m.p.columns.find(f=>f.id==='steam');
  assert.ok(body.z>=tower.z && body.z+body.d<=tower.z+tower.d);
  assert.ok(body.x>=tower.x+.75/12 && body.x+body.w<=tower.x+tower.w-.75/12);
  const support=box(m,'speed-support');close(support.b+support.h,body.b);
  const overlaps=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1e-8
    &&Math.min(a.z+a.d,b.z+b.d)-Math.max(a.z,b.z)>1e-8
    &&Math.min(a.b+a.h,b.b+b.h)-Math.max(a.b,b.b)>1e-8;
  for(const part of m.parts.filter(f=>/^island-oven-/.test(f.name)&&f.geometry.parameters?.width))
    assert.ok(!overlaps(body,box({parts:[part]},part.name)),part.name);
  for(const part of m.parts.filter(f=>f.name.startsWith('person-')&&f.geometry.parameters?.width))
    for(const fixed of m.parts.filter(f=>/^(island|cooking|counter|steam|fridge|speed)/.test(f.name)&&f.geometry.parameters?.width))
      assert.ok(!overlaps(box({parts:[part]},part.name),box({parts:[fixed]},fixed.name)),part.name+' vs '+fixed.name);
  for(const arm of m.parts.filter(f=>/person-.*(arm|forearm)/.test(f.name)))
    assert.ok(arm.geometry.height*12<13,'No elongated proxy arm');
  assert.ok(m.reachStudy.eye[2]<box(m,'speed-envelope').z);
  close(m.reachStudy.standingCenter[0],m.parts.find(f=>f.name==='speed-handle').position.x);
});

test('105 inch bank, four shared panels, steam elevation and distinct speed envelope',()=>{
  const m=build();close(box(m,'Kitchen south').w*12,105);
  assert.equal(m.parts.filter(f=>/^bank-panel-/.test(f.name)).length,4);
  for(let i=0;i<4;i++)close(box(m,'bank-panel-'+i).w*12,.75);
  close(box(m,'fridge-carcass').w*12,36);close(box(m,'steam-carcass').w*12,30);close(box(m,'freezer-upper-carcass').w*12,36);
  const steam=box(m,'steam-envelope'),speed=box(m,'speed-envelope');close(steam.b*12,30.375);close((steam.b+steam.h)*12,56.1875);
  close(speed.b*12,10.5);close((speed.b+speed.h)*12,30.125);close(speed.w*12,29.75);close(steam.w*12,29.75);
  assert.ok(box(m,'tower-storage-low').b+box(m,'tower-storage-low').h<speed.b);
  assert.ok(box(m,'tower-storage-top').b>steam.b+steam.h);
  assert.notEqual(speed.h,steam.h);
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
  close(box(m,'window-casing').b+box(m,'window-casing').h,p.bank.sill);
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
  const backing = m.parts.filter(part => part.name === 'sink-backsplash').find(part =>
    Math.abs(part.position.x - (stool.x + stool.w / 2)) < 1e-8 &&
    part.position.y < stool.b);
  assert.ok(backing);
  close(backing.position.y + backing.geometry.parameters.height / 2, stool.b);
  close(stool.x,p.bank.x-p.bank.width/2);close(stool.w,p.bank.width);
  for (const glass of m.parts.filter(part => part.name.startsWith('window-glass-')))
    assert.deepEqual(glass.userData.frameMaterial, 'Fibrex');
  assert.equal(p.bank.manufacturer, 'Andersen');
  assert.equal(p.bank.series, '100 Series');
  assert.equal(layout.createPlan().bank.manufacturer, undefined, 'Kitchen2 metadata does not mutate the source study');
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

test('Wall-cabinet pulls keep their lower height with inboard offsets and closed toe runs', () =>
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
      const leftFace = box(m, `${u.id}-door-${tier}-0`), rightFace = box(m, `${u.id}-door-${tier}-1`);
      close((leftFace.z + leftFace.d - left.position.z) * 12, 1.5);
      close((right.position.z - rightFace.z) * 12, 1.5);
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
