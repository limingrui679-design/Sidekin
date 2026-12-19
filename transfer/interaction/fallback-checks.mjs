import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {aggregate, bound, forecast, histories, split} from "./fallback.mjs";

test("the paired cohort is wholly absent from the reference pool", () => {
  const rows = Array.from({length: 25}, (_,index) => ({index, ms: index + 1})).reverse();
  const source = {Pointing: {TOUCH: [rows,[{ms: 9000}]]}};
  const person = Object.fromEntries(["Crossing","Dragging","Pointing","Steering"].map(key =>
    [key,{DESKTOP:[], TOUCH:[]}]));
  const {reference,evaluation} = split([source,person]);
  assert.deepEqual(evaluation,[person]);
  assert.deepEqual(reference,[source]);
  const values = histories(reference,"Pointing","TOUCH");
  assert.equal(values.length,24);
  assert.equal(values.at(-1),24);
  assert.deepEqual(histories(reference,"Pointing","DESKTOP"),[]);
  rows[0].index = 0;
  assert.deepEqual(histories(reference,"Pointing","TOUCH"),[]);
});

test("exact same-task history supersedes fallback only at eight strict survivors", () => {
  const prefix = [...Array(7).fill(500),400];
  const pool = Array(24).fill(700);
  assert.equal(forecast(prefix,pool,400).local,null);
  assert.deepEqual(forecast(prefix,pool,399),{local:101,reference:101,adjusted:101});
  assert.deepEqual(forecast([],pool,400),{local:null,reference:300,adjusted:300});
  assert.equal(forecast([1],pool,400).adjusted,300);
});

test("scaled durations must pass the age threshold before taking the quantile", () => {
  const values = Array.from({length:20},(_,i) => i+1);
  assert.equal(bound(values,20,2),16); // survivors 22..40, rank 8 = 36
  assert.equal(bound(values,26,2),null);
  assert.equal(bound(values,24,2),14);
});

test("a loss is never assigned to abstention, and people have equal weight", () => {
  const row = {local:null,reference:100,adjusted:200,remaining:200};
  const other = {...row, remaining:100};
  const a = aggregate([[row,row,row],[other]]);
  assert.equal(a.local,null);
  assert.equal(a.full.reference.lossMs,40);
  assert.equal(a.full.adjusted.lossMs,10);
  assert.equal(a.full.contrast.gainMs,30);
  assert.deepEqual(a.full.contrast.intervalMs,[-20,80]);
  assert.equal(a.full.reference.covered,1);
  assert.equal(a.full.adjusted.covered,4);
  assert.deepEqual(a.full,a.fallbackOnly);
  assert.throws(() => aggregate([[{...row,reference:null}]]));
});

test("all device slices reconcile with the original active set and issuance", () => {
  const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url),"utf8"));
  const report = read("fallback.json");
  assert.deepEqual(report,read("../../showcase/fallback.json"));
  const baseline = read("results.json");
  assert.equal(report.sha256,baseline.sha256);
  assert.equal(report.referencePool+report.evaluation,baseline.participants);
  assert.equal(new Set(report.results.map(row=>[row.prefix,row.age].join("/"))).size,24);
  for (const row of report.results) {
    const old = baseline.checkpoints.find(c => c.ageMs===row.age);
    for(const key of ["all",...report.devices]){
      const original = key==="all"?old.overall:old.byTarget[key];
      const {active,local,rescued,full,fallbackOnly} = row[key];
      assert.equal(active,original.eligible);
      assert.equal((local?.issued??0)+rescued,active);
      if(row.prefix===24) assert.equal(local.issued,original.issued.local);
      if(row.prefix<8) assert.equal(local,null);
      if(row.prefix===0) assert.deepEqual(full.reference,full.adjusted);
      for(const method of ["reference","adjusted"]){
        assert.equal(full[method].issued,active);
        assert.equal(fallbackOnly[method]?.issued??0,rescued);
        assert.equal(full[method].covered,(local?.covered??0)+(fallbackOnly[method]?.covered??0));
      }
    }
    assert.equal(row.DESKTOP.rescued+row.TOUCH.rescued,row.all.rescued);
  }
});
