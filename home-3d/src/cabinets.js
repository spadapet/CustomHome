import * as THREE from 'three';
import { lathed } from './builder.js';
import { hardware } from './hardware.js';
import { dice } from './shapes.js';

export const GAP = 0.012; // space around each door and drawer
const T = 0.05, FACE = 0.065; // thickness of the sides, and of the doors

// Shaker doors and drawers with the chosen hardware. `put` and `mount` place boxes and shapes on one cabinet face, and `at` gives the plan point for (u, d).
// Cabinets are solid until they can be opened. Then they are hollow, `deep` feet deep, and their doors and drawers can be opened.
// `finish` gives a bought piece its own colors, by the name of the material each takes the place of. Its drawers are plain boards, and its boxes are not reported as cabinets.
export function fronts(B, G, style, { put: draw, mount: set, round, fine, at, up = 0, deep, fill = 'dishes', finish }) {
  const own = (m) => finish?.[m] ?? m, put = (m, ...a) => draw(own(m), ...a), mount = (m, ...a) => set(own(m), ...a);
  const fit = hardware(style, { mount, put, round, fine });
  const o = at(0, 0), along = [at(1, 0)[0] - o[0], at(1, 0)[1] - o[1]], out = [at(0, 1)[0] - o[0], at(0, 1)[1] - o[1]];
  // Shaker front: a slim frame around a recessed panel, with the grain moved so no two panels match.
  const front = (u1, u2, z1, z2, flat = false) => {
    if (flat) return put('oakAcross', u1 + GAP, u2 - GAP, 0, FACE, z1 + GAP, z2 - GAP);
    const g = GAP, w = Math.min(0.17, (z2 - z1) * 0.24), [a, b, c, d] = [u1 + g, u2 - g, z1 + g, z2 - g];
    put('oakPanel', a + w, b - w, 0, 0.03, c + w, d - w); B.shiftGrain(G, own('oakPanel'), u1 * 1.7 + z1 * 0.9, u1 * 2.3 + z1);
    put('oak', a, a + w, 0, 0.065, c, d); put('oak', b - w, b, 0, 0.065, c, d);
    put('oakAcross', a + w, b - w, 0, 0.065, c, c + w); put('oakAcross', a + w, b - w, 0, 0.065, d - w, d);
  };
  // The hollow behind a front, with a dark edge around it.
  const hollow = (u1, u2, z1, z2, top = z2) => {
    for (const [a, b] of [[u1, u1 + T], [u2 - T, u2]]) { put('oak', a, b, -deep, -0.004, z1, top); put('gap', a, a + T, -0.004, 0.004, z1, z2); }
    put('oak', u1 + T, u2 - T, -deep, T - deep, z1, top); put('oak', u1 + T, u2 - T, T - deep, -0.004, z1, z1 + T); put('oak', u1 + T, u2 - T, T - deep, -0.004, top - T, top);
    put('gap', u1 + T, u2 - T, -0.004, 0.004, z1, z1 + T); put('gap', u1 + T, u2 - T, -0.004, 0.004, z2 - T, z2);
  };
  // Dishes or folded towels on one shelf, unless a cabinet says what it `holds`: a drawing from `cookware.js`.
  const lathe = (m, u, d, z, pts) => mount(m, lathed(pts, 18), u, d, z, true), stock = { put, lathe, mount, round: (m, u1, u2, d1, d2, z1, z2, r) => put(m, u1, u2, d1, d2, z1, z2, round, r) };
  const dishes = (a, b, z, tall, r) => {
    const d = -Math.min(deep / 2, 0.62);
    if (fill === 'linens') { for (let u = a + 0.08; u + 0.8 < b; u += 0.92) for (let i = 0, n = 2 + Math.floor(r() * 4), m = ['cream', 'linen', 'couch', 'moss', 'denim'][Math.floor(r() * 5)]; i < n && i * 0.13 < tall - 0.3; i++) put(m, u, u + 0.8, d - 0.4, d + 0.36, z + i * 0.13, z + i * 0.13 + 0.125, round, 0.045); return; }
    for (let u = a + 0.12; u < b - 0.4;) {
      const k = r(), m = r() < 0.7 ? 'porcelain' : 'crock', w = k < 0.4 ? 0.82 : 0.62; if (u + w > b) break; const c = u + w / 2;
      if (k < 0.4) for (let i = 0; i < 6; i++) lathe(m, c, d, z + i * 0.04, [[0.001, 0], [0.22, 0], [0.37, 0.05], [0.22, 0.025], [0.001, 0.025]]);
      else if (k < 0.65) for (let i = 0; i < Math.min(3, tall / 0.24 | 0); i++) lathe(m, c, d, z + i * 0.1, [[0.001, 0], [0.12, 0], [0.27, 0.2], [0.25, 0.2], [0.1, 0.03], [0.001, 0.03]]);
      else for (const [x, y] of [[-0.15, 0.17], [0.15, 0.17], [-0.15, -0.15], [0.15, -0.15]]) lathe(k < 0.85 ? 'crystal' : m, c + x, d + y, z, [[0.001, 0], [0.1, 0], [0.12, 0.38], [0.105, 0.38], [0.09, 0.03], [0.001, 0.03]]);
      u += w + 0.1;
    }
  };
  // An 8 quart trash can with a lid, held in a wood ring on the inside of a door so that it swings out with it, after Rev-A-Shelf's 4SOWC-8-1.
  const trashCan = (u, z) => { for (const [m, z1, pts] of [['porcelain', 0, [[0.001, 0], [0.23, 0], [0.275, 0.95], [0.001, 0.95]]], ['board', 0.6, [[0.25, 0], [0.3, 0], [0.3, 0.14], [0.25, 0.14]]], ['charcoal', 0.95, [[0.001, 0], [0.29, 0], [0.29, 0.03], [0.22, 0.075], [0.001, 0.08]]]]) mount(m, lathed(pts, 28).scale(1.4, 1, 1), u, -0.31, z + z1, true); };
  // One door from `u1` to `u2`. `way` is 1 when its hinges are at `u1` and -1 when they are at `u2`. `seal` closes the slit to the door beside it, so that no light shows through.
  const door = (u1, u2, z1, z2, hang, way, bin = false, rack = null, seal = false, base = hang > (z1 + z2) / 2) => B.leaf({ cabinet: true, pin: at(way > 0 ? u1 + GAP : u2 - GAP, FACE), from: along.map((v) => v * way), to: out, degrees: 90, tuck: out.map((v) => v * -0.055) }, false, () => { front(u1, u2, z1, z2); fit.door(way > 0 ? u2 - GAP : u1 + GAP, -way, hang, base); if (bin && B.opens) trashCan((way > 0 ? u1 : u2) + way * Math.min((u2 - u1) / 2, 0.6), z1 + 0.12); if (seal && B.opens) put('gap', u2 - 2 * GAP, u2 + GAP, 0.002, 0.02, z1 + GAP, z2 - GAP); if (rack && B.opens) rack(stock, { a: u1 + 0.16, b: u2 - 0.16, z: z1 }); });
  // One cabinet box, for the measurements page.
  const note = (u1, u2, z1, z2, more) => finish || B.note('cabinet', { floor: G, at: at((u1 + u2) / 2, 0), w: u2 - u1, z1, z2, deep: deep + FACE, ...more });
  return {
    put, front, pull: fit.door, hollow,
    // The cabinet box behind the fronts.
    body(u1, u2, z1, z2) {
      if (!B.opens) return put('oak', u1, u2, -deep, 0, z1, z2); const t = T - 0.01;
      put('oak', u1, u2, -deep, t - deep, z1, z2); for (const a of [u1, u2 - t]) put('oak', a, a + t, t - deep, -0.004, z1, z2); for (const a of [z1, z2 - t]) put('oak', u1 + t, u2 - t, t - deep, -0.004, a, a + t);
    },
    // The dark lines between fronts.
    gap(u1, u2, z1, z2) { if (!B.opens) put('gap', u1, u2, 0, 0.004, z1, z2); },
    // `hang` is the height of the pulls: near the top of base doors, near the bottom of wall doors. Under a sink the cabinet stops at `top`.
    // `bin` puts a trash can on the door with its hinges on that side, 1 for `u1` and -1 for `u2`.
    // `rack` draws what hangs on the inside of the first door.
    doors(u1, u2, z1, z2, hang, n = 2, top, bin = 0, holds = null, rack = null) {
      const w = (u2 - u1) / n; note(u1, u2, z1, z2, { doors: n, sink: top !== undefined, bin: !!bin });
      if (B.opens) {
        hollow(u1, u2, z1, z2, top); const high = (top ?? z2) - z1 - 2 * T, rows = top ? 1 : Math.max(1, Math.round(high / 1.2)), r = dice(Math.round(1000 * Math.abs(at(u1, 0)[0] * 3 + at(u1, 0)[1] * 7 + z1)) + 17);
        for (let i = 0; i < rows; i++) { const z = z1 + T + (i * high) / rows; if (i) put('oak', u1 + T, u2 - T, T - deep, -0.1, z - T, z); if (holds) holds(stock, { a: u1 + T, b: u2 - T, z: z + 0.002, h: high / rows - T, back: T - deep, i }); else if (!top) dishes(u1 + T, u2 - T, z + 0.002, high / rows, r); }
      }
      B.pair(() => { if (n === 1) return door(u1, u2, z1, z2, hang, bin || 1, !!bin); door(u1, u1 + w, z1, z2, hang, 1, bin === 1, rack, true); door(u1 + w, u2, z1, z2, hang, -1, bin === -1); });
    },
    // A front that tips out from its bottom edge, with a narrow tray behind it.
    tip(u1, u2, z1, z2) {
      if (B.opens) put('gap', u1, u2, -0.15, -0.135, z1, z2);
      B.leaf({ cabinet: true, pin: [...at(0, FACE), up + z1 + GAP], from: [0, 0, 1], to: out, degrees: 32 }, false, () => {
        front(u1, u2, z1, z2, true); fit.drawer((u1 + u2) / 2 - 0.55, (u1 + u2) / 2 + 0.55, z1, z2); if (!B.opens) return;
        const [a, b] = [u1 + 0.12, u2 - 0.12], z = z1 + 0.08; put('board', a, b, -0.12, -0.001, z, z + 0.02); put('board', a, b, -0.12, -0.1, z, z + 0.22); for (const e of [a, b - 0.02]) put('board', e, e + 0.02, -0.12, -0.001, z, z + 0.22);
      });
    },
    // One door with its hinges on the far side.
    door(u1, u2, z1, z2, hang) { note(u1, u2, z1, z2, { doors: 1 }); if (B.opens) hollow(u1, u2, z1, z2); door(u1, u2, z1, z2, hang, -1); },
    // A tall front that slides out with a frame behind it, for bins, bottles or trays. Its pull lines up with those of the top drawers beside it.
    pullOut(u1, u2, z1, z2, grip, holds) {
      note(u1, u2, z1, z2, { pullOut: true }); if (B.opens) hollow(u1, u2, z1, z2);
      B.leaf({ cabinet: true, move: out.map((v) => v * Math.min(1.6, deep * 0.82)) }, false, () => { front(u1, u2, z1, z2); fit.drawer(u1, u2, grip, z2); if (B.opens) holds(stock, { a: u1 + 0.08, b: u2 - 0.08, z: z1 + 0.1, h: z2 - z1 - 0.2, back: 0.08 - deep }); });
    },
    // Plain strip that closes what is left beside a standard cabinet.
    filler(u1, u2, z1, z2) { if (u2 - u1 > 0.01) put('oak', u1, u2, 0, FACE - 0.01, z1, z2); },
    // `pulls` is how many each front has, one above the other. `holds` has what is in each, from the bottom, and `low` the tops of the ones that must stay shallow.
    drawers(u1, u2, zs, pulls = 1, { holds = [], low = [] } = {}) {
      note(u1, u2, zs[0], zs.at(-1), { drawers: zs.length - 1 });
      if (B.opens) { hollow(u1, u2, zs[0], zs.at(-1)); for (const z of zs.slice(1, -1)) put('gap', u1 + T, u2 - T, -0.004, 0.004, z - T / 2, z + T / 2); }
      for (let i = 0; i < zs.length - 1; i++) B.leaf({ cabinet: true, move: out.map((v) => v * Math.min(1.5, deep * 0.8)) }, false, () => {
        front(u1, u2, zs[i], zs[i + 1], !!finish); const low = zs[i] + GAP, step = (zs[i + 1] - GAP - low) / pulls; for (let k = 0; k < pulls; k++) { fit.drawer(u1, u2, low + k * step, low + (k + 1) * step); if (k) put('gap', u1 + GAP, u2 - GAP, FACE, FACE + 0.001, low + k * step - 0.004, low + k * step + 0.004); } if (!B.opens) return;
        const a = u1 + 0.09, b = u2 - 0.09, z = zs[i] + 0.08, h = low[i] ?? zs[i + 1] - 0.14, back = 0.08 - deep; put('oak', a, b, back, -0.001, z, z + 0.03); put('oak', a, b, back, back + 0.04, z, h); for (const e of [a, b - 0.04]) put('oak', e, e + 0.04, back, -0.001, z, h); holds[i]?.(stock, { a: a + 0.04, b: b - 0.04, z: z + 0.032, h: zs[i + 1] - z - 0.06, back: back + 0.04 });
      });
    },
  };
}
