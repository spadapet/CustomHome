// Dynamic imports keep CDN/network failures visible instead of leaving a blank model.
(async function () {
  'use strict';
  const host = document.getElementById('mudroom-3d');
  const error = document.getElementById('mudroom-error');
  const mode = document.getElementById('mudroom-mode');
  const planElement = document.getElementById('mudroom-plan');
  mode.addEventListener('change', () => {
    host.hidden = mode.value !== '3d';
    planElement.hidden = mode.value !== '2d';
    document.getElementById('mudroom-model-controls').hidden = mode.value !== '3d';
    window.dispatchEvent(new Event('resize'));
  });
  try {
    const THREE = await import('three');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
    const plan = globalThis.MudroomLayout.createPlan();
    const model = globalThis.MudroomGeometry.build(THREE, globalThis.MudroomLayout, plan);
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#eeeae2'); scene.add(model.group);
    scene.add(new THREE.HemisphereLight('#fff8eb', '#8e887e', 1.8));
    const light = new THREE.DirectionalLight('#ffffff', 1.5); light.position.set(-5, 12, 12); scene.add(light);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.replaceChildren(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', 'Mudroom 3D model. Drag to orbit, right drag to pan, scroll to zoom. Use Views for keyboard inspection.');
    renderer.domElement.setAttribute('role', 'img');
    const camera = new THREE.PerspectiveCamera(43, 1, .1, 150);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = false; controls.minDistance = 2; controls.maxDistance = 40;
    let pending = false;
    function render() {
      if (pending) return; pending = true;
      requestAnimationFrame(() => { pending = false;
        // Hide only the foreground shell; all full-height geometry remains in the model.
        for (const wall of model.walls) {
          const side = wall.name.startsWith('header-')
            ? plan.openings.find(o => `header-${o.id}` === wall.name).wall
            : wall.name.split('-')[1];
          wall.visible = !(side === 'left' && camera.position.x < 0 || side === 'right' && camera.position.x > 6 || side === 'top' && camera.position.z < 0 || side === 'bottom' && camera.position.z > plan.room.depth / 12);
        }
        for (const part of model.parts.filter(p => p.name.startsWith('casing-')))
          part.visible = !(part.name.startsWith('casing-kitchen') && camera.position.x < 0 || part.name.startsWith('casing-entry') && camera.position.x > 6);
        renderer.render(scene, camera);
      });
    }
    controls.addEventListener('change', render);
    const views = {
      Room: [[-13, 12.5, 19], [3, 3.8, plan.room.depth / 24]],
      Closet: [[1.8, 5, 11], [2.5, 4.5, plan.closetEnclosure.depth / 24]],
      Cubbies: [[-10, 6.8, 12], [5.1, 4.4, (25.5 + 44) / 12]],
      Storage: [[.875, 4.5, 5.3], [.875, 4.5, 12.2]],
      Top: [[3, 30, plan.room.depth / 24], [3, 0, plan.room.depth / 24]]
    };
    const select = document.getElementById('mudroom-view'), closet = document.getElementById('mudroom-closet');
    function applyView() {
      const [position, target] = views[select.value];
      camera.fov = select.value === 'Storage' ? 85 : select.value === 'Closet' ? 55 : 43; camera.updateProjectionMatrix();
      camera.position.fromArray(position); controls.target.fromArray(target); controls.update(); render();
    }
    select.addEventListener('change', applyView);
    closet.addEventListener('change', () => { model.setDoors(closet.checked); render(); });
    const drawers = document.getElementById('mudroom-drawers');
    drawers.addEventListener('change', () => { model.setBaskets(drawers.checked); render(); });
    const grid = document.getElementById('mudroom-grid-toggle');
    closet.checked = false; drawers.checked = false; grid.checked = false;
    grid.addEventListener('change', () => { model.grid.visible = grid.checked; render(); });
    document.getElementById('mudroom-reset').addEventListener('click', () => {
      select.value = 'Room'; closet.checked = false; model.setDoors(false);
      drawers.checked = false; model.setBaskets(false);
      grid.checked = false; model.grid.visible = false; applyView();
    });
    function resize() {
      if (host.hidden) return;
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(width, height, false); camera.aspect = width / height;
      camera.updateProjectionMatrix(); render();
    }
    new ResizeObserver(resize).observe(host); window.addEventListener('resize', resize);
    renderer.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); error.hidden = false; error.textContent = '3D graphics were interrupted. Reload or choose 2D.'; });
    applyView(); resize();
  } catch (cause) {
    error.hidden = false;
    error.textContent = `Mudroom 3D could not load (Three.js/WebGL). Choose 2D or reload. ${cause.message}`;
  }
})();
