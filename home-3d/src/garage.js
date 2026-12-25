import { GARAGE_FLOOR } from './plan.js';
import { raise } from './doors.js';

// Styles by group. All have windows along the top unless the name says otherwise.
export const GARAGE_DOORS = {
  'Carriage house': [
    ['arched', 'Arched windows'], ['crossbuck', 'X braces'], ['braced', 'Slanted braces'], ['boards', 'Upright boards'], ['chevron', 'Slanted boards'], ['tall', 'Tall panels'],
    ['herringbone', 'Herringbone boards'], ['eyebrow', 'An arch over each door'], ['french', 'Tall windows'], ['solid', 'Upright boards, no windows'], ['doublex', 'Double X braces, no windows'],
  ],
  Classic: [['raised', 'Raised panels'], ['long', 'Long raised panels'], ['sunburst', 'Sunburst windows'], ['shaker', 'Shaker panels'], ['plain', 'Plain'],
    ['bead', 'Beadboard panels'], ['diamond', 'Diamond windows'], ['rounded', 'Rounded windows'], ['closed', 'Raised panels, no windows']],
  Modern: [
    ['planks', 'Wide planks'], ['slats', 'Narrow slats'], ['ribs', 'Upright ribs'], ['side', 'Windows down the side'], ['glass', 'All glass'], ['frosted', 'All frosted glass'],
    ['half', 'Glass over planks'], ['ribbon', 'One long window'], ['middle', 'Windows down the middle'], ['stepped', 'Stepped windows'],
    ['flat', 'Flat, no windows'], ['striped', 'Black metal stripes, no windows'], ['louvers', 'Louvers, no windows'], ['checkered', 'Checkered, no windows'],
  ],
};
export const GARAGE_VIEW = { id: 'garageDoor', level: 'all', at: [44.5, 47, 2.6], from: [41, 74, 4.6] };

const G = 'f1', FACE = -0.14; // the door face, measured out from the wall
const RAISED = [[0, 0], [0.045, -0.05], [0.09, -0.05], [0.24, 0.005]], RECESSED = [[0, 0], [0.03, -0.055]]; // [distance in from the edge, depth]

// Points along a shallow arch from x1 to x2, `zs` high at the ends and `zc` in the middle.
const arch = (x1, x2, zs, zc, n = 32) => Array.from({ length: n + 1 }, (_, i) => { const k = (2 * i) / n - 1; return [x1 + ((x2 - x1) * i) / n, zs + (zc - zs) * (1 - k * k)]; });

// The part of a line that is inside a rectangle.
function clip([x1, x2, z1, z2], [px, pz], [qx, qz]) {
  let s = 0, t = 1;
  for (const [p, d, lo, hi] of [[px, qx - px, x1, x2], [pz, qz - pz, z1, z2]]) {
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return null; continue; }
    const [a, b] = [(lo - p) / d, (hi - p) / d].sort((m, n) => m - n); s = Math.max(s, a); t = Math.min(t, b);
  }
  return t - s > 1e-6 ? [s, t].map((k) => [px + (qx - px) * k, pz + (qz - pz) * k]) : null;
}

function door(B, [a, b], wall, style, first) {
  const x1 = a + 0.12, x2 = b - 0.12, z1 = GARAGE_FLOOR, z2 = z1 + 7.88, mid = (a + b) / 2, y = (d) => wall + FACE + d;
  const box = (mat, p, q, r, u, d1, d2) => B.box(G, mat, p, q, y(d1), y(d2), r, u);
  const board = (mat, p, q, r, u, d1, d2) => { box(mat, p, q, r, u, d1, d2); B.shiftGrain(G, mat, p * 1.7 + r * 0.6, p * 2.9 + r * 2.3); }; // each has its own grain
  const line = (mat, p, q, wide, d1, d2) => B.beam(G, mat, [p[0], y((d1 + d2) / 2), p[1]], [q[0], y((d1 + d2) / 2), q[1]], d2 - d1, wide);
  // Rectangles one inside the other, joined by sloped faces. The innermost is filled in.
  const rings = (mat, [p, q, r, u], steps, fill = mat, slope = mat) => {
    const list = steps.map(([k, d]) => [[p + k, y(d), r + k], [q - k, y(d), r + k], [q - k, y(d), u - k], [p + k, y(d), u - k]]);
    for (let i = 1; i < list.length; i++) for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; B.poly(G, slope, [list[i - 1][j], list[i - 1][k], list[i][k], list[i][j]]); }
    B.poly(G, fill, list.at(-1));
  };
  const pane = (r, cols = 1, rows = 1, glass = 'glassSolid', edge = 0.075) => {
    rings('garage', r, [[0, 0], [0.012, 0.035], [edge, 0.035], [edge, -0.05]], glass);
    const [p, q, s, u] = [r[0] + edge, r[1] - edge, r[2] + edge, r[3] - edge], w = 0.024;
    for (let i = 1; i < cols; i++) { const x = p + ((q - p) * i) / cols; box('garage', x - w, x + w, s, u, -0.05, 0.012); }
    for (let i = 1; i < rows; i++) { const z = s + ((u - s) * i) / rows; box('garage', p, q, z - w, z + w, -0.05, 0.01); }
  };
  const face = (rect, holes, mat = 'garageAcross') => B.panel(G, mat, rect, holes, y(-0.06), y(0));
  // Even openings across a row, with `side` left at the ends, `gap` between and `rail` above and below.
  const cells = (n, r, u, { side = 0.32, gap = 0.27, rail = 0.29, from = x1, to = x2 } = {}) => {
    const w = (to - from - 2 * side - (n - 1) * gap) / n; return Array.from({ length: n }, (_, i) => [from + side + i * (w + gap), from + side + i * (w + gap) + w, r + rail, u - rail]);
  };
  const row = (i) => [z1 + (7.88 * i) / 4, z1 + (7.88 * (i + 1)) / 4], TOP = 3; // the door rolls up in four sections
  const section = (i, holes) => { const [r, u] = row(i); face([x1, x2, r + (i ? 0.012 : 0), u - (i < TOP ? 0.012 : 0)], holes); };

  box('garage', x1, x2, z1, z2, -0.2, -0.12); box('garageShade', x1, x2, z1, z2, -0.12, -0.07); box('dark', x1, x2, z1, z1 + 0.05, 0, 0.02);

  const classic = (n, steps, cols, rows, windows = true) => {
    for (let i = 0; i < (windows ? TOP : 4); i++) { const list = cells(n, ...row(i)); section(i, list); for (const c of list) rings('garage', c, steps, 'garage', steps === RECESSED ? 'garageShade' : 'garage'); }
    if (!windows) return;
    const list = cells(n, ...row(TOP)); section(TOP, list); for (const c of list) pane(c, cols, rows); return list;
  };
  const sunburst = () => {
    const list = classic(4, RAISED), foot = list[0][2] + 0.075, wide = mid - list[0][0], tall = list[0][3] - foot, at = (k, turn) => [mid + Math.cos(turn) * wide * k, foot + Math.sin(turn) * tall * k];
    for (const [p, q, r, u] of list) {
      const ray = (from, to) => { const l = clip([p + 0.075, q - 0.075, r + 0.075, u - 0.075], from, to); if (l) line('garage', ...l, 0.045, -0.05, 0.01); };
      for (let i = 1; i < 10; i++) ray(at(0.3, (i * Math.PI) / 10), at(1.5, (i * Math.PI) / 10));
      for (const k of [0.3, 0.68]) for (let i = 0; i < 40; i++) ray(at(k, (i * Math.PI) / 40), at(k, ((i + 1) * Math.PI) / 40));
    }
  };

  const bead = () => { const list = classic(4, RECESSED, 2, 1); for (let i = 0; i < TOP; i++) for (const [p, q] of list) for (let k = 1; k < 9; k++) { const x = p + ((q - p) * k) / 9; box('garageShade', x - 0.012, x + 0.012, row(i)[0] + 0.32, row(i)[1] - 0.32, -0.06, -0.05); } };
  const diamond = () => { for (const [p, q, r, u] of classic(4, RAISED)) { const c = [p + 0.075, q - 0.075, r + 0.075, u - 0.075], w = (c[1] - c[0]) / 3, tall = c[3] - c[2]; for (let i = -3; i < 7; i++) for (const e of [-1, 1]) { const x = c[0] + i * w, l = clip(c, [x, c[2]], [x + e * tall * 0.75, c[3]]); if (l) line('garage', ...l, 0.04, -0.05, 0.01); } } };
  // The board over a window, cut to a curve along the bottom.
  const curved = (l, r, zs, top, d) => B.prism(G, 'garageAcross', [...arch(l, r, zs, top), [r, top + 0.002], [l, top + 0.002]], y(-0.04), y(d));

  // Looks like a pair of swinging doors: boards behind a raised frame, with black hinges and handles.
  const carriage = ({ field = 'boards', brace, arched, eyebrow, cols = 2, rows = 2, split = false, belt = [z2 - 2.35, z2 - 2.02], windows = true }) => {
    const D = 0.055, stile = 0.4, foot = z1 + 0.5, top = z2 - (arched || eyebrow ? 0.28 : 0.4), low = belt[1] < z2 - 2.5;
    // Fills the space between the frame pieces.
    const fill = (l, r, lo, hi, out) => {
      const c = (l + r) / 2, inner = [l, r, lo, hi], groove = (from, to, rect) => { const e = clip(rect, from, to); if (e) line('garageShade', ...e, 0.03, -0.02, 0.004); };
      if (field === 'boards') {
        box('garageShade', l, r, lo, hi, -0.07, -0.022);
        const n = 7, w = (r - l) / n; for (let i = 0; i < n; i++) board('garage', l + i * w + (i ? 0.014 : 0), l + (i + 1) * w - (i < n - 1 ? 0.014 : 0), lo, hi, -0.07, 0);
      } else if (field === 'slanted') {
        box('garage', l, r, lo, hi, -0.07, 0);
        for (let z = lo - 4; z < hi; z += 0.72) groove(out > 0 ? [l, z] : [r, z], out > 0 ? [r, z + r - l] : [l, z + r - l], inner);
      } else if (field === 'herringbone') {
        box('garage', l, r, lo, hi, -0.07, 0); groove([c, lo], [c, hi], inner);
        for (let z = lo - 2; z < hi + 2; z += 0.62) { groove([l, z + c - l], [c, z], [l, c, lo, hi]); groove([r, z + r - c], [c, z], [c, r, lo, hi]); }
      } else if (split) { board('garage', c - 0.15, c + 0.15, lo, hi, -0.07, D); for (const [s, t] of [[l, c - 0.15], [c + 0.15, r]]) rings('garage', [s, t, lo, hi], [[0, D], [0.03, -0.02]], 'garage', 'garageShade'); }
      // A dark edge makes the boards on top stand out from the ones behind.
      const slant = (up, d) => { const ends = [[l, up ? lo : hi], [r, up ? hi : lo]]; line('garageShade', ...ends, 0.39, -0.02, d - 0.004); line('garageAcross', ...ends, 0.34, -0.02, d); };
      if (!split) for (const [s, t, v, w] of [[l, r, hi - 0.028, hi], [l, r, lo, lo + 0.02], [l, l + 0.022, lo, hi], [r - 0.022, r, lo, hi]]) box('garageShade', s, t, v, w, -0.02, 0.008);
      if (brace === 'x') { slant(true, D - 0.02); slant(false, D - 0.012); } else if (brace) slant(out < 0, D - 0.012);
    };
    for (const [p, q, out] of [[x1, mid - 0.018, 1], [mid + 0.018, x2, -1]]) {
      const l = p + stile, r = q - stile, c = (l + r) / 2;
      for (const [s, t] of [[p, l], [r, q]]) board('garage', s, t, z1, z2, -0.07, D);
      for (const [s, t] of [[z1, foot], belt, [top, z2]]) board('garageAcross', l, r, s, t, -0.07, D);
      fill(l, r, foot, belt[0], out);
      if (windows) { board('garage', c - 0.13, c + 0.13, belt[1], top, -0.07, D); for (const [s, t] of [[l, c - 0.13], [c + 0.13, r]]) pane([s, t, belt[1], top], cols, rows); } else fill(l, r, belt[1], top, out);
      if (eyebrow) curved(l, r, belt[1] + 0.95, top, D - 0.004);

      const edge = out > 0 ? p : q, x = (k) => edge + out * k, near = out > 0 ? q - 0.2 : p + 0.2;
      for (const z of [z1 + 0.25, (belt[0] + belt[1]) / 2, ...(low ? [z2 - 0.2] : [])]) {
        B.prism(G, 'matteBlack', [[0.02, -0.075], [1.15, -0.04], [1.2, -0.085], [1.45, 0], [1.2, 0.085], [1.15, 0.04], [0.02, 0.075]].map(([k, h]) => [x(k), z + h]), y(D), y(D + 0.025));
        for (const k of [0.14, 0.55, 0.98]) box('matteBlack', x(k) - 0.022, x(k) + 0.022, z - 0.022, z + 0.022, D + 0.025, D + 0.04);
      }
      const h = z1 + 3.1; box('matteBlack', near - 0.065, near + 0.065, h - 0.42, h + 0.42, D, D + 0.02); box('matteBlack', near - 0.03, near + 0.03, h - 0.33, h + 0.33, D + 0.1, D + 0.15);
      for (const z of [h - 0.29, h + 0.29]) box('matteBlack', near - 0.03, near + 0.03, z - 0.04, z + 0.04, D + 0.02, D + 0.1);
    }
    // One arch over both doors, cut into the board above the windows.
    if (arched) for (const [p, q] of [[x1, mid - 0.018], [mid + 0.018, x2]]) {
      const curve = arch(x1 + stile, x2 - stile, belt[1] + 0.72, top).filter(([x]) => x > p + stile && x < q - stile), on = (x) => { const k = (x - mid) / (mid - x1 - stile); return [x, belt[1] + 0.72 + (top - belt[1] - 0.72) * (1 - k * k)]; };
      const l = p + stile, r = q - stile; B.prism(G, 'garageAcross', [on(l), ...curve, on(r), [r, top], [l, top]], y(-0.04), y(D - 0.004));
    }
  };

  const strips = (n) => { const list = cells(n, ...row(TOP), { side: 0.4, gap: 0.3, rail: 0.52 }); section(TOP, list); for (const c of list) pane(c, 1, 1, 'glassSolid', 0.05); };
  const planks = (from, to, n, high = 7.88) => { for (let i = 0; i < n; i++) { const k = high / n; board('garageAcross', from, to, z1 + i * k + (i ? 0.016 : 0), z1 + (i + 1) * k - 0.016, -0.07, 0); } };
  const glazed = (glass, from = 0) => { for (let i = from; i < 4; i++) { const list = cells(4, ...row(i), { side: 0.2, gap: 0.14, rail: 0.12 }); section(i, list); for (const c of list) pane(c, 1, 1, glass, 0.03); } };

  const flat = (n = 4) => { for (let i = 0; i < n; i++) section(i, []); };
  // One window in each section, `w` wide and `h` high, starting at `at(i)`.
  const column = (w, h, at) => { for (let i = 0; i < 4; i++) { const m = (row(i)[0] + row(i)[1]) / 2, c = [at(i), at(i) + w, m - h / 2, m + h / 2]; section(i, [c]); pane(c, 1, 1, 'glassSolid', 0.05); } };
  const louvers = () => {
    for (let i = 0; i < 4; i++) {
      const list = cells(2, ...row(i), { side: 0.3, gap: 0.3, rail: 0.15 }); section(i, list);
      for (const [p, q, r, u] of list) { const n = 6, k = (u - r) / n, back = y(-0.065), front = y(-0.005); for (let j = 0; j < n; j++) { const s = r + j * k, lip = s + k * 0.24, t = s + k; B.poly(G, 'garageAcross', [[p, front, lip], [q, front, lip], [q, back, t], [p, back, t]]); B.poly(G, 'garageShade', [[p, back, s], [q, back, s], [q, front, lip], [p, front, lip]]); } }
    }
  };
  const checkered = () => { const n = 2 * Math.round((x2 - x1) / 1.97 / 2), w = (x2 - x1) / n; for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) { const up = (i + j) % 2; board(up ? 'garage' : 'garageAcross', x1 + j * w + 0.014, x1 + (j + 1) * w - 0.014, row(i)[0] + (i ? 0.014 : 0), row(i)[1] - 0.014, -0.07, up ? 0.08 : 0); } };

  ({
    herringbone: () => carriage({ field: 'herringbone' }), eyebrow: () => carriage({ eyebrow: true, rows: 1 }), french: () => carriage({ field: 'panels', split: true, rows: 4, belt: [z1 + 2.3, z1 + 2.63] }),
    solid: () => carriage({ windows: false, belt: [z1 + 4.6, z1 + 4.93] }), doublex: () => carriage({ windows: false, brace: 'x', belt: [z1 + 3.83, z1 + 4.16] }),
    bead, diamond, rounded: () => { for (const [p, q, , u] of classic(4, RAISED, 2, 1)) curved(p + 0.01, q - 0.01, u - 0.62, u - 0.06, 0.034); }, closed: () => classic(4, RAISED, 1, 1, false),
    half: () => { planks(x1, x2, 4, 3.94); glazed('glassSolid', 2); }, ribbon: () => { flat(TOP); const c = cells(1, ...row(TOP), { side: 0.4, rail: 0.45 }); section(TOP, c); pane(c[0], 1, 1, 'glassSolid', 0.05); },
    middle: () => column(1.2, 1.2, () => mid - 0.6), stepped: () => { const w = 1.9, k = (x2 - x1 - 0.8 - w) / 3; column(w, 0.95, (i) => (first ? x1 + 0.4 + i * k : x2 - 0.4 - w - i * k)); },
    flat, striped: () => { planks(x1, x2, 5); for (let i = 1; i < 5; i++) box('matteBlack', x1, x2, z1 + i * 1.576 - 0.045, z1 + i * 1.576 + 0.045, -0.07, 0.012); }, louvers, checkered,
    arched: () => carriage({ arched: true, cols: 2, rows: 2 }), crossbuck: () => carriage({ brace: 'x', cols: 2, rows: 2 }), braced: () => carriage({ brace: 'slant', cols: 2, rows: 2 }),
    boards: () => carriage({ cols: 2, rows: 1 }), chevron: () => carriage({ field: 'slanted', cols: 1, rows: 1 }), tall: () => carriage({ field: 'panels', split: true, cols: 2, rows: 2 }),
    raised: () => classic(4, RAISED, 2, 2), long: () => classic(2, RAISED, 4, 1), sunburst, shaker: () => classic(4, RECESSED, 3, 1),
    plain: () => { for (let i = 0; i < TOP; i++) section(i, []); const list = cells(2, ...row(TOP)); section(TOP, list); for (const c of list) pane(c, 4, 2); },
    planks: () => {
      for (let i = 0; i < 6; i++) { const k = (7.88 * 3) / 4 / 6; board('garageAcross', x1, x2, z1 + i * k + (i ? 0.016 : 0), z1 + (i + 1) * k - 0.016, -0.07, 0); }
      strips(4);
    },
    slats: () => { for (let i = 0, k = 0.197; i < 30; i++) board('garageAcross', x1, x2, z1 + i * k + 0.03, z1 + (i + 1) * k - 0.02, -0.07, 0.03); strips(2); },
    ribs: () => { const n = 40, k = (x2 - x1) / n; for (let i = 0; i < n; i++) board('garage', x1 + i * k + 0.028, x1 + (i + 1) * k - 0.028, z1, row(TOP)[0] - 0.012, -0.07, 0.03); strips(2); },
    side: () => {
      const w = 1.9, [p, q, from, to] = first ? [x1, x1 + w, x1 + w, x2] : [x2 - w, x2, x1, x2 - w]; planks(from, to, 8);
      for (let i = 0; i < 4; i++) { const [r, u] = row(i), c = [p + 0.27, q - 0.27, r + 0.27, u - 0.27]; face([p, q, r + (i ? 0.016 : 0), u - 0.016], [c]); pane(c, 1, 1, 'glassSolid', 0.05); }
    },
    glass: () => glazed('glassSolid'), frosted: () => glazed('frosted'),
  })[style]();
}

// While someone walks around, returns the two doors as separate sections for `openDoor` to move.
export function garageDoors(B, P, style, open, walk) {
  const { doors, face, mid } = P.garage;
  if (walk) return doors.map((d, i) => { const name = `garage door ${i}`; B.section(name, [d, face, style], () => door(B, d, face, style, i === 0)); return { name, at: [mid[i], face, GARAGE_FLOOR], garage: true, leaves: [{ meshes: B.sections.get(name).meshes, roll: face }] }; });
  B.section('garage doors', [doors, face, style, open], () => raise(B, face, open, () => doors.forEach((d, i) => door(B, d, face, style, i === 0))));
}
