#!/usr/bin/env node
// Purpose: compare unchanged frozen prompts on an independently authored and labeled diagnostic set.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const model = require('./model-replay.cjs');
const screen = require('./screen-replay.cjs');
const broad = require('./broader-replay.cjs');
const replay = require('./replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname, ROOT = path.resolve(EXP, '../../../..'), ARMS = ['baseline', 'candidate'];
const CAP = 72, HASHES = { baseline: '2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976', candidate: '747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6' };
const { sha } = legacy;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function hash(value) { const copy = { ...value }; delete copy.fingerprint; return sha(copy); }
function save(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); }
function rawPath(file) { const p = path.resolve(file); if (!p.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Evidence must stay in experiment raw/'); return p; }
function forArm(frozen, arm) { if (!ARMS.includes(arm)) throw new Error('Unknown arm'); return { ...frozen, prompt_bundle_sha256: frozen.prompt_bundle_sha256[arm] }; }
function validateReceipt(receipt, frozen, c, arm) { model.validateReceipt(receipt, forArm(frozen, arm), c, arm, 1); }
function freeze(options) {
  const sourceFile = rawPath(options.source), source = read(sourceFile); model.validateFrozen(source);
  const caseFile = rawPath(options.cases), cases = replay.validateCases(read(caseFile));
  if (cases.length !== 6 || cases.reduce((n, c) => n + c.expected.length, 0) !== 28) throw new Error('Expected six independent cases and28 judgments');
  const interventionFile = path.join(EXP, 'autoscilab-01/interventions.json'), rules = read(interventionFile);
  const arms = { baseline: source.arms.candidate, candidate: screen.patchSnapshot(source.arms.candidate, { anchor: rules.anchor, insert: rules.attribution }) };
  if (ARMS.some(arm => sha(arms[arm]) !== HASHES[arm])) throw new Error('Unchanged prompt identity mismatch');
  const out = rawPath(options.out);
  if (fs.existsSync(out) || path.dirname(out) === path.dirname(sourceFile)) throw new Error('Requires separate new frozen directory');
  const files = [sourceFile, caseFile, interventionFile, path.resolve(options.plan), path.resolve(options.review), __filename, path.join(EXP, 'holdout-replay.test.cjs'), ...['model-replay.cjs', 'screen-replay.cjs', 'broader-replay.cjs', 'replay.cjs'].map(f => path.join(EXP, f))];
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version, source_fingerprint: source.fingerprint,
    cases, cases_sha256: sha(cases), arms, prompt_bundle_sha256: HASHES,
    arm_settings: Object.fromEntries(ARMS.map(arm => [arm, source.arm_settings.candidate])), dependencies: source.dependencies,
    artifacts: files.map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })), repetitions: 1, provider_call_cap: CAP,
    continuation_rule: 'candidate macro_f1 >0.90; no regression versus concurrent baseline in macro_f1/false_covered/missed_covered; zero candidate errors; no missing receipts',
    limitations: ['One diagnostic repetition on six synthetic scripted independent cases, not formal three-repetition acceptance.', 'Both arms use qwen3.8-flash with identical production three-vote handler and inference settings.', 'No human learner behavior or hosted persistence is measured.', 'Individual member errors are stability diagnostics, not a perfect-member veto.'] };
  frozen.fingerprint = hash(frozen); save(out, frozen);
  return { frozen: out, fingerprint: frozen.fingerprint, cases: 6, judgments_per_arm: 28, initial_provider_requests: 36, provider_call_cap: CAP, prompt_bundle_sha256: HASHES };
}
function validateFrozen(frozen) {
  if (hash(frozen) !== frozen.fingerprint || frozen.runtime !== process.version || frozen.provider_call_cap !== CAP || frozen.repetitions !== 1 || frozen.cases.length !== 6 || frozen.cases.reduce((n, c) => n + c.expected.length, 0) !== 28) throw new Error('Frozen identity/runtime mismatch');
  for (const artifact of frozen.artifacts) if (sha(fs.readFileSync(artifact.path)) !== artifact.sha256) throw new Error('Frozen artifact drift: ' + artifact.path);
  for (const dependency of frozen.dependencies) if (sha(fs.readFileSync(path.join(ROOT, dependency.path))) !== dependency.sha256) throw new Error('Frozen dependency drift: ' + dependency.path);
  if (ARMS.some(arm => sha(frozen.arms[arm]) !== HASHES[arm] || frozen.prompt_bundle_sha256[arm] !== HASHES[arm]) || sha(frozen.cases) !== frozen.cases_sha256 || sha(frozen.arm_settings.baseline) !== sha(frozen.arm_settings.candidate)) throw new Error('Prompt/case/settings drift');
}
async function run(options, call = providerCall, log = line => process.stderr.write(line + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && legacy.endpoint() !== frozen.arm_settings.candidate.endpoint) throw new Error('Provider endpoint drift');
  const workers = Number(options['num-workers']), dir = path.dirname(file), limited = broad.limitCalls(broad.budgetCall(frozen, dir, call), workers);
  const manifest = { fingerprint: frozen.fingerprint, repetitions: 1, arms: ARMS, provider_call_cap: CAP, case_ids: frozen.cases.map(c => c.id) }, manifestFile = path.join(dir, 'run.json');
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume manifest drift'); } else save(manifestFile, manifest);
  broad.budgetUsage(frozen, dir); let count = 0, reused = 0;
  await Promise.all(frozen.cases.flatMap(c => ARMS.map(async arm => {
    const output = path.join(dir, arm, c.id + '.json');
    if (fs.existsSync(output)) { validateReceipt(read(output), frozen, c, arm); reused++; }
    else save(output, await model.execute(forArm(frozen, arm), c, arm, 1, limited));
    log(`[${++count}/12] ${arm} ${c.id}`);
  })));
  return { jobs: 12, reused, provider_concurrency_limit: workers, peak_provider_concurrency: limited.peak(), ...broad.budgetUsage(frozen, dir) };
}
function summarize(frozen, receipts) {
  const rows = [], memberRows = { baseline: [], candidate: [] }, missing = [];
  for (const c of frozen.cases) {
    const arms = {};
    for (const arm of ARMS) {
      const receipt = receipts.get(`${arm}/${c.id}`);
      if (receipt) validateReceipt(receipt, frozen, c, arm); else missing.push(`${arm}/${c.id}`);
      arms[arm] = receipt;
      for (const e of c.expected) for (let vote = 0; vote < 3; vote++) memberRows[arm].push({ expected: e.event, actual: receipt?.members?.[vote]?.[e.point_index] || 'error' });
    }
    for (const e of c.expected) rows.push({ case_id: c.id, point_index: e.point_index, expected: e.event, baseline: arms.baseline?.events[e.point_index] || 'error', candidate: arms.candidate?.events[e.point_index] || 'error' });
  }
  const metrics = arm => replay.metrics(rows.map(r => ({ expected: r.expected, actual: r[arm] })));
  const baseline = metrics('baseline'), candidate = metrics('candidate');
  const continuation_gate = !missing.length && candidate.errors === 0 && candidate.macro_f1 > 0.90 && candidate.macro_f1 >= baseline.macro_f1 && ['false_covered', 'missed_covered'].every(k => candidate[k] <= baseline[k]);
  return { baseline, candidate, member_diagnostics: Object.fromEntries(ARMS.map(arm => [arm, replay.metrics(memberRows[arm])])), rows,
    paired_errors: rows.filter(r => r.baseline !== r.expected || r.candidate !== r.expected).map(r => ({ ...r, change: r.baseline === r.expected ? 'regression' : r.candidate === r.expected ? 'improvement' : 'unresolved' })), missing, continuation_gate, formal_acceptance: false };
}
function report(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const dir = path.dirname(file), receipts = new Map();
  for (const c of frozen.cases) for (const arm of ARMS) { const p = path.join(dir, arm, c.id + '.json'); if (fs.existsSync(p)) receipts.set(`${arm}/${c.id}`, read(p)); }
  const result = { fingerprint: frozen.fingerprint, created_at: new Date().toISOString(), ...summarize(frozen, receipts), ...broad.budgetUsage(frozen, dir), limitations: frozen.limitations };
  save(rawPath(options.out), result); return result;
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) { if (!args[i].startsWith('--') || args[i + 1].startsWith('--')) throw new Error('Expected --name value pairs'); options[args[i].slice(2)] = args[i + 1]; }
  const actions = { freeze, run, report }, allowed = { freeze: ['source', 'cases', 'plan', 'review', 'out'], run: ['frozen', 'num-workers'], report: ['frozen', 'out'] };
  if (!actions[command] || Object.keys(options).some(k => !allowed[command].includes(k))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { forArm, freeze, validateFrozen, validateReceipt, run, summarize, report };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
