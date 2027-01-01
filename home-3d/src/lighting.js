import * as THREE from 'three';
import { CX, CY, lathed, roundedBox, toWorld } from './builder.js';
import { CEIL, CEIL0, FLIGHT0, FLOOR0, FLOOR2, PANE, UNDER } from './plan.js';

// The lighting test: the sun, the sky and every reflection of them are off, and only the lamps the house really has give light.
// Each lamp's light and shadows are worked out in the materials' own shaders, so any number of them can be on. The strengths are real
// ones in lumens, but the picture is a study and not a lighting calculation.

// The rooms that can be lit, as [id, name, rectangles in plan feet, floor]. A lamp belongs to the first room of its floor that it stands in.
const ROOMS0 = [
  ['litRec', 'Rec room', [[0.9, 0.9, 32, 21.5], [12.5, 21.5, 32, 31.7], [7.5, 31.7, 32, 40.05], [15, -5.7, 31, 0.9]]], ['litBed5', 'Bedroom 5', [[32.4, 0.9, 45.5, 17.8], [45.5, 0.9, 55.1, 8.45], [32.4, 18.1, 45.5, 21.85]]], ['litBath5', 'Bath 5', [[0.9, 31.6, 7.1, 40.05]]],
  ['litStairs0', 'Stairs', [[0.9, 21.9, 11.6, 26.4], [0.9, 26.4, 7.2, 31.25]]], ['litNook', 'Stairs closet', [[7.6, 26.7, 12.1, 31.25]]], ['litStore', 'Storage room', [[0.9, 40.4, 32, 51.1]]],
];
const GARAGE = [[32.4, 22.4, 55.65, 46.7]], NOOK = [[46.2, 9, 55.65, 22.4], [39.2, 15, 55.65, 22.4]], MUD = [[38.75, 8.95, 46.3, 21.9], [38.75, 8.95, 55.1, 14.9]]; // the garage, whose floor is lower than the first floor's, the part behind the cars, and the mud room. The last two change with the long mud room
const garage = [...GARAGE, NOOK[0]], mudRoom = [MUD[0]];
export const fitRooms = ({ longMud }) => { garage[1] = NOOK[+longMud]; mudRoom[0] = MUD[+longMud]; };
const ROOMS1 = [
  ['litDining', 'Dining', [[15.2, -6, 30.9, 5.4]]], ['litFamily', 'Family room', [[0.9, 0.9, 17.4, 21.9]]], ['litKitchen', 'Kitchen', [[17.4, 0.9, 38.75, 19.3], [29.7, 19.3, 38.75, 21.9]]],
  ['litPrep', 'Pantry', [[38.75, 0.9, 55.1, 8.95]]], ['litMud', 'Mud room', mudRoom], ['litStudy', 'Kids study', [[19.99, 19.7, 32, 28.86]]],
  ['litBath', 'Guest bath', [[19.99, 29.2, 32, 34.5]]], ['litCloset', 'Guest closet', [[19.99, 34.5, 32, 38.7]]], ['litGuest', 'Guest room', [[19.99, 38.7, 32, 51.2]]],
  ['litLibrary', 'Library', [[0.9, 38.05, 13.3, 51.2]]], ['litPowder', 'Powder room', [[0.9, 31.6, 7.1, 37.7]]], ['litCoats', 'Coat closet', [[7.4, 31.6, 13.5, 33.95]]],
  ['litStairs', 'Stairs', [[0.9, 21.9, 11.8, 31.3]]], ['litHall', 'Front hall', [[7.4, 34.3, 19.6, 38.05], [11.8, 19.3, 19.6, 34.3], [13.3, 38.05, 19.6, 51.2]]],
  ['litGarage', 'Garage', garage], ['litOutside', 'Outside', []],
];
const ROOMS2 = [
  ['litMaster', 'Master bed', [[0.9, 0.9, 17, 21.6]]], ['litMasterBath', 'Master bath', [[17.3, 0.9, 27.9, 17.6]]], ['litWardrobe', 'Master closet', [[28, 0.9, 37.2, 14.4]]],
  ['litLoft', 'Loft', [[17, 17.8, 37.2, 32.3], [11.8, 21.8, 17, 31.3]]], ['litLaundry', 'Laundry', [[37.4, 25.2, 49.7, 32.3]]], ['litMech', 'Mechanical', [[50, 27.9, 55.2, 32.3]]],
  ['litBed2', 'Bedroom 2', [[37.4, 10, 49.7, 24.9], [50, 20.4, 55.2, 27.9], [33.5, 14.6, 37.4, 17.6]]], ['litBath2', 'Bath 2', [[50, 10, 55.2, 20.4]]], ['litBed3', 'Bedroom 3', [[19.4, 38, 32.1, 51.2], [13.4, 45.8, 19.2, 51.2]]], ['litBath3', 'Bath 3', [[22.4, 32.6, 32.4, 37.8]]],
  ['litBed4', 'Bedroom 4', [[0.9, 37, 13.2, 51.2], [13.4, 40.4, 19.2, 45.7]]], ['litBath4', 'Bath 4', [[0.9, 31.6, 10.5, 36.8]]],
];
export const LIT_ROOMS = [ROOMS0, ROOMS1, ROOMS2].flatMap((rooms, floor) => rooms.map((r) => [...r, floor]));
const inside = (x, y) => ([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d, roomAt = (x, y, floor) => LIT_ROOMS.find(([, , list, at]) => at === floor && list.some(inside(x, y)))?.[0];
const SPLITS = [CEIL0 + 0.6, CEIL + 0.6]; // the heights between the floors
// The lamps of all floors, each with its room and the floors it lights. The one over each stair landing lights two, and counts for the lower one.
export const litLamps = (lights) => lights.map((l) => {
  const [x, y, z] = l.at, at = SPLITS.filter((s) => z > s).length, landing = roomAt(x, y, 1) === 'litStairs' && ((at === 1 && z < 2) || (at === 2 && !roomAt(x, y, 2)));
  if (l.name === 'step') return { ...l, floor: +(z > 0), floors: z > SPLITS[1] ? [1, 2] : z > 0 ? [1] : y > FLIGHT0[3] ? [0, 1] : [0], room: z > 0 ? 'litStairs' : 'litStairs0' };
  return { ...l, floor: landing ? at - 1 : at, floors: landing ? [at - 1, at] : [at], room: LAMPS[l.name].outside ? 'litOutside' : landing ? ['litStairs0', 'litStairs'][at - 1] : roomAt(x, y, at) };
});
// How many lights of each kind the chosen rooms have, in the basement and on the first and the second floor.
export function countLamps(lights, rooms) {
  const n = Object.fromEntries(Object.keys(LIT_KINDS).map((k) => [k, [0, 0, 0]])); for (const l of litLamps(lights)) if (rooms[l.room]) n[LAMPS[l.name].kind][l.floor] += LAMPS[l.name].pair ? 0.5 : 1; return n;
}
export const LIT_KINDS = { litWall: 'Wall lights', litLamp: 'Table lamps', litHang: 'Hanging lights', litUnder: 'Under cabinets', litStep: 'Step lights', litCan: 'Canned lights', litFlood: 'Floodlights' };

// What each kind of lamp gives: lumens, how far it shines without a shadow so that its own shade doesn't block it, how far around it the shade glows,
// and `soft`, which spreads the light of a large shade. Bars give lumens per foot.
const LAMPS = {
  sconce: { kind: 'litWall', lm: 450, near: 0.45, glow: 0.8, soft: 0.5 }, vanity: { kind: 'litWall', lm: 350, near: 0.45, glow: 0.6, soft: 0.5 },
  table: { kind: 'litLamp', lm: 550, near: 0.5, glow: 0.9, soft: 0.5 }, desk: { kind: 'litLamp', lm: 400, near: 0.4, glow: 0.7, soft: 0.5 },
  chandelier: { kind: 'litHang', lm: 2100, near: 2.3, glow: 2.6, soft: 1.5 }, drum: { kind: 'litHang', lm: 1500, near: 1.15, glow: 1.4, soft: 1.2 }, bigDrum: { kind: 'litHang', lm: 3000, near: 1.15, glow: 1.4, soft: 1.2 }, wideDrum: { kind: 'litHang', lm: 5000, near: 1.5, glow: 1.8, soft: 1.5 },
  pendant: { kind: 'litHang', lm: 650, near: 0.1, glow: 0.35, soft: 0.05 }, // its dome casts a real shadow, so it only shines down
  globes: { kind: 'litHang', lm: 2400, near: 2.9, glow: 2.2, soft: 1.2 }, // the five over the stairs, as one light. `near` ends just before the wall, so their rods leave no shadows on the ceiling
  bulb: { kind: 'litHang', fixed: true, lm: 1500, near: 0.25, glow: 0.3, soft: 0.2 }, // the storage room's bare ones
  strip: { kind: 'litHang', fixed: true, bar: true, wide: true, lm: 650, near: 0.12, glow: 0.45, soft: 0.05 }, // the garage's 4 ft lights. They light a whole room, so their shadows are finer and their light fades out softly toward the ceiling
  under: { kind: 'litUnder', bar: true, lm: 220, near: 0.06, glow: 0.2, soft: 0.02 }, hood: { kind: 'litUnder', bar: true, lm: 200, near: 0.06, glow: 0.2, soft: 0.02 },
  step: { kind: 'litStep', fixed: true, bar: true, thin: true, lm: 15, range: 4, near: 0.004, glow: 0.12, soft: 0.02 }, // the strips under the stairs' treads. `near` must stay less than the way to the riser, or light slips over its top. They are so near to what they light that the shader counts them as a line, not as points
  can: { kind: 'litCan', lm: 750, near: 0.08, glow: 0.35, soft: 0.02 },
  // Outside. A floodlight's lumens are for each of its two heads, and the tall light that shines up and down has two lamps. Each `pair` is counted as one light.
  lantern: { kind: 'litWall', outside: true, fixed: true, lm: 800, glow: 0.8, soft: 1 }, smallLantern: { kind: 'litWall', outside: true, fixed: true, lm: 450, glow: 0.6, soft: 0.6 }, barnLight: { kind: 'litWall', outside: true, fixed: true, lm: 800, glow: 0.3, soft: 0.05 },
  upDown: { kind: 'litWall', pair: true, outside: true, fixed: true, wide: true, lm: 400, glow: 0.3, soft: 0.03 }, flood: { kind: 'litFlood', pair: true, outside: true, fixed: true, wide: true, lm: 1300, near: 0.06, glow: 0.3, soft: 0.03 },
};

const shown = (l, choices, furnished) => { const t = LAMPS[l.name]; return choices[t.kind] && choices[l.room] && (furnished || l.name === 'can' || t.fixed); };
// The lamps that get a red circle, with its size: those that are chosen, except table lamps.
export const ringed = (lights, choices, furnished, floors, outside) => litLamps(lights).filter((l) => (!outside || LAMPS[l.name].outside) && LAMPS[l.name].kind !== 'litLamp' && l.floors.some((f) => floors.includes(f)) && shown(l, choices, furnished))
  .map((l) => ({ ...l, ring: l.name === 'step' ? 0.35 : Math.max(0.6, LAMPS[l.name].bar ? Math.hypot(...l.half) + 0.35 : LAMPS[l.name].glow + 0.15) }));

// 4" recessed lights, 2700 K. These are the first floor's.
export const cans1 = (P) => [
  ...[6.5, 11.75, 17].flatMap((y) => [5.5, 12.5].map((x) => [x, y])), // family room
  ...[5.5, 14.75].flatMap((y) => [18.96, 24.71].map((x) => [x, y])), // the open floor in front of the dining area, evenly between the couch and the island and between the dining area and the kids study
  [33, 6.67], [35.2, 6.67], [33, 11.17], [35.2, 11.17], [33, 15.67], [35.2, 15.67], [34.875, 2.1], [47.5, 2.1], // kitchen, centered between the island and the counter across from it, and on the cooktop, and over the sinks in the kitchen and the prep kitchen
  [43.2, 5], [51, 5], ...(P.longMud ? [[42.3, 12.85], [47.1, 12.85], [51.9, 12.85]] : [[41.6, 11.6], [41.6, 18.6]]), [21.5, 32.1], // pantry, mud room, guest shower
  P.split ? [30.4, 37.4] : [26, 36.9], [10.46, 33.1], [4, 34.4], [30.5, 31.8], // the guest room's closet, or the walk-in one in its place, whose laundry and hall have none, coat closet, powder room, guest toilet
  [16.6, 34], [16.6, 41.2], [16.6, 26.3], // hall, in one line
];
// The second floor's, some of them with how far below the ceiling they are. The showers and closets have no other light, and the linen closets and the storage closet have none.
const HIGH2 = FLOOR2 + CEIL - 0.35; // its ceiling, as a walk draws it
export const cans2 = (P) => [
  [(P.steam.x[0] + P.steam.x[1]) / 2, (P.steam.y[0] + P.steam.y[1]) / 2, 0.04], [20.6, 16], [26.2, 4], // master bath: steam shower, tub, toilet room
  ...[4.9, 10.3].flatMap((y) => [30.95, 34.2].map((x) => [x, y])), // master closet, 1 1/2 ft in front of the shelves on both sides
  [51.3, (P.mech + 32.25) / 2], // mechanical room, where open doors cover the walls
  [51.8, (P.bath2 + P.mech) / 2 - 0.3], [16.7, 49], [15.7, 43.2], // closets of bedrooms 2, 3 and 4
  [52.58, P.bath2 - 1.5], [24, 35.16], [8.92, 34.16], // showers of baths 2, 3 and 4
  ...[21.4, 28.6].flatMap((y) => [21.3, 27.9, 34.5].map((x) => [x, y])), [14.7, 25], // loft, evenly on both sides of its television and sofa, and beside the stairs
];
// The basement's. The rec room has no other ceiling lights: a grid about 7 1/2 ft apart, with the front row in the middle between the walls there, and one over the card table.
export const cans0 = (P) => [
  ...[4.2, 11.6, 19].flatMap((y) => [4.5, 12, 19.5, 27].map((x) => [x, y])), [19.5, 26.6], [27, 26.6], [12, 35.86], [19.5, 35.86], [27, 35.86], [24.1 - P.d, P.dz - 1.25],
  [48.3, 4.7], [52.3, 4.7], [35.8, 19.5], [42.1, 19.5, P.longMud ? CEIL0 - UNDER.z : 0], [4.6, 38.72], // bedroom 5's sitting area and its closet, behind the two sliding panels, and the bath's tub
];
export function cannedLights(B, group, list, ceiling) {
  const ring = (m, x, y, z, pts) => B.place(group, m, lathed(pts, 28), x, y, z);
  for (const [x, y, drop = 0] of list) {
    const z = ceiling - drop; ring('ceiling', x, y, z - 0.014, [[0.167, 0.012], [0.169, 0], [0.205, 0], [0.21, 0.012]]);
    ring('cap', x, y, z - 0.008, [[0.115, 0.004], [0.115, 0], [0.168, 0], [0.168, 0.004]]); ring('lamp', x, y, z - 0.01, [[0.001, 0.004], [0.001, 0], [0.115, 0], [0.115, 0.004]]); ring('lamp', x, y, z + 0.03, [[0.21, 0], [0.001, 0.004]]); // the last one shows it from above, in the floor plan
    B.light('can', [x, y, z - 0.02]);
  }
}
export const cannedLights0 = (B, P) => cannedLights(B, 'cans0', cans0(P), CEIL0), cannedLights1 = (B, P) => cannedLights(B, 'cans', cans1(P), CEIL - 0.02), cannedLights2 = (B, P) => cannedLights(B, 'cans2', cans2(P), HIGH2);

// The garage's 4 ft lights, flat on its ceiling so that they leave its fire-rated drywall whole, as [x, y, along the house's depth]. Raised garage doors pass beside them.
export const strips = (P) => [[44.46, 30, true], [44.46, 41.5, true], ...(P.longMud ? [[36.9, 24.7], [47, 19]] : [[40.6, 24.7], [50.7, 15.5]])]; // between the cars, over the workbench's front edge, and between the bicycles and the steps
export function stripLights(B, P, group = 'cans', z = CEIL - 0.02) {
  for (const [x, y, deep] of strips(P)) {
    const put = (m, long, wide, high, at) => { const p = toWorld(x, y, at); B.add(group, m, roundedBox(deep ? wide : long, high, deep ? long : wide, 3, high * 0.45).translate(p.x, p.y, p.z)); };
    put('casing', 4, 0.46, 0.08, z - 0.04); put('lamp', 3.92, 0.38, 0.17, z - 0.12); put('lamp', 3.92, 0.38, 0.01, z + 0.03); // the last one shows it from above, in the floor plan
    B.light('strip', [x, y, z - 0.2], deep ? [0, 1.9] : [1.9, 0]);
  }
}

const NIGHT = new THREE.Color('#0b0d10'), ACROSS = 8192, CONE = 512, FACE = 256, FAR = 40, RANGE = 24, REACH = 36, MOST = 256;
const WARM = new THREE.Vector3(1 / 1.4, 0.92 / 1.6, 0.8 / 1.93).multiplyScalar(0.21); // 2700 K as the eye sees it at night, undoing the tint that paints have for the sun. The last number is the exposure.
// Which way the shadow cameras look: right, up and forward. The first faces down.
const DOWN = [[1, 0, 0], [0, 0, -1], [0, -1, 0]], FACES = [[[0, 0, 1], [0, 1, 0], [1, 0, 0]], [[0, 0, -1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], DOWN, [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, -1]]];
const toward = (aim) => { const r = new THREE.Vector3().crossVectors(aim, new THREE.Vector3(0, 1, 0)).normalize(); return [r, new THREE.Vector3().crossVectors(r, aim), aim].map((v) => v.toArray()); }; // the same for a floodlight

// Squares of the plan, and the ground around it, that each have a list of the lamps that can shine there. Each floor has its own, one after the other, from the basement up.
// `WELL` is the space over the stairs, where light goes from one floor to the next. `CELLAR` is where the basement is. Elsewhere, what is that low is the ground, which the first floor's lamps light.
export const LISTS = { x: -35, y: -45, step: 0.5, w: 260, h: 252 }, TURN = 720, WELL = [0, 21.4, 12, 31.8];
const CELLAR = [[0, 0, 32.6, 52], [15, -6, 32, 1], [32, 0, 46.2, 22.5], [46, 0, 55.8, 9]];

// The outline of the lower floors, then the second floor's, along the middle of the outside walls. Outside of it everything is drawn `DARK` times as bright, from wherever it is seen, with faint moonlight and some light that comes back from the ground and walls.
export function shell({ ext1, ext2 }) {
  const [left, rear, d1, dRear, d2, , right, garage, side, front] = ext1.map((w) => w.f), [, , mid, back, , over] = ext2.map((w) => w.f), e = -PANE;
  return [[left + e, rear + e, side - e, front - e], [side - 1, rear + e, right - e, garage - e], [d1 + e, dRear + e, d2 - e, rear + 1], [left + e, rear + e, side - e, front - e], [side - 1, back + e, right - e, over - e], [side - 1, rear + e, mid - e, back + 1]];
}
const DARK = 5, MOON = new THREE.Vector3(0.15, 0.16, 0.19);
const box = ([a, b, c, d]) => `step(${(a - CX).toFixed(2)}, at.x) * step(at.x, ${(c - CX).toFixed(2)}) * step(${(b - CY).toFixed(2)}, at.z) * step(at.z, ${(d - CY).toFixed(2)})`;
const HEAD = /* glsl */`
uniform highp sampler2D uLamps; uniform highp sampler2D uBounce; uniform highp sampler2DShadow uShadows;
uniform highp usampler2D uCells; uniform highp usampler2D uLists; uniform vec2 uAtlas; uniform vec3 uWarm; uniform vec4 uPlan; uniform float uGlows; uniform float uFlat; uniform float uMirror; uniform float uLong; uniform vec3 uMoon; uniform float uDark; uniform vec4 uShell[6];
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
  vec3 at = (-vViewPosition - viewMatrix[3].xyz) * mat3(viewMatrix), n = normalize(normal * mat3(viewMatrix)); float glows = 0.0, fill = 0.0;
  vec2 by = at.xz + n.xz * 0.25; float open = 1.0, upper = step(${SPLITS[1].toFixed(2)}, at.y); if (at.y < ${(FLOOR2 + CEIL + 0.3).toFixed(2)}) for (int i = 0; i < 3; i++) { vec4 r = uShell[i + 3 * int(upper)]; if (all(greaterThan(by, r.xy)) && all(lessThan(by, r.zw))) open = 0.0; } vec3 warm = uWarm * mix(1.0, uDark, open); // outside, where eyes are used to the dark
  float garage = (1.0 - upper) * max(${GARAGE.map(box)}, mix(${NOOK.map(box).join(', ')}, uLong)) * step(-2.0, at.y) + (1.0 - upper) * (1.0 - uLong) * ${box([44.2, 18.1, 46.199, 22.399])} * step(-1.22, at.y); // and its steps
  float floorAt = min(1.0, garage) + (1.0 - min(1.0, garage)) * (upper + step(${SPLITS[0].toFixed(2)}, at.y));
  ivec2 cell = ivec2(floor((at.xz + n.xz * 0.05 - vec2(${LISTS.x - CX}, ${LISTS.y - CY})) * ${1 / LISTS.step}.0)); uint list = cell.x < 0 || cell.y < 0 || cell.x >= ${LISTS.w} || cell.y >= ${LISTS.h} ? 0u : texelFetch(uCells, cell + ivec2(0, int(floorAt) * ${LISTS.h}), 0).r;
  for (int e = int(list >> 8), last = e + int(list & 255u); e < last; e++) {
    int i = int(texelFetch(uLists, ivec2(e & 1023, e >> 10), 0).r);
    vec4 a = texelFetch(uLamps, ivec2(0, i), 0), b = texelFetch(uLamps, ivec2(1, i), 0); vec3 q = at - a.xyz; float far2 = dot(q, q); if (far2 > b.y * b.y || (b.y < ${REACH}.0 && at.y > ${(FLOOR2 + CEIL + 0.3).toFixed(2)})) continue;
    vec4 c = texelFetch(uLamps, ivec2(2, i), 0), d = texelFetch(uLamps, ivec2(3, i), 0); bool aimed = a.w > 2.8, thin = a.w > 1.7 && a.w < 1.9, yard = b.y > ${RANGE}.5; if (yard) fill += b.x * (1.0 - smoothstep(b.y * 0.5, b.y, sqrt(far2))) / (far2 + 30.0) * (1.0 - clamp(n.y * 2.0, 0.0, 1.0) * smoothstep(0.0, 1.0, q.y)); vec3 bar = aimed ? vec3(0.0) : c.xyz, aim = aimed ? c.xyz : vec3(0.0, -1.0, 0.0);
    if (uGlows > 0.0 && far2 < 16.0) glows = max(glows, 1.0 - smoothstep(b.z * 0.85, b.z, distance(q, bar * clamp(dot(q, bar) / max(dot(bar, bar), 1e-6), -1.0, 1.0))));
    int points = a.w > 1.5 && !aimed && !thin ? 3 : 1; vec3 nearest = thin ? bar * clamp(dot(q, bar) / dot(bar, bar), -1.0, 1.0) : vec3(0.0); if (points == 1 && dot(n, q) >= 0.0) continue; if (a.w != 1.0 && dot(q, aim) <= 0.0) continue;
    vec3 s = q - nearest + n * (0.03 + 0.013 * (thin ? 0.0 : sqrt(far2))); float seen;
    if (a.w == 1.0) {
      vec3 g = abs(s); float face, along; vec2 uv;
      if (g.x >= g.y && g.x >= g.z) { along = g.x; face = s.x > 0.0 ? 0.0 : 1.0; uv = vec2(sign(s.x) * s.z, s.y); }
      else if (g.y >= g.z) { along = g.y; face = s.y > 0.0 ? 2.0 : 3.0; uv = vec2(s.x, sign(s.y) * s.z); }
      else { along = g.z; face = s.z > 0.0 ? 4.0 : 5.0; uv = vec2(-sign(s.z) * s.x, s.y); }
      seen = lampSeen(d.xy + vec2(face * d.z, 0.0), d.z, uv / (along * d.w), along, c.w);
    } else if (aimed) { float along = max(dot(s, aim), 1e-3); vec3 r = normalize(vec3(-aim.z, 0.0, aim.x)); vec2 uv = vec2(dot(s, r), dot(s, cross(r, aim))) / (along * d.w); seen = lampSeen(d.xy, d.z, uv, along, c.w) * (1.0 - smoothstep(0.94, 0.99, max(abs(uv.x), abs(uv.y)))) ;
    } else { float along = max(-s.y, 1e-3); vec2 uv = vec2(s.x, -s.z) / (along * d.w); seen = lampSeen(d.xy, d.z, uv, along, c.w) * (1.0 - smoothstep(a.w > 2.2 ? 0.45 : 0.88, 0.99, max(abs(uv.x), abs(uv.y)))); }
    if (yard || thin) seen *= 1.0 - smoothstep(b.y * 0.6, b.y, sqrt(far2)); if (seen < 0.004) continue;
    for (int k = 0; k < points; k++) {
      vec3 l = (points == 3 ? bar * (float(k) - 1.0) * 0.67 : nearest) - q; float d2 = dot(l, l); l /= sqrt(d2);
      float across = -dot(l, aim), power = aimed ? across * smoothstep(0.36, 0.52, across) : a.w == 1.0 ? (yard ? 1.0 - 0.6 * smoothstep(0.5, 0.95, -l.y) - 0.3 * smoothstep(0.8, 0.98, l.y) : 0.6 + 1.2 * l.y * l.y) : a.w > 1.5 ? max(l.y, 0.0) : l.y * l.y * l.y * smoothstep(0.55, 0.7, l.y);
      if (dot(n, l) > 0.0) { // no early "continue" in here: with one, Direct3D leaves out the lamps that follow
      IncidentLight lamp; lamp.color = warm * (b.x * power * seen / ((thin ? sqrt(d2) : d2) + b.w)); lamp.direction = normalize(mat3(viewMatrix) * l); lamp.visible = true;
      RE_Direct(lamp, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }
    }
  }
  float stairs = step(-27.2, at.x) * step(at.x, -16.2) * step(-4.2, at.z) * step(at.z, 5.4) * step(at.y, ${(FLOOR2 + CEIL + 0.1).toFixed(2)}), up = at.y; // not the roof over them
  float level = max(step(up, ${SPLITS[0].toFixed(2)}) + step(-0.4, up) * step(up, 9.15) + upper * step(up, ${(FLOOR2 + CEIL + 0.1).toFixed(2)}), max(stairs, min(1.0, garage) * step(up, 9.15))) * step(${(FLOOR0 - 0.1).toFixed(2)}, up);
  vec2 spot = clamp((at.xz + n.xz * 0.55 - uPlan.xy) / uPlan.zw, 0.0, 1.0) / vec2(1.0, 3.0), next = vec2(0.0, 1.0 / 3.0); float share = mix(floorAt, smoothstep(-6.0, 0.0, up) + smoothstep(6.0, 13.0, up), stairs), low = min(floor(share), 1.0);
  vec3 around = uWarm * (level * mix(texture2D(uBounce, spot + next * low).r, texture2D(uBounce, spot + next * (low + 1.0)).r, share - low) * (1.0 - 0.12 * abs(n.y)));
  around += mix(uMoon, vec3(${MOON.toArray()}), open) * (0.7 + 0.3 * n.y) + warm * (0.3 * fill * open); reflectedLight.indirectDiffuse = around * BRDF_Lambert(material.diffuseContribution); reflectedLight.indirectSpecular = mix(around * RECIPROCAL_PI * material.specularColorBlended, kept, uMirror);
  totalEmissiveRadiance = totalEmissiveRadiance * uGlows * glows + diffuseColor.rgb * uFlat;
}
`;

export function createLighting(materials) {
  const texture = (w, h, format, type, filter) => Object.assign(new THREE.DataTexture(type === THREE.FloatType ? new Float32Array(w * h * 4) : new Uint16Array(w * h), w, h, format, type), { magFilter: filter, minFilter: filter });
  const whole = (data, w, type, internalFormat) => Object.assign(new THREE.DataTexture(data, w, data.length / w, THREE.RedIntegerFormat, type), { internalFormat, needsUpdate: true, unpackAlignment: 1 });
  const lamps = texture(4, MOST, THREE.RGBAFormat, THREE.FloatType, THREE.NearestFilter), room = new Bounce();
  const bounce = texture(room.w, room.h * 3, THREE.RedFormat, THREE.HalfFloatType, THREE.LinearFilter), cells = whole(new Uint32Array(LISTS.w * LISTS.h * 3), LISTS.w, THREE.UnsignedIntType, 'R32UI'), shared = { uLamps: { value: lamps }, uBounce: { value: bounce }, uShadows: { value: null }, uCells: { value: cells }, uLists: { value: null }, uAtlas: { value: new THREE.Vector2(1, 1) }, uWarm: { value: WARM.clone() }, uMoon: { value: new THREE.Vector3() }, uDark: { value: 1 }, uShell: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uLong: { value: 0 }, uPlan: { value: new THREE.Vector4(room.x - CX, room.y - CY, room.w * room.step, room.h * room.step) } };
  const u = { on: false, count: 0, left: Infinity, behind: false }, hooked = new Set(), sky = materials.mirror.envMap, mirror = { value: 0 }, off = { value: 0 };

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
  let frame = 0, movedAt = -1, poses = new Map(), all = [], key = '', atlas = null, known = new Map(), solved = [], looked = '', sorted = '', house = null, furnished = true;

  // Everything that can cast a shadow. The `outer` things do so only for the lights outside.
  function* casters(outer) {
    const { f0, furn0, f1, furn, f2, furn2, lids, ground, site, base, roof, roofLow } = house.groups, solid = (m) => m.isMesh && !m.name.startsWith('christmas') && !m.material.transparent && !/: (lamp|lampMetal|shade|crystal|glow|fireGlow|flame|grillFlame)$/.test(m.name);
    for (const g of outer ? [ground, site, base, roof, roofLow] : furnished ? [f0, f1, f2, lids, furn0, furn, furn2] : [f0, f1, f2, lids]) for (const m of g.children) if (solid(m)) yield m;
  }
  const reach = (m) => { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); return sphere.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld); };

  // Each lamp keeps its place in one large shadow picture: a square for those that shine down, six for those that shine all around.
  function place(list) {
    const wide = list.filter((l) => l.wide), cones = list.filter((l) => l.type !== 1 && !l.wide), round = list.filter((l) => l.type === 1), per = ACROSS / CONE, big = 2 * CONE, top = Math.ceil((wide.length * big) / ACROSS) * big, row = top + Math.ceil(cones.length / per) * CONE, side = Math.floor(ACROSS / FACE / 6), high = Math.max(CONE, row + Math.ceil(round.length / side) * FACE);
    cones.forEach((l, i) => { l.cell = [(i % per) * CONE, top + Math.floor(i / per) * CONE, CONE, l.type === 2 ? 3.7 : 1.5]; }); wide.forEach((l, i) => { l.cell = [(i % (per / 2)) * big, Math.floor((2 * i) / per) * big, big, l.type === 3 ? 2.65 : 3.7]; }); round.forEach((l, i) => { l.cell = [(i % side) * 6 * FACE, row + Math.floor(i / side) * FACE, FACE, 1.03]; });
    if (atlas?.height !== high) {
      atlas?.dispose(); atlas = new THREE.WebGLRenderTarget(ACROSS, high, { format: THREE.RedFormat, depthTexture: Object.assign(new THREE.DepthTexture(ACROSS, high, THREE.UnsignedShortType), { compareFunction: THREE.LessEqualCompare, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }) });
      atlas.scissorTest = true; shared.uShadows.value = atlas.depthTexture; shared.uAtlas.value.set(1 / ACROSS, 1 / high);
    }
  }

  // The walls of each floor, from the basement up.
  const walls = () => { const { ext0, int0, ext1, int1, ext2, int2, angled } = house.plan; return [[ext0, int0], [ext1, int1], [ext2, int2, angled]]; };
  // Gives every square of the plan the list of lamps that are on and can shine there. Squares with the same lamps share a list.
  function sort(lit) {
    const { w, h } = LISTS, of = Array.from({ length: w * h * 3 }, () => ''), found = new Map([['', 0]]), all = [];
    lit.forEach((l, i) => { const c = String.fromCharCode(i); for (const k of l.sees) of[k] += c; });
    of.forEach((s, k) => { if (!found.has(s)) { found.set(s, all.length * 256 + s.length); for (const c of s) all.push(c.charCodeAt(0)); } cells.image.data[k] = found.get(s); }); cells.needsUpdate = true;
    const data = new Uint8Array(1024 * Math.max(1, Math.ceil(all.length / 1024))); data.set(all); shared.uLists.value?.dispose(); shared.uLists.value = whole(data, 1024, THREE.UnsignedByteType, 'R8UI');
  }

  // The squares each lamp can shine on, on its own floor and through the opening over the stairs. The lamps there shine down past the walls they hang above.
  function look() {
    const airs = walls().map(([ext, int, slant]) => room.air(ext, int, true, true, slant)), n = LISTS.w * LISTS.h;
    for (const l of all) {
      if (l.outside) { const mine = facing(l); l.sees = airs.flatMap((_, f) => mine.map((k) => k + f * n)); l.reach = new Uint8Array(n * 3); for (const k of l.sees) l.reach[k] = 1; continue; }
      const own = l.floor, mine = reachable(airs[own], room, l, l.floors.length > 1), sees = airs.map((air, f) => (f === own ? mine : l.floors.includes(f) ? reachable(air, room, l) : f === own - 1 || (f === own + 1 && l.type === 1) ? mine.filter(overStairs) : []));
      sees[0] = [...new Set([...sees[0], ...sees[1].filter(beyond)])]; l.sees = sees.flatMap((s, f) => s.map((k) => k + f * n)); l.reach = new Uint8Array(n * 3); for (const k of l.sees) l.reach[k] = 1;
    }
  }

  // Sets what is lit, from the panel's choices, on the floors that are in view. Returns whether the test was turned on or off.
  u.show = (on, choices, home, furniture, open, floors = [0, 1, 2], from = 'above') => {
    const turned = on !== u.on; u.on = on; u.from = from; if (turned) { for (const m of hooked) m.needsUpdate = true; for (const k of ['glow', 'fireGlow', 'flame']) materials[k].visible = !on; } if (!on) { u.count = 0; return turned; }
    house = home; furnished = furniture; shared.uLong.value = +house.plan.longMud; shell(house.plan).forEach(([a, b, c, d], i) => shared.uShell.value[i].set(a - CX, b - CY, c - CX, d - CY));
    const found = litLamps(house.lights).slice(0, MOST), now = JSON.stringify(found);
    if (now !== key) {
      key = now; known = new Map(); all = found.map(({ name, at: [x, y, z], half = [0, 0], lm, room, floor, floors, out, back, aim, near = LAMPS[name].near }) => {
        const t = LAMPS[name], long = 2 * Math.hypot(...half), type = aim ? 3 : t.bar ? 2 : name === 'can' ? 0 : 1, total = (lm ?? t.lm) * (t.bar ? long : 1);
        aim &&= new THREE.Vector3(aim[0], aim[2], aim[1]).normalize();
        return { ...t, name, near, out, back, aim, range: t.outside ? REACH : t.range ?? RANGE, sides: type === 1 ? FACES : [aim ? toward(aim) : DOWN], type, total, x, y, room, floor, floors, at: new THREE.Vector3(x - CX, z, y - CY), half, power: t.thin ? t.lm / 2 : total * [0.637, 1 / 12.57, 1 / (3 * Math.PI), 0.36][type], stale: type === 1 ? 63 : 1, ready: false, waited: 0 };
      }); place(all);
    }
    const lit = all.filter((l) => l.floors.some((f) => floors.includes(f)) && shown(l, choices, furnished)), data = lamps.image.data; for (const l of all) l.on = lit.includes(l);
    lit.forEach((l, i) => data.set([...l.at, l.thin ? 1.8 : l.wide && !l.aim ? 2.5 : l.type, l.power, l.range, l.glow, l.soft, ...(l.aim ?? [l.half[0], 0, l.half[1]]), l.near, ...l.cell], i * 16)); lamps.needsUpdate = true; u.count = lit.length;
    const plans = walls(), seen = now + JSON.stringify(plans); if (seen !== looked) { looked = seen; look(); }
    const among = seen + lit.map((l) => all.indexOf(l)); if (among !== sorted) { sorted = among; sort(lit); }
    plans.forEach(([ext, int, slant], i) => {
      const here = lit.filter((l) => l.floors.includes(i) && !l.outside && !(l.thin && l.floors.length > 1 && i !== 1)), sum = JSON.stringify([ext, int, slant, open, here.map((l) => [l.x, l.y, l.total])]); if (sum === solved[i]) return;
      solved[i] = sum; room.solve(room.air(ext, int, false, open, slant), here, bounce.image.data, i); bounce.needsUpdate = true;
    });
    return turned;
  };

  // Brings the shadows up to date just before the picture is drawn. Only the sides of lamps that are on and can shine on something that moved are drawn again.
  // `left` is how many more sides this frame has time for. The nearest lamps go first, the others follow in the next frames, and `behind` tells that some are waiting. A lamp that was just turned on never waits.
  // While a door moves they all wait, so that they are drawn once, when it stops.
  const sides = (l) => { let n = 0; for (let s = l.stale; s; s &= s - 1) n++; return n; };
  u.next = () => { u.left = 12; frame++; };
  u.draw = (renderer, from = null) => {
    if (!u.on || u.busy) return; mirror.value = materials.mirror.envMap === sky ? 0 : 1;
    const list = [...casters()], inner = list.length, indoors = new Set(['f0', 'furn0', 'furn', 'furn2'].map((k) => house.groups[k])), next = new Map(), now = new Map(), stir = (s) => { for (const l of all) if (shades(l, s)) l.sides.forEach((f, i) => { if (faces(f, l, s)) l.stale |= 1 << i; }); };
    if (all.some((l) => l.on && l.outside)) list.push(...casters(true));
    for (const [i, m] of list.entries()) { const e = m.matrixWorld.elements, pose = `${m.userData.moved ?? 0}|${e[0]}|${e[8]}|${e[12]}|${e[13]}|${e[14]}`, sign = `${m.geometry.id}|${pose}`, was = known.get(m.id); const s = was?.sign === sign ? was : { sign, center: reach(m).center.clone(), radius: sphere.radius, outer: i >= inner }; s.indoors ??= indoors.has(m.parent) && away(s.center) === 0; next.set(m.id, s); now.set(m.id, pose); if (u.left < Infinity && poses.has(m.id) && poses.get(m.id) !== pose) movedAt = frame; }
    poses = now; const moving = u.left < Infinity && movedAt === frame; // by frame, because mirrors draw too
    if (!moving) { for (const [id, s] of next) { const was = known.get(id); if (was !== s) { stir(s); if (was) stir(was); } } for (const [id, s] of known) if (!next.has(id)) stir(s); known = next; }
    for (const l of all) if (!l.on) l.ready = false;
    const due = (l) => (l.ready ? (from ? l.at.distanceTo(from) : 0) - 4 * l.waited : -Infinity), stale = [], waiting = all.filter((l) => l.on && l.stale).map((l) => [due(l), l]).sort((a, b) => (a[0] === b[0] ? 0 : a[0] - b[0])); u.behind = moving;
    for (const [, l] of waiting) if (!l.ready || (u.left > 0 && !moving)) { stale.push(l); u.left -= sides(l); l.ready = true; l.waited = 0; } else { l.waited++; u.behind = true; }
    if (!stale.length) return;
    const target = renderer.getRenderTarget(), side = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel(), clear = renderer.autoClear; renderer.autoClear = true; u.busy = true;
    for (const l of stale) {
      const [x, y, size, tan] = l.cell; stage.children = list.filter((m) => { return shades(l, next.get(m.id)); }); const which = l.stale; if (!moving) l.stale = 0;
      eye.fov = 2 * Math.atan(tan) * THREE.MathUtils.RAD2DEG; eye.near = l.near; eye.far = FAR; eye.updateProjectionMatrix();
      l.sides.forEach(([r, up, f], i) => {
        if (!(which & (1 << i))) return;
        eye.matrix.makeBasis(new THREE.Vector3(...r), new THREE.Vector3(...up), new THREE.Vector3(...f).negate()).setPosition(l.at); eye.matrixWorldNeedsUpdate = true;
        atlas.viewport.set(x + i * size, y, size, size); atlas.scissor.copy(atlas.viewport); renderer.setRenderTarget(atlas); renderer.render(stage, eye);
      });
    }
    stage.children = []; u.busy = false; renderer.autoClear = clear; renderer.setRenderTarget(target, side, mip);
  };
  // Sets how bright the picture is, from where it is seen.
  u.expose = (camera) => { if (!u.on || u.busy) return; const out = u.from === 'outside' ? 1 : u.from === 'walk' ? outdoors(camera.getWorldPosition(beside)) : 0; shared.uWarm.value.copy(WARM).multiplyScalar(1 + 2 * out); shared.uDark.value = DARK / (1 + 2 * out); shared.uMoon.value.copy(MOON).multiplyScalar(out); };
  // Draws the picture. During the test the shapes go in first without their colors, so that only what can be seen is lit, and not what is behind it.
  const first = [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide].map((side) => new THREE.MeshBasicMaterial({ side, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })), shapes = first.map((m) => Object.assign(new THREE.Scene(), { overrideMaterial: m, matrixWorldAutoUpdate: false })), ground = new THREE.Color();
  u.render = (renderer, scene, camera) => {
    if (!u.on) return renderer.render(scene, camera);
    scene.updateMatrixWorld(); u.expose(camera); u.draw(renderer, camera.getWorldPosition(beside).clone()); const before = scene.background, clear = renderer.autoClear, alpha = renderer.getClearAlpha(); renderer.getClearColor(ground); for (const s of shapes) s.children = [];
    scene.traverseVisible((m) => { const p = m.material; if (m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh && !Array.isArray(p) && p.visible && p.isMeshStandardMaterial && !p.transparent && !p.alphaTest && p.depthWrite && p.depthTest) shapes[p.side].children.push(m); });
    renderer.autoClear = false; renderer.setClearColor(before, 1); renderer.clear(); for (const s of shapes) if (s.children.length) renderer.render(s, camera);
    scene.background = null; u.busy = true; renderer.render(scene, camera); u.busy = false; scene.background = before; renderer.setClearColor(ground, alpha); renderer.autoClear = clear; for (const s of shapes) s.children = [];
  };
  u.night = NIGHT; return u;
}

// Whether something can shade a lamp's light. The furniture in the house doesn't for the lights outside, and what is outside doesn't for those in the house.
const shades = (l, s) => !(l.outside ? s.indoors : s.outer) && l.at.distanceTo(s.center) < s.radius + l.range && meets(l, s);

// Whether a lamp can shine on something, by the squares of the plan it stands in, and whether it is on one side of the lamp.
function meets(l, { center, radius }) {
  const { x, y, step, w, h } = LISTS, low = SPLITS.filter((s) => center.y - radius >= s).length, high = [CEIL0, CEIL].filter((c) => center.y + radius > c - 0.1).length, at = (v, most) => Math.min(most - 1, Math.max(0, Math.floor(v / step))), u = center.x + CX - x, v = center.z + CY - y;
  for (let f = low; f <= high; f++) for (let j = at(v - radius, h); j <= at(v + radius, h); j++) for (let i = at(u - radius, w); i <= at(u + radius, w); i++) if (l.reach[(f * h + j) * w + i]) return true;
  return false;
}
// How far outside someone stands, from 0 in the house to 1 a few steps away from it. There the picture is brighter, as eyes get used to the dark, and what no lamp shines on can just be seen.
const HOUSE = [[0, 0, 56, 52], [15, -6, 32, 0]];
const away = ({ x, z }) => Math.min(...HOUSE.map(([a, b, c, d]) => Math.hypot(Math.max(a - x - CX, 0, x + CX - c), Math.max(b - z - CY, 0, z + CY - d)))), outdoors = (p) => THREE.MathUtils.smoothstep(away(p), 0, 5);
const beside = new THREE.Vector3(), edge = new THREE.Vector3();
function faces([r, up, f], l, { center, radius }) {
  beside.copy(center).sub(l.at); const tan = l.cell[3], long = radius * Math.hypot(1, tan);
  return [r, up].every((a) => [1, -1].every((s) => beside.dot(edge.set(f[0] * tan + a[0] * s, f[1] * tan + a[1] * s, f[2] * tan + a[2] * s)) > -long));
}

const within = (k) => inside(LISTS.x + ((k % LISTS.w) + 0.5) * LISTS.step, LISTS.y + (Math.floor(k / LISTS.w) + 0.5) * LISTS.step), overStairs = (k) => within(k)(WELL), beyond = (k) => !CELLAR.some(within(k));
// The squares of the plan that a lamp can shine on: those within its range and not behind a wall, or all of them if it is `high` over the walls. Every door and window counts as open.
export function reachable(air, room, { x, y, type, range: most = RANGE }, high = false) {
  const { w, h, step } = LISTS, range = type === 0 && !high ? 18 : most, far = new Float32Array(TURN), out = [];
  for (let i = 0; i < TURN; i++) { const a = (i * 2 * Math.PI) / TURN, c = Math.cos(a) / 8, s = Math.sin(a) / 8; let k = 0; if (high) k = range * 8; else while (k < range * 8 && (k < 3 || room.free(air, x + c * k, y + s * k))) k++; far[i] = k / 8; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = LISTS.x + (i + 0.5) * step - x, v = LISTS.y + (j + 0.5) * step - y, d = Math.hypot(u, v); if (d > range + 0.5) continue; if (d < 1.2) { out.push(j * w + i); continue; }
    const mid = ((Math.atan2(v, u) / (2 * Math.PI)) * TURN + TURN) % TURN, wide = Math.ceil((Math.asin(0.6 / d) / (2 * Math.PI)) * TURN); for (let q = -wide; q <= wide; q++) if (far[(Math.round(mid) + q + TURN) % TURN] > d - 0.6) { out.push(j * w + i); break; }
  }
  return out;
}

// Whether a lamp can be seen from a point, as far as the walls go. Every door and window counts as open. From one floor to another only the stairs let it be seen.
export function lineOfSight(plan) {
  const room = new Bounce(), { ext0, int0, ext1, int1, ext2, int2, angled } = plan, airs = [[ext0, int0], [ext1, int1], [ext2, int2, angled]].map(([ext, int, slant]) => room.air(ext, int, true, true, slant)), stairs = ([x, y]) => x > WELL[0] && x < WELL[2] && y > WELL[1] && y < WELL[3];
  return { plan, clear(x, y, z, { at, floors }) {
    const floor = SPLITS.filter((s) => z > s).length; if (!floors.includes(floor)) return stairs([x, y]) || stairs(at);
    const u = at[0] - x, v = at[1] - y, far = Math.hypot(u, v); for (let d = 0.2; d < far - 0.7; d += 0.12) if (!room.free(airs[floor], x + (u * d) / far, y + (v * d) / far)) return false; return true;
  } };
}

// The squares that a light on the outside of a wall can shine on: all in front of it, and `back` feet behind it.
function facing({ x, y, out: [u, v], back = 1.5, range }) {
  const { w, h, step } = LISTS, list = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = LISTS.x + (i + 0.5) * step - x, b = LISTS.y + (j + 0.5) * step - y; if (Math.hypot(a, b) < range + 0.5 && a * u + b * v > -back) list.push(j * w + i); } return list;
}

// The light that comes back from walls, floors and ceilings, in foot-candles over the plan. It spreads from each lamp through the rooms, and only openings let it by.
export class Bounce {
  constructor() { Object.assign(this, { x: -0.5, y: -6.5, step: 0.25, w: 228, h: 236 }); this.e = [0, 1, 2].map(() => new Float32Array(this.w * this.h)); }
  cell(x, y) { return Math.floor((y - this.y) / this.step) * this.w + Math.floor((x - this.x) / this.step); }
  free(air, x, y) { const i = Math.floor((x - this.x) / this.step), j = Math.floor((y - this.y) / this.step); return i < 1 || j < 1 || i >= this.w - 1 || j >= this.h - 1 || air[j * this.w + i]; }
  // Which squares are not inside a wall. `all` opens every door and window, and `open` those doors that can be open. `angled` is the one slanted wall.
  air(ext, int, all, open = all, angled = null) {
    const { w, h, step } = this, air = new Uint8Array(w * h).fill(1);
    const fill = (x1, x2, y1, y2, v) => { for (let j = 0; j < h; j++) { const y = this.y + (j + 0.5) * step; if (y > y1 && y < y2) for (let i = 0; i < w; i++) { const x = this.x + (i + 0.5) * step; if (x > x1 && x < x2) air[j * w + i] = v; } } };
    for (let i = 0; i < w; i++) air[i] = air[(h - 1) * w + i] = 0; for (let j = 0; j < h; j++) air[j * w] = air[j * w + w - 1] = 0;
    const gaps = []; for (const { side, f, a, b, ops } of ext) { const [c, d] = side === 'N' || side === 'E' ? [f - 0.1, f + 0.58] : [f - 0.58, f + 0.1]; if (side === 'N' || side === 'S') fill(c, d, a, b, 0); else fill(a, b, c, d, 0); if (all) for (const o of ops ?? []) gaps.push(side === 'N' || side === 'S' ? [c - 0.1, d + 0.1, o.a, o.b] : [o.a, o.b, c - 0.1, d + 0.1]); }
    const passes = (o) => all || o.kind === 'cased' || o.glass || (open && o.kind !== 'hatch');
    for (const [axis, c, d, a, b, ops = []] of int) { if (axis === 'x') fill(a, b, c, d, 0); else fill(c, d, a, b, 0); for (const o of ops) if (passes(o)) gaps.push(axis === 'x' ? [o.a, o.b, c - 0.1, d + 0.1] : [c - 0.1, d + 0.1, o.a, o.b]); }
    for (const g of gaps) fill(...g, 1);
    if (angled) {
      const { pin: [px, py], degrees, wall: [, c, d, a, b, ops] } = angled, t = degrees * THREE.MathUtils.DEG2RAD, [cos, sin] = [Math.cos(t), Math.sin(t)];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = this.x + (i + 0.5) * step - px, q = this.y + (j + 0.5) * step - py, x = px + p * cos - q * sin, y = py + p * sin + q * cos; if (x > a && x < b && y > c && y < d && !ops.some((o) => passes(o) && x > o.a && x < o.b)) air[j * w + i] = 0; }
    }
    return air;
  }
  solve(air, lit, out, layer) {
    const { w, h, step } = this, e = this.e[layer], src = new Float32Array(w * h), near = [1, -1, w, -w];
    for (const { x, y, total, room } of lit) {
      const spread = [this.cell(x, y)], far = new Map([[spread[0], 0]]); if (!air[spread[0]]) continue;
      for (const c of spread) { const d = far.get(c) + step; if (d < 3) for (const n of near) if (air[c + n] && !far.has(c + n)) { far.set(c + n, d); spread.push(c + n); } }
      const [a, b, c, d] = LIT_ROOMS.find(([id]) => id === room)[2].find((r, i, all) => i === all.length - 1 || inside(x, y)(r)), floor = (c - a) * (d - b), share = 1.3 / (2 + (2 * (c - a + d - b) * CEIL) / floor); // what comes back in the end, for each lumen, over all of the room's surfaces
      for (const n of spread) src[n] += (total * share) / (spread.length * step * step);
    }
    const cells = [], k = (6 / step) ** 2, sides = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) if (air[i]) { cells.push(i); for (const n of near) sides[i] += air[i + n]; } else e[i] = 0;
    for (let turn = 0; turn < 160; turn++) for (const i of cells) e[i] += 1.92 * ((src[i] + k * (air[i + 1] * e[i + 1] + air[i - 1] * e[i - 1] + air[i + w] * e[i + w] + air[i - w] * e[i - w])) / (1 + k * sides[i]) - e[i]);
    const shown = Float32Array.from(e); for (let i = w; i < w * (h - 1); i++) if (!air[i]) { let sum = 0, n = 0; for (const d of [...near, w + 1, w - 1, 1 - w, -1 - w]) if (air[i + d]) { sum += e[i + d]; n++; } if (n) shown[i] = sum / n; }
    for (let i = 0; i < w * h; i++) out[layer * w * h + i] = THREE.DataUtils.toHalfFloat(Math.max(0, shown[i]));
  }
}
