#!/usr/bin/env node
// Purpose: calibrate a blinded Responses API semantic judge and prepare saved-generation review inputs without target reruns.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../../../../..');
const Ajv=require(path.join(root,'tutor-system/node_modules/ajv'));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const hash=v=>crypto.createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
const save=(f,v)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n',{flag:'wx'});};
const schema={type:'object',additionalProperties:false,required:['judgment','correct_field_verdict','rationale','evidence_quote','missing_requirement'],properties:{judgment:{type:'string',enum:['supported','unsupported','ambiguous','not_applicable']},correct_field_verdict:{type:'string',enum:['demonstrated','partial','contradiction','missing','ambiguous']},rationale:{type:'string'},evidence_quote:{type:'string'},missing_requirement:{type:'string'}}};
const checkSchema=new Ajv({allErrors:true}).compile(schema);
function options(args){const o={};for(let i=0;i<args.length;i+=2){if(!args[i]?.startsWith('--')||args[i+1]===undefined)throw Error('Options require explicit values');o[args[i].slice(2)]=args[i+1];}return o;}
function config(o){
  for(const k of ['base-url','model','api-key-env','reasoning-effort','max-output-tokens','num_workers'])if(!o[k]?.trim())throw Error('Missing --'+k);
  const url=new URL(o['base-url']);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error('Use an HTTPS API root without credentials/query');
  const workers=Number(o.num_workers),tokens=Number(o['max-output-tokens']);if(!Number.isInteger(workers)||workers<1||workers>4||!Number.isInteger(tokens)||tokens<1)throw Error('Invalid worker/token limit');
  if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(o['api-key-env']))throw Error('Invalid API key variable name');
  const rates=['input-rate','cached-input-rate','output-rate'];let pricing=null;
  if(rates.some(k=>o[k]!==undefined)){if(rates.some(k=>!Number.isFinite(Number(o[k]))||Number(o[k])<0)||!o['pricing-source']||!o.currency)throw Error('Pricing needs all verified rates, source and currency');pricing={input:Number(o['input-rate']),cached_input:Number(o['cached-input-rate']),output:Number(o['output-rate']),source:o['pricing-source'],currency:o.currency};}
  return {base_url:o['base-url'].replace(/\/$/,''),model:o.model,api_key_env:o['api-key-env'],reasoning_effort:o['reasoning-effort'],max_output_tokens:tokens,num_workers:workers,pricing};
}
function blind(input){
  const proposal=input.proposed_assessment;
  return {learning_fields:input.learning_fields,field:input.field||proposal?.field,current_message:{role:input.current_message.role,content:input.current_message.content},dialogue_history:input.dialogue_history.map(m=>({role:m.role,content:m.content})),status:input.status,proposed_assessment:proposal?{field:proposal.field,verdict:proposal.verdict,evidence_quote:proposal.evidence_quote,explanation:proposal.explanation}:null};
}
function request(input,cfg,rubric){return {model:cfg.model,store:false,reasoning:{effort:cfg.reasoning_effort},max_output_tokens:cfg.max_output_tokens,input:[{role:'system',content:rubric},{role:'user',content:JSON.stringify(blind(input))}],text:{format:{type:'json_schema',name:'learning_field_judgment',strict:true,schema}}};}
function parse(response,input){
  if(response.status!=='completed')throw Error('Responses status '+response.status);
  const content=(response.output||[]).filter(o=>o.type==='message').flatMap(o=>o.content||[]);
  if(content.some(c=>c.type==='refusal'))throw Error('Judge refusal');
  const output=content.filter(c=>c.type==='output_text').map(c=>c.text).join('');if(!output)throw Error('Missing output_text');
  const parsed=JSON.parse(output);if(!checkSchema(parsed)||!parsed.rationale.trim())throw Error('Invalid judge schema');
  if(parsed.evidence_quote&&!input.current_message.content.includes(parsed.evidence_quote))throw Error('Judge quote not in current learner message');
  if(['demonstrated','partial','contradiction'].includes(parsed.correct_field_verdict)&&!parsed.evidence_quote.trim())throw Error('Supported semantic verdict lacks quote');
  if(input.proposed_assessment===null&&parsed.judgment!=='not_applicable')throw Error('Judge invented proposed assessment');
  if(input.proposed_assessment!==null&&parsed.judgment==='not_applicable')throw Error('Judge omitted proposed assessment');
  return parsed;
}
function cost(usage,pricing){if(!pricing)return null;const cached=usage.input_tokens_details?.cached_tokens||0;return ((usage.input_tokens-cached)*pricing.input+cached*pricing.cached_input+usage.output_tokens*pricing.output)/1e6;}
function calibrationCases(file){const data=read(file);return Array.isArray(data)?data:data.cases;}
function summarize(dir,m){
  const records=m.jobs.map(j=>{const file=path.join(dir,'responses',j.id+'.json');return fs.existsSync(file)?read(file):{id:j.id,error:'missing'};});
  const rows=records.map((r,i)=>({id:r.id,valid:!!r.parsed,judgment_correct:r.parsed?.judgment===m.jobs[i].expected.judgment,field_correct:r.parsed?.correct_field_verdict===m.jobs[i].expected.correct_field_verdict,error:r.error||null}));
  const usage=records.reduce((s,r)=>({input_tokens:s.input_tokens+(r.response?.usage?.input_tokens||0),output_tokens:s.output_tokens+(r.response?.usage?.output_tokens||0),cached_tokens:s.cached_tokens+(r.response?.usage?.input_tokens_details?.cached_tokens||0)}),{input_tokens:0,output_tokens:0,cached_tokens:0});
  const result={at:new Date().toISOString(),manifest_hash:hash(m),expected:m.jobs.length,present:records.filter(r=>r.request_hash).length,pass:rows.length===24&&rows.every(r=>r.valid&&r.judgment_correct&&r.field_correct),rows,usage,cost:m.config.pricing?records.reduce((s,r)=>s+(r.response?.usage?cost(r.response.usage,m.config.pricing):0),0):null,pricing:m.config.pricing};save(path.join(dir,'summary-'+Date.now()+'.json'),result);console.log(JSON.stringify(result));return result;
}
async function calibrate(dir,cfg,calibrationFile){
  const cases=calibrationCases(calibrationFile);if(cases.length!==12)throw Error('Calibration requires 12 independent cases');
  const rubric=fs.readFileSync(path.join(__dirname,'rubric.md'),'utf8');
  const jobs=cases.flatMap((c,index)=>[1,2].map(rep=>({id:hash({index,rep}).slice(0,20),case_id:c.id,repetition:rep,input:blind(c.model_input),expected:c.expected})));
  const frozen={kind:'calibration',config:cfg,rubric,schema,jobs,source_sha256:hash(fs.readFileSync(calibrationFile,'utf8')),runner_sha256:hash(fs.readFileSync(__filename,'utf8'))};
  const file=path.join(dir,'manifest.json');if(fs.existsSync(file)){if(hash(read(file))!==hash(frozen))throw Error('Resume configuration/input drift');}else save(file,frozen);
  await execute(dir,frozen);return summarize(dir,frozen);
}
function verifyResume(prior,payload,manifest){if(prior.request_hash!==hash(payload)||prior.manifest_hash!==hash(manifest))throw Error('Saved request or manifest drift');}
async function execute(dir,frozen){
  const {config:cfg,jobs,rubric}=frozen;
  const key=process.env[cfg.api_key_env];if(!key)throw Error('Missing configured credential environment variable');
  let cursor=0,done=0;await Promise.all(Array.from({length:cfg.num_workers},async()=>{while(cursor<jobs.length){const j=jobs[cursor++],destination=path.join(dir,'responses',j.id+'.json'),payload=request(j.input,cfg,rubric);if(fs.existsSync(destination)){verifyResume(read(destination),payload,frozen);done++;continue;}
    const record={id:j.id,manifest_hash:hash(frozen),request_hash:hash(payload),request:payload,started_at:new Date().toISOString()};
    try{const response=await fetch(cfg.base_url+'/responses',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+key},body:JSON.stringify(payload),signal:AbortSignal.timeout(120000)});record.http_status=response.status;const text=await response.text();try{record.response=JSON.parse(text);}catch{record.response={unparsed:text};}if(!response.ok)throw Error('Provider HTTP '+response.status);record.parsed=parse(record.response,j.input);}catch(error){record.error=error.message;}record.ended_at=new Date().toISOString();save(destination,record);console.log(`[${++done}/${jobs.length}] ${j.id}: ${record.parsed?'valid':record.error}`);
  }}));
}
function joinReviews(saved,records){
  const inputs=new Map(saved.judge_inputs.map(j=>[j.id,j.model_input])),results=new Map(records.map(r=>[r.id,r]));
  if(inputs.size!==saved.judge_inputs.length||results.size!==records.length)throw Error('Duplicate input or response identity');
  return saved.private_joins.map(join=>{const input=inputs.get(join.id),r=results.get(join.id);if(!input)throw Error('Unknown join identity');return {...join,proposed_assessment:input.proposed_assessment,judge:r?.parsed||null,error:r?.error||(!r?'missing':null)};});
}
function advisorySummary(saved,records){
  const rows=joinReviews(saved,records),groups={};
  for(const r of rows){const key=r.variant+'/'+r.partition,g=groups[key]||(groups[key]={reviews:0,valid:0,judgments:{},field_verdicts:{},unsupported_demonstrations:0,unsupported_contradictions:0,contradiction_verdict_disagreements:0});g.reviews++;if(!r.judge)continue;g.valid++;g.judgments[r.judge.judgment]=(g.judgments[r.judge.judgment]||0)+1;g.field_verdicts[r.judge.correct_field_verdict]=(g.field_verdicts[r.judge.correct_field_verdict]||0)+1;if(r.proposed_assessment?.verdict==='demonstrated'&&r.judge.judgment==='unsupported')g.unsupported_demonstrations++;if(r.proposed_assessment?.verdict==='contradiction'){if(r.judge.judgment==='unsupported')g.unsupported_contradictions++;if(r.judge.correct_field_verdict!=='contradiction')g.contradiction_verdict_disagreements++;}}
  const usage=records.reduce((s,r)=>({input_tokens:s.input_tokens+(r.response?.usage?.input_tokens||0),output_tokens:s.output_tokens+(r.response?.usage?.output_tokens||0),cached_tokens:s.cached_tokens+(r.response?.usage?.input_tokens_details?.cached_tokens||0)}),{input_tokens:0,output_tokens:0,cached_tokens:0});
  return {scope:'ADVISORY ONLY; strict calibration and classifier gates remain failed; requires adjudication; cannot authorize release',unique_requests:saved.judge_inputs.length,unique_responses:records.length,unique_valid:records.filter(r=>r.parsed).length,joined_reviews:rows.length,source_generations:new Set(rows.map(r=>r.source_generation)).size,groups,usage,cost:null,rows};
}
async function reviewSaved(dir,cfg,source){
  const saved=read(source),rubric=fs.readFileSync(path.join(__dirname,'rubric.md'),'utf8');
  for(const j of saved.judge_inputs)if(hash(j.model_input)!==j.id)throw Error('Saved input identity drift');
  for(const j of saved.private_joins)if(hash(read(j.source_generation))!==j.source_hash)throw Error('Source generation drift');
  if(hash(read(saved.source_manifest))!==saved.source_sha256)throw Error('Source manifest drift');
  const frozen={kind:'advisory_saved_review',config:cfg,rubric,schema,jobs:saved.judge_inputs.map(j=>({id:j.id,input:blind(j.model_input)})),source_sha256:hash(saved),runner_sha256:hash(fs.readFileSync(__filename,'utf8'))};
  const file=path.join(dir,'manifest.json');if(fs.existsSync(file)){if(hash(read(file))!==hash(frozen))throw Error('Resume configuration/input drift');}else save(file,frozen);
  await execute(dir,frozen);
  const records=frozen.jobs.map(j=>read(path.join(dir,'responses',j.id+'.json'))),summary=advisorySummary(saved,records);save(path.join(dir,'summary-'+Date.now()+'.json'),summary);console.log(JSON.stringify({...summary,rows:undefined}));return summary;
}
function prepareSaved(destination){
  const source=path.join(__dirname,'../output/candidate04'),m=read(path.join(source,'manifest.json')),rows=[],unique=new Map();
  for(const variant of ['baseline','candidate'])for(const c of m.cases)for(const rep of [1,2,3]){
    const file=path.join(source,'generations',`${variant}-${c.id}-${rep}.json`),g=read(file),item=c.input.items[0];
    for(const field of Object.keys(item.learning_fields)){
      const evidence=g.parsed?.events?.[0]?.field_assessments?.find(a=>a.field===field);
      const history=c.input.dialogue_history.filter(h=>h.id!==c.input.evidence_message_id).map(h=>({role:h.user_role==='student'&&h.user_id!==c.input.focus_student_id?'other_learner':h.user_role,content:h.content}));
      const input=blind({learning_fields:item.learning_fields,field,current_message:{role:'student',content:c.input.message.content},dialogue_history:history,status:item.status,proposed_assessment:evidence||null});
      const id=hash(input);if(!unique.has(id))unique.set(id,{id,model_input:input});
      rows.push({id,source_generation:file,source_hash:hash(g),case_id:c.id,variant,repetition:rep,field,partition:c.partition,target_output:g.parsed,prior_field_evidence:item.field_evidence,expected:c.expected,expected_covered:c.covered});
    }
  }
  const output={status:'prepared_only_full_execution_requires_calibration_and_parent_authorization',source_manifest:path.join(source,'manifest.json'),source_sha256:hash(m),judge_inputs:[...unique.values()],private_joins:rows};save(destination,output);console.log(JSON.stringify({destination,source_generations:156,field_reviews:rows.length,unique_requests:unique.size}));return output;
}
module.exports={schema,blind,request,parse,cost,config,prepareSaved,verifyResume,joinReviews,advisorySummary};
if(require.main===module){const [command,destination,...args]=process.argv.slice(2);const o=options(args);Promise.resolve().then(()=>command==='calibrate'?calibrate(path.resolve(__dirname,destination),config(o),path.resolve(__dirname,o['calibration-file']||'calibration.json')):command==='prepare-saved'?prepareSaved(path.resolve(__dirname,destination)):command==='review-saved'?reviewSaved(path.resolve(__dirname,destination),config(o),path.resolve(__dirname,o['saved-manifest']||'output/saved-manifest.json')):Promise.reject(Error('Use calibrate, prepare-saved or review-saved'))).catch(e=>{console.error(e.message);process.exitCode=1;});}
