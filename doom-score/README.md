# Doom Score

A copy of the `web/` app from https://github.com/l0stpanda/doom-score, a group project with
Adam and Leo. The models and source data live in that repo.

It is a separate app so its full-screen layout and styles don't mix with the rest of the
site. It is served at `/doom-score/`; its data and logos are in `public/doom-score/`.

Changes from the original: links and data paths start with `/doom-score/`, the header links
back to dunkingfrog, and it shares this site's light/dark setting.

## Update the data

The scores are a copy and don't update by themselves. In the original repo's `web/` folder, run `npm run sync-data`, then
copy `public/data/*` into `public/doom-score/data/`. In `logos.json`, change every
`"/logos/` to `"/doom-score/logos/`.
