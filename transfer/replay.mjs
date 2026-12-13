// Compare pooled and task-aware estimates under the same information clock.
import assert from "node:assert/strict";
import {readFileSync, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {observeTiming, remainingTime} from "../src/shared/task-timing.ts";

const file = name => new URL(name, import.meta.url);
const read = name => readFileSync(file(name), "utf8").replaceAll("\r\n", "\n");
const rows = f => read(f).trim().split("\n").slice(1).map(line => line.split(","));
const round = v => +v.toFixed(6);
const mean = xs => round(xs.reduce((a,b) => a+b, 0) / xs.length);
const q80 = xs => xs.sort((a,b) => a-b)[Math.ceil(xs.length * .8) - 1];
const digest = name => createHash("sha256").update(read(name)).digest("hex");
const matrix = rows("jobs.csv").map(([run, attempt, id, key, a,b]) =>
  ({pair: run+"-"+attempt, id,key,start:Date.parse(a),end:Date.parse(b)}));
assert.equal(matrix.length, 300);
const pairs = Map.groupBy(matrix, r=>r.pair);
assert.equal(pairs.size, 100);
for (const jobs of pairs.values()) assert.equal(new Set(jobs.map(r=>r.key)).size,3);
// Desktop measurements are serial. Only order and elapsed milliseconds persist.
let start = 0;
const desktop = rows("desktop.csv").map(([block,key,ms]) => {
  const r = {id:block+"-"+key, key, start, end:start+(+ms), block:+block};
  start = r.end;
  return r;
});
assert.equal(desktop.length,180);
for (const group of Map.groupBy(desktop, r=>r.block).values()) {
  assert.equal(group.length,3);
  assert.equal(new Set(group.map(r=>r.key)).size,3);
}

function replay(tasks, landmark, test, until=Infinity) {
  const queue = [];
  for (const t of tasks) {
    assert(t.end > t.start);
    queue.push([t.start,1,t],[t.end,0,t]);
    if (t.end > t.start+landmark) queue.push([t.start+landmark,2,t]);
  }
  queue.sort(([s,a,i],[t,b,j])=>s-t || a-b || (i.id < j.id ? -1 : 1));
  const logs = new Map(), decisions=[];
  for (const [now,op,r] of queue) {
    if(now>=until) break;
    if(op!==2) {
      for (const key of ["any",r.key]) {
        logs.set(key, observeTiming(logs.get(key) || [],r.id,op ? "running":"completed",now));
      }
      continue;
    }
    if (r.start < test) continue;
    const pool = logs.get("any");
    const flat = Math.max(0, q80(pool.filter(x=>typeof x==="number")) - landmark);
    assert(Number.isFinite(flat));
    const global = remainingTime(pool,r.id,now)?.p80Ms;
    const local = remainingTime(logs.get(r.key),r.id,now)?.p80Ms;
    // One complete denominator. Sparse strata fall back to pooled survival and then the flat estimate.
    decisions.push({now,id:r.id,key:r.key,global:global!=null,local:local!=null,
      predictions:[flat,global??flat,local??global??flat]});
  }
  return decisions;
}
function evaluate(name,tasks,test,landmark,divisor) {
  const decisions = replay(tasks,landmark,test);
  const byId = new Map(tasks.map(t=>[t.id,t]));
  assert.equal(byId.size,tasks.length);
  assert.equal(decisions.length,tasks.filter(t=>t.start>=test && t.end>t.start+landmark).length);
  const cut = decisions[Math.floor(decisions.length/2)].now;
  const changed=tasks.map(t=>t.end>=cut?{...t,end:t.end+10*landmark}:t);
  assert.deepEqual(replay(changed,landmark,test,cut),decisions.filter(d=>d.now<cut));
  function report(g) {
    return {n:g.length, local:g.filter(v=>v.local).length, global:g.filter(v=>v.global).length,
      metrics:[0,1,2].map(i=>{
        const gaps = g.map(d => (byId.get(d.id).end - d.now - d.predictions[i])/divisor);
        return {coverage:mean(gaps.map(v=>+(v<=0))), loss:mean(gaps.map(v=>Math.max(.8*v,-.2*v))),
          bound:mean(g.map(d=>d.predictions[i]/divisor))};
      })};
  }
  return {name, landmark:landmark/divisor,unit:divisor===1?"ms":"s",test,starts:tasks.filter(t=>t.start>=test).length,
    ...report(decisions),byGroup:Object.fromEntries([...Map.groupBy(decisions,d=>d.key)].map(([k,g])=>[k,report(g)]))};
}
// Revisit all 80 long CLI runs, retaining the original tie order and correction.
function longRuns() {
  const data=rows("../validation/clock.csv").map(([run,i,s,t])=>({id:run+"/"+i,start:Date.parse(s),end:Date.parse(t)}));
  const events=[], wait=600000, output=[], settled=[], pending=new Map();
  let history=[];
  for (const r of data) {
    events.push([r.start,0,r],[r.end,1,r]);
    if (r.end>r.start+wait) events.push([r.start+wait,2,r]);
  }
  events.sort(([a,i,r],[b,j,s])=>a-b || i-j || r.id.localeCompare(s.id));
  for (const [now,op,r] of events) {
    if (op!==2) {
      history=observeTiming(history,r.id,op?"completed":"running",now);
      if (op && pending.has(r.id)) settled.push(now-r.start-wait-pending.get(r.id));
      continue;
    }
    const guess=remainingTime(history,r.id,now);
    const flat=Math.max(0,q80(history.filter(x=>typeof x==="number"))-wait);
    const peers=settled.slice(-48).sort((a,b)=>a-b);
    if (guess?.p80Ms!=null) pending.set(r.id,guess.p80Ms);
    if (r.start<Date.UTC(2026,5,1)) continue;
    const available=guess?.p80Ms!=null && peers.length>=12;
    const raw=guess?.p80Ms??flat;
    const corrected=available?Math.max(guess.medianMs,raw+peers[Math.ceil(.8*(peers.length+1))-1]):raw;
    output.push({available, flat:guess?.p80Ms==null,
      gaps:[flat,raw,corrected].map(v=>(r.end-now-v)/1000)});
  }
  const describe=xs=>({n:xs.length,metrics:[0,1,2].map(i=>({
    covered:xs.filter(r=>r.gaps[i]<=0).length,
    loss:mean(xs.map(r=>Math.max(.8*r.gaps[i],-.2*r.gaps[i])))
  }))});
  const matched=describe(output.filter(r=>r.available));
  assert.equal(output.length,80);
  assert.deepEqual([matched.n,matched.metrics[1].covered,matched.metrics[2].covered],[69,51,57]);
  return {matched,all:describe(output),sparse:describe(output.filter(r=>!r.available)),flatFallback:output.filter(r=>r.flat).length};
}
const results = {
  cli:longRuns(),
  methods:["Flat","Pooled survival","By task or OS"],
  sha256:{jobs:digest("jobs.csv"),desktop:digest("desktop.csv")},
  rows:[
    ...[5,15,30].map(t=>evaluate("Hosted",matrix,Date.UTC(2026,8,1),1000*t,1000)),
    ...[100,200,400].map(t=>evaluate("Desktop",desktop,desktop[60].start,t,1))
  ]
};
const text=JSON.stringify(results,null,2)+"\n";
if (process.argv.includes("--check")) {
  assert.equal(read("results.json"),text);
  assert.equal(read("../showcase/transfer.json"),text);
} else writeFileSync(file("results.json"),text);
