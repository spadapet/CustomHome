import * as THREE from 'three';
import { BAYS, BAY_HALVES, BAY_SILLS, BRICK, FLOOR2, HEEL, PLATE2, ownWalls } from './plan.js';
import { gableTrim } from './windowtrim.js';

// Wall materials. `art` is the drawing in siding.js, `colors` the list in DORMER_COLORS, `relief` the raised pieces and how far
// they stand out, and `trim` the trim color that suits the style until one is picked.
export const STYLES = {
  stucco: { group: 'Stucco', name: 'Smooth stucco', art: 'stucco', colors: 'paint', rough: 1 },
  stuccoBoards: { group: 'Stucco', name: 'Stucco with vertical wood trim', art: 'stucco', colors: 'paint', rough: 1, relief: 'boards', out: 0.08, trim: 'Cream' },
  tudor: { group: 'Stucco', name: 'Stucco with Tudor timbers', art: 'stucco', colors: 'paint', rough: 1, relief: 'timbers', out: 0.1, trim: 'Dark walnut' },
  straightTudor: { group: 'Stucco', name: 'Stucco with straight timbers', art: 'stucco', colors: 'paint', rough: 1, relief: 'timbers', straight: true, out: 0.1, trim: 'Dark walnut' },
  woodVertical: { group: 'Wood', name: 'Vertical wood boards', art: 'upright', colors: 'wood' },
  woodHorizontal: { group: 'Wood', name: 'Horizontal wood boards', art: 'planks', colors: 'wood' },
  woodBattens: { group: 'Wood', name: 'Wood board and batten', art: 'upright', colors: 'wood', relief: 'battens', out: 0.07 },
  shakes: { group: 'Wood', name: 'Wood shakes', art: 'shakes', colors: 'wood', rough: 1 },
  lap: { group: 'Fiber cement', name: 'Lap siding', art: 'lap', colors: 'paint' },
  battens: { group: 'Fiber cement', name: 'Board and batten', art: 'smooth', colors: 'paint', relief: 'battens', out: 0.07 },
  square: { group: 'Fiber cement', name: 'Straight shingles', art: 'square', colors: 'paint' },
  round: { group: 'Fiber cement', name: 'Fish scale shingles', art: 'round', colors: 'paint' },
  point: { group: 'Fiber cement', name: 'Diamond shingles', art: 'point', colors: 'paint' },
  panels: { group: 'Cement panel', name: 'Cement panels, open joints', art: 'cement', colors: 'cement', relief: 'joints', out: 0.015 },
  panelStrips: { group: 'Cement panel', name: 'Cement panels, trim strips', art: 'cement', colors: 'cement', relief: 'strips', out: 0.06 },
  cut: { group: 'Stone', name: 'Cut stone', art: 'cut', colors: 'stone', rough: 0.95 },
  ledge: { group: 'Stone', name: 'Stacked ledgestone', art: 'ledge', colors: 'stone', rough: 0.95 },
  field: { group: 'Stone', name: 'Fieldstone', art: 'field', colors: 'stone', rough: 0.95 },
  slabs: { group: 'Stone', name: 'Smooth stone blocks', art: 'slabs', colors: 'stone', rough: 0.9 },
  brick: { group: 'Brick', name: 'Brick', art: 'brick', colors: 'brick', rough: 0.95 },
  longBrick: { group: 'Brick', name: 'Long thin brick', art: 'longBrick', colors: 'brick', rough: 0.95 },
  endBrick: { group: 'Brick', name: 'Stacked upright brick', art: 'endBrick', colors: 'brick', rough: 0.95 },
  seams: { group: 'Metal', name: 'Standing seam metal', art: 'smooth', colors: 'metal', rough: 0.45, metal: 0.2, relief: 'seams', out: 0.12 },
  flatlock: { group: 'Metal', name: 'Flat metal panels, staggered', art: 'flatlock', colors: 'metal', rough: 0.5, metal: 0.2 },
  lozenge: { group: 'Metal', name: 'Metal diamonds', art: 'lozenge', colors: 'metal', rough: 0.5, metal: 0.2 },
  corrugated: { group: 'Metal', name: 'Corrugated metal', art: 'corrugated', colors: 'metal', rough: 0.45, metal: 0.2 },
  metalPanels: { group: 'Metal', name: 'Large metal panels', art: 'smooth', colors: 'metal', rough: 0.45, metal: 0.2, relief: 'joints', out: 0.015 },
  steel: { group: 'Metal', name: 'Weathered steel panels', art: 'rust', colors: 'steel', rough: 0.95, relief: 'joints', out: 0.015 },
  printed: { group: 'Metal', name: 'Wood-look aluminum, horizontal', art: 'printed', colors: 'wood', rough: 0.7 },
  printedUp: { group: 'Metal', name: 'Wood-look aluminum, vertical', art: 'printedUp', colors: 'wood', rough: 0.7 },
  slate: { group: 'Slate and tile', name: 'Slate shingles', art: 'square', colors: 'slate', rough: 0.85 },
  slateRound: { group: 'Slate and tile', name: 'Fish scale slate', art: 'round', colors: 'slate', rough: 0.85 },
  terracotta: { group: 'Slate and tile', name: 'Terracotta panels', art: 'terracotta', colors: 'clay', rough: 0.9 },
  glazed: { group: 'Slate and tile', name: 'Glazed tile', art: 'glazed', colors: 'glaze', rough: 0.3, shine: 0.05 },
  porcelain: { group: 'Slate and tile', name: 'Large porcelain panels', art: 'veined', colors: 'porcelain', rough: 0.4, shine: 0.015, relief: 'joints', out: 0.015 },
  vinylLap: { group: 'Vinyl and composite', name: 'Vinyl lap siding', art: 'lap', colors: 'paint' },
  vinylBattens: { group: 'Vinyl and composite', name: 'Vinyl board and batten', art: 'smooth', colors: 'paint', relief: 'battens', out: 0.07 },
  vinylShakes: { group: 'Vinyl and composite', name: 'Vinyl shakes', art: 'shakes', colors: 'paint' },
  vinylRound: { group: 'Vinyl and composite', name: 'Vinyl fish scales', art: 'round', colors: 'paint' },
  composite: { group: 'Vinyl and composite', name: 'Composite boards, vertical', art: 'upright', colors: 'wood' },
};

// Window trim by group. Those in `OWN` are drawn here, and the others by `windowtrim.js`, like the same ones around the windows in the brick. `BESIDE` has the ones with something at the sides.
export const WINDOW_GROUPS = {
  Stone: { surround: 'Stone all around', quoin: 'Stone all around, stepped sides', keystone: 'Keystone', voussoir: 'Fanned stone blocks', cap: 'Stone with a stepped cap', joints: 'Separate stone blocks', lintel: 'Plain stone above and below', slim: 'Slim stone above and below', sill: 'Stone sill only' },
  Boards: { flat: 'Flat boards', craftsman: 'Craftsman', crown: 'Crown', dentil: 'Crown with dentils', peak: 'Low peak', pediment: 'Pediment', layered: 'Layered frame' },
  'Beams and thin lines': { beam: 'Heavy beam', strapped: 'Heavy beam with iron straps', timber: 'Heavy beam and posts', box: 'Thin raised frame', ledge: 'Thin ledge' },
};
const OWN = ['craftsman', 'keystone', 'pediment'], BESIDE = new Set([...OWN, 'surround', 'quoin', 'flat', 'crown', 'dentil', 'peak', 'layered', 'timber']);

// The other choices, in the order the panel shows them.
export const DRESSING = {
  decor: ['Gable decoration', { none: 'None', truss: 'Timber truss', arch: 'Arched timber truss', sunburst: 'Sunburst', vent: 'Louvered vent', louver: 'Narrow vent', pane: 'Narrow window', slot: 'Tall vent, left dormer only', slots: 'Tall vents', round: 'Round window', star: 'Star' }],
  eaves: ['Under the gable eaves', { none: 'Plain', brackets: 'Timber brackets', dentils: 'Dentil blocks', scallops: 'Scalloped edge' }],
  band: ['Band below the gable', { third: 'Dormer above the garage only', all: 'All dormers', none: 'None' }],
  corners: ['Corners', { none: 'Plain', boards: 'Corner boards', quoins: 'Corner blocks' }],
  window: ['Window trim', { plain: 'Plain', ...Object.assign({}, ...Object.values(WINDOW_GROUPS)) }],
  shutters: ['Shutters', { none: 'None', louvered: 'Louvered', paneled: 'Paneled', planks: 'Board and batten' }],
};
const PLAIN = { gable: 'same', left: 'same', middle: 'same', decor: 'none', eaves: 'none', band: 'none', corners: 'none', window: 'plain', shutters: 'none', boxes: false };

// Ready-made looks by group: a name, the choices, and a color for each part that is used. Null is the color that suits the walls.
// The "No repainting" groups use only materials and trim colors that come without paint or in a factory finish.
const UPKEEP = 'Stucco, wood and fiber cement', STONE = 'No repainting: stone and brick', METAL = 'No repainting: metal', TILE = 'No repainting: slate and tile', VINYL = 'No repainting: vinyl and composite';
const BY_GROUP = {
  'As on the blueprint': {
  blueprint: ['Stone and narrow windows', { walls: 'cut', decor: 'pane' }, { walls: 'Limestone', trim: 'Same as the roof trim' }],
  },
  [UPKEEP]: {
  plan: ['Stucco', { walls: 'stucco', band: 'third' }, { walls: 'Linen', trim: null }],
  farmhouse: ['Modern farmhouse', { walls: 'battens', decor: 'vent', band: 'all', corners: 'boards' }, { walls: 'Bright white', trim: 'Bright white' }],
  craftsman: ['Craftsman', { walls: 'lap', gable: 'shakes', decor: 'truss', eaves: 'brackets', band: 'all', corners: 'boards', window: 'craftsman' }, { walls: 'Sage', gable: 'Cedar', trim: 'Soft white' }],
  tudor: ['Tudor', { walls: 'tudor', eaves: 'brackets' }, { walls: 'Soft white', trim: 'Dark walnut' }],
  lodge: ['Mountain lodge', { walls: 'ledge', gable: 'woodVertical', decor: 'arch', eaves: 'brackets', band: 'all', window: 'craftsman' }, { walls: 'Warm gray blend', gable: 'Cedar', trim: 'Walnut' }],
  hill: ['Texas hill country', { walls: 'cut', gable: 'woodBattens', decor: 'star', band: 'all', window: 'craftsman', shutters: 'planks' }, { walls: 'Limestone', gable: 'Honey oak', trim: 'Walnut', shutters: 'Walnut' }],
  coastal: ['Coastal', { walls: 'shakes', decor: 'round', band: 'all', corners: 'boards', window: 'craftsman', shutters: 'paneled', boxes: true }, { walls: 'Silver gray', trim: 'Bright white', shutters: 'Slate blue' }],
  victorian: ['Victorian', { walls: 'lap', gable: 'round', decor: 'sunburst', eaves: 'scallops', band: 'all', corners: 'boards', window: 'pediment' }, { walls: 'Dusty blue', gable: 'Pale yellow', trim: 'Soft white' }],
  french: ['French country', { walls: 'stucco', decor: 'round', eaves: 'dentils', band: 'all', corners: 'quoins', window: 'keystone', shutters: 'louvered', boxes: true }, { walls: 'Cream', trim: 'Soft white', shutters: 'Dusty blue' }],
  modern: ['Modern', { walls: 'panels', gable: 'woodHorizontal' }, { walls: 'Charcoal', gable: 'Natural pine', trim: 'Black' }],
  nordic: ['Nordic', { walls: 'woodVertical' }, { walls: 'Charred black', trim: 'Black' }],
  },
  [STONE]: {
  limestone: ['Limestone manor', { walls: 'slabs', decor: 'round', band: 'all', corners: 'quoins', window: 'keystone' }, { walls: 'Limestone', trim: 'Limestone' }],
  ranch: ['Hill country stone and bronze', { walls: 'cut', gable: 'seams', band: 'all', window: 'craftsman' }, { walls: 'Hill country blend', gable: 'Dark bronze', trim: 'Dark bronze' }],
  alpine: ['Ledgestone and copper', { walls: 'ledge', gable: 'seams', band: 'all' }, { walls: 'Warm gray blend', gable: 'Copper', trim: 'Copper' }],
  canyon: ['Rust ledgestone and black metal', { walls: 'ledge', gable: 'metalPanels', decor: 'truss' }, { walls: 'Rust blend', gable: 'Black', trim: 'Black' }],
  cottage: ['Fieldstone cottage', { walls: 'field', gable: 'slate', decor: 'round', band: 'all', window: 'keystone' }, { walls: 'Warm gray blend', gable: 'Gray blend', trim: 'Limestone' }],
  granite: ['Granite and zinc', { walls: 'slabs', gable: 'flatlock', band: 'all' }, { walls: 'Granite gray', gable: 'Zinc gray', trim: 'Zinc gray' }],
  matching: ['Brick to match the house', { walls: 'brick', band: 'all', eaves: 'dentils', window: 'keystone' }, { walls: 'Same as the house', trim: 'Same as the roof trim' }],
  georgian: ['House brick and limestone', { walls: 'brick', gable: 'slabs', decor: 'round', band: 'all', corners: 'quoins', window: 'keystone' }, { walls: 'Same as the house', gable: 'Limestone', trim: 'Limestone' }],
  whiteBrick: ['White brick, black trim', { walls: 'brick', window: 'craftsman', decor: 'vent', shutters: 'paneled' }, { walls: 'White', trim: 'Black', shutters: 'Black' }],
  longBrick: ['Long charcoal brick', { walls: 'longBrick', gable: 'printed' }, { walls: 'Charcoal', gable: 'Honey oak', trim: 'Black' }],
  endBrick: ['Stacked upright brick', { walls: 'endBrick' }, { walls: 'Cream', trim: 'Dark bronze' }],
  },
  [METAL]: {
  industrial: ['Industrial', { walls: 'seams' }, { walls: 'Dark bronze', trim: 'Same as the walls' }],
  whiteMetal: ['White metal farmhouse', { walls: 'seams', decor: 'vent', band: 'all', window: 'craftsman' }, { walls: 'White', trim: 'Bright white' }],
  zinc: ['Zinc panels', { walls: 'flatlock' }, { walls: 'Zinc gray', trim: 'Charcoal' }],
  diamonds: ['Zinc diamonds', { walls: 'lozenge', decor: 'round', band: 'all' }, { walls: 'Zinc gray', trim: 'Zinc gray' }],
  copper: ['Copper diamonds', { walls: 'lozenge', band: 'all' }, { walls: 'Copper', trim: 'Dark bronze' }],
  verdigris: ['Aged copper', { walls: 'seams', decor: 'round', band: 'all', window: 'craftsman' }, { walls: 'Aged copper', trim: 'Limestone' }],
  corten: ['Weathered steel', { walls: 'steel' }, { walls: 'Rust', trim: 'Black' }],
  barn: ['Corrugated barn', { walls: 'corrugated', gable: 'seams', decor: 'star', band: 'all', corners: 'boards' }, { walls: 'Silver', gable: 'Barn red', trim: 'Charcoal' }],
  aluminum: ['Wood-look aluminum', { walls: 'printed', gable: 'seams' }, { walls: 'Natural pine', gable: 'Black', trim: 'Black' }],
  blackMetal: ['Black metal and wood look', { walls: 'metalPanels', gable: 'printedUp' }, { walls: 'Black', gable: 'Cedar', trim: 'Black' }],
  },
  [TILE]: {
  slate: ['Blue-gray slate', { walls: 'slate', band: 'all', window: 'craftsman' }, { walls: 'Blue gray', trim: 'Zinc gray' }],
  storybook: ['Storybook slate and stone', { walls: 'cut', gable: 'slateRound', decor: 'round', eaves: 'scallops', band: 'all', corners: 'quoins', window: 'keystone', boxes: true }, { walls: 'Limestone', gable: 'Mixed blend', trim: 'Limestone' }],
  terracotta: ['Terracotta', { walls: 'terracotta' }, { walls: 'Terracotta', trim: 'Dark bronze' }],
  sandTerracotta: ['Sand terracotta and bronze', { walls: 'terracotta', gable: 'metalPanels', band: 'all' }, { walls: 'Sand', gable: 'Dark bronze', trim: 'Dark bronze' }],
  marble: ['White marble porcelain', { walls: 'porcelain' }, { walls: 'White marble', trim: 'Black' }],
  darkMarble: ['Dark porcelain and wood look', { walls: 'porcelain', gable: 'printed' }, { walls: 'Black marble', gable: 'Honey oak', trim: 'Black' }],
  greenTile: ['Green glazed tile', { walls: 'glazed', band: 'all' }, { walls: 'Bottle green', trim: 'Dark bronze' }],
  },
  [VINYL]: {
  vinylFarmhouse: ['Vinyl farmhouse', { walls: 'vinylBattens', gable: 'vinylShakes', decor: 'vent', band: 'all', corners: 'boards' }, { walls: 'Bright white', gable: 'Bright white', trim: 'Bright white' }],
  vinylCraftsman: ['Vinyl craftsman', { walls: 'vinylLap', gable: 'vinylShakes', decor: 'truss', eaves: 'brackets', band: 'all', corners: 'boards', window: 'craftsman' }, { walls: 'Sage', gable: 'Khaki', trim: 'Soft white' }],
  vinylCoastal: ['Vinyl coastal', { walls: 'vinylShakes', gable: 'vinylRound', decor: 'round', band: 'all', corners: 'boards', window: 'craftsman', shutters: 'louvered' }, { walls: 'Pale blue', gable: 'Pale gray', trim: 'Bright white', shutters: 'Navy' }],
  composite: ['Composite and stone', { walls: 'slabs', gable: 'composite', band: 'all' }, { walls: 'Light gray', gable: 'Chestnut', trim: 'Charcoal' }],
  },
};
export const LOOKS = Object.fromEntries(Object.entries(BY_GROUP).flatMap(([group, looks]) => Object.entries(looks).map(([id, [name, choices, colors]]) => [id, { group, name, choices: { ...PLAIN, ...choices }, colors }])));

// Heights: ends of the walls, and the bottom of the band.
const Z1 = 9.68, Z2 = PLATE2 - 0.03, BAND = FLOOR2 + 8.2, TRIM = 'dormerTrim';

// Draws the raised pieces of the dormers. `bays` lists each dormer's sides, front, the edge of its roof, and gable slope. `ov` is how far that roof reaches past its sides.
export function dormers(B, bays, d, { ov, deck }) {
  // S and H are the bottom and top of the window, and C half its width. With plain trim they include its dark casing. `deep` is from the wall's face to the window.
  const e = d.window === 'plain' ? 0.2 : 0;
  const sites = bays.map(({ bay: [x1, x2], front, edge, slope }, i) => ({ S: FLOOR2 + BAY_SILLS[i] - e, H: FLOOR2 + 8 + e, C: BAY_HALVES[i] - (e && 0.035), half: BAY_HALVES[i], deep: BRICK + BAYS[i], m: (x1 + x2) / 2, W: (x2 - x1) / 2, y: front, F: edge - front - 0.1, slope }));
  // The choices for each dormer, with the materials of its walls and gable.
  const own = sites.map((_, i) => { const clad = ownWalls(d, i); return clad ? { ...d, walls: d[['left', 'middle'][i]], gable: 'same', clad, face: clad } : { ...d, clad: 'clad', face: 'gable' }; });
  B.section('dormer walls', [sites.map(({ m, W, y, S, H, C }) => [m, W, y, S, H, C]), d.walls, d.band, d.corners, d.window, d.shutters, d.boxes && [1, deck], d.gable !== 'same' && d.gable !== d.walls, d.left, d.middle], () => {
    sites.forEach((D, i) => { const p = pen(B, 'f2', D), c = own[i], walls = STYLES[c.walls]; wallRelief(p, D, walls, c); dress(B, p, D, walls.out ?? 0, c, i === 2, deck); });
  });
  B.section('dormer gables', [sites, d.gable === 'same' ? d.walls : d.gable, d.decor, d.eaves, d.window === 'pediment', d.left, d.middle, d.decor === 'slot' && d.walls], () => {
    sites.forEach((D, i) => {
      const c = own[i], gable = STYLES[c.gable] ?? STYLES[c.walls];
      const G = { ...D, apex: PLATE2 + HEEL + 0.06 + (D.W + ov) * D.slope - 0.374 * Math.hypot(1, D.slope) + 0.03 }; G.tall = G.apex - Z2;
      const p = pen(B, 'roof', G); gableRelief(p, G, gable, c.face); decorate(p, G, gable.out ?? 0, d, i); if (d.window === 'pediment') pediment(p, D);
    });
  });
}

// Drawing helpers for one dormer. x is measured from its middle, and depth from the wall face.
function pen(B, g, D) {
  const { m, W, y } = D;
  const p = {
    box: (mat, x1, x2, d1, d2, z1, z2) => B.box(g, mat, m + x1, m + x2, y + d1, y + d2, z1, z2),
    shape: (mat, pts, d1, d2) => B.prism(g, mat, pts.map(([x, z]) => [m + x, z]), y + d1, y + d2),
    // A straight bar `w` wide between two points on the face.
    bar: (mat, [ax, az], [bx, bz], w, d1, d2) => { const l = Math.hypot(bx - ax, bz - az), u = (-(bz - az) / l) * (w / 2), v = ((bx - ax) / l) * (w / 2); p.shape(mat, [[ax - u, az - v], [bx - u, bz - v], [bx + u, bz + v], [ax + u, az + v]], d1, d2); B.grainAlong(g, mat, [(bx - ax) / l, (bz - az) / l]); },
    both: (f) => { f(-1); f(1); },
    // Boxes given by the distance out from the middle, on each side.
    pair: (mat, a, b, ...rest) => { p.box(mat, a, b, ...rest); p.box(mat, -b, -a, ...rest); },
    // A level piece across the front that turns the corners.
    wrap: (mat, d, z1, z2, back = -0.7) => p.box(mat, -W - d, W + d, back, d, z1, z2),
    place: (mat, geo, x, d, z, smooth) => B.place(g, mat, geo, m + x, y + d, z, smooth),
    slab: (mat, x, z, outer, inner, d1, d2) => {
      const s = new THREE.Shape(outer.map(([a, b]) => new THREE.Vector2(a, b))); if (inner) s.holes.push(new THREE.Path(inner.map(([a, b]) => new THREE.Vector2(a, b))));
      p.place(mat, new THREE.ExtrudeGeometry(s, { depth: d2 - d1, bevelEnabled: false }), x, d1, z, false);
    },
  };
  return p;
}
const circle = (r, from = 0, to = 2 * Math.PI, n = 36) => Array.from({ length: n }, (_, i) => { const a = from + ((to - from) * i) / (to - from > 6 ? n : n - 1); return [r * Math.cos(a), r * Math.sin(a)]; });
const spread = (W, r, step) => { const n = Math.round((W - r) / step); return Array.from({ length: 2 * n + 1 }, (_, i) => ((i - n) * (W - r)) / n); };

const RIBS = { boards: { mat: TRIM, r: 0.1, step: 1.3 }, battens: { r: 0.07, step: 1 }, seams: { r: 0.028, step: 1.33 } };
const EDGE = { none: 0, boards: 0.45, quoins: 1.05 };

function wallRelief(p, { W, S, H, C }, { relief, out, straight }, d) {
  const ribs = RIBS[relief], edge = EDGE[d.corners];
  if (ribs) {
    const { r, step, mat = d.clad } = ribs, put = (m, x, e, o) => { if (Math.abs(x) - r < C) { p.box(m, x - e, x + e, -0.02, o, Z1, S); p.box(m, x - e, x + e, -0.02, o, H - 0.02, Z2); } else p.box(m, x - e, x + e, -0.02, o, Z1, Z2); };
    for (const x of spread(W, r, step)) if (Math.abs(x) + r < W - edge + (edge ? 0 : 1)) { put(d.clad + 'Shade', x, r + 0.022, 0.012); put(mat, x, r, out); }
    if (!edge) p.both((s) => { const x = s * W; p.box(mat, Math.min(x - s * 0.02, x + s * out), Math.max(x - s * 0.02, x + s * out), -0.2, out, Z1, Z2); });
  } else if (relief === 'timbers') {
    const w = 0.36, mid = (S + H) / 2, o = out;
    p.wrap(TRIM, o, H, H + w); p.box(TRIM, -W, W, -0.02, o, S - w, S);
    p.both((s) => {
      const x = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], a = C + w, b = W - w;
      p.box(TRIM, ...x(W - w, W + o), -0.5, o, Z1, Z2); p.box(TRIM, ...x(C, C + w), -0.02, o, Z1, H); p.box(TRIM, ...x(1.0, 1.0 + w), -0.02, o, Z1, S - w);
      if (straight) return;
      p.box(TRIM, ...x(a, b), -0.02, o, mid - w / 2, mid + w / 2);
      p.bar(TRIM, [s * a, S + 0.12], [s * b, mid - w / 2 - 0.12], w * 0.8, -0.02, o - 0.012); p.bar(TRIM, [s * b, mid + w / 2 + 0.12], [s * a, H - 0.12], w * 0.8, -0.02, o - 0.012);
    });
  } else if (relief) {
    const strip = relief === 'strips', mat = strip ? TRIM : d.clad + 'Shade', r = strip ? 0.09 : 0.022, mid = (S + H) / 2, off = strip ? r : 0;
    for (const z of [S - off, H + off]) p.wrap(mat, out, z - r, z + r);
    p.pair(mat, C - r + off, W + out, -0.7, out - 0.002, mid - r, mid + r);
    p.pair(mat, C + off - r, C + off + r, -0.02, out, Z1, Z2); p.box(mat, -r, r, -0.02, out, Z1, S); p.box(mat, -r, r, -0.02, out, H, Z2);
    if (strip && !edge) p.pair(mat, W - 2 * r, W + out, -0.5, out, Z1, Z2);
  }
}

// Gable pieces run up behind the edge boards.
function gableRelief(p, { W, H, C, slope, apex, tall }, { relief, out, straight }, face) {
  const top = (x) => apex - Math.abs(x) * slope, reach = (z) => (apex - z) / slope, ribs = RIBS[relief];
  const rib = (mat, x, r, o, z1 = Z2) => p.shape(mat, [[x - r, z1], [x + r, z1], [x + r, top(x + r)], ...(Math.abs(x) < r ? [[0, apex]] : []), [x - r, top(x - r)]], -0.02, o);
  const level = (mat, z, r, o) => p.shape(mat, [[-Math.min(W, reach(z - r)), z - r], [Math.min(W, reach(z - r)), z - r], [Math.min(W, reach(z + r)), z + r], [-Math.min(W, reach(z + r)), z + r]], -0.02, o);
  if (ribs) for (const x of spread(W, ribs.r, ribs.step)) { rib(face + 'Shade', x, ribs.r + (Math.abs(x) + ribs.r + 0.03 < W ? 0.022 : 0), 0.012); rib(ribs.mat ?? face, x, ribs.r, out); }
  else if (relief === 'timbers') {
    const w = Math.min(0.36, tall * 0.09), z = Z2 + tall * 0.46, r = w / 2, foot = Z2 + 0.3;
    p.box(TRIM, -W, W, -0.02, out, Z2, foot);
    if (straight) { p.both((s) => { for (const x of [1.18, C + 0.18]) if (top(x + 0.18) > foot + 0.3) rib(TRIM, s * x, 0.18, out - 0.012, foot); }); return; } // in line with the posts around the window
    level(TRIM, z, r, out);
    p.both((s) => p.bar(TRIM, [s * W, top(W) - r * 1.2], [0, apex - r * 1.2], w * 1.5, -0.02, out - 0.006));
    for (const x of spread(W, r, 1.5)) if (Math.abs(x) < reach(foot) - 0.6) { const end = Math.min(z - r, top(x)); if (end > foot + 0.3) p.box(TRIM, x - r, x + r, -0.02, out - 0.012, foot, end); }
    p.box(TRIM, -r, r, -0.02, out - 0.012, z + r, apex - w); p.both((s) => p.bar(TRIM, [s * r, z + r], [s * reach(z) * 0.52, top(reach(z) * 0.52)], w * 0.9, -0.02, out - 0.018));
  } else if (relief) {
    const r = relief === 'strips' ? 0.09 : 0.022, mat = relief === 'strips' ? TRIM : face + 'Shade', rows = Math.max(1, Math.round((apex - H) / 3.3)), off = relief === 'strips' ? r : 0;
    for (let i = 1; i < rows; i++) { const z = H + (i * (apex - H)) / rows; if (reach(z) > 0.8) level(mat, z, r, out); }
    for (const x of [-C - off, 0, C + off]) rib(mat, x, r, out - 0.002);
  }
}

// Bands, corners, window trim, shutters and flower boxes.
function dress(B, p, D, out, d, third, deck) {
  const { W, S, H, C, deep } = D, lip = out ? out + 0.02 : 0.02, t = Math.max(0.1, out + 0.05), all = d.band === 'all', band = all || (third && d.band === 'third');
  if (band) {
    p.wrap(TRIM, lip + 0.07, BAND, 18.72, all ? -0.7 : -0.11); p.wrap(TRIM, lip + 0.11, 18.72, 19, all ? -0.7 : -0.11);
    if (all) p.wrap(TRIM, lip + 0.18, 19, PLATE2 + 0.05);
  }
  else if (d.gable !== 'same' && d.gable !== d.walls) p.wrap(d.clad + 'Shade', out + 0.03, Z2 - 0.05, Z2 + 0.03); // flashing where the materials meet
  if (d.corners === 'boards') p.pair(TRIM, W - 0.45, W + t - 0.02, -0.4, t - 0.02, Z1, Z2);
  if (d.corners === 'quoins') for (let i = 0, k = 0.8, n = Math.floor((Z2 - Z1) / k); i < n; i++) { const long = i % 2; p.pair(TRIM, W - (long ? 1.05 : 0.68), W + t, long ? -0.42 : -0.66, t, Z2 - (i + 1) * k + 0.05, Z2 - i * k); }
  const own = OWN.includes(d.window), a = C + (BESIDE.has(d.window) ? 0.3 : 0);
  if (d.window !== 'plain' && !own) gableTrim(B, D, d.window, (z) => out + (band && z > BAND ? 0.1 : 0));
  if (own) { // it goes back to the window's frame, so the wall isn't seen inside it
    p.pair(TRIM, C - 0.02, a, -deep, t, S, H); p.box(TRIM, -C, C, -deep, 0, H - 0.02, H + 0.01); p.box(TRIM, -C, C, -deep, 0, S - 0.16, S + 0.02); p.box(TRIM, -a - 0.14, a + 0.14, -0.02, t + 0.14, S - 0.16, S + 0.02); p.box(TRIM, -a, a, -0.02, t, S - 0.5, S - 0.16);
    const o = t + (band ? 0.09 : 0.03);
    if (d.window === 'craftsman') { p.box(TRIM, -a - 0.14, a + 0.14, -0.02, o, H - 0.02, H + 0.5); p.box(TRIM, -a - 0.26, a + 0.26, -0.02, o + 0.12, H + 0.5, H + 0.61); }
    if (d.window === 'keystone') { p.box(TRIM, -a, a, -0.02, o, H - 0.02, H + 0.52); p.shape(TRIM, [[-0.27, H - 0.14], [0.27, H - 0.14], [0.42, H + 0.7], [-0.42, H + 0.7]], -0.02, o + 0.12); }
    if (d.window === 'pediment') { p.box(TRIM, -a, a, -0.02, o, H - 0.02, H + 0.38); p.box(TRIM, -a - 0.25, a + 0.25, -0.02, o + 0.14, H + 0.38, H + 0.5); }
  }
  if (d.shutters !== 'none') p.both((s) => shutter(p, s > 0 ? a + 0.06 : -a - 1.42, 1.36, S + 0.2, H - 0.2, out, d.shutters));
  if (d.boxes && (!third || deck)) flowers(p, S - (own ? 0.55 : d.window === 'plain' ? 0.05 : 0.31));
}

function shutter(p, x, w, z1, z2, out, kind) {
  const M = 'shutter', q = x + w, b = out + 0.05, f = out + 0.13, e = 0.17, mid = z1 + (z2 - z1) * 0.42;
  p.box('shutterShade', x + 0.01, q - 0.01, -0.02, b, z1 + 0.01, z2 - 0.01);
  if (kind === 'planks') {
    for (let i = 0, k = w / 4; i < 4; i++) p.box(M, x + i * k + (i ? 0.018 : 0), x + (i + 1) * k - (i < 3 ? 0.018 : 0), b, f - 0.02, z1, z2);
    for (const z of [z1 + 0.75, z2 - 0.75]) p.box(M, x + 0.05, q - 0.05, f - 0.03, f + 0.05, z - 0.2, z + 0.2);
    return;
  }
  p.box(M, x, x + e, b, f, z1, z2); p.box(M, q - e, q, b, f, z1, z2); for (const [s, t] of [[z1, z1 + 0.28], [mid - 0.12, mid + 0.12], [z2 - 0.22, z2]]) p.box(M, x + e, q - e, b, f - 0.004, s, t);
  for (const [s, t] of [[z1 + 0.28, mid - 0.12], [mid + 0.12, z2 - 0.22]]) {
    if (kind === 'paneled') { p.box(M, x + e + 0.045, q - e - 0.045, b, f - 0.05, s + 0.045, t - 0.045); p.box(M, x + e + 0.14, q - e - 0.14, b, f - 0.012, s + 0.14, t - 0.14); continue; }
    for (let i = 0, n = Math.round((t - s) / 0.17), k = (t - s) / n; i < n; i++) p.place(M, new THREE.BoxGeometry(w - 2 * e, 0.025, 0.1).rotateX(0.6), x + w / 2, f - 0.05, s + (i + 0.5) * k, false);
  }
}

const POSIES = ['apple', 'pearl', 'rosy', 'pearl', 'rosy'];
function flowers(p, z) {
  const w = 2.75, deep = 0.8, z1 = z - 0.62; let n = 0; const any = () => { const v = Math.sin(++n * 12.9898) * 43758.5453; return v - Math.floor(v); }; // the same plants every time
  p.box(TRIM, -w, w, 0, deep, z1, z - 0.06); p.box(TRIM, -w - 0.06, w + 0.06, -0.02, deep + 0.06, z - 0.12, z);
  p.both((s) => p.box(TRIM, s * 2 - 0.09, s * 2 + 0.09, 0, deep * 0.7, z1 - 0.22, z1));
  const tuft = (mat, r, x, d, h) => p.place(mat, new THREE.IcosahedronGeometry(r, 0).rotateX(any() * 3).rotateY(any() * 3), x, d, h, r < 0.08);
  p.box('shrub', -w + 0.05, w - 0.05, 0.1, deep - 0.05, z, z + 0.08);
  for (let i = 0; i < 22; i++) { const x = -w + 0.12 + (i * (2 * w - 0.24)) / 21, l = 0.12 + any() * 0.42; for (let h = 0; h < l; h += 0.065) tuft('shrub', 0.075 - h * 0.05, x + (any() - 0.5) * 0.07, deep + 0.04 + any() * 0.05, z + 0.08 - h); } // trailing strands
  for (let i = 0; i < 90; i++) {
    const x = (any() * 2 - 1) * (w - 0.1), crest = 0.3 + 0.12 * Math.sin(x * 3.1) + 0.06 * Math.sin(x * 7.7), h = any() * crest;
    tuft('shrub', 0.09 + any() * 0.07, x, 0.15 + any() * (deep - 0.15), z + h);
    if (i % 2) tuft(POSIES[(i >> 1) % 5], 0.05 + any() * 0.028, x, 0.3 + any() * (deep - 0.2), z + 0.08 + crest * (0.75 + any() * 0.4));
  }
}

function pediment(p, { H, C }) {
  const a = C + 0.55, z = H + 0.5, rise = 1.15, w = 0.2;
  p.shape(TRIM, [[-a + 0.2, z], [a - 0.2, z], [0, z + rise - 0.1]], -0.02, 0.2);
  p.both((s) => p.bar(TRIM, [s * a, z + w / 2], [0, z + rise + w / 2], w, -0.02, 0.4));
}

// Gable ornament. Sizes follow the gable, which gets shorter with the dormer angle.
function decorate(p, { W, slope, apex, tall, F }, out, d, i) { // F: just behind the front edge boards
  const reach = (z) => (apex - z) / slope, k = Math.min(1, tall / 9.7), z0 = Z2 + tall * 0.38, face = out + 0.02;
  if (d.decor === 'truss' || d.decor === 'arch') {
    const w = 0.14 + 0.24 * k, r = w / 2, z = apex - tall * (d.decor === 'truss' ? 0.5 : 0.42), B1 = F - 0.3;
    p.shape(TRIM, [[-reach(z - r), z - r], [reach(z - r), z - r], [reach(z + r), z + r], [-reach(z + r), z + r]], B1, F); p.box(TRIM, -r, r, B1 - 0.02, F + 0.04, z - (d.decor === 'truss' ? w : 0), apex);
    if (d.decor === 'truss') p.both((s) => { const x = reach(z) * 0.5; p.bar(TRIM, [s * r, z + r], [s * x, apex - x * slope], w * 0.85, B1 + 0.02, F - 0.03); });
    else {
      const foot = apex - tall * 0.78, a = reach(foot), n = 24, rise = z - r - foot, at = (i, e) => { const t = -1 + (2 * i) / n; return [t * a, foot + (rise + e) * Math.sqrt(Math.max(0, 1 - t * t * 0.96)) - rise * 0.2 * t * t]; };
      const line = Array.from({ length: n + 1 }, (_, i) => at(i, 0)); p.shape(TRIM, [...line, ...line.toReversed().map(([x, h]) => [x, h - w])], B1 + 0.02, F - 0.02);
      p.both((s) => [0.3, 0.6].forEach((q) => { const x = s * reach(z) * q; p.box(TRIM, x - r * 0.7, x + r * 0.7, B1 + 0.03, F - 0.04, z, apex - Math.abs(x) * slope); }));
    }
  } else if (d.decor === 'sunburst') {
    const z = apex - tall * 0.52, r = 0.75 * k + 0.1, w = 0.13 + 0.12 * k;
    p.shape(TRIM, [[-reach(z - w), z - w], [reach(z - w), z - w], [reach(z), z], [-reach(z), z]], -0.02, face + 0.12);
    p.slab(TRIM, 0, z, circle(r, 0, Math.PI), null, -0.02, face + 0.12); p.slab(TRIM, 0, z, circle(r * 0.6, 0, Math.PI), null, 0, face + 0.18);
    const n = 13; for (let i = 1; i < n; i++) {
      const a = (Math.PI * i) / n, c = Math.cos(a), s = Math.sin(a), l = (apex - z) / (s + slope * Math.abs(c)), e = 0.06; // meets the roof edge
      p.shape(TRIM, [[c * r * 0.9 + s * 0.035, z + s * r * 0.9 - c * 0.035], [c * l + s * l * e, z + s * l - c * l * e], [c * l - s * l * e, z + s * l + c * l * e], [c * r * 0.9 - s * 0.035, z + s * r * 0.9 + c * 0.035]], -0.02, face + 0.07);
    }
  } else if (d.decor === 'vent') {
    const w = 0.35 + 0.6 * k, h = 0.5 + 1.5 * k, z = Z2 + 0.45 + tall * 0.12, e = 0.1 + 0.1 * k, outline = (g) => [[w + g, -g], ...circle(w + g, 0, Math.PI, 20).map(([x, y]) => [x, y + h]), [-w - g, -g]];
    p.slab('dark', 0, z, outline(0), null, -0.02, face); p.slab(TRIM, 0, z, outline(e), outline(0), -0.02, face + 0.14); p.box(TRIM, -w - e - 0.08, w + e + 0.08, -0.02, face + 0.2, z - e - 0.1, z - e + 0.02);
    for (let i = 0, n = Math.floor((h + w) / 0.2); i < n; i++) { const y = (i + 0.5) * 0.2, half = y > h ? Math.sqrt(Math.max(0, w * w - (y - h) ** 2)) : w; if (half > 0.1) p.place(TRIM, new THREE.BoxGeometry(2 * half, 0.03, 0.15).rotateX(0.65), 0, face + 0.05, z + y, false); }
  } else if (d.decor === 'louver' || d.decor === 'pane') { // 11 by 30 inches with its frame, and higher in the wing's gable, as drawn
    const w = 0.373, h = Math.min(2.33, tall * 0.4), z = Z2 + tall * (i < 2 ? 0.204 : 0.337), e = 0.087, edge = d.decor === 'pane' ? 'frame' : TRIM, n = Math.round(h / 0.17);
    p.box(d.decor === 'pane' ? 'glass' : 'dark', -w, w, -0.02, face, z, z + h); p.pair(edge, w, w + e, -0.02, face + 0.07, z - e, z + h + e); p.box(edge, -w, w, -0.02, face + 0.07, z + h, z + h + e); p.box(edge, -w, w, -0.02, face + 0.07, z - e, z);
    if (d.decor === 'pane') { p.box('frame', -w, w, -0.02, face + 0.03, z + h * 0.786 - 0.025, z + h * 0.786 + 0.025); p.box('frame', -0.025, 0.025, -0.02, face + 0.04, z, z + h); }
    else for (let j = 0; j < n; j++) p.place(TRIM, new THREE.BoxGeometry(2 * w, 0.025, 0.12).rotateX(0.65), 0, face + 0.02, z + ((j + 0.5) * h) / n, false);
  } else if (d.decor === 'slot' && i === 0 || d.decor === 'slots') { // the single one is painted like the main dormer walls when those are plain
    const mat = d.decor === 'slot' && ['stucco', 'smooth'].includes(STYLES[d.walls].art) ? 'clad' : TRIM, w = 0.25 + 0.3 * k, h = Math.min(4.8, tall * 0.42), z = Z2 + tall * 0.18, e = 0.12;
    p.box('dark', -w, w, -0.02, face, z, z + h); p.pair(mat, w - 0.01, w + e, -0.02, face + 0.12, z - e, z + h + e); p.box(mat, -w, w, -0.02, face + 0.12, z + h, z + h + e); p.box(mat, -w - e - 0.08, w + e + 0.08, -0.02, face + 0.2, z - e - 0.1, z);
    for (let j = 0, n = Math.round(h / 0.2); j < n; j++) p.place(mat, new THREE.BoxGeometry(2 * w, 0.03, 0.15).rotateX(0.65), 0, face + 0.05, z + ((j + 0.5) * h) / n, false);
  } else if (d.decor === 'round') {
    const r = 0.35 + 0.75 * k, e = 0.1 + 0.12 * k;
    p.slab('dark', 0, z0, circle(r), null, -0.02, face); p.slab('glass', 0, z0, circle(r), null, face, face + 0.02); p.slab(TRIM, 0, z0, circle(r + e), circle(r - 0.02), -0.02, face + 0.14);
    p.box('frame', -0.04, 0.04, 0, face + 0.05, z0 - r, z0 + r); p.box('frame', -r, r, 0, face + 0.05, z0 - 0.04, z0 + 0.04);
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, x = Math.sin(a) * (r + e / 2), z = z0 + Math.cos(a) * (r + e / 2); p.bar(TRIM, [x - Math.sin(a) * e, z - Math.cos(a) * e], [x + Math.sin(a) * e, z + Math.cos(a) * e], 0.2 + 0.1 * k, -0.02, face + 0.2); }
  } else if (d.decor === 'star') {
    const r = 0.45 + 0.95 * k, pts = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.4 : r; return [q * Math.cos(a), q * Math.sin(a)]; });
    p.slab(TRIM, 0, z0, circle(r + 0.2), circle(r + 0.05), -0.02, face + 0.1);
    const f = pts.flatMap((a, i) => { const b = pts[(i + 1) % 10]; return [0, 0, 0.2, ...a, 0, ...b, 0]; }); p.place(TRIM, new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from(f), 3)), 0, face, z0, false);
  }
  const hyp = Math.hypot(1, slope), low = apex - 0.09; // underside of the front edge boards
  if (d.eaves === 'brackets') for (const [x, first] of [[0, true], [W * 0.52], [-W * 0.52], [W - 0.3], [0.3 - W]]) {
    if (Math.abs(x) < W - 0.4 && ['truss', 'arch'].includes(d.decor) || first && d.decor === 'sunburst') continue; // the ornament is there
    const r = 0.13, z = apex - (Math.abs(x) + (first ? 0 : r)) * slope, h = Math.min(1.15, tall * 0.3); if (z - h < Z2 - 0.6) continue;
    p.box(TRIM, x - r, x + r, -0.02, F, z - 0.26, z); p.box(TRIM, x - r, x + r, -0.02, out + 0.14, z - h, z - 0.26);
    p.place(TRIM, new THREE.BoxGeometry(2 * r - 0.04, 0.17, Math.hypot(0.4, h - 0.4)).rotateX(-Math.atan2(h - 0.4, 0.4)), x, 0.24, z - 0.2 - (h - 0.3) / 2, false);
  }
  if (d.eaves === 'dentils') p.both((s) => { const n = Math.floor((W * hyp) / 0.5); for (let i = 1; i < n; i++) { const x = (i * W) / n, h = 0.12, u = [1 / hyp, -slope / hyp], v = [-slope / hyp, -1 / hyp], q = [x, apex - x * slope]; p.shape(TRIM, [[-h, 0], [h, 0], [h, 0.34], [-h, 0.34]].map(([a, b]) => [s * (q[0] + a * u[0] + b * v[0]), q[1] + a * u[1] + b * v[1]]), -0.02, out + 0.2); } });
  if (d.eaves === 'scallops') p.both((s) => {
    const l = (W + 0.4) * hyp, n = Math.round(l / 0.56), r = l / n / 2, u = [1 / hyp, -slope / hyp], v = [-slope / hyp, -1 / hyp], at = (a, b) => [s * Math.max(0, a * u[0] + b * v[0]), low - (a / hyp) * slope + b * v[1]];
    const pts = [at(0, -0.1), at(l, -0.1)]; for (let i = n - 1; i >= 0; i--) for (let j = 0; j <= 6; j++) { const t = (j * Math.PI) / 6; pts.push(at((2 * i + 1) * r + r * Math.cos(t), 0.08 + r * Math.sin(t))); }
    p.shape(TRIM, pts, F - 0.07, F + 0.01);
  });
}
