import * as THREE from 'three';
import { canvas, rnd, reseed, shade } from './art.js';
import { FLOOR0, FLOOR2 } from './plan.js';

// The tile on the floors that aren't hardwood. One style goes everywhere, and each room can have its own. Each room has its own material, so a change only repaints.
export const FLOOR_TILES = {
  'Stone': [['square', 'Light gray squares'], ['marble', 'White marble, large'], ['limestone', 'Warm limestone, large'], ['travertine', 'Travertine, 12" x 24"'], ['slate', 'Charcoal slate, 12" x 24"'], ['linear', 'Gray with fine lines, 12" x 24"'], ['terrazzo', 'Terrazzo']],
  'Pattern': [['checker', 'Black and white checkerboard'], ['checkerSoft', 'Taupe and cream checkerboard'], ['herringbone', 'White marble herringbone'], ['basket', 'Marble basketweave'], ['octagon', 'White octagons, black dots'], ['cementBlue', 'Patterned cement, blue'], ['cementGray', 'Patterned cement, gray']],
  'Small and shaped': [['hexSmall', 'Small white hexagons'], ['hexLarge', 'Large gray hexagons'], ['penny', 'White penny rounds'], ['green', 'Handmade green squares']],
  'Warm': [['wood', 'Wood look planks'], ['terracotta', 'Terracotta squares'], ['terracottaHex', 'Terracotta hexagons'], ['brick', 'Brick herringbone']],
};
export const TILE_ROOMS = { tileGuest: ['Guest bath', 26, 31.8, 0], tileMud: ['Mud room', 42.6, 12, 0], tileMaster: ['Master bath', 22.5, 9.6, FLOOR2], tileBath2: ['Bath 2', 52.6, 16.2, FLOOR2], tileBath3: ['Bath 3', 27.3, 35.2, FLOOR2], tileBath4: ['Bath 4', 5.7, 34.2, FLOOR2], tileLaundry: ['Laundry', 43.6, 28.8, FLOOR2], tileBasement: ['Bath 5', 4, 35.6, FLOOR0] };
export const TILE_VIEWS = Object.entries({ ...TILE_ROOMS, floorTile: TILE_ROOMS.tileMaster }).map(([id, [, x, y, z]]) => ({ id, level: z ? (z > 0 ? '2' : '0') : '1', at: [x, y, z], from: [x, y + 3.5, z + 13] }));
export const tileFor = (options, room) => (options[room] === 'same' ? options.floorTile : options[room]);

// ---- Drawing. Everything is in feet, on a sheet that repeats. ----
const tone = (hex, by = 0.05) => shade(hex, 1 - by + rnd() * 2 * by), PX = 1024;
const sheet = (w, h, grout, draw) => ({ ft: [w, h], picture: canvas(PX, Math.round((PX * h) / w), (g, W, H) => { g.fillStyle = grout; g.fillRect(0, 0, W, H); g.scale(W / w, H / h); draw(g, w, h); }) });
const path = (g, points) => { g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
// One piece of stone, `points` around it, with soft clouds and veins.
function stone(g, points, hex, { veins = 0, vein = '#8d8f92', clouds = 0, cloud = '#b9b6b0', pits = 0, by = 0.03, grain, lines = 0 } = {}) {
  g.save(); path(g, points); g.clip(); g.fillStyle = tone(hex, by); const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, size = Math.max(w, h); g.fillRect(x, y, w, h);
  for (let i = 0; i < clouds; i++) { const a = x + rnd() * w, b = y + rnd() * h, r = size * (0.15 + rnd() * 0.3), f = g.createRadialGradient(a, b, 0, a, b, r); f.addColorStop(0, `${cloud}55`); f.addColorStop(1, `${cloud}00`); g.fillStyle = f; g.fillRect(x, y, w, h); }
  for (let i = 0; i < lines; i++) { const b = y + rnd() * h, a = x + (rnd() * 1.4 - 0.4) * w; g.strokeStyle = shade(hex, rnd() < 0.55 ? 0.68 + rnd() * 0.22 : 1.1 + rnd() * 0.3); g.globalAlpha = 0.1 + rnd() * 0.32; g.lineWidth = 0.004 + rnd() ** 2 * 0.036; g.beginPath(); g.moveTo(a, b); g.lineTo(a + w * (0.4 + rnd()), b + (rnd() - 0.5) * 0.006); g.stroke(); }
  if (grain) for (let i = 0; i < 26; i++) { const b = y + rnd() * h, k = (rnd() - 0.5) * 0.05; g.strokeStyle = shade(hex, rnd() < 0.7 ? 0.6 : 1.25); g.globalAlpha = 0.12 + rnd() * 0.25; g.lineWidth = 0.003 + rnd() * 0.01; g.beginPath(); g.moveTo(x, b); g.bezierCurveTo(x + w * 0.3, b + k, x + w * 0.6, b - k, x + w, b + k / 2); g.stroke(); }
  g.lineCap = 'round'; for (let i = 0; i < veins; i++) { const turn = 0.5 + rnd() * 0.6; let a = x + rnd() * w - Math.cos(turn) * size * 0.6, b = y + rnd() * h - Math.sin(turn) * size * 0.6; g.strokeStyle = vein; g.globalAlpha = 0.18 + rnd() * 0.35; g.lineWidth = size * (0.004 + rnd() * 0.012); g.beginPath(); g.moveTo(a, b); for (let k = 0; k < 12; k++) { a += Math.cos(turn + (rnd() - 0.5) * 1.3) * size * 0.11; b += Math.sin(turn + (rnd() - 0.5) * 1.3) * size * 0.11; g.lineTo(a, b); } g.stroke(); }
  g.globalAlpha = 0.3; g.fillStyle = shade(hex, 0.55); for (let i = 0; i < pits; i++) { g.beginPath(); g.ellipse(x + rnd() * w, y + rnd() * h, 0.004 + rnd() * 0.02, 0.003 + rnd() * 0.004, 0, 0, 7); g.fill(); }
  g.restore();
}
const box = (x, y, w, h, gap) => [[x + gap, y + gap], [x + w - gap, y + gap], [x + w - gap, y + h - gap], [x + gap, y + h - gap]];
// Rows of tiles `w` x `h`. Every other row is moved over by `shift`. `at(i, j)` gives the color.
const rows = (across, down, w, h, grout, at, look, gap = 0.008, shift = 0) => sheet(across * w, down * h, grout, (g, W) => { for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) { const x = i * w + (j % 2) * shift; if (x + w > W + 1e-6) { g.save(); g.beginPath(); g.rect(0, j * h, W, h); g.clip(); stone(g, box(x, j * h, w, h, gap), at(i, j), look); stone(g, box(x - W, j * h, w, h, gap), at(i, j), look); g.restore(); } else stone(g, box(x, j * h, w, h, gap), at(i, j), look); } });
// Blocks one by four, laid in steps. The pattern repeats every eight squares.
const zigzag = (unit, grout, hexes, look, gap = 0.006) => sheet(16 * unit, 16 * unit, grout, (g) => { const lay = (x, y, w, h) => { const hex = hexes[Math.floor(rnd() * hexes.length)], [a, b] = [((x % 16) + 16) % 16, ((y % 16) + 16) % 16]; for (const u of a + w > 16 ? [a, a - 16] : [a]) for (const v of b + h > 16 ? [b, b - 16] : [b]) stone(g, box(u * unit, v * unit, w * unit, h * unit, gap), hex, look); }; for (let y = 0; y < 16; y++) for (let k = 0; k < 2; k++) { lay(y + k * 8, y, 4, 1); lay(y + k * 8, y + 1, 1, 4); } });
// Hexagons `flat` ft across.
const hexagons = (flat, across, down, grout, hex, look, gap = 0.008) => { const step = (flat * 1.5) / Math.sqrt(3), r = (flat - gap * 2) / Math.sqrt(3); return sheet(across * flat, down * step, grout, (g) => { const tones = Array.from({ length: across * down }, () => tone(hex, look?.by ?? 0.03)); for (let j = -1; j <= down; j++) for (let i = -1; i <= across; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * flat, y = j * step; stone(g, Array.from({ length: 6 }, (_, k) => { const a = (k + 0.5) * (Math.PI / 3); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), tones[((j + down) % down) * across + ((i + across) % across)], { ...look, by: 0 }); } }); };
const disc = (g, x, y, r, hex) => { g.fillStyle = hex; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// 8" tiles whose corners meet in circles, with a star in the middle.
const cement = (light, dark, mid) => sheet(8 / 3, 8 / 3, shade(light, 0.8), (g) => {
  const s = 2 / 3; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const k = 0.96 + rnd() * 0.06, [x, y] = [i * s, j * s], [a, b] = [x + s / 2, y + s / 2]; g.save(); path(g, box(x, y, s, s, 0.004)); g.clip(); g.fillStyle = shade(light, k); g.fillRect(x, y, s, s);
    for (const [u, v] of [[0, 0], [s, 0], [s, s], [0, s]]) { disc(g, x + u, y + v, s * 0.34, shade(dark, k)); disc(g, x + u, y + v, s * 0.26, shade(light, k)); disc(g, x + u, y + v, s * 0.17, shade(mid, k)); }
    for (let n = 0; n < 8; n++) { const t = (n * Math.PI) / 4, far = n % 2 ? s * 0.2 : s * 0.42, wide = 0.42; g.fillStyle = shade(n % 2 ? mid : dark, k); path(g, [[a, b], [a + Math.cos(t - wide) * far * 0.45, b + Math.sin(t - wide) * far * 0.45], [a + Math.cos(t) * far, b + Math.sin(t) * far], [a + Math.cos(t + wide) * far * 0.45, b + Math.sin(t + wide) * far * 0.45]]); g.fill(); }
    disc(g, a, b, s * 0.07, shade(light, k)); g.restore();
  }
});
const MARBLE = { veins: 5, clouds: 3, vein: '#86847f', cloud: '#bfbab0' }, DRAWN = {
  square: [() => rows(4, 4, 1, 1, shade('#cdd2d2', 0.75), () => '#cdd2d2', { by: 0.05 }, 0.023), 0.4],
  marble: [() => rows(3, 3, 2, 2, '#b9babb', () => '#e2ded6', { ...MARBLE, veins: 7 }, 0.006), 0.25],
  limestone: [() => rows(3, 3, 2, 2, '#a99d88', () => '#cdbfa6', { clouds: 6, cloud: '#a8977a', pits: 40 }, 0.007), 0.6],
  travertine: [() => rows(3, 4, 2, 1, '#a08e73', () => '#cbb594', { clouds: 4, cloud: '#a88c66', pits: 90, by: 0.06 }, 0.007, 1), 0.5],
  slate: [() => rows(3, 4, 2, 1, '#2b2d2f', () => '#4a4e51', { clouds: 7, cloud: '#6e7678', veins: 2, vein: '#7c8486', by: 0.14 }, 0.01, 1), 0.7],
  linear: [() => rows(2, 4, 2, 1, '#aca69c', () => '#625b53', { lines: 150, by: 0.05 }, 0.007), 0.5],
  terrazzo: [() => sheet(4, 4, '#a9a69f', (g) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.save(); path(g, box(i * 2, j * 2, 2, 2, 0.005)); g.clip(); g.fillStyle = '#d6d2c9'; g.fillRect(i * 2, j * 2, 2, 2); for (let n = 0; n < 900; n++) { const x = i * 2 + rnd() * 2, y = j * 2 + rnd() * 2, r = 0.008 + rnd() ** 2 * 0.04, t = rnd() * 6; g.fillStyle = ['#8d8a83', '#5d5f60', '#b9a68a', '#a9765a', '#f0ede6', '#7f8f8a'][Math.floor(rnd() * 6)]; path(g, [0, 1, 2, 3, 4].map((k) => [x + Math.cos(t + k * 1.26) * r * (0.6 + rnd() * 0.5), y + Math.sin(t + k * 1.26) * r * (0.6 + rnd() * 0.5)])); g.fill(); } g.restore(); } }), 0.35],
  checker: [() => rows(4, 4, 1, 1, '#8b8c8c', (i, j) => ((i + j) % 2 ? '#26282a' : '#dddeda'), { veins: 2, vein: '#8e9497' }, 0.005), 0.3],
  checkerSoft: [() => rows(4, 4, 4 / 3, 4 / 3, '#a59a89', (i, j) => ((i + j) % 2 ? '#9c8b77' : '#d9d0bf'), { clouds: 3, cloud: '#b8a78e', veins: 2, vein: '#cdbfa8' }, 0.005), 0.4],
  herringbone: [() => zigzag(3 / 16, '#aaa8a2', ['#e2ded6', '#d8d4cb', '#cbc7be'], { veins: 2, vein: '#8b8983', clouds: 1, cloud: '#bdb8ae' }), 0.3],
  basket: [() => sheet(3, 3, '#a3a5a6', (g) => { const s = 0.25; for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) for (const k of [0, 1]) { const at = (k * s) / 2; stone(g, (i + j) % 2 ? box(i * s, j * s + at + 0.012, s, s / 2 - 0.024, 0.005) : box(i * s + at + 0.012, j * s, s / 2 - 0.024, s, 0.005), k ? '#bbb7ae' : '#e1ddd5', { veins: 1, by: 0.05 }); } }), 0.3],
  octagon: [() => sheet(4, 4, '#a7a8a6', (g) => { const s = 2 / 3, c = 0.17, e = 0.006, d = c - 0.014; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const [x, y] = [i * s, j * s]; stone(g, [[x + c, y + e], [x + s - c, y + e], [x + s - e, y + c], [x + s - e, y + s - c], [x + s - c, y + s - e], [x + c, y + s - e], [x + e, y + s - c], [x + e, y + c]], '#dcddd9', { by: 0.02 }); } for (let j = 0; j <= 6; j++) for (let i = 0; i <= 6; i++) stone(g, [[i * s - d, j * s], [i * s, j * s - d], [i * s + d, j * s], [i * s, j * s + d]], '#26282a', { by: 0 }); }), 0.35],
  cementBlue: [() => cement('#d8d8d2', '#2f4d6b', '#7f9db3'), 0.7], cementGray: [() => cement('#d9d6ce', '#585b5d', '#a5a39d'), 0.7],
  hexSmall: [() => hexagons(1 / 6, 18, 20, '#a9aaa7', '#dcddd9', {}, 0.006), 0.35], hexLarge: [() => hexagons(2 / 3, 6, 6, '#8d8f8f', '#aeb1b0', { clouds: 3, cloud: '#8d9294', by: 0.06 }), 0.55],
  penny: [() => { const s = 1 / 12, step = (s * Math.sqrt(3)) / 2; return sheet(24 * s, 28 * step, '#a3a5a3', (g) => { for (let j = 0; j <= 28; j++) for (let i = 0; i <= 24; i++) disc(g, (i + (j % 2) / 2) * s, j * step, s * 0.45, '#dfe0dc'); }); }, 0.3],
  green: [() => rows(12, 12, 1 / 3, 1 / 3, '#a9a893', () => '#5e7866', { clouds: 2, cloud: '#86a08d', by: 0.16 }, 0.006), 0.2],
  wood: [() => rows(2, 8, 4, 2 / 3, '#5f4d3c', () => '#9a7d60', { by: 0.12, grain: true }, 0.005, 4 / 3), 0.55],
  terracotta: [() => rows(5, 5, 1, 1, '#b3a48e', () => '#a9674a', { clouds: 5, cloud: '#c78b66', by: 0.09 }, 0.014), 0.75], terracottaHex: [() => hexagons(2 / 3, 6, 6, '#b3a48e', '#a9674a', { clouds: 3, cloud: '#c78b66', by: 0.1 }, 0.014), 0.75],
  brick: [() => zigzag(1 / 6, '#a59a88', ['#8d5443', '#9b6350', '#7d4a3d', '#a56e58'], { clouds: 2, cloud: '#6b3f34', by: 0.06 }, 0.01), 0.8],
};
export function floorTile(style) { reseed(); const [draw, rough] = DRAWN[style]; return { ...draw(), rough }; }
