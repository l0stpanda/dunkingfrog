import data from "./players.json";

export type ZoneKey = "rim" | "paint_non_ra" | "midrange" | "corner3" | "above_break3";

export type PlayerArchetype = {
  player_id: number;
  player_name: string;
  team: string; // abbreviation, e.g. "LAL"
  archetype: string;
  three_point_rate: number;
  pct_assisted: number;
  total_fga: number; // this season
  weighted_fga: number; // behind the shot percentages: this season plus half of last season
  ppg: number;
  rpg: number;
  apg: number;
} & Record<`pct_fga_${ZoneKey}` | `fgpct_${ZoneKey}`, number>;

export const {
  season,
  last_season: lastSeason,
  players,
} = data as { season: string; last_season: string; players: PlayerArchetype[] };

export const ZONES: { key: ZoneKey; name: string }[] = [
  { key: "rim", name: "At the rim" },
  { key: "paint_non_ra", name: "Paint" },
  { key: "midrange", name: "Mid-range" },
  { key: "corner3", name: "Corner 3" },
  { key: "above_break3", name: "Above the break 3" },
];

export const playersById = new Map(players.map((p) => [p.player_id, p]));

const byPoints = (a: PlayerArchetype, b: PlayerArchetype) => b.ppg - a.ppg;

/** Every archetype with its players, top scorers first. */
export const archetypes = [...new Set(players.map((p) => p.archetype))]
  .sort()
  .map((name) => ({ name, players: players.filter((p) => p.archetype === name).sort(byPoints) }));

const share = (p: PlayerArchetype, zone: ZoneKey) => p[`pct_fga_${zone}`];
const attempts = (p: PlayerArchetype, zone: ZoneKey) => share(p, zone) * p.weighted_fga;
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

// Averages over the players here. FG% only counts players with 20 or more shots from the zone.
const AVERAGES = Object.fromEntries(
  ZONES.map(({ key }) => {
    const fg = players.filter((p) => attempts(p, key) >= 20).map((p) => p[`fgpct_${key}`]);
    const fgMean = mean(fg);
    const spread = Math.sqrt(mean(fg.map((v) => (v - fgMean) ** 2)));
    return [key, { share: mean(players.map((p) => share(p, key))), fg: fgMean, spread }];
  }),
) as Record<ZoneKey, { share: number; fg: number; spread: number }>;

/** -2 (well below average) to 2 (well above), or null with fewer than 10 shots to judge by. */
export type Level = -2 | -1 | 0 | 1 | 2 | null;

export function zoneStats(player: PlayerArchetype, zone: ZoneKey) {
  const average = AVERAGES[zone];
  const fg = player[`fgpct_${zone}`];
  const z = (fg - average.fg) / average.spread;
  const size = Math.abs(z) < 0.5 ? 0 : Math.abs(z) < 1.25 ? 1 : 2;
  const level = attempts(player, zone) < 10 ? null : ((Math.sign(z) * size || 0) as Level);
  return { share: share(player, zone), averageShare: average.share, fg, averageFg: average.fg, level };
}

/** Players of the same archetype who spread their shots most alike. */
export function similarPlayers(player: PlayerArchetype, count = 5) {
  const distance = (other: PlayerArchetype) =>
    Math.hypot(
      ...ZONES.map(({ key }) => share(other, key) - share(player, key)),
      other.pct_assisted - player.pct_assisted,
    );
  return players
    .filter((p) => p.archetype === player.archetype && p !== player)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, count);
}
