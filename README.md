# ABU Fleet Twin — Fleet Operations Console (v1.4)

Static website: `index.html` + `map-data.js` (keep both together). No build step, no server needed.

## What's in it
- Live operations: two real floors to scale, KPIs, inspector, E-STOP
  - Entrance floor (giriş kat, 2. bodrum): stations S1–S8, hub C1–C3, top-up dock C4
  - Upper floor (1. bodrum): stations S9–S16, hub C5–C7, top-up dock C8
  - Floor buttons, a small live preview of the other floor, and the first kroki still selectable
- Up to 100 robots; each robot stays on its own floor (no elevator yet)
- Four charging policies on the same day: Simple, Smart, Cooperative (dock booking), AI engine (preview)
- Robots: MiR250, OTTO 100, TurtleBot3 (datasheets) and LF-300 (measured by the Antalya MTAL team)
- Analytics, saved days, robot library, stations page, project plan, Excel export

## Map (for teammates)
- `map-data.js` holds walls, rooms, paths, stations, docks and no-go zones of both floors, in metres. Origin: bottom-left corner of the drawing, x right, y up, same on both floors.
- `isFree(floor, x, y)` (floor 0 = entrance, 1 = upper) returns `{ ok, reason, room }`. Use it before placing a charger or robot.
- `addRobots(model, count, floor)` adds many robots; floor is `0`, `1` or `'both'`.
- Fleet entries are `[id, model, floor]`. Robots, chargers, stations and tasks need a `floor` field in the database.
- Dock and station positions are proposals until the team confirms them.

## Publish
- Netlify: open the site → Deploys → drag the `abu-fleet-twin` folder onto the box.
- GitHub: Add file → Upload files → drop `index.html`, `map-data.js` (and this README) → commit. If Netlify is linked to the repo, it redeploys by itself.

Needs internet for the fonts and the Excel library (cdnjs).
Settings and saved days are kept in each viewer's browser only.
