import data from "./players.json";
import type { PitchType } from "./pitchTypes.ts";

export type Pitcher = {
  player_id: number;
  player_name: string;
  team: string;
  hand: "R" | "L";
  /** Usage per pitch type over the past year, summing to ~100. */
  usage: Partial<Record<PitchType, number>>;
};

export type Batter = {
  player_id: number;
  player_name: string;
  team: string;
  hand: "R" | "L" | "S";
  /** Strikeout rate, percent (e.g. 25 = 25%). */
  k_rate: number;
};

export type PitchPlayerDataset = {
  season: string;
  pitchers: Pitcher[];
  batters: Batter[];
};

export const pitchPlayerData = data as PitchPlayerDataset;
