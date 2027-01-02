// Definitions describe measured inputs, not a promise that every input has a nonzero coefficient.
import type { Pillar } from './config'

const definitions: Record<Pillar, string> = {
  Results: 'Win rate and scoring margin, and whether the margin is growing or shrinking. Early in a season, last season’s results are mixed in.',
  Stars: 'How good the team’s best players have been over the last three seasons, and how old they are. Seasons a player missed don’t count against them.',
  Continuity: 'How much of a previous season’s playing time is still on the team.',
  Draft: 'How many picks the team made in the last three drafts, and how high they were. Future picks it owns aren’t counted.',
  Age: 'The average age of the roster, weighted by playing time.',
}

/** How a star is measured, the only thing that differs between leagues. */
const starMeasure: Record<string, string> = {
  NBA: 'The top three players, by box-score production (Game Score).',
  WNBA: 'The top three players, by box-score production (Game Score).',
  MLB: 'The top five players, by runs above a replacement player, for hitters and pitchers.',
  NFL: 'The top five players, by expected points added on offense and by sacks, interceptions and similar plays on defense. Blocking isn’t measured.',
  NHL: 'The top five players, by goals, assists and shots, or by goals prevented for goalies.',
  PWHL: 'The top five players, by goals, assists and shots, or by goals prevented for goalies.',
}

export function pillarHelp(league: string, pillar: Pillar): string {
  const measure = pillar === 'Stars' ? starMeasure[league] : undefined
  return measure ? `${definitions[pillar]} ${measure}` : definitions[pillar]
}

export function pillarEffect(value: number | null): string {
  if (value === null) return 'n/a: no measured contribution is available for this team and forecast. This is different from zero.'
  if (value === 0) return 'This attribute contributes zero to this forecast.'
  return value > 0 ? 'This attribute pushes this forecast toward a worse outlook.' : 'This attribute pulls this forecast toward a better outlook.'
}
