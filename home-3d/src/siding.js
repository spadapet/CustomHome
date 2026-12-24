import { canvas, rnd, shade } from './art.js';

// Drawn dormer materials. Each entry is [feet wide, feet tall, draw, pixels wide, pixels tall]. Plain ones are drawn in this gray and tinted, so a new
// color needs no new drawing. Stone is drawn in its own colors.
export const BASE = '#d8d8d8';
const soft = (g, x, y, w, h, from, to) => { const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, `rgba(0,0,0,${from})`); f.addColorStop(1, `rgba(0,0,0,${to})`); g.fillStyle = f; g.fillRect(x, y, w, h); };
const specks = (g, w, h, n, light, dark) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${rnd() * light})` : `rgba(0,0,0,${rnd() * dark})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } };
// Runs `draw` again past each side edge, so a piece that crosses the edge repeats cleanly.
const wrapped = (g, w, x, wide, draw) => { for (const o of [0, ...(x + wide > w ? [-w] : []), ...(x < 0 ? [w] : [])]) { g.save(); g.translate(o, 0); draw(); g.restore(); } };

const plain = (amount, n) => (g, w, h) => { g.fillStyle = BASE; g.fillRect(0, 0, w, h); specks(g, w, h, n, amount, amount); };

const lap = (g, w, h) => {
  const rows = 8, k = h / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * k; g.fillStyle = shade(BASE, 0.98 + rnd() * 0.05); g.fillRect(0, y, w, k);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.05})`; const x = rnd() * w, l = 80 + rnd() * 300, z = y + rnd() * k; wrapped(g, w, x, l, () => g.fillRect(x, z, l, 1.5)); }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(rnd() * w, y, 2, k);
    soft(g, 0, y, w, k * 0.3, 0.42, 0); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y + k - 5, w, 3); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y + k - 2, w, 2);
  }
};

const planks = (g, w, h) => {
  const rows = 16, k = h / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * k, tone = shade(BASE, 0.8 + rnd() * 0.32); g.fillStyle = tone; g.fillRect(0, y, w, k);
    g.save(); g.beginPath(); g.rect(0, y, w, k); g.clip();
    for (let i = 0; i < 26; i++) {
      const z = y + rnd() * k, p = rnd() * 6, amp = 1 + rnd() * 4, n = 1 + Math.floor(rnd() * 3); g.globalAlpha = 0.12 + rnd() * 0.25; g.strokeStyle = shade(tone, rnd() < 0.7 ? 0.66 : 1.15); g.lineWidth = 0.8 + rnd() * 2.6;
      g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, z + Math.sin((x / w) * n * Math.PI * 2 + p) * amp); g.stroke();
    }
    g.restore(); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, y + k - 3, w, 3); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, y, w, 2);
  }
};
const upright = (draw) => (g, w, h) => { g.translate(w, 0); g.rotate(Math.PI / 2); draw(g, h, w); };

// Upper courses overlap the ones below, so rows are drawn from the bottom up. The last row also hangs over the top edge.
const courses = (rows, h, row) => { for (let r = rows - 1; r >= -1; r--) row((r + rows) % rows, (r * h) / rows); };

const shakes = (g, w, h) => {
  const rows = 8, k = h / rows, lines = Array.from({ length: rows }, () => {
    const list = []; for (let x = rnd() * 40; ;) { const wide = 34 + rnd() * 82, first = list[0]?.x ?? x; if (x + wide > first + w - 34) { list.push({ x, wide: first + w - x }); return list; } list.push({ x, wide }); x += wide; }
  });
  for (const list of lines) for (const s of list) Object.assign(s, { drop: rnd() * 9, tone: 0.76 + rnd() * 0.36, grain: Array.from({ length: 9 }, () => [rnd(), rnd() * 0.22]) });
  courses(rows, h, (r, y) => {
    for (const s of lines[r]) wrapped(g, w, s.x, s.wide, () => {
      soft(g, s.x, y + k + s.drop, s.wide, 13, 0.55, 0);
      g.fillStyle = shade(BASE, s.tone); g.fillRect(s.x, y, s.wide, k + s.drop);
      for (const [p, a] of s.grain) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(s.x + p * s.wide, y, 1.5, k + s.drop); }
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(s.x + s.wide - 2.5, y, 2.5, k + s.drop); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(s.x, y + k + s.drop - 3, s.wide - 3, 2);
    });
  });
};

const shingles = (shape) => (g, w, h) => {
  const rows = shape === 'square' ? 8 : 10, cols = 8, k = h / rows, c = w / cols, tones = Array.from({ length: rows * cols }, () => 0.93 + rnd() * 0.12);
  g.fillStyle = shade(BASE, 0.5); g.fillRect(0, 0, w, h);
  courses(rows, h, (r, y) => {
    for (let i = -1; i <= cols; i++) {
      const x = (i + (r % 2) / 2) * c, m = x + c / 2, foot = y + k + (shape === 'square' ? 0 : k * 0.45), e = 1.5;
      g.beginPath(); g.moveTo(x + e, y - k * 0.2);
      if (shape === 'round') { g.lineTo(x + e, foot - c / 2); g.arc(m, foot - c / 2, c / 2 - e, Math.PI, 0, true); } else if (shape === 'point') { g.lineTo(x + e, foot - c * 0.5); g.lineTo(m, foot); g.lineTo(x + c - e, foot - c * 0.5); } else { g.lineTo(x + e, foot); g.lineTo(x + c - e, foot); }
      g.lineTo(x + c - e, y - k * 0.2); g.closePath();
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 9; g.shadowOffsetY = 4; g.fillStyle = shade(BASE, tones[r * cols + ((i + cols) % cols)]); g.fill();
      g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.5; g.stroke();
    }
  });
};

const cement = (g, w, h) => {
  g.fillStyle = BASE; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w, y = rnd() * h, r = 60 + rnd() * 200, c = rnd() < 0.5 ? '255,255,255' : '0,0,0', a = 0.015 + rnd() * 0.03;
    for (const p of [-w, 0, w]) for (const q of [-h, 0, h]) { const f = g.createRadialGradient(x + p, y + q, 0, x + p, y + q, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x + p - r, y + q - r, 2 * r, 2 * r); }
  }
  specks(g, w, h, 9000, 0.09, 0.09); for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(0,0,0,${0.1 + rnd() * 0.2})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 2, 0, 7); g.fill(); }
};

// One stone with a lit top edge and a shaded foot.
const block = (g, tones, x, y, w, h, gap) => {
  const tone = shade(tones[Math.floor(rnd() * tones.length)], 0.88 + rnd() * 0.22), p = x + gap, q = y + gap, l = w - 2 * gap, t = h - 2 * gap, r = Math.min(5, t / 3);
  const marks = Array.from({ length: Math.ceil((l * t) / 260) }, () => [rnd(), rnd(), rnd()]);
  return () => {
    g.save(); g.beginPath(); g.roundRect(p, q, l, t, r); g.fillStyle = tone; g.fill(); g.clip();
    for (const [a, b, c] of marks) { g.fillStyle = c < 0.5 ? `rgba(255,255,255,${c * 0.24})` : `rgba(0,0,0,${(c - 0.5) * 0.3})`; g.fillRect(p + a * l - 8, q + b * t, 6 + c * 22, 1.5 + c * 3); }
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(p, q, l, 3); soft(g, p, q + t - 9, l, 9, 0, 0.3); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(p + l - 3, q, 3, t); g.restore();
  };
};
const fill = (total, min, max) => { const list = []; for (let left = total; left > 0;) { let v = min + rnd() * (max - min); if (left - v < min) v = left; list.push(v); left -= v; } return list; };
const cut = (g, w, h, { mortar, tones }) => {
  g.fillStyle = mortar; g.fillRect(0, 0, w, h); const k = h / 6;
  for (let r = 0; r < 6; r++) {
    let x = rnd() * 100;
    for (const wide of fill(w, 110, 290)) {
      const split = rnd() < 0.34, at = x, parts = split ? [[0, 0.5], [0.5, 0.5]] : [[0, 1]];
      for (const [p, q] of parts) { const draw = block(g, tones, at, (r + p) * k, wide, q * k, 3); wrapped(g, w, at, wide, draw); }
      x += wide;
    }
  }
};
const ledge = (g, w, h, { mortar, tones }) => {
  g.fillStyle = shade(mortar, 0.3); g.fillRect(0, 0, w, h); let y = 0;
  for (const tall of fill(h, 24, 58)) { let x = rnd() * 120; for (const wide of fill(w, 80, 300)) { wrapped(g, w, x, wide, block(g, tones, x, y, wide, tall, 1.3)); x += wide; } y += tall; }
};
// Irregular stones: each point belongs to the nearest of a set of scattered centers, with mortar where two are about as near.
const field = (g, w, h, { mortar, tones }) => {
  const n = 7, size = w / n, rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), joint = rgb(mortar), img = g.createImageData(w, h), d = img.data;
  const cells = Array.from({ length: n * n }, () => ({ x: 0.12 + rnd() * 0.76, y: 0.12 + rnd() * 0.76, wide: 0.8 + rnd() * 0.35, c: rgb(shade(tones[Math.floor(rnd() * tones.length)], 0.86 + rnd() * 0.26)) }));
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
    const u = x / size, v = y / size, cu = Math.floor(u), cv = Math.floor(v); let a = 9, b = 9, near = null, ax = 0, ay = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const c = cells[((cv + j + n) % n) * n + ((cu + i + n) % n)], dx = (u - cu - i - c.x) * c.wide, dy = v - cv - j - c.y, s = Math.sqrt(dx * dx + dy * dy);
      if (s < a) { b = a; a = s; near = c; ax = dx; ay = dy; } else if (s < b) b = s;
    }
    const e = b - a, k = Math.min(1, Math.max(0, (e - 0.05) / 0.03)), light = (0.8 + Math.min(0.2, e * 0.9) - ay * 0.22 - ax * 0.06) * (0.95 + rnd() * 0.1), grit = 0.94 + rnd() * 0.12;
    for (let i = 0; i < 3; i++) d[o + i] = joint[i] * grit * (1 - k) + near.c[i] * light * 0.98 * k; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
};

const DRAW = {
  stucco: [5, 5, plain(0.1, 14000), 512, 512], smooth: [5, 5, plain(0.025, 5000), 256, 256], lap: [8, 4, lap, 1024, 512],
  planks: [8, 8, planks, 1024, 1024], upright: [8, 8, upright(planks), 1024, 1024], shakes: [8, 6, shakes, 1024, 768],
  square: [5, 5, shingles('square'), 640, 640], round: [4, 4, shingles('round'), 640, 640], point: [4, 4, shingles('point'), 640, 640],
  cement: [8, 8, cement, 1024, 1024], cut: [8, 5, cut, 1024, 640], ledge: [7, 5, ledge, 1120, 800], field: [7, 7, field, 700, 700],
};
// Draws a material and returns the picture with the [width, height] in feet it covers.
export const siding = (name, colors) => { const [fw, fh, draw, w, h] = DRAW[name]; return [canvas(w, h, (g) => draw(g, w, h, colors)), [fw, fh]]; };
