// Walking around the house, seen through the walker's eyes or from behind. An Xbox controller, the keyboard and the mouse all work at once.
import * as THREE from 'three';
import { CX, CY, toWorld } from './builder.js';
import { FLOOR0, CEIL0, FLOOR2, CEIL, GRADE, PLATE2 } from './plan.js';
import { Solid, STEP_UP } from './solid.js';
import { openDoor } from './doors.js';
import { createPerson } from './person.js';
import { createMirrors } from './mirrors.js';
import { createUse, heading } from './use.js';
import { createNotes } from './notes.js';
import { createScreen } from './screen.js';

const EYE = 5.3, WALK = 5.2, RUN = 12, TURN = 2.5, FAR = 130; // feet, feet per second, turns in radians per second, and how far from the house the walk goes
const FOLLOW = 7.5, FOV = 64, DROP = 3;
const STARTS = { all: [16.6, 73, GRADE, 0], 1: [16.6, 48.5, 0, 0], 2: [16.5, 30, FLOOR2, 0.75], 0: [15, 24, FLOOR0, 0.35] }; // x, y, floor and heading for each floor button; heading 0 faces the back of the house
const KEYS = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], KeyD: [1, 0] }, TURNS = { ArrowLeft: -1, KeyQ: -1, ArrowRight: 1, KeyE: 1 };
const HINTS = {
  keys: 'W A S D to walk, arrows or drag to turn, Shift to run, click a cabinet to open it, F to use, V to change view',
  pad: 'Left stick to walk, right stick to look, trigger to run, A to use, Y to change view, B to exit',
  touch: 'Drag on the left to walk, on the right to look',
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (dt, rate) => 1 - Math.exp(-dt * rate), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k, smooth = (k) => k * k * (3 - 2 * k);

export function createWalk({ house, materials, renderer, lights, scene, camera, canvas, bar, hint, redraw, calm, enter, leave, opener }) {
  const solid = new Solid(), keys = new Set(), at = { x: 0, y: 0, z: 0 }, speed = [0, 0], person = createPerson(scene, redraw, (x, y, z) => solid.floor(x, y, z), materials.lit), opened = new Map(), clear = { color: new THREE.Color(0xc9d6d8), opacity: 0.13, metalness: 0.1 };
  const bright = lights.map(([light, inside]) => [light, light.intensity, inside]); // softer sun and more even light indoors
  const mirrors = createMirrors({ renderer, scene, house, material: materials.mirror }), button = bar.querySelector('[data-use]'), use = createUse({ house, scene, materials, person, solid, button, redraw, calm }), notes = createNotes({ scene, calm }), screen = createScreen({ scene, house, solid }), w = { on: false, third: false, at, solid, person, use, notes, screen }; let yaw = 0, pitch = 0, eye = 0, facing = 0, stale = true, away = FOLLOW, indoors = 0, dark = null, held = [], drag = null, freed = 0, touch = null, shown = '', fade = 0, sat = null; // sat: the seat or bed, how far they are into it, and where they stood before

  w.start = (level) => {
    if (w.on) return; const [x, y, z, h] = STARTS[level]; Object.assign(at, { x, y, z }); yaw = facing = h; pitch = 0; eye = z; speed.fill(0); keys.clear(); opened.clear(); away = FOLLOW; indoors = level === 'all' ? 0 : 1;
    w.on = true; stale = true; w.fresh = false; const { color, opacity, metalness } = materials.glass; dark ??= { color: color.clone(), opacity, metalness }; bar.hidden = false; show(); tell(matchMedia('(pointer: coarse)').matches ? 'touch' : pads().length ? 'pad' : 'keys', true);
  };
  w.stop = () => { if (!w.on) return; w.on = false; bar.hidden = true; person.visible = false; leaveSeat(); use.stop(); notes.stop(); screen.stop(); mirrors.stop(); if (document.pointerLockElement) document.exitPointerLock(); glass(0); opened.clear(); camera.rotation.set(0, 0, 0); };
  w.changed = () => { stale = true; if (!w.on) return; mirrors.changed(); if (sat) { Object.assign(at, sat.from); leaveSeat(); } use.changed(); }; // the house was drawn again
  const leaveSeat = () => { if (sat) use.pillows(sat.seat, 0); sat = null; };
  w.view = (third) => { w.third = third; if (third) pitch = Math.min(pitch, -0.12); else if (sat) yaw = mix(sat.heading, sat.heading + wrap(sat.along - sat.heading), smooth(sat.l)); show(); redraw(); };
  // The use button. Someone sitting or lying down gets up.
  w.use.go = () => {
    if (sat) { sat.leaving = true; return redraw(); } const seat = use.press(); if (!seat) return;
    const { use: s, way } = seat; sat = { seat, k: 0, l: 0, heading: heading(way?.out ?? s.face), along: heading(s.face), at: way?.at ?? seat.at, to: way?.to, from: { x: at.x, y: at.y, z: at.z }, facing, height: s.z - s.floor }; speed.fill(0); keys.clear();
  };
  const show = () => bar.querySelectorAll('[data-walk]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.walk === (w.third ? 'third' : 'first'))));
  function tell(kind, again) { if (kind === shown && !again) return; shown = kind; hint.textContent = HINTS[kind]; hint.classList.remove('gone'); clearTimeout(fade); fade = setTimeout(() => hint.classList.add('gone'), 9000); }
  const glass = (k) => { const g = materials.glass; if (!dark) return; for (const [light, a, b] of bright) light.intensity = a + (b - a) * k; g.color.lerpColors(dark.color, clear.color, k); g.opacity = dark.opacity + (clear.opacity - dark.opacity) * k; g.metalness = dark.metalness + (clear.metalness - dark.metalness) * k; };
  const pads = () => [...(navigator.getGamepads?.() ?? [])].filter((p) => p?.connected);

  // Keyboard and mouse.
  const typing = (e) => /^(SELECT|INPUT|TEXTAREA|OPTION|SUMMARY)$/.test(e.target.tagName);
  addEventListener('keydown', (e) => {
    if (!w.on || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { if (performance.now() - freed > 300 && !typing(e)) leave(); return; }
    if (typing(e)) return;
    if (KEYS[e.code] || TURNS[e.code] || e.key === 'Shift') { keys.add(e.key === 'Shift' ? 'Shift' : e.code); tell('keys'); e.preventDefault(); }
    else if (e.code === 'KeyV' && !e.repeat) w.view(!w.third); else if (e.code === 'KeyF' && !e.repeat) use.go();
  });
  addEventListener('keyup', (e) => keys.delete(e.key === 'Shift' ? 'Shift' : e.code)); addEventListener('blur', () => keys.clear());
  const turnBy = (x, y) => { yaw = wrap(yaw + x); pitch = clamp(pitch + y, w.third ? -1.1 : -1.4, w.third ? 0.5 : 1.4); redraw(); };
  canvas.addEventListener('pointerdown', (e) => {
    if (!w.on) return; document.activeElement?.blur(); canvas.setPointerCapture(e.pointerId);
    if (e.pointerType === 'touch' && e.clientX < innerWidth / 2 && !touch) { touch = { id: e.pointerId, x: e.clientX, y: e.clientY, move: [0, 0] }; tell('touch'); } else drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!w.on) return;
    if (document.pointerLockElement === canvas) turnBy(e.movementX * 0.0024, -e.movementY * 0.0024);
    else if (touch?.id === e.pointerId) touch.move = [(e.clientX - touch.x) / 60, (touch.y - e.clientY) / 60];
    else if (drag?.id === e.pointerId) { const x = e.clientX - drag.x, y = e.clientY - drag.y; drag.far += Math.abs(x) + Math.abs(y); drag.x = e.clientX; drag.y = e.clientY; turnBy(-x * 0.005, y * 0.005); }
  });
  const lift = (e) => {
    if (touch?.id === e.pointerId) touch = null; if (drag?.id !== e.pointerId) return;
    const click = w.on && e.type === 'pointerup' && drag.far < 4, locked = !!document.pointerLockElement; drag = null; if (!click) return;
    const door = locked ? opener.find(undefined, undefined, true) : opener.find(e.clientX, e.clientY, true); if (door) use.toggle(door);
    else if (e.pointerType === 'mouse' && !locked) canvas.requestPointerLock?.()?.catch?.(() => {}); // a click on anything else lets the mouse look around freely
  };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) freed = performance.now(); });
  button.addEventListener('click', () => { button.blur(); use.go(); });
  bar.addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.walk; if (!v) return; e.target.blur(); if (v === 'exit') leave(); else w.view(v === 'third'); });

  // A stick's tilt, with no response near its center.
  const stick = (p, i) => { const x = p.axes[i] ?? 0, y = p.axes[i + 1] ?? 0, l = Math.hypot(x, y), k = l < 0.18 ? 0 : Math.min(1, (l - 0.18) / 0.77) / l; return [x * k, y * k]; };
  // Reads the controllers and keys: how to move (right, forward), how to turn, and whether to run.
  function read() {
    const move = [0, 0], look = [0, 0]; let run = keys.has('Shift');
    for (const p of pads()) {
      const down = (i) => p.buttons[i]?.pressed || p.buttons[i]?.value > 0.35, was = held[p.index] ?? {}, hit = (i) => down(i) && !was[i], a = stick(p, 0), b = stick(p, 2);
      if (hit(9)) { if (w.on) leave(); else enter(); } else if (w.on && hit(1)) leave(); else if (w.on && hit(3)) w.view(!w.third); else if (w.on && hit(0)) use.go();
      held[p.index] = Object.fromEntries([0, 1, 3, 9].map((i) => [i, down(i)]));
      move[0] += a[0] + down(15) - down(14); move[1] += -a[1] + down(12) - down(13); look[0] += b[0] * Math.abs(b[0]) ** 0.5; look[1] -= b[1] * Math.abs(b[1]) ** 0.5; run ||= down(6) || down(7) || down(10);
      if (w.on && (a[0] || a[1] || b[0] || b[1])) tell('pad');
    }
    for (const k of keys) { if (KEYS[k]) { move[0] += KEYS[k][0]; move[1] += KEYS[k][1]; } if (TURNS[k]) look[0] += TURNS[k] * 0.8; }
    if (touch) { move[0] += touch.move[0]; move[1] += touch.move[1]; }
    const l = Math.hypot(...move); if (l > 1) { move[0] /= l; move[1] /= l; }
    return { move, look, run };
  }

  // Takes one short step, sliding along whatever is in the way. Returns how far it went.
  function step(dx, dy) {
    const l = Math.hypot(dx, dy); if (l < 1e-5) return 0;
    for (const a of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.4, -1.4]) {
      const c = Math.cos(a), s = Math.sin(a), k = a ? c : 1, x = at.x + (dx * c - dy * s) * k, y = at.y + (dx * s + dy * c) * k, z = solid.floor(x, y, at.z);
      if (at.z - z > DROP || Math.hypot(x - CX, y - CY) > FAR || !solid.free(x, y, z)) continue; Object.assign(at, { x, y, z }); return l * k;
    }
    return 0;
  }
  // If the house changed around the walker, moves to the nearest open spot.
  function settle() {
    solid.build(house.groups); stale = false; at.z = solid.floor(at.x, at.y, at.z);
    for (let r = 0; r < 12; r += 0.25) for (let a = 0; a < 6.28; a += r ? 0.5 / Math.max(r, 0.5) : 7) { const x = at.x + r * Math.cos(a), y = at.y + r * Math.sin(a), z = solid.floor(x, y, at.z); if (Math.abs(z - at.z) < STEP_UP + 0.1 && solid.free(x, y, z)) { Object.assign(at, { x, y, z }); return; } }
  }
  // Doors open for someone who walks or looks toward them from close by, and close again behind them. A `faced` one stays shut for someone who only passes it in a hall.
  function swing(dt, all) {
    let moving = false; const go = Math.hypot(...speed), [hx, hy] = go > 0.5 ? speed.map((v) => v / go) : [Math.sin(yaw), -Math.cos(yaw)];
    for (const d of house.moving) {
      const alone = all && d.shut, [dx, dy] = alone || d.at, x = dx - at.x, y = dy - at.y, l = Math.hypot(x, y), was = opened.get(d.name) ?? { t: 0, want: false }, near = Math.abs(d.at[2] - at.z) < 3, size = d.garage ? 2 : 1;
      if (alone) was.want = near && l < 2.2; else if (all) was.want = true; else if (d.faced) was.want = near && l < (was.want ? 3.6 : 2.9) && (x * Math.sin(yaw) - y * Math.cos(yaw)) / l > (was.want ? 0.3 : 0.8); else if (!near || l > (was.want ? 7.5 : 5 + go * 0.25) * size) was.want = false;
      else if (l < 1.6 * size) was.want = true; else { const toward = (x * hx + y * hy) / l > (l < 3.5 * size ? 0.5 : 0.75); was.want = was.want ? toward || l < 4 * size : toward && solid.reach([at.x, at.y, at.z + 4], [x / l, y / l, 0], l) > l - 0.9; }
      const t = clamp(was.t + (was.want ? dt : -dt) * (d.garage ? 0.45 : 1.7), 0, 1); if (t !== was.t || was.leaves !== d.leaves) { openDoor(d, t * t * (3 - 2 * t)); moving = true; } was.t = t; was.leaves = d.leaves; opened.set(d.name, was);
    }
    return moving;
  }
  const inside = () => at.z < GRADE - 0.3 || at.z > -1.8 && (at.z > 5 || (at.x > 0.4 && at.x < 55.6 && at.y > (at.x > 16.8 - house.plan.d && at.x < 31.4 - house.plan.d ? -4.6 + house.plan.dz : 0.4) && at.y < (at.x > 32.6 ? 46.6 : 51.6))) && !(house.plan.rooms2.some(([n]) => n === 'DECK') && at.z > 9 && at.x > 32.6 && at.y > 32.9);

  function place(dt) {
    const down = sat ? smooth(sat.k) : 0, flat = sat ? back(sat.l) : 0, [hx, hy] = sat ? [-Math.sin(sat.along), Math.cos(sat.along)] : [0, 0], c = Math.cos(pitch), look = [Math.sin(yaw) * c, -Math.cos(yaw) * c, Math.sin(pitch)];
    if (w.third) {
      const from = [at.x + hx * flat * 0.6, at.y + hy * flat * 0.6, Math.min(eye + mix(5.95, (sat?.height ?? 0) + mix(3, 1.6, flat), down), inside() ? (at.z < FLOOR0 + 3 ? CEIL0 : at.z < 5 ? CEIL : PLATE2 - 0.35) - 0.5 : 1e3)], room = Math.max(0.15, solid.reach(from, look.map((v) => -v), FOLLOW, 0.2) - 0.15); // comes in close at once when a wall is behind, and eases back out
      away = room < away ? room : away + (room - away) * ease(dt, 4); camera.position.copy(toWorld(...from.map((v, i) => v - look[i] * away)));
    } else { const a = flat * 1.3, l = Math.sin(a) * 2.4; camera.position.copy(toWorld(at.x + hx * l, at.y + hy * l, eye + mix(EYE, (sat?.height ?? 0) + 0.3 + 2.25 * Math.cos(a), down))); }
    camera.rotation.set(pitch, -yaw, 0, 'YXZ'); person.visible = w.third && away > 1.7;
    return w.third && away < FOLLOW - 0.02 && dt > 0 ? away : 0;
  }

  // Someone on the edge of a bed swings around with the legs up first, and then lies back.
  const around = (l) => smooth(clamp(l * 1.6, 0, 1)), back = (l) => smooth(clamp(l * 1.8 - 0.8, 0, 1));
  // Lowers the walker onto the seat, or back to where they stood.
  function sit(dt, move) {
    if (!sat.leaving && sat.k === 1 && (!sat.to || sat.l === 1) && Math.hypot(...move) > 0.3) sat.leaving = true;
    const rate = calm ? 99 : 1.5, was = sat.l; if (sat.to && sat.k === 1) sat.l = clamp(was + (sat.leaving ? -dt : dt) * rate * 0.55, 0, 1);
    const k = sat.l ? 1 : clamp(sat.k + (sat.leaving ? -dt : dt) * rate, 0, 1), e = smooth(k), { from, seat } = sat; if (k !== sat.k || was !== sat.l) redraw(); use.pillows(seat, smooth(clamp(k * 1.5, 0, 1)));
    if (!w.third && k > sat.k) yaw = wrap(yaw + wrap(sat.heading - yaw) * (1 - (1 - e) / (1 - smooth(sat.k)))); sat.k = k;
    const turned = around(sat.l), side = wrap(sat.along - sat.heading); if (sat.l > was) { if (!w.third) yaw = wrap(yaw + side * (turned - around(was))); const k = (back(sat.l) - back(was)) / Math.max(1e-6, 1 - back(was)), to = w.third ? Math.min(pitch, -0.6) : 0.3; pitch += (to - pitch) * k; }
    const [x, y] = sat.to ? sat.at.map((n, i) => mix(n, sat.to[i], turned)) : sat.at; at.x = mix(from.x, x, e); at.y = mix(from.y, y, e); at.z = mix(from.z, seat.use.floor, e); eye = at.z; facing = wrap(sat.facing + wrap(sat.heading - sat.facing) * e + side * turned); if (!k && sat.leaving) { Object.assign(at, from); sat = null; }
  }

  // Moves everything on by `dt` seconds. `all` keeps every door open, except one with `shut`, which then opens only for someone right at it.
  w.tick = (dt, all) => {
    const { move, look, run } = read(); if (!w.on) return; if (stale) { settle(); eye = at.z; redraw(); }
    if (look[0] || look[1]) turnBy(look[0] * TURN * dt, look[1] * TURN * 0.6 * dt);
    const s = Math.sin(yaw), c = Math.cos(yaw); if (sat) { sit(dt, move); move.fill(0); } const top = run ? RUN : WALK, k = ease(dt, 11);
    [move[0] * c + move[1] * s, move[0] * s - move[1] * c].forEach((v, i) => { speed[i] += (v * top - speed[i]) * k; if (Math.abs(speed[i]) < 0.03) speed[i] = 0; });
    const want = Math.hypot(...speed), n = Math.max(1, Math.ceil((want * dt) / 0.25)); let went = 0; for (let i = 0; i < n && want; i++) went += step((speed[0] * dt) / n, (speed[1] * dt) / n);
    if (use.tick(dt, { at, yaw, pitch, third: w.third, seated: sat?.seat.kind }, step)) redraw();
    const seat = sat?.k === 1 && !sat.leaving && (!sat.to || sat.l === 1) ? sat.seat : null; // once all the way in
    if (notes.tick(dt, seat?.use.music ? seat : null)) redraw(); if (screen.tick(seat?.use ?? null)) { mirrors.changed(); redraw(); }
    const real = dt ? went / dt : 0, rise = at.z - eye; eye = Math.abs(rise) < 0.004 ? at.z : eye + rise * ease(dt, 10);
    if (want > 0.3) { const d = wrap(Math.atan2(speed[0], -speed[1]) - facing); facing = wrap(facing + d * ease(dt, 9)); if (Math.abs(d) > 0.01) redraw(); }
    const inn = clamp(indoors + (inside() ? dt : -dt) * 3, 0, 1); if (inn !== indoors || w.fresh !== true) { indoors = inn; glass(indoors); w.fresh = true; redraw(); }
    const doors = swing(dt, all), before = away; place(dt); if (went || rise || doors || Math.abs(before - away) > 0.002) redraw();
    if (mirrors.step(at.x, at.y, at.z)) redraw();
    if (w.third && person.step(dt, { x: at.x, y: at.y, z: eye, floor: at.z, facing, speed: real, sit: sat && { k: smooth(sat.k), height: sat.height, feet: sat.seat.use.feet ?? [1.4, 0], lean: sat.seat.use.lean ?? -0.05, legs: around(sat.l), flat: back(sat.l) }, hold: !!use.held })) redraw();
    if (use.held) use.carry({ at, eye, facing, yaw, third: w.third });
  };
  // Does the slow work of starting ahead of time, a little in each idle moment.
  w.prepare = (enough) => solid.prepare(house.groups, enough);
  // Goes straight to a spot, for tests and pictures.
  w.go = (x, y, z, h = yaw, p = pitch) => { leaveSeat(); if (stale) settle(); Object.assign(at, { x, y, z: solid.floor(x, y, z) }); eye = at.z; yaw = facing = h; pitch = p; away = FOLLOW; speed.fill(0); indoors = +inside(); w.fresh = false; redraw(); };
  w.doors = opened; w.keys = keys; w.step = step; Object.defineProperty(w, 'heading', { get: () => yaw });
  return w;
}
