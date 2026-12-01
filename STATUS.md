# Status

## Current Focus
New site design is live in production (2026-12-01). Next: fixes from the model council review, ranked for AI research labs.

## Branch
`feat/research-redesign-20261130` (worktree `portfolio-redesign-20261130`), pushed. Production is deployed with the Vercel CLI (`vercel deploy` then `vercel promote`), not from `main`. A PR into `main` records the release.

## Done
1. Migrated off the sidebar shell, chat widget, Futura and the green theme.
2. Fonts through next/font (Schibsted Grotesk, IBM Plex Sans); all images through next/image.
3. Home, research, projects, writing and post pages rebuilt on `src/app/site.css`.
4. Research page explains the goal with the `LearningLoop` canvas.
5. About page removed; `/about` redirects to `/`.
6. DESIGN.md added (lint: 0 errors).
7. Writing: categories, EN/FR switch, English Hermes guide, captioned figures, animated header per article (`PostScene`).
8. Merged `feat/links-visit-analytics-20261118` (the live `/links` with Academy links and consented analytics) so the redesign deploy did not regress `/links`.
9. Deployed to production: https://salomon.reinvent-labs.com (deployment `portfolio-8v6riimrv`).
10. Enabled standard Vercel Web Analytics and added the collector to the production layout. Page-view URLs exclude queries and fragments. Existing `/links` consent and referral analytics are retained.
11. Updated the newsletter route to validate requests, preserve double opt-in, and keep provider response details out of logs. Tested the route and mobile signup UI against a local Buttondown stub.

## Next Steps
1. Council fixes: invisible "Open App" buttons on `/gallery/apps`, custom 404, per-page OG image and URL, prune sitemap and llms.txt, loop red sparks and freeze, section headings as h2, 44 px tap targets, JSON-LD fixes.
2. Owner decisions: KOREATECH and Sikili dates, "Now" line (open to what), keep or drop `/reading`, `/events`, `/gallery/apps`, hide the Transformers post, Instagram on `/links`.
3. Resume PDF is out of date (no publications, TourCI, 400+ stars, typos).
4. Verify Buttondown production credentials and a real double-opt-in signup.

## Blockers
None.

## Last Verified
2026-12-01: tsc, lint, `npm test` (14 pass), build green. Production: all main routes 200, `/about` 308 to `/`, `s.reinvent-labs.com` redirects to `/links`, no console errors or horizontal overflow at 1280 px and 390 px.
