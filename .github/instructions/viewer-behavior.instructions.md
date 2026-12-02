---
description: "Use when editing the furnished Three.js viewer, camera presets, floor switching, lighting modes, tours, interaction controls, accessibility or render performance."
applyTo: "assets/js/floor-plan-3d.js,floor-plan-3d.html,assets/css/floor-plan-3d.css"
---

# Model-first viewer behavior

- Follow [project guidance](../copilot-instructions.md) and
  [browser verification](../skills/home-model-verification/SKILL.md).
  Keep the viewer minimal and model-first; reuse existing navigation and
  status elements. Do not restore Video, Can lights, Furniture, Visibility or Notes controls.
  Detailed requirements belong in linked room pages and Markdown.
  No unrequested banners, slogans, badges, duplicate
  menus, explanatory panels or automatically opened notes.
- Owner preference: maximize model real estate. Use one-word control/metric
  labels where clear (Windows, Area, Size, Dimensions). Keep the live
  window count visible without scrolling past descriptive text; put count
  breakdowns, measurement qualifiers and detailed lists in tooltips or closed
  optional details. Preserve units, accessible names and actionable warnings.
- Keep first- and second-floor area totals visible beside Area, labeled 1st
  and 2nd with sq ft units. Area remains the combined total; all three update
  from the resolved floor geometry, not hardcoded values.
- Trace existing control/state helpers before adding handlers. Keep pointer,
  keyboard, accessible labels and pressed/expanded state consistent. Use
  screen-reader-only feedback for nonessential interaction status; keep errors
  and actionable safety limits explicit.
- Preserve saved layout loading and floor associations. Failed requests must
  identify the affected resource; do not mask errors with an empty layout.
- Keep the model furnished without a furniture visibility toggle. Preserve
  existing floor switching, structural previews and inspection-view hiding.
- Preserve requested starting door poses. Check complete motion separately;
  the dining patio door starts closed and closes on camera changes, while a
  same-view resize preserves its chosen pose. Do not generalize its special
  restoration rule to every cabinet or door.
- Test ground/upstairs/exterior, 2D and relevant inspection views. Restore
  foreground objects and remaining lights after temporary
  hiding; do not fix occlusion by deleting required geometry.
- Preserve Day/Night choice across views, tours and Reset. Reload starts in
  Night with Night checked. Both 2D plans default to dimensions on; preserve
  manual choices and explicit dimensions=0/1 links. Treat visible glow and
  actual light sources as separate checks.
- Indoor ceiling fixtures, their light sources and island pendants are
  omitted until the owner requests them again. Preserve wall sconces,
  under-cabinet/hood, bathroom night, stair and outdoor lighting.
- Keep rendering event-driven, coalesce orbit updates, avoid unnecessary buffer
  reallocations, and restore full stationary quality after interaction.
  Do not add an unconditional animation loop to fix a missed render.
- Inspect constituent world-space geometry for clearance claims; metadata and
  camera framing alone are insufficient. Never leave production debug globals
  or temporary scene instrumentation in the viewer.
