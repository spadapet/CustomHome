# House design

Everything needed to build this house's 3D model again from nothing: walls, openings, roof, stairs, cabinets,
furniture positions, site, options, styles, colors and the owner's rules. It describes the choices the model
opens with, and what every option changes.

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

## 1. How to use this file

- The tables between `<!-- data:... -->` marks are written by `src/spec.mjs` from the model, each time it is built.
  Do not edit them by hand. The words around them are written by hand.
- Numbers without a unit are decimal feet. Sizes such as 7'-3" are feet and inches.
- If the words and a table disagree, the table is right.
- A good order for a new start: levels and lot (2, 13), walls with their openings (7, 8), floors and stairs (10),
  roof (11), porches and garage (12), built-ins (14 to 17), furniture (18), then options, styles and colors
  (4, 9, 20 to 22).
- Furniture is given as the space it fills and the way it faces. Any reasonable 3D model of that size will do.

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
| GRADE | -1.9 | grass around the house |
| PAVER | -1.83 | top of the pavers |
| GARAGE_FLOOR | -1.75 | garage floor |
| PORCH | -0.04 | front porch |
|  | 0 | first floor |
| CEIL | 9 | first floor ceiling |
| FLOOR2 | 10.27 | second floor |
| PLATE2 | 19.27 | second floor ceiling, where the roof starts |
|  | 32.1 | highest ridge with the default roof, 34 ft above the grass |

<!-- /data -->

The second floor is 17 stair risers of 7 1/4" above the first, and the basement floor as far below it. All three
floors have 9 ft ceilings.

## 3. The house in short

A two-story brick house with a finished basement, an attached two-car garage on the right with rooms above it, a
steep hipped roof with three front gables, a shallow front porch and a covered back porch. Five bedrooms (four
upstairs, one in the basement) and a guest room on the first floor. The dining area is a bump-out at the rear.

- **First floor, left to right, rear to front:** family room, dining bump-out, kitchen, prep kitchen with pantry;
  stairs, kids' study, mud room, garage; library, hall and front door, guest room.
- **Second floor:** master bedroom, bath and closet across the rear; loft in the middle; Bedroom 2 with its bath,
  the laundry and a mechanical room over the garage; Bedrooms 4 and 3 at the front with a bath each.
- **Basement:** rec room and game area at the rear, Bedroom 5 with closet under the prep kitchen, a bath and a
  closet on the left, and one long unfinished storage and furnace room across the front.

<!-- data:totals -->

| What | Amount |
| --- | --- |
| First floor living area | 1983 sq ft |
| Second floor living area | 2006 sq ft |
| Finished basement | 1543 sq ft |
| Unfinished basement | 343 sq ft |
| Windows on the first floor, second floor and in the basement | 30, 25, 6 |
| Hardwood | 3180 sq ft |
| Bathroom tile | 422 sq ft |
| Other tile | 203 sq ft |
| Luxury vinyl in the basement | 1485 sq ft |

<!-- /data -->

Windows side by side count separately. The first floor's area starts from the architect's printed 1994 sq ft and the
second floor's from 2005 sq ft, corrected for the options.

## 4. Options and sliders

Switches in the panel:

<!-- data:options -->

| `id` | Name in the panel | Default | Only with |
| --- | --- | --- | --- |
| `dining` | Dining room 1 ft deeper | off |  |
| `stairs` | Close the stair gap, 4'-6" treads | on |  |
| `wrapWalk` | Walkway around the front porch | on |  |
| `insetSteps` | Front steps set into the porch | off |  |
| `pebblePorch` | Whole front porch and steps in aggregate | off |  |
| `lowPatio` | Back patio at ground level, steps at the door | off |  |
| `yardSteps` | Patio door steps toward the yard | off | `lowPatio` |
| `noLanding` | No landing, steps start at the patio door | off | `yardSteps` |
| `squareCorners` | Square bedroom corners at the front | off |  |
| `wideLaundry` | Rectangular laundry room, wider dormer | off |  |
| `deck` | Deck above the garage | off |  |
| `shortEave` | Garage roof overhang cut to 1 ft | off |  |
| `grids` | Andersen 100 windows with grids | off |  |
| `dropSteps` | Garage steps inside the mud room | on |  |
| `undermount` | Undermount kitchen sink | off |  |
| `fridgePair` | Fridge and freezer together, ovens on the left | on |  |
| `sideEgress` | Basement bedroom window on the side | on |  |
| `recEgress` | Egress window in the basement living area | on |  |

<!-- /data -->

What they do beyond the walls in section 9:

- **`dining`** pushes the dining bump-out's rear wall back 1 ft, from y -4.67 to -5.67, with its roof, porch and the
  game area below. Its side windows grow from about 2 ft to 3 ft wide.
- **`stairs`** makes both flights 4'-6" wide, so no gap is left between them. Off, they are 4 ft wide with a gap.
- **`wrapWalk`** carries the left walk around the porch to the front walk, in front of the shrubs. Off, it ends at
  two steps set into the left end of the porch, between the house and the corner column.
- **`insetSteps`** cuts the front steps into the porch (to y 55.06) with 12" treads. Off, they stand in front of it.
- **`pebblePorch`** makes the front porch's base and all its steps the same aggregate concrete as its top. The walks stay pavers.
- **`lowPatio`** lowers the back porch from z -0.3 to the pavers (z -1.83) and puts the steps at the patio door:
  a landing (x 12.5 - d to 16.16 - d, back to the dining bump-out's rear wall) and two treads down to the left.
- **`yardSteps`** turns those steps toward the yard. **`noLanding`** leaves out the landing: two treads of 1.1 ft
  and three equal risers straight from the door.
- **`squareCorners`** gives Bedrooms 3 and 4 square front corners, with wider front gables.
- **`wideLaundry`** makes the laundry a plain rectangle. Its dormer grows 16" on each side, so the left inside corner is
  gone and the window stays centered. On the right the inside wall stays, with solid wall out to the dormer's side. The
  mechanical room's window moves 10" right. The counter gains a 15" drawer cabinet at its left end.
- **`deck`** puts a concrete deck above the garage (section 12).
- **`shortEave`** cuts the garage roof's reach from 5 ft past the house front line to 1 ft past the doors (y 48 instead of 52).
- **`grids`** adds bars to windows and glass doors (section 8).
- **`dropSteps`** sinks the two garage steps into the mud room. Off, the door is flush with the mud room's wall and
  the steps are in the garage at x 46.25 to 48.25.
- **`undermount`** changes the apron sink to an undermount one.
- **`fridgePair`** puts freezer and refrigerator side by side with the ovens at the end nearest the cooktop. Off,
  the order is freezer, ovens, refrigerator.
- **`sideEgress`** puts Bedroom 5's window on the garage side, with a closet across its front. Off, the window is at
  the rear and the closet is at the right, and the air conditioners and garden move.
- **`recEgress`** gives the rec room a window to climb out of, with a well. Off, two strips at the ceiling replace it.

Settings with a value:

<!-- data:choices -->

| Setting | Default |
| --- | --- |
| `mud` | 78 |
| `dine` | 6 |
| `hardware` | fluted |
| `garageDoor` | arched |
| `frontDoor` | arched |
| `windowTrim` | lintel |
| `columnStyle` | groove |
| `columnSize` | regular |
| `lightStyle` | lantern |
| `numberPlace` | door |
| `houseNumber` | 123 |
| `fireplace` | ledge |
| `roofing` | shingles |
| `siding` | brick |

<!-- /data -->

Also in the panel, with their defaults: roof angle 54° (20 to 60), greatest height 34 ft above the grass (30 to 38),
floor board width 7.5", furniture shown, room labels and the 1 ft grid off, doors and appliances closed. The house
number is a stand-in; the real one is typed in the page and never saved in the project.

**Mud room width** (`mud`, 72 to 96 inches) and **dining room moved toward the fireplace** (`dine`, 0 to 36 inches):

- `m = (mud - 72) / 12`, `d = m + dine / 12`, `sink = m + dine / 24`, all in feet. By default m = 0.5, d = 1 and sink = 0.75.
- The wall between kitchen and mud room is at x 39.25 - m to 39.67 - m. The kitchen's island, cooktop and tall
  cabinets move with it. The prep kitchen and the mud room get wider by m, the mud room closet too.
- The dining bump-out is at x 16.5 - d to 31.67 - d. The family room loses that width, and its rear window moves
  left with it by up to 1.5 ft, then gets narrower. The patio door moves with the bump-out.
- The kitchen sink and its window stay centered on their counter, so they move by `sink`.
- The sectional, its rug and the lamp table move by d. When the couch is too close, one swivel chair leaves.

Room sizes that change:

<!-- data:ranges -->

| `mud` in inches | 72 | 78 | 84 | 96 |
| --- | --- | --- | --- | --- |
| FAMILY ROOM | 15'-8" x 21'-0" | 15'-2" x 21'-0" | 14'-8" x 21'-0" | 13'-8" x 21'-0" |
| PANTRY / PREP | 15'-5" x 8'-0" | 15'-11" x 8'-0" | 16'-5" x 8'-0" | 17'-5" x 8'-0" |
| MUD ROOM | 6'-0" x 11'-5" | 6'-6" x 11'-5" | 7'-0" x 11'-5" | 8'-0" x 11'-5" |
| CLOSET | 3'-6" x 2'-1" | 4'-0" x 2'-1" | 4'-6" x 2'-1" | 5'-6" x 2'-1" |

| `dine` in inches | 0 | 6 | 18 | 36 |
| --- | --- | --- | --- | --- |
| FAMILY ROOM | 15'-8" x 21'-0" | 15'-2" x 21'-0" | 14'-2" x 21'-0" | 12'-8" x 21'-0" |
| KITCHEN | 12'-1" x 20'-11" | 12'-7" x 20'-11" | 13'-7" x 20'-11" | 15'-1" x 20'-11" |

<!-- /data -->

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
| Prep kitchen and pantry | PANTRY / PREP | 46.75, 5.5 | 15'-11" | 8'-0" | 121 sq ft | 15'-11" x 8'-0" |
| Mud room | MUD ROOM | 42.35, 14.5 | 6'-6" | 11'-5" | 68 sq ft | 6'-6" x 11'-5" |
| Mud room closet | CLOSET | 41.18, 8.96 | 4'-0" | 2'-1" | 8 sq ft | 4'-0" x 2'-1" |
| Kids study | KIDS STUDY | 26, 25 | 12'-0" | 9'-1" | 102 sq ft | 12'-0" x 9'-1" |
| Guest bath | BATH | 26, 32.2 | 8'-7" | 5'-2" | 44 sq ft | 12'-0" x 5'-4" |
| Guest toilet room | Guest toilet room |  | 3'-0" | 5'-2" | 16 sq ft | none |
| Guest room | GUEST ROOM | 26, 45 | 12'-0" | 12'-0" | 158 sq ft | 12'-0" x 12'-0" |
| Guest room closet | WIC | 29.8, 37 | 4'-6" | 3'-10" | 17 sq ft | 4'-6" x 3'-8" |
| Guest washer and dryer | W/D | 21.7, 36.6 | 3'-4" | 3'-10" | 13 sq ft | 3'-4" x 3'-10" |
| Library | LIBRARY | 6.6, 44.5 | 12'-3" | 13'-0" | 159 sq ft | 12'-3" x 13'-0" |
| Foyer and hall | FOYER | 16.6, 46.5 | 6'-0" | 31'-9" | 323 sq ft | 6'-0" wide |
| Powder room | PWDR | 3.9, 35.6 | 6'-1" | 6'-0" | 37 sq ft | 6'-1" x 6'-0" |
| Coat closet | CLOSET | 10.6, 32.3 | 6'-1" | 2'-3" | 14 sq ft | 6'-1" x 2'-3" |
| Garage | GARAGE | 44, 31 | 22'-6" | 23'-7 1/2" | 653 sq ft | 22'-6" x 23'-8" |

### Second floor

| Room | Name on the plan | A point in it (x, y) | Clear width (x) | Clear depth (y) | Area | Printed size |
| --- | --- | --- | --- | --- | --- | --- |
| Master bedroom | MASTER BEDROOM | 11.5, 8 | 16'-0" | 20'-7" | 326 sq ft | 16'-0" x 20'-7" |
| Master bath | MASTER BATH | 22, 13.2 | 10'-4" | 17'-5 1/2" | 151 sq ft | 10'-4" x 17'-5" |
| Master toilet room | Master toilet room |  | 3'-0" | 6'-0" | 18 sq ft | none |
| Master linen closet | Master linen closet |  | 1'-11" | 2'-7 1/2" | 5 sq ft | none |
| Master closet | MASTER WIC | 32.6, 8.6 | 9'-0" | 14'-4 1/2" | 129 sq ft | 9'-0" x 14'-5" |
| Storage closet | STORAGE | 30.8, 16.8 | 5'-5 1/2" | 2'-7 1/2" | 14 sq ft | 5'-6" x 2'-8" |
| Loft | LOFT | 26, 21.6 | 19'-9" | 13'-6" | 287 sq ft | 19'-9" x 13'-6" |
| Upstairs hall | Upstairs hall |  | 16'-5" | 14'-9" | 180 sq ft | none |
| Bedroom 2 | BEDROOM 2 | 44.5, 18.4 | 12'-1 1/2" | 12'-9" | 164 sq ft | 12'-2" x 12'-9" |
| Bath 2 | BATH 2 | 52.6, 19.4 | 5'-0" | 8'-10 1/2" | 44 sq ft | 5'-0" x 8'-10" |
| Bedroom 2 closet | WIC | 52.2, 23.4 | 5'-0" | 5'-0" | 25 sq ft | 5'-0" x 5'-0" |
| Laundry | LAUNDRY | 44.2, 27.6 | 12'-2" | 8'-0" | 96 sq ft | 12'-2" x 7'-0" |
| Mechanical room | MECH | 52.8, 28.4 | 5'-0" | 5'-6" | 27 sq ft | 5'-0" x 5'-6" |
| Bedroom 3 | BEDROOM 3 | 26, 43.8 | 12'-6" | 14'-0" | 180 sq ft | 12'-6" x 14'-0" |
| Bedroom 4 | BEDROOM 4 | 7.6, 42.4 | 12'-2" | 15'-0" | 194 sq ft | 12'-2" x 15'-0" |
| Bath 3 | BATH 3 | 27.4, 35.6 | 9'-6" | 5'-0" | 47 sq ft | 9'-6" x 5'-0" |
| Bath 4 | BATH 4 | 5.2, 35 | 9'-6" | 5'-0" | 47 sq ft | 9'-6" x 5'-0" |
| Linen closet | CLOSET | 11.6, 34 | 2'-0" | 5'-0" | 10 sq ft | 2'-0" x 5'-0" |
| Bedroom 4 closet | WIC | 16.3, 42.5 | 5'-7" | 5'-4" | 30 sq ft | 5'-7" x 5'-4" |
| Bedroom 3 closet | WIC | 16.3, 48.3 | 5'-7" | 5'-4 1/2" | 30 sq ft | 5'-7" x 5'-4" |

### Basement

| Room | Name on the plan | A point in it (x, y) | Clear width (x) | Clear depth (y) | Area | Printed size |
| --- | --- | --- | --- | --- | --- | --- |
| Rec room | REC ROOM | 23, 13 | 31'-1" | 39'-1 1/2" | 1048 sq ft | 31'-1" x 39'-2" |
| Game area | GAME AREA | 23, 0.6 | 13'-11 1/2" | 5'-0" | 70 sq ft | 14'-0" wide |
| Bedroom 5 | BEDROOM 5 | 38.9, 12 | 13'-1" | 15'-6" | 280 sq ft | 13'-1" x 15'-6" |
| Bedroom 5 closet | WIC | 38.9, 18.5 | 13'-1" | 4'-8" | 61 sq ft | 13'-1" x 4'-8" |
| Bath 5 | BATH 5 | 4, 35.8 | 6'-2" | 8'-4 1/2" | 52 sq ft | 6'-2" x 8'-5" |
| Closet under the stairs | CLOSET | 9.8, 29 | 11'-2" | 4'-6" | 100 sq ft | 4'-6" x 4'-6" |
| Storage and furnace room | STORAGE / FURNACE | 18, 46 | 31'-1" | 10'-7 1/2" | 330 sq ft | 31'-1" x 10'-7" |

<!-- /data -->

## 6. How walls are built

- **Outer walls:** a wall 0.58 ft thick inside, and 0.34 ft (4") of brick outside it. In the walls table, x and y are the
  inside wall. The brick is outside of that, so the left wall's brick runs from x 0 to 0.34. Siding uses the same
  thickness, dormer cladding (stucco) about 1".
- `e0` and `e1` say how far the brick goes past the start and the end of the wall. Without them it is 0.34 ft, which wraps
  an outside corner. A negative number is an inside corner, where the brick stops short.
- **First floor** walls run from z 0 to 9 and the brick on from the ground up through the floor above.
  **Second floor** walls run from 10.27 to 19.27. **Basement** walls are concrete from -10.27 to -1.27, under the
  outer walls of the first floor, without the garage.
- **Inner walls** are 5" thick finished, or as the table gives.
- **Dormer walls** start at z 9.7, 1 ft in front of the main front wall. Each has a front and two short side walls.
- Below the first floor the brick goes down to the grass.
- Garage walls go down to the garage floor at z -1.75.

The stair window belongs to both floors: it is centered on the second floor's level, from 2.75 ft below to 2.75 ft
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
| 0S7 | 55.08 to 55.66 | 0.33 to 9.58 | outer, faces right; concrete, no brick |
| 0W8 | 45.5 to 55.66 | 9 to 9.58 | outer, faces the front; concrete, no brick; e0 -0.58 |
| 0S9 | 45.5 to 46.08 | 9 to 22.08 | outer, faces right; concrete, no brick; e0 -0.58 |
| 0W10 | 32 to 46.08 | 21.5 to 22.08 | outer, faces the front; concrete, no brick; e0 -0.58 |
| 0S11 | 32 to 32.58 | 21.5 to 51.66 | outer, faces right; concrete, no brick; e0 -0.58 |
| 0W12 | 0.34 to 32.58 | 51.08 to 51.66 | outer, faces the front; concrete, no brick |
| 0i1 | 32 to 32.41 | 0.91 to 21.5 |  |
| 0i2 | 32.41 to 45.5 | 16.4 to 16.82 |  |
| 0i3 | 0.92 to 11.58 | 21.5 to 21.91 |  |
| 0i4 | 4.91 to 12.5 | 26.41 to 26.74 |  |
| 0i5 | 12.1 to 12.5 | 26.74 to 31.25 |  |
| 0i6 | 0.92 to 12.5 | 31.25 to 31.66 |  |
| 0i7 | 7.1 to 7.5 | 31.66 to 40.05 |  |
| 0i8 | 0.92 to 32 | 40.05 to 40.46 |  |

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
| 1W10 | 0.34 to 32.58 | 51.08 to 51.66 | outer, faces the front; brick or siding; skin up to z 10.3 |
| 1i1 | 38.75 to 39.17 | 0.91 to 21.84 |  |
| 1i2 | 43.61 to 55.08 | 8.92 to 9.5 |  |
| 1i3 | 39.17 to 43.19 | 7.5 to 7.92 |  |
| 1i4 | 39.17 to 43.19 | 10 to 10.42 |  |
| 1i5 | 43.19 to 43.61 | 7.5 to 10.42 |  |
| 1i6 | 45.66 to 46.25 | 9.34 to 18.05 |  |
| 1i7 | 43.83 to 46.25 | 17.55 to 18.05 |  |
| 1i8 | 43.83 to 44.42 | 18.05 to 22.42 |  |
| 1i9 | 29.33 to 46.25 | 21.84 to 22.42 |  |
| 1i10 | 29.33 to 29.75 | 19.34 to 22.25 |  |
| 1i11 | 19.58 to 29.75 | 19.34 to 19.75 |  |
| 1i12 | 19.58 to 20 | 19.34 to 51.08 |  |
| 1i13 | 32 to 32.58 | 21.84 to 46.66 |  |
| 1i14 | 20 to 32 | 28.84 to 29.25 |  |
| 1i15 | 23 to 23.42 | 29.25 to 31 |  |
| 1i16 | 28.58 to 29 | 29.25 to 34.42 |  |
| 1i17 | 20 to 32 | 34.42 to 34.83 |  |
| 1i18 | 23.34 to 23.75 | 34.83 to 39.09 |  |
| 1i19 | 20 to 23.75 | 38.66 to 39.09 |  |
| 1i20 | 27.08 to 27.5 | 34.83 to 39.09 |  |
| 1i21 | 27.08 to 32 | 38.66 to 39.09 |  |
| 1i22 | 0.92 to 13.92 | 31.25 to 31.66 |  |
| 1i23 | 7 to 7.42 | 31.66 to 37.67 |  |
| 1i24 | 7.42 to 13.92 | 33.91 to 34.34 |  |
| 1i25 | 13.5 to 13.92 | 31.25 to 34.34 |  |
| 1i26 | 0.92 to 13.58 | 37.67 to 38.08 |  |
| 1i27 | 13.17 to 13.58 | 37.67 to 51.08 |  |

### Second floor

| Wall | x | y | Notes |
| --- | --- | --- | --- |
| 2N1 | 0.34 to 0.92 | 0.33 to 51.66 | outer, faces left; brick or siding |
| 2E2 | 0.34 to 37.67 | 0.33 to 0.91 | outer, faces the rear; brick or siding; e1 0 |
| 2S3 | 37.09 to 37.67 | 0.33 to 12.07 | outer, faces right; brick or siding; e0 0.34; e1 -0.58 |
| 2E4 | 37.09 to 55.66 | 11.49 to 12.07 | outer, faces the rear; brick or siding; e0 -0.58 |
| 2S5 | 55.08 to 55.66 | 11.49 to 32.83 | outer, faces right; brick or siding |
| 2W6 | 32 to 38.83 | 32.25 to 32.83 | outer, faces the front; brick or siding; e0 -0.92; e1 -0.58 |
| 2W7 | 49.66 to 55.66 | 32.25 to 32.83 | outer, faces the front; brick or siding; e0 -0.58 |
| 2S8 | 32 to 32.58 | 32.25 to 51.66 | outer, faces right; brick or siding; e0 -0.66 |
| 2W9 | 0.34 to 1.71 | 51.08 to 51.66 | outer, faces the front; brick or siding; e1 -0.58 |
| 2W10 | 31.8 to 32.58 | 51.08 to 51.66 | outer, faces the front; brick or siding; e0 -0.58 |
| 2W11 | 13.09 to 19.88 | 51.08 to 51.66 | outer, faces the front; brick or siding; e0 -0.58; e1 -0.58 |
| 2W12 | 1.13 to 13.67 | 52.08 to 52.66 | outer, faces the front; dormer cladding, no brick; from z 9.7 |
| 2N13 | 1.13 to 1.71 | 51.08 to 52.66 | outer, faces left; dormer cladding, no brick; e0 -0.02; from z 9.7 |
| 2S14 | 13.09 to 13.67 | 51.08 to 52.66 | outer, faces right; dormer cladding, no brick; e0 -0.02; from z 9.7 |
| 2W15 | 19.3 to 32.38 | 52.08 to 52.66 | outer, faces the front; dormer cladding, no brick; from z 9.7 |
| 2N16 | 19.3 to 19.88 | 51.08 to 52.66 | outer, faces left; dormer cladding, no brick; e0 -0.02; from z 9.7 |
| 2S17 | 31.8 to 32.38 | 51.08 to 52.66 | outer, faces right; dormer cladding, no brick; e0 -0.02; from z 9.7 |
| 2W18 | 38.25 to 50.24 | 33.25 to 33.83 | outer, faces the front; dormer cladding, no brick; from z 9.7 |
| 2N19 | 38.25 to 38.83 | 32.25 to 33.83 | outer, faces left; dormer cladding, no brick; e0 -0.02; from z 9.7 |
| 2S20 | 49.66 to 50.24 | 32.25 to 33.83 | outer, faces right; dormer cladding, no brick; e0 -0.02; from z 9.7 |
| 2i1 | 16.92 to 17.34 | 0.91 to 18.65 |  |
| 2i2 | 0.92 to 14.74 | 21.5 to 21.91 |  |
| 2i3 | 17.34 to 19.6 | 3.55 to 3.9 |  |
| 2i4 | 19.25 to 19.6 | 0.91 to 3.9 |  |
| 2i5 | 24.25 to 24.67 | 0.91 to 7.33 |  |
| 2i6 | 24.25 to 27.67 | 6.91 to 7.33 |  |
| 2i7 | 27.67 to 28.09 | 0.91 to 18.35 |  |
| 2i8 | 17 to 37.5 | 18.35 to 18.77 |  |
| 2i9 | 28.09 to 37.5 | 15.3 to 15.72 |  |
| 2i10 | 33.55 to 33.97 | 15.72 to 18.35 |  |
| 2i11 | 37.08 to 37.5 | 12.07 to 15.72 |  |
| 2i12 | 37.08 to 37.5 | 18.35 to 32.25 |  |
| 2i13 | 37.5 to 49.66 | 24.83 to 25.25 |  |
| 2i14 | 49.66 to 50.08 | 12.07 to 32.25 |  |
| 2i15 | 50.08 to 55.08 | 20.95 to 21.37 |  |
| 2i16 | 50.08 to 55.08 | 26.35 to 26.77 |  |
| 2i17 | 0.92 to 13.25 | 31.24 to 31.66 |  |
| 2i18 | 10.42 to 10.84 | 31.66 to 36.66 |  |
| 2i19 | 12.83 to 13.25 | 31.24 to 36.66 |  |
| 2i20 | 0.92 to 22.08 | 36.66 to 37.07 |  |
| 2i21 | 22.08 to 32 | 32.25 to 32.66 |  |
| 2i22 | 22.08 to 22.5 | 32.25 to 38.08 |  |
| 2i23 | 22.08 to 32 | 37.66 to 38.08 |  |
| 2i24 | 17.78 to 18.2 | 37.07 to 39.98 |  |
| 2i25 | 13.09 to 19.5 | 39.57 to 39.98 |  |
| 2i26 | 13.09 to 13.5 | 39.57 to 51.07 |  |
| 2i27 | 19.09 to 19.5 | 39.57 to 51.07 |  |
| 2i28 | 13.5 to 19.09 | 45.3 to 45.72 |  |

<!-- /data -->

The wall across the corner of the master bedroom is laid out along x, then turned. A point (x, y) turns about the pin
(p, q) by angle a to `(p + (x-p) cos a + (y-q) sin a, q - (x-p) sin a + (y-q) cos a)`.

<!-- data:angled -->

| What | Value |
| --- | --- |
| Point it is turned about | 14.62, 21.72 |
| Turned by | 51.41° |
| Before turning: x | 14.54 to 18.72 |
| Before turning: y | 21.51 to 21.93 |
| Its door before turning | door, x 15.4 to 17.9, 2'-6", 0, 8, hinge at the left end; opens toward the rear |
| Its ends after turning | 14.57, 21.78 and 17.18, 18.52 |

<!-- /data -->

## 8. Windows and doors

"From and to" is along the wall, in x or y. Sill and head are above that floor, except in the garage, where the
doors stand on the garage floor and are measured from the first floor. Units are numbered from the smaller x or y.

<!-- data:openings -->

### Basement

| Wall | Kind | From and to | Width | Sill | Head | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 0N1 | window | y 3.3 to 5.95 | 2'-8" | 3.5 | 8 | 1 unit; cranks open: 1 |
| 0N1 | window | y 34 to 37 | 3'-0" | 8.5 | 9 | 1 unit; fixed; strip at the ceiling, no well |
| 0E4 | window | x 18.59 to 21.59 | 3'-0" | 8.5 | 9 | 1 unit; fixed; strip at the ceiling, no well |
| 0E4 | window | x 24.59 to 27.59 | 3'-0" | 8.5 | 9 | 1 unit; fixed; strip at the ceiling, no well |
| 0S7 | window | y 2.9 to 7 | 4'-1" | 3.5 | 8 | 2 side by side; cranks open: 1 and 2 |
| 0i1 | door | y 2.5 to 5.17 | 2'-8" | 0 | 8 | hinge at the rear end; opens toward the right |
| 0i2 | door | x 42.1 to 44.77 | 2'-8" | 0 | 8 | hinge at the right end; opens toward the rear |
| 0i5 | door | y 27.8 to 30.47 | 2'-8" | 0 | 8 | hinge at the front end; opens toward the right |
| 0i7 | door | y 34.2 to 36.87 | 2'-8" | 0 | 8 | hinge at the rear end; opens toward the right |
| 0i8 | door | x 7.85 to 10.85 | 3'-0" | 0 | 8 | hinge at the right end; opens toward the front |

### First floor

| Wall | Kind | From and to | Width | Sill | Head | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1N1 | window | y 2.76 to 6.26 | 3'-6" | 2.5 | 8 | 1 unit; fixed |
| 1N1 | window | y 16.16 to 19.66 | 3'-6" | 2.5 | 8 | 1 unit; fixed |
| 1N1 | window | y 24.33 to 28.84 | 4'-6" | 7.52 | 13.02 | 2 side by side; fixed |
| 1N1 | window | y 33.42 to 35.42 | 2'-0" | 4 | 8 | 1 unit; cranks open: 1 |
| 1N1 | window | y 41.25 to 47.74 | 6'-6" | 2.5 | 8 | 2 side by side; cranks open: 1 |
| 1E2 | window | x 1.85 to 10.85 | 9'-0" | 2.5 | 8 | 3 side by side; cranks open: 1 and 3 |
| 1E2 | glass door, outside | x 11.95 to 14.95 | 3'-0" | 0 | 8 | hinge at the right end |
| 1N3 | window | y -2.84 to -0.34 | 2'-6" | 2.5 | 8 | 1 unit; cranks open: 1 |
| 1E4 | window | x 18.58 to 27.59 | 9'-0" | 2.5 | 8 | 3 side by side; fixed |
| 1S5 | window | y -2.84 to -0.34 | 2'-6" | 2.5 | 8 | 1 unit; cranks open: 1 |
| 1E6 | window | x 31.46 to 37.79 | 6'-4" | 3.5 | 8 | 2 side by side; cranks open: 1 |
| 1E6 | window | x 44.33 to 50.66 | 6'-4" | 3.5 | 8 | 2 side by side; cranks open: 1 |
| 1S7 | window | y 4.67 to 6.67 | 2'-0" | 3.5 | 8 | 1 unit; cranks open: 1 |
| 1S7 | side door, outside | y 18.5 to 21.5 | 3'-0" | -1.75 | 6.25 |  |
| 1S7 | window | y 10.9 to 16.9 | 6'-0" | 6 | 8 | 1 unit; fixed |
| 1S7 | window | y 24.6 to 30.6 | 6'-0" | 6 | 8 | 1 unit; fixed |
| 1S7 | window | y 35.4 to 41.4 | 6'-0" | 6 | 8 | 1 unit; fixed |
| 1W8 | garage door | x 34.91 to 43.92 | 9'-0" | -1.75 | 6.25 |  |
| 1W8 | garage door | x 45 to 54 | 9'-0" | -1.75 | 6.25 |  |
| 1S9 | window | y 48.6 to 50.6 | 2'-0" | 4 | 8 | 1 unit; cranks open: 1 |
| 1W10 | front picture window | x 2.55 to 10.05 | 7'-6" | 0.25 | 8 | 3 panes, fixed |
| 1W10 | front door | x 13.84 to 19.34 | 5'-6" | 0 | 8.13 | style arched |
| 1W10 | front picture window | x 22.7 to 30.3 | 7'-7" | 0.25 | 8 | 3 panes, fixed |
| 1i1 | open doorway | y 3.34 to 6 | 2'-8" | 0 | 8 |  |
| 1i1 | open doorway | y 16.34 to 19 | 2'-8" | 0 | 8 |  |
| 1i4 | door | x 39.62 to 42.29 | 2'-8" | 0 | 8 | hinge at the left end; opens toward the front |
| 1i8 | door | y 18.5 to 21.5 | 3'-0" | 0 | 8 | hinge at the front end; opens toward the left |
| 1i11 | open doorway | x 23 to 26.84 | 3'-10" | 0 | 8 |  |
| 1i12 | open doorway | y 22.25 to 25.58 | 3'-4" | 0 | 8 |  |
| 1i12 | door | y 39.41 to 42.08 | 2'-8" | 0 | 8 | hinge at the rear end; opens toward the right |
| 1i16 | open doorway | y 31.75 to 34.25 | 2'-6" | 0 | 8 |  |
| 1i17 | door | x 24.08 to 26.75 | 2'-8" | 0 | 8 | hinge at the left end; opens toward the front |
| 1i18 | open doorway | y 35.17 to 38.17 | 3'-0" | 0 | 8 |  |
| 1i21 | door | x 29 to 31.67 | 2'-8" | 0 | 8 | hinge at the right end; opens toward the front |
| 1i23 | door | y 34.67 to 37.33 | 2'-8" | 0 | 8 | hinge at the front end; opens toward the left |
| 1i24 | double door | x 8.46 to 12.46 | 4'-0" | 0 | 8 | opens toward the front |
| 1i27 | double door | y 41.91 to 47.25 | 5'-4" | 0 | 8 | opens toward the left; glass |

### Second floor

| Wall | Kind | From and to | Width | Sill | Head | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2N1 | window | y 3.6 to 11.6 | 8'-0" | 5.5 | 7.5 | 1 unit; fixed |
| 2N1 | window | y 17 to 19 | 2'-0" | 2.5 | 7.5 | 1 unit; cranks open: 1 |
| 2N1 | window | y 24.33 to 28.84 | 4'-6" | -2.75 | 2.75 | 2 side by side; fixed; upper part of the stair window |
| 2N1 | window | y 34.16 to 36.16 | 2'-0" | 4 | 7.5 | 1 unit; cranks open: 1 |
| 2N1 | window | y 42.4 to 47.4 | 5'-0" | 3 | 7.5 | 2 side by side; cranks open: 1 |
| 2E2 | window | x 4.46 to 13.13 | 8'-8" | 2.5 | 7.5 | 3 side by side; cranks open: 1 and 3 |
| 2E2 | window | x 20.4 to 23.4 | 3'-0" | 2.5 | 7.5 | 1 unit; cranks open: 1; lower half frosted |
| 2E2 | window | x 25.22 to 27.23 | 2'-0" | 4 | 7.5 | 1 unit; cranks open: 1 |
| 2E2 | window | x 31.1 to 34.1 | 3'-0" | 5 | 7.5 | 1 unit; fixed |
| 2E4 | window | x 45.49 to 48.82 | 3'-4" | 3.5 | 7.5 | 1 unit; cranks open: 1 |
| 2E4 | window | x 51.58 to 53.58 | 2'-0" | 4 | 7.5 | 1 unit; cranks open: 1 |
| 2W6 | window | x 33.8 to 36.3 | 2'-6" | 3.4 | 8 | 1 unit; cranks open: 1; front window |
| 2W7 | window | x 51.33 to 53.83 | 2'-6" | 3.4 | 8 | 1 unit; fixed; front window |
| 2S8 | window | y 35.16 to 37.16 | 2'-0" | 4.6 | 7.5 | 1 unit; cranks open: 1 |
| 2S8 | window | y 42.2 to 47 | 4'-9 1/2" | 3 | 7.5 | 2 side by side; cranks open: 1 |
| 2W11 | window | x 15.2 to 18 | 2'-9 1/2" | 1.7 | 8 | 1 unit; fixed; front window |
| 2W12 | window | x 4.68 to 10.12 | 5'-5 1/2" | 1.7 | 8 | 2 side by side; cranks open: 1; front window |
| 2W15 | window | x 23.12 to 28.56 | 5'-5 1/2" | 1.7 | 8 | 2 side by side; cranks open: 1; front window |
| 2W18 | window | x 41.53 to 46.97 | 5'-5 1/2" | 3.6 | 8 | 2 side by side; cranks open: 1; front window |
| 2i1 | door | y 11.5 to 14 | 2'-6" | 0 | 8 | hinge at the front end; opens toward the right |
| 2i4 | door | y 1.22 to 3.22 | 2'-0" | 0 | 8 | hinge at the rear end; opens toward the right |
| 2i5 | door | y 4.25 to 6.58 | 2'-4" | 0 | 8 | hinge at the front end; opens toward the right |
| 2i7 | door | y 8.12 to 10.62 | 2'-6" | 0 | 8 | hinge at the front end; opens toward the right |
| 2i8 | double door | x 28.45 to 33.2 | 4'-9" | 0 | 8 | opens toward the front |
| 2i8 | door | x 34.28 to 36.78 | 2'-6" | 0 | 8 | hinge at the left end; opens toward the rear |
| 2i12 | door | y 26.97 to 29.97 | 3'-0" | 0 | 8 | hinge at the rear end; opens toward the right |
| 2i14 | pocket door | y 12.4 to 14.9 | 2'-6" | 0 | 8 | slides toward the front |
| 2i14 | pocket door | y 22.1 to 24.6 | 2'-6" | 0 | 8 | slides toward the rear |
| 2i14 | door | y 27.07 to 30.07 | 3'-0" | 0 | 8 | hinge at the rear end; opens toward the right |
| 2i19 | double door | y 32.25 to 35.9 | 3'-8" | 0 | 8 | opens toward the right |
| 2i20 | pocket door | x 1.25 to 3.75 | 2'-6" | 0 | 8 | slides toward the right |
| 2i20 | door | x 15 to 17.5 | 2'-6" | 0 | 8 | hinge at the right end; opens toward the front |
| 2i20 | door | x 18.55 to 21.05 | 2'-6" | 0 | 8 | hinge at the left end; opens toward the front |
| 2i23 | pocket door | x 29.3 to 31.8 | 2'-6" | 0 | 8 | slides toward the left |
| 2i26 | pocket door | y 40.3 to 42.8 | 2'-6" | 0 | 8 | slides toward the front |
| 2i27 | pocket door | y 48.27 to 50.77 | 2'-6" | 0 | 8 | slides toward the rear |

<!-- /data -->

**Windows**

- Fixed glass unless the table says that it cranks open. The crank is bronze, at the bottom middle.
- Frames are dark bronze. Front picture windows are one frame with three columns, split at 28% and 71% of the width,
  and a bar across at 6.4 ft.
- Outside, windows on the front keep a dark casing. Those on the sides and back get the chosen window trim, limestone by
  default. Inside is white 3 1/2" casing, with a header and cap above and a sill board below.
- Most have a woven wood shade, raised.
- **Grids** (`grids`): 3/4" bars, panes about 16" by 17". Columns are `max(2, round(width / 1.35))` and rows
  `max(1, round(height / 1.4))` for each unit. Also on the glass patio and balcony doors. Never in the
  basement, on windows with a sill at 5 ft or higher, or on the front door.

**Doors**

- All are 8 ft tall. Bedroom doors are 2'-6" wide, the laundry's and mechanical room's 3 ft. Inside doors are white
  with one tall recessed panel.
- Closet doors open out of the closet, except the two into the master closet, one from the bath and one from the loft. Doors to the kids' closets and baths are pocket doors.
- Library doors are white framed glass. Only the one near the rear desk opens; the other stays closed.
- The patio door is hinged on the dining side and opens out against that wall.
- Handles are bronze levers with a square plate. The library doors have square pulls, pocket doors flush ones.
- **Front door:** an opening from x 13.835 to 19.335 (5'-6"), centered on the hall. Shapes by style: arched pair (straight up to
  7.35, top of the arch 8.08), square pair, single 3 ft door with a window on each side, or a shorter pair with an
  arched window over it (bar at 6.67, top 8.4). The default is an arched dark walnut pair, six panes over a panel.
- **Garage doors:** two, about 9 ft wide and 8 ft tall. Default: soft white carriage doors with arched windows.

## 9. What each option changes in the walls

Compared with the tables above. An option that is not listed changes no wall, window or inside door. `yardSteps` is shown
together with the option it needs.

<!-- data:changes -->

**`dining` turned on**

- Out: Basement, outer wall x 15.5 to 16.08, y -4.67 to 0.91
- Out: Basement, outer wall x 15.5 to 30.67, y -4.67 to -4.09
- Out: Basement, window at x 18.59 to 21.59 in the wall at y -4.67 to -4.09, z 8.5 to 9 (1 unit; fixed; strip at the ceiling, no well)
- Out: Basement, window at x 24.59 to 27.59 in the wall at y -4.67 to -4.09, z 8.5 to 9 (1 unit; fixed; strip at the ceiling, no well)
- Out: Basement, outer wall x 30.09 to 30.67, y -4.67 to 0.91
- Out: First floor, outer wall x 15.5 to 16.08, y -4.67 to 0.91
- Out: First floor, window at y -2.84 to -0.34 in the wall at x 15.5 to 16.08, z 2.5 to 8 (1 unit; cranks open: 1)
- Out: First floor, outer wall x 15.5 to 30.67, y -4.67 to -4.09
- Out: First floor, window at x 18.58 to 27.59 in the wall at y -4.67 to -4.09, z 2.5 to 8 (3 side by side; fixed)
- Out: First floor, outer wall x 30.09 to 30.67, y -4.67 to 0.91
- Out: First floor, window at y -2.84 to -0.34 in the wall at x 30.09 to 30.67, z 2.5 to 8 (1 unit; cranks open: 1)
- In: Basement, outer wall x 15.5 to 16.08, y -5.67 to 0.91
- In: Basement, outer wall x 15.5 to 30.67, y -5.67 to -5.09
- In: Basement, window at x 18.59 to 21.59 in the wall at y -5.67 to -5.09, z 8.5 to 9 (1 unit; fixed; strip at the ceiling, no well)
- In: Basement, window at x 24.59 to 27.59 in the wall at y -5.67 to -5.09, z 8.5 to 9 (1 unit; fixed; strip at the ceiling, no well)
- In: Basement, outer wall x 30.09 to 30.67, y -5.67 to 0.91
- In: First floor, outer wall x 15.5 to 16.08, y -5.67 to 0.91
- In: First floor, window at y -3.59 to -0.59 in the wall at x 15.5 to 16.08, z 2.5 to 8 (1 unit; cranks open: 1)
- In: First floor, outer wall x 15.5 to 30.67, y -5.67 to -5.09
- In: First floor, window at x 18.58 to 27.59 in the wall at y -5.67 to -5.09, z 2.5 to 8 (3 side by side; fixed)
- In: First floor, outer wall x 30.09 to 30.67, y -5.67 to 0.91
- In: First floor, window at y -3.59 to -0.59 in the wall at x 30.09 to 30.67, z 2.5 to 8 (1 unit; cranks open: 1)

**`stairs` turned off**

- Out: Basement, inner wall x 4.91 to 12.5, y 26.41 to 26.74
- Out: Basement, inner wall x 12.1 to 12.5, y 26.74 to 31.25
- In: Basement, inner wall x 4.91 to 12.5, y 26.41 to 27.24
- In: Basement, inner wall x 12.1 to 12.5, y 27.24 to 31.25

**`squareCorners` turned on**

- Out: Second floor, outer wall x 0.34 to 1.71, y 51.08 to 51.66
- Out: Second floor, outer wall x 31.8 to 32.58, y 51.08 to 51.66
- Out: Second floor, outer wall x 13.09 to 19.88, y 51.08 to 51.66
- Out: Second floor, outer wall x 1.13 to 13.67, y 52.08 to 52.66
- Out: Second floor, window at x 4.68 to 10.12 in the wall at y 52.08 to 52.66, z 1.7 to 8 (2 side by side; cranks open: 1; front window)
- Out: Second floor, outer wall x 1.13 to 1.71, y 51.08 to 52.66
- Out: Second floor, outer wall x 19.3 to 32.38, y 52.08 to 52.66
- Out: Second floor, window at x 23.12 to 28.56 in the wall at y 52.08 to 52.66, z 1.7 to 8 (2 side by side; cranks open: 1; front window)
- Out: Second floor, outer wall x 19.3 to 19.88, y 51.08 to 52.66
- Out: Second floor, outer wall x 31.8 to 32.38, y 51.08 to 52.66
- In: Second floor, outer wall x 13.09 to 19.5, y 51.08 to 51.66
- In: Second floor, outer wall x 0.34 to 13.67, y 52.08 to 52.66
- In: Second floor, window at x 4.29 to 9.72 in the wall at y 52.08 to 52.66, z 1.7 to 8 (2 side by side; cranks open: 1; front window)
- In: Second floor, outer wall x 0.34 to 0.92, y 51.08 to 52.66
- In: Second floor, outer wall x 18.92 to 32.58, y 52.08 to 52.66
- In: Second floor, window at x 23.03 to 28.47 in the wall at y 52.08 to 52.66, z 1.7 to 8 (2 side by side; cranks open: 1; front window)
- In: Second floor, outer wall x 18.92 to 19.5, y 51.08 to 52.66
- In: Second floor, outer wall x 32 to 32.58, y 51.08 to 52.66

**`wideLaundry` turned on**

- Out: Second floor, outer wall x 32 to 38.83, y 32.25 to 32.83
- Out: Second floor, outer wall x 49.66 to 55.66, y 32.25 to 32.83
- Out: Second floor, window at x 51.33 to 53.83 in the wall at y 32.25 to 32.83, z 3.4 to 8 (1 unit; fixed; front window)
- Out: Second floor, outer wall x 38.25 to 50.24, y 33.25 to 33.83
- Out: Second floor, outer wall x 38.25 to 38.83, y 32.25 to 33.83
- Out: Second floor, outer wall x 49.66 to 50.24, y 32.25 to 33.83
- In: Second floor, outer wall x 32 to 37.5, y 32.25 to 32.83
- In: Second floor, outer wall x 50.99 to 55.66, y 32.25 to 32.83
- In: Second floor, window at x 52.19 to 54.69 in the wall at y 32.25 to 32.83, z 3.4 to 8 (1 unit; fixed; front window)
- In: Second floor, outer wall x 36.92 to 51.57, y 33.25 to 33.83
- In: Second floor, outer wall x 36.92 to 37.5, y 32.25 to 33.83
- In: Second floor, outer wall x 50.99 to 51.57, y 32.25 to 33.83
- In: Second floor, inner wall x 49.66 to 50.99, y 32.25 to 33.25

**`deck` turned on**

- Out: Second floor, window at x 33.8 to 36.3 in the wall at y 32.25 to 32.83, z 3.4 to 8 (1 unit; cranks open: 1; front window)
- In: Second floor, glass door, outside at x 33.55 to 36.55 in the wall at y 32.25 to 32.83, z 0 to 8

**`dropSteps` turned off**

- Out: First floor, inner wall x 45.66 to 46.25, y 9.34 to 18.05
- Out: First floor, inner wall x 43.83 to 46.25, y 17.55 to 18.05
- Out: First floor, inner wall x 43.83 to 44.42, y 18.05 to 22.42
- Out: First floor, door at y 18.5 to 21.5 in the wall at x 43.83 to 44.42, z 0 to 8 (hinge at the front end; opens toward the left)
- In: First floor, inner wall x 45.66 to 46.25, y 9.34 to 22.42
- In: First floor, door at y 18.5 to 21.5 in the wall at x 45.66 to 46.25, z 0 to 8 (hinge at the front end; opens toward the left)

**`sideEgress` turned off**

- Out: Basement, window at y 2.9 to 7 in the wall at x 55.08 to 55.66, z 3.5 to 8 (2 side by side; cranks open: 1 and 2)
- Out: Basement, inner wall x 32.41 to 45.5, y 16.4 to 16.82
- Out: Basement, door at x 42.1 to 44.77 in the wall at y 16.4 to 16.82, z 0 to 8 (hinge at the right end; opens toward the rear)
- In: Basement, window at x 36.7 to 40.8 in the wall at y 0.33 to 0.91, z 3.5 to 8 (2 side by side; cranks open: 1 and 2)
- In: Basement, inner wall x 45.5 to 45.92, y 0.91 to 9
- In: Basement, door at y 3.8 to 6.47 in the wall at x 45.5 to 45.92, z 0 to 8 (hinge at the front end; opens toward the left)

**`recEgress` turned off**

- Out: Basement, window at y 3.3 to 5.95 in the wall at x 0.34 to 0.92, z 3.5 to 8 (1 unit; cranks open: 1)
- In: Basement, window at y 3.01 to 6.01 in the wall at x 0.34 to 0.92, z 8.5 to 9 (1 unit; fixed; strip at the ceiling, no well)
- In: Basement, window at y 16.41 to 19.41 in the wall at x 0.34 to 0.92, z 8.5 to 9 (1 unit; fixed; strip at the ceiling, no well)

<!-- /data -->

## 10. Floors, stairs and trim

**Floors**

- Golden oak in 7.5" boards, running from front to back, on both floors. The powder room too.
- Tile on the first floor (x1, y1, x2, y2): guest bath 20, 29.25, 32, 34.42; mud room and its closet.
- Tile on the second floor: master linen closet 19.42, 0.91, 27.67, 3.72; master bath 17.34, 3.72, 27.67, 18.35; Bath 2 50.08,
  12.07, 55.08, 20.95; Bath 4 0.92, 31.66, 10.42, 36.66; Bath 3 22.5, 32.66, 32, 37.66; laundry 37.5, 25.25, 49.66,
  32.25, and its dormer out to y 33.25; mechanical room 50.08, 26.77, 55.08, 32.25.
- Basement: vinyl planks that look like the oak, tile in the bath, bare concrete in the storage room.
- The first floor is about 0.95 ft thick and the second 1.15 ft.

**Main stairs**, on the left wall between the family room and the library:

- 17 risers of 7 1/4" and treads of 10", in two flights with a landing at the ninth riser (z 5.4375).
- The lower flight is at y 21.91 to 26.41. It starts at x 11.58 and goes up to the left, to x 4.91.
- The landing is x 0.9 to 4.91, along the left wall under the stair window, across both flights.
- The upper flight is at y 26.74 to 31.24 and goes up to the right, to about x 10.74.
- Solid hardwood treads. Railing: black posts, seven thin horizontal bars and a wood handrail 3 ft up, on both
  sides of the lower flight, and around the opening upstairs.
- The basement stairs are right below, with the same number of steps. The space under them is a closet.

**Garage steps:** two 7" steps with 11" treads, in a recess of the mud room at x 43.83 to 45.66, y 18.05 to 21.84.
The door to the garage is at their top on the mud room side.

**Trim:** white 8" baseboards with a flat square top, everywhere but in the garage, tiled showers and at the tub, with a small square
strip (1/2" by 2/3") at the floor. White casing around doors and windows.

## 11. Roof, dormers and gutters

**Main roof:** three hipped blocks that overlap, on the second floor's ceiling line (z 19.27):

| Block | x | y | Notes |
| --- | --- | --- | --- |
| Left | 0 to 32.92 | 0 to 52 | over the bedrooms, front to back |
| Rear | 0 to 37.67 | 0 to 32.83 | over the master suite and loft |
| Garage wing | 16 to 55.66 | 11.49 to 32.83 | hip at its right end, one slope up to its own lower ridge |

- The eaves reach 1.25 ft past the brick (0.6 ft at the front of the garage wing). The roof surface is 0.27 ft above the
  wall top at the wall.
- The first two rise at the roof angle (54°). Where they reach the greatest height they would go past it, so they bend to a
  3:12 top that carries on to the ridge, and the ridge ends up at that height. The owner tried other tops and
  wants this one.
- At most 34 ft above the grass, so the ridge is at z 32.1.

**Front gables**, each over a dormer that stands 1 ft in front of the wall below:

| Gable | x | Front face | With `squareCorners` |
| --- | --- | --- | --- |
| Left, Bedroom 4 | 1.13 to 13.67 | y 52.66 | 0.34 to 13.67 |
| Middle, Bedroom 3 | 19.3 to 32.38 | y 52.66 | 18.92 to 32.58 |
| Garage, laundry | 38.25 to 50.24 (36.92 to 51.57 with `wideLaundry`) | y 33.83 | the same |

Each has the roof's angle, or less if its ridge would not run into the roof behind. Eaves reach out 1.25 ft and turn the corner a
short way. Each has two windows side by side, 5.44 ft wide together, centered. By default the walls are Linen stucco with
trim in the roof trim color. Section 20 lists the other walls and decorations.

**Low roofs**

- Front porch: 3:12, x -0.15 to 33.2, from the wall at y 52 down to its edge at y 57.8, with a low arch in the beam between the middle
  columns (starts at z 9.27, top 10.42).
- Rear, over the prep kitchen: x 37.67 to 56.35, from the second floor's rear wall at y 11.49 down to its edge at y -1.
- Garage: x 32.9 to 56.35, from the second floor's front wall at y 33.17 down to y 52, rising 2.62 ft.
- Dining bump-out and back porch share one roof with a single slope: x -0.35 to 32.35 - d, out to y -5.8, or -6.8 with
  `dining`. The porch ceiling is at about z 8.96.
- The fireplace makes a brick bump-out on the left wall, y 8.21 to 14.21, 0.5 ft deep, up to z 8.2 with a stone cap to 8.5.

**Gutters** in the roof trim color: 6" on the main roof and 5" on the low ones, none on the front porch. Downspouts are
3" by 4" and stay tight to a wall.

- To the ground, into a buried pipe: left wall at y 0.8 and y 51.2; right wall at (56, 32.4); garage at (32.92, 51.7);
  rear at (55.3, 0) and at the dining bump-out's right corner.
- Onto a lower roof: (38, 1), (54.9, 11.15), (32.92, 50.6) and between the two front dormers.

## 12. Front porch, back porch, deck and garage

**Front porch:** a slab at z -0.04, x 0 to 33 and y 52 to 57.12, on a stone base, 1/2" below the front door's sill with a
bronze threshold between.

- The slab, 3" thick at its edge, is exposed aggregate concrete: small pebbles in lighter and darker tones of the
  `walk` color. Joints about 3/8" wide are cut across it every 5.5 ft, one in the middle of the front door (x 16.585). The
  steps and walks are pavers and the base is stone, in the same color, unless `pebblePorch` is on.
- Steps as wide as the front door (x 13.835 to 19.335), two treads out to y 59.4 and three risers of about 7 1/4".
- Four columns at x 1.5, 12.385, 20.785 and 31.4, y 55.8, half as wide as 0.385 ft. The middle two frame the door.
- Two pairs of brown Adirondack chairs with a small table between each pair, against the front wall.
- Lanterns on the two middle columns and beside the garage doors, none between the garage doors.
- Black mailbox on the brick at x 20.4, 15" wide, its bottom 44" above the porch. The house number is above the front door.
- Shrubs at y 58.4 and x 2.5, 5.2, 7.9, 10.6, 22.6, 25.2, 27.8 and 30.4.

**Back porch:** in the corner behind the family room, x 0 to 15.16 and y -11.66 to 0, at z -0.3, covered back to the dining
bump-out's roof line. No columns or railing. Steps (treads 1.2 ft) on the right at y -11.76 to -5, down to the walk. An electric
heater 61" long is in the porch ceiling. The floor and its steps are the same aggregate as the front porch, with joints at thirds of
its width and in line with the dining bump-out's rear wall; the walks that meet it are pavers. Table, chairs, grill and shoe bench are in section 18.

**Deck option:** over the garage, x 32.92 to 55.66 and y 33.17 to 45, concrete at z 10.17 with a curb to 10.77 and a 3 ft
rail, empty. A glass door from the upstairs hall leads to it, at x 33.55 to 36.55 instead of the window there. With `shortEave` it is 4 ft less deep.

**Garage:** floor at z -1.75, inside about 22'-6" by 23'-8" plus a storage area behind it (x 46.25 to 55.08, y 9.5 to 22.4).

- A white BMW i4 M50 on the left (188" x 73" x 57") and a white GMC Sierra EV Denali on the right (233" x 84" x 78"), nose
  in, about 1 ft inside the doors.
- Workbench in the rear left corner, then mower and shop vac, yard tools hung above. Five bikes on the floor of the
  storage area with three high shelves over them (8 ft long, 16" deep, at 5.1, 6.7 and 8.3 ft).
- Left wall beside the BMW: five 4 by 4 ft pegboards from 2.2 to 6.2 ft, two 16" shelves at 6.65 and 8.15 ft. The floor there stays clear.
- EV charger inside, on the pillar between the garage doors.

## 13. Site

<!-- data:site -->

| What | Value |
| --- | --- |
| Lot | x -9.88 to 65.13, y -35.03 to 94.97 |
| Sidewalk | y 95.97 to 100.97 |
| Near curb | y 112.97 to 113.47 |
| Far curb | y 146.47 to 146.97 |
| Road surface | z -2.4 |
| Driveway | x 33.4 to 55.6, from y 47 to the road |
| Fence | x -9.84 and 65.09, y -35, 6'-0" high |
| Paver strip inside the fence | 2'-0" wide |
| Left walk | 4'-9 1/2" wide |
| Gate | x 56.36 to 61.66, y 31.6, a pair |
| Gate | x -4.55 to -0.55, y 38.5, single |
| Air conditioners | x 32.26 to 35.01 and 37.01 to 39.76, 2'-9" square |
| Window well | left wall, y 2 to 7.25, 3'-5" out, ladder |
| Window well | right wall, y 2.2 to 7.7, 3'-5" out, ladder |
| Garden | 13'-10" x 6'-6", with a path 3'-0" wide in front |
| Firewood rack | 8'-2" x 1'-6", 4'-3" high |
| Porch columns, middles | x 1.5, 12.39, 20.79, 31.4 |
| Hose bib, right | 56, 33.7, -0.3 |
| Hose bib, left | 0, 40.6, -0.3 |
| Hose bib, garden | 31.01, -4.35, -0.3 |

<!-- /data -->

- The lot is 75 by 130 ft. The brick is 9'-9" from the left fence and 9' from the right one, and about 35 ft from the rear one.
  The lot line is a strip of darker grass.
- **Front:** walk from the porch steps, 5'-6" wide, then right to the driveway along y 60 to 64. The left walk
  comes around the porch from it, along the left wall and through the gate.
- **Right side:** pavers from the house to the fence behind the gate, and a walk as wide as the gate opening in front of it, to the driveway.
- **Rear:** the right pavers turn the corner and pass the garden to the back porch's steps, 3 ft wide, with their outer edge at y -9.5.
  Pavers 2 ft wide run along the inside of the whole fence.
- All paver corners are square.
- **Fence:** 6 ft cedar with a flat cap, posts at the outside. The left end is at y 38.5, the right at y 31.6.
- **Air conditioners:** 3 ft high, 15" from the brick, beside the dining bump-out under the kitchen window. With
  `sideEgress` off they are at x 42.5, beside the rear window well.
- **Garden:** one bed from 1 ft past the air conditioners to x 54.6, along the rear wall out to y -6.5, with a low limestone
  curb and dark soil. Cucumbers, green beans and snap peas climb cedar trellises at y -1.1 (4.85 ft high); zucchini,
  peppers, basil, carrots and lettuce grow in front. With `sideEgress` off it is two beds 4'-9" deep: one from the dining bump-out to
  x 35.65, and one at the corner.
- **Window wells:** sill at 3.5 ft above the basement floor, ladder, flat grate.
- **Meters** on the left wall: electric at y 44.1, 3'-6" up; gas at y 47.95.
- **Hose bibs** 19" above the grass, each with a green hose on a rack.
- **Cans:** garbage, recycling and yard waste, in this order from the garage's side door toward the rear.
- **Firewood rack** at the right fence, behind the gate.
- One shrub at the left front (-6.4, 45). No trees, no fire pit.
- **Floodlights,** each with two heads: rear corner beside the dining window (z 8), left wall under the stair window (y 27.65, z 6.4), over
  the garage's side door (z 8), and at the rear between the kitchen and prep kitchen windows (z 6.6).

Security cameras, black with a 105° lens:

<!-- data:cameras -->

| Camera | x, y, z | Turned from the right toward the street | Tilted down |
| --- | --- | --- | --- |
| porch | 0.35, 57.4, 8.96 | 30° | 33° |
| garage | 55.85, 51.6, 8.96 | 175° | 32° |
| rear left | 0.2, -0.4, 8.96 | -54° | 39° |
| rear right | 54.4, 0, 8.4 | -120° | 33° |
| left to street | 0, 31, 6.4 | 138° | 35° |
| left to yard | 0, 24.3, 6.4 | -140° | 30° |
| right to street | 56, 1.8, 7.8 | 40° | 29° |

<!-- /data -->

How much of the lot is covered, with the city's limits as read from its ordinance (the city decides):

<!-- data:coverage -->

| Share of the lot | Now, % | Limit, % |
| --- | --- | --- |
| Buildings | 30.18 | 30 |
| Roofs and paving (impervious) | 61.87 | 60 |
| Paving in the front yard | 42.05 | 35 |

<!-- /data -->

## 14. Kitchen, prep kitchen, pantry and mud room

Positions are for the default widths. With other widths, add 0.5 - m to those of the kitchen wall's side.

**Cabinets** are natural oak Shaker with fluted bronze pulls. Toe space 0.35 ft, box to 2.87, counter top at 3.02 (36").
Uppers start 20" above the counter: 36" ones with 15" ones above, to the ceiling, 1 ft deep. Counters are quartz, and the same slab
covers the walls of the kitchen from counter to ceiling.

**Kitchen** (x 26 to 38.75, y 0.91 to 19.34)

- **Sink wall**, rear: counter x 30.13 to 38.75, front at y 2.93. A 3 ft apron sink is centered under the window at x 34.6. Dish drawers (24") are to
  its right, drawers and a door to its left. Bronze pull-down faucet, soap pump 0.55 ft to its left. A brass wall lamp on each side of the
  window at 6.15 ft.
- **Cooktop wall**, right: y 6.42 to 15.92, 2 ft deep, three banks of three drawers. 36" cooktop centered at y 11.17, plaster hood
  4 ft wide and 1.75 ft deep, its bottom at 5.75 ft. Uppers on both sides of the hood. Doorways on both sides of
  this run: y 3.34 to 6 to the prep kitchen and y 16.34 to 19 to the mud room.
- **Tall cabinets**, on the wall across from the sink: x 29.75 to 38.75, front at y 19.5, 9 ft wide. Freezer and refrigerator (36" each,
  behind oak panels to 7 ft) side by side, ovens at the end nearest the cooktop: steam oven with its top at 42.3", speed oven above
  with its top at 62.2", a drawer below.
- **Island:** x 27.59 to 31.59, y 7.19 to 15.19 (4 by 8 ft). Quartz top that runs down both ends. Drawers face the cooktop, a
  1.2 ft overhang with four leather stools faces the family room, at y 8.34, 10.24, 12.14 and 14.04. About 5 ft aisles.
- **Dining bump-out:** table 6 ft by 3'-4", two chairs on each long side and one at each end, windows on three sides.

**Prep kitchen** (one long room with the pantry shelves across from its counter)

- Counter along the rear wall, x 39.19 to 55.06, 2.05 ft deep: 25" of drawers, doors, sink base x 45.9 to 49.1 under the
  window, dishwasher to 51.1, a 24" three-drawer cabinet to 53.1, doors.
- Uppers left of x 43.85 and right of 51.15, to the ceiling.
- Sink with the same faucet as the kitchen, soap pump at its left and a hot and cold drinking water tap at its right.
- On the counter, close to the wall: left corner blender, air fryer, rice cooker; right corner stand mixer, then toaster.

**Pantry:** white shelves 1.1 ft deep on the wall across from the counter, x 43.66 to 55.06, in four bays of about 33".

- Shelves at 0.2, 1.75, 3.05, 4.2, 5.35, 6.5 and 7.5 ft; the highest stays empty.
- The bay at the outside wall is open below 3.05 ft for the robot vacuum's dock (15" x 18.7" x 19.2").
- The bay beside the mud room closet is open below 5.35 ft for an upright vacuum and a wet mop, with room to lift them out.
- A corn broom hangs on the closet's outside wall.

**Mud room** (78" wide)

- **Cubbies** in sage along the right wall: front x 43.61, back 45.64, y 9.5 to 17.55. Bench 1.6 ft high with one shoe row under it,
  shelves at 6.3 and 7.62 ft to the ceiling.
- Four cubbies: the first, by the closet, 2.23 ft wide and deeper, the others 1.31 ft. Each has a jacket and a backpack on hooks on both
  side walls (5.85 and 3.32 ft), none on the back.
- At the garage door end an 18" shelving tower with three chrome pull-out baskets for socks (1.62 ft), gloves (2.48) and hats (3.34).
- A closet reaches back into the pantry, x 39.17 to 43.19 and y 7.92 to 10.
- Garage steps: section 10.

**Fixed cabinets, vanities and the closet system** are also in the tables of section 18.

## 15. Family room and hall

These pieces are not in the tables of section 18.

**Family room** (x 0.92 to 16.08, y 0.91 to 21.84)

- **Fireplace** on the left wall, centered at y 11.21 between two 3'-6" windows. The surround is 7.5 ft wide, stands out to x 2 and goes up to the
  ceiling. Gas opening 4 ft wide, z 0.95 to 2.35. Mantel at 4.05 to 4.5 ft and a 65" TV above it, its bottom at 4.72 ft
  (3.72 in styles without a mantel). A wall lamp on each side, 4.27 ft from the middle and 5.5 ft up.
- **Sectional,** 11'-3" by 7'-8", 3.66 ft deep, mushroom: its back at x 16.08, from y 5.58 to 16.84, facing the fire. The short side runs along
  y 5.58 to 9.24 toward the fireplace, to x 8.42.
- **Two swivel chairs** across from the short side: rust at (4.75, 15.76), turned toward the rear and a bit to the right, and moss at (8.55, 15.76), toward the
  rear and a bit to the left.
- **Lamp table** at the couch's open end, (14.93, 17.69), 1.44 ft across.
- **Rug** x 4.1 to 14.5, y 6.7 to 16.9. No coffee table. A basket with blankets at (1.72, 16.08).
- **Christmas tree** with an angel, 7'-6", in the rear left corner at (2.78, 2.78).
- **Upright piano** against the stairs, x 1.5 to 6.5 and y 19.68 to 21.85, facing the room, bench at (4, 18.86).

Six fireplace styles: see section 20. "Slab" is a 6.4 ft wide stone slab between oak slats; "plaster" has a long hearth of 9.44 ft.

**Hall:** 6 ft wide from the front door straight through to the family room.

- Two light oak beams across the ceiling at y 44.2 and 48.9, 6" wide and about 5" deep.
- Three tall white wall frames on the right wall, across from the library: 2.24 ft wide, 1.2 to 8.05 ft high, 2.78 ft apart.
- A round light in two tiers, brass and ribbed glass, 24" across, at y 46.55.
- White glass library doors on the left. A leather bench with one picture near the powder room.

**Loft:** besides the pieces in section 18, a round side table with a lamp at each end of the sofa, at (20.75, 28.1) and
(28.45, 28.1), and one in the master bedroom at (9.6, 20.6), beside its sofa. Each is 1.6 ft across and 2 ft high.

## 16. Bathrooms, laundry and closets

**Master bath** (x 17.34 to 27.67, y 3.9 to 18.35)

- Vanity on the left wall with two sinks, mirror above. No plant on it, and no rug. Toilet room and linen closet at the rear.
- **Window** in the rear wall between those two: 3 by 5 ft, 2.5 to 7.5 ft up like the bedroom's. Its lower half is frosted glass, up to 5 ft.
- **Tub:** 60" x 32" x 19", dropped into a stone deck along the front wall, starting at the left wall. Behind its far end the stone goes on 10" as a
  ledge. The faucet and folded towels are on the ledge. No hand shower, nothing across the tub, and no
  shelf in the tiled wall over it.
- **Steam shower:** x 23.67 to 27.67 and y 11.4 to 18.35, in the front right corner beside the tub.
  - The left side has, from the rear: glass on a half wall, the door (y 13.05 to 15.25, 26 1/2" wide, opens out), then from
    y 15.35 glass on a half wall beside the tub, 42" high and 4 1/4" thick with a stone cap. The glass is flush with the shower's side, which leaves a ledge
    toward the tub. The door hangs on a bronze post from floor to ceiling at y 15.25 to 15.35.
  - The rear side is glass on a tiled half wall with a stone cap, 42" high and 4 1/2" thick.
  - Seat across the whole rear end, up to y 13.05: 15 1/4" deep, 18" high, sloping 1/4" per foot.
  - On the right wall beside the seat: hand shower on a slide bar (2.9 to 5.9 ft), its handle, and steam control at 4.5 to 4.95 ft. No grab bar.
  - The main shower head is in the middle of the front wall, at (25.67, 18.35), 6.6 ft up and 1 ft out. Its handle (y 15.6, 3.9 ft up) and a bottle
    shelf are on the right wall, the handle across from the door.
  - Steam outlet near the floor in the front left corner.
  - Glass and tile go up to the 9 ft ceiling with no bare wall. The ceiling is tiled and drops 4" toward the right wall. The door ends at 8 ft with a
    sealed glass panel over it that tilts open. Seals on all four sides of the door.
  - The steam generator (17" x 18" x 8") is in the storage closet behind the front wall, with 12" free at both ends and above.
- The door to the closet is centered on the 48 3/4" of wall between toilet room and shower. A full length mirror hangs on the toilet
  room's outside wall. No towel bar or hook by the shower.

**Other baths:** the powder room and Baths 2, 3 and 4 have the same 36" vanity with its sink in the middle, a mirror in brass and two wall lamps. The
guest bath and Bath 5 have vanities made of standard cabinets. Every vanity has drawers and a trash can inside a sink door. Walk-in showers
upstairs are 3 by 5 ft with one glass side; the basement bath has a tub 32" deep in a stone deck along its front wall.
The powder room and guest bath have towel rings. Baths 2 to 5 have one towel hook each, 5 ft up. No towel bars anywhere.

**Laundry** (upstairs): sink counter along the front wall, then a raised folding counter over the two front loaders under the window, wall cabinets
beside it. The machines keep their fronts clear and nothing stands on the folding counter. A robot vacuum and mop, the
same as the pantry's, is docked on the floor in the right rear corner. The furnace is in the mechanical room next to it.
A stacked washer and dryer is also in the guest wing on the first floor.

**Closets:** white panels 1 1/2" thick, fixed shelves up to the ceiling, bronze rods, no backs, drawers or doors.

- Walk-in shelves are 16" deep. The high rod is at 6.76 ft with a shelf at 7 ft, the low rod at 3.21 ft with a shelf at 3.45 ft. A shoe shelf is at 1.3 ft.
- In the kids' closets the dress rod is at 68" with a shelf at 71", and nothing under it.
- No wicker baskets, benches or plants in any closet.
- Baskets are 24" wide, 14" deep and 11" high wire pull-outs, three to a stack: exactly 24" between panels.
- Corners are open L shapes: shelves on both walls, rods on one wall only, and at least 11" of open front on each side of the corner.

## 17. Basement

- **Rec room:** TV corner at the left with a sofa facing it, foosball in the middle, a sewing table and a haircut station on the right wall.
  The middle stays open. The card table is in the game area under the dining bump-out.
- **Sewing table** 4.1 by 2 ft at y 37.9, with a pegboard above, a chair and a dress form. **Haircut station** at y 30: mirror 2.5 ft wide, a
  shelf 3.9 ft wide under it, two lamps, barber chair 3 ft from the wall.
- **Bedroom 5:** queen bed, desk, love seat, closet across the front end.
- **Bath 5:** a high strip window, tub, vanity with the sink off to one side.
- **Storage and furnace room:** concrete, open joists. Furnace on the front wall, water heater, electric panel on the left wall behind the
  outside meter, floor drain and sump pit. Shelves 18 ft long and 1.7 ft deep at 2, 4 and 6 ft along the front wall, freezer and folding tables. One
  large duct crosses at y 44.6.
- The corner behind the stairs stays empty, for a kitchen later. There are no posts.

## 18. Furniture and fixtures, room by room

x and y are the space the piece fills, in plan feet. "Faces" is the way its front looks. For wall pieces that is away from the wall.
The kitchen's and family room's pieces are in sections 14 and 15.

<!-- data:furniture -->

### First floor

**Dining area**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Dining table, 6 ft x 3'-4", with a vase and a slim brass light over it | 20.09 to 26.08 | -1.79 to 1.55 | 0 to 9 | front |  |
| Chair | 21.03 to 22.54 | -2.7 to -1.04 | -0.01 to 3.02 | front |  |
| Chair | 23.63 to 25.14 | -2.7 to -1.04 | -0.01 to 3.02 | front |  |
| Chair | 21.03 to 22.54 | 0.8 to 2.46 | -0.01 to 3.02 | rear |  |
| Chair | 23.63 to 25.14 | 0.8 to 2.46 | -0.01 to 3.02 | rear |  |
| Chair | 19.17 to 20.83 | -0.88 to 0.64 | -0.01 to 3.02 | right |  |
| Chair | 25.34 to 27 | -0.88 to 0.64 | -0.01 to 3.02 | left |  |

**Prep kitchen and pantry**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Counter along the rear wall, with cabinets under and over it | 39.19 to 55.06 | 0.93 to 3.14 | 0 to 8.96 | front |  |
| Broom, on a clip on the outside of the mud room closet | 42.41 to 43.31 | 7.13 to 7.5 | 0.74 to 5.33 | rear |  |
| Pantry shelves in four bays | 43.66 to 55.06 | 7.29 to 8.9 | 0 to 8.96 | rear |  |

**Mud room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Cubbies, bench and shelving tower | 43.58 to 45.64 | 9.5 to 17.55 | 0 to 8.98 | left |  |
| Picture | 39.18 to 39.28 | 13.85 to 15.55 | 4.2 to 6.4 | right | leaves, 1'-8 1/2" x 2'-2 1/2", middle 5'-3 1/2" up |

**Mud room closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 39.18 to 43.19 | 7.92 to 9.57 | 0 to 8.98 | front | in order from the left as you face it: 45" long hanging; 19 3/4" deep |

**Kids study**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Desk | 22.88 to 26.82 | 26.74 to 28.8 | 0 to 3.55 | rear | 3'-11 1/2" x 2'-1", drawers on the right as you face it |
| Desk chair | 23.85 to 25.86 | 25.05 to 27.1 | 0 to 3.5 | front | rust |
| Desk | 26.98 to 30.92 | 26.74 to 28.8 | 0 to 3.55 | rear | 3'-11 1/2" x 2'-1", drawers on the left as you face it |
| Desk chair | 27.95 to 29.96 | 25.05 to 27.1 | 0 to 3.5 | front | moss |
| Picture | 23.85 to 25.85 | 28.73 to 28.83 | 4.3 to 6.3 | rear | hills, 2'-0" x 2'-0", middle 5'-3 1/2" up |
| Picture | 27.95 to 29.95 | 28.73 to 28.83 | 4.3 to 6.3 | rear | arches, 2'-0" x 2'-0", middle 5'-3 1/2" up |
| Bookcase | 30.99 to 31.98 | 22.65 to 25.15 | 0 to 6 | left | 2'-6" wide, 6'-0" high, 5 rows |
| Blackboard | 20.01 to 20.3 | 25.7 to 28.7 | 2 to 4.5 | right |  |
| Round rug with a floor cushion | 24.3 to 28.4 | 21.7 to 25.8 | 0.02 to 1.03 | front |  |
| Bookcase | 28.25 to 29.29 | 19.85 to 22.15 | 0 to 2.6 | left | 2'-3 1/2" wide, 2'-7" high, 2 rows |

**Guest bath**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Shower | 20 to 23 | 29.25 to 34.42 | 0 to 8.4 |  | 3'-0" x 5'-2"; glass: right (31 to 34.42); tile: left, rear, front, right (29.25 to 31); head at 21.5, 29.25 |
| Vanity | 23.42 to 28.58 | 29.26 to 31.22 | 0 to 6.7 | front | 5'-1 1/2" x 1'-10"; in order from the left as you face it: 18" drawers, 24" sink, 18" drawers |
| Towel ring | 27.31 to 28.09 | 34.14 to 34.42 | 2.9 to 4.59 | rear | 4'-6" up |
| Rug | 24.3 to 27.7 | 31.5 to 33.2 | 0.02 to 0.05 |  | cream and linen |

**Guest toilet room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Toilet | 29.64 to 31.16 | 29.27 to 31.45 | 0 to 2.56 | front |  |
| Picture | 29.65 to 31.15 | 29.26 to 29.36 | 4.15 to 6.05 | front | sea, 1'-6" x 1'-11", middle 5'-1" up |

**Guest room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Bed | 24.77 to 31.95 | 43.43 to 48.77 | 0 to 4.3 | left | mattress 5'-0" x 6'-8"; cover cream, throw moss, pillows rust, linen, rust |
| Nightstand | 30.54 to 31.94 | 41.9 to 43.4 | 0 to 3.38 | left |  |
| Nightstand | 30.54 to 31.94 | 48.8 to 50.3 | 0 to 3.38 | left |  |
| Picture | 31.89 to 31.99 | 44.45 to 47.35 | 5.25 to 7.15 | left | hills, 2'-11" x 1'-11", middle 6'-2 1/2" up |
| Media console with a TV | 20.04 to 21.47 | 43.7 to 47.9 | 0 to 5.09 | right | 4'-2 1/2" wide, 50" TV on the wall |
| Round swivel chair | 20.43 to 23 | 47.93 to 50.57 | 0.05 to 2.55 | rear right (122°) | rust |

**Guest room closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 29.74 to 31.99 | 34.84 to 36.28 | 0 to 8.98 | front | in order from the left as you face it: 24" hanging over 3 baskets; 16" deep |
| Closet corner, open L shape | 27.5 to 29.74 | 34.84 to 38.65 | 0 to 8.98 | right | shelves 45 3/4" along its own wall and 27" along the next; long hanging for dresses; 16" deep |

**Guest washer and dryer**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Washer | 20.07 to 22.59 | 35.49 to 37.73 | 0.05 to 3.2 | right |  |
| Dryer | 20.07 to 22.59 | 35.49 to 37.73 | 3.27 to 6.42 | right | on top of the washer |

**Library**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Sit/stand desk | 5.33 to 10.58 | 38.09 to 40.72 | 0 to 3.97 | front | 63" x 31 1/2", two monitors |
| Desk chair | 6.94 to 8.95 | 40.25 to 42.3 | 0 to 3.5 | rear |  |
| Picture | 6.45 to 9.45 | 38.09 to 38.19 | 4.75 to 6.65 | front | hills, 3'-0" x 1'-11", middle 5'-8 1/2" up |
| Sit/stand desk | 0.99 to 3.49 | 44.91 to 50.91 | 0 to 3.97 | right | 72" x 30", three monitors |
| Desk chair | 3.15 to 5.2 | 46.91 to 48.92 | 0 to 3.5 | left |  |
| Love seat | 0.99 to 3.82 | 39.81 to 44.85 | 0 to 2.83 | right | 5'-0" x 2'-9 1/2", 2 seats, cream; pillows rust, moss |
| Elliptical trainer | 7.82 to 12.92 | 49.1 to 50.8 | 0 to 5.37 | left |  |
| Patterned rug | 5.7 to 10.3 | 42.9 to 47.2 | 0.02 to 0.05 |  |  |

**Foyer and hall**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Three wall frames | 19.52 to 19.58 | 42.83 to 50.63 | 1.2 to 8.05 | left |  |
| Two-tier drum light | 15.53 to 17.63 | 45.5 to 47.59 | 7.51 to 8.96 | front |  |
| Bench | 13.6 to 14.8 | 38.6 to 41.4 | 0 to 1.6 | right | 2'-9 1/2" wide, leather |
| Picture | 13.59 to 13.69 | 39.05 to 40.95 | 4 to 6.4 | right | arches, 1'-11" x 2'-5", middle 5'-2 1/2" up |

**Powder room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Toilet | 1.94 to 3.46 | 31.68 to 33.86 | 0 to 2.56 | front |  |
| Vanity, Altair Gavino 36" | 3.98 to 6.98 | 31.66 to 33.58 | 0 to 6.7 | front | 36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right |
| Picture | 1.95 to 3.45 | 31.67 to 31.77 | 4.15 to 6.05 | front | leaves, 1'-6" x 1'-11", middle 5'-1" up |
| Towel ring | 3.21 to 3.99 | 37.39 to 37.67 | 2.9 to 4.59 | rear | 4'-6" up |

**Coat closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 7.43 to 13.49 | 31.66 to 33.26 | 0 to 8.98 | front | in order from the left as you face it: 34" long hanging, 34" long hanging; 19 1/4" deep |

**Garage**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Workbench with a pegboard | 32.62 to 38.62 | 22.43 to 24.42 | -1.75 to 4.75 | front |  |
| Lawn mower | 39.13 to 42.13 | 22.71 to 24.79 | -1.75 to 2.01 | right |  |
| Shop vac | 42.55 to 44.27 | 22.73 to 24.61 | -1.75 to 0.7 | front |  |
| Hanging rail with rakes and a snow shovel | 38.74 to 42.51 | 22.43 to 22.92 | -0.25 to 5.77 | front |  |
| Leaf blower, hung up | 43.25 to 43.95 | 22.43 to 23.32 | 0.85 to 4.15 | front |  |
| Bike, adult | 53.38 to 55.02 | 9.68 to 15.42 | -1.76 to 1.4 | rear |  |
| Bike, teenager | 52.36 to 53.84 | 9.97 to 15.13 | -1.76 to 1.1 | front |  |
| Bike, adult | 51.18 to 52.82 | 9.68 to 15.42 | -1.76 to 1.4 | rear |  |
| Bike, teenager | 50.16 to 51.64 | 9.97 to 15.13 | -1.76 to 1.1 | front |  |
| Bike, teenager | 49.06 to 50.54 | 9.97 to 15.13 | -1.76 to 1.1 | rear |  |
| Five pegboards with two shelves over them | 32.59 to 33.91 | 24.62 to 44.62 | 0.45 to 7.51 | right |  |
| Three high shelves over the bikes | 46.25 to 54.25 | 9.5 to 10.86 | 2.5 to 8.14 | front |  |

### Second floor

**Master bedroom**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Bed | 0.97 to 8.17 | 4.93 to 10.27 | 0 to 4.3 | right | mattress 5'-0" x 6'-8"; cover cream, throw rust, pillows moss, rust, moss |
| Nightstand | 0.98 to 2.38 | 2.9 to 4.7 | 0 to 3.38 | right |  |
| Nightstand | 0.98 to 2.38 | 10.5 to 12.3 | 0 to 3.38 | right |  |
| TV on the wall | 16.75 to 16.88 | 5.6 to 9.6 | 3.05 to 5.3 | left | 55" |
| Love seat | 1.88 to 8.52 | 18.67 to 21.5 | 0 to 2.83 | rear | 6'-7" x 2'-9 1/2", 2 seats, mushroom; pillows moss, rust |
| Picture | 3.4 to 7 | 21.39 to 21.49 | 4.5 to 6.9 | rear | sea, 3'-7" x 2'-5", middle 5'-8 1/2" up |

**Master bath**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Vanity | 17.35 to 19.29 | 3.89 to 11.11 | 0 to 7 | right | 7'-2 1/2" x 1'-10"; in order from the left as you face it: 12" drawers, 24" sink, 12" drawers, 24" sink, 12" drawers |
| Mirror | 24.86 to 27.06 | 7.34 to 7.43 | 0.45 to 6.95 | front | 2'-2 1/2" wide, from 0'-5 1/2" to 6'-11 1/2" up |
| Main shower head, on the end wall | 25.31 to 26.03 | 16.99 to 18.32 | 6.57 to 6.87 | rear |  |
| Shower handle and bottle shelf | 27.47 to 27.65 | 15.4 to 18 | 3.7 to 5 | left |  |
| Hand shower on a slide bar, beside the seat | 27.23 to 27.64 | 12.18 to 13.25 | 2.14 to 5.9 | left |  |
| Steam outlet | 24.13 to 24.47 | 18.25 to 18.32 | 0.62 to 0.88 | rear |  |
| Steam control | 27.61 to 27.64 | 12.92 to 13.18 | 4.5 to 4.95 | left |  |
| Tub in its stone deck | 17.34 to 23.62 | 15.32 to 18.35 | 0 to 7.05 | rear |  |
| Tub faucet | 17.67 to 18.76 | 16.38 to 17.32 | 1.53 to 2.28 | right |  |

**Master toilet room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Toilet | 25.44 to 26.96 | 0.93 to 3.11 | 0 to 2.56 | front |  |

**Master linen closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 17.35 to 18.29 | 0.91 to 3.55 | 0 to 8.98 | right | in order from the left as you face it: 28 3/4" linen shelves; 11 1/2" deep |

**Master closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 30.4 to 34.77 | 0.92 to 2.28 | 0 to 3.62 | front | in order from the left as you face it: 24" 3 pull-out baskets, 24" 3 pull-out baskets; 16" deep |
| Closet corner, open L shape | 28.09 to 30.4 | 0.92 to 4.69 | 0 to 8.98 | right | shelves 45 1/2" along its own wall and 27 3/4" along the next; double hanging; 16" deep |
| Closet corner, open L shape | 34.77 to 37.07 | 0.92 to 4.12 | 0 to 8.98 | left | shelves 38 1/2" along its own wall and 27 3/4" along the next; double hanging; 16" deep |
| Closet corner, open L shape | 33.98 to 37.07 | 12.4 to 15.3 | 0 to 8.98 | rear | shelves 37 1/4" along its own wall and 34 3/4" along the next; double hanging; 16" deep |
| Closet corner, open L shape | 28.09 to 31.09 | 12.73 to 15.3 | 0 to 8.98 | right | shelves 30 3/4" along its own wall and 36" along the next; double hanging; 16" deep |
| Closet shelving | 35.63 to 37.07 | 4.11 to 12.4 | 0 to 8.98 | left | in order from the left as you face it: 31 1/4" shelves, 31 1/4" long hanging for dresses, 31 1/4" shoe shelves; 16" deep |
| Closet shelving | 31.09 to 33.98 | 13.85 to 15.3 | 0 to 8.98 | rear | in order from the left as you face it: 31 3/4" long hanging; 16" deep |
| Closet shelving | 28.09 to 29.42 | 4.69 to 7.75 | 0 to 8.98 | right | in order from the left as you face it: 33 1/2" shelves; 16" deep |
| Closet shelving | 28.09 to 29.54 | 10.98 to 12.73 | 0 to 8.98 | right | in order from the left as you face it: 18" double hanging; 16" deep |

**Storage closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Steam generator, with two shelves over it | 28.09 to 31.59 | 15.73 to 17.1 | 0 to 8.66 | front |  |
| Closet shelving | 31.59 to 33.54 | 15.73 to 17.12 | 0 to 8.98 | front | in order from the left as you face it: 20 1/2" shelves for bins; 16 3/4" deep |

**Loft**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Patterned rug | 20.1 to 29.1 | 20.7 to 28.2 | 0.02 to 0.04 |  |  |
| Media console with a TV | 21.55 to 27.65 | 18.81 to 20.24 | 0 to 6.11 | front | 6'-1" wide, 75" TV on the wall |
| Love seat | 21.58 to 27.62 | 26.27 to 29.4 | 0 to 2.83 | rear | 6'-0" x 3'-1", 2 seats |
| Coffee table | 23.1 to 26.1 | 23.7 to 25.5 | 0 to 1.35 | front |  |
| Round swivel chair | 18.98 to 21.37 | 23.08 to 25.72 | 0.05 to 2.55 | right (104°) | denim |
| Round swivel chair | 27.83 to 30.22 | 23.08 to 25.72 | 0.05 to 2.55 | left (256°) | denim |
| Indoor tree in a pot | 19.27 to 20.72 | 18.95 to 20.72 | 0 to 6.34 |  | 6'-0" high |
| Bookcase | 36.02 to 37.06 | 22 to 26.2 | 0 to 2.8 | left | 4'-2 1/2" wide, 2'-9 1/2" high, 2 rows |
| Picture | 36.97 to 37.07 | 22.6 to 25.6 | 4.2 to 6.4 | left | hills, 3'-0" x 2'-2 1/2", middle 5'-3 1/2" up |

**Bedroom 2**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Bed | 37.55 to 44.33 | 21.41 to 24.78 | 0 to 3.5 | right | mattress 3'-2" x 6'-3"; cover cream, throw denim, pillows denim, rust |
| Nightstand | 37.56 to 38.96 | 19.7 to 21.2 | 0 to 3.38 | right |  |
| Picture | 37.51 to 37.61 | 22.1 to 24.1 | 4.7 to 6.7 | right | arches, 2'-0" x 2'-0", middle 5'-8 1/2" up |
| Desk | 37.61 to 41.28 | 12.11 to 13.87 | 0 to 3.55 | front | 3'-8" x 1'-9 1/2", drawers on the right as you face it |
| Desk chair | 38.44 to 40.45 | 13.55 to 15.6 | 0 to 3.5 | rear | mushroom |
| Picture | 38.15 to 40.75 | 12.08 to 12.18 | 5.15 to 7.05 | front | sea, 2'-7" x 1'-11", middle 6'-1" up |
| Love seat | 42.58 to 47.02 | 12.07 to 14.85 | 0 to 2.83 | front | 4'-5" x 2'-9", 2 seats, cream boucle; pillows denim, rust |

**Bath 2**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Vanity, Altair Gavino 36" | 53.16 to 55.08 | 12.1 to 15.1 | 0 to 6.7 | left | 36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right |
| Toilet | 52.88 to 55.06 | 15.74 to 17.26 | 0 to 2.56 | left |  |
| Shower | 50.08 to 55.08 | 17.95 to 20.95 | 0 to 8.4 |  | 5'-0" x 3'-0"; glass: rear; tile: left, right, front; head at 55.08, 19.45 |
| Rug | 51.1 to 53.1 | 12.4 to 14.9 | 0.02 to 0.05 |  | cream and linen |
| Towel hook | 50.08 to 50.3 | 16.05 to 16.75 | 2.54 to 5.08 | right | 5'-0" up |

**Bedroom 2 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 53.75 to 55.08 | 21.37 to 23.62 | 0 to 8.98 | left | in order from the left as you face it: 24" 4 shelves over 3 baskets; 16" deep, rod at 68" |
| Closet corner, open L shape | 52.09 to 55.08 | 23.62 to 26.35 | 0 to 8.98 | rear | shelves 36" along its own wall and 32 3/4" along the next; double hanging; 16" deep |
| Closet shelving | 50.09 to 52.09 | 24.9 to 26.35 | 0 to 8.98 | rear | in order from the left as you face it: 21" long hanging for dresses; 16" deep, rod at 68" |

**Laundry**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Sink counter, folding counter over the machines, wall cabinets | 38.83 to 49.66 | 30.63 to 33.25 | 0 to 8.04 | rear |  |
| Washer | 44.85 to 47.18 | 30.29 to 33.03 | 0.05 to 3.31 | rear |  |
| Dryer | 47.23 to 49.56 | 30.29 to 33.03 | 0.05 to 3.31 | rear |  |
| Robot vacuum and mop in its dock | 48.25 to 49.5 | 25.3 to 26.86 | 0 to 1.6 | front |  |
| Rug | 40.6 to 47.8 | 28 to 30.2 | 0.02 to 0.05 |  | mushroom and charcoal |

**Mechanical room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Furnace, with a duct to the ceiling | 52.55 to 54.96 | 30.15 to 32.05 | 0.05 to 9 | left |  |

**Bedroom 3**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Bed | 24.95 to 31.73 | 48.72 to 52.08 | 0 to 4.3 | left | mattress 3'-2" x 6'-3"; cover linen, throw moss, pillows moss, cream |
| Nightstand | 30.54 to 31.94 | 47 to 48.5 | 0 to 3.38 | left |  |
| Picture | 31.89 to 31.99 | 48.8 to 50.6 | 4.6 to 6.8 | left | leaves, 1'-9 1/2" x 2'-2 1/2", middle 5'-8 1/2" up |
| Desk | 19.54 to 21.3 | 42.51 to 46.18 | 0 to 3.55 | right | 3'-8" x 1'-9 1/2", drawers on the right as you face it |
| Desk chair | 21 to 23.05 | 43.35 to 45.36 | 0 to 3.5 | left | moss |
| Love seat | 29.22 to 32 | 41.38 to 45.82 | 0 to 2.83 | left | 4'-5" x 2'-9", 2 seats, cream boucle; pillows moss, rust |
| Picture | 19.51 to 19.61 | 43.05 to 45.65 | 4.95 to 6.85 | right | hills, 2'-7" x 1'-11", middle 5'-11" up |

**Bedroom 4**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Bed | 6.26 to 13.04 | 48.72 to 52.08 | 0 to 3.5 | left | mattress 3'-2" x 6'-3"; cover cream, throw rust, pillows rust, denim |
| Nightstand | 11.63 to 13.03 | 47 to 48.5 | 0 to 3.38 | left |  |
| Picture | 12.98 to 13.08 | 48.9 to 50.9 | 4.7 to 6.7 | left | arches, 2'-0" x 2'-0", middle 5'-8 1/2" up |
| Desk | 0.96 to 2.72 | 42.07 to 45.74 | 0 to 3.55 | right | 3'-8" x 1'-9 1/2", drawers on the right as you face it |
| Desk chair | 2.42 to 4.47 | 42.9 to 44.91 | 0 to 3.5 | left | rust |
| Love seat | 0.92 to 3.7 | 45.98 to 50.42 | 0 to 2.83 | right | 4'-5" x 2'-9", 2 seats, cream boucle; pillows rust, denim |
| Picture | 0.93 to 1.03 | 48.2 to 50.6 | 4.55 to 6.45 | right | sea, 2'-5" x 1'-11", middle 5'-6" up |

**Bath 3**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Shower | 22.5 to 25.5 | 32.66 to 37.66 | 0 to 8.4 |  | 3'-0" x 5'-0"; glass: right; tile: left, rear, front; head at 24, 32.66 |
| Toilet | 26.44 to 27.96 | 32.68 to 34.86 | 0 to 2.56 | front |  |
| Vanity, Altair Gavino 36" | 28.9 to 31.9 | 32.66 to 34.58 | 0 to 6.7 | front | 36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right |
| Towel hook | 26.75 to 27.45 | 37.44 to 37.66 | 2.54 to 5.08 | rear | 5'-0" up |
| Rug | 28.9 to 31.6 | 34.8 to 36.5 | 0.02 to 0.05 |  | cream and linen |

**Bath 4**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Shower | 7.42 to 10.42 | 31.66 to 36.66 | 0 to 8.4 |  | 3'-0" x 5'-0"; glass: left; tile: right, rear, front; head at 8.92, 31.66 |
| Toilet | 5.44 to 6.96 | 31.68 to 33.86 | 0 to 2.56 | front |  |
| Vanity, Altair Gavino 36" | 1.19 to 4.19 | 31.66 to 33.58 | 0 to 6.7 | front | 36" x 22" x 34", sink in the middle, two doors on the left, two drawers on the right |
| Towel hook | 5.25 to 5.95 | 36.44 to 36.66 | 2.54 to 5.08 | rear | 5'-0" up |
| Rug | 1.4 to 4 | 33.8 to 35.5 | 0.02 to 0.05 |  | cream and linen |

**Linen closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 10.84 to 11.79 | 31.68 to 36.64 | 0 to 8.98 | right | in order from the left as you face it: 27 1/2" linen shelves, 27 1/2" linen shelves; 11 1/2" deep |

**Bedroom 4 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 13.51 to 15.76 | 43.97 to 45.3 | 0 to 8.98 | rear | in order from the left as you face it: 24" 4 shelves over 3 baskets; 16" deep, rod at 68" |
| Closet corner, open L shape | 15.76 to 19.09 | 42.43 to 45.3 | 0 to 8.98 | rear | shelves 40" along its own wall and 34 1/2" along the next; double hanging; 16" deep |
| Closet shelving | 17.64 to 19.09 | 39.98 to 42.43 | 0 to 8.98 | left | in order from the left as you face it: 26 1/2" long hanging for dresses; 16" deep, rod at 68" |

**Bedroom 3 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 16.83 to 19.08 | 45.73 to 47.05 | 0 to 8.98 | front | in order from the left as you face it: 24" 4 shelves over 3 baskets; 16" deep, rod at 68" |
| Closet corner, open L shape | 13.51 to 16.83 | 45.73 to 48.99 | 0 to 8.98 | front | shelves 40" along its own wall and 39 1/4" along the next; double hanging; 16" deep |
| Closet shelving | 13.51 to 14.95 | 49 to 51.07 | 0 to 8.98 | right | in order from the left as you face it: 21 3/4" long hanging for dresses; 16" deep, rod at 68" |

### Basement

**Rec room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Patterned rug | 4.2 to 14 | 6.55 to 15.35 | 0.02 to 0.05 |  |  |
| Media console with a TV | 0.96 to 2.39 | 7.9 to 14 | 0 to 6.11 | right | 6'-1" wide, 75" TV on the wall |
| Sofa | 11.92 to 15.2 | 6.68 to 15.22 | 0 to 2.83 | left | 8'-6" x 3'-3", 3 seats, mushroom; pillows denim, cream, rust |
| Round swivel chair | 6.88 to 9.34 | 3.28 to 5.92 | 0.05 to 2.55 | right (70°) | rust |
| Indoor tree in a pot | 1.3 to 3.2 | 1.08 to 2.83 | 0 to 6.16 |  | 6'-0" high |
| Coffee table | 7.45 to 9.35 | 9.2 to 12.7 | 0 to 1.65 | front |  |
| Side table with a lamp | 13.7 to 15.1 | 15.5 to 16.9 | 0 to 3.21 | front |  |
| Picture | 31.89 to 31.99 | 7.3 to 9.9 | 4.35 to 6.25 | left | sea, 2'-7" x 1'-11", middle 5'-3 1/2" up |
| Picture | 31.89 to 31.99 | 10.5 to 13.1 | 4.35 to 6.25 | left | hills, 2'-7" x 1'-11", middle 5'-3 1/2" up |
| Foosball table | 22.78 to 26.42 | 9.8 to 14.6 | 0 to 3.04 | right |  |
| Sewing table with a pegboard | 30 to 32 | 35.82 to 39.95 | 0 to 6.78 | left |  |
| Desk chair | 28.05 to 30.1 | 36.44 to 38.45 | 0 to 3.5 | right | cream boucle |
| Dress form | 30.4 to 31.7 | 33.94 to 35.66 | 0 to 5.36 | left |  |
| Haircut shelf | 30.8 to 31.99 | 28.05 to 32.77 | 2.42 to 5.75 | left |  |
| Mirror | 31.9 to 31.99 | 28.75 to 31.25 | 3.5 to 6.8 | left | 2'-6" wide, from 3'-6" to 6'-9 1/2" up |
| Wall lamp | 31.53 to 31.99 | 28.18 to 28.52 | 5.2 to 5.8 | left | 5'-6" up |
| Wall lamp | 31.53 to 31.99 | 31.48 to 31.82 | 5.2 to 5.8 | left | 5'-6" up |
| Barber chair | 27.3 to 30.5 | 28.05 to 31.95 | 0 to 4.16 | right |  |
| Bench | 13.6 to 17.6 | 38.65 to 40.05 | 0 to 1.6 | rear | 4'-0" wide, leather |
| Picture | 14.1 to 17.1 | 39.94 to 40.04 | 4.4 to 6.4 | rear | hills, 3'-0" x 2'-0", middle 5'-5" up |

**Game area**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Round card table with a light over it | 21.08 to 25.12 | -3.72 to 0.32 | 0 to 9 | front |  |
| Rug | 18.2 to 28 | -3.9 to 0.8 | 0.02 to 0.05 |  | charcoal and linen |
| Chair | 23.74 to 25.88 | -1.06 to 1.08 | -0.01 to 3.02 | rear left | leather |
| Chair | 23.74 to 25.88 | -4.48 to -2.34 | -0.01 to 3.02 | front left | leather |
| Chair | 20.32 to 22.46 | -4.48 to -2.34 | -0.01 to 3.02 | front right | leather |
| Chair | 20.32 to 22.46 | -1.06 to 1.08 | -0.01 to 3.02 | rear right | leather |
| Bookcase | 16.1 to 17.14 | -3.4 to 0.2 | 0 to 6.5 | right | 3'-7" wide, 6'-6" high, 5 rows |
| Picture | 21.4 to 24.8 | -4.08 to -3.98 | 4.05 to 6.35 | front | sea, 3'-5" x 2'-3 1/2", middle 5'-2 1/2" up |

**Bedroom 5**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Rug | 35.4 to 45.2 | 3.6 to 10.6 | 0.02 to 0.05 |  | mushroom and charcoal |
| Bed | 37.63 to 42.97 | 0.96 to 8.16 | 0 to 4.3 | front | mattress 5'-0" x 6'-8"; cover cream, throw denim, pillows denim, rust, denim |
| Nightstand | 36.1 to 37.6 | 0.97 to 2.37 | 0 to 3.38 | front |  |
| Nightstand | 43 to 44.5 | 0.97 to 2.37 | 0 to 3.38 | front |  |
| Picture | 38.85 to 41.75 | 0.92 to 1.02 | 5.25 to 7.15 | front | sea, 2'-11" x 1'-11", middle 6'-2 1/2" up |
| Bench | 38.3 to 42.3 | 7.85 to 9.25 | 0 to 1.6 | rear | 4'-0" wide |
| Love seat | 47.38 to 51.82 | 6.22 to 9 | 0 to 2.83 | rear | 4'-5" x 2'-9", 2 seats, cream boucle; pillows denim, rust |
| Desk | 47.76 to 51.43 | 0.95 to 2.71 | 0 to 3.55 | front | 3'-8" x 1'-9 1/2", drawers on the right as you face it |
| Desk chair | 48.59 to 50.6 | 2.41 to 4.46 | 0 to 3.5 | rear | mushroom |
| Picture | 48.6 to 50.6 | 0.92 to 1.02 | 4.3 to 6.3 | front | arches, 2'-0" x 2'-0", middle 5'-3 1/2" up |
| Indoor tree in a pot | 52.57 to 54.57 | 6.81 to 8.84 | 0 to 5.58 |  | 5'-2 1/2" high |

**Bedroom 5 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet corner, open L shape | 32.41 to 36.69 | 19.08 to 21.49 | 0 to 8.98 | rear | shelves 51 1/4" along its own wall and 29" along the next; double hanging; 16" deep |
| Closet shelving | 32.41 to 33.74 | 16.82 to 19.08 | 0 to 8.98 | right | in order from the left as you face it: 24" shoe shelves; 16" deep |
| Closet shelving | 36.69 to 44.05 | 20.05 to 21.49 | 0 to 8.98 | rear | in order from the left as you face it: 24" 4 shelves over 3 baskets, 59 3/4" long hanging for dresses; 16" deep, rod at 68" |
| Closet shelving | 44.05 to 45.5 | 20.05 to 21.49 | 0 to 8.28 | rear | in order from the left as you face it: 14 1/2" double hanging; 16" deep |

**Bath 5**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Toilet | 1.64 to 3.16 | 31.68 to 33.86 | 0 to 2.56 | front |  |
| Vanity | 3.93 to 7.11 | 31.67 to 33.53 | 0 to 7.18 | front | 3'-1 1/2" x 1'-9"; in order from the left as you face it: 24" sink, 12" drawers |
| Tub in a stone deck | 0.92 to 7.1 | 37.35 to 40.05 | 0 to 7.05 | rear |  |
| Towel hook | 0.92 to 1.14 | 34.95 to 35.65 | 2.54 to 5.08 | right | 5'-0" up |
| Rug | 4 to 6.7 | 33.9 to 35.5 | 0.02 to 0.05 |  | cream and linen |

**Closet under the stairs**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 7.6 to 8.97 | 26.74 to 31.24 | 0 to 6.65 | right | in order from the left as you face it: 51" shelves for bins; 16" deep |

**Storage and furnace room**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Furnace | 8.2 to 10.25 | 48.01 to 50.96 | 0 to 8.4 | rear |  |
| Water heater | 1.32 to 3.08 | 41.82 to 43.65 | 0 to 8.4 | front |  |
| Electric panel | 0.94 to 1.34 | 45.4 to 48.2 | 2.6 to 8.4 | right |  |
| Floor drain | 5.2 to 5.8 | 47.7 to 48.3 | 0 to 0.01 | front |  |
| Sump pit | 1.2 to 2.8 | 49.2 to 50.8 | 0 to 8.4 | front |  |
| Storage shelves, 18 ft | 13.6 to 31.6 | 49.36 to 51.06 | 0 to 7.01 | rear |  |
| Chest freezer | 29.4 to 31.84 | 43.36 to 47.84 | 0.08 to 2.98 | left |  |
| Folding tables | 28.7 to 31.3 | 40.6 to 40.98 | 0.05 to 5.9 | front |  |

### Outside

Heights here are above the first floor.

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Adirondack chair | 3.4 to 5.5 | 52.35 to 54.66 | -0.05 to 3.69 | front |  |
| Adirondack chair | 7.1 to 9.2 | 52.35 to 54.66 | -0.05 to 3.69 | front |  |
| Small slatted table | 5.68 to 6.92 | 52.76 to 53.98 | -0.04 to 1.56 | front |  |
| Adirondack chair | 23.85 to 25.95 | 52.35 to 54.66 | -0.05 to 3.69 | front |  |
| Adirondack chair | 27.55 to 29.65 | 52.35 to 54.66 | -0.05 to 3.69 | front |  |
| Small slatted table | 26.13 to 27.37 | 52.76 to 53.98 | -0.04 to 1.56 | front |  |
| Round table, 30" | 3.62 to 6.18 | -2.58 to -0.02 | -0.29 to 2.13 | front |  |
| Armchair | 1.6 to 3.56 | -2.14 to -0.26 | -0.3 to 2.66 | rear |  |
| Armchair | 6.24 to 8.2 | -2.14 to -0.26 | -0.3 to 2.66 | rear |  |
| Gas grill | 0.75 to 5.45 | -11.28 to -9.25 | -0.3 to 3.68 | front |  |
| Cedar shoe bench | 8.52 to 11.58 | -1.42 to -0.03 | -0.3 to 1.2 | rear |  |
| Electric heater, set into the porch ceiling | 2.35 to 7.45 | -2.94 to -2.26 | 8.89 to 8.96 | front |  |
| Garbage can | 56.12 to 58.39 | 15.35 to 17.45 | -1.83 to 1.53 | right |  |
| Recycling can | 56.12 to 58.39 | 13.13 to 15.23 | -1.83 to 1.53 | right |  |
| Yard waste can | 56.12 to 58.39 | 10.91 to 13.01 | -1.83 to 1.53 | right |  |
| Firewood rack with a roof | 63.24 to 64.76 | 22.93 to 31.11 | -1.83 to 2.4 | left |  |

<!-- /data -->

### Other layouts

<!-- data:other -->

With `sideEgress` off:

**Bedroom 5**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Rug | 33.6 to 43.9 | 12.2 to 19.2 | 0.02 to 0.05 |  | mushroom and charcoal |
| Bed | 36.08 to 41.42 | 14.25 to 21.45 | 0 to 4.3 | rear | mattress 5'-0" x 6'-8"; cover cream, throw denim, pillows denim, rust, denim |
| Nightstand | 34.55 to 36.05 | 20.04 to 21.44 | 0 to 3.38 | rear |  |
| Nightstand | 41.45 to 42.95 | 20.04 to 21.44 | 0 to 3.38 | rear |  |
| Picture | 37.3 to 40.2 | 21.39 to 21.49 | 5.25 to 7.15 | rear | sea, 2'-11" x 1'-11", middle 6'-2 1/2" up |
| Bench | 36.75 to 40.75 | 13.15 to 14.55 | 0 to 1.6 | rear | 4'-0" wide |
| Desk | 32.45 to 34.21 | 7.57 to 11.23 | 0 to 3.55 | right | 3'-8" x 1'-9 1/2", drawers on the right as you face it |
| Desk chair | 33.91 to 35.96 | 8.4 to 10.41 | 0 to 3.5 | left | mushroom |
| Picture | 32.42 to 32.52 | 8.4 to 10.4 | 4.3 to 6.3 | right | arches, 2'-0" x 2'-0", middle 5'-3 1/2" up |
| Love seat | 42.72 to 45.5 | 9.38 to 13.82 | 0 to 2.83 | left | 4'-5" x 2'-9", 2 seats, cream boucle; pillows denim, rust |
| Indoor tree in a pot | 32.42 to 34.32 | 19.44 to 21.2 | 0 to 5.54 |  | 5'-2 1/2" high |

**Bedroom 5 closet**

| Piece | x | y | Height above the floor | Faces | Details |
| --- | --- | --- | --- | --- | --- |
| Closet shelving | 45.92 to 50.8 | 0.92 to 2.36 | 0 to 8.98 | front | in order from the left as you face it: 24" 4 shelves over 3 baskets, 30" long hanging for dresses; 16" deep, rod at 68" |
| Closet corner, open L shape | 50.8 to 55.08 | 0.92 to 3.51 | 0 to 8.98 | front | shelves 51 1/4" along its own wall and 31 1/4" along the next; double hanging; 16" deep |
| Closet shelving | 53.63 to 55.08 | 3.51 to 6.4 | 0 to 8.98 | left | in order from the left as you face it: 31 3/4" long hanging for dresses; 16" deep, rod at 68" |
| Closet corner, open L shape | 50.77 to 55.08 | 6.4 to 9 | 0 to 8.98 | rear | shelves 51 1/4" along its own wall and 31 1/4" along the next; double hanging; 16" deep |
| Closet shelving | 48.3 to 50.8 | 7.67 to 9 | 0 to 8.98 | rear | in order from the left as you face it: 27" shoe shelves; 16" deep |

<!-- /data -->

Other options move the furniture of a room with its walls but keep the arrangement.

## 19. Appliances and chosen products

Positions are in plan feet, z from the first floor, with 0.06 ft of margin added on every side. A click on an appliance in the page opens a card with its model and link.

<!-- data:appliances -->

| `id` | Model | Page | x | y | z |
| --- | --- | --- | --- | --- | --- |
| `dishDrawers` | Fisher & Paykel DD24DT4DX2 Dish drawers | https://www.fisherpaykel.com/us/dishwashing/built-in/series-9-contemporary-tall-double-dishdrawer-dishwasher-dd24dt4dx2-85754.html | 36.06 to 38.19 | 0.88 to 3.15 | 0.29 to 2.93 |
| `cooktop` | Miele KM 7745 FL Induction cooktop | https://www.mieleusa.com/product/12074230/36-inch-induction-cooktop-operated-with-its-own-controls-km-7745-fl | 36.83 to 38.57 | 9.61 to 12.73 | 2.95 to 3.1 |
| `freezer` | Sub-Zero DEC3650FI Freezer | https://www.subzero-wolf.com/products/36-designer-column-freezer-with-ice-maker-panel-ready-5311105-69723d8536c5053712757ef75d22951a/5311105-69723d8536c5053712757ef75d22951a | 29.75 to 32.87 | 19.24 to 21.9 | 0.29 to 7.08 |
| `fridge` | Sub-Zero DEC3650R Refrigerator | https://www.subzero-wolf.com/products/36-designer-column-refrigerator-panel-ready-5311108-cdb6befb8690b057e9c7dd9f919294c5/5311108-cdb6befb8690b057e9c7dd9f919294c5 | 32.81 to 35.93 | 19.24 to 21.9 | 0.29 to 7.08 |
| `speedOven` | Thermador MC30WP Speed oven | https://www.thermador.com/us/en/mkt-product/ovens/speed-ovens/MC30WP | 36 to 38.62 | 19.04 to 21.9 | 3.49 to 5.24 |
| `steamOven` | Thermador PODS301B Steam oven | https://www.thermador.com/us/en/mkt-product/ovens/steam-ovens/PODS301B | 36 to 38.62 | 19.04 to 21.9 | 1.31 to 3.59 |
| `waterTap` | InSinkErator FHC3010 Hot and cold water tap | https://www.insinkerator.com/en-us/shop/insinkerator/insinkerator-sku-45394-ise | 48.08 to 48.64 | 1.03 to 1.63 | 2.94 to 3.82 |
| `dishwasher` | GE Profile PDP715SYVFS Dishwasher | https://www.geappliances.com/appliance/GE-Profile-ENERGY-STAR-Fingerprint-Resistant-Top-Control-Stainless-Interior-Dishwasher-with-Microban-Antimicrobial-Technology-PDP715SYVFS | 49.04 to 51.16 | 0.87 to 3.15 | 0.29 to 2.93 |
| `blender` | Breville Super Q Blender | https://www.breville.com/en-us/product/bbl920 | 39.17 to 39.97 | 0.92 to 1.91 | 2.94 to 4.56 |
| `airFryer` | Ninja AF101 Air fryer | https://www.sharkninja.ca/ninja-air-fryer/AF101C.html | 39.99 to 41.03 | 0.92 to 2.17 | 2.94 to 4.17 |
| `riceCooker` | Zojirushi NS-ZCC10 Rice cooker | https://store.zojirushi.com/products/nszcc | 41.04 to 42 | 0.92 to 2.13 | 2.94 to 3.74 |
| `robot` | Roborock Saros 20 Robot vacuum and mop | https://us.roborock.com/products/roborock-saros-20 | 52.93 to 54.3 | 7.23 to 8.91 | -0.06 to 1.66 |
| `vacuum` | Shark Navigator Lift-Away Vacuum | https://www.sharkninja.com/shark-navigator-lift-away-deluxe-upright-vacuum/NV360.html | 45.2 to 46.27 | 7.53 to 8.91 | -0.06 to 3.86 |
| `wetMop` | Bissell CrossWave Wet mop vacuum | https://www.bissell.com/en-us/product/bissell-crosswave-allinone-multisurface-wet-dry-vac-1785A.html | 43.94 to 45.06 | 7.87 to 8.91 | -0.06 to 3.9 |
| `washer` | Bosch WGB24600UC Washer | https://www.bosch-home.com/us/en/product/WGB24600UC | 19.96 to 22.67 | 35.43 to 37.79 | -0.01 to 3.26 |
| `dryer` | Bosch WQB245B0UC Dryer | https://www.bosch-home.com/us/en/product/WQB245B0UC | 19.96 to 22.67 | 35.43 to 37.79 | 3.21 to 6.48 |
| `washer2` | GE GFW655SSVWW Washer | https://www.geappliances.com/appliance/GE-ENERGY-STAR-5-0-cu-ft-Capacity-Smart-Front-Load-Steam-Washer-with-SmartDispense-UltraFresh-Vent-System-with-OdorBlock-and-Steam-GFW655SSVWW | 44.8 to 47.24 | 30.21 to 33.14 | 10.26 to 13.64 |
| `dryer2` | GE GFD65ESSVWW Dryer | https://www.geappliances.com/appliance/GE-ENERGY-STAR-7-8-cu-ft-Capacity-Smart-Front-Load-Electric-Dryer-with-Steam-and-Sanitize-Cycle-GFD65ESSVWW | 47.16 to 49.61 | 30.21 to 33.14 | 10.26 to 13.64 |
| `robot2` | Roborock Saros 20 Robot vacuum and mop | https://us.roborock.com/products/roborock-saros-20 | 48.2 to 49.56 | 25.24 to 26.92 | 10.21 to 11.93 |

<!-- /data -->

Other products the owner chose or that the sizes come from:

| Use | Product |
| --- | --- |
| Kitchen and prep kitchen faucets | Delta Essa 9113T-DST, Venetian Bronze 9113T-RB-DST |
| Vanity, powder room and Baths 2 to 4 | Altair Gavino 36", 557036-LB-GW-NM |
| Door levers | Kwikset Halifax, square plate, Venetian Bronze |
| Closet baskets | Rev-A-Shelf CB-241411CR, 24" x 14" x 11" |
| Mud room baskets | Rev-A-Shelf CB-182007CR, 18" x 20" x 7" |
| Library desk, rear | IKEA IDASEN 892.810.11, 63" x 31 1/2" |
| Library desk, left | 72" x 30" sit/stand top, such as UPLIFT V2, three 27" monitors |
| Master tub | Kohler Archer K-1123 size, 60" x 32" x 19" |
| Steam generator | none chosen; 10 to 15 kW size for about 245 cu ft |
| Firewood rack | Anleolife 8 ft rack with a roof |
| Windows | Andersen 100 Series look |

## 20. Styles

**Roofing, walls and single choices**

<!-- data:roofing -->

| Group | Choices (`id` name) |
| --- | --- |
| Roofing (`roofing`) | `shingles` Shingles, `metal` Standing seam metal, `low` Shingles, metal on the low roofs |
| Walls (`siding`) | `brick` Brick, `lap` Lap siding, `lapStone` Lap siding on a stone base, `batten` Board and batten, `battenStone` Board and batten on a stone base |
| Fireplace (`fireplace`) | `ledge` Honey stacked stone, oak mantel, `brown` Dark brown stone, oak mantel, `plaster` Cream plaster, long stone hearth, `slab` Quartzite slab and oak slats, `brick` Warm red brick, oak mantel, `travertine` Travertine blocks, bronze trim |
| Outside lights (`lightStyle`) | `lantern` Large lantern, `square` Large square lantern, `tube` Shines up and down, `barn` Barn light, `small` Small lantern |
| House number (`numberPlace`) | `none` None, `door` Above the front door, `beside` Beside the front door, `arch` On the porch arch, `column` On a porch column, `garage` Above the garage doors, `between` Between the garage doors, `light` Under the garage light, `post` Stone post by the walk |
| Column size (`columnSize`) | `regular` Regular (x1), `large` Large (x1.25), `grand` Grand (x1.5) |

<!-- /data -->

"Low" roofing is standing seam metal on the low roofs only. Seams are 16" apart. The stone bases of siding end 0.9 ft
above the first floor.

**Front doors** (`frontDoor`)

<!-- data:frontDoors -->

| Group | Choices (`id` name) |
| --- | --- |
| Arched pair | `arched` Six panes over a panel, `tall` Tall glass, ten panes, `iron` Iron scrolls over glass, `strapped` Upright planks, iron straps, `solid` Raised panels, no glass |
| Square pair | `panes` Six panes over a panel, `slim` Slim frames, tall glass, `panels` Three raised panels, no glass, `planks` Wide planks, long handles |
| One door between side windows | `craftsman` Three panes over tall panels, `half` Half glass over two panels, `modern` Wide planks, narrow glass, `full` One tall pane |
| Shorter pair under an arched window | `transom` Six panes over a panel |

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

**Outside window trim** (`windowTrim`), on the sides and back

<!-- data:windowTrims -->

| Group | Choices (`id` name) |
| --- | --- |
| Brick | `none` Plain brick wall, no trim, `soldier` Upright bricks, `edge` One row of bricks on edge, `double` Two rows of bricks on edge, `fan` Fanned bricks, `arch` Low brick arch, `stepped` Upright bricks with a stepped cap, `frame` Bricks all around |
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
| `decor` | Gable decoration | `none` None, `truss` Timber truss, `arch` Arched timber truss, `sunburst` Sunburst, `vent` Louvered vent, `slot` Tall vent, left dormer only, `slots` Tall vents, `round` Round window, `star` Star |
| `eaves` | Under the gable eaves | `none` Plain, `brackets` Timber brackets, `dentils` Dentil blocks, `scallops` Scalloped edge |
| `band` | Band below the gable | `third` Dormer above the garage only, `all` All dormers, `none` None |
| `corners` | Corners | `none` Plain, `boards` Corner boards, `quoins` Corner blocks |
| `window` | Window trim | `plain` Plain, `craftsman` Craftsman, `keystone` Keystone, `pediment` Pediment |
| `shutters` | Shutters | `none` None, `louvered` Louvered, `paneled` Paneled, `planks` Board and batten |

<!-- /data -->

**Dormer looks,** each a complete set of the choices above

<!-- data:looks -->

| Group | Look | Choices | Colors |
| --- | --- | --- | --- |
| Stucco, wood and fiber cement | `plan` Stucco, as on the plan | gable = same, left = same, middle = same, decor = none, eaves = none, band = third, corners = none, window = plain, shutters = none, boxes = false, walls = stucco | walls = Linen, trim = suits the walls |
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
| frame | Dark bronze | Dark brown #311c11; Medium gray #808284; Black #1b1b1c; Forest green #2f4438; Slate blue #4d6172; Navy #243243; Natural wood #a1703f; Chestnut #613c26; Espresso #241a16; Cherry #6e3325 |
| shingle | Charcoal brown | Charcoal brown #3f3c39; Black #262627; Charcoal #3b3d40; Pewter gray #66686a; Light gray #8d8e8e; Silver birch #a9a8a3; Slate blue #4a5765; Blue gray #6b7c8c; Weathered wood #625a4e; Driftwood #786c5c; Taupe #6d6359; Barkwood #51453a; Dark brown #3a2d25; Hickory #5c4331; Cedar #80583a; Desert tan #9c8768; Hunter green #36473c; Sage gray #6c7365; Terracotta #8f5038; Brick red #6b352c; Burgundy #48292a |
| walls | Accessible Beige SW 7036 | Accessible Beige SW 7036 #d1c7b8; Pure White SW 7005 #edece6; Alabaster SW 7008 #edeae0; Greek Villa SW 7551 #f0ece2; Creamy SW 7012 #efe8db; Shoji White SW 7042 #e6dfd3; Aesthetic White SW 7035 #e3ddd3; Antique White SW 6119 #e8dcc6; Natural Linen SW 9109 #dfd3c3; Wool Skein SW 6148 #d9cfba; Kilim Beige SW 6106 #d7c5ae; Balanced Beige SW 7037 #c0b2a2; Tony Taupe SW 7038 #b1a290; Agreeable Gray SW 7029 #d1cbc1; Worldly Gray SW 7043 #cec6bb; Repose Gray SW 7015 #ccc9c0; Mindful Gray SW 7016 #bcb7ad; Dovetail SW 7018 #908a83; Peppercorn SW 7674 #585858; Iron Ore SW 7069 #434341; Sea Salt SW 6204 #cdd2ca; Rainwashed SW 6211 #c2cdc5; Clary Sage SW 6178 #acad97; Evergreen Fog SW 9130 #95978a; Pewter Green SW 6208 #5e6259; Upward SW 6239 #bfc9d0; Rain SW 6219 #abbebf; Blustery Sky SW 9140 #6f848c; Naval SW 6244 #2f3d4c; Intimate White SW 6322 #f0e1d8; Abalone Shell SW 6050 #dbc7bd; Redend Point SW 9081 #ae8e7e; Afterglow SW 6667 #f6cd8e |
| floor | Golden oak | Golden oak #b3834c; Red golden oak #aa6b39; Natural hickory #b78f64; Light hickory #c9ab84; Honey hickory #b07c47; Brown hickory #87613f; Dark hickory #5a3f2b; Red oak #b07d5a; Gunstock #8c5836; Whitewashed #d3c9b8; Greige oak #a59683; Light gray oak #b0aca4; Charcoal oak #4a4846; Natural maple #d2b791; White oak #bda380; Chestnut #6f4a31; Walnut #654a36; Dark walnut #46321f; Espresso #33251c; Ebony #25211e; Cherry #7d4329; Weathered gray #7d7871 |
| cabinets | Natural oak | Natural oak #92765a; Golden oak #94612f; Honey oak #a87742; Chestnut #6d452e; Walnut #5b4130; Dark walnut #3f2c20; Espresso #2d211b; Cherry #7a4029; Driftwood #8b7d6c; Weathered gray #7d7871; Cream #ddd0b5; Almond #cfc0a4; Charcoal #45484b; Black #262728; Burgundy #5a2a2b |
| walk | Warm gray | Warm gray #9f907a; Light concrete #c3c1bb; Concrete gray #a19f9a; Dark concrete #74736f; Limestone #d3c8b0; Ivory #ded6c4; Sandstone #c0a680; Buff #cbb28a; Tan #a68c6b; Travertine #c9b69b; Silver gray #b0b1b0; Granite gray #868787; Slate gray #5e6468; Bluestone #66737d; Charcoal #484a4c; Black #2c2d2e; Flagstone brown #7e6853; Dark brown #54422f; Brick red #8a4a39; Terracotta #ab6a4b; Sage gray #868d7c |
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
number and stair bars black; appliances stainless or behind panels; sage cubbies; white trim, doors and closets; cream
or mushroom fabric with rust, moss and denim accents.

## 22. Whole-house designs

One choice sets everything below. "As planned" is the default. The owner can also save his own in the page.

<!-- data:designs -->

**Saved designs**

| Design | Settings that differ from the defaults |
| --- | --- |
| Navy door | roofAngle = 54; maxHeight = 34; options.dormer.gable = slabs; options.dormer.decor = vent; options.dormer.band = none; options.dormer.window = craftsman; options.dormer.walls = slabs; dormerColors.walls.paint = Soft white; dormerColors.gable.wood = Honey oak; dormerColors.walls.stone = Almond; dormerColors.gable.stone = Almond; dormerColors.trim = Cream; dormerColors.shutters = Walnut; colors.brick = White oak; colors.entry = Navy; colors.garage = Ivory; colors.frame = Dark bronze; colors.windowTrim = Suits the style; colors.shingle = Charcoal brown; colors.walk = Warm gray; colors.columns = Ivory; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural oak; colors.floor = Golden oak; floorWidth = 7.5; options.hardware = fluted; options.frontDoor = arched; options.garageDoor = planks; options.windowTrim = lintel; options.columnStyle = groove; options.mud = 78; options.dine = 6; options.fireplace = ledge; options.dining = true; options.stairs = true; options.wrapWalk = true; options.insetSteps = true; options.lowPatio = true; options.yardSteps = true; options.noLanding = true; options.squareCorners = false; options.deck = true; options.shortEave = true; options.dropSteps = true; options.undermount = false; options.fridgePair = true; options.sideEgress = true; options.recEgress = false |
| Stone dormers | roofAngle = 56; maxHeight = 36; options.dormer.gable = field; options.dormer.decor = round; options.dormer.band = none; options.dormer.window = keystone; options.dormer.walls = field; dormerColors.walls.stone = Warm gray blend; dormerColors.gable.stone = Warm gray blend; dormerColors.gable.slate = Bright white; dormerColors.trim = Limestone; colors.brick = Mushroom; colors.entry = Natural pine; colors.garage = Natural pine; colors.frame = Dark bronze; colors.windowTrim = Suits the style; colors.shingle = Pewter gray; colors.walk = Limestone; colors.columns = Suits the style; colors.walls = Natural Linen SW 9109; colors.cabinets = Chestnut; colors.floor = Chestnut; floorWidth = 6; options.hardware = ring; options.frontDoor = strapped; options.garageDoor = herringbone; options.windowTrim = joints; options.columnStyle = stone; options.mud = 78; options.dine = 6; options.fireplace = ledge; options.dining = false; options.stairs = true; options.wrapWalk = true; options.insetSteps = false; options.lowPatio = false; options.yardSteps = false; options.noLanding = false; options.squareCorners = false; options.deck = false; options.shortEave = false; options.dropSteps = true; options.undermount = false; options.fridgePair = true; options.sideEgress = true; options.recEgress = true |
| Gray bricks | roofAngle = 54; maxHeight = 34; options.dormer.gable = slabs; options.dormer.decor = vent; options.dormer.band = none; options.dormer.window = craftsman; options.dormer.walls = slabs; dormerColors.walls.paint = Soft white; dormerColors.gable.wood = Honey oak; dormerColors.walls.stone = Soft white; dormerColors.gable.stone = Soft white; dormerColors.trim = Cream; dormerColors.shutters = Walnut; colors.brick = Taupe gray; colors.entry = Navy; colors.garage = Ivory; colors.frame = Dark bronze; colors.windowTrim = Suits the style; colors.shingle = Charcoal brown; colors.walk = Warm gray; colors.columns = Ivory; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural oak; colors.floor = Golden oak; floorWidth = 7.5; options.hardware = fluted; options.frontDoor = arched; options.garageDoor = planks; options.windowTrim = lintel; options.columnStyle = brick; options.mud = 78; options.dine = 6; options.fireplace = ledge; options.dining = true; options.stairs = true; options.wrapWalk = true; options.insetSteps = true; options.lowPatio = true; options.yardSteps = true; options.noLanding = true; options.squareCorners = false; options.deck = true; options.shortEave = true; options.dropSteps = true; options.undermount = false; options.fridgePair = true; options.sideEgress = true; options.recEgress = false |
| Tan bricks | roofAngle = 54; maxHeight = 34; options.dormer.gable = slabs; options.dormer.decor = vent; options.dormer.band = none; options.dormer.window = craftsman; options.dormer.walls = slabs; dormerColors.walls.paint = Soft white; dormerColors.gable.wood = Honey oak; dormerColors.walls.stone = Soft white; dormerColors.gable.stone = Soft white; dormerColors.trim = Cream; dormerColors.shutters = Walnut; colors.brick = Tan; colors.entry = Navy; colors.garage = Ivory; colors.frame = Dark bronze; colors.windowTrim = Suits the style; colors.shingle = Charcoal brown; colors.walk = Warm gray; colors.columns = Ivory; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural oak; colors.floor = Golden oak; floorWidth = 7.5; options.hardware = fluted; options.frontDoor = arched; options.garageDoor = planks; options.windowTrim = lintel; options.columnStyle = brick; options.mud = 78; options.dine = 6; options.fireplace = ledge; options.dining = true; options.stairs = true; options.wrapWalk = true; options.insetSteps = true; options.lowPatio = true; options.yardSteps = true; options.noLanding = true; options.squareCorners = false; options.deck = true; options.shortEave = true; options.dropSteps = true; options.undermount = false; options.fridgePair = true; options.sideEgress = true; options.recEgress = false |

**Timeless**

| Design | Settings that differ from the defaults |
| --- | --- |
| As planned | none |
| Georgian brick | roofAngle = 45; colors.brick = Classic red; colors.shingle = Charcoal; colors.frame = Bright white; options.windowTrim = fanKey; options.frontDoor = panels; colors.entry = Black; options.garageDoor = raised; colors.garage = Bright white; options.columnStyle = scrolls; colors.walk = Bluestone; colors.walls = Alabaster SW 7008; colors.cabinets = Ivory; options.hardware = bail; colors.floor = Walnut; floorWidth = 5; options.fireplace = brick; options.dormer.gable = slabs; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.walls = brick; dormerColors.walls.brick = Same as the house; dormerColors.gable.stone = Limestone; dormerColors.trim = Limestone |
| Federal red and white | roofAngle = 42; colors.brick = Deep red; colors.shingle = Black; colors.frame = Bright white; options.windowTrim = stoneKey; colors.windowTrim = Pale limestone; options.frontDoor = transom; colors.entry = Black; options.garageDoor = rounded; colors.garage = Bright white; options.columnStyle = roundFlutes; colors.walk = Granite gray; colors.walls = Repose Gray SW 7015; colors.cabinets = Soft white; options.hardware = knob; colors.floor = Cherry; floorWidth = 3.25; options.fireplace = brick; options.dormer.eaves = dentils; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = pediment; options.dormer.shutters = louvered; options.dormer.walls = lap; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white; dormerColors.shutters = Black |
| White brick classic | roofAngle = 50; colors.brick = White; colors.shingle = Black; colors.frame = Black; options.windowTrim = soldier; options.frontDoor = panes; colors.entry = Black; options.garageDoor = long; colors.garage = Black; options.columnStyle = square; colors.walk = Bluestone; colors.walls = Pure White SW 7005; colors.cabinets = Bright white; options.hardware = knurled; colors.floor = White oak; floorWidth = 8; options.fireplace = slab; options.dormer.decor = vent; options.dormer.band = none; options.dormer.window = craftsman; options.dormer.shutters = paneled; options.dormer.walls = brick; dormerColors.walls.brick = White; dormerColors.trim = Black; dormerColors.shutters = Black |
| Cream brick and limestone | roofAngle = 54; colors.brick = Cream; colors.shingle = Weathered wood; colors.frame = Dark bronze; options.windowTrim = surround; options.frontDoor = iron; colors.entry = Espresso; options.garageDoor = tall; colors.garage = Walnut; options.columnStyle = round; colors.walk = Limestone; colors.walls = Creamy SW 7012; colors.cabinets = Cream; options.hardware = french; colors.floor = Honey hickory; floorWidth = 7; options.fireplace = travertine; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.walls = slabs; dormerColors.walls.stone = Limestone; dormerColors.trim = Limestone |
| Old Chicago and navy | roofAngle = 48; colors.brick = Old Chicago blend; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = key; options.frontDoor = panels; colors.entry = Navy; options.garageDoor = raised; colors.garage = Navy; options.columnStyle = panels; colors.walk = Granite gray; colors.walls = Alabaster SW 7008; colors.cabinets = Navy; options.hardware = knob; colors.floor = Dark walnut; floorWidth = 5; options.fireplace = plaster; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = pediment; options.dormer.walls = lap; dormerColors.walls.paint = Navy; dormerColors.trim = Soft white |
| Soft gray and white | roofAngle = 45; colors.brick = Light gray; colors.shingle = Pewter gray; colors.frame = Bright white; options.windowTrim = flat; colors.windowTrim = Bright white; options.frontDoor = half; colors.entry = Slate blue; options.garageDoor = long; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Silver gray; colors.walls = Repose Gray SW 7015; colors.cabinets = Bright white; options.hardware = arch; colors.floor = Greige oak; floorWidth = 7; options.fireplace = slab; options.dormer.gable = battens; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = lap; dormerColors.walls.paint = Pale gray; dormerColors.trim = Bright white; dormerColors.gable.paint = Bright white |

**Farmhouse and country**

| Design | Settings that differ from the defaults |
| --- | --- |
| Modern farmhouse | roofAngle = 50; colors.brick = White; colors.shingle = Black; colors.frame = Black; options.windowTrim = flat; colors.windowTrim = Bright white; options.frontDoor = planks; colors.entry = Natural oak; options.garageDoor = crossbuck; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Light concrete; colors.walls = Pure White SW 7005; colors.cabinets = Bright white; options.hardware = bar; colors.floor = White oak; floorWidth = 9; options.fireplace = plaster; options.dormer.decor = vent; options.dormer.band = all; options.dormer.corners = boards; options.dormer.walls = battens; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white |
| White siding, metal roof | roofAngle = 50; maxHeight = 36; options.siding = lap; colors.brick = Bright white; options.roofing = metal; colors.shingle = Blue gray; colors.roofTrim = Bright white; colors.frame = Bright white; options.windowTrim = craftsman; colors.windowTrim = Bright white; options.frontDoor = panes; colors.entry = Black; options.garageDoor = boards; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Bluestone; colors.walls = Pure White SW 7005; colors.cabinets = Pale blue; options.hardware = cup; colors.floor = Natural oak; floorWidth = 7; options.fireplace = brick; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = battens; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white |
| White siding, stone base | roofAngle = 54; maxHeight = 36; options.siding = lapStone; colors.brick = Bright white; options.roofing = low; colors.shingle = Charcoal; colors.roofTrim = Black; colors.frame = Black; options.windowTrim = none; options.frontDoor = full; colors.entry = Black; options.garageDoor = long; colors.garage = Bright white; options.columnStyle = squareStone; colors.columns = Bright white; colors.walk = Light concrete; colors.walls = Alabaster SW 7008; colors.cabinets = White oak; options.hardware = bar; colors.floor = White oak; floorWidth = 8; options.fireplace = ledge; options.dormer.band = all; options.dormer.corners = boards; options.dormer.walls = battens; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white |
| Black farmhouse | roofAngle = 50; colors.brick = Charcoal; colors.shingle = Black; colors.frame = Black; options.windowTrim = timber; colors.windowTrim = Natural cedar; options.frontDoor = planks; colors.entry = Natural cedar; options.garageDoor = boards; colors.garage = Natural cedar; options.columnStyle = timber; colors.columns = Natural cedar; colors.walk = Dark concrete; colors.walls = Alabaster SW 7008; colors.cabinets = Black; options.hardware = bar; colors.floor = Natural oak; floorWidth = 8; options.fireplace = slab; options.dormer.band = all; options.dormer.corners = boards; options.dormer.walls = battens; dormerColors.walls.paint = Black; dormerColors.trim = Black; options.undermount = true |
| Red barn | roofAngle = 48; colors.brick = Whitewashed; colors.shingle = Charcoal; colors.frame = Bright white; options.windowTrim = flat; colors.windowTrim = Bright white; options.frontDoor = strapped; colors.entry = Barn red; options.garageDoor = doublex; colors.garage = Barn red; options.columnStyle = braces; colors.columns = Bright white; colors.walk = Concrete gray; colors.walls = Greek Villa SW 7551; colors.cabinets = Cream; options.hardware = cup; colors.floor = Natural hickory; floorWidth = 7; options.fireplace = brick; options.dormer.decor = star; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = battens; dormerColors.walls.paint = Barn red; dormerColors.trim = Bright white |
| Sage and honey oak | roofAngle = 48; colors.brick = Whitewashed; colors.shingle = Weathered wood; colors.frame = Dark bronze; options.windowTrim = craftsman; options.frontDoor = half; colors.entry = Honey oak; options.garageDoor = braced; colors.garage = Honey oak; options.columnStyle = braces; colors.columns = Honey oak; colors.walk = Buff; colors.walls = Greek Villa SW 7551; colors.cabinets = Sage; options.hardware = cup; colors.floor = Honey hickory; floorWidth = 6; options.fireplace = ledge; options.dormer.decor = vent; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = battens; dormerColors.walls.paint = Sage; dormerColors.trim = Soft white |
| Texas hill country | roofAngle = 40; maxHeight = 33; colors.brick = Buff; colors.shingle = Barkwood; colors.frame = Dark bronze; options.windowTrim = strapped; colors.windowTrim = Walnut; options.frontDoor = strapped; colors.entry = Walnut; options.garageDoor = boards; colors.garage = Walnut; options.columnStyle = cluster; colors.columns = Walnut; colors.walk = Flagstone brown; colors.walls = Kilim Beige SW 6106; colors.cabinets = Knotty alder; options.hardware = bail; colors.floor = Brown hickory; floorWidth = 7; options.fireplace = brown; options.dormer.gable = woodBattens; options.dormer.decor = star; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.shutters = planks; options.dormer.walls = cut; dormerColors.walls.stone = Limestone; dormerColors.gable.wood = Honey oak; dormerColors.trim = Walnut; dormerColors.shutters = Walnut |
| Ranch stone and bronze | roofAngle = 35; maxHeight = 32; colors.brick = Tan; colors.shingle = Dark brown; colors.frame = Dark bronze; options.windowTrim = cap; options.frontDoor = iron; colors.entry = Dark bronze; options.garageDoor = planks; colors.garage = Hickory; options.columnStyle = stone; colors.walk = Sandstone; colors.walls = Wool Skein SW 6148; colors.cabinets = Hickory; options.hardware = ring; colors.floor = Natural hickory; floorWidth = 8; options.fireplace = ledge; options.dormer.gable = seams; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.walls = cut; dormerColors.walls.stone = Hill country blend; dormerColors.gable.metal = Dark bronze; dormerColors.trim = Dark bronze |

**European**

| Design | Settings that differ from the defaults |
| --- | --- |
| French country | roofAngle = 58; maxHeight = 37; colors.brick = Cream; colors.shingle = Charcoal; colors.frame = Soft white; options.windowTrim = quoin; options.frontDoor = arched; colors.entry = Dusty blue; options.garageDoor = french; colors.garage = Dusty blue; options.columnStyle = round; colors.walk = Limestone; colors.walls = Creamy SW 7012; colors.cabinets = Cream; options.hardware = french; colors.floor = White oak; floorWidth = 6; options.fireplace = plaster; options.dormer.decor = round; options.dormer.eaves = dentils; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.shutters = louvered; options.dormer.boxes = true; dormerColors.walls.paint = Cream; dormerColors.trim = Soft white; dormerColors.shutters = Dusty blue |
| English Tudor | roofAngle = 60; maxHeight = 38; colors.brick = Autumn blend; colors.shingle = Barkwood; colors.frame = Dark brown; options.windowTrim = blocks; options.frontDoor = strapped; colors.entry = Dark walnut; options.garageDoor = herringbone; colors.garage = Dark walnut; options.columnStyle = curves; colors.columns = Dark walnut; colors.walk = Flagstone brown; colors.walls = Antique White SW 6119; colors.cabinets = Walnut; options.hardware = bail; colors.floor = Dark walnut; floorWidth = 6; options.fireplace = brown; options.dormer.eaves = brackets; options.dormer.band = none; options.dormer.walls = tudor; dormerColors.walls.paint = Soft white; dormerColors.trim = Dark walnut |
| Storybook cottage | roofAngle = 60; maxHeight = 37; colors.brick = Greige; colors.shingle = Weathered wood; colors.frame = Soft white; options.windowTrim = voussoir; options.frontDoor = arched; colors.entry = Sage; options.garageDoor = eyebrow; colors.garage = Sage; options.columnStyle = turned; colors.walk = Limestone; colors.walls = Creamy SW 7012; colors.cabinets = Pale sage; options.hardware = porcelain; colors.floor = Natural pine; floorWidth = 5; options.fireplace = ledge; options.dormer.gable = slateRound; options.dormer.decor = round; options.dormer.eaves = scallops; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.boxes = true; options.dormer.walls = cut; dormerColors.walls.stone = Limestone; dormerColors.gable.slate = Mixed blend; dormerColors.trim = Limestone |
| Parisian limestone | roofAngle = 56; maxHeight = 36; colors.brick = Cream; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = surround; colors.windowTrim = Pale limestone; options.frontDoor = tall; colors.entry = Black; options.garageDoor = tall; colors.garage = Black; options.columnStyle = scrolls; colors.walk = Ivory; colors.walls = Shoji White SW 7042; colors.cabinets = Taupe; options.hardware = crystal; colors.floor = Honey oak; floorWidth = 4; options.fireplace = plaster; options.dormer.gable = slate; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = quoins; options.dormer.window = keystone; options.dormer.walls = slabs; dormerColors.walls.stone = Limestone; dormerColors.trim = Limestone; dormerColors.gable.slate = Charcoal |
| Brown brick Tudor | roofAngle = 58; maxHeight = 37; colors.brick = Rustic brown; colors.shingle = Pewter gray; colors.roofTrim = Dark bronze; colors.frame = Dark bronze; options.windowTrim = arch; options.frontDoor = strapped; colors.entry = Dark walnut; options.garageDoor = arched; colors.garage = Natural cedar; options.columnStyle = stone; colors.walk = Light concrete; colors.walls = Antique White SW 6119; colors.cabinets = Walnut; options.hardware = bail; colors.floor = Natural walnut; floorWidth = 6; options.fireplace = brown; options.dormer.left = brick; options.dormer.middle = cut; options.dormer.decor = slots; options.dormer.band = none; options.dormer.walls = straightTudor; dormerColors.walls.paint = Soft white; dormerColors.trim = Dark bronze; dormerColors.left.brick = Same as the house; dormerColors.middle.stone = White |
| Modern Tudor | roofAngle = 58; maxHeight = 37; colors.brick = Light greige; colors.shingle = Charcoal; colors.roofTrim = Black; colors.frame = Black; options.windowTrim = soldier; options.frontDoor = tall; colors.entry = Black; options.garageDoor = long; colors.garage = Black; options.columnStyle = brick; colors.walk = Limestone; colors.walls = Pure White SW 7005; colors.cabinets = White oak; options.hardware = bar; colors.floor = White oak; floorWidth = 8; options.fireplace = slab; options.dormer.left = brick; options.dormer.middle = stucco; options.dormer.decor = slot; options.dormer.band = none; options.dormer.walls = battens; dormerColors.walls.paint = Light greige; dormerColors.trim = Black; dormerColors.left.brick = Same as the house; dormerColors.middle.paint = Bright white |
| Belgian farmhouse | roofAngle = 52; colors.brick = Whitewashed; colors.shingle = Charcoal brown; colors.frame = Taupe; options.windowTrim = slim; options.frontDoor = full; colors.entry = Driftwood; options.garageDoor = planks; colors.garage = Driftwood; options.columnStyle = timber; colors.columns = Driftwood; colors.walk = Warm gray; colors.walls = Accessible Beige SW 7036; colors.cabinets = Mushroom; options.hardware = square; colors.floor = Greige oak; floorWidth = 10; options.fireplace = plaster; options.dormer.band = none; dormerColors.walls.paint = Greige; dormerColors.trim = Mushroom |
| Tuscan villa | roofAngle = 28; maxHeight = 31; colors.brick = Buff; colors.shingle = Terracotta; colors.frame = Dark brown; options.windowTrim = joints; options.frontDoor = iron; colors.entry = Espresso; options.garageDoor = tall; colors.garage = Chestnut; options.columnStyle = twist; colors.walk = Travertine; colors.walls = Afterglow SW 6667; colors.cabinets = Cherry; options.hardware = ring; colors.floor = Chestnut; floorWidth = 5; options.fireplace = travertine; options.dormer.band = all; options.dormer.window = keystone; options.dormer.shutters = louvered; dormerColors.walls.paint = Sand; dormerColors.trim = Limestone; dormerColors.shutters = Brown |
| Spanish revival | roofAngle = 26; maxHeight = 31; colors.brick = White; colors.shingle = Terracotta; colors.frame = Dark brown; options.windowTrim = beam; colors.windowTrim = Walnut; options.frontDoor = strapped; colors.entry = Walnut; options.garageDoor = planks; colors.garage = Walnut; options.columnStyle = twist; colors.columns = Bright white; colors.walk = Terracotta; colors.walls = Alabaster SW 7008; colors.cabinets = Teal; options.hardware = ring; colors.floor = Red golden oak; floorWidth = 5; options.fireplace = plaster; options.dormer.eaves = brackets; options.dormer.band = none; options.dormer.shutters = planks; options.dormer.boxes = true; dormerColors.walls.paint = Bright white; dormerColors.trim = Walnut; dormerColors.shutters = Walnut |

**Craftsman and lodge**

| Design | Settings that differ from the defaults |
| --- | --- |
| Craftsman bungalow | roofAngle = 40; maxHeight = 32; colors.brick = Light brown; colors.shingle = Barkwood; colors.frame = Soft white; options.windowTrim = craftsman; options.frontDoor = craftsman; colors.entry = Golden oak; options.garageDoor = shaker; colors.garage = Golden oak; options.columnStyle = taperStone; colors.walk = Sandstone; colors.walls = Wool Skein SW 6148; colors.cabinets = Honey oak; options.hardware = square; colors.floor = Golden oak; floorWidth = 3.25; options.fireplace = ledge; options.dormer.gable = shakes; options.dormer.decor = truss; options.dormer.eaves = brackets; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = lap; dormerColors.walls.paint = Sage; dormerColors.gable.wood = Cedar; dormerColors.trim = Soft white |
| Prairie | roofAngle = 25; maxHeight = 30; colors.brick = Autumn blend; colors.shingle = Dark brown; colors.frame = Dark brown; options.windowTrim = stoneSill; options.frontDoor = craftsman; colors.entry = Mahogany; options.garageDoor = ribbon; colors.garage = Mahogany; options.columnStyle = squareBrick; colors.walk = Buff; colors.walls = Kilim Beige SW 6106; colors.cabinets = Golden oak; options.hardware = square; colors.floor = Golden oak; floorWidth = 3.25; options.fireplace = brick; options.dormer.band = all; options.dormer.walls = stuccoBoards; dormerColors.walls.paint = Sand; dormerColors.trim = Dark brown |
| Arts and crafts | roofAngle = 42; maxHeight = 33; colors.brick = Tan; colors.shingle = Dark brown; colors.frame = Cream; options.windowTrim = craftsman; colors.windowTrim = Cream; options.frontDoor = craftsman; colors.entry = Mahogany; options.garageDoor = shaker; colors.garage = Olive; options.columnStyle = taperBrick; colors.columns = Cream; colors.walk = Tan; colors.walls = Clary Sage SW 6178; colors.cabinets = Mahogany; options.hardware = plate; colors.floor = Red golden oak; floorWidth = 4; options.fireplace = brick; options.dormer.gable = point; options.dormer.decor = truss; options.dormer.eaves = brackets; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = square; dormerColors.walls.paint = Olive; dormerColors.gable.paint = Tan; dormerColors.trim = Cream |
| Mountain lodge | roofAngle = 46; maxHeight = 36; colors.brick = Chestnut; colors.shingle = Dark brown; colors.frame = Chestnut; options.windowTrim = timber; colors.windowTrim = Walnut; options.frontDoor = strapped; colors.entry = Cedar; options.garageDoor = chevron; colors.garage = Cedar; options.columnStyle = cluster; colors.columns = Cedar; colors.walk = Flagstone brown; colors.walls = Tony Taupe SW 7038; colors.cabinets = Knotty alder; options.hardware = rope; colors.floor = Dark hickory; floorWidth = 8; options.fireplace = brown; options.dormer.gable = woodVertical; options.dormer.decor = arch; options.dormer.eaves = brackets; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.walls = ledge; dormerColors.walls.stone = Warm gray blend; dormerColors.gable.wood = Cedar; dormerColors.trim = Walnut |
| Pacific Northwest | roofAngle = 34; maxHeight = 32; colors.brick = Blue gray; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = box; options.frontDoor = modern; colors.entry = Natural cedar; options.garageDoor = slats; colors.garage = Natural cedar; options.columnStyle = timber; colors.columns = Natural cedar; colors.walk = Slate gray; colors.walls = Evergreen Fog SW 9130; colors.cabinets = Forest green; options.hardware = edge; colors.floor = Natural oak; floorWidth = 7; options.fireplace = slab; options.dormer.band = none; options.dormer.walls = woodHorizontal; dormerColors.walls.wood = Natural cedar; dormerColors.trim = Black; options.undermount = true |
| Adirondack camp | roofAngle = 46; maxHeight = 35; colors.brick = Mushroom; colors.shingle = Hunter green; colors.frame = Hunter green; options.windowTrim = beam; colors.windowTrim = Chestnut; options.frontDoor = half; colors.entry = Barn red; options.garageDoor = bead; colors.garage = Hunter green; options.columnStyle = curves; colors.columns = Chestnut; colors.walk = Granite gray; colors.walls = Natural Linen SW 9109; colors.cabinets = Natural pine; options.hardware = leaf; colors.floor = Brown hickory; floorWidth = 5; options.fireplace = brown; options.dormer.decor = arch; options.dormer.eaves = brackets; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = shakes; dormerColors.walls.wood = Hickory; dormerColors.trim = Hunter green |
| Alpine copper | roofAngle = 52; maxHeight = 37; colors.brick = Taupe gray; colors.shingle = Charcoal brown; colors.frame = Dark bronze; options.windowTrim = strapped; colors.windowTrim = Teak; options.frontDoor = full; colors.entry = Teak; options.garageDoor = stepped; colors.garage = Teak; options.columnStyle = stone; colors.walk = Warm gray; colors.walls = Balanced Beige SW 7037; colors.cabinets = Teak; options.hardware = knurled; colors.floor = Brown hickory; floorWidth = 8; options.fireplace = ledge; options.dormer.gable = seams; options.dormer.band = all; options.dormer.walls = ledge; dormerColors.walls.stone = Warm gray blend; dormerColors.gable.metal = Copper; dormerColors.trim = Copper; options.undermount = true |

**Coastal**

| Design | Settings that differ from the defaults |
| --- | --- |
| Nantucket | roofAngle = 48; colors.brick = Light gray; colors.shingle = Silver birch; colors.frame = Bright white; options.windowTrim = crown; colors.windowTrim = Bright white; options.frontDoor = half; colors.entry = Navy; options.garageDoor = bead; colors.garage = Bright white; options.columnStyle = round; colors.columns = Bright white; colors.walk = Light concrete; colors.walls = Sea Salt SW 6204; colors.cabinets = Bright white; options.hardware = shell; colors.floor = Whitewashed; floorWidth = 6; options.fireplace = plaster; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.shutters = paneled; options.dormer.boxes = true; options.dormer.walls = shakes; dormerColors.walls.wood = Silver gray; dormerColors.trim = Bright white; dormerColors.shutters = Navy |
| Hamptons shingle | roofAngle = 50; maxHeight = 36; colors.brick = Medium gray; colors.shingle = Weathered wood; colors.frame = Bright white; options.windowTrim = layered; colors.windowTrim = Bright white; options.frontDoor = panes; colors.entry = Black; options.garageDoor = arched; colors.garage = Bright white; options.columnStyle = panels; colors.columns = Bright white; colors.walk = Bluestone; colors.walls = Aesthetic White SW 7035; colors.cabinets = Bright white; options.hardware = glass; colors.floor = Dark walnut; floorWidth = 6; options.fireplace = slab; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = pediment; options.dormer.walls = shakes; dormerColors.walls.wood = Weathered gray; dormerColors.trim = Bright white; dormerColors.shutters = Slate blue |
| Key West | roofAngle = 36; maxHeight = 32; colors.brick = White; colors.shingle = Light gray; colors.frame = Bright white; options.windowTrim = flat; colors.windowTrim = Bright white; options.frontDoor = half; colors.entry = Teal; options.garageDoor = louvers; colors.garage = Bright white; options.columnStyle = turned; colors.columns = Bright white; colors.walk = Ivory; colors.walls = Rainwashed SW 6211; colors.cabinets = Pale blue; options.hardware = bamboo; colors.floor = Natural maple; floorWidth = 5; options.fireplace = plaster; options.dormer.decor = sunburst; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.shutters = louvered; options.dormer.boxes = true; options.dormer.walls = lap; dormerColors.walls.paint = Pale yellow; dormerColors.trim = Bright white; dormerColors.shutters = Teal; options.deck = true |
| Charleston | roofAngle = 44; colors.brick = Rose; colors.shingle = Charcoal; colors.frame = Bright white; options.windowTrim = key; options.frontDoor = transom; colors.entry = Black; options.garageDoor = rounded; colors.garage = Black; options.columnStyle = roundFlutes; colors.columns = Bright white; colors.walk = Warm gray; colors.walls = Intimate White SW 6322; colors.cabinets = Dusty blue; options.hardware = porcelain; colors.floor = White oak; floorWidth = 4; options.fireplace = brick; options.dormer.eaves = dentils; options.dormer.band = all; options.dormer.window = pediment; options.dormer.shutters = louvered; options.dormer.boxes = true; dormerColors.walls.paint = Almond; dormerColors.trim = Bright white; dormerColors.shutters = Black |
| Navy and white | roofAngle = 46; colors.brick = White; colors.shingle = Charcoal; colors.frame = Bright white; options.windowTrim = peak; colors.windowTrim = Bright white; options.frontDoor = tall; colors.entry = Barn red; options.garageDoor = long; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Silver gray; colors.walls = Pure White SW 7005; colors.cabinets = Navy; options.hardware = cup; colors.floor = White oak; floorWidth = 7; options.fireplace = slab; options.dormer.decor = round; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = craftsman; options.dormer.walls = lap; dormerColors.walls.paint = Navy; dormerColors.trim = Bright white; dormerColors.shutters = Slate blue |

**Modern**

| Design | Settings that differ from the defaults |
| --- | --- |
| Modern gray and pine | roofAngle = 32; maxHeight = 31; colors.brick = Medium gray; colors.shingle = Black; colors.frame = Black; options.windowTrim = box; options.frontDoor = modern; colors.entry = Natural pine; options.garageDoor = planks; colors.garage = Natural pine; options.columnStyle = steel; colors.walk = Concrete gray; colors.walls = Pure White SW 7005; colors.cabinets = White oak; options.hardware = none; colors.floor = White oak; floorWidth = 10; options.fireplace = slab; options.dormer.gable = woodHorizontal; options.dormer.band = none; options.dormer.walls = panels; dormerColors.walls.cement = Charcoal; dormerColors.gable.wood = Natural pine; dormerColors.trim = Black; options.undermount = true; options.squareCorners = true |
| Nordic black and oak | roofAngle = 52; colors.brick = White; colors.shingle = Black; colors.frame = Black; options.windowTrim = box; options.frontDoor = full; colors.entry = White oak; options.garageDoor = slats; colors.garage = White oak; options.columnStyle = timber; colors.columns = White oak; colors.walk = Light concrete; colors.walls = Pure White SW 7005; colors.cabinets = Natural maple; options.hardware = edge; colors.floor = Natural maple; floorWidth = 9; options.fireplace = plaster; options.dormer.band = none; options.dormer.walls = woodVertical; dormerColors.walls.wood = Charred black; dormerColors.trim = Black; options.undermount = true |
| Quiet white | roofAngle = 40; maxHeight = 32; colors.brick = White; colors.shingle = Light gray; colors.frame = Silver; options.windowTrim = slim; colors.windowTrim = Pale limestone; options.frontDoor = modern; colors.entry = White oak; options.garageDoor = frosted; colors.garage = Bright white; options.columnStyle = square; colors.columns = Bright white; colors.walk = Light concrete; colors.walls = Pure White SW 7005; colors.cabinets = Bright white; options.hardware = none; colors.floor = White oak; floorWidth = 10; options.fireplace = slab; options.dormer.band = none; dormerColors.walls.paint = Bright white; dormerColors.trim = Bright white; options.undermount = true; options.squareCorners = true |
| Japandi | roofAngle = 36; maxHeight = 32; colors.brick = Greige; colors.shingle = Charcoal; colors.frame = Dark bronze; options.windowTrim = ledge; colors.windowTrim = Dark bronze; options.frontDoor = modern; colors.entry = White oak; options.garageDoor = ribs; colors.garage = White oak; options.columnStyle = slats; colors.columns = White oak; colors.walk = Warm gray; colors.walls = Shoji White SW 7042; colors.cabinets = White oak; options.hardware = recessed; colors.floor = Natural maple; floorWidth = 8; options.fireplace = plaster; options.dormer.band = none; options.dormer.walls = woodVertical; dormerColors.walls.wood = White oak; dormerColors.trim = Dark bronze; options.undermount = true |
| Industrial loft | roofAngle = 38; maxHeight = 32; colors.brick = Deep red; colors.shingle = Black; colors.frame = Black; options.windowTrim = steel; options.frontDoor = full; colors.entry = Black; options.garageDoor = glass; colors.garage = Black; options.columnStyle = steel; colors.walk = Dark concrete; colors.walls = Dovetail SW 7018; colors.cabinets = Charcoal; options.hardware = knurled; colors.floor = Walnut; floorWidth = 5; options.fireplace = brick; options.dormer.band = none; options.dormer.walls = seams; dormerColors.walls.metal = Dark bronze; dormerColors.trim = Same as the walls; options.undermount = true; options.deck = true |
| Midcentury | roofAngle = 22; maxHeight = 30; colors.brick = Light brown; colors.shingle = Charcoal brown; colors.frame = Dark bronze; options.windowTrim = ledge; options.frontDoor = modern; colors.entry = Ochre; options.garageDoor = stepped; colors.garage = Teak; options.columnStyle = frame; colors.walk = Light concrete; colors.walls = Shoji White SW 7042; colors.cabinets = Walnut; options.hardware = recessed; colors.floor = Walnut; floorWidth = 4; options.fireplace = slab; options.dormer.gable = woodVertical; options.dormer.band = none; options.dormer.walls = panels; dormerColors.walls.cement = White; dormerColors.gable.wood = Teak; dormerColors.trim = Dark bronze; options.squareCorners = true |
| Zinc and oak | roofAngle = 44; colors.brick = Blue gray; colors.shingle = Pewter gray; colors.frame = Charcoal; options.windowTrim = ledge; colors.windowTrim = Charcoal; options.frontDoor = slim; colors.entry = Natural oak; options.garageDoor = ribbon; colors.garage = Natural oak; options.columnStyle = frame; colors.columns = Charcoal; colors.walk = Granite gray; colors.walls = Worldly Gray SW 7043; colors.cabinets = Natural oak; options.hardware = bar; colors.floor = Natural oak; floorWidth = 9; options.fireplace = slab; options.dormer.gable = printedUp; options.dormer.band = none; options.dormer.walls = flatlock; dormerColors.walls.metal = Zinc gray; dormerColors.trim = Charcoal; dormerColors.gable.wood = Natural oak; options.undermount = true |
| Dark marble | roofAngle = 40; maxHeight = 33; colors.brick = Black; colors.shingle = Black; colors.frame = Black; options.windowTrim = box; options.frontDoor = modern; colors.entry = Honey oak; options.garageDoor = side; colors.garage = Honey oak; options.columnStyle = steel; colors.walk = Charcoal; colors.walls = Peppercorn SW 7674; colors.cabinets = Black; options.hardware = deco; colors.floor = Honey oak; floorWidth = 8; options.fireplace = slab; options.dormer.gable = printed; options.dormer.band = none; options.dormer.walls = porcelain; dormerColors.walls.porcelain = Black marble; dormerColors.gable.wood = Honey oak; dormerColors.trim = Black; options.undermount = true |

**Bold**

| Design | Settings that differ from the defaults |
| --- | --- |
| Painted lady | roofAngle = 56; maxHeight = 36; colors.brick = Rose; colors.shingle = Slate blue; colors.frame = Soft white; options.windowTrim = dentil; options.frontDoor = transom; colors.entry = Burgundy; options.garageDoor = sunburst; colors.garage = Dusty blue; options.columnStyle = turned; colors.walk = Warm gray; colors.walls = Upward SW 6239; colors.cabinets = Dusty blue; options.hardware = crystal; colors.floor = Cherry; floorWidth = 3.25; options.fireplace = brick; options.dormer.gable = round; options.dormer.decor = sunburst; options.dormer.eaves = scallops; options.dormer.band = all; options.dormer.corners = boards; options.dormer.window = pediment; options.dormer.walls = lap; dormerColors.walls.paint = Dusty blue; dormerColors.gable.paint = Pale yellow; dormerColors.trim = Soft white |
| Emerald deco | roofAngle = 44; colors.brick = Cream; colors.shingle = Black; colors.frame = Black; options.windowTrim = surround; colors.windowTrim = Pale limestone; options.frontDoor = slim; colors.entry = Forest green; options.garageDoor = ribs; colors.garage = Forest green; options.columnStyle = flutes; colors.walk = Ivory; colors.walls = Alabaster SW 7008; colors.cabinets = Forest green; options.hardware = deco; colors.floor = Espresso; floorWidth = 5; options.fireplace = travertine; options.dormer.band = all; options.dormer.walls = glazed; dormerColors.walls.glaze = Bottle green; dormerColors.trim = Dark bronze |
| Desert steel | roofAngle = 26; maxHeight = 30; colors.brick = Buff; colors.shingle = Desert tan; colors.frame = Black; options.windowTrim = steel; options.frontDoor = modern; colors.entry = Teak; options.garageDoor = flat; colors.garage = Teak; options.columnStyle = steel; colors.walk = Sandstone; colors.walls = Redend Point SW 9081; colors.cabinets = Terracotta; options.hardware = bar; colors.floor = Light hickory; floorWidth = 7; options.fireplace = ledge; options.dormer.band = none; options.dormer.walls = steel; dormerColors.walls.steel = Rust; dormerColors.trim = Black; options.squareCorners = true |
| Midnight and copper | roofAngle = 50; colors.brick = Blue gray; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = ledge; options.frontDoor = tall; colors.entry = Copper; options.garageDoor = tall; colors.garage = Navy; options.columnStyle = square; colors.columns = Navy; colors.walk = Slate gray; colors.walls = Naval SW 6244; colors.cabinets = Walnut; options.hardware = ring; colors.floor = White oak; floorWidth = 7; options.fireplace = travertine; options.dormer.gable = lozenge; options.dormer.band = all; options.dormer.walls = seams; dormerColors.walls.metal = Navy; dormerColors.trim = Copper; dormerColors.gable.metal = Copper |
| Gothic plum | roofAngle = 60; maxHeight = 38; colors.brick = Burgundy; colors.shingle = Black; colors.frame = Black; options.windowTrim = archKey; options.frontDoor = iron; colors.entry = Black; options.garageDoor = chevron; colors.garage = Black; options.columnStyle = cluster; colors.columns = Black; colors.walk = Charcoal; colors.walls = Iron Ore SW 7069; colors.cabinets = Burgundy; options.hardware = crystal; colors.floor = Ebony; floorWidth = 5; options.fireplace = brown; options.dormer.gable = slateRound; options.dormer.eaves = scallops; options.dormer.band = all; options.dormer.window = keystone; options.dormer.walls = slate; dormerColors.walls.slate = Plum; dormerColors.trim = Black; dormerColors.gable.slate = Plum |
| Old copper and red brick | roofAngle = 48; colors.brick = Classic red; colors.shingle = Pewter gray; colors.frame = Soft white; options.windowTrim = stoneKey; options.frontDoor = transom; colors.entry = Dark walnut; options.garageDoor = diamond; colors.garage = Soft white; options.columnStyle = flutes; colors.walk = Limestone; colors.walls = Alabaster SW 7008; colors.cabinets = Teal; options.hardware = shell; colors.floor = Walnut; floorWidth = 5; options.fireplace = travertine; options.dormer.decor = round; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.walls = seams; dormerColors.walls.metal = Aged copper; dormerColors.trim = Limestone |

**Stone, brick and metal**

| Design | Settings that differ from the defaults |
| --- | --- |
| Fieldstone and slate | roofAngle = 56; maxHeight = 36; colors.brick = Mushroom; colors.shingle = Pewter gray; colors.frame = Dark bronze; options.windowTrim = joints; options.frontDoor = strapped; colors.entry = Chestnut; options.garageDoor = herringbone; colors.garage = Chestnut; options.columnStyle = stone; colors.walk = Limestone; colors.walls = Natural Linen SW 9109; colors.cabinets = Chestnut; options.hardware = ring; colors.floor = Chestnut; floorWidth = 6; options.fireplace = ledge; options.dormer.gable = slate; options.dormer.decor = round; options.dormer.band = all; options.dormer.window = keystone; options.dormer.walls = field; dormerColors.walls.stone = Warm gray blend; dormerColors.gable.slate = Gray blend; dormerColors.trim = Limestone |
| Granite and zinc | roofAngle = 42; maxHeight = 33; colors.brick = Medium gray; colors.shingle = Charcoal; colors.frame = Charcoal; options.windowTrim = cap; colors.windowTrim = Granite gray; options.frontDoor = slim; colors.entry = Black; options.garageDoor = half; colors.garage = Charcoal; options.columnStyle = bands; colors.walk = Granite gray; colors.walls = Mindful Gray SW 7016; colors.cabinets = Slate gray; options.hardware = bar; colors.floor = Greige oak; floorWidth = 8; options.fireplace = slab; options.dormer.gable = flatlock; options.dormer.band = all; options.dormer.walls = slabs; dormerColors.walls.stone = Granite gray; dormerColors.gable.metal = Zinc gray; dormerColors.trim = Zinc gray; options.undermount = true |
| Brick all over | roofAngle = 50; colors.brick = Autumn blend; colors.shingle = Charcoal brown; colors.frame = Dark bronze; options.windowTrim = archKey; options.frontDoor = arched; colors.entry = Natural cherry; options.garageDoor = raised; colors.garage = Natural cherry; options.columnStyle = bands; colors.walk = Buff; colors.walls = Accessible Beige SW 7036; colors.cabinets = Natural cherry; options.hardware = arch; colors.floor = Gunstock; floorWidth = 5; options.fireplace = brick; options.dormer.eaves = dentils; options.dormer.band = all; options.dormer.window = keystone; options.dormer.walls = brick; dormerColors.walls.brick = Same as the house; dormerColors.trim = Same as the roof trim |
| White metal farmhouse | roofAngle = 50; colors.brick = Whitewashed; colors.shingle = Charcoal; colors.frame = Black; options.windowTrim = edge; options.frontDoor = planks; colors.entry = Natural walnut; options.garageDoor = boards; colors.garage = Natural walnut; options.columnStyle = timber; colors.columns = Natural walnut; colors.walk = Concrete gray; colors.walls = Greek Villa SW 7551; colors.cabinets = Natural walnut; options.hardware = bar; colors.floor = White oak; floorWidth = 9; options.fireplace = slab; options.dormer.decor = vent; options.dormer.band = all; options.dormer.window = craftsman; options.dormer.walls = seams; dormerColors.walls.metal = White; dormerColors.trim = Bright white |
| Long charcoal brick | roofAngle = 36; maxHeight = 32; colors.brick = Charcoal; colors.shingle = Black; colors.frame = Black; options.windowTrim = none; options.frontDoor = modern; colors.entry = Honey oak; options.garageDoor = planks; colors.garage = Honey oak; options.columnStyle = brick; colors.walk = Charcoal; colors.walls = Agreeable Gray SW 7029; colors.cabinets = Honey oak; options.hardware = edge; colors.floor = Honey oak; floorWidth = 9; options.fireplace = slab; options.dormer.gable = printed; options.dormer.band = none; options.dormer.walls = longBrick; dormerColors.walls.brick = Charcoal; dormerColors.gable.wood = Honey oak; dormerColors.trim = Black; options.undermount = true |
| Gray stone and chestnut | roofAngle = 46; colors.brick = Light gray; colors.shingle = Pewter gray; colors.frame = Charcoal; options.windowTrim = sill; colors.windowTrim = Granite gray; options.frontDoor = full; colors.entry = Chestnut; options.garageDoor = middle; colors.garage = Chestnut; options.columnStyle = twin; colors.columns = Chestnut; colors.walk = Silver gray; colors.walls = Agreeable Gray SW 7029; colors.cabinets = Chestnut; options.hardware = squareKnob; colors.floor = Natural oak; floorWidth = 7; options.fireplace = slab; options.dormer.gable = composite; options.dormer.band = all; options.dormer.walls = slabs; dormerColors.walls.stone = Light gray; dormerColors.gable.wood = Chestnut; dormerColors.trim = Charcoal |

<!-- /data -->

## 23. The web page

One HTML file that opens from disk, made with three.js, with no network needed. The model fills the page, with one panel on the side
and no notes, help text or badges.

- **Design:** the list of designs, save as, share link, delete.
- **View:** 3D, front, rear, left, right, top and walk around. The flat views show sizes of the house on the outside of the brick, heights at the
  left, and at the front the distance to the property line.
- **Look inside:** exterior, second floor, first floor, basement; room names and sizes, furniture, doors open, appliances open, 1 ft grid. Upper floors and
  ceilings are hidden on a chosen floor.
- **House stats:** living area, windows, flooring, bricks (6.86 per sq ft, or 3.75 long thin ones, plus 10%), dormer stone, lot coverage.
- **Roof, Dormers, Colors, Options:** the sliders, styles and switches in this file. Each option has a Show button that moves the camera to it.
- **Walk around:** first person first, third person as a choice, keyboard or Xbox controller. Doors open by themselves. One button uses what a white dot
  marks: cabinets, appliances, seats, beds, sinks, fire, broom. The person is bald with a short beard shadow, a Visual Studio T-shirt and jeans.
  Furniture has small hit boxes, so nobody gets stuck.

## 24. The owner's rules

- Outer walls stay where they are. The door between kitchen and mud room stays.
- All hardware is bronze, never black. Levers, not knobs.
- All doors are 8 ft tall. Closet doors open out of the closet, apart from the master closet's two.
- Standard cabinet sizes only, with filler at the walls. Drawers in every vanity. Trash cans under the sink, never out in the room.
- 20" between counter and upper cabinets, in both kitchens. Ovens stay low enough to reach.
- The speed oven is the only microwave.
- Closets only as the builder can make them: white panels, fixed shelves, rods. No closet drawers.
- Dresses in the kids' closets hang within reach. High shelves out of reach stay empty.
- No bare wall inside the steam shower: tile and glass to the ceiling, a tiled sloped ceiling, a sealed door that opens out.
- Vegetables, not flowers. Paver corners are square. A paver strip inside the fence for mowing.
- No hose or cans in sight of the street. No gas grill or gas heater under a roof.
- The front door's sill is flush with the porch, so that nobody trips.
- Benches and seats keep clear of the patio door's steps, for shoes.
- No window grids on basement windows and high short ones.
- Color menus always have the full list of paints and wood grains.
- Never write the street address or the real house number in the project.
- Taste: mushroom, tan and oatmeal fabric, rust and olive accents, brass lights, woven wood shades, natural oak.

## 25. Removed or rejected

Do not bring these back: fabric drapes; wicker baskets in the closets, mud room or pantry, and no new ones anywhere; towel bars; cushions on the cubby bench; library shelves and plant; entry table,
lamp, mirror and rug; dark trim in the hall; loft game table; upstairs water heater; coffee tables outside the loft and rec room;
dressers; bedroom rugs upstairs and bookcases in bedrooms; floor lamps; built-ins beside the fireplace; window seats and swivel chairs in the kids' rooms;
prep kitchen microwave; arcade cabinets and ping-pong table; picnic table; rocking chairs; fire pit; deck furniture; outdoor trees; curved paver corners;
other roof tops (flat, gambrel-like, one gentler slope); a lowered shower ceiling; appliance names on the model; shadows; notes in the page.

## 26. Not settled

For the owner:

- Tub wall tile stops at 7 ft; it could go to the ceiling like the shower.
- Glass doors for the other walk-in showers.
- A standard 60" tub in the basement bath.
- The patio door has a 3 1/2" drop to the back porch.
- Towel rings by the sinks, like the powder room's, in the upstairs and basement baths.
- Whether lights and mirrors should turn from brass to bronze.
- A wall handrail on the upper stairs.
- The laundry's place on the outside wall.

For the architect, engineer, builder or city:

- Zone, height limit, setbacks and side yards. Lot coverage is slightly over the limits as drawn (section 13).
- Beams for a basement without posts, and for the wall taken out beside Bedroom 5.
- The garage roof's slope (about 1.7:12) is below the usual minimum for shingles, and its 5 ft reach needs support.
- A concrete deck over the garage needs its own structure, waterproofing and drainage.
- Window wells and ways out of the basement. Which door of the front pair is the required exit.
- `insetSteps` leaves just under 37" of porch in front of the door. `noLanding` does not meet the usual rule for stairs at a door that opens out.
- Steam shower: waterproofing, vapor barrier, generator size, 240 V, water and drain.
- Dryer vent and pipes in the outside laundry wall; the right hose bib's pipe runs through the garage.
- Window sizes that Andersen's 100 Series may not offer (some crank windows are over 3 ft wide or 6 ft tall).
- Places of the electric and gas meters.
- The plan draws the fireplace 4" nearer the rear than the model, which centers it between its windows.
