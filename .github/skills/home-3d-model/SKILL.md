---
name: home-3d-model
description: "Use when changing, checking or explaining the 3D home in home-3d (the interactive 3D elevation and floor plan): roof, dormers, garage doors, porch columns, windows, doors, rooms, furniture, kitchen, colors, materials, camera views, walking around in first or third person, controller and keyboard controls, the side panel, performance or its build."
---

# The 3D home in `home-3d`

`home-3d/index.html` is one self-contained page: a three.js model of the whole
house, inside and out, with a side panel of options. It is built from
`home-3d/src`. It is the only 3D model. The older viewer, `floor-plan-3d.html`, was
removed December 28, 2026; the room notes and design references still describe it, and
it does not match this one.

Read what the task needs:

- [design-decisions.md](references/design-decisions.md): what the owner asked
  for, chose and rejected. Read it before changing how anything looks.
- [architecture.md](references/architecture.md): how the code works, helper by
  helper.
- [house-design.md](../../../home-3d/house-design.md): the whole house in words and
  tables, enough to build it again without the code. Walls, openings, furniture
  positions, options, styles and colors are written by the build. The text around
  the tables is by hand, so update it when a request changes what it says.
- [testing.md](references/testing.md): pictures, page scripts, good camera
  positions and traps.

## Rules from the owner

- Never push, rebase or amend. Add a new local commit for each request, then
  stop so the owner can review.
- Keep model changes inside `home-3d`. Do not update the room notes, plan
  reference or `design-context.md` for them unless asked.
- No explanatory notes, help text or badges in the page. Say it in the reply.
- Options are simple, with short labels. A new look is a dropdown with many
  choices. Put it in the panel section of the part of the house it changes.
- Everything must update as fast as possible.
- A picture from the owner is a design to match, so compare your result to it.
- Newest request wins. Decide small details yourself and report what you chose.

## Work loop

1. Read the code you will change. Lines are long and dense; match that style.
2. Edit `home-3d/src`. Never edit `home-3d/index.html` by hand.
3. Build:

   ```powershell
   cd home-3d\src
   npm install      # only when node_modules is missing
   node build.mjs   # writes home-3d\index.html, home-3d\house-design.md the three floor plan drawings and the cost estimate, all committed
   ```

   To see it yourself, open `home-3d\index.html` straight from disk.

4. Take pictures from several angles, open them and look closely. A build that
   succeeds proves nothing about looks. From the repository root:

   ```powershell
   '[{"at":[37,18,3.5],"from":[33.5,9.5,5.5],"fov":70,"level":"1"}]' |
     node .github\skills\home-3d-model\scripts\pictures.cjs "$env:TEMP\out.png" -
   ```

5. Check behavior with `scripts\run.cjs` (see [testing](references/testing.md)):
   the control changes the state, only the expected sections redraw, and
   changing it back restores the old look. It is still there after a refresh, and
   only its own section's Reset button sets it back.
6. Run only the quick tests, once, right before the commit. They take about 15 seconds.
   The owner asked for this, because checking took minutes: no other suites after each
   change, and no more pictures than the change needs.

   ```powershell
   node scripts\check-model.cjs quick
   git diff --check
   ```

   Add one more suite only when the change is likely to break what it covers, such as
   `home-3d-walking` for steps, doors or walls (almost 3 minutes), `home-3d-lighting` for
   the lighting test, `agent-customization` for these documents, and `page-notes site-assets
   preview-server` for links, files or other pages. Everything, `check-model.cjs` without
   names, takes about 5 minutes: run it when the owner asks, or once a day after the last
   request. `quick` says when it is due. After a failure, rerun just the suite that failed.
7. After a change to paving or roofs, give the new impervious coverage in the reply.
   The panel measures it from the model; new paving has to match `PAVING` in `coverage.js`.
8. Stage paths by name and commit. Delete temporary pictures.

When a decision, helper or trap changes, update the reference files in the same
commit so the next session starts with the truth.

## Files in `home-3d/src`

| File | What it holds |
|---|---|
| `plan.js` | `OPTIONS`; walls, openings, rooms and measurements for the chosen options (`buildPlan`) |
| `house.js` | `createHouse`, walls, trim, stairs, porch, site |
| `roofs.js` | upper roof, front gables, and the porch, garage and rear roofs |
| `gutters.js` | Gutters, without downspouts |
| `lights.js` | Outside light styles and floodlights |
| `christmas.js` | Christmas lights: their strings, bulbs, shine, outlets and cords |
| `lighting.js` | The lighting test: rooms and kinds of light, the 4" canned lights, how strong each lamp is, its light and shadows |
| `housenumber.js` | House number, its digits and the places it can go |
| `cameras.js` | Security cameras: their places, aims and shape |
| `hosebibs.js` | The three hose bibs |
| `meters.js` | Gas and electric meters |
| `fence.js` | Fence, its gates, and the garbage cans |
| `firewood.js` | Firewood rack behind the garage side's gate |
| `lot.js` | Lawn, lot line, sidewalk and street |
| `patio.js` | Small table with two chairs, grill, the heaters of both porches and the shoe bench by the door |
| `garden.js` | Vegetable garden and the walkway around the back corner |
| `generator.js` | Whole-house generator behind the garden, an option |
| `airconditioners.js` | The two air conditioners behind the kitchen |
| `basement.js`, `wells.js` | The basement's floors, ceilings and furnishing; its window wells |
| `stations.js` | The rec room's sewing table and haircut station |
| `doors.js` | Every hinged, sliding or pocket door, closed or open, and lifting the garage doors |
| `doorhandles.js` | Styles of the levers, and the pulls that go with them |
| `garage.js` | Garage door styles |
| `frontdoors.js` | Front door styles, their opening, frame and hardware |
| `hall.js` | Front hall's two-tier light, also used in other rooms |
| `columns.js` | Porch column styles |
| `stonework.js` | Raised stones on the stone columns, porch base and number post |
| `windowtrim.js` | Trim around the windows in the brick, and the doors on the sides and back |
| `dormers.js`, `siding.js` | Dormer styles, trim and complete looks; siding pictures |
| `baseboards.js` | Baseboards, traced from the walls |
| `kitchen.js`, `cabinets.js`, `hardware.js` | Main kitchen; Shaker fronts; pulls and knobs |
| `cookware.js` | What is kept in each of the kitchen's drawers and cabinets |
| `appliances.js` | Insides of open appliances, and the ways they open |
| `living.js` | Sofa, chairs, tree, piano |
| `fireplaces.js` | Fireplace styles, with the TV above and the wall lamps beside them |
| `porchchairs.js` | Styles of the chairs and small tables on the front porch |
| `seating.js` | The other couches and chairs the living room can have |
| `sitting.js` | The layouts the master bedroom can have: its bed, TV and sitting area |
| `chandeliers.js` | Styles of the light over the dining table, and the wall lamps beside the window |
| `rooms.js`, `pieces.js`, `shapes.js` | Other rooms; furniture; basic shapes |
| `mudroom.js` | Mud room cubbies, and the baskets, closet shelves and jacket rod around its rear |
| `counter.js` | Prep kitchen counter appliances and under-cabinet lights |
| `pantry.js` | Pantry shelves and food, broom, vacuum, wet mop and robot vacuum |
| `tools.js` | Garage pegboards, shelves and tools |
| `gear.js` | Snow blower, the sports and car washing things on the pegboard, and the ball locker outside |
| `vehicles.js` | The two cars and the EV charger |
| `walk.js` | Walking around: controller, keys, mouse and touch, doors that open by themselves, camera |
| `opener.js` | Opening cabinets and drawers with a click |
| `use.js` | The use button: opens appliances, sits, lies down, takes the broom, runs water, lights the fire and the grill |
| `smoke.js` | Smoke that rises from the open grill and fades away |
| `notes.js` | Musical notes that float out of the piano while someone sits at it |
| `screen.js` | The cartoon on a TV while someone sits or lies in front of it |
| `solid.js` | What a walker stands on and bumps into |
| `sight.js` | What can't be seen from outside or during a walk, so it isn't drawn |
| `person.js`, `person.bin`, `person.webp` | The third person figure and its walk; baked shape and picture |
| `rings.js` | Red circles around the lights |
| `mirrors.js` | Mirrors that show the room during a walk |
| `measure.mjs` | Rooms, windows, doors and sizes read from the model, for `house-design.md` and the tests |
| `cost.mjs` | Writes the owner's cost estimate, counted in the model. She doesn't want that page found: never link to it or write its address anywhere else |
| `floorplan.mjs` | Draws the three floor plans on the site's `index.html`, always from the design the page opens with |
| `coverage.js` | How much of the lot the roofs, buildings and paving cover, against the city's limits |
| `bricks.js` | Estimate of the bricks and dormer stone the choices need |
| `floortile.js` | Styles of the tile on the floors that aren't hardwood, and the rooms that have it |
| `flooring.js` | Floor area of the hardwood, tile and vinyl |
| `products.js`, `card.js` | Brand, model and page of each chosen appliance; the card that a click on one opens |
| `arrange.js` | Editing the furniture: picking, dragging, turning and deleting a piece, undo, and the layout's text |
| `dimensions.js` | The sizes drawn around the front, rear and side views |
| `builder.js` | Collects shapes into meshes, section by section |
| `materials.js`, `colors.js`, `art.js` | Materials and drawn textures; color lists; canvas and random number helpers |
| `main.js`, `template.html` | State, camera, panel behavior; panel markup and styles |
| `panel.js` | Which section and group of the side panel each choice is in |
| `settings.js` | Saves the panel's choices between visits and in shared links; reads and sets groups of them |
| `designs.js` | The ready-made designs in the Design list |

## Essentials

- **Units:** plan feet. x runs left to right seen from the front, y from the
  rear to the front, z is up from the first floor. The second floor is
  z = 10.27 (`FLOOR2`) and the basement z = -10.27 (`FLOOR0`). World coordinates are `(x - 28, z, y - 26)`.
- **Sections:** all drawing happens inside `B.section(name, inputs, draw)`. It
  is redrawn only when `inputs` changes, so list everything the drawing uses.
  A missing input shows up as a control that does nothing. Sections cannot nest.
- **Drawing on demand:** the picture is drawn only after `redraw()`. Anything
  that changes the scene must end there; `rebuild()` and `refresh()` do.
- **Groups:** a mesh is shown or hidden through its group (`f1`, `f2`, `furn`,
  `furn2`, `roof`, `site` and others). Use the group for the right floor.
- **Upstairs:** `spot` and the furniture in `pieces.js` add the floor height
  themselves. `B.box` and the basic shapes that `pieces(...)` passes along from
  `shapes.js` (`box`, `round`, `glow`, `swivel`, `wovenShade`) do not, so add `FLOOR2`.

## Recipes

- **On/off option:** add it to `OPTIONS` in `plan.js`. `main.js` makes the
  checkbox and its Show button from that list, where `PANEL` in `panel.js` says, so add its id there and no markup. Read `o.id`
  where it is drawn and include it in that section's inputs. If it moves walls, change `buildPlan`.
- **Checkbox in View:** add an `id` checkbox beside `doors` in
  `template.html`, a default in `state.options`, and the id to the line for
  `doors` and `appliances` in `main.js`'s change handler. In `house.js` pass
  `o.id` only to the sections it changes, and list it in their inputs; that is
  what keeps the redraw small. Checkboxes that only show or hide something, such
  as Labels and Furniture, set `state` and call `refresh()` instead.
- **Panel section:** the house's choices are in `PANEL` in `panel.js`, by section and group; `settings`, the Reset buttons and the designs follow it. A new dropdown of styles
  also gets a line in `STYLE_ROWS` in `main.js`. For a new section copy a `<details>` block in `template.html` with its `data-rows` and `data-reset`, and give its summary color
  chips or a `now-…` text set in `refresh()`. Don't add a catch-all section.
- **Any new control:** put it in `PANEL`, or, in View, Lighting and the sliders, list its place in `state` under its section in `settings` in
  `main.js`, so it is saved between visits, reset with the section and, outside View,
  part of every design. `control(path)` must find it. Consider using it in
  some of the ready-made designs, with a field in `settings()` in `designs.js`.
- **Floor tile style:** add `[id, name]` to a group in `floortile.js` and its picture to `DRAWN` under that id, drawn in feet on a sheet that repeats.
- **Ready-made design:** add a line to a group in `designs.js`, naming colors and styles as
  the lists do. An unknown name is skipped without an error, so run the
  `home-3d-designs` tests. Look at the street view, the kitchen and the living room, and
  compare it with its neighbors in the list. Renaming one is safe.
- **Color:** add a paint to `PAINTS` or a wood to `WOODS` in `colors.js`, and every
  color dropdown gets it. A color for one material goes in that list's `special` group; a
  list's own shade of a shared color goes in its `paint` or `wood`. The first entry in a
  list is the default. A new list uses `full()`, and needs a row in `PAINTS` in `main.js`, a place in `PANEL`
  and handling in `M.paint`. Its key becomes the dropdown's `id`, so it can't match an
  `id` in `template.html`.
- **Lamp or canned light:** `F.sconce(spot(...), 0, z)` in `wall lights` or `wall lights 2` in `rooms.js`, or a point in `CANS` or `cans2` in `lighting.js`. Any other new lamp calls
  `s.light(kind, u, v, z)` or `B.light(...)` where it is drawn, or it stays dark in the lighting test. Update the list in section 15 of `house-design.md`.
- **Front door, garage door, column or window trim style:** add `[id, name]` to a group in
  `frontdoors.js`, `garage.js`, `columns.js` or `windowtrim.js`, and a drawing under that id in the same file. Look at it up
  close, from the street, in black paint and in a wood color.
- **Dormer style:** add to `STYLES` in `dormers.js`, a texture in `siding.js`
  if needed, and perhaps one of the `LOOKS`. A new `relief` name needs a `RIBS`
  entry or its own branch, or it is drawn as panel joints. The trim is sized for
  the present dormer window, so check it if that window changes.
- **Furniture:** use the pieces in `pieces.js` before drawing something new.
  `spot(x, y, turn)` stands a piece with the middle of its back at (x, y).
  `chair` and `deskChair` go by the middle of the seat, and `swivel` by its
  center, with its turn measured clockwise from facing right.
  Check that it clears door swings, windows, walkways and baseboards.
- **Window:** add a `win(...)` to the wall in `plan.js`. Wrap it in `opens()`
  for a crank. The trim, wall cutout and window count follow.
- **Shower or tub:** also add its rectangle to `TILED` in `baseboards.js`, or a
  baseboard runs through the tile.
- **Something that swings, drops or slides:** draw it closed, inside
  `B.swing(...)` or `B.slide(...)`. For an appliance use the helpers returned
  by `appliance(...)`: `side`, `drop`, `pull`, `shell`, `cold`, `oven`.
- **Curved or slanted surface with a texture:** default texture positions
  come from each flat face, so rows break on curves. Use `B.decal` with your
  own positions, as the porch arch does. Shingle courses must run level and
  line up with the roof beside them.
- **Moving a wall:** changing `plan.js` moves the wall, its trim and most
  baseboards, but not everything. See "What does not follow the plan" in
  [architecture](references/architecture.md).

- **Something new to walk past:** nothing to do; `solid.js` reads the finished
  meshes. Draw a chair, couch or table inside `B.slim(...)` for its smaller hit box. A new section people walk on must be added to its `GROUND` list, or
  its edges block them. Then check that the rooms can still be reached.
- **Something new to use while walking:** cabinets made with `doors` and `drawers`
  and appliances made with `appliance(...)` work by themselves. For the rest call
  `B.use(...)`; see "The use button" in [architecture](references/architecture.md).
- **Another person:** run `scripts\person.cjs`; its source files are listed at
  "The person" in [architecture](references/architecture.md).

## Traps

- Two materials in the same plane flicker. Offset one by 0.01 to 0.02 ft. That includes the ends and top edges of boxes that share an end.
- Code after a `//` on the same line is lost without an error. It happened to the top rail of the shower frames and to the Edit button.
- There are no shadows, except in the lighting test. Grooves and panels need a darker edge to be seen.
- The light is warm. Pale colors without `TINT` look tan.
- A new shiny material reflects nothing until it is in the `envMap` list near the end of
  `createMaterials`. Glossy dark ones reflect blue sky; give them a low value there.
- `rnd()` in `art.js` is a seeded sequence. Pictures are drawn when first needed, and each
  starts at its own place in it, so the order doesn't matter. The older ones have theirs in
  `PLACES` and `PLACES_OF` in `materials.js`, which keep the look they had; a new one needs no entry.
- The page shows the outside first and fills in the rest. A page script that needs the
  whole house calls `H.finish()`; `run.cjs` and `pictures.cjs` do that by themselves.
- Do not change the shared index of `roundedBox`.
- A material that is repainted after the house is drawn, or found by its name, must be in
  `APART` in `materials.js`; else it keeps its old color. See "Keeping it fast" in
  [architecture](references/architecture.md).
- Some code finds windows by their position in `P.ext1`. Add new walls and
  openings after existing ones, or check the uses listed in
  [architecture](references/architecture.md).
- Do not start pictures in parallel with the build, or open a picture in
  parallel with taking it. You will see the old one.
