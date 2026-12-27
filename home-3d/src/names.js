// Names of the appliances, shown over them. A click on a name or on the appliance itself opens the maker's page.
import * as THREE from 'three';
import { toWorld } from './builder.js';
import { PRODUCTS } from './products.js';

const SIZE = [0.0118, 1.25]; // height of one line in 3D and from the top
const STEPS = [0, 1, -1, 2, -2]; // where a name goes when another one is in its place, in its own heights

export function createNames({ house, canvas, sprite, camera, open = (url) => window.open(url, '_blank', 'noopener') }) {
  const group = new THREE.Group(), ray = new THREE.Raycaster(), made = new Map(), names = { group }; let down = null, over = null;
  const here = () => group.children.filter((s) => s.visible).map((s) => s.userData);

  // Puts the names of one floor where its appliances are now.
  names.draw = (level, flat) => {
    group.children.forEach((s) => (s.visible = false));
    for (const a of house.appliances) {
      const key = `${a.id} ${a.floor}`; let s = made.get(key);
      if (!s) { const [name, kind, url] = PRODUCTS[a.id]; s = sprite(`${name}\n${kind}`, 1, { fg: '#14508c' }); s.material.sizeAttenuation = false; s.userData = { ...s.userData, url }; made.set(key, s); group.add(s); }
      const h = SIZE[+flat] * s.userData.lines, big = a.box.getSize(new THREE.Vector3()); s.userData.item = a; s.visible = String(a.floor) === level;
      s.scale.set(h * s.userData.aspect, h, 1); s.userData.big = big.x * big.y * big.z; s.position.copy(a.at);
    }
  };
  // Keeps the names clear of the labels in `placed` and of each other. The ones with no room wait until you zoom in.
  names.place = (placed) => {
    const c = camera(), p = c.projectionMatrix.elements, v = new THREE.Vector3();
    for (const s of group.children.filter((s) => String(s.userData.item.floor) === names.level).sort((a, b) => b.userData.big - a.userData.big)) {
      v.copy(s.position).project(c); const w = s.scale.x * p[0], h = s.scale.y * p[5], k = v.z < 1 ? STEPS.find((k) => !placed.some((q) => Math.abs(q.x - v.x) < (q.w + w) * 0.5 && Math.abs(q.y - v.y - k * h * 1.05) < (q.h + h) * 0.5)) : undefined;
      s.visible = k !== undefined; if (!s.visible) continue;
      s.center.y = 0.5 - k * 1.05; placed.push((s.userData.spot = { x: v.x, y: v.y + k * h * 1.05, w, h }));
    }
  };
  // The page for what is at a point of the screen: a name, or an appliance with nothing in front of it.
  names.find = (x, y) => {
    if (!group.visible) return null;
    const r = canvas.getBoundingClientRect(), p = new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2);
    const named = here().find(({ spot: q }) => q && Math.abs(q.x - p.x) < q.w / 2 && Math.abs(q.y - p.y) < q.h / 2); if (named) return named.url;
    ray.setFromCamera(p, camera()); const near = group.children.map((s) => s.userData).filter(({ item }) => String(item.floor) === names.level && ray.ray.intersectsBox(item.box)); if (!near.length) return null;
    const solid = Object.values(house.groups).filter((g) => g.visible).flatMap((g) => g.children).filter((m) => m.isMesh && !m.material.transparent), [hit] = ray.intersectObjects(solid, false);
    return (hit && near.filter(({ item }) => item.box.containsPoint(hit.point)).sort((a, b) => a.big - b.big)[0]?.url) ?? null;
  };
  names.show = (level, on, flat) => { names.level = level; group.visible = on; if (on) names.draw(level, flat); else point(null); };
  // Once a frame: a hand over anything that opens a page.
  names.tick = () => { if (over && group.visible) point(names.find(...over)); over = null; };
  const point = (url) => { const c = url ? 'pointer' : ''; if (canvas.style.cursor !== c) canvas.style.cursor = c; };

  canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  canvas.addEventListener('pointermove', (e) => { if (!e.buttons) over = [e.clientX, e.clientY]; });
  canvas.addEventListener('click', (e) => { // the end of a drag is not a click
    const far = down ? Math.hypot(e.clientX - down[0], e.clientY - down[1]) : 0, url = far < 5 && names.find(e.clientX, e.clientY); if (url) open(url);
  });
  return names;
}
