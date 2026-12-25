// The front hall, after the owner's photo: a clipped opening at the back, beams and a drum light overhead, and framed panels on the wall across from the library.
const X = [13.58, 19.58], BACK = [37.67, 38.08], REACH = 0.35, HEAD = 8.55, CLIP = 0.6, MIDDLE = (X[0] + X[1]) / 2;

// Short walls at the back of the hall, for the plan.
export const HALL_WALLS = [['x', ...BACK, X[0], X[0] + REACH], ['x', ...BACK, X[1] - REACH, X[1]]];

// The top of that opening, with its corners cut at 45 degrees.
export function hallOpening(B, ceil) {
  const a = X[0] + REACH, b = X[1] - REACH, z = HEAD - CLIP;
  B.prism('f1', 'plaster', [[a, z], [a + CLIP, HEAD], [b - CLIP, HEAD], [b, z], [b, ceil], [a, ceil]], ...BACK); B.box('cap1', 'cap', a, b, ...BACK, ceil, ceil + 0.03);
}

export function hallBeams(B, ceil) { for (const y of [44.2, 48.9]) B.box('lids', 'stainAcross', X[0], X[1], y - 0.25, y + 0.25, ceil - 0.4, ceil); }

// `wall` is a spot on the wall across from the library, with u measured along it and v out from it.
export function hall(F, wall, light) {
  for (const u of [-2.78, 0, 2.78]) for (const [k, t, d] of [[0, 0.1, 0.035], [0.02, 0.05, 0.06]]) {
    const w = 1.12 - k, z1 = 1.2 + k, z2 = 8.05 - k; for (const e of [-1, 1]) { const [p, q] = [u + e * w, u + e * (w - t)].sort((i, j) => i - j); wall.box('casing', p, q, 0, d, z1, z2); }
    for (const [r, s] of [[z1, z1 + t], [z2 - t, z2]]) wall.box('casing', u - w + t, u + w - t, 0, d, r, s);
  }
  drum(light);
}

// Two rings of ribbed glass with brass bands, 24" across.
function drum(s) {
  const top = 8.96, ring = (m, r, z1, z2, t = 0.03) => s.lathe(m, 0, 0, z1, [[r - t, 0], [r, 0], [r, z2 - z1], [r - t, z2 - z1], [r - t, 0]]);
  s.lathe('brass', 0, 0, top - 0.07, [[0.001, 0], [0.2, 0], [0.2, 0.05], [0.16, 0.07], [0.001, 0.07]]); s.lathe('brass', 0, 0, 8.32, [[0.001, 0], [0.022, 0], [0.022, 0.6], [0.001, 0.6]]);
  for (const [r, z1, z2] of [[1, 7.85, 8.3], [0.7, 7.52, 7.87]]) {
    const n = Math.round(r * 56); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, x = Math.cos(a) * r, y = Math.sin(a) * r; s.beam('crystal', [x, y, z1], [x, y, z2], 0.075, 0.075); }
    ring('brass', r + 0.045, z2 - 0.11, z2 - 0.04, 0.02); ring('brass', r + 0.01, z1 - 0.015, z1 + 0.005, 0.05); ring('shade', r - 0.07, z1 + 0.01, z2 - 0.02, 0.01);
  }
  for (const a of [0, 1, 2]) { const g = (a * 2 * Math.PI) / 3; s.beam('brass', [0, 0, 8.34], [Math.cos(g), Math.sin(g), 8.22], 0.03); }
}
