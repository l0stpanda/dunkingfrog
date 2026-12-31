// The NBA standings prediction pool: loads it (poolData.ts) and holds its state.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Heading from "../../components/Heading.tsx";
import BoardDialog from "./BoardDialog.tsx";
import Leaderboard from "./Leaderboard.tsx";
import {
  PARTICIPANTS,
  SEASON_TIP_OFF_ISO,
  isSeasonLocked,
  scoreConference,
  type PredictionExtras,
  type PredictionPicks,
} from "./nbaStandingsPicks.ts";
import { chalkOrder, type Conference } from "./nbaTeams.ts";
import { BasketballIcon, PANEL } from "./parts.tsx";
import { PAST_SEASONS, scoredHistoricalRows } from "./pastSeasons.ts";
import "./pool.css";
import { loadPool, savePicks, type PoolData, type PoolParticipant } from "./poolData.ts";
import UnlockDialog from "./UnlockDialog.tsx";

const CONFERENCES: Conference[] = ["West", "East"];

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

  // The past season whose board is open, if any.
  const pastSeason = PAST_SEASONS.find((season) => season.key === historicalOpen?.seasonKey);
  const pastRow = pastSeason?.rows.find((row) => row.name === historicalOpen?.participant.name);

  // teamId -> position in its conference, in the open past season or right now.
  const liveRanks = useMemo(() => {
    const map = new Map<string, number>();
    const standings = pastSeason?.actualStandings ?? data?.standings;
    if (!standings) return map;
    CONFERENCES.forEach((conf) => standings[conf].forEach((row, i) => map.set(row.teamId, i + 1)));
    return map;
  }, [data, pastSeason]);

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
        const found = CONFERENCES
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
      const sourceConf = board ? CONFERENCES.find((candidate) => board[candidate].includes(teamId)) : undefined;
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
        liveRanks={liveRanks}
        liveRanksData={pastSeason?.actualStandings ?? data.standings}
        actualChampion={pastSeason?.actualChampion}
        actualAwards={pastSeason ? pastSeason.actualAwards : { awards: {} }}
        extras={pastSeason ? pastRow?.extras : openName ? (boards[openName]?.extras ?? { awards: {} }) : undefined}
        isSaved={historicalOpen ? true : Boolean(openName && openRecord?.saved && !dirtyBoards[openName])}
        readOnly={historicalOpen !== null}
        onExtrasChange={updateLiveExtras}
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
