# Checking the model

The scripts need Node 20 or newer and Edge or Chrome. Set `HOME3D_BROWSER` to use
another browser. Run them from the repository root after building.

## Pictures

`scripts\pictures.cjs OUT.png SHOTS.json|- [--gpu]` makes one sheet, two pictures
per row. Six to twelve per sheet stay readable. Shot fields are described at the
top of the script. The common ones:

- `at` and `from`: what to look at and where the camera is, in plan feet. Add
  10.27 to z upstairs.
- `level`: "all", "0" (basement), "1" or "2". Use a floor level for anything indoors.
- `design`: start from a design in the Design list, such as "Red barn". Without it the pictures show Custom home, which the page opens with; "Blueprint" is the house as drawn. The furniture stays where the owner put it either way.
- `opt`, `colors`, `paint`, `dormer`, `look`: change the house first. They carry
  over to later shots. `opt` skips the panel's own handler, so after changing
  `columnStyle` add `"paint": { "columns": 0 }`.

- `walk`: `[x, y, floor, heading, pitch]`, angles in radians with 0 toward the rear and more to the right, seen by someone walking. `third` shows
  the person, `keys` and `ticks` walk first, for example
  `{"walk":[16.6,70,-1.9,0,0],"third":true,"keys":["KeyW"],"ticks":40}`. Add `at`
  and `from`, or `beside` (feet from the person), to watch from elsewhere.

Good views:

| What | at | from | Other |
|---|---|---|---|
| Porch | 12.5, 55.8, 3.7 | 8.5, 73, 5 | fov 42 |
| Front doors | 16.6, 52, 3 | 16.6, 70, 5 | |
| Garage doors | 44, 40, 2 | 40, 75, 5 | |
| Refrigerator and ovens | 35, 18, 3.5 | 33.5, 9.5, 5.5 | fov 70, level 1 |
| Sink wall | 31.5, 3, 1.5 | 28, 8, 6 | fov 50, level 1 |
| Prep kitchen | 51, 2, 1.5 | 47, 8, 6 | fov 65, level 1 |
| Workbench wall | 38.5, 22.4, 1.5 | 40, 36, 8 | fov 55, level 1 |
| Back storage | 52, 13.5, 1 | 47.5, 25, 11 | level 1 |
| First floor from above | 28, 24, 0 | 28, 30, 62 | fov 60, level 1 |
| Master bedroom | 9, 5, 12 | 9, 20, 24 | fov 60, level 2 |
| Master closet | 32, 8, 11 | 32, 20, 28 | fov 60, level 2 |
| Laundry | 44.5, 33, 13 | 43.5, 26, 16.5 | fov 75, level 2 |
| Second floor, right side | 43, 20, 13 | 43, 32, 40 | level 2 |

A camera inside a wall shows one flat color; move it into the room or above the
walls. Check both states of any option you touch, neighbors that could collide,
and the same thing close up and from the street.

The seven views in `architect-comments.html` and the Home page's picture show the default design. After the default or something visible outside changes, take them again, once after the last request, with
`node .github\skills\home-3d-model\scripts\site-views.cjs`, or only some, such as `2 4` for the two of the rear or `home` for the Home page's.

## Scripts in the page

`scripts\run.cjs SCRIPT.js|- [--gpu]` runs the body of an async function in the
page and prints what it passes to `done(...)`. `H` is `window.home3d`. Page errors
make it fail. This proves which sections a control redraws:

```powershell
@"
const ids = () => { const m = new Map(); H.scene.traverse((o) => { if (o.isMesh) m.set(o.parent.name + '|' + o.name, o.geometry.uuid); }); return m; };
const before = ids(); document.getElementById('doors').click(); const after = ids();
done([...new Set([...after].filter(([k, v]) => before.get(k) !== v).map(([k]) => k.split('|').at(-1).split(':')[0]))]);
"@ | node .github\skills\home-3d-model\scripts\run.cjs -
```

It prints `doors 1`, `garage doors` and `doors 2`. After a refactor that should
change nothing, compare each mesh's positions before and after.

For a walk, `H.setView('walk')`, then `H.walk.go(x, y, floor, heading, pitch)`, add
to `H.walk.keys` and call `H.walk.tick(0.03)` as often as needed; `H.walk.at` is the
result. Wait for `H.walk.person.ready()` with `--budget 900000` when the person
matters. To test the controller, replace `navigator.getGamepads`. After changing
walls, furniture or `solid.js`, flood fill from the driveway with `H.walk.step` or
`solid.free` and check that every room is reached.

## Traps

- In `run.cjs` the browser may draw only three or four frames in all. Reset buttons and designs rebuild at the next frame, so they can look broken. To give it frames, start the script with
  `window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16);` and wait 3 seconds before the first click.
- Headless time is simulated: durations read as 0 and animations barely run. To
  measure speed, serve the page to headless Edge without `--virtual-time-budget`, send
  the times back with `fetch`, and end with `gl.readPixels`. `H.renderer.info.render` gives
  triangles and draw calls, which vary less than times do. Run it twice; the graphics chip speeds up during the first.
- To time loading, use a real clock too, and measure to the first `renderer.render` of the scene. December 31, 2026, with the window open at 1600 by 1000: panel at 0.06 s, house at 1.0 to 1.4 s, the rest 2 to 3 s later. It was 3.1 s with nothing to see before.
- After changing `sight.js`, draw a few thousand random views with and without what it hides
  and compare the pixels. Include the far end of the backyard.
- `look()` animates the camera, so do not take a picture right after it.
- Faint light lines at joints come from software drawing. Try `--gpu` before
  fixing them.
- Read pixels in the same turn as `render`; the drawing buffer is not kept.
- The panel can hide a problem at other widths. Under 760 px it is a sheet at the
  bottom, 46vh tall.

## Tests

`node scripts\check-model.cjs quick` runs what a change is most likely to break, in about 15
seconds: `home-3d-page` opens the built page in the browser (any error fails it, and so does a
part that never appears or is wrongly left out), and `home-3d-settings`, `home-3d-designs` and
`home-3d-colors` check the choices. List new suites in `QUICK` only if they take a second or two.
Without names it runs everything, about 5 minutes, nearly all of it `home-3d-walking` and
`measurements`. That is for once a day or when the owner asks.

`page-notes`, `site-assets` and `preview-server` cover the page and its place on
the site. `agent-customization` covers these documents: names, frontmatter, scopes
and links.

`preview-server.cjs` serves exact files only; open `/home-3d/index.html`. The page
also works opened straight from disk.
