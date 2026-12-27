// The appliances the owner chose, and the maker's page for each.
const GE = 'https://www.geappliances.com/appliance/', SUBZERO = 'https://www.subzero-wolf.com/products/', THERMADOR = 'https://www.thermador.com/us/en/mkt-product/ovens/', BOSCH = 'https://www.bosch-home.com/us/en/product/';
const ROBOT = ['Roborock Saros 20', 'Robot vacuum and mop', 'https://us.roborock.com/products/roborock-saros-20'];
export const PRODUCTS = {
  freezer: ['Sub-Zero DEC3650FI', 'Freezer', `${SUBZERO}36-designer-column-freezer-with-ice-maker-panel-ready-5311105-69723d8536c5053712757ef75d22951a/5311105-69723d8536c5053712757ef75d22951a`],
  fridge: ['Sub-Zero DEC3650R', 'Refrigerator', `${SUBZERO}36-designer-column-refrigerator-panel-ready-5311108-cdb6befb8690b057e9c7dd9f919294c5/5311108-cdb6befb8690b057e9c7dd9f919294c5`],
  speedOven: ['Thermador MC30WP', 'Speed oven', `${THERMADOR}speed-ovens/MC30WP`],
  steamOven: ['Thermador PODS301B', 'Steam oven', `${THERMADOR}steam-ovens/PODS301B`],
  cooktop: ['Miele KM 7745 FL', 'Induction cooktop', 'https://www.mieleusa.com/product/12074230/36-inch-induction-cooktop-operated-with-its-own-controls-km-7745-fl'],
  dishDrawers: ['Fisher & Paykel DD24DT4DX2', 'Dish drawers', 'https://www.fisherpaykel.com/us/dishwashing/built-in/series-9-contemporary-tall-double-dishdrawer-dishwasher-dd24dt4dx2-85754.html'],
  dishwasher: ['GE Profile PDP715SYVFS', 'Dishwasher', `${GE}GE-Profile-ENERGY-STAR-Fingerprint-Resistant-Top-Control-Stainless-Interior-Dishwasher-with-Microban-Antimicrobial-Technology-PDP715SYVFS`],
  waterTap: ['InSinkErator FHC3010', 'Hot and cold water tap', 'https://www.insinkerator.com/en-us/shop/insinkerator/insinkerator-sku-45394-ise'],
  blender: ['Breville Super Q', 'Blender', 'https://www.breville.com/en-us/product/bbl920'],
  airFryer: ['Ninja AF101', 'Air fryer', 'https://www.sharkninja.ca/ninja-air-fryer/AF101C.html'], // the maker's US page for it is gone
  riceCooker: ['Zojirushi NS-ZCC10', 'Rice cooker', 'https://store.zojirushi.com/products/nszcc'],
  robot: ROBOT, robot2: ROBOT, // pantry and laundry
  vacuum: ['Shark Navigator Lift-Away', 'Vacuum', 'https://www.sharkninja.com/shark-navigator-lift-away-deluxe-upright-vacuum/NV360.html'],
  wetMop: ['Bissell CrossWave', 'Wet mop vacuum', 'https://www.bissell.com/en-us/product/bissell-crosswave-allinone-multisurface-wet-dry-vac-1785A.html'],
  washer: ['Bosch WGB24600UC', 'Washer', `${BOSCH}WGB24600UC`],
  dryer: ['Bosch WQB245B0UC', 'Dryer', `${BOSCH}WQB245B0UC`],
  washer2: ['GE GFW655SSVWW', 'Washer', `${GE}GE-ENERGY-STAR-5-0-cu-ft-Capacity-Smart-Front-Load-Steam-Washer-with-SmartDispense-UltraFresh-Vent-System-with-OdorBlock-and-Steam-GFW655SSVWW`],
  dryer2: ['GE GFD65ESSVWW', 'Dryer', `${GE}GE-ENERGY-STAR-7-8-cu-ft-Capacity-Smart-Front-Load-Electric-Dryer-with-Steam-and-Sanitize-Cycle-GFD65ESSVWW`],
};
