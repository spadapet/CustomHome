import { hardware } from './hardware.js';

export const GAP = 0.012; // space around each door and drawer

// Shaker doors and drawers with the chosen hardware. `put` and `mount` place boxes and shapes on one cabinet face.
export function fronts(B, G, style, { put, mount, round, fine }) {
  const fit = hardware(style, { mount, put, round, fine });
  // Shaker front: a slim frame around a recessed panel, with the grain moved so no two panels match.
  const front = (u1, u2, z1, z2) => {
    const g = GAP, w = Math.min(0.17, (z2 - z1) * 0.24), [a, b, c, d] = [u1 + g, u2 - g, z1 + g, z2 - g];
    put('oakPanel', a + w, b - w, 0, 0.03, c + w, d - w); B.shiftGrain(G, 'oakPanel', u1 * 1.7 + z1 * 0.9, u1 * 2.3 + z1);
    put('oak', a, a + w, 0, 0.065, c, d); put('oak', b - w, b, 0, 0.065, c, d);
    put('oakAcross', a + w, b - w, 0, 0.065, c, c + w); put('oakAcross', a + w, b - w, 0, 0.065, d - w, d);
  };
  return {
    put, front, pull: fit.door,
    // `hang` is the height of the pulls: near the top of base doors, near the bottom of wall doors.
    doors(u1, u2, z1, z2, hang, n = 2) {
      const w = (u2 - u1) / n;
      for (let i = 0; i < n; i++) front(u1 + i * w, u1 + (i + 1) * w, z1, z2);
      const base = hang > (z1 + z2) / 2;
      fit.door(u1 + w - GAP, -1, hang, base); if (n === 2) fit.door(u1 + w + GAP, 1, hang, base);
    },
    drawers(u1, u2, zs) {
      for (let i = 0; i < zs.length - 1; i++) { front(u1, u2, zs[i], zs[i + 1]); fit.drawer(u1, u2, zs[i] + GAP, zs[i + 1] - GAP); }
    },
  };
}
