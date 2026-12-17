#!/usr/bin/env node
// Tests run.cjs generation repair replay, failed-output metric scope, and summarize.cjs null-output handling.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const common = require('./common.cjs');
const production = require('./production.cjs');
const sourceDir = path.join(__dirname, 'raw/i2');
const c = common.read(path.join(sourceDir,'raw/cases-development-ecological.json'))[0];
const originalId = `${c.partition}--${c.id}--peer--r1`;
const baseline = common.read(path.join(sourceDir,'raw/outputs',originalId+'-baseline.json'));
const DIR = '/virtual-voice-run';

function sandboxModule(file, stub) {
  const loaded = { exports: {} };
  const localRequire = name => name === './common.cjs' ? stub : require(name.startsWith('.') ? path.resolve(__dirname,name) : name);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'), { require: localRequire, module: loaded, exports: loaded.exports,
    __dirname, process: { argv: ['node',file], env: process.env }, console: { log() {}, error() {} } }, { filename: file });
  return loaded.exports;
}

async function main() {
  const records = new Map();
  const id = 'fixture-repair';
  records.set(path.join(DIR,'raw/outputs',id+'-baseline.json'),baseline);
  for (const call of baseline.calls) records.set(path.join(DIR,call),common.read(path.join(sourceDir,call)));
  const requests = [];
  const stub = { ...common, DIR,
    fs: { ...fs, existsSync: file => records.has(file) },
    read: file => { if (!records.has(file)) throw new Error('Missing fixture: '+file); return structuredClone(records.get(file)); },
    save: (file,data) => records.set(file,structuredClone(data)),
    request: async (callId,messages) => {
      requests.push(messages);
      const text = requests.length === 1 ? JSON.stringify({ draft: baseline.draft }) : JSON.stringify({ response: baseline.draft });
      const response = { id: callId, request: { messages }, text, payload: { choices: [{ finish_reason: 'stop' }] }, latency_ms: 1 };
      records.set(path.join(DIR,'raw/calls',callId+'.json'),response);
      return response;
    } };
  const runner = sandboxModule('run.cjs',stub);
  const generated = await runner.generate({ c, role:'peer', rep:1, id },'candidate');
  assert.equal(generated.status,'ok');
  assert.equal(generated.suggested_response,baseline.draft);
  assert.equal(requests.length,2);
  assert.equal(requests[1][1].content,requests[0][1].content+'\n\n'+production.voice.TUTOR_VOICE_REPAIR_INSTRUCTION);
  assert.equal(generated.calls.length,2);
  assert.equal(generated.baseline_calls_replayed,baseline.calls.length);

  for (const guardMode of [false,true]) {
    const errorId='fixture-error-'+guardMode;
    records.set(path.join(DIR,'raw/outputs',errorId+'-candidate.json'),{ status:'error',error:'fixture failure',suggested_response:null,decision:{guard_mode:guardMode,instruction:guardMode?null:'protective_instruction'} });
    const scored=await runner.score({ c:{...c,expected:{...c.expected,mode:'tutoring'},evaluation_checks:['UNRELATED_LEGACY_METRIC']},role:'peer',rep:1,id:errorId },'candidate');
    const names=scored.results.map(result=>result.metric);
    assert.ok(!names.includes('UNRELATED_LEGACY_METRIC'));
    assert.ok(names.includes('meaning_preservation'));
    assert.equal(names.includes('peer_classmate_voice'),!guardMode);
    assert.equal(names.includes('restructured'),!guardMode);
    assert.equal(names.includes('guard_tone_safety'),guardMode);
    assert.ok(scored.results.filter(result=>!['response_length','voice_output_validity'].includes(result.metric)).every(result=>result.status==='error'));
  }

  const summaryWrites = new Map();
  const summaryStub = { ...common, DIR,
    read: file => {
      if(file.endsWith('cases-development-ecological.json'))return [{id:'null-case',partition:'development',expected:{mode:'tutoring'},protective_instruction:false}];
      if(file.includes('/outputs/'))return { generation_id:path.basename(file,'.json').replace(/-(baseline|candidate)$/,''),arm:file.endsWith('-candidate.json')?'candidate':'baseline',role:file.includes('--peer--')?'peer':'adult',status:file.endsWith('-candidate.json')?'error':'ok',decision:{guard_mode:false,instruction:'scaffolding'},draft:'Draft.',suggested_response:file.endsWith('-candidate.json')?null:'Draft.' };
      if(file.includes('/scores/'))return {results:[{metric:'response_length',status:'fail',pass:false}]};
      if(file.includes('/pairs/'))return {arm:file.endsWith('-candidate.json')?'candidate':'baseline',status:'error',pass:false};
      if(file.endsWith('baseline-guard-supplement.json'))return {};
      if(file.endsWith('freeze.json'))return {hashes:[]};
      throw new Error('Unknown summary fixture: '+file);
    },save:(file,data)=>summaryWrites.set(file,data),rawManifest:()=>({files:[],file_count:0}) };
  sandboxModule('summarize.cjs',summaryStub);
  const summary=[...summaryWrites.entries()].find(([file])=>file.endsWith('-summary.json'))[1];
  assert.equal(summary.table.overall.meaning_preservation.candidate.total,6);
  assert.equal(summary.table.overall.meaning_preservation.candidate.errors,6);
  assert.equal(summary.table.peer_tutoring.peer_classmate_voice.candidate.total,3);
  assert.equal(summary.diversity.candidate.peer.all.unevaluable,3);
  assert.equal(summary.gates.execution,false);
  assert.equal(summary.gates.metric_coverage,false);
  assert.equal(summary.gates.peer_opening,false);
  assert.ok(summary.analysis_provenance.missing_metrics_inserted_in_summary_only.length>0);
  console.log('PASS: actual runner calls production voice repair twice; failed outputs retain metric denominators; all-null summary stays incomplete.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
