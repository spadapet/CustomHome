# How the code works

Check the source when a number matters; it wins over this page.

## Plan (`plan.js`)

- Constants: `FLOOR2` about 10.27, `CEIL` 9, `PLATE2` about 19.27, `GRADE` -2,
  `GARAGE_FLOOR` -1.9, `PORCHES` -0.5 and `FLUSH` -0.04 (tops of the porches), `HEEL` 0.51 (roof edge above the wall), `BAYS` (how far
  the front gables stand out), `STUD` 0.58, `BRICK` 0.34, `STUCCO` 0.08. The house is x 0
  to 56, front wall y 52, garage front y 47, porch to y 57. `BACK` is the pantry's side of the wall it shares with the garage and mud room, `RECESS` the near side of the garage steps' recess, `HEARTH` the middle of the fireplace. `LONG` is the front wall of the long mud room, and `UNDER` where the garage's floor lowers the basement's ceiling with it.
  `SKIRT` is the top of the stone base.
- `buildPlan(o)` returns `ext1, int1, ext2, int2` (walls), `rooms1, rooms2`,
  `bay3, bay4, bay5` (front gables), `porch` and `porch0`, `garage`, `living`, `windows` and
  offsets: `m`, `d`, `sink`, `push` and `inset` are how far the mud room's wall, dining room, kitchen sink,
  bedroom 2's rear wall and garage door wall stand from the first drawings these files were written for. They are fixed now, but furniture still uses them.
  `dz` is -1 when the dining room is deeper, `bath2` is the front wall of Bedroom 2's bath and `mech` is the upstairs mechanical room's rear wall.
- Outside wall: `{ side: N left | S right | E rear | W front, f, a, b, e0, e1,
  skin, bottom, ops }`. `f` is the outer stud face; the stud part goes inward.
- Inside wall: `[axis, c1, c2, a, b, ops, niches, top]`; `top` is for basement walls under the garage's floor, like `top` of an outside wall there. Axis 'x' runs along x from a to b,
  between y = c1 and c2. Axis 'y' is the same with x and y swapped.
- `angled` is the one wall that is not square, at the master bedroom door. Its `wall` is laid out along x and turned around `pin`; `turned()` gives
  a plan point on it. `house.js`, `doors.js`, `baseboards.js`, `flooring.js` and `measure.mjs` each treat it on their own.
- Openings: `win(a, b, units, sill, head)`, `picture`, `sash`,
  `door(a, b, hinge, swing)`, `pair(a, b, swing, glass)`, `cased`, and
  `opens(window, units)` for cranks. Every window with more than one unit gets a white post between each two, at `unitsOf(window)`; a shade has to stop beside it. `windowsOpen` (`B.airing`) makes `exterior` turn the units in `opens` outward; `hingedFar` picks the side of the hinge. `continued: true` keeps a window that spans
  two floors from being counted twice. Side-by-side units count separately.
- Code that depends on list position: `living.js` uses the first two windows of
  `ext1[0]` and `ext1[1].ops[0]`; dining room shades use `ext1.slice(2, 5)`.

### What does not follow the plan

These have their own coordinates. Check them after moving a wall:

- `roofs.js`: the upper roof's blocks (`MAIN`, `MIDDLE`, `WING`) and the low roofs
- `house.js`: floor slabs and tile, lawn, porch and stairs. The low wall beside the second flight down is part of the stairs, not of `P.int0`, so light and views pass over it; `FLIGHT0` is that flight's outline
- `kitchen.js`: the openings in its cabinet runs. All of it is slid by `slide`
  (`-m`), so its numbers are 0.5 ft more than the real ones.
- `gutters.js`: the eaves
- `rooms.js` and `living.js`: most furniture
- `baseboards.js`: `STEPS`, `TILED(P)` (first list is the first floor, second the
  second floor) and the points that mark indoors

## Builder (`builder.js`)

- `section(name, inputs, draw, right = 0)` redraws when the rounded JSON of
  `inputs` changes. `right` slides a finished section sideways without redrawing
  (kitchen, sofa, dining room). `start()` and `end()` drop unused sections.
- Meshes are named `section: material`, or `section: plain`, `shiny`, `cloth` or `grain` when
  several materials were merged; the same name can exist in two groups.
- `box(group, mat, x1, x2, y1, y2, z1, z2)`, `cyl`, `beam(group, mat, p, q, w, h)`,
  `poly`, `tris`, `place(group, mat, geo, x, y, z, smooth)`, `add`,
  `panel(group, mat, [x1, x2, z1, z2], holes, y1, y2)` and
  `prism(group, mat, [[x, z]…], y1, y2)` (both face front or rear),
  `decal(group, mat, corners)` with its own texture positions, and
  `shiftGrain` to move the grain of the last piece.
- `swing(pin, from, to, degrees, draw, move)` turns everything drawn inside about
  a hinge at plan point `pin`, so what points along `from` heads toward `to`.
  `slide(move, draw)` shifts it. Texture stays attached. They can be nested.
- `leaf({ pin, from, to, degrees, move, tuck }, open, draw)` is either of those for
  something that can be opened. Asking `B.walk` in a section's drawing makes it
  redraw when a walk starts or ends. Cabinets ask `B.opens` instead, and pass `cabinet: true`: see "Opening cabinets".
- `hang(...)` is a room door on hinges and `glide(move, open, draw)` a pocket door. In a walk each leaf is its own section, which `openDoor` in `doors.js` moves.
- Texture positions are in feet, from each face's own plane. `wood` and the basement's `vinyl` run front
  to back on level faces.

### Keeping it fast

There are no shadows outside the lighting test, so triangles and draw calls are what cost time. A walk has about
0.9 million triangles in about 600 draw calls.

- Round shapes take their number of sides from their size: `sides(r)` for tubes and
  cylinders, `lathed(points)` for turned ones, `sphere(r)` for balls. `roundedBox` picks its
  own. `B.wire(group, mat, p, q, w)` is a thin bar with three sides. Use these for anything
  that is repeated, and draw nothing that can't be seen, such as the inside of an A/C unit.
- Small repeated parts weigh the most: cabinet pulls, cushions and rounded boxes, more than
  the garden. Count triangles per section before slimming anything.
- `section` merges a group's materials of one kind into one mesh. The colors and roughness go
  into its points; `M.blend` in `materials.js` says which kind each material is. Doors,
  `slim` and `use` work on merged meshes too. Garage doors are not merged.
- `APART` lists what stays separate: whatever an option repaints without redrawing the
  section, and what `coverage.js` finds by name. Floors, glass, glowing and two-sided
  materials stay separate by themselves.
- **Opening the page:** it always opens on 3D, Exterior, in daylight, with nothing open (`brief` in `main.js`, never saved or shared), so that
  only the outside has to be ready. `build.mjs` lets the panel show before the code runs. `house.update(…, soon)` then draws the sections in
  `STREET_SIDE` and puts the others off (`later` in `builder.js`); `fill()` in `main.js` draws those a few at a time after the first picture, and uploads
  them before they show. `finish()` does the rest at once, for a walk, the lighting test or editing the furniture. A new section that shows from the street belongs in `STREET_SIDE`, or it pops in late.
- The 1 ft grid is drawn by the materials of the floors and the ground (`addGrid` in `materials.js`), at the heights in `onFloor`, `onGround` and `onPorch`. A new floor or paving material has to be added to one of those lists. They stay separate meshes, since they have their own shader.
- Pictures in `art.js` are drawn when a material first shows, not when it is made. `drawNow(picture)` does it at once.
- `indoors` in `sight.js` leaves out, in the outside view, the furniture that no window or open door shows from where the camera is: two thirds or more of the draw calls.
- `unseen` in `sight.js` leaves out furniture during a walk: the basement's, except near the
  stairs and from outside behind or beside the house, where its windows show it from any
  distance; and in the basement, everything upstairs. It is hidden only while drawing,
  since `solid.js` skips hidden groups.

## House (`house.js`)

- `createHouse` runs all sections. `exterior()` and `interior()` draw walls with
  openings, frames, glass and `casing()` (3.5" trim). They do not draw doors.
  Openings that touch (`joined()` in `plan.js`) share one post, `POST` wide, and `windowtrim.js` cuts its trim where they meet.
- Groups: ground, site, base, f1, cap1, furn, f2, cap2, furn2, roofLow, roof.
  `refresh()` in `main.js` shows them: the first floor view hides f2, furn2 and
  both roofs and shows cap1, the dark tops of cut walls.
- `OPTIONS` (in `plan.js`) ids: grids, dining, stairWindow, bathWindow, masterWindow, closetWindow, frosting, shortShower, shortFront, plainFront, rearEgress, noDormers, wrapWalk, flushPorch, slimEntry, deck, guestSplit, sideDoor,
  undermount. Each has a level, title, default (`on`) and the view its Show button uses. With all of them at their default the house is the architect's.
- Stairs: rise 7.25/12, run 10/12; landing after 9 rises.
- Upper roof (`roofs.js`): three side gables, `gabled` on one plate height. They always rise 7:12 from both eaves. When that would pass
  the height limit they bend at `knee`, and a 3:12 top goes on to the ridge at the limit. The wing over the garage has its own lower ridge. `frontGable` draws
  the three front ones and their valleys.
- Low roofs: `porch`, `shed` (garage), `hipped` (rear and `diningRoof`) and `deck`.
- `dormerAngle` is the slope of the three front gables only, up to the top of the main roof. With `rightDormer` on, the laundry one has `rightAngle` instead. Past 45 degrees the laundry one tops the wing's ridge and
  ends there upright (`backGable`). `o.rightRoof` (`RIGHT_ROOFS`) changes that: `past` moves that end 2 ft (`PAST`) down the rear slope, `sloped` carries the wing's rear plane up, `through` runs the ridge to the rear wall with a second `gableEnd` and no rear gutter under it,
  `raised` multiplies the wing's height by `lift`, and `level` lowers the gable's slope. An angle or height change
  redraws 'roof', and 'dormer gables' only when a slope changes
  and the gables have trim. Dormer walls do
  not redraw. The porch, garage, dining room and other low roofs keep their own
  slopes. `house.ridge` then moves the height marks and the camera.
- Outside materials: `options.siding` draws the `brick` material as siding, with corner boards in
  `dormerTrim`. All of them, brick too, stand on an `ashlar` base up to `SKIRT`, drawn by `exterior`. Brick columns use `pier`, which stays brick.
  `options.roofing` draws `shingle` (main roof) and `shingleLow` (low roofs) as shingles or metal; `roofing()`
  adds the raised `seam`s. All follow the brick and shingle colors.
- `gutters.js`: `sweep` runs an outline along a path with mitred corners. A gutter
  lies on the left of its path. Its inside is `trimShade`, because nothing casts shadows.
  `down` ends in a drain in the ground, or with `drain` false in a foot on a lower roof.

- `garden.js`: the vegetable garden ('garden') and the pavers from the side to the back porch
  and along the fence ('garden path', a walking surface in `solid.js`), in group `base`. Both follow the dining
  room's side wall and depth. Climbers cover a trellis; other crops are
  functions of a place and a size, set out by `row`.
- `basement.js`: everything below the house except its walls, stairs and doors, which are drawn with
  the other floors' in `house.js` and `doors.js`. Groups `f0`, `cap0` and `furn0`; the Basement button shows only those. Joists, ducts and
  ceilings are in `lids`, so they appear only during a walk.
- `wells.js`: the window wells (`wellsOf(P)`, only Bedroom 5's, on the right or behind the house with `rearEgress`, which also moves the air conditioners and splits the garden; `slits` in `plan.js` are the high windows above the ground, which have none: `low` cuts them out of the first floor's concrete, where `exterior` draws them, and `basement.js` raises the ceiling at each). `holes` cuts them out of the lawn and the pavers; the
  garden starts after the air conditioners (`units(P)`). The grate carries an `unseen` sheet, as its bars are too thin to stand on.
- `patio.js`: the small table, its chairs and the grill (`furn`), standing on the patio, and the heaters in the ceilings of both porches (`roofLow`).
- `firewood.js`: the firewood rack and its split logs, also in group `base`. Each log takes the space nearest its middle, so none overlap.
- `fence.js`: the fence, gates and cans, in group `base` so the flat elevations leave
  them out. `gates` follows the doors: fixed in the 'gates' section, or one section each
  during a walk. `PAVED` is where the side pavers end, `STRIP` the pavers along the fence, and
  `SIDE_WALK` the width of the left walkway. `notch(size)` in `house.js` is the cut in the porch for its side steps, which ends short of the corner column.
  `P.porch` is the height of the front porch and `P.porch0` of the back one; the front one's steps, columns, chairs and mailbox follow it.
- `lot.js`: the lawn (group `ground`), and the lot line, sidewalk, curbs and road (`base`). `LOT`, `STREET` and `DRIVE` in `plan.js`
  hold their places. The Top view fits the whole lot and the sidewalk.

## Doors and appliances

- `doors.js` draws each leaf closed inside `B.swing`. Sections 'doors 1' and
  'doors 2' depend on the walls and the checkbox, so walls are not redrawn.
  `o.hinge` is the 'a' or 'b' end; `o.swing` is the side it opens to.
  A pair with `only` opens just its 'a' leaf, flat against the wall. In a walk its other leaf has `shut`.
  `raise()` lays the garage doors flat under the ceiling.
- `appliances.js`: `appliance(B, at, z0, { put, turn })` works on one front, with
  `u` along it, `d` out from it and negative `d` inside. `kitchen.js` makes one
  with `works(f, y, way)`, `pieces.js` with `spot(...).works(v)`.
- Closed cabinets are solid. When open or in a walk, `cut()` in `kitchen.js` leaves
  holes and the insides are drawn, so closed appliances cost nothing otherwise.

## Kitchen, cabinets and furniture

- `face(dir, at)` in `kitchen.js` and `spot(...).cab(at)` both return `fronts`:
  `front`, `doors(u1, u2, z1, z2, hang, n, top)`, `drawers(u1, u2, zs)`, `pull`, `put`,
  and `body`, the box behind them, which is hollow and filled during a walk.
- `oak`, `oakAcross`, `oakPanel` follow the cabinet color. Closets use `board`,
  which does not.
- The ovens are laid out in the pixels of the maker's photo, 1000 across.
- `spot(x, y, turn, z0)` gives `box, round, lathe, rod, ball, beam, soft,
  pic, cab, works`. u is across, v is out from the back, z is up. Turns come from
  `FACING`: FRONT, RIGHT, REAR, LEFT is the way the piece faces.
- `pieces.js` has beds, nightstands, desks, chairs, sofas, bookcases, closets,
  baths, washers and lamps. `dice(seed)` gives
  repeatable variety. With `tags`, 'double', 'low' (only the lower of the double rods, for under a window), 'mixed', 'trio', 'long' and 'upper' sections and the corner get name plates, each above what it names; a new name goes in `TAGS` in
  `materials.js`, or the build stops. `closetCorner(x, y, turn, other, arms, …)` joins two `closet()`
  runs at an inside corner; end the runs where its arms end. Both take the color as `m`.
- `steam.js`: the master bath's steam shower. Its door, `steamDoor`, is drawn by `doors.js` with the others, and so are the other showers', `showerDoor`, which are listed in `showerDoors` in `plan.js`; all are a `glassDoor`, and its ceiling is in the group `lids`. `layStone(B, group, draw)` sets the large tile's joints by place in the room, so that they line up between pieces and walls; draw every piece of `bathStone` through it.
- `mudroom.js`: `wrap(F, west, east, back, d)` draws the wire baskets, walk-in closet shelves and jacket rod around the rear, and `cubbies(s, side, F)` the whole cubby wall. `u` is the plan's y
  and `v` comes out toward the room. `side(u, v, k)` is a spot on a cubby's side wall. Its shoes are local. `CORNER` is where the cubbies start.
- `tools.js`: `toolWall(s)`; `TOOLS` holds one drawing per tool.
- `vehicles.js`: `body()` makes a car from curves by distance from the nose
  (`top`, `belt`, `plan`, `bow`) and mirrors it. Lights, grilles and seams are flat
  outlines laid on it with `nose`, `tail`, `flank` and `pane`; give them at least
  0.012 ft of offset, or they flicker. `reach` in `main.js` starts the view farther out when the camera is far away, which keeps
  surfaces that almost touch apart. It does nothing for two in the very same plane, or in a walk, where the view starts at 0.12 ft.

## Walking around (`walk.js`)

- `setView('walk')` starts it and `stopWalk()` in `main.js` ends it; both rebuild,
  because `o.walk` turns each door leaf into its own section (`B.hang`,
  `house.moving`) that `openDoor` turns, and adds the 'ceilings' section (group
  `lids`). Outside a walk doors are fixed parts and there are no ceilings.
- Heading 0 faces the rear and turns right in radians. Eyes are at 5.3 ft; walking
  is 5.2 and running 12 feet per second.
- Controller (standard layout): left stick or D-pad walks, right stick looks,
  triggers or a left stick click run, Y changes view, B leaves, Menu starts or
  leaves, A uses. Keys: WASD and up/down walk, left/right and Q/E turn, Shift runs,
  V changes view, F uses, Esc leaves. Dragging looks, and a click locks the mouse. On touch
  the left half walks and the right half looks.
- `solid.js` cuts the house into 1/8 ft cells with a row of bits for height. Each
  mesh's cells are kept, so an option only works out what was redrawn. The grid ends
  just past the fence; enlarge it (`X0`, `Y0`, `TILES_X`, `TILES_Y`) for anything farther out. Its top (`WORDS`) has to stay above the second floor's ceiling, or the third person camera goes through it.
  Beyond it nothing stops him; the ground is flat, half a foot lower between the curbs.
  `free(x, y, z)` is room to stand, `floor(x, y, z)` the ground within a step,
  `reach` how far a line goes. Under the house (`CELLAR`) the lowest ground
  is the basement floor, elsewhere the grass.
- Most things stop him 0.56 ft away. What is drawn inside `B.slim(draw)` stops him only
  0.3 ft inside its edge (`SLIM`). The helpers for chairs, couches, benches, desks, nightstands and
  side tables do that themselves; `F.slim(draw)` is the same for a new one. Each piece must be
  over 0.7 ft wide both ways, or he walks through it.
- A section he walks on or beside that has low edges belongs in `GROUND`. The basement's ceilings are in it, because one
  comes out just in front of the garage steps and stopped him there.
- `getReady()` in `main.js` works out the cells and builds the mirror programs in
  idle moments after loading. Without it, starting takes about a second.
- Indoors the sun is softer, the sky brighter and the glass clearer. `w.stop()`
  puts all of it back.
- Ceilings hang just under the roof's edge boards, whose bottom is `PLATE2` - 0.32.
  Higher, and thin lines show through upstairs.

### Editing furniture (`arrange.js`)

- Edit stays on in every view but a walk. Exterior edits what can be seen outside, all first floor. Front, Rear, Left and Right are flat, so while editing they
  turn the 3D view to that side (`turnTo` in `main.js`). Edit keeps the side being looked at: it used to jump to the front, which hid the patio, and Rear or Exterior switched it off.
- `B.item(kind, draw)` makes what is drawn inside one movable piece; the helpers in `LOOSE` in
  `builder.js` do it themselves. Its name is the section, the kind and a number, such as
  `guest room/bed1`, so adding a piece of the same kind before another renames that one, and
  a saved layout then moves the wrong piece. Add new ones after it.
- `house.arrange(edits)` moves the piece's own points in the shared meshes, so a drag costs no
  redraw. A section that is drawn again gets its moves again. What it has for `use.js` goes along.
- The layout text is `name:right,back,turn,up;name:x`, in inches from the usual spot, with `x` for
  deleted. The one the page opens with is in `OPENING` in `designs.js`. It is kept as text, not as
  changed positions of the pieces, because layouts already saved in a browser are measured from those.
- Pieces snap to whole inches, or to a wall within 4". Red means more than `MOST` points of it
  are inside something else, after pulling it in by `PULL`.
- A click takes the piece only when nothing is in front of it. The appliance card is off while editing.
- On the first floor a piece can go out on the porch, the patio and the ground, as far as the fence, and drops to it.

### Opening cabinets (`opener.js`)

- A click on a cabinet or drawer opens it, and another closes it, in the 3D view of a floor and in a walk. A second kind of click, on an appliance, opens its card (`card.js`).
- Cabinets are drawn solid. When the pointer first reaches a section with cabinets, `house.wake(name)` draws just that one again hollow, with `B.opens` true, in 10 to 30 ms.
  It must look the same closed, so compare pictures of both after changing `cabinets.js`.
- `find` looks up which leaf owns the triangle that was hit. What is inside a drawer belongs to it; behind open doors, the space inside counts too.
- What is open stays open when the house is redrawn. Starting a walk or editing furniture closes everything.

### The use button (`use.js`)

- It leaves cabinets alone (`use.cabinet`); only a click opens those.

- `B.use(item)` notes something while it is drawn; `house.uses` lists them. Kinds are
  `open` (made by `leaf`; `B.pair` joins doors that open together), `sit`, `lie`, `sink`,
  `broom` and `fire`.
- `aim` picks what he faces, by height too: looking down gets the lower ones.
  In third person the camera's tilt counts double.
- A door moves by changing its own vertices in the shared mesh, so opening one costs
  no redraw. The closed ones are kept and put back exactly.
- `solid.js` does not see open doors; he is stepped back from an opening one.
- A seat gives its height, where the feet go and how far to lean. A redraw while he
  sits stands him up, since the seat may have moved.
- A bed lists its `ways` in: both long sides and the foot. `way` takes the nearest one
  with room to stand, which rules out walls and the bench. He sits on the edge (`k`),
  then swings his legs up and lies back (`l`). Its pillows are leaves, moved with `l`.
- `M.fire` has the flames' `time` and `power`; 0 and 1 are the still picture. The page
  redraws steadily only while the fire or running water is near.
- The grill (`patio.js`) is solid until `B.walk`; then it has a hollow lid and cabinet, burners, flames and a
  propane tank. Its lid is an `open` use with `grill`, which makes `cook` in `use.js` run `M.grillFire` (flames of
  its own, material `grillFlame`, power 0 while shut) and `smoke.js`: puffs in the scene that rise, grow and fade.
- `notes.js` floats notes out of the piano once someone is seated at a seat with `music`
  (how far in front of it the lid is, and how high). They are sprites straight in the scene,
  made at the first sitting. When he gets up no more start, and the last ones fade.
- `porchchairs.js`: every style keeps the same six pieces in the same order, since the saved layouts remove some by name, and stays within 1.05 ft to each side of a chair's middle, clear of the open windows.
- `sitting.js`: the master bedroom's layouts, in the same way: each is a section, `sitting <id>`, with its TV and, unless the bed is at its usual place, its bed and nightstands. Those of the usual place are in the section `master bedroom`, where saved furniture layouts know them. `sitting` and `furniture` in `floorplan.mjs` draw them all.
- `seating.js`: every layout of couches is a section of its own, `seating <id>`, so moves saved in the furniture layout stay with it. The site's floor plans (`FIXED` in `floorplan.mjs`) draw only the first L and, in `couch`, the U that the page opens with; the build stops at any other. `part` draws one straight run; a corner belongs to two of them.
- `screen.js` puts a cartoon on a television, a `B.use` of kind `tv` that `use.js` leaves out. `watched` finds the
  one for a seat or bed: within 20 ft, in plain sight, not behind him, and not seen from the side.
  One plane in the scene serves them all.

### The person

- `person.cjs` in `scripts` bakes `person.bin` (gzip) and `person.webp` from
  MakeHuman, whose shapes and clothes are CC0 (public domain): the `base.obj`,
  skeleton, weights and targets from the makehuman repository, and
  `makehuman_system_assets_cc0.zip` from files.makehumancommunity.org, unpacked in
  `pack\`. It is 5.74 ft tall. The shirt print needs
  `vs.svg`, which is `Visual_Studio_Icon_2026.svg` from Wikimedia Commons, a
  Microsoft trademark.
- Stubble, bare scalp and the print are painted by place on the body (`PAINT`), not
  by place in the picture. Skin under clothes is left out so it cannot poke through.
  The scalp's grain must stay that way too: the skin picture's two edges meet down the
  back of the head, and any difference between them shows as a line.
- It unpacks the first time third person is used. `step` moves 21 bones along
  walking or running curves, then fits each leg to the ground under its foot,
  which is what makes stairs work. The curves set the stride, so feet do not slide.

## Design file

`house-design.md` has everything needed to build the house again. `spec.mjs` fills each
table between `<!-- data:NAME -->` and `<!-- /data -->` when `build.mjs` runs, and stops when a
table has no place or a place has no table. `record.mjs` collects the furniture: helpers
in `pieces.js` report what they draw through the builder's `made` hook. A new helper or a
piece drawn by hand needs a name there, or the test finds "Other piece". The kitchen's cabinets and the
family room's furniture are described by hand in the file. So are the owner's choices in section 3 and what the model does
about each comment for the architect in section 27: change those with `OPENING` in `designs.js` and `architect-comments.html`. A new set of comments needs new ids; section 27 says why.

## Measurements

The site no longer has a measurements page; the owner had it removed.
`measure.mjs` draws the house in Node with stand-in materials and the opening choices
(`opening()` in `designs.js`); `house-design.md` starts from the house as drawn (`defaults()` in
`house.js`). Pieces report their sizes with `B.note(kind, sizes)`, which does
nothing in the browser. Rooms are filled outward from the plan's labels on a grid, so a new
room without a label needs a line in `MORE`, and an open boundary one in `partsOf`.

## Floor plan drawings

`floorplan.mjs` draws `assets/images/plans/floor-plan-first.svg`, `-second.svg` and `-basement.svg` for
`index.html` each time `build.mjs` runs, from the house as the page opens (`home()`: the
choices in `OPENING`), so a new default redraws them. `own(id, drawn)` moves, turns or leaves out a piece as in the
layout in `OPENING`; wrap each hand-drawn piece that `arrange.js` can move in it, or the build stops when the layout
moves that piece. Walls, openings, floors, room
sizes and every piece of furniture that reports itself come from `measure()`. By hand there, so check them when
they change: the places of the room names (`SPOTS`), which are lettered large because the page shows the plans at about half size, and in `FIXED`, `STAIRS` and `porches` the kitchen,
family room furniture, stairs, porches, cars, bicycles, basement stations and equipment, and other `spot` pieces.
A new kind of furniture needs a drawing in `DRAW` and a line in `furniture()`, or it is left out.

## Exterior styles

- `garage.js`: `door()` has helpers `board, line, rings, pane, cells, section,
  classic, carriage, strips, planks, glazed`, and a table from style id to
  drawing at its end.
- `frontdoors.js`: `frontDoor(style)` gives the plan its opening, `frontDoorway` draws the
  wall, frame and fixed glass, and `frontDoors` the moving doors, from the helpers in `parts`. `SHAPES`
  matches the groups of `FRONT_DOORS` in order. A new style redraws the first floor
  walls, window trim, baseboards and doors.
- `columns.js`: each drawing returns how far its front face is from the middle at
  z 5.9, where the light hangs. `COLUMN_COLORS` holds the "Suits the style" colors. Styles are drawn at regular size, and `rise` and
  `COLUMN_SIZES` widen them, stretch the foot and cap, and stand them on `P.porch`. Grand piers may be no wider, or they reach the porch's edge.
  `PLACES` holds where they stand, which the porch roof's arch follows.
- `stonework.js`: `stonework` sets raised stones on a box and carries them around its corners, always the same for a given place. `mosaic` lays out
  their sizes, also for the flat `ashlar` texture on the lower walls. Each stone takes one of the 16 tones in the `ashlarStone` texture.
- `windowtrim.js`: one drawing per style, in sections 'window trim 1' and 'window trim 2'
  so a new style redraws nothing else. Stay within `SIDE`, `HEAD` and `FOOT` of the
  opening: the patio doors, porch roof and garage roof leave no more. Each brick is its
  own block with one of 64 tones. The stair window is drawn once per floor and cut
  where they meet. `SUITS` holds the "Suits the style" colors, and painting the
  house brick repaints the trim too.
- `dormers.js`: `STYLES` entries have group, name, `art`, `colors`, `relief`, `out`
  and `trim`; `DRESSING` has the trim choices. Window trims other than the three in `OWN` come from `gableTrim` in
  `windowtrim.js`, so a new style there needs only a line in `WINDOW_GROUPS`. Each dormer's `S`, `H`, `C` and `deep` fit its own window. Entries may add
  `rough`, `metal` and `shine` (sky reflection; more than about 0.05 turns light
  and dark walls blue). `BY_GROUP` holds the complete looks under the headings the
  Look dropdown shows. `siding.js` entries are `[feet wide, feet tall, draw,
  pixels wide, pixels tall]`; plain ones are gray and then tinted.
- `baseboards.js`: traces wall edges on a grid, skipping doors, `TILED`
  rectangles, the garage and the outdoors. Stair pieces (`STEPS`, `DOWN`, `FOOT`, `UP`) are by hand:
  sloping `prism`s between level boards, with `run(…, false)` for just the strip along the floor below them.

## Materials and color

- `createMaterials` holds them all. `std`, `tinted(hex)`, `wooden`, `fabric`,
  `mapped`. `TINT` cancels the warm light; `PAINT_TINT` is for painted cabinets.
- `LATE`, at the end of `createMaterials`, holds materials whose pictures take long to draw and few
  styles use. Each starts as a dot; a style that needs one calls `B.materials.ready(name)` first.
- `M.paint(part, entry)` recolors at once without a rebuild. `paintable()` serves
  doors, windows, columns, dormer trim and shutters: `grain: true` entries use the oak
  texture, and switching needs `needsUpdate`. `grainAlong` in `builder.js` turns the grain
  along each piece. Inside walls in a wood color use the upright boards picture.
- `siding.js` draws grain over panels, siding and tiles for a wood color, and hides most of
  the drawn grain for a painted board.
- Built-ins have their own materials: `built` for closets and pantry, `builtMud`, each with an `Across` whose grain runs along shelves.
- `M.paint('roofTrim')` recolors gutters, fascia, soffits, porch ceilings and garage casings.
  `paint()` in `main.js` then repaints what is set to match the roof trim (`roof: true`).
- Dormers use `M.cover` for the wall and gable material and `M.tone` for trim and
  shutters, not `M.paint`. The left and middle dormers can have their own material (`left` and
  `middle` in the choices), drawn as `cladLeft` and `cladMiddle` from wall to peak; `ownWalls`
  in `plan.js` picks it. Shiny walls use `SHINY_TINT`, which is less blue.

- Window and patio door frames are `frame` outside and `frameIn` inside, split at the middle of the glass (`PANE` in `plan.js`), with grid bars on both
  sides (`BARS`). `paint('frame')` paints both the same unless `twoTone` is on, so switching it needs no rebuild.

## Lighting test (`lighting.js`)

- On with `state.lightTest`. One floor's view lights only that floor; a walk and the views of the whole house light all three. `state.lit` says which rooms (`LIT_ROOMS`)
  and kinds (`LIT_KINDS`) are on. `lightRooms()` in `main.js` applies them, from `refresh()` and after furniture is edited.
- Lamps report themselves where they are drawn, with `B.light(name, [x, y, z], half)` or `s.light`; `house.lights` lists them. `half` is half the length of a bar. A lamp on
  furniture that moves goes along. `LAMPS` has the lumens of each name. `litLamps` picks those used, with their room and floor; the ones over the two stair
  landings light the floors below and above, and belong to the lower one. `fixed` in `LAMPS` keeps a light that isn't a can on while the furniture is hidden, like the storage room's bulbs. `countLamps` makes the panel's counts, of the chosen rooms and also of kinds that are off.
- `step`, the LED strips on the stairs (`led` in `house.js`), is `thin`: the shader lights from the nearest point of the bar and lets it fall off with the distance instead of its square, as a line does. Its shadow is looked up across the bar's middle,
  so it is even along the step. `near` must be far less than the way to the riser, or light slips over the riser's top as a line on the wall across. By day `glow` draws the light. Lamps are numbered in bytes, so there can be at most 256 (`MOST`); the house has about 193.
- `u.add` puts the lamps into every standard material's shader. A material made outside `createMaterials` needs `materials.lit(m)`, or it is lit by the
  sun in the test. With the test off the shader is the usual one. Turning it on compiles them all; `renderer.compile` starts them together, 0.9 s instead of 4.3.
- All shadows are in one depth picture: one square for a lamp that shines down (a larger one for `wide` lamps, the garage's), six for one that shines all around. `draw` runs before each picture and
  redraws only the sides of lamps that are on and can shine on something that moved. A door upstairs touches 80 sides, so the page's loop calls `next()`, which allows 12 a frame: the nearest lamps go first and the rest follow in the next frames. While something moves (`poses`), none are drawn, and `behind` asks for another frame; they follow when it stops. Pictures and scripts draw all. Shades and glass cast none, and nothing within `near` of a lamp does.
- "Christmas lights" (`options.christmas`, `christmas.js`) is a section like any other, drawn only when on, in the Lighting settings, so designs leave it alone. Its bulbs are not lamps: `B.light` never hears of them, `casters` skips the
  section, and their materials aren't standard ones, so the test doesn't darken them. `strings` gives the runs, all on the first floor's roofs. The shine is quads whose four corners share one point; the shader spreads
  them toward the viewer, reading color, corner and size from `uv`. `userData.order` on a material is its meshes' `renderOrder`; the shine needs it, or window glass is drawn over it.
- "Circle lights" (`state.lightRings`, `rings.js`) works with the test on or off: one mesh of red circles around the chosen lamps, never the table lamps. In the views of one floor they show through everything. In the views of the whole house only the lights outside have one. There and during a walk they have depth, and `lineOfSight` leaves out those behind walls.
- Each floor has its own third of `LISTS` and of the bounce picture, from the basement up, split at `SPLITS`. `WELL` is the space over the stairs, where light goes from one floor to the next. The ground is lower than `SPLITS[0]` too, so outside `CELLAR` the basement's squares get the first floor's lamps. The garage's floor and its steps are as low: `GARAGE`, `NOOK` and one more box in the shader count them as the first floor, down to 2 ft below it. `fitRooms(P)` and `uLong` switch `NOOK`, that box and the rooms in the panel for the long mud room. Those boxes must not end in the plane of a wall or door, or it flickers.
- Lamps with `outside` (`lights.js`) say which way is `out` from their wall and light all in front of it, on every floor's squares (`facing`), up to `REACH`, and `back` feet behind it: 1.5, or 6 for the porch columns' lanterns, so that they reach the porch wall. Those with an `aim`, the floodlight heads and the tall light's two lamps, are the shader's type 3: a beam with one shadow square turned that way (`toward`).
  Only for them do the roofs, lawn, fence and porch cast shadows, and furniture indoors doesn't (`shades`); drawing it tripled the time. They take no part in `Bounce`; the shader's `fill` stands in for the light the ground and walls send back, without shadows.
  A lantern's frame is `lampMetal`, a copy of `metal` that casts no shadow, or its thin bars throw black cones on the wall. The barn and tall styles keep `metal`, since their shades do hold light in.
- Everything outside the walls is drawn `DARK` times as bright, with faint moonlight, in every view. The shader tells outside from inside by `shell(plan)`, three rectangles for the lower floors and three for the second one, whose edges are in the plane of the glass; it reads the walls of `ext1` and `ext2` by their order.
  `u.expose` makes the rooms three times as bright in views from outside and as a walker steps away from the house (`outdoors`). From indoors and in the views of one floor they stay as they are. Lamps inside don't light anything over the second floor's ceilings, which are only drawn during a walk.
- Light that comes from no lamp needs a top: `stairs`, the glow in the stairwell, stops at the second floor's ceiling, and `fill` fades toward the top of a surface that faces up. Without that they light the roof from below, as a pale patch over the stairs and a hard edge along the eaves.
- Don't use `continue` in the shader's loop over a lamp's points. Direct3D then leaves out the lamps that follow, seen as black areas where another lamp should shine.
- A walk moves even the shut garage doors through `rollUp`, whose `bend` starts small so that a shut door is straight. A slit over it lets a line of light out onto the driveway.
- Three things keep it fast, and none changes the picture. `sort` gives each 6" square of the plan (`LISTS`) the lamps that can shine there, by `reachable`: within range
  and not behind a wall, with every door and window counted as open. `u.render` draws the opaque shapes first without colors, so only what is seen gets lit; draw the page's
  picture with it, not with `renderer.render`. And doors redraw few shadows, as above. A wall lower than the ceiling still blocks a lamp in `reachable`.
- `Bounce` spreads the light that walls and floors send back over a 3" grid of the plan. Closed doors stop it, so it is solved again when doors change.
- The last number in `WARM` is the exposure. It is a study by eye, not a lighting calculation. A frame takes 11 to 20 ms on the owner's laptop at 1920 x 1100, against 6 to 10 without it,
  and about 10 more while a door moves. Fewer shadow samples, no shine and skipping weak lamps were tried and save 1 ms or less.
- In pictures use `"set": {"lightTest": true}` with `--gpu`.

## Page (`main.js`, `template.html`)

- `state` holds options, colors, dormer colors, level, view, dormerAngle,
  rightDormer, rightAngle, maxHeight, floorWidth, labels, furniture and grid. It starts as the house as drawn, which is
  what `defaults()`, the tests and a design's missing settings mean. The page then opens with
  `OPENING` in `designs.js`: the owner's "Custom home" and his furniture layout. Reset goes back to that.
- `settings.js` saves what differs from the opening house in `localStorage` (`home3d-2`) after
  every click and change, house colors by name, and null for a color as drawn. The camera angle,
  open sections, a walk, the view, the floor, the lighting test and what is open are not saved. A new default does not show for an owner who picked
  something else there, until the section is reset. Choices saved under the older `home3d` were
  compared with the house as drawn, and still are.
- To change the opening house, take the owner's share link, or the design he saved in his browser (`home3d-designs`, with the furniture in `home3d-2`), and update "Custom home" and the layout. Leave
  out the floor and open doors he was looking at.
- The Design list covers the sections in `PANEL` in `panel.js`, Roof to Layout (`HOUSE` in `main.js`), not View
  or Lighting. The owner's own designs are full copies in `home3d-designs`, listed under
  My designs in that browser only. Those he asked to keep for everyone are full copies in
  `SAVED` in `designs.js`, listed first, under Saved designs. The last
  choices that match no design show as Custom and are kept in `home3d-custom`, so trying a
  design does not lose them. `showDesign()` runs after every click and change, and finds
  the match by `stateKey`, not by what was picked last.
- The house number is `NUMBER` in `housenumber.js`, not a choice. Its place is part of a design.
- The furniture's layout is one text in `state.layout`, a section of its own in `settings.js`, so designs and the sections' Reset buttons leave it alone.
- Share link copies the public page's address with what differs from the opening house after
  `#shared=2`. In a link with an empty `#shared=`, from before the page opened with Custom home, the rest is as drawn. A house opened from a link joins My designs as "Shared house", so it does not
  replace the visitor's Custom. The public page is only as new as the last push, and a link
  made before a default changed shows the new default.
- `rebuild()` runs the sections, `refresh()` sets visibility and panel text,
  `rebuildSoon()` limits sliders to once per frame. `controls` must call `redraw`
  on `change`, or pinch zoom shows nothing until the next move.
- Panel sections are `<details>` with an icon, a heading and `now-…` text showing
  the current setting. They open without animation, for speed. Width 340 px.
  The owner asked for the floors and their checkboxes to be in View and the dormers in
  Roof, each with one Reset, and for Lighting to come after House Stats.
- In Design, Colors and Roof's dormers, Up and Down on a dropdown apply each choice at once and
  Alt+Down opens the list. Other dropdowns behave as the browser does.
- `window.home3d` (for scripts): `state, setView, setLevel, rebuild, look, paint,
  OPTIONS, COLORS, dormers, designs, camera, controls, scene, renderer, redraw, walk, house`.
