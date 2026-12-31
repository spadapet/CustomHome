// The picture on a television while someone sits or lies in front of it.
import * as THREE from 'three';
import { toWorld } from './builder.js';

const FAR = 20, OUT = 1.7, INK = '#2b1d1a'; // how far away someone can sit, and where the chair's own back and arms end, in feet
const place = ({ at: [x, y], section }) => [x + (section.right ?? 0), y];

// A cat waving from a sunny hill, with a bird on its head.
function cartoon() {
  const c = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 }), p = c.getContext('2d'); p.lineJoin = p.lineCap = 'round';
  const paint = (fill, line, width) => (path) => { if (fill) { p.fillStyle = fill; p.fill(path); } if (width) { p.strokeStyle = line; p.lineWidth = width; p.stroke(path); } };
  const draw = (d, fill, width = 9, line = INK) => paint(fill, line, width)(new Path2D(d));
  const oval = (x, y, a, b, fill, width = 9, turn = 0, line = INK) => { const o = new Path2D(); o.ellipse(x, y, a, b, turn, 0, 7); paint(fill, line, width)(o); };
  const sky = p.createLinearGradient(0, 0, 0, 560); sky?.addColorStop(0, '#3fb2ee'); sky?.addColorStop(1, '#d9f5fb'); p.fillStyle = sky; p.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, [x, y] = [Math.cos(a), Math.sin(a)]; draw(`M${1090 + x * 100} ${135 + y * 100}L${1090 + x * 132} ${135 + y * 132}`, null, 13, '#ffc928'); }
  oval(1090, 135, 78, 78, '#ffdc3d', 7, 0, '#f0a51c'); for (const x of [1066, 1114]) oval(x, 122, 7, 11, INK, 0); draw('M1058 150Q1090 184 1122 150', null, 7);
  for (const [x, y, k] of [[190, 120, 1], [800, 95, 0.75]]) for (const [u, v, r] of [[-70, 12, 38], [-22, -12, 52], [38, -4, 46], [82, 16, 32]]) oval(x + u * k, y + v * k, r * 1.25 * k, r * k, '#ffffff', 0);
  draw('M0 470Q190 330 420 440T860 400T1280 430V720H0Z', '#8fd46a', 7, '#4f9a45');
  draw('M150 405V290H330V405Z', '#fff1cf', 8); draw('M122 298L240 200L358 298Z', '#e2483d', 8); draw('M284 226V180H312V250', '#c98d5b', 8); draw('M215 405V335Q240 312 265 335V405Z', '#8a5230', 7); for (const x of [170, 280]) draw(`M${x} 318h30v32h-30Z`, '#8fdcf5', 6); // the house
  draw('M985 460V350', null, 26, '#8a5230'); oval(985, 285, 92, 88, '#3fa650', 8, 0, '#226b35'); for (const [x, y] of [[945, 270], [1012, 240], [1025, 312], [968, 330]]) oval(x, y, 13, 13, '#e2483d', 5); // the apple tree
  draw('M0 590Q330 470 660 540T1280 530V720H0Z', '#57b94b', 8, '#2f7f36');
  for (const [x, y, fill] of [[110, 640, '#ffffff'], [255, 600, '#ff8fb8'], [330, 675, '#ffffff'], [960, 620, '#ff8fb8'], [1085, 665, '#ffffff'], [1185, 600, '#ffdc3d']]) { for (let i = 0; i < 5; i++) oval(x + 17 * Math.cos(i * 1.257), y + 17 * Math.sin(i * 1.257), 12, 12, fill, 4); oval(x, y, 10, 10, '#f5a623', 4); }
  // The cat.
  const fur = '#f7932e', dark = '#d56a14', cream = '#ffe9c7';
  draw('M735 610C860 640 900 540 850 480C825 450 790 475 812 505C840 550 790 565 730 545Z', fur); draw('M846 478C872 505 878 535 872 560', null, 12, dark);
  draw('M540 640C500 530 545 440 640 440S780 530 740 640Q640 690 540 640Z', fur); oval(640, 575, 62, 78, cream, 0);
  draw('M750 520C800 500 830 450 838 400C842 368 890 372 888 408C884 480 830 560 765 580Z', fur); for (const x of [852, 868]) draw(`M${x} 384v16`, null, 5); // waving
  draw('M548 500C500 530 490 590 515 625C530 645 560 632 556 606C550 580 560 560 575 550Z', fur); for (const x of [585, 695]) oval(x, 655, 52, 27, cream);
  draw('M478 275L462 130L575 192Z', fur); draw('M802 275L818 130L705 192Z', fur); draw('M492 235L484 164L540 196Z', '#ffb3c1', 0); draw('M788 235L796 164L740 196Z', '#ffb3c1', 0);
  oval(640, 315, 188, 150, fur); oval(640, 380, 104, 66, cream, 0); for (const d of ['M598 178L606 226', 'M640 172V230', 'M682 178L674 226', 'M462 320L508 326', 'M470 366L512 358', 'M818 320L772 326', 'M810 366L768 358']) draw(d, null, 15, dark);
  for (const [x, k] of [[570, 1], [710, -1]]) { oval(x, 292, 48, 60, '#ffffff', 8); oval(x + 9 * k, 300, 25, 36, '#2f8f4e', 0); oval(x + 9 * k, 302, 16, 27, INK, 0); oval(x + 9 * k + 8, 286, 9, 11, '#ffffff', 0); }
  draw('M592 386Q640 402 688 386Q684 450 640 452T592 386Z', '#8c2430', 8); draw('M612 430Q640 408 668 430Q656 446 640 446T612 430Z', '#ff7f92', 0); draw('M618 346H662L640 370Z', '#ff7f92', 7); draw('M640 370V390', null, 7);
  for (const d of ['M530 372L420 352', 'M530 392L418 402', 'M750 372L860 352', 'M750 392L850 402']) draw(d, null, 5);
  draw('M548 452Q640 500 732 452L738 480Q640 530 542 480Z', '#2f6fd0', 8); oval(640, 512, 21, 21, '#ffdc3d', 7); // collar and bell
  // The bird.
  draw('M592 110L540 86L548 128Z', '#1f7fc4', 7); oval(640, 112, 54, 46, '#3fa9f5', 8); oval(652, 128, 32, 26, '#e6f7ff', 0); draw('M604 104Q632 96 640 124Q612 140 604 104Z', '#1f7fc4', 6); oval(664, 95, 12, 15, '#ffffff', 5); oval(668, 97, 5, 8, INK, 0); draw('M690 98L728 110L690 122Z', '#ffb02e', 6); for (const x of [628, 652]) draw(`M${x} 156V170`, null, 7, '#e88a12'); draw('M636 66Q630 44 646 36M644 66Q650 48 664 48', null, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// The television in front of a seat or bed from `B.use`: in the same room, not behind its back, and not seen from the side.
export function watched(house, solid, use) {
  let best = null, near = FAR; const z = use.z + 2.3, at = place(use);
  for (const tv of house.uses) {
    if (tv.kind !== 'tv' || Math.abs(tv.floor - use.floor) > 1 || !house.groups[tv.group].visible) continue;
    const to = place(tv).map((v, i) => v - at[i]), l = Math.hypot(...to), dot = ([x, y]) => (x * to[0] + y * to[1]) / l; if (l >= near || dot(use.face) < -0.2 || dot(tv.face) > -0.25) continue;
    const dir = [...to, tv.z - z], far = Math.hypot(...dir), k = OUT / far, left = far - OUT; if (solid.reach([...at, z].map((v, i) => v + dir[i] * k), dir.map((v) => v / far), left) > left - 0.5) { near = l; best = tv; }
  }
  return best;
}

export function createScreen({ scene, house, solid }) {
  let mesh = null, last = null; const u = { get on() { return !!mesh?.visible; } };
  // `seat` is the seat or bed someone is in, or null. Returns true when the picture came on or went off.
  u.tick = (seat) => {
    if (seat === last) return false; last = seat; const was = u.on, tv = seat && watched(house, solid, seat); if (!tv) { u.stop(); last = seat; return was; }
    if (!mesh) { mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cartoon(), fog: false, toneMapped: false })); scene.add(mesh); }
    mesh.position.copy(toWorld(...place(tv), tv.z)); mesh.rotation.y = Math.atan2(...tv.face); mesh.scale.set(tv.w, tv.h, 1); return (mesh.visible = true);
  };
  u.stop = () => { if (mesh) mesh.visible = false; last = null; };
  return u;
}