import * as THREE from 'three';
import { CX, CY, lathed } from './builder.js';
import { CEIL } from './plan.js';

// The lighting test: the sun, the sky and every reflection of them are off, and only the lamps the house really has give light.
// Each lamp's light and shadows are worked out in the materials' own shaders, so any number of them can be on. The strengths are real
// ones in lumens, but the picture is a study and not a lighting calculation.

// The rooms that can be lit, as [id, name, rectangles in plan feet]. A lamp belongs to the first room it stands in.
export const LIT_ROOMS = [
  ['litDining', 'Dining', [[15.2, -6, 30.9, 5.4]]], ['litFamily', 'Family room', [[0.9, 0.9, 17.4, 21.9]]], ['litKitchen', 'Kitchen', [[17.4, 0.9, 38.75, 19.3], [29.7, 19.3, 38.75, 21.9]]],
  ['litPrep', 'Pantry', [[38.75, 0.9, 55.1, 8.95]]], ['litMud', 'Mud room', [[38.75, 8.95, 46.3, 21.9]]], ['litStudy', 'Kids study', [[19.99, 19.7, 32, 28.86]]],
  ['litBath', 'Guest bath', [[19.99, 29.2, 32, 34.5]]], ['litCloset', 'Guest closet', [[19.99, 34.5, 32, 38.7]]], ['litGuest', 'Guest room', [[19.99, 38.7, 32, 51.2]]],
  ['litLibrary', 'Library', [[0.9, 38.05, 13.3, 51.2]]], ['litPowder', 'Powder room', [[0.9, 31.6, 7.1, 37.7]]], ['litCoats', 'Coat closet', [[7.4, 31.6, 13.5, 33.95]]],
  ['litStairs', 'Stairs', [[0.9, 21.9, 11.8, 31.3]]], ['litHall', 'Front hall', [[7.4, 34.3, 19.6, 38.05], [11.8, 19.3, 19.6, 34.3], [13.3, 38.05, 19.6, 51.2]]],
];
const roomAt = (x, y) => LIT_ROOMS.find(([, , list]) => list.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d))?.[0];
// The first floor's lamps, and the one over the stair landing, which is higher.
export const firstFloor = (lights) => lights.filter(({ at: [x, y, z] }) => z > 0 && z < (roomAt(x, y) === 'litStairs' ? 14 : CEIL)).map((l) => ({ ...l, room: roomAt(l.at[0], l.at[1]) }));
export const LIT_KINDS = { litWall: 'Wall lights', litLamp: 'Table lamps', litHang: 'Hanging lights', litUnder: 'Under cabinets', litCan: 'Canned lights' };

// What each kind of lamp gives: lumens, how far it shines without a shadow so that its own shade doesn't block it, how far around it the shade glows,
// and `soft`, which spreads the light of a large shade. Bars give lumens per foot.
const LAMPS = {
  sconce: { kind: 'litWall', lm: 450, near: 0.45, glow: 0.8, soft: 0.5 }, vanity: { kind: 'litWall', lm: 350, near: 0.45, glow: 0.6, soft: 0.5 },
  table: { kind: 'litLamp', lm: 550, near: 0.5, glow: 0.9, soft: 0.5 }, desk: { kind: 'litLamp', lm: 400, near: 0.4, glow: 0.7, soft: 0.5 },
  chandelier: { kind: 'litHang', lm: 2100, near: 1.4, glow: 2.6, soft: 1.5 }, drum: { kind: 'litHang', lm: 1500, near: 1, glow: 1.4, soft: 1.2 },
  pendant: { kind: 'litHang', lm: 650, near: 0.1, glow: 0.35, soft: 0.05 }, // its dome casts a real shadow, so it only shines down
  under: { kind: 'litUnder', bar: true, lm: 220, near: 0.06, glow: 0.2, soft: 0.02 }, hood: { kind: 'litUnder', bar: true, lm: 200, near: 0.06, glow: 0.2, soft: 0.02 },
  can: { kind: 'litCan', lm: 750, near: 0.08, glow: 0.35, soft: 0.02 },
};

// 4" recessed lights, 2700 K, only where the wall lights don't reach.
export const CANS = [
  [5.5, 6.5], [12.5, 6.5], [5.5, 17], [12.5, 17], // family room
  [27.2, 7.2], [34.6, 7.2], [27.2, 16.2], [34.6, 16.2], [34.875, 2.1], [47.5, 2.1], // kitchen, and over the sinks in the kitchen and the prep kitchen
  [43.2, 5], [51, 5], [41.6, 11.6], [41.6, 18.6], [21.5, 32.1], [26, 24.4], // pantry, mud room, guest shower, kids study
  [26, 36.9], [10.46, 33.1], [5, 45], [9.6, 45], [25.6, 42.4], [25.6, 48.6], // closets, library, guest room
  [16.6, 34], [16.6, 41.2], [14.6, 26.3], // hall
];
export function cannedLights(B) {
  const ring = (m, x, y, z, pts) => B.place('cans', m, lathed(pts, 28), x, y, z);
  for (const [x, y] of CANS) {
    const z = CEIL - 0.02; ring('ceiling', x, y, z - 0.014, [[0.167, 0.012], [0.169, 0], [0.205, 0], [0.21, 0.012]]);
    ring('cap', x, y, z - 0.008, [[0.115, 0.004], [0.115, 0], [0.168, 0], [0.168, 0.004]]); ring('lamp', x, y, z - 0.01, [[0.001, 0.004], [0.001, 0], [0.115, 0], [0.115, 0.004]]); ring('lamp', x, y, z + 0.03, [[0.21, 0], [0.001, 0.004]]); // the last one shows it from above, in the floor plan
    B.light('can', [x, y, CEIL - 0.04]);
  }
}

const NIGHT = new THREE.Color('#0b0d10'), ACROSS = 4096, CONE = 512, FACE = 256, FAR = 40, RANGE = 24, MOST = 96;
const WARM = new THREE.Vector3(1 / 1.4, 0.92 / 1.6, 0.8 / 1.93).multiplyScalar(0.21); // 2700 K as the eye sees it at night, undoing the tint that paints have for the sun. The last number is the exposure.
// Which way the shadow cameras look: right, up and forward. The first faces down.
const DOWN = [[1, 0, 0], [0, 0, -1], [0, -1, 0]], FACES = [[[0, 0, 1], [0, 1, 0], [1, 0, 0]], [[0, 0, -1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], DOWN, [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, -1]]];

const HEAD = /* glsl */`
uniform highp sampler2D uLamps; uniform highp sampler2D uBounce; uniform highp sampler2DShadow uShadows;
uniform int uCount; uniform vec2 uAtlas; uniform vec3 uWarm; uniform vec4 uPlan; uniform float uGlows; uniform float uFlat; uniform float uMirror;
float lampSeen(vec2 cell, float size, vec2 at, float along, float near) {
  if (along < near) return 1.0;
  vec2 p = cell + clamp(at * 0.5 + 0.5, 2.0 / size, 1.0 - 2.0 / size) * size; float z = ${FAR}.0 * (along - near) / (along * (${FAR}.0 - near)), s = 0.0;
  s += textureLod(uShadows, vec3((p + vec2(-0.8, -0.3)) * uAtlas, z), 0.0); s += textureLod(uShadows, vec3((p + vec2(0.3, -0.8)) * uAtlas, z), 0.0);
  s += textureLod(uShadows, vec3((p + vec2(0.8, 0.3)) * uAtlas, z), 0.0); s += textureLod(uShadows, vec3((p + vec2(-0.3, 0.8)) * uAtlas, z), 0.0); return s * 0.25;
}
`;
const BODY = /* glsl */`
{
  vec3 kept = reflectedLight.indirectSpecular; reflectedLight = ReflectedLight(vec3(0.0), vec3(0.0), vec3(0.0), vec3(0.0));
  vec3 at = (-vViewPosition - viewMatrix[3].xyz) * mat3(viewMatrix), n = normalize(normal * mat3(viewMatrix)); float glows = 0.0;
  for (int i = 0; i < uCount; i++) {
    vec4 a = texelFetch(uLamps, ivec2(0, i), 0), b = texelFetch(uLamps, ivec2(1, i), 0); vec3 q = at - a.xyz; float far2 = dot(q, q); if (far2 > b.y * b.y) continue;
    vec4 c = texelFetch(uLamps, ivec2(2, i), 0), d = texelFetch(uLamps, ivec2(3, i), 0); vec3 bar = c.xyz;
    if (uGlows > 0.0 && far2 < 16.0) glows = max(glows, 1.0 - smoothstep(b.z * 0.85, b.z, distance(q, bar * clamp(dot(q, bar) / max(dot(bar, bar), 1e-6), -1.0, 1.0))));
    int points = a.w > 1.5 ? 3 : 1; if (points == 1 && dot(n, q) >= 0.0) continue; if (a.w != 1.0 && q.y >= 0.0) continue;
    vec3 s = q + n * (0.03 + 0.013 * sqrt(far2)); float seen;
    if (a.w == 1.0) {
      vec3 g = abs(s); float face, along; vec2 uv;
      if (g.x >= g.y && g.x >= g.z) { along = g.x; face = s.x > 0.0 ? 0.0 : 1.0; uv = vec2(sign(s.x) * s.z, s.y); }
      else if (g.y >= g.z) { along = g.y; face = s.y > 0.0 ? 2.0 : 3.0; uv = vec2(s.x, sign(s.y) * s.z); }
      else { along = g.z; face = s.z > 0.0 ? 4.0 : 5.0; uv = vec2(-sign(s.z) * s.x, s.y); }
      seen = lampSeen(d.xy + vec2(face * d.z, 0.0), d.z, uv / (along * d.w), along, c.w);
    } else { float along = max(-s.y, 1e-3); vec2 uv = vec2(s.x, -s.z) / (along * d.w); seen = lampSeen(d.xy, d.z, uv, along, c.w) * (1.0 - smoothstep(0.88, 0.99, max(abs(uv.x), abs(uv.y)))); }
    if (seen < 0.004) continue;
    for (int k = 0; k < points; k++) {
      vec3 l = (points == 3 ? bar * (float(k) - 1.0) * 0.67 : vec3(0.0)) - q; float d2 = dot(l, l); l /= sqrt(d2); if (dot(n, l) <= 0.0) continue;
      float power = a.w == 1.0 ? 0.6 + 1.2 * l.y * l.y : a.w > 1.5 ? max(l.y, 0.0) : l.y * l.y * l.y * smoothstep(0.55, 0.7, l.y);
      IncidentLight lamp; lamp.color = uWarm * (b.x * power * seen / (d2 + b.w)); lamp.direction = normalize(mat3(viewMatrix) * l); lamp.visible = true;
      RE_Direct(lamp, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
    }
  }
  float stairs = step(-27.2, at.x) * step(at.x, -16.2) * step(-4.2, at.z) * step(at.z, 5.4), up = at.y;
  float level = max(step(-0.4, up) * step(up, 9.15), stairs * (up > 0.0 ? 1.0 - smoothstep(9.0, 17.0, up) : 1.0 - smoothstep(0.0, 8.0, -up)));
  vec3 around = uWarm * (level * texture2D(uBounce, (at.xz + n.xz * 0.55 - uPlan.xy) / uPlan.zw).r * (1.0 - 0.12 * abs(n.y)));
  reflectedLight.indirectDiffuse = around * BRDF_Lambert(material.diffuseContribution); reflectedLight.indirectSpecular = mix(around * RECIPROCAL_PI * material.specularColorBlended, kept, uMirror);
  totalEmissiveRadiance = totalEmissiveRadiance * uGlows * glows + diffuseColor.rgb * uFlat;
}
`;

export function createLighting(materials) {
  const texture = (w, h, format, type, filter) => Object.assign(new THREE.DataTexture(type === THREE.FloatType ? new Float32Array(w * h * 4) : new Uint16Array(w * h), w, h, format, type), { magFilter: filter, minFilter: filter });
  const lamps = texture(4, MOST, THREE.RGBAFormat, THREE.FloatType, THREE.NearestFilter), room = new Bounce();
  const bounce = texture(room.w, room.h, THREE.RedFormat, THREE.HalfFloatType, THREE.LinearFilter), shared = { uLamps: { value: lamps }, uBounce: { value: bounce }, uShadows: { value: null }, uCount: { value: 0 }, uAtlas: { value: new THREE.Vector2(1, 1) }, uWarm: { value: WARM }, uPlan: { value: new THREE.Vector4(room.x - CX, room.y - CY, room.w * room.step, room.h * room.step) } };
  const u = { on: false, count: 0 }, hooked = new Set(), sky = materials.mirror.envMap, mirror = { value: 0 }, off = { value: 0 };

  // Adds the lamps to a material's shader. While the test is off, the shader is the one it always had.
  u.add = (m, name = '') => {
    const own = Object.hasOwn(m, 'onBeforeCompile') ? m.onBeforeCompile : null, key = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : own?.toString() ?? '';
    const mine = { ...shared, uGlows: { value: name === 'lamp' || name === 'shade' ? 1 : 0 }, uFlat: { value: name === 'cap' ? 0.7 : 0 }, uMirror: name === 'mirror' ? mirror : off };
    m.onBeforeCompile = (s, r) => {
      own?.call(m, s, r); Object.assign(s.uniforms, mine); if (!u.on) return; // the uniforms are always there, because one list of them serves both shaders
      s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>\n${HEAD}`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${BODY}`);
    };
    m.customProgramCacheKey = () => key + (u.on ? '|lamps' : ''); hooked.add(m); return m;
  };
  for (const [name, m] of Object.entries(materials)) if (m.isMeshStandardMaterial) u.add(m, name);
  for (const { mat } of Object.values(materials.blend)) if (!hooked.has(mat)) u.add(mat);

  const stage = new THREE.Scene(), eye = new THREE.PerspectiveCamera(), sphere = new THREE.Sphere(); stage.matrixWorldAutoUpdate = false; stage.overrideMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); eye.matrixAutoUpdate = false;
  let all = [], key = '', atlas = null, known = new Map(), solved = '', house = null, furnished = true;

  // Everything that can cast a shadow on the first floor.
  function* casters() {
    const { f1, furn, f2, lids } = house.groups, solid = (m) => m.isMesh && !m.material.transparent && !/: (lamp|shade|crystal|glow|fireGlow|flame)$/.test(m.name);
    for (const g of furnished ? [f1, furn] : [f1]) for (const m of g.children) if (solid(m)) yield m;
    for (const g of [f2, lids]) for (const m of g.children) if (solid(m) && /^(floors|stairs|ceilings|walls 2):/.test(m.name)) yield m;
  }
  const reach = (m) => { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); return sphere.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld); };

  // Each lamp keeps its place in one large shadow picture: a square for those that shine down, six for those that shine all around.
  function place(list) {
    const cones = list.filter((l) => l.type !== 1), round = list.filter((l) => l.type === 1), per = ACROSS / CONE, row = Math.ceil(cones.length / per) * CONE, high = Math.max(CONE, row + Math.ceil(round.length / 2) * FACE);
    cones.forEach((l, i) => { l.cell = [(i % per) * CONE, Math.floor(i / per) * CONE, CONE, l.type === 2 ? 3.7 : 1.5]; }); round.forEach((l, i) => { l.cell = [(i % 2) * 6 * FACE, row + (i >> 1) * FACE, FACE, 1.03]; });
    if (atlas?.height !== high) {
      atlas?.dispose(); atlas = new THREE.WebGLRenderTarget(ACROSS, high, { format: THREE.RedFormat, depthTexture: Object.assign(new THREE.DepthTexture(ACROSS, high), { compareFunction: THREE.LessEqualCompare, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }) });
      atlas.scissorTest = true; shared.uShadows.value = atlas.depthTexture; shared.uAtlas.value.set(1 / ACROSS, 1 / high);
    }
  }

  // Sets what is lit, from the panel's choices. Returns whether the test was turned on or off.
  u.show = (on, choices, home, furniture, open) => {
    const turned = on !== u.on; u.on = on; if (turned) { for (const m of hooked) m.needsUpdate = true; for (const k of ['glow', 'fireGlow', 'flame']) materials[k].visible = !on; } if (!on) { u.count = 0; return turned; }
    house = home; furnished = furniture;
    const found = firstFloor(house.lights).slice(0, MOST), now = JSON.stringify(found);
    if (now !== key) {
      key = now; known = new Map(); all = found.map(({ name, at: [x, y, z], half = [0, 0], lm, room }) => {
        const t = LAMPS[name], long = 2 * Math.hypot(...half), type = t.bar ? 2 : name === 'can' ? 0 : 1, total = (lm ?? t.lm) * (t.bar ? long : 1);
        return { ...t, type, total, x, y, room, at: new THREE.Vector3(x - CX, z, y - CY), half, power: total * [0.637, 1 / 12.57, 1 / (3 * Math.PI)][type], stale: true };
      }); place(all);
    }
    const lit = all.filter((l) => choices[l.kind] && choices[l.room] && (furnished || l.type === 0)), data = lamps.image.data; for (const l of all) l.on = lit.includes(l);
    lit.forEach((l, i) => data.set([...l.at, l.type, l.power, RANGE, l.glow, l.soft, l.half[0], 0, l.half[1], l.near, ...l.cell], i * 16)); lamps.needsUpdate = true; u.count = shared.uCount.value = lit.length;
    const { ext1, int1 } = house.plan, sum = JSON.stringify([ext1, int1, open, lit.map((l) => [l.x, l.y, l.total])]); if (sum !== solved) { solved = sum; room.solve(house.plan, open, lit, bounce.image.data); bounce.needsUpdate = true; }
    return turned;
  };

  // Brings the shadows up to date just before the picture is drawn. Only lamps that are on and near something that moved are drawn again.
  u.draw = (renderer) => {
    if (!u.on || u.busy) return; mirror.value = materials.mirror.envMap === sky ? 0 : 1;
    const list = [...casters()], next = new Map(), stir = (s) => { for (const l of all) if (!l.stale && l.at.distanceTo(s.center) < s.radius + 16) l.stale = true; };
    for (const m of list) { const e = m.matrixWorld.elements, sign = `${m.geometry.id}|${m.userData.moved ?? 0}|${e[0]}|${e[8]}|${e[12]}|${e[13]}|${e[14]}`, was = known.get(m.id); const s = was?.sign === sign ? was : { sign, center: reach(m).center.clone(), radius: sphere.radius }; next.set(m.id, s); if (was !== s) { stir(s); if (was) stir(was); } }
    for (const [id, s] of known) if (!next.has(id)) stir(s); known = next;
    const stale = all.filter((l) => l.on && l.stale); if (!stale.length) return;
    const target = renderer.getRenderTarget(), side = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel(), clear = renderer.autoClear; renderer.autoClear = true; u.busy = true;
    for (const l of stale) {
      const [x, y, size, tan] = l.cell; stage.children = list.filter((m) => { const s = next.get(m.id); return l.at.distanceTo(s.center) < s.radius + RANGE; }); l.stale = false;
      eye.fov = 2 * Math.atan(tan) * THREE.MathUtils.RAD2DEG; eye.near = l.near; eye.far = FAR; eye.updateProjectionMatrix();
      (l.type === 1 ? FACES : [DOWN]).forEach(([r, up, f], i) => {
        eye.matrix.makeBasis(new THREE.Vector3(...r), new THREE.Vector3(...up), new THREE.Vector3(...f).negate()).setPosition(l.at); eye.matrixWorldNeedsUpdate = true;
        atlas.viewport.set(x + i * size, y, size, size); atlas.scissor.copy(atlas.viewport); renderer.setRenderTarget(atlas); renderer.render(stage, eye);
      });
    }
    stage.children = []; u.busy = false; renderer.autoClear = clear; renderer.setRenderTarget(target, side, mip);
  };
  u.night = NIGHT; return u;
}

// The light that comes back from walls, floors and ceilings, in foot-candles over the plan. It spreads from each lamp through the rooms, and only openings let it by.
class Bounce {
  constructor() { Object.assign(this, { x: -0.5, y: -6.5, step: 0.25, w: 212, h: 236 }); this.e = new Float32Array(this.w * this.h); }
  cell(x, y) { return Math.floor((y - this.y) / this.step) * this.w + Math.floor((x - this.x) / this.step); }
  solve({ ext1, int1 }, open, lit, out) {
    const { w, h, step } = this, air = new Uint8Array(w * h).fill(1), e = this.e, src = new Float32Array(w * h), near = [1, -1, w, -w];
    const fill = (x1, x2, y1, y2, v) => { for (let j = 0; j < h; j++) { const y = this.y + (j + 0.5) * step; if (y > y1 && y < y2) for (let i = 0; i < w; i++) { const x = this.x + (i + 0.5) * step; if (x > x1 && x < x2) air[j * w + i] = v; } } };
    for (let i = 0; i < w; i++) air[i] = air[(h - 1) * w + i] = 0; for (let j = 0; j < h; j++) air[j * w] = air[j * w + w - 1] = 0;
    for (const { side, f, a, b } of ext1) { const [c, d] = side === 'N' || side === 'E' ? [f - 0.1, f + 0.58] : [f - 0.58, f + 0.1]; if (side === 'N' || side === 'S') fill(c, d, a, b, 0); else fill(a, b, c, d, 0); }
    const gaps = []; for (const [axis, c, d, a, b, ops = []] of int1) { if (axis === 'x') fill(a, b, c, d, 0); else fill(c, d, a, b, 0); for (const o of ops) if (o.kind === 'cased' || o.glass || (open && o.kind !== 'hatch')) gaps.push(axis === 'x' ? [o.a, o.b, c - 0.1, d + 0.1] : [c - 0.1, d + 0.1, o.a, o.b]); }
    for (const g of gaps) fill(...g, 1);
    for (const { x, y, total, room } of lit) {
      const spread = [this.cell(x, y)], far = new Map([[spread[0], 0]]); if (!air[spread[0]]) continue;
      for (const c of spread) { const d = far.get(c) + step; if (d < 3) for (const n of near) if (air[c + n] && !far.has(c + n)) { far.set(c + n, d); spread.push(c + n); } }
      const [a, b, c, d] = LIT_ROOMS.find(([id]) => id === room)[2][0], floor = (c - a) * (d - b), share = 1.3 / (2 + (2 * (c - a + d - b) * CEIL) / floor); // what comes back in the end, for each lumen, over all of the room's surfaces
      for (const n of spread) src[n] += (total * share) / (spread.length * step * step);
    }
    const cells = [], k = (6 / step) ** 2, sides = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) if (air[i]) { cells.push(i); for (const n of near) sides[i] += air[i + n]; } else e[i] = 0;
    for (let turn = 0; turn < 160; turn++) for (const i of cells) e[i] += 1.92 * ((src[i] + k * (air[i + 1] * e[i + 1] + air[i - 1] * e[i - 1] + air[i + w] * e[i + w] + air[i - w] * e[i - w])) / (1 + k * sides[i]) - e[i]);
    const shown = Float32Array.from(e); for (let i = w; i < w * (h - 1); i++) if (!air[i]) { let sum = 0, n = 0; for (const d of [...near, w + 1, w - 1, 1 - w, -1 - w]) if (air[i + d]) { sum += e[i + d]; n++; } if (n) shown[i] = sum / n; }
    for (let i = 0; i < out.length; i++) out[i] = THREE.DataUtils.toHalfFloat(Math.max(0, shown[i]));
  }
}
