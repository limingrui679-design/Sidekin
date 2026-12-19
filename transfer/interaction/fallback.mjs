// Leave both-device participants out of the reference distribution, including all their tasks.
import assert from "node:assert/strict";
import {readFileSync, writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {fetchTrials, pairedBlocks, parse, predict, sha256, source, study} from "./replay.mjs";

const devices = ["DESKTOP", "TOUCH"];
const tasks = ["Crossing", "Dragging", "Pointing", "Steering"];
const median = sorted => (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
const sum = values => values.reduce((a, b) => a + b, 0);
const mean = values => sum(values) / values.length;
const round = n => Number(n.toFixed(3));

export function split(people) {
  const reference = [], evaluation = [];
  for (const person of people) {
    const paired = tasks.every(t => devices.every(d => person[t]?.[d]));
    (paired ? evaluation : reference).push(person);
  }
  return {reference, evaluation};
}

export function histories(reference, task, device) {
  const samples = [];
  for (const person of reference) {
    const rows = person[task]?.[device]?.[0];
    if (!rows || rows.length < 24 || new Set(rows.map(r => r.index)).size !== rows.length) continue;
    samples.push(...rows.toSorted((a,b) => a.index - b.index).slice(0,24).map(r => r.ms));
  }
  return samples.sort((a,b) => a - b);
}

// Scale the reference durations *before* selecting survivors. No test durations are available here.
export function bound(sorted, age, scale = 1) {
  let lo = 0, hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid] * scale <= age) lo = mid + 1;
    else hi = mid;
  }
  if (sorted.length - lo < 8) return null;
  return sorted[lo + Math.ceil(0.8 * (sorted.length - lo)) - 1] * scale - age;
}

export function forecast(prefix, sorted, age) {
  const local = predict(prefix, age);
  if (local !== null) return {local, reference: local, adjusted: local};
  const reference = bound(sorted, age);
  const scale = prefix.length && sorted.length ? median(prefix.toSorted((a,b) => a - b)) / median(sorted) : 1;
  return {local, reference, adjusted: bound(sorted, age, scale) ?? reference};
}

function paired(deltas) {
  if (!deltas.length) return null;
  let state = 31337;
  const draws = Array.from({length: 5000}, () => mean(deltas.map(() => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return deltas[Math.floor(state * deltas.length / 2 ** 32)];
  }))).sort((a,b) => a - b);
  return {people: deltas.length, gainMs: round(mean(deltas)),
    intervalMs: [round(draws[124]), round(draws[4874])], wins: deltas.filter(d => d > 0).length};
}

// The production rule's missing predictions count only toward the issuance denominator.
export function aggregate(groups) {
  const totals = groups.map(rows => rows.filter(r => r.local === null)).filter(rows => rows.length);
  function scores(batches, key) {
    if (!batches.length) return null;
    const personLoss = batches.map(rows => mean(rows.map(row => {
      const error = row.remaining - row[key];
      return Math.max(.8 * error, -.2 * error);
    })));
    const trials = batches.flat();
    return {people: batches.length, issued: trials.length, covered: trials.filter(row => row[key] >= row.remaining).length,
      lossMs: round(mean(personLoss))};
  }
  function comparison(batches) {
    const deltas = batches.map(rows => mean(rows.map(r => {
      const loss = value => Math.max(.8 * (r.remaining - value), .2 * (value - r.remaining));
      return loss(r.reference) - loss(r.adjusted);
    })));
    return {reference: scores(batches, "reference"), adjusted: scores(batches, "adjusted"), contrast: paired(deltas)};
  }
  const active = groups.filter(rows => rows.length);
  assert(active.flat().every(r => Number.isFinite(r.reference) && Number.isFinite(r.adjusted)));
  return {active: active.flat().length, local: scores(groups.map(rs => rs.filter(r => r.local !== null))
    .filter(rs => rs.length), "local"), rescued: totals.flat().length,
    fallbackOnly: comparison(totals), full: comparison(active)};
}

export function replay(bytes) {
  const {people, rows} = parse(bytes);
  const {reference, evaluation} = split(people);
  const groups = evaluation.map(pairedBlocks);
  assert.deepEqual([people.length, groups.length, groups.flat().length], [735, 47, 187]);
  const training = Object.fromEntries(tasks.map(t => [t, devices.map(d => histories(reference,t,d))]));
  const counts = Object.fromEntries(tasks.map(t => [t, training[t].map(values => values.length / 24)]));
  const results = [];
  for (const prefix of [0,4,7,8,12,24]) for (const age of [0,200,400,600]) {
    const trials = groups.map(group => group.flatMap(p => devices.flatMap((device,d) => {
      const bounds = forecast(p.training[d].slice(0,prefix), training[p.task][d], age);
      return p.test[d].filter(ms => ms > age).map(ms => ({...bounds, device, remaining: ms - age}));
    })));
    results.push({prefix, age, all: aggregate(trials),
      ...Object.fromEntries(devices.map(d => [d, aggregate(trials.map(rs => rs.filter(r => r.device === d)))]))});
  }
  return {source, sha256, rows, referencePool: reference.length, devices, counts, evaluation: evaluation.length, results};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mode = process.argv[2];
  assert(["--write","--check"].includes(mode));
  const bytes = fetchTrials();
  // Recheck the published comparison using the same verified download, without rewriting it.
  assert.deepEqual(study(bytes), JSON.parse(readFileSync(new URL("./results.json", import.meta.url), "utf8")));
  const report = replay(bytes);
  for (const name of ["fallback.json", "../../showcase/fallback.json"]) {
    const file = new URL(name, import.meta.url);
    if (mode === "--write") writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
    else assert.deepEqual(report, JSON.parse(readFileSync(file, "utf8")));
  }
  console.log("Verified", report.results.length, "prefix / age comparisons on", report.evaluation, "people");
}
