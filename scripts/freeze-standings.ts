// Prints SQL that saves today's NBA standings as the season's final ones.
// Run with: npm run freeze-standings (see supabase/README.md)
import { fetchNbaStandings } from '../src/projects/nba-standings/espn.ts'

const standings = await fetchNbaStandings()
const json = JSON.stringify(standings).replaceAll("'", "''")
console.log(
  `insert into public.nba_standings_snapshots (season_key, snapshot) values ('${standings.seasonLabel}', '${json}') on conflict do nothing;`,
)
