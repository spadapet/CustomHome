import { shade } from './art.js';

// House colors for each dropdown, as they look on screen. The first in each list is the starting color, and names are used once per list.
// Bricks list the tones that are mixed at random, then the mortar.
const list = (...rows) => rows.map(([name, hex, base]) => ({ name, hex, base }));
const brick = (...rows) => rows.map(([name, mortar, ...tones]) => ({ name, mortar, tones }));
const grouped = (group, all) => all.map((c) => ({ ...c, group }));

const LIGHT = '#c9c4b8', GRAY = '#a09d97', DARK = '#6a6764';

// Floors list the main color, then how much the boards vary around it.
const floor = (...rows) => rows.map(([name, hex, vary]) => ({ name, hex, vary }));

// Every dropdown offers all of these, by family. A list can have its own shade of a color under the same name.
const PAINTS = list(
  ['Bright white', '#f2f1ed'], ['Soft white', '#e8e4da'], ['Linen', '#d9cdb8'], ['Ivory', '#e6dcc4'], ['Cream', '#cebea5'], ['Almond', '#dccfb6'],
  ['Sand', '#cdb995'], ['Sandstone', '#b9a78c'], ['Tan', '#a08765'], ['Khaki', '#a2946f'], ['Ochre', '#b98b45'],
  ['Light greige', '#c0bbae'], ['Greige', '#b5aa9b'], ['Mushroom', '#a3958a'], ['Taupe', '#857869'], ['Clay', '#8f7f6d'], ['Mocha', '#76604f'], ['Brown', '#5f4636'], ['Chocolate', '#4a372c'], ['Dark brown', '#3a291f'], ['Bronze', '#564738'], ['Dark bronze', '#352d26'],
  ['Pale gray', '#d3d3d0'], ['Light gray', '#b8b9b8'], ['Silver', '#b4b7b9'], ['Medium gray', '#8d8f90'], ['Slate gray', '#5f6468'], ['Charcoal', '#404346'], ['Black', '#242526'],
  ['Pale sage', '#b9bfa9'], ['Sage', '#8d9880'], ['Olive', '#69694b'], ['Forest green', '#36483b'], ['Hunter green', '#2f4438'],
  ['Pale blue', '#b7c5cc'], ['Dusty blue', '#7f95a3'], ['Slate blue', '#54697a'], ['Teal', '#33656a'], ['Navy', '#29384a'],
  ['Pale yellow', '#e3d5a1'], ['Rose', '#ad8577'], ['Terracotta', '#b0694b'], ['Copper', '#9a5a38'], ['Brick red', '#8c4636'], ['Barn red', '#7a3029'], ['Deep red', '#6f2f28'], ['Burgundy', '#4f2226'],
);
const WOODS = list(
  ['Natural maple', '#c1ac8d'], ['Natural pine', '#b39872'], ['White oak', '#b39a78'], ['Natural oak', '#9f8463'], ['Golden oak', '#a17e55'], ['Honey oak', '#936f48'], ['Teak', '#896b4c'], ['Natural cedar', '#936c4f'], ['Cedar', '#87624a'], ['Knotty alder', '#7f5d45'],
  ['Hickory', '#775b46'], ['Pecan', '#694c38'], ['Chestnut', '#644838'], ['Natural walnut', '#5f4c3f'], ['Walnut', '#4f3c2f'], ['Dark walnut', '#43332a'], ['Black walnut', '#322924'], ['Espresso', '#2c231e'], ['Ebony', '#211c19'],
  ['Natural cherry', '#835746'], ['Redwood', '#72493d'], ['Cherry', '#673d33'], ['Red mahogany', '#5a3229'], ['Mahogany', '#502e26'], ['Rosewood', '#3e2623'],
  ['Driftwood', '#8f8170'], ['Silver gray', '#a3a19b'], ['Weathered gray', '#7b7873'], ['Charred black', '#302e2d'],
);
// A whole dropdown: `special` colors that suit the material, then every paint and wood. `paint` and `wood` hold the list's own shades,
// `first` leads its group, and `make` adds what the material needs to the shared colors. Without `grain`, wood is only a color.
function full({ special = [], paint = [], wood = [], first, woodFirst, grain = true, make = (c) => c }) {
  const taken = new Set(special.map((c) => c.name));
  const family = (shared, own, more) => {
    const all = [...own.filter((c) => !shared.some((s) => s.name === c.name)), ...shared.map((s) => own.find((c) => c.name === s.name) ?? make(s))].filter((c) => !taken.has(c.name));
    return all.sort((a, b) => (b.name === first) - (a.name === first)).map((c) => ({ ...c, ...more }));
  };
  const paints = family(PAINTS, paint, { group: 'Paint' }), woods = family(WOODS, wood, grain ? { group: 'Wood', grain } : { group: 'Wood colors' });
  return [...special, ...(woodFirst ? [...woods, ...paints] : [...paints, ...woods])];
}
// One color as the slightly different tones that brick and stone are drawn with.
const toned = (c) => ({ ...c, mortar: shade(c.hex, 0.78), tones: [0.92, 1, 1.07].map((k) => shade(c.hex, k)) });
const masonry = (group, special) => full({ special: grouped(group, special), grain: false, make: toned });

// Andersen's window colors for each series, read from its swatch pictures on 12/27/2026. The first list is sold on every series.
// Where the inside differs from the outside, the 100 Series comes only in white, and the 400 Series in white or pine.
const andersen = (series, all, more) => grouped(`Andersen ${series}`, all).map((c) => ({ ...c, ...more })), WOODEN = { grain: true };
const OUTSIDE = [
  ...andersen('100, 400, A and E-Series', list(['Dark bronze', '#493f3d'], ['Black', '#323433'], ['White', '#f3f0e9'], ['Sandtone', '#b0a299'], ['Terratone', '#786a61'])),
  ...andersen('400, A and E-Series', list(['Canvas', '#faeed8'], ['Forest green', '#294a43'])),
  ...andersen('A and E-Series', list(['Cocoa bean', '#604c45'], ['Dove gray', '#b9bbb8'], ['Prairie grass', '#d1b397'], ['Red rock', '#80504c'])),
  ...andersen('E-Series', list(
    ['Colony white', '#ffffff'], ['Abalone', '#e8e3df'], ['Balsa white', '#eee8d8'], ['Maple syrup', '#f9eac9'], ['Harvest gold', '#f4d8a8'], ['Flagstone', '#dad1c0'], ['Pebble tan', '#a79788'], ['Carmel', '#a18579'],
    ['Hot chocolate', '#715e50'], ['Bourbon', '#644f34'], ['Acorn', '#5d4c38'], ['Coffee bean', '#61473a'], ['Sierra bronze', '#4c453f'], ['Clay canyon', '#954335'], ['Cardinal', '#ce1b2e'], ['Bing cherry', '#be1f24'], ['Fire engine red', '#af1329'], ['Cinnamon toast', '#682125'],
    ['Olive', '#8f9b87'], ['Sage', '#80815f'], ['Billiard green', '#536d50'], ['Moss', '#504d3a'], ['Mallard green', '#073b37'], ['Spearmint', '#cce9e5'], ['Aquamarine', '#7abfc4'], ['Patina', '#1b8883'],
    ['Sky blue', '#b3ced7'], ['Country blue', '#7995a1'], ['Blue denim', '#618ea3'], ['Watercolor blue', '#5f8da5'], ['Caribbean blue', '#4f8fa8'], ['Slate', '#536768'], ['Moody blue', '#005660'], ['Stormy blue', '#004566'],
    ['Harbor mist', '#a09fa4'], ['Yorktown pewter', '#7c7f84'], ['Smokey gray', '#81827d'], ['Mystic gray', '#766e6c'], ['Dark ash', '#514c50'],
    ['Clear anodized', '#dcdddf'], ['Champagne anodized', '#c9bb9e'], ['Light bronze anodized', '#9b824c'], ['Medium bronze anodized', '#9a751c'], ['Copper anodized', '#8a5b4b'], ['Dark bronze anodized', '#543b27'], ['Black anodized', '#323433'],
  )),
];
const INSIDE = [
  ...andersen('100, 400, A and E-Series', list(['White', '#f3f0e9'])),
  ...andersen('400, A and E-Series', list(['Pine', '#e9c68f']), WOODEN),
  ...andersen('A and E-Series paint', list(['Birch bark', '#f6f8ea'], ['Canvas', '#faeed8'], ['Sandtone', '#b0a299'], ['Terratone', '#786a61'], ['Dark bronze', '#493f3d'], ['Black', '#323433'], ['Cocoa bean', '#604c45'], ['Dove gray', '#b9bbb8'], ['Forest green', '#294a43'], ['Prairie grass', '#d1b397'], ['Red rock', '#80504c'])),
  ...andersen('A and E-Series wood', list(['Maple', '#e0bd91'], ['Oak', '#ab845f']), WOODEN),
  ...andersen('A and E-Series stain', list(['Clear coat', '#f7d48e'], ['Cinnamon', '#a66732'], ['Espresso', '#4b3121'], ['Honey', '#bd7935'], ['Mocha', '#7f4b21'], ['Russet', '#683623']), WOODEN),
  ...andersen('E-Series paint', list(['Anodized silver', '#bebfb9'])),
  ...andersen('E-Series wood', list(['Alder', '#b87e59'], ['Cherry', '#a87f5b'], ['Hickory', '#be926d'], ['Mahogany', '#a57359'], ['Mixed grain Douglas fir', '#bc9256'], ['Vertical grain Douglas fir', '#dbab73'], ['Walnut', '#775c42']), WOODEN),
  ...andersen('E-Series stain', list(['Autumn oak', '#d29847'], ['Golden hickory', '#bb792d'], ['Wheat', '#e4b34e']), WOODEN),
];

export const COLORS = {
  windowTrim: full({
    special: [{ name: 'Suits the style', suits: true }, { name: 'Same as roof trim', roof: true, hex: '#f0ede3' }, ...grouped('Stone', list(['Limestone', '#baa88c'], ['Pale limestone', '#d6cbb5'], ['Sandstone', '#bf9f74'], ['Travertine', '#c9b69b'], ['Granite gray', '#868787'], ['Bluestone', '#66737d']))],
    wood: list(['Natural cedar', '#a0683f'], ['Golden oak', '#ae7b41'], ['Cherry', '#74382a'], ['Walnut', '#553a28'], ['Espresso', '#2f221b']),
  }),
  brick: masonry('Brick', brick(
    ['Sand', '#c4b8a4', '#b9a184', '#ac9375', '#c5b094'],
    ['Taupe gray', '#aaa59b', '#8b867d', '#7d7871', '#96918a', '#857b73', '#6f6b66'],
    ['White', '#d9d6ce', '#e6e3dc', '#dedad2', '#ebe8e2'],
    ['Whitewashed', LIGHT, '#d8d0c4', '#c9b9aa', '#e0dad0', '#bfa796'],
    ['Cream', '#cfc6b4', '#dbcfb7', '#d2c4a8', '#e2d8c4'],
    ['Buff', '#c9bda6', '#c8b08a', '#bda27a', '#d2bd9a'],
    ['Tan', LIGHT, '#a98a68', '#9c7c5b', '#b59877'],
    ['Light gray', '#c6c5c1', '#b4b3b0', '#a7a6a4', '#c0bfbc'],
    ['Medium gray', '#adaca8', '#8a8a8a', '#7c7c7d', '#979796'],
    ['Blue gray', '#a9abac', '#74797e', '#676d73', '#82878b'],
    ['Charcoal', '#7f7d7a', '#4c4b4b', '#414142', '#585655'],
    ['Black', '#5a5958', '#2d2c2c', '#262626', '#363534'],
    ['Greige', '#bdb6aa', '#a39889', '#968b7c', '#b0a698'],
    ['Light greige', '#c6c2b6', '#b3aea1', '#a6a194', '#bfbaad'],
    ['Mushroom', '#b3aa9e', '#8f8072', '#827365', '#9b8d80'],
    ['Light brown', '#bdb09f', '#957356', '#87664a', '#a18064'],
    ['Rustic brown', '#c2b7aa', '#8d6d5c', '#7b5c4d', '#9d7e6c', '#6a4f43', '#ab9080'],
    ['Chestnut', GRAY, '#73503b', '#664533', '#805b45'],
    ['Dark brown', '#8d857c', '#4f3a2e', '#443127', '#5b4538'],
    ['Classic red', '#b9ae9f', '#8c4636', '#7e3c2e', '#985342'],
    ['Deep red', GRAY, '#6f2f28', '#622822', '#7c3a31'],
    ['Burgundy', DARK, '#54272a', '#492023', '#603034'],
    ['Rose', LIGHT, '#ad7b6b', '#a06f60', '#b98a7a'],
    ['Orange red', LIGHT, '#ab5f3f', '#9d5436', '#b76d4c'],
    ['Old Chicago blend', '#bfb5a6', '#99604c', '#c0a48c', '#7a4a3c', '#ad7b62', '#d0c0ae'],
    ['Autumn blend', '#a89d8e', '#8c5138', '#6b4030', '#a67650', '#54382d'],
  )),
  entry: full({ first: 'Dark walnut', woodFirst: true }),
  garage: full({ first: 'Soft white' }),
  frameIn: full({ special: INSIDE }),
  frame: full({
    special: OUTSIDE,
    paint: list(['Dark brown', '#311c11'], ['Medium gray', '#808284'], ['Slate blue', '#4d6172'], ['Navy', '#243243']),
    wood: list(['Natural wood', '#a1703f'], ['Chestnut', '#613c26'], ['Espresso', '#241a16'], ['Cherry', '#6e3325']),
  }),
  shingle: full({ grain: false, special: grouped('Shingles', list(
    ['Charcoal brown', '#3f3c39'], ['Black', '#262627'], ['Charcoal', '#3b3d40'], ['Pewter gray', '#66686a'], ['Light gray', '#8d8e8e'], ['Silver birch', '#a9a8a3'], ['Slate blue', '#4a5765'], ['Blue gray', '#6b7c8c'], ['Weathered wood', '#625a4e'], ['Driftwood', '#786c5c'],
    ['Taupe', '#6d6359'], ['Barkwood', '#51453a'], ['Dark brown', '#3a2d25'], ['Hickory', '#5c4331'], ['Cedar', '#80583a'], ['Desert tan', '#9c8768'], ['Hunter green', '#36473c'], ['Sage gray', '#6c7365'], ['Terracotta', '#8f5038'], ['Brick red', '#6b352c'], ['Burgundy', '#48292a'],
  )) }),
  // Sherwin-Williams paints, with the colors from the maker's own data.
  walls: full({ special: grouped('Sherwin-Williams', list(
    ['Accessible Beige SW 7036', '#d1c7b8'], ['Pure White SW 7005', '#edece6'], ['Alabaster SW 7008', '#edeae0'], ['Greek Villa SW 7551', '#f0ece2'], ['Creamy SW 7012', '#efe8db'], ['Shoji White SW 7042', '#e6dfd3'], ['Aesthetic White SW 7035', '#e3ddd3'], ['Antique White SW 6119', '#e8dcc6'],
    ['Natural Linen SW 9109', '#dfd3c3'], ['Wool Skein SW 6148', '#d9cfba'], ['Kilim Beige SW 6106', '#d7c5ae'], ['Balanced Beige SW 7037', '#c0b2a2'], ['Tony Taupe SW 7038', '#b1a290'],
    ['Agreeable Gray SW 7029', '#d1cbc1'], ['Worldly Gray SW 7043', '#cec6bb'], ['Repose Gray SW 7015', '#ccc9c0'], ['Mindful Gray SW 7016', '#bcb7ad'], ['Dovetail SW 7018', '#908a83'], ['Peppercorn SW 7674', '#585858'], ['Iron Ore SW 7069', '#434341'],
    ['Sea Salt SW 6204', '#cdd2ca'], ['Rainwashed SW 6211', '#c2cdc5'], ['Clary Sage SW 6178', '#acad97'], ['Evergreen Fog SW 9130', '#95978a'], ['Pewter Green SW 6208', '#5e6259'],
    ['Upward SW 6239', '#bfc9d0'], ['Rain SW 6219', '#abbebf'], ['Blustery Sky SW 9140', '#6f848c'], ['Naval SW 6244', '#2f3d4c'],
    ['Intimate White SW 6322', '#f0e1d8'], ['Abalone Shell SW 6050', '#dbc7bd'], ['Redend Point SW 9081', '#ae8e7e'], ['Afterglow SW 6667', '#f6cd8e'],
  )) }),
  floor: full({ first: 'Golden oak', woodFirst: true, make: (c) => ({ ...c, vary: WOODS.includes(c) ? 0.55 : 0.06 }), wood: floor(
    ['Golden oak', '#b3834c', 0.5], ['Red golden oak', '#aa6b39', 0.5], ['Natural hickory', '#b78f64', 1], ['Light hickory', '#c9ab84', 0.8], ['Honey hickory', '#b07c47', 0.9], ['Brown hickory', '#87613f', 0.9], ['Dark hickory', '#5a3f2b', 0.8],
    ['Natural maple', '#d2b791', 0.35], ['White oak', '#bda380', 0.45], ['Red oak', '#b07d5a', 0.5], ['Gunstock', '#8c5836', 0.5], ['Cherry', '#7d4329', 0.5], ['Chestnut', '#6f4a31', 0.6],
    ['Walnut', '#654a36', 0.7], ['Dark walnut', '#46321f', 0.6], ['Espresso', '#33251c', 0.5], ['Ebony', '#25211e', 0.4],
    ['Whitewashed', '#d3c9b8', 0.4], ['Greige oak', '#a59683', 0.5], ['Driftwood', '#8f8170', 0.6], ['Light gray oak', '#b0aca4', 0.45], ['Weathered gray', '#7d7871', 0.6], ['Charcoal oak', '#4a4846', 0.5],
  ) }),
  cabinets: full({
    first: 'Natural oak', woodFirst: true,
    wood: list(['Natural oak', '#92765a'], ['Honey oak', '#a87742'], ['Golden oak', '#94612f'], ['Cherry', '#7a4029'], ['Chestnut', '#6d452e'], ['Walnut', '#5b4130'], ['Dark walnut', '#3f2c20'], ['Espresso', '#2d211b'], ['Driftwood', '#8b7d6c'], ['Weathered gray', '#7d7871']),
    paint: list(['Cream', '#ddd0b5'], ['Almond', '#cfc0a4'], ['Charcoal', '#45484b'], ['Black', '#262728'], ['Burgundy', '#5a2a2b']),
  }),
  walk: full({ grain: false, special: grouped('Stone and concrete', list(
    ['Warm gray', '#9f907a', '#baa88c'], ['Light concrete', '#c3c1bb'], ['Concrete gray', '#a19f9a'], ['Dark concrete', '#74736f'], ['Limestone', '#d3c8b0'], ['Ivory', '#ded6c4'], ['Sandstone', '#c0a680'], ['Buff', '#cbb28a'], ['Tan', '#a68c6b'],
    ['Travertine', '#c9b69b'], ['Silver gray', '#b0b1b0'], ['Granite gray', '#868787'], ['Slate gray', '#5e6468'], ['Bluestone', '#66737d'], ['Charcoal', '#484a4c'], ['Black', '#2c2d2e'],
    ['Flagstone brown', '#7e6853'], ['Dark brown', '#54422f'], ['Brick red', '#8a4a39'], ['Terracotta', '#ab6a4b'], ['Rose', '#ad8577'], ['Sage gray', '#868d7c'],
  )) }),
};

// The outside of the fireplace. The first choice is a brick that stands out from the house color but is as warm or cool.
COLORS.brickFire = [{ name: 'Suits the house', suits: true }, { name: 'Same as the house', house: true }, ...COLORS.brick];
export function fireBrick({ hex, tones = [hex] }) {
  const mean = (all) => [1, 3, 5].map((i) => all.reduce((n, c) => n + parseInt(c.slice(i, i + 2), 16), 0) / all.length), light = ([r, g, b]) => (r + g + b) / 765, house = mean(tones);
  const names = house[0] - house[2] > 17 ? ['Rustic brown', 'Dark brown', 'Tan'] : ['Charcoal', 'Medium gray'], all = names.map((name) => COLORS.brick.find((c) => c.name === name));
  return all.find((c) => Math.abs(light(mean(c.tones)) - light(house)) > 0.15) ?? all.at(-1);
}

// Porch columns and dormers have their own shade of some colors.
const TRIM = {
  paint: list(
    ['Cream', '#c4b397'], ['Tan', '#b39b7b'], ['Taupe', '#8f8274'], ['Slate gray', '#666b70'], ['Charcoal', '#45484b'], ['Black', '#262728'],
  ),
  wood: list(
    ['Natural pine', '#b3946c'], ['Honey oak', '#997650'], ['Redwood', '#754c40'], ['Chestnut', '#674a38'], ['Walnut', '#543f32'], ['Dark walnut', '#3f3028'], ['Espresso', '#2f2521'], ['Driftwood', '#94877a'],
  ),
};
const ROOF_TRIM = { name: 'Same as the roof trim', roof: true, hex: '#f6f3ea' };

COLORS.roofTrim = full({ paint: TRIM.paint, grain: false, special: [{ name: 'Warm white', start: true, hex: ROOF_TRIM.hex }] });
COLORS.columns = full({ ...TRIM, special: [{ name: 'Suits the style', suits: true }, ROOF_TRIM] });

// Dormer colors, by kind of material. Stone lists its mortar, then the tones that are mixed at random.
const fits = (group, special) => full({ ...TRIM, special: grouped(group, special) });
export const DORMER_COLORS = {
  paint: full({ ...TRIM, first: 'Linen' }), wood: full({ ...TRIM, first: 'Cedar', woodFirst: true }),
  stone: masonry('Stone', brick(
    ['Limestone', '#cfc5b0', '#d8ccb2', '#cdbfa2', '#e0d6c0', '#c4b594'], ['Hill country blend', '#cabb9f', '#d9c7a0', '#c9a873', '#b98f5f', '#e2d6ba', '#a9835a'], ['Sandstone', '#b9a688', '#c2a274', '#b08c5e', '#cfb48b', '#9c7a52'],
    ['White', '#d2cec4', '#ece8df', '#e2ddd2', '#f1eee7', '#d6d0c3'], ['Warm gray blend', '#aaa294', '#9b9184', '#857b6f', '#b0a698', '#756c62', '#a58f76'], ['Light gray', '#cfcec9', '#b9b8b3', '#a8a7a3', '#c6c5c1', '#989794'],
    ['Granite gray', '#a4a4a2', '#7e7f80', '#6c6e70', '#929394', '#5d5f62'], ['Bluestone', '#9a9fa2', '#66737d', '#57646e', '#788690', '#4b5760'], ['Charcoal', '#6a6967', '#474747', '#3a3a3b', '#565655', '#2f3031'],
    ['Chestnut brown', '#9a8c78', '#6d5342', '#7d6550', '#5b4334', '#8f765c'], ['Rust blend', '#a5967f', '#9a5f3e', '#7c6a58', '#b78a5e', '#6b5a4d', '#8c7a66'],
  )),
  brick: [{ name: 'Same as the house', house: true }, ...COLORS.brick],
  cement: fits('Cement', list(
    ['Natural gray', '#a5a39e'], ['Light gray', '#c4c3be'], ['White', '#e6e4de'], ['Sand', '#c9b89b'], ['Taupe', '#8f8274'], ['Graphite', '#66686a'], ['Charcoal', '#4a4b4c'], ['Black', '#2a2a2b'],
    ['Terracotta', '#ad6a4c'], ['Rust', '#8a4b30'], ['Ochre', '#b98b45'], ['Sage', '#8d9880'], ['Slate blue', '#54697a'],
  )),
  metal: fits('Metal', list(
    ['Dark bronze', '#3c332b'], ['Black', '#2a2a2a'], ['Charcoal', '#494a4a'], ['Zinc gray', '#7f868a'], ['Silver', '#b4b8b9'], ['Copper', '#a05f3c'], ['Aged copper', '#7a9b8a'],
    ['White', '#e9e7e1'], ['Barn red', '#7a3029'], ['Forest green', '#36483b'], ['Slate blue', '#54697a'], ['Navy', '#29384a'],
  )),
  steel: fits('Weathered steel', brick(['Rust', '#4a2a1b', '#7d4429', '#965431', '#66361f', '#a8653c'], ['Dark rust', '#33211a', '#5a3526', '#6d402b', '#472a20', '#7a4c34'], ['Orange rust', '#5a3018', '#a35a2c', '#b86c37', '#8a4823', '#c47f49'])),
  slate: masonry('Slate', brick(
    ['Blue gray', '#2f3439', '#5a646d', '#4d565f', '#68727a', '#535a61'], ['Gray blend', '#37373a', '#6f7072', '#5f6063', '#818283', '#6a6763'], ['Charcoal', '#1f2022', '#414346', '#37393c', '#4c4e51', '#3b3b3c'],
    ['Gray green', '#33382f', '#68715f', '#5a6354', '#767e6c', '#656860'], ['Plum', '#352d30', '#675659', '#59494d', '#75646a', '#615a5c'], ['Mixed blend', '#33322f', '#5e666c', '#6b6f5e', '#6d5a5a', '#7a7874', '#7c6a56'],
  )),
  clay: fits('Clay', list(['Terracotta', '#ad6a4c'], ['Red clay', '#8a4a37'], ['Rust', '#7f492f'], ['Sand', '#c9b08c'], ['Cream', '#ddcfb4'], ['Light gray', '#bab7b0'], ['Gray', '#8b8883'], ['Charcoal', '#4c4a48'], ['Moss', '#7a7c62'])),
  glaze: fits('Glaze', list(['Bottle green', '#39523f'], ['Sage', '#86957c'], ['Teal', '#33656a'], ['Navy', '#26394f'], ['Dusty blue', '#7793a3'], ['White', '#eae8e1'], ['Cream', '#ddcfb0'], ['Honey', '#b07f3c'], ['Oxblood', '#642b28'], ['Charcoal', '#434649'], ['Black', '#26282a'])),
  porcelain: fits('Stone look', brick(['White marble', '', '#e7e5e0', '#8f8f90', '#a99a84'], ['Cream marble', '', '#ddd2bd', '#a98f6a', '#8c7558'], ['Travertine', '', '#c9b595', '#a58d68', '#e0d2b8'], ['Gray stone', '', '#a3a19c', '#6f6e6c', '#c6c4bf'], ['Charcoal stone', '', '#4d4e50', '#77787a', '#333436'], ['Black marble', '', '#2c2c2c', '#b9b4aa', '#8d7a55'])),
  trim: full({ ...TRIM, special: [ROOF_TRIM, { name: 'Same as the walls', walls: true }, ...grouped('Stone and metal', list(['Limestone', '#d3c7ad'], ['Dark bronze', '#3c332b'], ['Zinc gray', '#7f868a'], ['Copper', '#a05f3c']))] }),
  shutters: full({ ...TRIM, first: 'Charcoal' }),
};
