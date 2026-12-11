#!/usr/bin/env node
// Purpose: replay saved provider responses without network calls and publish compact experiment evidence.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {execute,scoreCase,validateFrozen,hash}=require('./compare.cjs');
const root=path.resolve(__dirname,'../../../../..');
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const save=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
async function main(){
  const dir=path.join(root,'output/prompt-only-coverage-20261207'),frozen=read(path.join(dir,'frozen.json')),targets=validateFrozen(frozen);
  const summaryName=fs.readdirSync(dir).filter(f=>f.startsWith('summary-')).sort().at(-1),summary=read(path.join(dir,summaryName));
  const files=fs.readdirSync(path.join(dir,'generations')).filter(f=>f.endsWith('.json')).sort();
  if(files.length!==frozen.jobs.length*2)throw Error('Missing provider records');
  const artifacts=[];let verified=0,repairs=0;
  for(const file of files){
    const full=path.join(dir,'generations',file),record=read(full),job=frozen.jobs.find(j=>j.id===record.job_id);
    if(record.frozen_sha256!==hash(frozen)||!job)throw Error('Record identity mismatch');
    const used=new Set();
    const replay=await execute(record.result.input,targets[record.arm],async request=>{
      const index=record.result.calls.findIndex((call,i)=>!used.has(i)&&hash(request)===hash(call.request));
      if(index<0)throw Error('Replay request drift '+file);used.add(index);return record.result.calls[index];
    });
    if(used.size!==record.result.calls.length||hash(replay.applied)!==hash(record.result.applied)||replay.http_status!==record.result.http_status)throw Error('Replay result drift '+file);
    for(const id of job.case_ids){const c=frozen.cases.find(c=>c.id===id),expected=record.scores.find(s=>s.case_id===id),actual=scoreCase(c,replay,targets[record.arm]);if(hash(actual)!==hash(expected))throw Error('Score drift '+file+'/'+id);}
    artifacts.push({path:path.relative(root,full),sha256:hash(fs.readFileSync(full,'utf8')),bytes:fs.statSync(full).size});
    repairs+=record.result.calls.length-3;verified++;
  }
  const paired=summary.rows.baseline.filter(r=>r.scored!==false).map(b=>{const c=summary.rows.candidate.find(r=>r.case_id===b.case_id);return {case_id:b.case_id,expected:b.expected,baseline:b.actual,candidate:c.actual,improved:!b.event_correct&&c.event_correct,regressed:b.event_correct&&!c.event_correct};});
  const selected=new Set(['overall','original_regression','suite:ecological','category:old_regression','category:focused','category:fresh_holdout','category:full_inventory','category:sequence_replay']);
  const compact={run_id:frozen.run_id,source_commit:frozen.source_commit,frozen_sha256:hash(frozen),summary_path:path.relative(root,path.join(dir,summaryName)),summary_sha256:hash(fs.readFileSync(path.join(dir,summaryName),'utf8')),all_gates_pass:summary.all_gates_pass,actual_provider_calls:summary.actual_provider_calls,initial_calls:frozen.expected_initial_provider_calls,format_repairs:repairs,handler_records_verified_by_offline_replay:verified,request_factor_audit:'Every replay request exactly matched its saved arm request. Both snapshots differ only in classifier system-prompt literal; identity normalization, provider settings and fixtures fixed.',usage:summary.usage,arms:{},paired_changes:paired.filter(p=>p.improved||p.regressed),limitations:['One realized three-member handler decision per arm/input; no rate or statistical significance claim.','173 fixed classification targets plus five propagated sequence targets; one original-report reconstruction descriptive and unscored.','Full inventory target rows and two repeated historical inputs are dependent observations.','Frozen labels are agent-authored; human review remains pending.','Raw summary failures array includes unscored RECON03: it is descriptive, not a scored failure.']};
  for(const arm of ['baseline','candidate']){
    const all=summary.rows[arm].filter(r=>r.scored!==false),expectedCovered=all.filter(r=>r.expected_state?.status==='covered');
    compact.arms[arm]={expected_covered:expectedCovered.length,true_covered:expectedCovered.filter(r=>r.actual_state.status==='covered').length,false_covered:all.filter(r=>r.false_covered).map(r=>r.case_id),missed_covered:all.filter(r=>r.missed_covered).map(r=>r.case_id),pairs:{passed:summary.summaries[arm].pairs.filter(p=>p.pass).length,total:summary.summaries[arm].pairs.length},groups:Object.fromEntries(Object.entries(summary.summaries[arm].groups).filter(([k])=>selected.has(k)).map(([name,g])=>[name,{count:g.count,valid:g.valid,member_errors:g.member_errors,event_correct:g.event_correct,state_correct:g.state_correct,route_correct:g.route_correct,false_covered:g.false_covered,missed_covered:g.missed_covered,views:Object.fromEntries(Object.entries(g.views).map(([view,v])=>[view,{count:v.count,correct:v.correct,macro_f1:v.macro_f1,no_event_recall:v.classes.find(c=>c.label==='none').recall,abstentions:v.abstentions}]))}]))};
  }
  save(path.join(__dirname,'metrics.json'),compact);
  save(path.join(dir,'raw-artifact-receipt.json'),{run_id:frozen.run_id,files:artifacts,total_files:artifacts.length,total_bytes:artifacts.reduce((n,a)=>n+a.bytes,0),ordered_manifest_sha256:hash(artifacts)});
  console.log(JSON.stringify({verified,repairs,metrics:path.join(__dirname,'metrics.json'),receipt:path.join(dir,'raw-artifact-receipt.json'),paired_improvements:paired.filter(p=>p.improved).length,paired_regressions:paired.filter(p=>p.regressed).length,coverage:Object.fromEntries(Object.entries(compact.arms).map(([arm,a])=>[arm,{true_covered:a.true_covered,expected_covered:a.expected_covered}]))},null,2));
}
main().catch(error=>{console.error(error.stack);process.exitCode=1;});
