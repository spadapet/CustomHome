'use strict';
// Contact sheet of model views, two per row.
//   node pictures.cjs OUT.png SHOTS.json [--html PAGE] [--gpu]
// SHOTS is an array, or - to read it from standard input. Every field except `at` and `from` is optional,
// and options, colors and dormer choices carry over to the shots after them:
//   { "at": [x,y,z], "from": [x,y,z], "fov": 45, "near": 0.2, "level": "all" | "0" | "1" | "2",
//     "opt": { "deck": true }, "set": { "dormerAngle": 60 }, "look": "tudor", "dormer": { "walls": "ledge" },
//     "colors": { "walls": "Sage" }, "paint": { "brick": 3, "walls": "Sea Salt" }, "design": "Red barn", "name": "caption" }
// A shot taken while walking has `walk` instead of `at` and `from`:
//   { "walk": [x,y,z,heading,pitch], "third": true, "keys": ["KeyW"], "ticks": 40 }, plus `at` and `from` to see the person from elsewhere, or `beside` ([x,y,z] from the person's feet)
// Heading 0 faces the rear and turns right, in radians. `keys` are held for that many thirtieths of a second first.
// "use": true presses the use button before that, for whatever is in front. "opened": [x1,x2,y1,y2] opens every cabinet, drawer and appliance in that part of the plan, or only those with fronts between heights "high": [z1,z2].
// "clicked": [[from, at], ...] opens the cabinets that a click would, looking from one point at another, outside of a walk.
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
      if (t.design) { const d = H.designs.all.find((e) => e.name === t.design); if (!d) throw new Error('No design ' + t.design); H.designs.pick(d); }
      if (t.look) H.dormers.look(t.look);
      Object.assign(s.options, t.opt); Object.assign(s.options.dormer, t.dormer); Object.assign(s, t.set);
      for (const [part, name] of Object.entries(t.colors ?? {})) H.dormers.color(part, name);
      for (const [part, c] of Object.entries(t.paint ?? {})) { const i = typeof c === 'number' ? c : H.COLORS[part].findIndex((e) => e.name === c); if (!H.COLORS[part][i]) throw new Error('No ' + part + ' color ' + c); H.paint(part, i); }
      if (t.dormer || t.colors) H.dormers.apply();
      if (t.opt) H.layTile(); H.rebuild(); if (t.walk) { H.setView('walk'); H.walk.view(!!t.third); H.walk.go(...t.walk); if (t.third) await H.walk.person.ready(); if (t.use) { for (let i = 0; i < 3; i++) H.walk.tick(1 / 30, s.options.doors); H.walk.use.go(); for (let i = 0; i < 45; i++) H.walk.tick(1 / 30, s.options.doors); } if (t.opened) { const [a, b, c, d] = t.opened, [low, top] = t.high ?? [-99, 99]; H.walk.tick(1 / 30, s.options.doors); for (const it of H.walk.use.items) if (it.kind === 'open') { const [x, y] = it.at; it.on = x > a && x < b && y > c && y < d && it.z[0] > low && it.z[1] < top; } } for (const k of t.keys ?? []) H.walk.keys.add(k); for (let i = 0; i < (t.ticks ?? 40); i++) H.walk.tick(1 / 30, s.options.doors); H.walk.keys.clear(); if (t.beside) { const p = H.walk.at, [a, b, c] = t.beside; t.at = [p.x, p.y, p.z + 2.8]; t.from = [p.x + a, p.y + b, p.z + c]; } } else { H.setLevel(t.level ?? 'all'); H.opener.close(); for (const [f, p] of t.clicked ?? []) { const e = H.camera, r = H.renderer.domElement.getBoundingClientRect(); e.position.set(...world(f)); e.lookAt(...world(p)); e.updateMatrixWorld(); const door = H.opener.find(r.left + r.width / 2, r.top + r.height / 2); if (door) H.opener.toggle(door); } for (let i = 0; i < 60; i++) H.opener.tick(1 / 30); }
      const c = H.camera.clone(); c.clearViewOffset(); c.aspect = ${W / H}; if (!t.walk || t.from) { c.fov = t.fov ?? 45; c.near = t.near ?? 0.2; c.far = 2000; c.position.set(...world(t.from)); c.lookAt(...world(t.at)); }
      c.updateProjectionMatrix(); c.updateMatrixWorld();
      H.renderer.setSize(${W}, ${H}, false); H.renderer.render(H.scene, c);
      const copy = Object.assign(document.createElement('canvas'), { width: ${W}, height: ${H} }); copy.getContext('2d').drawImage(H.renderer.domElement, 0, 0, ${W}, ${H}); box.append(tile(copy)); // copied at once, because waiting for an image to decode can use up the time
    } catch (e) { box.textContent = e.stack; box.style.color = '#f66'; }
    if (t.name) { const n = document.createElement('div'); n.textContent = t.name; n.style.cssText = 'position:absolute;left:0;bottom:0;background:#000a;padding:4px 8px'; box.append(n); }
  }
  if (document.body.dataset.error) { sheet.textContent = document.body.dataset.error; sheet.style.color = '#f66'; }
`;
const rows = Math.ceil(shots.length / 2);
open(script, { html: options.html, gpu: options.gpu, png, size: [1600, Math.round(rows * (798 * H) / W + (rows - 1) * 4)], budget: 15000 + shots.length * 3000 + (shots.some((t) => t.third) ? 60000 : 0) });
console.log(png);
