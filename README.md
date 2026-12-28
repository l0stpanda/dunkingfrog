# dunkingfrog

Personal blog for sports analytics projects, sports writing, stories, and general writing.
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

Create a Markdown file in the matching folder under `src/content/`. The filename becomes the URL:
`src/content/stories/my-story.md` appears at `/stories/my-story`.

```
---
title: "My story"
date: 2026-12-26
summary: Optional line shown in lists.
---

Write here.
```

`title` and `date` are required. Put quotes around a title that contains a colon.
Images go in `public/` and are linked as `![Alt text](/image.png)`.

## Change things

| What | Where |
| --- | --- |
| Site name, tagline, sections | `src/site.ts` |
| Colors (dark and light) | `src/index.css` |
| Header, menu, footer | `src/components/Layout.tsx` |
| Landing page | `src/pages/Home.tsx` |
| Other pages | `src/pages/` |

To add a section, add it to `src/site.ts` and create a folder with the same slug in `src/content/`.

## Python

Python projects live in `python/`, one folder each. See `python/README.md`.
The site itself does not need Python.

## Deploy to Vercel

Import the GitHub repo in Vercel and deploy. It detects Vite, so the default settings work.
`vercel.json` sends every page URL to the app, so refreshing `/stories` works.

## Supabase (only if a project needs it)

Posts are Markdown files and need no database. When a project does need one:

1. Run `npm install @supabase/supabase-js`.
2. Copy `.env.example` to `.env.local` and fill in the URL and publishable key from Supabase.
3. Add the same two variables in Vercel, then redeploy. Vite reads them at build time.
4. Create `src/lib/supabase.ts`:

```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
```

Turn on Row Level Security for every table: the publishable key is public, so those rules
are what protect your data. Never put a secret or `service_role` key in this app.
