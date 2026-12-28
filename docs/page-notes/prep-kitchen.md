Owner requirements and source notes. The site page and the older 3D viewer mentioned below were removed December 28, 2026.

# Prep Kitchen

## Current integrated room study — December 5, 2026

The perpendicular cleaning wall behind the broom is now clad with a warm-white
3/4-inch return liner up to the existing upper side panel at 72 inches. Both
panels share the same 16-inch depth and front/back edges at z74/90. The
broom and hook sit on its finished face, not inside it; vacuum placement is unchanged.

The page is part of CustomHome again: the published Mudroom's exact shared
header/brand, grouped desktop/mobile links, theme, breadcrumb and footer.
Prep kitchen is current; compact model heading and 2D/3D, Grid/Lights/Reset remain.
No Camera menu, duplicate toolbar or whole-house model load.

32 individually tagged WHITE opaque half-inch wood backs replace the two broad
boards: four pantry bays × seven segments plus four cleaning segments.
Each box has a solid back meeting sides/shelves; joints behind horizontal boards
stitch AFF0–108 with no holes, including upper cleaning cells and floor bays.
Backs stay visible from both sides with room walls hidden. MeshStandard shading
remains natural: shade is not beige room wall. Shelving and backs use warm white
#F3EFE6; trim remains #FFFFFF. Softer ambient/daylight avoids washed-out backs.
Default Room faces pantry.
Automatic OrbitControls changes section only outside-camera near boundary walls
and attached window, entrance and base assemblies; far/inside walls restore.
Backings, shelves and fixtures never disappear as shell cutaways.
Orbit testing exposed a boundary-roundoff bug: target z7.500000000000001
failed the strict z≤7.5 test, retaining the near room wall. Matching .001-ft
boundary tolerance fixes that wall-only cutaway; cabinet backs are never tagged.
Lights starts unchecked and shows/hides the three ceiling fixtures only.
Orbit, Reset and 2D/3D preserve its selection; ambient/daylight remains on.
Spotlight and emissive intensities stay zero; the checkbox does not change illumination.
Cleaning x.75–47.25 and pantry x48.75–188.25, z89.5–90, AFF0–108 continuously
cover all shelf bays with per-bay panels. Supports close edges; no doubled skin.
Boards15.5 + backing.5 retain16 nominal depth. Room baseboards do not overlay
the cabinet backs; 8-inch white base remains on exposed walls. Plates meet finished backing89.5, and the
Accessible Beige seven-inch wall z90–97 remains separate. Top sections upper
shelves, not backing; Room/Pantry restore shelves and base.
Open cleaning reserve and left-wall broom/hook remain clear; all current stored
appliances, foods, OXO, yawed provisional BOLMEN and sideways dock stay.
ONLY wet vac moves to x35.75–46.25/z77.75–88.55/AFF0–43.5:
1 inch before end panel47.25 and .2 before base88.75. Broom and outlet18–20.75
stay fixed; cord/charging reach and tray remain unverified.
Anchorage/electrical/occupied use remain unapproved; no commit/push/deployment.

Current verification: each checkout passed61 tests in six relevant suites and
runner syntax checks. Each HTTP model passed3456 per-cell/edge front/back rays
across Room/Pantry/Top and six cutaway poses. Room, front cutaway and rear
screenshots were inspected; root closeup/side/Lights screenshots also inspected.
Lights/Reset/2D/3D retained state; fresh production reloads had one canvas,
Lights OFF, no debug globals or runtime errors. Source-coupled coverage and
wet-vac-only pose regressions passed; operating/structural approval is not implied.
Earlier 60-test/two-panel checks are superseded, not proof of this change.

Historical backing-only validation: each worktree passed41 tests (prep plan8,
geometry26, page-notes7), runner syntax checks and `git diff --check`.
HTTP root4173/publish4174: real Three.js world bounds confirmed both108-high,
.5-thick opaque WHITE boards, coverage behind31 shelf/cap constituents,
ancestor visibility through Room/Top/Pantry/restoration and both charging faces89.5.
Inspected Room/Pantry/Top and2D; labels retain16 depth/108 height/base8.
Desktop/mobile pointer links, keyboard brand/mobile expansion, theme, Grid,
Reset and2D/3D worked; one canvas/header/footer, no runtime/console errors.
Temporary browser routes/globals and cached instrumentation were removed.
No full-house suite or construction/operating certification is claimed.

Standalone2D/3D remains189×90×108 inches, east up. Shared canonical tuples
drive both views; unrelated whole-house edits and saved JSON remain untouched.

| Item | Current geometry, inches |
|---|---|
| Broom | Opposite north/left wall x0: full head17 along z71–88,x0–3,AFF10–12; handle x0–.75,AFF12–48, mirrored hook47.3 inches ahead of panel74; no shrinking |
| Vacuum | ONLY full4329F10.5×10.8×43.5 moves to x35.75–46.25,z77.75–88.55;1 inch before end panel47.25, .2 before base88.75; tray/charger pending |
| Power/base | Vacuum plate x18–20.75 unchanged; cord reach unverified. White8×.75 base continuous. Backsplash plates40/125/160 unchanged; tile.5, plate.75, socket.79 |
| Step stool | IKEA BOLMEN light turquoise805.949.45. PROVISIONAL packaging envelope13.75W×17.25D×9.75H; assembled dimensions unverified. Complete group yaw90, footprint17.25×13.75 at x98.25–115.5,z74.75–88.5; original centerx106.875 retained.22.25 below32, .75 behind shelf-front74, .25 before base88.75,49.625 to pulls25.125. Fits nominal35.25 bay/14.75 storage depth only, not verified physical fit. Rounded tread/tapered open base/grey feet retained |
| Entrance | White .75 jamb/head liners span full5 wall depth x−5–0. Finished opening30×96 at z33–63/AFF0–96 preserved by shell backcut32.25–63.75/head96.75. Ceiling108 and both face casings unchanged. No threshold, sill or floorboard. Flat head; casing/liner normal-plane contact only. Framing/fabrication review pending |
| Cereal | Three full generic9×3×12 boxes, complete90° yaw including prints;3×9 footprints at50/60/70,z78–87,bottom46.75,top58.75;1.25 below60. Narrow sides front aisle decreasing z |
| Spaghetti | OXO POP **Small Square Tall2.3qt**,4.1×4.1×13 at87/78/46.75;top59.75, .25 CLOSED-lid gap. This is the current official spaghetti model, not the assumed Tall Slim6.4×3.9×13.2 |
| Tile | Missing north short return x0–.5,z.5–25.5,AFF37–54, matching2×4 running bond/1⁄16 grout. Butts east tile without positive overlap;4 before casing29.5,7.5 before passage33 |
| Appliances | Full fryer.5–13.1/rice13.6–22.725/toaster23.225–34.225; blender165.6–173.6/mixer174.1–188.5. All interbody gaps.5. Four rear faces.5 tile; mixer rear.75 retains trim datum, now beyond window. Fryer side.5 north tile and mixer end188.5 south tile contact;8.7 minimum front margin |
| Lights | Three fixtures retained at108, visible white diffusers; actual SpotLight intensity0 and emissive/glow0 by default and after views/modes/Reset. Ambient/daylight stays; no new toggle |

**BOLMEN is a step stool**, rated220lb by IKEA for children/adults, not room approval.
Retrieve into aisle before use; never stand beneath the32-inch shelf.
Use per IKEA guide on level dry floor, away from windows, blind cords and heat.
High-shelf reach, retrieval and occupied operating space remain unapproved.
No walk-on shelves or guaranteed108-inch reach. Reconfirm actual product dimensions.
Remove OXO before opening its lid. Pull appliances forward/relocate for use:
rear/side contact is NOT ventilation, heat, steam or operating approval.
Manufacturer operating clearances remain pending.

Retain passage30×96, both-face entrance trim, shelf levels32/46/60/74/88/100,
beige ceiling, three real lights OFF and absent Camera UI. To avoid burying
the broom, the projecting lower left end panel below72 is omitted; the room
wall provides backing. Upper panel/shelves remain; wall anchorage/support
design still needs professional review. The DREAME dock stays
at169–187/74.6–88, sideways; upright153.375–154.125 still blocks side entry.
Do not operate it from this unverified storage pose. Passage30 limits circulation.
Electrical/GFCI, hook/shelf anchorage, loads, wet joints, fabrication and occupied
use require professional review. No commit, push or deployment.

### Official dimension evidence — retrieved2026-12-05

- [IKEA US BOLMEN light turquoise805.949.45](https://www.ikea.com/us/en/p/bolmen-step-stool-light-turquoise-80594945/):
  polypropylene minimum50% recycled; manufacturer-rated220lb for children/adults,
  anti-slip top/feet. Raw HTML `measurementsProps.measurements` is empty.
  Packaging ONLY: width13¾, length17¼, height9¾ inches; used as a clearly
  provisional proxy envelope, NOT verified assembled measurements or exact fit.
  No superseded smaller BOLMEN dimensions reused.
  Linked [safety guide AA-2375188-2-100 p4](https://www.ikea.com/us/en/manuals/bolmen-step-stool-light-turquoise__AA-2375188-2-100.pdf)
  warns about windows/cords/heat and damage; its child3–7 recommendation
  needs reconciliation with the product page's children/adults claim.
  [Care guide AA-2134801-1-2 p1](https://www.ikea.com/us/en/manuals/bolmen-step-stool-light-turquoise__AA-2134801-1-2.pdf)
  says mild soapy cleaning and wipe dry. Neither provides assembled dimensions.
  All retrieved2026-12-05. Shape is a locally generated stylized proxy, not a
  downloaded product model; light-turquoise screen color needs actual sample.
- [OXO POP Small Square Tall2.3qt](https://www.oxo.com/oxo-pop-container-small-square-tall-2-3-qt.html):
  official indexed product text publishes4.1×4.1×13 inches and two boxes of
  spaghetti. Direct page retrieval returned403; regional SKU/reconfirmation
  pending. [Official POP guide](https://www.oxo.com/blog/cleaning-and-organizing/guide-oxo-pop-containers)
  uses a different2.2qt description for tall/slim, so those names/dimensions
  are not interchangeable. No private plans, images or code uploaded.

### Verification — BOLMEN replacement, December 5, 2026

Relevant suites: prep-kitchen-plan, prep-kitchen-geometry, prep-appliances,
prep-cleaning-station, page-notes, kitchen-lighting, home-lighting,
viewer-features, viewer-performance and preview-server. Both roots pass101 tests,21 JavaScript
syntax checks. Browser constituent `Box3` after `updateMatrixWorld(true)`:
80,322 assertions/79,542 pairs, zero positive overlaps at.00002 inches.
Same80,322 assertions/79,542 pairs pass per root. This is static geometry,
not safe-operation approval.

Actual HTTP root4173 Room/Top/Pantry/2D and lowered inspection camera show the
turquoise rounded step, open base/grey feet, white shelving and retained floor.
Existing Pantry framing clips the floor; the temporary lowered view confirms the
complete stool without adding a Camera control. Publish-site4187 repeats the
constituent and close-up checks. Fixture discs remain visible without emission.
Standalone has **no Day/Night or floor controls**; only
2D/3D, Grid and Reset can be exercised without adding UI. Whole-repository
suite not requested/run; local only, saved layout JSON untouched. 2D/3D,
Grid and Reset keep all three lights/emissive0 and restore cutaway geometry.
Temporary script/MIME browser routes removed; fresh production reloads:
one render canvas per viewer, no debug global or runtime errors.

## Historical study — superseded placements and verification

All prior placement/verification paragraphs below are retained as history;
backing broom, x24 vacuum, right-hand fryer and rear gaps are superseded above.

Earlier six owner corrections on the retained standalone study, coordinated 2D/3D,
December 5, 2026. Design study,
not construction drawings. Whole-house geometry and saved layouts untouched.
Room189 ×90 ×108 inches; east up, south at x189, kitchen entry at x0.
East/south/west exterior walls7 inches, north kitchen wall5; passage30 ×96.
Finished room unchanged; west wall thickens outward at z90–97. Hardwood retained.

Entrance: BOTH faces have WHITE flat Craftsman3.5-inch sides,5.5-inch
head AFF96–101.5 and .75-high cap to102.25,5.75 below ceiling108.
Interior casing x0–.75; front casing x−5.75–−5, outside wall−5–0.
Sides z29.5–33/63–66.5; cap projects1 inch, overhangs sides.5.
Passage remains30 ×96 unobstructed; no door/jamb intrusion, sill, apron,
raised floor or exterior room extension. Base8 ×.75 stays at floor0;
its entry runs now stop at casing edges29.5/66.5. Both2D footprints coordinated.
Trim/framing/fabrication require professional review; no approved door product.

## Historical arrangement — inches

| Item | Model position / dimensions |
|---|---|
| East run x/width | Drawers0/30,30/24; exposed DW54/24 directly abutting sink78/33; drawers111/24,135/24,159/30 |
| End drawer bank | 30 W ×24 D ×35.5 H at159–189; matching three-drawer profiles and gold pulls. Entire full-height cabinet and all oven/microwave geometry removed; clear above counter37 to ceiling108 |
| Counter / sink | Continuous counter x0–189,25.5 D, top37; basin28 ×16 ×8 centered94.5 in33 base; selected sink minimum unverified |
| East windows | Three nominal36 ×48 study openings at37.5/76.5/115.5,3-inch mullions; picture / CENTER crank / picture; sill49/head97; reduced height60→48 preserves head97 |
| Backsplash | Warm-white #F6F2E9 2×4-inch running-bond tile,1/16-inch grout,.5 projection; east x0–189,z0–.5,AFF37–54, cap=room108/2,17 above counter37. Continuous11-inch band37–48 plus6-inch side piers48–54 at x0–34/155–189 preserve white trim/glass/frames. South x188.5–189,z.5–25.5,AFF37–54,25 long, butts east tile and ends at counter front25.5. No above-head/pantry-side window/other-wall tile or finish behind bases/shelves; upper walls Accessible Beige. Three faceplates x8/40/164,z.5–.75, center43 AFF; electrical/substrate/joints pending. Finish concept, no brand selection |
| Charging faceplates | Vacuum x37,z89.25–89.5,bottom15.75/center18 AFF; robot x163,z89.25–89.5,bottom11.75/center14. Each2.75 W ×4.5 H ×.25 D, back flush to finished backing89.5; socket faces project.04 toward negative z. Five plates total |
| Ceiling lights | General-light-1 center48/48, general-light-2 center141/48, bothØ4; sink-task-light center94.5/18,Ø3. All bottom107.875/top108,.125 high. General targets floor at same coordinates; sink target94.5/12,AFF37 |
| South single crank | Catalog3060: actual frame35.5 ×71.5; minimum flanged-frame RO36 ×72 at z30–66, sill25/head97; centered frame bottom25.25/top96.75 |
| White trim | #FFFFFF, separate from ivory cabinets;3.5 outer casing/.75 projection, shared3 mullions; continuous east lower casing also .75 projection, underside48 unchanged. Level sill returns meet frame rail tops east50.75/south27 AFF; no lowered jamb ledge or extra stool lip. Tile terminates against trim .25 behind its face; south return closes nominal frame inset. Both head casings top100.5,7.5 below ceiling. Wet-area joint construction pending |
| Walls and ceiling | Same SW Accessible Beige7036, RGB209/199/184, #D1C7B8 screen approximation; physical sample required. Ceiling underside108 AFF, downward one-sided finish inspection surface with three fixture holes; open from above, no structural thickness modeled. White trim/shelving and lights unchanged |
| Open cleaning reserve | x0–48,z70–90,20 deep;46.5 clear, no doors or intermediate partitions |
| Cleaning panels / boards | Warm white #F3EFE6; vertical fronts z74,16 deep to90; boards72/90/100 and cap107.25–108 at z74–89.5,15.5 deep;20-deep lower zone remains open |
| Hung broom | FLAT on existing BACK panel89.5: head17 across x1–18 ×3 deep at z86.5–89.5,bottom10; centered shaft x9.125–9.875,z88.75–89.5,12–48 AFF; total38 tall, hook47 |
| Upright vacuum | ONE Bissell4329F, x24–34.5,z78.5–89.3, floor0/top43.5; owner image10.5 W ×10.8 D ×43.5 H,10lb UNIT ONLY, not tray |
| Pantry | Boards/uprights/backings/caps warm white #F3EFE6; x48–189,z74–90,141 W ×16 D ×108 H; boards15.5 deep, backing89.5–90; shelf undersides32/46/60/74/88/100, cap107.25–108 |
| Floor dock | Owner-reported13.4 W ×18 D ×23.2 H unchanged; rotated90° together with front, facing negative x. Footprint x169–187,z74.6–88, floor0; shelf32 leaves8.8 overhead; forward.75 for base |
| Wall base | Flat WHITE8 H ×.75 thick from hardwood top0; no quarter-round. Three exposed-wall runs stop at casing/cabinetry. No room base is layered over cabinet backs. |

The owner's correction removes the entire prep wall cabinet and microwave,
opening the south end above a standard30-inch drawer base and extending
the counter/tile to189. Five drawer boxes30/24/24/24/30 total132, all below33
maximum; the exact189-inch run has no scribe allowance. Cabinet0–159,
sink, DW, windows and walls stay fixed. Current equipment poses are below.
Main-kitchen microwave is future only: no location supplied, no model change.
Cabinet motion, occupied access and services still require review.
The full broom lies against the backing,
not floating from an end-panel hook. The16-deep end panel cannot contain its
17-inch head; no extra panel or shrinking. Head and shaft rear faces touch89.5;
hook mount meets backing, arm reaches z88.5 and tip contacts shaft at88.75.
Hardware/load and retrieval remain unverified. Separate dry-vac proxy and its
reserved zone are removed; the former space stays open. DREAME is retained.

## Candidate equipment — storage/display only

These are representative manufacturer models, **not owner purchases or product
approvals**. Inches W × D × H, including the published overall envelope.
Canonical tuples in `prep-kitchen-layout.js` drive both2D and3D.

| Candidate | W × D × H | Placement x / z / bottom AFF |
|---|---|---|
| [Crock-Pot CPSCRM20-BP, 2qt](https://www.crock-pot.com/slow-cookers/3-quart-under/crock-pot-2-quart-classic-slow-cooker-small-slow-cooker-black/SAP_2121313.html) | 9.9 ×8.3 ×7.9 | 51 /80.5 /32.75 |
| [Keurig K-Mini](https://www.keurig.com/Home-Coffee-Makers/K-Mini%C2%AE-Single-Serve-Coffee-Maker/p/K-Mini-Coffee-Maker) | 4.5 ×11.3 ×12.1 | 68 /78.1 /32.75 |
| [Vitamix E310](https://www.vitamix.com/vr/en_us/products/e310) | 8 ×11 ×18 | 134.6 /.625 /37 |
| [Ninja AF181 Pro XL](https://www.sharkninja.com/ninja-air-fryer-pro-xl-6-in-1/AF181.html) | 12.6 ×16.3 ×14.17 | 175.775 /.625 /37 |
| [Cuisinart CPT-122](https://www.cuisinart.com/discontinued-2-slice-compact-toaster/CPT-122.html) | 11 ×6.5 ×7.2 | 24.725 /.625 /37 |
| [Zojirushi NHS-06](https://store.zojirushi.com/products/nhs) | 9.125 ×7.5 ×7.5 | 14.6 /.625 /37 |
| [Hamilton Beach63392](https://hamiltonbeach.com/7-speed-stand-mixer-4-quart-silver-63392) | 14.4 ×10.9 ×14.5 | 143.6 /.875 /37 |

Sources accessed2026-12-04. Crock-Pot publishes L9.9 ×W8.3: long axis
placed across shelf. Cuisinart publishes L6.5 ×W11, a discontinued reference
candidate, not a current availability promise. Vitamix lists11 ×8 ×18;
depth11/width8 follows the [official E310 owner specifications](https://www.vitamixaustralia.com.au/pages/owners-manuals-vitamix-e310-explorian-blender).
Crock-Pot/Hamilton pages returned403 and Zojirushi429 on direct retrieval;
their dimension evidence was the indexed official manufacturer product text.
Other candidate specs were available from official product text; regional
configuration, accessories and final manufacturer reconfirmation remain pending.
No owner image or repository content was sent externally.

Actual shelves are15.5 deep, z74–89.5, meeting a.5 rear board at89.5–90.
Crock-Pot has7.2 total depth allowance (6.5 front/.7 rear) and5.35 overhead; K-Mini has4.2
total depth allowance (4.1 front/.1 rear),1.15 above its closed top.
The next shelf underside is46. Its16.8 open-handle height would exceed
the13.25 clear shelf opening by3.55: **remove it for brewing, water fill
and servicing**. No shelf cords or operating outlets are modeled.
[K-Mini use/care guide](https://dam.keurig.com/content/dam/public-assets/support/kcom/pdf/KMini_UCG.pdf)
requires lifting the reservoir lid and pod handle; storage fit is not use fit.
Other selected-product technical/installation requirements are not resolved.

North/left: rice14.6–23.725, toaster24.725–35.725, gap1.
South/right: blender134.6–142.6, mixer143.6–158, gap1; air fryer175.775–188.375,
17.775 beyond mixer and .125 from south tile face188.5. Other x positions unchanged.
Toaster ends44.775 before basin80.5; blender starts26.1 beyond basin108.5.
Four counter machines move another.125 rearward from z.75 to z.625;
mixer alone sits at z.875 to clear the window trim. All bottoms37, sizes unchanged.
Fryer z.625–16.925,top51.17; counter-front margin25.5−16.925=8.575.
Tile front.5 leaves.125 rear envelope gap for the four machines, .375 for mixer.
Mixer-column clears east-window-3-jamb-sill face.75 by a positive.125 inch;
the former z.625 pose intersected those actual constituents. The blender envelope crosses the
.75 trim-face plane; actual shaped constituents, not envelope boxes, must
clear the trim. Static constituent checks are separate from operating approval.
Matching south return x188.5–189,z.5–25.5,AFF37–54 wraps only the counter.
Same warm-white2×4 tile and1/16 grout; butt east tile at z.5, end at counter
front25.5. No upper-wall/pantry-side window tile; trim/glass remain uncovered.
South casing starts at z26.5, beyond every appliance; the nearest casing
face x188.25 is not beside the equipment in depth. Crank inside face x187
is near z48, not overlapping this row. Gaps are static, not operational.
Base handles end z25.125, leaving1.375 to south casing at26.5; counter clears1.
Air fryer is now south/right of the sink. Storage/display only: pull forward or relocate
before operation; operating clearances remain unverified.
No model was shrunk. All five are **display/storage poses, NOT operating
clearances**: relocate before use; heat, steam, lid/tilt motion, vents,
drawer removal, water fill, cables and circuit protection require review.

Six generic single-row cans sit at shelf top32.75: beans Ø3 ×4.4H,
tomatoes Ø4 ×4.7H, soup Ø2.7 ×4H, tuna Ø3.4 ×1.8H,
fruit Ø3.4 ×4.5H and corn Ø3 ×4.4H. Illustrative sizes, not product SKUs;
unique visible units only. Fruit/corn are beyond the second upright, not
embedded in its x118.125–118.875 constituent.

Three distinct gold deck fixtures: main centered94.5, drinking hot/cold at85,
soap at104. Mount bases are respectively2 ×2 at z2–4 and1.5 ×1.5
at z1.75–3.25. All sit on the rear bridge, not in the basin or backsplash.
Main stem starts z2.65, clearing modeled crank tip z2 by.65; this is static
proxy separation, not a measured hand or crank operating envelope. Drinking
tap has separate hot/cold lever proxies. Under-counter tank/filter, pressure,
scald protection, soap bottle, hoses, holes and sink/service compatibility
are pending plumber/manufacturer selection; no hidden tank fit is asserted.

The image1 wall-end strip came from side-wall tails extending5 inches past
z90 when the adjoining near wall was cut away. Both corner returns now
belong to the continuous west wall; no extra wall/casing is added and the
189 ×90 clear shell remains. Image5's projecting lower shelf sides were
20 deep: they now align with the16-deep pantry throughout their height.
Shelves retain end panels, not an asserted unsupported floating span.

## Access and approval limits

Closed-face aisles: pantry90 −25.5 −16 =48.5; equipment reserve90 −25.5 −20
=44.5; dock front74.6 −base pull25.125 =49.475.
Passage30 remains the bottleneck; trim stops at33/63.
The reserve is not a physical cabinet front: actual upright front78.5
leaves53 to counter; end-panel front74 leaves48.5 in the cleaning bay.
Dock clears the end panel1.25 inches, last internal upright14.875,
and pantry backing1.5; wall base gap.75. Dock front is .6 behind pantry front74.
No separate robot disk existed in this standalone model; none is added.
A full350mm/13.78-inch centered body envelope reaches z74.410–88.190,
leaving49.285 to base pulls and.560 to wall base, not a docking approval.
The retained upright x153.375–154.125,z74–89.5 blocks direct side approach.
STORAGE POSE ONLY: side entry, turning, docking and lid access pending
approved floor-bay opening/support design. Shelving structure is unchanged.
South casing clears base handles1.375 inches, counter1 and pantry4.5; no added window.
East sill underside48 clears top37 by11. Faceplates clear counter3.75 and
sill underside2.75; they are outside fixture/hardware meshes, on solid wall.
Backsplash plate backs meet tile face.5, fronts.75, sockets extend to.79.
Charging plates meet shelf backing89.5 and face into the room, not into the
backing. Box recesses, backing support, cable routes, charger compatibility,
electrical spacing, circuits, GFCI and installation require electrician review;
these proxies are not an electrical plan or approved charging services.
Faucet base z2–4 clears
crank proxy; hand access and waterproof sill junction remain unresolved.

Drawer banks30/24/24/24/30 stay below33 maximum;189 nominal cabinet sum has
no scribe allowance. Verify fabrication,
door/drawer sweeps, occupied use, services, vacuum retrieval
and hook hardware. Shelf support/span/load/anchorage require professional
design. Highest useful shelf top100.75 has6.5 below cap; use suitable access
equipment, **never walk on shelves**. No construction/product approval.

## Focused manufacturer evidence — retrieved December 4, 2026

- [Andersen100 single-casement sizing, 2024–25 guide, pp1–2](https://www.andersenwindows.com/-/media/Project/AndersenCorporation/AndersenWindows/AndersenWindows/files/technical-docs/sizing/sizing-windows--100series-casement.pdf):
  standard size3060 is frame35.5 ×71.5, minimum RO36 ×72 for1⅜-inch/1-inch
  flange-setback frames. Frame dimensions are outside frame-to-frame.
  Minimum openings may need enlargement for flashing, wraps or attachments.
  Final frame option, handing, screens, finish and order configuration pending;
  sizing verification is not a fully specified orderable SKU.
- [100 Series casement](https://www.andersenwindows.com/windows-and-doors/windows/casement-windows/100-series-casement-window):
  Fibrex, not wood. East36 ×48 remain nominal study openings, not verified
  units or a factory-approved joined group.
- [100 Series picture](https://www.andersenwindows.com/windows-and-doors/windows/picture-windows/100-series-picture-window):
  stationary Fibrex intent for east flanking units.
- [Sherwin-Williams official SW7036 color data](https://api.sherwin-williams.com/shared-color-service/color/byColorNumber/SW7036)
  supplies RGB209/199/184, hexD1C7B8.
  [Color page](https://www.sherwin-williams.com/en-us/color/color-family/neutral-paint-colors/SW7036-accessible-beige)
  warns that screen representation differs from physical paint.

## Historical lighting and viewer

The three visible ceiling discs have three real, non-shadow-casting SpotLight
sources; the beige ceiling finish is one-sided, cut away from above. Warm-white3000K is intent, with
dimmable CRI90+ desired, not a selected or verified manufacturer fixture.
General intensities55 and task35 are display settings, not photometric results.
Neither adequate two-light coverage nor task illuminance is established.

Only 2D/3D, Grid and Reset remain in the toolbar; Camera is removed.
Room is the internal default and restores existing wall-west-north,
wall-west-south, passage-head and west bases. The missing-wall image was an
inspection cutaway, not absent geometry: solid segments x−5–0,z−7–33/63–90,
header AFF96–108 preserve the30 ×96 passage. Only internal Top inspection
hides that wall/base geometry; no public camera menu or Day/Night toggle.
Room envelope, windows, casework, shelves and props remain unchanged.

## Historical verification — December 5 six requests

Both checkouts pass76 tests in seven suites: appliances10, cleaning6,
geometry22, plan6, page-notes7, viewer-features18, viewer-performance7;
21 JavaScript syntax checks and diff whitespace pass. Full-house suite not run.
Root HTTP4173 and mirror HTTP4174 production viewers inspected: default
perspective retains the real passage wall, ceiling fixtures and interior;
460-pixel viewport fits the room. Root sink/pantry and both charging positions
inspected. Real Three.js constituent Box3 after matrix updates confirms wall
segments/header, five flush faceplates, three ceiling discs and three real
SpotLight sources; no appliance/trim or charging/equipment positive overlap.
Lighting on/off comparison confirms illumination, not photometric adequacy.
2D/3D, Grid, keyboard Reset, pointer orbit and internal Top→Room restoration
checked. Temporary route instrumentation removed; production reload has one
canvas, no Camera menu, no debug globals and no console errors.
Local only; no commit/push. Electrical, fixture mounting, product/ventilation
and occupied operation remain unapproved.

## Historical verification — complete wall-cabinet removal

Real Three.js constituent Box3 after matrix updates: end base x159–189,
carcass top35.5, pulls to25.125; counter x0–189, top37, depth25.5.
No oven/microwave/tower nodes remain; the former upper volume is clear.
Tile slabs span x0–189/AFF37–48, x0–34 and155–189/AFF48–54,
all z0–.5. South slab z.5–25.5/AFF37–54. No upper tile; white trim untouched.
End-wall white base spans z25.5–74, floor0/top8. South casing clears
counter1 and base pulls1.375 inches. All five counter equipment poses retained;
mixer143.6–158 leaves31 to counter end, not a new operating approval.

Earlier December5 lower-half correction: both trees passed49 tests in five prep/notes
suites (plan6, geometry20, appliances10, cleaning6, page-notes7), plus5
kitchen-window-trim tests; syntax checks21 scripts and diff whitespace pass.
Full-house suite not run. Root HTTP4173 Room/Sink/Window screenshots inspected:
tile ends at54 AFF and counter front25.5; beige upper walls and white trim
remain. Browser-loaded real Three.js constituent Box3 measurements after
matrix updates confirm three east slabs and one south slab, within floating
precision. Room/Sink/Window/Top visibility restoration checked on that build.
Reset restores Room with one canvas and no console errors. No source/route
instrumentation added. Fixed daytime viewer has no floor or Day/Night control.
Publish-tree preview4187 refused connection: no visual claim for that server.
Local only; no commit/push. Existing unrelated edits and different whole-house
reference content preserved. Product, construction and operation unapproved.

### Historical pre-tower verification

Focused runner: `prep-kitchen-plan`6, `prep-kitchen-geometry`12,
`prep-appliances`10, `prep-cleaning-station`6, `page-notes`7:41 tests.
The last two prep suites preserve whole-house behavior, not an instruction
to synchronize this independent shell with that separate layout.
Runner syntax-checks21 JavaScript files. Full repository suite not run;
nothing is being published.

Actual HTTP-served Room/Top/Pantry/Sink/Window and dimensioned2D screenshots
were inspected after the latest5 cache-busted reload. Room camera is above
the inside of the west wall line: the wall remains, without its outside
face blocking the whole room. Pantry shows the broom against its backing;
Top sections wall/backing and upper boards, restoring on every other view.
All equipment stays visible. Shelf finish is white in both renderers.

Real Three.js constituent `Box3` measurements after `updateMatrixWorld(true)`
confirmed the then-current five row envelopes x124.875–188,z1,top heights unchanged;
sill edge48–49, outlet plates40.75–45.25, west wall90–97, broom head
x1–18,z86.5–89.5,10–12 AFF and centered shaft12–48 AFF.
1932 row-versus-wall/window/counter/outlet constituent pairs and1568
broom/outlet-versus-storage/wall/window/fixture pairs had no positive-volume
overlap (designed contact allowed, tolerance.000012 inch).
All storage constituent materials measured hexffffff; cabinets remain ivory.
These are static storage-pose checks, not operating-motion approval.
Tested all five camera states and wall/backing/board restoration,
2D/3D control hiding, grid retention and Reset (Room/grid off/wall visible).
Integrated browser CDP timed out; local HTTP validation used the external
browser fallback. Temporary route instrumentation removed; production reload
confirmed one canvas, no debug global, runtime errors or failed requests.
Fixed daytime lighting only: no Day/Night or floor switch exists in this
standalone viewer. Local only; no commit/push.
