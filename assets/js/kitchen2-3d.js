(function() {
  'use strict';
  const mode=document.getElementById('kitchen2-mode'), host=document.getElementById('kitchen2-3d'),
    planHost=document.getElementById('prep-kitchen-plan'), error=document.getElementById('kitchen2-error'),
    status=document.getElementById('kitchen2-status'),
    grid=document.getElementById('kitchen2-grid'), lighting=document.getElementById('kitchen2-light');
  let ready=false, start=null, render=()=>{}, resize=()=>{};
  function switchMode(){
    host.hidden=mode.value!=='3d';planHost.hidden=mode.value!=='2d';
    document.getElementById('kitchen2-controls').hidden=host.hidden;
    if(!host.hidden&&start)start();
    resize();
  }
  mode.value=new URLSearchParams(location.search).get('mode')==='3d'?'3d':'2d';
  mode.addEventListener('change',switchMode);
  start=async()=>{
    if(ready)return;ready=true;status.textContent='Loading 3D…';
    try {
      const T=await import('three'), {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
      const {RoundedBoxGeometry}=await import('three/addons/geometries/RoundedBoxGeometry.js');
      const p=globalThis.Kitchen2Plan.create2DPlan(), model=globalThis.Kitchen2Geometry.build({...T,RoundedBoxGeometry},globalThis.KitchenStudyLayout,p);
      const scene=new T.Scene();scene.background=new T.Color('#ece8e0');scene.add(model.group);
      const ambient=new T.HemisphereLight('#fffaf1','#90806c',2.1);scene.add(ambient);
      const sun=new T.DirectionalLight('#fff7e8',3);sun.position.set(28,15,13);
      sun.target.position.set(32,3,17);scene.add(sun,sun.target);
      const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
      renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
      host.replaceChildren(renderer.domElement);renderer.domElement.setAttribute('aria-label','Kitchen 3D concept. Drag to orbit, right drag to pan, scroll to zoom.');
      renderer.domElement.setAttribute('role','img');
      renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();error.hidden=false;error.textContent='3D graphics context lost. Reload or choose 2D.';});
      const camera=new T.PerspectiveCamera(43,1,.05,150), controls=new OrbitControls(camera,renderer.domElement);
      controls.minDistance=2;controls.maxDistance=45;
      const cz=p.cookingCenter;
      const views={Room:[[15,17,17],[32,3,17]],Cooktop:[[24,7.8,cz],[37,4.8,cz]],
        Ovens:[[32.7,6.5,11],[32.7,4.5,26.5]],Sink:[[32.8,6.8,19.5],[32.8,4.6,7.3]],
        Freezer:[[31,8,13],[35.7,4.5,24.5]],Top:[[31.9,34,cz],[31.9,0,cz]],
        Reach:model.reachStudy.side};
      render=()=>{if(!host.hidden)renderer.render(scene,camera);};
      // Actual shell remains present; no facade-only holes or camera-dependent wall deletion.
      let currentView='Room';
      function applyView(){
        const [pos,target]=views[currentView];camera.position.fromArray(pos);controls.target.fromArray(target);
        camera.up.set(0,currentView==='Top'?0:1,currentView==='Top'?-1:0);controls.update();render();
      }
      controls.addEventListener('change',render);
      const personToggle = document.getElementById('kitchen2-person');
      personToggle.addEventListener('change',()=>{model.person.visible=personToggle.checked;render();});
      const freezerButton = document.getElementById('kitchen2-freezer');
      let freezerOpen = false;
      const sweep = model.freezerSweep();
      const warning = sweep.contacts.length
        ? 'Unverified freezer clearance: potential Mudroom jamb contact. Keep passage clear; supplier hinge review required. See Details.'
        : 'Unverified freezer clearance: potential Mudroom jamb contact needs supplier hinge review. See Details.';
      freezerButton.title = warning;
      freezerButton.setAttribute('aria-description',warning);
      function setFreezer(open)
      {
        freezerOpen = open;model.setFreezerAngle(open?90:0);
        freezerButton.setAttribute('aria-pressed',String(open));
        freezerButton.querySelector('span').textContent = open?'Close freezer':'Open freezer';
        freezerButton.setAttribute('aria-label',(open?'Close freezer':'Open freezer')+'. '+warning);render();
      }
      freezerButton.addEventListener('click',()=>setFreezer(!freezerOpen));
      grid.addEventListener('change',()=>{model.grid.visible=grid.checked;render();});
      function setLight(){const night=lighting.value==='Night';sun.intensity=night?0:3;ambient.intensity=night?.6:2.1;
        for(const light of model.fixtureLights)light.visible=night;
        model.glowMaterial.emissiveIntensity=night?.7:0;
        scene.background.set(night?'#292d2c':'#ece8e0');render();}
      lighting.addEventListener('change',setLight);
      document.getElementById('kitchen2-reset').addEventListener('click',()=>{setFreezer(false);currentView='Room';personToggle.checked=true;model.person.visible=true;grid.checked=false;model.grid.visible=false;lighting.value='Day';setLight();applyView();});
      resize=()=>{if(host.hidden)return;const r=host.getBoundingClientRect();if(!r.width||!r.height)return;
        renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;
        camera.zoom=Math.min(1,camera.aspect/1.55);camera.updateProjectionMatrix();render();};
      new ResizeObserver(resize).observe(host);window.addEventListener('resize',resize);
      const requested=new URLSearchParams(location.search).get('view');
      const requestedView=Object.keys(views).find(name=>name.toLowerCase()===requested?.toLowerCase());
      if(requestedView)currentView=requestedView==='Ovens'?'Reach':requestedView;
      setLight();applyView();resize();status.textContent='';status.hidden=true;
    }catch(cause){error.hidden=false;error.textContent=`Kitchen 3D could not load (Three.js/WebGL). Choose 2D or reload. ${cause.message}`;status.hidden=true;}
  };
  switchMode();
})();
