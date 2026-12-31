// What a person can walk on and bump into, worked out from the finished model, so every option and piece of furniture counts.
// The house is cut into small upright cells. Each has a row of bits, one for every 1.5 inches of height, that are set where something is there.
// Every mesh keeps its own list of cells, so changing an option only works out the parts that were drawn again.
import { CX, CY } from './builder.js';
import { FLOOR0, GRADE, STREET } from './plan.js';

const K = 8, X0 = -14, Y0 = -38, Z0 = -10.5, TILES_X = 84, TILES_Y = 116, NX = TILES_X * K, NY = TILES_Y * K, WORDS = 8, TOP = Z0 + (WORDS * 32) / K; // cells and bits per foot, and the space covered
const RADIUS = 0.56, SLIM = 0.3, HEAD = 5.7, LOW = 0.3, KNEE = 0.8;
export const STEP_UP = 0.75;
const GROUND = new Set(['floors', 'basement floors', 'walls 0', 'wells', 'stairs', 'yard', 'patio', 'garden path', 'garage roof', 'basement ceilings', 'ceilings', 'walls 1', 'walls 2']); // sections with surfaces to walk on; their edges can be stepped over
const MOVING = /^(door|garage door|lawn|broom)/, SOFT = /: (glow|flame|grillFlame|grass|lamplight)$/; // never in the way
const CELLAR = [[0.4, 32.5, -5.7, 51.6], [32.5, 46, 0.4, 22], [46, 55.6, 0.4, 9.5]], below = (x, y) => CELLAR.some(([x1, x2, y1, y2]) => x > x1 && x < x2 && y > y1 && y < y2); // under these there is a basement instead of earth

const isGround = (m) => GROUND.has(m.name.split(':')[0]);
const disc = (r) => { const list = []; for (let i = -Math.ceil(r * K); i <= r * K + 1; i++) for (let j = -Math.ceil(r * K); j <= r * K + 1; j++) if (Math.hypot(i, j) <= r * K) list.push([i, j]); return list; };
const BODY = disc(RADIUS), CORE = disc(SLIM); // how close a walker gets to most things, and how far inside the edge of a chair, couch or table he is stopped

let P = new Float64Array(36), Q = new Float64Array(36);
// Keeps the part of the polygon in P with coordinate `k` between `lo` and `hi`. Returns how many corners are left.
function trim(from, n, k, lo, hi, to) {
  const tmp = trim.tmp ??= new Float64Array(36); let m = 0;
  for (let pass = 0; pass < 2; pass++) {
    const src = pass ? tmp : from, dst = pass ? to : tmp, s = pass ? -1 : 1, edge = pass ? -hi : lo; const count = pass ? m : n; m = 0;
    for (let i = 0; i < count; i++) {
      const a = i * 3, b = ((i + 1) % count) * 3, da = s * src[a + k] - edge, db = s * src[b + k] - edge;
      if (da >= 0) { dst[m * 3] = src[a]; dst[m * 3 + 1] = src[a + 1]; dst[m * 3 + 2] = src[a + 2]; m++; }
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); for (let c = 0; c < 3; c++) dst[m * 3 + c] = src[a + c] + (src[b + c] - src[a + c]) * t; m++; }
    }
  }
  return m;
}

export class Solid {
  all = new Uint32Array(NX * NY * WORDS); loose = new Uint32Array(NX * NY * WORDS); slim = new Uint32Array(NX * NY * WORDS); // floors, steps and walls; chairs, couches and tables; and everything else
  sheet = new Uint32Array(NX * NY * WORDS); touched = []; pieces = []; known = new WeakMap(); // the mesh being worked out, and those already done
  build(groups) {
    this.all.fill(0); this.loose.fill(0); this.slim.fill(0); this.tiles = Array.from({ length: TILES_X * TILES_Y }, () => null);
    for (const m of this.meshes(groups)) { const c = this.cells(m); this.put(isGround(m) ? this.all : this.loose, c); if (c.slim) this.put(this.slim, c.slim); }
  }
  // Works out meshes ahead of time, until `enough()`. Returns true when all are done.
  prepare(groups, enough) { for (const m of this.meshes(groups)) if (!this.fresh(m)) { if (enough()) return false; this.cells(m); } return true; }
  *meshes(groups) { for (const [name, g] of Object.entries(groups)) if (g.visible && name !== 'roof') for (const m of g.children) if (!MOVING.test(m.name) && !SOFT.test(m.name)) yield m; }
  fresh(m) { const c = this.known.get(m); return c?.x === m.position.x && c.moved === m.userData.moved; }
  cells(m) { let c = this.known.get(m); if (!this.fresh(m)) {
    const n = m.geometry.attributes.position.count, spans = m.userData.slim ?? [], ground = isGround(m); let at = 0; for (const [from, to] of spans) { this.mesh(m, ground, at, from); at = to; } this.mesh(m, ground, at, n); this.known.set(m, (c = this.take())); c.x = m.position.x; c.moved = m.userData.moved;
    if (spans.length) { for (const [from, to] of spans) this.mesh(m, ground, from, to); c.slim = this.take(); }
  } return c; }
  // Moves what was marked on the sheet into a list, and leaves the sheet empty.
  take() { const at = Uint32Array.from(this.touched), bits = at.map((i) => this.sheet[i]), pieces = this.pieces; for (const i of at) this.sheet[i] = 0; this.touched = []; this.pieces = []; return { at, bits, pieces }; }
  put(grid, { at, bits, pieces }) { for (let i = 0; i < at.length; i++) grid[at[i]] |= bits[i]; for (const [tile, t] of pieces) (this.tiles[tile] ??= []).push(t); }
  mesh(m, ground, from, to) {
    const p = m.geometry.attributes.position.array, dx = CX + m.position.x - X0, dy = CY - Y0;
    for (let i = from * 3; i < to * 3; i += 9) {
      const az = p[i + 1], bz = p[i + 4], cz = p[i + 7]; if (Math.min(az, bz, cz) > TOP - 1.5) continue;
      const ax = p[i] + dx, ay = p[i + 2] + dy, bx = p[i + 3] + dx, by = p[i + 5] + dy, cx = p[i + 6] + dx, cy = p[i + 8] + dy;
      if (ground) this.surface(ax, ay, az, bx, by, bz, cx, cy, cz);
      this.fill(ax * K, ay * K, (az - Z0) * K, bx * K, by * K, (bz - Z0) * K, cx * K, cy * K, (cz - Z0) * K);
    }
  }
  // Files an upward triangle under each square foot it touches.
  surface(...t) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = t, up = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), flat = Math.hypot(up, (by - ay) * (cz - az) - (bz - az) * (cy - ay), (bz - az) * (cx - ax) - (bx - ax) * (cz - az));
    if (-up < flat * 0.7 || flat < 1e-5) return; // plan y runs down the sheet, so upward faces turn the other way
    for (let i = Math.max(0, Math.floor(Math.min(ax, bx, cx))); i <= Math.min(TILES_X - 1, Math.max(ax, bx, cx)); i++) for (let j = Math.max(0, Math.floor(Math.min(ay, by, cy))); j <= Math.min(TILES_Y - 1, Math.max(ay, by, cy)); j++) this.pieces.push([j * TILES_X + i, t]);
  }
  mark(i, j, z1, z2) {
    if (i < 0 || j < 0 || i >= NX || j >= NY) return; const at = (j * NX + i) * WORDS; z1 = Math.max(0, z1 | 0); z2 = Math.min(WORDS * 32 - 1, Math.floor(z2));
    for (let w = z1 >> 5; w <= z2 >> 5; w++) { const lo = w === z1 >> 5 ? z1 & 31 : 0, hi = w === z2 >> 5 ? z2 & 31 : 31; if (!this.sheet[at + w]) this.touched.push(at + w); this.sheet[at + w] |= (0xffffffff << lo) & (0xffffffff >>> (31 - hi)); }
  }
  fill(ax, ay, az, bx, by, bz, cx, cy, cz) {
    const x1 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x2 = Math.min(NX - 1, Math.floor(Math.max(ax, bx, cx))), y1 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y2 = Math.min(NY - 1, Math.floor(Math.max(ay, by, cy)));
    const z1 = Math.min(az, bz, cz), z2 = Math.max(az, bz, cz);
    if (x1 >= x2 && y1 >= y2) { if (x1 === x2 && y1 === y2) this.mark(x1, y1, z1, z2); return; }
    const level = Math.floor(z1) === Math.floor(z2), T = fill.t; T[0] = ax; T[1] = ay; T[2] = az; T[3] = bx; T[4] = by; T[5] = bz; T[6] = cx; T[7] = cy; T[8] = cz;
    for (let i = x1; i <= x2; i++) {
      const n = trim(T, 3, 0, i, i + 1, P); if (!n) continue;
      let lo = 1e9, hi = -1e9; for (let k = 1; k < n * 3; k += 3) { if (P[k] < lo) lo = P[k]; if (P[k] > hi) hi = P[k]; }
      const j1 = Math.max(y1, Math.floor(lo)), j2 = Math.min(y2, Math.floor(hi));
      for (let j = j1; j <= j2; j++) {
        if (level) { this.mark(i, j, z1, z2); continue; }
        const c = j1 === j2 ? n : trim(P, n, 1, j, j + 1, Q), S = j1 === j2 ? P : Q; if (!c) continue;
        let s = 1e9, t = -1e9; for (let k = 2; k < c * 3; k += 3) { if (S[k] < s) s = S[k]; if (S[k] > t) t = S[k]; }
        this.mark(i, j, s, t);
      }
    }
  }
  hit(grid, i, j, z1, z2) {
    const at = (j * NX + i) * WORDS; z1 = Math.max(0, z1); z2 = Math.min(WORDS * 32 - 1, z2);
    for (let w = z1 >> 5; w <= z2 >> 5; w++) { const lo = w === z1 >> 5 ? z1 & 31 : 0, hi = w === z2 >> 5 ? z2 & 31 : 31; if (grid[at + w] & (0xffffffff << lo) & (0xffffffff >>> (31 - hi))) return true; }
    return false;
  }
  // Is there room to stand here, with feet at height z?
  free(x, y, z) {
    const i = Math.floor((x - X0) * K), j = Math.floor((y - Y0) * K), bit = (h) => Math.floor((z + h - Z0) * K);
    for (const [p, q] of BODY) {
      const a = i + p, b = j + q; if (a < 0 || b < 0 || a >= NX || b >= NY) continue;
      if (this.hit(this.all, a, b, bit(KNEE), bit(HEAD)) || this.hit(this.loose, a, b, bit(LOW), bit(HEAD))) return false;
    }
    return !CORE.every(([p, q]) => { const a = i + p, b = j + q; return a >= 0 && b >= 0 && a < NX && b < NY && this.hit(this.slim, a, b, bit(LOW), bit(HEAD)); });
  }
  // Height of the highest surface here that is no more than a step above z.
  floor(x, y, z) {
    const u = x - X0, v = y - Y0, list = this.tiles[Math.floor(v) * TILES_X + Math.floor(u)]; const low = below(x, y) && (y > 0.4 || z < GRADE - 0.5) ? FLOOR0 : y > STREET.curb[1] && y < STREET.far[0] ? STREET.road : GRADE; let best = low; if (u < 0 || v < 0 || u >= TILES_X || !list) return best;
    for (const [ax, ay, az, bx, by, bz, cx, cy, cz] of list) {
      const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy), s = ((by - cy) * (u - cx) + (cx - bx) * (v - cy)) / d, t = ((cy - ay) * (u - cx) + (ax - cx) * (v - cy)) / d;
      if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) continue; const h = s * az + t * bz + (1 - s - t) * cz; if (h <= z + STEP_UP && h > best) best = h;
    }
    return best;
  }
  // How far something `r` feet wide each way can go from a point in a direction, up to `far`.
  reach([x, y, z], [dx, dy, dz], far, r = 0) {
    for (let d = 0; d < far; d += 0.1) for (const [a, b, c] of r ? [[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]] : [[0, 0, 0]]) {
      const i = Math.floor((x + dx * d + a - X0) * K), j = Math.floor((y + dy * d + b - Y0) * K), k = Math.floor((z + dz * d + c - Z0) * K); if (z + dz * d + c < (below(x + dx * d + a, y + dy * d + b) ? FLOOR0 : GRADE) + 0.1) return d;
      if (i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= WORDS * 32) continue; if (this.hit(this.all, i, j, k, k) || this.hit(this.loose, i, j, k, k) || this.hit(this.slim, i, j, k, k)) return d;
    }
    return far;
  }
}
const fill = { t: new Float64Array(9) };
