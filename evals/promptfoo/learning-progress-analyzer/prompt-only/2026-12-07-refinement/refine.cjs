#!/usr/bin/env node
// Purpose: resume prompt refinement trials against immutable baseline evidence through the existing actual-handler harness.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const prior=require('../2026-12-07-coverage/compare.cjs');
const {loadProduction}=require('../../evaluate.cjs');
const root=path.resolve(__dirname,'../../../../..');
const oldDir=path.join(root,'output/prompt-only-coverage-20261207');
const promptPath='src/services/learningAnalysisPrompt.ts';
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const save=(file,value)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n',{flag:'wx'});};
const sha=value=>crypto.createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const oldSummary=(directory=oldDir)=>read(path.join(directory,directory===oldDir?'summary-1796674494931.json':'summary-reference.json'));

function diagnosticIds(summary){return summary.rows.candidate.filter(c=>c.scored!==false&&(c.false_covered||c.missed_covered||summary.rows.baseline.some(b=>b.case_id===c.case_id&&['event_correct','state_correct','route_correct'].some(k=>b[k]&&!c[k])))).map(c=>c.case_id);}
function freeze(dir,mode,expectedPromptHash,holdoutFile,referenceDirectory=oldDir){
  if(!['diagnostic','full'].includes(mode))throw Error('Use diagnostic or full');
  if(fs.existsSync(path.join(dir,'frozen.json')))throw Error('Existing freeze: use run to resume');
  const old=read(path.join(referenceDirectory,'frozen.json')),summary=oldSummary(referenceDirectory);
  const prompt=fs.readFileSync(path.join(root,'tutor-system',promptPath),'utf8');
  if(!expectedPromptHash||sha(prompt)!==expectedPromptHash)throw Error('Explicit main-agent prompt hash mismatch');
  const candidate=structuredClone(old.snapshots.baseline);
  for(const file of candidate.files){const current=fs.readFileSync(path.join(root,'tutor-system',file.name),'utf8');if(file.name===promptPath){file.content=prompt;file.sha256=sha(prompt);}else if(current!==file.content)throw Error('Out-of-scope runtime change '+file.name);}
  const baselineTarget=loadProduction(old.snapshots.baseline),candidateTarget=loadProduction(candidate);
  const baselineModule=old.snapshots.baseline.files.find(f=>f.name===promptPath).content;
  if(baselineModule.replace(baselineTarget.evaluationPrompt,'__PROMPT__')!==prompt.replace(candidateTarget.evaluationPrompt,'__PROMPT__'))throw Error('Runtime module differs outside prompt literal');
  const selected=new Set(mode==='diagnostic'?(old.diagnostic_case_ids||diagnosticIds(summary)):old.cases.map(c=>c.id));
  const selectedPairs=new Set(old.cases.filter(c=>selected.has(c.id)).map(c=>c.pair_id).filter(Boolean));
  for(const c of old.cases)if(selectedPairs.has(c.pair_id))selected.add(c.id);
  let jobs=old.jobs.filter(j=>j.case_ids.some(id=>selected.has(id)));
  // A selected propagated step requires its entire predecessor chain.
  const sequences=new Set(jobs.map(j=>j.sequence_id).filter(Boolean));
  jobs=old.jobs.filter(j=>jobs.some(k=>k.id===j.id)||sequences.has(j.sequence_id));
  let cases=old.cases.filter(c=>jobs.some(j=>j.case_ids.includes(c.id)));
  const freshIds=[];
  if(mode==='full'){
    if(!holdoutFile)throw Error('Full validation requires newly frozen independent holdouts');
    const data=read(holdoutFile),fresh=Array.isArray(data)?data:data.cases;
    if(!fresh?.length)throw Error('Empty independent holdout');
    for(const fixture of fresh){if(cases.some(c=>c.id===fixture.id))throw Error('Holdout ID collision');const c={...prior.synthetic(fixture,'refinement_holdout'),category:'refinement_holdout',sequence_id:null,declared_sequence_id:fixture.sequence_id};cases.push(c);jobs.push({id:c.id,case_ids:[c.id],input:c.input,fresh:true});freshIds.push(c.id);}
  }
  const frozen={run_id:path.basename(dir),created_at:new Date().toISOString(),mode,source_commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),prompt_file_sha256:expectedPromptHash,runner_sha256:sha(fs.readFileSync(__filename,'utf8')),harness_sha256:sha(fs.readFileSync(path.join(__dirname,'../2026-12-07-coverage/compare.cjs'),'utf8')),reference:{directory:referenceDirectory,frozen_sha256:sha(old),summary_sha256:sha(summary),label_revision:old.label_revision||'original'},settings:old.settings,thresholds:old.thresholds,original_case_ids:old.original_case_ids,selected_diagnostic_ids:mode==='diagnostic'?[...selected]:[],fresh_holdout_ids:freshIds,holdout_sha256:holdoutFile?sha(fs.readFileSync(holdoutFile,'utf8')):null,snapshots:{baseline:old.snapshots.baseline,candidate},cases,jobs,initial_provider_calls:jobs.length*3+freshIds.length*3,acceptance:'All original gates and zero baseline-correct to candidate-incorrect changes per case for event/state/route. Diagnostic is not acceptance.',baseline_policy:'Retain every old baseline result without resampling; fresh holdouts receive both baseline and candidate.'};
  save(path.join(dir,'frozen.json'),frozen);console.log(JSON.stringify({frozen:path.join(dir,'frozen.json'),cases:cases.length,jobs:jobs.length,calls:frozen.initial_provider_calls,hash:sha(frozen)}));return frozen;
}

function validate(frozen){
  if(sha(fs.readFileSync(__filename,'utf8'))!==frozen.runner_sha256||sha(fs.readFileSync(path.join(__dirname,'../2026-12-07-coverage/compare.cjs'),'utf8'))!==frozen.harness_sha256)throw Error('Harness drift');
  if(sha(read(path.join(frozen.reference.directory,'frozen.json')))!==frozen.reference.frozen_sha256||sha(oldSummary(frozen.reference.directory))!==frozen.reference.summary_sha256)throw Error('Baseline drift');
  for(const snap of Object.values(frozen.snapshots))for(const file of snap.files)if(sha(file.content)!==file.sha256)throw Error('Snapshot checksum mismatch');
  return Object.fromEntries(Object.entries(frozen.snapshots).map(([arm,snap])=>[arm,loadProduction(snap)]));
}

async function run(dir,numWorkers){
  if(!Number.isInteger(numWorkers)||numWorkers<1||numWorkers>8)throw Error('num_workers must be1..8');
  const frozen=read(path.join(dir,'frozen.json')),targets=validate(frozen),manifestHash=sha(frozen);
  const envFile='/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env';
  const env={...require(path.join(root,'tutor-system/node_modules/dotenv')).parse(fs.readFileSync(envFile)),...process.env};
  if(!env.OAI_API_KEY||env.OAI_BASE_URL?.replace(/\/$/,'')!==frozen.settings.endpoint)throw Error('Verified credential/endpoint unavailable');
  const chains=frozen.jobs.filter(j=>!j.sequence_id).map(j=>({arm:'candidate',steps:[j]}));
  for(const id of new Set(frozen.jobs.map(j=>j.sequence_id).filter(Boolean)))chains.push({arm:'candidate',steps:frozen.jobs.filter(j=>j.sequence_id===id).sort((a,b)=>a.sequence_step-b.sequence_step)});
  for(const j of frozen.jobs.filter(j=>j.fresh))chains.push({arm:'baseline',steps:[j]});
  let cursor=0,complete=0,calls=0;
  const resultsDir=path.join(dir,'generations');
  if(fs.existsSync(resultsDir))for(const file of fs.readdirSync(resultsDir).filter(f=>f.endsWith('.json')))calls+=read(path.join(resultsDir,file)).result.calls.length;
  const session={started_at:new Date().toISOString(),command:process.argv,cwd:root,env_file:envFile,num_workers:numWorkers,manifest_sha256:manifestHash};
  async function worker(){while(cursor<chains.length){const chain=chains[cursor++];let state=null;for(const job of chain.steps){const file=path.join(resultsDir,`${chain.arm}--${job.id}.json`);let record;
    if(fs.existsSync(file)){record=read(file);const input=structuredClone(job.input);if(state)Object.assign(input.items[0],state);if(record.frozen_sha256!==manifestHash||sha(record.result.input)!==sha(input))throw Error('Saved generation drift');}
    else{const result=await prior.execute(job.input,targets[chain.arm],async request=>{const config=frozen.settings;if(request.model!==config.model||request.temperature!==0||request.max_tokens!==2400||request.enable_thinking!==false||sha(request.response_format)!==sha(config.response_format))throw Error('Request settings drift');calls++;const started_at=new Date().toISOString();try{const response=await fetch(config.endpoint+'/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+env.OAI_API_KEY},body:JSON.stringify(request),signal:AbortSignal.timeout(config.timeout_ms)});const body=await response.text();let payload;try{payload=JSON.parse(body);}catch{payload={unparsed_body:body};}return {started_at,ended_at:new Date().toISOString(),endpoint:config.endpoint,status:response.status,response:payload};}catch(error){return {started_at,ended_at:new Date().toISOString(),error:error.message};}},state);record={frozen_sha256:manifestHash,arm:chain.arm,job_id:job.id,case_ids:job.case_ids,result,scores:job.case_ids.map(id=>prior.scoreCase(frozen.cases.find(c=>c.id===id),result,targets[chain.arm]))};save(file,record);}
    if(job.sequence_id)state=record.scores[0].actual_state;complete++;console.log(`[${complete}/${frozen.jobs.length+frozen.fresh_holdout_ids.length}] ${chain.arm} ${job.id} correct=${record.scores.filter(s=>s.event_correct).length}/${record.scores.length} falsecovered=${record.scores.filter(s=>s.false_covered).length} calls=${calls}`);
  }}}
  await Promise.all(Array.from({length:numWorkers},worker));session.ended_at=new Date().toISOString();session.exit_code=0;session.calls=calls;save(path.join(dir,`execution-${Date.now()}.json`),session);return report(dir);
}

function report(dir){
  const frozen=read(path.join(dir,'frozen.json')),targets=validate(frozen);const old=oldSummary(frozen.reference.directory);
  const files=fs.readdirSync(path.join(dir,'generations')).filter(f=>f.endsWith('.json')),records=files.map(f=>read(path.join(dir,'generations',f)));
  const expectedRecords=new Set(frozen.jobs.flatMap(j=>[`candidate--${j.id}`,...(j.fresh?[`baseline--${j.id}`]:[])]));
  const observedRecords=new Set();
  const rows={baseline:old.rows.baseline.filter(r=>frozen.cases.some(c=>c.id===r.case_id)),candidate:[]};
  for(const record of records){
    const key=`${record.arm}--${record.job_id}`,job=frozen.jobs.find(j=>j.id===record.job_id);
    if(!expectedRecords.has(key)||observedRecords.has(key)||record.frozen_sha256!==sha(frozen)||sha(record.case_ids)!==sha(job.case_ids))throw Error('Saved record identity mismatch '+key);
    observedRecords.add(key);
    const recomputed=job.case_ids.map(id=>prior.scoreCase(frozen.cases.find(c=>c.id===id),record.result,targets[record.arm]));
    if(sha(recomputed)!==sha(record.scores))throw Error('Saved score mismatch '+key);
    rows[record.arm].push(...recomputed);
  }
  for(const arm of ['baseline','candidate'])for(const c of frozen.cases)if(!rows[arm].some(r=>r.case_id===c.id))rows[arm].push({case_id:c.id,category:c.category,suite:c.suite,partition:c.partition,scored:c.scored,classification_applicable:c.classification_applicable!==false,expected:c.expected.kind||'none',actual:'__invalid__',members:['__invalid__','__invalid__','__invalid__'],first_two:'__invalid__',valid:false,event_correct:false,state_correct:false,route_correct:false,missing:true});
  const regressions=[],improvements=[];
  for(const c of rows.candidate.filter(r=>r.scored!==false)){const b=rows.baseline.find(r=>r.case_id===c.case_id),failed=['event_correct','state_correct','route_correct'].filter(k=>b[k]&&!c[k]);if(failed.length)regressions.push({case_id:c.case_id,metrics:failed,expected:c.expected,baseline:b.actual,candidate:c.actual});if(!b.event_correct&&c.event_correct)improvements.push(c.case_id);}
  const groups={};for(const arm of ['baseline','candidate']){const scored=rows[arm].filter(r=>r.scored!==false);groups[arm]={overall:prior.aggregate(scored),original_regression:prior.aggregate(scored.filter(r=>frozen.original_case_ids.includes(r.case_id)))};for(const field of ['category','suite','partition'])for(const value of new Set(scored.map(r=>r[field])))groups[arm][`${field}:${value}`]=prior.aggregate(scored.filter(r=>r[field]===value));}
  const pairs=[...new Set(frozen.cases.map(c=>c.pair_id).filter(Boolean))].map(id=>{const cases=frozen.cases.filter(c=>c.pair_id===id);return {id,applicable:cases.length===2,pass:cases.length===2&&cases.every(c=>{const r=rows.candidate.find(r=>r.case_id===c.id);return r.valid&&r.event_correct&&r.state_correct&&r.route_correct;})};});
  const gates=Object.entries(groups.candidate).map(([name,g])=>{const b=groups.baseline[name];return {name,valid:g.valid===g.count&&g.member_errors===0,zero_false_covered:g.false_covered===0,behavior:['event_correct','state_correct','route_correct'].every(k=>g[k]/g.count>=(name.includes('sequence_replay')?1:.8)),majority:g.views.production_majority.count===0||g.views.production_majority.macro_f1>.9,individual:['member_1','member_2','member_3','pooled'].every(v=>!g.views[v].count||g.views[v].macro_f1>=.7),none_recall:['member_1','member_2','member_3','pooled','production_majority'].every(v=>{const none=g.views[v].classes.find(c=>c.label==='none');return !none.support||none.recall>=.9;}),aggregate_nonregression:['event_correct','state_correct','route_correct','valid'].every(k=>g[k]>=b[k])&&(!g.views.production_majority.count||g.views.production_majority.macro_f1>=b.views.production_majority.macro_f1)};});
  const missingRecords=[...expectedRecords].filter(key=>!observedRecords.has(key));
  const complete=missingRecords.length===0;
  const invalidRecords=records.filter(r=>r.result.http_status!==200||!r.result.applied||prior.members(r.result,targets[r.arm]).length!==3||prior.members(r.result,targets[r.arm]).some(m=>!m.valid)).map(r=>`${r.arm}--${r.job_id}`);
  const allRecordValidity=complete&&invalidRecords.length===0;
  const summary={run_id:frozen.run_id,mode:frozen.mode,frozen_sha256:sha(frozen),complete,all_record_validity:allRecordValidity,missing_records:missingRecords,invalid_records:invalidRecords,actual_calls:records.reduce((n,r)=>n+r.result.calls.length,0),rows,groups,case_level_regressions:regressions,event_improvements:improvements,pairs,gates,accepted:frozen.mode==='full'&&allRecordValidity&&regressions.length===0&&pairs.every(p=>p.pass)&&gates.every(g=>Object.entries(g).filter(([k])=>k!=='name').every(([,v])=>v))};
  save(path.join(dir,`summary-${Date.now()}.json`),summary);console.log(JSON.stringify({run_id:summary.run_id,complete,calls:summary.actual_calls,accepted:summary.accepted,regressions,improvements:improvements.length,candidate:{count:groups.candidate.overall.count,event_correct:groups.candidate.overall.event_correct,false_covered:groups.candidate.overall.false_covered,missed_covered:groups.candidate.overall.missed_covered}},null,2));return summary;
}

module.exports={diagnosticIds,freeze,validate,run,report};
if(require.main===module){const [command,output,...args]=process.argv.slice(2);const option=(key,fallback)=>args.includes(key)?args[args.indexOf(key)+1]:fallback;const dir=path.resolve(root,output);Promise.resolve().then(()=>command==='freeze'?freeze(dir,option('--mode','diagnostic'),option('--prompt-sha256',null),option('--holdouts',null),path.resolve(root,option('--reference',oldDir))):command==='run'?run(dir,Number(option('--num_workers','4'))):command==='report'?report(dir):Promise.reject(Error('Use freeze|run|report OUTPUT'))).catch(error=>{console.error(error.stack);process.exitCode=1;});}
