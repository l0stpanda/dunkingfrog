import type { PredictionPicks } from "./nbaStandingsPicks.ts";
import { TEAMS_BY_ID, type Conference } from "./nbaTeams.ts";
import { EXACT, NEAR, PANEL, PANEL_HEAD, TeamChip } from "./parts.tsx";

/** One person's West and East columns. Tiles can be dragged while editing. */
export default function ParticipantBoard({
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
          ? NEAR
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
