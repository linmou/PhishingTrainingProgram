#!/usr/bin/env node
// Purpose: apply the production single contract-repair attempt to preserved invalid generations without semantic retries.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {loadSources,validate,report}=require('./evaluate.cjs');
const root=path.resolve(__dirname,'../../../../..'),dir=path.resolve(__dirname,process.argv[2]);
const m=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'))),read=f=>JSON.parse(fs.readFileSync(f));
const env=require(path.join(root,'tutor-system/node_modules/dotenv')).parse(fs.readFileSync('/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env'));
const mods={baseline:loadSources(m.sources.baseline),candidate:loadSources(m.sources.candidate)};
const records=fs.readdirSync(path.join(dir,'generations')).filter(f=>f.endsWith('.json')).map(f=>read(path.join(dir,'generations',f)));
const invalid=records.filter(g=>g.http_status===200&&g.parsed&&!validate(g.parsed,g.input,g.variant,mods[g.variant]));
fs.mkdirSync(path.join(dir,'repairs'),{recursive:true});
const args=process.argv.slice(3),workers=Number(args[args.indexOf('--num_workers')+1]||4);
if(!Number.isInteger(workers)||workers<1||workers>4)throw new Error('num_workers must be 1-4');
async function run(){let index=0;await Promise.all(Array.from({length:workers},async()=>{while(index<invalid.length){
  const first=invalid[index++],file=path.join(dir,'repairs',`${first.variant}-${first.case_id}-${first.rep}.json`);if(fs.existsSync(file))continue;
  const request={...m.settings,messages:mods[first.variant].prompt.buildCombinedLearningAnalysisMessages(first.input,{previous_response:first.response})};
  const g={...first,request,repair_of:first.generation_id,started_at:new Date().toISOString()};delete g.response;delete g.parsed;delete g.error;
  try{const response=await fetch('https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+env.OAI_API_KEY},body:JSON.stringify(request),signal:AbortSignal.timeout(90000)});g.http_status=response.status;g.response=await response.json();g.parsed=JSON.parse(g.response.choices[0].message.content);g.valid=!!validate(g.parsed,g.input,g.variant,mods[g.variant]);if(!g.valid)g.error='Contract repair failed';}catch(e){g.valid=false;g.error=e.message;}g.ended_at=new Date().toISOString();fs.writeFileSync(file,JSON.stringify(g,null,2)+'\n',{flag:'wx'});console.log(`${first.variant} ${first.case_id} r${first.rep}: ${g.valid?'repaired':g.error}`);
}}));console.log('Repair calls: '+invalid.length);report(dir);}
run().catch(e=>{console.error(e.stack);process.exitCode=1;});
