#!/usr/bin/env node
// Purpose: compare one frozen classifier-prompt change through the unchanged three-member production handler.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const base = path.resolve(__dirname, '../..');
const root = path.resolve(base, '../../..');
const app = path.join(root, 'tutor-system');
const main = '/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram';
const { loadProduction, buildCases, buildRevisionCases, targetState, eligible } = require(path.join(base, 'evaluate.cjs'));
const { addedCases } = require(path.join(base, 'current.cjs'));
const { snapshot } = require(path.join(base, 'current-target-eval.cjs'));
const { statistics, vote, invalid } = require(path.join(base, 'classification.cjs'));
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = value => crypto.createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
const save = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); };
const promptFile = 'src/services/learningAnalysisPrompt.ts';
const expectedCommit = '1cbf75874ec612a2833e7a6e589ea45e54769090';
const ids = ['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','33333333-3333-4333-8333-333333333333','44444444-4444-4444-8444-444444444444'];

function normalize(c) {
  const input = structuredClone(c.input);
  const oldFocus = input.focus_student_id, oldMessage = input.evidence_message_id;
  const people = new Map([[oldFocus, ids[0]]]);
  const person = id => { if (id === null || id === undefined) return null; if (!people.has(id)) people.set(id, `participant-${people.size}`); return people.get(id); };
  input.focus_student_id = ids[0]; input.evidence_message_id = ids[2];
  input.message = { ...input.message, id: ids[2], room_id: ids[1], user_id: ids[0] };
  input.dialogue_history = input.dialogue_history.map((turn, i) => ({ ...turn, id: turn.id === oldMessage ? ids[2] : `history-${i}`, user_id: person(turn.user_id), ...(turn.room_id ? { room_id: ids[1] } : {}) }));
  input.items = input.items.map((item, i) => ({ ...item, id: i ? `44444444-4444-4444-8444-${String(i).padStart(12,'0')}` : ids[3] }));
  return { ...c, input, identity_policy: 'Shared harness aliases; case IDs and gold labels never enter requests' };
}

function synthetic(c, suite, defaultTarget) {
  const status = c.target?.status || c.status || 'pending';
  const target = typeof c.target === 'object' ? c.target : { area_text: c.target || defaultTarget, item_type: 'understanding', status, understanding_level: { pending:'none', partially_covered:'basic', needs_review:'basic', covered:'good' }[status] };
  const message = { id:'focus', room_id:'room', user_id:'learner', user_role:'student', content:c.learner };
  return normalize({ ...c, suite, partition:c.partition || suite, input:{ focus_student_id:'learner', evidence_message_id:'focus', message, items:[{id:'target',priority:'important',...target}], dialogue_history:[...(c.history || []).map((h,i)=>({id:`h${i}`,source:h.speaker==='setup'?'room_setup':'message',user_id:h.speaker==='other'?'other':h.role==='student'?'learner':h.role==='tutor'?'tutor':null,user_role:h.role,speaker_name:h.speaker==='setup'?'Scenario participant':null,content:h.content})),{...message,source:'message',speaker_name:null}] } });
}

function casesAndJobs(holdoutFile) {
  const historical = buildRevisionCases(buildCases(read(path.join(main,'output/transfer-analysis-eval-20261013/production-export.json')),read(path.join(base,'development.json')),read(path.join(base,'holdouts.json'))));
  const old = [...historical.map(c=>({...c,sequence_id:null,category:'old_regression'})),...addedCases().map(c=>({...c,category:'old_regression'})),...historical.filter(c=>c.sequence_id).map(c=>({...c,id:`propagated_${c.id}`,suite:'sequence_replay',category:'sequence_replay',classification_applicable:false}))].map(normalize);
  if (old.length !== 118) throw Error(`Historical coverage must be 118, got ${old.length}`);
  const focused = read(path.join(__dirname,'focused-cases.json'));
  const extra = focused.cases.map(c=>({...synthetic({...c,id:`focused_${c.id}`},'focused',focused.target),category:'focused',scored:c.id!=='RECON03',label_limitation:c.id==='RECON03'?'Descriptive only: the original report target/history is insufficient to resolve destination versus home inference. No exact event or state gold claim.':null}));
  const holdoutData = read(holdoutFile), holdouts = Array.isArray(holdoutData) ? holdoutData : holdoutData.cases;
  if (holdouts.length !== 16) throw Error('Expected 16 independently authored holdouts');
  const fresh = holdouts.map(c=>({...synthetic(c,'fresh_holdout'),category:'fresh_holdout',declared_sequence_id:c.sequence_id,sequence_id:null}));
  const cases = [...old,...extra,...fresh];
  const jobs = cases.filter(c=>!c.sequence_id).map(c=>({id:c.id,case_ids:[c.id],input:c.input}));
  for (const c of cases.filter(c=>c.sequence_id)) jobs.push({id:c.id,case_ids:[c.id],input:c.input,sequence_id:c.sequence_id,sequence_step:c.sequence_step});
  const catalog = read(path.join(base,'current-target-cases.json'));
  for (const group of ['REAL-1','REAL-2','REAL-4','REAL-7','REAL-8','REAL-9']) {
    const members = catalog.cases.filter(c=>c.id.replace(/-KP\d+$/,'')===group);
    if (members.length < 4) throw Error('Incomplete full-inventory group '+group);
    const input = normalize({input:{...members[0].input,items:members.map(c=>c.input.items[0])}}).input;
    const scored = members.map((c,i)=>({...c,id:`inventory_${c.id}`,suite:'full_inventory',category:'full_inventory',input:{...input,items:[input.items[i]]},inventory_job:group,item_id:input.items[i].id}));
    cases.push(...scored); jobs.push({id:`inventory_${group}`,case_ids:scored.map(c=>c.id),input});
  }
  if (new Set(cases.map(c=>c.id)).size !== cases.length) throw Error('Duplicate case IDs');
  return {cases,jobs,original_case_ids:historical.map(c=>c.id)};
}

function validateFrozen(frozen) {
  const candidate=loadProduction(frozen.snapshots.candidate), baseline=loadProduction(frozen.snapshots.baseline);
  for(const arm of ['baseline','candidate']) for(const file of frozen.snapshots[arm].files) if(hash(file.content)!==file.sha256) throw Error('Frozen source checksum mismatch');
  for(const file of frozen.snapshots.candidate.files) {
    const other=frozen.snapshots.baseline.files.find(f=>f.name===file.name);
    if(!other || (file.name!==promptFile && file.content!==other.content)) throw Error('Non-prompt source difference');
  }
  if(candidate.evaluationPrompt===baseline.evaluationPrompt) throw Error('Prompts unexpectedly identical');
  const stripped=(content,prompt)=>content.replace(prompt,'__FROZEN_PROMPT__');
  const a=frozen.snapshots.baseline.files.find(f=>f.name===promptFile), b=frozen.snapshots.candidate.files.find(f=>f.name===promptFile);
  if(stripped(a.content,baseline.evaluationPrompt)!==stripped(b.content,candidate.evaluationPrompt)) throw Error('Prompt module contains another changed factor');
  for(const artifact of frozen.artifacts) if(hash(fs.readFileSync(path.join(root,artifact.path),'utf8'))!==artifact.sha256) throw Error('Runner or fixture drift: '+artifact.path);
  if(frozen.jobs.length*6!==frozen.expected_initial_provider_calls || frozen.settings.handler_invocations_per_case_arm!==1) throw Error('Invalid repetition accounting');
  if(new Set(frozen.cases.map(c=>c.id)).size!==frozen.cases.length) throw Error('Duplicate cases');
  return {baseline,candidate};
}

function freeze(dir,holdoutFile) {
  if(fs.existsSync(path.join(dir,'frozen.json'))) throw Error('Frozen manifest already exists; use run to resume');
  const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
  if(revision!==expectedCommit) throw Error('Unexpected candidate commit '+revision);
  const candidate=snapshot();
  const baseline=structuredClone(candidate);
  baseline.files.find(f=>f.name===promptFile).content=execFileSync('git',['show',`origin/no_sign_up:tutor-system/${promptFile}`],{cwd:root,encoding:'utf8'});
  for(const snap of [baseline,candidate]) for(const file of snap.files) file.sha256=hash(file.content);
  const data=casesAndJobs(holdoutFile);
  const sources=[__filename,path.join(__dirname,'focused-cases.json'),...['evaluate.cjs','current.cjs','classification.cjs','current-target-eval.cjs','current-target-cases.json','development.json','holdouts.json','final-assessment-cases.json','final-assessment-holdouts.json','final-assessment-refinement-holdouts.json','final-assessment-refinement-holdouts-v2.json','negative-cases.json','surface-cases.json','negative-holdouts-v2.json'].map(f=>path.join(base,f))];
  sources.push(...['constitution.md','tutor-behavior-specification.md','transfer-status-response-contract.md','learning-progress-analyzer-evaluation-plan.md'].map(f=>path.join(app,'docs/ai-behaviors',f)));
  const frozen={run_id:path.basename(dir),frozen_at:new Date().toISOString(),source_commit:revision,baseline_ref:execFileSync('git',['rev-parse','origin/no_sign_up'],{cwd:root,encoding:'utf8'}).trim(),changed_factor:'Only TRANSFER_ANALYSIS_SYSTEM_PROMPT literal; same current handler, dependencies, cases and provider settings',settings:{model:'qwen3.5-flash',endpoint:'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',temperature:0,max_tokens:2400,enable_thinking:false,response_format:{type:'json_object'},handler_invocations_per_case_arm:1,members_per_invocation:3,max_format_attempts_per_member:2,seed:null,timeout_ms:90000,provider_call_checkpoint:1100},thresholds:{individual_macro_f1:0.7,majority_macro_f1_strict:0.9,no_event_recall:0.9,event_state_route:0.8,validity:1,pairs:1,false_covered:0},snapshots:{baseline,candidate},...data,expected_initial_provider_calls:data.jobs.length*6,holdouts:{path:holdoutFile,sha256:hash(fs.readFileSync(holdoutFile,'utf8')),provenance:holdoutFile},artifacts:sources.map(file=>({path:path.relative(root,file),sha256:hash(fs.readFileSync(file,'utf8'))})),label_review:'Agent-authored frozen labels; independent audit and human review reported separately',production_provenance:{assessment_api_version:27,bundle_sha256:'4708a38e336e0599d41fc1fab1b7c9390ac478e31882fd3372f4bbcf81e7f95d',verification:'Parent verified live prompt and handler byte-identical to origin/no_sign_up using Supabase MCP; provider retained metadata qwen3.5-flash, live handler max2400/3members'},identity_policy:'Synthetic case identifiers normalized for valid request scope and no case/gold leakage; historical text/labels retained'};
  frozen.required_partitions=[...new Set(data.cases.map(c=>c.partition))];
  frozen.required_suites=[...new Set(data.cases.map(c=>c.suite))];
  frozen.applicability_audit={historical:{action:'reuse',cases:118,assertions:'All original event labels, fixed-state cases and five propagated state checks preserved; same-current-handler comparison replaces obsolete outer repetition scheme.'},focused:{action:'new',cases:17,scored:16,assertions:'Both task coverage, conjuncts, alternatives, attribution and recovery; three original-report reconstructions explicitly flagged. RECON03 executed descriptively but excluded from every score/gate because original full target/history is unavailable.'},fresh_holdouts:{action:'new',cases:16,assertions:'Author-frozen independent cases, fixed prior states; declared sequence metadata does not trigger propagation.'},full_inventory:{action:'reuse',groups:6,assertions:'Every catalog target in six frozen message groups; unchanged existing labels; historical applied labels not treated as gold.'},unrelated_tutor_suites:{action:'not_applicable',reason:'Only analyzer system prompt changes; tutor prompt/output is outside this independent classifier comparison.'}};
  validateFrozen(frozen); save(path.join(dir,'frozen.json'),frozen);
  save(path.join(__dirname,'manifest.json'),{...frozen,snapshots:undefined,cases:undefined,jobs:undefined,holdouts:{...frozen.holdouts,path:path.relative(root,holdoutFile)},case_count:data.cases.length,handler_jobs:data.jobs.length,categories:Object.fromEntries([...new Set(data.cases.map(c=>c.category))].map(s=>[s,data.cases.filter(c=>c.category===s).length])),source_hashes:Object.fromEntries(Object.entries(frozen.snapshots).map(([arm,snap])=>[arm,snap.files.map(f=>({name:f.name,sha256:f.sha256}))])),raw_manifest:path.relative(root,path.join(dir,'frozen.json'))});
  console.log(JSON.stringify({frozen:path.join(dir,'frozen.json'),cases:data.cases.length,jobs:data.jobs.length,initial_calls:frozen.expected_initial_provider_calls}));
  return frozen;
}

async function execute(inputOriginal,production,transport,state) {
  const input=structuredClone(inputOriginal); if(state) Object.assign(input.items[0],state);
  const calls=[],audits=[]; let applied=null;
  const handler=production.createAssessmentApiHandler({featureEnabled:async()=>true,verifier:{verify:async()=>({principal_id:'evaluation',application_user_id:input.focus_student_id,allowed_room_ids:[input.message.room_id],can_review_assessment:false})},env:name=>({OAI_API_KEY:'injected-key',OAI_BASE_URL:'https://evaluation.invalid/v1',OAI_MODEL:'qwen3.5-flash'})[name],fetch:async(_url,options)=>{
    const request=JSON.parse(options.body), ordinal=calls.length;
    calls.push({launch_index:ordinal,request});
    const result=await transport(request,ordinal); Object.assign(calls[ordinal],result);
    if(result.error) throw Error(result.error);
    return new Response(JSON.stringify(result.response),{status:result.status});
  },rpc:async(name,args)=>{
    if(name==='record_transfer_provider_attempt_v1'){audits.push(args);return {data:'audit',error:null};}
    if(name==='get_transfer_message_analysis_context_v1')return {data:{room_id:input.message.room_id,student_id:input.focus_student_id,checklist_id:'evaluation-checklist',message:input.message,items:input.items,dialogue_history:input.dialogue_history,analysis_complete:false,analysis_deferred:false},error:null};
    if(name==='apply_transfer_message_analysis_v1'){applied=args.p_analysis;return {data:{applied:args.p_analysis.events},error:null};}
    throw Error('Unexpected RPC '+name);
  },resolveAnswer:()=>{throw Error('Out-of-scope assessment');}});
  const response=await handler(new Request('http://localhost/eval',{method:'POST',headers:{'content-type':'application/json','x-practice-contract':'cyberbullying-v2'},body:JSON.stringify({operation:'analyze_message',request_id:crypto.randomUUID(),room_id:input.message.room_id,message_id:input.evidence_message_id})}));
  return {input,calls,audits,applied,http_status:response.status,envelope:await response.json()};
}

function members(result,production) {
  const groups=new Map();
  for(const audit of result.audits){if(!groups.has(audit.p_request_id))groups.set(audit.p_request_id,[]);groups.get(audit.p_request_id).push(audit);}
  const used=new Set();
  return [...groups.values()].map(attempts=>{
    attempts.sort((a,b)=>a.p_attempt_ordinal-b.p_attempt_ordinal);
    const first=attempts[0],last=attempts.at(-1);
    const index=result.calls.findIndex((c,i)=>!used.has(i)&&hash(c.request)===first.p_request_hash&&hash(c.response??null)===hash(first.p_raw_response));
    if(index<0) throw Error('Cannot link member audit to launch order'); used.add(index);
    let analysis=null; try{analysis=JSON.parse(last.p_raw_response?.choices?.[0]?.message?.content);}catch{}
    const valid=last.p_validation_outcome==='valid';
    const events=valid?analysis.events.filter(event=>production.applyLearningEvent(result.input.items.find(item=>item.id===event.item_id),event.kind).disposition==='apply'):[];
    return {launch_index:index,valid,events,raw:analysis,attempts};
  }).sort((a,b)=>a.launch_index-b.launch_index);
}

function scoreCase(c,result,production) {
  if(c.scored===false)return {case_id:c.id,scored:false,category:c.category,suite:c.suite,partition:c.partition,label_limitation:c.label_limitation,actual_events:result.applied?.events||[],valid:result.http_status===200&&result.applied!==null};
  const item=result.input.items.find(item=>item.id===(c.item_id||c.input.items[0].id));
  const itemId=item.id, valid=result.http_status===200&&Array.isArray(result.applied?.events);
  const kind=valid?(result.applied.events.find(e=>e.item_id===itemId)?.kind||null):null;
  const prior={status:item.status,understanding_level:item.understanding_level};
  const actualState=production.applyLearningEvent(prior,kind||'no_change').next||prior;
  const expectedState=targetState(c.expected.kind,c.input.items[0]);
  const trials=members(result,production);
  const predictions=trials.map(m=>m.valid?(m.events.find(e=>e.item_id===itemId)?.kind||'none'):invalid);
  while(predictions.length<3) predictions.push(invalid);
  const route=valid?eligible(prior,actualState,kind):null;
  const expectedRoute=c.expected.assessment_due??eligible(c.input.items[0],expectedState,c.expected.kind);
  return {case_id:c.id,category:c.category,suite:c.suite,partition:c.partition,pair_id:c.pair_id||null,classification_applicable:c.classification_applicable!==false,expected:c.expected.kind||'none',actual:valid?(kind||'none'):invalid,members:predictions,member_validity:trials.map(m=>m.valid),first_two:vote(predictions.slice(0,2)),valid,prior_state:prior,expected_state:expectedState,actual_state:actualState,event_correct:valid&&kind===c.expected.kind,state_correct:valid&&hash(expectedState)===hash(actualState),route_correct:valid&&route===expectedRoute,false_covered:valid&&actualState.status==='covered'&&expectedState.status!=='covered',missed_covered:valid&&actualState.status!=='covered'&&expectedState.status==='covered',projected_assessment_due:route};
}

async function run(dir,numWorkers) {
  if(!Number.isInteger(numWorkers)||numWorkers<1||numWorkers>8) throw Error('num_workers must be 1..8');
  const frozen=read(path.join(dir,'frozen.json')),production=validateFrozen(frozen),frozenHash=hash(frozen);
  const envFile=path.join(main,'tutor-system/.env'),env={...require(path.join(app,'node_modules/dotenv')).parse(fs.readFileSync(envFile)),...process.env};
  if(!env.OAI_API_KEY||env.OAI_BASE_URL?.replace(/\/$/,'')!==frozen.settings.endpoint) throw Error('Verified provider credential/endpoint unavailable');
  const jobs=[];
  for(const job of frozen.jobs.filter(j=>!j.sequence_id)) for(const arm of ['baseline','candidate'])jobs.push({arm,steps:[job]});
  for(const id of new Set(frozen.jobs.filter(j=>j.sequence_id).map(j=>j.sequence_id)))for(const arm of ['baseline','candidate'])jobs.push({arm,steps:frozen.jobs.filter(j=>j.sequence_id===id).sort((a,b)=>a.sequence_step-b.sequence_step)});
  let cursor=0,complete=0,providerCalls=0;
  const existing=path.join(dir,'generations');
  if(fs.existsSync(existing))for(const name of fs.readdirSync(existing).filter(n=>n.endsWith('.json')))providerCalls+=read(path.join(existing,name)).result.calls.length;
  const session={started_at:new Date().toISOString(),command:process.argv,cwd:root,environment_file:envFile,model:frozen.settings.model,num_workers:numWorkers,frozen_sha256:frozenHash};
  async function worker(){while(cursor<jobs.length){const chain=jobs[cursor++];let state=null;for(const job of chain.steps){
    const file=path.join(dir,'generations',`${chain.arm}--${job.id}.json`);let record;
    if(fs.existsSync(file)){record=read(file);const expectedInput=structuredClone(job.input);if(state)Object.assign(expectedInput.items[0],state);if(record.frozen_sha256!==frozenHash||record.arm!==chain.arm||record.job_id!==job.id||hash(record.result.input)!==hash(expectedInput))throw Error('Resume identity drift '+file);}
    else{
      const result=await execute(job.input,production[chain.arm],async request=>{
        const settings=frozen.settings;
        if(request.model!==settings.model||request.max_tokens!==settings.max_tokens||request.temperature!==0||request.enable_thinking!==false||hash(request.response_format)!==hash(settings.response_format))throw Error('Provider setting drift');
        if(++providerCalls>settings.provider_call_checkpoint)throw Error('Internal provider-call checkpoint reached');
        const started_at=new Date().toISOString();
        try{const response=await fetch(settings.endpoint+'/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+env.OAI_API_KEY},body:JSON.stringify(request),signal:AbortSignal.timeout(settings.timeout_ms)});const body=await response.text();let payload;try{payload=JSON.parse(body);}catch{payload={unparsed_body:body};}return {endpoint:settings.endpoint,started_at,ended_at:new Date().toISOString(),status:response.status,response:payload};}catch(error){return {endpoint:settings.endpoint,started_at,ended_at:new Date().toISOString(),error:error.message};}
      },state);
      const scores=job.case_ids.map(id=>scoreCase(frozen.cases.find(c=>c.id===id),result,production[chain.arm]));
      record={frozen_sha256:frozenHash,arm:chain.arm,job_id:job.id,case_ids:job.case_ids,timestamp:new Date().toISOString(),result,scores};save(file,record);
    }
    if(job.sequence_id)state=record.scores[0].actual_state;
    complete++;console.log(`[${complete}/${frozen.jobs.length*2}] ${chain.arm} ${job.id} event=${record.scores.filter(s=>s.event_correct).length}/${record.scores.length} false_covered=${record.scores.filter(s=>s.false_covered).length} calls=${providerCalls}`);
  }}}
  await Promise.all(Array.from({length:numWorkers},worker));session.ended_at=new Date().toISOString();session.exit_code=0;session.provider_calls=providerCalls;save(path.join(dir,`execution-${Date.now()}.json`),session);return report(dir);
}

function aggregate(rows) {
  const classification=rows.filter(r=>r.classification_applicable);
  const views={};
  for(const view of ['member_1','member_2','member_3','pooled','first_two','production_majority']){
    const pairs=classification.flatMap(r=>(view==='pooled'?r.members:view.startsWith('member_')?[r.members[Number(view.slice(-1))-1]]:[view==='first_two'?r.first_two:r.actual]).map(predicted=>({expected:r.expected,predicted})));
    views[view]=statistics(pairs);
  }
  return {count:rows.length,valid:rows.filter(r=>r.valid).length,member_errors:rows.reduce((n,r)=>n+r.members.filter(m=>m===invalid).length,0),event_correct:rows.filter(r=>r.event_correct).length,state_correct:rows.filter(r=>r.state_correct).length,route_correct:rows.filter(r=>r.route_correct).length,false_covered:rows.filter(r=>r.false_covered).length,missed_covered:rows.filter(r=>r.missed_covered).length,views};
}

function report(dir) {
  const frozen=read(path.join(dir,'frozen.json')),targets=validateFrozen(frozen);
  const files=fs.readdirSync(path.join(dir,'generations')).filter(f=>f.endsWith('.json'));
  const records=files.map(file=>read(path.join(dir,'generations',file)));
  const summaries={},rows={};
  for(const arm of ['baseline','candidate']){
    rows[arm]=records.filter(r=>r.arm===arm).flatMap(record=>record.case_ids.map(id=>scoreCase(frozen.cases.find(c=>c.id===id),record.result,targets[arm])));
    for(const c of frozen.cases)if(!rows[arm].some(r=>r.case_id===c.id))rows[arm].push({case_id:c.id,category:c.category,suite:c.suite,partition:c.partition,pair_id:c.pair_id||null,classification_applicable:c.classification_applicable!==false,expected:c.expected.kind||'none',actual:invalid,members:[invalid,invalid,invalid],member_validity:[false,false,false],first_two:invalid,valid:false,event_correct:false,state_correct:false,route_correct:false,false_covered:false,missed_covered:false,missing:true});
    const scored=rows[arm].filter(r=>r.scored!==false);
    const groups={overall:scored,original_regression:scored.filter(r=>frozen.original_case_ids.includes(r.case_id))};
    for(const field of ['category','suite','partition'])for(const value of new Set(scored.map(r=>r[field])))groups[`${field}:${value}`]=scored.filter(r=>r[field]===value);
    const pairs=[...new Set(rows[arm].map(r=>r.pair_id).filter(Boolean))].map(id=>{const members=rows[arm].filter(r=>r.pair_id===id);return {id,members:members.map(r=>r.case_id),pass:members.length===2&&members.every(r=>r.valid&&r.event_correct&&r.state_correct&&r.route_correct)};});
    summaries[arm]={groups:Object.fromEntries(Object.entries(groups).map(([name,data])=>[name,aggregate(data)])),pairs,failures:rows[arm].filter(r=>!r.event_correct||!r.state_correct||!r.route_correct||!r.valid)};
  }
  const comparison=Object.keys(summaries.baseline.groups).map(group=>{const b=summaries.baseline.groups[group],c=summaries.candidate.groups[group];return {group,baseline_false_covered:b.false_covered,candidate_false_covered:c.false_covered,baseline_event_accuracy:b.event_correct/b.count,candidate_event_accuracy:c.event_correct/c.count,baseline_macro_f1:b.views.production_majority.macro_f1,candidate_macro_f1:c.views.production_majority.macro_f1,no_regression:['event_correct','state_correct','route_correct','valid'].every(k=>c[k]>=b[k])&&(b.views.production_majority.count===0||c.views.production_majority.macro_f1>=b.views.production_majority.macro_f1)};});
  const majorityGates=Object.entries(summaries.candidate.groups).map(([group,g])=>({group,validity:g.valid===g.count&&g.member_errors===0,zero_false_covered:g.false_covered===0,behavior:['event_correct','state_correct','route_correct'].every(k=>g[k]/g.count>=(group.includes('sequence_replay')?1:0.8)),classification:g.views.production_majority.count===0||g.views.production_majority.macro_f1>0.9,individual:['member_1','member_2','member_3','pooled'].every(v=>g.views[v].count===0||g.views[v].macro_f1>=0.7),no_event_recall:Object.values(g.views).filter((_,i)=>i!==4).every(v=>{const n=v.classes.find(c=>c.label==='none');return !n.support||n.recall>=0.9;})}));
  const complete=records.length===frozen.jobs.length*2;
  const result={run_id:frozen.run_id,frozen_sha256:hash(frozen),generated_at:new Date().toISOString(),complete,record_count:records.length,expected_records:frozen.jobs.length*2,actual_provider_calls:records.reduce((n,r)=>n+r.result.calls.length,0),summaries,comparison,candidate_gates:majorityGates,all_gates_pass:complete&&majorityGates.every(g=>Object.entries(g).filter(([k])=>k!=='group').every(([,v])=>v))&&summaries.candidate.pairs.every(p=>p.pass)&&comparison.every(c=>c.no_regression),label_review:frozen.label_review,rows,usage:records.flatMap(r=>r.result.calls).reduce((a,c)=>({prompt_tokens:a.prompt_tokens+(c.response?.usage?.prompt_tokens||0),completion_tokens:a.completion_tokens+(c.response?.usage?.completion_tokens||0)}),{prompt_tokens:0,completion_tokens:0})};
  save(path.join(dir,`summary-${Date.now()}.json`),result);
  save(path.join(__dirname,`results-${Date.now()}.json`),{...result,rows:undefined,summaries:Object.fromEntries(Object.entries(summaries).map(([arm,s])=>[arm,{...s,failures:s.failures.map(({case_id,expected,actual,false_covered,missed_covered})=>({case_id,expected,actual,false_covered,missed_covered}))}]))});
  console.log(JSON.stringify({complete,all_gates_pass:result.all_gates_pass,calls:result.actual_provider_calls,comparison:comparison.filter(c=>c.group==='overall'||c.group.startsWith('category:'))},null,2));return result;
}

module.exports={normalize,synthetic,casesAndJobs,validateFrozen,execute,members,scoreCase,aggregate,freeze,run,report,hash};
if(require.main===module){const [command,output,...args]=process.argv.slice(2);const option=(name,fallback)=>args.includes(name)?args[args.indexOf(name)+1]:fallback;const dir=path.resolve(root,output||'output/prompt-only-coverage-20261207');Promise.resolve().then(()=>command==='freeze'?freeze(dir,path.resolve(root,option('--holdouts','output/prompt-only-coverage-20261207/private/fresh-holdouts.json'))):command==='run'?run(dir,Number(option('--num_workers','4'))):command==='report'?report(dir):Promise.reject(Error('Use freeze, run or report'))).catch(error=>{console.error(error.stack);process.exitCode=1;});}
