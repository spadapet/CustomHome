import * as THREE from 'three';
import { FLOOR2, GARAGE_FLOOR } from './plan.js';

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const shade = (hex, k) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;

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
const ashlar = (col) => canvas(768, 256, (g, w, h) => {
  g.fillStyle = shade(col, 0.42); g.fillRect(0, 0, w, h);
  const rows = 6, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let x = 0; x < w;) {
    let k = 70 + rnd() * 110; if (w - x - k < 70) k = w - x;
    g.fillStyle = shade(col, 0.74 + rnd() * 0.34); g.fillRect(x + 2, r * rh + 2, k - 4, rh - 4); x += k;
  }
});
const shingle = (col) => canvas(512, 512, (g, w, h) => {
  const rows = 14, rh = h / rows; for (let r = 0; r < rows; r++) { let x = -20; while (x < w) { const k = 22 + rnd() * 34; g.fillStyle = shade(col, 0.72 + rnd() * 0.5); g.fillRect(x, r * rh, k, rh); x += k; } g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, r * rh, w, 3); }
});
// Hardwood boards, mixing paler and darker wood as hickory does. Covers 20 ft of length and a whole number of boards.
const BOARD_TONES = ['#ccae86', '#c6a67b', '#bf9b70', '#b78f64', '#ac8359', '#a0764e', '#946a44'].map((t) => over(new THREE.Color(t), new THREE.Color('#b78f64')));
const boards = (hex, vary, rows) => canvas(2048, 2048, (g, w, h) => {
  const base = new THREE.Color(hex), k = h / rows, ft = w / 20;
  const tones = BOARD_TONES.map((t) => `#${new THREE.Color(1, 1, 1).lerp(t, vary).multiply(base).getHexString()}`);
  const board = (l) => canvas(Math.ceil(l), Math.ceil(k), (b, bw) => {
    const t = Math.min(tones.length - 1, Math.floor(rnd() * rnd() * 9)), col = shade(tones[t], 0.95 + rnd() * 0.1);
    b.fillStyle = col; b.fillRect(0, 0, bw, k);
    const streak = (y, tall, color, alpha) => {
      const p = rnd() * 6, amp = 2 + rnd() * 5, f = 0.004 + rnd() * 0.008;
      b.globalAlpha = alpha; b.strokeStyle = color; b.lineWidth = tall; b.beginPath();
      for (let x = -10; x <= bw + 10; x += 10) b.lineTo(x, y + Math.sin(x * f + p) * amp);
      b.stroke();
    };
    if (rnd() < 0.35) streak(rnd() * k, k * (0.25 + rnd() * 0.35), t < 3 ? tones[5] : tones[1], 0.4); // heartwood and sapwood in one board
    for (let n = 0; n < k / 5; n++) streak(rnd() * k, 0.8 + rnd() * 2.4, shade(col, rnd() < 0.75 ? 0.68 : 1.18), 0.16 + rnd() * 0.24);
    if (rnd() < 0.22) {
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
const treads = (hex) => canvas(2048, 1536, (g, w, h) => {
  const k = h / TREAD_TONES.length;
  TREAD_TONES.forEach((tone, n) => {
    const col = shade(hex, tone);
    g.save(); g.beginPath(); g.rect(0, n * k, w, k); g.clip(); g.globalAlpha = 1; g.fillStyle = col; g.fillRect(0, n * k, w, k);
    const streak = (tall, color, alpha) => {
      const y = (n + rnd()) * k, p = rnd() * 6, q = rnd() * 6, amp = 3 + rnd() * 9, f = (Math.PI * 2) / w;
      g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = tall; g.beginPath();
      for (let x = -16; x <= w + 16; x += 16) g.lineTo(x, y + Math.sin(x * f + p) * amp + Math.sin(x * f * 3 + q) * amp * 0.35);
      g.stroke();
    };
    for (let i = 0; i < 5; i++) streak(20 + rnd() * 50, shade(col, i % 2 ? 0.88 : 1.1), 0.22);
    for (let i = 0; i < 75; i++) streak(0.8 + rnd() * 2.6, shade(col, rnd() < 0.75 ? 0.66 : 1.2), 0.14 + rnd() * 0.24);
    g.restore();
  });
});
const tile = (col, n = 4) => canvas(256, 256, (g, w) => { g.fillStyle = shade(col, 0.75); g.fillRect(0, 0, w, w); const k = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade(col, 0.95 + rnd() * 0.1); g.fillRect(i * k + 1.5, j * k + 1.5, k - 3, k - 3); } });
const speckle = (col, amt, n = 9000) => canvas(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = shade(col, 1 - amt + rnd() * amt * 2); g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } });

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

// Cancels the scene's warm light, so a painted surface looks on screen like the color that was picked.
const TINT = new THREE.Color().setRGB(1.4, 1.6, 1.93), PAINT_TINT = new THREE.Color().setRGB(1.36, 1.44, 1.55); // the full tint turns pale paint blue in the kitchen
export function createMaterials(aniso) {
  const std = (p) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...p });
  const M = {
    brick: std({ roughness: 0.95 }), ashlar: std({}), stucco: std({ roughness: 1, map: tex(speckle('#e8e8e8', 0.025, 14000), [5, 5], aniso) }), trim: std({ color: 0xf6f3ea, roughness: 0.6 }), stone: std({ color: 0xd8cfbd }), shingle: std({ roughness: 1 }),
    frame: std({ roughness: 0.5 }), rail: std({ color: 0x3a251b, roughness: 0.5 }), batten: std({ roughness: 0.8 }), door: std({ color: 0x26394a, roughness: 0.5 }), garage: std({ roughness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x4f606b, roughness: 0.05, metalness: 0.75, transparent: true, opacity: 0.72, depthWrite: false }),
    glassSolid: new THREE.MeshStandardMaterial({ color: 0x4f606b, roughness: 0.05, metalness: 0.75 }), // over solid door panels
    lamp: std({ color: 0xffe3ad, emissive: 0xffc566, emissiveIntensity: 0.9 }),
    plaster: std({}), riser: std({ color: 0xf1eee7 }), cap: std({ color: 0x3c4147 }), leaf: std({ color: new THREE.Color('#f7f6f2').multiply(TINT), roughness: 0.5 }),
    concrete: std({ map: tex(speckle('#a9a7a1', 0.08), [8, 8], aniso) }), concreteLight: std({ map: tex(speckle('#bcbab4', 0.06), [8, 8], aniso) }), drive: std({ map: tex(speckle('#a3a29d', 0.09), [9, 9], aniso) }),
    walk: std({}), paver: std({ map: tex(tile('#b9b2a5', 4), [6, 6], aniso) }), grass: std({ map: tex(speckle('#6f8a4c', 0.17, 14000), [16, 16], aniso), roughness: 1 }),
    wood: std({ roughness: 0.6 }), tread: std({ roughness: 0.6 }), handrail: std({ roughness: 0.6 }), casing: std({ color: new THREE.Color('#f7f6f2').multiply(TINT), roughness: 0.6 }), tile: std({ map: tex(tile('#cdd2d2'), [4, 4], aniso), roughness: 0.4 }), tileLight: std({ color: 0xe8ecec, roughness: 0.4 }),
    metal: std({ color: 0x2b2d2f, roughness: 0.4, metalness: 0.6 }), steel: std({ color: 0xb9bdc0, roughness: 0.35, metalness: 0.6 }), dark: std({ color: 0x1f2123, roughness: 0.5 }),
    cabinet: std({ color: 0xe9e6de, roughness: 0.6 }), counter: std({ color: 0x8d8f90, roughness: 0.3 }), ceramic: std({ color: 0xfbfbf9, roughness: 0.25 }), water: std({ color: 0xa9cfdc, roughness: 0.1 }),
    sofa: std({ color: 0x7c8b98, roughness: 1 }), chair: std({ color: 0x54483d }), table: std({ color: 0x7a5233, roughness: 0.6 }), bed: std({ color: 0xaebccb, roughness: 1 }),
    car: std({ color: 0x5b7286, roughness: 0.35, metalness: 0.4 }), truck: std({ color: 0x8c2f2b, roughness: 0.35, metalness: 0.4 }), carGlass: std({ color: 0x20262b, roughness: 0.1, metalness: 0.5 }),
    shrub: std({ color: 0x4d6b38, roughness: 1 }),
  };
  // Kitchen
  const tinted = (hex, p) => std({ color: new THREE.Color(hex).multiply(TINT), ...p }), OAK = '#92765a', grain = oak(OAK), across = tex(grain, [4, 8], aniso);
  across.rotation = Math.PI / 2;
  Object.assign(M, {
    oak: std({ map: tex(grain, [4, 8], aniso), color: TINT, roughness: 0.55 }), board: std({ map: tex(grain, [4, 8], aniso), color: TINT, roughness: 0.55 }), oakAcross: std({ map: across, color: TINT, roughness: 0.55 }), oakPanel: std({ map: tex(grain, [4, 8], aniso), color: TINT.clone().multiplyScalar(0.72), roughness: 0.6 }), oakDark: tinted('#4a3622'), gap: tinted('#2c2016'), walnut: tinted('#5b3a24', { roughness: 0.5 }),
    quartz: std({ map: tex(quartzite('#d3c6ae'), [14, 14], aniso), color: new THREE.Color().setRGB(0.93, 0.95, 0.98), roughness: 0.3 }), hood: std({ color: 0xf3eee3, roughness: 0.8 }), porcelain: std({ color: 0xfaf7f0, roughness: 0.2 }), crock: tinted('#b9b1a2', { roughness: 0.5 }), clay: tinted('#a8613f'),
    crystal: std({ color: 0xe6f0f2, roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.6 }),
    brass: std({ color: 0xd3a765, roughness: 0.35, metalness: 0.4 }), brassShade: std({ color: 0x7a5c30, roughness: 0.5, metalness: 0.2 }), matteBlack: std({ color: 0x17181a, roughness: 0.45, metalness: 0.3 }), blackGlass: std({ color: 0x121211, roughness: 0.3 }), zone: std({ color: 0x6d7073 }), stainless: std({ map: tex(brushed('#c4c3c0'), [2, 2], aniso), color: new THREE.Color().setRGB(1.3, 1.36, 1.44), roughness: 0.42, metalness: 0.1 }), bar: std({ color: new THREE.Color().setRGB(1.08, 1.12, 1.17), roughness: 0.25, metalness: 0.2 }), ovenGlass: std({ color: new THREE.Color('#7c7f80').multiplyScalar(1.5), roughness: 0.3 }), bezel: std({ color: 0xa9adb0, roughness: 0.4 }),
    speedView: std({ map: tex(ovenView(1012, 352, [0.38, 0.46], []), [1, 1], aniso), color: new THREE.Color().setRGB(2.1, 2.15, 2.2), roughness: 0.3 }), steamView: std({ map: tex(ovenView(1112, 738, [0.46, 0.22], [0.44, 0.66, 0.85]), [1, 1], aniso), color: new THREE.Color().setRGB(2.1, 2.15, 2.2), roughness: 0.3 }),
    clock: std({ map: tex(clock(), [1, 1], aniso), emissive: 0xffffff, emissiveMap: tex(clock(), [1, 1], aniso), emissiveIntensity: 0.45 }),
    leather: tinted('#7d4c2f', { roughness: 0.55 }), shade: std({ color: 0xfff1d6, emissive: 0xffd08a, emissiveIntensity: 0.75, side: THREE.DoubleSide }), herb: tinted('#5d7d3f'),
    bottle: std({ color: 0x24381f, roughness: 0.12 }), amber: std({ color: 0x7a4a14, roughness: 0.12 }), apple: tinted('#a3261d', { roughness: 0.35 }), orange: tinted('#d9822b', { roughness: 0.6 }), pear: tinted('#8aa843', { roughness: 0.45 }), lemon: tinted('#e2c23c', { roughness: 0.5 }),
    glow: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pool()), color: 0xffc478, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  });
  M.shingle.side = THREE.DoubleSide;
  M.stucco.side = M.trim.side = THREE.DoubleSide;
  // One-foot grid, drawn by the floor materials themselves and only at floor height, so stairs and rails stay plain.
  M.grid = { value: 0 };
  const onFloor = [0, FLOOR2, GARAGE_FLOOR].map((z) => `(vGridPos.y > ${(z - 0.03).toFixed(3)} && vGridPos.y < ${(z + 0.14).toFixed(3)})`).join(' || ');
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
  const setMap = (part, c, ft) => { const m = M[part]; m.map?.dispose(); m.map = tex(c, ft, aniso); m.color.copy(TINT); m.needsUpdate = true; };
  const flat = (part, hex, map = '#ffffff') => M[part].color.copy(over(new THREE.Color(hex), new THREE.Color(map))).multiply(TINT);
  const CABINET = ['oak', 'oakAcross', 'oakPanel'], grains = CABINET.map((k) => M[k].map), TOEKICK = over(new THREE.Color('#4a3622'), new THREE.Color(OAK)), SEAM = over(new THREE.Color('#2c2016'), new THREE.Color(OAK));
  const cabinets = ({ hex, grain: stained }) => {
    const c = new THREE.Color(hex), tint = stained ? TINT : PAINT_TINT, face = (stained ? over(c, new THREE.Color(OAK)) : c.clone()).multiply(tint);
    CABINET.forEach((k, i) => { M[k].map = stained ? grains[i] : null; M[k].color.copy(face).multiplyScalar(k === 'oakPanel' ? (stained ? 0.72 : 0.9) : 1); M[k].needsUpdate = true; });
    for (const [k, tone, plain] of [['oakDark', TOEKICK, 0.4], ['gap', SEAM, 0.2]]) { M[k].color.copy(c).multiply(tint); stained ? M[k].color.multiply(tone) : M[k].color.multiplyScalar(plain); }
  };
  // Paints one part with an entry from COLORS.
  M.paint = (part, c) => {
    seed = 7; // the same pattern every time, so only the color changes
    if (part === 'brick') setMap('brick', brick(c.tones, c.mortar), [5.33, 5.33]);
    else if (part === 'shingle') setMap('shingle', shingle(c.hex), [6.5, 6.5]);
    else if (part === 'walk') { setMap('walk', tile(c.hex), [6, 6]); setMap('ashlar', ashlar(c.base ?? c.hex), [7.5, 2.5]); }
    else if (part === 'floor') {
      const rows = Math.round(120 / c.width), art = boards(c.hex, c.vary, rows), ft = [20, (rows * c.width) / 12];
      setMap('wood', art, ft); setMap('tread', treads(c.hex), [10, 7.2]);
      flat('handrail', c.hex);
    } else if (part === 'cabinets') cabinets(c);
    else if (part === 'walls') flat('plaster', c.hex);
    else flat(part, c.hex, part === 'stucco' ? '#e8e8e8' : undefined);
  };
  return M;
}
