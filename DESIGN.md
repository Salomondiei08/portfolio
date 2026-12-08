---
name: Salomon Diei
description: Personal research site. Quiet reading column, one dark research tile that moves.
colors:
  ink: "#16161a"
  page: "#fafafb"
  muted-ink: "#595963"
  rule: "#e6e6eb"
  soft: "#f1f1f4"
  tile: "#0b0d12"
  agents: "#7cc4ff"
  learning: "#7ee0a3"
  focus: "#4c8dff"
  ink-dark: "#ecedf1"
  page-dark: "#0c0d10"
  muted-ink-dark: "#9a9ca8"
  rule-dark: "#24262d"
  soft-dark: "#17191e"
  tile-dark: "#12161f"
typography:
  display:
    fontFamily: Schibsted Grotesk
    fontSize: 44px
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: -0.035em
  name:
    fontFamily: Schibsted Grotesk
    fontSize: 38px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.03em
  title:
    fontFamily: Schibsted Grotesk
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.32
  label:
    fontFamily: Schibsted Grotesk
    fontSize: 13.5px
    fontWeight: 600
  body:
    fontFamily: IBM Plex Sans
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.65
  article:
    fontFamily: IBM Plex Sans
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.75
  small:
    fontFamily: IBM Plex Sans
    fontSize: 14.5px
    fontWeight: 400
rounded:
  sm: 9px
  md: 11px
  lg: 16px
  xl: 24px
  full: 999px
spacing:
  column: 760px
  gutter: 20px
  section: 56px
  row: 11px
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.page}"
    rounded: "{rounded.md}"
    height: 40px
  button-soft:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: 40px
  research-tile:
    backgroundColor: "{colors.tile}"
    textColor: "#ffffff"
    rounded: "{rounded.xl}"
  dock:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.ink}"
    rounded: 22px
---

## Overview

A researcher's homepage that reads like a calm document, with one moving object: the dark research tile. Everything else is rows, rules and text. The tile and the research loop carry the only colour, blue for AI agents and green for continual learning, so the research topic is the thing the eye lands on.

## Colors

Neutral ink on an off-white page in light mode, and soft white on near-black in dark mode. Both themes are designed, not inverted. `agents` (blue) and `learning` (green) appear only inside the dark tile and the research loop, and in the tile legend. `focus` is the keyboard focus ring. Tokens live as CSS variables in `src/app/site.css`; the shadcn tokens in `globals.css` mirror the same palette for older pages.

## Typography

Schibsted Grotesk for the name, page titles, section labels and row titles. IBM Plex Sans for reading text. Both load through `next/font`, so there is no layout shift and no runtime request to Google. Display text reveals line by line once fonts are ready. Body text is 17 px, blog posts 18 px at about 68 characters per line. No reading text goes below 13.5 px. Headings use `text-wrap: balance` and paragraphs use `text-wrap: pretty`.

## Layout

One centred column, 760 px wide, 20 px side padding. Header: round portrait (92 px, 76 px on mobile), name, one-line description, social icon buttons and a Resume button. Sections are separated by 56 px and introduced by a small muted label with an optional link on the right. Lists are rows divided by hairline rules. A floating dock at the bottom replaces any header nav. At 700 px and below every grid becomes one column.

## Elevation & Depth

Flat. The only shadow is under the research tile in light mode and under the dock. In dark mode the tile uses a 1 px inset rule instead of a shadow.

## Shapes

Rounded rectangles everywhere: 9 to 11 px for buttons and logo marks, 16 px for screenshots, 24 px for the tile and the loop. The portrait is a circle. Chips and tags are pills.

## Components

`top` header, `tile` research tile with `LearningNetwork` canvas, `pub` paper row, `proj` project row with `mark` logo, `rows` list (experience, press, writing), `post-row`, `pcard` project card with screenshot, `loop` research explainer with `LearningLoop` canvas and four `step` captions, `viz` interactive article figure placed with `{{figure:name}}` (follows the page theme, with darker blue #1f66b8 and green #12804a on light cards for contrast), `cover scene` animated article header drawn by `PostScene` (one scene per post, picked with `animation:` in the frontmatter; the cover image stays for link previews), `dock` with `di` items and tooltips, `pill-btn`, `chips`, `site-footer`.

## Do's and Don'ts

1. Do keep the research wording exactly "AI agents and continual learning".
2. Do keep colour inside the tile and the loop; the rest stays neutral.
3. Do serve every image through `next/image`; never inline images as base64.
4. Do respect reduced motion: canvases draw a still frame and rows appear without rising.
5. Don't add Instagram anywhere on the site.
6. Don't bring back the sidebar, the chat widget, Futura or the green theme.
7. Don't use em dashes in headings or UI copy.
8. Don't let text drop below WCAG AA contrast, including the dimmed loop captions (currently 5.7:1).
