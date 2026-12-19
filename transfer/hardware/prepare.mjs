// Convert published pyperf runs into elapsed worker times, keeping no machine
// identifiers other than the upstream runner aliases and their platforms.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {join} from "node:path";

const here = new URL("./", import.meta.url);
const sources = JSON.parse(readFileSync(new URL("sources.json", here), "utf8"));
const folder = process.argv[2];
assert(folder, "Pass a cache directory or --fetch");
const panel = {};
const hosts = new Map();
for (const {file, url, sha256, day, runner, commit} of sources) {
  let bytes;
  if (folder === "--fetch") {
    const response = await fetch(url, {signal: AbortSignal.timeout(90000)});
    assert(response.ok, url);
    bytes = Buffer.from(await response.arrayBuffer());
  } else bytes = readFileSync(join(folder, file));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), sha256, file);
  const {metadata: meta, benchmarks} = JSON.parse(bytes);
  assert.equal(meta.commit_id, commit);
  assert.equal(meta.benchmark_hash, "436bb0");
  assert.equal(meta.performance_version, "1.11.0");
  assert.equal(meta.unit, "second");
  assert(meta.hostname);
  if (hosts.has(runner)) assert.equal(hosts.get(runner), meta.hostname);
  hosts.set(runner, meta.hostname);
  const tasks = {};
  const dates = [];
  for (const benchmark of benchmarks) {
    const task = benchmark.metadata.name;
    const workers = benchmark.runs.filter(r => r.values?.length);
    assert.equal(workers.length, 20, task);
    assert(!Object.hasOwn(tasks, task));
    let previous = "";
    tasks[task] = workers.map(({metadata: {date, duration}}) => {
      assert(date > previous && Number.isFinite(duration) && duration > 0);
      dates.push(previous = date);
      return Math.round(duration * 1000);
    });
  }
  dates.sort();
  panel[day] ??= {};
  assert(!panel[day][runner]);
  panel[day][runner] = {
    first: dates[0], last: dates.at(-1), platform: meta.platform, tasks,
  };
}
assert.equal(new Set(hosts.values()).size, 4);
const output = new URL("workers.json", here);
const data = JSON.stringify(panel) + "\n";
if (process.argv.includes("--check")) assert.equal(readFileSync(output, "utf8").trim(), data.trim());
else writeFileSync(output, data);
