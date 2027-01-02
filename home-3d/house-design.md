# House design

Everything needed to build this house's 3D model again from nothing: walls, openings, roof, stairs, cabinets,
furniture positions, site, options, styles, colors and the owner's rules. The tables describe the house with every option at
its default, which is the architect's drawing with the changes in section 3, and what every option changes. The owner's own
choice, "Custom home", is at the end of section 3. His comments for the architect are in section 27.

This is a design study, not construction drawings. An architect, engineer and builder still have to confirm the
structure, clearances and code.

**Contents**

1. [How to use this file](#1-how-to-use-this-file)
2. [Coordinates and levels](#2-coordinates-and-levels)
3. [The house in short](#3-the-house-in-short)
4. [Options and sliders](#4-options-and-sliders)
5. [Rooms](#5-rooms)
6. [How walls are built](#6-how-walls-are-built)
7. [Walls](#7-walls)
8. [Windows and doors](#8-windows-and-doors)
9. [What each option changes in the walls](#9-what-each-option-changes-in-the-walls)
10. [Floors, stairs and trim](#10-floors-stairs-and-trim)
11. [Roof, dormers and gutters](#11-roof-dormers-and-gutters)
12. [Front porch, back porch, deck and garage](#12-front-porch-back-porch-deck-and-garage)
13. [Site](#13-site)
14. [Kitchen, prep kitchen, pantry and mud room](#14-kitchen-prep-kitchen-pantry-and-mud-room)
15. [Family room and hall](#15-family-room-and-hall)
16. [Bathrooms, laundry and closets](#16-bathrooms-laundry-and-closets)
17. [Basement](#17-basement)
18. [Furniture and fixtures, room by room](#18-furniture-and-fixtures-room-by-room)
19. [Appliances and chosen products](#19-appliances-and-chosen-products)
20. [Styles](#20-styles)
21. [Colors](#21-colors)
22. [Whole-house designs](#22-whole-house-designs)
23. [The web page](#23-the-web-page)
24. [The owner's rules](#24-the-owners-rules)
25. [Removed or rejected](#25-removed-or-rejected)
26. [Not settled](#26-not-settled)
27. [The comments for the architect](#27-the-comments-for-the-architect)

## 1. How to use this file

- The tables between `<!-- data:... -->` marks are written by `src/spec.mjs` from the model, each time it is built.
  Do not edit them by hand. The words around them are written by hand.
- Numbers without a unit are decimal feet. Sizes such as 7'-3" are feet and inches.
- If the words and a table disagree, the table is right.
- A good order for a new start: levels and lot (2, 13), walls with their openings (7, 8), floors and stairs (10),
  roof (11), porches and garage (12), built-ins (14 to 17), furniture (18), then options, styles and colors
  (4, 9, 20 to 22).
- Furniture is given as the space it fills and the way it faces. Any reasonable 3D model of that size will do.
- Other files about this house: `src/` makes the model, `index.html` is the finished page, and `../architect-comments.html` has his comments on the drawings (section 27). Why things are as they are is in
  `../.github/skills/home-3d-model/references/design-decisions.md`.

## 2. Coordinates and levels

- **Origin:** the rear-left outside corner of the brick.
- **x** runs from left to right (north to south). **y** runs from the rear to the front (east to west), so the
  street is at large y. **z** is up, with 0 at the first floor's finished surface.
- **Front** faces west. Left and right are as seen from the street, and on a plan drawn with the rear at its top: the
  left wall is x = 0 and the garage is on the right.
- **Mirror warning:** with x to the right and y toward the street, z up makes a left-handed system. For a right-handed 3D
  library with y up, such as three.js, use (x, z, y): X = x, Y = z, Z = y. Do not use (x, y, z) as it is, or the house comes out mirrored.
- **Facing:** something that faces "front" looks toward larger y, "right" toward larger x.
- **Wall names:** a number for the floor (0 basement, 1 first, 2 second). Outer walls add the side (`N` left, `S`
  right, `E` rear, `W` front) and inner walls an `i`, then a running number.

<!-- data:levels -->

| Name in the source | z in feet | What it is |
| --- | --- | --- |
| FLOOR0 | -10.27 | basement floor |
| CEIL0 | -1.27 | basement ceiling |
| GRADE | -2 | grass around the house |
| PAVER | -1.93 | top of the pavers |
| GARAGE_FLOOR | -1.9 | garage floor |
| PORCHES | -0.5 | front porch |
|  | 0 | first floor |
| CEIL | 9 | first floor ceiling |
| FLOOR2 | 10.27 | second floor |
| PLATE2 | 19.27 | second floor ceiling, where the roof starts |
|  | 35.58 | highest ridge with the default roof, 38 ft at most above the grass |

<!-- /data -->

The second floor is 17 stair risers of 7 1/4" above the first, and the basement floor as far below it. All three
floors have 9 ft ceilings.

## 3. The house in short

The model follows the architect's drawings of 12.28.26: three floor plans and four elevations. With every option at its
default, and in the design named "Blueprint", it is the house as drawn, apart from the owner's changes listed below.

A two-story brick house with a finished basement, an attached two-car garage on the right with rooms above it, a
7:12 roof whose ridges run from side to side with a gable at each end, a stone base all around, three stone front gables with a narrow window near the top, a
front porch across the left part and a partly covered patio at the rear. Five bedrooms (four upstairs, one in the basement) and a
guest room on the first floor. The dining area is a bump-out at the rear.

- **First floor, left to right, rear to front:** family room, dining bump-out, kitchen, prep kitchen with pantry;
  stairs, kids' study, mud room, garage; library, hall and front door, guest room with a walk-through closet, which holds the washer and dryer, and its bath behind that. The page opens with that closet split, as described at "Custom home" below.
- **Second floor:** master bedroom, bath and closet across the rear; loft in the middle; Bedroom 2 with its bath,
  the laundry and a mechanical room over the garage; Bedrooms 4 and 3 at the front with a bath each.
- **Basement:** rec room and game area at the rear, Bedroom 5 under the prep kitchen with its closet across its front
  end, a bath and a closet on the left, and one long unfinished storage and furnace room across the front.

<!-- data:totals -->

| What | Amount |
| --- | --- |
| First floor living area | 1994 sq ft |
| Second floor living area | 2001 sq ft |
| Finished basement | 1532 sq ft |
| Unfinished basement | 343 sq ft |
| Windows on the first floor, second floor and in the basement | 28, 22, 5 |
| Hardwood | 3188 sq ft |
| Bathroom tile | 420 sq ft |
| Other tile | 181 sq ft |
| Luxury vinyl in the basement | 1489 sq ft |

<!-- /data -->

Windows side by side count separately. The areas of the two floors are the ones the architect prints.

**Changes from the drawings that are always there,** whatever the options:

- **Mud room:** the walls are the drawn ones, but the built-ins are the owner's: they wrap around its rear like in a walk-in closet, with pull-out baskets and one high rod for jackets.
- **Guest bath:** the shower has a built-in bench.
- **Basement:** the small windows on the left are high and short, 10 1/2" tall and all above the ground, without wells. The front is one large storage
  and furnace room. Of the drawn steel posts only the one in the open is shown.
- **Outside:** the patio's concrete reaches left to the pavers by the fence, as the owner asked before, and there are gutters.
- **Kitchen:** the tall cabinets have the freezer at the family room's end and the refrigerator in the middle; the plan draws those two the other way around.

**The owner's own choice, "Custom home".** The page opens with it, and it comes from the design he saved as "LilaFav1". The exact settings are in
section 22, and his furniture moves below them. In words:

- **Rooms:** the walls are the drawn ones except behind the guest room, where `guestSplit` is on: a laundry closet with double doors on the left, a hall to the bath, a walk-in closet on the right, and a bath 5'-4" deep. The kids' study has plain wall on the hall side (`studyWall`) and glass pocket doors facing the kitchen (`studyDoors`). The stair window is the lower one (`stairWindow`). The master bath's window is the taller one (`bathWindow`), and its shower the shorter one, 6 ft (`shortShower`).
- **Kitchen:** apron sink. No wall lamps beside the kitchen window or in the dining room.
- **Front:** porch 6" below the front door as drawn, porch and steps in aggregate on a stone base, walk around the porch.
- **Dormers:** all three 53° as drawn, faced with smooth stone blocks in Almond, with a narrow slatted vent near the top and a limestone surround around their windows (`surround`). The right one's roof has the upright back. No part of the roof is over 38 ft above the grass.
- **Windows:** stone all around those in the brick (`windowTrim` at `surround`), no frosted glass (`frosting` off) and no grids (`grids` off). The master closet has its window (`masterWindow`), and Bedroom 2's closet doesn't (`closetWindow` off). The garage's side door is centered between its high windows (`sideDoor`).
- **Outside colors:** White oak brick, Charcoal brown shingles, Warm white roof trim, Dark bronze window frames that are White inside (`twoTone`), stone porch columns, Warm gray walks, an arched
  front door in Navy, inside too (`entryInside`), and plank garage doors in Soft white. The firewood rack and the ball locker stand along the fence behind the left gate. The house number is between the garage doors.
- **Inside:** Accessible Beige SW 7036 walls, Natural oak cabinets with fluted pulls, Golden oak floor in 7.5" boards, fireplace `tanField`, U-shaped couch (`seating` at `ushape`), no Christmas tree, floor tile `linear`, round lever door handles (`tube`).
- **Off:** porch level with the front door, deeper dining room, long mud room, an own angle for the right dormer, deck above the garage, undermount sink.

<!-- data:custom -->

| What | Every option at its default | Custom home |
| --- | --- | --- |
| First and second floor living area | 3,995 sq ft | 3,995 sq ft |
| Finished basement | 1,532 sq ft | 1,532 sq ft |
| Lot covered by buildings | 29.46% (limit 30%) | 29.46% (limit 30%) |
| Lot covered by roofs and paving | 62.31% (limit 60%) | 62.31% (limit 60%) |
| Front yard paved | 41.81% (limit 35%) | 41.81% (limit 35%) |
| Guest bath | 12'-0" x 5'-0" | 12'-0" x 5'-4" |
| Guest room closet | 12'-0" x 4'-0" | 4'-6" x 3'-8" |

<!-- /data -->

## 4. Options and sliders

Switches in the panel:

<!-- data:options -->

| `id` | Name in the panel | Default |
| --- | --- | --- |
| `grids` | Grids in the windows | on |
| `dining` | Dining room 1 ft deeper | off |
| `stairWindow` | Lower stair window, across both floors | off |
| `bathWindow` | Taller master bath window | off |
| `masterWindow` | Window in the master closet | on |
| `closetWindow` | High window in Bedroom 2's closet | off |
| `frosting` | Frosted windows | on |
| `shortShower` | Shorter master bath shower | off |
| `shortFront` | Shorter office and guest room windows | off |
| `plainFront` | No front windows in the loft and mechanical room | off |
| `rearEgress` | Basement bedroom window on the back | off |
| `noDormers` | No dormers | off |
| `wrapWalk` | Walkway around the front porch | on |
| `flushPorch` | Front porch level with the front door | off |
| `slimEntry` | 2 ft wide front doors | off |
| `generator` | Whole-house generator | off |
| `deck` | Deck above the garage | off |
| `guestSplit` | Separate guest closet and laundry | off |
| `officeMoved` | Office doors at the rear wall | off |
| `studyWall` | Wall between the hall and the kids study | off |
| `studyDoors` | Glass pocket doors to the kids study | off |
| `longMud` | Long mud room with a window | off |
| `sideDoor` | Garage side door centered between the windows | off |
| `undermount` | Undermount kitchen sink | off |
| `diningLamps` | Dining room wall lamps | on |
| `sinkLamps` | Kitchen wall lamps | on |
| `christmasTree` | Christmas tree | on |

<!-- /data -->

What they do beyond the walls in section 9:

- **`dining`** pushes the dining bump-out's rear wall back 1 ft, from y -4.67 to -5.67, with its roof, porch and the
  game area below. Its 3 ft side windows move back half a foot.
- **`stairWindow`** lowers the stair window so that it is centered on the second floor's level and lights the landing. It then
  belongs to both floors. Off, it is upstairs only, with its sill 3.16 ft above the second floor as drawn.
- **`bathWindow`** makes the master bath's window taller, with its sill at 1.7 ft instead of 3.75, like the front bedrooms'. The
  glass is frosted up to the top row of panes at either height.
- **`masterWindow`** is the window in the rear wall of the master closet, on because it is drawn. Without it the wall is plain brick, and the shirts under it get a second rod over them with two shelves above.
- **`closetWindow`** adds a small high window to Bedroom 2's closet, over the shirts on the right wall: fixed, 2'-3" by 1'-6", with its sill at 7.1 ft and no grids. It takes the place of the two high shelves there. It is the only window upstairs on that side and is not on the architect's drawings.
- **`frosting`** is the frosted glass of every bath and closet window. Turned off, all of them are clear, also the powder room's, whichever `powderWindow` is chosen.
- **`shortShower`** makes the master bath's steam shower 6" shorter, 6'-0" instead of 6'-6", so that the way to the closet beside it is 4'-2" wide instead of 3'-8". The closet's door moves to the middle of it (section 16).
- **`shortFront`** makes the big front windows of the office and the guest room as high as the living room's, from 1.67 to 8 ft: three equal windows side by side with the same grid, and no bar or panes above it. Their width stays, and so does the one that cranks open, beside the front door.
- **`plainFront`** leaves out the two front windows beside the right dormer: the loft's at x 34.1 to 36.95 and the mechanical room's at x 51.95 to 54.8. The brick goes on across. With `deck`, the loft keeps its glass door.
- **`rearEgress`** moves Bedroom 5's window and its well from the garage side to the rear wall: window x 36.7 to 40.8, well x 36 to 41.5. The air conditioners move to the other side of the well, x 42.5 to 45.25 and 47.25 to 50. The garden becomes two beds 4'-9" deep, 4'-8" long beside the dining room and 5'-0" at the corner, with pavers between and in front, 4'-9" wide.
- **`noDormers`** leaves out the three front gables: the main roof and the garage side's come down to a straight eave across the front, and the walls below are brick, in line with the rest. The windows stay where they are.
- **`wrapWalk`** carries the left walk around the porch to the front walk, in front of the shrubs. Off, it ends at
  two steps set into the left end of the porch, between the house and the corner column.
- **`flushPorch`** raises the front porch from z -0.5 to -0.04, level with the front door's sill.
- **`slimEntry`** makes each front door 2'-0" wide instead of about 2'-8". The opening goes from 5'-6" to about 4'-2", still centered on the hall. Styles with one door between side windows don't change (section 8).
- **`deck`** puts a concrete deck above the garage (section 12).
- **`sideDoor`** moves the garage's side door 9" toward the front, to the middle between the two high windows beside it, with its floodlight. The long mud room has only one of those windows, so there the door stays as drawn.
- **`grids`** adds bars to windows (section 8). On by default, as drawn.
- **`undermount`** changes the apron sink to an undermount one.
- **`diningLamps`** and **`sinkLamps`** show the wall lamps beside the dining room's big window and beside the kitchen window.
- **`christmasTree`** is the tree in the living room's corner. Without it the corner is empty.

Settings with a value:

<!-- data:choices -->

| Setting | Default |
| --- | --- |
| `hardware` | fluted |
| `doorHandles` | tube |
| `garageDoor` | plain |
| `frontDoor` | drawn |
| `windowTrim` | sill |
| `columnStyle` | stone |
| `columnSize` | regular |
| `lightStyle` | lantern |
| `numberPlace` | door |
| `fireplace` | ledge |
| `seating` | rear |
| `sitting` | sectional |
| `chandelier` | shades |
| `officeDoor` | swing |
| `powderWindow` | tallMost |
| `porchChairs` | slats |
| `rightRoof` | upright |
| `floorTile` | square |
| `tileGuest` | same |
| `tileMud` | same |
| `tileMaster` | same |
| `tileBath2` | same |
| `tileBath3` | same |
| `tileBath4` | same |
| `tileLaundry` | same |
| `tileBasement` | same |
| `roofing` | shingles |
| `siding` | brick |

<!-- /data -->

Also in the panel, with their defaults: dormer angle 53° (20 to 60, 53° is the drawn 16:12), the same angle for the right dormer unless
"Right dormer at its own angle" is on, which gives it a slider of its own (checking the box in the page starts it at the angle of the others), greatest height 38 ft above the grass
(30 to 38), floor board width 7.5", furniture shown, room sizes and the 1 ft grid off, doors and appliances closed. The house number is 1615, and not a choice.

## 5. Rooms

Clear sizes are between finished walls, measured through the point given. In open rooms (family room, dining area, kitchen,
loft, halls) they can reach into the next one. The printed size is the one on the room's label in the model.

<!-- data:rooms -->

### First floor

| Room | Name on the plan | A point in it (x, y) | Clear width (x) | Clear depth (y) | Area | Printed size |
| --- | --- | --- | --- | --- | --- | --- |
| Family room | FAMILY ROOM | 8, 12.5 | 15'-2" | 20'-11" | 317 sq ft | 15'-2" x 21'-0" |
| Dining area | DINING | 23, 1.4 | 14'-0" | 23'-5" | 256 sq ft | 14'-0" wide |
| Kitchen | KITCHEN | 33.5, 11 | 12'-7" | 20'-11" | 254 sq ft | 12'-7" x 20'-11" |
| Prep kitchen and pantry | PANTRY / PREP | 46.75, 5 | 15'-11" | 7'-9" | 123 sq ft | 15'-11" x 7'-9" |
| Mud room | MUD ROOM | 42.35, 14.5 | 6'-6" | 12'-9" | 75 sq ft | 6'-6" x 12'-9" |
| Kids study | KIDS STUDY | 26, 25 | 12'-0" | 9'-1" | 102 sq ft | 12'-0" x 9'-1" |
| Guest bath | BATH | 26, 32.2 | 8'-7" | 5'-0" | 42 sq ft | 12'-0" x 5'-0" |
| Guest toilet room | Guest toilet room |  | 3'-0" | 5'-0" | 15 sq ft | none |
| Guest room | GUEST ROOM | 26, 45 | 12'-0" | 12'-0" | 144 sq ft | 12'-0" x 12'-0" |
| Guest room closet | WIC / W/D | 25.4, 36.7 | 12'-0" | 4'-0" | 48 sq ft | 12'-0" x 4'-0" |
| Library | LIBRARY | 6.6, 44.5 | 12'-3" | 13'-0" | 159 sq ft | 12'-3" x 13'-0" |
| Foyer and hall | FOYER | 16.6, 46.5 | 6'-0" | 31'-9" | 323 sq ft | 6'-0" wide |
| Powder room | PWDR | 3.9, 35.6 | 6'-1" | 6'-0" | 37 sq ft | 6'-1" x 6'-0" |
| Coat closet | CLOSET | 10.6, 32.3 | 6'-1" | 2'-3" | 14 sq ft | 6'-1" x 2'-3" |
| Garage | GARAGE | 44, 31 | 22'-6" | 23'-7 1/2" | 657 sq ft | 22'-6" x 23'-8" |

### Second floor

| Room | Name on the plan | A point in it (x, y) | Clear width (x) | Clear depth (y) | Area | Printed size |
| --- | --- | --- | --- | --- | --- | --- |
| Master bedroom | MASTER BEDROOM | 11.5, 8 | 16'-0" | 20'-7" | 325 sq ft | 16'-0" x 20'-7" |
| Master bath | MASTER BATH | 21.6, 12.6 | 10'-4" | 16'-7" | 144 sq ft | 10'-4" x 16'-7" |
| Master toilet room | Master toilet room |  | 3'-0" | 6'-0" | 18 sq ft | none |
| Master linen closet | Master linen closet |  | 1'-5" | 2'-8" | 4 sq ft | none |
| Master closet | MASTER WIC | 32.6, 7.8 | 9'-0" | 13'-4" | 120 sq ft | 9'-0" x 13'-4" |
| Storage closet | CLOSET | 30.6, 16.1 | 5'-1" | 2'-10" | 14 sq ft | 5'-1" x 2'-10" |
| Loft | LOFT | 26, 21.6 | 19'-9" | 14'-4" | 304 sq ft | 19'-9" x 14'-4" |
| Upstairs hall | Upstairs hall |  | 16'-5" | 14'-9" | 181 sq ft | none |
| Bedroom 2 | BEDROOM 2 | 44.5, 18.4 | 12'-2" | 13'-9" | 178 sq ft | 12'-2" x 13'-9" |
| Bath 2 | BATH 2 | 52.6, 18.4 | 5'-0" | 9'-6" | 48 sq ft | 5'-0" x 9'-6" |
| Bedroom 2 closet | WIC | 52.2, 23.98 | 5'-0" | 6'-10 1/2" | 34 sq ft | 5'-0" x 6'-10" |
| Laundry | LAUNDRY | 43.6, 29.6 | 12'-2" | 7'-0" | 85 sq ft | 12'-2" x 7'-0" |
| Mechanical room | MECH | 51.4, 30.4 | 5'-0" | 4'-0" | 20 sq ft | 5'-0" x 4'-0" |
| Bedroom 3 | BEDROOM 3 | 26, 43.8 | 12'-6" | 13'-0" | 169 sq ft | 12'-6" x 13'-0" |
| Bedroom 4 | BEDROOM 4 | 7.6, 42.4 | 12'-2" | 14'-0" | 184 sq ft | 12'-2" x 14'-0" |
| Bath 3 | BATH 3 | 27.4, 35.6 | 9'-6" | 5'-0" | 48 sq ft | 9'-6" x 5'-0" |
| Bath 4 | BATH 4 | 5.2, 35 | 9'-6" | 5'-0" | 48 sq ft | 9'-6" x 5'-0" |
| Linen closet | CLOSET | 11.6, 34 | 2'-0" | 5'-0" | 10 sq ft | 2'-0" x 5'-0" |
| Bedroom 4 closet | WIC | 16.3, 43 | 5'-7" | 5'-1" | 28 sq ft | 5'-7" x 5'-1" |
| Bedroom 3 closet | WIC | 16.3, 48.5 | 5'-7" | 5'-1" | 28 sq ft | 5'-7" x 5'-1" |

### Basement

| Room | Name on the plan | A point in it (x, y) | Clear width (x) | Clear depth (y) | Area | Printed size |
| --- | --- | --- | --- | --- | --- | --- |
| Rec room | REC ROOM | 23, 13 | 31'-1" | 39'-1 1/2" | 1052 sq ft | 31'-1" x 39'-2" |
| Game area | GAME AREA | 23, 0.6 | 13'-11 1/2" | 5'-0" | 70 sq ft | 14'-0" wide |
| Bedroom 5 | BEDROOM 5 | 38.9, 12 | 13'-1" | 16'-10" | 292 sq ft | 13'-1" x 16'-10" |
| Bedroom 5 closet | CLOSET | 38.9, 20 | 13'-1" | 3'-8" | 48 sq ft | 13'-1" x 3'-8" |
| Bath 5 | BATH 5 | 4, 35.8 | 6'-2" | 8'-4 1/2" | 52 sq ft | 6'-2" x 8'-5" |
| Closet under the stairs | CLOSET | 9.8, 29 | 11'-2" | 4'-6" | 100 sq ft | 4'-6" x 4'-6" |
| Storage and furnace room | STORAGE / FURNACE | 18, 46 | 31'-1" | 10'-7 1/2" | 330 sq ft | 31'-1" x 10'-7" |

<!-- /data -->

## 6. How walls are built

- **Outer walls:** a wall 0.58 ft thick inside, and 0.34 ft (4") of brick outside it. In the walls table, x and y are the
  inside wall. The brick is outside of that, so the left wall's brick runs from x 0 to 0.34. Every outside wall is
  brick, also those that the elevations draw without the brick pattern. A stone base goes all
  around the house, up to the level of the first floor (z 0), standing out 0.1 ft from the brick, which starts right on it with no band between them. Behind the front porch the brick goes down to the porch's floor instead, and the stone on the two sides ends at the corner. Siding on the whole house uses the same thickness and keeps the stone base.
- `e0` and `e1` say how far the brick goes past the start and the end of the wall. Without them it is 0.34 ft, which wraps
  an outside corner. A negative number is an inside corner, where the brick stops short.
- **First floor** walls run from z 0 to 9 and the brick on from the ground up through the floor above.
  **Second floor** walls run from 10.27 to 19.27. **Basement** walls are concrete from -10.27 to -1.27, under the
  outer walls of the first floor, without the garage.
- **Inner walls** are 5" thick finished, or as the table gives.
- **Front gable walls** start at z 9.7. Those of Bedrooms 4 and 3 stand 6" in front of the brick below, the laundry's 5": the
  2" and 1" that the plans draw, and the 4" of brick that they leave out.
  Each has a front and two short side walls.
- Below the first floor the brick goes down to the grass.
- Garage walls go down to the garage floor at z -1.9.

With `stairWindow` the stair window belongs to both floors: it goes from 2.75 ft below the second floor's level to 2.75 ft
above it, and each floor's wall has its part of the hole.

## 7. Walls

<!-- data:walls -->

### Basement

| Wall | x | y | Notes |
| --- | --- | --- | --- |
| 0N1 | 0.34 to 0.92 | 0.33 to 51.66 | outer, faces left; concrete, no brick |
| 0E2 | 0.34 to 16.08 | 0.33 to 0.91 | outer, faces the rear; concrete, no brick; e1 -0.91 |
| 0N3 | 15.5 to 16.08 | -4.67 to 0.91 | outer, faces left; concrete, no brick; e1 -0.91 |
| 0E4 | 15.5 to 30.67 | -4.67 to -4.09 | outer, faces the rear; concrete, no brick |
| 0S5 | 30.09 to 30.67 | -4.67 to 0.91 | outer, faces right; concrete, no brick; e1 -0.91 |
| 0E6 | 30.09 to 55.66 | 0.33 to 0.91 | outer, faces the rear; concrete, no brick; e0 -0.92 |
| 0S7 | 55.08 to 55.66 | 0.33 to 9 | outer, faces right; concrete, no brick |
| 0W8 | 45.5 to 55.66 | 8.42 to 9 | outer, faces the front; concrete, no brick; e0 -0.58 |
| 0S9 | 45.5 to 46.08 | 8.42 to 22.41 | outer, faces right; concrete, no brick; e0 -0.58 |
| 0W10 | 32 to 46.08 | 21.83 to 22.41 | outer, faces the front; concrete, no brick; e0 -0.58 |
| 0S11 | 32 to 32.58 | 21.83 to 51.66 | outer, faces right; concrete, no brick; e0 -0.58 |
| 0W12 | 0.34 to 32.58 | 51.08 to 51.66 | outer, faces the front; concrete, no brick |
| 0i1 | 32 to 32.41 | 0.91 to 21.83 |  |
| 0i2 | 32.41 to 45.5 | 17.75 to 18.17 |  |
| 0i3 | 4.91 to 12.5 | 26.41 to 26.74 |  |
| 0i4 | 12.1 to 12.5 | 26.74 to 31.24 |  |
| 0i5 | 0.92 to 12.5 | 31.24 to 31.66 |  |
| 0i6 | 7.1 to 7.5 | 31.66 to 40.05 |  |
| 0i7 | 0.92 to 32 | 40.05 to 40.46 |  |

### First floor

| Wall | x | y | Notes |
| --- | --- | --- | --- |
| 1N1 | 0.34 to 0.92 | 0.33 to 51.66 | outer, faces left; brick or siding |
| 1E2 | 0.34 to 16.08 | 0.33 to 0.91 | outer, faces the rear; brick or siding; e1 -0.91 |
| 1N3 | 15.5 to 16.08 | -4.67 to 0.91 | outer, faces left; brick or siding; e1 -0.91 |
| 1E4 | 15.5 to 30.67 | -4.67 to -4.09 | outer, faces the rear; brick or siding |
| 1S5 | 30.09 to 30.67 | -4.67 to 0.91 | outer, faces right; brick or siding; e1 -0.91 |
| 1E6 | 30.09 to 55.66 | 0.33 to 0.91 | outer, faces the rear; brick or siding; e0 -0.92 |
| 1S7 | 55.08 to 55.66 | 0.33 to 46.66 | outer, faces right; brick or siding |
| 1W8 | 32 to 55.66 | 46.08 to 46.66 | outer, faces the front; brick or siding; e0 -0.92 |
| 1S9 | 32 to 32.58 | 46.66 to 51.66 | outer, faces right; brick or siding; e0 -0.34 |
| 1W10 | 0.34 to 32.58 | 51.08 to 51.66 | outer, faces the front; brick or siding |
| 1i1 | 38.75 to 39.17 | 0.91 to 21.84 |  |
| 1i2 | 45.67 to 55.08 | 8.67 to 9.25 |  |
| 1i3 | 39.17 to 45.67 | 8.67 to 9.08 |  |
| 1i4 | 45.67 to 46.25 | 9.25 to 18.17 |  |
| 1i5 | 43.66 to 46.25 | 17.75 to 18.17 |  |
| 1i6 | 43.66 to 44.25 | 18.17 to 22.42 |  |
| 1i7 | 29.33 to 44.25 | 21.84 to 22.42 |  |
| 1i8 | 29.33 to 29.75 | 19.34 to 22.25 |  |
| 1i9 | 19.58 to 29.75 | 19.34 to 19.75 |  |
| 1i10 | 19.58 to 20 | 19.34 to 51.08 |  |
| 1i11 | 32 to 32.58 | 21.84 to 46.66 |  |
| 1i12 | 20 to 32 | 28.84 to 29.25 |  |
| 1i13 | 23 to 23.42 | 29.25 to 31 |  |
| 1i14 | 28.58 to 29 | 29.25 to 34.25 |  |
| 1i15 | 20 to 32 | 34.25 to 34.67 |  |
| 1i16 | 20 to 32 | 38.67 to 39.08 |  |
| 1i17 | 0.92 to 13.92 | 31.24 to 31.66 |  |
| 1i18 | 7 to 7.42 | 31.66 to 37.67 |  |
| 1i19 | 7.42 to 13.92 | 33.91 to 34.34 |  |
| 1i20 | 13.5 to 13.92 | 31.24 to 34.34 |  |
| 1i21 | 0.92 to 13.58 | 37.67 to 38.08 |  |
| 1i22 | 13.17 to 13.58 | 37.67 to 51.08 |  |

### Second floor

| Wall | x | y | Notes |
| --- | --- | --- | --- |
| 2N1 | 0.34 to 0.92 | 0.33 to 51.66 | outer, faces left; brick or siding |
| 2E2 | 0.34 to 37.67 | 0.33 to 0.91 | outer, faces the rear; brick or siding; e1 0 |
| 2S3 | 37.09 to 37.67 | 0.33 to 11.07 | outer, faces right; brick or siding; e0 0.34; e1 -0.58 |
| 2E4 | 37.09 to 55.66 | 10.49 to 11.07 | outer, faces the rear; brick or siding; e0 -0.58 |
| 2S5 | 55.08 to 55.66 | 10.49 to 32.83 | outer, faces right; brick or siding |
| 2W6 | 32 to 38.65 | 32.25 to 32.83 | outer, faces the front; brick or siding; e0 -0.92; e1 0 |
| 2W7 | 50.27 to 55.66 | 32.25 to 32.83 | outer, faces the front; brick or siding; e0 0 |
| 2S8 | 32 to 32.58 | 32.25 to 51.66 | outer, faces right; brick or siding; e0 -0.66 |
| 2W9 | 0.34 to 2 | 51.08 to 51.66 | outer, faces the front; brick or siding; e1 0 |
| 2W10 | 11.91 to 21.25 | 51.08 to 51.66 | outer, faces the front; brick or siding; e0 0; e1 0 |
| 2W11 | 31.17 to 32.58 | 51.08 to 51.66 | outer, faces the front; brick or siding; e0 0 |
| 2W12 | 2 to 11.91 | 51.08 to 51.66 | outer, faces the front; dormer cladding, no brick; e0 0; e1 0 |
| 2W13 | 21.25 to 31.17 | 51.08 to 51.66 | outer, faces the front; dormer cladding, no brick; e0 0; e1 0 |
| 2W14 | 38.65 to 50.27 | 32.25 to 32.83 | outer, faces the front; dormer cladding, no brick; e0 0; e1 0 |
| 2i1 | 16.92 to 17.34 | 0.91 to 18.5 |  |
| 2i2 | 0.92 to 14 | 21.5 to 21.91 |  |
| 2i3 | 17.34 to 19.17 | 3.58 to 4 |  |
| 2i4 | 18.75 to 19.17 | 0.91 to 4 |  |
| 2i5 | 24.25 to 24.67 | 0.91 to 7.33 |  |
| 2i6 | 24.25 to 27.67 | 6.91 to 7.33 |  |
| 2i7 | 27.67 to 28.09 | 0.91 to 17.91 |  |
| 2i8 | 17 to 37.5 | 17.5 to 17.91 |  |
| 2i9 | 28.09 to 37.5 | 14.25 to 14.67 |  |
| 2i10 | 33.17 to 33.58 | 14.67 to 17.5 |  |
| 2i11 | 37.08 to 37.5 | 11.07 to 14.67 |  |
| 2i12 | 37.08 to 37.5 | 17.5 to 32.25 |  |
| 2i13 | 37.5 to 49.67 | 24.83 to 25.25 |  |
| 2i14 | 49.67 to 50.08 | 11.07 to 32.25 |  |
| 2i15 | 50.08 to 55.08 | 20.57 to 20.98 |  |
| 2i16 | 50.08 to 55.08 | 27.84 to 28.25 |  |
| 2i17 | 0.92 to 13.25 | 31.24 to 31.66 |  |
| 2i18 | 10.42 to 10.84 | 31.66 to 36.67 |  |
| 2i19 | 12.83 to 13.25 | 31.24 to 36.67 |  |
| 2i20 | 0.92 to 22.08 | 36.67 to 37.08 |  |
| 2i21 | 22.08 to 32 | 32.25 to 32.66 |  |
| 2i22 | 22.08 to 22.5 | 32.25 to 38.08 |  |
| 2i23 | 22.08 to 32 | 37.67 to 38.08 |  |
| 2i24 | 17.79 to 18.2 | 37.08 to 40.08 |  |
| 2i25 | 13.08 to 19.5 | 40.08 to 40.5 |  |
| 2i26 | 13.08 to 13.5 | 40.08 to 51.08 |  |
| 2i27 | 19.08 to 19.5 | 40.08 to 51.08 |  |
| 2i28 | 13.5 to 19.08 | 45.58 to 46 |  |

<!-- /data -->

The wall across the corner of the master bedroom is laid out along x, then turned. A point (x, y) turns about the pin
(p, q) by angle a to `(p + (x-p) cos a + (y-q) sin a, q - (x-p) sin a + (y-q) cos a)`.

<!-- data:angled -->

| What | Value |
| --- | --- |
| Point it is turned about | 13.93, 21.7 |
| Turned by | 45° |
| Before turning: x | 13.84 to 18.55 |
| Before turning: y | 21.49 to 21.91 |
| Its door before turning | door, x 14.86 to 17.52, 2'-8", 0, 8, hinge at the left end; opens toward the rear |
| Its ends after turning | 13.87, 21.76 and 17.2, 18.43 |

<!-- /data -->

## 8. Windows and doors

"From and to" is along the wall, in x or y. Sill and head are above that floor, except in the garage, where the
doors stand on the garage floor and are measured from the first floor. Units are numbered from the smaller x or y.

<!-- data:openings -->

### Basement

| Wall | Kind | From and to | Width | Sill | Head | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 0N1 | window | y 3.33 to 6 | 2'-8" | 8.5 | 9.37 | 1 unit; fixed; high short window just above the ground |
| 0N1 | window | y 16.54 to 19.21 | 2'-8" | 8.5 | 9.37 | 1 unit; fixed; high short window just above the ground |
| 0N1 | window | y 33.99 to 36.66 | 2'-8" | 8.5 | 9.37 | 1 unit; fixed; frosted; high short window just above the ground |
| 0S7 | window | y 3.26 to 7.27 | 4'-0" | 3.5 | 8 | 2 side by side with a white post between; cranks open: 1 and 2 |
| 0i1 | door | y 1.85 to 4.51 | 2'-8" | 0 | 8 | hinge at the rear end; opens toward the right |
| 0i2 | two sliding doors that pass each other | x 36.75 to 41.75 | 5'-0" | 0 | 8 |  |
| 0i4 | door | y 27.8 to 30.47 | 2'-8" | 0 | 8 | hinge at the front end; opens toward the right |
| 0i6 | door | y 34.2 to 36.87 | 2'-8" | 0 | 8 | hinge at the rear end; opens toward the right |
| 0i7 | door | x 12.31 to 15.31 | 3'-0" | 0 | 8 | hinge at the left end; opens toward the front |

### First floor

| Wall | Kind | From and to | Width | Sill | Head | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1N1 | window | y 3.47 to 6.47 | 3'-0" | 1.67 | 8 | 1 unit; cranks open: 1 |
| 1N1 | window | y 16.38 to 19.38 | 3'-0" | 1.67 | 8 | 1 unit; cranks open: 1 |
| 1N1 | window | y 33.1 to 35.78 | 2'-8" | 1.67 | 8 | 1 unit; cranks open: 1; lower three quarters frosted |
| 1N1 | window | y 40.67 to 48.33 | 7'-8" | 3.25 | 8 | 3 side by side with a white post between; cranks open: 1 and 3 |
| 1E2 | window | x 2.17 to 11.17 | 9'-0" | 1.67 | 8 | 3 side by side with a white post between; cranks open: 1 and 3 |
| 1E2 | glass door, outside | x 11.17 to 14.17 | 3'-0" | 0 | 8 | hinge at the right end |
| 1N3 | window | y -4 to -1 | 3'-0" | 1.67 | 8 | 1 unit; fixed |
| 1E4 | window | x 18.58 to 27.58 | 9'-0" | 1.67 | 8 | 3 side by side with a white post between; cranks open: 1 and 3 |
| 1S5 | window | y -4 to -1 | 3'-0" | 1.67 | 8 | 1 unit; fixed |
| 1E6 | window | x 31.71 to 38.04 | 6'-4" | 3.33 | 8 | 2 side by side with a white post between; cranks open: 2 |
| 1E6 | window | x 44.33 to 50.66 | 6'-4" | 3.33 | 8 | 2 side by side with a white post between; cranks open: 2 |
| 1S7 | window | y 3.67 to 6.67 | 3'-0" | 1.67 | 8 | 1 unit; fixed |
| 1S7 | side door, outside | y 18.5 to 21.5 | 3'-0" | -1.9 | 6.1 |  |
| 1S7 | window | y 10.9 to 16.9 | 6'-0" | 6 | 8 | 1 unit; fixed |
| 1S7 | window | y 24.6 to 30.6 | 6'-0" | 6 | 8 | 1 unit; fixed |
| 1S7 | window | y 36.39 to 42.39 | 6'-0" | 6 | 8 | 1 unit; fixed |
| 1W8 | garage door | x 34.91 to 43.92 | 9'-0" | -1.9 | 6.1 |  |
| 1W8 | garage door | x 45 to 54 | 9'-0" | -1.9 | 6.1 |  |
| 1W10 | front picture window | x 2.75 to 10.42 | 7'-8" | 0.25 | 8 | 3 side by side with a white post between; cranks open below the bar: 3 |
| 1W10 | front door | x 13.84 to 19.34 | 5'-6" | 0 | 8.45 | doors 6'-8" high, arched window above; style drawn |
| 1W10 | front picture window | x 22.59 to 30.17 | 7'-7" | 0.25 | 8 | 3 side by side with a white post between; cranks open below the bar: 1 |
| 1i1 | open doorway | y 3.33 to 6 | 2'-8" | 0 | 8 |  |
| 1i1 | open doorway | y 16.33 to 19 | 2'-8" | 0 | 8 |  |
| 1i2 | small door for passing groceries through | x 46.59 to 49.59 | 3'-0" | 0 | 2.5 | hinge at the left end; opens toward the front |
| 1i6 | door | y 18.5 to 21.5 | 3'-0" | 0 | 8 | hinge at the front end; opens toward the left |
| 1i9 | open doorway | x 23 to 26.84 | 3'-10" | 0 | 8 |  |
| 1i10 | open doorway | y 22.25 to 25.58 | 3'-4" | 0 | 8 |  |
| 1i10 | door | y 39.41 to 42.08 | 2'-8" | 0 | 8 | hinge at the rear end; opens toward the right |
| 1i14 | pocket door | y 31.63 to 33.96 | 2'-4" | 0 | 8 | slides into the wall toward the rear end |
| 1i15 | pocket door | x 24.08 to 26.75 | 2'-8" | 0 | 8 | slides into the wall toward the right end |
| 1i16 | door | x 24.06 to 26.71 | 2'-8" | 0 | 8 | hinge at the left end; opens toward the front |
| 1i18 | door | y 34.67 to 37.33 | 2'-8" | 0 | 8 | hinge at the front end; opens toward the left |
| 1i19 | double door | x 8.46 to 12.46 | 4'-0" | 0 | 8 | opens toward the front |
| 1i22 | double door | y 41.91 to 47.25 | 5'-4" | 0 | 8 | opens toward the left; glass |

### Second floor

| Wall | Kind | From and to | Width | Sill | Head | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2N1 | window | y 16.87 to 19.53 | 2'-8" | 3.16 | 8 | 1 unit; cranks open: 1 |
| 2N1 | window | y 23.52 to 29.52 | 6'-0" | 3.16 | 8 | 2 side by side with a white post between; fixed |
| 2N1 | window | y 33.69 to 36.35 | 2'-8" | 3.75 | 8 | 1 unit; cranks open: 1; lower two thirds frosted |
| 2E2 | window | x 4.46 to 13.13 | 8'-8" | 3.16 | 8 | 3 side by side with a white post between; cranks open: 1 and 3 |
| 2E2 | window | x 20.07 to 23.07 | 3'-0" | 3.75 | 8 | 1 unit; cranks open: 1; lower two thirds frosted |
| 2E2 | window | x 24.88 to 27.56 | 2'-8" | 3.75 | 8 | 1 unit; cranks open: 1; lower two thirds frosted |
| 2E2 | window | x 30.5 to 33.5 | 3'-0" | 3.75 | 8 | 1 unit; fixed; lower two thirds frosted |
| 2E4 | window | x 45.49 to 48.83 | 3'-4" | 3.16 | 8 | 1 unit; cranks open: 1 |
| 2E4 | window | x 50.73 to 53.41 | 2'-8" | 3.16 | 8 | 1 unit; cranks open: 1; lower two thirds frosted |
| 2W6 | window | x 34.1 to 36.95 | 2'-10" | 3.6 | 8 | 1 unit; cranks open: 1 |
| 2W7 | window | x 51.95 to 54.8 | 2'-10" | 3.6 | 8 | 1 unit; fixed |
| 2S8 | window | y 34.67 to 37.33 | 2'-8" | 3.75 | 8 | 1 unit; cranks open: 1; lower two thirds frosted |
| 2W10 | window | x 15.1 to 18.06 | 2'-11 1/2" | 1.7 | 8 | 1 unit; fixed; lower three quarters frosted |
| 2W12 | window | x 4 to 9.91 | 5'-11" | 1.7 | 8 | 2 side by side with a white post between; cranks open: 1 |
| 2W13 | window | x 23.25 to 29.17 | 5'-11" | 1.7 | 8 | 2 side by side with a white post between; cranks open: 2 |
| 2W14 | window | x 41.38 to 47.55 | 6'-2" | 3.6 | 8 | 2 side by side with a white post between; cranks open: 1 |
| 2i1 | door | y 11.41 to 14.08 | 2'-8" | 0 | 8 | hinge at the front end; opens toward the right |
| 2i4 | door | y 1.25 to 3.25 | 2'-0" | 0 | 8 | hinge at the rear end; opens toward the right |
| 2i5 | door | y 4.08 to 6.58 | 2'-6" | 0 | 8 | hinge at the front end; opens toward the right |
| 2i7 | door | y 7.67 to 10.33 | 2'-8" | 0 | 8 | hinge at the rear end; opens toward the left |
| 2i8 | door | x 29.09 to 31.59 | 2'-6" | 0 | 8 | hinge at the left end; opens toward the front |
| 2i8 | door | x 33.91 to 36.58 | 2'-8" | 0 | 8 | hinge at the left end; opens toward the rear |
| 2i12 | door | y 28.86 to 31.86 | 3'-0" | 0 | 8 | hinge at the front end; opens toward the right |
| 2i14 | door | y 11.41 to 14.08 | 2'-8" | 0 | 8 | hinge at the rear end; opens toward the right |
| 2i14 | door | y 21.67 to 24.17 | 2'-6" | 0 | 8 | hinge at the front end; opens toward the left |
| 2i14 | door | y 28.86 to 31.86 | 3'-0" | 0 | 8 | hinge at the front end; opens toward the left |
| 2i19 | double door | y 32.58 to 35.58 | 3'-0" | 0 | 8 | opens toward the right |
| 2i20 | door | x 1.25 to 3.91 | 2'-8" | 0 | 8 | hinge at the left end; opens toward the front |
| 2i20 | door | x 14.83 to 17.5 | 2'-8" | 0 | 8 | hinge at the right end; opens toward the front |
| 2i20 | door | x 18.54 to 21.21 | 2'-8" | 0 | 8 | hinge at the left end; opens toward the front |
| 2i23 | door | x 28.58 to 31.25 | 2'-8" | 0 | 8 | hinge at the right end; opens toward the front |
| 2i26 | door | y 42.13 to 44.79 | 2'-8" | 0 | 8 | hinge at the front end; opens toward the right |
| 2i27 | door | y 48.08 to 50.75 | 2'-8" | 0 | 8 | hinge at the front end; opens toward the left |

<!-- /data -->

**Windows**

- Fixed glass unless the table says that it cranks open. The crank is bronze, at the bottom middle.
  Each of those has a bug screen on the inside, charcoal mesh in a slim frame in the inside color, which stays in place.
  With `windowsOpen` they stand straight out, 90°, and 3/4" of the frame stays in the wall. The hinge is at the outer side of windows side by side, except beside the patio door, and at the rear or left side of a single one, except the two in the corner over the garage, Bath 3's and the loft's, which swing away from each other. The two on the front porch are hinged on the side away from the front door.
  In the dining room the outer two of the three in back crank open, and the one in each side wall is fixed.
  Of the pairs under the front gables, seen from the street, Bedroom 3's cranks open on the right and the other two on the left.
  Over each kitchen sink the left one, seen from the sink, is fixed and the right one cranks open.
- Frames are dark bronze. Front picture windows are three side by side, split at 31% and 69% of the width,
  with a bar across at 6.4 ft. Below the bar only the one nearest the front door cranks open. It is hinged on the side away from the door, so that an open one stands beside the porch chairs and leaves the way to the door free. Those and the outer two of the office's side window are big enough to climb out of.
- The garage has three high fixed windows in its right wall, 6 ft by 2 ft, 7'-11" above its floor, without grids. The long mud room takes the place of the rear one.
- Outside, every window in the brick gets the chosen window trim, on the front too, and so do the doors on the sides and back. As drawn that is a stone sill. Custom home has stone all around (`surround`). With `windowTrim` at `none` the brick runs right up to the frame. The windows in the front gables have the trim chosen for the dormers, which goes back to the window's frame, or a dark casing where that is `plain`, unless `noDormers` puts them in brick. Inside is white 3 1/2" casing, with a header and cap above and a sill board below. It goes only around the outside of windows that stand side by side.
  Those are separate windows, each with its own shade where there are shades, and a white post, 2" wide, between each two, inside only. The family room's touch the patio door. One white post, 2 1/4" wide, covers the window's frame there, from the floor up, and leaves the door clear. Outside, the trim and sill stop where the two meet.
- Most have a woven wood shade, raised.
- **Grids** (`grids`): 3/4" bars, panes about 16" by 17". Columns are `max(2, round(width / 1.35))` and rows
  `max(1, round(height / 1.4))` for each unit. Also on the balcony door and the patio door, as the owner asked, though the patio door is drawn without. Never
  in the basement, on windows with a sill at 5 ft or higher, or on the front door.
  In the big front windows they are one upright bar in each side window and two in the middle one, with two across near the top and bottom, all below the bar at 6.4 ft.
  Without `grids` no window has any; that bar stays, since it is part of the frame.

**Doors**

- All are 8 ft tall, except the front pair, drawn 6'-8" under an arched window. Bedrooms, Baths 2 to 4 and the master closet have
  2'-8" doors, the laundry and mechanical room 3 ft, the guest closet's two doors and the guest room's also 2'-8", the storage closet and Bedroom 2's closet 2'-6", the master linen closet 2 ft. Inside
  doors are white with one tall recessed panel, all on hinges. The only pocket doors, unless the options for the kids' study or the office add some, are the guest bath's, 2'-8" wide, which slides to the right, away from the shower's pipes, and its toilet's, 2'-4" wide. Bedroom 5's closet has two sliding panels in a 5 ft opening.
- The kids' study has two open doorways, one to the hall and one facing the kitchen. `studyWall` closes the first with plain wall. `studyDoors` puts two glass pocket doors, each 1'-11" wide, in the second; one slides into the wall on each side.
- Closet doors open out of the closet, except as drawn at Bedrooms 3 and 4 and from the loft into the master closet. The guest closet's door to the guest room swings toward the front and lies flat beside the washer, and the one to the bath is a pocket door. The one
  between bath and master closet opens into the bath.
- Library doors are white framed glass. Only the one near the rear desk opens; the other stays closed. `officeDoor` can make them pocket doors in the same 5'-4" opening, and both then slide away: with flush pulls all the way into the wall, or with the same pulls as the swinging doors, which stop 4" short on each side so the pulls stay out of the wall and leave about 4'-8" clear. The wall has 3'-10" toward the front and 4'-3" toward the rear for doors 2'-8" wide. The outward choices swing into the hall instead, and there both open: the rear one back against the wall, the front one straight out, 2'-8" into the hall, because the open front door stands against the wall behind it. Each kind also comes with a grid, two panes wide and five high, instead of one large pane. `officeMoved` moves the swinging doors 3'-6" toward the rear, to y 38.42 to 43.76, which leaves just their trim beside the rear wall. The rear door then opens only 90 degrees, along that wall, and the front one all the way back against its own wall; both open. The rear desk and its chair move 2'-8" left to make room. Pocket doors have no wall to slide into there, so they stay where they are.
- The back door is one 3 ft glass door, x 11.17 to 14.17, hinged at the dining room's side. It opens out against the dining room's wall. Beside it is a three-part window, x 2.17 to 11.17, with sides that crank open.
- The garage and pantry share a small door for groceries, x 46.59 to 49.59, 2'-6" high, with its sill at the pantry's floor, about 1'-11" above the garage floor. It is hinged and opens into the garage. The architect drew it 2'-6" higher.
- Handles are bronze levers, chosen with `doorHandles` for the whole house except the front door: at first a round lever on a round plate. Glass doors have a tall, narrow plate. The library doors have pulls and the pocket doors flush pulls, round or square like the plate.
- **Front door:** an opening from x 13.835 to 19.335 (5'-6"), centered on the hall. Shapes by style: arched pair (straight up to
  7.35, top of the arch 8.08), square pair, single 3 ft door with a window on each side, or a shorter pair with an
  arched window over it (bar at 6.67, top 8.4). With `slimEntry` a pair's opening is x 14.492 to 18.678 (4'-2 1/4"): two 2'-0" doors and the frame. The arch is as much flatter as the opening is narrower, with its top at the same height; the doors' side rails and iron scrolls are narrower too, and the sill, brick, trim and baseboards follow.
  The default is the drawn one: a shorter dark walnut pair under
  an arched window. The color is for the outside: the inside of the doors, their frame, bars and side windows is
  the trim's white, in every style and color. The two meet in the middle of the door's thickness, at the glass. With `entryInside` all of these have the outside's color inside too, and only the trim around the opening stays white.
- **Garage doors:** two, about 9 ft wide and 8 ft tall. Default: plain soft white panels, as drawn.

## 9. What each option changes in the walls

Compared with the tables above. An option that is not listed changes no wall, window or inside door.

<!-- data:changes -->

**`dining` turned on**

- Out: Basement, outer wall x 15.5 to 16.08, y -4.67 to 0.91
- Out: Basement, outer wall x 15.5 to 30.67, y -4.67 to -4.09
- Out: Basement, outer wall x 30.09 to 30.67, y -4.67 to 0.91
- Out: First floor, outer wall x 15.5 to 16.08, y -4.67 to 0.91
- Out: First floor, window at y -4 to -1 in the wall at x 15.5 to 16.08, z 1.67 to 8 (1 unit; fixed)
- Out: First floor, outer wall x 15.5 to 30.67, y -4.67 to -4.09
- Out: First floor, window at x 18.58 to 27.58 in the wall at y -4.67 to -4.09, z 1.67 to 8 (3 side by side with a white post between; cranks open: 1 and 3)
- Out: First floor, outer wall x 30.09 to 30.67, y -4.67 to 0.91
- Out: First floor, window at y -4 to -1 in the wall at x 30.09 to 30.67, z 1.67 to 8 (1 unit; fixed)
- In: Basement, outer wall x 15.5 to 16.08, y -5.67 to 0.91
- In: Basement, outer wall x 15.5 to 30.67, y -5.67 to -5.09
- In: Basement, outer wall x 30.09 to 30.67, y -5.67 to 0.91
- In: First floor, outer wall x 15.5 to 16.08, y -5.67 to 0.91
- In: First floor, window at y -4.5 to -1.5 in the wall at x 15.5 to 16.08, z 1.67 to 8 (1 unit; fixed)
- In: First floor, outer wall x 15.5 to 30.67, y -5.67 to -5.09
- In: First floor, window at x 18.58 to 27.58 in the wall at y -5.67 to -5.09, z 1.67 to 8 (3 side by side with a white post between; cranks open: 1 and 3)
- In: First floor, outer wall x 30.09 to 30.67, y -5.67 to 0.91
- In: First floor, window at y -4.5 to -1.5 in the wall at x 30.09 to 30.67, z 1.67 to 8 (1 unit; fixed)

**`stairWindow` turned on**

- Out: Second floor, window at y 23.52 to 29.52 in the wall at x 0.34 to 0.92, z 3.16 to 8 (2 side by side with a white post between; fixed)
- In: First floor, window at y 23.52 to 29.52 in the wall at x 0.34 to 0.92, z 7.52 to 13.02 (2 side by side with a white post between; fixed)
- In: Second floor, window at y 23.52 to 29.52 in the wall at x 0.34 to 0.92, z -2.75 to 2.75 (2 side by side with a white post between; fixed; upper part of the stair window)

**`bathWindow` turned on**

- Out: Second floor, window at x 20.07 to 23.07 in the wall at y 0.33 to 0.91, z 3.75 to 8 (1 unit; cranks open: 1; lower two thirds frosted)
- In: Second floor, window at x 20.07 to 23.07 in the wall at y 0.33 to 0.91, z 1.7 to 8 (1 unit; cranks open: 1; lower three quarters frosted)

**`masterWindow` turned off**

- Out: Second floor, window at x 30.5 to 33.5 in the wall at y 0.33 to 0.91, z 3.75 to 8 (1 unit; fixed; lower two thirds frosted)

**`closetWindow` turned on**

- In: Second floor, window at y 21.35 to 23.59 in the wall at x 55.08 to 55.66, z 7.1 to 8.6 (1 unit; fixed)

**`frosting` turned off**

- Out: Basement, window at y 33.99 to 36.66 in the wall at x 0.34 to 0.92, z 8.5 to 9.37 (1 unit; fixed; frosted; high short window just above the ground)
- Out: First floor, window at y 33.1 to 35.78 in the wall at x 0.34 to 0.92, z 1.67 to 8 (1 unit; cranks open: 1; lower three quarters frosted)
- Out: Second floor, window at y 33.69 to 36.35 in the wall at x 0.34 to 0.92, z 3.75 to 8 (1 unit; cranks open: 1; lower two thirds frosted)
- Out: Second floor, window at x 20.07 to 23.07 in the wall at y 0.33 to 0.91, z 3.75 to 8 (1 unit; cranks open: 1; lower two thirds frosted)
- Out: Second floor, window at x 24.88 to 27.56 in the wall at y 0.33 to 0.91, z 3.75 to 8 (1 unit; cranks open: 1; lower two thirds frosted)
- Out: Second floor, window at x 30.5 to 33.5 in the wall at y 0.33 to 0.91, z 3.75 to 8 (1 unit; fixed; lower two thirds frosted)
- Out: Second floor, window at x 50.73 to 53.41 in the wall at y 10.49 to 11.07, z 3.16 to 8 (1 unit; cranks open: 1; lower two thirds frosted)
- Out: Second floor, window at y 34.67 to 37.33 in the wall at x 32 to 32.58, z 3.75 to 8 (1 unit; cranks open: 1; lower two thirds frosted)
- Out: Second floor, window at x 15.1 to 18.06 in the wall at y 51.08 to 51.66, z 1.7 to 8 (1 unit; fixed; lower three quarters frosted)
- In: Basement, window at y 33.99 to 36.66 in the wall at x 0.34 to 0.92, z 8.5 to 9.37 (1 unit; fixed; high short window just above the ground)
- In: First floor, window at y 33.1 to 35.78 in the wall at x 0.34 to 0.92, z 1.67 to 8 (1 unit; cranks open: 1)
- In: Second floor, window at y 33.69 to 36.35 in the wall at x 0.34 to 0.92, z 3.75 to 8 (1 unit; cranks open: 1)
- In: Second floor, window at x 20.07 to 23.07 in the wall at y 0.33 to 0.91, z 3.75 to 8 (1 unit; cranks open: 1)
- In: Second floor, window at x 24.88 to 27.56 in the wall at y 0.33 to 0.91, z 3.75 to 8 (1 unit; cranks open: 1)
- In: Second floor, window at x 30.5 to 33.5 in the wall at y 0.33 to 0.91, z 3.75 to 8 (1 unit; fixed)
- In: Second floor, window at x 50.73 to 53.41 in the wall at y 10.49 to 11.07, z 3.16 to 8 (1 unit; cranks open: 1)
- In: Second floor, window at y 34.67 to 37.33 in the wall at x 32 to 32.58, z 3.75 to 8 (1 unit; cranks open: 1)
- In: Second floor, window at x 15.1 to 18.06 in the wall at y 51.08 to 51.66, z 1.7 to 8 (1 unit; fixed)

**`shortShower` turned on**

- Out: Second floor, door at y 7.67 to 10.33 in the wall at x 27.67 to 28.09, z 0 to 8 (hinge at the rear end; opens toward the left)
- In: Second floor, door at y 8.08 to 10.74 in the wall at x 27.67 to 28.09, z 0 to 8 (hinge at the rear end; opens toward the left)

**`shortFront` turned on**

- Out: First floor, front picture window at x 2.75 to 10.42 in the wall at y 51.08 to 51.66, z 0.25 to 8 (3 side by side with a white post between; cranks open below the bar: 3)
- Out: First floor, front picture window at x 22.59 to 30.17 in the wall at y 51.08 to 51.66, z 0.25 to 8 (3 side by side with a white post between; cranks open below the bar: 1)
- In: First floor, window at x 2.75 to 10.42 in the wall at y 51.08 to 51.66, z 1.67 to 8 (3 side by side with a white post between; cranks open: 3)
- In: First floor, window at x 22.59 to 30.17 in the wall at y 51.08 to 51.66, z 1.67 to 8 (3 side by side with a white post between; cranks open: 1)

**`plainFront` turned on**

- Out: Second floor, window at x 34.1 to 36.95 in the wall at y 32.25 to 32.83, z 3.6 to 8 (1 unit; cranks open: 1)
- Out: Second floor, window at x 51.95 to 54.8 in the wall at y 32.25 to 32.83, z 3.6 to 8 (1 unit; fixed)

**`rearEgress` turned on**

- Out: Basement, window at y 3.26 to 7.27 in the wall at x 55.08 to 55.66, z 3.5 to 8 (2 side by side with a white post between; cranks open: 1 and 2)
- In: Basement, window at x 36.7 to 40.8 in the wall at y 0.33 to 0.91, z 3.5 to 8 (2 side by side with a white post between; cranks open: 1 and 2)

**`slimEntry` turned on**

- Out: First floor, front door at x 13.84 to 19.34 in the wall at y 51.08 to 51.66, z 0 to 8.45 (doors 6'-8" high, arched window above; style drawn)
- In: First floor, front door at x 14.49 to 18.68 in the wall at y 51.08 to 51.66, z 0 to 8.45 (doors 6'-8" high, arched window above; style drawn)

**`deck` turned on**

- Out: Second floor, window at x 34.1 to 36.95 in the wall at y 32.25 to 32.83, z 3.6 to 8 (1 unit; cranks open: 1)
- In: Second floor, glass door, outside at x 33.55 to 36.55 in the wall at y 32.25 to 32.83, z 0 to 8

**`guestSplit` turned on**

- Out: First floor, inner wall x 28.58 to 29, y 29.25 to 34.25
- Out: First floor, pocket door at y 31.63 to 33.96 in the wall at x 28.58 to 29, z 0 to 8 (slides into the wall toward the rear end)
- Out: First floor, inner wall x 20 to 32, y 34.25 to 34.67
- Out: First floor, pocket door at x 24.08 to 26.75 in the wall at y 34.25 to 34.67, z 0 to 8 (slides into the wall toward the right end)
- Out: First floor, inner wall x 20 to 32, y 38.67 to 39.08
- Out: First floor, door at x 24.06 to 26.71 in the wall at y 38.67 to 39.08, z 0 to 8 (hinge at the left end; opens toward the front)
- In: First floor, inner wall x 28.58 to 29, y 29.25 to 34.42
- In: First floor, pocket door at y 31.8 to 34.13 in the wall at x 28.58 to 29, z 0 to 8 (slides into the wall toward the rear end)
- In: First floor, inner wall x 20 to 32, y 34.42 to 34.83
- In: First floor, pocket door at x 24.08 to 26.75 in the wall at y 34.42 to 34.83, z 0 to 8 (slides into the wall toward the right end)
- In: First floor, inner wall x 23.34 to 23.75, y 34.83 to 39.09
- In: First floor, double door at y 35.17 to 38.17 in the wall at x 23.34 to 23.75, z 0 to 8 (opens toward the right)
- In: First floor, inner wall x 20 to 23.75, y 38.66 to 39.09
- In: First floor, inner wall x 27.08 to 27.5, y 34.83 to 39.09
- In: First floor, inner wall x 27.08 to 32, y 38.66 to 39.09
- In: First floor, door at x 29 to 31.67 in the wall at y 38.66 to 39.09, z 0 to 8 (hinge at the right end; opens toward the front)

**`officeMoved` turned on**

- Out: First floor, double door at y 41.91 to 47.25 in the wall at x 13.17 to 13.58, z 0 to 8 (opens toward the left; glass)
- In: First floor, double door at y 38.42 to 43.76 in the wall at x 13.17 to 13.58, z 0 to 8 (opens toward the left, all the way back against the wall; glass)

**`studyWall` turned on**

- Out: First floor, open doorway at y 22.25 to 25.58 in the wall at x 19.58 to 20, z 0 to 8

**`studyDoors` turned on**

- Out: First floor, open doorway at x 23 to 26.84 in the wall at y 19.34 to 19.75, z 0 to 8
- In: First floor, two pocket doors that meet in the middle at x 23 to 26.84 in the wall at y 19.34 to 19.75, z 0 to 8 (glass)

**`longMud` turned on**

- Out: Basement, outer wall x 45.5 to 46.08, y 8.42 to 22.41
- Out: Basement, outer wall x 32 to 46.08, y 21.83 to 22.41
- Out: Basement, inner wall x 32.41 to 45.5, y 17.75 to 18.17
- Out: Basement, two sliding doors that pass each other at x 36.75 to 41.75 in the wall at y 17.75 to 18.17, z 0 to 8
- Out: First floor, window at y 10.9 to 16.9 in the wall at x 55.08 to 55.66, z 6 to 8 (1 unit; fixed)
- Out: First floor, inner wall x 38.75 to 39.17, y 0.91 to 21.84
- Out: First floor, open doorway at y 16.33 to 19 in the wall at x 38.75 to 39.17, z 0 to 8
- Out: First floor, inner wall x 45.67 to 55.08, y 8.67 to 9.25
- Out: First floor, small door for passing groceries through at x 46.59 to 49.59 in the wall at y 8.67 to 9.25, z 0 to 2.5 (hinge at the left end; opens toward the front)
- Out: First floor, inner wall x 39.17 to 45.67, y 8.67 to 9.08
- Out: First floor, inner wall x 45.67 to 46.25, y 9.25 to 18.17
- Out: First floor, inner wall x 43.66 to 46.25, y 17.75 to 18.17
- Out: First floor, inner wall x 43.66 to 44.25, y 18.17 to 22.42
- Out: First floor, door at y 18.5 to 21.5 in the wall at x 43.66 to 44.25, z 0 to 8 (hinge at the front end; opens toward the left)
- Out: First floor, inner wall x 29.33 to 44.25, y 21.84 to 22.42
- In: Basement, outer wall x 45.5 to 46.08, y 8.42 to 15
- In: Basement, outer wall x 45.5 to 46.08, y 15 to 22.41
- In: Basement, outer wall x 32 to 39.05, y 21.83 to 22.41
- In: Basement, outer wall x 39.05 to 46.08, y 21.83 to 22.41
- In: Basement, inner wall x 32.41 to 39.05, y 17.75 to 18.17
- In: Basement, two sliding doors that pass each other at x 33.7 to 38.7 in the wall at y 17.75 to 18.17, z 0 to 8
- In: Basement, inner wall x 39.05 to 45.5, y 17.75 to 18.17
- In: First floor, window at y 11.21 to 13.87 in the wall at x 55.08 to 55.66, z 1.67 to 8 (1 unit; cranks open: 1)
- In: First floor, inner wall x 38.75 to 39.17, y 0.91 to 14.58
- In: First floor, inner wall x 38.75 to 39.33, y 14.58 to 22.42
- In: First floor, inner wall x 39.17 to 55.08, y 8.67 to 9.08
- In: First floor, open doorway at x 39.75 to 42.42 in the wall at y 8.67 to 9.08, z 0 to 8
- In: First floor, inner wall x 39.17 to 55.08, y 14.58 to 15.16
- In: First floor, door at x 39.75 to 42.75 in the wall at y 14.58 to 15.16, z 0 to 8 (hinge at the left end; opens toward the rear)
- In: First floor, inner wall x 29.33 to 39.33, y 21.84 to 22.42

**`sideDoor` turned on**

- Out: First floor, side door, outside at y 18.5 to 21.5 in the wall at x 55.08 to 55.66, z -1.9 to 6.1
- In: First floor, side door, outside at y 19.25 to 22.25 in the wall at x 55.08 to 55.66, z -1.9 to 6.1

<!-- /data -->

## 10. Floors, stairs and trim

**Floors**

- Golden oak in 7.5" boards, running from front to back, on both floors. The powder room too.
- Tile is light gray 12" squares. The Flooring section of the panel changes it everywhere or in one room.
- Tile on the first floor (x1, y1, x2, y2): guest bath 20, 29.25, 32, 34.25; the whole mud room.
- Tile on the second floor: master bath with its linen closet 17.34, 0.91, 27.67, 17.5; Bath 2 50.08, 11.07, 55.08, 20.57; Bath 4
  0.92, 31.66, 10.42, 36.67; Bath 3 22.5, 32.66, 32, 37.67; laundry 37.5, 25.25, 49.67, 32.25; mechanical room 50.08, 28.25,
  55.08, 32.25.
- Basement: luxury vinyl planks 9" wide and 5 ft long with beveled edges and no knots, always in the hardwood's color but not its board width, tile in the bath, and in the storage room the same epoxy floor as the garage: tan, with vinyl flakes in tans, browns, black and cream, 1/4" to 5/8" long, that nearly cover it, under a slightly glossy clear coat (`FLAKES` in `materials.js`).
- The first floor is about 0.95 ft thick and the second 1.15 ft.

**Main stairs**, on the left wall between the family room and the library:

- 17 risers of 7 1/4" and treads of 10", in two flights with a landing at the ninth riser (z 5.4375).
- The lower flight is at y 21.91 to 26.41. It starts at x 11.58 and goes up to the left, to x 4.91.
- The landing is x 0.9 to 4.91, along the left wall, across both flights. The stair window is high above it.
- The upper flight is at y 26.74 to 31.24 and goes up to the right, to about x 10.74.
- Solid hardwood treads that stand out 1" past the open sides, on white risers, in the flights down as well as up. White boards cover the ends of the steps on the
  five open sides: cut to the treads above, and sloped below, 9" under the line of the steps on the living room side and on the two flights down,
  and 5 1/2" on the other two. The one on the living room side goes on along the edge of the landing, 9" tall and level, and the baseboard runs into its low end.
  The first flight down ends on top of the wall between the basement flights, and its board is on that wall's far side.
- Railing: black posts standing on the treads, seven thin horizontal bars and a wood handrail 3 ft up, on both
  sides of the lower flight, down the open side of the first flight to the basement, and around the opening upstairs.
  The one going down slopes with the steps and has three posts, the top one on the first floor.
  At the bottom the handrails end about 3" past the middle of their last post.
- The second flight down, x 4.91 to 10.74, is open to the rec room like the lower flight above it: the wall there, y 21.5 to 21.91, is cut to the steps and the landing, whose treads reach over it,
  with the same board, and a railing at y 21.6 that goes on level along the landing to the outside wall. No flight has a handrail on a wall.
- An LED strip under the front edge of every tread, landing and floor edge, right in front of the riser and as wide as the step: 17 going up and 17 going down.
- The basement stairs are right below, with the same number of steps. The space under them is a closet.
  The wall between their two flights is cut to the steps of the first one; above, it is open up to the underside of the flight going up.

**Garage steps:** down from the mud room in a recess at x 44.25 to 46.25, y 18.17 to 21.84, with 12" treads at z -0.58 and
-1.17 and three equal risers to the garage floor. The door is at their top, in the mud room's wall, y 18.5 to 21.5.

**Trim:** white 8" baseboards with a flat square top, everywhere but in the garage, tiled showers and at the tubs, with a small square
strip (1/2" by 2/3") at the floor. Along the stairs' walls the boards slope with the steps, in line with the level ones at both ends. They reach an inch below the steps' inner corners, so no wall shows between. On the open side
upstairs they stop at the rail, and the wall above the stairs is plain from floor to floor. White casing around doors and windows.

## 11. Roof, dormers and gutters

**Main roof:** three blocks on the second floor's ceiling line (z 19.27), all with ridges from side to side and a gable at
each end. The sizes are those of the roof's edges:

| Block | x | y | Notes |
| --- | --- | --- | --- |
| Main | -0.5 to 33.42 | -1 to 53.17 | over the front and rear rooms, walls y 0 to 52 |
| Middle | 32.9 to 38.47 | -1 to 33.83 | over the master closet and loft |
| Garage wing | 37.6 to 56.5 | 9.5 to 33.83 | over Bedroom 2 and the laundry, its own lower ridge |

- The eaves reach 1 ft past the walls and the gable ends 6". The roof's edge is at z 19.78.
- The rear slopes of the first two are one plane, and so are the front slopes of the last two.
- They always rise 7:12 (30°) to a ridge at z 35.58, 37'-7" above the grass.
- A lower limit makes the slope ease to a 3:12 top where it would go past the greatest height. The owner
  chose that top over others.

**Front gables**, each over walls that stand out from the brick below:

| Gable | x | Front face |
| --- | --- | --- |
| Left, Bedroom 4 | 2 to 11.91 | y 52.51 |
| Middle, Bedroom 3 | 21.25 to 31.17 | y 52.51 |
| Garage, laundry | 38.65 to 50.27 | y 33.595 |

They rise 16:12 (53°), or at the angle chosen in the panel, which changes these three and not the main roof. The garage one can have
an angle of its own. Past 45° the garage one
rises above the ridge behind it. It ends there in an upright gable facing the rear, in the same stone and edge boards, with a small square window
that grows with the gable, up to 12". Eaves reach out 1 ft. `rightRoof` has five other ways:

- **Ridge 2 ft past the top:** the gable's ridge runs on 2 ft past the ridge behind it, and its upright back, with the same window, stands on the rear slope.
- **Sloped back:** in place of the upright wall, the rear slope goes on up to the gable's ridge at the same 7:12.
- **Ridge through to the rear:** the gable's ridge runs on to the rear wall and ends in a second gable of the same width and slope, in brick, over bedroom 2 and its bath.
- **Steeper roof behind it:** the garage side's roof rises as high as the gable, 9:12 for a 53° gable, so the two ridges meet. Its left end is a low step up from the roof over the loft.
- **Level with the roof behind it:** the gable is gentler, about 46°, so the two ridges meet.

None of them changes a wall or a room.
Each has two windows side by side, centered. By default the walls are smooth cut stone, with a narrow window near the
top, as drawn: 11" by 30" with its frame, one bar down the middle and one across near the top. The one over the garage sits higher. Section 20 lists the other walls and decorations.

**Low roofs**

- Front porch: 3:12, x 0 to 33.42, from the wall at y 52 down to its edge at y 57, with square ends and a low arch in the beam
  between the middle columns (starts at z 9.27, top 10.62).
- Rear, over the prep kitchen: x 37.97 to 56.47, from the second floor's rear wall down to its edge at y -1, rising 0.178 per
  foot, with a hip at its right end.
- Garage: x 32.9 to 56.51, from the second floor's front wall at y 33.17 down to y 48, rising 3.72 ft, with square ends. With
  `deck` it starts at y 41.
- Dining bump-out and patio share one roof: x -1.03 to 31.98, out to y -6 (-7 with `dining`), rising 0.178 per foot, with a
  hip at both ends. A plain square 5" post on a stone pad at (1, -4.44) holds its left corner. The porch ceiling is at about z 9.
- The fireplace makes a brick bump-out on the left wall, y 8.42 to 14.42, 2" deep, up to z 8.2 with a stone cap to 8.36.

**Gutters** in the roof trim color: 6" on the main roof and 5" on the low ones, none on the front porch. On the front they stop at the
gables. There are no downspouts, as the owner asked, so where the water goes is still to be designed.

## 12. Front porch, back porch, deck and garage

**Front porch:** a slab at z -0.5, x 0 to 33 and y 52 to 57.12, on a stone base, 6" below the front door's sill as drawn.
`flushPorch` raises it to z -0.04.

- The slab, 3" thick at its edge, is exposed aggregate concrete: small pebbles in lighter and darker tones of the
  `walk` color. Joints about 3/8" wide are cut across it every 5.5 ft, one in the middle of the front door (x 16.585). The
  steps are the same aggregate. The walks are pavers and the base is stone, in the same color.
- Steps standing out from the porch, x 11.93 to 21.24, which is as far as the outer edges of the middle columns: two treads out to y 58.96 and three equal risers.
- Four stone columns at x 1, 12.58, 20.58 and 31.92, y 55.9. The middle two frame the door. Their rounded stones are of mixed sizes, on a plain foot and
  under a slim cap, and the porch's base has the same stone.
- Under the front door is brick with a thin stone sill, 2" high, no board.
- Two pairs of chairs with a small table between each pair, against the front wall: black metal frames with wood slats in the seat, back and arms, or another style (`porchChairs`). An electric heater like the back porch's is in
  the ceiling over each pair, at (5, 54.4) and (27.95, 54.4). Both pairs are clear of where the front windows swing. Custom home has only the left pair.
- Lanterns on the two middle columns and beside the garage doors, none between the garage doors. A smaller one at the back, in the middle of the brick between the patio door and the dining room.
- Black mailbox on the brick at x 20.4, 15" wide, its bottom 44" above the porch. The house number is above the front door as drawn, and between the garage doors in "Custom home".
- Shrubs at y 58.4 and x 2.4, 5, 7.6, 10.2, 23, 25.5, 28 and 30.5.

**Back porch:** a flat patio in the corner behind the family room, level with the pavers (z -1.93), y -13.67 to 0, covered out to y -6. It ends at the dining bump-out on the right (x 15.16, or 16.01 behind that room) and
reaches left to the pavers by the fence. No railing. Two steps lead straight down to it from the one glass door: x 10.17 to 15.16, 1.17 ft treads, three equal risers. An electric
heater 61" long is in the porch ceiling at (6.5, -3.5). The floor and its steps are the same aggregate as the front porch, with joints at
thirds of its width and at y -5; the walks that meet it are pavers. The small table and its chairs stand under the wide window, the shoe bench against the dining room's wall at y -4, and the grill at the rear edge. Sizes are in section 18.
During a walk the grill's lid turns back 85° about its rear edge, over four burners, 8 to 11 in flames and a grate of thin bars, with gray smoke that rises about 7 ft and fades within 5 seconds. Its two doors open 105° to a white propane tank, 12 in across and 18 in tall.

**Deck option:** over the garage, x 32.92 to 55.66 and y 33.17 to 41, concrete at z 10.17 with a curb to 10.77 and a 3 ft
rail, empty. A glass door from the upstairs hall leads to it, at x 33.55 to 36.55 instead of the window there.

**Garage:** concrete floor at z -1.9 with the flaked epoxy of section 10 on it, and plain concrete steps to the house, with a storage area behind it (x 46.25 to 55.08, from y 9.25). The doors are at x 34.91 to 43.92 and 45 to 54,
in the front wall at y 46.66 to 47. No windows, as drawn.

- A white BMW i4 M50 on the left (188" x 73" x 57") and a white GMC Sierra EV Denali on the right (233" x 84" x 78"), nose
  in, about 1 ft inside the doors.
- Only four storage boxes, clear with white lids: two on the bike shelves and two over the tools.
- Workbench in the middle of the wall in front of the BMW, x 36.42 to 42.42, with the shop vac in the corner to its left and nothing else along that wall. The mower and the snow blower stand one behind the other in the rear left corner of the back storage, facing the rear, in front of the small grocery door. The door opens over the mower's deck. Rakes and a snow shovel hang on the left wall of the back storage. On its right wall: the side door and the leaf blower.
  Five bikes stand to the right of them, 1 ft apart, with three 16" shelves over them at 5.1, 6.7 and 8.3 ft: the lower two 5 ft long, x 50 to 55, and the top one 8 ft, passing over the grocery door.
- Left wall beside the BMW: five 4 by 4 ft pegboards from 2.2 to 6.2 ft, two 16" shelves at 6.65 and 8.15 ft. From the garage door: car washing bottles, towels, buckets and brush; rackets, bat, mitts, tennis balls and baseballs; then one of each tool. The floor there stays clear.
- Bike helmets: five, on hooks on a 5 ft rail 4'-9" above the garage floor, under the lowest shelf over the bikes.
- EV charger inside, on the pillar between the garage doors.

## 13. Site

<!-- data:site -->

| What | Value |
| --- | --- |
| Lot | x -9.88 to 65.13, y -35.03 to 94.97 |
| Sidewalk | y 95.97 to 100.97 |
| Near curb | y 112.97 to 113.47 |
| Far curb | y 146.47 to 146.97 |
| Road surface | z -2.5 |
| Driveway | x 33.4 to 55.6, from y 47 to the road |
| Fence | x -9.84 and 65.09, y -35, 6'-0" high |
| Paver strip inside the fence | 2'-0" wide |
| Left walk | 4'-9 1/2" wide |
| Gate | x 56.36 to 61.66, y 31.6, single |
| Gate | x -4.55 to -0.55, y 38.5, single |
| Air conditioners | x 32.26 to 35.01 and 37.01 to 39.76, 2'-9" square |
| Window well | right wall, y 2.56 to 7.97, 3'-5" out, ladder |
| Garden | 15'-3" x 6'-6", with a path 3'-0" wide in front |
| Firewood rack | 8'-2" x 1'-6", 4'-3" high |
| Porch columns, middles | x 1, 12.58, 20.58, 31.92 |
| Hose bib, right | 56, 39.39, -0.4 |
| Hose bib, left | 0, 43, -0.4 |
| Hose bib, garden | 31.01, -4.45, -0.4 |

<!-- /data -->

- The lot is 75 by 130 ft. The brick is 9'-9" from the left fence and 9' from the right one, and about 35 ft from the rear one.
  The lot line is a strip of darker grass.
- **Front:** walk from the porch steps, as wide as they are, then right to the driveway along y 60 to 64. The left walk
  comes around the porch from it, along the left wall and through the gate.
- **Right side:** pavers from the house to the fence behind the gate, and a walk as wide as the gate opening in front of it, to the driveway.
- **Rear:** the right pavers turn the corner and pass the garden to the patio, 3 ft wide, with their outer edge at y -9.5.
  Pavers 2 ft wide run along the inside of the whole fence.
- All paver corners are square.
- **Fence:** 6 ft cedar with a flat cap, posts at the outside. The left end is at y 38.5, the right at y 31.6.
- **Air conditioners:** 3 ft high, 15" from the brick, x 32.26 to 35.01 and 37.01 to 39.76, beside the dining bump-out under the kitchen window.
- **Generator** (`generator`, off): 4'-0" x 2'-1" and 2'-5" high on a 4" pad, on the lawn with its back 3'-6" from the right lot line, middle at y -14.6. The 3 ft to keep clear in front and at both ends is outlined on the grass. Its transfer switch is on the storage room's left wall at y 48.75.
- **Garden:** one bed along the rear wall, 15'-3" by 6'-6", from 1 ft past the air conditioners to x 56, in line with the corner of the house, with a low limestone
  curb and dark soil. Cucumbers, green beans and snap peas climb cedar trellises at y -1.1 (4.85 ft high); zucchini,
  peppers, basil, carrots and lettuce grow in front.
- **Window wells:** Bedroom 5's at the right wall, y 2.56 to 7.97 (behind the house with `rearEgress`), 3'-5" out, with a ladder and a flat grate, sill 3.5 ft above the basement floor. The three
  high short windows on the left have none: they are in the stone base above the pavers, 10 1/2" tall.
- **Meters** on the left wall: electric at y 49.4, 3'-6" up; gas at y 45.
- **Fiber box** for AT&T on the same wall at y 41.2, 8" x 10" and 2 ft up, in front of the gate, with a conduit from underground. What to wire for it is in `docs/page-notes/electrical.md`.
- **Hose bibs** 19" above the grass, without hoses: right wall at y 39.39, midway between the gate and the front corner, left wall at y 43 under the library's window, and the dining bump-out's right side.
- **Cans:** garbage, recycling and yard waste, in this order from the garage's side door toward the rear.
- **Firewood rack** at the right fence, behind the gate.
- **Ball locker** at the rear right corner of the house, between the corner and the window well: cedar, with a roof and a front of elastic cords.
- One shrub at the left front (-6.4, 45). No trees.
- **Floodlights,** each with two heads: rear corner beside the dining window (z 8), left wall by the stairs (y 27.65, z 6.4), over
  the garage's side door (z 8), and at the rear between the kitchen and prep kitchen windows (z 6.6).

Security cameras, black with a 105° lens:

<!-- data:cameras -->

| Camera | x, y, z | Turned from the right toward the street | Tilted down |
| --- | --- | --- | --- |
| porch | 0.35, 56.6, 8.96 | 30° | 33° |
| garage | 55.85, 47.6, 8.96 | 145° | 32° |
| rear left | 0.2, -0.4, 8.96 | -39° | 44° |
| rear right | 54.4, 0, 8.4 | -120° | 33° |
| left to street | 0, 31, 6.4 | 138° | 35° |
| left to yard | 0, 24.3, 6.4 | -140° | 30° |
| right to street | 56, 1.8, 7.8 | 40° | 29° |

<!-- /data -->

How much of the lot is covered, with the city's limits as read from its ordinance (the city decides):

<!-- data:coverage -->

| Share of the lot | Now, % | Limit, % |
| --- | --- | --- |
| Buildings | 29.46 | 30 |
| Roofs and paving (impervious) | 62.31 | 60 |
| Paving in the front yard | 41.81 | 35 |

<!-- /data -->

## 14. Kitchen, prep kitchen, pantry and mud room

**Cabinets** are natural oak Shaker with fluted bronze pulls. Toe space 0.35 ft, box to 2.87, counter top at 3.02 (36").
Uppers start 20" above the counter: 36" ones with 15" ones above, to the ceiling, 1 ft deep. Counters are quartz, and the same slab
covers the walls of the kitchen from counter to ceiling.

**Kitchen** (x 26.17 to 38.75, y 0.91 to 19.34)

- **Sink wall**, rear: counter x 30.13 to 38.75, front at y 2.93. A 3 ft apron sink is centered under the window at x 34.875. Dish drawers (24") are to
  its right, an 18" pull-out with two bins, for trash and recycling, to its left, and then 21" of drawers. The 4 1/2" left in the corner past the dish drawers is a filler. Bronze pull-down faucet, soap pump 0.55 ft to its left. A brass wall lamp on each side of the
  window at 6.15 ft, which `sinkLamps` removes.
- **Cooktop wall**, right: y 6.42 to 15.92, 2 ft deep: 24" of drawers, a 15" pull-out for frying pans, 36" of drawers under the cooktop, a 15" pull-out for trays and cutting boards, and 24" of drawers. 36" x 21" Wolf induction cooktop with five zones centered at y 11.17, plaster hood
  4 ft wide and 1.75 ft deep, its bottom at 5.75 ft. Uppers on both sides of the hood. Doorways on both sides of
  this run: y 3.34 to 6 to the prep kitchen and y 16.34 to 19 to the mud room.
- **Tall cabinets**, on the wall across from the sink: x 29.75 to 38.75, front at y 19.5, 9 ft wide. Freezer, refrigerator, then ovens by the mud room (freezer and
  refrigerator 36" each, behind oak panels to 7 ft). Steam oven with its top at 42.3", speed oven above
  with its top at 62.2", a drawer below.
- **Island:** x 27.59 to 31.59, y 7.19 to 15.19 (4 by 8 ft). Quartz top that runs down both ends. Three 30" banks of drawers, 24" deep, face the cooktop, with a 1/2" filler at each end; a
  1.2 ft overhang with four leather stools faces the family room, at y 8.34, 10.24, 12.14 and 14.04. About 5 ft aisles. Over its middle hang three brass domes, 13" across and 1.7 ft apart, on one 3.8 ft ceiling plate, their rims 6'-6" from the floor (3'-6" over the top), with the bulbs set deep inside.
- **What goes where**, for cooking and eating with 8 (`cookware.js`; drawers from the top down). A click on a cabinet opens it and shows this:

  | Cabinet | Holds |
  | --- | --- |
  | Drawers at the dining end of the sink wall | Flatware; foil, wraps and bags; dish towels |
  | 18" pull-out left of the sink | Trash in front, recycling behind it, about 35 quarts each |
  | Behind the sink, right of the faucet | Caddy with the sponge, dish brush and bottle brush |
  | Dish rack in the corner right of the sink, about 1" from both walls: Jouzevic, white wire with wooden handles, 16.9" x 12" x 5.5", with its own drain tray | Dishes washed by hand |
  | Handle of the upper dish drawer | The dish towel in use |
  | Under the sink | Cleaning supplies; on a rack inside the left door, spare sponges, dishwasher tabs and gloves |
  | 24" drawers, sink end of the cooktop wall | Knives and prep tools; mixing bowls and colander; food containers |
  | 15" pull-out left of the cooktop | Seven frying pans, 8 to 12", on edge in slots with their handles up |
  | 36" drawers under the cooktop | Turners and tongs (shallow); wok, deep pan and griddle; pots, saucepans and lids |
  | 15" pull-out right of the cooktop | Cutting boards, sheet pans, racks and muffin tins on edge, in nine slots |
  | 24" drawers, oven end of the cooktop wall | Mitts and trivets; baking dishes; Dutch ovens |
  | Island, sink end | Napkins and placemats; 24 large and 24 small plates; 40 bowls |
  | Island, middle | Measuring and baking tools; mixer and scale; flour and sugar canisters |
  | Island, oven end | Serving tools; serving bowls; platters and slow cooker |
  | Wall cabinet at the sink end | Mugs and glasses |
  | Wall cabinet at the oven end | Three 10" turntables on the low shelf: two with 18 spices each on two levels, one with oils and vinegars. Wine glasses over them |
  | Drawer under the ovens | Roasting pan |
  | Over the ovens | Cake pans |
  | Over the freezer | Biggest stockpot and canner |
  | Highest cabinets | What is rarely used |

- **Dining bump-out:** table 6 ft by 3'-4", two chairs on each long side and one at each end, windows on three sides.

**Prep kitchen** (one long room with the pantry shelves across from its counter)

- Counter along the rear wall, x 39.19 to 55.06, 2.05 ft deep: 25" of drawers, the top one with an outlet inside for charging 3 iPads, 5 iPhones, 5 watches and small things, doors, sink base x 45.9 to 49.1 under the
  window, dishwasher to 51.1, a 24" three-drawer cabinet to 53.1, doors.
- Uppers left of x 43.85 and right of 51.15, to the ceiling.
- Sink with the same faucet as the kitchen, soap pump at its left and a hot and cold drinking water tap at its right.
- On the counter, close to the wall: left corner blender, air fryer, rice cooker; right corner stand mixer, then toaster.

**Pantry:** white shelves 1.6 ft deep along the whole wall across from the counter, x 39.19 to 55.06, y 7.06 to 8.67, in six bays. The wall behind them is one straight line, y 8.67, shared with the garage and the mud room.
From the outside wall: two bays of 31", one of 39" at the grocery door, two of 22", and one for cleaning at the kitchen's end.

- Shelves at 0.2, 2.2, 3.05, 4.2, 5.35, 6.5 and 7.5 ft; the highest stays empty.
- Under the 2.2 ft shelf is 23" of height, for a 25 lb bag of rice standing up (13" x 19") and for two square 22 quart containers of flour and rice (11 1/4" x 12 1/4" x 15 3/4") with room to open their lids. In the bay after the grocery door the lowest shelf is at 0.95 ft instead, with bottles on it, and the floor under it is open for an IKEA BOLMEN plastic step stool (17 3/8" x 13 3/4" x 9 7/8"), which stands 1" out past the shelves.
- The bay at the grocery door is open to the floor, 3.05 ft high, so groceries can be put down there. The bay at the outside wall is open below 3.05 ft for the robot vacuum's dock (15" x 18.7" x 19.2").
- The last bay, 3.3 ft wide, is open below 5.22 ft for an upright vacuum, a wet mop and a corn broom on a clip, side by side with about 1 1/4" between them and room to lift them out.

**Mud room** (78" wide, 12'-9" long: x 39.17 to 45.66, y 9.08 to 21.84)

- **Cubbies** in sage along the right wall: front x 43.61, back 45.64, y 10.54 to 17.67. Bench 1.6 ft high with one shoe row under it,
  shelves at 6.3 and 7.62 ft to the ceiling.
- The walls between the cubbies, and the end wall at the closet shelves, are 17" deep above the bench and full depth below it. The end at the garage door is full depth.
- Five cubbies of the same width, 16" inside. Each has a high and a low hook on both
  side walls (5.85 and 3.32 ft), none on the back. A jacket hangs on every high one. There are four backpacks, one each for the three children and their father, on the left wall's low hook of a cubby each. The third cubby has a very long coat (4 ft) instead, and no low hooks.
- No closet with a door. Built-ins wrap around the rear like in the walk-in closets (section 16), 16" deep and in the cubbies' sage. They start in the rear left corner, against the kitchen's wall, with five chrome wire pull-out baskets (socks, gloves, gloves, hats, hats from the bottom up) and four empty shelves over them, 18" wide inside and 17" deep, 1" deeper than the rest. The baskets are 18" wide, 16" deep and 11" high, and each needs 11 1/2" of height. The rim of the top one is about 5 ft up; the shelves over them are at 5.15, 6.08, 7 and 8 ft.
- From there one bronze rod for jackets, at 6.76 ft, runs along the rear wall to the right wall, 4'-9" long. There is no low rod, so long jackets fit, and shoes stand on the floor. The shelves over the rod turn the corner and run along the right wall to the side of the cubbies, which leaves about 7 1/2" between the closet shelves and the cubbies. So the last 17" of the rod are behind the cubbies, and jackets there slide out to the left. The top shelves are empty. No rugs here or in the prep kitchen.
- Garage steps: section 10.

**Long mud room** (`longMud`, off; its walls and doors are in section 9's list of options): 15'-11" x 5'-6", x 39.17 to 55.08, y 9.08 to 14.58, behind the whole pantry, with a window in the right wall. It joins the garage, through a door, and the prep kitchen, through an open doorway 2'-8" wide. The kitchen's opening to the mud room is closed.

- Along the pantry's wall, from the doorway to the outer wall: the same five cubbies, x 43.1 to 50.2, the stack of five wire baskets, and one high rod for jackets, 3 ft long. The way past the bench is about 3'-5" wide. The wall across, with the garage door, is empty. The window is in line with the way, clear of the 17" deep shelves.
- Two steps down to the garage in front of the door, x 39.33 to 42.95, y 15.16 to 17.16. The mud room's old front part belongs to the garage: yard tools and shop vacuum at the kitchen's wall, then the bicycles under their shelves, the snow blower and the mower along the mud room's wall. The workbench is centered at x 35.96.
- The pantry has no grocery door, four bays of the same width and the one for cleaning, x 42.84 to 55.06, about 3'-7" shorter.
- The garage's floor is then over part of Bedroom 5 and its closet. The ceiling there is 7'-4" high, from x 39.05 and y 14.9, instead of 9 ft. The closet's doors move left, x 33.7 to 38.7, where the ceiling stays high, and its right part has lower shelves. That floor has to be a structural slab, and the fire separation needs the architect.
- Lights: mud room cans (42.3, 12.85), (47.1, 12.85), (51.9, 12.85); garage lights (36.9, 24.7) and (47, 19) instead of the two across.

**Fixed cabinets, vanities and the closet system** are also in the tables of section 18.

## 15. Family room and hall

These pieces are not in the tables of section 18.

**Family room** (x 0.92 to 16.08, y 0.91 to 21.84)

- **Fireplace** on the left wall, centered at y 11.42, with a 3 ft window on each side, y 3.47 to 6.47 and 16.38 to 19.38. The surround is 7.5 ft wide, stands out to x 2 and goes up to the
  ceiling. Gas opening 4 ft wide, z 0.95 to 2.35. Mantel at 4.05 to 4.5 ft and a 65" TV above it, its bottom at 4.72 ft
  (3.72 in the styles with a thinner shelf at 3.35 to 3.63 ft: `slab`, `marble`, `grayMarble`, `black`, `greenMarble`, `veined`, `granite`, `onyx`, `limestone`, `travertine`, `plaster`, `hood`, `concrete`, `herringbone`, `walnut` and `slats`). Both stand out 0.62 ft. A wall lamp on the far side of each window, 9.42 ft from the middle and 5.5 ft up: behind the tree, and over the end of the piano. Every fireplace style has them; between a window and the fireplace there is no room for one.
- **Sectional,** 11'-3" by 7'-8", 3.66 ft deep, mushroom: its back at x 16.08, from y 5.79 to 17.05, facing the fire. The short side runs along
  y 5.79 to 9.45 toward the fireplace, to x 8.42.
- **Two armchairs**, walnut with flat arms, across from the short side, both cream: one at (4.75, 15.97), turned toward the rear and a bit to the right, and one at (8.55, 15.97), toward the
  rear and a bit to the left.
- **Lamp table** at the couch's open end, (14.93, 17.9), 1.44 ft across.
- The page opens without the armchairs and the lamp table, because the owner took them out (section 22).
- **Other seating** (`seating`, `rear` above): the same fabrics and depth, with the back of every couch at x 15.08, where the owner moved the first one. `front` is the mirrored L, y 5.64 to 16.9. `small` is an L 9'-4" by 6'-10" and an armchair at (7.6, 16.12).
  `chaiseRear` and `chaiseFront` are a 9'-6" sofa with a chaise 2'-11" wide and 5'-8" deep at one end. `ushape` is 12'-5" long, with both short sides to x 7.42 and 5 ft between them. `long` is a 10'-1" sofa.
  `chairs` is an 8'-2" sofa with an armchair on each side, at (7.9, 11.42 ± 5). `love` is that sofa and a 5'-11" love seat with its back at y 4.42. `facing` is two 8'-2" sofas across from each other, 4'-10" apart, with their backs at y 5.72 and 17.12.
  `curved` is a sofa bent on an 8 ft radius, and `round` four armchairs in an arc around the fire. None has a lamp table. Each keeps the patio door, piano, tree and the way behind it clear.
- No rug here or in any other room, and no coffee table.
- **Christmas tree** with an angel, 7'-6", in the rear left corner at (2.78, 2.78).
- **Upright piano** against the stairs, x 1.5 to 6.5 and y 19.68 to 21.85, facing the room, bench at (4, 18.86). While someone sits there, musical notes in four colors float up out of the lid and fade away within 4 seconds.
- **TVs**, on every floor, are dark until someone sits or lies in front of one. Then it shows a still cartoon: an orange cat waving from a sunny hill, with a blue bird on its head.

Fireplace styles: see section 20. What touches the fire is always stone, brick, tile, concrete or plaster, and a shelf always stands out between the fire and the TV.

- `ledge`, `brown` and `ash`: rows of stacked stone that wrap the sides, 2 to 5" tall. `quartzStone` and `charcoal`: thinner strips, 1 to 3". `rustic`: rust and gray stones, 2 to 6".
- `field`, `tanField` and `paleField`: uneven field stones of every shape, about 10" across, with one long stone over the fire. `river`: smooth round stones, 7". `flag`: flat stones with straight edges, 15".
- `limestone`: rough blocks 6 to 9" tall with soft edges, in rows. `ashlar` and `sandstone`: rectangles of many sizes that lock together. `bluestone`: smooth planks 4 to 6" tall and up to 3 ft long.
- `grayMarble`: veins that mirror each other left and right of the middle. `greenMarble`: brass lines like `black`. `veined`, `granite` and `onyx`: one slab 7.5 ft wide.
- `slab`: a 6.4 ft wide slab between oak slats. `marble`: the same size in white marble, between two walnut panels on each side; the marble shelf runs across them, and the opening has brass trim. `black`: black marble with gold and cream veins, and a thin brass line under the shelf and along both edges.
- `plaster`: a long hearth of 9.44 ft. `hood`: straight up to a thick rounded shelf, then curving in from 7 ft to 5.3 ft wide.
- `concrete`: cast panels with open joints and the round marks of their forms, and a shelf of black steel 0.6" thick.
- `sageTile`: glazed 3 by 10 inch tiles standing upright in straight columns, in four tones. `herringbone`: 3 by 12 inch marble tiles pointing up, with bronze edges.
- `white` and `green`: a column on each side, set-in panels, a molded mantel with small blocks under it and a crown at the ceiling, around marble 5.6 ft wide. `shiplap`: level white boards, with slate 5.5 ft wide around the fire.
- `walnut` and `slats`: 9.1 ft wide, black soapstone below the shelf, and upright walnut panels or oak slats above it.

**Hall:** 6 ft wide from the front door straight through to the family room.

- A plain ceiling. The owner had its two wood beams removed.
- Plain painted walls. The owner had the three white frames across from the library removed.
- A round light in two tiers, brass and ribbed glass, 24" across, at y 46.55. When the office doors open outward it is at y 44.58, in the middle between them, because it hangs lower than their tops and the front one would hit it. With `officeMoved` it stays at y 46.55.
- White glass library doors on the left, in the style of `officeDoor`. No furniture.

**Lights on the first floor:** all light is warm, 2700 K. The hall has canned lights and the front hall's round one, and no wall lamps: the owner had them removed. Besides the lamps
beside mirrors, windows and beds, and on both sides of the family room's fireplace windows, the only small brass wall lamp is over the stair landing, under its window. The canned lights are 4" across, recessed, with the lamp set back in a dark ring so it doesn't glare.
Middles (x, y): family room, six: x 5.5 and 12.5 at y 6.5, 11.75 and 17; the open floor between it and the dining area, four: x 18.96 and 24.71 at y 5.5 and 14.75, evenly between the couch and the island and between the dining area and the kids' study; kitchen (33, 6.67), (35.2, 6.67), (33, 11.17), (35.2, 11.17), (33, 15.67), (35.2, 15.67), centered between the island and the cooktop wall's counter, and on the cooktop, and one over each sink (34.875, 2.1), (47.5, 2.1); pantry (43.2, 5), (51, 5); mud room (41.6, 11.6),
(41.6, 18.6); guest shower (21.5, 32.1); guest closet (26, 36.9), or with `guestSplit` only the walk-in closet (30.4, 37.4), and none in the laundry or the hall to the bath; coat closet (10.46, 33.1); powder room (4, 34.4); guest toilet room (30.5, 31.8);
hall (16.6, 34), (16.6, 41.2), (16.6, 26.3), in one line. None in the dining room.

**Step lights:** the LED strips on the stairs, 2700 K, give 15 lumens per foot. They light the riser and the tread below, not the room, and are always there. The garage steps, porch and patio steps have none.

**One ceiling light per room:** every bedroom, the library and the kids study have one light in the middle of the ceiling, without wall lamps or canned lights; lamps on nightstands stay, but the kids' desks have none, and closets have their own can. It is the front hall's round one again, with 3000 lumens:
library (7.1, 44.65), guest room (26, 44.95), kids study (26, 24.35), Bedroom 2 (43.55, 17.97), Bedroom 3 (25.75, 44.6), and Bedroom 4 (7, 44.1). The largest two, the master bedroom at (8.9, 11.2) and Bedroom 5 at (38.95, 9.4), have it 32" across with 5000 lumens. Upstairs the stem is 4" shorter.
Bottom 7'-6" from the floor. These are a first try, to be settled room by room.

**Lights on the second floor**, in the same way and also a first try. There are no wall lamps outside the baths, except the one over the stair landing, and none in the hall by the bedroom doors. Over that landing, in line with the middle of the window at (3.9, 26.52), five white glass globes, 7" across, hang on thin brass rods from a round brass plate on the second floor's ceiling, 18" across. They are at different heights, the lowest 7'-7" above the landing and clear of the steps on both sides, and give 2,400 lumens together, for both floors. The loft has only canned lights, seven: x 21.3, 27.9 and 34.5 at y 21.4 and 28.6, evenly on both sides of the TV and sofa, and (14.7, 25) beside the stairs. The laundry has one round ceiling light like the bedrooms', at (43.6, 29.35), midway between the wall cabinets and the window wall, and lights under the cabinets over both counters. Canned lights: four in the
master closet, at x 30.95 and 34.2 and y 4.9 and 10.3, 1 1/2 ft in front of the shelves on both sides, and one in every shower, over the master tub, and in the master toilet room, mechanical room and the closets of Bedrooms 2, 3 and 4. Their middles are in `cans2` in `lighting.js`. Both linen closets and the storage closet off the loft have no light.

**Lights in the basement**, a first try as well. The rec room has only canned lights on its ceiling, 18: x 4.5, 12, 19.5 and 27 at y 4.2, 11.6 and 19; (19.5, 26.6), (27, 26.6); (12, 35.86), (19.5, 35.86), (27, 35.86), midway between the walls in front of and behind them; and one over the card table. Its table lamps stay, and
it has no wall lamps, also none beside the haircut mirror. Bedroom 5 has one ceiling light, and two canned lights over its sitting area, (48.3, 4.7) and (52.3, 4.7). Other canned lights: over Bath 5's tub (4.6, 38.72) and Bedroom 5's closet (35.8, 19.5), (42.1, 19.5). Wall lamps: one on the front side of the closet under the stairs, at x 10.4,
where the ceiling slopes, and one on the left wall over the lower stair landing, at y 26.52, 5'-9" above it. The storage room has three bare bulbs of 1500 lumens on porcelain holders under the joists, in one row along the middle of the open floor between the rear wall and the shelves: x 5.6, 16.27 and 26.93 at y 44.9. The main duct runs in front of them, y 47.2 to 48.6.

**Lights in the garage:** four flat lights on the ceiling, 4 ft long, 5" wide and 2" high, with about 2500 lumens each, 2700 K. Middles (x, y): (44.46, 30) and (44.46, 41.5) between the cars, both front to back;
(40.6, 24.7) over the workbench's front edge and (50.7, 15.5) between the bicycles and the steps, both across. They clear the raised garage doors by about 3". No wall lamps or canned lights.

**Lights outside**, 2700 K as well: each floodlight head gives 1300 lumens in a wide beam, 2600 for the pair. The four large lanterns in front give 800 each; the one by the patio door is the same style, smaller. The tall style has two lamps of 400, one down and one up, and the small lantern gives 450.

**Christmas lights** (`christmas`, off, just for fun): red, green, blue, amber and purple bulbs, 3" high and 1 ft apart, on a dark green cord. They follow the front porch roof with its arch, the garage roof, and the low roofs behind the dining
room, back porch and kitchen. The eight shrubs in front of the porch have small ones. The upper roof has none, because the owner can't reach it. They have six weatherproof outlets with covers that close over the plug. Four are under the eaves, one for each run:
right of the porch's arch (21.6, 56.76), between the garage doors (44.6, 47.55), behind the dining room (17.5, -5.5) and behind the kitchen (38.7, -0.55). Two are on the front of the porch's base, 1 ft above the ground, on both sides of the steps at x 11.5 and 21.66. All of them should be on one switch inside with a timer, and GFCI protected.

**Loft:** besides the pieces in section 18, a round side table with a lamp at each end of the sofa, at (20.75, 27.3) and
(28.45, 27.3), and one in the master bedroom at (7.5, 20.6), beside its couch (`sitting` at `sectional`; the other layouts of that room are in `sitting.js`). Each is 1.6 ft across and 2 ft high.

## 16. Bathrooms, laundry and closets

**Master bath** (x 17.34 to 27.67, y 0.91 to 17.5)

- Vanity on the left wall with two sinks, a mirror over each. Three wall lamps: one in the middle between the mirrors and one on each outer side. No plant on it, and no rug. Toilet room and linen closet at the rear.
- **Window** in the rear wall between those two: 3 ft wide, x 20.07 to 23.07, 3.75 to 8 ft up. It is frosted up to its top row of panes
  glass. `bathWindow` lowers the sill to 1.7 ft for more light, well above the dining room's roof.
- **Tile around the tub and the steam shower:** large, matte, warm greige porcelain that looks like honed limestone, with soft clouds and faint slanted veins. It is on the walls, both half walls, the tub's
  front, the shower's ceiling and the back of the bottle niche. Tiles are 24" x 48", standing up, stacked, with thin joints of nearly the same color at 4 and 8 ft up. Across the shower's end wall they are 1, 2 and 1 ft wide, so the shower head
  is in the middle of a tile. The shower's floor stays small cream tile, for its slope and grip. The caps, seat and tub's deck are the cream veined stone.
- **Tub:** 60" x 32" x 19", dropped into a stone deck along the front wall, starting at the left wall. Behind its far end the stone goes on 10" as a
  ledge. The faucet and folded towels are on the ledge. No hand shower, nothing across the tub, and no
  shelf in the tiled wall over it.
- **Steam shower:** x 23.67 to 27.67 and y 11 to 17.5, in the front right corner beside the tub.
  - The left side has, from the rear: glass on a half wall, the door (y 12.6 to 14.65, about 24 1/2" wide, opens out), then from
    y 14.75 glass on a half wall beside the tub, 42" high and 4 1/4" thick with a stone cap. The glass is flush with the shower's side, which leaves a ledge
    toward the tub. The door hangs on a bronze post from floor to ceiling at y 14.65 to 14.75.
  - The rear side is glass on a tiled half wall with a stone cap, 42" high and 4 1/2" thick.
  - Seat across the whole rear end, up to y 12.6: about 14 3/4" deep, 18" high, sloping 1/4" per foot.
  - With `shortShower` the rear end is at y 11.5 and the seat goes to y 13.1. The shower's door stays, so the seat's corner beside it is cut back from there, 10" along the front, to y 12.6. The hand shower, its handle and the steam control move with the seat.
  - On the right wall beside the seat: hand shower on a slide bar (2.9 to 5.9 ft), its handle, and steam control at 4.5 to 4.95 ft. No grab bar.
  - The main shower head is in the middle of the front wall, at (25.67, 17.5), 6.6 ft up and 1 ft out. Its handle (y 14.9, 3.9 ft up) and a bottle
    shelf are on the right wall, the handle across from the door.
  - Steam outlet near the floor in the front left corner.
  - Glass and tile go up to the 9 ft ceiling with no bare wall. The ceiling is tiled and level with the room's. The door ends at 8 ft with a
    sealed glass panel over it that tilts open. Seals on all four sides of the door.
  - The steam generator (17" x 18" x 8") is in the storage closet behind the front wall, with 12" free at both ends and above.
- The door to the closet is at y 7.67 to 10.33, between toilet room (y 7.33) and shower. `shortShower` moves it to y 8.085 to 10.745, the middle of the two, and the closet's shelves on both sides of it with it. A full length mirror hangs on the toilet
  room's outside wall, 3" above the baseboard. No towel bar or hook by the shower.

**Other baths:** the powder room and Baths 2, 3 and 4 have the same 36" vanity with its sink in the middle, a mirror in brass and two wall lamps. The
guest bath and Bath 5 have vanities made of standard cabinets. The guest bath's shower has a built-in bench across its whole rear end, tiled with a stone top, 3'-0" x 12" and 18" high. The handle and a hand shower on a slide bar are on the left wall beside it. The niche for the bottles is further along that wall, at y 32. The shower head is alone on the front wall, across from the bench. A clear glass door 28" wide and 6'-9" high, with bronze hinges and a handle on both faces, is in its glass at y 31.5 to 33.85, hinged at the rear end and opening out into the bath, over a curb 2 1/2" high. Every shower has a niche set into an inside wall, 12" wide, 13" high and 3 1/2" deep, from 3.9 to 5 ft up and lined with stone, with body wash, shampoo and conditioner in pump bottles, and a loofah on a hook under it. Every vanity has drawers and a trash can inside a sink door. Walk-in showers
upstairs are 3 by 5 ft with one glass side, and each has a glass door like the guest bath's in it, about 24" wide, at the end away from the shower head, opening out into the bath. The basement bath has a tub and shower in one instead, across its front end, x 0.92 to 7.1 and y 37.38 to 40.05: a standard white 60" x 32" x 19" alcove tub against
the right wall, with the drain, spout, handle at 3.2 ft, shower head and hand shower at that end, and a tiled ledge with a stone top in the 14" left over at the other end. A fixed glass panel 30" long stands on the rim from the right wall, up to 6.9 ft; beside it is a 29 1/2" glass door that opens out, and a fixed piece over the ledge closes the rest. Its niche is in the long wall behind the tub, at x 5.2.
The powder room has a towel ring. The guest bath and Baths 2 to 5 have one towel hook each, 5 ft up, with a bath towel. No towel bars anywhere.
Every toilet has a paper holder with its roll 26" up, on the wall beside the front of the seat, or on the vanity's side in Baths 2, 3 and 4, where the shower's glass is on the other side. The powder room's hangs on a floor stand instead when its window is tall.
The powder room's window is on the left wall, and `powderWindow` gives its size and frosting. Tall: 2'-8" wide from y 33.1, sill at 1.67 ft like the living room's. Wide: 4 ft in two halves, y 33.1 to 37.1, sill at 3.6.
Small, as on the plan: 2'-8", sill at 3.6. The frosting ends at a grid bar: half of a tall window or three of its four rows, two of three rows in the others. `tallFade` has 16 stripes above the lower half that get thinner upward, and `tallRibs` has upright ribs 3/4" wide.
Every bath and closet window is frosted up to its top row of panes, which stays clear. The high one that `closetWindow` adds to Bedroom 2's closet is above everyone's head and is all clear. Bath 2's has its sill at 3.16 ft, the same as Bedroom 2's window in the same wall, and is the same height. The basement bath's short high one has no rows and is frosted all over. All frosted window glass is pebbled, with bumps about 3/4" wide, and lets light and dim shapes through (82 to 94% opaque). The `frosted` garage door has the same texture but is solid, since there is a door panel right behind it.

**Laundry** (upstairs, x 37.5 to 49.67): sink counter along the rear wall from the left (33" sink cabinet at the wall, 15" drawers, then 36" open below), then a raised
folding counter over the two front loaders. The robot vacuum's dock and a rolling hamper, 17" x 18" x 29", stand side by side in the open part, so the counter needs a support strip on the wall and on the machines' end panel there.
The wall cabinets fill the whole wall. They are 42" tall and end at the ceiling, 28" above the sink counter. The machines keep their fronts clear and nothing stands on the folding counter. The robot vacuum and mop is
the same as the pantry's. The furnace is in the mechanical room next to it.
An LG WashTower, a dryer on a washer in one piece, is also in the guest room's closet on the first floor, on its left wall between the two doors, facing right, without doors of its own. With `guestSplit`, which Custom home has on, it stands the same way in its own closet at the left, behind two 18" doors that open into the hall and have slats, so that the dryer gets air. Open, one of them stands across half of the bath's doorway. The walk-in closet at the right has its shelves on the left and rear walls. It is optional and would be bought later. It stands 4" from the wall for the hoses and the dryer's duct.
LG asks for at least 1" at each side, a 240 V circuit, and a 4" metal duct from the dryer to the outside, up to 65 ft long and shorter with elbows. The closet is 12'-0" x 4'-0", and the bath is reached through it. Its rods are on the front wall and its pull-out baskets on the right one, as in section 16.

**Color of the built-ins:** `builtins` paints or stains every closet, the pantry shelves and the mud room's built-ins alike. "Suits each room", the first choice, leaves closets and pantry white and the mud room sage. The mud room's bench, the rods and the doors keep theirs. The cabinets in the prep kitchen and the laundry room always go with the kitchen's.

**Closets:** white panels 1 1/2" thick, fixed shelves up to the ceiling, bronze rods, no backs, drawers or doors.

- Walk-in shelves are 16" deep. The high rod is at 6.76 ft with a shelf at 7 ft, the low rod at 3.21 ft with a shelf at 3.45 ft. A shoe shelf is at 1.3 ft.
- In the kids' closets the rod for dresses and other long clothes is at 68" with a shelf at 71", and nothing under it.
- The guest closet has double rods for short clothes on its rear wall, 39" long (44" on the front wall of the walk-through one), starting in the corner, and 12" for long clothes at their other end. On the left wall beside the door (the right wall in the walk-through one) are five low baskets, 18" wide, 14" deep and 7" high, with shelves above.
- Bedroom 2's closet, Ada's, holds only what the owner listed, and no shoes. Dresses are in the corner on a rod 39" long at 68", under three shelves as deep as the rest: a thick comforter at 71" and a blanket at 7 ft, each folded in three, and a pillow lying flat at 8 ft. Shirts are on double rods 32" long on the right wall, where `closetWindow` puts a high window over them in place of the shelves at 7 and 8 ft, and on one high rod 18" long on the front wall beside the door. Under that one are four shelves as wide and deep as those over the drawers: an empty one at 41", then pants at 29" and 16", five pairs on each in piles of three and two, and shorts, two piles of four, at 4". Between the dresses and the longer rods is a stack of five baskets: a deeper one at the bottom, 18" wide, 14" deep and 11" high, for odds and ends, and four low ones, 7" high, for skirts, socks, bras and underwear. Right over them are three shelves for pajamas: pajama pants at 46", pajama shirts at 58" and nightgowns at 71". All these shelves are more than a foot apart, so a hand fits over each pile. The other high shelves are empty. Every drawer and every shelf and rod in use has a dark name plate with light letters, 11 1/2" x 2 1/4", above what it names: it hangs from the shelf over that space, or is at the top of the drawer's front. With `closetWindow` the one over the upper shirts stands on their rod. They say Underwear, Bras, Socks, Skirts, Misc, Pajama pants, Pajama shirts, Nightgowns, Pants (twice), Comforter, Blanket, Pillow, Shirts (three times), Shorts and Dresses.
- The closets of Bedrooms 3 and 4, the two boys', are each other's mirror image and follow hers, with more room for shirts and little for long clothes. Shirts are on double rods, 46" long with their corner shelf, on the rear wall, and on one high rod 18" long beside the door. Under that one are the same four shelves as hers: an empty one at 41", pants at 29" and 16", and shorts at 4". On the side wall, past the corner, are 11" of rod at 68" for the few long things, then a stack of three baskets 18" wide, 14" deep and 11" high for underwear, socks and odds and ends, with pajama pants at 41" and pajama shirts at 56" right over them and an empty shelf at 70". High up, a comforter is in the corner at 7 ft with a pillow over it at 8 ft, and a blanket is at 7 ft beside them, over the shirts by the door. The other high shelves are empty. The name plates are as hers: Underwear, Socks, Misc, Pajama pants, Pajama shirts, Pants (twice), Shorts, Shirts (three times), Long clothes, Comforter, Blanket and Pillow.
- The master closet is shared by two people and follows the same rules: no shoes, and nothing the owner didn't list. His things are on the left wall, on both sides of the door, and hers on the right; the sides were chosen here. His: double shirt rods in both corners, then two stacks 18" wide, one with pants twice and shorts under a high shirt rod, and one with three baskets 11" high (underwear, socks, odds and ends) under pajama pants and pajama shirts. Hers: double shirt rods in the rear corner and 29" past it, the same stack of pants and shorts, and her five baskets under pajama pants, pajama shirts and nightgowns. Her dresses are in the front corner on a rod 45" long at 68", with one comforter, one blanket and one pillow over them on a shelf each, for both. Long clothes hang on the front wall at 68", 25" for each of them. Under the window on the rear wall are two low shirt rods, 24" each. Every thing has its name plate. The walkway between the two sides is 6'-4" wide.
- No bins, wicker baskets, benches or plants in any closet. Storage closets have empty shelves.
- Baskets are wire pull-outs 14" deep. The basement bedroom's are 24" wide and 11" high, three to a stack, with exactly 24" between panels. The guest closet has five low ones, 18" wide and 7" high, Bedroom 2's the five above, and Bedrooms 3 and 4 three each, 18" wide. The master closet has one stack like Bedroom 2's and one like the boys'. The mud room has five narrower ones, 18" wide, 16" deep and 11" high, with 18" between panels.
- The mud room's built-ins follow the same rules, in sage (section 14).
- Corners are open L shapes: shelves on both walls, rods on one wall only, and at least 11" of open front on each side of the corner, except in the mud room, where the fifth cubby leaves about 7 1/2".

## 17. Basement

- **Rec room:** TV on the left wall at y 9.65 with a sofa facing it, foosball in the middle, a sewing table and a haircut station on the right wall.
  The middle stays open. The card table is in the game area under the dining bump-out.
- **Sewing table** 4.1 by 2 ft at y 37.9, with a pegboard above, a chair and a dress form. **Haircut station** at y 30: mirror 2.5 ft wide, a
  shelf 3.9 ft wide under it, barber chair 3 ft from the wall.
- **Bedroom 5:** queen bed against the rear wall at x 40.3, desk and love seat by the window on the garage side, closet 13'-1" x 3'-8" across the front end, y 18.17 to 21.83, with two sliding panels at x 36.75 to 41.75.
- **Bath 5:** a high short window just above the ground, in a raised pocket of the ceiling, tub and shower in one, vanity with the sink off to one side.
- **Storage and furnace room:** flaked epoxy on the concrete floor, bare concrete outer walls, open joists. Furnace on the front wall, water heater, electric panel on the left wall behind the
  outside meter, floor drain and sump pit. The internet panel is on the same wall at y 42.6, right behind the fiber box: a 3'-0" x 4'-0" board with the fiber's end, gateway, patch panel, switch, battery and outlet, and conduits up. Shelves 18 ft long and 1.7 ft deep at 2, 4 and 6 ft along the front wall. One
  large duct crosses at y 47.9.
- The corner behind the stairs stays empty, for a kitchen later.
- **Pole:** a round steel pipe 3 1/2" thick, painted white, from floor to ceiling at (19.74, 18), as drawn under the middle of the
  beam. The next one drawn, 22'-3" in front of it, is inside the storage room's wall.

## 18. Furniture and fixtures, room by room

x and y are the space the piece fills, in plan feet. "Faces" is the way its front looks. For wall pieces that is away from the wall.
The kitchen's and family room's pieces are in sections 14 and 15.

<!-- data:furniture -->

### First floor

**Family room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Armchair | 3.05 to 6.46 | 14.28 to 17.69 | -0.01 to 3.01 | rear right (144°) | walnut frame with flat arms, cream cushions |
| Armchair | 6.92 to 10.16 | 14.37 to 17.63 | -0.01 to 3.01 | rear left (205°) | walnut frame with flat arms, cream cushions |

**Dining area**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Dining table, 6 ft x 3'-4" | 20.09 to 26.08 | -1.79 to 1.55 | 0 to 2.5 | front |  |
| Chair | 21.03 to 22.54 | -2.7 to -1.04 | -0.01 to 3.02 | front |  |
| Chair | 23.63 to 25.14 | -2.7 to -1.04 | -0.01 to 3.02 | front |  |
| Chair | 21.03 to 22.54 | 0.8 to 2.46 | -0.01 to 3.02 | rear |  |
| Chair | 23.63 to 25.14 | 0.8 to 2.46 | -0.01 to 3.02 | rear |  |
| Chair | 19.17 to 20.83 | -0.88 to 0.64 | -0.01 to 3.02 | right |  |
| Chair | 25.34 to 27 | -0.88 to 0.64 | -0.01 to 3.02 | left |  |
| Light over the dining table | 20.95 to 25.23 | -0.36 to 0.12 | 6.46 to 9 | front |  |
| Wall lamp beside the big window | 16.93 to 17.39 | -4.09 to -3.54 | 5.08 to 6.05 | front |  |
| Wall lamp beside the big window | 28.78 to 29.24 | -4.09 to -3.54 | 5.08 to 6.05 | front |  |

**Kitchen**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Three brass domes over the island | 29.03 to 30.15 | 8.93 to 13.45 | 6.5 to 9 | right |  |

**Prep kitchen and pantry**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Counter along the rear wall, with cabinets under and over it | 39.19 to 55.06 | 0.93 to 3.14 | 0 to 8.96 | front |  |
| Broom, on a clip in the pantry shelves | 39.38 to 40.28 | 8.26 to 8.63 | 0.5 to 5.09 | rear |  |
| Pantry shelves along the whole wall, in six bays, open to the floor at the small door to the garage | 39.19 to 55.06 | 7.06 to 8.67 | 0 to 8.96 | rear |  |

**Mud room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Cubbies and bench | 43.61 to 45.64 | 10.54 to 17.67 | 0 to 8.98 | left |  |
| Closet shelving | 39.17 to 40.92 | 9.08 to 10.5 | 0 to 8.98 | front | in order from the left as you face it: 18" 4 shelves over 5 pull-out baskets; 17" deep |
| Closet corner, open L shape | 40.92 to 45.66 | 9.08 to 10.55 | 0 to 8.98 | front | shelves 57" along its own wall and 17 3/4" along the next; long hanging; 16" deep |

**Kids study**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Kids' desk, IKEA RELATERA | 23.01 to 26.32 | 26.82 to 28.79 | 0 to 2.47 | rear | white, 35 3/8" x 23 5/8", set 29 1/2" high, crank on the right as you face it |
| Desk chair | 23.85 to 25.86 | 25.05 to 27.1 | 0 to 3.5 | front | rust |
| Kids' desk, IKEA RELATERA | 27.48 to 30.79 | 26.82 to 28.79 | 0 to 2.47 | rear | white, 35 3/8" x 23 5/8", set 29 1/2" high, crank on the left as you face it |
| Desk chair | 27.95 to 29.96 | 25.05 to 27.1 | 0 to 3.5 | front | moss |
| Bookcase | 30.99 to 31.98 | 22.65 to 25.15 | 0 to 6 | left | 2'-6" wide, 6'-0" high, 5 rows |
| Floor cushion | 26.49 to 28.21 | 22.59 to 24.31 | 0.05 to 1.03 | front |  |
| Bookcase | 28.25 to 29.29 | 19.85 to 22.15 | 0 to 2.6 | left | 2'-3 1/2" wide, 2'-7" high, 2 rows |
| Two-tier ceiling light | 24.95 to 27.04 | 23.31 to 25.39 | 7.51 to 8.96 | front |  |

**Guest bath**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Shower | 19.7 to 23.01 | 29.25 to 34.25 | 0 to 9 |  | 3'-0" x 5'-0"; glass: right (31 to 34.25, with a door at 31.5 to 33.85); tile: left, rear, front, right (29.25 to 31); head at 21.5, 34.25; built-in bench 3'-0" x 1'-0", 1'-6" high, at 20 to 23, y 29.25 to 30.25; hand shower on a slide bar at 20, 29.8, with the handle beside it; bottle niche at 20, 32 |
| Vanity | 23.42 to 28.58 | 29.26 to 31.22 | 0 to 6.7 | front | 5'-1 1/2" x 1'-10"; in order from the left as you face it: 18" drawers, 24" sink, 18" drawers |
| Towel hook | 27.35 to 28.05 | 34.03 to 34.25 | 2.54 to 5.09 | rear | 5'-0" up |

**Guest toilet room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Toilet | 29.64 to 31.16 | 29.27 to 31.45 | 0 to 2.56 | front |  |
| Toilet paper holder | 31.54 to 32 | 31.18 to 31.76 | 1.77 to 2.36 | left | 26" up |

**Guest room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Bed | 24.77 to 31.95 | 43.44 to 48.76 | 0 to 4.3 | left | mattress 5'-0" x 6'-8"; cover cream |
| Nightstand | 30.54 to 31.94 | 41.9 to 43.4 | 0 to 3.38 | left |  |
| Nightstand | 30.54 to 31.94 | 48.8 to 50.3 | 0 to 3.38 | left |  |
| Media console with a TV | 20.04 to 21.47 | 44.1 to 48.3 | 0 to 5.09 | right | 4'-2 1/2" wide, 50" TV on the wall |
| Round swivel chair | 21.68 to 24.25 | 48.38 to 51.02 | 0 to 2.33 | rear right (122°) |  |
| Two-tier ceiling light | 24.95 to 27.04 | 43.91 to 46 | 7.51 to 8.96 | front |  |

**Guest room closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Washer and dryer in one tower | 20.38 to 22.85 | 35.57 to 37.82 | 0.05 to 6.2 | right | 27" x 30-3/8" x 74-3/8", the dryer on top |
| Closet corner, open L shape | 28.35 to 32 | 36.42 to 38.66 | 0 to 8.98 | rear | shelves 43 3/4" along its own wall and 27" along the next; double hanging; 16" deep |
| Closet shelving | 27.1 to 28.35 | 37.22 to 38.66 | 0 to 8.98 | rear | in order from the left as you face it: 12" long hanging for dresses; 16" deep |
| Closet shelving | 30.67 to 32 | 34.67 to 36.42 | 0 to 8.98 | left | in order from the left as you face it: 18" 4 shelves over 5 low pull-out baskets; 16" deep |

**Library**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Two-tier ceiling light | 6.06 to 8.15 | 43.6 to 45.69 | 7.51 to 8.96 | front |  |
| Sit/stand desk | 5.33 to 10.58 | 38.09 to 40.72 | 0 to 3.97 | front | 63" x 31 1/2", two monitors |
| Desk chair | 6.94 to 8.95 | 40.25 to 42.3 | 0 to 3.5 | rear |  |
| Sit/stand desk | 0.99 to 3.49 | 44.91 to 50.91 | 0 to 3.97 | right | 72" x 30", three monitors |
| Desk chair | 3.15 to 5.2 | 46.91 to 48.92 | 0 to 3.5 | left |  |
| Love seat | 0.99 to 3.82 | 39.81 to 44.85 | 0 to 2.83 | right | 5'-0" x 2'-9 1/2", 2 seats, cream |
| Elliptical trainer | 7.82 to 12.92 | 49.1 to 50.8 | 0 to 5.37 | left |  |
| Blackboard, 6 ft x 4 ft | 1.4 to 7.4 | 38.1 to 38.41 | 3.1 to 7.1 | front |  |

**Foyer and hall**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Wall lamp | 0.93 to 1.39 | 26.35 to 26.69 | 0 to 0.6 | right | 0'-3 1/2" up |
| Two-tier drum light | 15.53 to 17.63 | 45.5 to 47.59 | 7.51 to 8.96 | front |  |

**Powder room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Toilet | 1.94 to 3.46 | 31.68 to 33.86 | 0 to 2.56 | front |  |
| Vanity, Altair Gavino 36" | 3.98 to 6.98 | 31.66 to 33.58 | 0 to 6.7 | front | 36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right |
| Towel ring | 3.21 to 3.99 | 37.39 to 37.67 | 2.9 to 4.59 | rear | 4'-6" up |
| Toilet paper stand | 1.1 to 1.64 | 33.74 to 34.37 | 0 to 2.36 | right | on the floor, its roll 26" up |

**Coat closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 7.43 to 13.49 | 31.66 to 33.26 | 0 to 8.98 | front | in order from the left as you face it: 34" long hanging, 34" long hanging; 19 1/4" deep |

**Garage**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Workbench with a pegboard | 36.41 to 42.41 | 22.43 to 24.42 | -1.9 to 4.6 | front |  |
| Lawn mower | 47.06 to 49.14 | 9.77 to 12.77 | -1.9 to 1.86 | rear |  |
| Shop vac | 32.8 to 34.52 | 22.53 to 24.41 | -1.9 to 0.55 | front |  |
| Hanging rail with rakes and a snow shovel | 46.26 to 46.75 | 14.3 to 18.06 | -0.4 to 5.62 | right |  |
| Leaf blower, hung up | 54.18 to 55.07 | 16.3 to 17 | 0.7 to 4 | left |  |
| Bike, adult | 53.38 to 55.02 | 9.3 to 15.04 | -1.91 to 1.25 | rear |  |
| Bike, teenager | 52.46 to 53.94 | 9.59 to 14.75 | -1.91 to 0.94 | front |  |
| Bike, adult | 51.38 to 53.02 | 9.3 to 15.04 | -1.91 to 1.25 | rear |  |
| Bike, teenager | 50.46 to 51.94 | 9.59 to 14.75 | -1.91 to 0.94 | front |  |
| Bike, teenager | 49.46 to 50.94 | 9.59 to 14.75 | -1.91 to 0.94 | rear |  |
| Snow blower | 47.03 to 49.17 | 12.96 to 17.31 | -1.9 to 1.36 | rear |  |
| Five pegboards with tools, sports and car washing things, and two shelves over them | 32.59 to 33.91 | 24.62 to 44.62 | 0.3 to 7.26 | right |  |
| Two high shelves over the bikes, with a rail of helmet hooks | 50 to 55 | 9.25 to 10.61 | 1.9 to 5.65 | front |  |
| Top shelf, over the bikes and the grocery door | 47 to 55 | 9.25 to 10.58 | 5.55 to 7.99 | front |  |

### Second floor

**Master bedroom**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| TV on the wall | 16.75 to 16.88 | 6.4 to 10.4 | 3.05 to 5.3 | left | 55" |
| Sectional couch, the part along the left wall, mushroom | 0.98 to 3.88 | 15.82 to 21.44 | 0 to 2.87 | right |  |
| Sectional couch, the part along the front wall, mushroom | 0.98 to 6.6 | 18.54 to 21.44 | 0 to 2.87 | rear |  |
| Side table with a lamp | 6.7 to 8.3 | 19.8 to 21.4 | 0 to 3.22 | front |  |
| Bed | 0.97 to 8.17 | 6.21 to 11.53 | 0 to 4.3 | right | mattress 5'-0" x 6'-8"; cover cream |
| Nightstand | 0.98 to 2.38 | 4.17 to 5.97 | 0 to 3.38 | right |  |
| Nightstand | 0.98 to 2.38 | 11.77 to 13.57 | 0 to 3.38 | right |  |
| Two-tier ceiling light | 7.52 to 10.28 | 9.82 to 12.58 | 7.5 to 8.63 | front |  |

**Master bath**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Vanity | 17.35 to 19.29 | 3.99 to 11.13 | 0 to 7 | right | 7'-1" x 1'-10"; in order from the left as you face it: 12" drawers, 24" sink, 12" drawers, 24" sink, 12" drawers |
| Mirror | 24.86 to 27.06 | 7.34 to 7.43 | 0.92 to 7.42 | front | 2'-2 1/2" wide, from 0'-11" to 7'-5" up |
| Main shower head, on the end wall | 25.31 to 26.03 | 16.14 to 17.47 | 6.57 to 6.87 | rear |  |
| Shower handle and bottle niche | 27.29 to 27.96 | 14.7 to 17.35 | 3.09 to 5 | left |  |
| Hand shower on a slide bar, beside the seat | 27.23 to 27.64 | 11.73 to 12.8 | 2.14 to 5.9 | left |  |
| Steam outlet | 24.13 to 24.47 | 17.4 to 17.47 | 0.62 to 0.88 | rear |  |
| Steam control | 27.61 to 27.64 | 12.47 to 12.73 | 4.5 to 4.95 | left |  |
| Tub in its stone deck | 17.34 to 23.62 | 14.47 to 17.5 | 0 to 9 | rear |  |
| Tub faucet | 17.67 to 18.76 | 15.53 to 16.47 | 1.53 to 2.28 | right |  |

**Master toilet room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Toilet | 25.44 to 26.96 | 0.93 to 3.11 | 0 to 2.56 | front |  |
| Toilet paper holder | 27.21 to 27.67 | 2.88 to 3.46 | 1.77 to 2.36 | left | 26" up |

**Master linen closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 17.35 to 18.29 | 0.91 to 3.55 | 0 to 8.98 | right | in order from the left as you face it: 28 3/4" linen shelves; 11 1/2" deep |

**Master closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 30.3 to 34.68 | 0.92 to 2.36 | 0 to 3.45 | front | in order from the left as you face it: 24" one low rod, 24" one low rod; 16" deep |
| Closet corner, open L shape | 28.09 to 30.3 | 0.92 to 3.77 | 0.73 to 8.98 | right | shelves 34 1/2" along its own wall and 26 1/2" along the next; double hanging; 16" deep |
| Closet shelving | 28.09 to 29.54 | 3.77 to 7.15 | 0 to 8.98 | right | in order from the left as you face it: 18" 3 shelves, 2 for pajamas, over 3 pull-out baskets, 18" high rod over an empty shelf, 2 for pants and 1 for shorts; 16" deep |
| Closet corner, open L shape | 28.09 to 30.35 | 10.73 to 14.24 | 0 to 8.98 | right | shelves 42 1/4" along its own wall and 27" along the next; double hanging; 16" deep |
| Closet shelving | 30.35 to 34.82 | 12.8 to 14.24 | 0 to 8.98 | rear | in order from the left as you face it: 24 3/4" long hanging, 24 3/4" long hanging; 16" deep, rod at 68" |
| Closet corner, open L shape | 34.68 to 37.07 | 0.92 to 4.63 | 0.74 to 8.98 | left | shelves 44 3/4" along its own wall and 28 3/4" along the next; double hanging; 16" deep |
| Closet shelving | 35.63 to 37.07 | 4.63 to 10.53 | 0 to 8.98 | left | in order from the left as you face it: 28 3/4" double hanging, 18" high rod over an empty shelf, 2 for pants and 1 for shorts, 18" 3 shelves for pajamas over 4 low pull-out baskets and a deeper one at the bottom; 16" deep |
| Closet corner, open L shape | 34.82 to 37.07 | 10.53 to 14.24 | 0.96 to 8.98 | left | shelves 44 3/4" along its own wall and 27" along the next; long hanging for dresses; 16" deep, rod at 68", 3 shelves over it for a comforter, a blanket and a pillow |

**Storage closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Steam generator, with two shelves over it | 28.09 to 31.59 | 14.68 to 16.06 | 0 to 8 | front |  |
| Closet shelving | 31.61 to 33.16 | 14.69 to 16.08 | 0 to 8.98 | front | in order from the left as you face it: 15 1/2" open shelves; 16 3/4" deep |

**Loft**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Media console with a TV | 21.55 to 27.65 | 17.96 to 19.39 | 0 to 6.11 | front | 6'-1" wide, 75" TV on the wall |
| Love seat | 21.58 to 27.62 | 25.47 to 28.6 | 0 to 2.83 | rear | 6'-0" x 3'-1", 2 seats |
| Side table with a lamp | 19.95 to 21.55 | 26.5 to 28.1 | 0 to 3.22 | front |  |
| Side table with a lamp | 27.65 to 29.25 | 26.5 to 28.1 | 0 to 3.22 | front |  |
| Coffee table | 23.1 to 26.1 | 22.85 to 24.65 | 0 to 1.35 | front |  |
| Round swivel chair | 18.98 to 21.37 | 22.18 to 24.82 | 0 to 2.33 | right (104°) |  |
| Round swivel chair | 27.83 to 30.22 | 22.18 to 24.82 | 0 to 2.33 | left (256°) |  |
| Bookcase | 36.02 to 37.06 | 21.8 to 26 | 0 to 2.8 | left | 4'-2 1/2" wide, 2'-9 1/2" high, 2 rows |

**Upstairs hall**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Five white glass globes hanging over the stair landing | 3.14 to 4.75 | 25.7 to 27.34 | 2.8 to 8.63 | front |  |
| Wall lamp | 0.93 to 1.39 | 26.35 to 26.69 | 0.6 to 1.2 | right | 0'-11" up |

**Bedroom 2**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Two-tier ceiling light | 42.51 to 44.59 | 16.93 to 19.01 | 7.5 to 8.63 | front |  |
| Bed | 37.55 to 44.33 | 21.41 to 24.78 | 0 to 3.5 | right | mattress 3'-2" x 6'-3"; cover cream |
| Nightstand | 37.56 to 38.96 | 19.7 to 21.2 | 0 to 3.38 | right |  |
| Kids' desk, IKEA RELATERA | 39.53 to 42.84 | 11.12 to 13.09 | 0 to 2.47 | front | white, 35 3/8" x 23 5/8", set 29 1/2" high, crank on the right as you face it |
| Desk chair | 39.99 to 42 | 12.55 to 14.6 | 0 to 3.5 | rear | mushroom |
| Love seat | 43.38 to 47.82 | 11.07 to 13.85 | 0 to 2.83 | front | 4'-5" x 2'-9", 2 seats, cream boucle |

**Bath 2**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Vanity, Altair Gavino 36" | 53.16 to 55.08 | 11.1 to 14.1 | 0 to 6.7 | left | 36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right |
| Toilet | 52.88 to 55.06 | 14.74 to 16.26 | 0 to 2.56 | left |  |
| Shower | 50.08 to 55.08 | 17.56 to 20.86 | 0 to 9 |  | 5'-0" x 3'-0"; glass: rear (with a door at 50.28 to 52.25); tile: left, right, front; head at 55.08, 19.07; bottle niche at 53.2, 20.57 |
| Towel hook | 50.08 to 50.3 | 15.05 to 15.75 | 2.54 to 5.08 | right | 5'-0" up |
| Toilet paper holder | 53.42 to 54.01 | 14.05 to 14.51 | 1.77 to 2.36 | front | 26" up |

**Bedroom 2 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 53.63 to 55.08 | 21.02 to 25.54 | 0 to 8.98 | left | in order from the left as you face it: 31 3/4" double hanging, 18" 3 shelves for pajamas over 4 low pull-out baskets and a deeper one at the bottom; 16" deep |
| Closet corner, open L shape | 51.84 to 55.08 | 25.54 to 27.84 | 1.1 to 8.98 | rear | shelves 39" along its own wall and 27 1/2" along the next; long hanging for dresses; 16" deep, rod at 68", 3 shelves over it for a comforter, a blanket and a pillow |
| Closet shelving | 50.09 to 51.84 | 26.39 to 27.84 | 0 to 8.98 | rear | in order from the left as you face it: 18" high rod over an empty shelf, 2 for pants and 1 for shorts; 16" deep |

**Laundry**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Two-tier ceiling light | 42.56 to 44.65 | 28.31 to 30.39 | 7.5 to 8.63 | front |  |
| Sink counter, folding counter over the machines, wall cabinets | 37.5 to 49.67 | 25.25 to 27.87 | 0 to 8.96 | front |  |
| Washer | 44.77 to 47.11 | 25.47 to 28.28 | 0.05 to 3.31 | front | 28" x 34" x 39-3/4" |
| Dryer | 47.14 to 49.48 | 25.47 to 28.28 | 0.05 to 3.31 | front | 28" x 34" x 39-3/4" |
| Robot vacuum and mop in its dock | 41.7 to 42.95 | 25.3 to 26.86 | 0 to 1.6 | front |  |
| Laundry hamper on wheels | 43.05 to 44.51 | 25.5 to 27.11 | 0 to 2.42 | front |  |

**Mechanical room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Furnace, with a duct to the ceiling | 52.55 to 54.96 | 28.65 to 30.55 | 0.05 to 9 | left |  |

**Bedroom 3**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Two-tier ceiling light | 24.7 to 26.79 | 43.56 to 45.65 | 7.5 to 8.63 | front |  |
| Bed | 25.15 to 31.93 | 47.69 to 51.07 | 0 to 4.3 | left | mattress 3'-2" x 6'-3"; cover linen |
| Nightstand | 30.54 to 31.94 | 46 to 47.5 | 0 to 3.38 | left |  |
| Kids' desk, IKEA RELATERA | 19.55 to 21.52 | 42.51 to 45.82 | 0 to 2.47 | right | white, 35 3/8" x 23 5/8", set 29 1/2" high, crank on the right as you face it |
| Desk chair | 21 to 23.05 | 43.35 to 45.36 | 0 to 3.5 | left | moss |
| Love seat | 29.22 to 32 | 40.98 to 45.42 | 0 to 2.83 | left | 4'-5" x 2'-9", 2 seats, cream boucle |

**Bedroom 4**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Two-tier ceiling light | 5.95 to 8.05 | 43.06 to 45.15 | 7.5 to 8.63 | front |  |
| Bed | 6.24 to 13.02 | 47.69 to 51.07 | 0 to 3.5 | left | mattress 3'-2" x 6'-3"; cover cream |
| Nightstand | 11.63 to 13.03 | 46 to 47.5 | 0 to 3.38 | left |  |
| Kids' desk, IKEA RELATERA | 0.97 to 2.94 | 42.06 to 45.37 | 0 to 2.47 | right | white, 35 3/8" x 23 5/8", set 29 1/2" high, crank on the right as you face it |
| Desk chair | 2.42 to 4.47 | 42.9 to 44.91 | 0 to 3.5 | left | rust |
| Love seat | 0.92 to 3.7 | 45.98 to 50.42 | 0 to 2.83 | right | 4'-5" x 2'-9", 2 seats, cream boucle |

**Bath 3**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Shower | 22.5 to 25.51 | 32.36 to 37.66 | 0 to 9 |  | 3'-0" x 5'-0"; glass: right (with a door at 35.5 to 37.5); tile: left, rear, front; head at 24, 32.66 |
| Toilet | 26.44 to 27.96 | 32.68 to 34.86 | 0 to 2.56 | front |  |
| Vanity, Altair Gavino 36" | 28.9 to 31.9 | 32.66 to 34.58 | 0 to 6.7 | front | 36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right |
| Towel hook | 26.75 to 27.45 | 37.44 to 37.66 | 2.54 to 5.08 | rear | 5'-0" up |
| Toilet paper holder | 28.49 to 28.95 | 33.66 to 34.25 | 1.77 to 2.36 | left | 26" up |

**Bath 4**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Shower | 7.41 to 10.42 | 31.36 to 36.66 | 0 to 9 |  | 3'-0" x 5'-0"; glass: left (with a door at 34.5 to 36.5); tile: right, rear, front; head at 8.92, 31.66 |
| Toilet | 5.44 to 6.96 | 31.68 to 33.86 | 0 to 2.56 | front |  |
| Vanity, Altair Gavino 36" | 1.19 to 4.19 | 31.66 to 33.58 | 0 to 6.7 | front | 36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right |
| Towel hook | 5.25 to 5.95 | 36.44 to 36.66 | 2.54 to 5.08 | rear | 5'-0" up |
| Toilet paper holder | 4.14 to 4.6 | 32.73 to 33.32 | 1.77 to 2.36 | right | 26" up |

**Linen closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 10.84 to 11.79 | 31.68 to 36.64 | 0 to 8.98 | right | in order from the left as you face it: 27 1/2" linen shelves, 27 1/2" linen shelves; 11 1/2" deep |

**Bedroom 4 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet corner, open L shape | 15.26 to 19.07 | 40.52 to 42.76 | 0.73 to 8.98 | front | shelves 45 3/4" along its own wall and 27" along the next; double hanging; 16" deep, 2 shelves over it for a comforter and a pillow |
| Closet shelving | 17.63 to 19.07 | 42.76 to 45.58 | 0 to 8.98 | left | in order from the left as you face it: 11 1/4" long hanging, 18" 3 shelves, 2 for pajamas, over 3 pull-out baskets; 16" deep, rod at 68" |
| Closet shelving | 13.51 to 15.26 | 40.52 to 41.96 | 0 to 8.98 | front | in order from the left as you face it: 18" high rod over an empty shelf, 2 for pants and 1 for shorts; 16" deep, a blanket over the rod |

**Bedroom 3 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet corner, open L shape | 13.51 to 17.32 | 46 to 48.25 | 0.73 to 8.98 | front | shelves 45 3/4" along its own wall and 27" along the next; double hanging; 16" deep, 2 shelves over it for a comforter and a pillow |
| Closet shelving | 13.51 to 14.95 | 48.25 to 51.07 | 0 to 8.98 | right | in order from the left as you face it: 18" 3 shelves, 2 for pajamas, over 3 pull-out baskets, 11 1/4" long hanging; 16" deep, rod at 68" |
| Closet shelving | 17.32 to 19.07 | 46 to 47.45 | 0 to 8.98 | front | in order from the left as you face it: 18" high rod over an empty shelf, 2 for pants and 1 for shorts; 16" deep, a blanket over the rod |

### Basement

**Rec room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Media console with a TV | 0.96 to 2.39 | 6.6 to 12.7 | 0 to 6.11 | right | 6'-1" wide, 75" TV on the wall |
| Sofa | 11.92 to 15.2 | 5.38 to 13.92 | 0 to 2.83 | left | 8'-6" x 3'-3", 3 seats, mushroom |
| Round swivel chair | 6.88 to 9.34 | 3.28 to 5.92 | 0 to 2.33 | right (70°) |  |
| Coffee table | 7.45 to 9.35 | 7.9 to 11.4 | 0 to 1.38 | front |  |
| Side table with a lamp | 13.7 to 15.1 | 13.75 to 15.15 | 0 to 3.21 | front |  |
| Foosball table | 22.78 to 26.42 | 9.8 to 14.6 | 0 to 3.04 | right |  |
| Sewing table with a pegboard | 30 to 32 | 35.82 to 39.95 | 0 to 6.78 | left |  |
| Desk chair | 28.05 to 30.1 | 36.44 to 38.45 | 0 to 3.5 | right | cream boucle |
| Dress form | 30.4 to 31.7 | 33.94 to 35.66 | 0 to 5.36 | left |  |
| Haircut shelf | 30.8 to 31.99 | 28.05 to 32.77 | 2.42 to 5.75 | left |  |
| Mirror | 31.9 to 31.99 | 28.75 to 31.25 | 3.5 to 6.8 | left | 2'-6" wide, from 3'-6" to 6'-9 1/2" up |
| Barber chair | 27.3 to 30.5 | 28.05 to 31.95 | 0 to 4.16 | right |  |
| Bench | 13.6 to 17.6 | 38.65 to 40.05 | 0 to 1.6 | rear | 4'-0" wide, leather |

**Game area**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Round card table | 21.08 to 25.12 | -3.27 to 0.77 | 0 to 2.62 | front |  |
| Chair | 23.74 to 25.88 | -0.61 to 1.53 | -0.01 to 3.02 | rear left | leather |
| Chair | 23.74 to 25.88 | -4.03 to -1.89 | -0.01 to 3.02 | front left | leather |
| Chair | 20.32 to 22.46 | -4.03 to -1.89 | -0.01 to 3.02 | front right | leather |
| Chair | 20.32 to 22.46 | -0.61 to 1.53 | -0.01 to 3.02 | rear right | leather |
| Bookcase | 16.1 to 17.14 | -3.4 to 0.2 | 0 to 6.5 | right | 3'-7" wide, 6'-6" high, 5 rows |

**Bedroom 5**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Two-tier ceiling light | 37.57 to 40.33 | 8.02 to 10.78 | 7.5 to 8.96 | front |  |
| Bed | 37.64 to 42.96 | 0.96 to 8.16 | 0 to 4.3 | front | mattress 5'-0" x 6'-8"; cover cream |
| Nightstand | 36.1 to 37.6 | 0.97 to 2.37 | 0 to 3.38 | front |  |
| Nightstand | 43 to 44.5 | 0.97 to 2.37 | 0 to 3.38 | front |  |
| Bench | 38.3 to 42.3 | 7.85 to 9.25 | 0 to 1.6 | rear | 4'-0" wide |
| Love seat | 47.38 to 51.82 | 5.64 to 8.42 | 0 to 2.83 | rear | 4'-5" x 2'-9", 2 seats, cream boucle |
| Desk | 47.76 to 51.43 | 0.95 to 2.71 | 0 to 3.55 | front | 3'-8" x 1'-9 1/2", drawers on the right as you face it |
| Desk chair | 48.59 to 50.6 | 2.41 to 4.46 | 0 to 3.5 | rear | mushroom |

**Bedroom 5 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet corner, open L shape | 32.41 to 36.69 | 19.41 to 21.82 | 0 to 8.98 | rear | shelves 51 1/4" along its own wall and 29" along the next; double hanging; 16" deep |
| Closet shelving | 32.41 to 33.74 | 18.17 to 19.41 | 0 to 8.98 | right | in order from the left as you face it: 12" shoe shelves; 16" deep |
| Closet shelving | 36.69 to 44.05 | 20.38 to 21.82 | 0 to 8.98 | rear | in order from the left as you face it: 24" 4 shelves over 3 baskets, 59 3/4" long hanging for dresses; 16" deep, rod at 68" |
| Closet shelving | 44.05 to 45.5 | 20.38 to 21.82 | 0 to 8.28 | rear | in order from the left as you face it: 14 1/2" double hanging; 16" deep |

**Bath 5**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Toilet | 1.64 to 3.16 | 31.68 to 33.86 | 0 to 2.56 | front |  |
| Vanity | 3.93 to 7.11 | 31.67 to 33.53 | 0 to 7.18 | front | 3'-1 1/2" x 1'-9"; in order from the left as you face it: 24" sink, 12" drawers |
| Tub and shower in one | 0.92 to 7.1 | 37.37 to 40.35 | 0 to 9 |  | 6'-2" x 2'-8"; tub 60" x 32" x 19" at the end with the head, then a ledge 14 1/4" long; glass: 30" on the tub's rim from the head's wall, then a door 29 1/2" wide, and more over the ledge; tile: left, right, front; head at 7.1, 38.72; bottle niche at 5.2, 40.05 |
| Towel hook | 0.92 to 1.14 | 34.95 to 35.65 | 2.54 to 5.08 | right | 5'-0" up |
| Toilet paper holder | 0.92 to 1.38 | 33.54 to 34.13 | 1.77 to 2.36 | right | 26" up |

**Closet under the stairs**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 7.6 to 8.97 | 26.74 to 31.24 | 0 to 6.3 | right | in order from the left as you face it: 51" open shelves; 16" deep |
| Wall lamp | 10.23 to 10.57 | 30.77 to 31.23 | 5.4 to 6 | rear | 5'-8 1/2" up |

**Storage and furnace room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Furnace | 27.75 to 29.8 | 48.01 to 50.96 | 0 to 8.4 | rear |  |
| Water heater | 22.92 to 24.68 | 48.72 to 50.55 | 0 to 8.4 | front |  |
| Electric panel | 0.94 to 1.34 | 45 to 47.8 | 2.6 to 8.4 | right |  |
| Floor drain | 24.5 to 25.1 | 47.6 to 48.2 | 0 to 0.01 | front |  |
| Sump pit | 1.5 to 3.1 | 49 to 50.6 | 0 to 8.4 | front |  |
| Internet panel for the fiber | 0.94 to 1.56 | 41.1 to 44.1 | 2.9 to 8.9 | right |  |
| Storage shelves, 18 ft | 4.4 to 22.4 | 49.36 to 51.06 | 0 to 7.01 | rear |  |

### Outside

Heights here are above the first floor.

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Porch chair | 2.1 to 4.2 | 52.43 to 54.54 | -0.51 to 2.71 | front |  |
| Porch chair | 5.8 to 7.9 | 52.43 to 54.54 | -0.51 to 2.71 | front |  |
| Small slatted table | 4.38 to 5.62 | 52.76 to 53.98 | -0.5 to 1.1 | front |  |
| Porch chair | 25.05 to 27.15 | 52.43 to 54.54 | -0.51 to 2.71 | front |  |
| Porch chair | 28.75 to 30.85 | 52.43 to 54.54 | -0.51 to 2.71 | front |  |
| Small slatted table | 27.33 to 28.57 | 52.76 to 53.98 | -0.5 to 1.1 | front |  |
| Round table, 30" | 5.22 to 7.78 | -2.68 to -0.12 | -1.92 to 0.5 | front |  |
| Armchair | 3.2 to 5.16 | -2.24 to -0.36 | -1.93 to 1.03 | rear |  |
| Armchair | 7.84 to 9.8 | -2.24 to -0.36 | -1.93 to 1.03 | rear |  |
| Gas grill | 0.75 to 5.45 | -13.29 to -11.26 | -1.93 to 2.05 | front |  |
| Portable fire pit, 20" across, unlit | 12.74 to 14.66 | -12.34 to -10.66 | -1.93 to -0.51 | front |  |
| Cedar shoe bench | 13.66 to 15.03 | -4.98 to -3.02 | -1.93 to -0.43 | left |  |
| Electric heater, set into the porch ceiling | 3.95 to 9.05 | -3.84 to -3.16 | 8.89 to 8.96 | front |  |
| Electric heater, set into the porch ceiling | 2.45 to 7.55 | 54.06 to 54.74 | 8.89 to 8.96 | front |  |
| Electric heater, set into the porch ceiling | 25.4 to 30.5 | 54.06 to 54.74 | 8.89 to 8.96 | front |  |
| Garbage can | 56.12 to 58.39 | 15.35 to 17.45 | -1.93 to 1.43 | right |  |
| Recycling can | 56.12 to 58.39 | 13.13 to 15.23 | -1.93 to 1.43 | right |  |
| Yard waste can | 56.12 to 58.39 | 10.91 to 13.01 | -1.93 to 1.43 | right |  |
| Firewood rack with a roof | 63.24 to 64.76 | 22.93 to 31.11 | -1.93 to 2.3 | left |  |
| Cedar ball locker with a roof and a front of elastic cords | 56.04 to 58.06 | 0.08 to 2.12 | -1.93 to 2.57 | right |  |

<!-- /data -->

Other options move the furniture of a room with its walls but keep the arrangement.

## 19. Appliances and chosen products

Positions are in plan feet, z from the first floor, with 0.06 ft of margin added on every side. A click on an appliance in the page opens a card with its model and link.

<!-- data:appliances -->

| `id` | Model | Page | x | y | z |
| --- | --- | --- | --- | --- | --- |
| `dishDrawers` | Fisher & Paykel DD24DT4DX2 Dish drawers | https://www.fisherpaykel.com/us/dishwashing/built-in/series-9-contemporary-tall-double-dishdrawer-dishwasher-dd24dt4dx2-85754.html | 36.31 to 38.44 | 0.88 to 3.26 | 0.29 to 2.93 |
| `dishRack` | Jouzevic B0D8VJK817 Dish rack | https://www.amazon.com/dp/B0D8VJK817 | 37.17 to 38.7 | 0.96 to 2.08 | 2.96 to 3.98 |
| `cooktop` | Wolf CI36560T/S Induction cooktop | https://www.subzero-wolf.com/products/36-transitional-induction-cooktop-5610769/5610769 | 36.72 to 38.59 | 9.61 to 12.73 | 2.95 to 3.11 |
| `freezer` | Sub-Zero DEC3650FI Freezer | https://www.subzero-wolf.com/products/36-designer-column-freezer-with-ice-maker-panel-ready-5311105-69723d8536c5053712757ef75d22951a/5311105-69723d8536c5053712757ef75d22951a | 29.75 to 32.87 | 19.24 to 21.9 | 0.29 to 7.08 |
| `fridge` | Sub-Zero DEC3650R Refrigerator | https://www.subzero-wolf.com/products/36-designer-column-refrigerator-panel-ready-5311108-cdb6befb8690b057e9c7dd9f919294c5/5311108-cdb6befb8690b057e9c7dd9f919294c5 | 32.81 to 35.93 | 19.24 to 21.9 | 0.29 to 7.08 |
| `speedOven` | Thermador MC30WP Speed oven | https://www.thermador.com/us/en/mkt-product/ovens/speed-ovens/MC30WP | 36 to 38.62 | 19.04 to 21.9 | 3.49 to 5.24 |
| `steamOven` | Thermador PODS301B Steam oven | https://www.thermador.com/us/en/mkt-product/ovens/steam-ovens/PODS301B | 36 to 38.62 | 19.04 to 21.9 | 1.31 to 3.59 |
| `waterTap` | InSinkErator FHC3010 Hot and cold water tap | https://www.insinkerator.com/en-us/shop/insinkerator/insinkerator-sku-45394-ise | 48.08 to 48.64 | 1.03 to 1.63 | 2.94 to 3.82 |
| `dishwasher` | GE Profile PDP715SYVFS Dishwasher | https://www.geappliances.com/appliance/GE-Profile-ENERGY-STAR-Fingerprint-Resistant-Top-Control-Stainless-Interior-Dishwasher-with-Microban-Antimicrobial-Technology-PDP715SYVFS | 49.04 to 51.16 | 0.87 to 3.15 | 0.29 to 2.93 |
| `blender` | Breville Super Q Blender | https://www.breville.com/en-us/product/bbl920 | 39.17 to 39.97 | 0.92 to 1.91 | 2.94 to 4.56 |
| `airFryer` | Ninja AF101 Air fryer | https://www.sharkninja.ca/ninja-air-fryer/AF101C.html | 39.99 to 41.03 | 0.92 to 2.17 | 2.94 to 4.17 |
| `riceCooker` | Zojirushi NS-ZCC10 Rice cooker | https://store.zojirushi.com/products/nszcc | 41.04 to 42 | 0.92 to 2.13 | 2.94 to 3.74 |
| `robot` | Roborock Saros 20 Robot vacuum and mop | https://us.roborock.com/products/roborock-saros-20 | 53.03 to 54.4 | 7 to 8.68 | -0.06 to 1.66 |
| `vacuum` | Shark Navigator Lift-Away Vacuum | https://www.sharkninja.com/shark-navigator-lift-away-deluxe-upright-vacuum/NV360.html | 41.43 to 42.51 | 7.3 to 8.68 | -0.06 to 3.86 |
| `wetMop` | Bissell CrossWave Wet mop vacuum | https://www.bissell.com/en-us/product/bissell-crosswave-allinone-multisurface-wet-dry-vac-1785A.html | 40.32 to 41.45 | 7.64 to 8.68 | -0.06 to 3.9 |
| `washTower` | LG WKE100HVA WashTower Washer and dryer | https://www.lg.com/us/washers-dryers/lg-wke100hva-washtower | 20.27 to 22.93 | 35.52 to 37.89 | -0.01 to 6.26 |
| `washer` | GE Profile PFW955SPWDS Washer | https://www.geappliances.com/appliance/GE-Profile-5-5-cu-ft-Capacity-Smart-Front-Load-ENERGY-STAR-Steam-Washer-with-UltraFresh-Vent-System-and-Smart-Wash-Smart-Rinse-PFW955SPWDS | 44.71 to 47.17 | 25.36 to 28.33 | 10.26 to 13.64 |
| `dryer` | GE Profile PFD95ESPWDS Dryer | https://www.geappliances.com/appliance/GE-Profile-ENERGY-STAR-7-8-cu-ft-Capacity-Smart-Front-Load-Electric-Dryer-with-Steam-and-Sanitize-Cycle-PFD95ESPWDS | 47.08 to 49.54 | 25.36 to 28.33 | 10.26 to 13.64 |
| `robot2` | Roborock Saros 20 Robot vacuum and mop | https://us.roborock.com/products/roborock-saros-20 | 41.64 to 43.02 | 25.24 to 26.92 | 10.21 to 11.93 |

<!-- /data -->

Other products the owner chose or that the sizes come from:

| Use | Product |
| --- | --- |
| Kitchen and prep kitchen faucets | Delta Essa 9113T-DST, Venetian Bronze 9113T-RB-DST |
| Vanity, powder room and Baths 2 to 4 | Altair Gavino 36", 557036-LB-GW-NM |
| Door levers | Baldwin Tube, contemporary round plate (PS.TUB.CRR), in bronze |
| Closet baskets | Rev-A-Shelf CB-241411CR, 24" x 14" x 11" |
| Guest closet baskets | five Rev-A-Shelf CB-181407CR-1, 18" x 14" x 7" |
| Bedroom 2 closet baskets | four Rev-A-Shelf CB-181407CR-1, 18" x 14" x 7", and one CB-181411CR-1, 18" x 14" x 11" |
| Mud room baskets | five Rev-A-Shelf CB-181611CR-1, 18" x 16" x 11" |
| Kids' desks, in the kids study and Bedrooms 2 to 4 | IKEA RELATERA 495.528.63, white, 35 3/8" x 23 5/8", 39 3/4" wide with its crank, 25 5/8" to 42 1/2" high |
| Library desk, rear | IKEA IDASEN 892.810.11, 63" x 31 1/2" |
| Library desk, left | 72" x 30" sit/stand top, such as UPLIFT V2, three 27" monitors |
| Master tub | Kohler Archer K-1123 size, 60" x 32" x 19" |
| Steam generator | none chosen; 10 to 15 kW size for about 245 cu ft. The Appliances page has the 10 kW MrSteam MSSUPER1R as a sample |
| Firewood rack | Anleolife 8 ft rack with a roof |
| Windows | Andersen 100 Series look |

## 20. Styles

**Roofing, walls and single choices**

<!-- data:roofing -->

| Group | Choices (`id` name) |
| --- | --- |
| Roofing (`roofing`) | `shingles` Shingles, `metal` Standing seam metal, `low` Shingles, metal on the low roofs |
| Right dormer roof (`rightRoof`) | `upright` Upright back, `past` Ridge 2 ft past the top, `sloped` Sloped back, `through` Ridge through to the rear, `raised` Steeper roof behind it, `level` Level with the roof behind it |
| Walls (`siding`) | `brick` Brick, `lap` Lap siding, `batten` Board and batten |
| Fireplace (`fireplace`) | `ledge` Honey stacked stone, oak mantel, `brown` Dark brown stone, oak mantel, `ash` Light gray stacked stone, white mantel, `quartzStone` White quartz strips, oak mantel, `charcoal` Charcoal slate strips, walnut mantel, `rustic` Rust and gray stone, walnut mantel, `field` Gray fieldstone, oak mantel, `tanField` Tan and brown fieldstone, oak mantel, `paleField` White fieldstone, oak mantel, `river` Round river rock, oak mantel, `flag` Buff flagstone, walnut mantel, `travertine` Travertine blocks, bronze trim, `limestone` Rough cream limestone blocks, `ashlar` Gray cut stone in mixed sizes, white mantel, `sandstone` Red sandstone in mixed sizes, walnut mantel, `bluestone` Long bluestone planks, oak mantel, `slab` Quartzite slab and oak slats, `marble` White marble and walnut, `grayMarble` Gray marble, mirrored in the middle, `black` Black marble with gold veins, brass trim, `greenMarble` Dark green marble, brass trim, `veined` Gray soapstone with white veins, walnut shelf, `granite` Gray granite, `onyx` Honey onyx, bronze trim, `brick` Warm red brick, oak mantel, `whiteBrick` Whitewashed brick, oak mantel, `plaster` Cream plaster, long stone hearth, `hood` White plaster with a curved hood, `concrete` Concrete panels, steel shelf, `sageTile` Sage green upright tile, oak mantel, `herringbone` White marble herringbone, bronze trim, `white` White woodwork and marble, `green` Dark green woodwork, black marble, `shiplap` White shiplap and slate, oak mantel, `walnut` Walnut panels over black stone, `slats` Oak slats over black stone |
| Living room seating (`seating`) | `rear` L, short side at the back windows, `front` L, short side at the piano, `small` Small L and an armchair, `chaiseRear` Chaise at the back windows, `chaiseFront` Chaise at the piano, `ushape` U-shaped, `long` One long sofa, `chairs` Sofa and two armchairs, `love` Sofa and love seat, `facing` Two sofas facing each other, `curved` Curved sofa, `round` Four armchairs |
| Master bedroom sitting area (`sitting`) | `sectional` Small sectional, `hotel` Two armchairs, bed bench and TV console, `foot` Love seat facing the TV, `vanity` Vanity desk and reading chair, `lounge` Sofa and two armchairs, `library` Bookcases and two reading chairs, `corner` Love seat and an armchair, `chaise` Chaise and a bed bench, `view` Two armchairs at the windows, `den` Sofa facing the TV, `movie` Love seat facing the TV, `nook` Two armchairs and a bed bench, `open` Open floor |
| Dining room chandelier (`chandelier`) | `shades` Brass bar with shades, `globes` Brass bar with glass globes, `domes` Three brass domes, `drum` Fabric drum, `candles` Bronze candle ring, `lantern` Bronze lantern box, `beads` Beaded basket, `branches` Brass branches with glass balls, `rings` Two slim light rings |
| Office doors (`officeDoor`) | `swing` Swinging doors, `swingOut` Swinging doors, outward, `pocket` Pocket doors, `pulls` Pocket doors with handles, `swingGrid` Swinging doors, grid, `swingOutGrid` Swinging doors, outward, grid, `pocketGrid` Pocket doors, grid, `pullsGrid` Pocket doors with handles, grid |
| Powder room window (`powderWindow`) | `tallMost` Tall, frosted up to the top row, `tall` Tall, lower half frosted, `tallFade` Tall, frost fading out in stripes, `tallRibs` Tall, lower half ribbed glass, `tallAll` Tall, all frosted, `wide` Wide, lower part frosted, `wideAll` Wide, all frosted, `small` Small, lower part frosted, `smallAll` Small, all frosted, `smallClear` Small, clear glass |
| Front porch chairs (`porchChairs`) | `slats` Black metal with wood slats, `hoop` Black metal, round back, `curved` Curved slats on black hoops, `spindle` Tall spindle back, `cross` X back, `plank` Modern wide boards, `adirondack` Upright Adirondack, `fan` Low Adirondack, round back, `club` Deep club chairs |
| Floor tile (`floorTile`, for every tiled floor) | `square` Light gray squares, `marble` White marble, large, `limestone` Warm limestone, large, `travertine` Travertine, 12" x 24", `slate` Charcoal slate, 12" x 24", `linear` Gray with fine lines, 12" x 24", `terrazzo` Terrazzo, `checker` Black and white checkerboard, `checkerSoft` Taupe and cream checkerboard, `herringbone` White marble herringbone, `basket` Marble basketweave, `octagon` White octagons, black dots, `cementBlue` Patterned cement, blue, `cementGray` Patterned cement, gray, `hexSmall` Small white hexagons, `hexLarge` Large gray hexagons, `penny` White penny rounds, `green` Handmade green squares, `wood` Wood look planks, `terracotta` Terracotta squares, `terracottaHex` Terracotta hexagons, `brick` Brick herringbone |
| Tiled rooms (each is `same`, or has a floor tile of its own) | `tileGuest` Guest bath, `tileMud` Mud room, `tileMaster` Master bath, `tileBath2` Bath 2, `tileBath3` Bath 3, `tileBath4` Bath 4, `tileLaundry` Laundry, `tileBasement` Bath 5 |
| Outside lights (`lightStyle`) | `lantern` Large lantern, `square` Large square lantern, `tube` Shines up and down, `barn` Barn light, `small` Small lantern |
| House number (`numberPlace`) | `none` None, `door` Above the front door, `beside` Beside the front door, `arch` On the porch arch, `column` On a porch column, `garage` Above the garage doors, `between` Between the garage doors, `light` Under the garage light, `post` Stone post by the walk |
| Column size (`columnSize`) | `regular` Regular (x1), `large` Large (x1.25), `grand` Grand (x1.5) |

<!-- /data -->

"Low" roofing is standing seam metal on the low roofs only. Seams are 16" apart. The stone base ends level with the first floor.

**Front doors** (`frontDoor`)

<!-- data:frontDoors -->

| Group | Choices (`id` name) |
| --- | --- |
| Arched pair | `arched` Six panes over a panel, `tall` Tall glass, ten panes, `iron` Iron scrolls over glass, `strapped` Upright planks, iron straps, `solid` Raised panels, no glass |
| Square pair | `panes` Six panes over a panel, `slim` Slim frames, tall glass, `panels` Three raised panels, no glass, `planks` Wide planks, long handles |
| One door between side windows | `craftsman` Three panes over tall panels, `half` Half glass over two panels, `modern` Wide planks, narrow glass, `full` One tall pane |
| Shorter pair under an arched window | `drawn` Arched glass, eight panes, `transom` Six panes over a panel |

<!-- /data -->

**Garage doors** (`garageDoor`)

<!-- data:garageDoors -->

| Group | Choices (`id` name) |
| --- | --- |
| Carriage house | `arched` Arched windows, `crossbuck` X braces, `braced` Slanted braces, `boards` Upright boards, `chevron` Slanted boards, `tall` Tall panels, `herringbone` Herringbone boards, `eyebrow` An arch over each door, `french` Tall windows, `solid` Upright boards, no windows, `doublex` Double X braces, no windows |
| Classic | `raised` Raised panels, `long` Long raised panels, `sunburst` Sunburst windows, `shaker` Shaker panels, `plain` Plain, `bead` Beadboard panels, `diamond` Diamond windows, `rounded` Rounded windows, `closed` Raised panels, no windows |
| Modern | `planks` Wide planks, `slats` Narrow slats, `ribs` Upright ribs, `side` Windows down the side, `glass` All glass, `frosted` All frosted glass, `half` Glass over planks, `ribbon` One long window, `middle` Windows down the middle, `stepped` Stepped windows, `flat` Flat, no windows, `striped` Black metal stripes, no windows, `louvers` Louvers, no windows, `checkered` Checkered, no windows |

<!-- /data -->

**Porch columns** (`columnStyle`)

<!-- data:columns -->

| Group | Choices (`id` name) |
| --- | --- |
| Square | `groove` Recessed center, `square` Plain, `panels` Panels, `flutes` Fluted, `pedestal` On a paneled base |
| Round | `round` Smooth, `roundFlutes` Fluted, `scrolls` Fluted with scrolls, `turned` Turned, `twist` Spiral |
| Craftsman | `taperBrick` Tapered on brick, `taperStone` Tapered on stone, `twin` Two posts on stone, `squareBrick` Square on brick, `squareStone` Square on stone |
| Timber | `timber` Timber post, `braces` Straight braces, `curves` Curved braces, `cluster` Four posts |
| Masonry | `brick` Brick, `bands` Brick with stone bands, `stone` Stone |
| Modern | `steel` Slim posts, `frame` Open frame, `slats` Slats |

<!-- /data -->

**Outside window trim** (`windowTrim`), on every window outside the front gables and on the side and back doors

<!-- data:windowTrims -->

| Group | Choices (`id` name) |
| --- | --- |
| Brick | `none` Plain brick wall, no trim, `soldier` Upright bricks, `edge` One row of bricks on edge, `double` Two rows of bricks on edge, `fan` Fanned bricks, `arch` Low brick arch, `stepped` Upright bricks with a stepped cap, `frame` Bricks all around, `longFrame` Long bricks all around |
| Brick and stone | `key` Upright bricks, stone keystone, `fanKey` Fanned bricks, stone keystone, `stoneSill` Upright bricks, stone sill, `blocks` Upright bricks, stone end blocks, `archKey` Brick arch, stone keystone |
| Stone | `lintel` Plain stone, `slim` Slim stone, `stoneKey` Stone with a keystone, `voussoir` Fanned stone blocks, `cap` Stone with a stepped cap, `joints` Separate stone blocks, `surround` Stone all around, `quoin` Stone all around, stepped sides, `sill` Stone sill only |
| Painted trim | `flat` Flat boards, `craftsman` Craftsman, `crown` Crown, `dentil` Crown with dentils, `peak` Low peak, `layered` Layered frame |
| Timber | `beam` Timber beam, `strapped` Timber beam with iron straps, `timber` Timber all around |
| Metal | `steel` Steel beam, `box` Thin metal frame, `ledge` Thin metal ledge |

<!-- /data -->

**Cabinet hardware** (`hardware`)

<!-- data:hardware -->

| Group | Choices (`id` name) |
| --- | --- |
| Simple | `arch` Arched pulls, `square` Square pulls, `bar` Bar pulls, `cup` Cup pulls and knobs, `knob` Round knobs, `squareKnob` Square knobs, `recessed` Recessed pulls, `edge` Edge pulls, `none` No handles, push to open |
| Fancy | `rope` Twisted rope pulls, `fluted` Fluted pulls, `knurled` Knurled pulls, `bamboo` Bamboo pulls, `leaf` Leaf pulls, `french` French scroll pulls, `deco` Art deco pulls, `plate` Pulls on backplates, `bail` Antique drop pulls, `ring` Ring pulls, `shell` Seashell pulls, `glass` Glass and bronze pulls, `crystal` Crystal knobs, `porcelain` Porcelain knobs, `flower` Flower knobs |

<!-- /data -->

**Door handles** (`doorHandles`)

<!-- data:doorHandles -->

| Group | Choices (`id` name) |
| --- | --- |
| Round plate | `tube` Round lever, round plate, `bent` Bent round lever, round plate, `knurled` Knurled lever, round plate, `wave` Curved lever, round plate, `flat` Flat lever, round plate |
| Square plate | `square` Flat lever, square plate, `squareTube` Round lever, square plate, `squareWave` Curved lever, square plate |
| Long plate | `longTube` Round lever, long plate, `longWave` Curved lever, long plate, `longFlat` Flat lever, long square plate |

<!-- /data -->

**Dormer walls**

<!-- data:dormerWalls -->

| Group | `id` name |
| --- | --- |
| Stucco | `stucco` Smooth stucco, `stuccoBoards` Stucco with vertical wood trim, `tudor` Stucco with Tudor timbers, `straightTudor` Stucco with straight timbers |
| Wood | `woodVertical` Vertical wood boards, `woodHorizontal` Horizontal wood boards, `woodBattens` Wood board and batten, `shakes` Wood shakes |
| Fiber cement | `lap` Lap siding, `battens` Board and batten, `square` Straight shingles, `round` Fish scale shingles, `point` Diamond shingles |
| Cement panel | `panels` Cement panels, open joints, `panelStrips` Cement panels, trim strips |
| Stone | `cut` Cut stone, `ledge` Stacked ledgestone, `field` Fieldstone, `slabs` Smooth stone blocks |
| Brick | `brick` Brick, `longBrick` Long thin brick, `endBrick` Stacked upright brick |
| Metal | `seams` Standing seam metal, `flatlock` Flat metal panels, staggered, `lozenge` Metal diamonds, `corrugated` Corrugated metal, `metalPanels` Large metal panels, `steel` Weathered steel panels, `printed` Wood-look aluminum, horizontal, `printedUp` Wood-look aluminum, vertical |
| Slate and tile | `slate` Slate shingles, `slateRound` Fish scale slate, `terracotta` Terracotta panels, `glazed` Glazed tile, `porcelain` Large porcelain panels |
| Vinyl and composite | `vinylLap` Vinyl lap siding, `vinylBattens` Vinyl board and batten, `vinylShakes` Vinyl shakes, `vinylRound` Vinyl fish scales, `composite` Composite boards, vertical |

<!-- /data -->

**Dormer details.** `same` keeps the walls of the dormer above the garage.

<!-- data:dressing -->

| Part | Name | Choices |
| --- | --- | --- |
| `decor` | Gable decoration | `none` None, `truss` Timber truss, `arch` Arched timber truss, `sunburst` Sunburst, `vent` Louvered vent, `louver` Narrow vent, `pane` Narrow window, `slot` Tall vent, left dormer only, `slots` Tall vents, `round` Round window, `star` Star |
| `eaves` | Under the gable eaves | `none` Plain, `brackets` Timber brackets, `dentils` Dentil blocks, `scallops` Scalloped edge |
| `band` | Band below the gable | `third` Dormer above the garage only, `all` All dormers, `none` None |
| `corners` | Corners | `none` Plain, `boards` Corner boards, `quoins` Corner blocks |
| `window` | Window trim | `plain` Plain, `surround` Stone all around, `quoin` Stone all around, stepped sides, `keystone` Keystone, `voussoir` Fanned stone blocks, `cap` Stone with a stepped cap, `joints` Separate stone blocks, `lintel` Plain stone above and below, `slim` Slim stone above and below, `sill` Stone sill only, `flat` Flat boards, `craftsman` Craftsman, `crown` Crown, `dentil` Crown with dentils, `peak` Low peak, `pediment` Pediment, `layered` Layered frame, `beam` Heavy beam, `strapped` Heavy beam with iron straps, `timber` Heavy beam and posts, `box` Thin raised frame, `ledge` Thin ledge |
| `shutters` | Shutters | `none` None, `louvered` Louvered, `paneled` Paneled, `planks` Board and batten |

<!-- /data -->

**Dormer looks,** each a complete set of the choices above

<!-- data:looks -->

| Group | Look | Choices | Colors |
| --- | --- | --- | --- |
| As on the blueprint | `blueprint` Stone and narrow windows | gable = same, left = same, middle = same, decor = pane, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = cut | walls = Limestone, trim = Same as the roof trim |
| Stucco, wood and fiber cement | `plan` Stucco | gable = same, left = same, middle = same, decor = none, eaves = none, band = third, corners = none, window = plain, shutters = none, boxes = false, walls = stucco | walls = Linen, trim = suits the walls |
| Stucco, wood and fiber cement | `farmhouse` Modern farmhouse | gable = same, left = same, middle = same, decor = vent, eaves = none, band = all, corners = boards, window = plain, shutters = none, boxes = false, walls = battens | walls = Bright white, trim = Bright white |
| Stucco, wood and fiber cement | `craftsman` Craftsman | gable = shakes, left = same, middle = same, decor = truss, eaves = brackets, band = all, corners = boards, window = craftsman, shutters = none, boxes = false, walls = lap | walls = Sage, gable = Cedar, trim = Soft white |
| Stucco, wood and fiber cement | `tudor` Tudor | gable = same, left = same, middle = same, decor = none, eaves = brackets, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = tudor | walls = Soft white, trim = Dark walnut |
| Stucco, wood and fiber cement | `lodge` Mountain lodge | gable = woodVertical, left = same, middle = same, decor = arch, eaves = brackets, band = all, corners = none, window = craftsman, shutters = none, boxes = false, walls = ledge | walls = Warm gray blend, gable = Cedar, trim = Walnut |
| Stucco, wood and fiber cement | `hill` Texas hill country | gable = woodBattens, left = same, middle = same, decor = star, eaves = none, band = all, corners = none, window = craftsman, shutters = planks, boxes = false, walls = cut | walls = Limestone, gable = Honey oak, trim = Walnut, shutters = Walnut |
| Stucco, wood and fiber cement | `coastal` Coastal | gable = same, left = same, middle = same, decor = round, eaves = none, band = all, corners = boards, window = craftsman, shutters = paneled, boxes = true, walls = shakes | walls = Silver gray, trim = Bright white, shutters = Slate blue |
| Stucco, wood and fiber cement | `victorian` Victorian | gable = round, left = same, middle = same, decor = sunburst, eaves = scallops, band = all, corners = boards, window = pediment, shutters = none, boxes = false, walls = lap | walls = Dusty blue, gable = Pale yellow, trim = Soft white |
| Stucco, wood and fiber cement | `french` French country | gable = same, left = same, middle = same, decor = round, eaves = dentils, band = all, corners = quoins, window = keystone, shutters = louvered, boxes = true, walls = stucco | walls = Cream, trim = Soft white, shutters = Dusty blue |
| Stucco, wood and fiber cement | `modern` Modern | gable = woodHorizontal, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = panels | walls = Charcoal, gable = Natural pine, trim = Black |
| Stucco, wood and fiber cement | `nordic` Nordic | gable = same, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = woodVertical | walls = Charred black, trim = Black |
| No repainting: stone and brick | `limestone` Limestone manor | gable = same, left = same, middle = same, decor = round, eaves = none, band = all, corners = quoins, window = keystone, shutters = none, boxes = false, walls = slabs | walls = Limestone, trim = Limestone |
| No repainting: stone and brick | `ranch` Hill country stone and bronze | gable = seams, left = same, middle = same, decor = none, eaves = none, band = all, corners = none, window = craftsman, shutters = none, boxes = false, walls = cut | walls = Hill country blend, gable = Dark bronze, trim = Dark bronze |
| No repainting: stone and brick | `alpine` Ledgestone and copper | gable = seams, left = same, middle = same, decor = none, eaves = none, band = all, corners = none, window = plain, shutters = none, boxes = false, walls = ledge | walls = Warm gray blend, gable = Copper, trim = Copper |
| No repainting: stone and brick | `canyon` Rust ledgestone and black metal | gable = metalPanels, left = same, middle = same, decor = truss, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = ledge | walls = Rust blend, gable = Black, trim = Black |
| No repainting: stone and brick | `cottage` Fieldstone cottage | gable = slate, left = same, middle = same, decor = round, eaves = none, band = all, corners = none, window = keystone, shutters = none, boxes = false, walls = field | walls = Warm gray blend, gable = Gray blend, trim = Limestone |
| No repainting: stone and brick | `granite` Granite and zinc | gable = flatlock, left = same, middle = same, decor = none, eaves = none, band = all, corners = none, window = plain, shutters = none, boxes = false, walls = slabs | walls = Granite gray, gable = Zinc gray, trim = Zinc gray |
| No repainting: stone and brick | `matching` Brick to match the house | gable = same, left = same, middle = same, decor = none, eaves = dentils, band = all, corners = none, window = keystone, shutters = none, boxes = false, walls = brick | walls = Same as the house, trim = Same as the roof trim |
| No repainting: stone and brick | `georgian` House brick and limestone | gable = slabs, left = same, middle = same, decor = round, eaves = none, band = all, corners = quoins, window = keystone, shutters = none, boxes = false, walls = brick | walls = Same as the house, gable = Limestone, trim = Limestone |
| No repainting: stone and brick | `whiteBrick` White brick, black trim | gable = same, left = same, middle = same, decor = vent, eaves = none, band = none, corners = none, window = craftsman, shutters = paneled, boxes = false, walls = brick | walls = White, trim = Black, shutters = Black |
| No repainting: stone and brick | `longBrick` Long charcoal brick | gable = printed, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = longBrick | walls = Charcoal, gable = Honey oak, trim = Black |
| No repainting: stone and brick | `endBrick` Stacked upright brick | gable = same, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = endBrick | walls = Cream, trim = Dark bronze |
| No repainting: metal | `industrial` Industrial | gable = same, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = seams | walls = Dark bronze, trim = Same as the walls |
| No repainting: metal | `whiteMetal` White metal farmhouse | gable = same, left = same, middle = same, decor = vent, eaves = none, band = all, corners = none, window = craftsman, shutters = none, boxes = false, walls = seams | walls = White, trim = Bright white |
| No repainting: metal | `zinc` Zinc panels | gable = same, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = flatlock | walls = Zinc gray, trim = Charcoal |
| No repainting: metal | `diamonds` Zinc diamonds | gable = same, left = same, middle = same, decor = round, eaves = none, band = all, corners = none, window = plain, shutters = none, boxes = false, walls = lozenge | walls = Zinc gray, trim = Zinc gray |
| No repainting: metal | `copper` Copper diamonds | gable = same, left = same, middle = same, decor = none, eaves = none, band = all, corners = none, window = plain, shutters = none, boxes = false, walls = lozenge | walls = Copper, trim = Dark bronze |
| No repainting: metal | `verdigris` Aged copper | gable = same, left = same, middle = same, decor = round, eaves = none, band = all, corners = none, window = craftsman, shutters = none, boxes = false, walls = seams | walls = Aged copper, trim = Limestone |
| No repainting: metal | `corten` Weathered steel | gable = same, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = steel | walls = Rust, trim = Black |
| No repainting: metal | `barn` Corrugated barn | gable = seams, left = same, middle = same, decor = star, eaves = none, band = all, corners = boards, window = plain, shutters = none, boxes = false, walls = corrugated | walls = Silver, gable = Barn red, trim = Charcoal |
| No repainting: metal | `aluminum` Wood-look aluminum | gable = seams, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = printed | walls = Natural pine, gable = Black, trim = Black |
| No repainting: metal | `blackMetal` Black metal and wood look | gable = printedUp, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = metalPanels | walls = Black, gable = Cedar, trim = Black |
| No repainting: slate and tile | `slate` Blue-gray slate | gable = same, left = same, middle = same, decor = none, eaves = none, band = all, corners = none, window = craftsman, shutters = none, boxes = false, walls = slate | walls = Blue gray, trim = Zinc gray |
| No repainting: slate and tile | `storybook` Storybook slate and stone | gable = slateRound, left = same, middle = same, decor = round, eaves = scallops, band = all, corners = quoins, window = keystone, shutters = none, boxes = true, walls = cut | walls = Limestone, gable = Mixed blend, trim = Limestone |
| No repainting: slate and tile | `terracotta` Terracotta | gable = same, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = terracotta | walls = Terracotta, trim = Dark bronze |
| No repainting: slate and tile | `sandTerracotta` Sand terracotta and bronze | gable = metalPanels, left = same, middle = same, decor = none, eaves = none, band = all, corners = none, window = plain, shutters = none, boxes = false, walls = terracotta | walls = Sand, gable = Dark bronze, trim = Dark bronze |
| No repainting: slate and tile | `marble` White marble porcelain | gable = same, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = porcelain | walls = White marble, trim = Black |
| No repainting: slate and tile | `darkMarble` Dark porcelain and wood look | gable = printed, left = same, middle = same, decor = none, eaves = none, band = none, corners = none, window = plain, shutters = none, boxes = false, walls = porcelain | walls = Black marble, gable = Honey oak, trim = Black |
| No repainting: slate and tile | `greenTile` Green glazed tile | gable = same, left = same, middle = same, decor = none, eaves = none, band = all, corners = none, window = plain, shutters = none, boxes = false, walls = glazed | walls = Bottle green, trim = Dark bronze |
| No repainting: vinyl and composite | `vinylFarmhouse` Vinyl farmhouse | gable = vinylShakes, left = same, middle = same, decor = vent, eaves = none, band = all, corners = boards, window = plain, shutters = none, boxes = false, walls = vinylBattens | walls = Bright white, gable = Bright white, trim = Bright white |
| No repainting: vinyl and composite | `vinylCraftsman` Vinyl craftsman | gable = vinylShakes, left = same, middle = same, decor = truss, eaves = brackets, band = all, corners = boards, window = craftsman, shutters = none, boxes = false, walls = vinylLap | walls = Sage, gable = Khaki, trim = Soft white |
| No repainting: vinyl and composite | `vinylCoastal` Vinyl coastal | gable = vinylRound, left = same, middle = same, decor = round, eaves = none, band = all, corners = boards, window = craftsman, shutters = louvered, boxes = false, walls = vinylShakes | walls = Pale blue, gable = Pale gray, trim = Bright white, shutters = Navy |
| No repainting: vinyl and composite | `composite` Composite and stone | gable = composite, left = same, middle = same, decor = none, eaves = none, band = all, corners = none, window = plain, shutters = none, boxes = false, walls = slabs | walls = Light gray, gable = Chestnut, trim = Charcoal |

<!-- /data -->

## 21. Colors

Every color menu has the same paints and woods, after any colors made for that material. Wood shows its grain on wood parts, and is a plain
color on brick, stone, stucco, shingles and paving.

"Pieces" are the bricks, stones or tiles, mixed at random, and "joints" the mortar between them. For porcelain the first piece color is the
slab and the others its veins.

<!-- data:paints -->

**Paint** (47): Bright white #f2f1ed; Soft white #e8e4da; Linen #d9cdb8; Ivory #e6dcc4; Cream #cebea5; Almond #dccfb6; Sand #cdb995; Sandstone #b9a78c; Tan #a08765; Khaki #a2946f; Ochre #b98b45; Light greige #c0bbae; Greige #b5aa9b; Mushroom #a3958a; Taupe #857869; Clay #8f7f6d; Mocha #76604f; Brown #5f4636; Chocolate #4a372c; Dark brown #3a291f; Bronze #564738; Dark bronze #352d26; Pale gray #d3d3d0; Light gray #b8b9b8; Silver #b4b7b9; Medium gray #8d8f90; Slate gray #5f6468; Charcoal #404346; Black #242526; Pale sage #b9bfa9; Sage #8d9880; Olive #69694b; Forest green #36483b; Hunter green #2f4438; Pale blue #b7c5cc; Dusty blue #7f95a3; Slate blue #54697a; Teal #33656a; Navy #29384a; Pale yellow #e3d5a1; Rose #ad8577; Terracotta #b0694b; Copper #9a5a38; Brick red #8c4636; Barn red #7a3029; Deep red #6f2f28; Burgundy #4f2226

**Wood** (29): Dark walnut #43332a; Natural maple #c1ac8d; Natural pine #b39872; White oak #b39a78; Natural oak #9f8463; Golden oak #a17e55; Honey oak #936f48; Teak #896b4c; Natural cedar #936c4f; Cedar #87624a; Knotty alder #7f5d45; Hickory #775b46; Pecan #694c38; Chestnut #644838; Natural walnut #5f4c3f; Walnut #4f3c2f; Black walnut #322924; Espresso #2c231e; Ebony #211c19; Natural cherry #835746; Redwood #72493d; Cherry #673d33; Red mahogany #5a3229; Mahogany #502e26; Rosewood #3e2623; Driftwood #8f8170; Silver gray #a3a19b; Weathered gray #7b7873; Charred black #302e2d

<!-- /data -->

**House colors.** A wood listed here has a shade of its own for that surface.

<!-- data:colors -->

| List | First color, the default | Colors of its own, besides the shared ones |
| --- | --- | --- |
| windowTrim | Suits the style | Suits the style; Same as roof trim #f0ede3; Limestone #baa88c; Pale limestone #d6cbb5; Sandstone #bf9f74; Travertine #c9b69b; Granite gray #868787; Bluestone #66737d; Golden oak #ae7b41; Natural cedar #a0683f; Walnut #553a28; Espresso #2f221b; Cherry #74382a |
| brick | Sand | Sand (joints #c4b8a4, pieces #b9a184 #ac9375 #c5b094); Taupe gray (joints #aaa59b, pieces #8b867d #7d7871 #96918a #857b73 #6f6b66); White (joints #d9d6ce, pieces #e6e3dc #dedad2 #ebe8e2); Whitewashed (joints #c9c4b8, pieces #d8d0c4 #c9b9aa #e0dad0 #bfa796); Cream (joints #cfc6b4, pieces #dbcfb7 #d2c4a8 #e2d8c4); Buff (joints #c9bda6, pieces #c8b08a #bda27a #d2bd9a); Tan (joints #c9c4b8, pieces #a98a68 #9c7c5b #b59877); Light gray (joints #c6c5c1, pieces #b4b3b0 #a7a6a4 #c0bfbc); Medium gray (joints #adaca8, pieces #8a8a8a #7c7c7d #979796); Blue gray (joints #a9abac, pieces #74797e #676d73 #82878b); Charcoal (joints #7f7d7a, pieces #4c4b4b #414142 #585655); Black (joints #5a5958, pieces #2d2c2c #262626 #363534); Greige (joints #bdb6aa, pieces #a39889 #968b7c #b0a698); Light greige (joints #c6c2b6, pieces #b3aea1 #a6a194 #bfbaad); Mushroom (joints #b3aa9e, pieces #8f8072 #827365 #9b8d80); Light brown (joints #bdb09f, pieces #957356 #87664a #a18064); Rustic brown (joints #c2b7aa, pieces #8d6d5c #7b5c4d #9d7e6c #6a4f43 #ab9080); Chestnut (joints #a09d97, pieces #73503b #664533 #805b45); Dark brown (joints #8d857c, pieces #4f3a2e #443127 #5b4538); Classic red (joints #b9ae9f, pieces #8c4636 #7e3c2e #985342); Deep red (joints #a09d97, pieces #6f2f28 #622822 #7c3a31); Burgundy (joints #6a6764, pieces #54272a #492023 #603034); Rose (joints #c9c4b8, pieces #ad7b6b #a06f60 #b98a7a); Orange red (joints #c9c4b8, pieces #ab5f3f #9d5436 #b76d4c); Old Chicago blend (joints #bfb5a6, pieces #99604c #c0a48c #7a4a3c #ad7b62 #d0c0ae); Autumn blend (joints #a89d8e, pieces #8c5138 #6b4030 #a67650 #54382d) |
| entry | Dark walnut | none |
| garage | Soft white | none |
| frameIn | White | White #f3f0e9; Pine #e9c68f; Birch bark #f6f8ea; Canvas #faeed8; Sandtone #b0a299; Terratone #786a61; Dark bronze #493f3d; Black #323433; Cocoa bean #604c45; Dove gray #b9bbb8; Forest green #294a43; Prairie grass #d1b397; Red rock #80504c; Maple #e0bd91; Oak #ab845f; Clear coat #f7d48e; Cinnamon #a66732; Espresso #4b3121; Honey #bd7935; Mocha #7f4b21; Russet #683623; Anodized silver #bebfb9; Alder #b87e59; Cherry #a87f5b; Hickory #be926d; Mahogany #a57359; Mixed grain Douglas fir #bc9256; Vertical grain Douglas fir #dbab73; Walnut #775c42; Autumn oak #d29847; Golden hickory #bb792d; Wheat #e4b34e |
| frame | Dark bronze | Dark bronze #493f3d; Black #323433; White #f3f0e9; Sandtone #b0a299; Terratone #786a61; Canvas #faeed8; Forest green #294a43; Cocoa bean #604c45; Dove gray #b9bbb8; Prairie grass #d1b397; Red rock #80504c; Colony white #ffffff; Abalone #e8e3df; Balsa white #eee8d8; Maple syrup #f9eac9; Harvest gold #f4d8a8; Flagstone #dad1c0; Pebble tan #a79788; Carmel #a18579; Hot chocolate #715e50; Bourbon #644f34; Acorn #5d4c38; Coffee bean #61473a; Sierra bronze #4c453f; Clay canyon #954335; Cardinal #ce1b2e; Bing cherry #be1f24; Fire engine red #af1329; Cinnamon toast #682125; Olive #8f9b87; Sage #80815f; Billiard green #536d50; Moss #504d3a; Mallard green #073b37; Spearmint #cce9e5; Aquamarine #7abfc4; Patina #1b8883; Sky blue #b3ced7; Country blue #7995a1; Blue denim #618ea3; Watercolor blue #5f8da5; Caribbean blue #4f8fa8; Slate #536768; Moody blue #005660; Stormy blue #004566; Harbor mist #a09fa4; Yorktown pewter #7c7f84; Smokey gray #81827d; Mystic gray #766e6c; Dark ash #514c50; Clear anodized #dcdddf; Champagne anodized #c9bb9e; Light bronze anodized #9b824c; Medium bronze anodized #9a751c; Copper anodized #8a5b4b; Dark bronze anodized #543b27; Black anodized #323433; Dark brown #311c11; Medium gray #808284; Slate blue #4d6172; Navy #243243; Natural wood #a1703f; Chestnut #613c26; Espresso #241a16; Cherry #6e3325 |
| shingle | Charcoal brown | Charcoal brown #3f3c39; Black #262627; Charcoal #3b3d40; Pewter gray #66686a; Light gray #8d8e8e; Silver birch #a9a8a3; Slate blue #4a5765; Blue gray #6b7c8c; Weathered wood #625a4e; Driftwood #786c5c; Taupe #6d6359; Barkwood #51453a; Dark brown #3a2d25; Hickory #5c4331; Cedar #80583a; Desert tan #9c8768; Hunter green #36473c; Sage gray #6c7365; Terracotta #8f5038; Brick red #6b352c; Burgundy #48292a |
| walls | Accessible Beige SW 7036 | Accessible Beige SW 7036 #d1c7b8; Pure White SW 7005 #edece6; Alabaster SW 7008 #edeae0; Greek Villa SW 7551 #f0ece2; Creamy SW 7012 #efe8db; Shoji White SW 7042 #e6dfd3; Aesthetic White SW 7035 #e3ddd3; Antique White SW 6119 #e8dcc6; Natural Linen SW 9109 #dfd3c3; Wool Skein SW 6148 #d9cfba; Kilim Beige SW 6106 #d7c5ae; Balanced Beige SW 7037 #c0b2a2; Tony Taupe SW 7038 #b1a290; Agreeable Gray SW 7029 #d1cbc1; Worldly Gray SW 7043 #cec6bb; Repose Gray SW 7015 #ccc9c0; Mindful Gray SW 7016 #bcb7ad; Dovetail SW 7018 #908a83; Peppercorn SW 7674 #585858; Iron Ore SW 7069 #434341; Sea Salt SW 6204 #cdd2ca; Rainwashed SW 6211 #c2cdc5; Clary Sage SW 6178 #acad97; Evergreen Fog SW 9130 #95978a; Pewter Green SW 6208 #5e6259; Upward SW 6239 #bfc9d0; Rain SW 6219 #abbebf; Blustery Sky SW 9140 #6f848c; Naval SW 6244 #2f3d4c; Intimate White SW 6322 #f0e1d8; Abalone Shell SW 6050 #dbc7bd; Redend Point SW 9081 #ae8e7e; Afterglow SW 6667 #f6cd8e |
| floor | Golden oak | Golden oak #b3834c; Red golden oak #aa6b39; Natural hickory #b78f64; Light hickory #c9ab84; Honey hickory #b07c47; Brown hickory #87613f; Dark hickory #5a3f2b; Red oak #b07d5a; Gunstock #8c5836; Whitewashed #d3c9b8; Greige oak #a59683; Light gray oak #b0aca4; Charcoal oak #4a4846; Natural maple #d2b791; White oak #bda380; Chestnut #6f4a31; Walnut #654a36; Dark walnut #46321f; Espresso #33251c; Ebony #25211e; Cherry #7d4329; Weathered gray #7d7871 |
| cabinets | Natural oak | Natural oak #92765a; Golden oak #94612f; Honey oak #a87742; Chestnut #6d452e; Walnut #5b4130; Dark walnut #3f2c20; Espresso #2d211b; Cherry #7a4029; Driftwood #8b7d6c; Weathered gray #7d7871; Cream #ddd0b5; Almond #cfc0a4; Charcoal #45484b; Black #262728; Burgundy #5a2a2b |
| walk | Warm gray | Warm gray #9f907a; Light concrete #c3c1bb; Concrete gray #a19f9a; Dark concrete #74736f; Limestone #d3c8b0; Ivory #ded6c4; Sandstone #c0a680; Buff #cbb28a; Tan #a68c6b; Travertine #c9b69b; Silver gray #b0b1b0; Granite gray #868787; Slate gray #5e6468; Bluestone #66737d; Charcoal #484a4c; Black #2c2d2e; Flagstone brown #7e6853; Dark brown #54422f; Brick red #8a4a39; Terracotta #ab6a4b; Sage gray #868d7c |
| builtins | Suits each room | Suits each room #f7f6f2; Cream #ddd0b5; Almond #cfc0a4; Charcoal #45484b; Black #262728; Burgundy #5a2a2b; Natural oak #92765a; Golden oak #94612f; Honey oak #a87742; Chestnut #6d452e; Walnut #5b4130; Dark walnut #3f2c20; Espresso #2d211b; Cherry #7a4029; Driftwood #8b7d6c; Weathered gray #7d7871 |
| roofTrim | Warm white | Warm white #f6f3ea; Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Charcoal #45484b; Black #262728 |
| columns | Suits the style | Suits the style; Same as the roof trim #f6f3ea; Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Charcoal #45484b; Black #262728; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |

<!-- /data -->

**Dormer materials**

<!-- data:dormerColors -->

| List | First color, the default | Colors of its own, besides the shared ones |
| --- | --- | --- |
| paint | Linen | Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Charcoal #45484b; Black #262728; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |
| wood | Cedar | Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a; Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Charcoal #45484b; Black #262728 |
| stone | Limestone | Limestone (joints #cfc5b0, pieces #d8ccb2 #cdbfa2 #e0d6c0 #c4b594); Hill country blend (joints #cabb9f, pieces #d9c7a0 #c9a873 #b98f5f #e2d6ba #a9835a); Sandstone (joints #b9a688, pieces #c2a274 #b08c5e #cfb48b #9c7a52); White (joints #d2cec4, pieces #ece8df #e2ddd2 #f1eee7 #d6d0c3); Warm gray blend (joints #aaa294, pieces #9b9184 #857b6f #b0a698 #756c62 #a58f76); Light gray (joints #cfcec9, pieces #b9b8b3 #a8a7a3 #c6c5c1 #989794); Granite gray (joints #a4a4a2, pieces #7e7f80 #6c6e70 #929394 #5d5f62); Bluestone (joints #9a9fa2, pieces #66737d #57646e #788690 #4b5760); Charcoal (joints #6a6967, pieces #474747 #3a3a3b #565655 #2f3031); Chestnut brown (joints #9a8c78, pieces #6d5342 #7d6550 #5b4334 #8f765c); Rust blend (joints #a5967f, pieces #9a5f3e #7c6a58 #b78a5e #6b5a4d #8c7a66) |
| brick | Same as the house | Same as the house; Sand (joints #c4b8a4, pieces #b9a184 #ac9375 #c5b094); Taupe gray (joints #aaa59b, pieces #8b867d #7d7871 #96918a #857b73 #6f6b66); White (joints #d9d6ce, pieces #e6e3dc #dedad2 #ebe8e2); Whitewashed (joints #c9c4b8, pieces #d8d0c4 #c9b9aa #e0dad0 #bfa796); Cream (joints #cfc6b4, pieces #dbcfb7 #d2c4a8 #e2d8c4); Buff (joints #c9bda6, pieces #c8b08a #bda27a #d2bd9a); Tan (joints #c9c4b8, pieces #a98a68 #9c7c5b #b59877); Light gray (joints #c6c5c1, pieces #b4b3b0 #a7a6a4 #c0bfbc); Medium gray (joints #adaca8, pieces #8a8a8a #7c7c7d #979796); Blue gray (joints #a9abac, pieces #74797e #676d73 #82878b); Charcoal (joints #7f7d7a, pieces #4c4b4b #414142 #585655); Black (joints #5a5958, pieces #2d2c2c #262626 #363534); Greige (joints #bdb6aa, pieces #a39889 #968b7c #b0a698); Light greige (joints #c6c2b6, pieces #b3aea1 #a6a194 #bfbaad); Mushroom (joints #b3aa9e, pieces #8f8072 #827365 #9b8d80); Light brown (joints #bdb09f, pieces #957356 #87664a #a18064); Rustic brown (joints #c2b7aa, pieces #8d6d5c #7b5c4d #9d7e6c #6a4f43 #ab9080); Chestnut (joints #a09d97, pieces #73503b #664533 #805b45); Dark brown (joints #8d857c, pieces #4f3a2e #443127 #5b4538); Classic red (joints #b9ae9f, pieces #8c4636 #7e3c2e #985342); Deep red (joints #a09d97, pieces #6f2f28 #622822 #7c3a31); Burgundy (joints #6a6764, pieces #54272a #492023 #603034); Rose (joints #c9c4b8, pieces #ad7b6b #a06f60 #b98a7a); Orange red (joints #c9c4b8, pieces #ab5f3f #9d5436 #b76d4c); Old Chicago blend (joints #bfb5a6, pieces #99604c #c0a48c #7a4a3c #ad7b62 #d0c0ae); Autumn blend (joints #a89d8e, pieces #8c5138 #6b4030 #a67650 #54382d) |
| cement | Natural gray | Natural gray #a5a39e; Light gray #c4c3be; White #e6e4de; Sand #c9b89b; Taupe #8f8274; Graphite #66686a; Charcoal #4a4b4c; Black #2a2a2b; Terracotta #ad6a4c; Rust #8a4b30; Cream #c4b397; Tan #b39b7b; Slate gray #666b70; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |
| metal | Dark bronze | Dark bronze #3c332b; Black #2a2a2a; Charcoal #494a4a; Zinc gray #7f868a; Silver #b4b8b9; Copper #a05f3c; Aged copper #7a9b8a; White #e9e7e1; Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |
| steel | Rust | Rust (joints #4a2a1b, pieces #7d4429 #965431 #66361f #a8653c); Dark rust (joints #33211a, pieces #5a3526 #6d402b #472a20 #7a4c34); Orange rust (joints #5a3018, pieces #a35a2c #b86c37 #8a4823 #c47f49); Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Charcoal #45484b; Black #262728; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |
| slate | Blue gray | Blue gray (joints #2f3439, pieces #5a646d #4d565f #68727a #535a61); Gray blend (joints #37373a, pieces #6f7072 #5f6063 #818283 #6a6763); Charcoal (joints #1f2022, pieces #414346 #37393c #4c4e51 #3b3b3c); Gray green (joints #33382f, pieces #68715f #5a6354 #767e6c #656860); Plum (joints #352d30, pieces #675659 #59494d #75646a #615a5c); Mixed blend (joints #33322f, pieces #5e666c #6b6f5e #6d5a5a #7a7874 #7c6a56) |
| clay | Terracotta | Terracotta #ad6a4c; Red clay #8a4a37; Rust #7f492f; Sand #c9b08c; Cream #ddcfb4; Light gray #bab7b0; Gray #8b8883; Charcoal #4c4a48; Moss #7a7c62; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Black #262728; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |
| glaze | Bottle green | Bottle green #39523f; Sage #86957c; Navy #26394f; Dusty blue #7793a3; White #eae8e1; Cream #ddcfb0; Honey #b07f3c; Oxblood #642b28; Charcoal #434649; Black #26282a; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |
| porcelain | White marble | White marble (pieces #e7e5e0 #8f8f90 #a99a84); Cream marble (pieces #ddd2bd #a98f6a #8c7558); Travertine (pieces #c9b595 #a58d68 #e0d2b8); Gray stone (pieces #a3a19c #6f6e6c #c6c4bf); Charcoal stone (pieces #4d4e50 #77787a #333436); Black marble (pieces #2c2c2c #b9b4aa #8d7a55); Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Charcoal #45484b; Black #262728; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |
| trim | Same as the roof trim | Same as the roof trim #f6f3ea; Same as the walls; Limestone #d3c7ad; Dark bronze #3c332b; Zinc gray #7f868a; Copper #a05f3c; Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Charcoal #45484b; Black #262728; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |
| shutters | Charcoal | Charcoal #45484b; Cream #c4b397; Tan #b39b7b; Taupe #8f8274; Slate gray #666b70; Black #262728; Natural pine #b3946c; Honey oak #997650; Chestnut #674a38; Walnut #543f32; Dark walnut #3f3028; Espresso #2f2521; Redwood #754c40; Driftwood #94877a |

<!-- /data -->

Colors that are not a choice: hardware, faucets, rods, hinges and shower frames in bronze; lights, bath mirrors and decor in brass; mailbox, house
number and stair bars black; appliances stainless or behind panels; sage cubbies; white trim, doors and closets (`builtins` changes cubbies and closets); cream
or mushroom fabric, with rust and moss on the kids' desk chairs.

## 22. Whole-house designs

One choice sets everything below. "Blueprint" equals the architect's drawings, and what a design leaves out is as drawn. The
page opens with "Custom home", the owner's pick, and with the furniture where he put it (below). His
other saved designs keep their colors and choices on the new house. The owner can also save his own in the page.

<!-- data:designs -->

**Saved designs**

| Design | Settings that differ from the defaults |
| --- | --- |
| Custom home | dormerAngle = 53; rightDormer = false; rightAngle = 53; maxHeight = 38; options.dormer.gable = slabs; options.dormer.decor = louver; options.dormer.window = surround; options.dormer.walls = slabs; dormerColors.walls.paint = Soft white; dormerColors.gable.wood = Honey oak; dormerColors.walls.stone = Almond; dormerColors.gable.stone = Almond; dormerColors.trim = Cream; dormerColors.shutters = Walnut; colors.brick = White oak; colors.entry = Navy; colors.garage = Soft white; colors.frame = Dark bronze; colors.frameIn = White; colors.windowTrim = Suits the style; colors.shingle = Charcoal brown; colors.roofTrim = Warm white; colors.walk = Warm gray; colors.columns = Ivory; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural oak; colors.builtins = Suits each room; colors.floor = Golden oak; floorWidth = 7.5; options.twoTone = true; options.entryInside = true; options.siding = brick; options.roofing = shingles; options.hardware = fluted; options.doorHandles = tube; options.frontDoor = arched; options.garageDoor = planks; options.windowTrim = surround; options.columnStyle = stone; options.columnSize = regular; options.lightStyle = lantern; options.floorTile = linear; options.tileGuest = same; options.tileMud = same; options.tileMaster = same; options.tileBath2 = same; options.tileBath3 = same; options.tileBath4 = same; options.tileLaundry = same; options.tileBasement = same; options.fireplace = tanField; options.seating = ushape; options.chandelier = shades; options.officeDoor = swing; options.powderWindow = tallMost; options.porchChairs = slats; options.numberPlace = between; options.grids = false; options.dining = false; options.stairWindow = true; options.bathWindow = true; options.shortShower = true; options.plainFront = false; options.noDormers = false; options.wrapWalk = true; options.flushPorch = false; options.slimEntry = false; options.guestSplit = true; options.deck = false; options.undermount = false; options.studyWall = true; options.studyDoors = true; options.longMud = false; options.diningLamps = false; options.sinkLamps = false; options.frosting = false; options.officeMoved = false; options.christmasTree = false; options.rightRoof = upright; options.sideDoor = true; options.masterWindow = true; options.closetWindow = false; options.shortFront = false |
| Navy door | dormerAngle = 54; maxHeight = 38; options.dormer.gable = slabs; options.dormer.window = craftsman; options.dormer.walls = slabs; dormerColors.walls.paint = Soft white; dormerColors.gable.wood = Honey oak; dormerColors.walls.stone = Almond; dormerColors.gable.stone = Almond; dormerColors.trim = Cream; dormerColors.shutters = Walnut; colors.brick = White oak; colors.entry = Navy; colors.garage = Ivory; colors.frame = Dark bronze; colors.windowTrim = Suits the style; colors.shingle = Charcoal brown; colors.walk = Warm gray; colors.columns = Ivory; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural oak; colors.floor = Golden oak; floorWidth = 7.5; options.hardware = fluted; options.doorHandles = tube; options.frontDoor = arched; options.garageDoor = planks; options.windowTrim = lintel; options.columnStyle = groove; options.fireplace = ledge; options.dining = true; options.wrapWalk = true; options.deck = true; options.undermount = false; options.flushPorch = true; options.grids = false; options.bathWindow = true |
| Stone dormers | dormerAngle = 56; maxHeight = 38; options.dormer.gable = field; options.dormer.decor = round; options.dormer.window = keystone; options.dormer.walls = field; dormerColors.walls.stone = Warm gray blend; dormerColors.gable.stone = Warm gray blend; dormerColors.gable.slate = Bright white; dormerColors.trim = Limestone; colors.brick = Mushroom; colors.entry = Natural pine; colors.garage = Natural pine; colors.frame = Dark bronze; colors.windowTrim = Suits the style; colors.shingle = Pewter gray; colors.walk = Limestone; colors.columns = Suits the style; colors.walls = Natural Linen SW 9109; colors.cabinets = Chestnut; colors.floor = Chestnut; floorWidth = 6; options.hardware = ring; options.doorHandles = tube; options.frontDoor = strapped; options.garageDoor = herringbone; options.windowTrim = joints; options.columnStyle = stone; options.fireplace = ledge; options.dining = false; options.wrapWalk = true; options.deck = false; options.undermount = false; options.flushPorch = true; options.grids = false; options.bathWindow = true |
| Gray bricks | dormerAngle = 54; maxHeight = 38; options.dormer.gable = slabs; options.dormer.window = craftsman; options.dormer.walls = slabs; dormerColors.walls.paint = Soft white; dormerColors.gable.wood = Honey oak; dormerColors.walls.stone = Soft white; dormerColors.gable.stone = Soft white; dormerColors.trim = Cream; dormerColors.shutters = Walnut; colors.brick = Taupe gray; colors.entry = Navy; colors.garage = Ivory; colors.frame = Dark bronze; colors.windowTrim = Suits the style; colors.shingle = Charcoal brown; colors.walk = Warm gray; colors.columns = Ivory; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural oak; colors.floor = Golden oak; floorWidth = 7.5; options.hardware = fluted; options.doorHandles = tube; options.frontDoor = arched; options.garageDoor = planks; options.windowTrim = lintel; options.columnStyle = brick; options.fireplace = ledge; options.dining = true; options.wrapWalk = true; options.deck = true; options.undermount = false; options.flushPorch = true; options.grids = false; options.bathWindow = true |
| Tan bricks | dormerAngle = 54; maxHeight = 38; options.dormer.gable = slabs; options.dormer.window = craftsman; options.dormer.walls = slabs; dormerColors.walls.paint = Soft white; dormerColors.gable.wood = Honey oak; dormerColors.walls.stone = Soft white; dormerColors.gable.stone = Soft white; dormerColors.trim = Cream; dormerColors.shutters = Walnut; colors.brick = Tan; colors.entry = Navy; colors.garage = Ivory; colors.frame = Dark bronze; colors.windowTrim = Suits the style; colors.shingle = Charcoal brown; colors.walk = Warm gray; colors.columns = Ivory; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural oak; colors.floor = Golden oak; floorWidth = 7.5; options.hardware = fluted; options.doorHandles = tube; options.frontDoor = arched; options.garageDoor = planks; options.windowTrim = lintel; options.columnStyle = brick; options.fireplace = ledge; options.dining = true; options.wrapWalk = true; options.deck = true; options.undermount = false; options.flushPorch = true; options.grids = false; options.bathWindow = true |

**Timeless**

| Design | Settings that differ from the defaults |
| --- | --- |
| Blueprint | none |
| Georgian brick | dormerAngle = 45; colors.brick = Classic red; colors.shingle = Charcoal; colors.frame = Bright white; options.windowTrim = fanKey; options.frontDoor = panels; colors.entry = Black; options.garageDoor = raised; colors.garage = Bright white; options.columnStyle = scrolls; colors.walk = Bluestone; colors.walls = Alabaster SW 7008; colors.cabinets = Ivory; options.hardware = bail; colors.floor = Walnut; floorWidth = 5; options.fireplace = brick; options.dormer.gable = slabs; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.walls = brick; dormerColors.walls.brick = Same as the house; dormerColors.gable.stone = Limestone; dormerColors.trim = Limestone |
| Federal red and white | dormerAngle = 42; colors.brick = Deep red; colors.shingle = Black; colors.frame = Bright white; options.windowTrim = stoneKey; colors.windowTrim = Pale limestone; options.frontDoor = transom; colors.entry = Black; options.garageDoor = rounded; colors.garage = Bright white; options.columnStyle = roundFlutes; colors.walk = Granite gray; colors.walls = Repose Gray SW 7015; colors.cabinets = Soft white; options.hardware = knob; colors.floor = Cherry; floorWidth = 3.25; options.fireplace = white; options.dormer.decor = none; options.dormer.eaves = dentils; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = pediment; options.dormer.shutters = louvered; options.dormer.walls = lap; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white; dormerColors.shutters = Black |
| White brick classic | dormerAngle = 50; colors.brick = White; colors.shingle = Black; colors.frame = Black; options.windowTrim = soldier; options.frontDoor = panes; colors.entry = Black; options.garageDoor = long; colors.garage = Black; options.columnStyle = square; colors.walk = Bluestone; colors.walls = Pure White SW 7005; colors.cabinets = Bright white; options.hardware = knurled; colors.floor = White oak; floorWidth = 8; options.fireplace = whiteBrick; options.dormer.decor = vent; options.dormer.window = craftsman; options.dormer.shutters = paneled; options.dormer.walls = brick; dormerColors.walls.brick = White; dormerColors.trim = Black; dormerColors.shutters = Black |
| Cream brick and limestone | dormerAngle = 54; colors.brick = Cream; colors.shingle = Weathered wood; colors.frame = Dark bronze; options.windowTrim = surround; options.frontDoor = iron; colors.entry = Espresso; options.garageDoor = tall; colors.garage = Walnut; options.columnStyle = round; colors.walk = Limestone; colors.walls = Creamy SW 7012; colors.cabinets = Cream; options.hardware = french; colors.floor = Honey hickory; floorWidth = 7; options.fireplace = travertine; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.walls = slabs; dormerColors.trim = Limestone |
| Old Chicago and navy | dormerAngle = 48; colors.brick = Old Chicago blend; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = key; options.frontDoor = panels; colors.entry = Navy; options.garageDoor = raised; colors.garage = Navy; options.columnStyle = panels; colors.walk = Granite gray; colors.walls = Alabaster SW 7008; colors.cabinets = Navy; options.hardware = knob; colors.floor = Dark walnut; floorWidth = 5; options.fireplace = plaster; options.dormer.decor = none; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = pediment; options.dormer.walls = lap; dormerColors.walls.paint = Navy; dormerColors.trim = Soft white |
| Soft gray and white | dormerAngle = 45; colors.brick = Light gray; colors.shingle = Pewter gray; colors.frame = Bright white; options.windowTrim = flat; colors.windowTrim = Bright white; options.frontDoor = half; colors.entry = Slate blue; options.garageDoor = long; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Silver gray; colors.walls = Repose Gray SW 7015; colors.cabinets = Bright white; options.hardware = arch; colors.floor = Greige oak; floorWidth = 7; options.fireplace = ash; options.dormer.gable = battens; options.dormer.decor = none; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = lap; dormerColors.walls.paint = Pale gray; dormerColors.trim = Bright white; dormerColors.gable.paint = Bright white |

**Farmhouse and country**

| Design | Settings that differ from the defaults |
| --- | --- |
| Modern farmhouse | dormerAngle = 50; colors.brick = White; colors.shingle = Black; colors.frame = Black; options.windowTrim = flat; colors.windowTrim = Bright white; options.frontDoor = planks; colors.entry = Natural oak; options.garageDoor = crossbuck; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Light concrete; colors.walls = Pure White SW 7005; colors.cabinets = Bright white; options.hardware = bar; colors.floor = White oak; floorWidth = 9; options.fireplace = plaster; options.dormer.decor = vent; options.dormer.band = all; options.dormer.corners = boards; options.dormer.walls = battens; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white |
| White siding, metal roof | dormerAngle = 50; options.siding = lap; colors.brick = Bright white; options.roofing = metal; colors.shingle = Blue gray; colors.roofTrim = Bright white; colors.frame = Bright white; options.windowTrim = craftsman; colors.windowTrim = Bright white; options.frontDoor = panes; colors.entry = Black; options.garageDoor = boards; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Bluestone; colors.walls = Pure White SW 7005; colors.cabinets = Pale blue; options.hardware = cup; colors.floor = Natural oak; floorWidth = 7; options.fireplace = shiplap; options.dormer.decor = none; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = battens; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white |
| White siding, black windows | dormerAngle = 54; options.siding = lap; colors.brick = Bright white; options.roofing = low; colors.shingle = Charcoal; colors.roofTrim = Black; colors.frame = Black; options.windowTrim = none; options.frontDoor = full; colors.entry = Black; options.garageDoor = long; colors.garage = Bright white; options.columnStyle = squareStone; colors.columns = Bright white; colors.walk = Light concrete; colors.walls = Alabaster SW 7008; colors.cabinets = White oak; options.hardware = bar; colors.floor = White oak; floorWidth = 8; options.fireplace = ledge; options.dormer.decor = none; options.dormer.band = all; options.dormer.corners = boards; options.dormer.walls = battens; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white |
| Black farmhouse | dormerAngle = 50; colors.brick = Charcoal; colors.shingle = Black; colors.frame = Black; options.windowTrim = timber; colors.windowTrim = Natural cedar; options.frontDoor = planks; colors.entry = Natural cedar; options.garageDoor = boards; colors.garage = Natural cedar; options.columnStyle = timber; colors.columns = Natural cedar; colors.walk = Dark concrete; colors.walls = Alabaster SW 7008; colors.cabinets = Black; options.hardware = bar; colors.floor = Natural oak; floorWidth = 8; options.fireplace = veined; options.dormer.decor = none; options.dormer.band = all; options.dormer.corners = boards; options.dormer.walls = battens; dormerColors.walls.paint = Black; dormerColors.trim = Black; options.undermount = true |
| Red barn | dormerAngle = 48; colors.brick = Whitewashed; colors.shingle = Charcoal; colors.frame = Bright white; options.windowTrim = flat; colors.windowTrim = Bright white; options.frontDoor = strapped; colors.entry = Barn red; options.garageDoor = doublex; colors.garage = Barn red; options.columnStyle = braces; colors.columns = Bright white; colors.walk = Concrete gray; colors.walls = Greek Villa SW 7551; colors.cabinets = Cream; options.hardware = cup; colors.floor = Natural hickory; floorWidth = 7; options.fireplace = brick; options.dormer.decor = star; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = battens; dormerColors.walls.paint = Barn red; dormerColors.trim = Bright white |
| Sage and honey oak | dormerAngle = 48; colors.brick = Whitewashed; colors.shingle = Weathered wood; colors.frame = Dark bronze; options.windowTrim = craftsman; options.frontDoor = half; colors.entry = Honey oak; options.garageDoor = braced; colors.garage = Honey oak; options.columnStyle = braces; colors.columns = Honey oak; colors.walk = Buff; colors.walls = Greek Villa SW 7551; colors.cabinets = Sage; options.hardware = cup; colors.builtins = Sage; colors.floor = Honey hickory; floorWidth = 6; options.fireplace = sageTile; options.dormer.decor = vent; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = battens; dormerColors.walls.paint = Sage; dormerColors.trim = Soft white |
| Texas hill country | dormerAngle = 40; colors.brick = Buff; colors.shingle = Barkwood; colors.frame = Dark bronze; options.windowTrim = strapped; colors.windowTrim = Walnut; options.frontDoor = strapped; colors.entry = Walnut; options.garageDoor = boards; colors.garage = Walnut; options.columnStyle = cluster; colors.columns = Walnut; colors.walk = Flagstone brown; colors.walls = Kilim Beige SW 6106; colors.cabinets = Knotty alder; options.hardware = bail; colors.floor = Brown hickory; floorWidth = 7; options.fireplace = limestone; options.dormer.gable = woodBattens; options.dormer.decor = star; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.shutters = planks; dormerColors.gable.wood = Honey oak; dormerColors.trim = Walnut; dormerColors.shutters = Walnut |
| Ranch stone and bronze | dormerAngle = 35; colors.brick = Tan; colors.shingle = Dark brown; colors.frame = Dark bronze; options.windowTrim = cap; options.frontDoor = iron; colors.entry = Dark bronze; options.garageDoor = planks; colors.garage = Hickory; options.columnStyle = stone; colors.walk = Sandstone; colors.walls = Wool Skein SW 6148; colors.cabinets = Hickory; options.hardware = ring; colors.floor = Natural hickory; floorWidth = 8; options.fireplace = tanField; options.dormer.gable = seams; options.dormer.decor = none; options.dormer.band = all; options.dormer.window = craftsman; dormerColors.walls.stone = Hill country blend; dormerColors.gable.metal = Dark bronze; dormerColors.trim = Dark bronze |

**European**

| Design | Settings that differ from the defaults |
| --- | --- |
| French country | dormerAngle = 58; colors.brick = Cream; colors.shingle = Charcoal; colors.frame = Soft white; options.windowTrim = quoin; options.frontDoor = arched; colors.entry = Dusty blue; options.garageDoor = french; colors.garage = Dusty blue; options.columnStyle = round; colors.walk = Limestone; colors.walls = Creamy SW 7012; colors.cabinets = Cream; options.hardware = french; colors.floor = White oak; floorWidth = 6; options.fireplace = plaster; options.dormer.decor = round; options.dormer.eaves = dentils; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.shutters = louvered; options.dormer.boxes = true; options.dormer.walls = stucco; dormerColors.walls.paint = Cream; dormerColors.trim = Soft white; dormerColors.shutters = Dusty blue |
| English Tudor | dormerAngle = 60; colors.brick = Autumn blend; colors.shingle = Barkwood; colors.frame = Dark brown; options.windowTrim = blocks; options.frontDoor = strapped; colors.entry = Dark walnut; options.garageDoor = herringbone; colors.garage = Dark walnut; options.columnStyle = curves; colors.columns = Dark walnut; colors.walk = Flagstone brown; colors.walls = Antique White SW 6119; colors.cabinets = Walnut; options.hardware = bail; colors.builtins = Walnut; colors.floor = Dark walnut; floorWidth = 6; options.fireplace = brown; options.dormer.decor = none; options.dormer.eaves = brackets; options.dormer.walls = tudor; dormerColors.walls.paint = Soft white; dormerColors.trim = Dark walnut |
| Storybook cottage | dormerAngle = 60; colors.brick = Greige; colors.shingle = Weathered wood; colors.frame = Soft white; options.windowTrim = voussoir; options.frontDoor = arched; colors.entry = Sage; options.garageDoor = eyebrow; colors.garage = Sage; options.columnStyle = turned; colors.walk = Limestone; colors.walls = Creamy SW 7012; colors.cabinets = Pale sage; options.hardware = porcelain; colors.floor = Natural pine; floorWidth = 5; options.fireplace = paleField; options.dormer.gable = slateRound; options.dormer.decor = round; options.dormer.eaves = scallops; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.boxes = true; dormerColors.gable.slate = Mixed blend; dormerColors.trim = Limestone |
| Parisian limestone | dormerAngle = 56; colors.brick = Cream; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = surround; colors.windowTrim = Pale limestone; options.frontDoor = tall; colors.entry = Black; options.garageDoor = tall; colors.garage = Black; options.columnStyle = scrolls; colors.walk = Ivory; colors.walls = Shoji White SW 7042; colors.cabinets = Taupe; options.hardware = crystal; colors.floor = Honey oak; floorWidth = 4; options.fireplace = marble; options.dormer.gable = slate; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.walls = slabs; dormerColors.trim = Limestone; dormerColors.gable.slate = Charcoal |
| Brown brick Tudor | dormerAngle = 58; colors.brick = Rustic brown; colors.shingle = Pewter gray; colors.roofTrim = Dark bronze; colors.frame = Dark bronze; options.windowTrim = arch; options.frontDoor = strapped; colors.entry = Dark walnut; options.garageDoor = arched; colors.garage = Natural cedar; options.columnStyle = stone; colors.walk = Light concrete; colors.walls = Antique White SW 6119; colors.cabinets = Walnut; options.hardware = bail; colors.floor = Natural walnut; floorWidth = 6; options.fireplace = brown; options.dormer.left = brick; options.dormer.middle = cut; options.dormer.decor = slots; options.dormer.walls = straightTudor; dormerColors.walls.paint = Soft white; dormerColors.trim = Dark bronze; dormerColors.left.brick = Same as the house; dormerColors.middle.stone = White |
| Modern Tudor | dormerAngle = 58; colors.brick = Light greige; colors.shingle = Charcoal; colors.roofTrim = Black; colors.frame = Black; options.windowTrim = soldier; options.frontDoor = tall; colors.entry = Black; options.garageDoor = long; colors.garage = Black; options.columnStyle = brick; colors.walk = Limestone; colors.walls = Pure White SW 7005; colors.cabinets = White oak; options.hardware = bar; colors.floor = White oak; floorWidth = 8; options.fireplace = grayMarble; options.dormer.left = brick; options.dormer.middle = stucco; options.dormer.decor = slot; options.dormer.walls = battens; dormerColors.walls.paint = Light greige; dormerColors.trim = Black; dormerColors.left.brick = Same as the house; dormerColors.middle.paint = Bright white |
| Belgian farmhouse | dormerAngle = 52; colors.brick = Whitewashed; colors.shingle = Charcoal brown; colors.frame = Taupe; options.windowTrim = slim; options.frontDoor = full; colors.entry = Driftwood; options.garageDoor = planks; colors.garage = Driftwood; options.columnStyle = timber; colors.columns = Driftwood; colors.walk = Warm gray; colors.walls = Accessible Beige SW 7036; colors.cabinets = Mushroom; options.hardware = square; colors.floor = Greige oak; floorWidth = 10; options.fireplace = hood; options.dormer.decor = none; options.dormer.walls = stucco; dormerColors.walls.paint = Greige; dormerColors.trim = Mushroom |
| Tuscan villa | dormerAngle = 28; colors.brick = Buff; colors.shingle = Terracotta; colors.frame = Dark brown; options.windowTrim = joints; options.frontDoor = iron; colors.entry = Espresso; options.garageDoor = tall; colors.garage = Chestnut; options.columnStyle = twist; colors.walk = Travertine; colors.walls = Afterglow SW 6667; colors.cabinets = Cherry; options.hardware = ring; colors.floor = Chestnut; floorWidth = 5; options.fireplace = travertine; options.dormer.decor = none; options.dormer.band = all; options.dormer.window = keystone; options.dormer.shutters = louvered; options.dormer.walls = stucco; dormerColors.walls.paint = Sand; dormerColors.trim = Limestone; dormerColors.shutters = Brown |
| Spanish revival | dormerAngle = 26; colors.brick = White; colors.shingle = Terracotta; colors.frame = Dark brown; options.windowTrim = beam; colors.windowTrim = Walnut; options.frontDoor = strapped; colors.entry = Walnut; options.garageDoor = planks; colors.garage = Walnut; options.columnStyle = twist; colors.columns = Bright white; colors.walk = Terracotta; colors.walls = Alabaster SW 7008; colors.cabinets = Teal; options.hardware = ring; colors.floor = Red golden oak; floorWidth = 5; options.fireplace = hood; options.dormer.decor = none; options.dormer.eaves = brackets; options.dormer.shutters = planks; options.dormer.boxes = true; options.dormer.walls = stucco; dormerColors.walls.paint = Bright white; dormerColors.trim = Walnut; dormerColors.shutters = Walnut |

**Craftsman and lodge**

| Design | Settings that differ from the defaults |
| --- | --- |
| Craftsman bungalow | dormerAngle = 40; colors.brick = Light brown; colors.shingle = Barkwood; colors.frame = Soft white; options.windowTrim = craftsman; options.frontDoor = craftsman; colors.entry = Golden oak; options.garageDoor = shaker; colors.garage = Golden oak; options.columnStyle = taperStone; colors.walk = Sandstone; colors.walls = Wool Skein SW 6148; colors.cabinets = Honey oak; options.hardware = square; colors.floor = Golden oak; floorWidth = 3.25; options.fireplace = river; options.dormer.gable = shakes; options.dormer.decor = truss; options.dormer.eaves = brackets; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = lap; dormerColors.walls.paint = Sage; dormerColors.gable.wood = Cedar; dormerColors.trim = Soft white |
| Prairie | dormerAngle = 25; colors.brick = Autumn blend; colors.shingle = Dark brown; colors.frame = Dark brown; options.windowTrim = stoneSill; options.frontDoor = craftsman; colors.entry = Mahogany; options.garageDoor = ribbon; colors.garage = Mahogany; options.columnStyle = squareBrick; colors.walk = Buff; colors.walls = Kilim Beige SW 6106; colors.cabinets = Golden oak; options.hardware = square; colors.floor = Golden oak; floorWidth = 3.25; options.fireplace = brick; options.dormer.decor = none; options.dormer.band = all; options.dormer.walls = stuccoBoards; dormerColors.walls.paint = Sand; dormerColors.trim = Dark brown |
| Arts and crafts | dormerAngle = 42; colors.brick = Tan; colors.shingle = Dark brown; colors.frame = Cream; options.windowTrim = craftsman; colors.windowTrim = Cream; options.frontDoor = craftsman; colors.entry = Mahogany; options.garageDoor = shaker; colors.garage = Olive; options.columnStyle = taperBrick; colors.columns = Cream; colors.walk = Tan; colors.walls = Clary Sage SW 6178; colors.cabinets = Mahogany; options.hardware = plate; colors.floor = Red golden oak; floorWidth = 4; options.fireplace = brick; options.dormer.gable = point; options.dormer.decor = truss; options.dormer.eaves = brackets; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = square; dormerColors.walls.paint = Olive; dormerColors.gable.paint = Tan; dormerColors.trim = Cream |
| Mountain lodge | dormerAngle = 46; colors.brick = Chestnut; colors.shingle = Dark brown; colors.frame = Chestnut; options.windowTrim = timber; colors.windowTrim = Walnut; options.frontDoor = strapped; colors.entry = Cedar; options.garageDoor = chevron; colors.garage = Cedar; options.columnStyle = cluster; colors.columns = Cedar; colors.walk = Flagstone brown; colors.walls = Tony Taupe SW 7038; colors.cabinets = Knotty alder; options.hardware = rope; colors.floor = Dark hickory; floorWidth = 8; options.fireplace = rustic; options.dormer.gable = woodVertical; options.dormer.decor = arch; options.dormer.eaves = brackets; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.walls = ledge; dormerColors.walls.stone = Warm gray blend; dormerColors.gable.wood = Cedar; dormerColors.trim = Walnut |
| Pacific Northwest | dormerAngle = 34; colors.brick = Blue gray; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = box; options.frontDoor = modern; colors.entry = Natural cedar; options.garageDoor = slats; colors.garage = Natural cedar; options.columnStyle = timber; colors.columns = Natural cedar; colors.walk = Slate gray; colors.walls = Evergreen Fog SW 9130; colors.cabinets = Forest green; options.hardware = edge; colors.floor = Natural oak; floorWidth = 7; options.fireplace = bluestone; options.dormer.decor = none; options.dormer.walls = woodHorizontal; dormerColors.walls.wood = Natural cedar; dormerColors.trim = Black; options.undermount = true |
| Adirondack camp | dormerAngle = 46; colors.brick = Mushroom; colors.shingle = Hunter green; colors.frame = Hunter green; options.windowTrim = beam; colors.windowTrim = Chestnut; options.frontDoor = half; colors.entry = Barn red; options.garageDoor = bead; colors.garage = Hunter green; options.columnStyle = curves; colors.columns = Chestnut; colors.walk = Granite gray; colors.walls = Natural Linen SW 9109; colors.cabinets = Natural pine; options.hardware = leaf; colors.floor = Brown hickory; floorWidth = 5; options.fireplace = field; options.dormer.decor = arch; options.dormer.eaves = brackets; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = shakes; dormerColors.walls.wood = Hickory; dormerColors.trim = Hunter green |
| Alpine copper | dormerAngle = 52; colors.brick = Taupe gray; colors.shingle = Charcoal brown; colors.frame = Dark bronze; options.windowTrim = strapped; colors.windowTrim = Teak; options.frontDoor = full; colors.entry = Teak; options.garageDoor = stepped; colors.garage = Teak; options.columnStyle = stone; colors.walk = Warm gray; colors.walls = Balanced Beige SW 7037; colors.cabinets = Teak; options.hardware = knurled; colors.floor = Brown hickory; floorWidth = 8; options.fireplace = flag; options.dormer.gable = seams; options.dormer.decor = none; options.dormer.band = all; options.dormer.walls = ledge; dormerColors.walls.stone = Warm gray blend; dormerColors.gable.metal = Copper; dormerColors.trim = Copper; options.undermount = true |

**Coastal**

| Design | Settings that differ from the defaults |
| --- | --- |
| Nantucket | dormerAngle = 48; colors.brick = Light gray; colors.shingle = Silver birch; colors.frame = Bright white; options.windowTrim = crown; colors.windowTrim = Bright white; options.frontDoor = half; colors.entry = Navy; options.garageDoor = bead; colors.garage = Bright white; options.columnStyle = round; colors.columns = Bright white; colors.walk = Light concrete; colors.walls = Sea Salt SW 6204; colors.cabinets = Bright white; options.hardware = shell; colors.floor = Whitewashed; floorWidth = 6; options.fireplace = quartzStone; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.shutters = paneled; options.dormer.boxes = true; options.dormer.walls = shakes; dormerColors.walls.wood = Silver gray; dormerColors.trim = Bright white; dormerColors.shutters = Navy |
| Hamptons shingle | dormerAngle = 50; colors.brick = Medium gray; colors.shingle = Weathered wood; colors.frame = Bright white; options.windowTrim = layered; colors.windowTrim = Bright white; options.frontDoor = panes; colors.entry = Black; options.garageDoor = arched; colors.garage = Bright white; options.columnStyle = panels; colors.columns = Bright white; colors.walk = Bluestone; colors.walls = Aesthetic White SW 7035; colors.cabinets = Bright white; options.hardware = glass; colors.floor = Dark walnut; floorWidth = 6; options.fireplace = herringbone; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = pediment; options.dormer.walls = shakes; dormerColors.walls.wood = Weathered gray; dormerColors.trim = Bright white; dormerColors.shutters = Slate blue |
| Key West | dormerAngle = 36; colors.brick = White; colors.shingle = Light gray; colors.frame = Bright white; options.windowTrim = flat; colors.windowTrim = Bright white; options.frontDoor = half; colors.entry = Teal; options.garageDoor = louvers; colors.garage = Bright white; options.columnStyle = turned; colors.columns = Bright white; colors.walk = Ivory; colors.walls = Rainwashed SW 6211; colors.cabinets = Pale blue; options.hardware = bamboo; colors.floor = Natural maple; floorWidth = 5; options.fireplace = plaster; options.dormer.decor = sunburst; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.shutters = louvered; options.dormer.boxes = true; options.dormer.walls = lap; dormerColors.walls.paint = Pale yellow; dormerColors.trim = Bright white; dormerColors.shutters = Teal; options.deck = true |
| Charleston | dormerAngle = 44; colors.brick = Rose; colors.shingle = Charcoal; colors.frame = Bright white; options.windowTrim = key; options.frontDoor = transom; colors.entry = Black; options.garageDoor = rounded; colors.garage = Black; options.columnStyle = roundFlutes; colors.columns = Bright white; colors.walk = Warm gray; colors.walls = Intimate White SW 6322; colors.cabinets = Dusty blue; options.hardware = porcelain; colors.floor = White oak; floorWidth = 4; options.fireplace = white; options.dormer.decor = none; options.dormer.eaves = dentils; options.dormer.band = all; options.dormer.window = pediment; options.dormer.shutters = louvered; options.dormer.boxes = true; options.dormer.walls = stucco; dormerColors.walls.paint = Almond; dormerColors.trim = Bright white; dormerColors.shutters = Black |
| Navy and white | dormerAngle = 46; colors.brick = White; colors.shingle = Charcoal; colors.frame = Bright white; options.windowTrim = peak; colors.windowTrim = Bright white; options.frontDoor = tall; colors.entry = Barn red; options.garageDoor = long; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Silver gray; colors.walls = Pure White SW 7005; colors.cabinets = Navy; options.hardware = cup; colors.builtins = Navy; colors.floor = White oak; floorWidth = 7; options.officeDoor = swingGrid; options.fireplace = marble; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = lap; dormerColors.walls.paint = Navy; dormerColors.trim = Bright white; dormerColors.shutters = Slate blue |

**Modern**

| Design | Settings that differ from the defaults |
| --- | --- |
| Modern gray and pine | dormerAngle = 32; colors.brick = Medium gray; colors.shingle = Black; colors.frame = Black; options.windowTrim = box; options.frontDoor = modern; colors.entry = Natural pine; options.garageDoor = planks; colors.garage = Natural pine; options.columnStyle = steel; colors.walk = Concrete gray; colors.walls = Pure White SW 7005; colors.cabinets = White oak; options.hardware = none; colors.floor = White oak; floorWidth = 10; options.fireplace = slab; options.dormer.gable = woodHorizontal; options.dormer.decor = none; options.dormer.walls = panels; dormerColors.walls.cement = Charcoal; dormerColors.gable.wood = Natural pine; dormerColors.trim = Black; options.undermount = true |
| Nordic black and oak | dormerAngle = 52; colors.brick = White; colors.shingle = Black; colors.frame = Black; options.windowTrim = box; options.frontDoor = full; colors.entry = White oak; options.garageDoor = slats; colors.garage = White oak; options.columnStyle = timber; colors.columns = White oak; colors.walk = Light concrete; colors.walls = Pure White SW 7005; colors.cabinets = Natural maple; options.hardware = edge; colors.builtins = Natural maple; colors.floor = Natural maple; floorWidth = 9; options.fireplace = plaster; options.dormer.decor = none; options.dormer.walls = woodVertical; dormerColors.walls.wood = Charred black; dormerColors.trim = Black; options.undermount = true |
| Quiet white | dormerAngle = 40; colors.brick = White; colors.shingle = Light gray; colors.frame = Silver; options.windowTrim = slim; colors.windowTrim = Pale limestone; options.frontDoor = modern; colors.entry = White oak; options.garageDoor = frosted; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Light concrete; colors.walls = Pure White SW 7005; colors.cabinets = Bright white; options.hardware = none; colors.floor = White oak; floorWidth = 10; options.fireplace = slab; options.dormer.decor = none; options.dormer.walls = stucco; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white; options.undermount = true |
| Japandi | dormerAngle = 36; colors.brick = Greige; colors.shingle = Charcoal; colors.frame = Dark bronze; options.windowTrim = ledge; colors.windowTrim = Dark bronze; options.frontDoor = modern; colors.entry = White oak; options.garageDoor = ribs; colors.garage = White oak; options.columnStyle = slats; colors.columns = White oak; colors.walk = Warm gray; colors.walls = Shoji White SW 7042; colors.cabinets = White oak; options.hardware = recessed; colors.builtins = White oak; colors.floor = Natural maple; floorWidth = 8; options.officeDoor = pocket; options.fireplace = plaster; options.dormer.decor = none; options.dormer.walls = woodVertical; dormerColors.walls.wood = White oak; dormerColors.trim = Dark bronze; options.undermount = true |
| Industrial loft | dormerAngle = 38; colors.brick = Deep red; colors.shingle = Black; colors.frame = Black; options.windowTrim = steel; options.frontDoor = full; colors.entry = Black; options.garageDoor = glass; colors.garage = Black; options.columnStyle = steel; colors.walk = Dark concrete; colors.walls = Dovetail SW 7018; colors.cabinets = Charcoal; options.hardware = knurled; colors.floor = Walnut; floorWidth = 5; options.officeDoor = pullsGrid; options.fireplace = concrete; options.dormer.decor = none; options.dormer.walls = seams; dormerColors.walls.metal = Dark bronze; dormerColors.trim = Same as the walls; options.undermount = true; options.deck = true |
| Midcentury | dormerAngle = 22; colors.brick = Light brown; colors.shingle = Charcoal brown; colors.frame = Dark bronze; options.windowTrim = ledge; options.frontDoor = modern; colors.entry = Ochre; options.garageDoor = stepped; colors.garage = Teak; options.columnStyle = frame; colors.walk = Light concrete; colors.walls = Shoji White SW 7042; colors.cabinets = Walnut; options.hardware = recessed; colors.floor = Walnut; floorWidth = 4; options.fireplace = walnut; options.dormer.gable = woodVertical; options.dormer.decor = none; options.dormer.walls = panels; dormerColors.walls.cement = White; dormerColors.gable.wood = Teak; dormerColors.trim = Dark bronze |
| Zinc and oak | dormerAngle = 44; colors.brick = Blue gray; colors.shingle = Pewter gray; colors.frame = Charcoal; options.windowTrim = ledge; colors.windowTrim = Charcoal; options.frontDoor = slim; colors.entry = Natural oak; options.garageDoor = ribbon; colors.garage = Natural oak; options.columnStyle = frame; colors.columns = Charcoal; colors.walk = Granite gray; colors.walls = Worldly Gray SW 7043; colors.cabinets = Natural oak; options.hardware = bar; colors.floor = Natural oak; floorWidth = 9; options.fireplace = slats; options.dormer.gable = printedUp; options.dormer.decor = none; options.dormer.walls = flatlock; dormerColors.walls.metal = Zinc gray; dormerColors.trim = Charcoal; dormerColors.gable.wood = Natural oak; options.undermount = true |
| Dark marble | dormerAngle = 40; colors.brick = Black; colors.shingle = Black; colors.frame = Black; options.windowTrim = box; options.frontDoor = modern; colors.entry = Honey oak; options.garageDoor = side; colors.garage = Honey oak; options.columnStyle = steel; colors.walk = Charcoal; colors.walls = Peppercorn SW 7674; colors.cabinets = Black; options.hardware = deco; colors.floor = Honey oak; floorWidth = 8; options.fireplace = black; options.dormer.gable = printed; options.dormer.decor = none; options.dormer.walls = porcelain; dormerColors.walls.porcelain = Black marble; dormerColors.gable.wood = Honey oak; dormerColors.trim = Black; options.undermount = true |

**Bold**

| Design | Settings that differ from the defaults |
| --- | --- |
| Painted lady | dormerAngle = 56; colors.brick = Rose; colors.shingle = Slate blue; colors.frame = Soft white; options.windowTrim = dentil; options.frontDoor = transom; colors.entry = Burgundy; options.garageDoor = sunburst; colors.garage = Dusty blue; options.columnStyle = turned; colors.walk = Warm gray; colors.walls = Upward SW 6239; colors.cabinets = Dusty blue; options.hardware = crystal; colors.floor = Cherry; floorWidth = 3.25; options.fireplace = greenMarble; options.dormer.gable = round; options.dormer.decor = sunburst; options.dormer.eaves = scallops; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = pediment; options.dormer.walls = lap; dormerColors.walls.paint = Dusty blue; dormerColors.gable.paint = Pale yellow; dormerColors.trim = Soft white |
| Emerald deco | dormerAngle = 44; colors.brick = Cream; colors.shingle = Black; colors.frame = Black; options.windowTrim = surround; colors.windowTrim = Pale limestone; options.frontDoor = slim; colors.entry = Forest green; options.garageDoor = ribs; colors.garage = Forest green; options.columnStyle = flutes; colors.walk = Ivory; colors.walls = Alabaster SW 7008; colors.cabinets = Forest green; options.hardware = deco; colors.builtins = Forest green; colors.floor = Espresso; floorWidth = 5; options.fireplace = green; options.dormer.decor = none; options.dormer.band = all; options.dormer.walls = glazed; dormerColors.walls.glaze = Bottle green; dormerColors.trim = Dark bronze |
| Desert steel | dormerAngle = 26; colors.brick = Buff; colors.shingle = Desert tan; colors.frame = Black; options.windowTrim = steel; options.frontDoor = modern; colors.entry = Teak; options.garageDoor = flat; colors.garage = Teak; options.columnStyle = steel; colors.walk = Sandstone; colors.walls = Redend Point SW 9081; colors.cabinets = Terracotta; options.hardware = bar; colors.floor = Light hickory; floorWidth = 7; options.fireplace = sandstone; options.dormer.decor = none; options.dormer.walls = steel; dormerColors.walls.steel = Rust; dormerColors.trim = Black |
| Midnight and copper | dormerAngle = 50; colors.brick = Blue gray; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = ledge; options.frontDoor = tall; colors.entry = Copper; options.garageDoor = tall; colors.garage = Navy; options.columnStyle = square; colors.columns = Navy; colors.walk = Slate gray; colors.walls = Naval SW 6244; colors.cabinets = Walnut; options.hardware = ring; colors.floor = White oak; floorWidth = 7; options.fireplace = onyx; options.dormer.gable = lozenge; options.dormer.decor = none; options.dormer.band = all; options.dormer.walls = seams; dormerColors.walls.metal = Navy; dormerColors.trim = Copper; dormerColors.gable.metal = Copper |
| Gothic plum | dormerAngle = 60; colors.brick = Burgundy; colors.shingle = Black; colors.frame = Black; options.windowTrim = archKey; options.frontDoor = iron; colors.entry = Black; options.garageDoor = chevron; colors.garage = Black; options.columnStyle = cluster; colors.columns = Black; colors.walk = Charcoal; colors.walls = Iron Ore SW 7069; colors.cabinets = Burgundy; options.hardware = crystal; colors.floor = Ebony; floorWidth = 5; options.fireplace = brown; options.dormer.gable = slateRound; options.dormer.decor = none; options.dormer.eaves = scallops; options.dormer.band = all; options.dormer.window = keystone; options.dormer.walls = slate; dormerColors.walls.slate = Plum; dormerColors.trim = Black; dormerColors.gable.slate = Plum |
| Old copper and red brick | dormerAngle = 48; colors.brick = Classic red; colors.shingle = Pewter gray; colors.frame = Soft white; options.windowTrim = stoneKey; options.frontDoor = transom; colors.entry = Dark walnut; options.garageDoor = diamond; colors.garage = Soft white; options.columnStyle = flutes; colors.walk = Limestone; colors.walls = Alabaster SW 7008; colors.cabinets = Teal; options.hardware = shell; colors.floor = Walnut; floorWidth = 5; options.fireplace = travertine; options.dormer.decor = round; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.walls = seams; dormerColors.walls.metal = Aged copper; dormerColors.trim = Limestone |

**Stone, brick and metal**

| Design | Settings that differ from the defaults |
| --- | --- |
| Fieldstone and slate | dormerAngle = 56; colors.brick = Mushroom; colors.shingle = Pewter gray; colors.frame = Dark bronze; options.windowTrim = joints; options.frontDoor = strapped; colors.entry = Chestnut; options.garageDoor = herringbone; colors.garage = Chestnut; options.columnStyle = stone; colors.walk = Limestone; colors.walls = Natural Linen SW 9109; colors.cabinets = Chestnut; options.hardware = ring; colors.floor = Chestnut; floorWidth = 6; options.fireplace = field; options.dormer.gable = slate; options.dormer.decor = round; options.dormer.band = all; options.dormer.window = keystone; options.dormer.walls = field; dormerColors.walls.stone = Warm gray blend; dormerColors.gable.slate = Gray blend; dormerColors.trim = Limestone |
| Granite and zinc | dormerAngle = 42; colors.brick = Medium gray; colors.shingle = Charcoal; colors.frame = Charcoal; options.windowTrim = cap; colors.windowTrim = Granite gray; options.frontDoor = slim; colors.entry = Black; options.garageDoor = half; colors.garage = Charcoal; options.columnStyle = bands; colors.walk = Granite gray; colors.walls = Mindful Gray SW 7016; colors.cabinets = Slate gray; options.hardware = bar; colors.floor = Greige oak; floorWidth = 8; options.fireplace = granite; options.dormer.gable = flatlock; options.dormer.decor = none; options.dormer.band = all; options.dormer.walls = slabs; dormerColors.walls.stone = Granite gray; dormerColors.gable.metal = Zinc gray; dormerColors.trim = Zinc gray; options.undermount = true |
| Brick all over | dormerAngle = 50; colors.brick = Autumn blend; colors.shingle = Charcoal brown; colors.frame = Dark bronze; options.windowTrim = archKey; options.frontDoor = arched; colors.entry = Natural cherry; options.garageDoor = raised; colors.garage = Natural cherry; options.columnStyle = bands; colors.walk = Buff; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural cherry; options.hardware = arch; colors.floor = Gunstock; floorWidth = 5; options.fireplace = brick; options.dormer.decor = none; options.dormer.eaves = dentils; options.dormer.band = all; options.dormer.window = keystone; options.dormer.walls = brick; dormerColors.walls.brick = Same as the house |
| White metal farmhouse | dormerAngle = 50; colors.brick = Whitewashed; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = edge; options.frontDoor = planks; colors.entry = Natural walnut; options.garageDoor = boards; colors.garage = Natural walnut; options.columnStyle = timber; colors.columns = Natural walnut; colors.walk = Concrete gray; colors.walls = Greek Villa SW 7551; colors.cabinets = Natural walnut; options.hardware = bar; colors.floor = White oak; floorWidth = 9; options.officeDoor = pocketGrid; options.fireplace = slab; options.dormer.decor = vent; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.walls = seams; dormerColors.walls.metal = White; dormerColors.trim = Bright white |
| Long charcoal brick | dormerAngle = 36; colors.brick = Charcoal; colors.shingle = Black; colors.frame = Black; options.windowTrim = none; options.frontDoor = modern; colors.entry = Honey oak; options.garageDoor = planks; colors.garage = Honey oak; options.columnStyle = brick; colors.walk = Charcoal; colors.walls = Agreeable Gray SW 7029; colors.cabinets = Honey oak; options.hardware = edge; colors.floor = Honey oak; floorWidth = 9; options.fireplace = charcoal; options.dormer.gable = printed; options.dormer.decor = none; options.dormer.walls = longBrick; dormerColors.walls.brick = Charcoal; dormerColors.gable.wood = Honey oak; dormerColors.trim = Black; options.undermount = true |
| Gray stone and chestnut | dormerAngle = 46; colors.brick = Light gray; colors.shingle = Pewter gray; colors.frame = Charcoal; options.windowTrim = sill; colors.windowTrim = Granite gray; options.frontDoor = full; colors.entry = Chestnut; options.garageDoor = middle; colors.garage = Chestnut; options.columnStyle = twin; colors.columns = Chestnut; colors.walk = Silver gray; colors.walls = Agreeable Gray SW 7029; colors.cabinets = Chestnut; options.hardware = squareKnob; colors.floor = Natural oak; floorWidth = 7; options.fireplace = ashlar; options.dormer.gable = composite; options.dormer.decor = none; options.dormer.band = all; options.dormer.walls = slabs; dormerColors.walls.stone = Light gray; dormerColors.gable.wood = Chestnut; dormerColors.trim = Charcoal |

<!-- /data -->

**Furniture the owner moved**

From the spots in the furniture tables of this file, with the options of "Custom home" on.

<!-- data:layout -->

| Piece | Right | Toward the front | Turned |
| --- | --- | --- | --- |
| ball locker/locker1 | -789" | 328" |  |
| bedroom 2/bed1 | 0.1" | -0.2" |  |
| bedroom 2/desk1 | -22.6" | 0.2" |  |
| bedroom 2/deskChair1 | -22.6" | -10" |  |
| bedroom 2/sofa1 | -25" | 0.7" |  |
| bedroom 5/bed1 | 18.5" | 102" | 90° |
| bedroom 5/bench1 | removed |  |  |
| bedroom 5/desk1 | removed |  |  |
| bedroom 5/deskChair1 | removed |  |  |
| bedroom 5/nightstand1 | 94.7" | 178" | 90° |
| bedroom 5/nightstand2 | 11.9" | 94" | 90° |
| bedroom 5/sofa1 | 48.4" | -25" | 270° |
| bedrooms 3 and 4/bed1 | 0.1" | -0.5" |  |
| bedrooms 3 and 4/desk1 | 0" | 1.3" |  |
| bedrooms 3 and 4/desk2 | 0" | 12.3" |  |
| bedrooms 3 and 4/deskChair1 | -8" | 1.3" |  |
| bedrooms 3 and 4/deskChair2 | -3" | 12.3" |  |
| bedrooms 3 and 4/nightstand1 | 0" | 1" |  |
| bedrooms 3 and 4/sofa1 | -0.7" | 6" |  |
| bedrooms 3 and 4/sofa2 | 0.7" | 7.3" |  |
| firewood/rack1 | -875" | 87" |  |
| game table/bookcase1 | -181.4" | 248" |  |
| guest room/bed1 | -56.5" | 9" | 180° |
| guest room/mediaConsole1 | removed |  |  |
| guest room/nightstand1 | -125.7" | 9" | 180° |
| guest room/nightstand2 | -125.7" | 8.6" | 180° |
| guest room/swivel1 | 87" | -4" | 225° |
| kids study/beanbag1 | removed |  |  |
| kids study/bookcase1 | -32.5" | -34.1" |  |
| kids study/bookcase2 | removed |  |  |
| kids study/desk1 | -43.6" | -8.6" | 90° |
| kids study/desk2 | 22" | -8.6" | 270° |
| kids study/deskChair1 | -33" | 14.3" | 90° |
| kids study/deskChair2 | 7" | 14.3" | 270° |
| library/deskChair1 | 30" | -4" |  |
| library/sofa1 | -0.1" | -11" |  |
| library/standingDesk1 | 30.4" | 0.6" |  |
| loft/bookcase1 | removed |  |  |
| loft/mediaConsole1 | -10" | 0.1" |  |
| loft/side1 | removed |  |  |
| loft/side2 | -3" | -27" |  |
| loft/sofa1 | -7" | -24" |  |
| loft/swivel1 | removed |  |  |
| loft/swivel2 | removed |  |  |
| loft/table1 | removed |  |  |
| patio furniture/chair1 | 40" | 3" |  |
| patio furniture/chair2 | -44" | 4" |  |
| patio furniture/table1 | removed |  |  |
| porch chairs/chair3 | removed |  |  |
| porch chairs/chair4 | removed |  |  |
| porch chairs/table2 | removed |  |  |
| rec room/bench1 | removed |  |  |
| rec room/foosball1 | 37" | 4" | 180° |
| rec room/mediaConsole1 | 0.3" | 19" |  |
| rec room/side1 | -46" | -125" |  |
| rec room/sofa1 | -48" | 15" |  |
| rec room/swivel1 | -19" | -17" | 90° |
| rec room/table1 | removed |  |  |
| rug and chairs/swivel1 | removed |  |  |
| rug and chairs/swivel2 | removed |  |  |
| shoe bench/box1 | -59" | 33" | 180° |
| sofa/side1 | removed |  |  |
| sofa/sofa1 | -12" | -5" |  |
| tree and piano/piano1 | -5.5" | -1" |  |

<!-- /data -->

## 23. The web page

One HTML file that opens from disk, made with three.js, with no network needed. The model fills the page, with one panel on the side
and no notes, help text or badges.

- **Opening:** always on 3D, Exterior, in daylight, with no door, window or appliance open, whatever was chosen on the last visit or is in a link. The
  panel and the outside show first, and the inside is filled in just after.
- **Design:** the list of designs, save as, share link, delete.
- **View:** 3D, front, rear, left, right, top and walk around. The flat views show sizes of the house on the outside of the brick, heights at the
  left, and at the front the distance to the property line. Top, of the whole house, shows the lot's width and depth and the front, rear and side setbacks.
  In the same section: exterior, second floor, first floor, basement; room sizes, furniture, ceiling lights, doors open, windows open, appliances open, 1 ft grid. Upper floors and
  ceilings are hidden on a chosen floor. Ceiling lights start hidden, in every view: the hanging ones, and during a walk the canned ones too. The lighting test and the circles show them anyway. Edit, beside furniture, lets loose furniture on the shown floor, or outside with the whole house shown, and what is in the garage, be dragged, turned by 45°, deleted and put back,
  with a bar of five buttons: Rotate, Delete, Undo, Reset and Done. The chosen piece is blue, or red where it runs into something. The layout is saved
  and goes along in a share link.
- **House stats:** living area, windows, flooring, bricks (6.86 per sq ft, or 3.75 long thin ones, plus 10%), dormer stone, lot coverage.
- **Lighting:** a lighting test that turns off the sun and sky and shows one floor from above, or all of them from outside and on a walk, by their own lamps only. Checkboxes for each
  room and each kind of light (wall, table, hanging, under cabinets, step, canned, floodlights), buttons for all rooms and no rooms, and how many lights of each kind the chosen rooms have on each floor. The fire is off in it.
- **The house:** the sliders, styles, colors and switches in this file, by the part of the house they change, each section with a Reset button. Most choices have a Show button that moves the camera to them.
  - **Roof:** height, roofing and its color, trim and gutters, no dormers, the dormers. **Exterior:** walls and their color, outside lights, house number, deck; the porch's columns, paving, chairs, level and walkway.
  - **Windows:** colors, grids, frosting, outside trim, and the windows that can change. **Doors:** front door, garage doors and side door, inside doors and handles.
  - **Flooring:** hardwood color and board width, and the tile, everywhere or by room. **Kitchen:** cabinets, hardware, sink, wall lamps.
  - **Rooms:** wall and built-in colors, living room, dining room. **Layout:** the switches that move walls inside.
- **Walk around:** first person first, third person as a choice, keyboard or Xbox controller. Doors open by themselves. A click opens a cabinet or drawer, here and in the 3D view. One button uses what a white dot
  marks: appliances, seats, beds, sinks, fire, broom. The person is bald with a short beard shadow, a Visual Studio T-shirt and jeans.
  Furniture has small hit boxes, so nobody gets stuck.

## 24. The owner's rules

- The architect's drawings decide the plan, the elevations and the roof. The owner's own changes are options. The door between kitchen
  and mud room stays.
- All hardware is bronze, never black. Levers, not knobs.
- All doors are 8 ft tall, apart from the drawn front pair. Closet doors open out of the closet, apart from those the drawings
  turn inward (section 8).
- Standard cabinet sizes only, with filler at the walls. Drawers in every vanity. Trash cans under the sink, never out in the room.
- 20" between counter and upper cabinets, in both kitchens. Ovens stay low enough to reach.
- The speed oven is the only microwave.
- Closets only as the builder can make them: white panels, fixed shelves, rods. No closet drawers.
- Dresses in the kids' closets hang within reach. High shelves out of reach stay empty.
- Wall tile up to the ceiling in every shower and at the tubs, and shower heads in the middle of their wall.
- No bare wall inside the steam shower: tile and glass to the ceiling, a tiled level ceiling, a sealed door that opens out.
- Vegetables, not flowers. Paver corners are square. A paver strip inside the fence for mowing.
- No hose or cans in sight of the street. No gas grill or gas heater under a roof.
- `flushPorch` makes the porch level with the front door's sill, so that nobody trips. The drawings put it 6" lower.
- Benches and seats keep clear of the patio door's steps, for shoes.
- No window grids on basement windows and high short ones.
- Never add wicker baskets anywhere.
- No staging: no candles, vases, plants, table runners, throw pillows, blankets, baskets, bottles, fruit bowls, cutting boards or loose books on tables. What shows the use of a place stays, like the Christmas tree.
- Color menus always have the full list of paints and wood grains.
- Never write the street or the full address in the project. The house number alone is fine; he had it put in the model.
- Taste: mushroom, tan and oatmeal fabric, brass lights, woven wood shades, natural oak.

## 25. Removed or rejected

Do not bring these back: the mud room's closet with its door, its shelving tower at the garage door (its baskets are now in the built-ins), and its low jacket rod; rugs and framed pictures in any room; fabric drapes; wicker baskets anywhere; staging decoration; a separate brick color for the outside of the fireplace; chest freezer and folding tables in the basement storage room; towel bars; pocket doors, except the guest bath's and its toilet's and the options for the kids' study and the office; cushions on the cubby bench; library shelves and plant; the entry's three white wall frames; entry table,
lamp, mirror and rug; dark trim in the hall; loft game table; upstairs water heater; coffee tables outside the loft and rec room;
dressers; bookcases in bedrooms; floor lamps; built-ins beside the fireplace; window seats and swivel chairs in the kids' rooms;
prep kitchen microwave; arcade cabinets and ping-pong table; picnic table; rocking chairs; the fire pit with chairs on the lawn; deck furniture; outdoor trees; curved paver corners;
the hipped roof of the earlier plan and other roof tops (flat, gambrel-like, one gentler slope); a lowered shower ceiling; appliance names on the model; shadows; notes in the page.

## 26. Not settled

For the owner:

- Glass doors for the showers of Baths 2, 3 and 4, whose glass is fixed all along.
- The front door has a 6" step down to its porch, as drawn. `flushPorch` takes it away.
- Whether the town accepts steps without a landing under a door that opens out.
- The front pair is 6'-8" as drawn, against the rule of 8 ft doors. The other front door styles are 8 ft.
- The stair window is drawn far above the landing. `stairWindow` lowers it.
- Towel rings by the sinks, like the powder room's, in the upstairs and basement baths.
- Whether lights and mirrors should turn from brass to bronze.
- Whether the heating equipment and the room to service it fit the mechanical room, which is 4'-0" deep, the laundry dryer vent's longer way out from the rear wall, and the way out for the guest closet's dryer duct.
- Cubbies: five of 16", as his comment asks. That leaves about 7 1/2" beside the jacket rod's corner, so the last 17" of the rod are reached by sliding the jackets. Four cubbies of 17 3/4" would leave 18".
- Where his comments and "Custom home" say different things: see section 27.

For the architect, engineer, builder or city:

- Zone, height limit, setbacks and side yards. Lot coverage is slightly over the limits as drawn (section 13).
- Basement posts and beams, what carries the first floor's edge over the open side of the lower basement flight, and what carries the ceiling at the high windows, which stand in raised pockets of it.
- The rear low roofs' slope (about 2:12) needs special care under shingles.
- A concrete deck over the garage needs its own structure, waterproofing and drainage.
- Window wells and ways out of the basement. Which door of the front pair is the required exit.
- Steam shower: waterproofing, vapor barrier, generator size, 240 V, water and drain.
- The right hose bib's pipe runs through the garage.
- Window sizes that Andersen's 100 Series may not offer (some crank windows are over 3 ft wide or 6 ft tall).
- Egress: whether the basement's 2 ft wide crank windows open wide enough. By Andersen's 100 Series chart they leave about 16" clear, and the code asks for 20".
- Places of the electric and gas meters, and of the fiber box. AT&T decides where its line comes in, and whether it is underground.
- Where the drawings disagree, for the architect to settle: the side views draw shingles where the front view and the floor plan show the
  garage's and front porch's roofs with square ends; some window and garage door positions differ between plan and elevation; the
  fireplace bump-out is on the plan but not on the left elevation. That elevation has a basement window where its stone foot is; the model moves the window 3'-3" toward the front.
- New in the 12.28.26 drawings: the rear door sits differently on the plan and on the rear elevation. The dimensions at the rear print 15'-4" and 25'-6" for the dining bump-out's sides, but its walls are drawn at 15'-10" and about 25'-0"; the model follows the walls.
  The front steps are on the plan and not on the elevation. The back steps are two on the plan and three on the elevation. Bedroom 5's closet prints 4'-0" deep and is drawn about 3'-8".
- The small door for groceries between garage and pantry: fire rating, and its new height, with the sill at the pantry's floor instead of 2'-6" above it.

## 27. The comments for the architect

`architect-comments.html`, beside the `home-3d` folder, has the owner's 10 comments on the 12.28.26 drawings, each with its piece of the drawing, and 7 views of
"Custom home" without a house number. It is shared with the architect by link. Each comment has a "Done" checkbox. The checkmarks are saved in a jsonbin.io bin, named with its key in
`architect-comments-save.js`; while those are empty the checkboxes stay hidden. Never write the key anywhere else.

A new set of comments replaces the old one, and its numbers start at 1 again. One added to the present set takes the next number, under its own sheet, so the others keep theirs. A checkmark is saved under the comment's `id` in the page without its first letter,
such as `1228-1`, so give each set the date of its drawings; plain numbers belong to the 12.27.26 set. Take the 7 views again when the outside changes.

| # | What he asks | In the model |
| --- | --- | --- |
| 1 | Should the drawings mention plumbing for a future kitchen or bar in the rec room, by the stairs? | Nothing there |
| 2 | On the south elevation, the low roof beside Bedroom 2 still starts where its wall was before the room got 1 ft deeper | Yes, that roof starts at the new wall |
| 3 | Another, lower stair window, or this one moved down for the landing | Moved down in Custom home (`stairWindow`). As drawn in the house as drawn |
| 4 | Should the office's side window have the row of small panes on top, or match the window to its left? | It matches, without them, so that its outer two are big enough for egress |
| 5 | The guest closet back to the first blueprint's layout, because the space in front of the closet shelves is small | On in Custom home, which the page opens with: `guestSplit` is the first layout. Off in the house as drawn |
| 6 | Bedroom 5's closet wall moved 1 ft into the bedroom, for more room to walk in the closet | As drawn. The closet is 3'-8" deep |
| 7 | The master bedroom's rear windows taller, like the ones on the floor below | As drawn. Their sill is 3'-2" above the floor; the ones below start at 1'-8" |
| 8 | A bathtub instead of the shower in the basement bath | Yes, Bath 5 has a tub with a shower over it |
| 9 | The master bath's shower 6 ft long, 6" shorter, for a wider way to the closet and an easier fit for its door | As drawn, 6'-6". `shortShower` makes it 6 ft and centers the door; it is on in Custom home |
| 10 | Three high, long picture windows in the garage, and its side door moved a little to be centered between two of them | The windows are always there. `sideDoor` centers the door; it is on in Custom home and off in the house as drawn |

The 24 comments on the 12.27.26 drawings are all done and off the page. The model differs from one of them, a later choice of his: the mud room shelves are 18" inside instead of 21", for his wire
baskets.
