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

// Smooth sheets with a 2 1/2" strip over every joint, 16" apart.
const battens = (g, w, h) => {
  plain(0.025, 9000)(g, w, h); const n = 6, k = w / n, b = k * 0.156;
  for (let i = 0; i < n; i++) {
    const x = i * k + k / 2 - b / 2, f = g.createLinearGradient(x + b, 0, x + b + 12, 0); f.addColorStop(0, 'rgba(0,0,0,.42)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(x + b, 0, 12, h);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 3, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x, 0, b, h);
  }
};

// Paint hides most of the grain and evens out the boards.
const planks = (g, w, h, colors, look) => {
  const rows = 16, k = h / rows, painted = look === 'paint';
  for (let r = 0; r < rows; r++) {
    const y = r * k, tone = shade(BASE, painted ? 0.96 + rnd() * 0.06 : 0.8 + rnd() * 0.32); g.fillStyle = tone; g.fillRect(0, y, w, k);
    g.save(); g.beginPath(); g.rect(0, y, w, k); g.clip();
    for (let i = 0; i < 26; i++) {
      const z = y + rnd() * k, p = rnd() * 6, amp = 1 + rnd() * 4, n = 1 + Math.floor(rnd() * 3); g.globalAlpha = (0.12 + rnd() * 0.25) * (painted ? 0.25 : 1); g.strokeStyle = shade(tone, rnd() < 0.7 ? 0.66 : 1.15); g.lineWidth = 0.8 + rnd() * 2.6;
      g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, z + Math.sin((x / w) * n * Math.PI * 2 + p) * amp); g.stroke();
    }
    g.restore(); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, y + k - 3, w, 3); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, y, w, 2);
  }
};
const upright = (draw) => (g, w, h, ...rest) => { g.save(); g.translate(w, 0); g.rotate(Math.PI / 2); draw(g, h, w, ...rest); g.restore(); };
// Wood grain over any other drawing, for siding, panels and tiles in a wood color.
const grain = (g, w, h) => {
  for (let i = 0; i < h / 4; i++) {
    const z = rnd() * h, p = rnd() * 6, amp = 1 + rnd() * 5, n = 1 + Math.floor(rnd() * 3); g.strokeStyle = rnd() < 0.75 ? `rgba(0,0,0,${0.04 + rnd() * 0.14})` : `rgba(255,255,255,${0.04 + rnd() * 0.1})`; g.lineWidth = 0.8 + rnd() * 2.8;
    g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, z + Math.sin((x / w) * n * Math.PI * 2 + p) * amp); g.stroke();
  }
};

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

// With `colors`, as slate has, each piece takes one of their tones.
const shingles = (shape) => (g, w, h, colors) => {
  const rows = shape === 'square' ? 8 : 10, cols = 8, k = h / rows, c = w / cols, tones = Array.from({ length: rows * cols }, () => (colors ? shade(colors.tones[Math.floor(rnd() * colors.tones.length)], 0.88 + rnd() * 0.24) : shade(BASE, 0.93 + rnd() * 0.12)));
  g.fillStyle = colors?.mortar ?? shade(BASE, 0.5); g.fillRect(0, 0, w, h);
  courses(rows, h, (r, y) => {
    for (let i = -1; i <= cols; i++) {
      const x = (i + (r % 2) / 2) * c, m = x + c / 2, foot = y + k + (shape === 'square' ? 0 : k * 0.45), e = 1.5;
      g.beginPath(); g.moveTo(x + e, y - k * 0.2);
      if (shape === 'round') { g.lineTo(x + e, foot - c / 2); g.arc(m, foot - c / 2, c / 2 - e, Math.PI, 0, true); } else if (shape === 'point') { g.lineTo(x + e, foot - c * 0.5); g.lineTo(m, foot); g.lineTo(x + c - e, foot - c * 0.5); } else { g.lineTo(x + e, foot); g.lineTo(x + c - e, foot); }
      g.lineTo(x + c - e, y - k * 0.2); g.closePath();
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 9; g.shadowOffsetY = 4; g.fillStyle = tones[r * cols + ((i + cols) % cols)]; g.fill();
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

// Smooth sawn blocks with thin joints.
const slabs = (g, w, h, { mortar, tones }) => {
  const rows = 4, cols = 3, k = h / rows, c = w / cols; g.fillStyle = shade(mortar, 0.72); g.fillRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const x = (i + (r % 2) / 2) * c, tone = shade(tones[Math.floor(rnd() * tones.length)], 0.97 + rnd() * 0.06), veins = Array.from({ length: 12 }, () => [rnd(), rnd(), rnd()]);
    wrapped(g, w, x, c, () => { g.fillStyle = tone; g.fillRect(x + 2, r * k + 2, c - 4, k - 4); for (const [a, b, l] of veins) { const at = x + 2 + a * (c - 4) * 0.7; g.fillStyle = l < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)'; g.fillRect(at, r * k + 4 + b * (k - 14), l * (x + c - 2 - at), 2 + l * 5); } g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 2, r * k + 2, c - 4, 2); });
  }
  specks(g, w, h, 9000, 0.08, 0.07);
};
// Long thin bricks laid level, or bricks on end in straight columns.
const bricks = (rows, cols, stacked) => (g, w, h, { mortar, tones }) => {
  const k = h / rows, c = w / cols; g.fillStyle = stacked ? shade(mortar, 0.6) : mortar; g.fillRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) { const shift = stacked ? 0 : ((r * 2) % 5) / 5; for (let i = 0; i < cols; i++) { const x = (i + shift) * c, tone = shade(tones[Math.floor(rnd() * tones.length)], 0.86 + rnd() * 0.28); wrapped(g, w, x, c, () => { g.fillStyle = tone; g.fillRect(x + 2, r * k + 2, c - 4, k - 4); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x + 2, r * k + 2, c - 4, 2); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 2, (r + 1) * k - 4, c - 4, 2); }); } }
};

// Metal sheets folded into each other: long panels in staggered rows, or diamonds.
const flatlock = (g, w, h) => {
  const rows = 6, cols = 4, k = h / rows, c = w / cols;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const x = (i + (r % 2) / 2) * c, y = r * k, tone = shade(BASE, 0.9 + rnd() * 0.18);
    wrapped(g, w, x, c, () => { g.fillStyle = tone; g.fillRect(x, y, c, k); soft(g, x, y, c, k, 0, 0.1); soft(g, x, y, c, 12, 0.4, 0); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, y, c, 2.5); g.fillRect(x, y, 2.5, k); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 3, y + k - 4, c - 3, 3); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 3, y + 4, 3, k - 6); });
  }
};
const lozenge = (g, w, h) => {
  const cols = 4, rows = 3, c = w / cols, k = h / rows;
  for (let r = 2 * rows - 1; r >= -1; r--) for (let i = 0; i < cols; i++) {
    const row = (r + 2 * rows) % (2 * rows), x = (i + (row % 2) / 2) * c, y = (r * k) / 2, tone = 0.88 + (((row * 7 + i * 5) % 9) / 9) * 0.2;
    wrapped(g, w, x, c, () => {
      const m = x + c / 2, foot = y + k; g.beginPath(); g.moveTo(m, y); g.lineTo(x + c, y + k / 2); g.lineTo(m, foot); g.lineTo(x, y + k / 2); g.closePath();
      const f = g.createLinearGradient(0, y, 0, foot); f.addColorStop(0, shade(BASE, tone * 0.8)); f.addColorStop(0.3, shade(BASE, tone)); f.addColorStop(1, shade(BASE, tone * 1.05)); g.fillStyle = f; g.fill();
      g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.moveTo(x, y + k / 2); g.lineTo(m, foot); g.lineTo(x + c, y + k / 2); g.stroke();
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(x + 5, y + k / 2); g.lineTo(m, foot - 6); g.lineTo(x + c - 5, y + k / 2); g.stroke();
    });
  }
};
const corrugated = (g, w, h) => {
  const n = 12; for (let x = 0; x < w; x++) { const t = (x / w) * n * Math.PI * 2; g.fillStyle = shade(BASE, 0.8 + 0.2 * Math.sin(t) + 0.12 * Math.max(0, Math.sin(t + 0.8)) ** 6); g.fillRect(x, 0, 1, h); }
  specks(g, w, h, 1500, 0.04, 0.04);
};
// Aluminum boards printed with wood grain: straighter and more even than real wood.
const printed = (g, w, h, colors, look) => {
  const rows = 16, k = h / rows, faint = look === 'paint' ? 0.25 : 1;
  for (let r = 0; r < rows; r++) {
    const y = r * k, tone = shade(BASE, 0.94 + rnd() * 0.12); g.fillStyle = tone; g.fillRect(0, y, w, k); g.save(); g.beginPath(); g.rect(0, y, w, k); g.clip();
    for (let i = 0; i < 22; i++) { const z = y + rnd() * k, p = rnd() * 6; g.globalAlpha = (0.1 + rnd() * 0.18) * faint; g.strokeStyle = shade(tone, rnd() < 0.7 ? 0.7 : 1.12); g.lineWidth = 0.8 + rnd() * 2; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, z + Math.sin((x / w) * Math.PI * 2 + p) * 2); g.stroke(); }
    g.restore(); g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, y + k - 6, w, 6); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, y, w, 2);
  }
};
// Blotches that repeat cleanly past every edge.
const clouds = (g, w, h, n, min, max, color) => {
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = min + rnd() * (max - min), [c, a] = color(), rgb = [1, 3, 5].map((j) => parseInt(c.slice(j, j + 2), 16));
    for (const p of [-w, 0, w]) for (const q of [-h, 0, h]) { if (x + p + r < 0 || x + p - r > w || y + q + r < 0 || y + q - r > h) continue; const f = g.createRadialGradient(x + p, y + q, 0, x + p, y + q, r); f.addColorStop(0, `rgba(${rgb},${a})`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(x + p - r, y + q - r, 2 * r, 2 * r); }
  }
};
const rust = (g, w, h, { tones }) => {
  g.fillStyle = tones[0]; g.fillRect(0, 0, w, h); const any = () => tones[Math.floor(rnd() * tones.length)];
  clouds(g, w, h, 90, 60, 220, () => [any(), 0.35]); clouds(g, w, h, 700, 4, 26, () => [any(), 0.4]);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.07})`; g.fillRect(rnd() * w, 0, 2 + rnd() * 12, h); }
  specks(g, w, h, 12000, 0.07, 0.16);
};
// Large porcelain sheets: the first tone is the ground, and the others are veins.
const veined = (g, w, h, { tones }) => {
  const [ground, ...veins] = tones; g.fillStyle = ground; g.fillRect(0, 0, w, h); clouds(g, w, h, 40, 90, 260, () => [veins[Math.floor(rnd() * veins.length)], 0.12]);
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 26; i++) {
    const main = i < 7, pts = [[rnd() * w, rnd() * h]]; let a = 0.7 + rnd() * 0.5; for (let j = 0, n = main ? 34 : 12; j < n; j++) { a += (rnd() - 0.5) * 0.55; a += (0.95 - a) * 0.15; const [x, y] = pts.at(-1); pts.push([x + Math.cos(a) * 26, y + Math.sin(a) * 26]); }
    const color = veins[i % veins.length], wide = main ? 3 + rnd() * 4 : 1 + rnd() * 1.5;
    for (const p of [-w, 0, w]) for (const q of [-h, 0, h]) for (const [l, o] of [[wide * 3.5, 0.1], [wide, main ? 0.45 : 0.32]]) { g.globalAlpha = o; g.strokeStyle = color; g.lineWidth = l; g.beginPath(); for (const [x, y] of pts) g.lineTo(x + p, y + q); g.stroke(); }
  }
  g.globalAlpha = 1;
};
const terracotta = (g, w, h) => {
  const rows = 5, cols = 2, k = h / rows, c = w / cols;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const x = i * c, y = r * k; g.fillStyle = shade(BASE, 0.93 + rnd() * 0.13); g.fillRect(x, y, c, k);
    for (let j = 0; j < 4; j++) { soft(g, x, y + (j * k) / 4, c, k / 10, 0.3, 0); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, y + ((j + 1) * k) / 4 - 4, c, 3); }
    g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(x, y, c, 5); g.fillRect(x, y, 4, k);
  }
  specks(g, w, h, 8000, 0.05, 0.06);
};
const glazed = (g, w, h) => {
  const cols = 16, rows = 5, c = w / cols, k = h / rows; g.fillStyle = shade(BASE, 0.62); g.fillRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const x = i * c + 1.5, y = r * k + 1.5, t = 0.8 + rnd() * 0.34, f = g.createLinearGradient(x, 0, x + c, 0); f.addColorStop(0, shade(BASE, t * 0.86)); f.addColorStop(0.35, shade(BASE, t * 1.1)); f.addColorStop(1, shade(BASE, t * 0.9)); g.fillStyle = f; g.beginPath(); g.roundRect(x, y, c - 3, k - 3, 3); g.fill();
    soft(g, x, y + k * 0.7, c - 3, k * 0.3 - 3, 0, 0.2); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 4, y + 4, 3, k * 0.5);
  }
};

const DRAW = {
  stucco: [5, 5, plain(0.1, 14000), 512, 512], smooth: [5, 5, plain(0.025, 5000), 256, 256], lap: [8, 4, lap, 1024, 512], batten: [8, 4, battens, 1024, 512],
  planks: [8, 8, planks, 1024, 1024], upright: [8, 8, upright(planks), 1024, 1024], shakes: [8, 6, shakes, 1024, 768],
  square: [5, 5, shingles('square'), 640, 640], round: [4, 4, shingles('round'), 640, 640], point: [4, 4, shingles('point'), 640, 640],
  cement: [8, 8, cement, 1024, 1024], cut: [8, 5, cut, 1024, 640], ledge: [7, 5, ledge, 1120, 800], field: [7, 7, field, 700, 700],
  slabs: [8, 6, slabs, 1024, 768], longBrick: [6.67, 4, bricks(20, 5), 1066, 640], endBrick: [4, 4, bricks(6, 18, true), 720, 720],
  flatlock: [8, 6, flatlock, 1024, 768], lozenge: [6, 6, lozenge, 768, 768], corrugated: [4, 4, corrugated, 768, 256], printed: [8, 8, printed, 1024, 1024], printedUp: [8, 8, upright(printed), 1024, 1024],
  rust: [8, 8, rust, 1024, 1024], veined: [8, 8, veined, 1024, 1024], terracotta: [8, 5, terracotta, 1024, 640], glazed: [4, 4, glazed, 640, 640],
};
const GRAIN = { lap: grain, ...Object.fromEntries(['smooth', 'square', 'round', 'point', 'cement', 'flatlock', 'lozenge', 'corrugated', 'terracotta', 'glazed'].map((k) => [k, upright(grain)])) };
// Draws a material and returns the picture with the [width, height] in feet it covers. `look` is 'wood' or 'paint' for a plain color.
export const siding = (name, colors, look) => {
  const [fw, fh, draw, pw, ph] = DRAW[name], lines = look === 'wood' && GRAIN[name], k = lines ? Math.max(1, 1024 / pw) : 1, w = pw * k, h = ph * k;
  return [canvas(w, h, (g) => { draw(g, w, h, colors, look); if (lines) lines(g, w, h); }), [fw, fh]];
};
