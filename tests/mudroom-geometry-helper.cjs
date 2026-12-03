'use strict';
const assert=require('node:assert/strict');
class Group {
  constructor(){this.children=[];this.rotation={x:0,y:0,z:0};this.position={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}};}
  add(m){this.children.push(m);}
  updateMatrixWorld(){}
}
class Attribute {
  constructor(a,n){this.array=a;this.itemSize=n;this.count=a.length/n;}
  getX(i){return this.array[i*3];}getY(i){return this.array[i*3+1];}getZ(i){return this.array[i*3+2];}
  setXYZ(i,x,y,z){this.array.splice(i*3,3,x,y,z);}
}
class BufferGeometry {
  constructor(){this.attributes={};}
  setAttribute(n,a){this.attributes[n]=a;}
  setIndex(a){this.index=a;}
  computeVertexNormals(){}
  computeBoundingBox(){
    const a=this.attributes.position, v=Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),a.getZ(i)]);
    this.boundingBox={min:{x:Math.min(...v.map(p=>p[0])),y:Math.min(...v.map(p=>p[1])),z:Math.min(...v.map(p=>p[2]))},
      max:{x:Math.max(...v.map(p=>p[0])),y:Math.max(...v.map(p=>p[1])),z:Math.max(...v.map(p=>p[2]))}};
  }
}
class BoxGeometry extends BufferGeometry {
  constructor(w,h,d){super();this.parameters={width:w,height:h,depth:d};
    this.boundingBox={min:{x:-w/2,y:-h/2,z:-d/2},max:{x:w/2,y:h/2,z:d/2}};}
  computeBoundingBox(){}
}
class CylinderGeometry extends BoxGeometry {constructor(r,R,h){super(r*2,h,r*2);}}
class Mesh extends Group {constructor(g,m){super();this.geometry=g;this.material=m;}}
const THREE={Group,Mesh,BoxGeometry,CylinderGeometry,BufferGeometry,Float32BufferAttribute:Attribute,MeshStandardMaterial:class{constructor(p){Object.assign(this,p);}}};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);
function bounds(m,theta=0,origin={x:0,y:0,z:0}){
  m.geometry.computeBoundingBox();const g=m.geometry.boundingBox,pts=[];
  const ys=[];
  for(const x of [g.min.x,g.max.x])for(const y of [g.min.y,g.max.y])for(const z of [g.min.z,g.max.z]){
    // Apply real constituent Euler rotation before door-group motion.
    const rx=m.rotation.x||0,ry=m.rotation.y||0,rz=m.rotation.z||0;
    const yy=y*Math.cos(rx)-z*Math.sin(rx),zz=y*Math.sin(rx)+z*Math.cos(rx);
    const xx=x*Math.cos(ry)+zz*Math.sin(ry),zzz=-x*Math.sin(ry)+zz*Math.cos(ry);
    const a=m.position.x+xx*Math.cos(rz)-yy*Math.sin(rz),b=m.position.z+zzz;
    ys.push((m.position.y+xx*Math.sin(rz)+yy*Math.cos(rz))*12);
    pts.push([12*(origin.x+Math.cos(theta)*a+Math.sin(theta)*b),12*(origin.z-Math.sin(theta)*a+Math.cos(theta)*b)]);
  }
  return {x:Math.min(...pts.map(p=>p[0])),X:Math.max(...pts.map(p=>p[0])),z:Math.min(...pts.map(p=>p[1])),Z:Math.max(...pts.map(p=>p[1])),
    y:Math.min(...ys),Y:Math.max(...ys),pts,theta};
}
function separated(a,b) {
  if(a.Y<=b.y+1e-5||b.Y<=a.y+1e-5)return true;
  const points=q=>q.pts||[[q.x,q.z],[q.x,q.Z],[q.X,q.z],[q.X,q.Z]];
  return [[1,0],[0,1],[Math.cos(a.theta||0),-Math.sin(a.theta||0)],[Math.sin(a.theta||0),Math.cos(a.theta||0)]].some(([x,z])=>{
    const aa=points(a).map(p=>p[0]*x+p[1]*z),bb=points(b).map(p=>p[0]*x+p[1]*z);
    return Math.max(...aa)<=Math.min(...bb)+1e-5||Math.max(...bb)<=Math.min(...aa)+1e-5;
  });
}
function fixture(){const layout=require('../assets/js/mud-room-layout.js'),plan=layout.createPlan();
  return {plan,model:require('../assets/js/mud-room-geometry.js').build(THREE,layout,plan)};}
module.exports={THREE,fixture,bounds,separated,close};
