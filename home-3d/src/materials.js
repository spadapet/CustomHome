import * as THREE from 'three';
import { FLOOR0, FLOOR2, GARAGE_FLOOR } from './plan.js';
import { canvas, rnd, reseed, shade } from './art.js';
import { siding, BASE } from './siding.js';
import { mosaic } from './stonework.js';

const over = (a, b) => new THREE.Color().setRGB(a.r / b.r, a.g / b.g, a.b / b.b);

// Texture that covers `ft` = [width, height] feet of surface.
function tex(c, ft, aniso) {
  const t = new THREE.CanvasTexture(c);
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
// Painted boards hide nearly all of the grain.
const boards = (hex, vary, rows, wood = true) => canvas(2048, 2048, (g, w, h) => {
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
    if (rnd() < 0.22 && wood) {
      const x = bw * (0.15 + rnd() * 0.7), y = k * (0.25 + rnd() * 0.5), r = Math.min(k / 12, 3 + rnd() * 5);
      for (const [s, a] of [[2.6, 0.18], [1.7, 0.3], [1, 0.75]]) { b.globalAlpha = a; b.fillStyle = shade(col, 0.16); b.beginPath(); b.ellipse(x, y, r * s * 0.8, r * s, 0, 0, 7); b.fill(); }
    }
    b.globalAlpha = 0.55; b.fillStyle = shade(col, 0.1); b.fillRect(0, k - 2, bw, 2); b.fillRect(bw - 1.5, 0, 1.5, k);
  });
  for (let r = 0; r < rows; r++) {
    const start = rnd() * w;
    for (let x = 0; x < w;) {
      let l = (2.5 + rnd() * 4.5) * ft; if (w - x - l < 2.5 * ft) l = w - x;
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
const quartzite = (col) => canvas(2048, 2048, (g, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  const tiled = (draw) => { for (const x of [-w, 0, w]) for (const y of [-h, 0, h]) { g.save(); g.translate(x, y); draw(); g.restore(); } };
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w, y = rnd() * h, r = 90 + rnd() * 260, a = rnd() * 3, c = new THREE.Color(rnd() < 0.5 ? '#b7a07a' : '#e6dccb').getHexString();
    tiled(() => { g.translate(x, y); g.rotate(a); g.scale(1, 0.4); const f = g.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, '#' + c + '55'); f.addColorStop(1, '#' + c + '00'); g.fillStyle = f; g.fillRect(-r, -r, 2 * r, 2 * r); });
  }
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 17; i++) {
    const main = i < 7, pts = [[rnd() * w, rnd() * h]]; let a = 0.5 + rnd() * 0.7 + (rnd() < 0.25 ? 1.3 : 0);
    for (let n = 0; n < (main ? 46 : 20); n++) { a += (rnd() - 0.5) * 0.42; const [x, y] = pts.at(-1); pts.push([x + Math.cos(a) * 40, y + Math.sin(a) * 40]); }
    const color = rnd() < 0.6 ? '#86683c' : '#746c5e', wide = main ? 3 + rnd() * 3 : 1.4;
    for (const [k, alpha] of [[7, 0.05], [3, 0.1], [1, main ? 0.4 : 0.28]]) tiled(() => {
      g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = wide * k; g.beginPath(); g.moveTo(...pts[0]);
      for (let n = 1; n < pts.length - 1; n++) g.quadraticCurveTo(...pts[n], (pts[n][0] + pts[n + 1][0]) / 2, (pts[n][1] + pts[n + 1][1]) / 2);
      g.stroke();
    });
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

// Vintage-style rug with a faded medallion, 1 x 1 for the whole rug.
const vintageRug = () => canvas(1024, 1024, (g, w) => {
  const RUST = '#8a5f49', TAN = '#a8957c', CREAM = '#bfad93', BROWN = '#6b5747', SLATE = '#7b776d';
  g.fillStyle = BROWN; g.fillRect(0, 0, w, w);
  const frame = (i, c) => { g.fillStyle = c; g.fillRect(i, i, w - 2 * i, w - 2 * i); };
  frame(14, CREAM); frame(26, RUST); frame(118, CREAM); frame(130, BROWN); frame(146, TAN);
  const flower = (x, y, r, a, b, n = 8) => {
    for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate((i * Math.PI * 2) / n); g.fillStyle = i % 2 ? a : b; g.beginPath(); g.ellipse(0, -r * 0.6, r * 0.2, r * 0.42, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = CREAM; g.beginPath(); g.arc(x, y, r * 0.2, 0, 7); g.fill();
  };
  for (let i = 0; i < 12; i++) for (const [x, y] of [[72, 0], [w - 72, 0], [0, 72], [0, w - 72]]) { const t = 72 + (i * (w - 144)) / 11; flower(x || t, y || t, i % 2 ? 26 : 38, CREAM, i % 2 ? SLATE : TAN); }
  g.strokeStyle = BROWN; g.lineWidth = 3;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = 146 + 46 + i * 91.5, y = 146 + 46 + j * 91.5; g.beginPath(); g.moveTo(x, y - 45); g.lineTo(x + 45, y); g.lineTo(x, y + 45); g.lineTo(x - 45, y); g.closePath(); g.stroke(); flower(x, y, 27, (i + j) % 2 ? RUST : SLATE, CREAM); }
  const diamond = (r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2, q = r * (0.86 + 0.14 * Math.cos(a * 8)) * (0.8 + 0.2 * Math.abs(Math.cos(a * 2))); g.lineTo(w / 2 + Math.cos(a) * q, w / 2 + Math.sin(a) * q); } g.fill(); };
  diamond(300, CREAM); diamond(286, RUST); diamond(205, BROWN); diamond(195, TAN); flower(w / 2, w / 2, 165, RUST, SLATE, 16); flower(w / 2, w / 2, 80, CREAM, BROWN, 12);
  for (const [x, y] of [[215, 215], [w - 215, 215], [215, w - 215], [w - 215, w - 215]]) { g.fillStyle = RUST; g.beginPath(); g.arc(x, y, 64, 0, 7); g.fill(); flower(x, y, 60, CREAM, SLATE, 12); }
  g.globalAlpha = 0.24; frame(26, '#a18d76');
  for (let i = 0; i < 90000; i++) { g.globalAlpha = 0.1 + rnd() * 0.3; g.fillStyle = rnd() < 0.62 ? '#b7a48a' : '#4c3b30'; g.fillRect(rnd() * w, rnd() * w, 1 + rnd() * 5, 1.5); } // worn pile
  for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * w, r = 50 + rnd() * 150, f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, '#b8a58c55'); f.addColorStop(1, '#b8a58c00'); g.globalAlpha = 1; g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
});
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
const stripes = () => canvas(256, 256, (g, w) => { g.fillStyle = '#d9ccb4'; g.fillRect(0, 0, w, w); for (const [x, k] of [[40, 16], [64, 5], [78, 5], [168, 16], [192, 5], [206, 5]]) { g.fillStyle = '#9a5a3d'; g.fillRect(x, 0, k, w); } g.fillStyle = '#6b5a48'; for (let i = 0; i < 5000; i++) { g.globalAlpha = 0.14; g.fillRect(rnd() * w, rnd() * w, 2, 1); } });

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
const sign = (words, back) => canvas(512, 192, (g, w, h) => { g.fillStyle = back; g.fillRect(0, 0, w, h); g.fillStyle = '#f3f3f0'; g.font = `600 ${h * 0.42}px "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(words, w / 2, h / 2, w * 0.94); });
// Framed prints, kept to the colors used in the rooms.
const PRINTS = {
  hills: (g, w, h) => { // layered hills under a low sun
    g.fillStyle = '#ead9bc'; g.fillRect(0, 0, w, h); g.fillStyle = '#c98a55'; g.beginPath(); g.arc(w * 0.66, h * 0.36, w * 0.1, 0, 7); g.fill();
    ['#c9b08a', '#a98e68', '#8a8862', '#5f6549', '#3f4735'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (0.46 + i * 0.11) + Math.sin(x * (0.006 + i * 0.002) + i * 2.1) * h * 0.06 + Math.sin(x * 0.017 + i) * h * 0.015); g.lineTo(w, h); g.fill(); });
  },
  arches: (g, w, h) => { // nested arches
    g.fillStyle = '#efe4cf'; g.fillRect(0, 0, w, h); const s = Math.min(w, h);
    [['#8f5a40', 0.4], ['#efe4cf', 0.335], ['#c08a5c', 0.31], ['#efe4cf', 0.245], ['#68674c', 0.22], ['#efe4cf', 0.155], ['#d2b48c', 0.13]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2, h * 0.52, s * r, Math.PI, 0); g.lineTo(w / 2 + s * r, h * 0.84); g.lineTo(w / 2 - s * r, h * 0.84); g.fill(); });
  },
  leaves: (g, w, h) => { // one botanical stem
    g.fillStyle = '#f1e9d8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5f6549'; g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(w * 0.47, h * 0.93); g.quadraticCurveTo(w * 0.56, h * 0.5, w * 0.5, h * 0.1); g.stroke();
    for (let i = 0; i < 9; i++) { const t = i / 9, y = h * (0.82 - t * 0.7), x = w * (0.49 + Math.sin(t * 3) * 0.035), k = i % 2 ? 1 : -1; g.save(); g.translate(x, y); g.rotate(k * (0.95 - t * 0.3)); g.fillStyle = i % 3 ? '#7c8361' : '#596147'; g.beginPath(); g.ellipse(0, -h * 0.095, w * 0.045, h * 0.1 * (1 - t * 0.35), 0, 0, 7); g.fill(); g.restore(); }
  },
  sea: (g, w, h) => { // quiet abstract, in wide bands
    ['#dfd3bd', '#cfc3ac', '#a9b0a6', '#7d8d90', '#5e7076', '#c4ab86', '#d9c7a6'].forEach((c, i, all) => { g.fillStyle = c; g.beginPath(); const y = (h * i) / all.length; g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + (i ? Math.sin(x * 0.009 + i * 1.7) * h * 0.022 : 0)); g.lineTo(w, h); g.fill(); });
  },
  chalk: (g, w, h) => {
    g.fillStyle = '#2b302d'; g.fillRect(0, 0, w, h); g.globalAlpha = 0.06; g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, w * 0.2, h * 0.07, rnd(), 0, 7); g.fill(); }
    g.globalAlpha = 0.85; g.lineWidth = w * 0.009; g.lineCap = 'round'; const line = (c, ...p) => { g.strokeStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * w, y * h)); g.stroke(); };
    const c = '#f3efe2', y = '#eacb7a'; line(c, [0.14, 0.86], [0.14, 0.55], [0.42, 0.55], [0.42, 0.86], [0.14, 0.86]); line('#d99a80', [0.09, 0.57], [0.28, 0.33], [0.47, 0.57]); line(c, [0.24, 0.86], [0.24, 0.68], [0.32, 0.68], [0.32, 0.86]); line('#a9c08d', [0.04, 0.87], [0.95, 0.87]);
    g.strokeStyle = y; g.beginPath(); g.arc(w * 0.8, h * 0.24, w * 0.06, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = w / h; line(y, [0.8 + Math.cos(a) * 0.08, 0.24 + Math.sin(a) * 0.08 * r], [0.8 + Math.cos(a) * 0.115, 0.24 + Math.sin(a) * 0.115 * r]); }
    g.fillStyle = c; g.font = `${h * 0.2}px "Segoe Print", "Comic Sans MS", cursive`; g.fillText('a b c', w * 0.53, h * 0.68);
  },
};

// Cancels the scene's warm light, so a painted surface looks on screen like the color that was picked.
const TINT = new THREE.Color().setRGB(1.4, 1.6, 1.93), PAINT_TINT = new THREE.Color().setRGB(1.36, 1.44, 1.55), SHINY_TINT = new THREE.Color().setRGB(1.48, 1.59, 1.78); // the full tint turns pale paint blue in the kitchen, and metal and glaze blue outside
export function createMaterials(aniso, env) {
  const std = (p) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...p });
  const M = {
    brick: std({ roughness: 0.95 }), pier: std({ roughness: 0.95 }), shingleLow: std({ roughness: 1, side: THREE.DoubleSide }), seam: std({ side: THREE.DoubleSide }), ashlar: std({}), ashlarStone: std({ roughness: 0.95 }), ashlarJoint: std({ roughness: 1 }), trimShade: std({ side: THREE.DoubleSide }), clad: std({ side: THREE.DoubleSide }), cladShade: std({}), cladLeft: std({ side: THREE.DoubleSide }), cladLeftShade: std({}), cladMiddle: std({ side: THREE.DoubleSide }), cladMiddleShade: std({}), gable: std({ side: THREE.DoubleSide }), gableShade: std({}), dormerTrim: std({ roughness: 0.6, side: THREE.DoubleSide }), shutter: std({ roughness: 0.65 }), shutterShade: std({}), rosy: std({ color: 0xc9607e }), trim: std({ color: 0xf6f3ea, roughness: 0.6 }), stone: std({ color: 0xd8cfbd }), shingle: std({ roughness: 1 }),
    frame: std({ roughness: 0.5 }), rail: std({ color: 0x3a251b, roughness: 0.5 }), door: std({ color: 0x26394a, roughness: 0.5 }), entry: std({ roughness: 0.55 }), entryAcross: std({ roughness: 0.55 }), entryShade: std({}), garage: std({ roughness: 0.6 }), garageAcross: std({ roughness: 0.6 }), garageShade: std({}), column: std({ roughness: 0.6 }), columnShade: std({}), lintel: std({ roughness: 0.75 }), lintelUp: std({ roughness: 0.75 }), lintelShade: std({}), lintelBrick: std({ roughness: 0.95 }), lintelMortar: std({}), frosted: std({ color: new THREE.Color(0xcfdadc).multiply(TINT), roughness: 0.3 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x4f606b, roughness: 0.05, metalness: 0.75, transparent: true, opacity: 0.72, depthWrite: false }),
    glassSolid: new THREE.MeshStandardMaterial({ color: 0x4f606b, roughness: 0.05, metalness: 0.75 }), // over solid door panels
    lamp: std({ color: 0xffe3ad, emissive: 0xffc566, emissiveIntensity: 0.9 }),
    plaster: std({}), riser: std({ color: 0xf1eee7 }), cap: std({ color: 0x3c4147 }), leaf: std({ color: new THREE.Color('#f7f6f2').multiply(TINT), roughness: 0.5 }),
    concrete: std({ map: tex(speckle('#a9a7a1', 0.08), [8, 8], aniso) }), concreteLight: std({ map: tex(speckle('#bcbab4', 0.06), [8, 8], aniso) }), drive: std({ map: tex(speckle('#a3a29d', 0.09), [9, 9], aniso) }),
    road: std({ map: tex(speckle('#808182', 0.08), [9, 9], aniso) }), lotLine: std({ map: tex(speckle('#48602c', 0.17, 14000), [16, 16], aniso), roughness: 1 }),
    walk: std({}), grass: std({ map: tex(speckle('#6f8a4c', 0.17, 14000), [16, 16], aniso), roughness: 1 }),
    wood: std({ roughness: 0.6 }), tread: std({ roughness: 0.6 }), handrail: std({ roughness: 0.6 }), casing: std({ color: new THREE.Color('#f7f6f2').multiply(TINT), roughness: 0.6 }), casingShade: std({ color: new THREE.Color('#a9a59c').multiply(TINT) }), tile: std({ map: tex(tile('#cdd2d2'), [4, 4], aniso), roughness: 0.4 }), tileLight: std({ color: 0xe8ecec, roughness: 0.4 }),
    metal: std({ color: 0x2b2d2f, roughness: 0.4, metalness: 0.6 }), steel: std({ color: 0xb9bdc0, roughness: 0.35, metalness: 0.6 }), dark: std({ color: 0x1f2123, roughness: 0.5 }),
    cabinet: std({ color: 0xe9e6de, roughness: 0.6 }), counter: std({ color: 0x8d8f90, roughness: 0.3 }), ceramic: std({ color: 0xfbfbf9, roughness: 0.25 }), water: std({ color: 0xa9cfdc, roughness: 0.1 }),
    sofa: std({ color: 0x7c8b98, roughness: 1 }), chair: std({ color: 0x54483d }), table: std({ color: 0x7a5233, roughness: 0.6 }), bed: std({ color: 0xaebccb, roughness: 1 }),
    car: std({ color: 0x5b7286, roughness: 0.35, metalness: 0.4 }), truck: std({ color: 0x8c2f2b, roughness: 0.35, metalness: 0.4 }), carGlass: std({ color: 0x20262b, roughness: 0.1, metalness: 0.5 }), carPaint: std({ color: new THREE.Color('#eeeeec').multiply(new THREE.Color().setRGB(1.46, 1.53, 1.62)), roughness: 0.3 }), deskFrame: std({ color: 0x5b5550, roughness: 0.55 }), carSeam: std({ color: 0x3a3d40, roughness: 0.8 }), tire: std({ color: 0x1a1a1b, roughness: 0.95 }),
    headlamp: std({ color: 0xf2f6f8, emissive: 0xdfeaf2, emissiveIntensity: 0.45, roughness: 0.2 }), taillamp: std({ color: 0xa81812, emissive: 0x8a0d08, emissiveIntensity: 0.4, roughness: 0.25 }), caliper: std({ color: 0x1f5fae, roughness: 0.4 }), led: std({ color: 0x4fd08a, emissive: 0x38c878, emissiveIntensity: 1 }),
    shrub: std({ color: 0x4d6b38, roughness: 1 }),
  };
  { const [picture, ft] = siding('lap', null, 'paint'); M.trimLap = std({ map: tex(picture, ft, aniso), roughness: 0.9, side: THREE.DoubleSide }); }
  // Kitchen
  const tinted = (hex, p) => std({ color: new THREE.Color(hex).multiply(TINT), ...p }), OAK = '#92765a', grain = oak(OAK), veined = quartzite('#d3c6ae'), across = tex(grain, [4, 8], aniso);
  across.rotation = Math.PI / 2;
  Object.assign(M, {
    deskTop: tinted('#5c4735', { roughness: 0.5 }), oak: std({ map: tex(grain, [4, 8], aniso), color: TINT, roughness: 0.55 }), board: std({ map: tex(grain, [4, 8], aniso), color: TINT, roughness: 0.55 }), oakAcross: std({ map: across, color: TINT, roughness: 0.55 }), oakPanel: std({ map: tex(grain, [4, 8], aniso), color: TINT.clone().multiplyScalar(0.72), roughness: 0.6 }), oakDark: tinted('#4a3622'), gap: tinted('#2c2016'), walnut: tinted('#5b3a24', { roughness: 0.5 }),
    quartz: std({ map: tex(veined, [14, 14], aniso), color: new THREE.Color().setRGB(0.93, 0.95, 0.98), roughness: 0.3 }), hood: std({ color: 0xf3eee3, roughness: 0.8 }), porcelain: std({ color: 0xfaf7f0, roughness: 0.2 }), crock: tinted('#b9b1a2', { roughness: 0.5 }), clay: tinted('#a8613f'),
    crystal: std({ color: 0xe6f0f2, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.6 }),
    brass: std({ color: 0xd3a765, roughness: 0.35, metalness: 0.4 }), matteBlack: std({ color: 0x17181a, roughness: 0.45, metalness: 0.3 }), blackGlass: std({ color: 0x121211, roughness: 0.3 }), zone: std({ color: 0x6d7073 }), stainless: std({ map: tex(brushed('#c4c3c0'), [2, 2], aniso), color: new THREE.Color().setRGB(1.3, 1.36, 1.44), roughness: 0.42, metalness: 0.1 }), bar: std({ color: new THREE.Color().setRGB(1.08, 1.12, 1.17), roughness: 0.25, metalness: 0.2 }), ovenGlass: std({ color: new THREE.Color('#7c7f80').multiplyScalar(1.5), roughness: 0.3 }), bezel: std({ color: 0xa9adb0, roughness: 0.4 }),
    speedView: std({ map: tex(ovenView(1012, 352, [0.38, 0.46], []), [1, 1], aniso), color: new THREE.Color().setRGB(2.1, 2.15, 2.2), roughness: 0.3 }), steamView: std({ map: tex(ovenView(1112, 738, [0.46, 0.22], [0.44, 0.66, 0.85]), [1, 1], aniso), color: new THREE.Color().setRGB(2.1, 2.15, 2.2), roughness: 0.3 }),
    clock: std({ map: tex(clock(), [1, 1], aniso), emissive: 0xffffff, emissiveMap: tex(clock(), [1, 1], aniso), emissiveIntensity: 0.45 }),
    leather: tinted('#7d4c2f', { roughness: 0.55 }), shade: std({ color: 0xfff1d6, emissive: 0xffd08a, emissiveIntensity: 0.75, side: THREE.DoubleSide }), herb: tinted('#5d7d3f'),
    bottle: std({ color: 0x24381f, roughness: 0.12 }), amber: std({ color: 0x7a4a14, roughness: 0.12 }), apple: tinted('#a3261d', { roughness: 0.35 }), orange: tinted('#d9822b', { roughness: 0.6 }), pear: tinted('#8aa843', { roughness: 0.45 }), lemon: tinted('#e2c23c', { roughness: 0.5 }),
    glow: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pool()), color: 0xffc478, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  });
  M.shingle.side = THREE.DoubleSide;
  // Garden. Leaves and petals are flat, so they show from both sides.
  for (const [name, hex] of [['leafVine', '#4c7034'], ['leafFresh', '#6f8f43'], ['leafPea', '#7d9a66'], ['pod', '#7da345'], ['cucumber', '#2f5427'], ['burgundy', '#5e3a3a'], ['bloomWhite', '#efece2']]) M[name] = tinted(hex, { roughness: 1, side: THREE.DoubleSide });
  M.shrub.side = THREE.DoubleSide;
  // Living room
  const mapped = (hex, base, map, ft, p) => std({ map: tex(map, ft, aniso), color: over(new THREE.Color(hex), new THREE.Color(base)).multiply(TINT), ...p }), wooden = (hex, p) => mapped(hex, OAK, grain, [4, 8], p);
  const rough = speckle('#d8d8d8', 0.13, 12000), cloth = speckle('#d8d8d8', 0.09, 26000), loops = speckle('#d8d8d8', 0.2, 16000), woven = weave('#a98a62', 26, 5, 0.45);
  M.mulch = mapped('#4b3526', '#d8d8d8', rough, [2, 2], { roughness: 1 });
  for (const [name, tones] of [['ledge', ['#b59a76', '#a3835d', '#c4ad8c', '#94775a', '#ab8f70']], ['brown', ['#5d4636', '#6d5342', '#4d3a2e', '#7a604c', '#574438']]]) tones.forEach((hex, i) => (M[name + i] = mapped(hex, '#d8d8d8', rough, [2.5, 2.5], { roughness: 0.95 })));
  Object.assign(M, {
    mortar: tinted('#3b3026'), mortarLight: tinted('#a8977d'), fireBrick: mapped('#ffffff', '#ffffff', brick(['#8c4a35', '#9c5a41', '#7b3f2e', '#a86a4e', '#874f3c'], '#b3a48e'), [5.33, 5.33], { roughness: 0.95 }),
    travertine: mapped('#c9b492', '#c9b492', banded('#c9b492'), [6, 6], { roughness: 0.6 }), limewash: mapped('#d8cbb5', '#d8cbb5', cloudy('#d8cbb5'), [8, 8], { roughness: 1 }), hearthStone: mapped('#8f7a62', '#c9b492', banded('#c9b492'), [6, 6], { roughness: 0.6 }),
    slat: wooden('#a5774d'), cedar: wooden('#a87b52', { roughness: 0.9 }), cedarDark: wooden('#94683f', { roughness: 0.9 }), cedarShade: tinted('#4a3423', { roughness: 1 }), split0: wooden('#d2ab74', { roughness: 1 }), split1: wooden('#c0935c', { roughness: 1 }), split2: wooden('#dcbd8c', { roughness: 1 }), bark0: wooden('#6f5d4b', { roughness: 1 }), bark1: wooden('#5c4b3c', { roughness: 1 }), bark2: wooden('#806f5c', { roughness: 1 }), rackGray: tinted('#6e6a64', { roughness: 0.5 }),
    ...Object.fromEntries(Object.entries({ Gray: ['#4b4e50', 'garbage', 'GARBAGE'], Blue: ['#245a9c', 'recycle', 'RECYCLE'], Green: ['#3f6b3a', 'yardWaste', 'YARD WASTE'] }).flatMap(([c, [hex, name, words]]) => [['can' + c, tinted(hex, { roughness: 0.6 })], [name, mapped('#ffffff', '#ffffff', sign(words, hex), [1, 1], { roughness: 0.6 })]])), ...Object.fromEntries(Object.entries({ Flour: '#4a627c', Rice: '#8e3b2c', Sugar: '#6b5a48', Oats: '#8e3b2c', Cereal: '#33465c', Pasta: '#33465c', Chips: '#33465c' }).map(([k, hex]) => ['label' + k, mapped('#ffffff', '#ffffff', sign(k.toUpperCase(), hex), [1, 1], { roughness: 0.7 })])), dockGray: tinted('#7b7875', { roughness: 0.5 }), ninja: mapped('#ffffff', '#ffffff', sign('NINJA', '#121211'), [1, 1], { roughness: 0.6 }), roborock: mapped('#ffffff', '#ffffff', sign('roborock', '#7b7875'), [1, 1], { roughness: 0.5 }), potato: tinted('#b08a5c', { roughness: 0.9 }), straw: tinted('#d2b06c', { roughness: 0.9 }), oil: tinted('#d9a93a', { roughness: 0.15 }), smoke: std({ color: 0x5d666c, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.75 }), pegboard: mapped('#ffffff', '#ffffff', pegs('#b98f62'), [1, 1]), slatBack: tinted('#2a1e15'), mantel: wooden('#7a5334', { roughness: 0.65 }), bronze: std({ color: 0x5a4126, roughness: 0.4, metalness: 0.4 }), bronzeShade: std({ color: 0x2f2115, roughness: 0.5, metalness: 0.2 }),
    firebox: std({ color: 0x1b1613, roughness: 0.9 }), char: std({ color: 0x2c2521, roughness: 1 }), driftwood: tinted('#7c6550', { roughness: 1 }), ember: std({ color: 0xff6a1c, emissive: 0xff5a12, emissiveIntensity: 1.3 }), flame: flames(M.fire = { time: { value: 0 }, power: { value: 1 } }),
    fireGlow: Object.assign(M.glow.clone(), { color: new THREE.Color(0xff8a3c), opacity: 0.34 }), screen: std({ color: 0x0b0c0e, roughness: 0.18, metalness: 0.2 }), candle: tinted('#e9dcc0', { roughness: 0.6 }),
    couch: mapped('#a08f7c', '#d8d8d8', cloth, [2, 2], { roughness: 1 }), boucle: mapped('#c9b99f', '#d8d8d8', loops, [1.6, 1.6], { roughness: 1 }), rust: mapped('#8f5a40', '#d8d8d8', cloth, [2, 2], { roughness: 1 }), moss: mapped('#68674c', '#d8d8d8', cloth, [2, 2], { roughness: 1 }), cream: mapped('#ddd0b8', '#d8d8d8', cloth, [2, 2], { roughness: 1 }),
    knit: mapped('#d9c9ab', '#d8d8d8', loops, [1, 1], { roughness: 1 }), stripe: mapped('#ffffff', '#ffffff', stripes(), [1, 1], { roughness: 1 }), rug: mapped('#ffffff', '#ffffff', vintageRug(), [1, 1], { roughness: 1 }), rugEdge: tinted('#4f3e32', { roughness: 1 }),
    woven: mapped('#ffffff', '#ffffff', woven, [1, 1], { roughness: 0.9 }), olive: tinted('#75805a', { roughness: 0.8 }),
    pine: std({ map: new THREE.CanvasTexture(fir()), color: TINT, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 }), pineDark: tinted('#1f2f1c', { roughness: 1 }), bauble: tinted('#8e1f1c', { roughness: 0.25 }), copper: tinted('#a8623c', { roughness: 0.3 }), pearl: tinted('#f1e8d6', { roughness: 0.45 }), skin: tinted('#d9a784'), hair: tinted('#8a5a30'),
    beamWood: std({ map: across, color: over(new THREE.Color('#b8946a'), new THREE.Color(OAK)).multiply(TINT), roughness: 0.6 }), ebony: std({ color: 0x2a211b, roughness: 0.3 }), ivory: std({ color: 0xf6f0e2, roughness: 0.35 }),
  });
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
  for (const [k, draw] of Object.entries(PRINTS)) M[k] = mapped('#ffffff', '#ffffff', canvas(512, k === 'chalk' ? 427 : 512, draw), [1, 1], { roughness: 0.9 });
  const poured = tex(pebbles(), [4, 4], aniso); M.concretePebble = std({ map: poured, roughness: 0.95 }); M.concreteCut = std({ map: poured, roughness: 1 }); // the porches and the joints cut in them
  M.trim.side = THREE.DoubleSide; M.trimShade.color.copy(M.trim.color).multiplyScalar(0.45);
  // One-foot grid, drawn by the floor materials themselves and only at floor height, so stairs and rails stay plain.
  M.grid = { value: 0 };
  const onFloor = [FLOOR0, 0, FLOOR2, GARAGE_FLOOR].map((z) => `(vGridPos.y > ${(z - 0.03).toFixed(3)} && vGridPos.y < ${(z + 0.14).toFixed(3)})`).join(' || ');
  const addGrid = (s) => {
    s.uniforms.uGrid = M.grid;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGridPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGridPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGridPos;\nuniform float uGrid;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      vec2 gridPx = max(fwidth(vGridPos.xz), vec2(1e-4));
      if (uGrid > 0.5 && (${onFloor})) {
        vec2 gridLine = 1.0 - smoothstep(vec2(0.0), vec2(1.0), (abs(fract(vGridPos.xz - 0.5) - 0.5) - 0.012) / gridPx);
        gridLine *= min(vec2(1.0), 0.4 / gridPx); // fade where lines would be closer than a few pixels
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.03, 0.05), 0.7 * max(gridLine.x, gridLine.y));
      }`);
  };
  for (const k of ['wood', 'tile', 'tileLight', 'concreteLight']) M[k].onBeforeCompile = addGrid;
  const setMap = (part, c, ft) => { const m = M[part], old = m.map; m.map = tex(c, ft, aniso); m.color.copy(TINT); if (old) old.dispose(); else m.needsUpdate = true; };
  const flat = (part, hex, map = '#ffffff') => M[part].color.copy(over(new THREE.Color(hex), new THREE.Color(map))).multiply(TINT);
  const CABINET = ['oak', 'oakAcross', 'oakPanel'], grains = CABINET.map((k) => M[k].map), TOEKICK = over(new THREE.Color('#4a3622'), new THREE.Color(OAK)), SEAM = over(new THREE.Color('#2c2016'), new THREE.Color(OAK));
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
    reseed();
    if (part === 'brick') { // brick columns stay brick on a house with siding
      setMap('pier', brick(c.tones, c.mortar), [5.33, 5.33]); if (c.siding) { setMap('brick', ...siding(c.siding, null, 'paint')); flat('brick', c.hex, BASE); } else setMap('brick', brick(c.tones, c.mortar), [5.33, 5.33]);
    } else if (part === 'shingle') {
      for (const [k, metal] of [['shingle', c.metal === 'metal'], ['shingleLow', c.metal !== 'shingles']]) { if (metal) setMap(k, sheets(c.hex), [4, 4]); else setMap(k, shingle(c.hex), [6.5, 6.5]); M[k].roughness = metal ? 0.55 : 1; }
      M.seam.color.set(c.hex).multiply(TINT); M.seam.roughness = 0.55;
    }
    else if (part === 'walk') { setMap('walk', tile(c.hex), [6, 6]); const stone = c.base ?? c.hex; setMap('ashlar', ashlar(stone), [8, 4]); setMap('ashlarStone', stoneTones(stone), [1, 1]); flat('ashlarJoint', shade(stone, 0.5)); flat('concretePebble', c.hex, PEBBLE); M.concreteCut.color.copy(M.concretePebble.color).multiplyScalar(0.22); }
    else if (part === 'floor') {
      const rows = Math.round(120 / c.width), art = boards(c.hex, c.vary, rows, c.grain), ft = [20, (rows * c.width) / 12];
      setMap('wood', art, ft); setMap('tread', treads(c.hex, c.grain), [10, 7.2]);
      flat('handrail', c.hex);
    } else if (part === 'cabinets') cabinets(c);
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
  M.siding = (hex) => M.trimLap.color.copy(over(new THREE.Color(hex), new THREE.Color(BASE)).multiply(TINT)); // of the walls that the blueprint shows without brick
  M.tone = (part, c) => { paintable([part], part + 'Shade', 0.4, c); if (c.roof) M[part].color.copy(M.trim.color); };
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
  for (const k of [...COVERED, 'glass', 'glassSolid', 'carGlass', 'steel', 'metal', 'car', 'truck', 'carPaint', 'blackGlass', 'brass', 'crystal', 'quartz', 'porcelain', 'matteBlack', 'bottle', 'amber', 'screen', 'ebony', 'bronze', 'bauble', 'copper', 'mirror']) { M[k].envMap = env; M[k].envMapIntensity = ['crystal', 'mirror'].includes(k) ? 0.9 : k.startsWith('glass') ? 0.6 : ['quartz', 'porcelain', 'matteBlack', 'screen', 'ebony', 'carPaint', 'blackGlass'].includes(k) ? 0.06 : 0.25; }
  // Materials that differ only in color and shine. `Builder.section` draws each kind as one mesh, much quicker than one for every color, and keeps the
  // color and finish of each triangle with its points. Leave out what the options repaint and the mirror,
  // because these are fixed when a section is drawn, and the stone that `coverage.js` finds by name.
  const APART = /^(brick|pier|seam|ashlar|walk|tread|shingle|stone|mirror|plaster|handrail|entry|garage|column|lintel|clad|gable|shutter|dormerTrim|frame|trim|oak|gap)/; M.blend = {};
  for (const [kind, map] of [['plain'], ['shiny'], ['cloth', cloth], ['grain', grain]]) {
    const shiny = kind === 'shiny', all = Object.entries(M).filter(([k, m]) => m.isMeshStandardMaterial && !APART.test(k) && (map ? m.map?.image === map && m.map.rotation === 0 : !m.map) && (shiny ? m.envMap || m.metalness : !m.envMap && !m.metalness) && !m.transparent && m.side === THREE.FrontSide && !m.emissive.getHex() && !Object.hasOwn(m, 'onBeforeCompile'));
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
  return M;
}
