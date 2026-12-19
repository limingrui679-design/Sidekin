import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {pairedBlocks, parse, predict, scoreCell, summarise} from "./replay.mjs";

function rows(count, ms) {
  return Array.from({length: count}, (_, index) => ({index, condition: "100/5", ms}));
}
const trial = (local, transferred, targets) => ({
  task: "Pointing", training: [local, transferred], test: [targets, []]
});

test("unverified input cannot reach the parser", () => {
  assert.throws(() => parse(Buffer.from("invalid")), /Unrecognised trial source/);
});

test("training uses only the first 24 block-zero indices regardless of input order or test values", () => {
  const pair = {DESKTOP: [rows(25, 200), rows(3, 700)], TOUCH: [rows(24, 400), rows(3, 900)]};
  pair.DESKTOP[0][24].ms = 50000;
  pair.DESKTOP[0].reverse();
  const [p] = pairedBlocks({Pointing: pair});
  assert.deepEqual(p.training, [Array(24).fill(200), Array(24).fill(400)]);
  assert.deepEqual(p.test, [[700, 700, 700], [900, 900, 900]]);
  pair.TOUCH[1][1].index = 0;
  assert.deepEqual(pairedBlocks({Pointing: pair}), []);
});

test("estimators and targets use strict survivor sets and comparisons share support", () => {
  const short = [...Array(7).fill(300), 200];
  const long = [...Array(8).fill(300), 200];
  assert.equal(predict(short, 200), null);
  assert.equal(predict(long, 200), 100);
  const s = summarise([[scoreCell(trial(long, short, [100, 200, 250]), 0, 200)]]);
  assert.equal(s.eligible, 1);
  assert.equal(s.common, 0);
  assert.deepEqual(s.issued, {local: 1, transferred: 0, combined: 1, staticLocal: 1, mixedTasks: 1});
  assert.equal(s.scores, undefined);
});

test("geometry sensitivity pairs repeated conditions once and skips unmatched rows", () => {
  const pair = {DESKTOP: [rows(25, 100), rows(3, 100)], TOUCH: [rows(24, 300), rows(3, 500)]};
  pair.DESKTOP[0][0] = {index: 0, condition: "100/10", ms: 50};
  const [p] = pairedBlocks({Pointing: pair});
  assert.equal(p.training[0][0], 50);
  assert.deepEqual(p.matched, [Array(24).fill(100), Array(24).fill(300)]);
  pair.DESKTOP[0].pop();
  assert.equal(pairedBlocks({Pointing: pair})[0].matched, null);
});

test("person-weighted pinball differences do not overweight participants with many trials", () => {
  const local = Array(24).fill(100), other = Array(24).fill(200);
  const a = scoreCell(trial(local, other, [100, 100, 100]), 0, 0);
  const b = scoreCell(trial(local, other, [200]), 0, 0);
  const result = summarise([[a], [b]]);
  assert.deepEqual(result.scores.local, {personMeanLossMs: 40, coveredTrials: 3});
  assert.deepEqual(result.scores.transferred, {personMeanLossMs: 10, coveredTrials: 4});
  assert.equal(result.transferredMinusLocal.meanMs, -30);
  assert.deepEqual(result.transferredMinusLocal.bootstrap95Ms, [-80, 20]);
  assert.equal(result.transferredMinusLocal.localWins, 1);
  assert.equal(summarise([[a, b]]).transferredMinusLocal.meanMs, -5);
});

test("published age rows reconcile with both directions, all four tasks and the study table", () => {
  const read = file => readFileSync(new URL(file, import.meta.url), "utf8");
  const report = JSON.parse(read("results.json"));
  const page = read("README.md");
  const fmt = n => n.toLocaleString("en-US");
  assert.deepEqual(report.checkpoints.map(c => c.ageMs), [0, 200, 400, 600]);
  for (const {ageMs, overall, byTarget, byTask} of report.checkpoints) {
    for (const groups of [Object.values(byTarget), Object.values(byTask)]) {
      for (const key of ["eligible", "common"]) {
        assert.equal(groups.reduce((s, g) => s + g[key], 0), overall[key]);
      }
      for (const [method, score] of Object.entries(overall.scores)) {
        assert.equal(groups.reduce((s, g) => s + g.scores[method].coveredTrials, 0), score.coveredTrials);
        assert(overall.common <= overall.issued[method] && overall.issued[method] <= overall.eligible);
      }
    }
    const label = ageMs ? ageMs + " ms" : "Start";
    const count = fmt(overall.common) + " / " + fmt(overall.eligible);
    const decimals = new Intl.NumberFormat("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
    const losses = Object.values(overall.scores).map(r => decimals.format(r.personMeanLossMs));
    assert(page.includes([label, count, ...losses].join(" | ")), "Study table is stale for " + label);
  }
});
