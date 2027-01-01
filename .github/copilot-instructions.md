# CustomHome project guidance

This is a home-design study, not construction drawings. Read the current
[plan reference](../floor-plan-reference.md) and [design context](../design-context.md)
before changing a layout. The room notes in
[docs/page-notes](../docs/page-notes/) describe the owner's requirements. The site
itself is only Home, Appliances and Elevations; do not restore other pages.

The only 3D model is `home-3d/`, the interactive 3D elevation and floor plan. For
any work on it use the [home-3d-model skill](skills/home-3d-model/SKILL.md) and its
[design decisions](skills/home-3d-model/references/design-decisions.md). Its choices
apply only to it: do not carry them into the room notes, or the other way around,
unless the owner asks. The older furnished viewer (`floor-plan-3d.html`) was removed
December 28, 2026 at the owner's request; do not restore it. The room notes and design
references still describe that model's measurements.

For `home-3d` work, run only `node scripts\check-model.cjs quick` after a change, and
all suites once a day or when asked. Add one new local commit per request. Never push, rebase
or amend; the owner reviews first.

- Keep the viewer minimal and model-first. Add only UI needed for the owner's
  request; do not add unrequested banners, slogans, badges, explanatory panels,
  duplicate menus or links.
- Maximize model space and minimize visible text. Prefer one-word UI labels.
  Keep explanations out of the page; retain actionable warnings.
- The model uses feet.
- Keep cabinetry, fixtures, trim, floor elevations, visibility and inspection
  views consistent. A feature hidden by a camera or floor finish is not
  necessarily missing geometry.
- Always use standard cabinet sizes commonly available from most vendors.
  Fit fixed runs with separate fillers/scribes, not odd-width cabinet boxes.
  Appliance cutouts and mounting heights still require selected-product review.
  Keep the combi/steam oven and microwave low enough for the owner to reach;
  do not raise them without approval. Show the prep dishwasher with an exposed
  appliance front, not a cabinet panel concealing it.
- Never add wicker baskets, in any room; the owner does not use them. This
  includes rattan and woven ones. The chrome wire pull-out baskets in closets
  and the mud room are his choice and stay.
- Preserve the owner's default door poses after temporary swing checks.
  Keep the dining patio door closed by default; verify its sweep separately.
- All doors are 8 feet tall (96 inches) throughout the home. This owner
  requirement supersedes older 7-foot/84-inch door notes or model defaults.
  Keep wall openings, door leaves, frames, casing, schedules and room notes
  coordinated to the 8-foot door height when creating or updating doors.
- Keep the kitchen-to-mudroom opening fixed unless the owner changes that
  requirement. Use the latest room notes for other constraints and finishes;
  do not revive an earlier design from conversation history.
- Treat operating clearances, fire separation, structure, load capacity,
  guards and headroom as unresolved unless actually verified. Label storage-only
  and approval-required placements in the viewer as well as the notes.
- Update the affected room notes, plan reference and design context together.
  Distinguish measured model clearances from product or code approval.

Use [home-model-publishing](skills/home-model-publishing/SKILL.md) when publishing.
The [README](../README.md) has preview and validation commands.

For coordinated architecture, elevation and interior design work, select the
[House Design agent](agents/house-design.agent.md). It turns broad owner goals
into complete design studies while preserving the recorded constraints.

## Focused workflows

- Use [space planning](skills/home-space-planning/SKILL.md), adopted from
  Roomsmith, for floor plans, room furnishing and awkward placements: measured
  inventory, dimensioned layouts, occupied routes and source-level critique.
- Use [product research](skills/home-product-research/SKILL.md) for authoritative
  manufacturer dimensions, installation requirements, local rules and licenses.
- Select [Home Design Review](agents/home-design-review.agent.md) for a bounded,
  read-only consistency audit, or
  [Home Product Research](agents/home-product-research.agent.md) for sourced
  research without design edits. Do not delegate a simple lookup merely because
  an agent exists.
- File-scoped guidance covers [tests](instructions/model-tests.instructions.md),
  [design notes](instructions/design-documentation.instructions.md),
  [the 3D home](instructions/home-3d.instructions.md) and
  [SVG plans](instructions/svg-plan.instructions.md).
  Keep detailed procedures there rather than expanding always-on guidance.

Use Node.js 20 or newer and the existing dependency-free validation runner.
For customization-only changes, run the `agent-customization` suite and
`git diff --check`; a model preview is unnecessary unless the model
also changed. Commit or push only when requested.
