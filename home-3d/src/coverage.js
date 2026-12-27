import { CX, CY } from './builder.js';
import { LOT } from './plan.js';

// How much of the lot is covered, seen from straight above, measured from the drawn house so it follows every option.
// Birmingham's zoning ordinance, sections 2.06, 2.08, 4.30 and 4.31: buildings 30% of the lot, not counting open porches, bays, and eaves up to 2 ft;
// open space at least 40%, so roofs and paving 60%; and at least 65% of the front yard planted.
const LIMITS = { buildings: 0.3, hard: 0.6, front: 0.35 }, EAVE = 2, FRONT = 52, GARAGE = 47, STEP = 0.1;
export const PAVING = /^(yard|patio|garden path|garden|air conditioners): (drive|walk|paver|ashlar|stone|concrete\w*)$/;
const INDOORS = /^(stairs: |(floors|walls [12]): (brick|wood|tile|plaster|concrete\w*)$)/;

// Area that `meshes` cover between the plan lines x1, x2, y1 and y2. Each thin strip across the lot adds up the stretches under any triangle.
function covered(meshes, { x1 = LOT.left, x2 = LOT.right, y1 = LOT.back, y2 = LOT.front } = {}) {
  const strips = Array.from({ length: Math.round((y2 - y1) / STEP) }, () => []);
  for (const m of meshes) {
    const p = m.geometry.attributes.position.array, X = (i) => p[i] + CX + m.position.x, Y = (i) => p[i + 2] + CY;
    for (let i = 0; i < p.length; i += 9) {
      if ((Y(i + 3) - Y(i)) * (X(i + 6) - X(i)) - (X(i + 3) - X(i)) * (Y(i + 6) - Y(i)) < 1e-4) continue; // only faces that look up
      const low = Math.min(Y(i), Y(i + 3), Y(i + 6)), high = Math.max(Y(i), Y(i + 3), Y(i + 6));
      for (let n = Math.max(0, Math.ceil((low - y1) / STEP - 0.5)); n < strips.length; n++) {
        const y = y1 + (n + 0.5) * STEP; if (y >= high) break;
        let a = Infinity, b = -Infinity;
        for (let j = 0; j < 9; j += 3) { const u = i + j, v = i + ((j + 3) % 9), s = Y(u), t = Y(v); if (s <= y !== t <= y) { const x = X(u) + ((X(v) - X(u)) * (y - s)) / (t - s); a = Math.min(a, x); b = Math.max(b, x); } }
        a = Math.max(a, x1); b = Math.min(b, x2); if (b > a) strips[n].push([a, b]);
      }
    }
  }
  let sum = 0;
  for (const s of strips) { let end = -Infinity; for (const [a, b] of s.sort((p, q) => p[0] - q[0])) if (b > end) { sum += b - Math.max(a, end); end = b; } }
  return sum * STEP;
}

export function coverage(house) {
  const lot = (LOT.right - LOT.left) * (LOT.front - LOT.back), { roof, roofLow, base, site, f1 } = house.groups, named = (test, ...groups) => groups.flatMap((g) => g.children).filter((m) => test.test(m.name));
  const over = named(/: (shingle|shingleLow|membrane)$|^garage roof/, roof, roofLow), hard = [...over, ...named(PAVING, base, site)];
  // The garage roof reaches 5 ft past the doors unless `shortEave` is on, so what is more than an eave counts as building.
  const awning = covered(over.filter((m) => m.name.startsWith('garage roof')), { x1: 33, x2: 56, y1: GARAGE + EAVE, y2: FRONT });
  const line = (area, whole, limit) => ({ area, share: area / whole, limit, over: limit !== undefined && area / whole > limit });
  return {
    roof: line(covered(over), lot),
    buildings: line(covered(named(INDOORS, f1)) + awning, lot, LIMITS.buildings),
    hard: line(covered(hard), lot, LIMITS.hard),
    front: line(covered(hard, { y1: FRONT }), (LOT.right - LOT.left) * (LOT.front - FRONT), LIMITS.front),
  };
}
