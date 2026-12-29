// A click on an appliance opens a small card over it, with its brand, model and a link to the maker's page. A click on a cabinet opens the cabinet.
import * as THREE from 'three';
import { PRODUCTS } from './products.js';

const EDGE = 8, GAP = 10; // pixels kept free at the sides of the view, and between the card and its appliance

export function createCard({ house, canvas, card, camera, opener }) {
  const ray = new THREE.Raycaster(), info = { id: null }, link = card.querySelector('a'); let down = null, over = null, level = null, on = false;
  const size = (b) => b.getSize(new THREE.Vector3()).toArray().reduce((n, v) => n * v, 1);

  // The appliance at a point of the screen, with nothing in front of it.
  info.find = (x, y) => {
    if (!on) return null;
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera());
    const near = house.appliances.filter((a) => String(a.floor) === level && ray.ray.intersectsBox(a.box)); if (!near.length) return null;
    const solid = Object.values(house.groups).filter((g) => g.visible).flatMap((g) => g.children).filter((m) => m.isMesh && !m.material.transparent), [hit] = ray.intersectObjects(solid, false);
    return (hit && near.filter((a) => a.box.containsPoint(hit.point)).sort((a, b) => size(a.box) - size(b.box))[0]?.id) ?? null;
  };
  info.open = (id) => {
    info.id = id; card.hidden = !id; if (!id) return;
    const [name, kind, url] = PRODUCTS[id]; card.querySelector('b').textContent = name; card.querySelector('span').textContent = kind; link.href = url; info.place();
  };
  // Keeps the card over its appliance as the view turns, and inside the window. Out of sight, it waits.
  info.place = () => {
    const item = info.id && house.appliances.find((a) => a.id === info.id); if (!item) return;
    const r = canvas.getBoundingClientRect(), v = item.at.clone().project(camera()), x = r.left + ((v.x + 1) / 2) * r.width, y = r.top + ((1 - v.y) / 2) * r.height, w = card.offsetWidth, h = card.offsetHeight;
    card.style.visibility = Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1 ? '' : 'hidden';
    card.style.left = `${Math.max(r.left + EDGE, Math.min(r.right - w - EDGE, x - w / 2))}px`; card.style.top = `${y - h - GAP < r.top + EDGE ? y + GAP : y - h - GAP}px`;
  };
  // `show` is whether the appliances of this floor can be seen. A card for another floor closes.
  info.show = (floor, show) => { level = floor; on = show; if (!on) point(null); if (info.id && !(on && house.appliances.some((a) => a.id === info.id && String(a.floor) === level))) info.open(null); };
  // Once a frame: a hand over anything that opens.
  info.tick = () => { if (over && on) point(info.find(...over) ?? opener?.find(...over)); over = null; };
  const point = (id) => { const c = id ? 'pointer' : ''; if (canvas.style.cursor !== c) canvas.style.cursor = c; };

  canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  canvas.addEventListener('pointermove', (e) => { if (!e.buttons) over = [e.clientX, e.clientY]; });
  canvas.addEventListener('click', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) { const id = info.find(e.clientX, e.clientY), door = !id && on && opener?.find(e.clientX, e.clientY); info.open(id); if (door) opener.toggle(door); } }); // the end of a drag is not a click
  card.querySelector('button').addEventListener('click', () => info.open(null));
  return info;
}
