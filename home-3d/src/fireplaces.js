import * as THREE from 'three';
import { CEIL, HEARTH } from './plan.js';
import { shapes, dice } from './shapes.js';
import { mosaic } from './stonework.js';

// Styles by group. Each one's name says what is above the fire and what its shelf is made of.
export const FIREPLACES = {
  'Stacked stone': [
    ['ledge', 'Honey stacked stone, oak mantel'], ['brown', 'Dark brown stone, oak mantel'], ['ash', 'Light gray stacked stone, white mantel'],
    ['quartzStone', 'White quartz strips, oak mantel'], ['charcoal', 'Charcoal slate strips, walnut mantel'], ['rustic', 'Rust and gray stone, walnut mantel'],
  ],
  'Round and uneven stone': [
    ['field', 'Gray fieldstone, oak mantel'], ['tanField', 'Tan and brown fieldstone, oak mantel'], ['paleField', 'White fieldstone, oak mantel'], ['river', 'Round river rock, oak mantel'], ['flag', 'Buff flagstone, walnut mantel'],
  ],
  'Cut stone': [
    ['travertine', 'Travertine blocks, bronze trim'], ['limestone', 'Rough cream limestone blocks'], ['ashlar', 'Gray cut stone in mixed sizes, white mantel'], ['sandstone', 'Red sandstone in mixed sizes, walnut mantel'], ['bluestone', 'Long bluestone planks, oak mantel'],
  ],
  'Stone slabs': [
    ['slab', 'Quartzite slab and oak slats'], ['marble', 'White marble and walnut'], ['grayMarble', 'Gray marble, mirrored in the middle'], ['black', 'Black marble with gold veins, brass trim'], ['greenMarble', 'Dark green marble, brass trim'],
    ['veined', 'Gray soapstone with white veins, walnut shelf'], ['granite', 'Gray granite'], ['onyx', 'Honey onyx, bronze trim'],
  ],
  Brick: [['brick', 'Warm red brick, oak mantel'], ['whiteBrick', 'Whitewashed brick, oak mantel']],
  'Plaster and concrete': [['plaster', 'Cream plaster, long stone hearth'], ['hood', 'White plaster with a curved hood'], ['concrete', 'Concrete panels, steel shelf']],
  Tile: [['sageTile', 'Sage green upright tile, oak mantel'], ['herringbone', 'White marble herringbone, bronze trim']],
  'Painted wood': [['white', 'White woodwork and marble'], ['green', 'Dark green woodwork, black marble'], ['shiplap', 'White shiplap and slate, oak mantel']],
  Wood: [['walnut', 'Walnut panels over black stone'], ['slats', 'Oak slats over black stone']],
};
export const FIREPLACE_VIEW = { id: 'fireplace', level: '1', at: [1.6, 11.6, 4], from: [16.6, 14.4, 6.6] };

const G = 'furn', WALL = 0.92, HIGH = CEIL - 0.04, c = HEARTH; // inside face of the left wall, top of the fireplace and its middle
const face = 2.0, w = 3.75, f = 2, z1 = 0.95, z2 = 2.35; // its front, half its width, and half the width, bottom and top of the fire's opening
// Materials of the mantels at 4.5 ft. The other styles have a thinner shelf at 3.63, in this material, this far to each side.
const MANTELS = { ledge: 'mantel', brown: 'mantel', ash: 'casing', quartzStone: 'mantel', charcoal: 'walnutPanel', rustic: 'walnutPanel', field: 'mantel', tanField: 'mantel', paleField: 'mantel', river: 'mantel', flag: 'walnutPanel', ashlar: 'casing', sandstone: 'walnutPanel', bluestone: 'mantel', brick: 'mantel', whiteBrick: 'mantel', sageTile: 'mantel', shiplap: 'mantel', white: 'casing', green: 'greenPaint' };
const SHELVES = { slab: ['quartz', 3.2], limestone: ['limestone2', w + 0.14], grayMarble: ['grayMarble', w + 0.12], greenMarble: ['greenMarble', w + 0.12], veined: ['walnutPanel', w + 0.12], granite: ['granite', w + 0.12], onyx: ['onyx', w + 0.12], travertine: ['travertine', w + 0.12], plaster: ['hearthStone', w + 0.12], marble: ['marble', 4.65], black: ['blackMarble', w + 0.12], hood: ['whitePlaster', w + 0.12], concrete: ['matteBlack', w + 0.12], herringbone: ['marble', w + 0.12], walnut: ['walnutPanel', 4.65], slats: ['soapstone', 4.65] };
const TRIMS = { greenMarble: 'brass', onyx: 'bronze', travertine: 'bronze', herringbone: 'bronze', black: 'brass', marble: 'brass' }; // around the opening, else black

const PICTURED = { grayMarble: ['grayMarble'], greenMarble: ['greenMarble'], veined: ['soapVein'], granite: ['granite'], onyx: ['onyx'], marble: ['marble'], black: ['blackMarble'], herringbone: ['herringbone', 'marble'], white: ['marble'], green: ['blackMarble'], whiteBrick: ['paleBrick'] }; // materials whose pictures are drawn only once they are needed

// A 48-inch wide gas fire under a 65-inch TV. A mantel keeps the heat off the TV: a thick one, or a thinner one with the TV lower. What touches the fire is always stone, tile or plaster.
export function fireplace(B, style) {
  const { box, round, lathe, rod, glow } = shapes(B, G), put = (m, geo, x, y, z, smooth) => B.place(G, m, geo, x, y, z, smooth);
  const beam = MANTELS[style], low = beam ? 4.72 : 3.72, trim = TRIMS[style] ?? 'matteBlack'; B.note('fireplace', { wide: 2 * w, opening: [2 * f, z2 - z1, z1], deep: face - WALL, mantel: beam ? 4.5 : 3.63, tv: low });
  // The face around the opening, out to `half` on each side and up to `top`.
  const around = (m, x = face, inset = 0, half = w, top = HIGH, x0 = WALL) => {
    const a = c - half + inset, b = c + half - inset; box(m, x0, x, a, b, 0, z1); box(m, x0, x, a, c - f, z1, z2); box(m, x0, x, c + f, b, z1, z2); box(m, x0, x, a, b, z2, top);
  };
  const sides = (draw) => { for (const s of [-1, 1]) draw((m, x1, x2, u1, u2, p, q) => box(m, x1, x2, ...[c + s * u1, c + s * u2].sort((a, b) => a - b), p, q), s); }; // both sides at once, in feet from the middle

  for (const m of PICTURED[style] ?? []) B.materials.ready?.(m);
  ({
    ledge() { around('mortar', face - 0.07, 0.05); stones('ledge', 29, [0.2, 0.42], [0.55, 1.7]); },
    brown() { around('mortar', face - 0.07, 0.05); stones('brown', 57, [0.2, 0.42], [0.55, 1.7]); },
    ash() { around('mortarGray', face - 0.07, 0.05); stones('ash', 83, [0.16, 0.34], [0.5, 1.5]); },
    quartzStone() { around('mortarPale', face - 0.06, 0.05); stones('quartzStone', 61, [0.1, 0.2], [0.5, 1.7], 0.06); },
    charcoal() { around('firebox', face - 0.07, 0.05); stones('charcoal', 73, [0.1, 0.24], [0.6, 2.1], 0.1); },
    rustic() { around('mortar', face - 0.07, 0.05); stones('rustic', 37, [0.16, 0.5], [0.4, 1.5], 0.1); },
    field() { around('mortarGray', face - 0.07, 0.05); cobbles('field', 91, { lintel: true }); },
    tanField() { around('mortarLight', face - 0.07, 0.05); cobbles('tanField', 23, { size: [0.95, 0.7], lintel: true }); },
    paleField() { around('mortarPale', face - 0.05, 0.05); cobbles('paleField', 47, { size: [0.8, 0.56], gap: 0.05, lintel: true }); },
    river() { around('mortarGray', face - 0.06, 0.05); cobbles('river', 19, { size: [0.6, 0.46], gap: 0.045, turn: 0.29, high: [0.05, 0.05] }); },
    flag() { around('mortarLight', face - 0.05, 0.05); cobbles('flag', 67, { size: [1.25, 0.92], gap: 0.05, turn: 0.07, high: [0.008, 0.03], edge: 0.975 }); },
    limestone() { around('mortarLight', face - 0.07, 0.05); stones('limestone', 31, [0.5, 0.78], [0.8, 1.9], 0.07, 0.035); },
    ashlar() { around('mortarGray', face - 0.07, 0.05); cut('ashlarGray', 17); },
    sandstone() { around('mortarLight', face - 0.07, 0.05); cut('sandstone', 53); },
    bluestone() { around('mortarGray', face - 0.06, 0.05); stones('bluestone', 43, [0.3, 0.48], [1.4, 3.2], 0.02); },
    brick() { around('fireBrick'); },
    whiteBrick() { around('paleBrick'); },
    travertine() { around('mortarLight', face - 0.02, 0.02); blocks(); },
    plaster() { const long = 4.72; smooth('limewash'); round('hearthStone', WALL, face + 0.42, c - long, c + long, 0.5, 0.78, 0.03); box('limewash', WALL, face + 0.2, c - long + 0.2, c + long - 0.2, 0, 0.5); },
    hood() { smooth('whitePlaster', 3.4); hood(); },
    slab() { around('quartz', face, 0, 3.2); beside((a, b) => slats(a, b, 0, HIGH, 9)); },
    marble() { around('marble', face, 0, 3.2); beside((a, b) => boards(a, b, 0, HIGH, 2, face - 0.08)); },
    grayMarble() { around('grayMarble'); },
    black() { around('blackMarble'); edged(); },
    greenMarble() { around('greenMarble'); edged(); },
    veined() { around('soapVein'); },
    granite() { around('granite'); },
    onyx() { around('onyx'); sides((at) => at('bronze', face - 0.06, face + 0.015, w - 0.02, w + 0.015, 0, HIGH)); },
    concrete,
    sageTile() { around('grout', face - 0.02, 0.02); tiles(); },
    herringbone() { around('herringbone'); sides((at) => at('bronze', face - 0.06, face + 0.015, w - 0.02, w + 0.015, 0, HIGH)); },
    white() { woodwork('casing', 'casingShade', 'marble'); },
    green() { woodwork('greenPaint', 'greenShade', 'blackMarble'); },
    shiplap,
    walnut() { around('soapstone', face, 0, 4.55, 3.4); boards(c - 4.55, c + 4.55, 3.6, HIGH, 7, face - 0.04); },
    slats() { around('soapstone', face, 0, 4.55, 3.4); slats(c - 4.55, c + 4.55, 3.6, HIGH, 61); },
  })[style]();
  if (beam === 'mantel' || beam === 'walnutPanel') { round(beam, WALL, face + 0.62, c - w - 0.12, c + w + 0.12, 4.05, 4.5, 0.035); alongWall(beam); box('firebox', WALL, face + 0.5, c - w + 0.3, c + w - 0.3, 4.0, 4.05); }
  else if (beam) moldedMantel(beam, beam === 'casing' ? 'casingShade' : 'greenShade');
  else { const [m, half] = SHELVES[style]; if (style === 'concrete') box(m, WALL, face + 0.62, c - half, c + half, 3.58, 3.63); else if (style === 'hood') round(m, WALL, face + 0.62, c - half, c + half, 3.2, 3.63, 0.12); else { round(m, WALL, face + 0.62, c - half, c + half, 3.35, 3.63, 0.03); if (m === 'walnutPanel') alongWall(m); } }

  B.use({ kind: 'fire', at: [face, c], z: z1, out: [1, 0] });
  // Firebox: dark lining, stones and driftwood on a glowing bed, and two sheets of flame.
  const deep = 1.0, t = 0.06;
  box('firebox', WALL + 0.02, deep, c - f, c + f, z1, z2); box('firebox', deep, face - 0.03, c - f, c + f, z1 - 0.02, z1 + 0.1); box('firebox', deep, face - 0.03, c - f, c + f, z2 - 0.03, z2 + 0.01);
  for (const s of [-1, 1]) box('firebox', deep, face - 0.03, ...[c + s * f, c + s * (f - 0.03)].sort((a, b) => a - b), z1, z2);
  const x1 = face - 0.05, x2 = face + 0.035;
  box(trim, x1, x2, c - f - t, c + f + t, z1 - t, z1 + 0.02); box(trim, x1, x2, c - f - t, c + f + t, z2 - 0.02, z2 + t); for (const s of [-1, 1]) box(trim, x1, x2, ...[c + s * (f + t), c + s * (f - 0.02)].sort((a, b) => a - b), z1, z2);
  const mid = (deep + face) / 2, bed = z1 + 0.1, r = dice(11);
  box('ember', mid - 0.1, mid + 0.1, c - f + 0.22, c + f - 0.22, bed, bed + 0.025);
  for (let i = 0; i < 66; i++) { const q = 0.035 + r() * 0.045, s = new THREE.IcosahedronGeometry(q, 0); s.scale(1, 0.75, 1); s.rotateY(r() * 6); put(r() < 0.3 ? 'ember' : 'char', s, mid - 0.32 + r() * 0.62, c - f + 0.15 + r() * (2 * f - 0.3), bed + 0.02, false); }
  for (let i = 0; i < 5; i++) {
    const y = c - f + 0.5 + (i * (2 * f - 1)) / 4, a = (r() - 0.5) * 1.1, l = 0.34 + r() * 0.14, z = bed + 0.11 + r() * 0.05, x = mid + (r() - 0.5) * 0.2;
    B.beam(G, i % 3 ? 'driftwood' : 'char', [x - Math.sin(a) * l, y - Math.cos(a) * l, z], [x + Math.sin(a) * l, y + Math.cos(a) * l, z + (r() - 0.3) * 0.14], 0.085 + r() * 0.03);
  }
  const sheet = (x, u, tall) => B.decal(G, 'flame', [[c - f + 0.12, bed + 0.012, u, 0], [c + f - 0.12, bed + 0.012, u + 1, 0], [c + f - 0.12, bed + tall, u + 1, 1], [c - f + 0.12, bed + tall, u, 1]].map(([y, z, p, q]) => ({ p: [x, y, z], uv: [p, q] })));
  glow('x', deep + 0.01, [c - f, c + f], [z1, z2], [c, bed + 0.1], 2.6, 1.1, 'fireGlow'); sheet(mid - 0.12, 0, 1.12); sheet(mid + 0.115, 1, 0.85);
  glow('z', bed + 0.004, [deep, face], [c - f, c + f], [mid, c], 1.2, 2.7, 'fireGlow');
  const edge = style === 'plaster' ? face + 0.42 : face;
  glow('z', 0.055, [edge, face + 5], [c - 5.5, c + 5.5], [face, c], 4, 3.9, 'fireGlow'); if (style === 'plaster') glow('z', 0.785, [face, edge], [c - 4.7, c + 4.7], [face, c], 2, 3.4, 'fireGlow');

  sconces();

  // TV, 57 x 32.6 inches.
  const [tw, th] = [2.375, 2.72], tv = face + 0.06;
  round('matteBlack', face - 0.03, tv + 0.1, c - tw, c + tw, low, low + th, 0.02);
  box('screen', tv + 0.095, tv + 0.104, c - tw + 0.025, c + tw - 0.025, low + 0.035, low + th - 0.025); B.use({ kind: 'tv', group: G, at: [tv + 0.118, c], z: low + th / 2 + 0.005, floor: 0, face: [1, 0], w: 2 * tw - 0.05, h: th - 0.06 });

  // Runs the wood grain of the piece added last along the fireplace wall.
  function alongWall(m) {
    const { count, position: p, uv } = B.last(G, m);
    for (let i = 0; i < count; i++) { uv[i * 2] = p[i * 3 + 1] - p[i * 3]; uv[i * 2 + 1] = p[i * 3 + 2]; }
  }

  // Brass wall lights on the far side of each window, in the middle of the wall that is left there.
  function sconces() {
    for (const s of [-1, 1]) {
      const y = c + s * 9.42, z = 5.5; round('brass', WALL, WALL + 0.05, y - 0.13, y + 0.13, z - 0.42, z + 0.42, 0.02);
      B.beam(G, 'brass', [WALL + 0.04, y, z - 0.2], [WALL + 0.32, y, z - 0.2], 0.05); rod('brass', WALL + 0.32, y, z - 0.24, z + 0.02, 0.035);
      lathe('shade', WALL + 0.32, y, z, [[0.23, 0], [0.15, 0.55], [0.145, 0.55], [0.225, 0]]); glow('x', WALL + 0.006, [y - 0.9, y + 0.9], [z - 1.6, z + 2.4], [y, z + 0.35], 0.9, 1.9); B.light('sconce', [WALL + 0.32, y, z + 0.28]);
    }
  }

  // Thin lines of brass on both edges and under the shelf.
  function edged() { for (const s of [-1, 1]) box('brass', face - 0.02, face + 0.02, c + s * w - 0.025, c + s * w + 0.025, 0, HIGH); box('brass', WALL, face + 0.635, c - w - 0.135, c + w + 0.135, 3.335, 3.36); }

  // Real stones, each with its own size, tone and depth, laid in rows that wrap both sides. `uneven` is how much their fronts differ, and `soft` rounds their edges.
  function stones(tones, seed, [h1, h2], [l1, l2], uneven = 0.085, soft = 0) {
    const r = dice(seed), stops = [z1 - 0.06, z2 + 0.06, HIGH], tone = () => tones + Math.floor(r() * 5);
    let z = 0;
    while (z < HIGH - 0.01) {
      const stop = stops.find((s) => s > z + 0.01); let h = h1 + r() * (h2 - h1); if (stop - z - h < h1) h = stop - z > h2 * 1.4 ? (stop - z) / 2 : stop - z;
      const open = z > stops[0] - 0.01 && z < stops[1] - 0.01, spans = open ? [[c - w, c - f - 0.06], [c + f + 0.06, c + w]] : [[c - w, c + w]];
      for (const [a, b] of spans) for (let y = a; y < b - 0.01;) {
        let l = l1 + r() * (l2 - l1); if (b - y - l < l1) l = b - y;
        const e = y === a && a < c - f || y + l > b - 0.01 && b > c + f, m = tone();
        const gap = soft ? 0.016 : 0.006, size = [e ? WALL : face - 0.12, face - 0.035 + r() * uneven, y + gap, y + l - gap, z + gap, z + h - gap]; if (soft) round(m, ...size, soft); else box(m, ...size); B.shiftGrain(G, m, r() * 6, r() * 6);
        y += l;
      }
      z += h;
    }
  }

  // Cut stones in many sizes that lock together, fitted around the opening.
  function cut(tones, seed) {
    const r = dice(seed), a = z1 - 0.06, b = z2 + 0.06, e = f + 0.06, gap = 0.014;
    for (const [u1, u2, p, q] of [[-w, w, 0, a], [-w, -e, a, b], [e, w, a, b], [-w, w, b, HIGH]]) {
      const cols = Math.round((u2 - u1) / 0.25), rows = Math.round((q - p) / 0.19), du = (u2 - u1) / cols, dv = (q - p) / rows;
      for (const [i, j, n, k] of mosaic(cols, rows, r, false, [], 8)) {
        const m = tones + Math.floor(r() * 5), s = u1 + i * du, t = s + n * du, end = s < 0.01 - w || t > w - 0.01;
        box(m, end ? WALL : face - 0.12, face - 0.03 + r() * 0.04, c + s + gap, c + t - gap, p + j * dv + gap, p + (j + k) * dv - gap); B.shiftGrain(G, m, r() * 6, r() * 6);
      }
    }
  }

  // Plaster with rounded corners.
  function smooth(m, top = HIGH) {
    const e = 0.09; around(m, face, e, w, top);
    for (const k of [-1, 1]) { const y = c + k * w; box(m, WALL, face - e, Math.min(y, y - k * e), Math.max(y, y - k * e), 0, top); rod(m, face - e, y - k * e, 0, top, e); }
  }

  // Sweeps in from the shelf and then goes straight up, always wider than the TV. Its front stays flat.
  function hood() {
    const n = 16, rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [2.66 + 0.86 * (1 - t) ** 2.4, 3.5 + t * (HIGH - 3.5)]; }), flat = [], left = [], right = [];
    for (let i = 0; i < n; i++) {
      const [[p, a], [q, b]] = [rows[i], rows[i + 1]], quad = (list, ...[j, k, l, m]) => list.push(j, k, l, j, l, m);
      quad(flat, [face, c + p, a], [face, c - p, a], [face, c - q, b], [face, c + q, b]);
      quad(left, [face, c - p, a], [WALL, c - p, a], [WALL, c - q, b], [face, c - q, b]); quad(right, [WALL, c + p, a], [face, c + p, a], [face, c + q, b], [WALL, c + q, b]);
    }
    for (const list of [flat, left, right]) put('whitePlaster', new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(([x, y, z]) => [x, z, y]), 3)), 0, 0, 0);
  }

  function beside(draw) { draw(c - 4.55, c - 3.2); draw(c + 3.2, c + 4.55); }

  // Upright slats over a dark back, with a line of light where they meet a slab.
  function slats(a, b, low, top, n) {
    const step = (b - a) / n, side = b - a < 2; box('slatBack', WALL, face - 0.2, a, b, low, top);
    for (let i = 0; i < n; i++) { round('slat', face - 0.25, face - 0.06, a + i * step + 0.025, a + (i + 1) * step - 0.025, low, top, 0.012); B.shiftGrain(G, 'slat', i * 0.37 + a, i * 0.9); }
    if (side) box('lamp', face - 0.2, face - 0.19, a < c ? b - 0.02 : a, a < c ? b : a + 0.02, low, top);
  }

  // Flat walnut panels with a dark line between each two.
  function boards(a, b, low, top, n, x) {
    const step = (b - a) / n; box('firebox', WALL, x - 0.03, a + 0.01, b - 0.01, low, top);
    for (let i = 0; i < n; i++) { box('walnutPanel', WALL, x, a + i * step + (i ? 0.012 : 0), a + (i + 1) * step - (i < n - 1 ? 0.012 : 0), low, top); B.shiftGrain(G, 'walnutPanel', i * 1.7 + a, i * 2.3); }
  }

  // Cast panels with open joints and the round marks of the forms.
  function concrete() {
    const gap = 0.012, rows = [0, z1, z2, 3.6, 6.28, HIGH], r = dice(13); around('firebox', face - 0.04, 0.02);
    rows.slice(1).forEach((top, i) => {
      for (const [a, b] of i === 1 ? [[-w, -f], [f, w]] : [[-w, 0], [0, w]]) {
        box('concreteWall', WALL, face, c + a + (a > -w ? gap : 0), c + b - (b < w ? gap : 0), rows[i] + gap, top - (i < 4 ? gap : 0)); B.shiftGrain(G, 'concreteWall', r() * 8, r() * 8);
        if (i !== 1) for (const y of [a + 0.5, b - 0.5]) for (const z of i > 2 ? [rows[i] + 0.45, top - 0.45] : [(rows[i] + top) / 2]) put('firebox', new THREE.CircleGeometry(0.05, 14).rotateY(Math.PI / 2), face + 0.004, c + y, z, false);
      }
    });
  }

  // Glazed 3 x 10 inch tile, standing upright in straight columns, each with its own tone.
  function tiles() {
    const r = dice(41), gap = 0.007, n = 30, step = (2 * w) / n, rows = [0, 0.89, 1.65, 2.41, ...Array.from({ length: 8 }, (_, i) => 2.41 + ((HIGH - 2.41) * (i + 1)) / 8)];
    rows.slice(1).forEach((top, i) => {
      const open = i === 1 || i === 2, tone = () => 'sage' + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) { const a = c - w + k * step; if (!open || Math.abs(a + step / 2 - c) > f) box(tone(), face - 0.03, face, a + gap, a + step - gap, rows[i] + gap, top - gap); }
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const d = (face - 0.03 - WALL) / 4; box(tone(), WALL + k * d + gap, WALL + (k + 1) * d - gap, ...[c + s * w, c + s * (w - 0.03)].sort((a, b) => a - b), rows[i] + gap, top - gap); }
    });
  }

  // Columns, panels and moldings in painted wood around a stone face.
  function woodwork(m, dark, stone) {
    const x = face - 0.06, edge = 2.8; around(stone, face, 0, edge, 3.2); sides((at) => at(m, WALL, x, edge, w, 0, HIGH)); box(m, WALL, x, c - edge, c + edge, 3.2, HIGH);
    // A raised frame with a dark line inside it, which makes the middle look set in.
    const frame = (a, b, p, q, at = x, t = 0.07) => {
      for (const [y1, y2, k, l] of [[a, b, p, p + t], [a, b, q - t, q], [a, a + t, p, q], [b - t, b, p, q]]) box(m, at, at + 0.035, y1, y2, k, l);
      const e = t + 0.02; for (const [y1, y2, k, l] of [[a + t, b - t, q - e, q - t], [a + t, a + e, p + t, q - t], [b - e, b - t, p + t, q - t], [a + t, b - t, p + t, p + e]]) box(dark, at, at + 0.006, y1, y2, k, l);
    };
    sides((at, s) => {
      const post = 2.86, span = (u, v) => [c + s * u, c + s * v].sort((p, q) => p - q); // the columns, from the floor to the ceiling
      at(m, WALL, face + 0.1, post, w, 0, HIGH); at(m, WALL, face + 0.16, post - 0.05, w + 0.06, 0, 0.62); at(dark, WALL, face + 0.145, post - 0.035, w + 0.045, 0.62, 0.635); at(m, WALL, face + 0.13, post - 0.03, w + 0.03, 0.635, 0.69);
      at(m, WALL, face + 0.14, post - 0.04, w + 0.04, 3.14, 3.22); at(dark, WALL, face + 0.11, post - 0.01, w + 0.01, 3.12, 3.14);
      frame(...span(post + 0.13, w - 0.13), 0.85, 2.98, face + 0.1, 0.06); frame(...span(post + 0.13, w - 0.13), 3.34, 3.72, face + 0.1, 0.05); frame(...span(post + 0.13, w - 0.13), 4.68, 8.2, face + 0.1, 0.06);
    });
    at3(3.2, 3.27, 0.06); at3(3.845, 3.98, 0.02, dark); sides((at) => at(dark, WALL, face + 0.125, 2.84, w + 0.02, 3.845, 3.98)); frame(c - 2.66, c + 2.66, 3.34, 3.72); box(dark, x, x + 0.01, c - edge, c + edge, 3.185, 3.2);
    for (let y = c - w + 0.06; y < c + w - 0.1; y += 0.196) box(m, WALL, face + (Math.abs(y + 0.05 - c) > 2.84 ? 0.2 : 0.1), y, y + 0.11, 3.86, 3.97); // small blocks under the mantel
    frame(c - 2.66, c + 2.66, 4.58, 7.6); frame(c - 2.66, c + 2.66, 7.72, 8.2);
    box(dark, WALL, face + 0.11, c - w - 0.01, c + w + 0.01, 8.3, 8.325); // and the crown
    [[8.325, 8.45, 0.14], [8.45, 8.58, 0.2], [8.58, 8.72, 0.29], [8.72, HIGH, 0.38]].forEach(([p, q, d]) => box(m, WALL, face + d, c - w - d + 0.1, c + w + d - 0.1, p, q)); box(dark, WALL, face + 0.3, c - w - 0.2, c + w + 0.2, 8.715, 8.728);
    function at3(p, q, d, paint = m) { box(paint, WALL, face + d, c - 2.86, c + 2.86, p, q); }
  }

  function moldedMantel(m, dark) {
    for (const [p, q, d] of [[3.97, 4.1, 0.24], [4.1, 4.22, 0.36], [4.22, 4.32, 0.5]]) { box(m, WALL, face + d, c - w - d * 0.4, c + w + d * 0.4, p, q); box(dark, WALL, face + d + 0.004, c - w - d * 0.4 - 0.004, c + w + d * 0.4 + 0.004, q - 0.012, q); }
    round(m, WALL, face + 0.62, c - w - 0.26, c + w + 0.26, 4.32, 4.5, 0.03);
  }

  // Level boards up to the ceiling, with slate around the fire and a board on each corner.
  function shiplap() {
    const x = face - 0.05, edge = 2.75, top = 3.1, n = 15, step = HIGH / n; around('slate', face, 0, edge, top); around('casingShade', x - 0.03, 0.02);
    for (let i = 0; i < n; i++) {
      const [p, q] = [i * step, (i + 1) * step - 0.022], part = (a, b, s, t) => t > s && box('casing', WALL, x, a, b, s, t);
      part(c - w, c - edge, p, q); part(c + edge, c + w, p, q); part(c - edge, c + edge, Math.max(p, top), q);
    }
    sides((at) => { at('casing', WALL, face + 0.02, w - 0.28, w + 0.03, 0, HIGH); at('casingShade', WALL, x + 0.003, w - 0.292, w - 0.28, 0, HIGH); at('casing', WALL, face + 0.03, edge, edge + 0.3, 0, top + 0.3); at('casingShade', WALL, x + 0.003, edge + 0.3, edge + 0.312, 0, top + 0.3); });
    box('casing', WALL, face + 0.03, c - edge, c + edge, top, top + 0.3); box('casingShade', WALL, x + 0.003, c - edge - 0.31, c + edge + 0.31, top + 0.3, top + 0.312);
  }

  // Field stones of every shape that fit together: the nearest area around scattered points, drawn in from its joints, with round corners and a full front.
  // `size` is about how large they are, `turn` how round their corners, `high` how far they stand out and how much that differs, and `edge` where their flat front starts.
  function cobbles(tones, seed, { size = [0.86, 0.62], gap = 0.03, turn = 0.16, high = [0.02, 0.07], edge = 0.92, lintel: long = false }) {
    const r = dice(seed), lintel = [c - f - 0.62, c + f + 0.62, z2 + 0.06, z2 + 0.8], hole = [c - f - 0.06, c + f + 0.06, z1 - 0.06, z2 + 0.06];
    const clip = (pts, a, b, k) => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], s = a * p[0] + b * p[1] - k, t = a * q[0] + b * q[1] - k, m = s / (s - t); return [...(s <= 0 ? [p] : []), ...(s * t < 0 ? [[p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m]] : [])]; });
    const field = (u1, u2, place, holes) => {
      const [cw, ch] = size, cols = Math.max(1, Math.round((u2 - u1) / cw)), rows = Math.round(HIGH / ch), du = (u2 - u1) / cols, dv = HIGH / rows, sites = [], out = (u, v, [a, b, p, q]) => Math.max(a - u, u - b, p - v, v - q);
      for (let j = 0; j < rows; j++) for (let i = 0; i <= cols; i++) { const u = u1 + (i + (j % 2 ? 0.5 : 0) + (r() - 0.5) * 0.62) * du, v = (j + 0.5 + (r() - 0.5) * 0.6) * dv; if (u > u1 && u < u2 && holes.every((h) => out(u, v, h) > 0.12)) sites.push([u, v]); }
      for (const [u, v] of sites) {
        let pts = [[u1, 0], [u2, 0], [u2, HIGH], [u1, HIGH]]; for (const [p, q] of sites) if ((p !== u || q !== v) && Math.hypot(p - u, q - v) < 3) pts = clip(pts, p - u, q - v, (p * p + q * q - u * u - v * v) / 2);
        for (const h of holes) { const ways = [[1, 0, h[0], h[0] - u], [-1, 0, -h[1], u - h[1]], [0, 1, h[2], h[2] - v], [0, -1, -h[3], v - h[3]]].sort((a, b) => b[3] - a[3]); if (ways.reduce((left, [a, b, k]) => clip(left, -a, -b, -k), pts).length > 2) pts = clip(pts, ...ways[0].slice(0, 3)); } // only a stone that reaches into the opening is cut
        stone(pts, place);
      }
    };
    const stone = (pts, place) => {
      if (pts.length < 3) return; const mid = [0, 1].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length), far = Math.max(...pts.map((p) => Math.hypot(p[0] - mid[0], p[1] - mid[1]))), k = 1 - gap / Math.max(0.1, far * 0.7); let ring = pts.map((p) => mid.map((m, i) => m + (p[i] - m) * k));
      for (let n = 0; n < 2; n++) ring = ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], t = n ? 0.25 : turn; return [0, 1].map((e) => p.map((v, j) => v + (q[j] - v) * (e ? 1 - t : t))); });
      const h = high[0] + r() * high[1], m = tones + Math.floor(r() * 5), at = (s, d) => ring.map((p) => place(mid[0] + (p[0] - mid[0]) * s, mid[1] + (p[1] - mid[1]) * s, d)), rings = [at(1, -0.1), at(1, h * 0.4), at(edge, h * 0.85), at(edge - 0.22, h + high[1] / 7)], top = place(...mid, h + high[1] / 3.5), list = [], n = ring.length;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (let a = 0; a < 3; a++) list.push(rings[a][i], rings[a + 1][j], rings[a][j], rings[a][i], rings[a + 1][i], rings[a + 1][j]); list.push(rings[3][i], top, rings[3][j]); }
      put(m, new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(([x, y, z]) => [x, z, y]), 3)), 0, 0, 0); B.shiftGrain(G, m, r() * 6, r() * 6);
    };
    field(c - w, c + w, (u, v, d) => [face - 0.03 + d, u, v], long ? [hole, lintel] : [hole]);
    field(WALL, face, (u, v, d) => [u, c - w + 0.03 - d, v], []); field(-face, -WALL, (u, v, d) => [-u, c + w - 0.03 + d, v], []);
    if (long) round(tones + 2, face - 0.2, face + 0.07, lintel[0] + 0.03, lintel[1] - 0.03, lintel[2] + 0.01, lintel[3] - 0.03, 0.04);
  }

  function blocks() {
    const r = dice(5), gap = 0.008, rows = [0, z1, z2, z2 + 1.65, z2 + 3.3, z2 + 4.95, HIGH];
    for (let i = 0; i < rows.length - 1; i++) {
      const cuts = i === 1 ? [[c - w, c - f], [c + f, c + w]] : (i % 2 ? [-w, -w / 3, w / 3, w] : [-w, -w / 1.6, 0, w / 1.6, w]).map((v) => c + v).flatMap((v, n, all) => (n ? [[all[n - 1], v]] : []));
      for (const [a, b] of cuts) { box('travertine', WALL, face, a + gap, b - gap, rows[i] + gap, rows[i + 1] - gap); B.shiftGrain(G, 'travertine', r() * 8, r() * 8); }
    }
  }
}
