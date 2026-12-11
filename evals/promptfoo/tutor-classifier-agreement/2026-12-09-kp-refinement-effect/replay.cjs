#!/usr/bin/env node
// Purpose: isolate original versus refined KPs on the complete existing production-derived diagnostic set.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const model = require('../2026-12-07-progress-alignment-repair/model-replay.cjs');
const broad = require('../2026-12-07-progress-alignment-repair/broader-replay.cjs');
const replay = require('../2026-12-07-progress-alignment-repair/replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname, ROOT = path.resolve(EXP, '../../../..');
const ARMS = ['original', 'refined'], CAP = 252;
const PROMPT = '2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976';
const { sha } = legacy;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function hash(value) { const copy = { ...value }; delete copy.fingerprint; return sha(copy); }
function save(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); }
function rawPath(file) { const p = path.resolve(file); if (!p.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Evidence must stay in experiment raw/'); return p; }
function comparableInput(c) { const { kps, expected, source, ...fixed } = c; return fixed; }
function validatePairs(cases) {
  for (const arm of ARMS) {
    replay.validateCases(cases[arm]);
    if (cases[arm].length !== 21 || cases[arm].reduce((n, c) => n + c.expected.length, 0) !== 98) throw new Error('Requires all21 cases and98 judgments per arm');
  }
  for (let i = 0; i < 21; i++) {
    if (sha(comparableInput(cases.original[i])) !== sha(comparableInput(cases.refined[i]))) throw new Error('Non-KP input differs between arms');
    if (cases.original[i].kps.length !== cases.refined[i].kps.length) throw new Error('Point alignment changed');
  }
  if (new Set(cases.original.map(c => c.source.scenario)).size !== 7) throw new Error('Requires seven scenarios');
}
function freeze(options) {
  const sourceFile = path.resolve(options.source), source = read(sourceFile), caseFile = rawPath(options.cases), cases = read(caseFile);
  if (hash(source) !== source.fingerprint || source.runtime !== process.version || sha(source.arms.candidate) !== PROMPT) throw new Error('Source snapshot identity/runtime mismatch');
  validatePairs(cases);
  if (sha(cases.refined) !== sha(source.cases)) {
    for (let i = 0; i < 21; i++) for (const key of ['id', 'room', 'history', 'message', 'kps', 'expected', 'partition', 'role']) {
      if (sha(cases.refined[i][key]) !== sha(source.cases[i][key])) throw new Error('Refined source case drift: ' + key);
    }
  }
  const files = [sourceFile, caseFile, __filename, path.join(EXP, 'replay.test.cjs'), path.join(EXP, 'LABEL-NOTES.md'), path.join(EXP, 'experiment_log.md'), ...['model-replay.cjs', 'broader-replay.cjs'].map(f => path.join(EXP, '../2026-12-07-progress-alignment-repair', f))];
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version, source_fingerprint: source.fingerprint,
    source_commit: source.source_commit, cases, cases_sha256: sha(cases),
    arms: Object.fromEntries(ARMS.map(a => [a, source.arms.candidate])),
    arm_settings: Object.fromEntries(ARMS.map(a => [a, source.arm_settings.candidate])), prompt_bundle_sha256: PROMPT,
    strict_comparable: JSON.parse(fs.readFileSync(path.join(EXP, 'LABEL-NOTES.md'), 'utf8').match(/```json\n([\s\S]*?)\n```/)[1]),
    dependencies: source.dependencies, artifacts: files.filter(f => !f.endsWith('experiment_log.md')).map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })),
    plan_sha256: sha(fs.readFileSync(path.join(EXP, 'experiment_log.md'))), repetitions: 1, provider_call_cap: CAP,
    limitations: ['All21 available curated production-derived turns across seven scenarios; not an exhaustive or prevalence-weighted sample.', 'One repetition per arm with three production votes; final outcomes determine accuracy, individual errors are diagnostics.', 'Version-specific reference labels change with KP requirements; this measures classification alignment, not learning gains.', 'Both arms use candidate08 and qwen3.8-flash, not a comparison against deployed production.', 'Pending initial state for each turn; full histories preserved but no longitudinal state or human learner outcomes measured.'] };
  frozen.fingerprint = hash(frozen); save(rawPath(options.out), frozen);
  validateFrozen(frozen);
  return { fingerprint: frozen.fingerprint, cases_per_arm: 21, judgments_per_arm: 98, initial_provider_calls: 126, cap: CAP };
}
function validateFrozen(frozen) {
  if (hash(frozen) !== frozen.fingerprint || frozen.runtime !== process.version || frozen.provider_call_cap !== CAP || frozen.repetitions !== 1) throw new Error('Frozen identity/runtime mismatch');
  validatePairs(frozen.cases);
  for (const file of frozen.artifacts) if (sha(fs.readFileSync(file.path)) !== file.sha256) throw new Error('Artifact drift: ' + file.path);
  for (const dep of frozen.dependencies) if (sha(fs.readFileSync(path.join(ROOT, dep.path))) !== dep.sha256) throw new Error('Dependency drift: ' + dep.path);
  if (sha(frozen.cases) !== frozen.cases_sha256 || ARMS.some(a => sha(frozen.arms[a]) !== PROMPT) || frozen.prompt_bundle_sha256 !== PROMPT || sha(frozen.arm_settings.original) !== sha(frozen.arm_settings.refined)) throw new Error('Arm factor drift');
}
async function run(options, call = providerCall, log = line => process.stderr.write(line + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && legacy.endpoint() !== frozen.arm_settings.original.endpoint) throw new Error('Provider endpoint drift');
  const workers = Number(options['num-workers']), dir = path.dirname(file), limited = broad.limitCalls(broad.budgetCall(frozen, dir, call), workers);
  const manifest = { fingerprint: frozen.fingerprint, arms: ARMS, repetitions: 1, provider_call_cap: CAP }, manifestFile = path.join(dir, 'run.json');
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume manifest drift'); } else save(manifestFile, manifest);
  broad.budgetUsage(frozen, dir); let count = 0, reused = 0;
  await Promise.all(frozen.cases.original.flatMap((_, i) => ARMS.map(async arm => {
    const c = frozen.cases[arm][i], output = path.join(dir, arm, c.id + '.json');
    if (fs.existsSync(output)) { model.validateReceipt(read(output), frozen, c, arm, 1); reused++; }
    else save(output, await model.execute(frozen, c, arm, 1, limited));
    log(`[${++count}/42] ${arm} ${c.id}`);
  })));
  const result = { jobs: 42, reused, provider_concurrency_limit: workers, peak_provider_concurrency: limited.peak(), ...broad.budgetUsage(frozen, dir) };
  log(JSON.stringify(result)); return result;
}
function summarize(frozen, receipts) {
  const rows = [], missing = [], memberRows = { original: [], refined: [] };
  for (const arm of ARMS) for (const c of frozen.cases[arm]) {
    const receipt = receipts.get(`${arm}/${c.id}`);
    if (receipt) model.validateReceipt(receipt, frozen, c, arm, 1); else missing.push(`${arm}/${c.id}`);
    for (const e of c.expected) {
      rows.push({ arm, case_id: c.id, scenario: c.source.scenario, point_index: e.point_index, expected: e.event, actual: receipt?.events[e.point_index] || 'error' });
      for (let v = 0; v < 3; v++) memberRows[arm].push({ expected: e.event, actual: receipt?.members?.[v]?.[e.point_index] || 'error' });
    }
  }
  const sameLabels = [], changedLabels = [], identicalKPs = [];
  for (let i = 0; i < 21; i++) for (const e of frozen.cases.original[i].expected) {
    const original = rows.find(r => r.arm === 'original' && r.case_id === frozen.cases.original[i].id && r.point_index === e.point_index);
    const refined = rows.find(r => r.arm === 'refined' && r.case_id === original.case_id && r.point_index === e.point_index);
    const pair = { case_id: original.case_id, scenario: original.scenario, point_index: e.point_index, original_expected: original.expected, refined_expected: refined.expected, original: original.actual, refined: refined.actual };
    (original.expected === refined.expected ? sameLabels : changedLabels).push(pair);
    if (frozen.cases.original[i].kps[e.point_index] === frozen.cases.refined[i].kps[e.point_index] && original.expected === refined.expected) identicalKPs.push(pair);
  }
  const pairMetrics = pairs => Object.fromEntries(ARMS.map(a => [a, replay.metrics(pairs.map(p => ({ expected: p[a + '_expected'], actual: p[a] })))]));
  const scores = Object.fromEntries(ARMS.map(a => [a, replay.metrics(rows.filter(r => r.arm === a))]));
  return { scores, delta: Object.fromEntries(['accuracy', 'macro_f1', 'false_covered', 'missed_covered', 'errors'].map(k => [k, scores.refined[k] - scores.original[k]])),
    per_scenario: Object.fromEntries([...new Set(rows.map(r => r.scenario))].map(s => [s, Object.fromEntries(ARMS.map(a => [a, replay.metrics(rows.filter(r => r.arm === a && r.scenario === s))]))])),
    unchanged_reference_subset: { count: sameLabels.length, scores: pairMetrics(sameLabels) },
    identical_kp_text_subset: { count: identicalKPs.length, scores: pairMetrics(identicalKPs) },
    unchanged_requirements_subset: { count: frozen.strict_comparable.length, scores: pairMetrics(sameLabels.filter(p => frozen.strict_comparable.some(s => s.id === p.case_id && s.point_index === p.point_index))) },
    exclude_ambiguous_cyber_point: pairMetrics([...sameLabels, ...changedLabels].filter(p => !(p.case_id === 'cyber-report-and-support' && p.point_index === 4))),
    changed_references: changedLabels, paired_changes: [...sameLabels, ...changedLabels].filter(p => p.original !== p.refined || p.original_expected !== p.refined_expected),
    member_diagnostics: Object.fromEntries(ARMS.map(a => [a, replay.metrics(memberRows[a])])), rows, missing, formal_acceptance: false };
}
function report(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const dir = path.dirname(file), receipts = new Map();
  for (const arm of ARMS) for (const c of frozen.cases[arm]) { const p = path.join(dir, arm, c.id + '.json'); if (fs.existsSync(p)) receipts.set(`${arm}/${c.id}`, read(p)); }
  const result = { fingerprint: frozen.fingerprint, generated_at: new Date().toISOString(), ...summarize(frozen, receipts), ...broad.budgetUsage(frozen, dir), limitations: frozen.limitations };
  save(rawPath(options.out), result); return result;
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) { if (!args[i].startsWith('--')) throw new Error('Expected --name value pairs'); options[args[i].slice(2)] = args[i + 1]; }
  const actions = { freeze, run, report }, allowed = { freeze: ['source', 'cases', 'out'], run: ['frozen', 'num-workers'], report: ['frozen', 'out'] };
  if (!actions[command] || Object.keys(options).some(k => !allowed[command].includes(k))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { validatePairs, comparableInput, freeze, validateFrozen, run, summarize };
if (require.main === module) main().catch(error => { console.error(error.stack); process.exitCode = 1; });
