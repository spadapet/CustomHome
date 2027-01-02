# Design decisions

The owner's choices for `home-3d`, newest version only. Do not bring back
anything under "Removed or rejected".

## Source

- **The architect's set dated 12.28.26 decides everything:** five sheets with the basement, first and second floor plans and four
  elevations. The owner asked for its wall and window locations exactly, and for a design option
  that is exactly the blueprint: that is "Blueprint", and it equals `defaults()`. Only the built-ins of the mud room are his own (see Mud room). The set replaces the ones of 12.27.26 and 12.18.26,
  the old front elevation and the basement scan. It is not in this repository, and its file name has the address in it, so never copy it here.
- **What it took over from his comments and from options:** the straight wall behind the pantry, the 78" mud room, the dining room 6" to the left, the walk-through guest closet, the patio level with the pavers, the front steps that stand out, stone around the house,
  the 53° front gables in stone, the deeper Bedroom 2, the laundry on the rear wall, Bedroom 5's window on the garage side and the library's side window. He had the options and sliders for these removed. Don't bring them back unless asked; he kept `dining`, one foot deeper, in case he needs it later, and the owner asked for the one for Bedroom 5's window again (`rearEgress`).
- It was measured from the vector lines with pdf.js. Walls and most openings are where the plans draw them. Heights, and the widths of
  the windows seen from the street and the sides, are the elevations'.
- **What the owner asked for that the drawings do not have** became options, off by default, or stays as furniture. An option that made no sense
  on the new drawings was dropped: wide stairs, sunk garage steps, square bedroom corners, the wide laundry (it is a rectangle now), the short garage roof
  (it is short now), the layouts of the patio steps, and the other guest rooms.
- **Where the drawings disagree with each other,** for the architect: the side views draw shingles where the front view and the plan show the garage's and
  front porch's roofs with square ends (drawn square here); some window and garage door positions differ between plan and elevation, the rear door's too; the front steps are only on the plan; the back steps are two on the plan and three on the
  elevation; the dimensions printed at the rear (15'-4" and 25'-6") are not those of the drawn dining bump-out (15'-10" and about 25'-0", followed here); Bedroom 5's closet prints 4'-0" deep and is drawn about 3'-8"; the fireplace bump-out is on the plan but not on the elevation; the front door pair is 6'-8" though the owner wants 8 ft doors.
- The plan's north arrow makes the front west, but the architect named the front
  drawing "East Elevation". The model keeps front = west.

## Basement

- Same extent as the house without the garage and porch, 9 ft ceilings, the wall color of the other floors, white trim.
  Luxury vinyl in the color of the hardwood upstairs, which the owner asked for twice: while it shared the hardwood's material it looked like hardwood. So `vinyl` has its own planks, 9" by 5 ft, even and beveled without knots, painted with the hardwood's color. The stairs stay hardwood. Bath in tile.
- **Rec room** with a TV on the left wall, foosball, a card table in the
  bump-out under the dining room and a bench. The furnishing was chosen here; the owner had the arcade cabinets, the low bookcase and the one on the front wall removed.
  Instead of a ping-pong table the owner wants a sewing table and a haircut station (`STATIONS`). Both are on
  the right wall, the sewing table in the front corner where the bean bags were. The middle of the room stays open.
- **Bedroom 5** has a queen bed, desk and love seat (as in the kids' rooms). As drawn, its window is on the garage side, so that the garden can be larger, and its closet
  is 13'-1" x 3'-8", all the way across the front end, with two sliding panels. The closet follows the closet rules below.
  With **"Basement bedroom window on the back"** (`rearEgress`, off) the window and its well are behind the house instead, where they were before the blueprint set: the owner asked for that option back, in the same place. As then, the air conditioners stand right of the well and the garden is two smaller beds, so nothing covers the grate. The closet and the furniture stay. The bed's usual spot is in front of that window, but the owner's layout has it against the wall across from the door, so the way out is free.
  **Bath 5** has a tub and shower in one, where a shower is drawn, and a high window.
- **Unfinished:** the owner extended the furnace room's wall all the way across and took out the wall beside
  the furnace, for one large storage room with the furnace at its end. One door, where the plan draws the furnace room's. Epoxy floor, concrete outer walls, open joists, shelves on the long wall.
- **Read from the marks or assumed:** the space under the stairs is a closet.
- **Kept empty:** the corner behind the stairs, for a kitchen later. The owner had the closet there removed; put nothing in it.
- **Posts:** the architect draws steel posts and footings under the beams. The owner first wanted to try without, then asked for the one in the middle of the rec room as a thin pole: the drawn 3 1/2" round pipe at its drawn spot, (19.74, 18), white. The next one is inside the storage room's wall. The engineer decides.
- **Windows:** by default only Bedroom 5 has a way out (sill 3'-6", well 36" clear, ladder, grate that
  opens from inside). The rec room and the bath have the drawn high windows (`slits`), 2'-8" wide. They used to be taller and lower, in
  shallow wells. The owner asked for them completely above the ground, so they are only 10 1/2" tall, between the pavers and the brick, with no
  wells, and the ceiling has a raised pocket at each. The front one in the rec room is drawn behind the stone foot of the fireplace's bump-out, so it
  stands 3'-3" farther front, centered under the first floor's window. The builder has to confirm the window, the steel over it and the joists there.
  The rec room once had an option for a way out with a well; the owner removed it. The bedroom's well
  sits in the pavers behind the cans, under a flat grate. The builder should confirm all of it.
- The finished part counts in the whole-house total; the storage and furnace room does not.

## Outside

- **Roof:** as drawn: 7:12 (30 degrees), ridges from side to side with a gable at each end, 37'-7" to the top, and a lower ridge over
  the garage side. Its angle is fixed: the owner wants the angle slider
  to change the front gables (he calls them dormers) and never the main roof, in the ready-made designs too. Sliders: dormers 20 to 60 degrees, from the
  drawn 53 (16:12), and 30 to 38 ft. He also asked for a right dormer angle unlike the other two: `rightDormer`, off as drawn. It is off in "Custom home" too, where all three are 53. Its slider starts at the angle of the others. Shingles to start; metal everywhere or only on the low roofs is
  a choice. Under a lower height limit the roof bends to a gentle 3:12 top. On the earlier hipped roof the owner tried
  other tops, disliked them all and asked for this one back: do not offer them again. The lot's zone and height limit are not confirmed. The rear low roofs
  have one slope. The dining room and patio share one roof, held at the patio's corner by a plain 5" post on a pad, as drawn; he had asked for the smallest possible one.
- **Under the eaves** the wall goes right up, with no flat board. The garage side had one on each floor and the owner
  said something was wrong with them: no other wall has one, and they stayed when the roof was hidden.
- **Gutters:** on every straight eave, in the roof trim color, 6" on the main roof and
  5" on the low ones. They stop at the front gables, and the
  front porch has none. They hang just below the shingles, which lap over
  them. The drawings show no gutters. There are no downspouts: the owner first had them as an option, then asked for none at all. Do not add them back.
- **Walls:** brick to start; lap siding and board and batten are choices, and all three stand on the stone base. The owner asked for stone
  around the whole house and the drawings have it now, so it is not an option: it goes up to the level of the first floor, in the color of the porch columns' stone. The owner had the 4" course of smooth stone on top of it removed, so the brick starts right on the base. Above the front porch's floor there is no stone: the brick goes down to the aggregate there, as they asked, and the stone on the sides ends at the corner. The elevations leave some upper walls
  blank, without the brick pattern. They were lap siding here for a while, but the owner says all of the house is brick, so never put boards there.
- **Front gables:** two over Bedrooms 4 and 3 and one over the laundry, smooth cut stone with a narrow window near the top, as drawn. Their walls stand out
  6" from the brick (5" at the laundry): 2" and 1" read from the plans, and 4" for their own facing, which the owner found missing there. Windows are centered in them.
  The narrow window (`pane`) is 11" by 30" with its frame, measured from the front elevation, and higher over the garage. The owner calls these vents
  and asked for them as drawn, so his older saved designs use it instead of the arched `vent`. `louver` is the same size with slats, and Custom home uses it since December 29, 2026.
  The owners found the garage one odd where it sticks up over the roof behind it, and asked for other roofs without changing the floor plan: `rightRoof`, with six choices. The opening one is still as drawn.
  They drew `past` themselves, on a picture: not all the way to the rear, just a couple of feet past the top, with an upright triangle standing on the rear slope.
  Recommended to them: the steeper roof behind it, which keeps the three gables alike and leaves nothing sticking up.
  As drawn, where it passes the ridge behind it, its back is an upright gable at that ridge, with edge boards and a small square window, as the
  rear and side elevations show. The owner pointed this out; it was a sloped hip before.
- **Dormer looks:** 39 wall styles in groups, decorative trim, shutters, flower
  boxes, color choices and 43 complete looks. The owner wants plenty of looks
  that never need repainting, so the "No repainting" groups use only stone, brick,
  metal, slate, tile, vinyl and composite. Their trim colors assume aluminum,
  cellular PVC, stone or copper trim. Their windows have 21 trims in three groups, most of them the same drawings as around the other windows. The owner asked for one like
  "Stone all around", and saw the dark casing stick out past the stone: only "Plain", the default, has that casing now, and every other trim goes back to the window's frame. "Left dormer" and "Middle dormer" can differ from the one above the garage.
- **"Modern Tudor" design:** after the owner's photo of a house: light greige brick, thick
  black roof edges and gutters, and three different gables: brick with a tall vent, white stucco,
  and greige board and batten.
- **More designs after the owner's photos:** "Brown brick Tudor" (rustic brown brick, timbered and stone gables,
  cedar garage doors), "White siding, metal roof" (white lap siding, blue gray standing seam roof, white
  windows) and "White siding, black windows" (white siding, black windows and gutters, shingles above and black metal on the
  low roofs, square columns on stone). They copy materials and colors; the house keeps its own shape.
- **Front doors:** by default the drawn pair, 6'-8" high under an arched window. The owner's own pick from before is a style: a dark walnut arched pair, six panes over a
  panel, lever with a deadbolt above it, white arched trim, 8 ft at the top of the arch. 14 styles in four groups. The opening is 5'-6" wide. Each
  door of a pair is about 2'-8", so the builder should confirm which door is the
  required exit. The owner later asked for an option with 2 ft doors, `slimEntry`, off by default. It is for the pairs only: one 2 ft door would be too narrow. With one of them open there
  is about 1'-10" to walk through, so both have to open for furniture, and neither can be the required exit by itself.
  Colors are the shared lists; see Colors.
  The inside is white to match the trim, whatever the color outside (`halves` in `frontdoors.js`). The owner later asked for a choice: "Same front door color inside" (`entryInside`), off as drawn and on in Custom home.
- **Garage doors:** 34 styles in three groups, some without windows. Default is "Plain", as drawn. Wood colors show grain.
- **Garage side:** pavers from the house to the fence behind the gate, with no grass or shrubs.
  In front of the gate the owner wanted about half of that, so the walk there is as wide as the gate opening.
- **Garden:** vegetables, not flowers: the owner grows cucumbers, green beans, snap peas and the
  like. It is in the back corner: dark soil, a low limestone curb.
  Those three climb cedar trellises that stop below the sink and pantry windows. The low crops in front
  (zucchini, peppers, basil, carrots, lettuce) were chosen here. It is
  one bed from the air conditioners to the corner, in line with the side of the house as he asked (it stopped 17" short of it), and 6'-6" deep because he asked for a deeper one. Stepping stones
  in it reach the trellises.
- **Air conditioners:** two, beside the dining room, where the owner swapped them with the garden, below the kitchen sink window. 15" from the brick and the dining room, 2 ft apart, about 1 ft from the bed,
  nothing above. With `rearEgress` they are past the window's well, below the pantry window. Size (2'-9" square, 3 ft high) and clearances are typical ones; the installer must confirm them.
- **Walkway to the back porch:** the side pavers turn the corner, pass the garden
  3 ft wide and end at the patio, as the owner drew it. They take the
  walkway color. The owner took a foot off the yard side to bring the impervious coverage down.
- **Pavers along the fence:** 2 ft wide around the whole back yard, both sides and the back, so that
  the owner can mow without hitting the fence. On the left
  they join the walkway, so that side is all pavers behind the gate; the owner crossed out the strip of grass and shrubs there.
- **Paver corners:** all square, front and back. The owner did not want curved ones. Only the garden bed's curb is still rounded.
- **Left side walkway:** pavers follow the left wall through the gate and join the
  patio. At the front they turn around the porch, in front of the shrubs, to the front walk, as
  the owner drew it (the `wrapWalk` option, on by default). Turned off, they end at his earlier
  idea: steps set into the left end of the porch, between the house and the corner column. The walk is 4'-9 1/2" wide along the house and 4 ft wide in front of the porch.
  The beds between it and the porch are 3 ft deep. The owner drew both of those smaller than before (4 1/2 ft and 5 ft).
- **Front steps:** they stand out from the porch between the middle columns, two 12" treads and three equal risers, about 9'-4" wide as the plan draws them, and the walk to them is as wide. The owner once drew them as narrow as the door and had an option that set them into the porch;
  with the 12.28.26 set he said to keep the drawn ones and delete that. The flat elevations leave them out.
- **Front porch height:** 6" below the front door, as drawn. The owner called an earlier sill, 3 1/2" up, a trip hazard, so the `flushPorch` option keeps his level one,
  1/2" below the sill with a metal threshold in between. Custom home had it on until December 29, 2026; now it is as drawn there too.
- **Porch floors:** exposed aggregate concrete with cut joints, as in the owner's photo of a driveway, on top of the front porch, on its steps and on the whole back patio with its
  steps. The front steps were pavers until the owner asked for them to match the porch. It has the color of the pavers, as he asked after seeing it gray, and one setting colors both. The paths stay pavers right up to it. The front porch's base is stone, like the base of the house. It had an option for aggregate, which the owner
  used for a while and then removed. `poured` in `house.js` draws it with its joints; on the front porch one is in the middle of the front door (`CUTS`).
- **Front porch chairs:** two pairs against the front wall, one on each side of the
  door, with a small slatted table in each pair. They were brown upright Adirondacks until the owners asked for different ones, so `porchChairs` now offers nine styles (`porchchairs.js`). It starts with black metal
  frames with wood slats, which go with the dark window frames and the chairs in back. The owner does not want rocking chairs, and wants chairs that last through all seasons, so none rock and only the club chairs have cushions. No pillows or plants. They are furniture, so the Furniture checkbox hides them.
  An electric heater in the ceiling over each pair matches the one on the back porch, as he asked.
- **Back patio furniture:** a 30" round table between two armchairs, with their backs to the wide window, since the owner wants the furniture against the wall and the glass as much as possible. The glass door to the right of it stays free. They are there instead of the picnic table he had first, and a gas grill at the back left,
  out from under the roof, since the fire department does not allow barbecues or gas heaters under an extended overhang. So the heater is electric,
  61" long, set into the porch ceiling; it is part of the roof, not furniture.
  Someone walking around can use the grill, as the owner asked: look at the lid to open it, with fire and smoke
  that fades as it rises, or lower down at its two doors, with a propane tank behind them. No food on it.
- **Fire pit** (`firePit` in `patio.js`): a portable one on the open corner of the patio, unlit, asked for on January 2, 2027 "somewhere around the porch"; she means to move it around, so Edit can. An earlier one on the lawn, with chairs and pavers, was removed.
  Birmingham's fire code (307.4.3) lets a portable one burn only 15 ft from structures and anything that burns. The patio is where it is kept, so never draw it lit there. The roof over the patio and the rear fence are 29 ft apart, which leaves no room behind the patio; about (44, -18), on the lawn behind the kitchen, measures 15 ft to the house, its roof and the fence, but only 11 ft to the shrubs there.
- **Lot:** 75 by 130 ft, as the owner said and the county's parcel map shows. He asked for the lot line around it and the sidewalk in front. The line is a strip of darker grass, as he asked, instead of red, and stops at the driveway.
  The model has the lot centered on the fence, which leaves about 43 ft from the front wall to the front line. The boards stand on the line and
  the posts reach 2 to 3" over it. The sidewalk (5 ft wide, 1 ft outside the line), grass, curbs and road come from the county's map and aerial photo, and the driveway
  runs out to the road. Do not write the address in the project. The Top view shows the lot's size and the setbacks as modeled (below), but they have not been checked against the city's rules.
- **Sidewalk across the driveway:** it is sidewalk there, not driveway, the owner says. It is a lighter concrete with its own joints, and counts in no paving total, since it is outside the lot.
- **Sizes of the lot:** asked for on the Top view, in feet: the lot's width and depth, and the front, rear, left and right setbacks (`lotSizes` in `dimensions.js`). They go from the property line to the brick, not to the eaves or the stone base.
  The rear one is to the dining room, the nearest wall, with the main wall beside it; the front one is to the front wall, with the porch beside it. They show only with the whole house, not on a chosen floor.
- **Sizes on the elevations:** the owner wants the house's own sizes there, not the patio or pavers. `dimensions.js` gives them, on the outside of the brick:
  below, the parts, the house and the house with its porch, and on the front, as he asked, the distance to the property line on each side; above, the upstairs walls and the roof edges; at the left, the heights.
- **Brick estimate and floor area:** the owner asked for both under House Stats (he renamed it from House size): how many bricks the selection needs, and the area of the first and second floor without the basement.
  `bricks.js` counts the outside brick with openings and the strips behind the lower roofs taken out, plus brick dormers and columns, at 6.86 standard bricks per sq ft (3.75 long thin ones)
  and 10% extra, to the nearest 100. The brick sizes and the 10% were chosen here. Siding takes the walls out.
- **Dormer stone estimate:** the owner asked for the square footage and count of stone when the dormers have it. `stones()` in `bricks.js` gives a line for each kind of stone, and the table is hidden without any.
  Stones are counted at the sizes drawn: about 1 per sq ft for cut stone and fieldstone, 3.4 for ledgestone, and one 32" x 18" block per 4 sq ft. Stone trim, corner blocks, columns and the stone base of the walls are not in it. The base is taken out of the bricks.
- **Flooring areas:** the owner asked for hardwood, bathroom tile and the basement's luxury vinyl. `flooring.js` measures the drawn floors between the walls, doorways included, so it follows the options.
  The tile in the mud room, laundry and mechanical room is on its own line. What is under cabinets, tubs and showers counts; stairs, wall tile and cutting waste do not. The powder room is drawn in hardwood.
- **1' x 1' grid:** the checkbox in View draws it on every floor and, since the owner asked to see it outside too, on top of the grass, pavers, driveway, sidewalk, street, porches and their steps. Inside, stairs stay plain.
- **Room sizes:** the checkbox in View shows only each room's size. The owner had the room names removed from it.
- **Appliance card:** a click on an appliance opens a small card with its brand, model and a link to its page. The owner asked for this in place of names switched on by a checkbox, so do not bring the names back. `products.js` holds the ones he chose; `B.name()` marks where each one is.
  An appliance with no chosen model has no card; do not make one up.
  The Ninja page is the maker's Canadian one, because its US page is gone. Clicks work on a chosen floor only, not in the outside views or on a walk.
- **Editing furniture:** the owner asked for a way to select a piece of furniture and move or delete it. Edit has to be switched on, so an ordinary click never moves anything. Only loose furniture moves: not cabinets, plumbing, closets, machines or what hangs on a wall. He asked for the storage bench outside to move too, so the ball locker, the firewood rack and each garbage can do as well. She asked for the garage too, in groups where that makes sense: the workbench, its pegboard, the mower, snow blower, shop vac, rakes and shovel, leaf blower, both cars, the five bikes together, and the shelves over them as two pieces. Only the long wall of pegboards and shelves stays, since it fits nowhere else.
  A lamp goes with its table and a TV with its console; chairs move one at a time. Overlaps turn red and are not refused. There is no adding of furniture. Turning by 45°, snapping by the inch and the arrow keys were chosen here.
- **Lot coverage:** the owner asked for it under House Stats. `coverage.js` measures the drawn roofs, walls and paving from above, so it follows the options.
  The limits come from the city's zoning ordinance, sections 2.06, 2.08, 4.30 and 4.31, and are the same in R1 and R2; which one the lot is in is not known.
  Buildings (30%) leave out open porches, the upstairs bays and eaves up to 2 ft. With the new drawings they are just under the limit (29.5%).
  Impervious surfaces are at 63.2% and the front yard's paving at 41.5%, both over. Impervious (60%, because 40% must be open) counts every roof and all paving on the lot. Front yard paving (35%) is measured from the
  front wall; the city measures from the required setback, the average of the neighbors' or 25 ft, which can turn out lower. The city decides; this is not approval.
- **Fence:** 6 ft cedar with a flat cap, 35 ft behind the main rear wall (about 30 ft
  from the dining room). The owner set the clear space from the brick to the fence: 9'-9"
  on the left and 9' on the garage side, which he calls side 1. He had them the other way around first, then moved the house 9" toward the garage side.
  The house stays put in plan feet, so it is `LOT` and the fence that move.
  A gate on each side of the house, opening toward the back: a single one beside the
  garage, which the owner chose over a pair, 5'-3" wide and hinged at the house, and a single 4 ft one on the left, against the house as asked, so that the walkway
  goes through it. It hinges on the fence side and opens clear of the walk. Height and material were
  chosen here; no survey or local rule has been checked. Garbage, recycling and
  yard waste cans stand along the wall behind the garage's side door, on the back yard side, as asked.
- **Firewood rack:** the owner's pick, the Anleolife 8 ft rack with a hardtop roof (Amazon B0HCZ7XY1Y), against the garage side fence just behind the gate, where he circled it.
  98" wide, 18" deep and 51" high from the listing; the eave and shelf heights are read from its photo. No city rule on storing firewood has been checked.
- **Porch columns:** 25 styles, square stone ones by default, as drawn. "Porch column size", which the owner asked for to have bigger, grander columns, makes any
  of them 25% (Large) or 50% (Grand) wider, with a taller foot and cap, more moldings and a wider porch beam; Regular is the default.
  The owner found flat, square stonework wrong: the stones are raised, rounded and of mixed sizes, mostly long and flat, under a slim cap, as drawn. The porch base matches.
  They stand where the architect draws them: the middle two 4 ft from the middle of the front door. They frame the door and stay clear of the front windows, and the porch roof's arch spans between them. "Suits the
  style" gives timber styles cedar, modern ones black and others the roof trim
  color. Brick follows the house and stone follows the walkway, so the color
  choice changes only painted or wood parts.
- **Outside window trim:** 35 styles in six groups, for every window in the brick, and the doors on the sides
  and back. The front windows had the dark casing of the architect's elevation until the owner asked for all outside windows to follow the setting. The owner asked for "Long bricks all around" beside "Bricks all around": the bricks' long side runs along the window, where the first shows their short ends. In the two "Stone all around" styles no brick may show inside the stone, as the owner asked: it goes back to the window's frame at the sides and top, and under a door. Those in the front gables have their own, "Window trim" under Dormers, which the designs choose to suit the gables' walls. Default is a stone sill under a brick header, as drawn. Custom home had "Plain brick wall, no trim",
  since the owner wanted none around windows that have brick around them, and has "Stone all around" since January 1, 2027. Brick follows the house
  unless a color is chosen, and with stone parts the color changes only the stone.
- **Living room window and patio door:** they touch, and the owner saw the window's trim hanging over the door. One slim white post now stands between them inside, over the window's frame and none of the door. Outside, trim and sills stop at the line between them, so the sill can't stop the door.
- **Wide windows:** the owner wants each to be separate small windows that stand together, so that each has its own smaller shade: first the three beside that door, then every wide one in the house. They were drawn that way, but only their dark frames met, so they looked like one. A white post like the one at the door now stands between each two inside, in the big front ones too. Outside, their frames still meet.
- **Lights:** on the two middle columns and beside the garage doors. None
  between the garage doors. At the back, one like them on the brick between the patio door and the dining room, where the owner moved it. It was on the door's handle side, as he first asked, but the window there now joins the door and leaves no wall. The door opens outward to 90 degrees and clears it by about 2".
  The owner found the first ones, 14" tall, too small, and asked for "bigger lights or something else". The default is now a tapered lantern about 25" tall, with other styles and the
  small one in "Outside lights". The patio one is 16" tall, because only about a foot of wall is there. They grew upward, since a house number can be right below.
- **Floodlights:** four, wired, each with two heads that swivel, as the owner asked: at the rear, beside the dining room window, because there is no room above it; on the left side under the stair window,
  between the two cameras; over the garage's side door; and at the rear between the kitchen and prep kitchen windows, at the height he circled. He moved the side ones there from above the egress windows. His picture of the kind he wants did not come through, so the look was chosen
  here. No motion sensors drawn.
- **Security cameras:** seven, wired, as the owner asked, in the places he drew: under the porch roof's left corner, facing across the driveway; under the garage roof's right corner, facing the porch; at the rear, under the back porch's roof at the corner of the house, and near the garage side's corner; on the left, on both sides of the floodlight under the stair
  window; and on the right, near the rear corner, looking toward the street over the garbage cans and the side door. He removed the one near that side's front corner, so nothing sees the strip beside the garage outside
  the gate, or the right rear corner; turning the others does not help. He wants all of the outside covered. The aims came from a search, done again for three of them when the house moved, and a
  test checks that a person's chest is in view on nearly all of the lot, with 105° lenses. What is missed is mostly right under the garage one, close to the walls, and just outside the left gate,
  which the fence hides from there. Black bullet cameras were chosen here.
- **Meters:** the owner drew them on the left wall under the front window. Electric is now near the front corner, and gas toward the gate, 3 ft or more from
  the electric meter. The electric one is 3'-6" up, DTE's height for underground service, and the basement's panel is behind the same wall. Gas and
  electric companies have to approve the places.
- **Cost estimate** (`cost.mjs`): the owner asked for a page with a table of everything the house costs, updated with what the house uses. It is committed, but she doesn't want its address shown to anyone, so nothing links to it, search engines are told not to list it, and its address is only in `cost.mjs`. The build counts the amounts in the opening design; the prices are our rough ranges, except the chosen products'. It has two parts, because the owner compares it with a builder's price: the builder's part, and what such a price often leaves out (tearing down the old house, architect, appliances, finishing the basement, yard). The first version was far too high: it used guides for homeowners, whose prices already have the builder's profit inside, and then added that profit again. The house is in Birmingham, Michigan; the page names the city and never the street address or a builder's quote. When something is added to the house, add its line to `parts`.
- **AT&T fiber:** the owner's house will be wired for it and she wants it prepared for. I chose the places: a box on the left wall in front of the gate, so AT&T gets to it, and the internet panel in the storage room right behind it, clear of the electric panel's space. The list of conduits and cables is in `docs/page-notes/electrical.md`; the sizes there are our advice, not AT&T's rules. The cables, jacks and Wi-Fi points are not drawn. The architect has not been told yet.
- **Whole-house generator** (`generator`, off): the owner asked for an option to see how much space one takes. It is a 26 kW Generac, the biggest of the small kind, with its transfer switch beside the electric panel. It makes about 22.5 kW on natural gas, so with two air conditioners, electric ovens, an induction cooktop and a car charger it has to shed some of them; an electrician has to work out whether a bigger, liquid-cooled one is needed. Birmingham's Ordinance 2512 decides the place: behind the house, 5 ft from it and its eaves, 3 ft from the lot line, exhaust into the back yard. I chose the right rear, out of sight from the living room and patio. Its gas and power come from the left wall at the front, about 100 ft away. It can be moved with Edit.
- **Hose bibs:** three, asked for by the owner: on the right wall midway between the gate and the garage's front corner, so the cars can be washed; on the left wall between the gate and the electric meter; and on
  the dining room's side wall, next to the walkway, for the vegetable garden, the patio and the back. The owner asked for the first two places. The right one was first beside the garage doors, but he did not want a
  hose seen from the street, and then behind the gate, which was too far from the cars. It was then close to the gate until the owner asked for it in the center of that stretch of wall. The left one is between the gate and the gas meter, under the library's window, 4 1/2 ft from the fence; the owner had it moved away from the gate. Each is 19" up. The left and garden ones have basement behind them, so the pipes stay inside; the right one has the garage behind it, so its pipe
  needs protection from freezing. They are meant to be frost-free, with vacuum breakers. Green hoses on wall racks hung at all three at first;
  the owner had them removed, so do not bring them back.
- **Mailbox:** black metal, 15" wide, on the brick between the front door and the column to its right, with
  its bottom 44" above the porch. Kind, size and side were chosen here.
- **House number:** the owner asked for an option for where to put it: eight places, or None, above the front
  door to start with. In "Custom home" it is between the garage doors, where the owner moved it from above them. The number was typed in the panel at first. Then he had the text box removed and the number fixed (`NUMBER` in `housenumber.js`); the street
  still stays out of the project. Light digits on a black plate stand out on every wall. They are 4" to 8" tall, and Michigan's code
  (R319.1) asks for at least 4", strokes 1/2" wide, contrast, and a place seen from the street. Beside the door
  and on a column, the porch can hide it from some angles.
- **Site:** the walkway turns to the driveway. A walk runs from the
  garage side door to the front driveway. No trees outside.
- **Back patio:** as drawn, and no longer an option: flat, at the height of the walkway, covered to 6 ft from the house, one glass door by the dining room with two steps straight toward the yard and no landing, and a three-part window beside it.
  It goes left as far as the lawn does, up to the paver strip by the fence, which is wider than drawn: he asked for that when this was still his own `lowPatio` option. A door that opens out over steps may not be allowed without a landing.
- **Shoe bench:** the owner had one removed, then asked for five pairs of sandals outside the door, then for a little container for them against the wall, and last for a storage seat to throw shoes into, because the open crate looked like it would fall off. It is a cedar box, 16" deep and 18" high, with a seat that lifts up; the sandals are inside, and are drawn only while someone walks around, who can sit on it, or open it by looking down at it. Sitting down shuts the lid.
  It is 23" long, with its back to the dining room's wall, beside the steps.
- **Deck above the garage:** an option, off by default, solid concrete and empty: the owner had its
  furniture removed. Its front is at the drawn garage roof's middle, behind a strip of shingled roof. When it is off, its door becomes a window matching the other side.

## Windows and doors

- Windows are fixed glass unless they should open. Those have a crank at the
  bottom middle. Of two units side by side only one has a crank. Triple windows
  with a fixed middle keep a crank on each outer unit.
- **Andersen 100 grids:** the `grids` option, on by default because the elevations draw them, and asked for by the owner before that: Andersen's Colonial pattern with 3/4" bars and even panes of about 16" by 17", on the first and second floors. The balcony door and the patio door have them because the owner asked; the patio door is drawn without. With it off no window has bars: the front ones once kept theirs, and the owner had that fixed. The front door's glass belongs to its style, so it keeps its own. The owner took out the basement
  and the short, high windows (`HIGH`). The front door keeps its own style.
  Andersen lists 100 Series casements up to 3 ft wide and 6 ft high. The crank windows of the kitchen, prep kitchen and Bedroom 2 are 3'-2" to 3'-4" wide, the front gables' are 6.3 ft tall and the big front windows' 6.15 ft, so those need other sizes or another series. Not resized; the supplier should confirm.
- **Egress in the office and guest room:** the owner asked for a couple of egress windows in the office's side window, and for crank windows in the two big front ones for fresh air. The outer two of each crank open. [Andersen's 100 Series casement chart](https://www.andersenwindows.com/-/media/Project/AndersenCorporation/AndersenWindows/AndersenWindows/files/technical-docs/sizing/sizing-windows--100series-casement.pdf) (read December 2026) takes 7.79" off the width and 5.694" off the height for the clear opening, with the widest hinge. The IRC asks for 20" by 24", 5.7 sq ft and a sill at most 44" up. With the drawn crossbar the side window came up short, so it became three equal windows like its neighbors, without the small panes on top. The front ones keep their look, but their outer parts were 2" too narrow, so the split went from 28% and 71% to 31% and 69%: that window is the guest room's only one. The basement's are 2 ft wide, about 16" clear, which is too narrow by the same chart; not changed, the owner was told. The city and the supplier have the last word. Later the owner saw that the front sashes hit the porch chairs on the way open, and chose to crank only the office's right one, with the chairs and table moved 1.3 ft left. Then the owner had the guest room's right one fixed too, so each front window cranks only beside the front door, and that room's pair of chairs moved 1.2 ft right; the opening house has no chairs there. The one left is the guest room's only way out, so don't make it fixed or smaller. Check the whole swing, not only the open end.
- **Garage windows:** three high, long fixed ones in the right wall, 6 by 2 ft, sill at 6 ft. They were lost when the model was matched to the architect's drawings, which don't have them, and the owner
  asked for them back. The front one is centered between the gate and the corner, over the hose bib. The long mud room leaves no room for the rear one.
  The side door looked off center between the rear two to him, so `sideDoor` (off as drawn, on in Custom home) moves it 9" toward the front, to the middle. It does nothing and is grayed out with the long mud room.
- The other windows are the drawn ones. The guest room's side window and the high ones over the master bed and in Bedroom 4 are not on the new
  drawings, so they are gone. The library's side window is back, higher up, and Bath 2 has one again.
  Bath 2's is as tall as Ada's bedroom window beside it, sill at 3.16 ft, as the owner asked; it was drawn at 3.75, like the other baths' still are.
- **Inside trim** goes only around the outside of a group of windows. The owner once crossed out the wide white boards between the parts of one; the slim posts there now were asked for later.
- **Andersen colors, outside and inside:** the owner asked for a different window color inside, from Andersen's own list. The `twoTone` option, off by default, adds it, white to start with.
  The names and which series has them are from Andersen's comparison page, read 12/27/2026, and the shades are averages of its swatch pictures, so compare real samples. Both lists are grouped by series.
  When the inside is not the outside color, the 100 Series comes only in white and the 400 Series in white or pine; the A and E-Series take any pair. The page does not stop other pairs.
  The dark bronze is Andersen's now, a little lighter than the one guessed before.
- The stair window is upstairs only, as drawn, with its sill 3 ft above the second floor. The `stairWindow` option is the earlier one, centered on the second floor level, clear of the stairs.
- Doors are 8 ft, except the drawn front pair. Office doors open into the room, or into the hall if he chooses that. Closet doors open out
  of the closet, except where the plan draws them opening in: Bedrooms 3 and 4 and the master closet's from the loft. The guest closet's door to the guest room swings toward the front. The only pocket doors are the guest bath's and its toilet's, and those of the options `studyDoors` and `officeDoor`.
- Inside doors have one tall recessed panel, not two. The garage's side door to the outside is the same white door as the one from the garage to the mud room, with a white frame, as the owner asked; it was plain navy.
- **"Doors open"** covers every hinged door, inside and out, and lifts the
  garage doors. Off by default. In the office it opens only the glass door near the back desk, all
  the way against the wall. The one near the elliptical stays closed, as the owner asked. As pocket doors both open, and so they do at the rear wall (`officeMoved`).
- **"Windows open"**, asked for by the owner, cranks every window with a crank wide open: the sash stands straight out on a side hinge. The two beside the fireplace were fixed until the owner asked for casements that open away from it: each is hinged on the side away from the fireplace. They are 6.33 ft tall, over the 6 ft of the casements above. Fixed windows stay shut: the top and middle of the big front ones, the dining room's two side ones, the one at the end of the pantry (the owner's request), the stairs', the middle one of each three, and one of most pairs. The hinges were chosen here so that open windows clear each other, the open doors and everything outside. Over the two kitchen sinks the owner then had it switched: the right one, seen from the sink, cranks and the left one is the fixed picture window. It is hinged at the outer edge, away from the picture window: "to the left" was as seen from the yard, which is how the owner usually looks at windows. In the corner over the garage he had the front one hinged on the right, because open it stood right behind Bath 3's. The two on the front porch were hinged beside the front door until the owner had both flipped, so that people can still walk there when they are open: now they stand next to the chairs. She tried awnings along the top with everything below fixed, and went back to fixed panes on top and one casement per room, the one nearest the front door. The guest room's is its way out in a fire. In the dining room she had the two side windows fixed, since open they stood by the patio door and over an air conditioner, and the outer two of the three in back crank open instead, hinged at the outer edges. In Bedroom 3's pair, over the guest room, she had the left one fixed and the right one crank open, hinged on the right, so it mirrors Bedroom 4's.
- **Window screens:** the owner asked for them on every window that cranks open. Each is on the inside, as with real windows that swing out, in a slim frame in the window's inside color, and stays in place when the window is open. The fixed windows have none. Dark mesh was chosen here because it is the easiest to see through.
- **"Appliances open"** covers the refrigerator, freezer, both ovens, both
  dishwashers, and the washers and dryers. Off by default.
- White trim with sills and a decorative header. White 8" baseboards match the
  door trim, everywhere except the garage, tiled showers and the tubs. Their top
  is square and flat, with no profile. A small square-edged white strip, 1/2" by
  2/3", runs along the floor instead of quarter round.

## Colors

The owner asked for his own house as the default, from a share link: the page opens with "Custom home" and the furniture where he put it. Left out:
the floor and open doors he was looking at. The house as drawn stays in Blueprint. He later made his saved design "LilaFav1" the default for everything, so Custom home has the tall master bath window, and the right dormer's own angle on. Its walls are now the same as Blueprint's.
On December 29, 2026 he asked again for "LilaFav1" as he had it then: all dormers 53, slatted vents, the porch 6" down as drawn, and no swivel chairs or lamp table in the family room.
Then once more ("livefav1"), after the furniture could be moved everywhere: slab fireplace, narrow floor tile, number between the garage doors, the lower stair window, the kids' study closed to the hall with glass pocket doors to the kitchen, no wall lamps in the dining room or beside the kitchen window, and his arrangement of the basement, loft, office, kids' study, porch and patio.
And again on December 31, 2026: front door and garage doors in Natural oak, the 6 ft master shower (`shortShower`), and the loft with its sofa, one side table and TV moved and no swivel chairs. Lights he had switched off in the lighting test were left out, like the floor he was looking at.
And on January 1, 2027: navy front door, inside too, soft white garage doors, stone all around the windows, plain trim on the dormers' windows, white brick fireplace, U-shaped couch, no frosted glass, and his new arrangement of the guest room and the kids' study, without a desk in bedroom 5. Two lights he had off in the lighting test were left out again.
Later that day, from "LilaFav1" once more: the limestone surround on the dormers' windows, the tan fieldstone fireplace, no Christmas tree, and the garage's side door centered between its windows.
That evening, from "LilaFav1" again: no window grids, window frames White inside and Dark bronze outside, the master closet's window on, Bedroom 2's desk, chair and sofa moved over to the wall the bed stands against, and the firewood rack and ball locker along the fence behind the left gate. The two lights were left out as before.

Colors as drawn: brick Sand, front gables cut stone, garage Soft white, windows dark bronze,
roof Charcoal brown, floor golden oak in 7.5" boards running front to back, walls
Accessible Beige SW 7036, walkway Warm gray, cabinets Natural oak. Roof trim
and gutters are warm white, and dormer trim matches them.

The owner wants every color dropdown to have the full selection of colors and wood grains.
All of them share the same 47 paints and 29 woods, after any colors made for that material,
such as real brick blends or Sherwin-Williams wall paints. Brick, stone, slate, shingles and the
porch and walkway take a wood's color without grain ("Wood colors"), and so does stucco.

Design list, as asked: above all the sections, one choice sets everything; a large set such
as a talented designer would pick; the owner saves the present choices under a name and
removes only his own. Chosen here: 53 in 8 groups. Blueprint is
the architect's drawings; View is left alone and room sizes go back to their start; Custom
keeps choices not saved yet; a removed design can be brought back until the next change. The first saved design (`SAVED`), Custom home, is what the page opens with. The other four keep the owner's choices on the new house: all brick, level porch, no
grids and the tall master bath window.
- **Hardware:** the owner wants every handle, hinge, faucet and other fitting in bronze, never black. It is the material
  `bronze`: door levers and hinges, pulls and knobs, faucets, drains, shower fittings and frames, towel rings and hooks, toilet paper holders, closet rods,
  window cranks, and the hardware on the garage doors and gates. Lights, mirror frames and decor stay brass, the mailbox,
  house number and stair rails black, and the handles on stainless appliances steel.
  Doors have levers instead of knobs. The owner picked Baldwin's Tube lever with the contemporary round rose (PS.TUB.CRR,
  https://www.fergusonhome.com/baldwin-ps-tub-crr/s893352?uid=4274680) and asked for a choice of handles, which is `doorHandles` in `doorhandles.js`, under
  Colors. From Baldwin's pages: the lever is 4 1/4" long and stands out 2 3/16", on a 2 9/16" plate. His earlier choice, the Kwikset Halifax
  (https://www.amazon.com/dp/B0CPQYTL6V) with a square plate, is `square`. All styles are levers. The office doors' pulls and the pocket doors' flush pulls
  are round or square like the plate, and the front door's handle comes with its own style. Doors to the outside have the same
  lever on the inside and outside, but it is made for inside doors; those need a matching lock set.

## Kitchen and dining

- Island centered, with 5 ft aisles as the goal. Cooktop centered, 36", a Wolf CI36560T/S that he chose, drawn from Wolf's top view. Oak
  Shaker cabinets, fluted pulls, several hardware styles and cabinet colors.
- **Color of the built-ins** (`builtins`, under Rooms): one dropdown for all closets, the pantry shelves and the mud room. The owner first asked for the prep kitchen too, then said that its cabinets must not change, only the pantry shelves. They stay like the kitchen's, as the laundry's do. The first choice, "Suits each room", keeps the looks he already had: white closets and pantry, sage mud room. The mud room's wood bench stays wood.
- The owner wants the same 20" from counter to upper cabinets in the kitchen and the prep
  kitchen. Both use 36" cabinets with 15" ones above, and those doors line up.
- Apron sink, or undermount as an option. Bronze faucet with a matching
  built-in soap dispenser on its left. The hot water faucet belongs in the prep
  kitchen, not here.
- The main kitchen and prep kitchen sinks both use the Delta Essa 9113T-DST pull-down touch
  faucet (`essa` in `pieces.js`; 15-3/4" tall, 9-1/4" reach). It replaced a Delta Renaldi
  9184TL-DST the owner linked by mistake. The finish in the link could not be read, so it is
  drawn in bronze like all the hardware; Venetian Bronze, 9113T-RB-DST, is the Delta finish. Its touch control needs batteries or an AC adapter under the sink. The other sinks
  keep their own faucets.
- Fisher & Paykel DD24DT4DX2 dish drawers. Thermador MC30WP speed oven above a
  PODS301B steam oven, drawn from the maker's front photos. The owner asked
  for both to be raised 6" for easier opening: steam oven 16.5" to 42.3"
  above the floor, speed oven 42.6" to 62.2". The open microwave door is
  about 43" up; go higher only if the owner asks. Freezer and
  refrigerator are behind oak panels, side by side, with the ovens at the mud room's end. The owner wants them always together, so the option to have the ovens in between is gone.
- **Dining lights** (`chandeliers.js`): the owner asked for a choice of chandeliers and wants hers high, so the bottom of every style is 6'-6" from the floor, 4 ft over the table. The brass bar with shades is still the default. She also asked for a wall lamp on each side of
  the big window; they match the ones on the fireplace wall, which the owner moved from beside the fireplace to the far side of each window.
- **Christmas lights:** an option in Lighting, off by default, just for fun. He asked for strings of colored lights where they would really go, without any effect on the lighting, and to think about where they are plugged in.
  He then had the ones on the upper roof removed, since he can't reach them; don't bring them back. I chose big classic bulbs a foot apart on the porch roof, the garage roof and the low roofs behind, and small ones in the shrubs in front. Each run has its own outlet under the eave, so no cord hangs down a wall, and an outlet on each side of the front steps, so none crosses them.
- **Step lights:** the builder will put strip LED lighting on each stair of all stairways, so every riser of all four flights has one, without an option. I chose the place, hidden under the tread's front edge, and
  a dim 15 lumens per foot; 40 washed the risers out. The garage, porch and patio steps have none, since he said stairways.
- **Ceiling lights** (a checkbox in View, off): the owner wanted all of them hidden by default, with a way to turn them on. It hides the hanging ones in every view and the canned ones in a walk (`HANGING` in `main.js`); add a new hanging light's section there. The lighting test and Circle lights show them without it. Wall lamps, table lamps and the lights under cabinets stay.
- **Lighting test** (`lighting.js`): the owner wants to decide together, room by room, which lights the house needs, with all ambient light off. He prefers wall lights and wants
  canned ones only where needed: 4" recessed, warm (2700 K), without glare. The first round, on the first floor, added 11 wall lamps and 23 canned lights; expect him to move, add and remove them.
  Then he had the mud room's wall lamp removed, a canned light added over the sinks (one over the kitchen's and one over the prep kitchen's) and a hanging light over the island, and kept the kitchen's other four canned lights. The island's is
  three brass domes on one plate (`islandLight` in `chandeliers.js`), as high as the dining light.
  Then he asked for the second floor, from my own judgment, and for a count of each type of light: 16 wall lamps, lights under the laundry's cabinets and 27 canned lights, a first try.
  Next he replaced the lights in the office (the front left room, `Library` in the panel) and the guest room with one ceiling light each, without cans or wall lamps, and asked for a can in every toilet room and two more in the kitchen, between the pairs on both sides of the island.
  Then he made it a rule: every bedroom and every enclosed room like the office or the kids' study has just one light fixture in the middle of the ceiling. Table and desk lamps stay, and I left the cans in closets, bathrooms, laundry (until later) and pantry.
  He had the loft's wall lamps replaced with ceiling fixtures too: three of the same round lights in a row. A few requests later he wanted only canned lights there, so it has seven; its two table lamps stay. Later he saw the hall's wall lamp by the bedroom doors from there and had it removed too, so that hall has no light of its own. The stair landing's stays. Much later he asked for a hanging light over the stairs to the second floor; I chose five white glass globes at different heights (`stairGlobes`), over the landing and not over the steps, with the lowest 7'-7" up. Next he had the canned lights in the master bath's linen closet and in "the larger" of the loft's two closets removed; I took that to be the storage closet, 14 sq ft against the linen closet's 10, but then he marked the linen closet's on a picture, so neither has one. The laundry's two cans gave way to one round ceiling light like the bedrooms'.
  Then he asked for the basement: Bedroom 5 has a 32" ceiling light like the master bedroom's, and there is a wall lamp where a ceiling light can't go, in the closet under the stairs and over the lower landing. I gave the open room six of the round ceiling lights, but he wants only canned lights there, no fixtures, so the shade over the card table went too. He had the front row centered between the stair wall and the furnace room wall, and the storage room's three bulbs put in one straight row, drawn on a picture, in the middle of the open floor between the rear wall and the shelves. The main duct was there, so it moved toward the front. The table lamps stay; the haircut mirror's two wall lamps did too, until he had them removed. He also wanted canned lights over Bedroom 5's sitting area. Last came the garage: six flat 4 ft lights on its ceiling (`strips`), my choice instead of cans, because they light a workshop evenly and leave its fire-rated ceiling whole. They stay clear of the raised garage doors. He had the two at the sides removed, along the pegboard and the right wall, so four are left. "Circle lights" puts an obvious red circle around every light, as he asked, but not around table lamps.
  Later he had the kitchen's three cans on the stool side moved across the island lights, drawn on a picture, so all six are on the cooktop side. On a second picture he had the six centered there, between the island and the counter one way and on the cooktop the other, with the same spacing.
  He asked for a can in the guest room's closet like the ones in the closets upstairs: with `guestSplit` the walk-in closet had none, only the hall beside it.
  He also had the two wall lamps in the entrance hall removed, and later the third one, farther back past the guest hall. No hall on either floor has a wall lamp now, so do not add any. The can in front of the stairs is in line with the two in the entry, as he drew it.
  He asked for the outside lights to be part of the test, "to test outdoor lighting": the four floodlights and the wall lanterns, as the place `Outside` and the kind `Floodlights`. Turning the test on keeps the view of the whole house, where it once jumped to the first floor. Later he found it "very wrong, the lights only hit the wall behind them": the lanterns' own frames cast black cones, and the porch, doors and driveway were almost black. Now they light all of those, and a view of one floor shows the outside as bright as the whole house does.
  He isn't sold on the wall lamps yet, so the ones in the dining room (`diningLamps`) and beside the kitchen window (`sinkLamps`) each have a checkbox, under Rooms and Kitchen. They are off in his Custom home now.
  Later he asked for more light in the living room: two more canned lights (six now), four over the open floor in front of the dining area, and a wall lamp on each side of the fireplace windows. Those lamps were already drawn with every fireplace except his `slab`; now all styles have them. The master closet got four canned lights instead of two. He had the ones in the guest laundry and the hall beside it (`guestSplit`) removed.
- **Around the kitchen sink:** the owner asked where to keep the sponge, bottle cleaner and the like. A 10" x 4" bronze caddy with a slatted floor stands right of the faucet, behind the sink, so that they drain and dry: the sponge on its edge, and a dish brush and a bottle brush in a cup. A rack inside the left door under the sink has spare sponges, dishwasher tabs and gloves. She then asked about the dish towel: she turned down a towel bar on the open end of the cabinets, since a towel on a bar has to be kept neat, and prefers hooks. She had two on the stone wall right of the dish drawers for a day, then chose the handle of the upper dish drawer instead. The towel lies over it loosely, moves with that drawer and ends above the lower one. Spares are in the bottom drawer at the dining end. A 6" pull-out for them was right of the dish drawers until the architect's 12.28.26 plan left only 4 1/2" there; `kitchen.js` draws it again if that corner grows. The dish rack is right of the sink, over the dish drawers, where she asked for it. It stood right beside the sink until she wanted it closer to the wall, so now it is in the corner. It is the Jouzevic one she linked (Amazon B0D8VJK817), white with wooden handles and two cutlery cups. Its tray catches the water and has to be emptied: the bronze one drawn before drained into the sink.
- **Kitchen storage** (`cookware.js`, runs in `kitchen.js`): the owner asked for cabinets that hold everything to cook for 8, with one for trash and recycling and one for "keyboard trays", taken to mean cutting boards and trays, and the appliances left where they are. Every base cabinet is
  a standard width with a separate filler; the cooktop wall had three odd 38" banks before. Trash is left of the sink with the dish drawers on its right, pots are under the cooktop, trays are on the side toward the ovens, and plates are in island drawers and not up high.
  The drawer under the cooktop is only 3" deep: it was sized for the Miele KM 7745, which asks for 3" above a drawer's upper edge. The Wolf that took its place is 2" deep and asks for 2" under it to anything that burns, which the drawer leaves too. Double 35 quart bins need a 14 1/2" opening, so 18". Have the cabinet maker confirm both.
  The owners found a whole pull-out of spices too big and asked how frying pans are stored. They stand on edge in it, next to the cooktop, so none has to be lifted off another. She wanted the spices on "spinning" racks in the wall cabinet at the oven end instead of the bowls there; the island has the serving bowls.
- **Charging drawer** (`charging` in `cookware.js`): the owner asked for a drawer with built-in power for 3 iPads, 5 iPhones, 5 Apple Watches and other things, in the best place. It is the prep kitchen's top drawer by the kitchen's doorway: on everyone's way, dry, away from both cooktop and dishwashers, against a wall that can carry the wiring, and not used for anything else.
  The outlet is drawn after Docking Drawer's Blade Duo, whose sheet asks for a drawer box at least 13" wide and 4" high and shuts off above 120 F. Which outlet, its circuit and the room behind the drawer are for the electrician and cabinet maker.
- Dining table 6 ft: two chairs on each long side and one at each end, half
  tucked in, set toward the back wall. Side windows centered.
- Prep kitchen has no microwave; the owner removed it. A 24" three-drawer base
  cabinet is in its place, right of the dishwasher. The speed oven in the main
  kitchen is the only microwave. Upper cabinets and the pantry shelves across
  from them both reach the ceiling: 36" doors with short doors above, like the
  main kitchen, and a top shelf at 7.5 ft left empty because it is out of reach.
- Prep kitchen sink: the kitchen's soap pump left of the faucet and an InSinkErator
  FHC3010 hot and cold drinking water dispenser on the right (9" tall, 4" reach, one
  1-3/8" to 1-1/2" hole). Drawn in its brushed gold finish, 45394AX, to match the faucet;
  the finish in the owner's link could not be read.
- Prep kitchen counter (`counter.js`): the owner wants the appliances right against the wall and
  close together. They are about 1.6" apart, with their backs nearly touching the tile.
  Left corner, from the side wall: Breville Super Q blender (18" tall), Ninja AF101 air fryer
  (11" x 13.6" x 13.3" tall), Zojirushi NS-ZCC10 rice cooker (10.1" x 13" x 8.1"). Right corner:
  stand mixer against the side wall, facing the room, then the toaster (assumed 7" x 11.3" x 7.6").
  The owner named the blender; the other models are picks.
  The upper cabinets start 20" above the counter, not 18", because the blender is exactly 18" tall;
  that is a 36" cabinet with a 15" one above. The light bars under both runs are 19.4" above the
  counter, so the blender clears by 1.4", the mixer by 4.2", the air fryer by 6.1" and the
  rice cooker and toaster by more than 11". These are parked spots: Ninja asks for 6" around the air
  fryer in use, and heat and steam rise from the toaster and rice cooker, so pull them forward to cook.
- Pantry shelves (`pantry.js`) are painted white MDF, not wood grain. They hold food, with no
  wicker baskets. They run along the whole wall, as the owner drew, in six equal bays and a wider one for cleaning.
- The cleaning bay (`CLEANING`, 3.4 ft) is at the kitchen's end and has no shelves below 5.22 ft. In it are
  a Shark Navigator Lift-Away upright (45.5" tall, 11.4" x 15"; sticks out about 2.5"),
  a Bissell CrossWave wet mop (46" tall, 12" x 10.5") and the corn broom on a clip. The owner asked for a "real" vacuum
  beside the wet mop; the model is a pick. The owner also wants room to lift them out, so keep
  the 16" or so above them clear. `tools` spaces the three evenly.
- The pantry bay at the outside wall holds the Roborock robot vacuum and mop, which the owner
  wants away from the wet mop. The owner asked for Roborock, not iRobot; the Saros 20 is drawn.
  Its dock is 15" wide, 18.7" deep and 19.2" tall, so its pad sticks out 6" past the shelves. The
  shelf above it and the board at the floor are out, so the next shelf is 16.6" above the
  dock; Roborock asks for 0.4 m (15.7") to lift the tanks out. It also asks for 1.2 m in front,
  which fits, and 0.5 m on each side, which does not: there is about 5". Both bays need an outlet.
- Mud room 72" wide as drawn (72 to 96). Dining room where it is drawn (0 to 36" left).

## Family room and stairs

- L-shaped sectional, 11'-3" by 7'-8", centered on the fireplace, its back in
  line with the dining room wall. Two armchairs in cream, round swivel chairs until she asked for others; one leaves
  when the couch comes closer. One lamp table at the open end. No coffee table.
- The owners weren't sure about the L, so `seating` offers eleven other ways to seat the room (`seating.js`): L-shaped, chaises, U-shaped, sofas, a curved one and armchairs. The L is as drawn; Custom home has the U since January 1, 2027. Same mushroom and cream fabrics; no lamp tables, coffee tables, rugs or pillows.
- Gas fireplace 48" wide, its flames moving only during a walk, in a 7.5 ft surround with a 65" TV
  above. The owners asked for more styles, then for more kinds of stone, so there are 36 in nine groups (`fireplaces.js`); the ready-made designs use most of them. Every style has a mantel between the fire and the TV, because the owners want the TV kept
  from the heat. Only stone, brick, tile, concrete or plaster touches the fire, also in the styles of wood. 3 ft windows beside it.
- 7'-6" Christmas tree with an angel, in the rear corner. The owner asked for an option to remove it (`christmasTree`, on as drawn, off in Custom home). Piano by the stairs. Musical notes float out
  of it and fade away while someone sits at it. The TV in front of a seat or bed shows a still cartoon while
  someone is in it: a drawing made for this page, a cat with a bird on its head, not a known character.
- Stairs: solid hardwood treads, horizontal black rails with a wood handrail,
  on both sides of the lower flight. From a photo, the owner had the risers made white, later those to the basement too, with white boards
  under the ends of the treads, and the posts stop on the treads instead of going through them. He also had the walls of the stairwell cleaned up:
  no level trim across them, only boards that slope with the steps, no lines or bands between the floors,
  no baseboard past the rail upstairs, and the top riser painted like the others.
  The wall between the two flights down was cut to the steps of the first one, and he had the railing there slope down with them instead of running level.
  Later he drew the same on the wall between the lower basement flight and the rec room: cut to the steps and the landing, with a metal rail on it like the living room side above.
  No wall handrail where the flight has a metal rail on its other side, he said. Every flight has one now, so there are no wall handrails; don't suggest or add any.

## Other rooms

- **Mud room:** sage cubbies with open shelves above them to the ceiling. He crossed out
  the shelving tower with wire baskets that stood at the garage door end. The five cubbies have the same width. Each cubby has a jacket on a high hook and a low hook on both
  its left and right walls, none on the back, and one shoe row under the bench, with
  no half shelf. Four backpacks in all, never two in a cubby: one each for the three children and their father, as the children's mother asked. The third cubby has none, because a very long coat (4 ft) hangs in it.
  The owner had the helmets, balls, boxes, caps, folded clothes and duffels removed: above the cubbies
  there are only a few shoes and boots, and the empty shelves stay empty. No wicker.
  They are 16" wide inside, the least his PDF comment asks for. He wanted five and let the last one's wall move toward the closet shelves, so about 7 1/2" is open beside that corner, less than the 11" of the other closets, and the last 17" of its rod are behind the cubbies. He had the end wall there cut back above the bench to the depth of the shelves, like the walls between the cubbies. `COUNT` and `CORNER` in `mudroom.js` set this.
- **Mud room without a closet** (`BACK` in `plan.js`, `wrap` in `mudroom.js`): the owner drew it on a picture of the plan. The architect has since drawn that wall straight behind the pantry, the mud room and the garage, so the pantry's
  shelves span the whole pantry, and the mud room is 6'-6" x 12'-9". When he sent the 12.28.26 set, he said not to redesign the built-ins, only to move them to the new walls. He first wanted only a stack of shelves and a rod in the back corner, then a room "like a walk-in closet for now": his red line runs from the stack along the rear wall and around the corner to the cubbies. So a `closetCorner` with one high rod for jackets (he had the low one removed, for long jackets)
  joins the stack to the cubbies, by the walk-in closets' rules, in the cubbies' sage. The cubbies stayed, since he crossed out only the tower. The stack has five Rev-A-Shelf wire baskets "like before", with empty shelves over them (`'narrow'` in `closet`). The owner chose CB-181611CR-1, 18" x 16" x 11"
  (Amazon B00VI7A6US), after trying 24" wide and 12" deep ones. They need 16" of depth, so the stack is 17" deep, and 18" inside instead of the 21" of his PDF comment. He crossed out the rugs in the mud room and the prep kitchen. The rod is 6" longer with the wider room.
- **Long mud room** (`longMud`, off): he drew it to try, behind the whole prep kitchen, so that the mud room gets a window in the right wall and joins the garage and the prep kitchen. Its doorways are where he drew them, at the left end of both walls. He then had the door to the prep kitchen removed and its opening kept, so only the garage has a door. My choices: 5'-6" deep instead of about 4'-8", for 3'-6" in front of the 2 ft cubbies; the kitchen's opening closed; no grocery door; the built-ins in one row. I had put them along the garage's wall; he moved them across, to the pantry's wall, so the window moved toward the garage to clear them. It puts the garage's lower
  floor over Bedroom 5's closet (`UNDER` in `plan.js`), which costs headroom there and needs a structural slab and fire separation. Tell him that whenever it comes up.
- **Pantry:** white shelves along the whole wall across from the counter, in six bays. The drawings have a small door for groceries from the garage in that wall ("Costco door"), 2'-6" above the pantry's floor. The owner had it moved down to that floor, about 1'-11" above the garage's, so that groceries can be put on the pantry floor. One bay is as wide as its
  trim and open below 3 ft. Keep that floor clear: no shelf, crate or toe kick in front of the door.
  The owner buys rice in 25 lb bags and asked for room at the bottom for big containers of rice and flour, and for IKEA's plastic step stool. A 25 lb container is 16" to 17" tall and the lowest shelves had only 17 3/4", so they have 23" now, and the stool goes on the floor under a low shelf of bottles (`LOW` in `pantry.js`).
- **Bathroom vanities:** the owner wants drawers in every one, and the trash can under the sink, never out in the room.
  Each has an
  8 quart can on the inside of a sink door (after Rev-A-Shelf 4SOWC-8-1). It shows when the door is opened on a walk.
  The powder room and Baths 2, 3 and 4 have the one the owner chose, a 36" Altair Gavino
  (https://www.fergusonhome.com/altair-557036-gw-nm/s1959461): 36" x 22" x 34", with the sink in the middle. `gavino` in `pieces.js` follows the maker's photos:
  two doors on the left, a small drawer over a deep one with two pulls, and a front below the sink that tips out.
  The color is not confirmed; it is drawn in Light Brown (557036-LB-GW-NM), the page's own title. It is sold with black pulls, drawn in bronze, so bronze ones are bought separately. It also comes in blue, white, and natural ash with gold pulls.
  Faucet and mirror are sold separately, so the faucet is bronze and the mirror brass like the rest. The owner wants wall lamps beside the powder room mirror, not a light above it; these four all have them. The master bath's two mirrors share one lamp between them; there were two side by side, and he wanted only one.
  The others are made of standard cabinets (12", 18" and 21" drawers, 18" and 24" sink bases) with filler at the walls.
  In the basement bath the sink is off to one side, at least 15" from any wall, under a mirror as wide as the vanity.
- **Guest bath:** the owner asked for a place to sit and a door for the toilet, a pocket door if possible. The wall beside the toilet room is just long enough for a 2'-4" one, which slides to the rear behind the vanity's end, so nothing
  heavy or deep-screwed can go on that wall. The seat was a chair at first, then a built-in stool in the front left corner, which was
  removed. He marked where he wants it: a bench all the way across the rear end, but not a big one, so it is 12" deep. The handle and the hand shower are on the left wall beside it, where he circled,
  in reach from the bench. The shower head stayed on the front wall. She then had the bottle niche moved from there to the long left wall, between the handle and the head.
- **Toilet paper** (`paperHolder` in `pieces.js`): the owner wants a holder at every toilet. It is 26" up beside the front of the seat: on the wall next to the toilet, or on the side of the vanity in Baths 2, 3 and 4, where the shower's glass is on the other side.
- **Guest shower's door** (`guestShowerDoor` in `steam.js`, `GUEST_SHOWER` in `plan.js`): the owner noticed that its glass had no way in. A clear glass door, 28" wide, is in the middle of the glass and opens out. It is hinged at the end by the bench, 6" away from the tiled wall so that it clears the vanity; hinged at the other end it would stand in front of the bath's door. The showers of Baths 2, 3 and 4 still have fixed glass all along and no door; he has not asked for those.
- **Side panel:** the owner found it cluttered, with things in places that were hard to find. Colors, Floor tile and Options are gone, since they sorted by kind of control. Now each choice is with the part of the house it changes: Roof, Exterior, Windows, Doors,
  Flooring, Kitchen, Rooms, Layout, with a style next to its color. He likes House Stats and Lighting as they are, so the outside lights' style is in Exterior and the Christmas tree in Rooms.
- **Floor tile** (`floortile.js`, under Flooring): the owner asked for various tiles to choose from wherever the floor isn't hardwood. One dropdown sets every tiled floor, and each room can have its own. Light gray squares are still the default. He later asked for `linear`, 2' x 1' gray tiles with fine lines along them, stacked in a grid with light joints, from a photo. Shower floors, wall tile, the basement's vinyl and the epoxy floors are not part of it.
- **Epoxy floors:** the owner sent a photo of a flaked epoxy floor for the garage's and the basement storage room's concrete: tan with brown, black and cream chips and a clear coat. The colors in `FLAKES` were matched to that photo's lights and darks. The steps from the garage stay plain concrete.
- **Shower bottles** (`bottleNiche` in `pieces.js`, `NICHE` and `niche` in `plan.js`): a niche built into the wall in every shower, 12" wide, 13" high and 3 1/2" deep, lined with the counter's stone. The owner asked for pumped body wash, shampoo and conditioner, and a way to hang the loofah. For a while they stood on a shelf that stuck out, and she
  rejected that: it has to be inset. The loofah hangs on a hook under the niche. All of them are in inside walls, between studs; Bath 2's moved off the outside wall for that, where it would take the insulation's place.
- **Wall tile:** in every shower and at both tubs it goes all the way up to the ceiling, as the owner asked. It stopped at 8.4 ft in the showers and at 7 ft over the tub. Shower heads are in the middle of their wall.
- **Guest bath's door:** the owner asked for a pocket door, in both layouts. It slides to the right: the shower's pipes are in the wall to the left. Nothing deep can be fastened to that stretch of wall, which carries the towel hook and the split layout's closet shelves.
- **Powder room window** (`powderWindow`, under Windows): the owner wanted it longer and partly frosted, for sunlight without being seen on the toilet, and then several choices, as for the office doors.
  The first is tall, with its lower three rows of four frosted, as she asked after seeing two; the plan's small clear one is still there. She asked for frosted glass that is textured and a little transparent instead of solid white, so it is pebbled (`pebbled` in `materials.js`). A clearer first try showed the toilet and door handle sharply, so only dim shapes come through now. A tall one takes the wall where the paper holder hung, so the roll is on a floor stand in the same place; the vanity's side is only 3" from the bowl there.
- **Hand towels:** in the powder room one hangs in a closed ring, as the owner asked, because they slide off a bar. The guest bath had one too, until he asked for a hook with a bath towel in its place.
- **No towel bars:** the owner had every one replaced with a towel hook (`towelHook`, 5 ft up): the guest bath, Baths 2, 3 and 4 and the basement bath.
- **Office:** two sit/stand desks, each against a different wall so they face different
  directions. The back one is an IKEA IDASEN (892.810.11, brown on dark gray, 63" x 31 1/2") with two monitors. The left one, next to the couch, must fit three
  monitors, so it has a 72" x 30" top (a common size, such as UPLIFT V2) with three 27" ones, the outer two turned in. Also an elliptical and loveseat. No plant. The owner wants the couch next to a desk: it is on the left wall,
  right up to the left desk, which is pushed to the front wall. The elliptical is along the front window with its back end at the glass door wall, clear of the doors.
- **Office blackboard:** asked for "on the office wall here", but the picture didn't come through. It is 6 x 4 ft, 3'-1" up, on the rear wall left of the back desk, the only wall without a window or doors. It is plain, without writing, and moves like furniture. With the doors at the rear wall, the desk's left monitor covers its lower right corner.
- **Office doors** (`officeDoor`, under Doors): the owner asked for pocket doors, pocket doors with handles, and a grid instead of the big glass panel. Then he asked for doors that open outward, into the hall. A grid goes with each kind, so there are eight choices; the swinging doors that open into the office, with large glass, are the first. Outward, both open, since the elliptical isn't in their way, and the hall's light moves back 2 ft so the 8 ft doors clear it. Handles can't go into the wall, so those doors stop 4" short on each side.
- **Office doors at the rear wall** (`officeMoved`, off by default): the owner wanted the doors close enough to the office's end wall that the right one, seen from the hall, can only open 90 degrees. There is room for the 3" trim and for the open door's pull to clear the wall by 2". The front door opens flat, short of the elliptical, so both open. In his layout the back desk stands against the wall with the doors, so its usual spot and its chair's move 2'-8" left with this option. It is grayed out for pocket doors, which need the wall there.
- **Entry:** after the owner's photo, but without its three tall wall frames, which he had removed: a two-tier
  brass and ribbed glass light, and white
  glass library doors with square bronze pulls, in white trim like every other door (the owner
  dropped the dark trim, dark door frames, the ceiling beams (first dark, then light oak) and the opening at the back, so the
  hall runs straight through). The hardwood floor stays: the owner does not
  want the photo's tiles. He had the leather bench removed; no picture, mirror, rug, basket, table or lamp.
- **Storage boxes:** the garage had about 15, and the owner said that is far too many. There are four, all clear with white lids: two on the bike shelves and two over the tools. Don't add more.
- **Garage:** workbench in the middle of the wall in front of the BMW, where the owner moved it from the corner. She wanted the leaf blower or the shop vac next to it in that corner: it is the shop vac, for the sawdust. Nothing else goes along that wall, since she found it too busy to work there. The lawn mower and
  a 24" snow blower stand one behind the other in the back corner, as the owner asked after having them in front of the truck; he is fine with them in front of the small grocery door. The mower faces the wall, so the door still
  opens, over its deck. The rakes and snow shovel hang on the wall beside them. Keep the way to the mud room door clear. The leaf blower is by the side door. The rackets, bat, two mitts and baskets of tennis balls and baseballs, and the car
  washing things, were on the wall around that door, and the owner had them moved to the pegboard (`gear.js`). Five bikes on the floor of the back storage, two
  adult and three teenager size, none hung. Asked for later: high shelves above them, three 16"
  deep on the back wall, the lowest 5 ft up, with camping
  gear. Only the top one is still 8 ft long; the lower two are 5 ft, because of the grocery door. The owner did not want the helmets on a shelf: the five hang by their straps from hooks on a rail under the lowest one, clear of the handlebars. EV charger on the inside of the
  pillar between the garage doors. The wall beside the BMW has five 4 by 4 ft
  pegboards and two 16" shelves above them. The owner wants one of each tool and no duplicates, but the pegboard as long as it is, so the tools are spread out along the half nearest the workbench. The sports things are next, and the car washing things nearest the garage door. Only the clamps are two, because they work in pairs, and the screwdrivers, a flat one and a Phillips. The square, tape and tape measure are over the workbench.
  Its floor stays clear for the car door.
- **Ball locker** (`ballLocker` in `gear.js`): the owner wanted covered storage for balls, easy to get them in and out of, in the back right corner outside. It is cedar with a roof, 23" wide, 20" deep and 4'-5" high, and its front is
  elastic cords, so there is no lid or door to open. It is not a product. It stands between the corner and the bedroom's window well; never let it or anything else cover that grate, which is the way out.
- **Cars:** white 2023 BMW i4 M50 on the left (188.3" x 72.9" x 57"), white 2026
  GMC Sierra EV Denali on the right (233.4" x 83.8" x 78"), about 1 ft in from the
  doors. No logos.
- **Second floor layout:** as in the 12.28.26 plan: angled master bedroom door, square front corners in Bedrooms 3 and 4, a rectangular laundry with its machines
  on the rear wall. Bedroom doors are 2'-8" wide; only the laundry and mechanical room have 3 ft doors.
- **Guest closet and laundry:** as drawn, one walk-through room 12 ft x 4 ft between the guest room and its bath, with a door on hinges at each side near its left end (the bath's is a pocket door now). The owner had seen it as an option with pocket doors, then the architect drew it, and he said to keep it exactly so and drop the other layouts. Later he asked for one of them back as an option, the next entry.
  The LG WashTower he chose, a dryer on a washer in one piece, stands on the left wall between the two doors, 4" off it as LG asks. It is optional: he would not buy it at first, so the Appliances page leaves it out of the total, but it stays drawn. Its dryer needs a duct to the outside, which nobody has drawn. Both doors swing toward the front and lie flat beside them. The rods are on the right wall and the baskets on the
  front wall. The bath can only be reached through the closet.
- **Separate guest closet and laundry** (`guestSplit`, off as drawn but on in Custom home, so on when the page opens, as he later saved it in "LilaFav1"): the first blueprint's layout, asked for "just like the original blueprint", so keep its sizes: a washer and dryer closet 3'-4" x 3'-10" on the left, open to a 3'-4" hall to the bath, and a walk-in closet 4'-6" x 3'-8" on the right with its door into the guest room. The bath is 5'-4" deep instead of 5'-0". The blueprint draws no door on the laundry; the owner asked for one, and has two 18" doors with slats that open into the hall: one 3 ft door would close off the hall, and folding ones leave less than 3 ft for the 27" WashTower. During a walk they open only for someone who faces them (`faced`), not for everyone on the way to the bath. The toilet keeps the pocket door he asked for, where the blueprint had an open doorway. The bath's door, drawn on hinges and across the front of the washer, is a pocket door now.
- **Floor plans on the Home page:** they must always show the default design, he said, so they are drawn from what the page opens with (`OPENING`), including the furniture he moved or removed. A new default needs only a build, a look at the pictures and, if the outside changed, new pictures with `site-views.cjs`.
- **No dormers** (`noDormers`, off): the owner asked for it just for fun, to see a basic roof. The windows stay, the walls become brick, and the panel hides the dormer settings, which would do nothing.
- **Frosted windows** (`frosting`, on as drawn, off in Custom home since January 1, 2027): one switch for the frosted glass of every window, as the owner asked; off, `buildPlan` takes `frosted` off all of them, the powder room's too. It began as an option for only the closet window above the front door, since her son changes his clothes there. Frosting only the lower three rows of panes was chosen here: it hides him and keeps some clear glass at the front of the house.
- **Shorter office and guest room windows** (`shortFront`, off): the owner asked for an option that makes the two big front windows as high as the living room's, without "awnings", her word for the row of panes on top. Each becomes three equal windows from 1.67 to 8 ft, like the living room's. The width and the one that cranks open stay, so it is still the guest room's way out.
- **No front windows in the loft and mechanical room** (`plainFront`, off): the owner asked for an option without the two windows beside the right dormer. The loft's door to the deck stays, since it is the only way out there.
- **Bedroom 2 and its closet:** the owner had marked the room 1 ft deeper on the plan and it is drawn that way now, with a bath 9'-6" long. The two floors add up to 3,995 sq ft; he wants to stay just under 4,000.
- **Laundry on the rear wall:** also his mark, and drawn now. The machines, sink and counter are on the rear wall, and the doors to the laundry and the mechanical room are next to the front wall. The dryer vent has a longer way out.
- **Mechanical room:** drawn 5'-0" x 4'-0"; the builder has to confirm that the equipment fits.
- **Master suite:** queen bed under a high picture window; sofa by the stairs wall. The owner had the cabinet under the TV, the plant, the bench at the foot of the bed and the books on the nightstands removed. The TV stays on the wall.
- **Master bath:** the owner found the old tub too long and asked for a standard size, a shower that is also a steam room, a seat that goes all the way
  across, a pull-down shower at the seat, a shower door, one hook with the hand shower by the tub instead of a towel bar, and the long mirror out of the closet.
  - **Tub:** 60" x 32" x 19", after Kohler's Archer K-1123 drop-in. The stone goes on 10" past it as a ledge, with the faucet and nothing else on it. The owner had the hand shower and its hook, the wood tray across the tub, and the bottle shelf in the wall over it removed. The basement bath has a tub and shower in one (`alcoveTub`, the `tub` option of `shower`): a standard 60" x 32" alcove tub, which the owner asked for instead of the drawn shower. It has a short fixed glass panel, like the glass of the other showers, instead of a curtain.
  - **Large warm tile** (`bathStone`, laid by `layStone` in `steam.js`): the owner sent a photo of big, matte, warm stone-look tile and asked for it around the shower and tub. The first try was too orange and dark; the color is a light greige. The other baths keep the small `wallTile`.
    Small tile stays on the shower's floor for slope and grip. It is meant as porcelain: real limestone in a steam shower would need sealing. The builder must confirm that the tile and its mortar are rated for steam and for the tile's weight on the ceiling.
  - **Steam shower** (`steam.js`, sizes in `STEAM` in `plan.js`): same footprint as before. The owner moved the seat to the glass end (it was at the end behind the tub). It is about 14 3/4" deep, against a tiled 42" half wall with the glass on top of it.
    The seat's hand shower, handle and steam control are on the closet wall beside it. The owner had the grab bar there removed. The main shower, its shelf and the steam outlet moved to the other end, behind the wall beside the tub, away from the seat and door. The owner later asked for glass instead of tile on that wall: it is now a 42" half wall like the one behind the seat, with glass to the ceiling, and the door hangs on a bronze post. The owner then had the head moved from the closet wall to the middle of the end wall; its handle stayed on the closet wall, across from the door, so that it can be turned on from outside the spray. Glass, door panel and tile all go up to the room's 9 ft ceiling; the owner turned down a lowered 8 ft one, since no bare wall may show. The tiled ceiling is level
    with the room's. It used to drop 4" toward the closet wall to shed drips, but the owner saw that as a ceiling falling down, with a gap over the glass, so don't slope it again. The owner asked for tile on the ceiling and all the way up: no drywall inside. Outside of a walk the ceiling shows only from below. The steam outlet is 9" up in the corner farthest from the seat.
    The door is about 24 1/2" wide, since the new plan's shower is 5" shorter, and opens out, so that nobody is shut in by it. The owner pointed out that a steam room's door matters: it has seals on all four sides. It ends at 8 ft like the other doors, below a sealed glass panel that
    tilts into the shower to let the steam out afterward ("Doors open" tilts it). The seat's top slopes 1/4" per foot.
  - **Steam generator** (`steamGenerator`): on the back wall of the storage closet behind the shower, 17" x 18" x 8" like MrSteam's 10 to 15 kW units, with the 12" clear at both ends and above that MrSteam asks for.
    It took the place of the closet's left shelves below 7 ft. No model is chosen, so it has no product card. At the owner's request the Appliances page lists a 10 kW MrSteam MSSUPER1R as an optional sample, outside the total. It needs 240 V, water, a drain and a way to reach it. The builder must size it for about 245 cu ft of tile and
    glass, waterproof behind all the tile with a vapor barrier, and keep the bath's exhaust fan outside the shower.
  - **Mirror:** full length, on the toilet room's outside wall beside the closet door, 3" above the baseboard, which the owner did not want it to touch. The door to the closet is where the new plan draws it. The owner had asked for it centered on the wall between
    the toilet room and the shower, which is a few inches away. For more room to walk there he later asked for the `shortShower` option: the shower 6" shorter at its glass end and the door centered (`P.steam` and `P.toCloset` in `plan.js`). It is off as drawn and on in Custom home, as he later saved it. The shower's door can't move, because the tub is right in front of it, so the seat keeps its depth and only its corner beside the door is cut off. The towel hook did not fit beside the door. A towel bar on the outside of the shower's half wall took its place, and the owner had it removed.
  - **No rug, and no plant on the vanity:** the owner had both removed.
  - **Window:** 3 ft wide with its sill at 3.75 ft, as drawn. The owner asked for one as tall as the bedroom's (sill at 3.16), the `bathWindow` option, on in his saved designs, and later for a longer one for more light, so its sill is at 1.7 now, like the front bedrooms'. The toilet room's window stays at 3.75, because the toilet is under it. It is frosted up to its top row of panes either way.
  - **Frosted bath and closet windows:** the owner wanted all of them frosted except for the top row of panes. `frosted(window)` in `plan.js` does that for any height (`part` is the share of the glass and `look` the kind), so wrap a new bath or closet window in it. The basement bath's short high window has one row and no grid; frosting all of it was chosen here, since it is at people's feet outside.
- **Closets:** only what the owner's builder can make: white painted panels 1 1/2"
  thick, fixed shelves to the ceiling, bronze rods and a low shoe shelf, with the
  wall as the back. No drawers, doors, base or wood finish. Drawers are the
  owner's Rev-A-Shelf CB-241411CR pull-out wire baskets, 24" wide x 14" deep x 11"
  high, three to a stack. Each stack needs exactly 24" between panels, 14" of
  depth and 11 1/2" of height per basket; `closet()` refuses any other fit. Only
  the basement bedroom still has those. The guest room's, the master's and the kids'
  are narrower, as below. The linen (11"), storage and hall closets have none.
- **No wicker baskets:** the owner does not use them, so never add any, in any room. He had them, the benches, and the plant on its wood board removed from the closets. Later all bins and baskets went, except the wire pull-outs in the closets and mud room, so the storage closets have empty shelves.
- **No rugs:** the owner had every rug and mat removed from the model, in every room. The floors stay bare.
- **No pictures on the walls:** the owner had every framed picture removed, in every room. Mirrors and televisions stay. The kids' blackboard stayed at first, and she had it removed later. The office has one now.
- **Fast to open:** the owner asked for the page to open faster, and for it to always open on 3D, Exterior, without the lighting test and with no door or window open, whatever was chosen before or is in a link. The light is worked out again only when a door has stopped moving, as he asked. He also asked for only the most needed tests after each change, and the others once a day or when he asks.
- **No staging:** the owner wants the rooms simple and fast to load. Never add candles, vases, plants, flower pots, table runners, throw pillows, blankets, baskets, books or papers on tables, soap bottles, fruit bowls, cutting boards, utensils or handbags, in any room. Things that show what a place is used for stay: the Christmas tree, furniture, lamps, sleeping pillows, books in bookcases, clothes and shoes in closets, towels on hooks, pantry food, tools, and the gear on the garage shelves he asked for.
- **Bedroom walk-in closets** (guest, master, bedrooms 2 to 4): shelves 16" deep, as
  the owner asked. Corners are open, after his picture: L-shaped shelves with rods
  on one wall only, and at least 11" of open front on each side of the corner.
  Never run one wall's clothes behind the next wall's panel. Each has a section for
  dresses and other long clothes, as asked: one high rod with 65 1/2" down to the shoe shelf. The boys' is small, as below.
- **Guest closet's split:** the owner wants two rods, one over the other, for short clothes, one rod for the
  rare long ones, so keep that part small, and all the rest shelves that hold the Rev-A-Shelf pull-outs. In both
  layouts the double rods are on the longer wall (39" long on the rear wall, or 44" on the front wall of the walk-through closet), the long part beside
  them is 12", chosen here, and the wall beside the door has the baskets with four shelves above. He doesn't like
  wide drawers, since each is for one thing (underwear, socks), so there are five Rev-A-Shelf CB-181407CR-1, 18" wide x 14" deep x 7" high,
  each in 7 1/2" of height, instead of three 24" ones. No narrower closet basket was found from Rev-A-Shelf.
  The basement bedroom still has the 24" ones; he was asked about those.
  The clothes and baskets were the other way around at first. He drew the hangers on the back wall, tried it as an option, liked it better and had the
  first layout removed, so do not bring it back. He accepted that in the separate closet the corner is open only 9" on the drawers' side, not 11", and
  that the drawers open beside the door, not toward it.
- **Kids' closets** (bedrooms 2 to 4): the owner wants the long clothes within reach, so `REACH` puts
  their rod at 68", with a shelf at 71" over it, and they hang clear to the floor, with no shoe
  shelf. He tried the corner's two rods lower too and put them back to the usual 81" and 38 1/2". The baskets have shelves above them and
  no hanging clothes, as he drew.
- **Bedroom 2 is Ada's room**, the one next to the master suite; the owner asked that this be remembered. "Ada's room" or "Ada's closet" means
  Bedroom 2. Which of Bedrooms 3 and 4 is whose has not been said. The plan's label stays BEDROOM 2, as the architect has it.
  Her closet holds only what he listed, so never add shoes, folded clothes or anything else to fill it: shirts and dresses on hangers, about ten pairs
  of pants on shelves, a shelf each for pajama pants, pajama shirts and nightgowns, a shelf for shorts, five drawers (underwear, socks, skirts, bras and odds and ends), and one spare comforter, one blanket and one pillow high up. He first had two blankets and two pillows, and then found one of each enough.
  The dresses are in the corner, as he asked, since she seldom wears them: one rod at 68", 39" long. Shirts are on double rods 32" long and a high rod 18" long by the door,
  because he had found 33" of double rods too little. The five drawers are 18" wide baskets in one stack, the four low ones over a deeper one for the odds and ends, and
  the three pajama shelves are right over them, the easiest to reach since she uses them daily.
  He asked for a few more shelves the size of hers, so the lower shirt rod by the door gave way to four, 18" wide, for the pants, five to a shelf, and the shorts. The top one, at 41", is empty: shorts there, right below the shirts, looked wrong to him.
  At first the pajamas had 5" high spaces and the pants filled theirs, and he found them far too tight to get a hand in, so keep these shelves at least a foot apart, with piles of about half that.
  He wants the comforter, the blanket and the pillow each on a shelf of its own, high up in the corner over the dresses, where the least used things go. The pillow lies flat: standing up, he found them odd and didn't see that they were pillows. All the other high shelves are empty.
  He asked about natural light there and liked a small high window over the shirts on the right wall, 27" x 18", in place of the two shelves there; a full picture window would have cost the upper shirt rod. It is fixed, above everyone's head and not frosted.
  He then asked for it as an option and whether it was worth it. The answer was that it is a nice extra, not a need, so `closetWindow` is off by default and the two shelves are there without it.
  He asked for a label on each shelf and drawer saying what it stores, so a new thing in her closet gets its name plate (`tags`) too. Her brothers' and the master closet have them as well, and no others.
  A label goes above what it names, at the top of its space or drawer. Those of the folded things were under them at first, and the owner found that wrong: they looked like the next shelf's.
- **The boys' closets** (Bedrooms 3 and 4): the owner asked for the same as Ada's, with the same rules, except for little room for long clothes. `hisCloset` in `rooms.js`
  draws both as mirror images, so change them together unless he says what differs. Everything about her shelves, labels, piles and drawers above holds here too, and nothing may be added to fill them.
  Chosen here: the corner has the shirts' double rods at the usual heights, since there are no dresses to put there; 11" of rod at 68" for the few long things; three drawers (underwear, socks and
  odds and ends), all of the deeper size, since there are no skirts or bras; and an empty shelf over the pajamas in place of the nightgowns. The comforter and the pillow are over the corner,
  and the blanket is beside them over the shirts by the door, because over double rods there are only two high shelves and he wants one thing on each.
- **The master closet** is shared by the two owners, who asked for the same concept and rules as Ada's, so everything about her shelves, labels, piles and drawers holds here for each of them.
  Chosen here: his things on the left by the door and hers on the right, easy to swap; one comforter, blanket and pillow for both, over her dresses; three drawers for him and five for her; long clothes on the front wall, a part for each;
  and the rod for dresses and long clothes at 68", lowered from 81". The shoes that were there are gone, because none were listed.
  The owner isn't sure about the window and asked for a checkbox, `masterWindow`. It is on by default because the architect drew it. With it, one low shirt rod (kind `'low'`) runs under it; without it, double rods and two high shelves take its place, and the rear of the house has plain brick there.
- **Shower doors:** the owner wants a door on every shower. Baths 2 to 4 had glass all the way across, with no way in, and Bath 5's tub had only a 30" panel. My choices: clear glass doors like the guest bath's, hinged to a fixed panel, opening out, away from the shower head; 2" clear of the toilets, so they are about 24" wide. Don't widen them toward the toilets.
- **Master bedroom layouts** (`sitting`, in `sitting.js`): the owner asked for a sectional in place of the love seat, had it made smaller twice (5'-7" along each wall, a corner seat and one seat on each side), and then wasn't sure how to lay the room out. She didn't like the first eight sitting areas and said the bed and nightstands may move too, so there are twelve, and an empty one, with the bed in five places: where it is drawn, in the back left corner, on the bath wall, facing the back windows, and under them, where the headboard covers the lowest foot of the glass. The TV hangs across from the bed or the couch, mostly over a console. All keep the same mushroom and cream fabrics and walnut, and the way from the door to the bath and both sides of the bed open; a test checks that and the door's swing. The sectional is the one the page opens with until she picks.
- **No circle chairs:** the owner doesn't like the round swivel chairs. Here and in the living room's choices they are armchairs with walnut frames and flat arms, or high-backed ones to read in (`armchair` in `pieces.js`). The guest room and the rec room still have one each.
- **Bedrooms 2 to 4 (the kids'):** twin bed against a wall, a desk, and a small love seat (4'-5" x 2'-9"), clear of the door swings.
  The owner asked for love seats instead of lounge chairs with footstools, and did
  not want swivel armchairs here. Each has a nightstand. In the two front ones, 3 and 4, he had the window seats
  removed and asked for the couch next to the desk. Both now follow his plan picture: the bed is under the front window with its head at the right wall;
  in Bedroom 4 the desk and love seat share the left wall, in Bedroom 3 they face each other. No bookcases in any bedroom. Closets reach the ceiling.
- **Kids' desks:** the owner picked IKEA's RELATERA sit/stand desk (495.528.63, white, 35 3/8" x 23 5/8", height 25 5/8" to 42 1/2" by a hand crank) for the kids' study and Bedrooms 2 to 4, in place of wood ones with drawers (`crankDesk` in `pieces.js`; sizes from IKEA's page, January 2, 2027). It has no drawers; IKEA sells one separately. It is set 29 1/2" high like the old ones, so the desk chairs' arms fit under it. My choices: the crank is on the side away from a wall or couch, and the chair is centered. The owner had the lamps on these desks removed. Bedroom 5's is still the old kind, and is left out in the owner's layout.
- **Kids' study:** two desks. The owner had the blackboard removed. He asked for an option to close its opening to the hall (`studyWall`, off as drawn, on in Custom home), which leaves the one facing the kitchen, and one for double glass pocket doors in that one (`studyDoors`, off as drawn, on in Custom home): two 23" doors like the office's, for which the wall has room on both sides.
- **Loft:** sofa facing the TV with an end table on each side, two swivel chairs facing each other, and the coffee table he drew.
- **Laundry:** GE Profile PFW955SPWDS and PFD95ESPWDS, which he chose, in dark graphite, 28 x 34 x 39.75" as GE lists them, under a folding
  counter raised above the sink counter. Its end panel runs to the floor, and it
  stops short of the machine fronts so the controls show. From the owner's picture. He had the floor baskets and the basket and clothes on
  the folding counter removed, and a second Roborock, the same as the pantry's, put in the room. The wall cabinets stay: he
  asked for shelves, then changed his mind. Later he moved the sink over to the wall, raised the wall cabinets to the ceiling, and had the 36" base cabinet removed so that the robot's dock and a rolling hamper stand under the counter.
- **Upstairs mechanical room:** furnace only. It is the steel box with a duct
  to the ceiling in the 'laundry' section, not a refrigerator.
- **Taste:** mushroom, tan and oatmeal fabric; brass lights, bronze hardware;
  woven wood shades.

## Walking around

- Asked for: first person first, third person as a choice, with an average size
  person; Xbox controller and keyboard; upstairs, downstairs and outside.
- Chosen here: doors and garage doors open for the walker and close behind, no
  jumping, and one line of controls that fades
  after 9 seconds.
- Chairs, couches and tables have a small hit box, as asked, so he doesn't get stuck on
  them. In third person he can overlap their edges a little. Beds, cabinets, the
  island and walls keep their full size.
- **Cabinets open with a click**, in the 3D view and in a walk. They used to open like appliances, by standing within about 3 ft, looking at one until a dot marked it and pressing the button; the owner found that weird and had it removed for cabinets. A game controller can't open them now.
- One button, as asked: opens and closes appliances, sits down, lies
  down in a bed, takes the broom, runs water at a sink, turns the fire on and off. Chosen here: also F and
  the controller's A, in both views; a white dot marks what it will use; walking
  gets him up; water stops when he leaves; everything is put back after the walk.
  In bed he lies on the side he came from, on his back, shoes on. Toilets, desk drawers and nightstands do not respond.
- The person, as asked: a bald man with a 5 o'clock shadow, a short sleeve Visual
  Studio t-shirt and blue jeans. Chosen here: a charcoal shirt with the 2026 icon
  and name on the chest and, since the camera follows behind him, on the back.

## Removed or rejected

Fabric drapes, wicker baskets, staging decoration, a separate brick color for the outside of the fireplace (it matches the house), the chest freezer and folding tables in the basement storage room, the hipped roof of the earlier plan, mud room bench cushion, office library shelves and plant, entry table and lamp, entry hall bench, mud room closet with a door, mud room shelving tower at the garage door, mud room low jacket rod, rugs and framed pictures in any room, loft game table,
water heater upstairs, coffee tables (except the loft's), dressers, bookcases in bedrooms, floor lamps,
built-ins beside the fireplace, burning-fire animation outside a walk, outdoor
trees, shadows, panel title, notes in the page, "garage doors 8 inches left" and
the separate vertical wood trim checkbox.

## Not settled

- Suggested to the owner, no answer: updating the room notes to match these appliances, evening
  out light on the shaded sides.
- `docs/page-notes/flooring.md` says 7" boards; the model uses 7.5".
- For the engineer: whether the wall beside the lower basement flight held up the first floor. It is now cut down to the steps, so the floor's edge there may need a beam.
- For the architect or builder: the rear low roofs are about 2:12, the least that is usual for shingles. A concrete deck needs structural design,
  waterproofing and drainage. Basement posts are drawn but not modeled.
- The front pair is 6'-8" as drawn; the owner's rule is 8 ft doors. The other front door styles are 8 ft.
- The front porch is 6" below its door, as drawn, except with `flushPorch`.
- Faint horizontal lines beside the laundry's front window were never explained.
  They may come from software drawing; compare with `--gpu`.
- The home page shows the link to this model, `front-elevation.png` and the floor plans. On December 29, 2026 the owner sent his own picture for it, 2119 by 1203, from the front right and above. On December 31 he said an up-to-date picture matters more than keeping his, so whenever the outside of the default design changes, take it again from his angle with `node .github\skills\home-3d-model\scripts\site-views.cjs home`. The script leaves the house number out of these pictures.
  Take a new one when the front changes.
- **Floor plans on the home page:** on December 29, 2026 the owner asked for a nice looking plan of each level from the default options, first, second, then basement, and the front elevation drawing from the blueprint, without its title or address. He first had them on a page of their own, then the same day asked for them under the picture on the home page, with no separate page, the elevation drawing at the bottom, and each whole floor visible at once on a wide screen. All three share one scale, so the tallest, the first floor, sets the size.
