# Python projects

Each project gets its own folder here. The website build ignores this folder.

## Setup (once, from the repo root, in PowerShell)

```
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r python/requirements.txt
```

## Add a project

1. Create `python/my-project/` with your scripts or notebooks.
   `sample-project` is a small one to copy.
2. Save anything the site should show to `public/projects/my-project/`.
3. Write it up in `src/content/analytics/my-project.md` and link the files:

```
![Shot chart](/projects/my-project/shots.png)
[Download the data](/projects/my-project/data.csv)
```

Put large or private source data in `python/my-project/data/raw/`. Git ignores that folder,
so it stays on your computer and needs its own backup.
Everything in `public/` is visible to anyone.

`behind-the-plate` and `offensive-archetypes` hold the notebooks and export scripts for those
projects. The notebooks expect files from https://github.com/l0stpanda/sports-analytics-portfolio.
The pitch model itself (31 MB) is in `behind-the-plate/data/raw/`, so Git ignores it.
