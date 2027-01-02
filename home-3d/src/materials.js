import * as THREE from 'three';
import { christmasMaterials } from './christmas.js';
import { FLOOR0, FLOOR2, GARAGE_FLOOR, GRADE, STREET } from './plan.js';
import { canvas, drawNow, rnd, reseed, shade } from './art.js';
import { siding, BASE } from './siding.js';
import { mosaic } from './stonework.js';
import { floorTile, TILE_ROOMS } from './floortile.js';

const over = (a, b) => new THREE.Color().setRGB(a.r / b.r, a.g / b.g, a.b / b.b);

// Texture that covers `ft` = [width, height] feet of surface.
function tex(c, ft, aniso) {
  const t = new THREE.CanvasTexture(c); t.picture = c; Object.defineProperty(t.source, 'data', { get: () => drawNow(c) }); // drawn when the graphics card first asks for it
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / ft[0], 1 / ft[1]);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  return t;
}

// `tones` are the brick colors, mixed at random.
const brick = (tones, mortar) => canvas(512, 512, (g, w, h) => {
  g.fillStyle = mortar; g.fillRect(0, 0, w, h);
  const rows = 24, cols = 8, rh = h / rows, cw = w / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw + (r % 2 ? cw / 2 : 0); g.fillStyle = shade(tones[Math.floor(rnd() * tones.length)], 0.86 + rnd() * 0.28);
    g.fillRect(x + 2, r * rh + 1.6, cw - 4, rh - 3.2); if (x + cw > w) g.fillRect(x - w + 2, r * rh + 1.6, cw - 4, rh - 3.2);
  }
});
const brickTones = (tones) => canvas(64, 64, (g) => { for (let i = 0; i < 64; i++) { g.fillStyle = shade(tones[Math.floor(rnd() * tones.length)], 0.86 + rnd() * 0.28); g.fillRect((i % 8) * 8, (i >> 3) * 8, 8, 8); } }); // 64 plain squares, one per foot
// Stone walls that are drawn flat, in the same pattern as `stonework.js` builds. Covers 8 x 4 ft.
const ashlar = (col) => canvas(1024, 512, (g, w, h) => {
  const cols = 36, rows = 30, cw = w / cols, rh = h / rows; g.fillStyle = shade(col, 0.5); g.fillRect(0, 0, w, h);
  for (const [c, r, a, b] of mosaic(cols, rows, rnd, true)) {
    const x = c * cw + 3, y = h - (r + b) * rh + 3, l = a * cw - 6, t = b * rh - 6, tone = shade(col, 0.76 + rnd() * 0.32), round = [0, 1, 2, 3].map(() => Math.min(11, t * 0.4) * (0.5 + rnd() * 0.5));
    for (const o of c + a > cols ? [0, -w] : [0]) { const f = g.createLinearGradient(0, y, 0, y + t); f.addColorStop(0, 'rgba(255,255,255,.12)'); f.addColorStop(0.15, 'rgba(255,255,255,0)'); f.addColorStop(0.85, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.18)'); g.beginPath(); g.roundRect(x + o, y, l, t, round); g.fillStyle = tone; g.fill(); g.fillStyle = f; g.fill(); }
  }
});
// The 16 tones of the raised stones, one to a square, with soft mottling and grit.
const stoneTones = (col) => canvas(1024, 1024, (g, w) => {
  const k = w / 4;
  for (let i = 0; i < 16; i++) {
    g.save(); g.beginPath(); g.rect((i % 4) * k, (i >> 2) * k, k, k); g.clip(); g.translate((i % 4) * k, (i >> 2) * k); g.fillStyle = shade(col, 0.78 + ((i * 7) % 16) * 0.021); g.fillRect(0, 0, k, k);
    for (let n = 0; n < 40; n++) { const x = rnd() * k, y = rnd() * k, r = 14 + rnd() * 44, f = g.createRadialGradient(x, y, 0, x, y, r), c = rnd() < 0.5 ? '255,240,214' : '60,48,34'; f.addColorStop(0, `rgba(${c},.09)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let n = 0; n < 900; n++) { g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${rnd() * 0.1})` : `rgba(0,0,0,${rnd() * 0.12})`; g.fillRect(rnd() * k, rnd() * k, 1 + rnd() * 5, 1 + rnd() * 2); }
    g.restore();
  }
});
const shingle = (col) => canvas(512, 512, (g, w, h) => {
  const rows = 14, rh = h / rows; for (let r = 0; r < rows; r++) { let x = -20; while (x < w) { const k = 22 + rnd() * 34; g.fillStyle = shade(col, 0.72 + rnd() * 0.5); g.fillRect(x, r * rh, k, rh); x += k; } g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, r * rh, w, 3); }
});
// Smooth metal, shaded along both sides of the raised seams that `house.js` builds.
const sheets = (col) => canvas(384, 64, (g, w, h) => {
  const k = w / 3; for (let i = 0; i < 3; i++) { const f = g.createLinearGradient(i * k, 0, (i + 1) * k, 0); for (const [at, tone] of [[0, 0.62], [0.08, 0.92], [0.5, 1.02], [0.92, 0.96], [1, 0.7]]) f.addColorStop(at, shade(col, tone)); g.fillStyle = f; g.fillRect(i * k, 0, k, h); }
});
// Hardwood boards, mixing paler and darker wood as hickory does. Covers 20 ft of length and a whole number of boards.
const BOARD_TONES = ['#ccae86', '#c6a67b', '#bf9b70', '#b78f64', '#ac8359', '#a0764e', '#946a44'].map((t) => over(new THREE.Color(t), new THREE.Color('#b78f64')));
// Painted boards hide nearly all of the grain. With `vinyl` they are the basement's luxury vinyl planks in the same tones: all 5 ft long, printed without knots, with beveled edges.
const boards = (hex, vary, rows, wood = true, vinyl = false) => canvas(2048, 2048, (g, w, h) => {
  const base = new THREE.Color(hex), k = h / rows, ft = w / 20;
  const tones = BOARD_TONES.map((t) => `#${new THREE.Color(1, 1, 1).lerp(t, vary).multiply(base).getHexString()}`);
  const board = (l) => canvas(Math.ceil(l), Math.ceil(k), (b, bw) => {
    const t = Math.min(tones.length - 1, Math.floor(rnd() * rnd() * 9)), col = shade(tones[t], 0.95 + rnd() * 0.1);
    b.fillStyle = col; b.fillRect(0, 0, bw, k);
    const streak = (y, tall, color, alpha) => {
      const p = rnd() * 6, amp = 2 + rnd() * 5, f = 0.004 + rnd() * 0.008;
      b.globalAlpha = wood ? alpha : alpha * 0.2; b.strokeStyle = color; b.lineWidth = tall; b.beginPath();
      for (let x = -10; x <= bw + 10; x += 10) b.lineTo(x, y + Math.sin(x * f + p) * amp);
      b.stroke();
    };
    if (rnd() < 0.35 && wood) streak(rnd() * k, k * (0.25 + rnd() * 0.35), t < 3 ? tones[5] : tones[1], 0.4); // heartwood and sapwood in one board
    for (let n = 0; n < k / 5; n++) streak(rnd() * k, 0.8 + rnd() * 2.4, shade(col, rnd() < 0.75 ? 0.68 : 1.18), 0.16 + rnd() * 0.24);
    if (!vinyl && rnd() < 0.22 && wood) {
      const x = bw * (0.15 + rnd() * 0.7), y = k * (0.25 + rnd() * 0.5), r = Math.min(k / 12, 3 + rnd() * 5);
      for (const [s, a] of [[2.6, 0.18], [1.7, 0.3], [1, 0.75]]) { b.globalAlpha = a; b.fillStyle = shade(col, 0.16); b.beginPath(); b.ellipse(x, y, r * s * 0.8, r * s, 0, 0, 7); b.fill(); }
    }
    b.globalAlpha = 0.55; b.fillStyle = shade(col, 0.1); b.fillRect(0, k - 2, bw, 2); b.fillRect(bw - 1.5, 0, 1.5, k);
    if (vinyl) { b.globalAlpha = 0.3; b.fillStyle = shade(col, 1.35); b.fillRect(0, 0, bw, 2.5); b.fillRect(0, 0, 2.5, k); b.fillStyle = shade(col, 0.45); b.fillRect(0, k - 5, bw, 3); b.fillRect(bw - 4.5, 0, 3, k); }
  });
  let joint = 0; // of the row before, which a vinyl row's joints stay 14" away from
  for (let r = 0; r < rows; r++) {
    const start = vinyl ? (joint = (joint + (1.2 + rnd() * 2.6) * ft) % (5 * ft)) : rnd() * w;
    for (let x = 0; x < w;) {
      let l = vinyl ? 5 * ft : (2.5 + rnd() * 4.5) * ft; if (w - x - l < 2.5 * ft) l = w - x;
      const c = board(l), at = (start + x) % w; g.drawImage(c, at, r * k, l, k); if (at + l > w) g.drawImage(c, at - w, r * k, l, k);
      x += l;
    }
  }
});
// Solid wood for the stair treads: six planks, 10 ft long and 1.2 ft wide, each a slightly different tone with unbroken grain.
const TREAD_TONES = [1, 0.88, 1.07, 0.93, 1.02, 0.84];
const treads = (hex, wood = true) => canvas(2048, 1536, (g, w, h) => {
  const k = h / TREAD_TONES.length;
  TREAD_TONES.forEach((tone, n) => {
    const col = shade(hex, tone);
    g.save(); g.beginPath(); g.rect(0, n * k, w, k); g.clip(); g.globalAlpha = 1; g.fillStyle = col; g.fillRect(0, n * k, w, k);
    const streak = (tall, color, alpha) => {
      const y = (n + rnd()) * k, p = rnd() * 6, q = rnd() * 6, amp = 3 + rnd() * 9, f = (Math.PI * 2) / w;
      g.globalAlpha = wood ? alpha : alpha * 0.2; g.strokeStyle = color; g.lineWidth = tall; g.beginPath();
      for (let x = -16; x <= w + 16; x += 16) g.lineTo(x, y + Math.sin(x * f + p) * amp + Math.sin(x * f * 3 + q) * amp * 0.35);
      g.stroke();
    };
    for (let i = 0; i < 5; i++) streak(20 + rnd() * 50, shade(col, i % 2 ? 0.88 : 1.1), 0.22);
    for (let i = 0; i < 75; i++) streak(0.8 + rnd() * 2.6, shade(col, rnd() < 0.75 ? 0.66 : 1.2), 0.14 + rnd() * 0.24);
    g.restore();
  });
});
const tile = (col, n = 4) => canvas(256, 256, (g, w) => { g.fillStyle = shade(col, 0.75); g.fillRect(0, 0, w, w); const k = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade(col, 0.95 + rnd() * 0.1); g.fillRect(i * k + 1.5, j * k + 1.5, k - 3, k - 3); } });
// Pegboard, one foot square with a hole every inch.
const pegs = (col) => canvas(384, 384, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = shade(col, 0.32); for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { g.beginPath(); g.arc((i + 0.5) * w / 12, (j + 0.5) * h / 12, 4.5, 0, 7); g.fill(); } });

const speckle = (col, amt, n = 9000) => canvas(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = shade(col, 1 - amt + rnd() * amt * 2); g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } });

// Epoxy floor with vinyl flakes from a photo of the owner's, 3 ft square: angular chips about 1/4" to 5/8" long that nearly cover the tan coat. Each color has its share of them. Those over an edge are drawn again on the other side.
const FLAKES = [['#947b52', 30], ['#a58c62', 15], ['#a07a48', 8], ['#7d5836', 15], ['#643f26', 8], ['#3f2a19', 6], ['#120e0b', 10], ['#cdbb98', 9], ['#dcd2bf', 4]];
const flakes = () => canvas(1024, 1024, (g, w) => {
  g.fillStyle = '#8a7048'; g.fillRect(0, 0, w, w); const bag = FLAKES.flatMap(([c, n]) => Array(n).fill(c)), edge = 14;
  for (let i = 0; i < 14000; i++) {
    const x = rnd() * w, y = rnd() * w, r = 4 + rnd() * 5, turn = rnd() * 6.28, long = 1 + rnd() * 0.35, n = 4 + Math.floor(rnd() * 3), chip = Array.from({ length: n }, (_, k) => { const a = ((k + rnd() * 0.7) / n) * 6.28, q = r * (0.7 + rnd() * 0.45), u = Math.cos(a) * q * long, v = (Math.sin(a) * q) / long; return [u * Math.cos(turn) - v * Math.sin(turn), u * Math.sin(turn) + v * Math.cos(turn)]; });
    g.fillStyle = shade(bag[Math.floor(rnd() * bag.length)], 0.9 + rnd() * 0.2);
    for (const a of x < edge ? [x, x + w] : x > w - edge ? [x, x - w] : [x]) for (const b of y < edge ? [y, y + w] : y > w - edge ? [y, y - w] : [y]) { g.beginPath(); for (const [u, v] of chip) g.lineTo(a + u, b + v); g.fill(); }
  }
});

// Exposed aggregate concrete, 4 ft square: pebbles about 1/4" to 1/2" long, which `paint` tints from their average, `PEBBLE`. Those over an edge are drawn again on the other side, so it repeats cleanly.
const PEBBLE = '#8c8b88';
const pebbles = () => canvas(1024, 1024, (g, w) => {
  const tones = ['#9b9a97', '#8a8a88', '#adaba6', '#777879', '#a39b8e', '#c4c1ba', '#62656a', '#8f867a']; g.fillStyle = '#74736f'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 21000; i++) {
    const x = rnd() * w, y = rnd() * w, r = 2.4 + rnd() * 2.8, flat = 0.6 + rnd() * 0.35, turn = rnd() * 3.14; g.fillStyle = shade(tones[Math.floor(rnd() * tones.length)], 0.88 + rnd() * 0.24);
    for (const a of x < 6 ? [x, x + w] : x > w - 6 ? [x, x - w] : [x]) for (const b of y < 6 ? [y, y + w] : y > w - 6 ? [y, y - w] : [y]) { g.beginPath(); g.ellipse(a, b, r, r * flat, turn, 0, 7); g.fill(); }
  }
});

// Straight-grained oak, 4 ft wide and 8 ft along the grain. Everything is drawn twice across the edges, so it repeats cleanly.
const oak = (col) => canvas(1024, 2048, (g, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  const streak = (x, wide, color, alpha) => {
    const p = rnd() * 6, amp = 2 + rnd() * 7, n = 1 + Math.floor(rnd() * 3);
    g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = wide;
    for (const o of [-w, 0, w]) { g.beginPath(); for (let y = 0; y <= h; y += 32) g.lineTo(x + o + Math.sin((y / h) * n * Math.PI * 2 + p) * amp, y); g.stroke(); }
  };
  for (let i = 0; i < 46; i++) streak(rnd() * w, 14 + rnd() * 60, shade(col, rnd() < 0.55 ? 0.8 : 1.16), 0.14);
  for (let i = 0; i < 420; i++) streak(rnd() * w, 0.7 + rnd() * 2, shade(col, rnd() < 0.8 ? 0.62 : 1.25), 0.12 + rnd() * 0.22);
  g.fillStyle = shade(col, 0.4);
  for (let i = 0; i < 5200; i++) { g.globalAlpha = 0.1 + rnd() * 0.2; g.fillRect(rnd() * w, rnd() * h, 1.2, 8 + rnd() * 34); }
});
// Warm cream stone with long, soft gold and gray veins. Repeats every 14 ft.
// Stone with soft clouds and veins, drawn as if 2048 wide whatever its `size`.
const quartzite = (col, clouds = ['#b7a07a', '#e6dccb'], veins = ['#86683c', '#746c5e'], size = 2048) => canvas(size, size, (g, w, h) => {
  if (size !== 2048) { g.scale(size / 2048, size / 2048); w = h = 2048; }
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  const tiled = (draw) => { for (const x of [-w, 0, w]) for (const y of [-h, 0, h]) { g.save(); g.translate(x, y); draw(); g.restore(); } };
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w, y = rnd() * h, r = 90 + rnd() * 260, a = rnd() * 3, c = new THREE.Color(clouds[rnd() < 0.5 ? 0 : 1]).getHexString();
    tiled(() => { g.translate(x, y); g.rotate(a); g.scale(1, 0.4); const f = g.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, '#' + c + '55'); f.addColorStop(1, '#' + c + '00'); g.fillStyle = f; g.fillRect(-r, -r, 2 * r, 2 * r); });
  }
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 17; i++) {
    const main = i < 7, pts = [[rnd() * w, rnd() * h]]; let a = 0.5 + rnd() * 0.7 + (rnd() < 0.25 ? 1.3 : 0);
    for (let n = 0; n < (main ? 46 : 20); n++) { a += (rnd() - 0.5) * 0.42; const [x, y] = pts.at(-1); pts.push([x + Math.cos(a) * 40, y + Math.sin(a) * 40]); }
    const color = veins[rnd() < 0.6 ? 0 : 1], wide = main ? 3 + rnd() * 3 : 1.4;
    for (const [k, alpha] of [[7, 0.05], [3, 0.1], [1, main ? 0.4 : 0.28]]) tiled(() => {
      g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = wide * k; g.beginPath(); g.moveTo(...pts[0]);
      for (let n = 1; n < pts.length - 1; n++) g.quadraticCurveTo(...pts[n], (pts[n][0] + pts[n + 1][0]) / 2, (pts[n][1] + pts[n + 1][1]) / 2);
      g.stroke();
    });
  }
});
// Polished stone full of small crystals.
const granite = (col, tones) => canvas(1024, 1024, (g, w) => {
  g.fillStyle = col; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 42000; i++) { const r = 2 + rnd() * rnd() * 9, x = rnd() * w, y = rnd() * w, a = rnd() * 3, t = tones[Math.floor(rnd() * tones.length)]; g.fillStyle = t; g.globalAlpha = 0.35 + rnd() * 0.5; for (const o of x < 12 ? [0, w] : x > w - 12 ? [0, -w] : [0]) { g.beginPath(); g.ellipse(x + o, y, r, r * (0.45 + rnd() * 0.4), a, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
});
// Marble tile 3 x 12 inches, laid in a herringbone that points up. Covers 2.83 x 2.83 ft, after which the pattern repeats.
const herringbone = (tones, grout) => canvas(1024, 1024, (g, w) => {
  const k = w / (8 * Math.SQRT2); g.fillStyle = grout; g.fillRect(0, 0, w, w); // `k` is the width of a tile
  for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) for (const [x, y, a, b] of [[0, 0, 4, 1], [0, 1, 1, 4]]) {
    const u = x + 4 * i + j, v = y - 4 * i + j, tone = shade(tones[Math.floor(rnd() * tones.length)], 0.95 + rnd() * 0.07), veins = Array.from({ length: 2 }, () => [rnd(), rnd(), rnd() - 0.5, rnd()]);
    for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) {
      g.save(); g.translate(dx, dy); g.rotate(-Math.PI / 4); g.scale(k, k); g.beginPath(); g.rect(u + 0.03, v + 0.03, a - 0.06, b - 0.06); g.fillStyle = tone; g.fill(); g.clip();
      for (const [p, q, tilt, alpha] of veins) { g.globalAlpha = 0.1 + alpha * 0.3; g.strokeStyle = '#85888e'; g.lineWidth = 0.05 + alpha * 0.06; g.beginPath(); g.moveTo(u + a * p - 1, v + b * q - 1 - tilt); g.quadraticCurveTo(u + a * p, v + b * q + tilt * 0.6, u + a * p + 1, v + b * q + 1); g.stroke(); }
      g.restore();
    }
  }
});
const brushed = (col) => canvas(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = shade(col, 0.93 + rnd() * 0.14); g.globalAlpha = 0.5; g.fillRect(rnd() * w - 60, rnd() * h, 60 + rnd() * 240, 1); } g.globalAlpha = 1; });
// Looking through an oven window at the fan on the back wall. `racks` are heights from the top, 0 to 1.
const ovenView = (w, h, fan, racks) => canvas(w, h, (g) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#1d2123'); f.addColorStop(0.55, '#4a4f52'); f.addColorStop(1, '#17191a'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  const side = g.createLinearGradient(0, 0, w, 0); for (const [t, a] of [[0, 0.75], [0.16, 0], [0.84, 0], [1, 0.75]]) side.addColorStop(t, `rgba(10,12,13,${a})`); g.fillStyle = side; g.fillRect(0, 0, w, h);
  const [x, y, r] = [w / 2, h * fan[0], h * fan[1]];
  g.strokeStyle = '#23272a'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = '#25292b';
  for (let k = 1; k < 7; k++) for (let i = 0; i < k * 8; i++) { const a = (i / (k * 8)) * Math.PI * 2; g.beginPath(); g.arc(x + (Math.cos(a) * r * k) / 8, y + (Math.sin(a) * r * k) / 8, r * 0.035, 0, 7); g.fill(); }
  for (const q of racks) {
    g.lineWidth = 2; g.strokeStyle = '#8b9093'; for (let i = 1; i < 30; i++) { g.beginPath(); g.moveTo(w * (0.06 + (i * 0.88) / 30), h * q - h * 0.045); g.lineTo(w * (0.03 + (i * 0.94) / 30), h * q); g.stroke(); }
    g.lineWidth = 6; g.strokeStyle = '#b4b9bb'; g.beginPath(); g.moveTo(w * 0.02, h * q); g.lineTo(w * 0.98, h * q); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.05, h * (q - 0.045)); g.lineTo(w * 0.95, h * (q - 0.045)); g.stroke();
  }
});
const clock = () => canvas(384, 108, (g, w, h) => {
  g.fillStyle = '#e9e8e4'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#26292b';
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 42, h / 2 + Math.sin(a) * 42, 2.6, 0, 7); g.fill(); }
  g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h / 2 - 30); g.lineTo(w / 2, h / 2); g.lineTo(w / 2 - 18, h / 2 + 10); g.stroke();
});
const pool = () => canvas(128, 128, (g, w) => { const f = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [t, v] of [[0, 255], [0.2, 190], [0.45, 90], [0.7, 28], [1, 0]]) f.addColorStop(t, `rgb(${v},${v},${v})`); g.fillStyle = f; g.fillRect(0, 0, w, w); });

// Woven strips: `rows` reeds high, held by `cols` strings.
const weave = (col, rows, cols, string) => canvas(256, 256, (g, w) => {
  const k = w / rows; for (let r = 0; r < rows; r++) { g.fillStyle = shade(col, 0.72 + rnd() * 0.5); g.fillRect(0, r * k, w, k); g.fillStyle = shade(col, 0.35); g.fillRect(0, (r + 1) * k - Math.max(1, k * 0.16), w, Math.max(1, k * 0.16)); }
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if ((r + c) % 2) { g.fillStyle = shade(col, string); g.fillRect((c * w) / cols, r * k, w / cols / (string > 1 ? 2 : 7), k); }
});
// Warm stone with soft level bands and small pits. Repeats every 6 ft.
const banded = (col) => canvas(1024, 1024, (g, w) => {
  g.fillStyle = col; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 90; i++) { const y = rnd() * w, p = rnd() * 6, amp = 3 + rnd() * 9, n = 1 + Math.floor(rnd() * 3); g.globalAlpha = 0.1 + rnd() * 0.16; g.strokeStyle = shade(col, rnd() < 0.55 ? 0.72 : 1.18); g.lineWidth = 2 + rnd() * rnd() * 34; for (const o of [-w, 0, w]) { g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + o + Math.sin((x / w) * n * Math.PI * 2 + p) * amp); g.stroke(); } }
  g.fillStyle = shade(col, 0.45); for (let i = 0; i < 700; i++) { g.globalAlpha = 0.15 + rnd() * 0.35; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 1 + rnd() * 7, 0.8 + rnd() * 1.8, 0, 0, 7); g.fill(); }
});
// Hand-troweled plaster with a cloudy finish. Repeats every 8 ft.
const cloudy = (col) => canvas(1024, 1024, (g, w) => {
  g.fillStyle = col; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 340; i++) { const x = rnd() * w, y = rnd() * w, r = 40 + rnd() * 120, a = rnd() * 3, c = shade(col, rnd() < 0.5 ? 0.8 : 1.12); for (const p of [-w, 0, w]) for (const q of [-w, 0, w]) { g.save(); g.translate(x + p, y + q); g.rotate(a); g.scale(1, 0.4); const f = g.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, c + '30'); f.addColorStop(1, c + '00'); g.fillStyle = f; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } }
});

// Fir branch with needles, on a clear background. The tip is at the top.
const fir = () => canvas(256, 256, (g, w) => {
  g.lineCap = 'round';
  const twig = (x, y, a, l, k) => {
    const dx = Math.cos(a), dy = Math.sin(a); g.strokeStyle = '#5b4a30'; g.lineWidth = k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * l, y + dy * l); g.stroke();
    for (let t = 0; t <= 1; t += 3.2 / l) for (const s of [-1, 1]) { const b = a + s * (0.75 + rnd() * 0.35), n = (17 + rnd() * 7) * (1 - t * 0.35), p = [x + dx * l * t, y + dy * l * t]; g.strokeStyle = ['#3c5a33', '#4b6d3d', '#2f4a2c', '#5a7d48'][Math.floor(rnd() * 4)]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + Math.cos(b) * n, p[1] + Math.sin(b) * n); g.stroke(); }
  };
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) twig(w / 2, w - 20 - i * 34, -Math.PI / 2 + s * 0.85, 96 - i * 13, 3);
  twig(w / 2, w, -Math.PI / 2, w - 26, 5);
});

// Gas flames on a flat sheet: tall tongues that break up toward the top, with a little blue at the burner. They move with `time`, and stay still while it doesn't change. `power` is 0 when the fire is out.
const flames = (fire) => new THREE.ShaderMaterial({
  uniforms: fire,
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vUv; uniform float time, power;
    float hash(vec2 p) { return fract(sin(dot(mod(p, 289.0), vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      float t = 3.0 + time, seed = floor(vUv.x) * 17.0, u = fract(vUv.x), x = u * 3.8 + seed, y = vUv.y;
      x += (noise(vec2(x * 1.4, y * 2.2 - t * 1.3)) - 0.5) * 0.55 * y;
      float tall = (0.3 + 0.38 * noise(vec2(x * 0.9, t * 0.35)) + 0.42 * noise(vec2(x * 2.7 + 9.0, t * 0.8))) * smoothstep(0.0, 0.07, u) * smoothstep(1.0, 0.93, u);
      float lick = noise(vec2(x * 4.2, y * 3.4 - t * 2.1)) * 0.6 + noise(vec2(x * 8.5, y * 6.0 - t * 3.4)) * 0.4;
      float heat = clamp(1.0 - y / max(tall, 0.02) + (lick - 0.5) * 1.15 * smoothstep(0.0, 0.3, y), 0.0, 1.0);
      float body = smoothstep(0.02, 0.5, heat);
      vec3 color = mix(vec3(0.85, 0.2, 0.02), vec3(1.0, 0.56, 0.1), smoothstep(0.1, 0.55, heat)); color = mix(color, vec3(1.0, 0.86, 0.5), smoothstep(0.5, 1.0, heat));
      color = mix(vec3(0.16, 0.26, 0.7), color, smoothstep(0.0, 0.09, y));
      gl_FragColor = vec4(color * body * (1.0 - smoothstep(0.86, 1.0, y)) * 0.8 * power, 1.0);
    }`,
});

// Stacked wall tile, 3" x 10", each one a little different, as handmade tile is. Covers 5 ft x 5 ft.
const wallTile = (col, grout) => canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = grout; g.fillRect(0, 0, w, h); const cw = w / 6, rh = h / 20;
  for (let r = 0; r < 20; r++) for (let c = 0; c < 6; c++) { g.fillStyle = shade(col, 0.9 + rnd() * 0.14); g.fillRect(c * cw + 1.5, r * rh + 1.5, cw - 3, rh - 3); }
});
// Large porcelain tile that looks like honed limestone, 24" x 48" standing up, with thin joints of its own color. Covers 8 ft x 8 ft.
const stoneTile = (col) => canvas(2048, 2048, (g, w, h) => {
  g.fillStyle = shade(col, 0.8); g.fillRect(0, 0, w, h); const cw = w / 4, rh = h / 2;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    g.save(); g.translate(c * cw, r * rh); g.beginPath(); g.rect(1.5, 1.5, cw - 3, rh - 3); g.clip(); g.fillStyle = shade(col, 0.98 + rnd() * 0.04); g.fillRect(0, 0, cw, rh);
    for (let i = 0; i < 46; i++) { const q = 90 + rnd() * 230, d = shade(col, rnd() < 0.5 ? 0.86 : 1.1); g.save(); g.translate(rnd() * cw, rnd() * rh); g.rotate(-0.95 + rnd() * 0.5); g.scale(1, 0.3); const f = g.createRadialGradient(0, 0, 0, 0, 0, q); f.addColorStop(0, d + '38'); f.addColorStop(1, d + '00'); g.fillStyle = f; g.fillRect(-q, -q, 2 * q, 2 * q); g.restore(); }
    for (let i = 0; i < 7; i++) { let x = rnd() * cw, y = rnd() * rh; g.strokeStyle = shade(col, rnd() < 0.6 ? 0.84 : 1.12); g.globalAlpha = 0.16 + rnd() * 0.16; g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo((x += 14 + rnd() * 26), (y -= 18 + rnd() * 44)); g.stroke(); }
    g.restore();
  }
});
// Pebbled glass: bumps about 3/4 in wide, a little clearer in their middles than between them, so light and dim shapes come through but nothing sharp. Covers 9 in x 9 in. It leaves `rnd` alone.
const pebbled = () => canvas(512, 512, (g, w) => {
  const n = 12, c = w / n, noise = (i, j, k) => { const v = Math.sin(((i + n) % n) * 127.1 + ((j + n) % n) * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); }, high = new Float32Array(w * w), pic = g.createImageData(w, w);
  const spots = Array.from({ length: (n + 2) ** 2 }, (_, m) => { const i = (m % (n + 2)) - 1, j = Math.floor(m / (n + 2)) - 1; return [(i + 0.12 + 0.76 * noise(i, j, 0)) * c, (j + 0.12 + 0.76 * noise(i, j, 1)) * c]; });
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    let a = 1e9, b = 1e9; const i = Math.floor(x / c), j = Math.floor(y / c);
    for (let v = j; v < j + 3; v++) for (let u = i; u < i + 3; u++) { const [p, q] = spots[v * (n + 2) + u], d = Math.hypot(x - p, y - q); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const t = Math.min(1, (b - a) / (c * 0.75)); high[y * w + x] = t * (2 - t);
  }
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const at = (u, v) => high[((v + w) % w) * w + ((u + w) % w)], slope = (at(x + 2, y) - at(x - 2, y)) * 0.5 + at(x, y + 2) - at(x, y - 2), k = (y * w + x) * 4, tone = Math.max(140, Math.min(255, 218 + slope * 260));
    pic.data[k] = pic.data[k + 1] = pic.data[k + 2] = tone; pic.data[k + 3] = 255 * (0.94 - 0.18 * at(x, y));
  }
  g.putImageData(pic, 0, 0);
});
const sign = (words, back) => canvas(512, 192, (g, w, h) => { g.fillStyle = back; g.fillRect(0, 0, w, h); g.fillStyle = '#f3f3f0'; g.font = `600 ${h * 0.42}px "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(words, w / 2, h / 2, w * 0.94); });

// Name plates for closet shelves and drawers, all in one picture with a row for each.
export const TAGS = ['Underwear', 'Bras', 'Socks', 'Skirts', 'Misc', 'Pajama pants', 'Pajama shirts', 'Nightgowns', 'Pants', 'Blanket', 'Pillow', 'Comforter', 'Shirts', 'Dresses', 'Shorts', 'Long clothes'];
const plates = () => canvas(512, 98 * TAGS.length, (g, w, h) => { g.fillStyle = '#2b3033'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f5f0'; g.font = '600 66px "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; TAGS.forEach((name, i) => g.fillText(name, w / 2, 98 * i + 50, w * 0.94)); });

// Cancels the scene's warm light, so a painted surface looks on screen like the color that was picked.
const TINT = new THREE.Color().setRGB(1.4, 1.6, 1.93), PAINT_TINT = new THREE.Color().setRGB(1.36, 1.44, 1.55), SHINY_TINT = new THREE.Color().setRGB(1.48, 1.59, 1.78); // the full tint turns pale paint blue in the kitchen, and metal and glaze blue outside
// The office blackboard: black, with the soft gray that an eraser leaves.
function chalkboard(g, w, h) {
  g.fillStyle = '#25292a'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.filter = 'blur(9px)';
  for (let i = 0; i < 46; i++) { const x = rnd() * w, y = rnd() * h, r = 60 + rnd() * 130, a = -0.35 + rnd() * 0.5; g.strokeStyle = `rgba(214, 220, 216, ${0.012 + rnd() * 0.03})`; g.lineWidth = 26 + rnd() * 34; g.beginPath(); g.moveTo(x - r * Math.cos(a), y - r * Math.sin(a)); g.quadraticCurveTo(x, y - 20 + rnd() * 40, x + r * Math.cos(a), y + r * Math.sin(a)); g.stroke(); }
  g.filter = 'none';
}

// Where the pictures made in `createMaterials` start in the random sequence, in order, so each keeps its pattern. A new one goes at the end of the function and needs no number.
const PLACES_OF = { brick: [7, 594937205], shingle: [7, 562577689], walk: [7, 1520206580, 527028033] }; // and those that `M.paint` draws
const PLACES = [7, 1098871298, 283468606, 2018992768, 588700193, 1577555012, 1256671949, 739111369, 732768252, 2024190155, 1343436856, 1343436856, 1343436856, 1343436856, 1343436856, 1343436856, 714119410, 239883077, 2108313025, 69256490, 1628182911, 148490648, 160752956, ...Array(14).fill(28454860), 529932292, 1771275105, 763260938, 1320032012, 1320032012, 1320032012, 380933197, 1792508791];

export function createMaterials(aniso, env) {
  reseed(PLACES);
  const std = (p) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...p });
  const M = {
    brick: std({ roughness: 0.95 }), pier: std({ roughness: 0.95 }), shingleLow: std({ roughness: 1, side: THREE.DoubleSide }), seam: std({ side: THREE.DoubleSide }), ashlar: std({}), ashlarStone: std({ roughness: 0.95 }), ashlarJoint: std({ roughness: 1 }), trimShade: std({ side: THREE.DoubleSide }), clad: std({ side: THREE.DoubleSide }), cladShade: std({}), cladLeft: std({ side: THREE.DoubleSide }), cladLeftShade: std({}), cladMiddle: std({ side: THREE.DoubleSide }), cladMiddleShade: std({}), gable: std({ side: THREE.DoubleSide }), gableShade: std({}), dormerTrim: std({ roughness: 0.6, side: THREE.DoubleSide }), dormerTrimShade: std({}), shutter: std({ roughness: 0.65 }), shutterShade: std({}), rosy: std({ color: 0xc9607e }), trim: std({ color: 0xf6f3ea, roughness: 0.6 }), stone: std({ color: 0xd8cfbd }), shingle: std({ roughness: 1 }),
    frame: std({ roughness: 0.5 }), frameIn: std({ roughness: 0.5 }), rail: std({ color: 0x3a251b, roughness: 0.5 }), entry: std({ roughness: 0.55 }), entryAcross: std({ roughness: 0.55 }), entryShade: std({}), garage: std({ roughness: 0.6 }), garageAcross: std({ roughness: 0.6 }), garageShade: std({}), column: std({ roughness: 0.6 }), columnShade: std({}), lintel: std({ roughness: 0.75 }), lintelUp: std({ roughness: 0.75 }), lintelShade: std({}), lintelBrick: std({ roughness: 0.95 }), lintelMortar: std({}), frostedEdge: std({ color: new THREE.Color(0xa9b8bc).multiply(TINT), roughness: 0.3, transparent: true, opacity: 0.8, depthWrite: false }),
    glass: new THREE.MeshStandardMaterial({ color: 0x4f606b, roughness: 0.05, metalness: 0.75, transparent: true, opacity: 0.72, depthWrite: false }),
    glassSolid: new THREE.MeshStandardMaterial({ color: 0x4f606b, roughness: 0.05, metalness: 0.75 }), // over solid door panels
    lamp: std({ color: 0xffe3ad, emissive: 0xffc566, emissiveIntensity: 0.9 }),
    plaster: std({}), riser: std({ color: 0xf1eee7 }), cap: std({ color: 0x3c4147 }), leaf: std({ color: new THREE.Color('#f7f6f2').multiply(TINT), roughness: 0.5 }),
    concrete: std({ map: tex(speckle('#a9a7a1', 0.08), [8, 8], aniso) }), concreteLight: std({ map: tex(speckle('#bcbab4', 0.06), [8, 8], aniso) }), drive: std({ map: tex(speckle('#a3a29d', 0.09), [9, 9], aniso) }),
    road: std({ map: tex(speckle('#808182', 0.08), [9, 9], aniso) }), lotLine: std({ map: tex(speckle('#48602c', 0.17, 14000), [16, 16], aniso), roughness: 1 }),
    walk: std({}), grass: std({ map: tex(speckle('#6f8a4c', 0.17, 14000), [16, 16], aniso), roughness: 1 }),
    wood: std({ roughness: 0.6 }), vinyl: std({ roughness: 0.7 }), tread: std({ roughness: 0.6 }), handrail: std({ roughness: 0.6 }), casing: std({ color: new THREE.Color('#f7f6f2').multiply(TINT), roughness: 0.6 }), casingShade: std({ color: new THREE.Color('#a9a59c').multiply(TINT) }), tile: std({ map: tex(tile('#cdd2d2'), [4, 4], aniso), roughness: 0.4 }), tileLight: std({ color: 0xe8ecec, roughness: 0.4 }),
    metal: std({ color: 0x2b2d2f, roughness: 0.4, metalness: 0.6 }), steel: std({ color: 0xb9bdc0, roughness: 0.35, metalness: 0.6 }), dark: std({ color: 0x1f2123, roughness: 0.5 }),
    cabinet: std({ color: 0xe9e6de, roughness: 0.6 }), counter: std({ color: 0x8d8f90, roughness: 0.3 }), ceramic: std({ color: 0xfbfbf9, roughness: 0.25 }), water: std({ color: 0xa9cfdc, roughness: 0.1 }),
    sofa: std({ color: 0x7c8b98, roughness: 1 }), chair: std({ color: 0x54483d }), table: std({ color: 0x7a5233, roughness: 0.6 }), bed: std({ color: 0xaebccb, roughness: 1 }),
    car: std({ color: 0x5b7286, roughness: 0.35, metalness: 0.4 }), truck: std({ color: 0x8c2f2b, roughness: 0.35, metalness: 0.4 }), carGlass: std({ color: 0x20262b, roughness: 0.1, metalness: 0.5 }), carPaint: std({ color: new THREE.Color('#eeeeec').multiply(new THREE.Color().setRGB(1.46, 1.53, 1.62)), roughness: 0.3 }), deskFrame: std({ color: 0x5b5550, roughness: 0.55 }), carSeam: std({ color: 0x3a3d40, roughness: 0.8 }), tire: std({ color: 0x1a1a1b, roughness: 0.95 }),
    headlamp: std({ color: 0xf2f6f8, emissive: 0xdfeaf2, emissiveIntensity: 0.45, roughness: 0.2 }), taillamp: std({ color: 0xa81812, emissive: 0x8a0d08, emissiveIntensity: 0.4, roughness: 0.25 }), caliper: std({ color: 0x1f5fae, roughness: 0.4 }), led: std({ color: 0x4fd08a, emissive: 0x38c878, emissiveIntensity: 1 }),
    shrub: std({ color: 0x4d6b38, roughness: 1 }),
  };
  // Kitchen
  const tinted = (hex, p) => std({ color: new THREE.Color(hex).multiply(TINT), ...p }), OAK = '#92765a', grain = oak(OAK), veined = quartzite('#d3c6ae'), across = tex(grain, [4, 8], aniso);
  across.rotation = Math.PI / 2;
  Object.assign(M, {
    deskTop: tinted('#5c4735', { roughness: 0.5 }), oak: std({ map: tex(grain, [4, 8], aniso), color: TINT, roughness: 0.55 }), board: std({ map: tex(grain, [4, 8], aniso), color: TINT, roughness: 0.55 }), oakAcross: std({ map: across, color: TINT, roughness: 0.55 }), oakPanel: std({ map: tex(grain, [4, 8], aniso), color: TINT.clone().multiplyScalar(0.72), roughness: 0.6 }), oakDark: tinted('#4a3622'), gap: tinted('#2c2016'), walnut: tinted('#5b3a24', { roughness: 0.5 }), walnutPanel: std({ map: tex(grain, [4, 8], aniso), color: TINT.clone().multiply(new THREE.Color(0.3, 0.235, 0.2)), roughness: 0.5 }),
    quartz: std({ map: tex(veined, [14, 14], aniso), color: new THREE.Color().setRGB(0.93, 0.95, 0.98), roughness: 0.3 }), hood: std({ color: 0xf3eee3, roughness: 0.8 }), porcelain: std({ color: 0xfaf7f0, roughness: 0.2 }), crock: tinted('#b9b1a2', { roughness: 0.5 }), clay: tinted('#a8613f'),
    crystal: std({ color: 0xe6f0f2, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.6 }),
    brass: std({ color: 0xd3a765, roughness: 0.35, metalness: 0.4 }), matteBlack: std({ color: 0x17181a, roughness: 0.45, metalness: 0.3 }), blackGlass: std({ color: 0x121211, roughness: 0.3 }), zone: std({ color: 0x6d7073 }), graphite: std({ color: 0x4b4d50, roughness: 0.42 }), graphiteSteel: std({ color: 0x85868a, roughness: 0.42 }), smoked: std({ color: 0x3b4248, roughness: 0.25 }), cooktop: std({ color: 0x2c2d2f, roughness: 0.3 }), stainless: std({ map: tex(brushed('#c4c3c0'), [2, 2], aniso), color: new THREE.Color().setRGB(1.3, 1.36, 1.44), roughness: 0.42, metalness: 0.1 }), bar: std({ color: new THREE.Color().setRGB(1.08, 1.12, 1.17), roughness: 0.25, metalness: 0.2 }), ovenGlass: std({ color: new THREE.Color('#7c7f80').multiplyScalar(1.5), roughness: 0.3 }), bezel: std({ color: 0xa9adb0, roughness: 0.4 }),
    speedView: std({ map: tex(ovenView(1012, 352, [0.38, 0.46], []), [1, 1], aniso), color: new THREE.Color().setRGB(2.1, 2.15, 2.2), roughness: 0.3 }), steamView: std({ map: tex(ovenView(1112, 738, [0.46, 0.22], [0.44, 0.66, 0.85]), [1, 1], aniso), color: new THREE.Color().setRGB(2.1, 2.15, 2.2), roughness: 0.3 }),
    clock: std({ map: tex(clock(), [1, 1], aniso), emissive: 0xffffff, emissiveMap: tex(clock(), [1, 1], aniso), emissiveIntensity: 0.45 }),
    leather: tinted('#7d4c2f', { roughness: 0.55 }), shade: std({ color: 0xfff1d6, emissive: 0xffd08a, emissiveIntensity: 0.75, side: THREE.DoubleSide }),
    bottle: std({ color: 0x24381f, roughness: 0.12 }), amber: std({ color: 0x7a4a14, roughness: 0.12 }), apple: tinted('#a3261d', { roughness: 0.35 }), orange: tinted('#d9822b', { roughness: 0.6 }), pear: tinted('#8aa843', { roughness: 0.45 }), lemon: tinted('#e2c23c', { roughness: 0.5 }),
    glow: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(drawNow(pool())), color: 0xffc478, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  });
  M.shingle.side = THREE.DoubleSide;
  // Garden. Leaves and petals are flat, so they show from both sides.
  for (const [name, hex] of [['leafVine', '#4c7034'], ['leafFresh', '#6f8f43'], ['leafPea', '#7d9a66'], ['pod', '#7da345'], ['cucumber', '#2f5427'], ['burgundy', '#5e3a3a'], ['bloomWhite', '#efece2']]) M[name] = tinted(hex, { roughness: 1, side: THREE.DoubleSide });
  M.shrub.side = THREE.DoubleSide;
  // Living room
  const mapped = (hex, base, map, ft, p) => std({ map: tex(map, ft, aniso), color: over(new THREE.Color(hex), new THREE.Color(base)).multiply(TINT), ...p }), wooden = (hex, p) => mapped(hex, OAK, grain, [4, 8], p);
  const rough = speckle('#d8d8d8', 0.13, 12000), cloth = speckle('#d8d8d8', 0.09, 26000), loops = speckle('#d8d8d8', 0.2, 16000), woven = weave('#a98a62', 26, 5, 0.45);
  M.mulch = mapped('#4b3526', '#d8d8d8', rough, [2, 2], { roughness: 1 });
  for (const [name, tones] of [['ledge', ['#b59a76', '#a3835d', '#c4ad8c', '#94775a', '#ab8f70']], ['brown', ['#5d4636', '#6d5342', '#4d3a2e', '#7a604c', '#574438']], ['ash', ['#a9a6a0', '#bab7b0', '#98968f', '#c6c3bb', '#aeaaa1']], ['field', ['#85827c', '#97938b', '#73716d', '#a39c90', '#7f7a72']],
    ['quartzStone', ['#e0dbd1', '#d3cdc1', '#eae6de', '#c9c2b5', '#dcd6ca']], ['charcoal', ['#44484a', '#53575a', '#383b3d', '#606467', '#4b4f51']], ['rustic', ['#8c6a4e', '#7d7872', '#a27d59', '#6d655d', '#958a7e']], ['tanField', ['#a88a66', '#8f7456', '#bca180', '#7c6a57', '#a3937e']], ['paleField', ['#d5d0c6', '#c8c2b6', '#e0dcd3', '#bdb6a9', '#cfc9bd']],
    ['river', ['#8d8a85', '#a89e90', '#6f7072', '#bbb3a6', '#80766a']], ['flag', ['#b9a386', '#a9906f', '#c9b999', '#9b8b75', '#b2956f']], ['limestone', ['#d9cfbb', '#cdc1aa', '#e2d9c7', '#c6b9a1', '#d4c8b2']], ['ashlarGray', ['#8f8b83', '#a39e94', '#7c7973', '#b1aba0', '#98928a']], ['sandstone', ['#b58a6a', '#a67a5b', '#c49d7e', '#97694d', '#bb9274']], ['bluestone', ['#656b6f', '#72787b', '#595f63', '#7e8385', '#6b7174']]]) tones.forEach((hex, i) => (M[name + i] = mapped(hex, '#d8d8d8', rough, [2.5, 2.5], { roughness: 0.95 })));
  ['#6f8471', '#7b907c', '#647a67', '#879a86'].forEach((hex, i) => (M['sage' + i] = tinted(hex, { roughness: 0.22 }))); // glazed tile
  Object.assign(M, {
    mortarGray: tinted('#6b6863'), mortarPale: tinted('#c3bdb1', { roughness: 1 }), grout: tinted('#b9b8ab'), greenPaint: tinted('#2c4337', { roughness: 0.55 }), greenShade: tinted('#101a15'), slate: mapped('#4a4d50', '#d8d8d8', rough, [2.5, 2.5], { roughness: 0.75 }), soapstone: mapped('#2f3133', '#d8d8d8', rough, [2.5, 2.5], { roughness: 0.5 }),
    mortar: tinted('#3b3026'), mortarLight: tinted('#a8977d'), fireBrick: mapped('#ffffff', '#ffffff', brick(['#8c4a35', '#9c5a41', '#7b3f2e', '#a86a4e', '#874f3c'], '#b3a48e'), [5.33, 5.33], { roughness: 0.95 }),
    travertine: mapped('#c9b492', '#c9b492', banded('#c9b492'), [6, 6], { roughness: 0.6 }), limewash: mapped('#d8cbb5', '#d8cbb5', cloudy('#d8cbb5'), [8, 8], { roughness: 1 }), hearthStone: mapped('#8f7a62', '#c9b492', banded('#c9b492'), [6, 6], { roughness: 0.6 }),
    slat: wooden('#a5774d'), cedar: wooden('#a87b52', { roughness: 0.9 }), cedarDark: wooden('#94683f', { roughness: 0.9 }), cedarShade: tinted('#4a3423', { roughness: 1 }), split0: wooden('#d2ab74', { roughness: 1 }), split1: wooden('#c0935c', { roughness: 1 }), split2: wooden('#dcbd8c', { roughness: 1 }), bark0: wooden('#6f5d4b', { roughness: 1 }), bark1: wooden('#5c4b3c', { roughness: 1 }), bark2: wooden('#806f5c', { roughness: 1 }), rackGray: tinted('#6e6a64', { roughness: 0.5 }),
    ...Object.fromEntries(Object.entries({ Gray: ['#4b4e50', 'garbage', 'GARBAGE'], Blue: ['#245a9c', 'recycle', 'RECYCLE'], Green: ['#3f6b3a', 'yardWaste', 'YARD WASTE'] }).flatMap(([c, [hex, name, words]]) => [['can' + c, tinted(hex, { roughness: 0.6 })], [name, mapped('#ffffff', '#ffffff', sign(words, hex), [1, 1], { roughness: 0.6 })]])), ...Object.fromEntries(Object.entries({ Flour: '#4a627c', Rice: '#8e3b2c', Sugar: '#6b5a48', Oats: '#8e3b2c', Cereal: '#33465c', Pasta: '#33465c', Chips: '#33465c' }).map(([k, hex]) => ['label' + k, mapped('#ffffff', '#ffffff', sign(k.toUpperCase(), hex), [1, 1], { roughness: 0.7 })])), tags: mapped('#ffffff', '#ffffff', plates(), [1, 1], { roughness: 0.7 }), dockGray: tinted('#7b7875', { roughness: 0.5 }), ninja: mapped('#ffffff', '#ffffff', sign('NINJA', '#121211'), [1, 1], { roughness: 0.6 }), roborock: mapped('#ffffff', '#ffffff', sign('roborock', '#7b7875'), [1, 1], { roughness: 0.5 }), potato: tinted('#b08a5c', { roughness: 0.9 }), straw: tinted('#d2b06c', { roughness: 0.9 }), oil: tinted('#d9a93a', { roughness: 0.15 }), smoke: std({ color: 0x5d666c, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.75 }), pegboard: mapped('#ffffff', '#ffffff', pegs('#b98f62'), [1, 1]), slatBack: tinted('#2a1e15'), mantel: wooden('#7a5334', { roughness: 0.65 }), bronze: std({ color: 0x5a4126, roughness: 0.4, metalness: 0.4 }), bronzeShade: std({ color: 0x2f2115, roughness: 0.5, metalness: 0.2 }),
    firebox: std({ color: 0x1b1613, roughness: 0.9 }), char: std({ color: 0x2c2521, roughness: 1 }), driftwood: tinted('#7c6550', { roughness: 1 }), ember: std({ color: 0xff6a1c, emissive: 0xff5a12, emissiveIntensity: 1.3 }), flame: flames(M.fire = { time: { value: 0 }, power: { value: 1 } }), grillFlame: flames(M.grillFire = { time: { value: 0 }, power: { value: 0 } }),
    fireGlow: Object.assign(M.glow.clone(), { color: new THREE.Color(0xff8a3c), opacity: 0.34 }), screen: std({ color: 0x0b0c0e, roughness: 0.18, metalness: 0.2 }),
    couch: mapped('#a08f7c', '#d8d8d8', cloth, [2, 2], { roughness: 1 }), boucle: mapped('#c9b99f', '#d8d8d8', loops, [1.6, 1.6], { roughness: 1 }), rust: mapped('#8f5a40', '#d8d8d8', cloth, [2, 2], { roughness: 1 }), moss: mapped('#68674c', '#d8d8d8', cloth, [2, 2], { roughness: 1 }), cream: mapped('#ddd0b8', '#d8d8d8', cloth, [2, 2], { roughness: 1 }),
    woven: mapped('#ffffff', '#ffffff', woven, [1, 1], { roughness: 0.9 }), olive: tinted('#75805a', { roughness: 0.8 }),
    pine: std({ map: new THREE.CanvasTexture(drawNow(fir())), color: TINT, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 }), pineDark: tinted('#1f2f1c', { roughness: 1 }), bauble: tinted('#8e1f1c', { roughness: 0.25 }), copper: tinted('#a8623c', { roughness: 0.3 }), pearl: tinted('#f1e8d6', { roughness: 0.45 }), loofah: tinted('#d99a93', { roughness: 0.9 }), skin: tinted('#d9a784'), hair: tinted('#8a5a30'),
    ebony: std({ color: 0x2a211b, roughness: 0.3 }), ivory: std({ color: 0xf6f0e2, roughness: 0.35 }),
  });
  for (const [k, hex] of [['whitePlaster', '#efeae0'], ['concreteWall', '#9a9893']]) M[k] = std({ map: M.limewash.map, color: over(new THREE.Color(hex), new THREE.Color('#d8cbb5')).multiply(TINT), roughness: k === 'concreteWall' ? 0.8 : 1 });
  // Other rooms
  const fabric = (hex, p) => mapped(hex, '#d8d8d8', cloth, [2, 2], { roughness: 1, ...p });
  Object.assign(M, {
    vanityWood: wooden('#c39c70'), vanityAcross: std({ map: across, color: over(new THREE.Color('#c39c70'), new THREE.Color(OAK)).multiply(TINT), roughness: 0.55 }), vanityGap: tinted('#5a4129'), vanityStone: mapped('#efedea', '#d3c6ae', veined, [6, 6], { roughness: 0.3 }), // the bought bathroom vanity
    linen: fabric('#e4dac8'), denim: fabric('#66757f'), charcoal: fabric('#45423f'), sage: tinted('#a9b094', { roughness: 0.6 }),
    glassShelf: std({ color: 0xdfeff0, roughness: 0.1, transparent: true, opacity: 0.35, depthWrite: false }), ovenWall: std({ color: 0x4a4d52, roughness: 0.55, metalness: 0.2 }),
    ceiling: std({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.4 }),
    unseen: new THREE.MeshBasicMaterial({ visible: false }), // stands in for something too thin to walk on
    mirror: std({ color: 0xcfd6d8, roughness: 0.06, metalness: 0.9 }), lanternGlass: std({ color: 0xffe9c4, roughness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }), showerGlass: std({ color: 0xdcebe8, roughness: 0.08, transparent: true, opacity: 0.16, depthWrite: false }),
    wallTile: mapped('#ffffff', '#ffffff', wallTile('#e9e0cf', '#cfc4b0'), [5, 5], { roughness: 0.35 }), showerFloor: mapped('#c2b59d', '#c2b59d', tile('#c2b59d', 8), [2, 2], { roughness: 0.6 }),
  });
  M.heat = std({ color: 0xff7a2c, emissive: 0xff5a18, emissiveIntensity: 1.2 }); // the patio heater, which stays lit when the fireplace is off
  const poured = tex(pebbles(), [4, 4], aniso); M.concretePebble = std({ map: poured, roughness: 0.95 }); M.concreteCut = std({ map: poured, roughness: 1 }); // the porches and the joints cut in them
  M.trim.side = THREE.DoubleSide; M.trimShade.color.copy(M.trim.color).multiplyScalar(0.45);
  // One-foot grid, drawn by the materials of the floors and the ground themselves, and only on top. Inside it is only at floor height, so stairs and rails stay plain.
  M.grid = { value: 0 };
  const between = (low, high) => `(vGridPos.y > ${low.toFixed(3)} && vGridPos.y < ${high.toFixed(3)})`, onFloor = [FLOOR0, 0, FLOOR2, GARAGE_FLOOR].map((z) => between(z - 0.03, z + 0.14)).join(' || ');
  const onTop = (low, high) => `vGridUp > 0.9 && ${between(low, high)}`, onGround = onTop(STREET.road - 0.05, GARAGE_FLOOR - 0.005), onPorch = onTop(GRADE, 0.05); // the steps in the garage are concrete too, and start at its floor
  const addGrid = (where) => (s) => {
    s.uniforms.uGrid = M.grid;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGridPos;\nvarying float vGridUp;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGridPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvGridUp = (modelMatrix * vec4(objectNormal, 0.0)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGridPos;\nvarying float vGridUp;\nuniform float uGrid;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      vec2 gridPx = max(fwidth(vGridPos.xz), vec2(1e-4));
      if (uGrid > 0.5 && (${where})) {
        vec2 gridLine = 1.0 - smoothstep(vec2(0.0), vec2(1.0), (abs(fract(vGridPos.xz - 0.5) - 0.5) - 0.012) / gridPx);
        gridLine *= min(vec2(1.0), 0.4 / gridPx); // fade where lines would be closer than a few pixels
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.03, 0.05), 0.7 * max(gridLine.x, gridLine.y));
      }`);
  };
  // Window screens: a charcoal weave, about 10 threads per inch, that turns into an even tint from farther away.
  M.bugScreen = std({ map: tex(canvas(256, 256, (g) => { g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { g.fillRect(i * 16, 0, 3, 256); g.fillRect(0, i * 16, 256, 3); } }), [0.133, 0.133], aniso), color: 0x23282b, roughness: 0.9, transparent: true, depthWrite: false });
  M.frosted = std({ map: tex(pebbled(), [0.75, 0.75], aniso), color: new THREE.Color(0xcfdadc).multiply(TINT), roughness: 0.3, transparent: true, depthWrite: false });
  M.frostedSolid = std({ map: M.frosted.map, color: M.frosted.color, roughness: 0.3 }); // over solid door panels
  M.clearBox = std({ color: 0xe6f0f2, roughness: 0.15, transparent: true, opacity: 0.3, depthWrite: false });
  for (const k of Object.keys(TILE_ROOMS)) M[k] = std({ map: M.tile.map, color: TINT });
  M.epoxy = std({ map: tex(flakes(), [3, 3], aniso), color: TINT, roughness: 0.35 }); // the garage's floor and the storage room's
  for (const [where, names] of [[onFloor, ['wood', 'vinyl', ...Object.keys(TILE_ROOMS), 'tileLight', 'epoxy']], [onGround, ['grass', 'lotLine', 'walk', 'drive', 'road', 'concrete', 'concreteLight']], [onPorch, ['concretePebble', 'concreteCut']]])
    for (const k of names) { M[k].onBeforeCompile = addGrid(where); M[k].customProgramCacheKey = () => 'grid ' + where; } // the functions read the same, so the key tells them apart
  // Lays the tile in every room. `styles` has the style of each. Rooms with the same tile share one picture.
  const laid = new Map();
  M.layTile = (styles) => {
    for (const [room, style] of Object.entries(styles)) { if (!laid.has(style)) { const { picture, ft, rough } = floorTile(style); laid.set(style, { map: tex(picture, ft, aniso), rough }); } const { map, rough } = laid.get(style); M[room].map = map; M[room].roughness = rough; }
    for (const [style, { map }] of laid) if (!Object.values(styles).includes(style)) { map.dispose(); laid.delete(style); }
  };
  const setMap = (part, c, ft) => { const m = M[part], old = m.map; m.map = tex(c, ft, aniso); m.color.copy(TINT); if (old) old.dispose(); else m.needsUpdate = true; };
  const flat = (part, hex, map = '#ffffff') => M[part].color.copy(over(new THREE.Color(hex), new THREE.Color(map))).multiply(TINT);
  const CABINET = ['oak', 'oakAcross', 'oakPanel'], grains = CABINET.map((k) => M[k].map), TOEKICK = over(new THREE.Color('#4a3622'), new THREE.Color(OAK)), SEAM = over(new THREE.Color('#2c2016'), new THREE.Color(OAK));
  for (const [k, m] of [['built', 'casing'], ['builtMud', 'sage']]) for (const way of ['', 'Across']) M[k + way] = M[m].clone();
  const cabinets = ({ hex, grain: stained }) => {
    const c = new THREE.Color(hex), tint = stained ? TINT : PAINT_TINT, face = (stained ? over(c, new THREE.Color(OAK)) : c.clone()).multiply(tint);
    CABINET.forEach((k, i) => { const map = stained ? grains[i] : null; if (!map !== !M[k].map) M[k].needsUpdate = true; M[k].map = map; M[k].color.copy(face).multiplyScalar(k === 'oakPanel' ? (stained ? 0.72 : 0.9) : 1); });
    for (const [k, tone, plain] of [['oakDark', TOEKICK, 0.4], ['gap', SEAM, 0.2]]) { M[k].color.copy(c).multiply(tint); stained ? M[k].color.multiply(tone) : M[k].color.multiplyScalar(plain); }
  };
  // Stains show the grain, turned to run along each board.
  const paintable = (parts, shadow, depth, { hex, grain: stained }) => {
    const c = new THREE.Color(hex);
    parts.forEach((k, i) => { const m = M[k], map = stained ? grains[i] : null; if (!map !== !m.map) m.needsUpdate = true; m.map = map; m.color.copy(stained ? over(c, new THREE.Color(OAK)) : c).multiply(TINT); });
    M[shadow]?.color.copy(c).multiply(TINT).multiplyScalar(depth);
  };
  let paneling; const plainTrim = M.trim.color.clone();
  // Paints one part with an entry from COLORS.
  M.paint = (part, c) => {
    reseed(PLACES_OF[part]);
    if (part === 'brick') { // brick columns stay brick on a house with siding
      setMap('pier', brick(c.tones, c.mortar), [5.33, 5.33]); if (c.siding) { setMap('brick', ...siding(c.siding, null, 'paint')); flat('brick', c.hex, BASE); } else setMap('brick', brick(c.tones, c.mortar), [5.33, 5.33]);
    } else if (part === 'shingle') {
      for (const [k, metal] of [['shingle', c.metal === 'metal'], ['shingleLow', c.metal !== 'shingles']]) { if (metal) setMap(k, sheets(c.hex), [4, 4]); else setMap(k, shingle(c.hex), [6.5, 6.5]); M[k].roughness = metal ? 0.55 : 1; }
      M.seam.color.set(c.hex).multiply(TINT); M.seam.roughness = 0.55;
    }
    else if (part === 'walk') { setMap('walk', tile(c.hex), [6, 6]); const stone = c.base ?? c.hex; setMap('ashlar', ashlar(stone), [8, 4]); setMap('ashlarStone', stoneTones(stone), [1, 1]); flat('ashlarJoint', shade(stone, 0.5)); flat('concretePebble', c.hex, PEBBLE); M.concreteCut.color.copy(M.concretePebble.color).multiplyScalar(0.22); }
    else if (part === 'floor') {
      const rows = Math.round(120 / c.width), art = boards(c.hex, c.vary, rows, c.grain), ft = [20, (rows * c.width) / 12];
      setMap('wood', art, ft); setMap('tread', treads(c.hex, c.grain), [10, 7.2]); setMap('vinyl', boards(c.hex, c.vary, 16, c.grain, true), [20, 12]); // 9" planks, whatever the hardwood's width
      flat('handrail', c.hex);
    } else if (part === 'cabinets') cabinets(c);
    else if (part === 'builtins') for (const [k, m] of [['built', 'casing'], ['builtMud', 'sage']]) { paintable([k, k + 'Across'], '', 0, c); if (c.rooms) for (const way of ['', 'Across']) M[k + way].color.copy(M[m].color); }
    else if (part === 'garage') paintable(['garage', 'garageAcross'], 'garageShade', 0.42, c);
    else if (part === 'entry') paintable(['entry', 'entryAcross'], 'entryShade', 0.42, c);
    else if (part === 'roofTrim') { paintable(['trim'], 'trimShade', 0.45, c); if (c.start) { M.trim.color.copy(plainTrim); M.trimShade.color.copy(plainTrim).multiplyScalar(0.45); } }
    else if (part === 'columns') { paintable(['column'], 'columnShade', 0.55, c); if (c.roof) for (const [k, d] of [['column', 1], ['columnShade', 0.55]]) M[k].color.copy(M.trim.color).multiplyScalar(d); }
    else if (part === 'windowTrim') { // `house` is the brick on the walls, and `bricks` is true when the color is for the bricks
      const own = c.bricks && !c.tones ? [0.93, 1, 1.07].map((k) => shade(c.hex, k)) : c.house.tones; setMap('lintelBrick', brickTones(own), [8, 8]); flat('lintelMortar', c.house.mortar);
      if (!c.hex) return; paintable(['lintelUp', 'lintel'], 'lintelShade', 0.42, c); if (c.roof) for (const [k, d] of [['lintelUp', 1], ['lintel', 1], ['lintelShade', 0.42]]) M[k].color.copy(M.trim.color).multiplyScalar(d);
    } else if (part === 'walls') { // wood is upright boards
      const map = c.grain ? (paneling ??= tex(...siding('upright'), aniso)) : null; if (!map !== !M.plaster.map) M.plaster.needsUpdate = true;
      M.plaster.map = map; flat('plaster', c.hex, map ? BASE : '#ffffff');
    } else paintable([part], '', 0, c);
  };
  M.tone = (part, c) => { paintable([part], part + 'Shade', 0.4, c); if (c.roof) { M[part].color.copy(M.trim.color); M[part + 'Shade'].color.copy(M.trim.color).multiplyScalar(0.4); } };
  // Covers the dormer walls ('clad', 'cladLeft', 'cladMiddle') or gables ('gable') with a drawn material, in an entry from its color list.
  const drawn = new Map(), COVERED = ['clad', 'cladLeft', 'cladMiddle', 'gable'];
  M.cover = (part, { art, rough = 0.9, metal = 0, shine = metal ? 0.02 : 0 }, c) => {
    const m = M[part], tones = c.tones && { mortar: c.mortar, tones: c.tones }; if (!tones && ['rust', 'veined'].includes(art)) art = 'smooth'; const key = art + JSON.stringify(tones ?? !!c.grain); let map = drawn.get(key);
    if (!map) { reseed(); const [picture, ft] = art === 'brick' ? [brick(c.tones, c.mortar), [5.33, 5.33]] : siding(art, tones, tones ? null : c.grain ? 'wood' : 'paint'); drawn.set(key, (map = Object.assign(tex(picture, ft, aniso), { own: !!tones }))); }
    if (!m.map) m.needsUpdate = true;
    m.map = map; m.roughness = rough; m.metalness = metal; m.envMapIntensity = shine; const tint = shine ? SHINY_TINT : TINT; m.color.copy(tones ? tint : over(new THREE.Color(c.hex), new THREE.Color(BASE)).multiply(tint));
    M[part + 'Shade'].color.copy(tones ? new THREE.Color(tones.tones[0]).multiply(tint) : m.color).multiplyScalar(tones ? 0.25 : 0.42);
    for (const [k, t] of drawn) if (t.own && !COVERED.some((p) => t === M[p].map)) { t.dispose(); drawn.delete(k); } // stone and brick are drawn per color
  };
  M.pine.map.colorSpace = THREE.SRGBColorSpace; M.pine.map.anisotropy = aniso;
  // Smooth things reflect the sky a little.
  for (const k of [...COVERED, 'glass', 'glassSolid', 'carGlass', 'steel', 'metal', 'car', 'truck', 'carPaint', 'blackGlass', 'brass', 'crystal', 'quartz', 'porcelain', 'matteBlack', 'bottle', 'amber', 'screen', 'ebony', 'bronze', 'bauble', 'copper', 'mirror', 'epoxy', 'sage0', 'sage1', 'sage2', 'sage3']) { M[k].envMap = env; M[k].envMapIntensity = ['crystal', 'mirror'].includes(k) ? 0.9 : k.startsWith('glass') ? 0.6 : ['quartz', 'porcelain', 'matteBlack', 'screen', 'ebony', 'carPaint', 'blackGlass', 'epoxy', 'sage0', 'sage1', 'sage2', 'sage3'].includes(k) ? 0.06 : 0.25; }
  // Materials that differ only in color and shine. `Builder.section` draws each kind as one mesh, much quicker than one for every color, and keeps the
  // color and finish of each triangle with its points. Leave out what the options repaint and the mirror,
  // because these are fixed when a section is drawn, and the stone that `coverage.js` finds by name.
  Object.assign(M, christmasMaterials()); M.xmasCord = std({ color: 0x1c3a22, roughness: 0.8 });
  M.chalk = mapped('#ffffff', '#ffffff', canvas(768, 512, chalkboard), [1, 1], { roughness: 0.92 });
  M.lampMetal = M.metal.clone(); // the frame of a lantern, which casts no shadow from its own light
  const APART = /^(lampMetal|brick|pier|seam|ashlar|walk|tread|shingle|stone|mirror|plaster|handrail|entry|garage|column|lintel|clad|gable|shutter|dormerTrim|frame|trim|oak|gap|built)/; M.blend = {};
  for (const [kind, map] of [['plain'], ['shiny'], ['cloth', cloth], ['grain', grain]]) {
    const shiny = kind === 'shiny', all = Object.entries(M).filter(([k, m]) => m.isMeshStandardMaterial && !APART.test(k) && (map ? m.map?.picture === map && m.map.rotation === 0 : !m.map) && (shiny ? m.envMap || m.metalness : !m.envMap && !m.metalness) && !m.transparent && m.side === THREE.FrontSide && !m.emissive.getHex() && !Object.hasOwn(m, 'onBeforeCompile'));
    const top = Math.max(...all.flatMap(([, { color: { r, g, b } }]) => [r, g, b])), mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(top, top, top), map: all[0][1].map, envMap: shiny ? env : null, vertexColors: true });
    mat.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vColor.a;');
      if (!shiny) return;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 finish;\nvarying vec2 vFinish;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish = finish;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFinish;').replace('#include <envmap_common_pars_fragment>', '#include <envmap_common_pars_fragment>\n#define envMapIntensity vFinish.y').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.x;');
    };
    mat.customProgramCacheKey = () => 'blend ' + kind; const whole = (list) => list.map((v) => Math.round(v * 65535));
    for (const [k, m] of all) M.blend[k] = { kind, mat, tone: whole([m.color.r / top, m.color.g / top, m.color.b / top, m.roughness]), finish: shiny ? whole([m.metalness, m.envMap ? m.envMapIntensity : 0]) : null };
  }
  M.bathStone = std({ map: tex(stoneTile('#d4c4ae'), [8, 8], aniso), color: PAINT_TINT, roughness: 0.6 }); // the master bath's shower and tub
  // Pictures that only some fireplaces need. Each is drawn when one is first chosen, in place of a single dot.
  const LATE = {
    marble: [() => quartzite('#eceae6', ['#cfd1d4', '#ffffff'], ['#7f8288', '#a29b90'], 1024), [9, 9], { roughness: 0.3, envMap: env, envMapIntensity: 0.06 }],
    blackMarble: [() => quartzite('#1d1c1d', ['#2e2c2c', '#0e0e0f'], ['#c0924a', '#d9cdb6'], 1024), [9, 9], { roughness: 0.3, envMap: env, envMapIntensity: 0.05 }],
    greenMarble: [() => quartzite('#2b4239', ['#40594d', '#1a2a24'], ['#8fb3a0', '#d5dfd4'], 1024), [9, 9], { roughness: 0.3, envMap: env, envMapIntensity: 0.05 }],
    soapVein: [() => quartzite('#46494c', ['#55595c', '#373a3c'], ['#b4b7b9', '#e6e5e2'], 1024), [9, 9], { roughness: 0.55 }],
    onyx: [() => quartzite('#d6b17c', ['#efdcb4', '#bb8848'], ['#93602f', '#f6ead0'], 1024), [9, 9], { roughness: 0.3, envMap: env, envMapIntensity: 0.06 }],
    grayMarble: [() => quartzite('#b9b5af', ['#918e8a', '#d6d2cb'], ['#5f5e5f', '#9c8c74'], 1024), [14.58 / 3, 9], { roughness: 0.3, envMap: env, envMapIntensity: 0.06 }, true], // turns around in the middle of the fireplace, 14.58 ft from the middle of the house
    granite: [() => granite('#8b8987', ['#5b5a5a', '#a9a6a2', '#c9c6c1', '#7a7470', '#343435', '#96908a']), [5, 5], { roughness: 0.35, envMap: env, envMapIntensity: 0.06 }],
    herringbone: [() => herringbone(['#e9e7e3', '#dcdbd8', '#f1efeb', '#d2d2d1'], '#b3b0aa'), [2 * Math.SQRT2, 2 * Math.SQRT2], { roughness: 0.35 }],
    paleBrick: [() => brick(['#e6e1d8', '#dcd6cc', '#ece8e0', '#d2cabe', '#dfd9cf', '#c8b9ab'], '#d9d5cc'), [5.33, 5.33], { roughness: 0.95 }],
  };
  for (const [k, [, ft, p]] of Object.entries(LATE)) M[k] = std({ map: tex(canvas(1, 1, (g) => { g.fillStyle = '#ccc'; g.fillRect(0, 0, 1, 1); }), ft, aniso), color: PAINT_TINT, ...p });
  M.ready = (k) => { const late = LATE[k]; if (!late) return; delete LATE[k]; reseed(); M[k].map.dispose(); M[k].map = tex(late[0](), late[1], aniso); if (late[3]) M[k].map.wrapS = M[k].map.wrapT = THREE.MirroredRepeatWrapping; };
  return M;
}
