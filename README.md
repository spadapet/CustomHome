# CustomHome

A home-design study: a small site and an interactive 3D model of the house. Dimensions
and arrangements are conceptual, not construction drawings or code approval.

## Project layout

```text
index.html, appliances.html, elevations.html   The site
home-3d/              Interactive 3D elevation and floor plan, one self-contained page
  src/                Its source and build script
architect-comments.html  Comments on the architect's drawings, one self-contained page shared by link
architect-comments-save.js  The jsonbin.io bin and Access Key for that page's Done checkboxes
kids-room-options.html   Earlier comparison of kids' room layouts, not linked from the site
assets/
  css/, js/           Site styles and scripts
  documents/          Reference PDFs
  images/             Elevations, plans, rooms and inspiration
  videos/             Walkthrough video, poster and captions
docs/                 Room requirements, product inventory and credits
scripts/              Test runner and walkthrough music
tests/                Regression tests
```

## Interactive 3D elevation and floor plan

[`home-3d/index.html`](home-3d/index.html) is built from `home-3d/src/` and
works offline. Edit the source, not the built page, then rebuild:

```powershell
cd .\home-3d\src
npm install
npm run build
```

The [home-3d-model skill](.github/skills/home-3d-model/SKILL.md) explains how it
works, what was decided and how to check changes.

## Pages

The site has three pages: [Home](index.html), [Appliances](appliances.html) and
[Elevations](elevations.html). The three floor plans on Home are drawn from the 3D model by its build. The other room and topic
pages were removed December 28, 2026. Their requirements and sources stay in
[`docs/page-notes/`](docs/page-notes/). Capture provenance is in
[`assets/images/rooms/`](assets/images/rooms/README.md).

## Preview

Use Node.js 20 or newer. No package installation is needed.

```powershell
node .\preview-server.cjs
```

Open [the site](http://127.0.0.1:4173/). The preview is read-only.

## Walkthrough video

The [4:03 walkthrough](assets/videos/whole-house-walkthrough.mp4) was recorded October 25,
2026 from the older furnished viewer, which was removed December 28, 2026 with its models.
It is no longer linked from the site and does not show the current design. See the
[model credits](docs/model-credits.md). To regenerate its original soundtrack:

```powershell
python .\scripts\generate-walkthrough-music.py C:\temp\walkthrough-music.wav
```

## Check changes

```powershell
node .\scripts\check-model.cjs
```

This runs every suite and takes about 5 minutes. For a quick check of the 3D home (about 15 seconds), or
a focused one, append `quick` or suite names:

```powershell
node .\scripts\check-model.cjs quick
node .\scripts\check-model.cjs page-notes measurements
```

The runner checks JavaScript syntax and reports test counts. Suites that measure the 3D
model need `npm install` in `home-3d/src` and are skipped without it. Tests alone do not
establish product fit, structural capacity or safe occupied use.

## Design and maintenance

- [Cabinet, window and related product inventory: sizes, sources and selection status](docs/product-inventory.md)
- [Current plan, dimensions and constraints](floor-plan-reference.md)
- [Design context and owner decisions](design-context.md)
- [Room requirements and sources](docs/page-notes/)
- [3D model credits](docs/model-credits.md)
- [Project instructions](.github/copilot-instructions.md)
- [Guidance for other AI agents](AGENTS.md)
- [3D home skill](.github/skills/home-3d-model/SKILL.md)
- [Publishing skill](.github/skills/home-model-publishing/SKILL.md)

### Copilot workflows

Repository-local customizations live under `.github`; they do not install
packages or run automatically in the background.

| Customization | Use |
|---|---|
| [House Design](.github/agents/house-design.agent.md) | Implement coordinated architecture and interior design studies |
| [Home Design Review](.github/agents/home-design-review.agent.md) | Read-only review of owner constraints, coordination and evidence gaps |
| [Home Product Research](.github/agents/home-product-research.agent.md) | Read-only research using current manufacturer and authority sources |
| [3D home](.github/skills/home-3d-model/SKILL.md) | Change and check the interactive model in `home-3d`, with its design decisions and picture scripts |
| [Space planning](.github/skills/home-space-planning/SKILL.md) | Adopted Roomsmith workflow for dimensioned furniture layouts, circulation and design critique |
| [Product research](.github/skills/home-product-research/SKILL.md) | Product fit, installation limits, source dates and asset provenance |

Select an agent from the agent picker for its role. Skills can be selected with
`/` in supporting clients or loaded when their descriptions match the task.
File-specific instructions apply to
[tests](.github/instructions/model-tests.instructions.md),
[the 3D home](.github/instructions/home-3d.instructions.md),
[SVG plans](.github/instructions/svg-plan.instructions.md) and
[design documentation](.github/instructions/design-documentation.instructions.md).
Research and review roles do not authorize design changes or publication.

The space-planning skill adapts the MIT-licensed
[Roomsmith](https://github.com/Rumeasiyan/roomsmith) workflow, with a pinned
source revision and the upstream license included in the skill folder.

After changing customizations:

```powershell
node .\scripts\check-model.cjs agent-customization
git diff --check
```

Update affected room notes and the two design references with model changes.
Publish only when requested, preserving unrelated local files and the remote
branch's existing work.
