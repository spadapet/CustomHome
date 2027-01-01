// Takes the pictures of the default design again, from the built page as it opens, without the house number: the seven views in architect-comments.html and the Home page's.
// The seven have the garage's side door centered between its windows, as comment 10 there asks.
//   node site-views.cjs [1 to 7 | home] ...    all of them without any
const fs = require('node:fs'), path = require('node:path'), { evaluate } = require('./page.cjs');
const root = path.resolve(__dirname, '../../../..'), file = path.join(root, 'architect-comments.html'), only = process.argv.slice(2), wanted = (name) => !only.length || only.includes(String(name));
// From a point to a point in plan feet, or a flat view `ft` wide with its middle `u` to the right and `z` up.
const VIEWS = [
  { w: 2000, h: 1264, from: [73, 104, 35], at: [32, 37, 6.5] }, { w: 2000, h: 1400, from: [-29, -56, 34], at: [25, 14, 5] },
  { view: 'front', w: 2000, h: 1089, ft: 93.6, u: 3.9, z: 14.9 }, { view: 'rear', w: 2000, h: 1227, ft: 93.6, u: 3.9, z: 18.1 },
  { view: 'left', w: 2000, h: 1094, ft: 105.6, u: 3.9, z: 14.8 }, { view: 'right', w: 2000, h: 1156, ft: 105.6, u: 3.9, z: 16.5 },
  { view: 'top', w: 1150, h: 1597, ft: 116.8 },
];
// The angle of the picture the owner took himself.
const HOME = { w: 2119, h: 1203, from: [84.23, 141.64, 35.31], at: [48.31, 71.79, 20.13], fov: 24.8, type: 'image/png' };
const take = (v) => evaluate(`const v = ${JSON.stringify(v)}; H.state.options.numberPlace = 'none'; H.state.options.sideDoor = ${v !== HOME}; H.rebuild(); H.setView(v.view ?? '3d', true); if (!v.view) H.setLevel('all'); H.rebuild();
  const c = H.camera.clone(); c.clearViewOffset?.();
  if (v.view) {
    const wide = v.ft / 2, high = wide * v.h / v.w, d = { front: [0, 1], rear: [0, -1], left: [-1, 0], right: [1, 0] }[v.view]; Object.assign(c, { left: -wide, right: wide, top: high, bottom: -high, zoom: 1 });
    if (d) { const x = d[1] * v.u, y = -d[0] * v.u; c.position.set(d[0] * 200 + x, v.z, d[1] * 200 + y); c.up.set(0, 1, 0); c.lookAt(x, v.z, y); } else { c.position.x = 0; c.position.z = 10.3; }
  } else { Object.assign(c, { aspect: v.w / v.h, fov: v.fov ?? 45, near: 1, far: 2000 }); c.position.set(v.from[0] - 28, v.from[2], v.from[1] - 26); c.lookAt(v.at[0] - 28, v.at[2], v.at[1] - 26); }
  c.updateProjectionMatrix(); c.updateMatrixWorld(); H.renderer.setPixelRatio(1); H.renderer.setSize(v.w * 2, v.h * 2, false); H.renderer.render(H.scene, c);
  const a = Object.assign(document.createElement('canvas'), { width: v.w, height: v.h }), g = a.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(H.renderer.domElement, 0, 0, v.w, v.h);
  done(a.toDataURL(v.type ?? 'image/jpeg', 0.88));`, { gpu: true, budget: 20000 });
const html = fs.readFileSync(file, 'utf8'), IMAGE = /data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g, found = html.match(IMAGE)?.length;
if (found !== VIEWS.length) throw new Error(`${found} pictures in the page instead of ${VIEWS.length}`);
let i = 0;
fs.writeFileSync(file, html.replace(IMAGE, (old) => { const n = ++i; if (!wanted(n)) return old; const picture = take(VIEWS[n - 1]); if (!picture?.startsWith('data:image/jpeg')) throw new Error(`View ${n} failed`); return picture; }));
if (wanted('home')) fs.writeFileSync(path.join(root, 'assets/images/home/front-elevation.png'), Buffer.from(take(HOME).split(',')[1], 'base64'));
console.log('Updated', only.length ? only.join(', ') : 'all views');
