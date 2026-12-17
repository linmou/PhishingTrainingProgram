#!/usr/bin/env node
// Purpose: preserve exact before/after system-prompt line differences for every iteration.
'use strict';
const { fs, path, ROOT, DIR, read, save } = require('./common.cjs');
const { execFileSync } = require('node:child_process');
const vm = require('node:vm');
const ts = require(path.join(ROOT,'tutor-system/node_modules/typescript'));
const iteration = Number(process.env.VOICE_ITERATION.slice(1));
const after = read(path.join(DIR,'freeze.json')).prompts;
let before;
if (iteration > 1) before = read(path.join(__dirname,`raw/i${iteration-1}/freeze.json`)).prompts;
else {
  const source = execFileSync('rtk',['proxy','git','show','HEAD:tutor-system/src/services/prompts/tutorVoicePrompt.ts'],{cwd:ROOT,encoding:'utf8'});
  const context = {exports:{}};
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context);
  before = Object.fromEntries(['peer','adult','guard'].map(v => {
    const text = context.exports.buildTutorVoiceMessages({draft:'Test.',guardMode:v==='guard',instruction:null,voice:v==='guard'?'peer':v,recentTutorReplies:[]})[0].content;
    return [v,{text,words:text.trim().split(/\s+/).length}];
  }));
}
save(path.join(__dirname,`${process.env.VOICE_ITERATION}-prompt-diff.json`),{from:iteration===1?'HEAD c6bb5ffa':`i${iteration-1}`,to:process.env.VOICE_ITERATION,voices:Object.fromEntries(Object.keys(after).map(v => [v,{before:before[v],after:after[v],removed_lines:before[v].text.split('\n').filter(l=>!after[v].text.split('\n').includes(l)),added_lines:after[v].text.split('\n').filter(l=>!before[v].text.split('\n').includes(l))}]))});
console.log('Preserved exact prompt differences for '+process.env.VOICE_ITERATION);
