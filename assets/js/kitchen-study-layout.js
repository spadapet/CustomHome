(function (root)
{
  'use strict';
  // Kitchen-only datums copied from the whole-house ground-floor layout (floor-plan-ground.js at HEAD).
  // The standalone Kitchen does not load that file; update these values when the shared layout changes.
  const room = { name: 'Kitchen', x: 26.5, z: 7, w: 11, d: 19.9 };
  const bankUnits = [{ x: 32 - 54 / 24 - 9 / 12, width: 18 / 12, height: 4.5, sill: 3.5, name: 'Kitchen sink left casement', picture: false }, { x: 32, width: 54 / 12, height: 4.5, sill: 3.5, name: 'Kitchen sink window', picture: true }, { x: 32 + 54 / 24 + 9 / 12, width: 18 / 12, height: 4.5, sill: 3.5, name: 'Kitchen sink right casement', picture: false }];
  const bank = { name: 'Kitchen sink joined window bank', x: 32, z: 7, width: 7.5, height: 4.5, sill: 3.5, openingWidth: 7.5, openingHeight: 4.5, openingSill: 3.5, units: bankUnits };
  const passages = {
    wallX: 37.5, wallZ: 7, clearWidth: 2.5, clearHeight: 8,
    passages: [{ name: 'Kitchen to prep', startZ: 7 + 2.725 - 1.05 / 12, endZ: 7 + 2.725 - 1.05 / 12 + 2.5 }, { name: 'Kitchen to mudroom', startZ: 7 + 14.675 + 1.05 / 12, endZ: 7 + 14.675 + 1.05 / 12 + 2.5 }]
  };
  const refrigeration = { returnX: 28.0125, runLeft: 27.9375, runRight: 37.3, columnWidth: 3, fridgeFillerWidth: 0.25, carcassBackZ: 26.725, wallSetback: 0, carcassDepth: 25 / 12, bodyFaceZ: 26.725 - 25 / 12 };

  function createPlan()
  {
    const cookingCenter = (passages.passages[0].endZ + passages.passages[1].startZ) / 2;
    const east = passages.wallX - .175;
    const faces = { north: bank.z + 7 / 24, south: 26.9 - 7 / 24, east, counterLeft: east - 9, bankLeft: east - 9 };
    bank.x = (faces.counterLeft + faces.east) / 2;
    bank.units[0].x = bank.x - 54 / 24 - 9 / 12;
    bank.units[1].x = bank.x;
    bank.units[2].x = bank.x + 54 / 24 + 9 / 12;
    const sinkX = bank.x - 1.5;
    const sinkShift = faces.north - (bank.z + .175);
    const sinkBack = bank.z + .2 + sinkShift;
    const bankShift = faces.south - refrigeration.carcassBackZ;
    const bankFront = faces.south - 25 / 12;
    const fronts = [
      { id: 'end-base', label: 'Base', x: faces.counterLeft, z: sinkBack, w: 1.5, d: 2, h: 2.875, face: 'south', kind: 'doors', nominal: 18 },
      { id: 'trash', label: 'Trash', x: sinkX - 1.5, z: sinkBack, w: 1.5, d: 2, h: 2.875, face: 'south', kind: 'doors', nominal: 18 },
      { id: 'sink', label: 'Sink', x: sinkX, z: sinkBack, w: 3, d: 2, h: 2.875, face: 'south', kind: 'sink', nominal: 36 },
      { id: 'dishwasher', label: 'Dishwasher', x: sinkX + 3, z: sinkBack, w: 2, d: 2, h: 2.875, face: 'south', kind: 'dishwasher', nominal: 24 },
      { id: 'trays', label: 'Trays', x: sinkX + 5, z: sinkBack, w: 1, d: 2, h: 2.875, face: 'south', kind: 'doors', nominal: 12 }
    ];
    for (let i = 0; i < 3; i++)
      fronts.push({ id: `cooking-${i}`, label: 'Drawers', x: 35.325, z: cookingCenter - 4.5 + i * 3, w: 2, d: 3, h: 2.875, face: 'west', kind: 'drawers', nominal: 36 });
    const island = { id: 'island', label: 'Island', x: 26.9, z: cookingCenter - 4, w: 3.5, d: 8, h: 3.05, seats: 4 };
    const columns = [
      { id: 'fridge', label: 'Fridge', x: faces.bankLeft + .0625, z: bankFront, w: 3, d: 25 / 12, h: 7, face: 'north', applianceWidth: 36 },
      { id: 'steam', label: 'Steam', x: faces.bankLeft + 3.125, z: bankFront, w: 2.625, d: 25 / 12, h: 9, face: 'north', applianceWidth: 30 },
      { id: 'freezer', label: 'Freezer', x: faces.bankLeft + 5.8125, z: bankFront, w: 3, d: 25 / 12, h: 7, face: 'north', applianceWidth: 36 }
    ];
    const northOutside = bank.z - 7 / 24, southOutside = 26.9 + 7 / 24;
    const wallRects = [
      { id: 'Kitchen north', side: 'north', axis: 'x', x: faces.counterLeft, z: northOutside, w: faces.east - faces.counterLeft, d: 7 / 12, thickness: 7, quartz: true,
        openings: [{ start: bank.x - bank.width / 2 - faces.counterLeft, width: bank.width, sill: bank.sill, height: bank.height }] },
      { id: 'Kitchen east', side: 'east', axis: 'z', x: faces.east, z: northOutside, w: 5 / 12, d: southOutside - northOutside, thickness: 5, quartz: true,
        openings: passages.passages.map(p => ({ start: p.startZ - northOutside, width: passages.clearWidth, sill: 0, height: 8, passage: true })) },
      { id: 'Kitchen south', side: 'south', axis: 'x', x: faces.bankLeft, z: faces.south, w: faces.east - faces.bankLeft, d: 7 / 12, thickness: 7, quartz: false, openings: [] },
      { id: 'Kitchen west corner', side: 'west', axis: 'z', x: faces.counterLeft - 5 / 12, z: northOutside, w: 5 / 12, d: 8 - northOutside, thickness: 5, quartz: false, openings: [] },
      { id: 'Kids refrigeration return', side: 'west', axis: 'z', x: faces.bankLeft - 5 / 12, z: bankFront, w: 5 / 12, d: southOutside - bankFront, thickness: 5, quartz: false, openings: [] }
    ];
    const floors = [
      { x: faces.counterLeft, z: faces.north, w: faces.east - faces.counterLeft, d: 8 - faces.north, room: 'Kitchen', elevation: 0 },
      { x: room.x, z: 8, w: faces.east - room.x, d: bankFront - 8, room: 'Kitchen', elevation: 0 },
      { x: faces.bankLeft, z: bankFront, w: faces.east - faces.bankLeft, d: faces.south - bankFront, room: 'Kitchen', elevation: 0 }
    ];
    return {
      units: 'feet', room: { ...room, z: faces.north, w: faces.east - room.x, d: faces.south - faces.north, height: 9 }, floors, sourceRoom: room,
      wallRects, bank, passages, refrigeration, fronts, island, columns, cookingCenter, faces, sinkShift, bankShift,
      sconceCenters: [(faces.counterLeft + bank.x - bank.width / 2 - 3.625 / 12) / 2,
        (faces.east + bank.x + bank.width / 2 + 3.625 / 12) / 2],
      sinkCounter: { x: faces.counterLeft, z: faces.north, w: faces.east - .0625 - faces.counterLeft, d: 2.05, h: 3.05 },
      counterScribe: { x: faces.east - .0625, z: faces.north, w: .0625, d: passages.passages[0].startZ - 3.625 / 12 - faces.north - .125 / 12, h: 3.05 },
      cookingCounter: { x: 37.325 - 25.5 / 12, z: cookingCenter - 4.5, w: 25.5 / 12, d: 9, h: 3.05 },
      cooktop: { x: 36.325, z: cookingCenter, width: 35.875 / 12, depth: 21.25 / 12, model: 'Miele KM 7745 FL', zones: 6 },
      fillers: [],
      bankPanels: [0, 3.0625, 5.75, 8.8125].map(dx => ({ x: faces.bankLeft + dx, z: bankFront, w: .75 / 12, d: 25 / 12 })),
      bankFiller: { x: faces.bankLeft + 8.875, z: faces.south - 1.4, w: faces.east - (faces.bankLeft + 8.875), d: 1.4 },
      finishes: { wall: '#D1C7B8', cabinet: '#D5BE9B', counter: '#F4EFE5', trim: '#FFFFFF', wood: '#BF9B70', metal: '#AAB0B1', gold: '#B18A43' },
      limits: 'Kitchen-only fit revision: both sink and steam-oven walls are 9 feet (108 inches). Sink run is 18/18/36/24/12 inches with no odd fillers. Trash and dishwasher stay against the sink. Appliance widths remain 36/30/36; the 31.5-inch steam enclosure includes its side panels. The complete 108-inch rear bank includes six 0.75-inch panels and a 1.5-inch wall-clearance filler, not oversized appliances. Garage-facing and window walls are 7 inches; other returns are 5 inches. Shared openings retain 30 x96-inch finished clearance and their Kitchen-side face. Supplier hinge clearance, structural/fire separation, counter supports, occupied use and microwave placement remain unverified.'
    };
  }

  function inches(value)
  {
    return `${Math.round(value * 1200) / 100}"`;
  }
  function length(value)
  {
    const total = Math.round(value * 1200) / 100;
    const feet = Math.floor(total / 12), remaining = Math.round((total - feet * 12) * 100) / 100;
    return `${feet}' ${remaining}"`;
  }
  function wallPieces(plan)
  {
    const parts = [];
    for (const wall of plan.wallRects)
    {
      const span = wall.axis === 'x' ? wall.w : wall.d;
      const add = (start, end, bottom, top) =>
      {
        if (end <= start || top <= bottom) return;
        parts.push({ wall: wall.id, x: wall.x + (wall.axis === 'x' ? start : 0), z: wall.z + (wall.axis === 'z' ? start : 0),
          w: wall.axis === 'x' ? end - start : wall.w, d: wall.axis === 'z' ? end - start : wall.d, bottom, height: top - bottom });
      };
      let cursor = 0;
      for (const opening of wall.openings)
      {
        const liner = opening.passage ? .75 / 12 : 0;
        const start = opening.start - liner, end = opening.start + opening.width + liner;
        add(cursor, start, 0, plan.room.height);
        add(start, end, 0, opening.sill);
        add(start, end, opening.sill + opening.height + liner, plan.room.height);
        cursor = end;
      }
      add(cursor, span, 0, plan.room.height);
    }
    return parts;
  }
  const api = { createPlan, inches, length, wallPieces };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KitchenStudyLayout = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
