import { GRADE, LOT } from './plan.js';
import { pieces, FACING } from './pieces.js';

// Whole-house generator on natural gas, drawn after Generac's 26 kW Guardian: 48" x 25" x 29", on a pad. It stands on the lawn behind the garden with its back to the right fence.
// Birmingham allows one only behind the house, 5 ft from it and its eaves and 3 ft from the lot line, with its exhaust into the back yard and not toward a house within 20 ft (Ordinance 2512, 2025).
// Generac wants 3 ft clear at the front and both ends, and 5 ft to windows and doors. That space is outlined on the grass and moves along with it.
export const GENERATOR = { long: 4, deep: 25 / 12, high: 29 / 12, pad: 0.3, clear: 3, back: LOT.right - 3.5, y: -14.6 };

export function generator(B) {
  const { long, deep, high, pad, clear, back, y } = GENERATOR, s = pieces(B, 'base', GRADE).spot(back, y, FACING.LEFT), e = long / 2, z = pad + high; // `u` runs toward the house, `v` out from the fence
  s.box('concreteLight', -e - 0.25, e + 0.25, -0.17, deep + 0.17, -0.1, pad);
  s.box('dark', -e + 0.06, e - 0.06, 0.06, deep - 0.06, pad, pad + 0.12); s.round('crock', -e, e, 0.02, deep, pad + 0.08, z - 0.5, 0.05);
  s.round('crock', -e - 0.03, e + 0.03, 0, deep + 0.03, z - 0.48, z - 0.1, 0.08); s.round('crock', -e + 0.12, e - 0.12, 0.1, deep - 0.14, z - 0.16, z, 0.07); // the lid, which lifts for service
  for (let i = 0; i < 8; i++) { const h = pad + 0.4 + i * 0.15; s.box('dark', e - 1.5, e - 0.25, deep - 0.005, deep + 0.008, h, h + 0.07); s.box('dark', e - 0.008, e + 0.008, 0.35, deep - 0.35, h, h + 0.07); } // air goes in by the house
  s.box('dark', -e - 0.01, 0.06 - e, 0.3, deep - 0.3, pad + 0.35, pad + 1.5); for (let i = 0; i < 9; i++) s.box('metal', -e - 0.025, -e, 0.3, deep - 0.3, pad + 0.4 + i * 0.125, pad + 0.44 + i * 0.125); // and out with the exhaust at the far end
  s.box('matteBlack', -e + 0.35, -e + 1.25, deep - 0.005, deep + 0.01, pad + 1.1, pad + 1.4); s.box('pearl', -e + 0.42, -e + 1.18, deep, deep + 0.014, pad + 1.2, pad + 1.3); s.box('moss', -e + 0.45, -e + 0.51, deep + 0.02, deep + 0.04, z - 0.3, z - 0.26);
  for (const [u, m, w] of [[0.9, 'rackGray', 0.09], [1.35, 'crock', 0.11]]) { s.beam(m, [u, -0.12, -0.1], [u, -0.12, pad + 0.55], w); s.beam(m, [u, -0.12, pad + 0.5], [u, 0.06, pad + 0.5], w); } // gas and power, out of the ground
  const a = e + clear, b = deep + clear, w = 0.12, line = (...at) => s.box('lotLine', ...at, 0, 0.05); line(-a, a, b - w, b); for (const k of [-1, 1]) line(Math.min(k * a, k * (a - w)), Math.max(k * a, k * (a - w)), 0, b - w);
}
