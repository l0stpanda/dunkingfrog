# Doom Score

How doomed is each team? The model and its tests are in
https://github.com/l0stpanda/sports-analytics-portfolio, `projects/doom_score`.

This app began as a copy of `web/` from https://github.com/l0stpanda/doom-score, a group project with Adam and Leo,
which had its own models.

It is served at `/analytics/doom-score`. Its data and logos are in `public/doom-score/`.

Changes from the original: it sits inside this site's page (menu, photo, dark mode switch,
footer), its links use the site's router (`links.ts`), and all its styles are inside `.doom`.

## Update the data

Run `sports refresh` in the portfolio repo. It writes the scores, track record and similar teams in
`public/doom-score/data/`. The team list, logos and map there don't change.
