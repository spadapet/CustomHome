import * as THREE from 'three';
import { CEIL, PATIO } from './plan.js';
import { pieces, FACING } from './pieces.js';

const { FRONT, REAR } = FACING, FLOOR = -0.3; // height of the patio
const tableX = (P) => { const { a, b } = P.ext1.find((w) => w.side === 'E' && w.ops.some((q) => q.kind === 'glassDoor')).ops[0]; return (a + b) / 2; }, TABLE_Y = -3.9; // centered on the family room window

export function patioFurniture(B, P, o) {
  B.section('patio furniture', [P.d], () => { const F = pieces(B, 'furn', FLOOR, o.hardware); picnicTable(B, F, tableX(P), TABLE_Y); grill(F.spot(3.1, PATIO.y + 0.1, FRONT)); });
  B.section('patio heater', [P.d], () => heater(pieces(B, 'roofLow', CEIL - 0.04, o.hardware).spot(tableX(P), TABLE_Y, FRONT)));
}

// Cedar table, 6 ft long, with a bench along each side.
function picnicTable(B, F, x, y) {
  const s = F.spot(x, y), L = 3, m = 'cedar', d = 'cedarDark';
  B.slim(() => {
    for (let i = -2; i <= 2; i++) s.beam(m, [-L, i * 0.5, 2.4], [L, i * 0.5, 2.4], 0.48, 0.12);
    for (const e of [-1, 1]) {
      for (const v of [1.73, 2.19]) s.beam(m, [-L, e * v, 1.41], [L, e * v, 1.41], 0.44, 0.12);
      const u = e * 2.1; s.beam(d, [u, -1.15, 2.27], [u, 1.15, 2.27], 0.13, 0.14); s.beam(d, [u, -2.38, 1.24], [u, 2.38, 1.24], 0.13, 0.22);
      for (const k of [-1, 1]) s.beam(d, [u - e * 0.13, k * 0.55, 2.3], [u - e * 0.13, k * 1.75, 0.02], 0.13, 0.3); s.beam(d, [u - e * 0.2, 0, 1.24], [e * 0.6, 0, 2.3], 0.13, 0.2);
      const b = F.spot(x, y + e * 1.96, e > 0 ? REAR : FRONT); for (const k of [-2, 0, 2]) b.sit(k, 0, 1.47, [1.25, 0], 0.05);
    }
  });
}

// Gas grill on a cart, with a shelf on each side.
function grill(s) {
  const w = 1.3, disc = (m, u, v, z, r, t) => s.put(m, new THREE.CylinderGeometry(r, r, t, 20).rotateX(Math.PI / 2), u, v, z);
  for (const u of [-w + 0.15, w - 0.15]) for (const v of [0.45, 1.85]) s.put('matteBlack', new THREE.CylinderGeometry(0.13, 0.13, 0.1, 16).rotateZ(Math.PI / 2), u, v, 0.13);
  s.box('matteBlack', -w, w, 0.3, 2, 0.26, 2.6);
  for (const e of [-1, 1]) {
    s.round('stainless', Math.min(e * 0.015, e * w), Math.max(e * 0.015, e * w), 2, 2.05, 0.32, 2.56, 0.02); s.beam('metal', [e * 0.14, 2.13, 1.5], [e * 0.14, 2.13, 2.35], 0.05); for (const z of [1.55, 2.3]) s.beam('metal', [e * 0.14, 2.04, z], [e * 0.14, 2.13, z], 0.04);
    s.round('stainless', Math.min(e * (w + 0.02), e * 2.35), Math.max(e * (w + 0.02), e * 2.35), 0.35, 2.05, 2.8, 2.92, 0.03); s.beam('matteBlack', [e * w, 1.2, 2.3], [e * 2.1, 1.2, 2.8], 0.08);
  }
  s.round('stainless', -w - 0.02, w + 0.02, 0.28, 2.16, 2.6, 2.98, 0.03);
  for (const u of [-0.9, -0.3, 0.3, 0.9]) { disc('matteBlack', u, 2.19, 2.79, 0.1, 0.1); disc('bar', u, 2.17, 2.79, 0.13, 0.04); }
  // Lid, rounded at the front.
  const p = new THREE.Shape(); p.moveTo(-0.3, 0); p.lineTo(-2.08, 0); p.lineTo(-2.08, 0.18); p.quadraticCurveTo(-2, 0.95, -1.15, 0.98); p.lineTo(-0.7, 0.98); p.quadraticCurveTo(-0.32, 0.94, -0.3, 0.5); p.closePath();
  const lid = (m, u1, u2, grow = 1) => s.put(m, new THREE.ExtrudeGeometry(p, { depth: u2 - u1, bevelEnabled: false, curveSegments: 10 }).rotateY(Math.PI / 2).translate(u1, 0, 0).scale(1, grow, 1), 0, 0, 2.99, false);
  lid('stainless', -w + 0.08, w - 0.08); lid('matteBlack', -w, -w + 0.08, 1.015); lid('matteBlack', w - 0.08, w, 1.015);
  s.beam('metal', [-0.95, 2.27, 3.33], [0.95, 2.27, 3.33], 0.075); for (const e of [-0.85, 0.85]) s.beam('matteBlack', [e, 2.02, 3.33], [e, 2.27, 3.33], 0.06);
  s.put('bar', new THREE.CylinderGeometry(0.15, 0.15, 0.05, 20).rotateX(Math.PI / 2 - 0.45), 0, 1.93, 3.62); s.put('matteBlack', new THREE.CylinderGeometry(0.12, 0.12, 0.05, 20).rotateX(Math.PI / 2 - 0.45), 0, 1.937, 3.624);
}

// Electric infrared heater set into the ceiling, 61 by 8 inches. Heights go down from the ceiling.
function heater(s) {
  const w = 61.25 / 24, d = 8.2 / 24, t = 0.07;
  for (const e of [-1, 1]) { s.box('stainless', -w, w, Math.min(e * d, e * (d - t)), Math.max(e * d, e * (d - t)), -0.07, 0); s.box('stainless', Math.min(e * w, e * (w - t)), Math.max(e * w, e * (w - t)), -d + t, d - t, -0.07, 0); }
  s.box('zone', -w + t, w - t, -d + t, d - t, -0.015, 0); for (const v of [-0.11, 0.11]) s.beam('heat', [-w + 0.2, v, -0.042], [w - 0.2, v, -0.042], 0.07, 0.04);
  for (let i = -5; i <= 5; i++) s.beam('stainless', [i * 0.41, -d + t, -0.066], [i * 0.41, d - t, -0.066], 0.014);
}
