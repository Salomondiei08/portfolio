# Status

## Current Focus
Articles: French versions, share cards, new figures and rewrites are live in production (2026-12-08). Next: check a share preview on LinkedIn and X, then the council fixes below.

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

14. Replaced the KOREATECH favicon in the homepage experience row with the university’s [official shield](https://www.koreatech.ac.kr/menu.es?mid=a10101030100).

15. Verified the portfolio URL-prefix property in Google Search Console under Reinvent-Labs and submitted its sitemap.

16. Published "When should an AI agent search its memory twice?" (`/blog/when-should-an-agent-search-twice`) with four interactive SQE figures, placed with `{{figure:name}}` markers. Facts checked against the paper and seed-42 data.

17. 2026-12-08: French version of every article (SQE, China, compiler, transformers; Hermes already had one). Figures take the article language. Generated 1200x630 share card per article at `/og/<slug>` (`src/app/og/[slug]/route.tsx`, fonts and cropped covers in `src/app/og/`). SQE article has a `memory` header scene. Transformers guide rewritten with four figures (`attn-explorer`, `attn-math`, `attn-heads`, `attn-position`); compiler article rewritten with `ccc-numbers` and `ccc-tries`. China photos matched to their captions and text rewritten.

## Next Steps
0. Check a share preview for one article in LinkedIn Post Inspector and on X (needs the owner's login).
1. Council fixes: invisible "Open App" buttons on `/gallery/apps`, custom 404, per-page OG image and URL, prune sitemap and llms.txt, loop red sparks and freeze, section headings as h2, 44 px tap targets, JSON-LD fixes.
2. Owner decisions: KOREATECH and Sikili dates, "Now" line (open to what), keep or drop `/reading`, `/events`, `/gallery/apps`, hide the Transformers post.
3. Resume PDF is out of date (no publications, TourCI, 400+ stars, typos).
4. Add the Buttondown production API key and verify a real double-opt-in signup.
5. Review indexing and search performance in Search Console once reports populate.

## Blockers
Buttondown signups require the production `BUTTONDOWN_API_KEY`. No key was received through the private prompt.

## Last Verified
2026-12-08: Vercel deployment `dpl_8QR3ozwriBxBDD7ZxzqSRCpaRQNS` serves `756a0f8` in production. All 11 article URLs, `/`, `/blog`, `/research`, `/links` return 200; `/og/<slug>` returns image/png and is the og:image and twitter:image of each article; hreflang links EN and FR. Live Chrome check at 320, 390 and 1280 px: no console errors, no horizontal overflow. `vercel promote` needs `--scope salomondiei08s-projects`. Previous deployment: `dpl_E9T19pJouYugXrLzX68ZMJdpJDm7`.

2026-12-08: tsc, lint, `npm test` (15 pass) and `next build` green; 11 share cards prerendered and served as image/png locally. Local production server in Chrome: no console errors, no horizontal overflow on the transformers, compiler, SQE, China and French SQE articles at 320, 390, 760 and 1280 px; every figure captured and checked in EN and FR. Light theme not checked in screenshots.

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

2026-12-06: Restored the prior production deployment
`dpl_9BwDeYvLnEkCthqzfyh3UE63w1we` after the owner clarified that the
request covered the CV only. Verified the homepage and original résumé
return HTTP 200 and the new CV URL returns HTTP 404 on the public domain.
The updated CV was delivered separately from the website.

2026-12-06: Vercel deployment `dpl_5Z2ng7U4kiAvmXNVubXmC2gmKnqP` serves
`ae50a12`. The live Experience row loads the university’s official shield
at 320 px and 1440 px in both themes. The served PNG matches the source
asset byte for byte. Build, lint, typecheck, and all 14 tests passed.
Previous deployment: `dpl_9BwDeYvLnEkCthqzfyh3UE63w1we`.

2026-12-07: Vercel deployment `dpl_DhSaB8AjjrWLbKLFH1uEYguJPAod` serves
`d65abdc`. The public HTML verification file matched the downloaded file.
Search Console confirmed ownership and processed `/sitemap.xml` successfully,
discovering 13 pages. Indexing and performance reports were still processing.
Vercel build, lint, typecheck, and all 14 tests passed.
Previous deployment: `dpl_5Z2ng7U4kiAvmXNVubXmC2gmKnqP`.

2026-12-07: Vercel deployment `portfolio-qv24cx4w6` serves `58afbe3`. The SQE
article returns 200, renders 4 figures, is in the sitemap and on `/blog`. All
four figures pass click-through checks on production at 1280 px and 360 px with
no console errors, no horizontal overflow and no buttons under 44 px.

2026-12-07: Vercel deployment `portfolio-8z324ly8h` serves the theme-following
SQE figures, cover and memory diagram. Figures pass click-through checks on
production at 1280 px and 360 px; checked light and dark locally.
