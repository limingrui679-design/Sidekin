// Run with Node 22.18+ using its native type stripping and the desktop estimator.
import { readFileSync, writeFileSync } from "node:fs";
import { observeTiming, remainingTime } from "../src/shared/task-timing.ts";

function load(file, heldOut) {
  return readFileSync(
    new URL("../tests/fixtures/" + file, import.meta.url),
    "utf8",
  )
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [id, attempt, start, end] = line.split(",");
      const run = {
        id: `${id}/${attempt}`,
        start: Date.parse(start),
        end: Date.parse(end),
        heldOut,
      };
      if (
        !Number.isFinite(run.start) ||
        !Number.isFinite(run.end) ||
        run.end < run.start
      )
        throw Error("Invalid run timestamp");
      return run;
    });
}
const runs = [
  ...load("cli-trunk-timing.csv", false),
  ...load("cli-trunk-november.csv", true),
];
if (new Set(runs.map((r) => r.id)).size !== runs.length)
  throw Error("Duplicate workflow attempt");
function score(ageSeconds) {
  const events = [];
  for (const run of runs) {
    events.push([run.start, 0, run], [run.end, 1, run]);
    if (run.heldOut && run.end > run.start + ageSeconds * 1000)
      events.push([run.start + ageSeconds * 1000, 2, run]);
  }
  events.sort(
    (a, b) => a[0] - b[0] || a[1] - b[1] || a[2].id.localeCompare(b[2].id),
  );
  let history = [],
    eligible = 0,
    issued = 0,
    predictedError = 0,
    baselineError = 0,
    upperIssued = 0,
    upperCovered = 0;
  for (const [now, type, run] of events) {
    if (type < 2) {
      history = observeTiming(
        history,
        run.id,
        type === 0 ? "running" : "completed",
        now,
      );
      continue;
    }
    eligible++;
    const predicted = remainingTime(history, run.id, now);
    if (!predicted) continue;
    const completed = history
      .filter((v) => typeof v === "number")
      .sort((a, b) => a - b);
    const baseline = Math.max(
      0,
      completed[Math.ceil(completed.length / 2) - 1] - ageSeconds * 1000,
    );
    const remaining = run.end - now;
    issued++;
    predictedError += Math.abs(predicted.medianMs - remaining);
    baselineError += Math.abs(baseline - remaining);
    if (predicted.p80Ms !== null) {
      upperIssued++;
      if (remaining <= predicted.p80Ms) upperCovered++;
    }
  }
  const maeSeconds = (sum) =>
    issued ? Number((sum / issued / 1000).toFixed(1)) : null;
  return {
    ageSeconds,
    eligible,
    issued,
    conditionalMaeSeconds: maeSeconds(predictedError),
    baselineMaeSeconds: maeSeconds(baselineError),
    upperIssued,
    upperCovered,
  };
}
const result = {
  historyRuns: runs.filter((r) => !r.heldOut).length,
  followUpRuns: runs.filter((r) => r.heldOut).length,
  rows: [60, 180, 300, 420, 600].map(score),
};
const dest = new URL("../showcase/timing-transfer.json", import.meta.url);
const text = JSON.stringify(result, null, 2) + "\n";
if (process.argv.includes("--write")) writeFileSync(dest, text);
else if (readFileSync(dest, "utf8").replace(/\r\n/g, "\n") !== text)
  throw Error("Public timing replay differs");
