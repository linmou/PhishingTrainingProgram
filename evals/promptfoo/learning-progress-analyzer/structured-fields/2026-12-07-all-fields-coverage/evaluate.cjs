#!/usr/bin/env node
// Purpose: freeze and compare legacy whole-point and structured-field classifiers with resumable raw evidence.
'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../../../..');
const ts=require(path.join(root,'tutor-system/node_modules/typescript'));
const hash=v=>crypto.createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const save=(f,v)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n',{flag:'wx'});};
require.extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true},fileName:file}).outputText,file);
const sourceFiles=['learningAnalysisPrompt.ts','learningFieldCoverage.ts'];
function loadSources(sources){
  const modules={};
  const load=name=>{
    name=name.replace(/\.ts$/,''); if(modules[name])return modules[name];
    const content=sources[name+'.ts']; if(!content)throw new Error('Missing frozen module '+name);
    const exports={};modules[name]=exports;
    const js=ts.transpileModule(content,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText.replace(/^#!.*\n/,'');
    new Function('exports','require',js)(exports,n=>load(path.basename(n)));return exports;
  };
  return {prompt:load('learningAnalysisPrompt'),fields:sources['learningFieldCoverage.ts']?load('learningFieldCoverage'):null};
}
const ids={student:'11111111-1111-4111-8111-111111111111',room:'22222222-2222-4222-8222-222222222222',message:'33333333-3333-4333-8333-333333333333',item:'44444444-4444-4444-8444-444444444444',tutor:'55555555-5555-4555-8555-555555555555',other:'66666666-6666-4666-8666-666666666666'};
function makeCase(c,target,history,partition,provenance){
  const {title,key,...fields}=target;
  const h=history.map((m,i)=>({id:'history-'+i,source:'message',user_id:m.role==='student'?ids.student:m.role==='tutor'?ids.tutor:ids.other,user_role:m.role,content:m.content}));
  const message={id:ids.message,room_id:ids.room,user_id:ids.student,user_role:'student',content:c.message};
  const prior={};for(const [field,verdict] of Object.entries(c.prior_fields||{})){
    const previous=h.find(m=>m.user_role==='student');
    if(!previous&&c.status!=='covered')throw new Error('Prior evidence missing history');
    prior[field]={verdict,evidence_quote:previous?.content||'Previously demonstrated evidence',source_message_id:previous?.id||'previous-proof',target_revision:1,explanation:'Prior accepted learner evidence'};
  }
  const area_text=title+'\n'+Object.entries(fields).map(([field,text])=>(field==='observation'?'Observation task':field==='understanding'?'What to understand':'Behavior task')+': '+text).join('\n');
  const status=c.status||(Object.keys(prior).length?'partially_covered':'pending');
  const eligible=status==='covered'?['contradiction']:status==='needs_review'?['post_repair_signal','spontaneous_transfer']:status==='partially_covered'?['demonstrated_understanding','spontaneous_transfer','contradiction']:['initial_signal','demonstrated_understanding','spontaneous_transfer'];
  const item={id:ids.item,area_text,item_type:'detection_area',status,understanding_level:status==='covered'?'good':status==='pending'?'none':'basic',priority:'important',learning_fields:fields,learning_fields_version:1,field_evidence:prior,eligible_event_kinds:['component_signal',...(status==='covered'?[]:['spontaneous_transfer'])]};
  const input={focus_student_id:ids.student,evidence_message_id:ids.message,message,items:[item],dialogue_history:[...h,{...message,source:'message'}],eligible_event_kinds:[]};
  const baseline=structuredClone(input);for(const k of ['learning_fields','learning_fields_version','field_evidence'])delete baseline.items[0][k];baseline.items[0].eligible_event_kinds=eligible;
  return {...c,partition,provenance,input,baseline,requirements:['TA01','TA02',...(c.role==='recovery'?['TA03']:[]),...(c.expected_kind?['TA04']:[])]};
}
function freeze(dir,holdouts){
  if(fs.existsSync(dir))throw new Error('Freeze needs fresh directory');
  const inventory=read(path.join(root,'tutor-system/docs/ai-behaviors/structured-knowledge-points.json'));
  const seeds=require(path.join(root,'tutor-system/src/services/demoRoomTemplates.ts')).getDemoRoomTemplateSeeds();
  const labels=read(path.join(__dirname,'development-labels.json'));
  const cases=labels.cases.map(c=>{
    const seed=seeds.find(s=>s.case_id===c.source_case_id),dialogue=seed.pre_populated_dialogue;
    const target=inventory.scenarios.find(s=>s.name===seed.ai_config_template.scenario).knowledge_points.find(p=>p.key===c.point);
    const history=c.history||dialogue.slice(0,-1).map(m=>({role:m.role,content:m.message}));
    return makeCase({...c,message:c.message||dialogue.at(-1).message},target,history,c.partition||'ecological',{source_file:'tutor-system/src/services/demoRoomTemplates.ts',source_case_id:c.source_case_id,source_hash:hash(fs.readFileSync(path.join(root,'tutor-system/src/services/demoRoomTemplates.ts'),'utf8')),derivative:!!c.message,changed_field:c.history?'synthetic recovery history/state':c.message?'focal learner response only':'none',holdout_eligible:false});
  });
  const holdoutFile=holdouts==='final'?'final-holdouts.json':holdouts==='replacement'?'replacement-holdouts.json':'private-holdouts.json';
  if(holdouts){const h=read(path.join(__dirname,'output',holdoutFile));cases.push(...h.cases.filter(c=>!h.excluded_pending_review.some(x=>x.id===c.id)).map(c=>makeCase(c,h.targets[c.target],c.history||[],'holdout',{author:h.author,source_hash:hash(h),holdout_eligible:true,exposure:'candidate frozen before validation'})));}
  const baseline={'learningAnalysisPrompt.ts':execFileSync('rtk',['git','show','164fed6f:tutor-system/src/services/learningAnalysisPrompt.ts'],{cwd:root,encoding:'utf8'})};
  const candidate=Object.fromEntries(sourceFiles.map(f=>[f,fs.readFileSync(path.join(root,'tutor-system/src/services',f),'utf8')]));
  const artifacts=['constitution.md','tutor-behavior-specification.md','transfer-status-response-contract.md'].map(f=>({path:'tutor-system/docs/ai-behaviors/'+f,content:fs.readFileSync(path.join(root,'tutor-system/docs/ai-behaviors',f),'utf8')}));
  const manifest={id:path.basename(dir),at:new Date().toISOString(),git_revision:execFileSync('rtk',['git','rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),cases,pairs:[...labels.pairs,...(holdouts?read(path.join(__dirname,'output',holdoutFile)).pairs:[])],sources:{baseline,candidate},source_hashes:{baseline:hash(baseline),candidate:hash(candidate)},artifacts,settings:{model:'qwen3.5-flash',temperature:0,max_tokens:2400,enable_thinking:false,response_format:{type:'json_object'}},repetitions:3,expected_calls:cases.length*6,runner_hash:hash(fs.readFileSync(__filename,'utf8')),label_review:'Agent authored applying explicit user policy; no separate human per-case adjudication',thresholds:{individual:.70,ensemble:.90,validity:1,false_covered:0}};
  save(path.join(dir,'manifest.json'),manifest);console.log(JSON.stringify({dir,cases:cases.length,calls:manifest.expected_calls,source_hashes:manifest.source_hashes}));return manifest;
}
function validate(parsed,input,variant,modules){
  if(!parsed||typeof parsed.explanation!=='string'||!parsed.explanation.trim()||!Array.isArray(parsed.events)||parsed.events.length>1)return false;
  const item=input.items[0];
  return parsed.events.every(e=>e.item_id===item.id&&e.evidence_message_id===input.evidence_message_id&&['recognition','explanation','action'].includes(e.evidence_type)&&typeof e.evidence_quote==='string'&&e.evidence_quote.trim()&&input.message.content.includes(e.evidence_quote)&&typeof e.explanation==='string'&&e.explanation.trim()&&(variant==='candidate'?modules.fields.isValidFieldEvent(e,item,input.message.content):['initial_signal','demonstrated_understanding','post_repair_signal','spontaneous_transfer','contradiction'].includes(e.kind)));
}
function covered(c,events,variant,modules){
  if(variant==='baseline'){events=events.filter(e=>c.baseline.items[0].eligible_event_kinds.includes(e.kind));return events.some(e=>['demonstrated_understanding','spontaneous_transfer'].includes(e.kind))||(c.input.items[0].status==='covered'&&!events.some(e=>e.kind==='contradiction'));}
  events=events.filter(e=>!(e.kind==='spontaneous_transfer'&&c.input.items[0].status==='covered'));
  if(!events.length&&c.input.items[0].status!=='covered')return false;
  if(c.input.items[0].status==='needs_review'&&!events.some(e=>e.kind==='spontaneous_transfer'))return false;
  const evidence=structuredClone(c.input.items[0].field_evidence);
  for(const event of events)for(const assessment of event.field_assessments)evidence[assessment.field]={...assessment,source_message_id:event.evidence_message_id,target_revision:event.target_revision};
  return modules.fields.hasCompleteFieldEvidence(c.input.items[0].learning_fields,evidence,c.input.items[0].learning_fields_version);
}
function majority(values){const count=new Map();for(const v of values)count.set(v,(count.get(v)||0)+1);return [...count].find(([v,n])=>v!=='invalid'&&n>values.length/2)?.[0]??'abstain';}
function stats(pairs,labels=['false','true']){
  const classes=labels.map(label=>{const support=pairs.filter(p=>p.expected===label).length,tp=pairs.filter(p=>p.expected===label&&p.predicted===label).length,predicted=pairs.filter(p=>p.predicted===label).length;const precision=predicted?tp/predicted:0,recall=support?tp/support:0;return {label,support,tp,fp:predicted-tp,fn:support-tp,precision,recall,f1:precision+recall?2*precision*recall/(precision+recall):0};});
  const supported=classes.filter(c=>c.support);return {count:pairs.length,macro_f1:supported.length?supported.reduce((s,c)=>s+c.f1,0)/supported.length:null,classes,confusion_matrix:Object.fromEntries(labels.map(l=>[l,Object.fromEntries([...labels,'invalid','abstain'].map(p=>[p,pairs.filter(x=>x.expected===l&&x.predicted===p).length]))])),pairs};
}
function report(dir){
  const m=read(path.join(dir,'manifest.json')),modules=loadSources(m.sources.candidate),all=fs.existsSync(path.join(dir,'generations'))?fs.readdirSync(path.join(dir,'generations')).filter(f=>f.endsWith('.json')).map(f=>read(path.join(dir,'generations',f))):[];
  for(let i=0;i<all.length;i++){
    const repair=path.join(dir,'repairs',`${all[i].variant}-${all[i].case_id}-${all[i].rep}.json`);
    if(fs.existsSync(repair))all[i]={...read(repair),first_attempt_path:path.join(dir,'generations',path.basename(repair))};
    const g=all[i];g.valid=g.http_status===200&&g.response?.choices?.[0]?.finish_reason!=='length'&&!!validate(g.parsed,g.input,g.variant,loadSources(m.sources[g.variant]));
    if(g.valid)delete g.error;
  }
  const rows=[],fieldRows=[];
  for(const variant of ['baseline','candidate'])for(const partition of ['overall',...new Set(m.cases.map(c=>c.partition))])for(const view of ['individual_1','individual_2','individual_3','pooled','ensemble_2','ensemble_3']){
    const pairs=[],fp=[];
    for(const c of m.cases.filter(c=>partition==='overall'||c.partition===partition)){
      const gs=[1,2,3].map(rep=>all.find(g=>g.variant===variant&&g.case_id===c.id&&g.rep===rep));
      const predictions=gs.map(g=>g?.valid?String(covered(c,g.parsed.events,variant,modules)):'invalid');
      let predictionsToUse;
      if(view==='pooled')predictionsToUse=predictions;
      else if(view.startsWith('individual'))predictionsToUse=[predictions[Number(view.at(-1))-1]];
      else if(variant==='candidate'&&view==='ensemble_3'&&gs.every(g=>g?.valid))predictionsToUse=[String(covered(c,modules.fields.selectMajorityFieldEvents(gs.map(g=>g.parsed)),'candidate',modules))];
      else if(variant==='candidate'&&view==='ensemble_2'&&gs.slice(0,2).every(g=>g?.valid)){
        const a=gs[0].parsed.events[0],b=gs[1].parsed.events[0];const common=(a?.field_assessments||[]).filter(f=>b?.field_assessments.some(v=>v.field===f.field&&v.verdict===f.verdict));
        predictionsToUse=[common.length?String(covered(c,[{...a,field_assessments:common}],'candidate',modules)):predictions[0]===predictions[1]?predictions[0]:'abstain'];
      }else predictionsToUse=[majority(predictions.slice(0,Number(view.at(-1))))];
      for(const p of predictionsToUse)pairs.push({id:c.id,expected:String(c.covered),predicted:p});
      if(variant==='candidate')for(const [field,expected]of Object.entries(c.expected)){
        const values=gs.map(g=>g?.valid?(g.parsed.events[0]?.field_assessments.find(f=>f.field===field)?.verdict||'missing'):'invalid');
        const chosen=view==='pooled'?values:view.startsWith('individual')?[values[Number(view.at(-1))-1]]:[majority(values.slice(0,Number(view.at(-1))))];
        for(const p of chosen)fp.push({id:c.id,field,expected,predicted:p});
      }
    }
    rows.push({variant,partition,view,...stats(pairs)});if(fp.length)fieldRows.push({partition,view,...stats(fp,['missing','partial','demonstrated','contradiction'])});
  }
  const errors=all.filter(g=>!g.valid).map(g=>({id:g.case_id,variant:g.variant,rep:g.rep,error:g.error}));
  const candidateRows=rows.filter(r=>r.variant==='candidate'&&r.view!=='ensemble_2');
  const falseCovered=candidateRows.filter(r=>r.partition==='overall'&&r.view!=='pooled').flatMap(r=>r.pairs.filter(p=>p.expected==='false'&&p.predicted==='true').map(p=>({partition:r.partition,view:r.view,...p})));
  const pairFailures=m.pairs.flatMap(p=>p.members.filter(id=>{const r=rows.find(r=>r.variant==='candidate'&&r.partition==='overall'&&r.view==='ensemble_3').pairs.find(x=>x.id===id);return !r||r.expected!==r.predicted;}).map(id=>({pair:p.id,id})));
  const gates={complete:all.length===m.expected_calls,validity:errors.length===0,classification:candidateRows.every(r=>r.macro_f1!==null&&(r.view==='ensemble_3'?r.macro_f1>.90:r.macro_f1>=.70)),false_covered:falseCovered.length===0,pairs:pairFailures.length===0,nonregression:candidateRows.every(r=>r.macro_f1>=rows.find(b=>b.variant==='baseline'&&b.partition===r.partition&&b.view===r.view).macro_f1)};
  const result={at:new Date().toISOString(),manifest_hash:hash(m),records:all.length,expected:m.expected_calls,gates,benchmark_pass:Object.values(gates).every(Boolean),errors,falseCovered,pairFailures,rows,fieldRows,usage:all.reduce((s,g)=>s+(g.response?.usage?.total_tokens||0),0)};
  const dest=path.join(dir,'summary-'+Date.now()+'.json');save(dest,result);console.log(JSON.stringify({summary:dest,gates,rows:rows.filter(r=>r.view==='ensemble_3').map(({variant,partition,macro_f1})=>({variant,partition,macro_f1}))}));return result;
}
async function run(dir,numWorkers){
  if(!Number.isInteger(numWorkers)||numWorkers<1||numWorkers>4)throw new Error('num_workers must be 1-4');
  const m=read(path.join(dir,'manifest.json'));if(m.runner_hash!==hash(fs.readFileSync(__filename,'utf8')))throw new Error('Runner drift');
  if(m.expected_calls>750)throw new Error('Caller-revised call budget exceeded');
  const dotenv=require(path.join(root,'tutor-system/node_modules/dotenv'));
  const env=dotenv.parse(fs.readFileSync('/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env'));
  if(!env.OAI_API_KEY)throw new Error('Missing provider credential');
  const endpoint='https://dashscope-intl.aliyuncs.com/compatible-mode/v1';
  const jobs=[];for(const variant of ['baseline','candidate'])for(const c of m.cases)for(const rep of [1,2,3])jobs.push({variant,c,rep});
  const mods={baseline:loadSources(m.sources.baseline),candidate:loadSources(m.sources.candidate)};
  let index=0,done=0;
  save(path.join(dir,'session-'+Date.now()+'.json'),{started_at:new Date().toISOString(),argv:process.argv,endpoint,numWorkers,manifest_hash:hash(m),credential_reference:'main checkout tutor-system/.env OAI_API_KEY'});
  await Promise.all(Array.from({length:numWorkers},async()=>{while(index<jobs.length){
    const {variant,c,rep}=jobs[index++],file=path.join(dir,'generations',`${variant}-${c.id}-${rep}.json`);
    if(fs.existsSync(file)){const g=read(file);if(g.manifest_hash!==hash(m))throw new Error('Resume identity drift');done++;continue;}
    const input=variant==='baseline'?c.baseline:c.input;
    const request={...m.settings,messages:mods[variant].prompt.buildCombinedLearningAnalysisMessages(input)};
    const record={case_id:c.id,variant,rep,generation_id:`${m.id}/${variant}/${c.id}/${rep}`,manifest_hash:hash(m),input,request,started_at:new Date().toISOString()};
    try{const response=await fetch(endpoint+'/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+env.OAI_API_KEY},body:JSON.stringify(request),signal:AbortSignal.timeout(90000)});record.http_status=response.status;record.response=await response.json();if(!response.ok)throw new Error('Provider HTTP '+response.status);record.parsed=JSON.parse(record.response.choices[0].message.content);record.valid=!!validate(record.parsed,input,variant,mods[variant]);if(!record.valid)record.error='Contract validation failure';}
    catch(e){record.valid=false;record.error=e.message;}
    record.ended_at=new Date().toISOString();save(file,record);done++;console.log(`[${done}/${jobs.length}] ${variant} ${c.id} r${rep} ${record.valid?'valid':record.error}`);
  }}));return report(dir);
}
function reuseBaseline(from,dir){
  const m=read(path.join(dir,'manifest.json')),old=read(path.join(from,'manifest.json')),mod=loadSources(m.sources.baseline);
  if(hash(m.sources.baseline)!==hash(old.sources.baseline)||hash(m.settings)!==hash(old.settings))throw new Error('Baseline settings or prompt differ');
  let count=0;for(const c of m.cases.filter(c=>c.partition!=='holdout'))for(const rep of [1,2,3]){
    const source=path.join(from,'generations',`baseline-${c.id}-${rep}.json`),g=read(source),request={...m.settings,messages:mod.prompt.buildCombinedLearningAnalysisMessages(c.baseline)};
    if(hash(request)!==hash(g.request)||hash(c.baseline)!==hash(g.input))throw new Error('Baseline input or request differs '+c.id);
    save(path.join(dir,'generations',path.basename(source)),{...g,manifest_hash:hash(m),reused_from:source,original_manifest_hash:g.manifest_hash});count++;
  }console.log(JSON.stringify({reused:count,exact_request_identity:true}));
}
module.exports={stats,majority,validate,covered,makeCase,loadSources,freeze,run,report,reuseBaseline};
if(require.main===module){const [command,folder,...args]=process.argv.slice(2);const dir=path.resolve(__dirname,folder||'output/run-01');Promise.resolve().then(()=>command==='freeze'?freeze(dir,args.includes('--final-holdouts')?'final':args.includes('--replacement')?'replacement':args.includes('--holdouts')):command==='reuse-baseline'?reuseBaseline(path.resolve(__dirname,args[0]),dir):command==='run'?run(dir,Number(args[args.indexOf('--num_workers')+1]||4)):command==='report'?report(dir):Promise.reject(new Error('Use freeze|run|report|reuse-baseline DIRECTORY [--holdouts|--replacement|--final-holdouts] [--num_workers 4]'))).catch(e=>{console.error(e.stack);process.exitCode=1;});}
