import type { Conference } from "./nbaTeams.ts";
import { PANEL, PANEL_HEAD } from "./parts.tsx";

/** Points table. Clicking a row opens that person's board. */
export default function Leaderboard({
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
