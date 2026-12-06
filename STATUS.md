# Status

## Current Focus
Research laboratory applications. Lead with the SQE paper, reproducibility materials, Google Scholar, and academic CV.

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

12. Restored the SQE page and matching PDF, linked them from the homepage and Research, made Google Scholar visible in the homepage header, and removed Instagram from the bio page. Added academic citation tags and restored crawler access to page resources.

13. Added the verified arXiv record for SQE, `2611.40323`, to the homepage, Research, and the publication page and citation.

14. Reordered the homepage and research page to surface publications, reproducibility links, and the academic CV. Aligned KOREATECH and Sikili dates to the supplied CV and verified the advisor’s preferred spelling with DICE Lab.

## Next Steps
1. Council fixes: invisible "Open App" buttons on `/gallery/apps`, custom 404, per-page OG image and URL, prune sitemap and llms.txt, loop red sparks and freeze, section headings as h2, 44 px tap targets, JSON-LD fixes.
2. Owner decisions: "Now" line (open to what), keep or drop `/reading`, `/events`, `/gallery/apps`, hide the Transformers post.
3. Add the Buttondown production API key and verify a real double-opt-in signup.
4. Use Search Console to check indexing once property access is available.

## Blockers
Buttondown signups require the production `BUTTONDOWN_API_KEY`. No key was received through the private prompt.

## Last Verified
2026-12-01: tsc, lint, `npm test` (14 pass), build green. Production: all main routes 200, `/about` 308 to `/`, `s.reinvent-labs.com` redirects to `/links`, no console errors or horizontal overflow at 1280 px and 390 px.

2026-12-01: Vercel deployment `dpl_FwnoxJ1KTr5ZYJJC1xHDLFNxNPEu` runs
`b4a0be7`. Verified accepted analytics page views on `/`, `/research`,
`/projects`, an article, and `/links`, plus client-side navigation. The
analytics payload omitted the test query string and fragment. Newsletter
input validation returned HTTP 400 in production and a valid-shaped request
returned HTTP 503 because the production key is missing. Local mocked API and
mobile form checks passed. Previous deployment: `dpl_FdjC1jFupsS3vyVjyJ3n4f3LSy4A`.

2026-12-01: Vercel deployment `dpl_2GSQfBVzjz3FExb7nYWgV3XWrnZk` runs
`44c4caf`. Verified all 13 sitemap URLs, canonical URLs, Google Scholar links,
the restored SQE citation tags and byte-identical PDF, crawler access, and
the absence of Instagram links on the updated pages. Local and production
Chrome checks passed at 320, 390, and 1280 px in both themes. Search ranking
and recrawl are pending. Previous deployment: `dpl_FwnoxJ1KTr5ZYJJC1xHDLFNxNPEu`.

2026-12-01: Vercel deployment `dpl_9BwDeYvLnEkCthqzfyh3UE63w1we` serves
`728e20b`. Verified the public arXiv link on the homepage, Research, and
the SQE paper page. The paper page includes the arXiv identifier in its
citation and structured data. Vercel build, local typecheck, lint, and all
14 tests passed. Previous deployment: `dpl_2GSQfBVzjz3FExb7nYWgV3XWrnZk`.

2026-12-06: Vercel deployment `dpl_7kRrgCoxZudH27tCwSAvDCwxJiK6` serves
`1115142` on the public domain. Verified Home, Research, and Projects at
320, 390, and 1440 px in both themes. The public CV matches the reviewed
one-page PDF, the previous CV URL redirects, and the SQE arXiv and Google
Scholar links are visible. Build, typecheck, lint, and all 14 tests passed.
Previous deployment: `dpl_9BwDeYvLnEkCthqzfyh3UE63w1we`.
