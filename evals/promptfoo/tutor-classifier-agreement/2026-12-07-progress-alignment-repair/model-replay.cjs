#!/usr/bin/env node
// Purpose: isolate classifier model choice while reusing identical frozen prompts, cases, handler and scorer.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const replay = require('./replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname, ROOT = path.resolve(EXP, '../../../..');
const { sha } = legacy;
const ARMS = ['baseline', 'candidate'];
const MODELS = { baseline: 'qwen3.5-flash', candidate: 'qwen3.8-flash' };
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const clone = value => structuredClone(value);
function hashWithout(value, field) { const result = { ...value }; delete result[field]; return sha(result); }
function rawPath(file) { const p = path.resolve(file); if (!p.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Evidence must be inside experiment raw/'); return p; }
function save(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); }
function comparisonDefinition(source) {
  if (source.fingerprint !== hashWithout(source, 'fingerprint')) throw new Error('Source fingerprint mismatch');
  if (source.runtime.node !== process.version) throw new Error('Source Node runtime drift');
  const expected = { model: MODELS.baseline, temperature: 0, max_tokens: 2400, enable_thinking: false, response_format: { type: 'json_object' }, trials: 3, format_attempts: 2 };
  if (sha(source.settings.classifier) !== sha(expected) || sha(source.settings.transport) !== sha({ transport_attempts: 1, timeout_ms: 90000 })) throw new Error('Original production classifier settings changed');
  if (!source.arms.baseline?.files?.length || replay.validateCases(source.cases).length !== 21) throw new Error('Expected baseline prompt bundle and corrected21 cases');
  return { cases: clone(source.cases), arms: { baseline: clone(source.arms.baseline), candidate: clone(source.arms.baseline) },
    arm_settings: Object.fromEntries(ARMS.map(arm => [arm, { ...clone(source.settings), classifier: { ...clone(source.settings.classifier), model: MODELS[arm] } }])),
    prompt_bundle_sha256: sha(source.arms.baseline), cases_sha256: sha(source.cases), source_label_sha256: source.input.sha256 };
}
function freeze(options) {
  const sourceFile = rawPath(options.source), source = read(sourceFile), definition = comparisonDefinition(source);
  const out = rawPath(options.out), plan = path.resolve(options.plan);
  if (fs.existsSync(out) || path.dirname(out) === path.dirname(sourceFile)) throw new Error('Model comparison requires a new separate frozen directory');
  if (sha(fs.readFileSync(source.input.path)) !== source.input.sha256) throw new Error('Original case/label artifact drift');
  const envExample = path.join(ROOT, 'tutor-system/.env.example');
  if (!/^OAI_MODEL=qwen3\.8-flash\s*$/m.test(fs.readFileSync(envExample, 'utf8'))) throw new Error('Candidate model must match documented OAI_MODEL');
  const dependencies = source.sources.filter(dep => dep.path.startsWith('evals/') && /\.(?:[cm]?js|ts)$/.test(dep.path));
  for (const dep of dependencies) if (sha(fs.readFileSync(path.join(ROOT, dep.path))) !== dep.sha256) throw new Error('Original replay dependency drift: ' + dep.path);
  const files = [sourceFile, source.input.path, plan, envExample, __filename, path.join(EXP, 'model-replay.test.cjs'), path.join(EXP, 'MODEL-DIAGNOSTIC-REVIEW.md')];
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version, source_fingerprint: source.fingerprint,
    source_commit: source.source_commit, baseline_prompt_commit: source.baseline_prompt_commit, ...definition, dependencies,
    artifacts: files.map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })), planned_jobs: definition.cases.length * 6,
    limitations: ['One model factor changed on exposed diagnostic cases; no claim that either model is superior in general.', 'Same candidate08 prompt bundle in both arms, with corrected21 cases and pending initial states.', 'Existing production three-vote handler, reducer and replay scorer remain unchanged.', 'Raw requests, format repairs and errors are retained; missing and failed jobs remain in scorer denominators.', 'This experiment is not production acceptance or a pristine holdout.'] };
  frozen.fingerprint = hashWithout(frozen, 'fingerprint'); save(out, frozen);
  return { frozen: out, fingerprint: frozen.fingerprint, planned_jobs: frozen.planned_jobs, prompt_bundle_sha256: frozen.prompt_bundle_sha256, cases_sha256: frozen.cases_sha256, source_label_sha256: frozen.source_label_sha256, arm_settings: frozen.arm_settings };
}
function validateFrozen(frozen) {
  if (frozen.fingerprint !== hashWithout(frozen, 'fingerprint')) throw new Error('Frozen fingerprint mismatch');
  if (frozen.runtime !== process.version) throw new Error('Frozen Node runtime drift');
  for (const file of frozen.artifacts) if (sha(fs.readFileSync(file.path)) !== file.sha256) throw new Error('Frozen artifact drift: ' + file.path);
  for (const dep of frozen.dependencies) if (sha(fs.readFileSync(path.join(ROOT, dep.path))) !== dep.sha256) throw new Error('Frozen dependency drift: ' + dep.path);
  if (sha(frozen.arms.baseline) !== frozen.prompt_bundle_sha256 || sha(frozen.arms.candidate) !== frozen.prompt_bundle_sha256 || sha(frozen.cases) !== frozen.cases_sha256) throw new Error('Shared prompt or case identity mismatch');
  const baseline = clone(frozen.arm_settings.baseline), candidate = clone(frozen.arm_settings.candidate);
  if (baseline.classifier.model !== MODELS.baseline || candidate.classifier.model !== MODELS.candidate) throw new Error('Model arm identity mismatch');
  candidate.classifier.model = baseline.classifier.model;
  if (sha(baseline) !== sha(candidate)) throw new Error('Non-model inference settings differ between arms');
}
async function execute(frozen, c, arm, repetition, call) {
  const settings = frozen.arm_settings[arm], provider_io = [];
  const receipt = await replay.executeCase({ ...frozen, settings }, c, arm, repetition, async (messages, kind, actualSettings) => {
    const request = { model: actualSettings.model, messages, temperature: actualSettings.target_temperature, max_tokens: actualSettings.target_max_tokens,
      enable_thinking: actualSettings.target_enable_thinking, response_format: settings.classifier.response_format };
    const io = { started_at: new Date().toISOString(), request, settings: clone(actualSettings) }; provider_io.push(io);
    try {
      if (kind !== 'target' || sha(actualSettings) !== sha(legacy.runnerSettings(settings.classifier, settings.transport))) throw new Error('Per-arm runner model/settings mismatch');
      const result = await call(messages, kind, actualSettings); io.result = result; return result;
    } catch (error) { io.error = String(error.message || error); return { text: '', payload: null, error: io.error }; }
    finally { io.completed_at = new Date().toISOString(); }
  });
  const request_fidelity = sha(receipt.classification.calls.map(c => sha(c.request)).sort()) === sha(provider_io.map(io => sha(io.request)).sort());
  if (!request_fidelity) {
    receipt.handler_events = receipt.events; receipt.handler_after = receipt.after;
    receipt.classification = { ...receipt.classification, original_error: receipt.classification.error, error: 'HANDLER_MODEL_OR_SETTINGS_DRIFT' };
    receipt.events = receipt.before.map(() => 'error'); receipt.members = [1, 2, 3].map(() => receipt.before.map(() => 'error')); receipt.after = clone(receipt.before);
  }
  Object.assign(receipt, { model: settings.classifier.model, settings_sha256: sha(settings), prompt_bundle_sha256: frozen.prompt_bundle_sha256, request_fidelity, provider_io });
  receipt.receipt_sha256 = hashWithout(receipt, 'receipt_sha256'); return receipt;
}
function validateReceipt(receipt, frozen, c, arm, repetition) {
  if (receipt.fingerprint !== frozen.fingerprint || receipt.case_id !== c.id || receipt.arm !== arm || receipt.repetition !== repetition || !receipt.complete || receipt.model !== frozen.arm_settings[arm].classifier.model || receipt.settings_sha256 !== sha(frozen.arm_settings[arm]) || receipt.prompt_bundle_sha256 !== frozen.prompt_bundle_sha256) throw new Error('Receipt arm/source identity mismatch');
  if (receipt.receipt_sha256 !== hashWithout(receipt, 'receipt_sha256')) throw new Error('Receipt hash mismatch');
}
function manifestFor(frozen) { return { fingerprint: frozen.fingerprint, repetitions: 3, arms: ARMS }; }
function receiptPath(dir, c, arm, rep) { return path.join(dir, arm, `rep${rep}`, c.id + '.json'); }
async function run(options, call = providerCall, log = line => process.stderr.write(line + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && ARMS.some(arm => frozen.arm_settings[arm].endpoint !== legacy.endpoint())) throw new Error('Provider endpoint drift');
  const workers = Number(options['num-workers']);
  if (Number(options.reps) !== 3 || !Number.isInteger(workers) || workers < 1) throw new Error('Exactly three repetitions and positive num-workers required');
  const dir = path.dirname(file), manifest = manifestFor(frozen), manifestFile = path.join(dir, 'run.json');
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume manifest drift'); } else save(manifestFile, manifest);
  const jobs = frozen.cases.flatMap(c => [1, 2, 3].flatMap(rep => ARMS.map(arm => ({ c, rep, arm }))));
  let cursor = 0, completed = 0, reused = 0, provider_calls = 0, failed_jobs = 0;
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    while (cursor < jobs.length) {
      const { c, rep, arm } = jobs[cursor++], output = receiptPath(dir, c, arm, rep); let receipt;
      if (fs.existsSync(output)) { receipt = read(output); validateReceipt(receipt, frozen, c, arm, rep); reused++; }
      else { receipt = await execute(frozen, c, arm, rep, call); save(output, receipt); }
      provider_calls += receipt.provider_io.length; failed_jobs += Number(Boolean(receipt.classification.error));
      log(`[${++completed}/${jobs.length}] ${arm} ${c.id} repetition=${rep} model=${receipt.model} error=${receipt.classification.error || 'none'}`);
    }
  }));
  return { directory: dir, jobs: jobs.length, reused, provider_calls, failed_jobs };
}
function summarize(frozen, manifest, receipts) {
  for (const c of frozen.cases) for (const arm of ARMS) for (const rep of [1, 2, 3]) {
    const receipt = receipts.get(`${arm}/${rep}/${c.id}`); if (receipt) validateReceipt(receipt, frozen, c, arm, rep);
  }
  return { ...replay.summarizeReceipts(frozen, manifest, receipts), models: MODELS, prompt_bundle_sha256: frozen.prompt_bundle_sha256, cases_sha256: frozen.cases_sha256, production_acceptance: false };
}
function report(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const dir = path.dirname(file), manifest = read(path.join(dir, 'run.json')), receipts = new Map();
  for (const c of frozen.cases) for (const arm of ARMS) for (const rep of [1, 2, 3]) { const p = receiptPath(dir, c, arm, rep); if (fs.existsSync(p)) receipts.set(`${arm}/${rep}/${c.id}`, read(p)); }
  const result = { fingerprint: frozen.fingerprint, generated_at: new Date().toISOString(), ...summarize(frozen, manifest, receipts), limitations: frozen.limitations };
  save(rawPath(options.out), result);
  return { report: path.resolve(options.out), missing: result.missing.length, summaries: result.summaries, gates: result.gates, diagnostic_gate_passed: result.diagnostic_gate_passed, production_acceptance: false };
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) { if (!args[i].startsWith('--') || args[i + 1].startsWith('--')) throw new Error('Expected --name value pairs'); options[args[i].slice(2)] = args[i + 1]; }
  const actions = { freeze, run, report }, allowed = { freeze: ['source', 'plan', 'out'], run: ['frozen', 'reps', 'num-workers'], report: ['frozen', 'out'] };
  if (!actions[command] || Object.keys(options).some(k => !allowed[command].includes(k))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { comparisonDefinition, freeze, validateFrozen, execute, validateReceipt, manifestFor, run, summarize, report };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
