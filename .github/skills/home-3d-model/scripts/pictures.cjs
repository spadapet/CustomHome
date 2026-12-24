'use strict';
// Contact sheet of model views, two per row.
//   node pictures.cjs OUT.png SHOTS.json [--html PAGE] [--gpu]
// SHOTS is an array, or - to read it from standard input. Every field except `at` and `from` is optional,
// and options, colors and dormer choices carry over to the shots after them:
//   { "at": [x,y,z], "from": [x,y,z], "fov": 45, "near": 0.2, "level": "all" | "1" | "2",
//     "opt": { "deck": true }, "set": { "roofAngle": 60 }, "look": "tudor", "dormer": { "walls": "ledge" },
//     "colors": { "walls": "Sage" }, "paint": { "brick": 3, "walls": "Sea Salt" }, "name": "caption" }
// Points are plan feet: x left to right, y rear to front, z up. Add 10.27 to z for second-floor rooms.
const fs = require('node:fs');
const { open, parse } = require('./page.cjs');

const W = 1000, H = 667;
const { args: [png, file], options } = parse(process.argv.slice(2));
if (!png || !file) { console.error('Usage: node pictures.cjs OUT.png SHOTS.json|- [--html PAGE] [--gpu]'); process.exit(2); }
const shots = JSON.parse(fs.readFileSync(file === '-' ? 0 : file, 'utf8'));

const script = `
  const shots = ${JSON.stringify(shots).replace(/</g, '\\u003c')}, s = H.state;
  const sheet = document.createElement('div');
  sheet.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#222;display:grid;grid-template-columns:1fr 1fr;gap:4px;align-content:start';
  document.body.append(sheet);
  const tile = (el) => { el.style.cssText += ';width:100%;display:block'; return el; };
  const world = ([x, y, z]) => [x - 28, z, y - 26];
  H.renderer.setPixelRatio(1);
  for (const t of shots) {
    const box = document.createElement('div'); sheet.append(box);
    box.style.cssText = 'position:relative;aspect-ratio:${W}/${H};font:16px sans-serif;color:#fff';
    try {
      if (t.look) H.dormers.look(t.look);
      Object.assign(s.options, t.opt); Object.assign(s.options.dormer, t.dormer); Object.assign(s, t.set);
      for (const [part, name] of Object.entries(t.colors ?? {})) H.dormers.color(part, name);
      for (const [part, c] of Object.entries(t.paint ?? {})) { const i = typeof c === 'number' ? c : H.COLORS[part].findIndex((e) => e.name === c); if (!H.COLORS[part][i]) throw new Error('No ' + part + ' color ' + c); H.paint(part, i); }
      if (t.dormer || t.colors) H.dormers.apply();
      H.rebuild(); H.setLevel(t.level ?? 'all');
      const c = H.camera.clone(); c.clearViewOffset(); c.aspect = ${W / H}; c.fov = t.fov ?? 45; c.near = t.near ?? 0.2; c.far = 2000;
      c.position.set(...world(t.from)); c.lookAt(...world(t.at)); c.updateProjectionMatrix(); c.updateMatrixWorld();
      H.renderer.setSize(${W}, ${H}, false); H.renderer.render(H.scene, c);
      const img = new Image(); img.src = H.renderer.domElement.toDataURL('image/jpeg', 0.92); box.append(tile(img)); await img.decode();
    } catch (e) { box.textContent = e.stack; box.style.color = '#f66'; }
    if (t.name) { const n = document.createElement('div'); n.textContent = t.name; n.style.cssText = 'position:absolute;left:0;bottom:0;background:#000a;padding:4px 8px'; box.append(n); }
  }
  if (document.body.dataset.error) { sheet.textContent = document.body.dataset.error; sheet.style.color = '#f66'; }
`;
const rows = Math.ceil(shots.length / 2);
open(script, { html: options.html, gpu: options.gpu, png, size: [1600, Math.round(rows * (798 * H) / W + (rows - 1) * 4)], budget: 15000 + shots.length * 3000 });
console.log(png);
