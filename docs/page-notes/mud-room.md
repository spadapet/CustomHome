[Page](../../mud-room.html) · Full owner requirements and source notes; current summary is on the page.

## Current coordinated v31 study — December 3

[Updated vectors](../../assets/images/plans/mud-room-study-v31.svg) coordinate 3D and 2D with
painted **vertical V-groove / tongue-and-groove-style backing** above the bench.
Seventeen shared joint positions drive actual closed, faceted 3D backing solids
and the elevation. V channels are .125 wide × .125 deep into the existing .75
back at X71.25, including surviving entry-scribed pieces. No applied slats,
extra projection or loss of 16.25 clear depth. Builder joinery/support/blocking
remain subject to review, not a selected wood product.

The basket stack and both upper shelves move down four inches. The bottom
basket now starts two inches above the finished floor. The six 7.3-inch
basket envelopes start at 2/12.3/22.6/32.9/43.2/53.5 inches:
10.3-inch pitch gives **3 inches clear vertically between baskets**.
Top basket is 60.8; the shelf underside is 62.8 (top 63.55), leaving
**2 inches** planned clearance. Confirm actual basket lift-out and slide
clearances and owner reach before fabrication. The upper shelf underside is now 80.

[Selected basket manufacturer listing](https://customclosets.com/accessories/p/classic-18in-closet-wire-basket-in-chrome-midsize-7-3in-height/cc-a-lb-5-cl/cc-a-lb5-18-713hc-cl).
The page and 2D basket elevation link directly to this listing.
**3D now adopts the approved v30 design as v31**; the page opens 3D.
`createPlan()` is canonical; `create2DPlan()` returns a fresh equivalent plan.
Packers end at 62.8, meeting rather than intersecting the lowered shelf.
Five dimension arrows show the actual 3-inch vertical gaps.
The browser-mount regression measures the rendered basket rectangles;
checking only the exported draft had missed the incorrect live binding.

## Retained dimensions and finishes — current v31

[v31 vectors](../../assets/images/plans/mud-room-study-v31.svg) coordinate
the plan, three elevations and door section. SVG1–30 are immutable history.
Desktop 2D drawings now stack one per row: bench max1000px, closet650px,
baskets1200px (minimum1100px, giving a 180.5px minimum case width).
Plan minimum850px gives its smallest 2.7-unit labels at least14.5px by
viewBox scale; browser measurements, when available, are reported separately.
Technical product dimensions and source links remain in the elevation.
Standalone desktop study only; whole-house model and saved layouts untouched.

ALL room walls and closet-enclosure back/side/front walls, including the
surround beside and above the closet door, use **Accessible Beige SW7036 #D1C7B8**. Cubby cabinetry and basket
case/packers/upper storage: **#B8C0AA**, a photo-inspired pale warm sage,
not identification of the photo's paint. This is not a calibrated rendering.
Ceiling finish is retained separately. White doors/casing, ivory closet shelves/cap, wood seat,
gold hooks and chrome baskets remain unchanged. Review physical samples.

| Owner request | Current modeled result, inches |
|---|---|
| Joint door control | Open doors opens closet AND garage90°; both default/Reset0°. Views preserve poses. Grid default/Reset off. Drawers UI and motion code removed |
| Bay widths / ordering | Whole first/last identities swapped: light-jacket8 at closet y25.5..33.5; child-2 at33.5..53.5; child-3 at53.5..73.5; shared-adults at73.5..93.5; child-1 at entry93.5..113.5. Widths8/20/20/20/20, total88; clear6.5/18.5 |
| Setback / depth | Seat22 deep startsx50; vertical panels above/below,shelves/cap/front frieze startx55:5 total setback,3 additional. Case17 nominal /16.25 finished depth to backx71.25 |
| Closed corner joint | Real.75 gap: closet facey24.75 to first panely25.5. Pale sage full-height17-deep joint scribe fills only this strip,x55..72,without consuming bay width or closing connected closet recess; face contact,not positive wood/case overlap |
| Child sample | ONE jacket and ONE flat right-divider backpack travel with child-1 to entry bay, on lower50.4 hooks; connecting tabs meet centered hooks; rear strap gap.25 |
| Uniform hardware | 20 identical generic1.25-projection hooks; two opposing70 and two opposing50.4 in EVERY bay. Upper/lower both x63.125=(55+71.25)/2, true finished-panel depth midpoint |
| Adult long coat | TWO coats retained; first actual fabric collar71 to hem23 =48, excluding tab;5 above18 seat. Both hooks70, loop tops72,3.45 below shelf underside75.45. Second coat raised3.4 without scaling; sleeves drape inward |
| Adult fit | Fourth bay18.5 clear; unchanged20-inch breadth ×6-inch folded body thickness. Bodies centerx61,span51..71:4 proud of recessed panels over5 wood lip,NOT contained inside16.25 case depth. Curved necks meet hooks; pair gap3.4. Connecting neck/tab increases overall envelope to6.9. Cap on76.2 shelf; bill shifted1 rearward to rest fully on recessed shelf |
| Narrow jacket | FIRST bay at closet8 nominal/6.5 clear; ONE folded light jacket on70 hook,not rigid hanger. Body/sleeves18 ×3.275 horizontal,centerx61.625,span52.625..70.625:2.375 proud of panels. Hem38,loop top72; centered between lower tips with.3625 per side,rear.625. Neck/tab reaches upper hook outside body envelope. Actual owner garments unknown |
| Closet leaf / trim | Leaf on both sides and edges shares garage white FAF9F5 material; casing white; closet walls/surround are Accessible Beige; closet shelves/cap remain E6DECE; cubbies/basket case are sage; gold hardware retained |
| Wood seat | Warm golden-brown oak-like satin finish; original procedural grain along entire88 run with continuous world UVs on all scribed solids. Actual.1 eased front arris;22 depth,top18/underside16.5 unchanged. No photo assets or other reference-image elements adopted |
| Basket storage | Six chrome open-wire lift-out basket schematics: bottom three Socks1/2/3, then Gloves,Hats,Spare |
| Rotated case | (0,135),frontX16 faces garage +X; room footprint16 X ×21 Y; unit21 W ×16 D ×108 H;.75 panels,19.5 W alongY ×15.25 D alongX inside; separate.75 packers produce18 nominal mounting gap |
| Basket stack | Planning18 W ×14 D ×7.3 H; body17 W; bottoms2/12.3/22.6/32.9/43.2/53.5,10.3 pitch,3 vertical space; floor2/top gap2; shelf undersides62.8/80, tops63.55/80.75 |
| Manual pull-out envelope |14 provisional travel,not published exact travel; frontX15.75 closed /29.75 extended,rearX1.75 closed,1 to back innerX.75. No interactive motion |

Spatial thesis: keep the narrow jacket bay at the back by the closet and
put the complete child-1 bay at entry; recess the case an additional3
without changing the fixed entry,88-inch bench or22-inch seat depth.
The corner case retains six sorted baskets and turns its working face toward
the garage. Entry/baskets require sequential use: provisional full extension
leaves about4.75 to the full-open entry leaf, NOT standing/passing clearance
or permission to operate entry simultaneously.
Case-front aisle50 minus24 seated proxy leaves26. One14 ×16 ×14 boot pair
travels below child-1 at entry,2.5 below seat underside; sole x55.125..71.125
leaves.125 front/back within16.25 clear case depth; no other loose footwear.
Room72 ×156 ×108 assumed; original architect72 ×150.5 stays separate.
Five8/20/20/20/20 bays, bench(50,25.5)88 long, upper shelf heights76.2/86/96 stay fixed.
Closet retains ONLY shelf tops6/84,rod72,illustrative60-long winter coat
and.5 front/back depth margins. Door36 ×96 centered in exposed50 front;
garage opening116..152 and all prior casing scribes/offset pivot preserved.
Hook70 reach, selected hardware/edge mounting, actual garments, rated entry
hardware, cabinet support and anchorage still need field/professional review.
Not construction drawings or installation approval.

### Basket sources — retrieved December 2, 2026

- [Custom Closets product](https://customclosets.com/accessories/p/classic-18in-closet-wire-basket-in-chrome-midsize-7-3in-height/cc-a-lb-5-cl/cc-a-lb5-18-713hc-cl):
  CC-A-LB5-18-713HC-CL, displayed part CC-1390-0878K, chrome midsize7.3.
  Description requires18 internal width; full-extension soft-close side rails,
  lift-out basket, replacement for8 drawer. Site technical dimensions
  18.00 W ×7.28 H ×13.98 D. Seller55lb evenly distributed rating does
  **not** approve the case, fasteners, wall support or simultaneous extension.
- [Specification sheet, DocVer01.100,p1](https://media.customclosets.com/products/AccessoryBases/5/SpecSheets/SpecSheet-5-6046.pdf):
  nominal installed18/455mm W, basket17/430mm W,13¾/351mm D,7¼/185mm H.
  Inch/mm pairs are rounded and not exact equivalents. Site7.28/13.98 and
  PDF7¼/13¾ differ: use conservative14 D ×7.3 H planning envelope,
  not an averaged dimension or a claimed exact manufacturing tolerance.
- [Installation guide,pp1–5](https://media.customclosets.com/products/AccessoryBases/5/InstallationGuides/InstallationGuide-5-9.pdf):
  designed for14-deep cabinets; side rails parallel/level, hooks inward;
  verify above/below clearance and full pull/push. Page3 front mounting hole
  **80mm from cabinet front** (3⅛ parenthetical approximate); use actual
  rail as rear-hole template. Rotated case frontX16 givesX12.8504 front
  mounting station. No invented rear-hole schedule. Choose screws for
  actual wood/Euro substrate and verify support, removal and field clearances.
- [Owner Amazon ASIN B0GXWRGC2R](https://www.amazon.com/dp/B0GXWRGC2R?th=1)
  returned503 during research: manufacturer description matches the requested
  type, but Amazon variant/SKU equivalence is **not independently verified**.
  Confirm delivered SKU before fabrication. Set final packers/shims from
  supplied rail template: nominal18 inches is not exactly455mm.

The original open-wire model is a functional planning schematic, not copied
manufacturer CAD. No product images or PDFs are republished. Case mounting,
anti-tip anchorage and owner reach need installer approval; do not extend
multiple loaded baskets without approved anchorage.

### Wall paint source — verified December 3, 2026

Official [Sherwin-Williams page](https://www.sherwin-williams.com/en-us/color/color-family/neutral-paint-colors/SW7036-accessible-beige)
and [color API](https://api.sherwin-williams.com/shared-color-service/color/byColorNumber/SW7036):
Accessible Beige SW7036, RGB209/199/184, hexD1C7B8, LRV57.67.
Screen appearance varies; physical samples needed. The cabinet sage is our
photo-inspired approximation, not a manufacturer selection.

Verification uses actual constituent vertices, cloth triangle/box checks and
sampled door/manual basket envelopes in the repository harness. Routed solids
are checked for closed triangle edges, sloping face normals, all17 valley
positions, original bounds and measured material removal, not empty mock boxes.
Integrated-browser CDP timed out. A single bounded fresh-profile native Edge
render succeeded over HTTP: one canvas, empty displayed error, Room/Cubbies
screenshots inspected; real grooves visible in sage, garments/boots retained.
At desktop1440 launch (actual innerWidth1416), computed fonts multiplied by
each text node's screen transform gave smallest diagram text **17.09px**;
the basket case measured **192.05px** wide. These are actual browser scales,
not just SVG font constants. The basket screenshot captured the plan before
scroll settled, so basket label clipping was not visually verified.
The Storage screenshot exposed the old camera outside the room, blocked by
the cubbies. Its preset is now inside at X5.5ft with100° vertical FOV, aimed
at the unchanged tower; corrected framing is geometry/test checked but has
not been re-rendered. Browser world-matrix instrumentation, all-text clipping,
orbit/pan/zoom and1920px inspection remain unverified. No mobile or Day/Night
scope. Only the owned temporary Edge profile/processes were cleaned up;
the user's browser/profile and4173 preview server were untouched.
Focused suites cover all20 hooks/cloth, original garment sizes, full door
sweeps, static wire baskets/manual travel, live production SVG gaps and
the lowered shelf/packer contact. The full production viewer runs in a VM
with only browser/Three dependencies substituted: modes, all five presets,
joint doors, Grid and Reset execute without production debug globals.
Final validation: **47 tests pass** across the four focused suites,17 runner
syntax checks plus all four standalone scripts, and `git diff --check`.
Page/archive HTTP200; v31 SVG parses as XML and matches its source helper.
No construction or manufacturer
installation approval implied.
Local only; no commit/push or whole-house/saved-layout changes.

## Historical v17 standalone — superseded by v18

The desktop page defaults to3D; both modes use the same fresh plan.
[v17 vectors](../../assets/images/plans/mud-room-study-v17.svg) contain the
plan, three elevations and flush section. SVG1–16 are unchanged history.
All dimensions below are modeled inches, not site or product measurements.

| Owner change | Measured result |
|---|---|
| Center closet door | 36 ×96 leaf x7..43,center25; equal7 visible margins across EXPOSED50, not hidden72; full front chain7+36+29 |
| Entry shift | +2 toward bottom: nominal opening116..152,return4; kitchen94.125..124.125 unchanged |
| Cap | Original baseball crown/bill rests on76.2 shelf,top80.6,4.65 below next shelf; actual hat hook removed,15 total hooks |
| Bags | Three rounded packs parallel to each right divider; rear strap gap.25, top loops meet side-hook crowns at51.4 |
| Boots | ONE original sculpted pair under first bay,14 W ×16 D ×14 H,floor0,2.5 below seat underside; no loose shoes |
| Closet shelves / coat | ONLY shelf tops6/84;rod72;60 collar-to-hem coat spans10.5..70.5,4.5 above low shelf,12.75 below upper shelf |

Fixed room72 ×156 ×108 assumed; original architect72 ×150.5/source
chains remain separate. Four right-wall22 ×22 bays remain20.5 clear ×21.25
rear depth. Bench(50,25.5),88 long,end113.5,seat18/underside16.5;
raw entry gap now2.5. First three bays retain jackets and future hooks;
last retains TWO sculpted20 ×6 ×42 adult coats,hem26.6 (8.6 above seat),
pair gap6.9. Upper cubby shelves76.2/86/96,cap108 unchanged.
Seven-pair/seasonal shoe tower(0,142),18 ×14 ×108 retained, empty.
Adult spare hook x50.3 retains its unresolved mounting-edge review.

Connected closet interior70.5 W ×23 minimum clear D,back inner.75,
closed leaf inner23.75/center24.625/outer25.5=casing face,case24.75.
Coat22 D/5 thick on20 hanger,center x25/depth12.25;only.5 back/.5
closed-leaf margins. Actual owner garments may exceed this illustrative
envelope. Casing legs2.5/.125 reveal at4.375..6.875/43.125..45.625;
bead/cap4..46,top102.625. Generic1/16 strike relief remains, not selected jamb.

**Entry interface:** concept actual pivot(70.5,152),local leaf-normal
offset1.5 preserves closed centerplane x72 and nominal36 opening116..152.
This explicitly replaces the former self-colliding centered proxy.
The square strike corner has a3/32-long ×.875-deep generic jamb rebate
below96, entirely inside the.125 casing reveal; nominal opening unchanged.
Selected offset hinges, rated jamb/frame and field installation are
**unverified**. Entry trim stock profiles remain; only outer cap horn is
shortened.375 to end156. Rear case/seat/upper shelves are segmented against
actual relocated trim: leg112.375..115.875,bead begins112,cap111.625;
baseboards stop at actual casing/returns.

Case-front aisle50 minus24 seated proxy leaves26. Closet/first bay and
shoes/kitchen need sequential use. Actual coats, reach, framing, anchorage,
hinges and rated entry require professional review. Not construction
drawings or operating approval. No ceiling fixtures, names or new panels.
Room/Closet/Cubbies/Shoes/Top, actual orbit/pan/zoom, optional12-inch grid
(default off) and Reset retained; Reset closes closet,entry90°,grid off.
On-demand rendering. Standalone/local only; no whole-house or saved JSON edits.

Verification: **30 tests passed** across mudroom-plan, mudroom-3d,
page-notes and site-assets;17 JavaScript syntax checks,SVG XML parse and
`git diff --check` passed. Full0..90° leaf/pull SAT sweeps include own
casing, strike-wall solids, casework, hooks, garments, boots and baseboards.
Mutation coverage detects the entry strike collision without its rebate.
Desktop HTTP/WebGL screenshots inspected Room, open Closet, reverse
Cubbies/boots/cap, Top/Grid, relocated entry/case joint and2D elevations.
World-matrix measurement confirmed60-long coat,.5 depth margins,14-high
boots and shelf contact. Browser sampled275,844 leaf/pull comparisons
without collisions;2D/3D leaf corners agreed within.000001 inch.
Final cap/sleeve refinements were followed by the combined regression run.
All77 SVG text nodes fit, with no text/text overlaps. Actual orbit/pan/zoom,
mode and Reset tested. Temporary routes removed separately; cache-bypassed
production reload confirmed one canvas, no debug globals, uninstrumented
served source and no displayed runtime error. No mobile or whole-house verification.

## Historical v16 standalone — superseded by v17

The desktop page defaults to 3D; both modes use the same fresh plan.
[v16 vectors](../../assets/images/plans/mud-room-study-v16.svg) contain the
plan, three elevations and depth section. SVG1–15 are unchanged history.

| Measured model / owner intent | Inches |
|---|---|
| Fixed room | 72 W ×156 D ×108 H assumed; source architect room72 ×150.5 retained |
| Fixed openings | Kitchen left94.125..124.125; entry right114..150, hinge(72,150), default90°,96 H; proposed six-inch return |
| Four bays | 22 nominal along wall ×22 deep;20.5 clear width ×21.25 rear depth |
| Bench | (50,25.5),88 long,end113.5;seat18,underside16.5; only.5 before raw entry |
| Contents | First three child jacket/backpack; last shared adults TWO large coats + hat;16 hooks, no names |
| Adult coat pair | Each20 shoulder breadth ×6 folded thickness ×42 total hang, including loop;hem26.6; pair gap6.9 |
| Coat margins | .75 at open front/.5 at rear;8.6 above seat; highest loop68.6 below75.45 shelf underside |
| Other storage | Shelves76.2/86/96,cap108; floor open, ONE14 ×16 ×5 pair per bay; extra pairs in unchanged seven-pair tower(0,142),18 ×14 ×108 plus seasonal |
| Closet | Connected70.5 W,23 minimum clear from back inner.75 to closed-leaf inner23.75 |
| Flush leaf | 36 ×96 ×1.75, pivot(3,25.5),closed x3..39;center24.625,outer25.5=casing face;case24.75 |
| Closet fronts | Nominal3+36+33=72; right recess connected, less-direct access |

These are **original procedural illustrative clothes**, not actual owner garments
or licensed product assets. Coats have tapered bodies, separate bent sleeves,
cuffs/collars/lapels/folds; packs have rounded bodies, front pockets, straps and
supported top loops. Large coats drape from loops, not rigid20-inch hangers
compressed into a pocket. Measure both actual coats together before fabrication.
Adult hooks66.6; separate front hat hook70 needs owner-reach review; spare
50.4 hook retained at the front edge x50.3 to avoid the second coat; selected
hook plate/fastener edge distance needs review. Children use50.4, future66.6 hooks unused.

**Required rear scribes:** retain full stock entry3.5 ×.75 legs at
y110.375..113.875, height96.125. Remove the overlapping rear.75 of
case back/seat at y110.375..113.5. End panels stop at the back plane.
Above96.125, local shelves/back are cut around the1.2 bead beginning y110;
at101.625..102.625, around the1.5 cap beginning109.625. Actual constituent
segments preserve20.5 clear bay width and the occupied21.25-deep pocket
below the first shelf. Zero positive entry-trim/case intersections is the
modeled result, not a carpenter's installation tolerance.
Full stock entry trim is not removed or displaced.

Closet casing:2.5 legs,.125 reveal,.375 left margin,right edge41.625;
42 cap ends eight before cubby front,top102.625 leaves5.375 ceiling gap.
The square leaf's tip radius needs a **local1/16-inch strike-edge relief**
in the right front skin below96. It is explicitly modeled, not a selected
hinge/jamb/rated assembly. No intersecting hinge-knuckle proxies remain.
The generic inner pull extends to depth23.125. The closet22-depth coat on
20 hanger is centered at depth12.25 and lateral x30, avoiding the pull:
only.5 back/.5 closed-leaf gap. Actual bulk or selected hardware may invalidate
this tight23-clear choice; do not silently deepen it or approve all coats.

**Entry hinge/frame limitation:** the unchanged generic centered entry leaf
intersects its own bottom/hinge-side casing leg during opening (including90°).
This is NOT a cubby or garment collision. The fixed opening, stock casing and
specified hinge datum are retained; select and coordinate an appropriate
rated frame/hinge assembly before fabrication. Do not treat the sampled clear
entry-to-case sweep as approval of this unresolved hinge interface.
The minimum generic leaf-tip/case gap is approximately.489 inch; that is
insufficient evidence for installation tolerance or actual hardware.

Case-front aisle50 minus24 seated proxy leaves26. Closet/first bay and
shoes/kitchen require sequential use. Reach, occupied retrieval, anchorage,
framing, tall-leaf hardware and rated entry require professional review.
Ceiling108 and top/bottom wall types remain assumptions. Not construction
drawings or operating approval. No ceiling fixtures/decor were added.
Room/Closet/Cubbies/Shoes/Top, actual orbit/pan/zoom, optional12-inch grid
(default off) and Reset remain. Reset closes closet, restores entry90°
and disables grid; rendering stays on demand.
No whole-house model or saved JSON changes; local only, no commit/push.

Verification: **29 tests passed** across mudroom-plan, mudroom-3d, page-notes
and site-assets; 17 JavaScript syntax checks and `git diff --check` passed.
Desktop HTTP/WebGL screenshots inspected Room, Cubbies, shared-adult closeup,
Closet open/closed, Shoes, Top/Grid and a temporary garment-hidden rear-scribe
closeup (all garments restored). Actual orbit, pan, zoom, mode and Reset tested.
Real Three.js world matrices: 2,556 fixed-case constituent pairs and 207,426
leaf/pull SAT sweep comparisons clear the modeled joinery/garments; 3,082
nonassigned-hook comparisons clear, supported loops meet hook crowns within
0.000002 inch floating-point tolerance. These checks do **not** clear the
separately recorded entry hinge/casing interface. V16 SVG XML parses; all
77 rendered text nodes fit their viewports with no text/text overlap.
Temporary routes removed separately, followed by a clean production reload:
one canvas, no runtime/console errors, no debug global or instrumented source.

## Historical v15 rejected 2D feasibility — superseded by v16

The former desktop page default was **v15 2D feasibility — NEEDS REVISION**.
[Version 15 vectors](../../assets/images/plans/mud-room-study-v15.svg) include
the plan, three elevations and a closed-door depth section. Mode 3D is the
earlier approved v13, unchanged; v1–14 SVG archives remain frozen.

| 2D request / measured result | Inches, from top-left clear room corner |
|---|---|
| Fixed shell | 72 × 156; walls top/left 5, right/bottom 7; ceiling 108 assumed |
| Fixed openings | Kitchen left y94.125..124.125; entry right y114..150, hinge (72,150), 90° pose, height 96, bottom return 6 |
| Closet minimum clear | 23, back inner y.75 to CLOSED leaf inner y23.75 |
| Flush assembly | 1.75 leaf: center 24.625, outer 25.5 = casing face; case 24.75 + .75 casing; front skins start 24 |
| Closet door | Single nominal 36 × 96, left hinge (3,25.5), closed span x3..39; front width chain 3 + 36 + 33 = 72 |
| Five equal bays | Each 22 nominal wide along wall × 22 deep, 20.5 finished clear between .75 sides |
| Row | x50..72, y25.5..135.5; 110 long, seat 18 high |
| Available before entry | 114 − 25.5 = 88.5; **21.5 short and overlapping the fixed opening** |
| Occupied proxy | 50 case-front aisle − 24 seated envelope = 26 remaining, not an operating approval |

**Rejected straight-run fit, not a successfully coordinated room.** The new
single closet leaf now clears the cubby row through its 0–90° sweep.
Its full thickness corner radius remains left of x39.043, while the
cubby front starts x50. The 33-inch right front panel leaves a larger
connected recess behind it; retrieval access is less direct and unapproved.
The entry sweep still intersects the row. Red hatched polygons show actual sampled leaf/bench intersection
at the worst 0.5° sample over 0..90°, including 1.75 leaf thickness; the
entire dashed sweeps remain visible. Closed poses are not angled to fake fit.
The single closet leaf has no positive-area intersection with the row.
The complete closet trim fits the existing front: stock 2.5-inch side casing
plus .125 reveal leaves .375 inch at the left wall. The 42-inch bead/cap
ends at x42, eight inches before the cubby front x50; the cap is scribed
flush to the left wall, not projecting through it. Header/cap top is 102.625,
leaving 5.375 below the assumed ceiling. The 1.75-inch flush leaf clears
both side casings over the sampled 0–90-degree sweep; the head starts
.125 above the leaf. This verifies drawn trim fit, not a selected prehung
frame, rough opening, hinge rebate or hardware assembly.
Entry's worst sampled overlap is already at closed:
1.75 × 21.5 = 37.625 square inches. These are footprint intersections,
not a hardware or vertical operating-clearance certification.
No fixture extends beyond the room, but that does not clear openings or operation.

All five bays, 16 side hooks, two adult coats/leftmost hat and three child
jacket/backpack sets remain, without visible names. Hook centers x61;
mounts at each bay start+.75/end−.75, existing 50.4/66.6 heights.
Shelves remain 76.2/86/96, caps 108. Floor-open large-shoe pair proxies remain
14 W × 16 D × 5 H; shoe tower stays (0,142), 18 W × 14 D, seven pairs plus
seasonal storage. Shoes/kitchen still require sequential use.

The 23-clear choice replaces 28 only in this 2D proposal; it does not approve
actual owner coats. Jamb/hinge rebate, tall-leaf support and hardware are
unselected. Cap/frieze corner closure is provisional where geometry conflicts.
Framing, anchorage, reach, rated entry and operation require professional review.
No opening changes, split runs or removal of a bay are authorized; those would
need an owner decision. Not construction drawings.

Verification: 34 tests passed across mudroom-plan, mudroom-3d, page-notes and
site-assets; syntax and diff whitespace checks passed. Desktop HTTP plan,
three elevations and section inspected; v14 XML parsed, text bounds inside all
viewports. Switching to 3D confirmed world-space seat 18 × 80 at x54..72 /
y29.5..109.5, cap depth 28, five 16-inch bays and pivot y31 unchanged.
Returned to default 2D; temporary browser probe removed, clean source/window
confirmed. Local only, not published.

### Historical v13 3D — superseded in both modes by v16

The desktop Mode 3D retains the following earlier study.
[Version 13 vectors](../../assets/images/plans/mud-room-study-v13.svg) contain
the plan and three elevations. Versions 1–12 remain historical and unchanged.
Owner revision: **72 × 156 inches clear (6 × 13 feet)**, not an architect
measurement. Add 5.5 inches at the top/closet end: enclosure 72 W × 29.5 D × 108 H,
connected interior 70.5 W × 28 D. All non-closet features move +5.5 along y:
kitchen y94.125..124.125, proposed entry y114..150 / hinge (72,150),
shoe tower (0,142)..y156. Bottom offsets remain unchanged, including
31.875 kitchen return and proposed six-inch entry return.
Current chains: left [94.125,30,31.875], right [114,36,6], total 156 each.
Original source room 72 × 150.5 and source chains [88.625,30,31.875] /
[113.75,36,.75] remain explicitly preserved in layout data.
Left two adult bays have draped coats on upper 66.6-inch hooks; the leftmost
has a hat opposite. Right three each have a child jacket and opposite backpack
on 50.4-inch hooks, leaving future upper hooks unused. No visible names or tags.
Original procedural soft goods are illustrative envelopes, not actual clothing
or rigid hangers compressed into 14.5-inch bays. Adult hems 26, child hems 23,
bags 31 inches leave 8/5/13 above the seat; nothing projects into the aisle.
Including loops/details, envelopes (room depth × bay width × height) are
adult coat 8.5 × 6.4 × 42.7, child jacket 8.5 × 5.9 × 29.5,
bag 8.65 × 4.2 × 20.5, hat 8.5 × 4.5 × 7.6 inches.

Open closet shows one illustrative large coat on a 20-inch hanger.
Coat envelope: 22-inch shoulder/fabric depth × 5-inch thickness,
hem 30 / shoulder top 68 / collar top 70.5; sleeve geometry is included. This unsourced proxy
is a fit study, not a manufacturer standard or owner-coat measurement.
The .75 back ends at plan y.75; closed leaf inner face is y30.125
(not the front-skin face y28.75). Rod/hanger center y14.75.
Unchanged coat y3.75..25.75 leaves **3 back / 4.375 closed-leaf** inches.
Inward pull plane y29.5 leaves 3.75 depth-axis separation; pulls also end
at x30, 3.5 inches laterally separate from the coat/hanger envelope x33.5..38.5.
These are modeled proxy gaps, not selected hinge/garment clearances.
Hem clears the 24.75 shoe-shelf top by 5.25;
shoulders clear the 84-inch shelf underside by 16 inches.
The modeled rod/hanger contact is intentional; leaf, knob and shelf geometry
must remain separate. Hinges are not selected or fully modeled:
the six .75 × .75 × 3-inch knuckle proxies at 12/48/84 are not a hinge selection.
Actual hinge projection, fabric bulk, hanger and recess retrieval need review.
Do not treat this illustrative fit as approval for all large coats.
Keep closet/leftmost occupied bay use sequential; the recesses are less accessible.
Only the standalone owner length/depth revision is adopted; no whole-house change.
Five equal custom site-built 16-inch nominal bays, not standard cabinet modules,
each have 14.5 inches finished clear between two .75-inch side panels.
Internal joints have touching double panels. The 80 × 18-inch bench at
(54,29.5), height 18, ends y109.5: 4.5 inches before the proposed entry opening.
Visible names and tag plates are removed from both views.
All 16 hooks mount on inside side-panel faces, 9 inches behind the open front
(plan x63; y = bay start + .75 or bay end − .75). Two adult bays have one
each side at 66.6; three child bays one each side at 50.4 and future 66.6.
Plan ticks and elevation L-shaped projections show side mounting, not back dots.
Shelf tops are 76.2, 86 and 96 inches, boards .75 thick below each top;
cap top 108/underside 107.25 gives three upper compartments with
9.05/9.25/11.25-inch vertical clearances behind the upper front trim
(top opening below the frieze is 6.5 inches high).
No basket capacity or reach approval. All panels/caps, including the seven-pair
shoe tower, reach the assumed 108-inch ceiling.
Underbench horizontal shelves/deck are removed, not the shoe-tower or closet
shelves. Stone seat stays at 18, underside 16.5. Each finished floor pocket is
14.5 along the bay × 17.25 deep after the .75 back. The two-shoe schematic
large-pair proxy is 14 along the bay × 16 deep × 5 high: .25 clearance each
side, .625 front/back, 11.5 overhead. Sole bottoms contact actual tile at zero;
there is no raised shoe deck or baseboard behind the cubbies. Verify owner footwear.
In v13 both renderers used one cumulative plan factory; v14 now derives a separate 2D-only proposal.
No whole-house geometry, saved house layouts
or downloaded furniture load or change. No ceiling lights or decor are added.
Warm stone-look 24 × 48-inch tile and satin cabinetry are generic finish intent.
Trim matches the existing house helper in `assets/js/floor-plan-3d.js`
(`casingSideWidth`, `casingReveal`, `openingCasing` and `buildBaseTrim`):
8 × .75 flat baseboards, 3.5 × .75 casing with .125 reveal, 5.5 header,
.75-high × 1.2-projecting bead and 1-high × 1.5-projecting cap.
Ordinary trim/entry door is FAF9F5, fitted case trim E6DECE.
Closet doors now have matching E6DECE Craftsman casing: stock 2.5 × .75 legs
and .125 reveal fit the tight sides, with .375 remaining to the wall/cubby.
The 5.5-inch head, .75 bead and 1-inch cap match the house vocabulary;
cap ends are cut to the wall/cubby junction rather than projecting through it.
Cap top is 102.625, below the 108-inch ceiling. A small scribed notch joins
the cubby frieze without solid overlap; exposed left baseboard terminates
at the casing face. The 48 × 96 pair and usable 28-inch closet depth stay.
Modeled hinge axes stand 1.5 inches forward of the case front (plan y31),
clearing casing and illustrative knuckles through their sweep. This is a
conceptual overlay/offset assembly, not selected hinge or jamb fabrication.
Stock entry cap extends 4.375 past each jamb, leaving 1.625 of the proposed
6-inch bottom return; the 96-inch head/cap tops at 102.625, below ceiling.
Built-in applied .75-inch front frieze/caps close the cases above 102.5
without consuming bay width or the occupied floor route;
base stops outside fitted cases. This matches the style, not an installation approval.
Mudroom-only mobile overrides and camera zoom special cases are removed;
inspection camera presets are not device layouts. Grid checkbox defaults off:
12-inch spacing, lines .025 above finished tile; camera/mode/resize retain it,
Reset turns it off. Rendering remains on demand.
Room, Closet, Cubbies, Shoes and Top inspect the model; orbit/pan/zoom remain
available. Open closet explicitly changes only the display pose; Reset restores
closed closet leaves and the 90-degree garage leaf. Views do not silently open
doors. Ceiling and foreground walls/casing use inspection cutaways while full
geometry remains present. These are not construction drawings.

V13 checks include the five casing constituents, narrow-jamb fit, cap/cubby
joint and full leaf/hardware travel using oriented plan rectangles, rather
than false overlaps from the empty corners of rotated bounding boxes.
31 focused tests pass; desktop world-space checks cover the frame and moving
leaf, handle and hinge proxies. Actual hinge selection remains unresolved.

Historical V12 verification before closet trim: focused suites cover counts, side attachments, garment/panel
and seat separation, large-coat depth/shelves, retained storage and Grid/Reset.
World-space served Three.js checks measure 3 back / 2.875 closed-leaf coat
margins and 8/5-inch adult/child seat gaps. All three leaf/hardware proxies
sampled every degree from 0–90 clear the new fixed hanging constituents.
167,895 world-space constituent pair checks found no positive-volume overlap.
Intentional loop/hook and collar/hanger contact is not a panel interference.
Selected hinges and actual soft-goods operation remain unverified.
30 tests pass across mudroom-plan, mudroom-3d, page-notes and site-assets;
17 scripts pass syntax checks. V12 XML parses as four SVG panels, with no
desktop text clipping (75 archive text nodes checked). Room, Cubbies, Shoes,
Top, open Closet, plan and three elevations
were visually inspected; orbit/pan/zoom, Grid retention and Reset exercised.
Production reload after removing instrumentation has one canvas, no debug
global, request failures or runtime errors. Work remains local, unpublished.

Historical v8 3D verification only (superseded, not v10 evidence): actual served Three.js constituent bounds give the seat
x54..72, y24..105, height 18; closet cap x.75..71.25, y.75..23.25,
height 107.25..108 inches. Sixteen hooks are present. Sampled 0–90-degree
leaf/hardware geometry leaves 1.5 inches to the bench and approximately
17.99 inches of entry-to-shoe plan-axis separation (not a passage).
The older 16.5-inch value below is the conservative generic buffer study,
not the measured hardware proxy. All hardware remains unselected.
WebGL room/storage views, explicit door poses, Reset and 3D/2D restoration
were exercised; a 390-pixel viewport retains navigation and has no horizontal
page overflow. CDN failure exposes an alert and leaves 2D available.

### Historical source shell and pre-v12 entry study

The owner's architect crop superseded the first house-derived outline.
Its source clear room was **72 × 150.5 inches (6 ft × 12 ft 6 1/2 in)** between
inside finished faces. Both original printed dimension chains agree:

| Image side | Solid run | Opening | End return | Total |
| --- | --- | --- | --- | --- |
| Left | 88 5/8 in | 30 in | 31 7/8 in | 150 1/2 in |
| Right | 113 3/4 in | 36 in | 3/4 in | 150 1/2 in |

Draw **7-inch exterior / 5-inch internal walls**. The owner corrects the
right/garage wall to exterior and left/kitchen wall to internal. Top/pantry
internal and bottom exterior remain assumptions. Top is east and right is
south, so bottom is west and left is north; this resolves the conflicting
description of the left wall as west-facing in favor of the two consistent
directions. SVG coordinates use one inch per unit, with the
top-left inside corner at (0, 0) and a true 12-inch grid.

The left 30-inch opening is provisionally a kitchen passage, not a window,
based on the corrected adjacency; confirm the symbol. The right 36-inch door
swings inward left. Its 96-inch height retains owner intent, not a
height measured from the crop. Door arcs show leaf travel only.

A **6-inch hinge-side return was shown as a proposed study, not an
architect-approved change or a code minimum**. Keeping the 36-inch doorway and
room length shifts the doorway 5 1/4 inches toward the top, changing the upper
solid run to 108 1/2 inches. That historical right chain was
108 1/2 + 36 + 6 = 150 1/2 inches. Hinge position changes from (72, 149.75)
to (72, 144.5) inches. At 90 degrees the full 36-inch schematic leaf is
parallel to, and 6 inches clear of, the bottom finished wall.
This would provide more room for casing/handle and potentially travel beyond
90 degrees, subject to the actual frame, hinge pivot, handle and door stop.
Opening less than 90 degrees can angle the existing leaf away from the bottom
wall but reduces useful passage width; it does not solve hardware clearance.
The 90-degree schematic pose is retained rather than hiding the issue with a
partially open leaf. The original architect position remains in version 3.

### Historical V9 verification (superseded)

The dependency-free runner passes 24 tests across mudroom-plan, mudroom-3d,
page-notes and site-assets. Tests sample all three leaf sweeps through 0–90
degrees with the existing generic hardware allowance, check side-face mounts,
panel widths, shelf clearances, closet closure and unchanged shoes. V9 SVG
parses as XML; v1–v8 files are preserved. Served desktop/mobile screenshots
were inspected; text bounds stay inside SVG viewports and no horizontal page
overflow was found at 390 pixels. Mode switching, 3D resize, Open closet and
Reset were exercised, then the page returned to 2D. Actual Three.js world
bounds from the approved factory still give seat x54..72/y24..105, top18,
and closet cap x.75..71.25/y.75..23.25/z107.25..108 inches.
This confirms v8 isolation, not adoption or construction approval of v9.

### Historical version 8 — superseded in both views

The [earlier furnished vector](../../assets/images/plans/mud-room-study-v8.svg)
records the earlier 3D layout, not current geometry. Coordinates below
are inches from the top-left finished corner; all products remain generic.

| Built-in | Footprint / position | Vertical arrangement |
| --- | --- | --- |
| Five cubbies | Peter 21, Lila/Jacob/Ada/Lucas 15 each; 81 × 18 bench at (54,24) | 18-inch stone seat; open boot shelf; first shelves 76.2, cap 105 |
| Enclosed coat closet | Site-built 72 × 24 enclosure at (0,0), not a cabinet box; continuous 70.5 W × 22.5 D interior behind thin front side panels | Assumed ceiling 108; nominal standard pair 24 + 24 × 96 at x3..51, closed; fixed 12-inch upper front and ceiling panel; rod 72; shoe shelves 12/24; seasonal 84/99 |
| Shoe tower | Standard nominal 18 W × 14 D at (0,136.5), against bottom and left walls, front facing top | Seven fixed cells, each 16.5 W × 13.25 D × 10.5 H clear; seasonal shelf 84; cap 105 |

Peter, Lila, Jacob, Ada and Lucas run top-to-bottom on the right. Adult hook
pairs stay at 66.6 inches; each child has two at 50.4 and two future hooks at
66.6: **16 total**. Rows are alternative coat positions, not simultaneous
long-coat capacity. Verify reach without climbing. Cabinet finish stays
warm off-white #E6DECE, satin detail, stone seat, brass/gold hardware and tile.
Closet leaves match cabinetry; garage leaf remains white. Assumed ceiling 108.
Upper cubby compartments and seasonal shelves are fixed built-ins, not drawers
or removable bins; no basket capacity is claimed. No replacement tower is
restored; only the retained shoe tower moves to the bottom-left corner.

**Owner correction / trade-off:** remove the 18 × 6 junction return and give
all six inches to Peter, not to the other four bays. Width chain is
21 + 15 + 15 + 15 + 15 = 81 inches; y24..45 is Peter, then y45..60,
60..75, 75..90 and 90..105. Allowing two .75-inch side allowances gives
approximately 19.5 inches clear for Peter and 13.5 for each other bay.
Check actual coats/bags. The shoe cells accept a generic 12 × 13-inch pair
envelope, not every owner's footwear.

The closet is a genuine site-built enclosure with standard nominal doors,
not an odd-width cabinet box. Its .75-inch back and sides leave
72 − 1.5 = 70.5 inches inside width; .75 back + 22.5 interior + .75 front
= 24 inches depth. Front skins span x0..3 and x51..72, but only
y23.25..24; the interior connects behind both skins with no partitions.
Recesses can hold coats; they are less directly accessible than the doorway.
No coat count is claimed. Dashed rod/shelf lines and the plan's interior
dimensions indicate connected storage while the front elevation stays closed.
Coat depth, side reach and shelf supports remain unresolved.

The nominal 48-inch standard pair stays offset at x3..51, with two schematic
24 × 96 leaves. This is not a verified 48-inch clear opening or an orderable
frame schedule. Actual jambs, hinge offsets, leaf gaps and hardware must be
resolved by the fabricator; own-jamb contact is intentional schematic joinery.
The floor-to-ceiling side fronts and fixed 12-inch upper front close the
perimeter, with a .75-inch ceiling panel between side/back panels. No
full-depth solid side fillers, separate 48-inch box, or cubby return remains.
The closet front ends y24 where Peter's bench begins: face contact, not
positive solid overlap. No door or retained bay is reduced.
Tall-leaf weight, hinges, support and installation require professional review.

**Fit and operation:** the shoe tower no longer projects into the bench aisle:
72 − 18 = 54 inches case-front, 48 allowing 24-inch coat projection, or
30 with a seated user projecting 24 inches beyond the bench. These dimensions
are not occupied-passing approval. The shoe tower fills x0–18, y136.5–150.5;
its front faces toward the top. A generic 24 × 24-inch standing/retrieval
envelope at x0–24, y112.5–136.5 clears fixed cases and the garage leaf sweep,
but overlaps the kitchen approach: use sequentially, not while someone passes.
At 90 degrees, the garage leaf tip is 18 inches from the shoe case side;
this gap behind the leaf is not a circulation route.
A 24-inch-deep closet standing envelope ends at y48 and conflicts with occupied
Peter use. Use the closet sequentially with the bench.
Both 24-inch closet leaves are drawn closed with full 0–90-degree sweeps.
Leaf-plus-generic 1.5-inch hardware bounds leave 1.5 inches to the bench;
the garage leaf has 16.5 inches of plan-axis separation from
the shoe case after the same buffer. Bench ends y105, 3.5 before the garage opening.
Source tests sample full leaf segments and hardware buffer through each degree.
Closet meeting stiles, own jambs, casing, knobs, clothing, shelf supports,
mounting loads and rated garage entry assembly remain unselected/unapproved.
The 30-inch kitchen passage stays unobstructed; no trim projection is assumed
inside its nominal opening. No code, accessibility or occupied-use approval.

The historical [version 7](../../assets/images/plans/mud-room-study-v7.svg)
preserves the former full-depth blind blocks, 48-inch box, junction return
and equal 15-inch bays; those are superseded, not current storage limits.
The historical [built-in version 6](../../assets/images/plans/mud-room-study-v6.svg)
retains the former left-wall shoe location. The [furnished version 5](../../assets/images/plans/mud-room-study-v5.svg)
retains the earlier unclosed perimeter. The [door-clearance vector study](../../assets/images/plans/mud-room-study-v4.svg)
contains only shell/openings. The [first vector study](../../assets/images/plans/mud-room-study-v1.svg)
and [initial architect interpretation](../../assets/images/plans/mud-room-study-v2.svg),
plus the [corrected architect-position study](../../assets/images/plans/mud-room-study-v3.svg),
are preserved as superseded history. The supplied private image is not copied
into the site. No pixel scaling or surrounding-room dimensions are used.

The independent room data is the baseline for the implemented 2D and
room-only 3D studies. It does not import, rewrite or claim acceptance of the unfinished
whole-house wall/stair work. Older notes below retain the source requirements;
superseded layouts and earlier clearances are historical.

### Earlier whole-house candidate - historical, not the current furnishing

The storage requirements below informed version 5; they are not proof that the
old arrangement fits the architect shell. Old opening locations and clearances below
apply only to the whole-house candidate, not this new standalone outline.

**December 2 whole-house wall study:** five-inch internal walls reduce the main paint-face
rectangle to 75.8 × 137.8 inches. The west paint-to-bench-front section is
56.4 inches, 0.4 inch less than before. Standard storage, 96-inch doors and
the kitchen passage remain; fitted perimeter scribes follow the new faces.
Garage threshold depth follows the five-inch wall. Full regression acceptance
is pending; simultaneous door/storage use and installation remain unapproved.
Earlier whole-house candidate only; see the [plan reference](../../floor-plan-reference.md)
for the published study boundary.

<a id="mud-room"></a>

# Mud Room

**Current October 26 owner revision:** Remove the entire west ten-basket tower and connecting return, including backing, shelves, plinth and west ceiling infill. Restore the painted wall and baseboard; leave this wall clear with no replacement storage. Preserve east five cubbies/16 hooks/seven-pair shoe tower, north coat closet, warm off-white #E6DECE cabinetry and trim-matched 96-inch single-panel doors and their poses. Keep satin detail, stone bench, gold hardware and tile. Earlier basket-capacity and return studies below are superseded.

**Coordinated arrival study:** retain the south-end seven-cell shoe tower and complete 90 × 18-inch bench shifted north 18.72 inches, Peter, Lila, Jacob, Ada and Lucas north to south. Backing, contents, trim, north blind-corner closure and south scribe stay fitted. Keep the 36 × 96-inch garage opening at x=38–41 ft, west hinge, inward swing and 90-degree display default; its sampled full sweep including handles clears casework. The latest centered 48 × 11-inch intermediate tread directly south of the door replaces the L landing, extending six inches each side. Door/threshold stay 36 inches wide; kitchen opening and 36-inch-deep coat approach stay fixed. Display pose is not permission to prop a rated door open.

Peter and Lila now share the same 66.6-inch hook height; all five first shelves remain aligned at 76.2 inches. This interprets “same height” as matching adult hook heights, not an assumed body measurement. Each child retains two hooks at 50.4 inches and gains two at 66.6 inches for future use: sixteen hooks total. Use the lower pair now, then move coats up and keep lower hooks for bags or remove them after patching the mounting holes. Two rows are alternative hanging positions, not capacity for overlapping long coats. Verify each child's reach from the floor; do not rely on climbing the bench. Final blocking, hardware loads and clothing fit remain unverified.

<a id="finish-palette"></a>

### Color and materials

**Closet paint override:** both French closet leaves and their jamb/headwall use the cabinet finish, warm off-white #E6DECE, not white interior trim. Garage entry and other doors stay white. Confirm physical samples.

**October 27 full-width enclosed north closet:** remove the entire open basket bay, baskets and separate filler. One 61.5 W × 24 D-inch enclosure spans x=37.825–42.95, z=15.4–17.4 ft. Use a standard nominal 48 × 96-inch SOLID single recessed panel French pair, two nominal 24-inch independently clickable leaves, brass knobs, outward 0–90 degrees and closed default. A 60-inch pair leaves inadequate assembly reserve here. Conceptual assembly reserve is 50 × 98 inches, with separate 6.75-inch side jamb/filler zones from the nominal opening (5.75 inches beyond the reserve). Interior width/rail 60 inches, depth 22.8 inches. Four illustrated coats, two shoe shelves, two seasonal shelves and cap remain; no extra capacity claimed. Center rod/shelf bracket and end rod supports are conceptual: verify spans, blocking, selected assembly and owner reach. East blind corner is not storage. West wall, east cubbies, south shoe tower and openings stay fixed.

**Access limits:** the nominal 48-inch doorway spans x=38.3875–42.3875 ft, with a 36-inch-deep approach south of the closed front. The 62.8-inch west-wall-to-bench aisle is unchanged. A 24-inch-wide person centered on the closet leaves only 18.25 inches to the empty bench; a seated user projecting 24 inches overlaps that standing envelope by 5.75 inches. Do not combine closet use with occupied north bench use or pass between a moving leaf and bench. Selected product fit, spans/fixings, reach and occupied circulation need professional review. Night-default Day/Night lighting and saved layouts remain unchanged; garage door display default is 90 degrees, not permission to prop a rated door open.

**Measured enclosure and sweeps:** case 61.5 × 24 × 105 inches, fitted to 108-inch ceiling. Clear depth is 23.28 inches from backing face to case front, 24 inches to closed overlay leaf rear; the 22.8-inch interior depth above is a conservative usable hanging allowance. Illustrated leaves measure 23.76 × 95.52 × 1.375 inches within nominal 24 × 96 envelopes. Full 1-degree constituent sweeps including knobs and own jambs clear fixed storage; minimum plan gap to bench 3.37 inches. All independent leaf/garage angle combinations retain conservative bounds gaps of at least 0.24 inch between French leaves and 50.64 inches to garage leaf. These static model checks do not approve occupied operation.

**Interior-door override:** ordinary door leaves match white trim #FAF9F5 with one tall recessed panel. The north closet French pair alone uses cabinet off-white #E6DECE. Earlier bifold studies below are historical. Verify the rated house/garage assembly before selecting a panelled product.

**Latest lighting control:** The Menu's Night lighting / Day lighting button now controls base brightness throughout the viewer, including Tour, floor changes and Reset. Night starts selected; reload returns to Night. Room spotlights and fixture controls remain separate. This supersedes older camera-specific brightness notes below without changing paint or layout.

**Default preview:** Whole floor and the ground-floor 2D plan now use the softer “lights off” base illumination (ambient 0.5, fill 250, exposure 0.75), including after Refresh/Reset. Island lights remain unchecked. Paint and materials are unchanged; room close-ups retain their local study lighting. This is preview lighting, not a physical all-fixtures switch.

**Current east-wall revision:** move the garage-side wall exactly 6 inches west, x=44.733333 to 44.233333 ft. Mudroom is now 6.733333 × 11.9 ft (80.8 inches wide); forward garage bay gains 6 inches to 135.2 inches. East cubbies and south shoe tower follow west with fitted trim, tile and baseboards; blind north return is 11.5 inches wide. Keep the 61.5 × 24-inch closet centered at (40.3875, 16.4), but shift only its 48 × 96-inch paired opening 4 inches west to x=38.054167–42.054167. West/east filler zones are 2.75/10.75 inches; the 50 × 98-inch conceptual reserve follows the opening. Wall-to-bench aisle is 56.8 inches, 56.05 past baseboard; conservative static passing strip is 30.3 × 60 inches. These dimensions supersede earlier centered-door and clearance claims on this page. Kitchen passage, entry/steps, storage sizes/order/heights and door defaults (French pair closed, garage leaf 90 degrees) remain unchanged. No occupied-operation or accessibility approval.

<a id="widened-kitchen-entry"></a>

### Kitchen entry: 36-inch finished clear opening

**Superseded October 27:** the owner now selects 30 inches finished clear for both kitchen passages. The mudroom entry returns to z = 21.675-24.175 ft, doorless with its 96-inch head. Preserve the current mudroom arrangement, including removal of west basket storage; do not restore earlier units. See the [current cooking-run revision](../../kitchen.html#current-cooking-run). Verify 30-inch occupied circulation and actual framing separately.

**Updated operating samples:** browser world-matrix bounds checked all constituent meshes, including handles, at 0–90 degrees in 1-degree steps: 273 leaf poses against 303 fixed meshes and all independent leaf-pose combinations, with no positive overlaps. Current minimum plan-axis bench gap is 1.37 inches for the closet and 16.98 inches through the garage-leaf sweep; garage leaf at its 90-degree display pose leaves 48.745 inches. These supersede earlier measured gaps above/below. Both closet leaves restored closed; garage leaf restored 90 degrees. Samples are not continuous-sweep, occupied-use or construction approval.

**Garage-entry trim:** use matching 2.5-inch stock casing legs on both faces of this service door only, with the shared 5.5-inch Craftsman head, bead, cap and 1/8-inch reveal. The cap clears the west wall by 0.525 inch; the previous wide cap overlapped it by 0.475 inch. Baseboards terminate at the narrower leg edges. Mudroom legs end on tile y=0.0405 ft; garage legs reach the intermediate tread y=-0.625 ft. A 36 × 4.2-inch finish saddle meets tile, 0.486 inch above structural datum. Keep the 36 × 96-inch opening, west hinge, inward swing, closed default and centered 48 × 11-inch tread. The upper finished rise becomes 7.986 inches versus the lower 7.5 inches: finished riser uniformity, landing, rated assembly/sill, drainage and fire separation require professional review. This is not operating approval.

The owner widened both circled kitchen passages to 36 inches finished clear, retaining doorless openings and nominal 8-foot heads. The mudroom opening spans z = 21.175-24.175 ft at wall x = 37.5; its refrigeration-side jamb stays fixed and its cooking-side jamb moves north 6 inches. Keep casing outside the clear width, without a new sill, threshold or door. Size rough framing separately for selected lining and finish thickness; verify structure, services, surveyed finishes and occupied circulation before construction.

The previously removed west basket tower and connecting return remain absent. Coat closet, tile and kitchen refrigeration stay fixed; the arrival study moves the garage opening/steps only. The [kitchen notes](../../kitchen.html#widened-kitchen-passages) list the shortened counter and standard-size cabinet changes.

| Element | Finish direction |
| --- | --- |
| Kitchen-side wall, north of the kitchen opening | Clear painted wall with restored baseboard. Entire basket tower and return removed, including backing, plinth, ceiling closure and associated trim. No replacement storage or basket capacity. |
| Cases, shelves, dividers, fitted returns and trim | Consistent warm off-white #E6DECE with eggshell/satin response, fine relief and 1/32-inch eased edges. No change to storage envelope or Day/Night lighting. |
| Recessed cubby and shelf backs | Matching warm off-white #E6DECE, including four vertical boards per exposed cubby section with modeled 1/8-inch joints. Dark script names remain in front. Panels stop at the seat/shelves; these are conceptual joinery details. |
| Coat-closet bifold | Matching warm off-white #E6DECE frames, surround and recessed panels; no exposed-oak insets remain. Confirm physical paint samples. |
| Garage-entry door | Matching warm off-white #E6DECE. Keep its inward-open pose, soft satin finish and gold hardware. |
| Built-in wall and ceiling fit | Matching site-fitted scribes/pack-outs close the former 2.7-inch north rear gap, 1.8-inch side gaps and 1.5-inch cubby-end gap. Cabinet tops remain 105 inches; matching 3-inch top infills meet the 108-inch ceiling, leaving no open perimeter or ceiling reveal. Remove baseboards behind the fitted runs; retain them on exposed wall. Scribes and infills add no storage capacity. Verify surveyed wall/ceiling levels, fixing and site fit. |
| Bench seat | Light warm-veined stone, reusing the existing kitchen quartz material. The old key/charging counter is removed with the west run; its replacement location remains unresolved. |
| West baskets | Removed; no purchased baskets specified for this wall. |
| Hooks and closet knobs | Existing satin gold; surrounding wall finish unchanged. |
| Realism and light | Rounded brass hardware, fixing screws, stepped cornices and muted fabrics remain. Local studio reflections give paint and brass a changing sheen; approximately 0.09 mm paint relief avoids a coarse plaster look. A side-positioned warm light and reduced uniform ambient fill show different panel orientations, with blurred shadows and contact shading. Shared house/kitchen materials and other view presets remain unchanged. These are illustrative studio reflections, not measured daylight, photographic realism or finish/product approval. |
| Latest brightness correction | The material-study lighting was still too bright. Reduce mudroom-only exposure from 1.05 to 0.75, spotlight from 190 to 120, ambient from 0.7 to 0.5 and studio fill from 400 to 250. Keep the selected warm ivory paint, satin response and fine texture; other view settings stay unchanged. |
| Floor | Large-format 24 × 48-inch rectified porcelain concept, matte/honed warm limestone look. Straight lay with long edges along the room; narrow, color-matched 1/16-inch grout is the visual target, subject to the selected tile and installer requirements. No groutless installation. |

This is a local design study, not selected paint, door or tile products. Check washable paint samples, remaining shelf loads and safe high access. For large tile, confirm wet-entry slip resistance, subfloor flatness, lippage, movement joints, minimum grout width and transition heights; porcelain alone does not establish a waterproof assembly.

<a id="needs"></a>

### Needs

- Five wood-backed cubbies, each with two gold hooks mounted on its side dividers and one full-height, floor-level shoe opening below the bench. No bottom shelf, lip or intermediate shelf.

- A proper enclosed 36-inch-wide, 24-inch-deep coat closet with a conventional side-to-side rod, lower shoe shelves and upper storage. A nominal 32 × 96-inch bifold door is shown closed, below the unchanged 105-inch case top; click/tap a leaf to fold the paired panels to the modeled 90-degree endpoint and back. Final builder door/frame/hardware selection remains open; verify actual folding geometry and clearances.

- Name the five cubbies, in order: Peter, Lila, Jacob, Ada and Lucas. Use decorative pale-gold script (#FFF0C8) directly on the deeper backing inside each cubby, not rectangular nameplates or shelf-edge tags. Peter gets a jacket and hat; Lila's corrected coat length is 48 inches; each child gets a jacket and backpack. Lower Lila's hooks to 66.6 inches, keeping the 0.6-inch hem gap above the 18-inch bench, and align every first shelf at 76.2 inches. Verify real clothing and hook reach.

- Hang outerwear sideways from the right side-panel hook, with the hanger loop actually meeting its tip. Each child's backpack hangs by its handle from the left hook, also sideways. Nothing is posed flat against the backing. Peter's hat stays on his upper shelf.

- Seven extra shoe-pair cells remain beside the cubbies, plus daily footwear under the bench and two coat-closet shelves. Use downloaded textured sneakers and rubber boots, not flat shoe blocks. Adult boots under the bench are 14 inches high; shelf boots are 11 inches high. High shelves are seasonal/adult storage, not children's daily retrieval.

- Space to charge vacuum cleaners.

- Durable, waterproof, and easy-to-clean flooring.

- Durable, washable wall finish behind the bench and hooks.

- Drop zone for keys, mail, bags, and sunglasses.

- Space for backpacks without blocking the walkway.

<a id="wants"></a>

### Wants

- Motion-sensor lighting.

<a id="pictures"></a>

### Pictures

**3D readability:** The contrast palette above replaces the single #AAA99A finish: darker matte backs reveal shelf edges and ivory/putty distinguishes the closet doors. The owner requires the garage-entry leaf to remain off-white, not green. Pale-gold names remain on transparent backgrounds. Retain the existing mudroom study light and soft shadows; other rooms and shared kitchen materials are unchanged. Inspect [Cubbies](../../floor-plan-3d.html?view=mudroom-cubbies) and [Coats + bins](../../floor-plan-3d.html?view=mudroom-storage). These are screen colors, not selected paint products or a verified lighting design; review real samples. Layout, fitted closures, stone/tile and door poses stay unchanged.

**Historical October 24 study:** The earlier photo-guided sage-greige and basket scheme is superseded by the October 26 removal and current off-white palette. Large-format flooring remains.

Use this as a style reference, with five cubbies and ten hooks. Keep the 90 × 18-inch bench and 18-inch seat height, full-depth upper dividers/shelves and unobstructed shoe openings. Case tops stay at 8 feet 9 inches; fitted matching infills close the former 3-inch ceiling gap. Scribed rear/end closures meet the finished walls rather than leaving freestanding-style gaps.

| Location | Storage |
| --- | --- |
| Garage-side wall | Five furnished cubbies with decorative names directly on their painted backs. Each shoe opening remains approximately 17.1 inches wide, 17.25 inches deep and 15.7 inches high above tile/grout. Gold hooks point inward from opposite side panels. Lila's coat is four feet long; all first shelves align and bench dimensions stay unchanged. |
| Middle of the north/back wall | Center the enclosed 36 × 24-inch coat closet at (41.1167, 16.4), facing into the room. Keep the transverse rod, standard bifold, shoes and upper storage. Its full front retains a 36-inch-deep clear approach. |
| Kitchen-side wall, before the opening | Clear wall/baseboard only. Both older shoe/bin storage and the later basket-and-return run are removed; no replacement storage or charging nook. |
| South end beside cubbies, nearest garage | An 18.72-inch-wide, 18-inch-deep full-height shoe tower follows Lucas. Seven larger pair cells; its front and top align with the cubby partitions. The north end of the bench meets the retained blind-corner closure without an open gap. |
| Back corners and top line | Retain two enclosed builder-fitted north-end returns, not counted as accessible storage. North/east trim joins the remaining closet and cubby storage at 105 inches; no west rail hangs over the cleared wall or across the doorway. |

The west-wall aisle remains 62.8 inches, 62.05 past baseboard; the fully open leaf leaves 54.745 inches to the bench. Leaf bottom stays 1/2 inch above tile/grout; actual rated gaps remain unresolved. House 0, intermediate tread -7.5 inches and garage -15 inches give TWO 7.5-inch rises, not one 15-inch riser. Tread x=38–42, z=27.075–27.991667 ft; only a 4.2-inch wall-thickness threshold remains at house level, x=38–41, z=26.725–27.075. No top landing or east return. Tread-to-BMW body gap is 49.85 inches; inter-vehicle mirror aisle stays 49.35 inches. The wider tread consumes 12 inches of east-side passage: use the direct south approach, not an assumed 36-inch east corridor. Tools remain on the north garage wall west of bikes. **No-top-landing concept is NOT code/operating approved.** Professional review must establish the selected garage rated assembly and any landing exception, inward swing, self-closing/latching, handrails/guards, occupied routes, threshold transition, supports, drainage and fire separation. West casing remains about 0.275 inch off the adjoining wall; verify framing. Do not hold a fire door open. See [parking constraints](../../garage.html#parking-and-access).

The **1 ft grid** renders above tile/grout, off by default, and remains depth-tested so furniture hides it. The [Cubbies view](../../floor-plan-3d.html?view=mudroom-cubbies) is front-on with a slight downward angle, keeping the decorative names readable inside the bays. Use the [coat-storage view](../../floor-plan-3d.html?view=mudroom-storage) to inspect the north closet and cleared west side.

Footwear assets: [Materials Variants Shoe](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe), copyright 2021 Shopify, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); the viewer uses a modified lightweight derivative (default material only, mesh simplified to about 2,000 triangles, 512 px textures) that is uniformly scaled, rotated and cloned. The unmodified original GLB is retained in the asset library. [Poly Haven Rubber Boots](https://polyhaven.com/a/rubber_boots) is CC0; clean left/right meshes are extracted for display. Clothing, hat and backpacks are custom visual concepts, not product assets or verified fit.

See [Coat storage](../../floor-plan-3d.html?view=mudroom-storage) for the inside-room view and [Mudroom](../../floor-plan-3d.html?view=mudroom) for the whole layout. Under-bench shoe openings target a 14 × 16 × 14-inch pair envelope; the seven remaining east-return cells target 14 × 16 × 12 inches. Former 22-extra-pair, 15-container and ten-basket totals no longer apply. Actual shoes, shelf loads and high access remain to verify. The two-step entry and provisional 15-inch level change still require architectural review.

![](../../assets/images/references/3c698a3103438008ae54c0c42092b86f.webp)
