// Checks the browser's pitch model against the real one in Python, using real pitches.
// The fixture and model.json are both written by `sports publish` in the sports-analytics-portfolio repo.
//
// Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  buildFeatureVector,
  predictProba,
  type AtBatContext,
  type PitchModel,
} from "../src/projects/behind-the-plate/pitchPredictor.ts";
import { PITCH_TYPES } from "../src/projects/behind-the-plate/pitchTypes.ts";

const readJson = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

const model: PitchModel = readJson("../public/projects/behind-the-plate/model.json");
const { cases }: { cases: { context: AtBatContext; x: number[]; proba: number[] }[] } = readJson(
  "./behind-the-plate.fixture.json",
);

test("inputs match the ones Python trained on", () => {
  assert.ok(cases.length > 0);
  for (const { context, x } of cases) assert.deepEqual(buildFeatureVector(context), x);
  assert.equal(cases[0].x.length, model.features.length);
});

test("probabilities match Python's within 1e-4", () => {
  for (const { x, proba } of cases) {
    predictProba(model, x).forEach((got, i) => {
      assert.ok(Math.abs(got - proba[i]) < 1e-4, `${model.pitch_types[i]}: ${got}, expected ${proba[i]}`);
    });
  }
});

test("probabilities add up to 1, in the site's pitch order", () => {
  assert.deepEqual(model.pitch_types, [...PITCH_TYPES]);
  const sum = predictProba(model, cases[0].x).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
});

test("switch hitters bat from the side opposite the pitcher", () => {
  const at = (pitcherHand: "L" | "R", batterHand: "L" | "R" | "S") =>
    buildFeatureVector({ ...cases[0].context, pitcherHand, batterHand });
  assert.deepEqual(at("R", "S"), at("R", "L"));
  assert.deepEqual(at("L", "S"), at("L", "R"));
});
