import { archetypeData } from './archetypes.ts'
import PlayerSearch from './PlayerSearch.tsx'

export default function Page() {
  return (
    <>
      <p className="mb-6 text-sm text-muted">
        {archetypeData.season} season · {archetypeData.players.length} players
      </p>
      <PlayerSearch players={archetypeData.players} />
    </>
  )
}
