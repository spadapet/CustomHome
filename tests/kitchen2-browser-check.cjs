'use strict';
// Optional local CDP verification. Uses an explicitly supplied isolated browser,
// never launches/stops a shared browser or changes production scripts.
// Node 22+: node tests/kitchen2-browser-check.cjs <Kitchen2 URL> <isolated CDP URL>
// Environment alternatives: KITCHEN2_URL and KITCHEN2_CDP.
const fs=require('node:fs'),assert=require('node:assert/strict');
async function main()
{
  const previewArgument=process.argv[2]||process.env.KITCHEN2_URL;
  const endpointArgument=process.argv[3]||process.env.KITCHEN2_CDP;
  assert.ok(previewArgument&&endpointArgument,'Supply Kitchen2 URL and isolated CDP URL as arguments or KITCHEN2_URL / KITCHEN2_CDP.');
  const preview=new URL(previewArgument),endpoint=new URL(endpointArgument);
  preview.searchParams.set('mode','3d');
  const targets=await (await fetch(new URL('/json/list',endpoint))).json();
  const target=targets.find(t=>
  {
    if(t.type!=='page')return false;
    const url=new URL(t.url);
    return url.origin===preview.origin&&url.pathname===preview.pathname;
  });
  assert.ok(target,'Open the supplied Kitchen2 URL in the explicitly isolated CDP browser first.');
  const ws=new WebSocket(target.webSocketDebuggerUrl),pending=new Map(),errors=[];
  let id=0;
  ws.onmessage=event=>
  {
    const message=JSON.parse(event.data);
    if(message.id)
    {
      const request=pending.get(message.id);pending.delete(message.id);
      if(message.error)request.reject(new Error(message.error.message));else request.resolve(message.result);
    }
    if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails.text);
    if(message.method==='Log.entryAdded'&&message.params.entry.level==='error')errors.push(message.params.entry.text+' '+message.params.entry.url);
  };
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  function send(method,params={})
  {
    return new Promise((resolve,reject)=>
    {
      const key=++id;
      pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));
      setTimeout(()=>{if(pending.delete(key))reject(new Error(method+' timed out'));},20000).unref();
    });
  }
  async function evaluate(expression)
  {
    const result=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    assert.ok(!result.exceptionDetails,JSON.stringify(result.exceptionDetails));
    return result.result.value;
  }
  async function loaded()
  {
    for(let i=0;i<80;i++)
    {
      if(await evaluate("!!globalThis.__k2&&document.querySelectorAll('#kitchen2-3d canvas').length===1"))return;
      await new Promise(r=>setTimeout(r,250));
    }
    throw new Error('Model load failed: '+await evaluate("document.getElementById('kitchen2-error').textContent"));
  }
  await send('Log.clear');await send('Runtime.enable');await send('Log.enable');await send('Page.enable');
  // Browser-only interception captures exactly the model sent to the production scene.
  const injection=await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    Object.defineProperty(globalThis,'Kitchen2Geometry',{configurable:true,set(api){
      Object.defineProperty(globalThis,'Kitchen2Geometry',{value:api,configurable:true});
      const original=api.build;
      api.build=function(T,layout,p){
        const model=original(T,layout,p);globalThis.__k2={T,p,model};return model;
      };
    }});`});
  try
  {
    await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:preview.toString()});
    await new Promise(r=>setTimeout(r,300));await loaded();
    const measurements=await evaluate(`(()=>
    {
      const {T,p,model}=__k2;model.group.updateMatrixWorld(true);
      const all=name=>model.parts.filter(m=>m.name===name);
      const bounds=m=>new T.Box3().setFromObject(m);
      const one=name=>bounds(all(name)[0]);
      const check=(condition,message)=>{if(!condition)throw Error(message);};
      const close=(a,b)=>Math.abs(a-b)<.0001;
      check(model.fixtureLights.length===5&&model.fixtureLights.every(light=>!light.visible),'Day mode fixture sources are on');
      const sun=model.group.parent.children.find(part=>part.isDirectionalLight);
      check(sun.target.position.x===32&&sun.target.position.z===17&&sun.position.x===28&&sun.position.z===13,'daylight not aimed/balanced at Kitchen');
      check(model.glowMaterial.emissiveIntensity===0,'Day mode fixture glow is on');
      for(const shade of all('sconce-shade')){
        const a=bounds(shade);
        check(close(a.min.y*12,70.2)&&close((a.min.y+a.max.y)/2*12,73.8),'sink sconces not lifted six inches');
      }
      const intersects=(a,b)=>Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)>1e-6&&
        Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y)>1e-6&&Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)>1e-6;
      const b=p.bank,left=b.x-b.width/2,right=b.x+b.width/2;
      for(const name of ['window-casing','window-stool','sink-backsplash'])
        for(const part of all(name)){
          const a=bounds(part);
          check(a.max.x<=left+1e-6||a.min.x>=right-1e-6||a.max.y<=b.sill+1e-6||a.min.y>=b.sill+b.height-1e-6,name+' fills opening');
        }
      check(close(one('cook-backsplash').max.y,9),'full-height cooking slab');
      for(const passage of p.passages.passages){
        const aperture=new T.Box3(new T.Vector3(p.faces.east-.1,0,passage.startZ),new T.Vector3(p.faces.east+.6,8,passage.endZ));
        for(const name of ['passage-casing','passage-casing-head','passage-casing-cap','passage-liner','passage-head','cook-backsplash'])
          for(const part of all(name))check(!intersects(bounds(part),aperture),name+' fills passage');
      }
      const apron=one('sink-apron'),front=one('sink-door-0');
      check(front.max.y<apron.min.y,'oak through apron');
      check(!all('sink-counter-front').length,'counter over apron');
      const bowl=p.sinkBowl;
      for(const fraction of [.15,.30,.65]){
        const sample=new T.Vector3(bowl.x+bowl.w*fraction+.01,2.55,bowl.z+bowl.d*.5);
        check(!model.parts.some(part=>/^(Box|Buffer)Geometry$/.test(part.geometry?.type)&&bounds(part).containsPoint(sample)),'basin obstructed');
      }
      check(all('soap-pump-stem').length===1,'soap pump');
      const pump=one('soap-pump-stem');
      check(pump.min.y<2.875&&pump.max.y>3.05,'pump not through counter hole');
      for(const part of all('sink-counter-back'))check(!intersects(pump,bounds(part)),'counter fills pump hole');
      for(const part of all('window-casing'))check(!intersects(pump,bounds(part)),'pump intersects casing');
      check(!intersects(pump,one('tap-rise')),'pump through faucet');
      check(!intersects(pump,one('window-stool')),'pump through projecting stool');
      const stool=one('window-stool');
      check(close(stool.max.y*12,42)&&close(stool.min.y*12,37)&&close((stool.max.y-stool.min.y)*12,5),'visible five-inch sill band');
      check(close((stool.max.z-p.windowStool.finishFace)*12,0),'sill must be flush to actual finished face');
      check(close((stool.min.y-p.sinkCounter.h)*12,.4),'counter-to-band gap');
      const lowerStone=all('sink-backsplash').map(bounds).find(a=>close(a.min.x,stool.min.x)&&close(a.max.x,stool.max.x)&&a.max.y<p.bank.sill);
      check(lowerStone&&close(lowerStone.max.y,stool.min.y)&&close(lowerStone.max.z,stool.max.z),'lower stone hides band or wrong finished-face datum');
      for(const name of ['sink-backsplash','window-casing','sink-counter-left','sink-counter-right','sink-counter-back'])
        for(const part of all(name))check(!intersects(stool,bounds(part)),name+' intersects five-inch sill');
      for(const part of all('window-casing')){
        const a=bounds(part);
        check(a.max.x<=left+1e-6||a.min.x>=right-1e-6||a.min.y>=96/12-1e-6,'old bottom apron/casing remains');
      }
      const rounded=[];
      for(const name of ['island','counter','sink-counter-left','sink-counter-right']){
        const mesh=all(name)[0],a=bounds(mesh),v=mesh.geometry.attributes.position,r=3/8/12;
        check(mesh.geometry.type==='BufferGeometry'&&v.count===56,'counter is a box or profile absent');
        const point=i=>new T.Vector3().fromBufferAttribute(v,i).applyMatrix4(mesh.matrixWorld);
        // Actual world-space arc, including intermediate vertices on the exposed south edge.
        for(let row=1;row<=13;row++){
          const q=point(row*4+1);
          check(close((q.y-(a.max.y-r))**2+(q.z-(a.max.z-r))**2,r*r),'counter profile is not circular');
        }
        check(close(point(53).z,a.max.z-r)&&close(point(53).y,a.max.y),'upper roundover radius/top');
        check(close(point(1).z,a.max.z)&&close(point(1).y,2.875),'counter underside/footprint moved');
        rounded.push({name,radiusInches:(a.max.z-point(53).z)*12,boundsInches:[a.min.x*12,a.max.x*12,a.min.z*12,a.max.z*12],topAFF:a.max.y*12});
      }
      const islandBounds=one('island');
      check(close((islandBounds.max.x-islandBounds.min.x)*12,42)&&close((islandBounds.max.z-islandBounds.min.z)*12,96),'island bounds changed');
      check(close((one('counter').min.x-islandBounds.max.x)*12,57.6),'baseline aisle changed');
      for(const part of all('island-waterfall'))check(close(bounds(part).max.y,islandBounds.min.y),'waterfall-to-top underside gap');
      for(const name of ['sink-counter-left','sink-counter-right']){
        const mesh=all(name)[0],v=mesh.geometry.attributes.position,a=bounds(mesh),corner=name.endsWith('left')?2:0,join=name.endsWith('left')?a.max.x:a.min.x;
        for(let row=0;row<14;row++){
          const q=new T.Vector3().fromBufferAttribute(v,row*4+corner).applyMatrix4(mesh.matrixWorld);
          check(close(q.x,join),'rounded internal sink join creates seam gap');
        }
      }
      for(const mesh of all('sink-counter-back')){
        const a=bounds(mesh),v=mesh.geometry.attributes.position;
        const first=new T.Vector3().fromBufferAttribute(v,0).applyMatrix4(mesh.matrixWorld);
        const last=new T.Vector3().fromBufferAttribute(v,52).applyMatrix4(mesh.matrixWorld);
        check(close(first.x,last.x)&&close(first.z,last.z)&&close(a.max.y,3.05),'back-counter internal joins rounded');
      }
      check(all('window-glass-0')[0].userData.manufacturer==='Andersen'&&all('window-glass-0')[0].userData.frameMaterial==='Fibrex','Andersen 100 Series intent');
      check(model.parts.filter(part=>/^end-base-front-[0-2]$/.test(part.name)).length===3,'end base is not three drawers');
      for(const [index,height] of [6,12,12].entries()){
        const face=one('end-base-front-'+index);
        check(close((face.max.y-face.min.y)*12,height-.125),'end drawer front zones');
      }
      for(const u of p.cookingUppers)for(const [tier,bottom] of [[0,u.bottom],[1,u.bottom+3]])for(const leaf of [0,1]){
        const pull=one(u.id+'-door-'+tier+'-'+leaf+'-pull');
        check(close((pull.max.y-pull.min.y)*12,6)&&close((pull.min.y-bottom)*12,1.5625),'vertical lower-mounted wall pull');
        check(Math.abs((pull.min.z+pull.max.z)/2-(u.z+1.5))<.1,'pull not on inner stile');
      }
      const toe=one('bank-continuous-toe');
      check(close((toe.max.x-toe.min.x)*12,105)&&close(toe.min.z,p.columns[0].z+.25),'continuous recessed bank plinth');
      for(const end of all('bank-toe-return'))check(!intersects(toe,bounds(end)),'toe enclosure returns positively overlap front');
      for(const panel of all('bank-panel-0'))check(close(bounds(panel).min.y,.375),'panel foot remains');
      const boards=all('floor-board').map(bounds);
      check(boards.filter(board=>close((board.max.x-board.min.x)*12,7.5)).length>10,'7.5-inch floor boards missing');
      check(boards.every(board=>board.max.x>board.min.x&&board.max.z>board.min.z&&(board.max.x-board.min.x)*12<=7.5001&&close(board.max.y,0)),'floor footprint or elevation changed');
      const boardArea=boards.reduce((area,board)=>area+(board.max.x-board.min.x)*(board.max.z-board.min.z),0);
      check(close(boardArea,p.floors.reduce((area,floor)=>area+floor.w*floor.d,0)),'floor board coverage differs from stepped footprint');
      const upper=one('dishdrawer-upper'),lower=one('dishdrawer-lower');
      check(close((upper.max.y-upper.min.y)*12,17.1875)&&close((lower.max.y-lower.min.y)*12,12.25),'unequal actual appliance fronts');
      check(!model.parts.some(part=>/^dishwasher-front/.test(part.name)),'oak appliance overlay');
      const induction=one('induction');
      check(close((induction.max.x-induction.min.x)*12,21.25)&&close((induction.max.z-induction.min.z)*12,35.875),'glass dimensions');
      check(model.parts.filter(part=>/^induction-zone-/.test(part.name)).length===6,'six zones');
      for(const zone of model.parts.filter(part=>/^induction-zone-/.test(part.name))){
        const a=bounds(zone);check(a.min.x>=induction.min.x&&a.max.x<=induction.max.x&&a.min.z>=induction.min.z&&a.max.z<=induction.max.z,'zone off glass');
      }
      const hood=all('hood')[0],positions=hood.geometry.attributes.position;
      const last=positions.count-4;
      const profile={bottomWidth:(positions.getZ(2)-positions.getZ(0))*12,topWidth:(positions.getZ(last+2)-positions.getZ(last))*12,bottomDepth:(positions.getX(1)-positions.getX(0))*12,topDepth:(positions.getX(last+1)-positions.getX(last))*12};
      check(close(profile.bottomWidth,36)&&close(profile.topWidth,36)&&close(profile.bottomDepth,24)&&close(profile.topDepth,12),'full-width curved hood');
      const middle=Math.floor((positions.count/4-1)/2)*4;
      check(close(positions.getX(middle),(positions.getX(0)+positions.getX(last))/2),'hood face is not straight');
      const edges=new Map(),indices=hood.geometry.index.array;
      for(let i=0;i<indices.length;i+=3)for(const [a,c] of [[indices[i],indices[i+1]],[indices[i+1],indices[i+2]],[indices[i+2],indices[i]]]){
        const key=[a,c].sort((x,y)=>x-y).join(':'),edge=edges.get(key)||{count:0,balance:0};
        edge.count++;edge.balance+=a<c?1:-1;edges.set(key,edge);
      }
      check([...edges.values()].every(edge=>edge.count===2&&edge.balance===0),'hood not a consistently wound closed surface');
      let volume=0;
      for(let i=0;i<indices.length;i+=3){
        const a=new T.Vector3().fromBufferAttribute(positions,indices[i]),
          c=new T.Vector3().fromBufferAttribute(positions,indices[i+1]),
          d=new T.Vector3().fromBufferAttribute(positions,indices[i+2]);
        volume+=a.dot(c.clone().cross(d));
      }
      check(volume>0,'hood inward/cull orientation');
      const hb=bounds(hood);
      check(close(hb.min.z,one('cooking-upper-1-tier-0').max.z)&&close(hb.max.z,one('cooking-upper-2-tier-0').min.z),'hood contact');
      const base=one('hood-base');
      check(close((base.min.y-induction.max.y)*12,30)&&close(base.min.y*12,66.9)&&close(base.max.y,hb.min.y)&&close((base.max.z-base.min.z)*12,36),'hood mounting and oak base band');
      for(const part of model.parts.filter(part=>part.name.startsWith('hood-')))
        check(bounds(part).min.y>=base.min.y-1e-6,'hood fixture below target clearance');
      for(const [id,axis,positive] of [
        ['island-drawers-1-front-0','x',true],
        ['cooking-upper-1-door-0-0','x',false],
        ['fridge-integrated-door','z',false]
      ]){
        const panel=one(id),rail=one(id+'-rail-top'),stile=one(id+'-stile-left');
        const recess=positive?rail.max[axis]-panel.max[axis]:panel.min[axis]-rail.min[axis];
        check(close(recess*12,3/16)&&close((rail.max.y-rail.min.y)*12,1),'slim recessed Shaker face');
        const widthAxis=axis==='x'?'z':'x';
        check(close((stile.max[widthAxis]-stile.min[widthAxis])*12,1),'one-inch Shaker stile');
        const sample=part=>part.material.map.image.getContext('2d').getImageData(128,256,1,1).data;
        const center=sample(all(id)[0]),frame=sample(all(id+'-stile-left')[0]);
        check(center[0]+center[1]+center[2]<frame[0]+frame[1]+frame[2],'washed-out or uncontrasted Shaker center');
      }
      for(const part of model.parts.filter(part=>part.name.endsWith('-toe')))
      {
        const a=bounds(part);
        check(part.material===all('sink-carcass-side')[0].material,'unfinished black plinth');
        check(close(a.min.y,0)&&close(a.max.y,.375),'missing floor support/toe space');
      }
      const fridge=one('fridge-integrated-door'),pull=one('fridge-long-pull');
      // Looking +z with up +y: camera right vector is -x, hence left edge is max.x.
      check(pull.min.x>(fridge.min.x+fridge.max.x)/2&&pull.max.z<fridge.min.z,'fridge screen-left pull');
      const waterfalls=all('island-waterfall');check(waterfalls.length===2,'waterfall ends');
      let seatGap=Infinity;
      for(const part of waterfalls){
        const a=bounds(part);check(close(a.min.y,0)&&close(a.max.y,2.875),'floor-to-slab waterfall');
        check(a.min.z>=p.island.z-1e-6&&a.max.z<=p.island.z+p.island.d+1e-6,'enlarged footprint');
        for(const seat of model.parts.filter(m=>/^stool-seat-/.test(m.name))){
          const s=bounds(seat);check(!intersects(a,s),'waterfall through stool');
          const dx=Math.max(a.min.x-s.max.x,s.min.x-a.max.x,0),dz=Math.max(a.min.z-s.max.z,s.min.z-a.max.z,0);
          seatGap=Math.min(seatGap,Math.hypot(dx,dz)*12);
        }
      }
      const steam=one('steam-envelope'),speed=one('speed-envelope');
      check(close(steam.min.y*12,12)&&close(steam.max.y*12,37.8125)&&close(speed.min.y*12,40)&&close(speed.max.y*12,59.625),'lowered stack');
      for(const [id,modelName] of [['steam','PODS301B'],['speed','MC30WP']]){
        const face=all(id+'-envelope')[0],handle=one(id+'-handle');
        check(face.userData.family==='Professional'&&face.userData.model===modelName,'Professional product family');
        check(close((bounds(face).max.x-bounds(face).min.x)*12,29.75),'source oven face width');
        check(close((handle.max.y-handle.min.y)*12,1)&&close((handle.max.x-handle.min.x)*12,25.2),'heavy circular Professional bar envelope');
        check(all(id+'-professional-dial').length===2&&all(id+'-dial-grip').length===2&&all(id+'-control-display').length===1,'Professional control constituent geometry');
        check(all(id+'-handle-endcap').length===2&&all(id+'-handle-mount').length===2,'Professional bar endcaps/supports missing');
        check(all(id+'-professional-clock').length===1,'original procedural Professional display missing');
      }
      const button=document.getElementById('kitchen2-freezer');
      check(!document.getElementById('kitchen2-clearance'),'persistent clearance paragraph/layout space');
      check(button.querySelector('svg')&&button.querySelector('span')&&/jamb contact/i.test(button.title)&&/hinge review/i.test(button.getAttribute('aria-description')),'missing accessible attached freezer warning');
      check(button.getAttribute('aria-pressed')==='false'&&/Open freezer/.test(button.getAttribute('aria-label')),'default freezer state/accessibility');
      check(close((one('Kitchen south').max.x-one('Kitchen south').min.x)*12,105),'bank span');
      check(!document.getElementById('kitchen2-view'),'visible View');
      check(!all('sink-low-divider').length,'single basin retains divider');
      for(const id of ['sink-door-0','sink-door-1']){
        const leaf=one(id),pull=one(id+'-pull');
        check(close((leaf.max.x-leaf.min.x)*12,17.875)&&leaf.max.y<apron.min.y,'two sink leaves below apron');
        check(close(pull.min.y*12,19.4375)&&close(pull.max.y*12,25.4375)&&pull.max.y<apron.min.y,'sink base pulls must be upper-inner, below apron');
      }
      for(const id of ['fridge-top','freezer-top','tower-storage-top']){
        const pull=one(id+'-pull');
        check(close((pull.max.y-pull.min.y)*12,6)&&pull.max.y<one(id).min.y+.8,'bank upper pull not lower vertical');
      }
      const sweep=model.freezerSweep();
      for(let pair=0;pair<3;pair++){
        const area=one('induction-powerflex-'+pair);
        check(close((area.max.x-area.min.x)*304.8,390)&&close((area.max.z-area.min.z)*304.8,230),'PowerFlex rectangle dimensions');
      }
      check(model.parts.filter(part=>/^induction-zone-/.test(part.name)).every(part=>part.geometry.type==='BoxGeometry'),'generic torus zones remain');
      check(all('induction-procedural-print').length===1,'missing procedural SmartSelect markings');
      check(close(model.freezerDoor.rotation.y,0),'sweep did not restore closed');
      const doorParts=model.parts.filter(part=>part.parent===model.freezerDoor);
      const closedBounds=doorParts.map(bounds);
      const fixedUpper=one('freezer-top');
      model.setFreezerAngle(90);
      check(close(model.freezerDoor.rotation.y,-Math.PI/2),'freezer opening rotation');
      const moving=model.parts.filter(part=>part.parent===model.freezerDoor);
      check(moving.length===6,'door must include panel, four Shaker frames and long handle');
      moving.forEach((part,index)=>check(bounds(part).getCenter(new T.Vector3()).distanceTo(closedBounds[index].getCenter(new T.Vector3()))>.001,'constituent did not move: '+part.name));
      check(one('freezer-top').equals(fixedUpper),'overhead moved with primary leaf');
      const openHandle=one('freezer-long-pull');
      const openingAt90=all('passage-liner').map(part=>{
        const b=bounds(part);
        return {name:part.name,min:b.min.toArray(),max:b.max.toArray(),overlapInches:['x','y','z'].map(axis=>Math.max(0,Math.min(openHandle.max[axis],b.max[axis])-Math.max(openHandle.min[axis],b.min[axis]))*12)};
      }).filter(result=>result.overlapInches.every(value=>value>0));
      check(all('freezer-shelf').length===7&&!all('freezer-carcass').length,'freezer not hollow');
      model.setFreezerAngle(0);
      moving.forEach((part,index)=>check(bounds(part).equals(closedBounds[index]),'closed constituent restoration: '+part.name));
      const grouped={};
      for(const c of sweep.contacts){
        const key=c.leaf+' / '+c.obstacle;
        if(!grouped[key])grouped[key]={first:c.angle,last:c.angle};
        grouped[key].last=c.angle;
      }
      const selectedGaps=Object.fromEntries(['Kitchen east','counter','island','island-waterfall','bank-panel-2','steam-handle','speed-handle','steam-handle-endcap','speed-handle-endcap','steam-handle-mount','speed-handle-mount','fridge-long-pull'].map(name=>[name,sweep.gapsByObstacle[name]]));
      return {rounded,sill:{height:(stool.max.y-stool.min.y)*12,AFF:[stool.min.y*12,stool.max.y*12],finishProjection:(stool.max.z-p.windowStool.finishFace)*12,counterGap:(stool.min.y-p.sinkCounter.h)*12},freezerWarning:button.title,freezerSweep:{minimumGap:sweep.minimumGap,closest:sweep.closest,contacts:grouped,handleLinerAt90:openingAt90,gapsByObstacle:selectedGaps},hood:profile,steamAFF:[steam.min.y*12,steam.max.y*12],speedAFF:[speed.min.y*12,speed.max.y*12],
        fridgePullFromLeftEdge:(fridge.max.x-(pull.min.x+pull.max.x)/2)*12,waterfallClosestSeatGap:seatGap,parts:model.parts.length};
    })()`);
    console.log(JSON.stringify(measurements,null,2));
    async function screenshot(name)
    {
      await new Promise(r=>setTimeout(r,500));
      const image=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
      const directory=require('node:path').join(__dirname,'../artifacts');
      fs.mkdirSync(directory,{recursive:true});
      fs.writeFileSync(require('node:path').join(directory,'k2-revision-'+name+'.png'),Buffer.from(image.data,'base64'));
    }
    for(const view of ['Room','Sink','Ovens','Cooktop','Top','Freezer'])
    {
      const viewURL=new URL(preview);viewURL.searchParams.set('view',view);
      await send('Page.navigate',{url:viewURL.toString()});
      await new Promise(r=>setTimeout(r,300));await loaded();
      await screenshot(view.toLowerCase());
    }
    await evaluate(`document.getElementById('kitchen2-freezer').click()`);
    assert.equal(await evaluate(`__k2.model.freezerDoor.rotation.y===-Math.PI/2&&document.getElementById('kitchen2-freezer').getAttribute('aria-pressed')==='true'`),true);
    assert.equal(await evaluate(`document.getElementById('kitchen2-freezer').querySelectorAll('svg').length===1&&/Close freezer/.test(document.getElementById('kitchen2-freezer').getAttribute('aria-label'))&&/jamb contact/.test(document.getElementById('kitchen2-freezer').title)`),true,'caption update preserves accessible warning triangle');
    await screenshot('freezer-open');
    for(const mode of ['2d','3d']){
      await evaluate(`document.getElementById('kitchen2-mode').value='${mode}';document.getElementById('kitchen2-mode').dispatchEvent(new Event('change'))`);
      assert.equal(await evaluate('__k2.model.freezerDoor.rotation.y===-Math.PI/2'),true);
    }
    await evaluate(`document.getElementById('kitchen2-light').value='Night';document.getElementById('kitchen2-light').dispatchEvent(new Event('change'))`);
    assert.equal(await evaluate('__k2.model.freezerDoor.rotation.y===-Math.PI/2'),true);
    await evaluate(`document.getElementById('kitchen2-freezer').click()`);
    assert.equal(await evaluate('__k2.model.freezerDoor.rotation.y===0'),true);
    await evaluate(`document.getElementById('kitchen2-freezer').focus()`);
    for(const expected of ['true','false']){
      await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
      assert.equal(await evaluate(`document.getElementById('kitchen2-freezer').getAttribute('aria-pressed')==='${expected}'&&document.getElementById('kitchen2-freezer').querySelectorAll('svg').length===1&&/jamb contact/.test(document.getElementById('kitchen2-freezer').getAttribute('aria-description'))`),true,'keyboard toggles preserve warning and pressed state');
    }
    await evaluate(`document.getElementById('kitchen2-reset').click();document.getElementById('kitchen2-light').value='Night';document.getElementById('kitchen2-light').dispatchEvent(new Event('change'));document.getElementById('kitchen2-grid').checked=true;document.getElementById('kitchen2-grid').dispatchEvent(new Event('change'));`);
    assert.equal(await evaluate('__k2.model.grid.visible'),true);await screenshot('night-grid');
    assert.equal(await evaluate(`__k2.model.fixtureLights.every(light=>light.visible)&&__k2.model.glowMaterial.emissiveIntensity===.7`),true,'Night restores fixture sources and glow');
    await evaluate(`document.getElementById('kitchen2-light').value='Day';document.getElementById('kitchen2-light').dispatchEvent(new Event('change'));`);
    assert.equal(await evaluate(`__k2.model.fixtureLights.every(light=>!light.visible)&&__k2.model.glowMaterial.emissiveIntensity===0`),true,'Day disables fixture sources and glow after Night');
    await evaluate(`document.getElementById('kitchen2-light').value='Night';document.getElementById('kitchen2-light').dispatchEvent(new Event('change'));`);
    await evaluate(`document.getElementById('kitchen2-reset').click()`);
    assert.equal(await evaluate(`__k2.model.grid.visible===false&&document.getElementById('kitchen2-light').value==='Day'&&__k2.model.fixtureLights.every(light=>!light.visible)&&__k2.model.glowMaterial.emissiveIntensity===0`),true);
    await evaluate(`document.getElementById('kitchen2-mode').value='2d';document.getElementById('kitchen2-mode').dispatchEvent(new Event('change'));`);
    assert.equal(await evaluate(`!document.getElementById('prep-kitchen-plan').hidden&&document.getElementById('kitchen2-3d').hidden`),true);
    await screenshot('2d');
    await evaluate(`document.getElementById('kitchen2-mode').value='3d';document.getElementById('kitchen2-mode').dispatchEvent(new Event('change'));`);
    const beforeDrag=await send('Page.captureScreenshot',{format:'png'});
    await send('Input.dispatchMouseEvent',{type:'mousePressed',x:750,y:540,button:'left',clickCount:1});
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:850,y:560,button:'left',buttons:1});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:850,y:560,button:'left',clickCount:1});
    await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:800,y:550,deltaX:0,deltaY:-100});
    await new Promise(r=>setTimeout(r,200));
    const afterDrag=await send('Page.captureScreenshot',{format:'png'});
    assert.notEqual(beforeDrag.data,afterDrag.data,'orbit/zoom changes actual render');
    await evaluate(`document.getElementById('kitchen2-reset').click()`);
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await screenshot('mobile');
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:injection.identifier});
    await send('Page.reload',{ignoreCache:true});
    await new Promise(r=>setTimeout(r,2500));
    assert.equal(await evaluate(`!globalThis.__k2&&document.querySelectorAll('#kitchen2-3d canvas').length===1&&document.getElementById('kitchen2-error').hidden`),true);
    assert.deepEqual(errors,[]);
    console.log('PASS: actual rendered Three.js geometry, controls, mobile and clean production reload; zero runtime errors.');
  }
  finally
  {
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:injection.identifier}).catch(()=>{});
    ws.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
