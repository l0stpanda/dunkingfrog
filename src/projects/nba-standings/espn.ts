// Live NBA standings from ESPN's public feed. It needs no key and allows
// requests from any website, so the browser can read it directly.
import { teamFromEspnAbbr } from './nbaTeams.ts'

export interface NbaStandingRow {
  teamId: string
  wins: number
  losses: number
  winPct: number
  streak: string
}

export interface NbaStandings {
  seasonLabel: string
  fetchedAt: string
  West: NbaStandingRow[]
  East: NbaStandingRow[]
}

interface EspnEntry {
  team?: { abbreviation?: string }
  stats?: { name?: string; displayValue?: string }[]
}

interface EspnResponse {
  children?: { name?: string; standings?: { entries?: EspnEntry[] } }[]
}

// ESPN names a season by the year it ends; a new one starts each July.
export const currentEspnSeasonYear = (now = new Date()) =>
  now.getUTCFullYear() + (now.getUTCMonth() >= 6 ? 1 : 0)

export const seasonLabelFor = (year: number) => `${year - 1}-${String(year).slice(2)}`

export function parseNbaStandingsRows(entries: EspnEntry[] = []): NbaStandingRow[] {
  return entries
    .flatMap((entry) => {
      const team = teamFromEspnAbbr(entry.team?.abbreviation)
      if (!team) return []
      const stat = (name: string) => entry.stats?.find((s) => s.name === name)?.displayValue
      const num = (name: string) => Number(stat(name)) || 0
      const row = {
        teamId: team.id,
        wins: num('wins'),
        losses: num('losses'),
        winPct: num('winPercent'),
        streak: stat('streak') ?? '',
      }
      return [{ row, seed: num('playoffSeed') || 99 }]
    })
    .sort((a, b) => a.seed - b.seed)
    .map(({ row }) => row)
}

export async function fetchNbaStandings(year = currentEspnSeasonYear()): Promise<NbaStandings> {
  const response = await fetch(
    `https://site.web.api.espn.com/apis/v2/sports/basketball/nba/standings?region=us&lang=en&contentorigin=espn&season=${year}`,
  )
  if (!response.ok) throw new Error(`ESPN responded ${response.status}`)
  const { children = [] } = (await response.json()) as EspnResponse
  const conference = (name: string) =>
    parseNbaStandingsRows(children.find((c) => c.name?.startsWith(name))?.standings?.entries)

  const standings = {
    seasonLabel: seasonLabelFor(year),
    fetchedAt: new Date().toISOString(),
    West: conference('Western'),
    East: conference('Eastern'),
  }
  if (standings.West.length !== 15 || standings.East.length !== 15) {
    throw new Error('ESPN sent incomplete standings')
  }
  return standings
}
