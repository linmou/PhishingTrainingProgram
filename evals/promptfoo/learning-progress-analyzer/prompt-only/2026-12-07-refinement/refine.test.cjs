#!/usr/bin/env node
// Responsibility: refine.cjs saved-result integrity, missing records and unscored-record validity gates; no semantic wording tests.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {report}=require('./refine.cjs');
const {hash,scoreCase}=require('../2026-12-07-coverage/compare.cjs');
const {loadProduction}=require('../../evaluate.cjs');
const root=path.resolve(__dirname,'../../../../..'),source=path.join(root,'output/prompt-only-refinement-20261207/candidate-02-diagnostic');
function fixture(transform){
  const frozen=JSON.parse(fs.readFileSync(path.join(source,'frozen.json'),'utf8'));
  frozen.runner_sha256=hash(fs.readFileSync(path.join(__dirname,'refine.cjs'),'utf8'));
  const records=fs.readdirSync(path.join(source,'generations')).map(name=>({name,data:JSON.parse(fs.readFileSync(path.join(source,'generations',name),'utf8'))}));
  transform?.(frozen,records);
  for(const r of records)r.data.frozen_sha256=hash(frozen);
  const dir=fs.mkdtempSync(path.join(root,'output/prompt-only-refinement-20261207/report-test-'));
  fs.mkdirSync(path.join(dir,'generations'));fs.writeFileSync(path.join(dir,'frozen.json'),JSON.stringify(frozen));
  for(const r of records)fs.writeFileSync(path.join(dir,'generations',r.name),JSON.stringify(r.data));
  return dir;
}
test('unchanged saved evidence reproduces complete case-level gate results',()=>{const s=report(fixture());assert.equal(s.complete,true);assert.equal(s.all_record_validity,true);assert.equal(s.actual_calls,144);assert.equal(s.case_level_regressions.length,7);assert.equal(s.accepted,false);});
test('missing record is explicit and retains all expected denominators',()=>{const s=report(fixture((_f,r)=>r.pop()));assert.equal(s.complete,false);assert.equal(s.all_record_validity,false);assert.equal(s.missing_records.length,1);assert.equal(s.groups.candidate.overall.count,59);});
test('saved scores cannot be silently changed',()=>{const dir=fixture((_f,r)=>{r[0].data.scores[0].event_correct=!r[0].data.scores[0].event_correct;});assert.throws(()=>report(dir),/Saved score mismatch/);});
test('descriptive unscored case still blocks validity when its actual handler failed',()=>{
  const dir=fixture((f,records)=>{const c=f.cases.find(c=>c.id==='E07'),r=records.find(r=>r.data.job_id==='E07');c.scored=false;c.label_limitation='test descriptive row';r.data.result.http_status=500;r.data.result.applied=null;r.data.scores=[scoreCase(c,r.data.result,loadProduction(f.snapshots.candidate))];});
  const s=report(dir);assert.equal(s.complete,true);assert.equal(s.all_record_validity,false);assert.ok(s.invalid_records.includes('candidate--E07'));assert.equal(s.accepted,false);
});
