#!/usr/bin/env node
// Purpose: isolate stored-field evidence as a cause of recovery abstention without changing runtime or acceptance policy.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{loadSources,validate}=require('./evaluate.cjs');
const root=path.resolve(__dirname,'../../../../..'),dir=path.join(__dirname,'output/candidate03');
const m=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'))),c=m.cases.find(c=>c.id==='d13'),mod=loadSources(m.sources.candidate);
const env=require(path.join(root,'tutor-system/node_modules/dotenv')).parse(fs.readFileSync('/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env'));
const input=structuredClone(c.input);delete input.items[0].field_evidence;
const destination=path.join(__dirname,'output/prior-evidence-ablation');fs.mkdirSync(destination,{recursive:true});
const argv=process.argv.slice(2),workers=Number(argv[argv.indexOf('--num_workers')+1]||3);if(!Number.isInteger(workers)||workers<1||workers>4)throw new Error('num_workers must be1-4');
async function run(){let cursor=0;await Promise.all(Array.from({length:workers},async()=>{while(cursor<3){const rep=++cursor,file=path.join(destination,`d13-${rep}.json`);if(fs.existsSync(file))continue;const request={...m.settings,messages:mod.prompt.buildCombinedLearningAnalysisMessages(input)};const g={case_id:'d13',rep,changed_factor:'Remove only item.field_evidence; current message, full history, status, learning_fields, revision and eligible kinds unchanged',source_manifest:path.join(dir,'manifest.json'),source_prompt_hash:m.source_hashes.candidate,input,request,started_at:new Date().toISOString()};try{const response=await fetch('https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+env.OAI_API_KEY},body:JSON.stringify(request),signal:AbortSignal.timeout(90000)});g.http_status=response.status;g.response=await response.json();g.parsed=JSON.parse(g.response.choices[0].message.content);g.valid=!!validate(g.parsed,input,'candidate',mod);}catch(e){g.error=e.message;g.valid=false;}g.ended_at=new Date().toISOString();fs.writeFileSync(file,JSON.stringify(g,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({rep,valid:g.valid,events:g.parsed?.events}));}}));}
run().catch(e=>{console.error(e.stack);process.exitCode=1;});
