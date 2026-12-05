'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function boot() {
  const events=[], frames=[], elements={};
  for (const id of ['3d','error','mode','plan','controls','grid','lights','reset'])
    elements[`prep-kitchen-${id}`]={hidden:false,checked:false,value:'3d',listeners:{},
      addEventListener(name,fn){this.listeners[name]=fn;},
      getBoundingClientRect(){return {width:800,height:600};},
      replaceChildren(){},fire(name){this.listeners[name]?.();}};
  const model={group:{},grid:{visible:false},setView(){events.push('view');},
    updateCutaway(camera,target){events.push(['cutaway',...camera.position.values,...target.values]);},
    setCeilingLightsVisible(on){events.push(['lights',on]);}};
  class Vector {
    constructor(){this.values=[];}
    set(...v){this.values=v;}
    fromArray(v){this.values=[...v];}
  }
  class Camera { constructor(){this.position=new Vector();} updateProjectionMatrix(){} }
  class Controls {
    constructor(){this.target=new Vector();this.listeners={};Controls.instance=this;}
    addEventListener(n,fn){this.listeners[n]=fn;}
    update(){this.listeners.change?.();}
  }
  const THREE={Scene:class{add(){}},Color:class{},HemisphereLight:class{},
    DirectionalLight:class{constructor(){this.position=new Vector();}},
    PerspectiveCamera:Camera,WebGLRenderer:class{
      constructor(){this.domElement={setAttribute(){}};}
      setPixelRatio(){} setSize(){} render(){events.push('render');}
    }};
  const context={document:{getElementById:id=>elements[id]},window:{addEventListener(){},dispatchEvent(){}},
    Event:class{},devicePixelRatio:1,ResizeObserver:class{observe(){}},
    requestAnimationFrame:fn=>frames.push(fn),THREE,Controls,
    PrepKitchenLayout:{createPlan:()=>({room:{width:189,depth:90},fixtures:[{id:'counter-run',x:1,width:187}]})},
    PrepKitchenGeometry:{build:()=>model}};
  context.globalThis=context;
  const source=fs.readFileSync('assets/js/prep-kitchen-3d.js','utf8')
    .replace("await import('three')",'globalThis.THREE')
    .replace("await import('three/addons/controls/OrbitControls.js')",'{OrbitControls:Controls}');
  vm.runInNewContext(source,context);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(elements['prep-kitchen-error'].textContent,undefined);
  return {elements,events,frames,model,controls:Controls.instance};
}
test('Real viewer handlers preserve checkbox through Reset, orbit and modes without Camera select',async()=>{
  const b=await boot(), lights=b.elements['prep-kitchen-lights'];
  assert.equal(lights.checked,false);
  lights.checked=true;lights.fire('change');
  b.elements['prep-kitchen-reset'].fire('click');
  b.controls.update();
  for(const value of ['2d','3d']) {
    b.elements['prep-kitchen-mode'].value=value;b.elements['prep-kitchen-mode'].fire('change');
    assert.equal(b.elements['prep-kitchen-controls'].hidden,value==='2d');
  }
  assert.equal(lights.checked,true);
  assert.deepEqual(b.events.filter(e=>Array.isArray(e)&&e[0]==='lights'),[['lights',true]]);
  lights.checked=false;lights.fire('change');
  assert.deepEqual(b.events.at(-1),['lights',false]);
});
test('Orbit change computes cutaway before coalesced render and Reset uses latest pose',async()=>{
  const b=await boot();
  assert.equal(b.frames.length,1,'startup coalesces');
  b.frames.shift()();
  b.controls.update();b.controls.update();
  assert.equal(b.frames.length,1,'orbit coalesces');
  assert.equal(b.events.at(-1)[0],'cutaway');
  b.frames.shift()();assert.equal(b.events.at(-1),'render');
  b.elements['prep-kitchen-grid'].checked=true;b.elements['prep-kitchen-grid'].fire('change');
  assert.equal(b.model.grid.visible,true);
  b.elements['prep-kitchen-reset'].fire('click');
  assert.equal(b.model.grid.visible,false);
  assert.equal(b.events.at(-1)[0],'cutaway');
});
