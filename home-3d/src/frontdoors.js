import * as THREE from 'three';
import { CX, CY } from './builder.js';

// Styles by group. The first copies the owner's photo, and `drawn` the blueprint.
export const FRONT_DOORS = {
  'Arched pair': [['arched', 'Six panes over a panel'], ['tall', 'Tall glass, ten panes'], ['iron', 'Iron scrolls over glass'], ['strapped', 'Upright planks, iron straps'], ['solid', 'Raised panels, no glass']],
  'Square pair': [['panes', 'Six panes over a panel'], ['slim', 'Slim frames, tall glass'], ['panels', 'Three raised panels, no glass'], ['planks', 'Wide planks, long handles']],
  'One door between side windows': [['craftsman', 'Three panes over tall panels'], ['half', 'Half glass over two panels'], ['modern', 'Wide planks, narrow glass'], ['full', 'One tall pane']],
  'Shorter pair under an arched window': [['drawn', 'Arched glass, eight panes'], ['transom', 'Six panes over a panel']],
};
export const FRONT_DOOR_VIEW = { id: 'frontDoor', level: 'all', at: [16.585, 52, 4.2], from: [16.585, 70, 5] };

const G = 'f1', CASING = 3.5 / 12, FRAME = 0.085, IN = -0.42, OUT = -0.23, MID = (IN + OUT) / 2, SOLO = 3; // SOLO: how wide a single door is
const SHAPES = [{ spring: 7.35, crown: 8.08, h: 8.13 }, { h: 8.08 }, { h: 8.08, single: true }, { spring: 7.55, crown: 8.4, h: 8.45, bar: 6.67 }];

// The door and its frame have the chosen color outside. Inside they are white like the trim, unless the opening is `painted` on both sides. The colors meet at the glass.
const INSIDE = { entry: 'casing', entryAcross: 'casing', entryShade: 'casingShade' };
const halves = (mat, d1, d2, draw, painted) => { if (painted || !INSIDE[mat]) return draw(mat, d1, d2); if (d1 < MID) draw(INSIDE[mat], d1, Math.min(d2, MID)); if (d2 > MID) draw(mat, Math.max(d1, MID), d2); };

// The opening for a style, centered on the hall. It fits between the hall's side walls with trim on both sides, so the doors can open all the way. `slim` makes each door of a pair 2 ft wide, with an arch over them that is as much flatter as it is narrower. A single door stays as wide as it is.
export const frontDoor = (style, slim = false, painted = false) => {
  const s = { ...SHAPES[Object.values(FRONT_DOORS).findIndex((l) => l.some(([id]) => id === style))] }, wide = 2.75, half = slim && !s.single ? 2 + FRAME + 0.008 : wide;
  return { kind: 'entry', style, a: 16.585 - half, b: 16.585 + half, s: 0, ...s, ...(s.spring && { spring: s.crown - ((s.crown - s.spring) * half) / wide }), ...(painted && { painted }) };
};

// Outlines that follow the top of the opening, `inset` feet in from it.
function shape({ a, b, h, spring, crown }) {
  const m = (a + b) / 2, half = (b - a) / 2, rise = crown - spring, r = spring ? (half * half + rise * rise) / (2 * rise) : 0;
  const top = (x, inset = 0) => (r ? crown - r + Math.sqrt((r - inset) ** 2 - (x - m) ** 2) : h - inset);
  const edge = (x1, x2, inset = 0, n = r ? 20 : 1) => Array.from({ length: n + 1 }, (_, i) => { const x = x1 + ((x2 - x1) * i) / n; return [x, top(x, inset)]; });
  const under = (x1, x2, z1, inset = 0) => [...edge(x1, x2, inset), [x2, z1], [x1, z1]];
  // A band around the sides and top, between two insets.
  const ring = (i, j) => [[a + i, 0], ...edge(a + i, b - i, i), [b - i, 0], [b - j, 0], ...edge(a + j, b - j, j).toReversed(), [a + j, 0]];
  return { m, top, edge, under, ring };
}

// The wall around the doors, their frame, and any fixed glass. The inside of the wall is `stud` feet in.
export function frontDoorway(B, w, o, skin, brick, stud) {
  const y = (d) => w.f + d, { a, b, h, bar, painted } = o, s = shape(o), slab = (mat, pts, d1, d2) => halves(mat, d1, d2, (k, i, j) => B.prism(G, k, pts, y(i), y(j)), painted), box = (mat, x1, x2, d1, d2, z1, z2) => halves(mat, d1, d2, (k, i, j) => B.box(G, k, x1, x2, y(i), y(j), z1, z2), painted);
  if (o.spring) {
    const corners = [...s.edge(a, b), [b, h], [a, h]]; slab(skin, corners, 0, brick); slab('plaster', corners, -stud, 0);
    slab('casing', s.ring(-CASING, 0), -stud - 1 / 16, -stud); slab('casing', s.ring(-CASING, 0.05 - CASING), -stud - 0.1, -stud - 1 / 16); slab('casing', s.ring(0, 0.02), -stud, -0.5);
  }
  slab('entry', s.ring(0, FRAME), -0.5, 0.05);
  if (bar) {
    box('entryAcross', a + FRAME, b - FRAME, -0.5, 0.03, bar, bar + 0.16); slab('glass', s.under(a + FRAME, b - FRAME, bar + 0.16, FRAME), MID - 0.015, MID + 0.015);
    for (const k of [0.25, 0.5, 0.75]) { const x = a + (b - a) * k; slab('entry', s.under(x - 0.035, x + 0.035, bar + 0.16, FRAME), MID - 0.05, MID + 0.05); }
  }
  if (o.single) for (const e of [-1, 1]) {
    const post = s.m + e * (SOLO / 2 + 0.004), [p, q] = [post, post + e * 0.12].sort((i, j) => i - j), [x1, x2] = (e < 0 ? [a + FRAME, p] : [q, b - FRAME]); box('entry', p, q, -0.5, 0.03, 0, h - FRAME);
    const d = parts(B, w, shape({ a, b, h: h - FRAME }), x1, x2, 0.02, painted), look = { craftsman: [2.1, [6.1]], half: [3.3, []], modern: [0.3, []], full: [0.3, []] }[o.style], z = Math.max(look[0], 0.45);
    d.stiles(0.15); d.top(0.15, 0.2); d.rail(0.15, 0, 0.45); if (look[0] > 0.5) { d.rail(0.15, z - 0.25, z); d.panel(x1 + 0.15, x2 - 0.15, 0.45, z - 0.25); }
    d.glass(x1 + 0.15, x2 - 0.15, z, 0.2, 1, look[1]);
  }
}

// Pieces of one door or side window from x1 to x2, standing at z0. `s` gives the shape of the top.
function parts(B, w, s, x1, x2, z0, painted) {
  const y = (d) => w.f + d, slab = (mat, pts, d1 = IN, d2 = OUT) => halves(mat, d1, d2, (k, i, j) => { B.prism(G, k, pts, y(i), y(j)); if (k.startsWith('entry')) B.shiftGrain(G, k, pts[0][0] * 1.7 + pts.at(-1)[1] * 0.6, pts[0][0] * 2.9 + pts.at(-1)[1] * 2.3); }, painted);
  const box = (mat, p, q, r, u, d1 = IN, d2 = OUT) => slab(mat, [[p, u], [q, u], [q, r], [p, r]], d1, d2);
  const sides = (draw) => { draw((d1, d2) => [OUT + d1, OUT + d2], 1); draw((d1, d2) => [IN - d2, IN - d1], -1); }; // the same on both faces, with depths measured out from the face
  // Faces that step in from an outline, the same on both sides. `outline(k)` gives it `k` feet in.
  const carve = (outline, steps) => {
    for (const t of [1, -1]) {
      const list = steps.map(([k, d]) => outline(k).map(([x, z]) => [x, y((t > 0 ? OUT : IN) + t * d), z])), put = (mat, pts) => B.poly(G, t > 0 || painted ? mat : INSIDE[mat], t > 0 ? pts.toReversed() : pts), n = list[0].length;
      for (let i = 1; i < list.length; i++) for (let j = 0; j < n; j++) put(i === 1 ? 'entryShade' : 'entry', [list[i - 1][j], list[i - 1][(j + 1) % n], list[i][(j + 1) % n], list[i][j]]);
      put('entry', list.at(-1));
    }
  };
  const RAISED = [[0, 0], [0.03, -0.055], [0.08, -0.055], [0.2, -0.01]], FLAT = [[0, 0], [0.03, -0.055]];
  return {
    slab, box, sides,
    stiles: (k) => { slab('entry', s.under(x1, x1 + k, z0)); slab('entry', s.under(x2 - k, x2, z0)); },
    rail: (k, r, u) => box('entryAcross', x1 + k, x2 - k, Math.max(r, z0), u),
    top: (k, deep) => slab('entryAcross', [...s.edge(x1 + k, x2 - k), ...s.edge(x1 + k, x2 - k, deep).toReversed()]),
    // Glass up to `inset` below the top, with bars between the panes at the heights `across`.
    glass: (p, q, r, inset, cols = 1, across = [], thin = 0.045) => {
      slab('glass', s.under(p, q, r, inset), MID - 0.012, MID + 0.012);
      for (let i = 1; i < cols; i++) { const x = p + ((q - p) * i) / cols; slab('entry', s.under(x - thin, x + thin, r, inset), IN + 0.03, OUT - 0.03); }
      for (const z of across) box('entryAcross', p, q, z - thin, z + thin, IN + 0.034, OUT - 0.034);
    },
    panel: (p, q, r, u, raised = true) => carve((k) => [[p + k, u - k], [q - k, u - k], [q - k, r + k], [p + k, r + k]], raised ? RAISED : FLAT),
    archPanel: (p, q, r, inset) => carve((k) => s.under(p + k, q - k, r + k, inset + k), RAISED),
  };
}

// The doors themselves. They open into the hall.
export function frontDoors(B, w, o, open) {
  const { a, b, h, bar, style } = o, m = (a + b) / 2, s = shape(bar ? { a, b, h: bar } : o), lift = bar ? 0.004 : FRAME + 0.004, z0 = 0.03, y = (d) => w.f + d;
  const inner = { ...s, ...Object.fromEntries(['edge', 'under'].map((k) => [k, k === 'edge' ? (p, q, i = 0) => s.edge(p, q, i + lift) : (p, q, r, i = 0) => s.under(p, q, r, i + lift)])), top: (x, i = 0) => s.top(x, i + lift) };
  // Hinged at x1 when `e` is 1, or at x2 when it is -1.
  const leaf = (x1, x2, e) => B.hang([e > 0 ? x1 : x2, y(IN)], [e, 0], [0, -1], 90, open, () => {
    const d = parts(B, w, inner, x1, x2, z0, o.painted), main = e < 0, lock = main ? x1 : x2, wide = x2 - x1, at = (u) => lock - e * u, span = (u1, u2) => [at(u1), at(u2)].sort((i, j) => i - j); // `at` measures from the edge with the handle
    const iron = (p, q, r, u, d1, d2) => d.sides((f) => d.box('bronze', p, q, r, u, ...f(d1, d2)));
    let long = false; const thin = Math.min(1, wide / 2.65); // narrow doors have narrower sides, which leaves more glass
    if (style === 'arched' || style === 'panes' || style === 'transom') {
      const k = 0.5 * thin, z = bar ? 1.95 : 2.1, u = bar ? 1.5 : 1.64, deep = bar ? 0.45 : 0.56, rise = inner.top(x1 + wide / 2, deep) - z;
      d.stiles(k); d.top(k, deep); d.rail(k, z0, 0.74); d.rail(k, u, z); d.panel(x1 + k, x2 - k, 0.74, u); d.glass(x1 + k, x2 - k, z, deep, 2, [z + rise * 0.345, z + rise * 0.685]);
    } else if (style === 'drawn') {
      const k = wide * 0.15, [p, q, r, t] = [x1 + k, x2 - k, 1, inner.top(x1)], arch = shape({ a: p, b: q, spring: 5.9, crown: 6.2 });
      d.stiles(k); d.rail(k, z0, r); d.slab('entryAcross', [[p, t], [q, t], ...arch.edge(p, q).toReversed()]); d.slab('glass', arch.under(p, q, r), MID - 0.012, MID + 0.012);
      d.slab('entry', arch.under((p + q) / 2 - 0.035, (p + q) / 2 + 0.035, r), IN + 0.03, OUT - 0.03); for (const z of [2.25, 3.5, 4.75]) d.box('entryAcross', p, q, z - 0.035, z + 0.035, IN + 0.034, OUT - 0.034);
    } else if (style === 'tall') {
      const k = 0.44 * thin, z = 0.85, rise = inner.top(x1 + wide / 2, 0.45) - z; d.stiles(k); d.top(k, 0.45); d.rail(k, z0, z); d.glass(x1 + k, x2 - k, z, 0.45, 2, [0.2, 0.4, 0.6, 0.8].map((t) => z + rise * t), 0.04);
    } else if (style === 'iron') {
      const k = 0.36; d.stiles(k); d.top(k, 0.36); d.rail(k, z0, 0.7); d.glass(x1 + k, x2 - k, 0.7, 0.36); scrolls(B, w, (x1 + x2) / 2, (wide - 2 * k) / 2, 0.7, (x) => inner.top(x, 0.36));
    } else if (style === 'strapped') {
      const n = 7, bw = wide / n, hole = [x1 + 2 * bw, x1 + 5 * bw, 5, 6.35], [p, q, r, u] = hole;
      const around = (mat, c1, c2, d1, d2) => { if (c1 > p - 0.01 && c2 < q + 0.01) { d.box(mat, c1, c2, z0, r, d1, d2); d.slab(mat, inner.under(c1, c2, u), d1, d2); } else d.slab(mat, inner.under(c1, c2, z0), d1, d2); };
      for (const [c1, c2] of [[x1, p], [p, q], [q, x2]]) around('entryShade', c1, c2, IN + 0.03, OUT - 0.03);
      for (let i = 0; i < n; i++) around('entry', x1 + i * bw + (i ? 0.008 : 0), x1 + (i + 1) * bw - (i < n - 1 ? 0.008 : 0), IN, OUT);
      d.box('glass', p, q, r, u, MID - 0.012, MID + 0.012);
      for (const [i, j, c, t] of [[p - 0.07, q + 0.07, r - 0.07, r], [p - 0.07, q + 0.07, u, u + 0.07], [p - 0.07, p, r, u], [q, q + 0.07, r, u]]) d.sides((f) => d.box('entryAcross', i, j, c, t, ...f(-0.09, 0.03)));
      for (const t of [0.25, 0.5, 0.75]) d.box('bronze', p + (q - p) * t - 0.022, p + (q - p) * t + 0.022, r, u, OUT - 0.07, OUT - 0.025); d.box('bronze', p, q, (r + u) / 2 - 0.022, (r + u) / 2 + 0.022, OUT - 0.074, OUT - 0.021);
      const back = (v) => at(wide - v); // measured from the hinges
      for (const z of [1.1, 4.3, 6.85]) { d.sides((f) => d.slab('bronze', [[back(0.03), z + 0.085], [back(1.62), z + 0.06], [back(1.85), z], [back(1.62), z - 0.06], [back(0.03), z - 0.085]], ...f(0, 0.025))); for (const v of [0.2, 0.7, 1.2, 1.6]) iron(back(v) - 0.028, back(v) + 0.028, z - 0.028, z + 0.028, 0.025, 0.045); }
    } else if (style === 'solid') { const k = 0.46 * thin; d.stiles(k); d.top(k, 0.5); d.rail(k, z0, 0.76); d.rail(k, 2.75, 3.25); d.panel(x1 + k, x2 - k, 0.76, 2.75); d.archPanel(x1 + k, x2 - k, 3.25, 0.5); }
    else if (style === 'panels') { const k = 0.44 * thin; d.stiles(k); d.top(k, 0.42); d.rail(k, z0, 0.76); d.rail(k, 2.72, 3.2); d.rail(k, 5.75, 6.15); for (const [r, u] of [[0.76, 2.72], [3.2, 5.75], [6.15, inner.top(0, 0.42)]]) d.panel(x1 + k, x2 - k, r, u); }
    else if (style === 'slim') { const k = 0.2, z = 0.75, t = inner.top(0, 0.2); long = true; d.stiles(k); d.top(k, 0.2); d.rail(k, z0, z); d.glass(x1 + k, x2 - k, z, 0.2, 2, [1, 2, 3].map((i) => z + ((t - z) * i) / 4), 0.028); }
    else if (style === 'planks' || style === 'modern') {
      const slot = style === 'modern' ? span(0.75, 1.2) : null, t = inner.top(0), n = 8, bh = (t - z0) / n; long = true;
      for (const [p, q] of slot ? [[x1, slot[0]], [slot[1], x2]] : [[x1, x2]]) { d.box('entryShade', p, q, z0, t, IN + 0.02, OUT - 0.02); for (let i = 0; i < n; i++) d.box('entryAcross', p, q, z0 + i * bh + (i ? 0.01 : 0), z0 + (i + 1) * bh - (i < n - 1 ? 0.01 : 0)); }
      if (slot) { const [p, q] = slot; d.box('entryAcross', p, q, z0, 0.75); d.box('entryAcross', p, q, t - 0.7, t); d.box('glass', p, q, 0.75, t - 0.7, MID - 0.012, MID + 0.012); d.sides((f) => { for (const x of [p, q - 0.04]) d.box('bronze', x, x + 0.04, 0.75, t - 0.7, ...f(-0.06, 0.012)); for (const z of [0.75, t - 0.74]) d.box('bronze', p, q, z, z + 0.04, ...f(-0.062, 0.01)); }); }
    } else if (style === 'craftsman') {
      const k = 0.44; d.stiles(k); d.top(k, 0.42); d.rail(k, z0, 0.76); d.rail(k, 5.65, 6.1); d.glass(x1 + k, x2 - k, 6.1, 0.42, 3); d.box('entry', m - 0.18, m + 0.18, 0.76, 5.65);
      for (const [p, q] of [[x1 + k, m - 0.18], [m + 0.18, x2 - k]]) d.panel(p, q, 0.76, 5.65, false);
      d.box('entryAcross', x1 + 0.2, x2 - 0.2, 5.98, 6.06, OUT, OUT + 0.14); for (let i = 0; i < 9; i++) { const x = x1 + 0.3 + (i * (wide - 0.72)) / 8; d.box('entry', x, x + 0.12, 5.88, 5.98, OUT, OUT + 0.09); }
    } else if (style === 'half') { const k = 0.44; d.stiles(k); d.top(k, 0.45); d.rail(k, z0, 0.76); d.rail(k, 2.85, 3.3); d.box('entry', m - 0.18, m + 0.18, 0.76, 2.85); d.glass(x1 + k, x2 - k, 3.3, 0.45); for (const [p, q] of [[x1 + k, m - 0.18], [m + 0.18, x2 - k]]) d.panel(p, q, 0.76, 2.85); }
    else { const k = 0.42; d.stiles(k); d.top(k, 0.42); d.rail(k, z0, 0.85); d.glass(x1 + k, x2 - k, 0.85, 0.42); }

    if (!main) { d.box('entry', x2 - 0.04, x2 + 0.05, z0, inner.top(x2 + 0.05), OUT, OUT + 0.035); d.box('entryShade', x2, x2 + 0.007, z0, inner.top(x2), IN + 0.03, OUT); } // covers and fills the joint between the two doors
    for (const z of [0.75, 2.95, 5.15, 7.1]) if (z < inner.top(e > 0 ? x1 : x2) - 0.3) B.cyl(G, 'bronze', e > 0 ? x1 : x2, y(IN - 0.012), z - 0.17, z + 0.17, 0.024, 0.024, 10);
    const c = style === 'slim' ? 0.1 : 0.22;
    if (long) { // a long bar on short posts, with the deadbolt above
      const [p, q] = span(c + 0.04, c - 0.04), top = Math.min(6.1, inner.top(0) - 1.6); iron(p, q, 2, top, 0.14, 0.22); for (const z of [2.3, top - 0.35]) iron(p + 0.015, q - 0.015, z, z + 0.05, 0, 0.14);
      if (main) { const [i, j] = span(c + 0.075, c - 0.075); iron(i, j, top + 0.15, top + 0.3, 0, 0.05); }
    } else if (main) {
      const [p, q] = span(c + 0.09, c - 0.09), [i, j] = span(c - 0.03, c + 0.42), t = MID; iron(p, q, 2.93, 3.13, 0, 0.04); iron(p, q, 3.36, 3.56, 0, 0.055);
      d.sides((f) => { const [n, v] = f(0.04, 0.17); d.box('bronze', at(c) - 0.03, at(c) + 0.03, 3, 3.06, n, v); d.box('bronze', i, j, 3, 3.06, ...f(0.13, 0.18)); });
      d.box('bronze', at(c) - 0.02, at(c) + 0.02, 3.4, 3.52, IN - 0.11, IN - 0.055); // thumb turn on the inside
    }
  });
  if (o.single) leaf(m - SOLO / 2, m + SOLO / 2, -1); else { leaf(a + FRAME + 0.004, m - 0.004, 1); leaf(m + 0.004, b - FRAME - 0.004, -1); }
}

// Wrought iron on the outside of the glass: a bar up the middle with pairs of curls.
function scrolls(B, w, m, half, z1, top) {
  const d = w.f + OUT - 0.045, tube = (pts, r = 0.02) => B.add(G, 'matteBlack', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x - CX, z, d - CY))), pts.length * 2, r, 6), true);
  const curl = (x, z, r, e, up, turns = 1.4) => tube(Array.from({ length: 26 }, (_, i) => { const t = i / 25, k = r * (1 - 0.8 * t), g = t * turns * 2 * Math.PI; return [x + e * (r - k * Math.cos(g)), z + up * k * Math.sin(g)]; }));
  for (const u of [-half * 0.5, 0, half * 0.5]) tube([[m + u, z1], [m + u, (z1 + top(m + u)) / 2], [m + u, top(m + u)]], u ? 0.014 : 0.024);
  for (const e of [-1, 1]) for (const [z, r] of [[1.9, 0.42], [3.95, 0.5], [6, 0.42]].map(([z, r]) => [z, r * Math.min(1, half / 0.96)])) for (const up of [-1, 1]) {
    curl(m, z + up * 0.12, r, e, up); curl(m + e * half, z + up * 0.55, r * 0.55, -e, -up);
  }
  for (const z of [2.95, 5]) tube([[m - half, z], [m, z], [m + half, z]], 0.016);
}
