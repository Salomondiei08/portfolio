# Status

## Current Focus
New site design: single reading column, floating dock, research tile on home, learning loop on /research.

## Branch
`feat/research-redesign-20261130` (worktree `portfolio-redesign-20261130`), not pushed.

## Done
1. Migrated off the sidebar shell, chat widget, Futura and the green theme.
2. Fonts through next/font (Schibsted Grotesk, IBM Plex Sans); all images through next/image.
3. Home, research, projects, writing and post pages rebuilt on `src/app/site.css`.
4. Research page explains the goal with the `LearningLoop` canvas.
5. About page removed; `/about` redirects to `/`.
6. DESIGN.md added (lint: 0 errors).

## Next Steps
1. Decide whether `/reading`, `/events` and `/gallery/apps` stay (they still use the older card components).
2. Confirm the KOREATECH start date (site says 2024, ORCID says 2025-08).
3. Review in the browser, then push and open a PR into main.

## Blockers
None.

## Last Verified
2026-11-30: `npx tsc --noEmit`, `npm run lint`, `npm test` (4 pass), `npm run build` all green; screenshots at 1280 px and 390 px, no horizontal overflow, no console errors.
