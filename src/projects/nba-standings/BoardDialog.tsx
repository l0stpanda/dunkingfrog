import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { AwardKey, PredictionExtras, PredictionPicks } from "./nbaStandingsPicks.ts";
import { TEAMS_BY_ID, type Conference } from "./nbaTeams.ts";
import ParticipantBoard from "./ParticipantBoard.tsx";
import { EXACT, LiveStandingsList, PANEL, PANEL_HEAD } from "./parts.tsx";
import type { Standings } from "./pastSeasons.ts";
import type { PoolParticipant } from "./poolData.ts";

const AWARD_LABELS: AwardKey[] = ["MVP", "ROY", "MIP", "DPOY", "6MOY", "CPOY", "COY", "FMVP"];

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
          const awardKey = label as AwardKey;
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
          const key = label as AwardKey;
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

/** The popup: one person's board with the standings on either side. */
export default function BoardDialog({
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
  liveRanksData: Standings;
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
          <aside className="pointer-events-auto hidden w-64 shrink-0 self-start xl:block">
              <LiveStandingsList rows={liveRanksData.West} champion={actualChampion} standingsLabel={readOnly ? "Actual standings" : undefined} />
            </aside>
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
          <aside className="pointer-events-auto hidden w-64 shrink-0 space-y-4 self-start xl:block">
              <LiveStandingsList rows={liveRanksData.East} champion={actualChampion} standingsLabel={readOnly ? "Actual standings" : undefined} />
              {actualAwards && <ActualAwardsCard awards={actualAwards} />}
            </aside>
        </div>
      </div>
    </div>,
    document.body,
  );
}
