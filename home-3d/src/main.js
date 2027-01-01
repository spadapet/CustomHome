import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { HARDWARE } from './hardware.js';
import { DOOR_HANDLES, DOOR_HANDLE_VIEW } from './doorhandles.js';
import { GARAGE_DOORS, GARAGE_VIEW } from './garage.js';
import { FRONT_DOORS, FRONT_DOOR_VIEW } from './frontdoors.js';
import { COLUMNS, COLUMN_COLORS, COLUMN_SIZES, COLUMN_VIEW } from './columns.js';
import { WINDOW_TRIMS, WINDOW_TRIM_VIEW, allBrick, trimColor } from './windowtrim.js';
import { LIGHT_STYLES, LIGHT_VIEW } from './lights.js';
import { FIREPLACES, FIREPLACE_VIEW } from './fireplaces.js';
import { SEATING, SEATING_VIEW } from './seating.js';
import { RIGHT_ROOFS, RIGHT_ROOF_VIEW } from './roofs.js';
import { PORCH_CHAIRS, PORCH_CHAIR_VIEW } from './porchchairs.js';
import { FLOOR_TILES, TILE_ROOMS, TILE_VIEWS, tileFor } from './floortile.js';
import { CHANDELIERS, CHANDELIER_VIEW } from './chandeliers.js';
import { NUMBER_PLACES, numberView } from './housenumber.js';
import { OPTIONS, OFFICE_DOORS, officeDoorView, POWDER_WINDOWS, POWDER_VIEW, FLOOR0, CEIL0, FLOOR2, PLATE2, GRADE, CEIL, LOT, STREET, feet } from './plan.js';
import { toWorld } from './builder.js';
import { createHouse, defaults, ROOFINGS, HOUSE_WALLS } from './house.js';
import { coverage } from './coverage.js';
import { bricks, stones } from './bricks.js';
import { flooring } from './flooring.js';
import { dimensions, lotSizes } from './dimensions.js';
import { createMaterials } from './materials.js';
import { COLORS, DORMER_COLORS } from './colors.js';
import { STYLES, DRESSING, LOOKS, WINDOW_GROUPS } from './dormers.js';
import { createWalk } from './walk.js';
import { createCard } from './card.js';
import { createOpener } from './opener.js';
import { createArrange, format, parse } from './arrange.js';
import { indoors, unseen } from './sight.js';
import { createLighting, countLamps, LIT_ROOMS, LIT_KINDS } from './lighting.js';
import { createRings } from './rings.js';
import { createSettings, stored, store } from './settings.js';
import { DESIGNS, OPENING } from './designs.js';

const $ = (s) => document.querySelector(s);
const state = { options: defaults(), colors: {}, dormerColors: { walls: {}, gable: {}, left: {}, middle: {} }, level: 'all', view: '3d', dormerAngle: 53, rightDormer: false, rightAngle: 53, maxHeight: 38, floorWidth: 7.5, labels: false, furniture: true, grid: false, layout: '', lightTest: false, lightRings: false, lit: Object.fromEntries([...LIT_ROOMS.map(([id]) => id), ...Object.keys(LIT_KINDS)].map((id) => [id, true])) };

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
$('#view').append(renderer.domElement);

const scene = new THREE.Scene();
const SKY = new THREE.Color('#cfe0ec'), PAPER = new THREE.Color('#f5f4f0');
scene.fog = new THREE.Fog(SKY, 190, 420);

const sunDir = new THREE.Vector3(0.48, 0.72, 0.62).normalize();
{
  const sky = new Sky(); sky.scale.setScalar(1000);
  Object.assign(sky.material.uniforms.turbidity, { value: 3 }); Object.assign(sky.material.uniforms.rayleigh, { value: 1.2 });
  sky.material.uniforms.mieCoefficient.value = 0.004; sky.material.uniforms.sunPosition.value.copy(sunDir);
  const s = new THREE.Scene(); s.add(sky);
  const under = new THREE.Mesh(new THREE.CircleGeometry(400, 32).rotateX(-Math.PI / 2).translate(0, -6, 0), new THREE.MeshBasicMaterial({ color: 0x6d7a58 })); s.add(under);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.userData.env = pm.fromScene(s, 0.02, 0.1, 2000).texture; pm.dispose();
}
const sun = new THREE.DirectionalLight(0xffeed6, 2.3);
sun.position.copy(sunDir).multiplyScalar(120);
const sky = new THREE.HemisphereLight(0xf6f4ef, 0xc4bba8, 2.0);
scene.add(sun, sky);

const persp = new THREE.PerspectiveCamera(38, 1, 0.5, 900), ortho = new THREE.OrthographicCamera(-50, 50, 50, -50, 0.5, 900);
let camera = persp;
const controls = new OrbitControls(persp, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.09; controls.maxDistance = 220; controls.minDistance = 6;

const materials = createMaterials(renderer.capabilities.getMaxAnisotropy(), scene.userData.env), lighting = createLighting(materials); materials.lit = lighting.add; const rings = createRings(scene); scene.onBeforeRender = (r, s, c) => { lighting.expose(c); lighting.draw(r); rings.draw(c); };

// The picture is drawn only when something in it changes. Sliders can move many times per frame, so the house waits for the next one.
let drawn = false, waiting = false, afterRebuild = null;
const redraw = () => { drawn = false; };
const rebuildSoon = (then = null) => { waiting = true; afterRebuild = then; };

const PAINTS = { brick: 'Brick', entry: 'Front door color', garage: 'Garage door color', frame: 'Windows', frameIn: 'Windows inside', windowTrim: 'Outside window trim color', shingle: 'Roof shingles', roofTrim: 'Roof trim and gutters', walk: 'Porches, steps and walkways', columns: 'Porch column color', walls: 'Inside walls', cabinets: 'Kitchen cabinets', builtins: 'Closets, pantry, mud room', floor: 'Hardwood floor' };
const BOARD_WIDTHS = [[2.25, '2¼'], [3.25, '3¼'], [4, '4'], [5, '5'], [6, '6'], [6.5, '6½'], [7, '7'], [7.5, '7½'], [8, '8'], [9, '9'], [10, '10'], [12, '12']];
const average = (tones) => `#${tones.reduce((s, h) => s.add(new THREE.Color(h)), new THREE.Color(0)).multiplyScalar(1 / tones.length).getHexString()}`;
const swatch = (c) => c.hex ?? average(c.tones);
const colorOptions = (all, value = (c) => all.indexOf(c)) => {
  const option = (c) => `<option value="${value(c)}">${c.hex || c.tones ? `<i style="background:${swatch(c)}"></i>` : ''}${c.name}</option>`;
  return Object.entries(Object.groupBy(all, (c) => c.group ?? '')).map(([group, list]) => { const html = list.map(option).join(''); return group ? `<optgroup label="${group}">${html}</optgroup>` : html; }).join('');
};
const tint = (name, c) => $('#panel').style.setProperty(`--${name}`, swatch(c)); // colors in the section headings
const roofed = (c, s = state) => (c.roof && s.colors.roofTrim ? { ...c, hex: COLORS.roofTrim[s.colors.roofTrim].hex } : c); // what follows the roof trim
function paint(part, i) {
  redraw(); state.colors[part] = i; let c = COLORS[part][i]; const house = COLORS.brick[state.colors.brick], bricks = allBrick(state.options.windowTrim), trim = part === 'windowTrim';
  if (c.suits) { const name = trim ? trimColor(state.options.windowTrim) : COLUMN_COLORS[state.options.columnStyle]; c = trim && bricks ? house : COLORS[part].find((e) => e.name === name) ?? COLORS[part].find((e) => e.roof); }
  if (part === 'frameIn') { const on = state.options.twoTone; $('#frameIn-row').hidden = $('#now-frameIn').hidden = !on; if (!on) c = COLORS.frame[state.colors.frame]; }
  c = roofed(c); materials.paint(part, part === 'floor' ? { ...c, width: state.floorWidth } : trim ? { ...c, house, bricks } : part === 'brick' && !state.options.siding.startsWith('brick') ? { ...c, siding: state.options.siding.replace('Stone', ''), hex: swatch(c) } : part === 'shingle' ? { ...c, metal: state.options.roofing } : c);
  if (part === 'brick') $('#brick-row span').textContent = state.options.siding.startsWith('brick') ? 'Brick' : 'Siding'; if (part === 'shingle') $('#shingle-row span').textContent = state.options.roofing === 'shingles' ? 'Roof shingles' : 'Roof color';
  $(`#${part}`).value = i; $(`#${part}-swatch`).style.background = swatch(c); tint(part, c);
  if (part === 'brick') { paintDormers(); paint('windowTrim', state.colors.windowTrim ?? 0); }
  if (part === 'frame') { $('#frame-row span').textContent = state.options.twoTone ? 'Windows outside' : PAINTS.frame; paint('frameIn', state.colors.frameIn ?? 0); }
  if (part === 'roofTrim') { paintDormers(); for (const p of ['windowTrim', 'columns']) paint(p, state.colors[p] ?? 0); }
}

// The tiled floors. A room follows the choice for all of them unless it has its own.
const TILE_NAMES = Object.fromEntries(Object.values(FLOOR_TILES).flat());
function layTile() { redraw(); const styles = Object.fromEntries(Object.keys(TILE_ROOMS).map((room) => [room, tileFor(state.options, room)])), used = [...new Set(Object.values(styles))]; materials.layTile(styles); $('#now-tile').textContent = used.length === 1 ? TILE_NAMES[used[0]] : `${used.length} kinds`; }

// Dormer colors are kept by name for each kind of material, so a color comes back when its material does.
const DORMER_PARTS = { walls: 'Wall color', gable: 'Gable color', left: 'Left dormer color', middle: 'Middle dormer color', trim: 'Trim color', shutters: 'Shutter color' };
const dormerList = (part, s = state) => DORMER_COLORS[STYLES[s.options.dormer[part]]?.colors ?? part];
const BY_KIND = ['walls', 'gable', 'left', 'middle'];
const hasDormer = (part, d = state.options.dormer) => (BY_KIND.includes(part) ? !!STYLES[d[part]] : part !== 'shutters' || d.shutters !== 'none');
function dormerColor(part, s = state) {
  const list = dormerList(part, s), d = s.options.dormer, kept = s.dormerColors[part], suits = STYLES[d.walls].trim ?? STYLES[d.gable]?.trim;
  const name = list === DORMER_COLORS[part] ? kept ?? (part === 'trim' ? suits : null) : kept[STYLES[d[part]].colors];
  return list?.find((c) => c.name === name) ?? list?.[0];
}
const real = (c, s = state) => (c.house ? COLORS.brick[s.colors.brick] : c.walls ? { hex: swatch(real(dormerColor('walls', s), s)), grain: real(dormerColor('walls', s), s).grain } : roofed(c, s));
function setDormerColor(part, name) { if (BY_KIND.includes(part)) state.dormerColors[part][STYLES[state.options.dormer[part]].colors] = name; else state.dormerColors[part] = name; }
function paintDormers() {
  redraw(); const d = state.options.dormer, walls = STYLES[d.walls], gable = STYLES[d.gable];
  materials.cover('clad', walls, real(dormerColor('walls'))); materials.cover('gable', gable ?? walls, real(dormerColor(gable ? 'gable' : 'walls')));
  for (const [part, mat] of [['left', 'cladLeft'], ['middle', 'cladMiddle']]) if (hasDormer(part)) materials.cover(mat, STYLES[d[part]], real(dormerColor(part)));
  materials.tone('dormerTrim', real(dormerColor('trim'))); materials.tone('shutter', dormerColor('shutters'));
  for (const part of Object.keys(DORMER_PARTS)) {
    const row = $(`#dormer-${part}-color`), select = row.querySelector('select'); row.hidden = !hasDormer(part); if (row.hidden) continue;
    const list = dormerList(part), c = dormerColor(part);
    if (select.list !== list) { select.list = list; select.innerHTML = colorOptions(list, (e) => e.name); }
    select.value = c.name; row.querySelector('i').style.background = swatch(real(c));
  }
  for (const k of [...BY_KIND, ...Object.keys(DRESSING)]) $(`#dormer-${k}`).value = d[k];
  $('#dormer-boxes').checked = d.boxes;
  const look = Object.keys(LOOKS).find((id) => { const { choices, colors } = LOOKS[id]; return Object.keys(choices).every((k) => choices[k] === d[k]) && Object.keys(colors).every((k) => dormerColor(k).name === (colors[k] ?? dormerList(k)[0].name)); });
  tint('dormer', real(dormerColor('walls'))); tint('gable', real(dormerColor(gable ? 'gable' : 'walls')));
  $('#dormer-look').value = look ?? ''; $('#dormer-look option[value=""]').hidden = !!look;
}
function setLook(id) {
  const { choices, colors } = LOOKS[id]; Object.assign(state.options.dormer, choices); for (const [k, name] of Object.entries(colors)) setDormerColor(k, name);
  paintDormers(); rebuildSoon();
}
function setDormer(k, v) {
  const d = state.options.dormer; d[k] = v;
  if (k === 'gable' && v !== 'same' && d.band === 'third') d.band = 'all'; // covers the joint between the two materials
  paintDormers(); rebuildSoon();
}
const DORMER_VIEW = { id: 'dormers', level: 'all', at: [27, 48, 17], from: [36, 92, 21] };
function dormerPanel() {
  const options = (all) => Object.entries(all).map(([id, name]) => `<option value="${id}">${name}</option>`).join(''), field = (k, label, list) => `<label class="field"><span>${label}</span><select id="dormer-${k}" data-dormer="${k}">${list}</select></label>`;
  const grouped = (all) => Object.entries(Object.groupBy(Object.entries(all), ([, s]) => s.group)).map(([g, list]) => `<optgroup label="${g}">${options(Object.fromEntries(list.map(([id, s]) => [id, s.name])))}</optgroup>`).join(''), groups = grouped(STYLES);
  const color = (k) => `<label class="paint" id="dormer-${k}-color"><span>${DORMER_PARTS[k]}</span><i></i><select data-dormer-color="${k}"></select></label>`;
  $('#dormers').innerHTML = `<div class="field"><span><label for="dormer-look">Look</label><button data-look="dormers" aria-label="Show: Dormers">Show</button></span><select id="dormer-look"><option value="">Custom</option>${grouped(LOOKS)}</select></div>`
    + field('walls', 'Walls', groups) + color('walls') + field('gable', 'Gables', `<option value="same">Same as the walls</option>${groups}`) + color('gable')
    + [['left', 'Left dormer'], ['middle', 'Middle dormer']].map(([k, label]) => field(k, label, `<option value="same">Same as the others</option>${groups}`) + color(k)).join('')
    + Object.entries(DRESSING).map(([k, [label, list]]) => field(k, label, k === 'window' ? options({ plain: list.plain }) + Object.entries(WINDOW_GROUPS).map(([g, all]) => `<optgroup label="${g}">${options(all)}</optgroup>`).join('') : options(list)) + (k === 'shutters' ? color('shutters') : '')).join('')
    + '<label class="check"><input type="checkbox" id="dormer-boxes">Flower boxes</label>' + color('trim');
}

// Everything the panel can change, by section. `settings` keeps it between visits, and each section's Reset button sets it back.
for (const p of Object.keys(PAINTS)) state.colors[p] = 0;
const settings = createSettings(state, {
  view: ['view', 'level', 'labels', 'furniture', 'grid', 'options.doors', 'options.windowsOpen', 'options.appliances'], roof: ['dormerAngle', 'rightDormer', 'rightAngle', 'maxHeight', 'options.rightRoof',
    ...Object.keys(state.options.dormer).map((k) => `options.dormer.${k}`), ...Object.keys(DORMER_COLORS).flatMap((list) => BY_KIND.map((part) => `dormerColors.${part}.${list}`)), 'dormerColors.trim', 'dormerColors.shutters'],
  colors: [...Object.keys(PAINTS).map((p) => `colors.${p}`), 'floorWidth', ...['twoTone', 'entryInside', 'siding', 'roofing', 'hardware', 'doorHandles', 'frontDoor', 'garageDoor', 'windowTrim', 'columnStyle', 'columnSize', 'lightStyle'].map((k) => `options.${k}`)],
  tile: ['floorTile', ...Object.keys(TILE_ROOMS)].map((k) => `options.${k}`), layout: ['layout'], lighting: ['lightTest', 'lightRings', 'options.christmas', ...Object.keys(state.lit).map((k) => `lit.${k}`)], options: ['fireplace', 'seating', 'chandelier', 'officeDoor', 'powderWindow', 'porchChairs', 'numberPlace', ...OPTIONS.map((c) => c.id)].map((k) => `options.${k}`),
}, {
  // House colors are saved by name, because their places in the lists can change.
  pack: (path, v) => (path.startsWith('colors.') ? COLORS[path.slice(7)][v].name : v),
  brief: (path) => /^(view|level|lightTest|lightRings|options\.(doors|windowsOpen|appliances))$/.test(path), // the page always opens on the outside, closed and in daylight, which is what it draws first
  unpack: (path, v, start) => {
    if (path.startsWith('colors.')) { const i = COLORS[path.slice(7)].findIndex((c) => c.name === v); return i < 0 ? undefined : i; }
    if (path.startsWith('dormerColors.')) return typeof v === 'string' ? v : undefined;
    if (typeof v !== typeof start) return undefined;
    if (path === 'view' || path === 'level') return [...document.querySelectorAll(`[data-${path}]`)].some((b) => b.dataset[path] === v) ? v : undefined;
    if (path === 'layout') return format(parse(v));
    const c = control(path); return c.type === 'checkbox' || (c.type === 'range' ? v >= c.min && v <= c.max : [...c.options].some((o) => o.value === String(v))) ? v : undefined;
  },
}, OPENING);
// The checkbox, slider or dropdown for a setting. Colors, views and floors show themselves.
function control(path) { const k = path.split('.').at(-1); return $(path.startsWith('options.dormer.') ? `#dormer-${k}` : OPTIONS.some((c) => c.id === k) ? `#c-${k}` : k === 'windowTrim' ? '#windowTrimStyle' : `#${k}`); }
function showSettings(paths) { for (const path of paths) if (!/^(view|level|layout|colors|dormerColors)\b/.test(path)) { const c = control(path), v = settings.get(path); if (c.type === 'checkbox') c.checked = v; else c.value = v; } }
// Sets everything in `paths` to what is in `saved`, or as drawn, and redraws only what changed.
function apply(paths, saved) {
  const changed = settings.write(paths, saved); showSettings(changed);
  for (const p of Object.keys(PAINTS)) if (changed.includes(`colors.${p}`) || changed.includes({ floor: 'floorWidth', frame: 'options.twoTone', windowTrim: 'options.windowTrim', columns: 'options.columnStyle', brick: 'options.siding', shingle: 'options.roofing' }[p])) paint(p, state.colors[p]);
  if (changed.some((path) => settings.sections.tile.includes(path))) layTile();
  if (changed.some((path) => /^(options\.)?dormer/.test(path))) paintDormers();
  if (changed.length) rebuildSoon(changed.includes('maxHeight') ? reframe : null);
  return changed;
}
function reset(section) {
  apply(settings.sections[section], settings.opening);
  if (section === 'view') setView('3d');
}

// The Design list holds the ready-made designs, the owner's own, and Custom: the last choices that are in no design, so trying a design never loses them.
// A design covers the house itself, and not how it is being looked at.
const HOUSE = ['roof', 'colors', 'tile', 'options'].flatMap((k) => settings.sections[k]), MINE = 'home3d-designs', CUSTOM = 'home3d-custom';
const isDesign = (d) => typeof d?.name === 'string' && !!d.settings && typeof d.settings === 'object';
const myDesigns = () => { const all = stored(MINE); return Array.isArray(all) ? all.filter(isDesign) : []; };
let mine = [], custom = null, picked = null, removed = null; // `picked` is the name of the last design shown
// Two sets of choices that give the same house have the same `key`. Colors of parts that are not there do not count.
const stateKey = (s) => JSON.stringify([...HOUSE.filter((path) => !path.startsWith('dormerColors')).map((path) => ((path === 'colors.frameIn' && !s.options.twoTone) || (path === 'rightAngle' && !s.rightDormer) ? null : settings.get(path, s))), ...Object.keys(DORMER_PARTS).filter((p) => hasDormer(p, s.options.dormer)).map((p) => dormerColor(p, s).name)]);
function designOption({ name, settings: saved }, o = document.createElement('option')) {
  const s = structuredClone(state); settings.write(HOUSE, saved, s);
  const colors = [COLORS.shingle[s.colors.shingle], real(dormerColor('walls', s), s), COLORS.brick[s.colors.brick], COLORS.entry[s.colors.entry], COLORS.cabinets[s.colors.cabinets]];
  const chips = document.createElement('span'); for (const c of colors) chips.append(Object.assign(document.createElement('i'), { style: `background:${swatch(c)}` }));
  o.replaceChildren(chips, name); return Object.assign(o, { design: { name, settings: saved }, key: stateKey(s) });
}
const designGroup = (label, designs) => { const g = Object.assign(document.createElement('optgroup'), { label }); g.append(...designs.map((d) => designOption(d))); return g; };
function listMine() { $('#mine')?.remove(); if (mine.length) $('#design').options[0].after(Object.assign(designGroup('My designs', mine), { id: 'mine' })); }
const isMine = (name) => mine.some((d) => d.name === name);
function showDesign() {
  const select = $('#design'), first = select.options[0], key = stateKey(state), same = [...select.options].filter((o) => o !== first && o.key === key);
  const shown = same.find((o) => o.design.name === picked) ?? same[0];
  if (!shown && first.key !== key) { custom = settings.read(HOUSE); designOption({ name: 'Custom', settings: custom }, first); }
  if (shown) picked = shown.design.name; if (shown && first.key === key) { custom = null; first.key = null; }
  first.hidden = !custom; (shown ?? first).selected = true;
  $('[data-design=delete]').hidden = !shown || !isMine(picked); $('[data-design=undo]').hidden = !removed;
  store(CUSTOM, { name: picked, settings: custom });
}
function pickDesign(d) { picked = d.name === 'Custom' ? picked : d.name; apply(HOUSE, d.settings); showDesign(); }
function saveMine(change) { const before = mine; mine = change(myDesigns()); if (store(MINE, mine)) { listMine(); return true; } mine = before; return false; }
function nameDesign(open) { $('#designForm').hidden = !open; $('#designButtons').hidden = open; if (!open) $('[data-design=save]').focus(); else { const t = $('#designName'); t.value = isMine(picked) ? picked : ''; checkName(); t.focus(); t.select(); } }
const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
function checkName() {
  const name = $('#designName').value.trim(), taken = name && [{ name: 'Custom' }, ...DESIGNS.flatMap((g) => g.designs)].some((d) => sameName(d.name, name));
  $('#designName').setCustomValidity(!name ? 'Type a name.' : taken ? 'That name is taken. Pick another.' : '');
  $('#designForm button').textContent = mine.some((d) => sameName(d.name, name)) ? 'Replace' : 'Save';
}
function saveDesign() {
  const name = $('#designName').value.trim(), d = { name, settings: settings.read(HOUSE) };
  const done = saveMine((all) => { const i = all.findIndex((e) => sameName(e.name, name)); return i < 0 ? [...all, d] : all.with(i, d); });
  if (!done) { $('#designName').setCustomValidity('This browser is not letting the page save.'); $('#designName').reportValidity(); return; }
  picked = name; removed = null; nameDesign(false); showDesign();
}
// The link goes to the public page, also when this copy was opened from a disk or a test server.
const SITE = 'https://spadapet.github.io/CustomHome/home-3d/';
async function share() {
  const b = $('[data-design=share]'), url = (location.protocol === 'https:' ? location.origin + location.pathname : SITE) + settings.link();
  try { await navigator.clipboard.writeText(url); } catch { prompt('Copy this link:', url); return; }
  b.textContent = 'Link copied'; clearTimeout(share.wait); share.wait = setTimeout(() => (b.textContent = 'Share link'), 2500);
}
// A house that came from a link joins My designs, unless it is in the list already, so it never takes the place of the choices made on this computer.
function keepShared() {
  const key = stateKey(state), same = [...$('#design').options].find((o) => o.key === key); if (same) { if (same.index) picked = same.design.name; return; }
  let name = 'Shared house'; for (let i = 2; isMine(name); i++) name = `Shared house ${i}`;
  if (saveMine((all) => [...all, { name, settings: settings.read(HOUSE) }])) picked = name;
}
function designButton(what) {
  if (what === 'share') share();
  if (what === 'save' || what === 'cancel') nameDesign(what === 'save');
  if (what === 'delete') {
    const d = mine.find((e) => e.name === picked); if (!saveMine((all) => all.filter((e) => e.name !== d.name))) return;
    removed = d; pickDesign(custom ? { name: 'Custom', settings: custom } : { name: 'Custom home', settings: OPENING }); $('[data-design=undo]').focus();
  }
  if (what === 'undo') { const d = removed; if (saveMine((all) => [...all.filter((e) => e.name !== d.name), d])) { removed = null; pickDesign(d); $('[data-design=delete]').focus(); } }
}
function designPanel() {
  $('#design').append(...DESIGNS.map(({ group, designs }) => designGroup(group, designs))); mine = myDesigns(); listMine();
  const last = stored(CUSTOM); picked = last?.name ?? null; if (last?.settings && typeof last.settings === 'object') { custom = last.settings; designOption({ name: 'Custom', settings: custom }, $('#design').options[0]); }
  $('#designName').addEventListener('input', checkName); $('#designName').addEventListener('keydown', (e) => { if (e.key === 'Escape') nameDesign(false); });
  $('#designForm').addEventListener('submit', (e) => { e.preventDefault(); saveDesign(); });
}

const house = createHouse(materials), labels = new THREE.Group(), marks = new THREE.Group();
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, opener = createOpener({ house, canvas: renderer.domElement, camera: () => camera, redraw, calm: still });
const card = createCard({ house, canvas: renderer.domElement, card: $('#card'), camera: () => camera, opener });
const arrange = createArrange({ house, scene, canvas: renderer.domElement, bar: $('#editbar'), camera: () => camera, controls, redraw, start: OPENING.layout, changed: (layout) => { state.layout = layout; settings.save(); lightRooms(); } });
arrange.ended = () => refresh();
addEventListener('keydown', (e) => { if (!arrange.key(e) && e.key === 'Escape') card.open(null); });
scene.add(...Object.values(house.groups), labels, marks);

function textSprite(text, height, { bg = 'rgba(255,255,255,.88)', fg = '#20262b', align = 0.5, round = 14 } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), font = '600 44px "Segoe UI", system-ui, sans-serif';
  g.font = font; c.width = Math.ceil(g.measureText(text).width) + 36; c.height = 68;
  if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, c.width, c.height, round); g.fill(); }
  g.fillStyle = fg; g.textBaseline = 'middle'; g.font = font; g.fillText(text, 18, 36);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false, toneMapped: false }));
  s.userData = { aspect: c.width / c.height };
  s.scale.set((height * c.width) / c.height, height, 1); s.center.set(align, 0.5); s.renderOrder = 10;
  return s;
}
const disposeGroup = (g) => { g.traverse((o) => { o.geometry?.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); g.clear(); };

// Room sizes, without names, are made the first time they are shown, and again only when a room's size changes.
function drawLabels() {
  const old = new Map(labels.children.map((s) => [s.userData.key, s]));
  for (const [n, list, z] of [[0, house.plan.rooms0, CEIL0 + 0.6], [1, house.plan.rooms1, CEIL + 0.6], [2, house.plan.rooms2, FLOOR2 + CEIL + 0.6]]) list.forEach(([, x, y, size], i) => {
    const key = [n, i, size].join('|'); let s = old.get(key); old.delete(key);
    if (!s) {
      s = textSprite(size, 1.25); s.material.sizeAttenuation = false; labels.add(s);
      Object.assign(s.userData, { key, floor: n, area: size.split('x').reduce((t, d) => t * (parseFloat(d) || 1), size.includes('x') ? 1 : 10) });
    }
    s.position.copy(toWorld(x, y, z));
  });
  for (const s of old.values()) { s.removeFromParent(); s.material.map.dispose(); s.material.dispose(); }
}

function rebuild() {
  waiting = false; house.update({ ...state.options, walk: walk.on }, state.dormerAngle, state.maxHeight, state.rightDormer ? state.rightAngle : state.dormerAngle, building);
  refresh(); drawMarks(); if (!building) measure();
  const { cellar } = house.plan, area = [...house.plan.living, cellar.living].map(Math.round), windows = [...house.plan.windows, cellar.windows], sum = (list) => list.reduce((n, v) => n + v, 0);
  $('#size').innerHTML = [['First floor', area[0], windows[0]], ['Second floor', area[1], windows[1]], ['First + second', area[0] + area[1], windows[0] + windows[1]], ['Basement', area[2], windows[2]], ['Whole house', sum(area), sum(windows)]]
    .map(([name, a, n]) => `<tr><th scope="row">${name}</th><td>${a.toLocaleString('en-US')} sq ft</td><td>${n}</td></tr>`).join('');
  for (const [id, out] of [['dormerAngle', 'angleOut'], ['rightAngle', 'rightOut']]) {
    const v = state[id]; $('#' + id).value = v; $('#' + id).setAttribute('aria-valuetext', `${v} degrees`);
    $('#' + out).textContent = `${v}\u00b0 (${+(Math.tan((v * Math.PI) / 180) * 12).toFixed(1)}:12 pitch)`;
  }
  const none = state.options.noDormers; $('#dormerParts').hidden = none;
  $('#rightDormer').checked = state.rightDormer; $('#rightRow').hidden = !state.rightDormer;
  $('#maxHeight').value = state.maxHeight; $('#maxHeight').setAttribute('aria-valuetext', `${state.maxHeight} feet`); $('#maxOut').textContent = `${state.maxHeight}'-0"`;
  $('#now-size').textContent = `${sum(area).toLocaleString('en-US')} sq ft`; $('#now-roof').textContent = `${none ? 'No' : `${state.dormerAngle}\u00b0${state.rightDormer ? `/${state.rightAngle}\u00b0` : ''}`} dormers, ${state.maxHeight} ft`;
}

// What is measured from the finished model.
function measure() {
  const wall = bricks(house, state.options); $('#bricks').innerHTML = `<tr><th scope="row">Estimate</th><td>${Math.round(wall.area).toLocaleString('en-US')} sq ft</td><td>${wall.count.toLocaleString('en-US')}</td></tr>`;
  const stone = stones(house, state.options); $('#stones').parentNode.hidden = !stone.length; $('#stones').innerHTML = stone.map(({ style, area: a, count }) => `<tr><th scope="row">${STYLES[style].name}</th><td>${Math.round(a).toLocaleString('en-US')} sq ft</td><td>${count.toLocaleString('en-US')}</td></tr>`).join('');
  const laid = flooring(house); $('#floors').innerHTML = [['Hardwood', laid.hardwood], ['Bathroom tile', laid.bath], ['Other tile', laid.tile], ['Basement vinyl', laid.vinyl]].map(([name, a]) => `<tr><th scope="row">${name}</th><td>${Math.round(a).toLocaleString('en-US')} sq ft</td></tr>`).join('');
  const { roof, buildings, hard, front } = coverage(house);
  $('#cover').innerHTML = [['Roof', roof], ['Buildings', buildings], ['Impervious', hard], ['Front yard paving', front]]
    .map(([name, c]) => `<tr><th scope="row">${name}</th><td>${Math.round(c.area).toLocaleString('en-US')} sq ft</td><td${c.over ? ' class="over"' : ''}>${(c.share * 100).toFixed(1)}%</td><td>${c.limit ? `${c.limit * 100}%` : '\u2013'}</td></tr>`).join('');
}

function refresh() {
  redraw(); materials.grid.value = +state.grid;
  const g = house.groups, walking = state.view === 'walk', L = walking ? 'all' : state.level, elev = !!VIEWS[state.view];
  const cellar = L === '0', upper = !cellar && L !== '1'; // nothing covers the basement when it is looked at alone
  g.roof.visible = L === 'all'; g.roofLow.visible = upper;
  g.f2.visible = upper; g.cap2.visible = L === '2'; g.furn2.visible = upper && state.furniture;
  g.f1.visible = !cellar; g.cap1.visible = L === '1'; g.furn.visible = !cellar && state.furniture;
  g.f0.visible = !elev; g.cap0.visible = cellar; g.furn0.visible = (cellar || walking) && state.furniture; g.ground.visible = g.site.visible = !cellar;
  g.base.visible = !elev && !cellar; g.lids.visible = walking; walk.changed(); if (!walking) opener.changed();
  labels.visible = state.labels && L !== 'all' && !elev;
  if (labels.visible) drawLabels();
  labels.children.forEach((s) => {
    s.visible = String(s.userData.floor) === L;
    const h = state.view === '3d' ? 0.0165 : 1.55; s.scale.set(h * s.userData.aspect, h, 1);
  });
  const open = state.furniture && !elev && !walking, inside = L !== 'all'; arrange.show(inside ? L : '1', open); card.show(L, open && inside && !arrange.on); // the whole house shows what stands outside, which is all first floor $('#edit').setAttribute('aria-pressed', arrange.on);
  marks.visible = elev || (state.view === 'top' && L === 'all');
  // Elevations are lit from over the viewer's shoulder so every side reads clearly.
  const d = elev ? VIEWS[state.view].dir : null;
  sun.position.copy(d ? new THREE.Vector3(d[0] * 0.75 + d[2] * 0.5, 0.75, d[2] * 0.75 - d[0] * 0.5).normalize() : sunDir).multiplyScalar(120);
  scene.background = elev ? PAPER : SKY; scene.fog.near = elev ? 1e5 : walking ? 60 : 190; scene.fog.far = elev ? 1e6 : walking ? 185 : 420; // on foot, the edge of the lawn fades into the sky
  const lit = lightRooms(); ['cans0', 'cans', 'cans2'].forEach((k, i) => (g[k].visible = walking || (lit && L === 'all') || ((lit || state.lightRings) && L === String(i)))); if (lit) { scene.background = lighting.night; marks.visible = false; } materials.xmasGlow.uniforms.night.value = +lit; scene.fog.color.copy(lit ? lighting.night : SKY); $('#title').style.color = lit ? '#fff' : '';
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === state.view));
  document.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', !walking && b.dataset.level === L));
  document.querySelectorAll('[data-c]').forEach((b) => (b.checked = state.options[b.dataset.c])); $('#c-officeMoved').disabled = !state.options.officeDoor.startsWith('swing'); $('#c-sideDoor').disabled = state.options.longMud;
  $('#now-view').textContent = $(`[data-view="${state.view}"]`).textContent + (elev || walking ? '' : `, ${$(`[data-level="${L}"]`).textContent}`);
  $('#now-options').textContent = `${OPTIONS.filter((c) => state.options[c.id]).length} of ${OPTIONS.length} on`;
}

// The lighting test, on one floor or on all of them. Returns whether it is on.
function lightRooms() {
  if (state.lightTest || state.lightRings) finish();
  const walking = state.view === 'walk', on = state.lightTest, whole = !walking && state.level === 'all', floors = walking || whole ? [0, 1, 2] : [+state.level], rooms = LIT_ROOMS.filter(([id]) => state.lit[id]);
  if (lighting.show(on, state.lit, house, state.furniture, state.options.doors, floors, walking ? 'walk' : whole ? 'outside' : 'above')) renderer.compile(scene, camera); // starts all the new shaders together, which is much faster than one at a time
  rings.show(state.lightRings, house, state.lit, state.furniture, floors, walking, whole); redraw();
  for (const [id, n] of Object.entries(countLamps(house.lights, state.lit))) [...n, n[0] + n[1] + n[2]].forEach((v, i) => ($(`#${id}`).closest('tr').cells[i + 1].textContent = v));
  $('#now-lighting').textContent = !state.lightTest ? 'Off' : rooms.length === LIT_ROOMS.length ? 'All rooms' : !rooms.length ? 'No rooms' : rooms.length === 1 ? rooms[0][1] : `${rooms.length} rooms`; return on;
}

const VIEWS = {
  front: { dir: [0, 0, 1], name: 'Front elevation (west)' }, rear: { dir: [0, 0, -1], name: 'Rear elevation (east)' },
  left: { dir: [-1, 0, 0], name: 'Left elevation (north)' }, right: { dir: [1, 0, 0], name: 'Right elevation (south)' },
};

function drawMarks() {
  const v = VIEWS[state.view], lot = state.view === 'top' && state.level === 'all', rows = lot ? lotSizes(house) : v && dimensions(house)[state.view], key = JSON.stringify([state.view, state.level, house.ridge, rows]); if (drawMarks.key === key) return;
  drawMarks.key = key; disposeGroup(marks);
  $('#title').textContent = v ? v.name : ''; $('#title').hidden = !v;
  if (lot) return drawLot(rows);
  if (!v || state.level !== 'all') return;
  const mat = drawMarks.mat ??= new THREE.LineBasicMaterial({ color: 0x3f4a54, fog: false, depthTest: false });
  const side = v.dir[0] !== 0, sgn = side ? -v.dir[0] : v.dir[2], off = 100;
  const P = (u, z) => (side ? new THREE.Vector3(v.dir[0] * off, z, u * sgn) : new THREE.Vector3(u * sgn, z, v.dir[2] * off));
  const line = (...p) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), mat); l.renderOrder = 9; marks.add(l); };
  const e = side ? 42 : 36; // clear of the patio steps
  for (const [name, z] of [['Grade', GRADE], ['First floor', 0], ['Second floor', FLOOR2], ['Top plate', PLATE2], ['Ridge', house.ridge]]) {
    line(P(e - 2.5, z), P(e + 1.5, z)); line(P(-e + 2.5, z), P(-e - 1.5, z));
    const s = textSprite(`${name}  ${z < 0 ? '-' : z > 0 ? '+' : ''}${feet(z)}`, 1.7, { bg: null, align: 0 }); s.position.copy(P(e + 2, z)); marks.add(s);
  }
  line(P(-e - 5.3, GRADE), P(e + 1.5, GRADE)); line(P(-e - 1.5, house.ridge), P(-e - 5.3, house.ridge));
  const write = (text, size, u, z, turn = 0) => { const s = textSprite(text, size, { bg: '#f5f4f0', round: 0 }); s.material.rotation = turn; s.position.copy(P(u, z)); marks.add(s); };
  // Heights at the left: from level to level, and the whole house from the ground.
  const levels = [GRADE, 0, FLOOR2, PLATE2, house.ridge];
  line(P(-e, GRADE), P(-e, house.ridge)); levels.slice(1).forEach((z, i) => write(feet(z - levels[i]), 1.8, -e, (z + levels[i]) / 2));
  line(P(-e - 4.5, GRADE), P(-e - 4.5, house.ridge)); write(feet(house.ridge - GRADE), 2, -e - 4.5, (GRADE + house.ridge) / 2, Math.PI / 2);
  // Rows of widths or depths. Plan feet run the other way in the rear and right views.
  const across = (q) => (q - (side ? 26 : 28)) * (side ? sgn : v.dir[2]);
  const draw = ({ at, names, half }, z) => {
    line(P(across(at[0]), z), P(across(at.at(-1)), z)); for (const q of at) line(P(across(q), z - 0.7), P(across(q), z + 0.7));
    names.forEach((text, i) => {
      const u = (across(at[i]) + across(at[i + 1])) / 2, size = feet(at[i + 1] - at[i], half);
      if (names.length > 1) { write(size, 1.9, u, z); if (text) write(text, 1.5, u, z - 1.7); } else write(`${text}  ${size}`, 2, u, z);
    });
  };
  rows.below.forEach((r, i) => draw(r, GRADE - (i ? 3.3 + i * 3.2 : 2.7)));
  for (const q of rows.lot ?? []) line(P(across(q), GRADE - 2.7), P(across(q), GRADE));
  rows.above.forEach((r, i) => draw(r, house.ridge + 2.6 + i * 3.2));
}

// The sizes of the lot, seen from above. Each line has a pale edge, so it shows on grass, paving and roofs.
function drawLot(sizes) {
  const [dark, pale] = drawLot.mats ??= [0x20262b, 0xf5f4f0].map((color) => new THREE.MeshBasicMaterial({ color, fog: false, depthTest: false, transparent: true, toneMapped: false }));
  const bar = (x1, y1, x2, y2) => { for (const [mat, w, order] of [[pale, 0.42, 8], [dark, 0.17, 9]]) { const g = new THREE.PlaneGeometry(Math.abs(x2 - x1) + 2 * w, Math.abs(y2 - y1) + 2 * w).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, mat); m.position.copy(toWorld((x1 + x2) / 2, (y1 + y2) / 2, 50)); m.renderOrder = order; marks.add(m); } };
  const write = (text, high, x, y, turn) => { const s = textSprite(text, high, { bg: '#f5f4f0', round: 0 }); s.material.rotation = turn; s.position.copy(toWorld(x, y, 50)); marks.add(s); };
  for (const { name, a, b, at: [x, y], up, size } of sizes) {
    const across = a[1] === b[1], t = 1.3; bar(...a, ...b); for (const [p, q] of [a, b]) across ? bar(p, q - t, p, q + t) : bar(p - t, q, p + t, q);
    write(feet(size, true), 4.4, x, y, up ? Math.PI / 2 : 0); up ? write(name, 3.2, x + 3.75, y, Math.PI / 2) : write(name, 3.2, x, y + 3.75, 0);
  }
}

// Starts building the graphics programs of some materials, or of all of them, so they are ready by the time something is drawn in them. Resolves when they are.
function buildPrograms(some = [...Object.values(materials), ...Object.values(materials.blend).map((b) => b.mat)]) {
  const g = new THREE.BufferGeometry(), all = new THREE.Scene(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 4], ['finish', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(3 * n), n));
  for (const m of some) if (m.isMaterial) all.add(new THREE.Mesh(g, m));
  return renderer.compileAsync(all, persp, scene);
}

// The page opens in two steps. First it draws the outside as seen from the street. Then `fill` makes the rest in short turns: it draws the other sections, and has the
// graphics card ready for their meshes before they show. What needs the whole house at once calls `finish`.
let building = true, programs = null;
const FIRST = ['brick', 'stone', 'metal', 'trim', 'glass', 'clad', 'shingleLow', 'bugScreen', 'lanternGlass']; // one material for each program the outside needs
const tiny = new THREE.WebGLRenderTarget(1, 1), stage = new THREE.Scene(), bare = new THREE.MeshBasicMaterial();
function upload(m) { // gives the graphics card a mesh without showing it
  for (const map of [m.material.map, m.material.emissiveMap]) if (map) renderer.initTexture(map);
  const copy = new THREE.Mesh(m.geometry, bare); copy.frustumCulled = false; stage.add(copy); const before = scene.onBeforeRender; renderer.setRenderTarget(tiny); renderer.render(stage, persp); renderer.setRenderTarget(null); stage.clear();
}
async function fill() {
  const pause = () => new Promise((go) => setTimeout(go)); await pause(); programs = buildPrograms(); const ready = [];
  while (building && house.more(8)) await pause();
  await programs; ready.push(...house.fresh());
  for (let end = 0; building && ready.length;) { if (performance.now() > end) { redraw(); await pause(); end = performance.now() + 8; if (!building) break; } const m = ready.shift(); upload(m); m.visible = true; }
  for (const m of ready) m.visible = true; finish(); setTimeout(getReady, 300);
}
function finish() {
  if (!building) return; building = false; house.more(Infinity); for (const m of house.fresh()) m.visible = true;
  refresh(); drawMarks(); measure();
}

// Gets the walk ready while nothing else is going on. Mirrors draw the room without the screen's color conversion, which takes programs of its own.
function getReady() {
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(() => f({ timeRemaining: () => 8 }), 60)); let programs = false;
  idle(function more(time) {
    if (!programs) { programs = true; const plain = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); renderer.setRenderTarget(plain); buildPrograms(); renderer.setRenderTarget(null); plain.dispose(); return idle(more); }
    if (!walk.on && !walk.prepare(() => time.timeRemaining() < 3)) idle(more);
  });
}

let flight = null, framed = true; // framed: the camera is still where a view button put it
function fly(pos, target) { flight = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target }; }
function useCamera(c) { camera = c; controls.object = c; }

function setView(name, instant) {
  if (name === 'walk') return startWalk(); if (arrange.on && VIEWS[name]) return turnTo(name); if (stopWalk()) instant = true;
  state.view = name; framed = true; if (VIEWS[name]) state.level = 'all'; // elevations show the whole outside
  const v = VIEWS[name], w = innerWidth, h = innerHeight - panelHeight(), pad = panelWidth();
  if (v || name === 'top') {
    flight = null; useCamera(ortho);
    const site = !v && state.level === 'all', deep = STREET.curb[1] - LOT.back + 14, halfW = v ? (v.dir[0] ? 56 : 53) : site ? 48 : 44, need = (halfW * 2) / (w - pad), needH = (v ? 72 : site ? deep : 88) / h, // from the top, the whole lot and the sidewalk
      k = Math.max(need, needH);
    ortho.zoom = 1; ortho.userData.k = k; frame();
    const t = new THREE.Vector3(0, v ? 23 : 0, site ? (STREET.curb[1] + LOT.back) / 2 - 29 : 0); // with room for the lot's width behind it
    if (v) { const r = new THREE.Vector3(-v.dir[2] * -1, 0, v.dir[0] * -1); t.addScaledVector(r, 6); }
    controls.target.copy(t); ortho.position.copy(t).addScaledVector(v ? new THREE.Vector3(...v.dir) : new THREE.Vector3(0, 1, 0.0001), 200);
    ortho.up.set(0, 1, 0); controls.enableRotate = false; controls.maxPolarAngle = Math.PI / 2;
  } else {
    const wasOrtho = camera !== persp; useCamera(persp); controls.enableRotate = true; controls.maxPolarAngle = Math.PI * 0.495;
    if (wasOrtho || instant) { persp.position.copy(home().pos); controls.target.copy(home().target); flight = null; } else fly(home().pos, home().target);
  }
  controls.update(); refresh(); drawMarks();
}
// The 3D view from the side of an elevation. Furniture can't be dragged over a floor seen edge on, so it is edited from here.
function turnTo(side) {
  const { dir } = VIEWS[side]; setView('3d', true); const { pos, target } = home('all'); // far enough back for the yard
  persp.position.copy(pos.sub(target).applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(dir[0], dir[2])).add(target)); controls.update(); framed = false; redraw();
}
const home = (level = state.level) => {
  const z = Math.max(1, (innerWidth < 760 ? 1.45 : 1.25) / Math.max(0.45, (innerWidth - panelWidth()) / innerHeight));
  const tall = level === 'all' ? Math.max(0, house.ridge - 31) : 0, up = tall * 0.35; // back up for steep roofs
  const pos = level === 'all' ? [54, 33 + up, 112] : level === '2' ? [9, 92, 45] : level === '0' ? [9, 74, 45] : [9, 84, 45], t = new THREE.Vector3(0, level === 'all' ? 5 + up : level === '2' ? 8 : level === '0' ? -10 : 0, level === 'all' ? 9 : 1);
  return { pos: new THREE.Vector3(...pos).sub(t).multiplyScalar(z * (1 + tall * 0.012)).add(t), target: t };
};
// Keeps a taller or lower roof in the picture, unless the camera has been moved.
function reframe() { if (framed && state.view === '3d' && state.level === 'all') { const h = home(); flight = null; persp.position.copy(h.pos); controls.target.copy(h.target); } }
const panelHeight = () => (!document.body.classList.contains('closed') && innerWidth < 760 ? innerHeight * 0.46 : 0);
const panelWidth = () => (document.body.classList.contains('closed') || innerWidth < 760 ? 0 : 340);

function setLevel(l) { const walked = stopWalk(), still = framed; state.level = l; framed = true; if (walked) return setView('3d', true); if (state.view !== '3d' && state.view !== 'top') { if (l === 'all') { refresh(); drawMarks(); } else setView('3d'); } else if (state.view === '3d') { refresh(); fly(home().pos, home().target); } else if (still) setView('top'); else { refresh(); drawMarks(); } }

// The panel covers the left edge (the bottom on narrow screens), so the picture is centered in the space left over.
function frame() {
  redraw(); const w = innerWidth, h = innerHeight, pad = panelWidth(), foot = panelHeight();
  renderer.setSize(w, h); persp.aspect = w / h; persp.setViewOffset(w, h, -pad / 2, foot / 2, w, h); persp.updateProjectionMatrix();
  const k = ortho.userData.k ?? 0.1; Object.assign(ortho, { left: -(w * k) / 2 - (pad * k) / 2, right: (w * k) / 2 - (pad * k) / 2, top: ((h - foot) * k) / 2, bottom: -((h + foot) * k) / 2 }); ortho.updateProjectionMatrix();
}

function look(c) {
  stopWalk(); framed = false;
  if (state.view !== '3d') { state.view = '3d'; useCamera(persp); controls.enableRotate = true; persp.position.copy(home().pos); }
  state.level = c.level; refresh(); drawMarks(); fly(toWorld(...c.from), toWorld(...c.at));
}

// From outside this goes to the first floor, and keeps looking from the same side.
function editFurniture() {
  if (arrange.on) return arrange.stop(); finish(); state.furniture = $('#furniture').checked = true;
  const side = VIEWS[state.view] && state.view, turned = state.view === '3d' && !framed;
  if (state.level === 'all' && (side || turned)) { state.level = '1'; if (side) turnTo(side); } else if (walk.on || state.level === 'all') setLevel(state.level === 'all' ? '1' : state.level); opener.close(); arrange.start(); refresh();
}

function ui() {
  dormerPanel();
  $('#options').innerHTML = OPTIONS.map((c) => `<div class="c"><input type="checkbox" id="c-${c.id}" data-c="${c.id}"><label for="c-${c.id}">${c.title}</label><button data-look="${c.id}" aria-label="Show: ${c.title}">Show</button></div>`).join('');
  $('#paints').innerHTML = Object.entries(PAINTS).map(([p, name]) => `<label class="paint" id="${p}-row"><span>${name}</span><i id="${p}-swatch"></i><select id="${p}" data-paint="${p}">${colorOptions(COLORS[p])}</select></label>`).join('')
    + `<label class="paint"><span>Hardwood board width</span><select id="floorWidth">${BOARD_WIDTHS.map(([w, name]) => `<option value="${w}"${w === state.floorWidth ? ' selected' : ''}>${name}"</option>`).join('')}</select></label>`;
  const grouped = (all, chosen) => Object.entries(all).map(([group, list]) => `<optgroup label="${group}">${list.map(([id, name]) => `<option value="${id}"${id === chosen ? ' selected' : ''}>${name}</option>`).join('')}</optgroup>`).join('');
  $('#cabinets-row').insertAdjacentHTML('afterend', `<label class="paint"><span>Kitchen cabinet hardware</span><select id="hardware">${grouped(HARDWARE, state.options.hardware)}</select></label>
    <div class="field"><span><label for="doorHandles">Door handles</label><button data-look="doorHandles" aria-label="Show: Door handles">Show</button></span><select id="doorHandles">${grouped(DOOR_HANDLES, state.options.doorHandles)}</select></div>`);
  $('#entry-row').insertAdjacentHTML('afterend', `<label class="check"><input type="checkbox" id="entryInside">Same front door color inside</label><div class="field"><span><label for="frontDoor">Front door style</label><button data-look="frontDoor" aria-label="Show: Front doors">Show</button></span><select id="frontDoor">${grouped(FRONT_DOORS, state.options.frontDoor)}</select></div>`);
  $('#garage-row').insertAdjacentHTML('afterend', `<div class="field"><span><label for="garageDoor">Garage door style</label><button data-look="garageDoor" aria-label="Show: Garage doors">Show</button></span><select id="garageDoor">${grouped(GARAGE_DOORS, state.options.garageDoor)}</select></div>`);
  $('#frame-row').insertAdjacentHTML('afterend', '<label class="check"><input type="checkbox" id="twoTone">Different window color inside</label>');
  $('#windowTrim-row').insertAdjacentHTML('afterend', `<div class="field"><span><label for="windowTrimStyle">Outside window trim style</label><button data-look="windowTrim" aria-label="Show: Outside window trim">Show</button></span><select id="windowTrimStyle">${grouped(WINDOW_TRIMS, state.options.windowTrim)}</select></div>`);
  $('#columns-row').insertAdjacentHTML('afterend', `<div class="field"><span><label for="columnStyle">Porch column style</label><button data-look="columnStyle" aria-label="Show: Porch columns">Show</button></span><select id="columnStyle">${grouped(COLUMNS, state.options.columnStyle)}</select></div>
    <div class="field"><span><label for="columnSize">Porch column size</label></span><select id="columnSize">${Object.entries(COLUMN_SIZES).map(([id, [name]]) => `<option value="${id}">${name}</option>`).join('')}</select></div>
    <div class="field"><span><label for="lightStyle">Outside lights</label><button data-look="lightStyle" aria-label="Show: Outside lights">Show</button></span><select id="lightStyle">${Object.entries(LIGHT_STYLES).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select></div>`);
  for (const [row, id, name, all] of [['brick', 'siding', 'House walls', HOUSE_WALLS], ['shingle', 'roofing', 'Roofing', ROOFINGS]]) $(`#${row}-row`).insertAdjacentHTML('beforebegin', `<label class="field"><span>${name}</span><select id="${id}" data-skin="${row}">${Object.entries(all).map(([v, label]) => `<option value="${v}">${label}</option>`).join('')}</select></label>`);
  $('#fireplace').innerHTML = grouped(FIREPLACES, state.options.fireplace);
  $('#tiles').innerHTML = [['floorTile', 'All tiled floors'], ...Object.entries(TILE_ROOMS).map(([id, [name]]) => [id, name])].map(([id, name], i) => `<div class="field"><span><label for="${id}">${name}</label><button data-look="${id}" aria-label="Show: ${name}">Show</button></span><select id="${id}" data-tile>${i ? '<option value="same">Same as all</option>' : ''}${grouped(FLOOR_TILES)}</select></div>`).join('');
  const lightBox = ([id, name]) => `<label class="check"><input type="checkbox" id="${id}" data-light>${name}</label>`; $('#litKinds').innerHTML = Object.entries(LIT_KINDS).map((k) => `<tr><th scope="row">${lightBox(k)}</th><td></td><td></td><td></td><td></td></tr>`).join('');
  for (const floor of [0, 1, 2]) $(`#litRooms${floor}`).insertAdjacentHTML('beforeend', LIT_ROOMS.filter((r) => r[3] === floor).map(lightBox).join(''));
  $('#rightRoof').innerHTML = RIGHT_ROOFS.map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
  $('#officeDoor').innerHTML = grouped(OFFICE_DOORS, state.options.officeDoor); $('#powderWindow').innerHTML = grouped(POWDER_WINDOWS, state.options.powderWindow); $('#seating').innerHTML = grouped(SEATING, state.options.seating); $('#porchChairs').innerHTML = grouped(PORCH_CHAIRS, state.options.porchChairs);
  $('#chandelier').innerHTML = Object.entries(CHANDELIERS).map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
  $('#numberPlace').innerHTML = Object.entries(NUMBER_PLACES).map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
  $('#now-colors').innerHTML = Object.keys(PAINTS).map((p) => `<i id="now-${p}" style="background:var(--${p})"></i>`).join('');
  // Opening a section brings as much of it into view as fits, and closing one keeps its heading in view.
  $('#panel').addEventListener('click', (e) => {
    const s = e.target.closest('summary'), panel = $('#panel'); if (!s) return;
    e.preventDefault(); const d = s.parentElement; d.open = !d.open;
    const a = panel.getBoundingClientRect(), b = d.getBoundingClientRect(), above = b.top - a.top - panel.clientTop, below = b.bottom + 8 - a.bottom;
    if (above < 0) panel.scrollTop += above; else if (d.open && below > 0) panel.scrollTop += Math.min(above, below);
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.view) setView(b.dataset.view); else if (b.dataset.level) setLevel(b.dataset.level);
    else if (b.dataset.look) look([...OPTIONS, FIREPLACE_VIEW, SEATING_VIEW, CHANDELIER_VIEW, officeDoorView(state.options), POWDER_VIEW, PORCH_CHAIR_VIEW, RIGHT_ROOF_VIEW, ...TILE_VIEWS, DORMER_VIEW, DOOR_HANDLE_VIEW, FRONT_DOOR_VIEW, GARAGE_VIEW, COLUMN_VIEW, WINDOW_TRIM_VIEW, LIGHT_VIEW, numberView(state.options.numberPlace)].find((c) => c.id === b.dataset.look));
    else if (b.id === 'edit') editFurniture(); else if (b.dataset.reset) reset(b.dataset.reset); else if ('lit' in b.dataset) { for (const [id] of LIT_ROOMS) state.lit[id] = $(`#${id}`).checked = !!b.dataset.lit; refresh(); } else if (b.dataset.design) designButton(b.dataset.design);
    else if (b.id === 'toggle') { showPanel(document.body.classList.contains('closed')); resize(); }
    settings.save(); showDesign();
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (t.id === 'designName') return; removed = null;
    if (t.id === 'design') pickDesign(t.selectedOptions[0].design);
    if (t.dataset.c) { state.options[t.dataset.c] = t.checked; rebuild(); }
    if (t.dataset.paint) paint(t.dataset.paint, +t.value);
    if (t.dataset.dormer) setDormer(t.dataset.dormer, t.value);
    if (t.dataset.dormerColor) { setDormerColor(t.dataset.dormerColor, t.value); paintDormers(); }
    if (t.id === 'dormer-look' && t.value) setLook(t.value);
    if (t.id === 'dormer-boxes') setDormer('boxes', t.checked);
    if (t.id === 'floorWidth') { state.floorWidth = +t.value; paint('floor', state.colors.floor); }
    if ('tile' in t.dataset) { state.options[t.id] = t.value; layTile(); }
    if (['hardware', 'doorHandles', 'fireplace', 'seating', 'chandelier', 'officeDoor', 'powderWindow', 'porchChairs', 'rightRoof', 'garageDoor', 'frontDoor', 'columnStyle', 'columnSize', 'lightStyle', 'numberPlace'].includes(t.id)) { state.options[t.id] = t.value; rebuild(); if (t.id === 'columnStyle') paint('columns', state.colors.columns); }
    if (t.dataset.skin) { state.options[t.id] = t.value; rebuild(); paint(t.dataset.skin, state.colors[t.dataset.skin]); }
    if (t.id === 'windowTrimStyle') { state.options.windowTrim = t.value; rebuild(); paint('windowTrim', state.colors.windowTrim); }
    if (t.id === 'twoTone') { state.options.twoTone = t.checked; paint('frame', state.colors.frame); }
    if (['doors', 'windowsOpen', 'appliances', 'entryInside', 'christmas'].includes(t.id)) { state.options[t.id] = t.checked; rebuild(); }
    if (t.id === 'labels') { state.labels = t.checked; refresh(); }
    if (t.id === 'lightTest' || t.id === 'lightRings') { state[t.id] = t.checked; refresh(); }
    if ('light' in t.dataset) { state.lit[t.id] = t.checked; refresh(); }
    if (t.id === 'grid') { state.grid = t.checked; refresh(); }
    if (t.id === 'furniture') { state.furniture = t.checked; refresh(); }
    settings.save(); showDesign();
  });
  // Styled dropdowns open on an arrow key, so step the choice here. Alt+Down still opens the list.
  document.addEventListener('keydown', (e) => {
    const t = e.target, step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step || t.tagName !== 'SELECT' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    let i = t.selectedIndex + step; while (t.options[i]?.hidden || t.options[i]?.disabled) i += step;
    if (i >= 0 && i < t.options.length) { t.selectedIndex = i; t.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  let kept = null; // the right dormer's angle when it was last turned off. It starts at the angle of the others.
  $('#rightDormer').addEventListener('change', (e) => {
    state.rightDormer = e.target.checked;
    if (state.rightDormer) state.rightAngle = kept ?? state.dormerAngle; else kept = state.rightAngle;
    rebuildSoon();
  });
  for (const id of ['dormerAngle', 'rightAngle', 'maxHeight']) $('#' + id).addEventListener('input', (e) => {
    state[id] = +e.target.value;
    rebuildSoon(id === 'maxHeight' ? reframe : null);
  });
}
// Where labels would cover each other, the smaller room's label waits until you zoom in.
function declutter() {
  if (!labels.visible) return;
  const p = camera.projectionMatrix.elements, v = new THREE.Vector3(), placed = [];
  for (const s of labels.children.filter((s) => String(s.userData.floor) === state.level).sort((a, b) => b.userData.area - a.userData.area)) {
    v.copy(s.position).project(camera);
    const b = { x: v.x, y: v.y, w: s.scale.x * p[0], h: s.scale.y * p[5] };
    s.visible = v.z < 1 && !placed.some((q) => Math.abs(q.x - b.x) < (q.w + b.w) * 0.44 && Math.abs(q.y - b.y) < (q.h + b.h) * 0.36);
    if (s.visible) placed.push(b);
  }
}
function resize() { if (state.view === '3d' || walk.on) frame(); else setView(state.view); }
addEventListener('resize', resize);
renderer.domElement.addEventListener('webglcontextrestored', redraw);
controls.addEventListener('change', redraw); // zooming moves the camera at once, before the next frame
controls.addEventListener('start', () => { flight = null; framed = false; });

let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; lighting.next(); walk.tick(dt, state.options.doors);
  if (waiting) { rebuild(); afterRebuild?.(); }
  if (flight) {
    flight.t = still ? 1 : Math.min(1, flight.t + dt / 0.9); const k = flight.t * flight.t * (3 - 2 * flight.t);
    camera.position.lerpVectors(flight.p0, flight.p1, k); controls.target.lerpVectors(flight.t0, flight.t1, k); if (flight.t >= 1) flight = null;
  }
  if (!walk.on) { controls.update(); card.tick(); arrange.tick(); if (opener.tick(dt)) redraw(); }
  if (!drawn) { drawn = true; camera.updateMatrixWorld(); declutter(); card.place(); const hidden = walk.on ? unseen(house, camera) : state.level === 'all' && !state.lightTest ? indoors(house, camera) : []; for (const g of hidden) g.visible = false; lighting.render(renderer, scene, camera); for (const g of hidden) g.visible = true; if (lighting.behind) redraw(); }
  lighting.left = Infinity;
});

// Walking around uses the same camera with a wider, closer view, and every part of the house at once.
const walk = createWalk({ house, materials, renderer, lights: [[sun, 1.5], [sky, 2.7]], scene, camera: persp, canvas: renderer.domElement, bar: $('#walkbar'), hint: $('#hint'), redraw, calm: still, enter: () => setView('walk'), leave: () => setView('3d', true), opener });
let panelWasOpen = false;
function showPanel(open) { document.body.classList.toggle('closed', !open); const b = $('#toggle'); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Hide panel' : 'Show panel'; }
function lens(fov, near) { persp.fov = fov; persp.near = near; frame(); }
function startWalk() {
  if (walk.on) return; finish(); const from = VIEWS[state.view] ? 'all' : state.level; flight = null; useCamera(persp); controls.enabled = false; document.activeElement?.blur();
  opener.close(); state.view = 'walk'; walk.start(from); panelWasOpen = !document.body.classList.contains('closed'); showPanel(false); lens(64, 0.12); rebuild();
}
function stopWalk() {
  if (!walk.on) return false; walk.stop(); controls.enabled = true; state.view = '3d'; if (panelWasOpen) showPanel(true); lens(38, 0.5); rebuild(); return true;
}

const shared = settings.shared(location.hash), own = settings.saved()?.layout; if (shared && own) shared.layout ||= own; if (shared) history.replaceState(null, '', location.pathname + location.search); // so a refresh keeps what is changed next
addEventListener('hashchange', () => { if (settings.shared(location.hash)) location.reload(); }); // a link pasted into an open page
buildPrograms([...FIRST.map((k) => materials[k]), ...Object.values(materials.blend).map((b) => b.mat)]); ui(); settings.load(shared ?? undefined); Object.values(settings.sections).forEach(showSettings);
for (const p of Object.keys(PAINTS)) if (!['windowTrim', 'frameIn'].includes(p)) paint(p, state.colors[p]); // the brick and the windows paint these
layTile(); designPanel(); if (shared) { keepShared(); settings.save(); } showDesign(); arrange.load(state.layout, shared && own); rebuild(); frame(); setView(state.view, true); fill();
window.home3d = { state, setView, setLevel, rebuild, look, paint, layTile, OPTIONS, COLORS, dormers: { STYLES, DRESSING, LOOKS, DORMER_COLORS, look: setLook, color: setDormerColor, apply: () => { paintDormers(); rebuild(); } }, designs: { all: DESIGNS.flatMap((g) => g.designs), pick: pickDesign }, get camera() { return camera; }, controls, scene, renderer, redraw, walk, card, opener, arrange, house, lighting, finish };
