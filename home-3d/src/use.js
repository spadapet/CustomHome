// Using the house while walking around: one button opens appliances and the grill, sits down, takes the broom, and turns on water and the fire.
import * as THREE from 'three';
import { CX, CY, toWorld } from './builder.js';
import { moveLeaves } from './opener.js';
import { createSmoke } from './smoke.js';

const WORDS = { open: ['Open', 'Close'], sit: ['Sit down', 'Stand up'], lie: ['Lie down', 'Get up'], broom: ['Take broom', 'Put broom away'], sink: ['Water on', 'Water off'], fire: ['Fire on', 'Fire off'] };
const REACH = 3.4, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (k) => k * k * (3 - 2 * k), ease = (dt, rate) => 1 - Math.exp(-dt * rate);
export const heading = ([x, y]) => Math.atan2(x, -y); // which way a plan direction faces

export function createUse({ house, scene, materials, person, solid, button, redraw, calm }) {
  const u = { items: [], target: null, held: null, fire: true, smoke: createSmoke({ scene, calm }) }, { fire, ember, fireGlow, grillFire } = materials, glow = { ember: ember.emissiveIntensity, color: ember.color.clone(), light: ember.emissive.clone(), opacity: fireGlow.opacity };
  const water = new THREE.MeshStandardMaterial({ color: 0xe4eff4, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.6, depthWrite: false }), stream = new THREE.CylinderGeometry(0.03, 0.022, 1, 12).translate(0, -0.5, 0), ripple = new THREE.TorusGeometry(1, 0.12, 6, 28).rotateX(Math.PI / 2).scale(1, 0.25, 1);
  const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: circle(), depthTest: false, sizeAttenuation: false, fog: false, toneMapped: false })); dot.scale.setScalar(0.02); dot.renderOrder = 20; dot.visible = false; scene.add(dot);
  materials.lit?.(water); let known = new Map(), burn = 1, clock = 0;

  function circle() {
    const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), p = c.getContext('2d'); for (const [r, fill] of [[28, '#00000070'], [20, '#fff']]) { p.fillStyle = fill; p.beginPath(); p.arc(32, 32, r, 0, 7); p.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  // Looks up everything there is to use, after the house was drawn. Whatever wasn't drawn again stays as it was.
  u.changed = () => {
    const before = known; known = new Map(); u.target = null;
    u.items = house.uses.filter((use) => use.kind !== 'tv').map((use) => {
      const it = before.get(use) ?? { use, kind: use.kind, t: 0, on: false, fresh: use.start }, shift = use.section.right ?? 0; known.set(use, it); before.delete(use);
      if (use.kind === 'open') {
        const l = Math.hypot(use.out[0], use.out[1]), out = [Math.round(use.out[0] / l), Math.round(use.out[1] / l)], b = use.box, x = [b.min.x + CX + shift, b.max.x + CX + shift], y = [b.min.z + CY, b.max.z + CY], i = out[0] ? 0 : 1, side = i ? x : y, front = (i ? y : x)[out[i] > 0 ? 1 : 0];
        const slides = !!use.leaves[0].move; Object.assign(it, { out, at: i ? [(side[0] + side[1]) / 2, front] : [front, (side[0] + side[1]) / 2], half: (side[1] - side[0]) / 2, z: [b.min.y, b.max.y], reach: slides ? l : use.leaves[0].axis.y ? (side[1] - side[0]) / use.leaves.length : b.max.y - b.min.y, slides });
      } else Object.assign(it, { at: [use.at[0] + shift, use.at[1]], out: use.out, ...{ sink: { half: 0.8, z: [use.z - 0.8, use.z + 0.5] }, broom: { half: 0.4, z: [0, 5.3] }, fire: { half: 2, z: [0.9, 2.4] }, sit: { z: [use.z, use.z] }, lie: { z: [use.z, use.z] } }[it.kind] });
      return it;
    });
    for (const it of before.values()) shut(it); if (u.held && !known.has(u.held.use)) u.held = null;
  };
  const shut = (it) => { it.on = false; for (const m of it.water ?? []) { m.removeFromParent(); } it.water = null; };
  // Back to how everything was, when the walk ends.
  u.stop = () => { if (u.held) store(); for (const it of u.items) { shut(it); if (it.t) move(it, (it.t = 0)); } u.items = []; known = new Map(); u.target = null; u.fire = true; burn = 1; clock = 0; fire.time.value = 0; blaze(1); grillFire.time.value = grillFire.power.value = 0; u.smoke.stop(); dot.visible = false; button.hidden = true; };

  const move = (it, t) => moveLeaves(it.use, t, it.way?.side);

  // Moves the pillows of a bed out of the way, from 0 to 1.
  u.pillows = (it, t) => { if (it.kind === 'lie' && it.t !== t) move(it, (it.t = t)); };
  // The nearest side of a bed that has room to get in.
  function way(it, at) {
    let best = null, near = 3.6; const { use } = it, shift = use.section.right ?? 0;
    for (const { at: [x, y], out, to, side } of use.ways) { const l = Math.hypot(x + shift - at.x, y - at.y); if (l < near && solid.free(x + shift + out[0] * 1.5, y + out[1] * 1.5, use.floor)) { near = l; best = { at: [x + shift, y], out, to: [to[0] + shift, to[1]], side }; } }
    return best;
  }

  const shown = () => house.groups.furn.visible; // the furniture can be hidden
  // Finds what the walker faces: the thing nearest to where they look. In third person the camera looks down from behind, so the aim follows its tilt more strongly.
  function aim({ at, yaw, pitch, third }) {
    const dir = [Math.sin(yaw), -Math.cos(yaw)], from = at.z + (third ? 4.8 : 5.3), slope = Math.tan(clamp(third ? pitch * 2 : pitch, -1.35, 1.35)), list = [];
    for (const it of u.items) {
      let x = it.at[0] - at.x, y = it.at[1] - at.y; if (Math.abs(x) + Math.abs(y) > 11 || it === u.held || it.use.cabinet || (it.use.grill && !shown())) continue; // a click opens cabinets, wherever someone stands
      const [a, b] = it.z, mid = (a + b) / 2 - at.z; if (mid < -0.5 || mid > 9.5) continue;
      if (it.kind === 'lie') { const near = way(it, at); if (!near) continue; it.way = near; it.at = near.at; x = it.at[0] - at.x; y = it.at[1] - at.y; }
      let score, l; if (it.use.lid && slope < -0.7) continue; // look down to lift the lid, or level to sit
      if (it.kind === 'sit' || it.kind === 'lie') { l = Math.hypot(x, y); if (l > 3.6 || x * dir[0] + y * dir[1] < 0.5 * l) continue; score = 0.45 + Math.abs(x * dir[1] - y * dir[0]) + 0.3 * l; }
      else {
        const far = -(x * it.out[0] + y * it.out[1]), toward = -(dir[0] * it.out[0] + dir[1] * it.out[1]); if (far < -0.4 || far > (it.kind === 'fire' ? 7 : it.on && it.reach ? REACH + it.reach : REACH) || toward < 0.35) continue;
        l = Math.max(0.05, far / toward); const side = (it.out[0] ? y - dir[1] * l : x - dir[0] * l), z = from + slope * l, du = Math.max(0, Math.abs(side) - it.half), dz = Math.max(0, a - z, z - b); if (du > 0.7 || dz > 4.5) continue;
        score = it.kind === 'fire' ? du + dz * 0.4 + 0.1 * l : 1.6 * du + dz + 0.3 * l;
      }
      list.push([it === u.target ? score - 0.15 : score, it]);
    }
    for (const [, it] of list.sort((p, q) => p[0] - q[0])) { const p = [it.at[0] - at.x, it.at[1] - at.y], l = Math.hypot(...p); if (l < 1.2 || solid.reach([at.x, at.y, at.z + 4], [p[0] / l, p[1] / l, 0], l) > l - 1.1) return it; } // not through a wall
    return null;
  }

  // The fire's brightness, from 0 (out) to 1. It flickers a little with the flames.
  function blaze(k) {
    const f = clock ? 1 + 0.07 * Math.sin(clock * 9.1) * Math.sin(clock * 3.7) + 0.05 * Math.sin(clock * 15.3 + 1) : 1;
    fire.power.value = k; fireGlow.opacity = glow.opacity * k * f; ember.emissiveIntensity = glow.ember * k * f; ember.color.copy(glow.color).multiplyScalar(0.06 + 0.94 * k); ember.emissive.copy(glow.light);
  }
  // A stream from the faucet to the sink, with rings where it lands.
  function pour(it) {
    const { use } = it, group = new THREE.Group(), fall = use.z - use.low, down = new THREE.Mesh(stream, water); down.scale.y = Math.hypot(fall, 0.04); down.rotation.set(-Math.atan2(use.out[1] * 0.04, fall), 0, Math.atan2(use.out[0] * 0.04, fall)); group.add(down);
    for (let i = 0; i < 2; i++) { const r = new THREE.Mesh(ripple, water); r.position.set(use.out[0] * 0.04, 0.02 - fall, use.out[1] * 0.04); group.add(r); }
    group.position.copy(toWorld(it.at[0], it.at[1], use.z)); scene.add(group); it.water = [group]; flow(it);
  }
  const flow = (it) => { const [down, ...rings] = it.water[0].children, w = 1 + 0.12 * Math.sin(clock * 23) * Math.sin(clock * 7.3); down.scale.x = down.scale.z = w; rings.forEach((r, i) => r.scale.setScalar(0.05 + 0.13 * ((clock * 1.6 + i / 2) % 1))); };

  // The grill burns while its lid is up, and smokes. Nothing moves while the walker is far away or looks elsewhere.
  function cook(it, dt, { at, yaw }) {
    const x = it.at[0] - at.x, y = it.at[1] - at.y, l = Math.hypot(x, y), near = l < 60 && (l < 8 || (x * Math.sin(yaw) - y * Math.cos(yaw)) / l > 0.2), [a, b] = it.out; grillFire.power.value = smooth(it.t); if (!near && it.on) return false;
    if (it.t && !calm) grillFire.time.value = clock; const smoking = u.smoke.tick(dt, it.on && it.t > 0.35 && shown() ? { x: it.at[0] - a * 1.15, y: it.at[1] - b * 1.15, z: it.z[0] + 0.05, out: it.out } : null); return smoking || (it.t > 0 && !calm);
  }

  // The broom goes back to its clip on the wall.
  const meshes = () => u.held.use.section.meshes;
  function store() { for (const m of meshes()) { m.updateMatrix(); m.matrixWorldNeedsUpdate = true; } u.held = null; redraw(); }
  // Carried upright in the right hand, just above the floor.
  const grip = new THREE.Vector3(), swing = new THREE.Matrix4(), home = new THREE.Matrix4();
  u.carry = ({ at, eye, facing, yaw, third }) => {
    if (!u.held) return; const { use } = u.held, seen = third && person.visible, h = seen ? facing : yaw, [s, c] = [Math.sin(h), Math.cos(h)], floor = eye + 0.1; if (!(seen && person.hand(grip))) grip.copy(toWorld(at.x + s * 1.2 + c * 0.6, at.y - c * 1.2 + s * 0.6, eye + 3.8));
    const up = grip.y - floor; swing.makeRotationY(heading(use.out) - h).setPosition(grip); swing.multiply(home.makeTranslation(-(u.held.at[0] - CX), -(use.z + up), -(u.held.at[1] - CY)));
    for (const m of meshes()) { m.matrix.copy(swing).multiply(home.makeTranslation(m.position.x, m.position.y, m.position.z)); m.matrixWorldNeedsUpdate = true; }
  };

  // Opens or closes what was clicked.
  u.toggle = (use) => { const it = known.get(use); if (!it) return; it.on = !it.on; it.back = it.on ? 0.8 : 0; redraw(); };
  // Uses what is in front. Returns a seat or bed, if that is what it was.
  u.press = () => {
    const it = u.target; if (!it) { if (u.held) store(); return null; } redraw();
    if (it.kind === 'sit' || it.kind === 'lie') { if (u.held) store(); if (it.use.lid) for (const o of u.items) if (o.kind === 'open' && o.use.section === it.use.section) o.on = false; return it; } // the lid shuts under someone who sits on it
    if (it.kind === 'broom') u.held = it; else if (it.kind === 'fire') u.fire = !u.fire; else { it.on = !it.on; if (it.kind === 'sink') { if (it.on) pour(it); else shut(it); } else it.back = it.on ? 0.8 : 0; }
    return null;
  };

  // Moves everything on by `dt` seconds. `step` moves the walker out of the way of an opening door. Returns true when something looks different.
  u.tick = (dt, view, step) => {
    const { at, yaw, seated } = view; let moved = false; if (!calm) clock = (clock + dt) % 600;
    for (const it of u.items) {
      if (it.kind === 'open') {
        if (it.fresh) { it.fresh = false; it.on = true; move(it, (it.t = 1)); moved = true; }
        if (it.back > 0) { it.back -= dt; const far = (at.x - it.at[0]) * it.out[0] + (at.y - it.at[1]) * it.out[1], side = Math.abs(it.out[0] ? at.y - it.at[1] : at.x - it.at[0]); if (!seated && far > -0.4 && far < it.reach + 0.75 && side < it.half + 0.7) step(it.out[0] * dt * 4.5, it.out[1] * dt * 4.5); }
        const t = clamp(it.t + (it.on ? dt : -dt) * (calm ? 99 : 1.9), 0, 1); if (t !== it.t) { move(it, smooth((it.t = t))); moved = true; }
        if (it.use.grill && cook(it, dt, view)) moved = true;
      } else if (it.water) { if (Math.hypot(at.x - it.at[0], at.y - it.at[1]) > 9 || Math.abs(at.z - it.use.z) > 6) { shut(it); moved = true; } else if (!calm) { flow(it); moved = true; } }
      else if (it.kind === 'fire') {
        const k = clamp(burn + (u.fire ? dt : -dt) * (calm ? 99 : 1.4), 0, 1), x = it.at[0] - at.x, y = it.at[1] - at.y, l = Math.hypot(x, y), near = at.z < 5 && l < 34 && (l < 5 || (x * Math.sin(yaw) - y * Math.cos(yaw)) / l > 0.2);
        if (k !== burn || (k && near && !calm)) { burn = k; if (!calm) fire.time.value = clock; blaze(k); moved = true; }
      }
    }
    const was = u.target; u.target = seated ? null : aim(view); if (u.target !== was) moved = true;
    const it = u.target, word = seated ? WORDS[seated][1] : it ? WORDS[it.kind][+(it.kind === 'fire' ? u.fire : it.on)] : u.held ? WORDS.broom[1] : ''; if (button.textContent !== word) button.textContent = word; button.hidden = !word;
    dot.visible = !!it; if (it) { const f = it.kind === 'open' ? 0.05 + (it.slides ? it.reach * smooth(it.t) : 0) : 0, out = it.out ?? [0, 0]; dot.position.copy(toWorld(it.at[0] + out[0] * f, it.at[1] + out[1] * f, it.kind === 'broom' ? 3.2 : it.kind === 'sit' || it.kind === 'lie' ? it.z[0] + 0.25 : (it.z[0] + it.z[1]) / 2)); }
    return moved;
  };
  return u;
}
