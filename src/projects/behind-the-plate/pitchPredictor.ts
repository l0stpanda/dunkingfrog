/**
 * Client-side inference for the XGBoost pitch predictor.
 *
 * The model lives in public/projects/behind-the-plate/model.json, written by `sports publish` in
 * https://github.com/l0stpanda/sports-analytics-portfolio. This reimplements xgboost's
 * `multi:softprob` prediction:
 *
 *     raw[c]  = base_score[c] + sum of leaf values over trees assigned to class c
 *     prob[c] = softmax(raw)[c]
 *
 * Each tree belongs to exactly one class (model.trees[i].c); internal nodes
 * are traversed with `feature[f[node]] < s[node] ? left : right`.
 *
 * The inputs must match projects/pitch_prediction/features.py in that repo. The tests check
 * both against real pitches.
 */

import { PITCH_TYPES, type PitchType } from "./pitchTypes.ts";

export type PitchModelTree = {
  c: number; // class index this tree votes for
  l: number[]; // left child per node (-1 = leaf)
  r: number[]; // right child per node (-1 = leaf)
  s: number[]; // split threshold (internal) or leaf value
  f: number[]; // feature index per split
};

export type PitchModel = {
  model_version: string; // the last day of games it learned from, e.g. "2026-10-28"
  accuracy: number; // percent right on later games it had not seen
  pitch_types: string[];
  features: string[];
  base_score: number[];
  trees: PitchModelTree[];
};

export type PitchProbabilities = { type: PitchType; prob: number }[];

let modelPromise: Promise<PitchModel> | null = null;

/** Lazily fetch + parse the model once per page load. */
export function loadPitchModel(): Promise<PitchModel> {
  if (!modelPromise) {
    modelPromise = fetch("/projects/behind-the-plate/model.json")
      .then((res) => {
        if (!res.ok) throw new Error(`model fetch failed: ${res.status}`);
        return res.json() as Promise<PitchModel>;
      })
      .catch((err) => {
        modelPromise = null; // allow retry
        throw err;
      });
  }
  return modelPromise;
}

/** Full softmax probability vector over the model's 12 pitch classes. */
export function predictProba(model: PitchModel, features: number[]): number[] {
  const raws = model.base_score.slice();
  for (const tree of model.trees) {
    const { l, r, s, f } = tree;
    let node = 0;
    while (l[node] !== -1 && r[node] !== -1) {
      node = features[f[node]] < s[node] ? l[node] : r[node];
    }
    raws[tree.c] += s[node];
  }
  const max = Math.max(...raws);
  const exps = raws.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
}

export function predictProbabilities(model: PitchModel, features: number[]): PitchProbabilities {
  const probs = predictProba(model, features);
  return PITCH_TYPES.map((type, i) => ({ type, prob: probs[i] })).sort((a, b) => b.prob - a.prob);
}

// ---------------------------------------------------------------------------
// Feature vector construction
// ---------------------------------------------------------------------------

export type AtBatContext = {
  balls: number;
  strikes: number;
  pitcherHand: "R" | "L";
  batterHand: "R" | "L" | "S";
  outs: number;
  inning: number;
  /** Pitches thrown by the pitcher so far this game. */
  pitchesThrown: number;
  /** Strikeouts per 100 plate appearances, e.g. 25. */
  batterKRate: number;
  runnerOn1b: boolean;
  runnerOn2b: boolean;
  runnerOn3b: boolean;
  /** Home team's runs minus away team's runs. */
  homeLead: number;
  usage: Partial<Record<PitchType, number>>;
};

const HAND = { L: 0, R: 1 };

export function buildFeatureVector(ctx: AtBatContext): number[] {
  // Switch hitters bat from the side opposite the pitcher's hand.
  const batter = ctx.batterHand === "S" ? (ctx.pitcherHand === "R" ? "L" : "R") : ctx.batterHand;
  return [
    ctx.balls,
    ctx.strikes,
    HAND[ctx.pitcherHand],
    HAND[batter],
    ctx.outs,
    ctx.inning,
    ctx.pitchesThrown,
    ctx.batterKRate,
    Number(ctx.runnerOn1b),
    Number(ctx.runnerOn2b),
    Number(ctx.runnerOn3b),
    ctx.homeLead,
    ...PITCH_TYPES.map((type) => ctx.usage[type] ?? 0),
  ];
}
