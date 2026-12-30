// The person seen in third person view: a man of average height (5 ft 9 in) who stands, walks, runs and climbs stairs.
// person.bin and person.webp come from .github/skills/home-3d-model/scripts/person.cjs, and are unpacked the first time he is needed.
import * as THREE from 'three';
import { toWorld } from './builder.js';
import data from './person.bin';
import picture from './person.webp';

const rad = Math.PI / 180, STEPS = 128, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (dt, rate) => 1 - Math.exp(-dt * rate), mix = (a, b, k) => a + (b - a) * k, smooth = (k) => k * k * (3 - 2 * k);
// How the left leg's joints bend over one full cycle, from the heel touching the ground (0) until it touches again (100), in degrees.
// The foot is on the ground for the first 60 percent when walking and 38 percent when running. Close to published human gait measurements.
const GAIT = {
  walk: { hip: [0, 29, 10, 24, 20, 14, 30, 4, 40, -5, 50, -10, 60, -2, 70, 15, 80, 27, 90, 32], knee: [0, 4, 12, 16, 25, 10, 40, 5, 50, 13, 60, 36, 72, 61, 84, 34, 95, 4], ankle: [0, 1, 7, -5, 25, 5, 45, 10, 55, -2, 62, -17, 74, -4, 87, 2], stance: 0.6 },
  run: { hip: [0, 36, 15, 22, 28, -2, 38, -15, 50, -6, 65, 26, 80, 46, 90, 44], knee: [0, 18, 15, 40, 28, 24, 38, 18, 54, 74, 67, 94, 82, 60, 93, 22], ankle: [0, 4, 17, 20, 28, 4, 38, -20, 50, -12, 70, 0], stance: 0.38 },
};
// A smooth closed curve through [percent, degrees] pairs, as a table of radians.
function table(pairs) {
  const n = pairs.length / 2, x = (i) => pairs[((i + n) % n) * 2] + Math.floor(i / n) * 100, y = (i) => pairs[((i + n) % n) * 2 + 1], slope = (i) => (y(i + 1) - y(i - 1)) / (x(i + 1) - x(i - 1));
  return Float32Array.from({ length: STEPS }, (_, s) => {
    const p = (s / STEPS) * 100; let i = n - 1; while (x(i) > p) i--; const w = x(i + 1) - x(i), t = (p - x(i)) / w, a = t * t * t, b = t * t;
    return ((2 * a - 3 * b + 1) * y(i) + (a - 2 * b + t) * w * slope(i) + (3 * b - 2 * a) * y(i + 1) + (a - b) * w * slope(i + 1)) * rad;
  });
}
const curves = Object.fromEntries(Object.entries(GAIT).map(([k, g]) => [k, { hip: table(g.hip), knee: table(g.knee), ankle: table(g.ankle), stance: g.stance }]));
const read = (t, p) => { const s = (((p % 1) + 1) % 1) * STEPS, i = Math.floor(s) % STEPS; return mix(t[i], t[(i + 1) % STEPS], s - Math.floor(s)); };
const turn = (y, z, a) => [y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)]; // tips something forward and up by an angle: [up, forward]

async function unpack() {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), raw = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let at = 4 + new DataView(raw.buffer).getUint32(0, true); const head = JSON.parse(new TextDecoder().decode(raw.subarray(4, at))), n = head.corners, all = head.solid + head.clear;
  const wide = (count, put) => { let v = 0; for (let i = 0; i < count; i++) { v = (v + raw[at + i] + (raw[at + count + i] << 8)) & 65535; put(i, v); } at += count * 2; }, thin = (put) => { let v = 0; for (let i = 0; i < n; i++) { v = (v + raw[at + i]) & 255; put(i, v); } at += n; };
  const p = new Float32Array(n * 3), u = new Uint16Array(n * 2), m = new Int8Array(n * 3), b = new Uint8Array(n * 4), w = new Uint8Array(n * 4), index = new Uint16Array(all);
  for (let k = 0; k < 3; k++) wide(n, (i, v) => { p[i * 3 + k] = mix(head.box[k * 2], head.box[k * 2 + 1], v / 65535); });
  for (let k = 0; k < 2; k++) wide(n, (i, v) => { u[i * 2 + k] = v; });
  for (let k = 0; k < 3; k++) thin((i, v) => { m[i * 3 + k] = v; }); for (let k = 0; k < 4; k++) thin((i, v) => { b[i * 4 + k] = v; }); for (let k = 0; k < 4; k++) thin((i, v) => { w[i * 4 + k] = v; });
  wide(all, (i, v) => { index[i] = v; });
  const g = new THREE.BufferGeometry(); for (const [name, a, size, unit] of [['position', p, 3], ['uv', u, 2, true], ['normal', m, 3, true], ['skinIndex', b, 4], ['skinWeight', w, 4, true]]) g.setAttribute(name, new THREE.BufferAttribute(a, size, unit));
  g.setIndex(new THREE.BufferAttribute(index, 1)); g.addGroup(0, head.solid, 0); g.addGroup(head.solid, head.clear, 1);
  const image = new Image(); image.src = picture; await image.decode(); const map = new THREE.Texture(image); map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.needsUpdate = true;
  return { head, geometry: g, map };
}

// `ground(x, y, z)` gives the floor height under a point.
export function createPerson(scene, redraw, ground, lit = (m) => m) {
  const group = new THREE.Group(), bones = {}, rest = {}; let loading = null, body = null; group.visible = false; group.name = 'person'; scene.add(group);
  const shade = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 64, height: 64 })), pen = shade.image.getContext('2d'), fade = pen.createRadialGradient(32, 32, 2, 32, 32, 32); fade.addColorStop(0, 'rgba(20,16,12,0.5)'); fade.addColorStop(0.5, 'rgba(20,16,12,0.22)'); fade.addColorStop(1, 'rgba(20,16,12,0)'); pen.fillStyle = fade; pen.fillRect(0, 0, 64, 64);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); group.add(shadow);
  const look = { phase: 0, moving: 0, running: 0, feet: [0, 0], up: 0, hold: 0 }; let still = '';

  function load() {
    return loading ??= unpack().then(({ head, geometry, map }) => {
      const list = head.bones.map(([name, up, ...at]) => { const b = new THREE.Bone(); b.name = name; bones[name] = b; rest[name] = at; const from = up < 0 ? [0, 0, 0] : head.bones[up].slice(2); b.position.set(...at.map((v, i) => v - from[i])); if (up >= 0) bones[head.bones[up][0]].add(b); return b; });
      const look = { map, roughness: 0.85, metalness: 0, envMapIntensity: 0.3 };
      body = new THREE.SkinnedMesh(geometry, [new THREE.MeshStandardMaterial(look), new THREE.MeshStandardMaterial({ ...look, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide })].map((m) => lit(m))); body.frustumCulled = false; body.add(list[0]); body.bind(new THREE.Skeleton(list)); group.add(body);
      leg = measure(head); for (const k of ['walk', 'run']) curves[k].stride = stride(curves[k]); still = ''; redraw();
    });
  }

  // The left leg seen from the side, as [up, forward] distances between the joints, and where the sole is below the ankle.
  let leg = null;
  function measure(head) {
    const h = rest.thighL, k = rest.shinL, a = rest.footL, t = rest.toeL, thigh = [k[1] - h[1], k[2] - h[2]], shin = [a[1] - k[1], a[2] - k[2]];
    return { hip: h[1], out: h[0], thigh, shin, long: Math.hypot(...thigh), low: Math.hypot(...shin), tilt: [Math.atan2(thigh[1], -thigh[0]), Math.atan2(shin[1], -shin[0])], heel: [-a[1], head.heel - a[2]], ball: [-a[1], t[2] - a[2]] };
  }
  const ankle = (hip, knee) => { const [a, b] = turn(...leg.thigh, hip), [c, d] = turn(...leg.shin, hip - knee); return [a + c, b + d]; }; // from the hip
  const sole = (pitch) => { const a = turn(...leg.heel, pitch), b = turn(...leg.ball, pitch); return a[0] < b[0] ? a : b; }; // the lowest part of the foot, from the ankle
  // How far the body moves in one full cycle, from the feet pushing back along the ground.
  function stride(g) {
    let far = 0; const spot = (i) => { const p = i / 400, h = read(g.hip, p), k = read(g.knee, p), pitch = h - k + read(g.ankle, p), a = ankle(h, k)[1]; return [a + turn(...leg.heel, pitch)[1], a + turn(...leg.ball, pitch)[1], turn(...leg.heel, pitch)[0] < turn(...leg.ball, pitch)[0] ? 0 : 1]; };
    const n = Math.round(g.stance * 400); for (let i = 1; i <= n; i++) { const a = spot(i - 1), b = spot(i); far += a[b[2]] - b[b[2]]; } return far / g.stance;
  }

  const euler = new THREE.Euler(), q = new THREE.Quaternion(), back = new THREE.Quaternion(), v = new THREE.Vector3(), q0 = new THREE.Vector3(), set = (name, x = 0, y = 0, z = 0) => bones[name].quaternion.setFromEuler(euler.set(x, y, z));
  function pose(dt, { x, y, z, floor, facing, sit }) {
    const down = sit?.k ?? 0, flat = sit?.flat ?? 0, { phase, moving: m, running: r } = look, w = curves.walk, g = curves.run, two = 2 * Math.PI, wave = Math.cos(two * phase), f = [Math.sin(facing), -Math.cos(facing)];
    // Hips: turn with the leading leg, dip toward the lifted leg, and sway over the standing one.
    const yaw = -wave * m * mix(5, 8, r) * rad, side = Math.sin(two * phase), roll = side * m * mix(2.5, 3, r) * rad, sway = side * m * mix(0.05, 0.02, r), lean = m * mix(1.5, 9, r) * rad;
    back.copy(set('hips', lean * 0.3 + (sit ? mix(sit.lean, -1.5, flat) * down : 0), yaw, roll)).invert(); const legs = [];
    for (const i of [0, 1]) {
      const p = phase + i * 0.5, joint = (key) => m * mix(read(w[key], p), read(g[key], p), r), hip = joint('hip'), knee = joint('knee') + (1 - m) * 0.03, pitch = hip - knee + joint('ankle') + (1 - m) * 0.03, a = ankle(hip, knee), part = ((p % 1) + 1) % 1, end = mix(w.stance, g.stance, r), down = mix(1, 1 - smooth(clamp((part - end + 0.06) / 0.12)) + smooth(clamp((part - 0.94) / 0.06)), m);
      v.set(...rest[i ? 'thighR' : 'thighL']).sub(q0.set(...rest.hips)).applyQuaternion(bones.hips.quaternion); legs.push({ i, hip, knee, pitch, a, down, from: [v.y, v.z], x: v.x, base: sole(pitch)[0] });
    }
    // Body height: a walker always has a foot on the ground, and a runner leaves it briefly between steps.
    const level = (l) => -(l.from[0] + l.a[0] + l.base), planted = Math.max(...legs.map(level)), air = clamp((((phase * 2) % 1) - 0.74) / 0.28), hop = 0.13 * Math.sin(Math.PI * air) ** 2; let up = planted + hop * r * m;
    // The ground under each foot, which matters on stairs.
    for (const l of legs) {
      const fz = l.from[1] + l.a[1], fx = l.x, spot = (e) => ground(x + f[0] * (fz + e) + f[1] * fx, y + f[1] * (fz + e) - f[0] * fx, floor + 0.55), here = Math.max(spot(leg.ball[1]), l.down < 0.5 ? spot(leg.ball[1] + 0.5) : -99, spot(-0.1)), want = clamp(here - z, -1.3, 1.3);
      look.feet[l.i] += (want - look.feet[l.i]) * ease(dt, 22); l.ground = look.feet[l.i]; const high = up + l.from[0] + l.a[0] + l.base; l.high = Math.max(l.ground, mix(high + Math.max(0, l.ground), l.ground, l.down * clamp(1.4 - Math.max(0, high) * 4))) - l.base;
    }
    const reach = (leg.long + leg.low) * 0.998; let drop = 0;
    for (const l of legs) { const most = l.high + Math.sqrt(Math.max(0, reach * reach - l.a[1] * l.a[1])); drop = Math.max(drop, (up + l.from[0] - most) * l.down); } up -= drop; up = look.up = look.moving && dt && look.up ? look.up + (up - look.up) * ease(dt, 20) : up;
    // Sitting: the hips on the seat, and the feet in front of it.
    if (sit) { const [far, high] = sit.feet, tip = high > 1 ? 1 : 0; up = mix(up, sit.height + mix(0.36, 0.29, flat) - legs[0].from[0], down); for (const l of legs) { l.high = mix(l.high, high - sole(tip)[0], down); l.a[1] = mix(l.a[1], far - l.from[1], down); l.pitch = mix(l.pitch, tip, down); }
      // Lying down: the legs out along the bed, one knee a little higher.
      for (const l of legs) { l.high = mix(l.high, sit.height - leg.heel[1], sit.legs); l.a[1] = mix(l.a[1], (leg.long + leg.low) * (l.i ? 0.985 : 0.94), sit.legs); l.pitch = mix(l.pitch, 1.25, sit.legs); } }
    bones.hips.position.set(sway, up, 0);
    for (const l of legs) {
      const s = l.i ? 'R' : 'L', dy = l.high - up - l.from[0], dz = l.a[1], d = Math.min(reach, Math.hypot(dy, dz)), A = leg.long, B = leg.low, along = Math.atan2(dz, -dy), open = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), fold = Math.PI - Math.acos(clamp((A * A + B * B - d * d) / (2 * A * B), -1, 1));
      const hip = along + open - leg.tilt[0], shin = along + open - fold - leg.tilt[1], pitch = l.pitch; q.setFromEuler(euler.set(-hip, 0, -sway / 2.8));
      bones[`thigh${s}`].quaternion.copy(back).multiply(q); set(`shin${s}`, hip - shin); set(`foot${s}`, shin - pitch); set(`toe${s}`, -clamp(-pitch, 0, 0.75) * l.down);
    }
    // Upper body: leans, rests the hands on the lap or on the table in front, turns against the hips, and swings the arms opposite the legs while the head stays level.
    const twist = -yaw * 1.7; set('spine', lean * 0.35, twist * 0.5, -roll * 0.6); set('chest', lean * 0.35 + 0.12 * flat, twist * 0.5, -roll * 0.4); set('neck', -lean * 0.4 + 0.3 * flat, -(yaw + twist) * 0.5); set('head', -lean * 0.35 + 0.1 * flat, -(yaw + twist) * 0.5);
    for (const [i, s] of [[0, 'L'], [1, 'R']]) {
      const o = i ? -1 : 1, swing = -Math.cos(two * (phase + i * 0.5) - 0.25) * m, arm = swing * mix(19, 36, r) * rad + m * mix(-2, -8, r) * rad, elbow = m * mix(14 + 11 * swing, 82 + 18 * swing, r) * rad;
      set(`shoulder${s}`, 0, 0, 0); const hold = i ? look.hold : 0; set(`upper${s}`, mix(mix(-arm, mix(-0.42, 0.05, flat), down), -0.3, hold), o * (r * m * -0.25 - mix(0.45, 0.95, flat) * down * (1 - hold)), o * mix(0, 0.12, r * m)); set(`fore${s}`, mix(mix(-elbow, mix(sit?.lean > -0.1 && !sit.legs ? -0.85 : -0.55, -0.98, flat), down), -1.3, hold), 0, 0); set(`hand${s}`, 0, 0, 0);
    }
    group.position.copy(toWorld(x, y, z)); group.rotation.y = Math.PI - facing; shadow.position.y = floor - z + 0.05;
  }

  return {
    get visible() { return group.visible; }, set visible(on) { group.visible = on; if (on) load(); },
    ready: load, look,
    // Puts `to` in the palm of the right hand.
    hand(to) { if (!body) return false; bones.handR.updateWorldMatrix(true, false); to.set(0.07, -0.27, 0.05).applyMatrix4(bones.handR.matrixWorld); return true; },
    // Moves him on by `dt` seconds. Returns true when he looks different than before.
    step(dt, at) {
      if (!body) { load(); return false; }
      const k = (n, to, rate) => { const d = to - look[n]; look[n] = Math.abs(d) < 0.002 ? to : look[n] + d * ease(dt, rate); }; k('moving', clamp(at.speed / 4.2) ** 0.7, at.speed > 0.2 ? 9 : 7); k('running', clamp((at.speed - 6) / 4), 7); k('hold', at.hold ? 1 : 0, 9);
      if (look.moving) look.phase = (look.phase + (Math.max(at.speed, look.moving * 1.2) * dt) / (mix(curves.walk.stride * Math.max(0.3, look.moving), curves.run.stride, look.running) * clamp(at.speed / mix(5.2, 12, look.running), 1, 1.25))) % 1; else look.phase = 0;
      const now = [at.x, at.y, at.z, at.facing, look.moving, look.feet[0], look.feet[1], at.sit?.k ?? 0, at.sit?.legs ?? 0, at.sit?.flat ?? 0, look.hold].map((n) => n.toFixed(4)).join(); if (now === still && !look.moving) return false; still = now; pose(dt, at); return true;
    },
  };
}
