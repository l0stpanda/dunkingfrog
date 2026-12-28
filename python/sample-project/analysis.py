"""Placeholder project: computes win percentages from made-up records."""

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# Anything saved here is served by the website at /projects/sample-project/
OUTPUT = ROOT / "public" / "projects" / Path(__file__).parent.name

RECORDS = [("Example A", 10, 4), ("Example B", 7, 7)]


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    path = OUTPUT / "standings.csv"
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["team", "wins", "losses", "win_pct"])
        for team, wins, losses in RECORDS:
            writer.writerow([team, wins, losses, f"{wins / (wins + losses):.3f}"])
    print(f"Saved {path}")


if __name__ == "__main__":
    main()
