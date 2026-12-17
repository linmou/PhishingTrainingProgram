#!/usr/bin/env node
// Purpose: compare current TypeScript diagnostics with HEAD through a read-only compiler-host overlay.
'use strict';
const { execFileSync, spawnSync } = require('node:child_process');
const { fs,path,ROOT,save,sha } = require('./common.cjs');
const app = path.join(ROOT,'tutor-system');
const ts = require(path.join(app,'node_modules/typescript'));
const configPath = path.join(app,'tsconfig.json');
const parsed = ts.parseJsonConfigFileContent(ts.readConfigFile(configPath,ts.sys.readFile).config,ts.sys,app,{noEmit:true});
const changed = execFileSync('rtk',['proxy','git','diff','--name-only','HEAD','--','tutor-system/src'],{cwd:ROOT,encoding:'utf8'}).trim().split('\n').filter(f=>/\.tsx?$/.test(f));
const oldSources = new Map(changed.map(f=>[path.join(ROOT,f),execFileSync('rtk',['proxy','git','show','HEAD:'+f],{cwd:ROOT,encoding:'utf8'})]));
function diagnostics(head) {
  const host = ts.createCompilerHost(parsed.options);
  const original = host.readFile;
  if(head)host.readFile=f=>oldSources.has(f)?oldSources.get(f):original(f);
  const program=ts.createProgram(parsed.fileNames,parsed.options,host);
  return ts.getPreEmitDiagnostics(program).map(d=>({file:d.file?path.relative(app,d.file.fileName):null,code:d.code,message:ts.flattenDiagnosticMessageText(d.messageText,'\n'),line:d.file&&d.start!==undefined?d.file.getLineAndCharacterOfPosition(d.start).line+1:null}));
}
const started_at=new Date().toISOString();
const cli=spawnSync('rtk',['proxy','npx','tsc','--noEmit','-p','.'],{cwd:app,encoding:'utf8',maxBuffer:20*1024*1024});
const current=diagnostics(false),head=diagnostics(true);
const keys=ds=>ds.map(({line,...d})=>JSON.stringify(d)).sort();
const a=keys(head),b=keys(current);
const added=b.filter((x,i)=>b.indexOf(x)===i&&b.filter(y=>y===x).length>a.filter(y=>y===x).length);
const removed=a.filter((x,i)=>a.indexOf(x)===i&&a.filter(y=>y===x).length>b.filter(y=>y===x).length);
const result={started_at,ended_at:new Date().toISOString(),command:'npx tsc --noEmit -p .',cwd:app,exit_status:cli.status,stdout:cli.stdout,stderr:cli.stderr,overlay_files:changed,current,head,new_diagnostics:added,removed_diagnostics:removed,same_diagnostic_multiset:sha(a)===sha(b)};
const suffix=process.argv[2]==='final'?'-final':'';
save(path.join(__dirname,`raw/typescript-verification${suffix}.json`),result);
save(path.join(__dirname,`typescript${suffix}-summary.json`),{...result,stdout:undefined,stderr:undefined,current:current.length,head:head.length});
console.log(JSON.stringify({exit_status:cli.status,head:head.length,current:current.length,added:added.length,removed:removed.length,same:result.same_diagnostic_multiset}));
process.exitCode=cli.status;
