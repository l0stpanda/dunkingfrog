import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import Heading from "../../components/Heading.tsx";
import PlayerSelect from "../PlayerSelect.tsx";
import { archetypes, players, playersById, season, lastSeason } from "./archetypes.ts";
import PlayerCard, { PlayerLinks } from "./PlayerCard.tsx";

// Every archetype, as a card that opens its list of players.
function ArchetypeGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {archetypes.map((type) => (
        <Link
          key={type.name}
          to={`?type=${encodeURIComponent(type.name)}`}
          className="panel group flex flex-col p-6"
        >
          <h3 className="text-lg underline-offset-4 group-hover:underline">{type.name}</h3>
          <p className="mt-1 text-sm text-muted">{type.players.length} players</p>
          <p className="mt-4 text-sm">
            {type.players
              .slice(0, 3)
              .map((p) => p.player_name)
              .join(", ")}
          </p>
          <span aria-hidden className="mt-auto pt-4 text-xl">
            →
          </span>
        </Link>
      ))}
    </div>
  );
}

// The open player or archetype is in the address, so it can be shared and the back button works.
export default function Page() {
  const [params, setParams] = useSearchParams();
  const player = playersById.get(Number(params.get("player")));
  const type = archetypes.find((a) => a.name === params.get("type"));

  const items = useMemo(
    () => players.map((p) => ({ ...p, detail: `${p.team} · ${p.archetype}` })),
    [],
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="w-full max-w-lg">
          <PlayerSelect
            placeholder="Search a player…"
            players={items}
            selected={null}
            onSelect={(p) => p && setParams({ player: String(p.player_id) })}
            clearOnSelect
          />
        </div>
        <p className="text-sm text-muted">
          {season} season · {players.length} players
          <br />
          Shot profiles also count {lastSeason}, at half weight
        </p>
      </div>

      {(player || type) && (
        <Link to="?" className="btn">
          ← All archetypes
        </Link>
      )}

      {player ? (
        <PlayerCard key={player.player_id} player={player} />
      ) : type ? (
        <section>
          <Heading>{type.name}</Heading>
          <p className="mt-2 mb-8 text-muted">{type.players.length} players, top scorers first</p>
          <PlayerLinks players={type.players} />
        </section>
      ) : (
        <section>
          <Heading className="mb-8">The archetypes</Heading>
          <ArchetypeGrid />
        </section>
      )}
    </div>
  );
}
