#!/usr/bin/env node
// Purpose: evaluate frozen attribution-only on all production cases with a resumable bounded provider budget.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const model = require('./model-replay.cjs');
const screen = require('./screen-replay.cjs');
const replay = require('./replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname, ROOT = path.resolve(EXP, '../../../..');
const CAP = 126, EXPECTED_PROMPT = '747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6';
const { sha } = legacy;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function hash(value, field = 'fingerprint') { const copy = { ...value }; delete copy[field]; return sha(copy); }
function save(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); }
function rawPath(file) { const p = path.resolve(file); if (!p.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Evidence must stay in experiment raw/'); return p; }
function freeze(options) {
  const sourceFile = rawPath(options.source), source = read(sourceFile); model.validateFrozen(source);
  const interventionFile = path.join(EXP, 'autoscilab-01/interventions.json'), rules = read(interventionFile);
  const candidate = screen.patchSnapshot(source.arms.candidate, { anchor: rules.anchor, insert: rules.attribution });
  if (sha(candidate) !== EXPECTED_PROMPT || source.cases.length !== 21 || source.cases.reduce((n, c) => n + c.expected.length, 0) !== 98) throw new Error('Frozen candidate/panel mismatch');
  const baseline = source.cases.map(c => {
    const file = path.join(path.dirname(sourceFile), 'candidate/rep1', c.id + '.json'), receipt = read(file);
    model.validateReceipt(receipt, source, c, 'candidate', 1);
    return { case_id: c.id, path: file, sha256: sha(fs.readFileSync(file)), receipt };
  });
  const out = rawPath(options.out);
  if (fs.existsSync(out) || path.dirname(out) === path.dirname(sourceFile)) throw new Error('Requires a separate new frozen directory');
  const files = [sourceFile, interventionFile, path.resolve(options.plan), path.resolve(options.review), __filename, path.join(EXP, 'broader-replay.test.cjs'), path.join(EXP, 'model-replay.cjs'), path.join(EXP, 'screen-replay.cjs'), path.join(EXP, 'replay.cjs')];
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version, source_fingerprint: source.fingerprint,
    cases: source.cases, cases_sha256: sha(source.cases), baseline, arms: { candidate }, prompt_bundle_sha256: sha(candidate), baseline_prompt_bundle_sha256: sha(source.arms.candidate),
    arm_settings: { candidate: source.arm_settings.candidate }, dependencies: source.dependencies,
    artifacts: files.map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })), repetitions: 1, provider_call_cap: CAP,
    continuation_rule: 'macro_f1 > 0.90; no regression versus saved baseline in macro_f1, false_covered, missed_covered or errors; all cases present and candidate errors = 0',
    limitations: ['Single diagnostic repetition, not formal acceptance or an unseen holdout.', 'Saved model-01 candidate repetition1 baseline creates a temporal comparison.', 'Revised KP replay is counterfactual, not current live-runtime accuracy.', 'Production uses three votes; no cross-repetition ensemble is applied.', 'Consequential error disposition and formal acceptance remain required before release.'] };
  frozen.fingerprint = hash(frozen); save(out, frozen);
  return { frozen: out, fingerprint: frozen.fingerprint, cases: 21, judgments: 98, initial_provider_requests: 63, provider_call_cap: CAP, baseline_api_calls: 0, prompt_bundle_sha256: frozen.prompt_bundle_sha256 };
}
function validateFrozen(frozen) {
  if (hash(frozen) !== frozen.fingerprint || frozen.runtime !== process.version || frozen.provider_call_cap !== CAP || frozen.repetitions !== 1 || frozen.cases.length !== 21) throw new Error('Frozen identity/runtime mismatch');
  for (const artifact of [...frozen.artifacts, ...frozen.baseline]) if (sha(fs.readFileSync(artifact.path)) !== artifact.sha256) throw new Error('Frozen artifact drift: ' + artifact.path);
  for (const dependency of frozen.dependencies) if (sha(fs.readFileSync(path.join(ROOT, dependency.path))) !== dependency.sha256) throw new Error('Frozen dependency drift: ' + dependency.path);
  if (sha(frozen.arms.candidate) !== EXPECTED_PROMPT || frozen.prompt_bundle_sha256 !== EXPECTED_PROMPT || sha(frozen.cases) !== frozen.cases_sha256) throw new Error('Prompt/case drift');
}
function limitCalls(call, workers) {
  if (!Number.isInteger(workers) || workers < 1 || workers > 100) throw new Error('num-workers must be 1..100 provider calls');
  let active = 0, peak = 0; const queue = [];
  const bounded = async (...args) => {
    if (active >= workers) await new Promise(resolve => queue.push(resolve));
    else active++;
    peak = Math.max(peak, active);
    try { return await call(...args); }
    finally { if (queue.length) queue.shift()(); else active--; }
  };
  bounded.peak = () => peak; return bounded;
}
function budgetCall(frozen, dir, call) {
  return async (messages, kind, settings) => {
    let reservation, slot;
    for (slot = 1; slot <= frozen.provider_call_cap; slot++) {
      reservation = { fingerprint: frozen.fingerprint, slot, reserved_at: new Date().toISOString(), request: { messages, kind, settings } };
      reservation.sha256 = hash(reservation, 'sha256');
      const file = path.join(dir, 'provider-attempts', `${slot}.request.json`);
      try { save(file, reservation); break; }
      catch (error) {
        if (error.code !== 'EEXIST') throw error;
        const old = read(file);
        if (old.fingerprint !== frozen.fingerprint || old.slot !== slot || old.sha256 !== hash(old, 'sha256')) throw new Error('Budget reservation drift');
      }
    }
    if (slot > frozen.provider_call_cap) return { text: '', payload: null, error: 'BROAD_PROVIDER_CALL_CAP_EXHAUSTED' };
    let result;
    try { result = await call(messages, kind, settings); }
    catch (error) { result = { text: '', payload: null, error: String(error.message || error) }; }
    const evidence = { fingerprint: frozen.fingerprint, slot, request_sha256: reservation.sha256, completed_at: new Date().toISOString(), result };
    evidence.sha256 = hash(evidence, 'sha256'); save(path.join(dir, 'provider-attempts', `${slot}.response.json`), evidence);
    return result;
  };
}
function budgetUsage(frozen, dir) {
  let reserved = 0, completed = 0;
  for (let slot = 1; slot <= frozen.provider_call_cap; slot++) {
    const requestFile = path.join(dir, 'provider-attempts', `${slot}.request.json`), responseFile = path.join(dir, 'provider-attempts', `${slot}.response.json`);
    if (!fs.existsSync(requestFile)) { if (fs.existsSync(responseFile)) throw new Error('Orphan budget response'); continue; }
    const request = read(requestFile);
    if (request.fingerprint !== frozen.fingerprint || request.slot !== slot || request.sha256 !== hash(request, 'sha256')) throw new Error('Budget reservation drift');
    reserved++;
    if (fs.existsSync(responseFile)) {
      const response = read(responseFile);
      if (response.fingerprint !== frozen.fingerprint || response.slot !== slot || response.request_sha256 !== request.sha256 || response.sha256 !== hash(response, 'sha256')) throw new Error('Budget response drift');
      completed++;
    }
  }
  return { reserved_provider_calls: reserved, completed_provider_calls: completed, dispatch_uncertain_calls: reserved - completed, remaining_provider_calls: frozen.provider_call_cap - reserved };
}
async function run(options, call = providerCall, log = line => process.stderr.write(line + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && legacy.endpoint() !== frozen.arm_settings.candidate.endpoint) throw new Error('Provider endpoint drift');
  const workers = Number(options['num-workers']), dir = path.dirname(file);
  const limited = limitCalls(budgetCall(frozen, dir, call), workers);
  const manifest = { fingerprint: frozen.fingerprint, repetitions: 1, provider_call_cap: CAP, case_ids: frozen.cases.map(c => c.id) }, manifestFile = path.join(dir, 'run.json');
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume manifest drift'); } else save(manifestFile, manifest);
  budgetUsage(frozen, dir); let count = 0, reused = 0;
  await Promise.all(frozen.cases.map(async c => {
    const output = path.join(dir, 'candidate', c.id + '.json');
    if (fs.existsSync(output)) { model.validateReceipt(read(output), frozen, c, 'candidate', 1); reused++; }
    else save(output, await model.execute(frozen, c, 'candidate', 1, limited));
    log(`[${++count}/${frozen.cases.length}] ${c.id}`);
  }));
  return { jobs: frozen.cases.length, reused, provider_concurrency_limit: workers, peak_provider_concurrency: limited.peak(), ...budgetUsage(frozen, dir) };
}
function summarize(frozen, receipts) {
  const rows = [];
  for (const c of frozen.cases) {
    const baseline = frozen.baseline.find(b => b.case_id === c.id).receipt, candidate = receipts.get(c.id);
    if (candidate) model.validateReceipt(candidate, frozen, c, 'candidate', 1);
    for (const e of c.expected) rows.push({ case_id: c.id, point_index: e.point_index, expected: e.event, baseline: baseline.events[e.point_index] || 'error', candidate: candidate?.events[e.point_index] || 'error' });
  }
  const metrics = arm => replay.metrics(rows.map(r => ({ expected: r.expected, actual: r[arm] })));
  const baseline = metrics('baseline'), candidate = metrics('candidate'), missing_cases = frozen.cases.filter(c => !receipts.has(c.id)).map(c => c.id);
  const continuation_gate = !missing_cases.length && candidate.errors === 0 && candidate.macro_f1 > 0.90 && candidate.macro_f1 >= baseline.macro_f1 && ['false_covered', 'missed_covered', 'errors'].every(k => candidate[k] <= baseline[k]);
  return { baseline, candidate, rows, paired_errors: rows.filter(r => r.baseline !== r.expected || r.candidate !== r.expected).map(r => ({ ...r, change: r.baseline === r.expected ? 'regression' : r.candidate === r.expected ? 'improvement' : 'unresolved' })), missing_cases, continuation_gate, formal_acceptance: false };
}
function report(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const dir = path.dirname(file), receipts = new Map();
  for (const c of frozen.cases) { const p = path.join(dir, 'candidate', c.id + '.json'); if (fs.existsSync(p)) receipts.set(c.id, read(p)); }
  const result = { fingerprint: frozen.fingerprint, created_at: new Date().toISOString(), ...summarize(frozen, receipts), ...budgetUsage(frozen, dir), limitations: frozen.limitations };
  save(rawPath(options.out), result); return result;
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) { if (!args[i].startsWith('--') || args[i + 1].startsWith('--')) throw new Error('Expected --name value pairs'); options[args[i].slice(2)] = args[i + 1]; }
  const actions = { freeze, run, report }, allowed = { freeze: ['source', 'plan', 'review', 'out'], run: ['frozen', 'num-workers'], report: ['frozen', 'out'] };
  if (!actions[command] || Object.keys(options).some(k => !allowed[command].includes(k))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { freeze, validateFrozen, limitCalls, budgetCall, budgetUsage, run, summarize, report };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
