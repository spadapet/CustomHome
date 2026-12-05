(function ()
{
  'use strict';
  const host = document.getElementById('prep-kitchen-3d');
  const error = document.getElementById('prep-kitchen-error');
  const mode = document.getElementById('prep-kitchen-mode');
  const planElement = document.getElementById('prep-kitchen-plan');

  mode.addEventListener('change', () => {
    host.hidden = mode.value !== '3d';
    planElement.hidden = mode.value !== '2d';
    document.getElementById('prep-kitchen-controls').hidden = mode.value !== '3d';
    window.dispatchEvent(new Event('resize'));
  });

  (async () =>
  {
    try
    {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      const plan = globalThis.PrepKitchenLayout.createPlan();
      const model = globalThis.PrepKitchenGeometry.build(THREE, globalThis.PrepKitchenLayout, plan);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#eeeae2');
      scene.add(model.group);
      scene.add(new THREE.HemisphereLight('#ffffff', '#aaaaaa', 1.25));
      const light = new THREE.DirectionalLight('#ffffff', 1.1);
      // Window-side daylight reaches the real roomside backing faces (-z).
      light.position.set(-5, 12, -12);
      scene.add(light);
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.replaceChildren(renderer.domElement);
      renderer.domElement.setAttribute('aria-label', 'Prep kitchen 3D model. Drag to orbit, right drag to pan, scroll to zoom.');
      renderer.domElement.setAttribute('role', 'img');
      const camera = new THREE.PerspectiveCamera(43, 1, .1, 150);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = false;
      controls.minDistance = 2;
      controls.maxDistance = 40;
      let pending = false;
      function render()
      {
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
          pending = false;
          renderer.render(scene, camera);
        });
      }
      controls.addEventListener('change', () => {
        model.updateCutaway(camera, controls.target);
        render();
      });
      const centerX = plan.room.width / 24, centerZ = plan.room.depth / 24;
      const counter = plan.fixtures.find(f => f.id === 'counter-run');
      const counterCenterX = (counter.x + counter.width / 2) / 12;
      const views = {
        // Above-ceiling near-end perspective: real passage wall stays visible;
        // ceiling finish is one-sided/open from above, not the solid walls.
        Room: [[centerX, 22, -5], [centerX, 3.5, centerZ]],
        Sink: [[counterCenterX, 6.6, 5.8], [counterCenterX, 3.4, 0]],
        Pantry: [[centerX, 5.6, .1], [centerX, 4.5, plan.room.depth / 12]],
        Window: [[8.6, 6.6, 4], [plan.room.width / 12, 4.9, 4]],
        Top: [[centerX, 25, centerZ], [centerX, 0, centerZ]]
      };
      const view = 'Room';
      const grid = document.getElementById('prep-kitchen-grid');
      const lights = document.getElementById('prep-kitchen-lights');
      lights.addEventListener('change', () => { model.setCeilingLightsVisible(lights.checked); render(); });
      function updateProjection()
      {
        camera.fov = 43;
        // Fit the whole-room studies on a narrow screen without moving
        // interior inspection cameras outside the shell.
        camera.zoom = .8 * Math.min(1, camera.aspect / .75);
        camera.updateProjectionMatrix();
      }
      function applyView()
      {
        const [position, target] = views[view];
        model.setView(view);
        updateProjection();
        camera.position.fromArray(position);
        controls.target.fromArray(target);
        controls.update();
        model.updateCutaway(camera, controls.target);
        render();
      }
      grid.addEventListener('change', () => { model.grid.visible = grid.checked; render(); });
      document.getElementById('prep-kitchen-reset').addEventListener('click', () => {
        grid.checked = false;
        model.grid.visible = false;
        applyView();
      });
      function resize()
      {
        if (host.hidden) return;
        const { width, height } = host.getBoundingClientRect();
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        updateProjection();
        render();
      }
      new ResizeObserver(resize).observe(host);
      window.addEventListener('resize', resize);
      applyView();
      resize();
    }
    catch (cause)
    {
      error.hidden = false;
      error.textContent = `Prep Kitchen 3D could not load (Three.js/WebGL). Choose 2D or reload. ${cause.message}`;
    }
  })();
})();
