// The NBA standings prediction pool.
// Uses the site design system (src/design.css): tones, fonts and square corners.
//
// Structure:
//   <StandingsPool>   — loads the pool (poolData.ts), owns state
//     <Leaderboard>   — active points table; clicking a row opens the popup
//     <BoardDialog>   — one person's West + East columns (edit + save live here)
//     <UnlockDialog>  — pool password entry

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  PARTICIPANTS,
  SEASON_TIP_OFF_ISO,
  isSeasonLocked,
  scoreConference,
  type PredictionPicks,
} from "./nbaStandingsPicks.ts";
import Heading from "../../components/Heading.tsx";
import "./pool.css";
import { TEAMS_BY_ID, chalkOrder, type NbaTeam } from "./nbaTeams.ts";
import type { NbaStandingRow } from "./espn.ts";
import { checkPasscode, loadPool, savePicks, type PoolData, type PoolParticipant } from "./poolData.ts";
// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Conference = "West" | "East";

type PredictionExtras = {
  awards: Partial<Record<"MVP" | "ROY" | "MIP" | "DPOY" | "6MOY" | "CPOY" | "COY" | "FMVP", string>>;
  champion?: string;
};

type HistoricalRow = {
  name: string;
  points: number;
  picks: PredictionPicks;
  extras?: PredictionExtras;
};

type HistoricalSeason = {
  key: string;
  label: string;
  rows: HistoricalRow[];
  actualStandings: { West: NbaStandingRow[]; East: NbaStandingRow[] };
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
const HISTORICAL_STANDINGS: Record<string, { West: NbaStandingRow[]; East: NbaStandingRow[] }> = {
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

const historicalStandingsFor = (key: string) => HISTORICAL_STANDINGS[key] ?? { West: [], East: [] };

function ranksFor(standings: { West: NbaStandingRow[]; East: NbaStandingRow[] }) {
  const map = new Map<string, number>();
  (["West", "East"] as Conference[]).forEach((conf) => standings[conf].forEach((row, index) => map.set(row.teamId, index + 1)));
  return map;
}

const picks = (West: string[], East: string[]): PredictionPicks => ({ West, East });

// Normalized from past-standings.md. The same Leaderboard and board popup
// render this archive, so the recorded picks stay inspectable rather than
// becoming a second, display-only implementation.
const PAST_SEASONS: HistoricalSeason[] = [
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
    actualStandings: historicalStandingsFor("2025-2026"),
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
    actualStandings: historicalStandingsFor("2024-2025"),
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
    actualStandings: historicalStandingsFor("2023-2024"),
    actualChampion: "BOS",
    actualAwards: { awards: { MVP: "Nikola Jokic", ROY: "Victor Wembanyama", MIP: "Tyrese Maxey", DPOY: "Rudy Gobert", "6MOY": "Naz Reid", CPOY: "Stephen Curry", COY: "Mark Daigneault", FMVP: "Jaylen Brown" }, champion: "BOS" },
  },
];

function scoredHistoricalRows(season: HistoricalSeason) {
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

// ---------------------------------------------------------------------------
// Small shared pieces
// ---------------------------------------------------------------------------

/** Inline SVG basketball — the loading spinner. */
function BasketballIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="16" cy="16" r="14.5" />
      <path d="M16 1.5v29M1.5 16h29M5.2 6.2c6 5.4 6 14.2 0 19.6M26.8 6.2c-6 5.4-6 14.2 0 19.6" />
    </svg>
  );
}

// The site's panel look: one tone darker than the page, square, thin border.
const PANEL = "tone-3 border border-line bg-page text-ink";
const PANEL_HEAD = "flex flex-wrap items-center justify-between gap-3 border-b border-line bg-ink/5 px-5 py-4";
// A pick that was exactly right.
const EXACT = "border-accent bg-accent text-page";

/** Team logo on a pale ringed circle, like the Doom Score teams, so dark logos show on any background. */
function TeamChip({ team }: { team: NbaTeam }) {
  return (
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-line bg-[#f2f0ec] p-[3px]">
      <img
        src={`/projects/nba-standings/logos/${team.id}.png`}
        alt={`${team.city} ${team.name} logo`}
        width={24}
        height={24}
        className="size-full object-contain"
      />
    </span>
  );
}

/**
 * Compact live standings list shown beside a participant's picks in the
 * board popup, so the two can be compared rank-for-rank.
 */
function LiveStandingsList({ rows, champion, standingsLabel }: { rows: NbaStandingRow[]; champion?: string; standingsLabel?: string }) {
  return (
    <div className={PANEL}>
      <h3 className={`${PANEL_HEAD} text-lg font-bold`}>{standingsLabel ?? "Live standings"}</h3>
      <ol className="space-y-1 p-2">
        {rows.map((row, index) => {
          const team = TEAMS_BY_ID.get(row.teamId);
          if (!team) return null;
          return (
            <li key={row.teamId} className="flex items-center gap-2 px-2 py-1">
              <span className="w-5 shrink-0 text-center text-xs text-muted tabular-nums">{index + 1}</span>
              <TeamChip team={team} />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                {team.name}
                {team.id === champion && <span aria-label="champion" title="Champion"> 👑</span>}
              </span>
              {(row.wins !== 0 || row.losses !== 0) && <span className="shrink-0 text-xs text-muted tabular-nums">
                {row.wins}-{row.losses}
              </span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Draggable board
// ---------------------------------------------------------------------------

function ParticipantBoard({
  name,
  rank,
  picks,
  isUnlocked,
  locked,
  activeName,
  isDraggingEnabled,
  onDragStart,
  onDragOver,
  onDrop,
  onEditClick,
  draggingTeamId,
  dropSlot,
  liveRanks,
  seasonStarted,
  showEditButton = true,
  predictedChampion,
}: {
  name: string;
  rank?: number;
  picks: PredictionPicks;
  isUnlocked: boolean;
  locked: boolean;
  activeName: string | null;
  isDraggingEnabled: boolean;
  onDragStart: (name: string, teamId: string) => void;
  onDragOver: (name: string, conf: Conference, index: number) => void;
  onDrop: (name: string, conf: Conference, index: number, mode: "tile" | "gap") => void;
  onEditClick: (name: string) => void;
  draggingTeamId: string | null;
  dropSlot: { board: string; conf: Conference; index: number } | null;
  liveRanks: Map<string, number>;
  seasonStarted: boolean;
  showEditButton?: boolean;
  predictedChampion?: string;
}) {
  const isActive = activeName === name;
  const canDrag = isDraggingEnabled && isActive;

  // Gap index in the list AS LAID OUT (dragged tile still present), computed
  // from the cursor's Y against tile midpoints. Gap i means "insert before
  // tile i" — which is also the tile a drop swaps with.
  const insertionIndexFor = (clientY: number, conf: Conference) => {
    for (let i = 0; i < picks[conf].length; i++) {
      const el = document.querySelector(
        `[data-board="${name}"][data-conf="${conf}"][data-team="${picks[conf][i]}"]`,
      );
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return i;
    }
    return picks[conf].length;
  };

  const renderTeam = (teamId: string, index: number, conf: Conference) => {
    const team = TEAMS_BY_ID.get(teamId);
    if (!team) return null;
    const liveRank = liveRanks.get(teamId);
    const isDragging = draggingTeamId === teamId;
    const rank = index + 1; // stable label, even while other tiles move
    // Drop highlight: gap index in present-list numbering — "insert before
    // this tile" — which is exactly the tile a drop here would swap with.
    const isDropTarget =
      dropSlot?.board === name && dropSlot.conf === conf && dropSlot.index === index;
    // Accuracy vs the live standings: exact = filled in, within 1 spot = tinted.
    // Dormant until the season tips off — preseason 0-0 “standings” would
    // fill in every board for nothing.
    const rankDiff = liveRank === undefined ? null : Math.abs(liveRank - rank);
    const accuracyClass = !seasonStarted
      ? null
      : rankDiff === 0
        ? EXACT
        : rankDiff === 1
          ? "border-accent bg-accent/20"
          : null;
    // Keep exact predictions clean; show the actual placement for near misses
    // and larger misses so a within-one prediction can be compared directly.
    const showLive = seasonStarted && rankDiff !== null && rankDiff >= 1;

    return (
      <li
        key={teamId}
        draggable={canDrag}
        onDragStart={(e) => {
          if (!canDrag) return;
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", teamId);
          onDragStart(name, teamId);
        }}
        data-board={name}
        data-conf={conf}
        data-team={teamId}
        onDrop={(e) => {
          if (!canDrag) return;
          e.preventDefault();
          e.stopPropagation();
          // Dropping ON a tile takes that tile's slot — swap-in place.
          onDrop(name, conf, index, "tile");
        }}
        className={`group flex items-center gap-2 border px-2.5 py-1.5 transition-colors ${
          isDragging
            ? "border-accent bg-accent/30 opacity-60"
            : isDropTarget
              ? "border-accent bg-accent/25 outline-2 outline-accent"
              : (accuracyClass ??
                (canDrag
                  ? "cursor-grab border-line bg-ink/5 hover:bg-ink/10 active:cursor-grabbing"
                  : "border-line bg-ink/5"))
        }`}
      >
        <span className="w-5 shrink-0 text-center text-xs tabular-nums opacity-80">{rank}</span>
        <TeamChip team={team} />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">
          {team.name}{team.id === predictedChampion && <span aria-label="predicted champion" title="Predicted champion"> 👑</span>}
        </span>
        {showLive && (
          <span className="shrink-0 text-xs opacity-80" title="Live standing">
            #{liveRank}
          </span>
        )}
        {canDrag && (
          <span aria-hidden className="shrink-0 text-xs leading-none opacity-60 group-hover:opacity-100">
            ⠿
          </span>
        )}
      </li>
    );
  };

  const columns: Conference[] = ["West", "East"];

  return (
    <section className={`${PANEL} ${isActive ? "outline-2 outline-accent" : ""}`}>
      <header className={PANEL_HEAD}>
        <h2 className="flex min-w-0 items-baseline gap-3 text-2xl font-bold">
          <span className="truncate">{name}</span>
          {rank !== undefined && <span className="text-lg text-ink">#{rank}</span>}
        </h2>
        {showEditButton && (
          <button
            type="button"
            onClick={() => onEditClick(name)}
            disabled={locked}
            aria-label={locked ? "Standings locked; editing unavailable" : undefined}
            title={locked ? "Standings are locked" : undefined}
            className="btn disabled:cursor-not-allowed disabled:opacity-60"
          >
            {locked ? "Locked" : isActive && isUnlocked ? "Editing" : isUnlocked ? "Edit" : "Unlock edit"}
          </button>
        )}
      </header>
      <div className="grid gap-6 p-4 sm:grid-cols-2">
        {columns.map((conf) => {
          const isTarget = dropSlot?.board === name && dropSlot.conf === conf;
          return (
            <div key={conf} className="space-y-2.5">
              <h3 className="type-label text-ink">{conf}ern Conference</h3>
              <ol
                onDragOver={(e) => {
                  if (!canDrag) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  onDragOver(name, conf, insertionIndexFor(e.clientY, conf));
                }}
                onDrop={(e) => {
                  if (!canDrag) return;
                  e.preventDefault();
                  // Landed between tiles: classic insertion at that gap.
                  onDrop(name, conf, insertionIndexFor(e.clientY, conf), "gap");
                }}
                className={`space-y-1.5 transition-colors ${
                  isTarget ? "outline-2 outline-offset-4 outline-dashed outline-accent" : ""
                }`}
              >
                {picks[conf].map((teamId, index) => renderTeam(teamId, index, conf))}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Leaderboard
// ---------------------------------------------------------------------------

function Leaderboard({
  rows,
  onOpen,
  interactive = true,
  seasonLabel,
  showMax = true,
}: {
  seasonLabel?: string;
  rows: Array<{
    name: string;
    points: number;
    max?: number;
    perConf?: Array<{ conf: Conference; points: number; max: number }>;
  }>;
  onOpen: (name: string, rank: number) => void;
  interactive?: boolean;
  showMax?: boolean;
}) {
  const ranked = [...rows].sort((a, b) => b.points - a.points);

  return (
    <div className={PANEL}>
      <div className={PANEL_HEAD}>
        <h3 className="flex flex-wrap items-baseline gap-x-3 text-xl font-bold">
          Leaderboard
          {seasonLabel && <span className="text-ink">{seasonLabel}</span>}
        </h3>
        <span className="text-sm text-muted">
          {interactive ? "Click a row to view/edit picks" : "Archived pool scores"}
        </span>
      </div>
      <ol className="divide-y divide-line">
        {ranked.map((row, i) => (
          <li key={row.name}>
            <button
              type="button"
              onClick={interactive ? () => onOpen(row.name, i + 1) : undefined}
              aria-label={interactive ? `View ${row.name}'s predictions` : `${row.name}'s archived score`}
              className={`group flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors sm:px-6 ${
                interactive ? "cursor-pointer hover:bg-ink/10" : "cursor-default"
              }`}
            >
              <span className="w-6 shrink-0 font-title text-xl font-bold text-ink tabular-nums">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold">{row.name}</span>
              <span
                className={`w-16 shrink-0 py-1 text-center font-title text-lg font-bold tabular-nums ${
                  i === 0 && row.points > 0 ? "bg-button text-on-button" : ""
                }`}
              >
                {row.points}
                {showMax && row.max !== undefined && (
                  <span className="ml-0.5 text-xs opacity-70">/{row.max}</span>
                )}
              </span>
              <span aria-hidden className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Board popup — one participant's picks, opened from the leaderboard
// ---------------------------------------------------------------------------

const AWARD_LABELS = ["MVP", "ROY", "MIP", "DPOY", "6MOY", "CPOY", "COY", "FMVP"] as const;
type AwardLabel = (typeof AWARD_LABELS)[number];

function PredictionExtrasCard({
  extras,
  actualChampion,
  actualAwards,
  editable = false,
  onChange,
}: {
  extras: PredictionExtras;
  actualChampion?: string;
  actualAwards?: PredictionExtras;
  editable?: boolean;
  onChange?: (extras: PredictionExtras) => void;
}) {
  const [championError, setChampionError] = useState<string | null>(null);
  const update = (key: string, value: string) => {
    if (!onChange) return;
    if (key === "Champion") {
      const normalized = value.trim().toUpperCase();
      if (!normalized) {
        setChampionError(null);
        onChange({ ...extras, champion: undefined });
      } else if (normalized.length > 3 || !TEAMS_BY_ID.has(normalized)) {
        setChampionError("Use a valid three-letter NBA team code, such as DEN.");
        onChange({ ...extras, champion: normalized });
      } else {
        setChampionError(null);
        onChange({ ...extras, champion: normalized });
      }
    } else onChange({ ...extras, awards: { ...extras.awards, [key]: value || undefined } });
  };
  return (
    <section className={`${PANEL} mt-4`}>
      <h3 className={`${PANEL_HEAD} text-lg font-bold`}>Awards + title</h3>
      <div className="grid gap-2.5 p-4 sm:grid-cols-2">
        {[...AWARD_LABELS, "Champion"].map((label) => {
          const awardKey = label as AwardLabel;
          const value = label === "Champion" ? extras.champion ?? "" : extras.awards[awardKey] ?? "";
          const actualValue = label === "Champion"
            ? actualAwards?.champion ?? actualChampion
            : actualAwards?.awards[awardKey];
          const correct = Boolean(actualValue && value && value === actualValue);
          return (
            <label key={label} className={`flex min-w-0 items-center justify-between gap-3 border px-3 py-2 text-sm ${correct ? EXACT : "border-line bg-ink/5"}`}>
              <span className="shrink-0 font-semibold opacity-80">{label}</span>
              {editable ? (
                <span className="flex min-w-0 flex-1 flex-col items-end">
                  <input value={value} onChange={(event) => update(label, event.target.value)} maxLength={label === "Champion" ? 3 : undefined} placeholder={label === "Champion" ? "DEN" : "Your pick"} className={`w-full min-w-0 border-b bg-transparent px-1 text-right placeholder:opacity-70 ${label === "Champion" ? "uppercase" : ""} ${label === "Champion" && championError ? "border-dashed border-current" : "border-line focus:border-accent"}`} />
                  {label === "Champion" && championError && <span role="alert" className="mt-1 max-w-full text-right text-xs leading-tight font-semibold">{championError}</span>}
                </span>
              ) : <span className="min-w-0 flex-1 text-right leading-tight break-words">{value || "—"}{correct && " 👑"}</span>}
            </label>
          );
        })}
      </div>
    </section>
  );
}

function ActualAwardsCard({ awards }: { awards: PredictionExtras }) {
  return (
    <section className={PANEL}>
      <h3 className={`${PANEL_HEAD} text-lg font-bold`}>Actual awards</h3>
      <dl className="p-4">
        {[...AWARD_LABELS, "Champion"].map((label) => {
          const key = label as AwardLabel;
          const value = label === "Champion" ? awards.champion : awards.awards[key];
          return (
            <div key={label} className="flex justify-between gap-3 border-b border-line py-2 text-sm last:border-b-0">
              <dt className="shrink-0 font-semibold text-muted">{label}</dt>
              <dd className="min-w-0 text-right break-words">{value ?? "—"}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function BoardDialog({
  isOpen,
  participant,
  rank,
  picks,
  isUnlocked,
  locked,
  activeName,
  draggingTeamId,
  dropSlot,
  liveRanks,
  liveRanksData,
  showLiveRails = true,
  seasonStarted,
  actualChampion,
  actualAwards,
  extras,
  isSaved,
  readOnly = false,
  onExtrasChange,
  saving,
  saveError,
  onClose,
  onDragStart,
  onDragOver,
  onDrop,
  onEditClick,
  onSave,
}: {
  isOpen: boolean;
  participant: PoolParticipant | null;
  rank: number | null;
  picks: PredictionPicks | null;
  isUnlocked: boolean;
  locked: boolean;
  activeName: string | null;
  draggingTeamId: string | null;
  dropSlot: { board: string; conf: Conference; index: number } | null;
  liveRanks: Map<string, number>;
  liveRanksData: { West: NbaStandingRow[]; East: NbaStandingRow[] };
  showLiveRails?: boolean;
  seasonStarted: boolean;
  actualChampion?: string;
  actualAwards?: PredictionExtras;
  extras?: PredictionExtras;
  isSaved: boolean;
  readOnly?: boolean;
  onExtrasChange?: (extras: PredictionExtras) => void;
  saving: boolean;
  saveError: string | null;
  onClose: () => void;
  onDragStart: (name: string, teamId: string) => void;
  onDragOver: (name: string, conf: Conference, index: number) => void;
  onDrop: (name: string, conf: Conference, index: number, mode: "tile" | "gap") => void;
  onEditClick: (name: string) => void;
  onSave: () => void;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !participant || !picks || typeof document === "undefined") return null;

  const isActive = activeName === participant.name;
  const editable = isActive && isUnlocked && !locked;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/75 p-4 animate-backdrop-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pointer-events-none my-8 w-full max-w-7xl animate-modal-pop">
        <div className="pointer-events-none flex items-stretch justify-center gap-4">
          {/* West live standings */}
          {showLiveRails && (
            <aside className="pointer-events-auto hidden w-64 shrink-0 self-start xl:block">
              <LiveStandingsList rows={liveRanksData.West} champion={actualChampion} standingsLabel={readOnly ? "Actual standings" : undefined} />
            </aside>
          )}
          <div className="pointer-events-auto w-full max-w-2xl">
            <ParticipantBoard
              name={participant.name}
              rank={rank ?? undefined}
              picks={picks}
              isUnlocked={isUnlocked && !locked}
              locked={locked}
              activeName={activeName}
              isDraggingEnabled={!locked && isUnlocked && activeName === participant.name}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onEditClick={onEditClick}
              draggingTeamId={draggingTeamId}
              dropSlot={dropSlot}
              liveRanks={liveRanks}
              seasonStarted={seasonStarted}
              showEditButton={!readOnly}
              predictedChampion={extras?.champion}
            />
            {extras && <PredictionExtrasCard extras={extras} actualChampion={actualChampion} actualAwards={actualAwards} editable={!readOnly && editable} onChange={onExtrasChange} />}
            {editable && (
              <div className="mt-4 flex items-center justify-end gap-4">
                {saveError && (
                  <p role="alert" className="tone-3 mr-auto border border-line bg-page px-3 py-2 text-sm text-ink">
                    {saveError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={onSave}
                  disabled={saving || isSaved}
                  aria-disabled={saving || isSaved}
                  className="btn disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving…" : isSaved ? "Saved" : "Save list"}
                </button>
              </div>
            )}
          </div>
          {/* East live standings, below it the real award winners */}
          {showLiveRails && (
            <aside className="pointer-events-auto hidden w-64 shrink-0 space-y-4 self-start xl:block">
              <LiveStandingsList rows={liveRanksData.East} champion={actualChampion} standingsLabel={readOnly ? "Actual standings" : undefined} />
              {actualAwards && <ActualAwardsCard awards={actualAwards} />}
            </aside>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------------------
// Unlock dialog
// ---------------------------------------------------------------------------

function UnlockDialog({
  isOpen,
  onClose,
  onUnlocked,
}: {
  isOpen: boolean;
  onClose: () => void;
  onUnlocked: (passcode: string) => void;
}) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus());
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!passcode.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      if (!(await checkPasscode(passcode))) {
        setError("That password does not match.");
        return;
      }
      setPasscode("");
      onUnlocked(passcode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 animate-backdrop-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pool-unlock-title"
        className={`${PANEL} w-full max-w-sm animate-modal-pop p-6`}
      >
        <div className="flex items-center justify-between">
          <BasketballIcon className="size-9 text-accent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 cursor-pointer items-center justify-center border border-line text-xl leading-none hover:bg-ink/10"
          >
            ×
          </button>
        </div>
        <h2 id="pool-unlock-title" className="mt-4 text-2xl font-bold">
          Unlock your board
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Enter the pool password to drag tiles on any board.
        </p>
        <input
          ref={inputRef}
          type="password"
          name="nba-standings-passcode"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          placeholder="Pool password"
          autoComplete="new-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="mt-4 min-h-11 w-full border border-line bg-ink/5 px-3 placeholder:text-muted focus:border-accent"
        />
        {error && (
          <p role="alert" className="mt-2 text-sm font-semibold">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting || !passcode.trim()}
          className="btn mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Checking…" : "Tip off"}
        </button>
      </form>
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------------------
// Root component
// ---------------------------------------------------------------------------

export default function StandingsPool() {
  const [data, setData] = useState<PoolData | null>(null);
  const [boards, setBoards] = useState<Record<string, PredictionPicks>>({});
  const [dirtyBoards, setDirtyBoards] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Kept in memory only, and sent with each save for the database to check.
  const [passcode, setPasscode] = useState<string | null>(null);
  const isUnlocked = passcode !== null;
  const [activeName, setActiveName] = useState<string | null>(null);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [openName, setOpenName] = useState<string | null>(null);
  const [openRank, setOpenRank] = useState<number | null>(null);
  const [historicalOpen, setHistoricalOpen] = useState<{
    seasonKey: string;
    participant: PoolParticipant;
    rank: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showPastYears, setShowPastYears] = useState(false);
  const [deadlineReached, setDeadlineReached] = useState(false);

  const pendingUnlockRef = useRef<string | null>(null);

  const [draggingTeamId, setDraggingTeamId] = useState<string | null>(null);
  const [dropSlot, setDropSlot] = useState<{ board: string; conf: Conference; index: number } | null>(null);

  const locked = useMemo(
    () => (data ? data.season.locked || deadlineReached || isSeasonLocked() : false),
    [data, deadlineReached],
  );

  const load = useCallback(async () => {
    try {
      const payload = await loadPool();
      setData(payload);
      setBoards(Object.fromEntries(payload.participants.map((p) => [p.name, p.picks])));
      setDirtyBoards({});
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial fetch. Every setState inside `load` fires after `await`, so no
    // synchronous cascading render actually happens.
    void load();
  }, [load]);

  useEffect(() => {
    const msUntilLock = Math.max(0, new Date(SEASON_TIP_OFF_ISO).getTime() - Date.now());
    const timeoutId = window.setTimeout(() => setDeadlineReached(true), msUntilLock);
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Live ranks: teamId -> 1-based position in the live conference order.
  const liveRanks = useMemo(() => {
    const map = new Map<string, number>();
    if (!data) return map;
    (["West", "East"] as Conference[]).forEach((conf) => {
      data.standings[conf].forEach((row, i) => map.set(row.teamId, i + 1));
    });
    return map;
  }, [data]);

  // Raw live rows, passed through for the comparison lists in board popups.
  const liveRanksData = useMemo(
    () => ({ West: data?.standings.West ?? [], East: data?.standings.East ?? [] }),
    [data],
  );

  // The season starts at tip-off; before that the "live" standings are 0-0
  // and the accuracy highlighting is meaningless, so it stays dormant.
  const seasonStarted = useMemo(() => {
    if (locked) return true; // frozen boards mean the season is under way
    const tipOff = data?.season.tipOff ? new Date(data.season.tipOff).getTime() : NaN;
    // Pre-existing pattern from the original implementation; reading the clock
    // once per data change is the intended behavior here.
    return Number.isFinite(tipOff) && Date.now() >= tipOff;
  }, [data, locked]);

  // Leaderboard rows — points per participant against the live order.
  const leaderboardRows = useMemo(() => {
    if (!data) return [];
    const live = {
      West: data.standings.West.map((r) => r.teamId),
      East: data.standings.East.map((r) => r.teamId),
    };
    return PARTICIPANTS.map((name) => {
      const picks = boards[name];
      const west = scoreConference(picks.West, live.West, "West");
      const east = scoreConference(picks.East, live.East, "East");
      return {
        name,
        points: west.points + east.points,
        max: west.max + east.max,
        perConf: [
          { conf: "West" as Conference, points: west.points, max: west.max },
          { conf: "East" as Conference, points: east.points, max: east.max },
        ],
      };
    });
  }, [data, boards]);

  const openRecord = useMemo(
    () => data?.participants.find((p) => p.name === openName) ?? null,
    [data, openName],
  );

  const updateLiveExtras = useCallback((extras: PredictionExtras) => {
    if (!openName) return;
    setDirtyBoards((current) => ({ ...current, [openName]: true }));
    setBoards((current) => ({
      ...current,
      [openName]: { ...(current[openName] ?? { West: chalkOrder("West"), East: chalkOrder("East") }), extras },
    }));
  }, [openName]);

  // --- drag handlers -------------------------------------------------------

  const moveTeam = useCallback(
    (
      boardName: string,
      teamId: string,
      conf: Conference,
      dropIndex: number,
      mode: "tile" | "gap",
    ) => {
      if (locked || !isUnlocked) return;
      setBoards((current) => {
        const board = current[boardName];
        if (!board) return current;

        // Find where the dragged team currently lives.
        const found = (["West", "East"] as Conference[])
          .map((c) => ({ conf: c, index: board[c].indexOf(teamId) }))
          .find((hit) => hit.index !== -1);
        if (!found) return current;
        const sourceConf = found.conf;
        const sourceIndex = found.index;

        const next: PredictionPicks = { West: [...board.West], East: [...board.East], extras: board.extras };

        if (mode === "tile" && conf === sourceConf) {
          // Dropped ON a tile in the same column: take that tile's slot —
          // a true swap, exactly what the drop position shows.
          if (dropIndex === sourceIndex) return current;
          const list = next[conf];
          [list[sourceIndex], list[dropIndex]] = [list[dropIndex], list[sourceIndex]];
          return { ...current, [boardName]: next };
        }

        // Everything else is an insertion at a gap between tiles. Clamped
        // because a cross-conference drop can land past the end of a shorter
        // list.
        const insertAt = Math.max(0, Math.min(dropIndex, board[conf].length));
        next[sourceConf].splice(sourceIndex, 1);
        next[conf].splice(insertAt, 0, teamId);
        return { ...current, [boardName]: next };
      });
    },
    [locked, isUnlocked],
  );

  const handleDragStart = useCallback((name: string, teamId: string) => {
    setDraggingTeamId(teamId);
    setActiveName(name);
  }, []);

  const handleDragOver = useCallback((name: string, conf: Conference, index: number) => {
    setDropSlot((prev) =>
      prev?.board === name && prev.conf === conf && prev.index === index
        ? prev
        : { board: name, conf, index },
    );
  }, []);

  const handleDrop = useCallback(
    (name: string, conf: Conference, index: number, mode: "tile" | "gap") => {
      const teamId = draggingTeamId;
      setDraggingTeamId(null);
      setDropSlot(null);
      if (!teamId) return;
      const board = boards[name];
      const sourceConf = board ? (["West", "East"] as Conference[]).find((candidate) => board[candidate].includes(teamId)) : undefined;
      const sourceIndex = sourceConf ? board?.[sourceConf].indexOf(teamId) : -1;
      const changed = sourceConf !== undefined && (mode === "gap" || sourceConf !== conf || sourceIndex !== index);
      if (changed) setDirtyBoards((current) => ({ ...current, [name]: true }));
      moveTeam(name, teamId, conf, index, mode);
    },
    [boards, draggingTeamId, moveTeam],
  );

  // --- persistence ---------------------------------------------------------

  async function saveBoard(name: string) {
    if (locked || passcode === null) return;
    const picks = boards[name];
    if (!picks) return;
    setSaving(true);
    setSaveError(null);
    try {
      await savePicks(name, picks, passcode);
      setData((prev) =>
        prev
          ? {
              ...prev,
              participants: prev.participants.map((p) =>
                p.name === name ? { ...p, picks, saved: true, updatedAt: new Date().toISOString() } : p,
              ),
            }
          : prev,
      );
      setDirtyBoards((current) => ({ ...current, [name]: false }));
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not reach the server.");
    } finally {
      setSaving(false);
    }
  }

  function handleEditClick(name: string) {
    if (locked) return; // button is hidden anyway
    if (isUnlocked) {
      // Unlocking always leaves the last board active; clicking its own
      // button again deactivates.
      setActiveName(activeName === name ? null : name);
    } else {
      // Remember which board we're unlocking so it auto-activates on success.
      pendingUnlockRef.current = name;
      setUnlockOpen(true);
    }
  }

  const handleCloseBoard = useCallback(() => {
    setOpenName(null);
    setHistoricalOpen(null);
    setActiveName(null);
    setDraggingTeamId(null);
    setDropSlot(null);
  }, []);

  // --- render ---------------------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <BasketballIcon className="size-12 animate-ball-bounce text-accent" />
        <span className="type-label text-muted">Bouncing the ball out…</span>
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className={`${PANEL} mx-auto max-w-5xl p-8 text-center`}>
        <p className="type-subheading">Airball.</p>
        <p className="mt-2 text-sm text-muted">{loadError ?? "No data"}</p>
        <button
          type="button"
          onClick={() => {
            setLoadError(null);
            setLoading(true);
            void load();
          }}
          className="btn mt-6"
        >
          Run it back
        </button>
      </div>
    );
  }

  const standingsTime = new Date(data.standings.fetchedAt).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <Heading className="text-center">Gradey Dick Fan Club predictions</Heading>
        <p className="mt-6 text-center text-sm text-muted">standings as of {standingsTime}</p>
      </header>

      {data.dbError ? (
        <div role="status" className={`${PANEL} px-6 py-8 text-center`}>
          <p>{data.dbError}</p>
          <p className="mt-1 text-sm text-muted">Past years are below.</p>
        </div>
      ) : (
        <Leaderboard
          rows={leaderboardRows}
          seasonLabel={data.season.key.replace("-", "–")}
          showMax={false}
          onOpen={(name, rank) => {
            setHistoricalOpen(null);
            setOpenName(name);
            setOpenRank(rank);
          }}
        />
      )}

      <div className="flex justify-center">
        <button
          type="button"
          aria-expanded={showPastYears}
          onClick={() => setShowPastYears((open) => !open)}
          className="btn"
        >
          {showPastYears ? "Hide past years" : "View past years"}
        </button>
      </div>

      {showPastYears && (
        <section id="past-years" className="scroll-mt-6 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
            <h3 className="type-subheading">Past years</h3>
            <nav aria-label="Past season navigation" className="flex flex-wrap gap-2">
              {PAST_SEASONS.map((season) => (
                <a
                  key={season.key}
                  href={`#past-${season.key}`}
                  className="border border-line px-3 py-1.5 text-sm font-semibold hover:bg-ink/10"
                >
                  {season.label}
                </a>
              ))}
            </nav>
          </div>

          {PAST_SEASONS.map((season) => (
            <section key={season.key} id={`past-${season.key}`} className="scroll-mt-6">
              <Leaderboard
                rows={scoredHistoricalRows(season)}
                seasonLabel={season.label}
                onOpen={(name, rank) => {
                  const row = season.rows.find((candidate) => candidate.name === name);
                  if (!row) return;
                  setHistoricalOpen({
                    seasonKey: season.key,
                    participant: {
                      name: row.name,
                      picks: row.picks,
                      saved: true,
                      updatedAt: null,
                    },
                    rank,
                  });
                }}
                interactive
              />
            </section>
          ))}
        </section>
      )}

      <BoardDialog
        isOpen={openName !== null || historicalOpen !== null}
        participant={historicalOpen?.participant ?? openRecord}
        rank={historicalOpen?.rank ?? openRank}
        picks={historicalOpen?.participant.picks ?? (openName ? boards[openName] ?? openRecord?.picks ?? null : null)}
        isUnlocked={historicalOpen ? false : isUnlocked}
        locked={locked || historicalOpen !== null}
        activeName={activeName}
        draggingTeamId={draggingTeamId}
        dropSlot={dropSlot}
        liveRanks={historicalOpen ? ranksFor(PAST_SEASONS.find((season) => season.key === historicalOpen.seasonKey)?.actualStandings ?? historicalStandingsFor(historicalOpen.seasonKey)) : liveRanks}
        liveRanksData={historicalOpen ? (PAST_SEASONS.find((season) => season.key === historicalOpen.seasonKey)?.actualStandings ?? historicalStandingsFor(historicalOpen.seasonKey)) : liveRanksData}
        actualChampion={historicalOpen ? PAST_SEASONS.find((season) => season.key === historicalOpen.seasonKey)?.actualChampion : undefined}
        actualAwards={historicalOpen ? PAST_SEASONS.find((season) => season.key === historicalOpen.seasonKey)?.actualAwards : { awards: {} }}
        extras={historicalOpen ? (PAST_SEASONS.find((season) => season.key === historicalOpen.seasonKey)?.rows.find((row) => row.name === historicalOpen.participant.name)?.extras) : (openName ? boards[openName]?.extras ?? { awards: {} } : undefined)}
        isSaved={historicalOpen ? true : Boolean(openName && openRecord?.saved && !dirtyBoards[openName])}
        readOnly={historicalOpen !== null}
        onExtrasChange={updateLiveExtras}
        showLiveRails
        seasonStarted={historicalOpen ? true : seasonStarted}
        saving={saving}
        saveError={saveError}
        onClose={handleCloseBoard}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onEditClick={handleEditClick}
        onSave={() => {
          if (openName) void saveBoard(openName);
        }}
      />

      <UnlockDialog
        isOpen={unlockOpen}
        onClose={() => setUnlockOpen(false)}
        onUnlocked={(entered) => {
          setPasscode(entered);
          // Jump straight into editing the board that was pending unlock.
          const target = pendingUnlockRef.current;
          pendingUnlockRef.current = null;
          if (target) {
            setActiveName(target);
            setOpenName(target);
          }
        }}
      />
    </div>
  );
}
