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
}
class Mesh extends Group{constructor(geometry,material){super();Object.assign(this,{geometry,material});}}
class BoxGeometry{constructor(width,height,depth){this.parameters={width,height,depth};}}
const T={Group,Mesh,Vector3,BoxGeometry,CylinderGeometry:class {},TorusGeometry:class {},GridHelper:Group,PointLight:Group,
  Color:class {},MeshStandardMaterial:class {constructor(o){Object.assign(this,o);}}};
function build(){const p=planApi.createPlan(), before=JSON.stringify(p), m=geometry.build(T,layout,p);assert.equal(JSON.stringify(p),before);return {p,...m};}
function box(m,name){const part=m.parts.find(f=>f.name===name);assert.ok(part,name);const {width:w,height:h,depth:d}=part.geometry.parameters;
  return {x:part.position.x-w/2,z:part.position.z-d/2,b:part.position.y-h/2,w,h,d};}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('Real constituent boxes preserve island bases, panels, four seat footprints and counter elevations',()=>{
  const m=build();
  for(const f of m.p.islandDrawers){const b=box(m,f.id+'-box');close(b.d*12,30);close(b.w*12,24);close((b.b+b.h)*12,34.5);close(b.z,f.z);close(b.x,f.x);
    for(let i=0;i<3;i++){const front=box(m,f.id+'-front-'+i);close(front.h*12, f.frontZones[i]-.84);close(front.x,f.x+f.w);}}
  const seats=m.parts.filter(f=>/^stool-seat-/.test(f.name));assert.equal(seats.length,4);
  for(let i=0;i<4;i++){const s=box(m,'stool-seat-'+i);close(s.w*12,18);close(s.d*12,18);close(s.x,26.53);close(s.z,m.p.cookingCenter-3+i*2-.75);}
  close(box(m,'island').b+box(m,'island').h,m.p.island.h);
});
test('105 inch bank, four shared panels, steam elevation and distinct speed envelope',()=>{
  const m=build();close(box(m,'Kitchen south').w*12,105);
  assert.equal(m.parts.filter(f=>/^bank-panel-/.test(f.name)).length,4);
  for(let i=0;i<4;i++)close(box(m,'bank-panel-'+i).w*12,.75);
  close(box(m,'fridge-carcass').w*12,36);close(box(m,'steam-carcass').w*12,30);close(box(m,'freezer-carcass').w*12,36);
  const steam=box(m,'steam-envelope'),speed=box(m,'speed-envelope');close(steam.b*12,30);close((steam.b+steam.h)*12,54);
  assert.ok(speed.b>steam.b+steam.h);assert.notEqual(speed.h,steam.h);
});
test('Hood and both stock upper tiers coordinate with shell openings and only omitted return',()=>{
  const m=build(), p=m.p;
  close(box(m,'hood').d*12,36);close(box(m,'hood').w*12,24);
  for(const u of p.cookingUppers){const lower=box(m,u.id+'-tier-0'),upper=box(m,u.id+'-tier-1');
    close(lower.d*12,36);close(lower.w*12,12);close(lower.b*12,55);close(lower.h*12,36);close(upper.h*12,15);close((upper.b+upper.h)*12,106);}
  assert.ok(!m.parts.some(f=>f.name==='Kitchen west corner'));assert.ok(m.parts.some(f=>f.name==='Kids refrigeration return'));
  for(let i=0;i<3;i++){const w=box(m,'window-glass-'+i);close(w.w*12,[18,54,18][i]);close(w.b*12,42);close(w.h*12,54);}
  const heads=m.parts.filter(f=>f.name==='passage-head');assert.equal(heads.length,2);
  for(const part of heads){close(part.geometry.parameters.depth*12,30);close(part.position.y-part.geometry.parameters.height/2,8);}
});
test('Sink aperture and hollow carcass leave the real steel bowl visible',()=>{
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
