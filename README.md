# Salomon Diei, personal site

Personal site of Salomon Diei, who researches AI agents and continual learning at the DICE Lab, KOREATECH. Live at <https://salomon.reinvent-labs.com>.

## Pages

1. `/` Home: header, research tile with the learning network animation, papers, projects, experience, writing, press, photography.
2. `/research` Research: the goal explained by a live learning loop animation, interests, papers and talks.
3. `/projects` Projects with screenshots.
4. `/blog` Writing, and `/blog/[slug]` for each post (Markdown in `content/blog`).
5. `/links` Link-in-bio page for social profiles, with its own minimal frame.
6. `/reading`, `/events`, `/gallery/apps` are older pages kept online but not in the dock.

`/about` redirects to `/`.

## Stack

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS v4 (used by `/links` and the older pages), `next/font` and `next/image`. The design system lives in `src/app/site.css` and is described in `DESIGN.md`.

## Where things are

```text
src/lib/site-data.ts          All home, research and projects content
src/lib/markdown.ts           Blog posts from content/blog
src/app/site.css              Design tokens and components
src/components/site/          SiteFrame, Dock, Reveal, SocialIcon, ProjectMark,
                              LearningNetwork (home tile), LearningLoop (research)
src/components/portfolio/     ThemeProvider, BlogNewsletterWidget, animations
```

To add a paper, project or role, edit `src/lib/site-data.ts`. To add a post, add a Markdown file in `content/blog/` with `title`, `date`, `description`, and optionally `coverImage`, `coverAlt`, `tags`, `published`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Checks:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

## Environment variables

| Name | Used by |
|------|---------|
| `BUTTONDOWN_API_KEY` | `/api/newsletter`, the newsletter signup under blog posts |

Keep it in `.env.local`, which is never committed.

## Deployment

Deployed on Vercel from the `main` branch. `next.config.js` holds the security headers and the `/about` redirect.
