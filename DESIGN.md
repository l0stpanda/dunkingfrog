# Design system

Everything lives in `src/design.css`. Open `/design` on the site to see it all (the page is not in the menu).

## Rules

1. **Three typefaces.** Quicksand (`font-title`) for titles and headings. Source Sans (the default) for everything else, including the menu, buttons and stats. Montserrat (`font-ghost`) only for the faded background words. Math in posts uses KaTeX's own symbols.
2. **One letter spacing.** Uppercase text uses `tracking-title`.
3. **Sharp corners.** Buttons, inputs and cards have no rounding. Only dots, spinners and logos are round.
4. **One button.** Use the `btn` class on a `<button>` or `<Link>`.
5. **Four tones, lightest to darkest.** Each container is one solid color: `tone-1` (Pale Jade), `tone-2` (Mossy Green, the default), `tone-3` (Forest Canopy), `tone-4` (Embered Earth). Write `tone-3 bg-page text-ink` on the container. Going down a page, tones only get darker.
6. **Named colors only.** Use `bg-page`, `text-ink`, `border-line` and so on. They change with the tone and with light mode. Data colors in charts are the exception.

## Parts

| Part | File |
| --- | --- |
| Hero photo and corner block | `src/components/Hero.tsx` |
| Menu and its sliding marker | `src/components/MainMenu.tsx` |
| Two-tone heading, with an optional background word | `src/components/Heading.tsx` |
| Dark mode switch | `src/components/ThemeToggle.tsx` |
| Strip of tall photos | `src/components/PhotoStrip.tsx` |
| Post cards | `src/components/PostList.tsx` |

Doom Score is a separate app, so its copy of the fonts is at the top of `doom-score/src/index.css`.
