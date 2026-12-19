// Node 22.20+. Run from any directory, with --check for the frozen study.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {remainingTime} from "../../src/shared/task-timing.ts";

const base = new URL("./", import.meta.url);
const read = path => readFileSync(new URL(path, base), "utf8").replaceAll("\r\n", "\n");
const source = "bde6ff06460a2ecb40c8e9949e3472970f2f3885";
const osNames = {macos:"Darwin", windows:"Windows", ubuntu:"Linux"};
const tasks = ["types", "tests", "audit"];
const round = n => +n.toFixed(4);
const mean = a => a.reduce((s,n) => s+n,0)/a.length;
const files = {};

function load(folder, expectedOS, blocks, commit) {
  const raw = name => {
    const path = folder + "/" + name;
    const text = read(path);
    files[path] = createHash("sha256").update(text).digest("hex");
    return text;
  };
  const platform = JSON.parse(raw("platform.json"));
  assert.equal(platform.os, expectedOS);
  assert.equal(platform.node, "v22.20.0");
  assert.equal(platform.commit, commit);
  const [header,...lines] = raw("desktop.csv").trim().split("\n");
  assert.equal(header, "block,task,ms");
  assert.equal(lines.length, blocks*3);
  const rows = lines.map((line,i) => {
    const [number,task,value,...extra] = line.split(",");
    assert.equal(extra.length,0);
    const block = Math.floor(i/3);
    const shift = block%3;
    const order = tasks.slice(shift).concat(tasks.slice(0,shift));
    if (block%2) order.reverse();
    assert.equal(number, String(block));
    assert.equal(task, order[i%3]);
    assert(Number.isSafeInteger(+value) && +value>0);
    return {block,task,ms:+value};
  });
  return {arch:platform.arch, train:rows.slice(0,36), test:rows.slice(36)};
}

// A forecast sees elapsed time and training durations, never the target's duration.
function bound(history, elapsed) {
  const estimate = remainingTime([...history,{id:"query",startMs:0}],"query",elapsed);
  if (estimate?.p80Ms != null) return {ms:estimate.p80Ms, fallback:false};
  const q80 = history.toSorted((a,b)=>a-b)[Math.ceil(history.length*.8)-1];
  return {ms:Math.max(q80-elapsed,0),fallback:true};
}

// Independent oracle for completed-only reference windows, including ties.
function forecast(history, elapsed) {
  const result = bound(history,elapsed);
  const atRisk = history.filter(t=>t>elapsed);
  const ordered = (atRisk.length>=8 ? atRisk : history).toSorted((a,b)=>a-b);
  assert.equal(result.fallback,atRisk.length<8);
  assert.equal(result.ms,Math.max(0,ordered[Math.ceil(.8*ordered.length)-1]-elapsed));
  return result;
}
assert.deepEqual(forecast(Array(8).fill(101),100),{ms:1,fallback:false});
assert.deepEqual(forecast(Array(8).fill(100),100),{ms:0,fallback:true});

const local = load("..","Darwin",60,"0f9d8921a0e422d1c74b6efb5522bf793f86b22f");
const methods = ["localMac","sibling","destination","pooled"];
function evaluate(refs, queries, elapsed) {
  return queries.filter(q=>q.ms>elapsed).map(q=>
    refs.map((reference,i)=>{
      const history = reference.filter(r=>i===3 || r.task===q.task).map(r=>r.ms);
      assert.equal(history.length,i===3 ? 36 : 12);
      const prediction = forecast(history,elapsed);
      const gap = q.ms-elapsed-prediction.ms;
      return {covered:gap<=0,loss:Math.max(.8*gap,-.2*gap),fallback:prediction.fallback};
    })
  );
}
function summarize(rows) {
  const n = rows.length;
  if (!n) return {n};
  const stats = methods.map((method,i)=>{
    const covered = rows.filter(row=>row[i].covered).length;
    return [method,{lossMs:round(mean(rows.map(row=>row[i].loss))),
      covered,coverage:round(covered/n),fallback:rows.filter(row=>row[i].fallback).length}];
  });
  return {n,...Object.fromEntries(stats)};
}
const pairs = Object.entries(osNames).map(([os,system])=>{
  const [a,b] = ["a","b"].map(id=>load("clock-"+os+"-latest-"+id,system,30,source));
  assert.equal(a.arch,b.arch);
  return {os,a,b};
});
const checkpoints = [100,200,400].map(elapsed=>{
  const all = [], byOS = {};
  for (const {os,a,b} of pairs) {
    const left = evaluate([local.train,b.train,a.train,a.train],a.test,elapsed);
    const right = evaluate([local.train,a.train,b.train,b.train],b.test,elapsed);
    const both = [...left,...right];
    byOS[os] = {arch:a.arch,a:summarize(left),b:summarize(right),combined:summarize(both)};
    all.push(...both);
  }
  return {elapsed,all:summarize(all),byOS};
});
const report = {source,workflow:"https://github.com/limingrui679-design/Sidekin/actions/runs/50466140167",
  measured:540,reference:216,test:324,checkpoints,sha256:files};
const text = JSON.stringify(report,null,2)+"\n";
if (process.argv.includes("--check")) assert.equal(read("scores.json"),text);
else writeFileSync(new URL("scores.json",base),text);
