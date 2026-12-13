// Node 22.18+ replays the desktop estimator with settled-only residual corrections.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { observeTiming, remainingTime } from "../src/shared/task-timing.ts";

const input = readFileSync(new URL("clock.csv", import.meta.url), "utf8").replaceAll("\r\n", "\n");
const runs = input.trim().split("\n").slice(1).map(line => {
  const [run, attempt, start, end, jobs] = line.split(",");
  assert(+jobs > 0 && Date.parse(end) > Date.parse(start));
  return { id: run + "/" + attempt, start: Date.parse(start), end: Date.parse(end) };
});
assert.equal(new Set(runs.map(r => r.id)).size, 566);
const round = x => +x.toFixed(6);
const avg = a => round(a.reduce((x, y) => x + y, 0) / a.length);

function replay(data, minute, limit) {
  const events = [];
  const wait = minute * 60000;
  for (const r of data) {
    events.push([r.start, 0, r], [r.end, 1, r]);
    if (r.end > r.start + wait) events.push([r.start + wait, 2, r]);
  }
  events.sort(([t, a, r], [u, b, s]) => t-u || a-b || r.id.localeCompare(s.id));
  let history = [];
  const pending = new Map(), settled = [], cases = [];
  for (const [now, event, r] of events) {
    if (now >= limit) break;
    if (event !== 2) {
      history = observeTiming(history, r.id, event ? "completed" : "running", now);
      if (event === 1 && pending.has(r.id)) {
        settled.push(now - r.start - wait - pending.get(r.id));
        pending.delete(r.id);
      }
      continue;
    }
    const row = { now, start: r.start, id: r.id };
    if (r.start >= Date.UTC(2026, 5, 1)) cases.push(row);
    const guess = remainingTime(history, r.id, now);
    if (!guess || guess.p80Ms == null) continue;
    pending.set(r.id, guess.p80Ms);
    const peers = settled.slice(-48).sort((a,b) => a-b);
    if (peers.length < 12) continue;
    const correction = peers[Math.ceil(.8 * (peers.length + 1)) - 1];
    const completed = history.filter(x => typeof x === "number").sort((a,b) => a-b);
    const naive = Math.max(0, completed[Math.ceil(.8*completed.length)-1] - wait);
    row.limits = [naive, guess.p80Ms, Math.max(guess.medianMs, guess.p80Ms + correction)];
  }
  return cases;
}
const byID = new Map(runs.map(r => [r.id, r]));
function describe(cases) {
  const paired = cases.filter(c => c.limits);
  return {
    eligible: cases.length, paired: paired.length,
    metrics: paired.length ? [0,1,2].map(i => {
      const errors = paired.map(c => (byID.get(c.id).end - c.now - c.limits[i])/1000);
      return {
        within: errors.filter(e => e <= 0).length,
        coverage: avg(errors.map(e => +(e <= 0))),
        pinball: avg(errors.map(e => Math.max(.8*e, -.2*e))),
        bound: avg(paired.map(c => c.limits[i]/1000))
      };
    }) : []
  };
}
const rows = [1,3,5,7,10].map(minute => {
  const cases = replay(runs, minute, Infinity);
  const cut = Date.UTC(2026, 9, 1);
  // Changing every later completion must leave earlier eligibility and limits unchanged.
  const changed = runs.map(r => r.end >= cut ? {...r, end:r.end + 1800000} : r);
  assert.deepEqual(replay(changed, minute, cut), cases.filter(c => c.now < cut));
  const slices = [6,7,8,9,10,11,12].map(month => ({
    month, ...describe(cases.filter(c => new Date(c.start).getUTCMonth()+1 === month))
  }));
  return {minute,...describe(cases),slices};
});
const data = {sha256:createHash("sha256").update(input).digest("hex"), runs:runs.length,
  methods:["All completions","Survival","Delayed correction"], rows};
const dest = new URL("results.json", import.meta.url);
const json = JSON.stringify(data, null, 2) + "\n";
if (process.argv.includes("--check")) assert.equal(readFileSync(dest,"utf8").replaceAll("\r\n","\n"),json);
else writeFileSync(dest,json);

if (process.argv.includes("--check")) {
  const shown = readFileSync(new URL("../showcase/stress.json", import.meta.url), "utf8");
  assert.equal(shown.replaceAll("\r\n", "\n"), json);
}
