// The appliances the owner chose, and the maker's page for each.
const GE = 'https://www.geappliances.com/appliance/', SUBZERO = 'https://www.subzero-wolf.com/products/', THERMADOR = 'https://www.thermador.com/us/en/mkt-product/ovens/';
const ROBOT = ['Roborock Saros 20', 'Robot vacuum and mop', 'https://us.roborock.com/products/roborock-saros-20'];
export const PRODUCTS = {
  freezer: ['Sub-Zero DEC3650FI', 'Freezer', `${SUBZERO}36-designer-column-freezer-with-ice-maker-panel-ready-5311105-69723d8536c5053712757ef75d22951a/5311105-69723d8536c5053712757ef75d22951a`],
  fridge: ['Sub-Zero DEC3650R', 'Refrigerator', `${SUBZERO}36-designer-column-refrigerator-panel-ready-5311108-cdb6befb8690b057e9c7dd9f919294c5/5311108-cdb6befb8690b057e9c7dd9f919294c5`],
  speedOven: ['Thermador MC30WP', 'Speed oven', `${THERMADOR}speed-ovens/MC30WP`],
  steamOven: ['Thermador PODS301B', 'Steam oven', `${THERMADOR}steam-ovens/PODS301B`],
  cooktop: ['Wolf CI36560T/S', 'Induction cooktop', 'https://www.subzero-wolf.com/products/36-transitional-induction-cooktop-5610769/5610769'],
  dishDrawers: ['Fisher & Paykel DD24DT4DX2', 'Dish drawers', 'https://www.fisherpaykel.com/us/dishwashing/built-in/series-9-contemporary-tall-double-dishdrawer-dishwasher-dd24dt4dx2-85754.html'],
  dishRack: ['Jouzevic B0D8VJK817', 'Dish rack', 'https://www.amazon.com/dp/B0D8VJK817'],
  dishwasher: ['GE Profile PDP715SYVFS', 'Dishwasher', `${GE}GE-Profile-ENERGY-STAR-Fingerprint-Resistant-Top-Control-Stainless-Interior-Dishwasher-with-Microban-Antimicrobial-Technology-PDP715SYVFS`],
  waterTap: ['InSinkErator FHC3010', 'Hot and cold water tap', 'https://www.insinkerator.com/en-us/shop/insinkerator/insinkerator-sku-45394-ise'],
  blender: ['Breville Super Q', 'Blender', 'https://www.breville.com/en-us/product/bbl920'],
  airFryer: ['Ninja AF101', 'Air fryer', 'https://www.sharkninja.ca/ninja-air-fryer/AF101C.html'], // the maker's US page for it is gone
  riceCooker: ['Zojirushi NS-ZCC10', 'Rice cooker', 'https://store.zojirushi.com/products/nszcc'],
  robot: ROBOT, robot2: ROBOT, // pantry and laundry
  vacuum: ['Shark Navigator Lift-Away', 'Vacuum', 'https://www.sharkninja.com/shark-navigator-lift-away-deluxe-upright-vacuum/NV360.html'],
  wetMop: ['Bissell CrossWave', 'Wet mop vacuum', 'https://www.bissell.com/en-us/product/bissell-crosswave-allinone-multisurface-wet-dry-vac-1785A.html'],
  washer: ['GE Profile PFW955SPWDS', 'Washer', `${GE}GE-Profile-5-5-cu-ft-Capacity-Smart-Front-Load-ENERGY-STAR-Steam-Washer-with-UltraFresh-Vent-System-and-Smart-Wash-Smart-Rinse-PFW955SPWDS`],
  dryer: ['GE Profile PFD95ESPWDS', 'Dryer', `${GE}GE-Profile-ENERGY-STAR-7-8-cu-ft-Capacity-Smart-Front-Load-Electric-Dryer-with-Steam-and-Sanitize-Cycle-PFD95ESPWDS`],
  washTower: ['LG WKE100HVA WashTower', 'Washer and dryer', 'https://www.lg.com/us/washers-dryers/lg-wke100hva-washtower'],
};
