#!/usr/bin/env node
// Responsibility: compare.cjs actual-handler execution, member linkage, state scoring and input isolation; no semantic wording assertions.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path');
const {execute,scoreCase,synthetic,casesAndJobs,hash}=require('./compare.cjs');
const {snapshot}=require('../../current-target-eval.cjs');
const {loadProduction}=require('../../evaluate.cjs');
const production=loadProduction(snapshot());
const fixture=()=>synthetic({id:'secret-gold-case',learner:'My own complete answer.',target:{area_text:'Target task',item_type:'understanding',status:'pending',understanding_level:'none'},expected:{kind:'demonstrated_understanding'}},'test');
function response(request,kind){const input=JSON.parse(request.messages[1].content);return {status:200,response:{choices:[{finish_reason:'stop',message:{content:JSON.stringify({events:kind?[{item_id:input.items[0].id,kind,evidence_type:'explanation',evidence_message_id:input.evidence_message_id,evidence_quote:input.message.content,explanation:'Fixture explanation'}]:[],explanation:'Fixture decision'})}}]}};}
test('one actual handler invocation issues three members and preserves launch order despite completion order',async()=>{
  const c=fixture();let calls=0;const result=await execute(c.input,production,async(request,index)=>{calls++;assert.equal(JSON.stringify(request).includes(c.id),false);await new Promise(r=>setTimeout(r,(3-index)*3));return response(request,index===1?'initial_signal':'demonstrated_understanding');});
  assert.equal(calls,3);assert.equal(result.http_status,200);const score=scoreCase(c,result,production);assert.deepEqual(score.members,['demonstrated_understanding','initial_signal','demonstrated_understanding']);assert.equal(score.actual,'demonstrated_understanding');assert.equal(score.false_covered,false);assert.equal(score.event_correct,true);
});
test('bounded malformed-output repair stays attached to its original member',async()=>{
  const c=fixture();let calls=0;const result=await execute(c.input,production,async(request,index)=>{calls++;if(index===0)return {status:200,response:{choices:[{finish_reason:'stop',message:{content:'not json'}}]}};return response(request,'demonstrated_understanding');});
  assert.equal(calls,4);const score=scoreCase(c,result,production);assert.equal(score.members.length,3);assert.deepEqual(score.member_validity,[true,true,true]);assert.equal(score.event_correct,true);
});
test('invalid member blocks actual handler and is retained instead of being counted as successful majority',async()=>{
  const c=fixture();const result=await execute(c.input,production,async(request,index)=>index===0?{status:500,response:{error:'fixture'}}:response(request,'demonstrated_understanding'));
  const score=scoreCase(c,result,production);assert.equal(score.valid,false);assert.equal(score.actual,'__invalid__');assert.equal(score.members.filter(x=>x==='__invalid__').length,1);
});
test('state false-covered scoring differs from event mismatch and first-two ties abstain',async()=>{
  const c=fixture();c.expected.kind='initial_signal';const result=await execute(c.input,production,async(request,index)=>response(request,index===0?'initial_signal':'demonstrated_understanding'));const score=scoreCase(c,result,production);assert.equal(score.false_covered,true);assert.equal(score.first_two,'__abstain__');assert.equal(score.state_correct,false);
});
test('manifest retains full historical118, fresh16 fixed states and six full inventories without gold in input',()=>{
  const data=casesAndJobs(path.resolve(__dirname,'../../../../../output/prompt-only-coverage-20261207/private/fresh-holdouts.json'));
  assert.equal(data.cases.filter(c=>['old_regression','sequence_replay'].includes(c.category)).length,118);assert.equal(data.cases.filter(c=>c.category==='fresh_holdout').length,16);assert.equal(data.jobs.filter(j=>j.sequence_id).length,5);assert.equal(data.jobs.filter(j=>j.id.startsWith('inventory_')).length,6);assert.equal(data.jobs.length*6,942);for(const job of data.jobs){assert.equal(job.input.expected,undefined);assert.equal(job.input.case_id,undefined);}assert.equal(new Set(data.cases.map(c=>c.id)).size,data.cases.length);assert.equal(hash(data),hash(casesAndJobs(path.resolve(__dirname,'../../../../../output/prompt-only-coverage-20261207/private/fresh-holdouts.json'))));
});
