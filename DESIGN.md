# Design system

Everything lives in `src/design.css`. Open `/design` on the site to see it all (the page is not in the menu).

## Rules

1. **Two typefaces.** Josefin Sans (`font-title`), bold and uppercase, for titles and headings. Source Sans (the default) for everything else, including the menu, buttons and stats. Math in posts uses KaTeX's own symbols.
2. **One text color.** Headings, labels and links are `text-ink` or `text-muted`. `accent` is for borders and fills, never text.
3. **Torn or sharp.** Photos and sections have torn paper edges. Buttons, inputs and panels have square corners. Only dots, spinners and logos are round.
4. **One button.** Use the `btn` class on a `<button>` or `<Link>`.
5. **Four papers, lightest to darkest.** `tone-1` (clean, spare), `tone-2` (cream, the default), `tone-3` (kraft), `tone-4` (forest). Write `tone-3 bg-page text-ink` on the container. Going down a page, papers only get darker.
6. **Named colors only.** Use `bg-page`, `text-ink`, `border-line` and so on. They change with the tone and with light mode. Data colors in charts are one exception. `bg-clay`, `bg-moss` and `bg-fibre` are the other: scraps of paper used only as decoration.

## Parts

| Part | File |
| --- | --- |
| Home collage | `src/components/HomeHero.tsx` (picture: `public/paper/hero.webp`) |
| Top of every other page | `src/components/Hero.tsx` |
| Torn photos, scraps and section edges | `src/components/Torn.tsx` |
| Photo cards (sections, projects and posts) | `src/components/PhotoCards.tsx` |
| Menu and its sliding marker | `src/components/MainMenu.tsx` |
| Section heading | `src/components/Heading.tsx` |
| Dark mode switch | `src/components/ThemeToggle.tsx` |
| Post lists | `src/components/PostList.tsx` |
| Box for a project's content | the `panel` class |
| Player search box | `src/projects/PlayerSelect.tsx` |

Doom Score's toolbar and text use the site colors, but its charts and team pages keep their own black (dark mode) or white (light mode) ground. Its styles are in `src/projects/doom-score/index.css`, all inside `.doom` so they can't reach the rest of the site.
