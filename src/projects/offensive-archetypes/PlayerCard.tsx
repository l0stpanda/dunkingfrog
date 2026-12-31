import { useState } from "react";
import { Link } from "react-router";
import { Scrap } from "../../components/Torn.tsx";
import { TEAMS_BY_ID } from "../nba-standings/nbaTeams.ts";
import { similarPlayers, zoneStats, ZONES, type PlayerArchetype } from "./archetypes.ts";
import ShotChart, { percent } from "./ShotChart.tsx";

const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

function Headshot({ player }: { player: PlayerArchetype }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative h-32 w-44 shrink-0 overflow-hidden sm:h-36 sm:w-50">
      <Scrap tear={2} className="absolute inset-x-0 top-6 bottom-0 bg-clay" />
      {failed ? (
        <span aria-hidden className="absolute inset-0 grid place-items-center pt-6 font-title text-4xl font-bold text-white">
          {initials(player.player_name)}
        </span>
      ) : (
        <img
          src={`https://cdn.nba.com/headshots/nba/latest/260x190/${player.player_id}.png`}
          alt={player.player_name}
          onError={() => setFailed(true)}
          className="absolute inset-x-0 bottom-1 mx-auto h-full object-contain object-bottom"
        />
      )}
    </div>
  );
}

// How the player's shots are split, against the average player.
function ZoneTable({ player }: { player: PlayerArchetype }) {
  const rows = ZONES.map((zone) => ({ ...zone, ...zoneStats(player, zone.key) }));
  const widest = Math.max(...rows.flatMap((row) => [row.share, row.averageShare]));
  return (
    <table className="w-full text-sm">
      <thead className="type-label text-left text-muted">
        <tr>
          <th className="pb-2">Zone</th>
          <th className="w-full pb-2 pl-3" colSpan={2}>
            Share of shots
          </th>
          <th className="pb-2 pl-3 text-right">FG%</th>
          <th className="pb-2 pl-3 text-right">Avg</th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {rows.map((row) => (
          <tr key={row.key} className="border-t border-line">
            <th className="min-w-22 py-3 text-left font-semibold sm:whitespace-nowrap">{row.name}</th>
            <td className="w-full pl-3" title={`Average player: ${percent(row.averageShare)}`}>
              <div className="relative h-4">
                <div className="shot-bar h-full" style={{ width: `${(row.share / widest) * 100}%` }} />
                <div
                  className="absolute -inset-y-1 w-0.5 bg-ink"
                  style={{ left: `calc(${(row.averageShare / widest) * 100}% - 2px)` }}
                />
              </div>
            </td>
            <td className="pl-2 text-right">{percent(row.share)}</td>
            <td className="pl-3 text-right font-semibold">{row.level === null ? "–" : percent(row.fg)}</td>
            <td className="pl-3 text-right text-muted">{percent(row.averageFg)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function PlayerCard({ player }: { player: PlayerArchetype }) {
  const team = TEAMS_BY_ID.get(player.team);
  const stats: [string, string][] = [
    ["Points", player.ppg.toFixed(1)],
    ["Rebounds", player.rpg.toFixed(1)],
    ["Assists", player.apg.toFixed(1)],
    ["Shots taken", player.total_fga.toLocaleString("en-US")],
    ["From three", percent(player.three_point_rate)],
    ["Makes assisted", percent(player.pct_assisted)],
  ];

  return (
    <section aria-labelledby="player-profile-name" className="panel">
      <header className="flex flex-wrap items-end gap-x-8 gap-y-5 px-5 py-6 sm:px-8">
        <Headshot player={player} />
        <div>
          <p className="type-label text-muted">{team ? `${team.city} ${team.name}` : player.team}</p>
          <h2 id="player-profile-name" className="mt-1 type-heading">
            {player.player_name}
          </h2>
          <Link
            to={`?type=${encodeURIComponent(player.archetype)}`}
            className="mt-3 inline-block bg-button px-3 py-1 text-sm font-semibold text-on-button hover:brightness-110"
          >
            {player.archetype}
          </Link>
        </div>
      </header>

      <dl className="grid grid-cols-3 border-y border-line lg:grid-cols-6">
        {stats.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse px-3 py-4 text-center">
            <dt className="text-xs text-muted sm:text-sm">{label}</dt>
            <dd className="font-title text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-10 p-5 sm:p-8 lg:grid-cols-2 lg:gap-14">
        <ShotChart player={player} />
        <div>
          <h3 className="type-subheading">Shot diet</h3>
          <p className="mt-1 mb-5 text-sm text-muted">The line marks the average player.</p>
          <ZoneTable player={player} />
        </div>
      </div>

      <div className="border-t border-line p-5 sm:p-8">
        <h3 className="type-subheading">Most alike</h3>
        <PlayerLinks players={similarPlayers(player)} className="mt-4" />
      </div>
    </section>
  );
}

export function PlayerLinks({ players, className = "" }: { players: PlayerArchetype[]; className?: string }) {
  return (
    <ul className={`grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 ${className}`}>
      {players.map((p) => (
        <li key={p.player_id}>
          <Link
            to={`?player=${p.player_id}`}
            className="flex h-full items-center justify-between gap-3 border border-line px-4 py-2.5 text-sm hover:bg-ink/10"
          >
            <span className="font-semibold">{p.player_name}</span>
            <span className="text-muted">{p.team}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
