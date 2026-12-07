#!/usr/bin/env node
// Purpose: summarize preserved mixed trials and offline disputed-label sensitivity without any model calls.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {aggregate,scoreCase}=require('../2026-12-07-coverage/compare.cjs'),{loadProduction}=require('../../evaluate.cjs');
const root=path.resolve(__dirname,'../../../../..'),raw=path.join(root,'output/prompt-only-mixed-20261207-v2');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function report(){const selection=read(path.join(raw,'final-selection.json')),sample=read(path.join(raw,'sample.json')),result={selection,sample,variants:[],primary_labels:'Original labels; sensitivity changes only inventory_REAL-9-KP3 and KP4 to initial_signal because learner intervention does not explain required amplification/escalation mechanisms.',total_new_calls:0};
  for(const name of ['candidate-05','candidate-06','candidate-07','candidate-08-reviewed','final-holdout']){const dir=path.join(raw,name),f=read(path.join(dir,'frozen.json')),s=read(path.join(dir,fs.readdirSync(dir).filter(n=>/^summary-\d+\.json$/.test(n)).sort().at(-1))),records=fs.readdirSync(path.join(dir,'generations')).map(n=>read(path.join(dir,'generations',n))),row={name,prompt_sha256:f.prompt_file_sha256,manifest_sha256:hash(fs.readFileSync(path.join(dir,'frozen.json'))),new_calls:records.filter(r=>!r.reused_from).reduce((n,r)=>n+r.result.calls.length,0),initial_new_calls:name==='candidate-05'?60:name==='final-holdout'?96:138,complete:s.complete,valid:s.all_record_validity};
    row.extra_repair_calls=row.new_calls-row.initial_new_calls;result.total_new_calls+=row.new_calls;
    if(name==='final-holdout'){row.metrics=Object.fromEntries(['baseline','candidate'].map(a=>{const g=s.groups[a].overall;return[a,{count:g.count,correct:g.event_correct,false_covered:g.false_covered,missed_covered:g.missed_covered,macro_f1:g.views.production_majority.macro_f1}];}));}
    else{row.metrics=read(path.join(dir,'mixed-summary.json')).metrics;row.sensitivity={};for(const arm of ['baseline','candidate']){const rows=structuredClone(s.rows[arm]),target=loadProduction(f.snapshots[arm]);for(const id of ['inventory_REAL-9-KP3','inventory_REAL-9-KP4']){const c=structuredClone(f.cases.find(c=>c.id===id));c.expected.kind='initial_signal';const rec=arm==='baseline'?read(path.join(root,'output/prompt-only-coverage-20261207/generations/baseline--inventory_REAL-9.json')):records.find(r=>r.arm==='candidate'&&r.job_id==='inventory_REAL-9');rows[rows.findIndex(r=>r.case_id===id)]=scoreCase(c,rec.result,target);}const hard=aggregate(rows.filter(r=>sample.hard_ids.includes(r.case_id))),normal=aggregate(rows.filter(r=>sample.normal_ids.includes(r.case_id)));row.sensitivity[arm]={hard_correct:hard.event_correct,normal_correct:normal.event_correct,balanced_accuracy:(hard.event_correct/hard.count+normal.event_correct/normal.count)/2,false_covered:hard.false_covered+normal.false_covered,missed_covered:hard.missed_covered+normal.missed_covered};}}
    result.variants.push(row);
  }
  const output=path.join(raw,'final-report.json');fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(result,null,2));return result;
}
if(require.main===module)report();
