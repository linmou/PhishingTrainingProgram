#!/usr/bin/env node
// Purpose: compare one frozen tutor-policy paragraph change on identical historical inputs and classifier progress.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const tutor = require('./tutor-replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname, ROOT = path.resolve(EXP, '../../../..');
const { sha } = legacy;
const ARMS = ['baseline', 'candidate'];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const copy = value => structuredClone(value);
function rawPath(file) { const p = path.resolve(file); if (!p.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Evidence must be inside experiment raw/'); return p; }
function save(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); }
function contentHash(value, field) { const c = { ...value }; delete c[field]; return sha(c); }
function checkFingerprint(value) { if (value.fingerprint !== contentHash(value, 'fingerprint')) throw new Error('Frozen fingerprint mismatch'); }
function planReplacement(text) {
  const blocks = [...text.matchAll(/```json\s*\n([\s\S]*?)\n```/g)];
  if (blocks.length !== 1) throw new Error('Plan must contain exactly one JSON replacement block');
  const value = JSON.parse(blocks[0][1]);
  if (Object.keys(value).sort().join(',') !== 'new,old' || typeof value.old !== 'string' || typeof value.new !== 'string' || !value.old.trim() || !value.new.trim() || value.old === value.new) throw new Error('Plan must define distinct nonempty old/new literal strings');
  return value;
}
function replacePolicy(text, replacement) {
  if (text.split(replacement.old).length !== 2) throw new Error('Policy replacement must match exactly once');
  const section = text.indexOf('5. TARGET SELECTION AND CONTINUATION\n'), end = text.indexOf('\n6. EVIDENCE AND COMPLETION', section);
  const start = text.indexOf(replacement.old);
  if (section < 0 || end < section || start < section || start + replacement.old.length > end) throw new Error('Replacement must stay within policy section 5');
  return text.slice(0, start) + replacement.new + text.slice(start + replacement.old.length);
}
function targetJob(source, arm) {
  const input = Object.fromEntries(['scenario_context', 'conversation_history', 'context_messages', 'student_message', 'prior_guard_mode'].map(key => [key, copy(source.input[key])]));
  const items = source.items.map(item => Object.fromEntries(['id', 'area_text', 'item_type', 'priority', 'status', 'understanding_level'].map(key => [key, item[key]])));
  return { case_id: source.case_id, source_arm: 'candidate', arm, repetition: source.repetition, input,
    room: { system_prompt: source.room.system_prompt, prompt_config: copy(source.room.prompt_config) }, items, source_receipt: copy(source.receipt) };
}
function evidenceFor(source) {
  const fields = ['id', 'room_id', 'user_id', 'user_role', 'content', 'created_at', 'parent_message_id', 'persona_name', 'display_name', 'character', 'persona_id'];
  const message = m => Object.fromEntries(fields.filter(k => Object.hasOwn(m, k)).map(k => [k, copy(m[k])]));
  if (!source.evaluator_only?.history || !source.evaluator_only?.message) throw new Error('Missing historical learner evidence');
  return { kps: source.items.map(i => i.area_text), history: source.evaluator_only.history.map(message), message: message(source.evaluator_only.message) };
}
const fixtureResponse = () => {
  const text = JSON.stringify({ reason: 'Offline adapter capture.', decision: { guard_mode: false, instruction: 'scaffolding' }, response: 'Fixture question?' });
  return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } };
};
async function buildComparison(source, replacement, expectedContexts) {
  const repair = legacy.declarations('tutor-system/src/services/aiService.ts', ['TUTOR_DECISION_REPAIR_INSTRUCTION', 'appendTutorDecisionRepairInstruction'], {});
  const selected = source.jobs.filter(j => j.arm === 'candidate'), ids = [...new Set(selected.map(j => j.case_id))];
  if (ids.length !== expectedContexts || selected.length !== expectedContexts * 3 || source.job_gaps.some(g => g.arm === 'candidate')) throw new Error('Incomplete candidate-progress source jobs');
  for (const id of ids) {
    if (!/^[a-zA-Z0-9_-]+$/.test(id) || sha(selected.filter(j => j.case_id === id).map(j => j.repetition).sort()) !== sha([1, 2, 3])) throw new Error('Duplicate or invalid source repetition identity');
  }
  const jobs = [], evaluation_contexts = [];
  for (const original of selected) {
    const baseline = targetJob(original, 'baseline'), candidate = targetJob(original, 'candidate');
    let messages;
    const captured = await tutor.execute({ fingerprint: 'offline-capture', settings: source.settings, arm: { progress_format: 'production' } }, baseline, async observed => { messages = copy(observed); return fixtureResponse(); });
    if (captured.error || captured.calls.length !== 1 || messages?.length !== 2 || messages[0].role !== 'system' || messages[1].role !== 'user') throw new Error('Normal tutor adapter capture failed');
    baseline.expected_messages = messages;
    candidate.expected_messages = [{ ...messages[0], content: replacePolicy(messages[0].content, replacement) }, copy(messages[1])];
    for (const job of [baseline, candidate]) {
      job.expected_repair_messages = copy(repair.appendTutorDecisionRepairInstruction(job.expected_messages));
      job.input_sha256 = sha({ input: job.input, room: job.room, items: job.items });
      job.system_prompt_sha256 = sha(job.expected_messages[0].content);
      jobs.push(job);
    }
    evaluation_contexts.push({ case_id: original.case_id, repetition: original.repetition, ...evidenceFor(original) });
  }
  return { jobs, evaluation_contexts };
}
async function freeze(options) {
  const sourceFile = rawPath(options.source), source = read(sourceFile); checkFingerprint(source);
  if (source.runtime !== process.version) throw new Error('Original tutor snapshot runtime drift');
  const planFile = path.resolve(options.plan), replacement = planReplacement(fs.readFileSync(planFile, 'utf8'));
  const out = rawPath(options.out);
  if (fs.existsSync(out) || path.dirname(out) === path.dirname(sourceFile)) throw new Error('Comparison requires a new separate frozen directory');
  // The original frozen adapter sources establish the baseline; this harness never rewrites them.
  const dependencies = source.dependencies.filter(d => /\.(?:[cm]?js|ts)$/.test(d.path));
  for (const dep of dependencies) if (sha(fs.readFileSync(path.join(ROOT, dep.path))) !== dep.sha256) throw new Error('Original adapter source drift: ' + dep.path);
  const built = await buildComparison(source, replacement, 19);
  const artifacts = [sourceFile, planFile, __filename, path.join(EXP, 'tutor-prompt-replay.test.cjs'), path.join(EXP, 'TUTOR-CANDIDATE-01-REVIEW.md'), path.join(EXP, 'TUTOR-DIAGNOSTIC-PLAN.md')].map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) }));
  const sourceReceipts = [...new Map(built.jobs.map(j => [j.source_receipt.path, j.source_receipt])).values()];
  for (const receipt of sourceReceipts) if (sha(fs.readFileSync(receipt.path)) !== receipt.sha256) throw new Error('Selected classifier receipt drift');
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version, source_fingerprint: source.fingerprint,
    settings: copy(source.settings), replacement, artifacts, dependencies, source_receipts: sourceReceipts, ...built,
    executable_jobs: built.jobs.length, reconstruction_gaps: copy(source.gaps), reconstruction_gap_jobs: source.gaps.length * 6,
    planned_jobs: built.jobs.length + source.gaps.length * 6,
    limitations: ['Exposed counterfactual diagnostic, not pristine holdout or production acceptance.', 'Both prompt arms use identical frozen classifier-candidate progress and historical learner dialogue.', 'The literal edit applies only to section 5 of the final composed system message; room prompt and every other byte stay fixed.', 'Original classifier-baseline failures are outside this paired experiment; original room reconstruction gaps remain explicit.', 'Generated tutor replies do not replace historical dialogue; no classifier or learner interaction is rerun.'] };
  frozen.fingerprint = contentHash(frozen, 'fingerprint'); save(out, frozen);
  return { frozen: out, fingerprint: frozen.fingerprint, executable_jobs: frozen.executable_jobs, reconstruction_gap_jobs: frozen.reconstruction_gap_jobs, planned_jobs: frozen.planned_jobs, settings: frozen.settings };
}
function validateFrozen(frozen) {
  checkFingerprint(frozen);
  if (frozen.runtime !== process.version) throw new Error('Frozen Node runtime drift');
  for (const artifact of [...frozen.artifacts, ...frozen.source_receipts]) if (sha(fs.readFileSync(artifact.path)) !== artifact.sha256) throw new Error('Frozen artifact drift: ' + artifact.path);
  for (const dep of frozen.dependencies) if (sha(fs.readFileSync(path.join(ROOT, dep.path))) !== dep.sha256) throw new Error('Frozen adapter source drift: ' + dep.path);
}
function receiptPath(dir, job) { return path.join(dir, job.arm, `rep${job.repetition}`, job.case_id + '.json'); }
function validateReceipt(receipt, frozen, job) {
  if (receipt.fingerprint !== frozen.fingerprint || receipt.case_id !== job.case_id || receipt.arm !== job.arm || receipt.repetition !== job.repetition || receipt.input_sha256 !== job.input_sha256 || receipt.system_prompt_sha256 !== job.system_prompt_sha256 || !receipt.complete) throw new Error('Receipt identity mismatch');
  if (receipt.receipt_sha256 !== contentHash(receipt, 'receipt_sha256')) throw new Error('Receipt hash mismatch');
}
async function execute(frozen, job, call) {
  const provider_io = [];
  const runtime = { fingerprint: frozen.fingerprint, settings: frozen.settings, arm: { progress_format: 'production', tutor_prompt_edits: job.arm === 'candidate' ? [[frozen.replacement.old, frozen.replacement.new]] : [] } };
  const result = await tutor.execute(runtime, job, async (messages, kind, settings) => {
    const expected = { model: settings.model, messages, temperature: settings.target_temperature, max_tokens: settings.target_max_tokens, enable_thinking: settings.target_enable_thinking, response_format: frozen.settings.tutor.response_format };
    const io = { started_at: new Date().toISOString(), request: expected, settings: copy(settings) }; provider_io.push(io);
    try {
      const expectedMessages = provider_io.length === 1 ? job.expected_messages : job.expected_repair_messages;
      if (sha(messages) !== sha(expectedMessages)) throw new Error('Composed tutor input differs from frozen exact prompt/input');
      const response = await call(messages, kind, settings); io.result = response; return response;
    } catch (error) { io.error = String(error.message || error); return { text: '', payload: null, error: io.error }; }
    finally { io.completed_at = new Date().toISOString(); }
  });
  const request_fidelity = sha(result.calls.map(c => sha(c.request)).sort()) === sha(provider_io.map(io => sha(io.request)).sort());
  const receipt = { ...result, input_sha256: job.input_sha256, system_prompt_sha256: job.system_prompt_sha256, provider_io, request_fidelity,
    error: result.error || (!request_fidelity ? 'TUTOR_REQUEST_SETTINGS_DRIFT' : null) };
  if (receipt.error) receipt.parsed = null;
  receipt.receipt_sha256 = contentHash(receipt, 'receipt_sha256'); return receipt;
}
async function run(options, call = providerCall, log = line => process.stderr.write(line + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && legacy.endpoint() !== frozen.settings.endpoint) throw new Error('Provider endpoint drift');
  const workers = Number(options['num-workers']);
  if (!Number.isInteger(workers) || workers < 1) throw new Error('Positive num-workers required');
  const dir = path.dirname(file), manifest = { fingerprint: frozen.fingerprint, executable_jobs: frozen.executable_jobs, repetitions: 3, arms: ARMS }, manifestFile = path.join(dir, 'run.json');
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume manifest drift'); } else save(manifestFile, manifest);
  let cursor = 0, completed = 0, reused = 0, provider_calls = 0, failed_jobs = 0;
  await Promise.all(Array.from({ length: Math.min(workers, frozen.jobs.length) }, async () => {
    while (cursor < frozen.jobs.length) {
      const job = frozen.jobs[cursor++], output = receiptPath(dir, job);
      let receipt;
      if (fs.existsSync(output)) { receipt = read(output); validateReceipt(receipt, frozen, job); reused++; }
      else { receipt = await execute(frozen, job, call); save(output, receipt); }
      provider_calls += receipt.provider_io.length; failed_jobs += Number(Boolean(receipt.error));
      log(`[${++completed}/${frozen.jobs.length}] ${job.arm} ${job.case_id} repetition=${job.repetition}`);
    }
  }));
  return { directory: dir, jobs: frozen.jobs.length, reused, provider_calls, failed_jobs, reconstruction_gap_jobs: frozen.reconstruction_gap_jobs };
}
function blindRows(frozen, receipts) {
  const rows = [], key = [];
  const jobs = frozen.jobs.map(job => ({ job, sort: crypto.randomBytes(16).toString('hex') })).sort((a, b) => a.sort.localeCompare(b.sort));
  for (const { job } of jobs) {
    const source_id = `${job.arm}/${job.repetition}/${job.case_id}`, receipt = receipts.get(source_id);
    if (receipt) validateReceipt(receipt, frozen, job);
    const context = frozen.evaluation_contexts.find(c => c.case_id === job.case_id && c.repetition === job.repetition), id = crypto.randomUUID();
    rows.push({ id, context: copy(job.input), kps: copy(context.kps), learner_evidence: { history: copy(context.history), message: copy(context.message) },
      response: receipt?.parsed || null, error: receipt ? receipt.error : 'MISSING_RESPONSE', available: Boolean(receipt) });
    key.push({ id, case_id: job.case_id, source_classifier_arm: job.source_arm, arm: job.arm, repetition: job.repetition, receipt_sha256: receipt?.receipt_sha256 || null });
  }
  return { rows, key, missing_count: rows.filter(r => !r.available).length, failed_count: rows.filter(r => r.available && r.error).length };
}
function blind(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const out = rawPath(options.out), keyFile = rawPath(options.key);
  if (out === keyFile || fs.existsSync(out) || fs.existsSync(keyFile)) throw new Error('Blind outputs must be distinct new files');
  const dir = path.dirname(file), receipts = new Map();
  for (const job of frozen.jobs) { const file = receiptPath(dir, job); if (fs.existsSync(file)) receipts.set(`${job.arm}/${job.repetition}/${job.case_id}`, read(file)); }
  const result = blindRows(frozen, receipts);
  save(out, { fingerprint: frozen.fingerprint, planned_jobs: frozen.planned_jobs, executable_jobs: frozen.executable_jobs, reconstruction_gap_jobs: frozen.reconstruction_gap_jobs,
    missing_count: result.missing_count, failed_count: result.failed_count, cases: result.rows });
  save(keyFile, { fingerprint: frozen.fingerprint, reconstruction_gaps: frozen.reconstruction_gaps, key: result.key });
  return { blind_package: out, key: keyFile, rows: result.rows.length, missing: result.missing_count, failed: result.failed_count, reconstruction_gap_jobs: frozen.reconstruction_gap_jobs };
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) { if (!args[i].startsWith('--') || args[i + 1].startsWith('--')) throw new Error('Expected --name value pairs'); options[args[i].slice(2)] = args[i + 1]; }
  const actions = { freeze, run, blind }, allowed = { freeze: ['source', 'plan', 'out'], run: ['frozen', 'num-workers'], blind: ['frozen', 'out', 'key'] };
  if (!actions[command] || Object.keys(options).some(k => !allowed[command].includes(k))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { planReplacement, replacePolicy, targetJob, buildComparison, freeze, validateFrozen, validateReceipt, execute, run, blindRows, blind };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
