# Doom Score

A copy of the `web/` app from https://github.com/l0stpanda/doom-score, a group project with
Adam and Leo. The models and source data live in that repo.

It is served at `/analytics/doom-score`. Its data and logos are in `public/doom-score/`.

Changes from the original: it sits inside this site's page (menu, photo, dark mode switch,
footer), its links use the site's router (`links.ts`), and all its styles are inside `.doom`.

## Update the data

The scores are a copy and don't update by themselves. In the original repo's `web/` folder, run `npm run sync-data`, then
copy `public/data/*` into `public/doom-score/data/`. In `logos.json`, change every
`"/logos/` to `"/doom-score/logos/`.
