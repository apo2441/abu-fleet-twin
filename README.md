# ABU Fleet Twin — Fleet Operations Console (v1.5)

Website: `index.html` + `map-data.js` (keep both together). It also works without a server; the optional AI model needs one Netlify function.

## What's in it
- Live operations: two real floors to scale, KPIs, inspector, E-STOP
  - Entrance floor (giriş kat, 2. bodrum): stations S1–S8, hub C1–C3, top-up dock C4
  - Upper floor (1. bodrum): stations S9–S16, hub C5–C7, top-up dock C8
  - Floor buttons, a small live preview of the other floor, and the first kroki still selectable
- Up to 100 robots; each robot stays on its own floor (no elevator yet)
- Four charging policies on the same day: Simple, Smart, Cooperative (dock booking), AI engine (preview)
- Robots: MiR250, OTTO 100, TurtleBot3 (datasheets) and LF-300 (measured by the Antalya MTAL team)
- Out-of-service windows: asked before each day, or from the Tools menu; the robot leaves and comes back by itself
- AI assistant (Turkish and English): bottleneck scenario, minimum number of robots, docks, robots, tasks, scenarios; always shows the plan before Apply
- Analytics, saved days, robot library, stations page, project plan, Excel export

## Map (for teammates)
- `map-data.js` holds walls, rooms, paths, stations, docks and no-go zones of both floors, in metres. Origin: bottom-left corner of the drawing, x right, y up, same on both floors.
- `isFree(floor, x, y)` (floor 0 = entrance, 1 = upper) returns `{ ok, reason, room }`. Use it before placing a charger or robot.
- `addRobots(model, count, floor)` adds many robots; floor is `0`, `1` or `'both'`.
- Fleet entries are `[id, model, floor]`. Robots, chargers, stations and tasks need a `floor` field in the database.
- Dock and station positions are proposals until the team confirms them.

## Shared functions (for teammates)
- `ACTIONS` in `index.html` is the one list of changes (addRobots, moveRobot, addCharger, moveCharger, removeCharger, addTasks, setRepair, saveScenario ...). The editor should call the same entries: `ACTIONS.moveCharger.check(args)` returns '' or the reason it is not possible, then `applyActions([{ type: 'moveCharger', id: 'C4', near: 'S5' }])`.
- `setRepair(robot, 'HH:MM', 'HH:MM', reason)` returns `{ ok, reason }`. A robot in repair has `state === 'repair'`: give it no tasks.
- `openChat(); askAssistant(text)` is for the "Ask AI" button on the Days page.
- For Emir to connect: `state.repairs`, `saveScenario` / `scenarios()`, `state.tasks`. They are kept in the browser until Supabase is ready.
- For Öykü to connect: `state.tasks` is only a number and `minRobots(n)` counts one station trip as one task. Replace both with the real task list.

## AI model (optional)
`netlify/functions/assistant.mts` calls a Claude model. It needs a deploy that builds the repo (GitHub linked to Netlify), not drag-and-drop. Netlify AI Gateway gives it a key on credit-based plans; otherwise set `ANTHROPIC_API_KEY` in the Netlify project settings. Never put a key in this repo. Without it the assistant uses its built-in commands.

## Publish
- Netlify: open the site → Deploys → drag the `abu-fleet-twin` folder onto the box.
- GitHub: Add file → Upload files → drop `index.html`, `map-data.js` (and this README) → commit. If Netlify is linked to the repo, it redeploys by itself.

Needs internet for the fonts and the Excel library (cdnjs).
Settings and saved days are kept in each viewer's browser only.
