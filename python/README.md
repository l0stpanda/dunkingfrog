# Python projects

The site only serves results: the files a project exports. The website build ignores this folder.

## Where each project lives

| Project | Data, notebooks and models | What the site reads |
| --- | --- | --- |
| Doom Score | https://github.com/l0stpanda/doom-score (with Adam and Leo) | `public/doom-score/data/` |
| Behind the Plate | https://github.com/l0stpanda/sports-analytics-portfolio, `baseball/pitch-prediction` | `public/projects/behind-the-plate/model.json`, `src/projects/behind-the-plate/players.json` |
| Offensive Archetypes | the same repo, `basketball/shot-archetype-clustering` | `src/projects/offensive-archetypes/players.json` |
| NBA Standings Pool | no model | Supabase and ESPN |

The notebooks in this folder are copies and only run in the portfolio repo. The two export
scripts in `behind-the-plate` do run here:

- `export_xgboost_for_web.py` turns the trained model into `model.json`. It reads the model
  (31 MB) from `behind-the-plate/data/raw/`, which Git ignores.
- `export_statcast_players.py` downloads this season's pitchers and batters into `players.json`.

If the inputs in `feature_engineering.ipynb` change, change `buildFeatureVector` in
`src/projects/behind-the-plate/pitchPredictor.ts` to match, or the predictions will be wrong.

## Setup (once, from the repo root, in PowerShell)

```
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r python/requirements.txt
```

Everything in `public/` is visible to anyone.
