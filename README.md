# ABU Fleet Twin — Fleet Operations Console (v1.1)

Static website, one file. No build step, no server needed.

## What's in it
- Live operations: lower-floor map (Maltepe kroki) with task stations S1–S8, charging hub C1–C3 and the proposed C4 dock, KPIs, inspector, E-STOP
- Four charging policies on the same day: Simple, Smart, Cooperative (dock booking), AI engine (preview)
- Robots: MiR250, OTTO 100, TurtleBot3 (datasheets) and LF-300 (measured by the Antalya MTAL team)
- Analytics, saved days, robot library, stations page, project plan, Excel export

## Publish
- Netlify: open the site → Deploys → drag the `abu-fleet-twin` folder onto the box.
- GitHub: Add file → Upload files → drop `index.html` (and this README) → commit. If Netlify is linked to the repo, it redeploys by itself.

Needs internet for the fonts and the Excel library (cdnjs).
Settings and saved days are kept in each viewer's browser only.
