// Opening cabinets and drawers with a click, in the 3D view and while walking around.
// A run of cabinets is drawn solid until the pointer first reaches it. Then it is drawn again hollow, with what is kept in it and doors that can move.
import * as THREE from 'three';

const smooth = (k) => k * k * (3 - 2 * k), DEEP = 2.2; // how far behind its front a click still belongs to an open cabinet

// Moves the triangles of doors or drawers part way, from 0 (closed) to 1. `way` picks one side of a bed's pillows.
const m4 = new THREE.Matrix4(), back = new THREE.Matrix4(), v = new THREE.Vector3();
export function moveLeaves({ leaves }, t, way) {
  for (const { spans, pin, axis, turn, move: far, tuck, side } of leaves) {
    if (side && side !== way) continue;
    if (far) m4.makeTranslation(far.x * t, far.y * t, far.z * t); else m4.makeRotationAxis(axis, turn * t).setPosition(v.copy(pin).applyMatrix4(m4).negate().add(pin));
    if (tuck) m4.premultiply(back.makeTranslation(tuck.x * t, tuck.y * t, tuck.z * t));
    for (const s of spans) {
      const g = s.mesh.geometry, n = s.to - s.from; if (!g.userData.roomy) { if (!g.boundingSphere) g.computeBoundingSphere(); g.boundingSphere.radius += 3; g.userData.roomy = true; }
      for (const k of ['position', 'normal']) {
        const a = g.attributes[k], size = a.itemSize; s[k] ??= a.array.slice(s.from * size, s.to * size); if (k === 'normal' && far) continue;
        if (!t) a.array.set(s[k], s.from * size); else { a.array.set(s[k], s.from * size); for (let i = s.from; i < s.to; i++) { v.fromBufferAttribute(a, i); if (k === 'normal') v.transformDirection(m4); else v.applyMatrix4(m4); a.setXYZ(i, v.x, v.y, v.z); } }
        a.addUpdateRange(s.from * size, n * size); a.needsUpdate = true;
      }
    }
  }
}

export function createOpener({ house, canvas, camera, redraw, calm }) {
  const ray = new THREE.Raycaster(), w = {}, at = new THREE.Vector3(); let open = new Map(), placed = new WeakSet(); // `open` has what is open or moving, by where it stands
  const key = ({ box }) => box.getCenter(at).toArray().map((n) => Math.round(n * 20)).join();

  // The first solid thing at a point of the screen, or in the middle of it.
  function hit(x, y) {
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(x === undefined ? 0 : ((x - r.left) / r.width) * 2 - 1, y === undefined ? 0 : 1 - ((y - r.top) / r.height) * 2), camera());
    return ray.intersectObjects(Object.values(house.groups).filter((g) => g.visible).flatMap((g) => g.children).filter((m) => m.isMesh && !m.material.transparent), false)[0];
  }
  // The cabinet or drawer there. `any` also takes the doors of appliances.
  w.find = (x, y, any = false) => {
    let h = hit(x, y); if (!h) return null;
    if (house.wake(h.object.name.split(': ')[0])) { w.changed(); redraw(); h = hit(x, y); if (!h) return null; }
    const can = house.uses.filter((u) => u.kind === 'open' && (u.cabinet || any)), n = h.face.a, on = can.find((u) => u.leaves.some((l) => l.spans.some((s) => s.mesh === h.object && n >= s.from && n < s.to))); if (on) return on;
    for (const { on, use } of open.values()) { if (!on) continue; const box = use.box.clone().expandByScalar(0.03), [i, j] = use.out, p = h.point.clone(); p.x -= use.section.right; box.expandByPoint(at.set(box.min.x - Math.max(0, i) * DEEP, box.min.y, box.min.z - Math.max(0, j) * DEEP)); box.expandByPoint(at.set(box.max.x - Math.min(0, i) * DEEP, box.max.y, box.max.z - Math.min(0, j) * DEEP)); if (box.containsPoint(p)) return use; }
    return null;
  };
  w.toggle = (use) => { const k = key(use), o = open.get(k) ?? { use, t: 0, on: false }; o.on = !o.on; open.set(k, o); redraw(); };
  // After the house was drawn again: whatever was open still is, and appliances that are shown open are.
  w.changed = () => {
    const all = house.uses.filter((u) => u.kind === 'open'), now = new Map();
    for (const use of all) { const o = use.cabinet && open.get(key(use)); if (o) now.set(key(use), Object.assign(o, { use })); if (placed.has(use)) continue; placed.add(use); if (o) moveLeaves(use, smooth(o.t)); else if (use.start) moveLeaves(use, 1); }
    open = now;
  };
  w.close = () => { for (const { use, t } of open.values()) if (t) moveLeaves(use, 0); open.clear(); placed = new WeakSet(); redraw(); };
  // Moves everything on by `dt` seconds. Returns true when something looks different.
  w.tick = (dt) => {
    let moved = false;
    for (const [k, o] of open) { const t = Math.max(0, Math.min(1, o.t + (o.on ? dt : -dt) * (calm ? 99 : 2.4))); if (t !== o.t) { moveLeaves(o.use, smooth((o.t = t))); moved = true; } if (!t && !o.on) open.delete(k); }
    return moved;
  };
  return w;
}
