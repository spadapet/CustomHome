'use strict';
const assert=require('node:assert/strict');
class Group {
  constructor(){this.children=[];this.rotation={x:0,y:0,z:0};this.position={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}};}
  add(m){this.children.push(m);}
  updateMatrixWorld(){}
}
class Attribute {
  constructor(a,n){this.array=a;this.itemSize=n;this.count=a.length/n;}
  getX(i){return this.array[i*this.itemSize];}getY(i){return this.array[i*this.itemSize+1];}getZ(i){return this.array[i*this.itemSize+2];}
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
    const p=[];for(const x of [-w/2,w/2])for(const y of [-h/2,h/2])for(const z of [-d/2,d/2])p.push(x,y,z);
    this.setAttribute('position',new Attribute(p,3));
    this.boundingBox={min:{x:-w/2,y:-h/2,z:-d/2},max:{x:w/2,y:h/2,z:d/2}};}
  computeBoundingBox(){}
}
class CylinderGeometry extends BoxGeometry {constructor(r,R,h){super(r*2,h,r*2);}}
class Mesh extends Group {constructor(g,m){super();this.geometry=g;this.material=m;}}
const THREE={Group,Mesh,BoxGeometry,CylinderGeometry,BufferGeometry,Float32BufferAttribute:Attribute,
  DataTexture:class{constructor(data,width,height){this.image={data,width,height};}},
  RGBAFormat:1023,SRGBColorSpace:'srgb',RepeatWrapping:1000,LinearFilter:1006,
  MeshStandardMaterial:class{constructor(p){Object.assign(this,p);}}};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);
function bounds(m,theta=0,origin={x:0,y:0,z:0}){
  m.updateMatrixWorld(true);
  const positions=m.geometry.attributes.position,pts=[];
  const ys=[];
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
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
// Closed loft versus an axis-aligned hook constituent. Triangle SAT resolves
// taper false positives; ray parity also catches a hook entirely inside fabric.
function clothHitsBox(mesh, b) {
  const a=mesh.geometry.attributes.position, ix=mesh.geometry.index;
  const points=Array.from({length:a.count},(_,i)=>[a.getX(i)*12,a.getY(i)*12,a.getZ(i)*12]);
  const center=[(b.x+b.X)/2,(b.y+b.Y)/2,(b.z+b.Z)/2],half=[(b.X-b.x)/2,(b.Y-b.y)/2,(b.Z-b.z)/2];
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const xyz=[[1,0,0],[0,1,0],[0,0,1]],ray=[1,.123,.234],hits=[];
  for(let i=0;i<ix.length;i+=3) {
    const tri=ix.slice(i,i+3).map(j=>points[j]),v=tri.map(p=>sub(p,center));
    const e=[sub(v[1],v[0]),sub(v[2],v[1]),sub(v[0],v[2])];
    const axes=[...xyz,cross(e[0],e[1]),...e.flatMap(edge=>xyz.map(axis=>cross(edge,axis)))];
    if(!axes.some(axis=>{
      if(dot(axis,axis)<1e-16)return false;
      const projection=v.map(p=>dot(p,axis)),r=half.reduce((s,h,j)=>s+h*Math.abs(axis[j]),0);
      return Math.min(...projection)>=r-1e-7||Math.max(...projection)<=-r+1e-7;
    }))return true;
    const edge1=sub(tri[1],tri[0]),edge2=sub(tri[2],tri[0]),h=cross(ray,edge2),det=dot(edge1,h);
    if(Math.abs(det)<1e-9)continue;
    const s=sub(center,tri[0]),u=dot(s,h)/det,q=cross(s,edge1),vv=dot(ray,q)/det,t=dot(edge2,q)/det;
    if(u>=0&&vv>=0&&u+vv<=1&&t>1e-7&&!hits.some(x=>Math.abs(x-t)<1e-6))hits.push(t);
  }
  return hits.length%2===1;
}
module.exports={THREE,fixture,bounds,separated,close,clothHitsBox};
