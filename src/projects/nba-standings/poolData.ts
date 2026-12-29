// Everything the pool reads and writes. The tables and functions are created by
// supabase/nba-standings.sql.
import { supabase } from '../../lib/supabase.ts'
import {
  currentEspnSeasonYear,
  fetchNbaStandings,
  seasonLabelFor,
  type NbaStandings,
} from './espn.ts'
import {
  PARTICIPANTS,
  SEASON_TIP_OFF_ISO,
  hydratePicks,
  isSeasonLocked,
  parsePicks,
  type PredictionPicks,
} from './nbaStandingsPicks.ts'

export interface PoolParticipant {
  name: string
  picks: PredictionPicks
  saved: boolean
  updatedAt: string | null
}

export interface PoolData {
  season: { key: string; locked: boolean; tipOff: string }
  standings: NbaStandings
  participants: PoolParticipant[]
  // Set when this season's picks could not be read.
  dbError: string | null
}

const NOT_SET_UP = "This season's picks aren't connected yet."

// The final standings, once saved by "npm run freeze-standings", replace the live ones.
async function loadStandings(season: string): Promise<NbaStandings> {
  if (supabase) {
    const { data } = await supabase
      .from('nba_standings_snapshots')
      .select('snapshot')
      .eq('season_key', season)
      .maybeSingle()
    if (data) return data.snapshot as NbaStandings
  }
  return fetchNbaStandings()
}

async function loadPicks(season: string) {
  if (!supabase) return { rows: [], error: NOT_SET_UP }
  const { data, error } = await supabase
    .from('nba_standings_predictions')
    .select('participant, picks, updated_at')
    .eq('season_key', season)
  if (error) return { rows: [], error: `Could not load this season's picks: ${error.message}` }
  if (data.length === 0) return { rows: [], error: NOT_SET_UP }
  return { rows: data, error: null }
}

export async function loadPool(): Promise<PoolData> {
  const season = seasonLabelFor(currentEspnSeasonYear())
  const [standings, { rows, error }] = await Promise.all([loadStandings(season), loadPicks(season)])

  return {
    season: { key: season, locked: isSeasonLocked(), tipOff: SEASON_TIP_OFF_ISO },
    standings,
    participants: PARTICIPANTS.map((name) => {
      const row = rows.find((r) => r.participant === name)
      return {
        name,
        picks: hydratePicks(row?.picks),
        saved: parsePicks(row?.picks) !== null,
        updatedAt: row?.updated_at ?? null,
      }
    }),
    dbError: error,
  }
}

// Both checks run inside the database, so the page cannot skip them.
export async function checkPasscode(passcode: string): Promise<boolean> {
  if (!supabase) throw new Error(NOT_SET_UP)
  const { data, error } = await supabase.rpc('nba_standings_check_passcode', {
    p_season: seasonLabelFor(currentEspnSeasonYear()),
    p_passcode: passcode,
  })
  if (error) throw new Error(error.message)
  return data === true
}

export async function savePicks(participant: string, picks: PredictionPicks, passcode: string) {
  if (!supabase) throw new Error(NOT_SET_UP)
  const valid = parsePicks(picks)
  if (!valid) throw new Error('Each conference needs its 15 teams once each, and a valid champion.')
  const { error } = await supabase.rpc('nba_standings_save_picks', {
    p_season: seasonLabelFor(currentEspnSeasonYear()),
    p_participant: participant,
    p_picks: valid,
    p_passcode: passcode,
  })
  if (error) throw new Error(error.message)
}
