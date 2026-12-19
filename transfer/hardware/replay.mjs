// Paired forward transport test. All bounds use the production timer.
import assert from "node:assert/strict";
import {readFileSync, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {remainingTime} from "../../src/shared/task-timing.ts";

const local = name => new URL(name, import.meta.url);
const read = name => readFileSync(local(name), "utf8").replaceAll("\r\n", "\n");
const raw = read("workers.json");
const panel = JSON.parse(raw);
const days = Object.keys(panel).sort();
assert.deepEqual(days, ["20250816", "20250823", "20250830"]);
const all = Object.values(panel).flatMap(day => Object.values(day));
assert.equal(all.length, 11);
const tasks = Object.keys(all[0].tasks).filter(key => all.every(s => s.tasks[key])).sort();
assert(tasks.length >= 90);
const avg = a => a.reduce((sum, v) => sum + v, 0) / a.length;
const round = n => Number(n.toFixed(3));
const loss = e => Math.max(0.8 * e, -0.2 * e);

function bound(values, age) {
  const answer = remainingTime([...values, {id: "new", startMs: 0}], "new", age);
  const survivors = values.filter(x => x > age);
  const sample = (survivors.length < 8 ? values : survivors).toSorted((a,b) => a-b);
  const oracle = Math.max(0, sample[Math.ceil(0.8 * sample.length)-1] - age);
  if (survivors.length < 8) assert.equal(answer, null);
  else assert.equal(answer?.p80Ms, oracle);
  return {value: answer?.p80Ms ?? oracle, fallback: !answer};
}

function estimate(old, peers, prefix, age) {
  assert.equal(prefix.length, 12);
  // Use four local workers as a validation window, then refit on the
  // prefix. Validation never sees any of the eight scored workers.
  const prior = bound(old, age);
  const early = bound(prefix.slice(0, 8), age);
  const check = prefix.slice(8).filter(v => v > age);
  const cost = b => check.reduce((sum, v) => sum + loss(v-age-b.value), 0);
  const fresh = bound(prefix, age);
  return {peers: bound(peers, age), prior, fresh,
    gated: cost(prior) < cost(early) ? prior : fresh};
}

function collect(age) {
  const rows = [];
  for (let i=1; i<days.length; i++) {
    const day = days[i];
    const previous = panel[days[i-1]];
    for (const [host, current] of Object.entries(panel[day])) {
      assert.equal(previous[host].platform, current.platform);
      for (const ref of Object.values(previous)) assert(ref.last < current.first);
      const peers = Object.keys(previous).filter(id => id !== host);
      assert.equal(peers.length, 3);
      for (const task of tasks) {
        const sample = current.tasks[task];
        assert.equal(sample.length, 20);
        const earlier = previous[host].tasks[task].slice(0, 12);
        const remote = peers.flatMap(id => previous[id].tasks[task].slice(0, 12));
        const forecast = estimate(earlier, remote, sample.slice(0,12), age);
        // Matched software version, independent hosts. A diagnostic contrast,
        // not an operational as-of forecast: jobs may run in parallel.
        const matched = Object.entries(panel[day]).filter(([id]) => id !== host)
          .flatMap(([, other]) => other.tasks[task].slice(0, 12));
        forecast.matchedPeers = bound(matched, age);
        for (const ms of sample.slice(12)) {
          if (ms > age) rows.push({day, host, task, forecast, actual: ms-age});
        }
      }
    }
  }
  return rows;
}

function summary(rows) {
  const output = {n:rows.length};
  if (!rows.length) return output;
  for (const method of Object.keys(rows[0].forecast)) {
    const gap = rows.map(r => r.actual-r.forecast[method].value);
    output[method] = {
      lossMs: round(avg(gap.map(loss))),
      covered: gap.filter(v => v <= 0).length,
      fallback: rows.filter(r => r.forecast[method].fallback).length
    };
  }
  return output;
}

function compare(age) {
  const rows = collect(age);
  const group = key => Object.fromEntries([...new Set(rows.map(r => r[key]))].map(
    value => [value, summary(rows.filter(r => r[key] === value))]));
  const wins = {peers:0, fresh:0, tied:0};
  for (const task of tasks) {
    const s = summary(rows.filter(r => r.task === task));
    if (!s.n) continue;
    const diff = s.peers.lossMs-s.fresh.lossMs;
    wins[diff > 0 ? "fresh" : diff < 0 ? "peers" : "tied"]++;
  }
  const byHost = group("host");
  const equalHostLossMs = Object.fromEntries(Object.keys(rows[0].forecast).map(
    key => [key, round(avg(Object.values(byHost).map(h => h[key].lossMs)))]));
  return {ageMs:age, total:summary(rows), byRevision:group("day"), byHost, equalHostLossMs, wins};
}

assert.deepEqual(bound(Array(8).fill(500),500), {value:0,fallback:true});
assert.deepEqual(bound(Array(8).fill(501),500), {value:1,fallback:false});
const output = {sha256:createHash("sha256").update(raw).digest("hex"),
  tasks, workers:all.reduce((s,v) => s + Object.keys(v.tasks).length*20, 0),
  scores:[400, 500, 1000].map(compare)};
assert.equal(output.scores[0].total.n, 7 * 8 * tasks.length);
const json = JSON.stringify(output,null,2)+"\n";
if (process.argv.includes("--check")) assert.equal(read("scores.json"),json);
else writeFileSync(local("scores.json"), json);
