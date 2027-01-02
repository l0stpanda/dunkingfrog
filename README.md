# dunkingfrog

Personal blog for sports analytics projects, sports writing, and stories.
Built with React, TypeScript, Vite, and Tailwind CSS.

## Run it

Needs Node.js 22.12 or newer.

```
npm install
npm run dev      # local site with live reload
npm run build    # production files in dist/
npm run preview  # serve the production build locally
npm run typecheck  # check types only (build does this too)
```

## Add a post

Paste a Markdown file (straight from Obsidian is fine) into a folder under `src/content/`:
`sports-writing` or `stories`. The file name becomes the title and the
URL: `src/content/stories/My Story.md` appears at `/stories/my-story`.

To set more, put this at the very top of the file. Every line is optional:

```
---
title: "A different title"
date: 2026-12-26
summary: One line shown in lists.
photo: chart.png
---
```

A section says "Coming soon" until it has a post.
Posts sort by date, newest first. Posts without a date go last, so add one to most posts.
Put quotes around a title that contains a colon.

- `photo` is the picture on the post's card and at the top of the post, from
  `public/images/`. Without one, the post uses its section's photo.
- Images: put the files in `public/images/`. `![[chart.png]]` and `![](chart.png)` both find them.
- `==highlights==`, callouts, math, task lists, tables and footnotes work.
- `[[links]]` to other notes show as plain text.
- `%%comments%%` are hidden on the page but still in the file, so delete anything private
  before you commit.

## Change things

| What | Where |
| --- | --- |
| Site name, sections | `src/site.ts` |
| Fonts, colors, corners, buttons | `src/design.css` (rules in `DESIGN.md`, live at `/design`) |
| Header and menu, footer | `menu` in `src/site.ts`, `src/components/Footer.tsx` |
| Photo at the top of each page | `src/components/Hero.tsx`; project photos are set in `src/projects/index.ts` |
| Landing page | `src/pages/Home.tsx` |
| Section photos | the `photo` lines in `src/site.ts`, with the files in `public/landing/` |
| Other pages | `src/pages/` |

To add a section, add it to `src/site.ts` and create a folder with the same slug in `src/content/`.

## Deploy to Vercel

Import the GitHub repo in Vercel and deploy. It detects Vite, so the default settings work.
`vercel.json` sends every page URL to the app, so refreshing `/stories` works.

## Projects

Interactive projects are listed in `src/projects/index.ts` and appear on the Analytics page.
Each has a folder in `src/projects/`.
To add one, create `src/projects/my-project/Page.tsx` and add it to that list.

This repo only holds the website and the results each project exports. The data, notebooks and
models live elsewhere:

| Project | Data, notebooks and models | What the site reads |
| --- | --- | --- |
| Doom Score | https://github.com/l0stpanda/sports-analytics-portfolio, `projects/doom_score` (first version with Adam and Leo) | `public/doom-score/data/` |
| Behind the Plate | the same repo, `projects/pitch_prediction` | `public/projects/behind-the-plate/model.json`, `src/projects/behind-the-plate/players.json` |
| Offensive Archetypes | the same repo, `projects/shot_archetypes` | `src/projects/offensive-archetypes/players.json` |
| NBA Standings Pool | no model | Supabase and ESPN |

To update Doom Score, Behind the Plate and Offensive Archetypes, run `sports refresh` in the portfolio repo. It
collects new data, retrains, writes the files above and runs this site's checks. Then commit and push here.

If the inputs in `projects/pitch_prediction/features.py` change, change `buildFeatureVector` in
`src/projects/behind-the-plate/pitchPredictor.ts` to match. The tests fail if they differ.

Everything in `public/` is visible to anyone.

## Supabase

Only the NBA standings pool needs it. Setup steps are in `supabase/README.md`.
