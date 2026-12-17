#!/usr/bin/env node
// Purpose: run the requested TypeScript check and compare diagnostics with origin/no_sign_up without another checkout.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '../../../..');
const app = path.join(root, 'tutor-system');
const ts = require(path.join(app, 'node_modules/typescript'));
const git = (...args) => execFileSync('rtk', ['proxy', 'git', ...args], { cwd: root, encoding: 'utf8' });
const base = git('rev-parse', 'origin/no_sign_up').trim();
const config = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(app, 'tsconfig.json'), ts.sys.readFile).config, ts.sys, app, { noEmit: true });
const changed = [...new Set([
  ...git('diff', '--name-only', base, '--', 'tutor-system/src').trim().split('\n'),
  ...git('ls-files', '--others', '--exclude-standard', '--', 'tutor-system/src').trim().split('\n')
])].filter(f => /\.tsx?$/.test(f));
const baseFiles = new Set(git('ls-tree', '-r', '--name-only', base, '--', 'tutor-system/src').trim().split('\n'));
const oldSources = new Map(changed.map(f => [path.join(root, f), baseFiles.has(f) ? git('show', base + ':' + f) : undefined]));
function diagnostics(baseline) {
  const host = ts.createCompilerHost(config.options);
  const originalRead = host.readFile;
  const originalExists = host.fileExists;
  if (baseline) {
    host.readFile = file => oldSources.has(file) ? oldSources.get(file) : originalRead(file);
    host.fileExists = file => oldSources.has(file) ? oldSources.get(file) !== undefined : originalExists(file);
  }
  const files = baseline ? config.fileNames.filter(f => !oldSources.has(f) || oldSources.get(f) !== undefined) : config.fileNames;
  return ts.getPreEmitDiagnostics(ts.createProgram(files, config.options, host)).map(d => ({
    file: d.file ? path.relative(app, d.file.fileName) : null, code: d.code,
    message: ts.flattenDiagnosticMessageText(d.messageText, '\n')
  }));
}
const started_at = new Date().toISOString();
const cli = spawnSync('rtk', ['proxy', 'npx', 'tsc', '--noEmit', '-p', '.'], { cwd: app, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
const current = diagnostics(false).map(JSON.stringify).sort();
const baseline = diagnostics(true).map(JSON.stringify).sort();
function difference(left, right) {
  const remaining = [...right];
  return left.filter(item => { const index = remaining.indexOf(item); if (index < 0) return true; remaining.splice(index, 1); return false; });
}
const result = { started_at, ended_at: new Date().toISOString(), base, command: 'npx tsc --noEmit -p .',
  exit_status: cli.status, current: current.length, baseline: baseline.length,
  new_diagnostics: difference(current, baseline), removed_diagnostics: difference(baseline, current), overlay_files: changed };
fs.mkdirSync(path.join(__dirname, 'raw'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'raw/typescript.json'), JSON.stringify({ ...result, stdout: cli.stdout, stderr: cli.stderr, current_diagnostics: current, baseline_diagnostics: baseline }, null, 2) + '\n');
fs.writeFileSync(path.join(__dirname, 'typescript-summary.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
process.exitCode = cli.error || result.new_diagnostics.length ? 1 : 0;
