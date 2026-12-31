// The front hall's light, after the owner's photo.

// Two rings of ribbed glass with brass bands, 24" across. Bedrooms, the office and the kids' study have the same one with stronger bulbs, since it lights the whole room there. `top` is the height of the ceiling, and `k` makes it wider.
export function drum(s, lamp = 'drum', top = 8.96, k = 1) {
  const ring = (m, r, z1, z2, t = 0.03) => s.lathe(m, 0, 0, z1, [[r - t, 0], [r, 0], [r, z2 - z1], [r - t, z2 - z1], [r - t, 0]]);
  s.lathe('brass', 0, 0, top - 0.07, [[0.001, 0], [0.2, 0], [0.2, 0.05], [0.16, 0.07], [0.001, 0.07]]); s.lathe('brass', 0, 0, 8.32, [[0.001, 0], [0.022, 0], [0.022, top - 8.36], [0.001, top - 8.36]]);
  for (const [r, z1, z2] of [[k, 7.85, 8.3], [0.7 * k, 7.52, 7.87]]) {
    const n = Math.round(r * 56); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, x = Math.cos(a) * r, y = Math.sin(a) * r; s.beam('crystal', [x, y, z1], [x, y, z2], 0.075, 0.075); }
    ring('brass', r + 0.045, z2 - 0.11, z2 - 0.04, 0.02); ring('brass', r + 0.01, z1 - 0.015, z1 + 0.005, 0.05); ring('shade', r - 0.07, z1 + 0.01, z2 - 0.02, 0.01);
  }
  s.light(lamp, 0, 0, 7.95); for (const a of [0, 1, 2]) { const g = (a * 2 * Math.PI) / 3; s.beam('brass', [0, 0, 8.34], [Math.cos(g) * k, Math.sin(g) * k, 8.22], 0.03); }
}
