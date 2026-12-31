// Past seasons of the pool: everyone's picks, the final standings and the awards.

import type { NbaStandingRow } from "./espn.ts";
import { scoreConference, type PredictionExtras, type PredictionPicks } from "./nbaStandingsPicks.ts";

export type Standings = { West: NbaStandingRow[]; East: NbaStandingRow[] };

type HistoricalRow = {
  name: string;
  points: number;
  picks: PredictionPicks;
  extras?: PredictionExtras;
};

export type HistoricalSeason = {
  key: string;
  label: string;
  rows: HistoricalRow[];
  actualStandings: Standings;
  actualChampion: string;
  actualAwards?: PredictionExtras;
};

const actualRows = (ids: string[], records?: Record<string, [number, number]>): NbaStandingRow[] =>
  ids.map((teamId) => {
    const [wins, losses] = records?.[teamId] ?? [0, 0];
    return { teamId, wins, losses, winPct: wins + losses ? wins / (wins + losses) : 0, streak: "" };
  });

// One-time snapshot verified against ESPN's final standings endpoint:
// site.web.api.espn.com/apis/v2/sports/basketball/nba/standings?season={2024|2025|2026}
// Keep this archive static so historical scores do not change when ESPN updates
// its current standings response.
const HISTORICAL_STANDINGS: Record<string, Standings> = {
  "2025-2026": {
    West: actualRows(["OKC", "SAS", "DEN", "LAL", "HOU", "MIN", "PHX", "POR", "LAC", "GSW", "NOP", "DAL", "MEM", "SAC", "UTA"], { OKC: [64, 18], SAS: [62, 20], DEN: [54, 28], LAL: [53, 29], HOU: [52, 30], MIN: [49, 33], PHX: [45, 37], POR: [42, 40], LAC: [42, 40], GSW: [37, 45], NOP: [26, 56], DAL: [26, 56], MEM: [25, 57], SAC: [22, 60], UTA: [22, 60] }),
    East: actualRows(["DET", "BOS", "NYK", "CLE", "TOR", "ATL", "PHI", "ORL", "CHA", "MIA", "MIL", "CHI", "BKN", "IND", "WAS"], { DET: [60, 22], BOS: [56, 26], NYK: [53, 29], CLE: [52, 30], TOR: [46, 36], ATL: [46, 36], PHI: [45, 37], ORL: [45, 37], CHA: [44, 38], MIA: [43, 39], MIL: [32, 50], CHI: [31, 51], BKN: [20, 62], IND: [19, 63], WAS: [17, 65] }),
  },
  "2023-2024": {
    West: actualRows(["OKC", "DEN", "MIN", "LAC", "DAL", "PHX", "NOP", "LAL", "SAC", "GSW", "HOU", "UTA", "MEM", "SAS", "POR"], { OKC: [57, 25], DEN: [57, 25], MIN: [56, 26], LAC: [51, 31], DAL: [50, 32], PHX: [49, 33], NOP: [49, 33], LAL: [47, 35], SAC: [46, 36], GSW: [46, 36], HOU: [41, 41], UTA: [31, 51], MEM: [27, 55], SAS: [22, 60], POR: [21, 61] }),
    East: actualRows(["BOS", "NYK", "MIL", "CLE", "ORL", "IND", "PHI", "MIA", "CHI", "ATL", "BKN", "TOR", "CHA", "WAS", "DET"], { BOS: [64, 18], NYK: [50, 32], MIL: [49, 33], CLE: [48, 34], ORL: [47, 35], IND: [47, 35], PHI: [47, 35], MIA: [46, 36], CHI: [39, 43], ATL: [36, 46], BKN: [32, 50], TOR: [25, 57], CHA: [21, 61], WAS: [15, 67], DET: [14, 68] }),
  },
  "2024-2025": {
    West: actualRows(["OKC", "HOU", "LAL", "DEN", "LAC", "MIN", "GSW", "MEM", "SAC", "DAL", "PHX", "POR", "SAS", "NOP", "UTA"], { OKC: [68, 14], HOU: [52, 30], LAL: [50, 32], DEN: [50, 32], LAC: [50, 32], MIN: [49, 33], GSW: [48, 34], MEM: [48, 34], SAC: [40, 42], DAL: [39, 43], PHX: [36, 46], POR: [36, 46], SAS: [34, 48], NOP: [21, 61], UTA: [17, 65] }),
    East: actualRows(["CLE", "BOS", "NYK", "IND", "MIL", "DET", "ORL", "ATL", "CHI", "MIA", "TOR", "BKN", "PHI", "CHA", "WAS"], { CLE: [64, 18], BOS: [61, 21], NYK: [51, 31], IND: [50, 32], MIL: [48, 34], DET: [44, 38], ORL: [41, 41], ATL: [40, 42], CHI: [39, 43], MIA: [37, 45], BKN: [26, 56], TOR: [30, 52], PHI: [24, 58], CHA: [19, 63], WAS: [18, 64] }),
  },
};

const picks = (West: string[], East: string[]): PredictionPicks => ({ West, East });

// Normalized from past-standings.md. The same Leaderboard and board popup
// render this archive, so the recorded picks stay inspectable rather than
// becoming a second, display-only implementation.
export const PAST_SEASONS: HistoricalSeason[] = [
  {
    key: "2025-2026",
    label: "2025–26",
    rows: [
      { name: "Owen", points: 0, picks: picks(["OKC", "HOU", "DEN", "GSW", "MIN", "LAC", "LAL", "SAS", "DAL", "MEM", "NOP", "SAC", "POR", "PHX", "UTA"], ["CLE", "NYK", "ORL", "ATL", "MIL", "DET", "PHI", "MIA", "BOS", "TOR", "IND", "CHA", "CHI", "WAS", "BKN"]), extras: { awards: { MVP: "Shai Gilgeous-Alexander", ROY: "Egor Demin", MIP: "Matas Buzelis", DPOY: "Victor Wembanyama", "6MOY": "Naz Reid", CPOY: "Stephen Curry", COY: "Quin Snyder", FMVP: "Shai Gilgeous-Alexander" }, champion: "OKC" } },
      { name: "Jacob", points: 0, picks: picks(["GSW", "UTA", "OKC", "SAS", "DAL", "POR", "MEM", "MIN", "NOP", "PHX", "SAC", "DEN", "LAC", "HOU", "LAL"], ["NYK", "CLE", "MIA", "MIL", "CHA", "ORL", "TOR", "DET", "ATL", "BOS", "BKN", "PHI", "CHI", "IND", "WAS"]), extras: { awards: { MVP: "Steph Curry", ROY: "Ace Bailey", MIP: "Kevon Looney", DPOY: "LeBron James", "6MOY": "Lou Williams", CPOY: "Mason Plumlee", COY: "Will Hardy", FMVP: "Jimmy Butler" }, champion: "GSW" } },
      { name: "Ben", points: 0, picks: picks(["OKC", "HOU", "DEN", "MIN", "SAS", "LAL", "LAC", "GSW", "POR", "DAL", "MEM", "NOP", "PHX", "SAC", "UTA"], ["NYK", "CLE", "DET", "ORL", "ATL", "MIL", "BOS", "PHI", "IND", "MIA", "TOR", "CHA", "CHI", "WAS", "BKN"]), extras: { awards: { MVP: "Luka Doncic", ROY: "Cooper Flagg", MIP: "Ausar Thompson", DPOY: "Victor Wembanyama", "6MOY": "Jordan Clarkson", CPOY: "Anthony Edwards", COY: "Jahmal Mosley", FMVP: "Nikola Jokic" }, champion: "DEN" } },
      { name: "Eli", points: 0, picks: picks(["OKC", "DEN", "HOU", "MIN", "LAL", "SAS", "GSW", "LAC", "DAL", "MEM", "NOP", "POR", "PHX", "SAC", "UTA"], ["CLE", "NYK", "DET", "ORL", "MIL", "ATL", "PHI", "IND", "BOS", "TOR", "MIA", "CHA", "WAS", "CHI", "BKN"]), extras: { awards: { MVP: "Luka Doncic", ROY: "VJ Edgecombe", MIP: "Ausar Thompson", DPOY: "Victor Wembanyama", "6MOY": "Jordan Clarkson", CPOY: "LeBron James", COY: "JJ Redick", FMVP: "Donovan Mitchell" }, champion: "CLE" } },
      { name: "Oliver", points: 0, picks: picks(["OKC", "HOU", "DEN", "MIN", "LAC", "GSW", "LAL", "SAS", "DAL", "POR", "MEM", "NOP", "SAC", "PHX", "UTA"], ["CLE", "NYK", "ORL", "DET", "MIL", "ATL", "PHI", "BOS", "IND", "MIA", "TOR", "CHI", "CHA", "WAS", "BKN"]), extras: { awards: { MVP: "Nikola Jokic", ROY: "Cooper Flagg", MIP: "Amen Thompson", DPOY: "Victor Wembanyama", "6MOY": "Ty Jerome", CPOY: "Anthony Edwards", COY: "Jamahl Mosley", FMVP: "Nikola Jokic" }, champion: "DEN" } },
      { name: "Ronan", points: 0, picks: picks(["OKC", "DEN", "HOU", "MIN", "LAL", "LAC", "GSW", "DAL", "MEM", "SAS", "NOP", "POR", "PHX", "SAC", "UTA"], ["NYK", "CLE", "PHI", "MIL", "ORL", "DET", "BOS", "MIA", "IND", "ATL", "CHI", "CHA", "BKN", "TOR", "WAS"]), extras: { awards: { MVP: "Luka Doncic", ROY: "Dylan Harper", MIP: "Scoot Henderson", DPOY: "Dyson Daniels", "6MOY": "Payton Pritchard", CPOY: "Cade Cunningham", COY: "Chris Finch", FMVP: "Nikola Jokic" }, champion: "DEN" } },
      { name: "Alejandro", points: 0, picks: picks(["OKC", "HOU", "DEN", "LAL", "LAC", "MIN", "GSW", "DAL", "SAS", "MEM", "SAC", "POR", "NOP", "PHX", "UTA"], ["NYK", "CLE", "ORL", "MIL", "IND", "DET", "BOS", "ATL", "MIA", "CHI", "PHI", "TOR", "BKN", "WAS", "CHA"]), extras: { awards: {} } },
    ],
    actualStandings: HISTORICAL_STANDINGS["2025-2026"],
    actualChampion: "NYK",
    actualAwards: { awards: { MVP: "Shai Gilgeous-Alexander", ROY: "Cooper Flagg", MIP: "Nickeil Alexander-Walker", DPOY: "Victor Wembanyama", "6MOY": "Keldon Johnson", CPOY: "Shai Gilgeous-Alexander", COY: "Joe Mazzulla", FMVP: "Jalen Brunson" }, champion: "NYK" },
  },
  {
    key: "2024-2025",
    label: "2024–25",
    rows: [
      { name: "Oliver", points: 14, picks: picks(["OKC", "MIN", "DEN", "MEM", "DAL", "PHX", "NOP", "SAC", "GSW", "LAL", "HOU", "LAC", "SAS", "UTA", "POR"], ["BOS", "NYK", "PHI", "MIL", "CLE", "ORL", "IND", "MIA", "ATL", "TOR", "CHI", "CHA", "DET", "WAS", "BKN"]), extras: { awards: {}, champion: "MIN" } },
      { name: "Ronan", points: 22, picks: picks(["OKC", "DAL", "MEM", "DEN", "MIN", "SAC", "PHX", "NOP", "LAC", "LAL", "GSW", "SAS", "HOU", "UTA", "POR"], ["BOS", "MIL", "NYK", "IND", "CLE", "PHI", "ORL", "MIA", "ATL", "CHI", "TOR", "BKN", "WAS", "CHA", "DET"]), extras: { awards: {}, champion: "BOS" } },
      { name: "Eli", points: 13, picks: picks(["MEM", "OKC", "MIN", "DAL", "DEN", "NOP", "PHX", "SAC", "HOU", "GSW", "LAL", "LAC", "SAS", "UTA", "POR"], ["BOS", "MIL", "NYK", "PHI", "IND", "CLE", "ORL", "MIA", "TOR", "CHA", "ATL", "CHI", "WAS", "BKN", "DET"]), extras: { awards: {}, champion: "PHI" } },
      { name: "Ben", points: 17, picks: picks(["OKC", "DAL", "MIN", "DEN", "MEM", "PHX", "SAC", "HOU", "NOP", "SAS", "GSW", "LAL", "LAC", "UTA", "POR"], ["BOS", "NYK", "PHI", "MIL", "CLE", "IND", "ORL", "MIA", "ATL", "CHI", "TOR", "WAS", "BKN", "CHA", "DET"]), extras: { awards: {}, champion: "DAL" } },
      { name: "Owen", points: 16, picks: picks(["OKC", "MIN", "MEM", "DEN", "DAL", "PHX", "NOP", "SAC", "GSW", "HOU", "LAL", "SAS", "UTA", "LAC", "POR"], ["BOS", "NYK", "PHI", "IND", "MIL", "ORL", "CLE", "MIA", "ATL", "TOR", "CHI", "CHA", "DET", "WAS", "BKN"]), extras: { awards: {}, champion: "OKC" } },
      { name: "Jacob", points: 17, picks: picks(["OKC", "MIN", "DEN", "MEM", "DAL", "PHX", "GSW", "SAC", "LAL", "NOP", "LAC", "HOU", "SAS", "UTA", "POR"], ["BOS", "PHI", "NYK", "MIL", "CLE", "ORL", "IND", "CHA", "MIA", "ATL", "TOR", "CHI", "WAS", "DET", "BKN"]), extras: { awards: {}, champion: "BOS" } },
      { name: "Alejandro", points: 3, picks: picks(["DEN", "MEM", "DAL", "NOP", "MIN", "SAS", "POR", "PHX", "OKC", "GSW", "LAL", "UTA", "HOU", "LAC", "SAC"], ["BOS", "MIL", "BKN", "WAS", "MIA", "CHA", "TOR", "CHI", "PHI", "DET", "NYK", "IND", "CLE", "ATL", "ORL"]), extras: { awards: {}, champion: "MEM" } },
    ],
    actualStandings: HISTORICAL_STANDINGS["2024-2025"],
    actualChampion: "OKC",
    actualAwards: { awards: { MVP: "Shai Gilgeous-Alexander", ROY: "Stephon Castle", MIP: "Dyson Daniels", DPOY: "Dyson Daniels", "6MOY": "Payton Pritchard", CPOY: "Shai Gilgeous-Alexander", COY: "Kenny Atkinson", FMVP: "Shai Gilgeous-Alexander" }, champion: "OKC" },
  },
  {
    key: "2023-2024",
    label: "2023–24",
    rows: [
      { name: "Oliver", points: 17, picks: picks(["DEN", "PHX", "LAL", "GSW", "SAC", "MEM", "LAC", "MIN", "DAL", "OKC", "NOP", "UTA", "SAS", "POR", "HOU"], ["BOS", "MIL", "CLE", "PHI", "NYK", "MIA", "ATL", "IND", "CHI", "BKN", "TOR", "ORL", "WAS", "CHA", "DET"]), extras: { awards: {}, champion: "GSW" } },
      { name: "Ronan", points: 10, picks: picks(["DEN", "SAC", "PHX", "LAL", "GSW", "MEM", "LAC", "DAL", "MIN", "UTA", "SAS", "OKC", "NOP", "POR", "HOU"], ["MIL", "BOS", "PHI", "CLE", "NYK", "MIA", "BKN", "CHI", "TOR", "ATL", "IND", "ORL", "WAS", "DET", "CHA"]), extras: { awards: {}, champion: "BOS" } },
      { name: "Eli", points: 16, picks: picks(["LAL", "DEN", "PHX", "SAC", "OKC", "LAC", "GSW", "MEM", "NOP", "DAL", "MIN", "HOU", "UTA", "SAS", "POR"], ["BOS", "MIL", "CLE", "PHI", "MIA", "NYK", "IND", "ATL", "ORL", "DET", "CHI", "BKN", "CHA", "WAS", "TOR"]), extras: { awards: {}, champion: "LAL" } },
      { name: "Ben", points: 15, picks: picks(["DEN", "SAC", "LAL", "GSW", "PHX", "LAC", "DAL", "OKC", "MEM", "SAS", "MIN", "NOP", "UTA", "HOU", "POR"], ["MIL", "BOS", "PHI", "CLE", "NYK", "ATL", "MIA", "CHI", "BKN", "IND", "WAS", "TOR", "ORL", "CHA", "DET"]), extras: { awards: {}, champion: "DAL" } },
      { name: "Jacob", points: 15, picks: picks(["DEN", "PHX", "GSW", "LAL", "MEM", "LAC", "SAC", "DAL", "MIN", "OKC", "NOP", "UTA", "SAS", "HOU", "POR"], ["BOS", "MIL", "PHI", "CLE", "MIA", "NYK", "ATL", "CHA", "TOR", "CHI", "BKN", "IND", "ORL", "WAS", "DET"]), extras: { awards: {}, champion: "CHA" } },
      { name: "Owen", points: 14, picks: picks(["DEN", "PHX", "GSW", "LAL", "LAC", "OKC", "MEM", "SAC", "MIN", "NOP", "SAS", "DAL", "HOU", "UTA", "POR"], ["BOS", "MIL", "CLE", "PHI", "MIA", "NYK", "ATL", "BKN", "IND", "CHI", "TOR", "CHA", "ORL", "DET", "WAS"]), extras: { awards: {}, champion: "DEN" } },
    ],
    actualStandings: HISTORICAL_STANDINGS["2023-2024"],
    actualChampion: "BOS",
    actualAwards: { awards: { MVP: "Nikola Jokic", ROY: "Victor Wembanyama", MIP: "Tyrese Maxey", DPOY: "Rudy Gobert", "6MOY": "Naz Reid", CPOY: "Stephen Curry", COY: "Mark Daigneault", FMVP: "Jaylen Brown" }, champion: "BOS" },
  },
];

export function scoredHistoricalRows(season: HistoricalSeason) {
  const live = {
    West: season.actualStandings.West.map((row) => row.teamId),
    East: season.actualStandings.East.map((row) => row.teamId),
  };
  return season.rows.map((row) => {
    const west = scoreConference(row.picks.West, live.West, "West");
    const east = scoreConference(row.picks.East, live.East, "East");
    return { name: row.name, points: west.points + east.points };
  });
}
