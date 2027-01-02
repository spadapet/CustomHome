// Where each choice is in the side panel: by section, then by group, in the order it is shown. Every color, style and checkbox of the house is in exactly one place.
// A section's rows go into its `data-rows` in template.html. Names are those in `state.options`, except `colors.…` and the board width. Roof also has its sliders and the dormers, and View and Lighting are all in template.html.
export const PANEL = {
  roof: { '': ['roofing', 'colors.shingle', 'colors.roofTrim', 'noDormers'] },
  exterior: {
    '': ['siding', 'colors.brick', 'lightStyle', 'numberPlace', 'deck', 'generator'],
    Porch: ['columnStyle', 'columnSize', 'colors.columns', 'colors.walk', 'porchChairs', 'flushPorch', 'wrapWalk'],
  },
  windows: {
    '': ['colors.frame', 'twoTone', 'colors.frameIn', 'grids', 'frosting'],
    'Outside trim': ['windowTrim', 'colors.windowTrim'],
    'By room': ['powderWindow', 'bathWindow', 'masterWindow', 'closetWindow', 'stairWindow', 'shortFront', 'plainFront', 'rearEgress'],
  },
  doors: {
    'Front door': ['frontDoor', 'colors.entry', 'entryInside', 'slimEntry'],
    Garage: ['garageDoor', 'colors.garage', 'sideDoor'],
    Inside: ['doorHandles', 'officeDoor', 'officeMoved', 'studyDoors'],
  },
  flooring: {
    Hardwood: ['colors.floor', 'floorWidth'],
    Tile: ['floorTile', 'tileGuest', 'tileMud', 'tileMaster', 'tileBath2', 'tileBath3', 'tileBath4', 'tileLaundry', 'tileBasement'],
  },
  kitchen: { '': ['colors.cabinets', 'hardware', 'undermount', 'sinkLamps'] },
  rooms: {
    Colors: ['colors.walls', 'colors.builtins'],
    'Living room': ['fireplace', 'seating', 'christmasTree'],
    'Dining room': ['chandelier', 'diningLamps'],
    'Master bedroom': ['sitting'],
  },
  plan: { '': ['dining', 'guestSplit', 'studyWall', 'longMud', 'shortShower'] },
};
export const placeOf = (name) => (name.startsWith('colors.') || name === 'floorWidth' ? name : `options.${name}`);
export const rowsOf = (section) => Object.values(PANEL[section]).flat();
