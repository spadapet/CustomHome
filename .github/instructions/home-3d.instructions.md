---
description: "Use when editing the 3D home in home-3d: its plan, roof, dormers, doors, furniture, colors, panel or build."
applyTo: "home-3d/src/**,home-3d/index.html"
---

# The 3D home

- Follow the [home-3d-model skill](../skills/home-3d-model/SKILL.md). Read its
  [design decisions](../skills/home-3d-model/references/design-decisions.md)
  before changing how something looks.
- Edit `home-3d/src` and run `node build.mjs` there. Never edit
  `home-3d/index.html` by hand; commit it with the source.
- Draw inside `B.section(name, inputs, draw)` and list every value the drawing
  uses in `inputs`. Keep sections small so controls update quickly.
- Add no explanatory text to the page. Keep labels short.
- Look at pictures of the result before calling it done. Then run only
  `node scripts/check-model.cjs quick`; the owner wants the other suites run once a
  day or when he asks.
- Do not change room notes or design references for this model unless asked.
- Commit locally on top. Never push, rebase or amend.
