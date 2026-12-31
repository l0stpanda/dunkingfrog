// Small pieces shared by the pool's components.

import type { NbaStandingRow } from "./espn.ts";
import { TEAMS_BY_ID, type NbaTeam } from "./nbaTeams.ts";

/** Inline SVG basketball: the loading spinner. */
export function BasketballIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="16" cy="16" r="14.5" />
      <path d="M16 1.5v29M1.5 16h29M5.2 6.2c6 5.4 6 14.2 0 19.6M26.8 6.2c-6 5.4-6 14.2 0 19.6" />
    </svg>
  );
}

// The site's panel look: one tone darker than the page, square, thin border.
export const PANEL = "panel";
export const PANEL_HEAD = "flex flex-wrap items-center justify-between gap-3 border-b border-line bg-ink/5 px-5 py-4";
// How close a pick was. Colors are in pool.css.
export const EXACT = "pick-exact";
export const NEAR = "pick-near";

/** Team logo on a pale ringed circle, like the Doom Score teams, so dark logos show on any background. */
export function TeamChip({ team }: { team: NbaTeam }) {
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
export function LiveStandingsList({ rows, champion, standingsLabel }: { rows: NbaStandingRow[]; champion?: string; standingsLabel?: string }) {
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
