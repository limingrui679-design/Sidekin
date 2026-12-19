// Retrospective, paired desktop/touch transfer. Only aggregate scores leave this process.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {remainingTime} from "../../src/shared/task-timing.ts";

export const source = "https://raw.githubusercontent.com/leahkf/mouseandtouchinput/376fbd0640d99f1ae89d6384a42d51966e4a04f5/SummaryDataPerTrial%20N%3D735.csv";
export const sha256 = "ea337bcad696314ed87ed9c0ab69b60c385935beed1b4ba59b0d6bad7cf479bb";
const devices = ["DESKTOP", "TOUCH"];
const tasks = ["Crossing", "Dragging", "Pointing", "Steering"];
const methods = ["local", "transferred", "combined", "staticLocal", "mixedTasks"];
const historySize = 24;
const mean = xs => xs.reduce((sum, x) => sum + x, 0) / xs.length;
const round = x => Number(x.toFixed(3));

export function parse(bytes) {
  assert.equal(createHash("sha256").update(bytes).digest("hex"), sha256, "Unrecognised trial source");
  // This digest pins a rectangular, unquoted CSV. Read only the eight fields below.
  const lines = bytes.toString("utf8").trimEnd().split(/\r?\n/);
  const names = lines.shift().split(",");
  const indices = ["ParticipantId", "DeviceType", "TaskName", "BlockIndex", "TrialIndex",
    "Trial_A_Nominal", "Trial_W_Nominal", "Trial_MTe"].map(name => names.indexOf(name));
  assert(indices.every(i => i >= 0));
  const people = new Map();
  for (const line of lines) {
    const cols = line.split(",");
    assert(cols.length === names.length && !line.includes('"'), "Unexpected CSV format");
    const [key, device, task, block, trial, amplitude, width, ms] = indices.map(i => cols[i]);
    assert(key && devices.includes(device) && tasks.includes(task));
    assert(/^[01]$/.test(block) && /^\d+$/.test(trial) && Number.isFinite(+ms) && +ms > 0);
    if (!people.has(key)) people.set(key, {});
    const person = people.get(key);
    person[task] ??= {};
    person[task][device] ??= [[], []];
    person[task][device][block].push({index: +trial, condition: amplitude + "/" + width, ms: +ms});
  }
  // Drop the join keys before constructing comparisons.
  return {rows: lines.length, people: [...people.values()]};
}

// Match the nth occurrence of a given amplitude/width on mouse and touch.
// Keep the first 24 matches to become available on both devices, without inspecting times.
function matchGeometry([mouse, touch]) {
  const available = Map.groupBy(touch, row => row.condition);
  const matches = [];
  for (const row of mouse) {
    const peer = available.get(row.condition)?.shift();
    if (peer) matches.push([row, peer]);
  }
  const latest = ([a, b]) => Math.max(a.index, b.index);
  if (matches.length < historySize) return null;
  const selected = matches.sort((a, b) => latest(a) - latest(b)).slice(0, historySize);
  return devices.map((_, d) => selected.map(m => m[d].ms));
}

export function pairedBlocks(person) {
  const pairs = [];
  for (const task of tasks) {
    const pair = person[task];
    const valid = devices.every(device => pair?.[device]?.every((rows, block) =>
      rows.length >= (block === 0 ? historySize : 1) && new Set(rows.map(r => r.index)).size === rows.length));
    if (!valid) continue; // An ambiguous index or missing block drops both directions together.
    const history = devices.map(d => pair[d][0].toSorted((a, b) => a.index - b.index));
    pairs.push({task, matched: matchGeometry(history),
      training: history.map(rows => rows.slice(0, historySize).map(r => r.ms)),
      test: devices.map(d => pair[d][1].map(r => r.ms))});
  }
  return pairs;
}

export function predict(history, age) {
  const answer = remainingTime([...history, {id: "new", startMs: 0}], "new", age)?.p80Ms ?? null;
  // Independent order-statistic check for completed, uncensored peers.
  const eligible = history.filter(ms => ms > age).sort((a, b) => a - b);
  const empirical = eligible.length < 8 ? null : eligible[Math.ceil(0.8 * eligible.length) - 1] - age;
  assert.equal(answer, empirical);
  return answer;
}

export function scoreCell(pair, target, age, mixedHistory = pair.training[target]) {
  const local = pair.training[target], other = pair.training[1 - target];
  const bounds = {
    local: predict(local, age),
    transferred: predict(other, age),
    combined: predict([...local, ...other], age),
    staticLocal: Math.max(0, predict(local, 0) - age),
    mixedTasks: predict(mixedHistory, age)
  };
  const active = pair.test[target].filter(ms => ms > age);
  const issued = Object.fromEntries(methods.map(m => [m, bounds[m] === null ? 0 : active.length]));
  const common = Object.values(bounds).includes(null) ? [] : active;
  const metrics = {};
  for (const method of methods) {
    const errors = common.map(ms => ms - age - bounds[method]);
    metrics[method] = {
      totalLoss: errors.reduce((s, e) => s + Math.max(0.8 * e, -0.2 * e), 0),
      covered: errors.filter(e => e <= 0).length
    };
  }
  return {task: pair.task, target: devices[target],
    active: active.length, issued, common: common.length, metrics};
}

// One paired difference per person. Resampling a person keeps all tasks and both directions together.
function uncertainty(deltas) {
  let state = 314159;
  const draws = Array.from({length: 5000}, () => mean(deltas.map(() => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return deltas[Math.floor(state * deltas.length / 2 ** 32)];
  }))).sort((a, b) => a - b);
  return {meanMs: round(mean(deltas)), bootstrap95Ms: [round(draws[124]), round(draws[4874])],
    localWins: deltas.filter(x => x > 0).length, ties: deltas.filter(x => x === 0).length};
}

export function summarise(groups) {
  const cells = groups.flat();
  const sum = (rows, f) => rows.reduce((s, r) => s + f(r), 0);
  const common = sum(cells, c => c.common);
  const people = groups.filter(group => group.some(c => c.common));
  const result = {eligible: sum(cells, c => c.active), common, people: people.length,
    issued: Object.fromEntries(methods.map(m => [m, sum(cells, c => c.issued[m])]))};
  if (!common) return result;
  const losses = {};
  result.scores = {};
  for (const method of methods) {
    losses[method] = people.map(group => sum(group, c => c.metrics[method].totalLoss) / sum(group, c => c.common));
    result.scores[method] = {personMeanLossMs: round(mean(losses[method])),
      coveredTrials: sum(cells, c => c.metrics[method].covered)};
  }
  result.transferredMinusLocal = uncertainty(losses.transferred.map((x, i) => x - losses.local[i]));
  return result;
}

function scoreGroup(group, age) {
  const mixed = devices.map((_, d) => group.flatMap(p => p.training[d]));
  return group.flatMap(p => devices.map((_, d) => scoreCell(p, d, age, mixed[d])));
}

export function study(bytes) {
  const {rows, people} = parse(bytes);
  const both = people.filter(p => tasks.every(t => devices.every(d => p[t]?.[d])));
  const groups = both.map(pairedBlocks);
  const pairs = groups.flat();
  assert.deepEqual([rows, people.length, both.length, pairs.length], [172933, 735, 47, 187]);
  const matched = groups.map(group => group.filter(p => p.matched).map(p => ({...p, training: p.matched})));
  const checkpoints = [0, 200, 400, 600].map(ageMs => {
    const scores = groups.map(group => scoreGroup(group, ageMs));
    const subset = f => summarise(scores.map(group => group.filter(f)));
    return {ageMs, overall: summarise(scores),
      byTarget: Object.fromEntries(devices.map(d => [d, subset(c => c.target === d)])),
      byTask: Object.fromEntries(tasks.map(t => [t, subset(c => c.task === t)])),
      matchedTrainingGeometry: summarise(matched.map(group => scoreGroup(group, ageMs)))};
  });
  return {source, sha256, rows, participants: people.length, bothDevices: both.length,
    comparablePersonTasks: pairs.length, trainingPerDeviceTask: historySize,
    matchedTrainingGeometryPairs: matched.flat().length, checkpoints};
}

export function fetchTrials() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      // A new buffer per retry avoids appending a partial first response. Never log raw bytes.
      return execFileSync("curl", ["-fsSL", "--max-time", "150", source],
        {maxBuffer: 40 * 1024 * 1024});
    } catch {
      if (attempt === 3) throw new Error("Could not retrieve the pinned public trial table");
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mode = process.argv[2];
  assert(["--write", "--check"].includes(mode), "Select --write or --check");
  const report = study(fetchTrials());
  const file = new URL("./results.json", import.meta.url);
  if (mode === "--write") writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
  else assert.deepEqual(report, JSON.parse(readFileSync(file, "utf8")));
  console.log("Paired interaction replay:", report.comparablePersonTasks, "pairs,", report.checkpoints[0].overall.common, "held-out trials");
}
