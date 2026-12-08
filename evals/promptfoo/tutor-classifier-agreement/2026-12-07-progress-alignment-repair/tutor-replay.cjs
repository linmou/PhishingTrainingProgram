#!/usr/bin/env node
// Purpose: replay normal tutor calls with revised KPs and each classifier arm's generated snapshot progress.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname, ROOT = path.resolve(EXP, '../../../..');
const prompts = require(path.join(ROOT, 'tutor-system/src/services/systemPrompts.ts'));
const { sha } = legacy;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function rawPath(file) {
  const resolved = path.resolve(file);
  if (!resolved.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Output must be in this experiment raw/');
  return resolved;
}
function save(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); }
function verifyFingerprint(value) { const copy = { ...value }; delete copy.fingerprint; if (sha(copy) !== value.fingerprint) throw new Error('Frozen fingerprint mismatch'); }
function roomConfiguration(source, kps) {
  const preset = prompts.PRESET_CONFIGS.supportive_adult, config = source.ai_config?.prompt_config;
  if (!config) throw new Error('Missing historical room prompt_config');
  const prompt_config = { ...preset, ...config, role: config.role || preset.role,
    communication_style: { ...preset.communication_style, ...config.communication_style },
    cognitive_parameters: { ...preset.cognitive_parameters, ...config.cognitive_parameters },
    emotional_parameters: { ...preset.emotional_parameters, ...config.emotional_parameters }, detection_areas: structuredClone(kps), verification_steps: [] };
  return { prompt_config, system_prompt: prompts.generateSystemPrompt(prompt_config) };
}
function receiptFor(receipt, classifier, c, arm, repetition) {
  if (receipt.fingerprint !== classifier.fingerprint || receipt.case_id !== c.id || receipt.arm !== arm || receipt.repetition !== repetition || !receipt.complete) throw new Error('Classifier receipt identity mismatch');
  const initial = legacy.canonicalItems(c.room.id, c.message.user_id, c.kps);
  if (!receipt.classification || receipt.classification.error || sha(receipt.before) !== sha(initial) || !Array.isArray(receipt.after) || receipt.after.length !== c.kps.length || receipt.after.some((item, i) =>
    item.id !== initial[i].id || item.area_text !== c.kps[i] || item.item_type !== initial[i].item_type || item.priority !== initial[i].priority ||
    !['pending', 'partially_covered', 'covered', 'needs_review'].includes(item.status) || !['none', 'basic', 'good'].includes(item.understanding_level))) throw new Error('Invalid classifier progress');
  return structuredClone(receipt.after);
}
function sourceHistory(original, c) {
  for (const field of ['id', 'title', 'description', 'practice_type', 'scenario_config', 'pre_populated_dialogue']) {
    if (Object.hasOwn(c.room, field) && sha(original.room[field] ?? null) !== sha(c.room[field] ?? null)) throw new Error('Source room mismatch: ' + field);
  }
  const messages = [...original.messages].sort((a, b) => (a.created_at || '').localeCompare(b.created_at || '') || a.id.localeCompare(b.id));
  const index = messages.findIndex(m => m.id === c.message.id);
  const fields = ['id', 'room_id', 'user_id', 'user_role', 'content', 'created_at', 'parent_message_id', 'persona_name', 'character', 'persona_id'];
  const same = (actual, expected) => actual && fields.every(field => !Object.hasOwn(expected, field) || sha(actual[field] ?? null) === sha(expected[field] ?? null));
  if (index < 0 || !same(messages[index], c.message)) throw new Error('Source learner identity/content mismatch');
  const history = messages.slice(0, index + 1);
  if (history.length !== c.history.length || history.some((message, i) => !same(message, c.history[i]))) throw new Error('Source discussion history mismatch');
  return history;
}
async function freeze(options) {
  const classifierFile = rawPath(options.classifier), out = rawPath(options.out), sourceFile = path.resolve(options.source);
  if (path.dirname(out) === path.dirname(classifierFile)) throw new Error('Tutor output needs a separate directory from classifier receipts');
  if (fs.existsSync(out)) throw new Error('Refusing to overwrite frozen evidence');
  const classifier = read(classifierFile); verifyFingerprint(classifier);
  const source = read(sourceFile), jobs = [], gaps = [], job_gaps = [], classifier_receipts = [];
  const manifestFile = path.join(path.dirname(classifierFile), 'run.json'), runManifest = read(manifestFile);
  if (runManifest.fingerprint !== classifier.fingerprint || runManifest.repetitions !== 3 || sha(runManifest.arms) !== sha(['baseline', 'candidate'])) throw new Error('Classifier manifest mismatch');
  const caseIds = new Set();
  for (const c of classifier.cases) {
    if (!/^[a-zA-Z0-9_-]+$/.test(c.id) || caseIds.has(c.id)) throw new Error('Unsafe or duplicate case ID');
    caseIds.add(c.id);
    const original = source.rooms.find(r => r.room?.id === c.room.id);
    if (!original) { gaps.push({ case_id: c.id, reason: 'Full room configuration absent from supplied source export' }); continue; }
    const history = sourceHistory(original, c);
    if (original.ai_config?.prompt_config?.prompt_comparison) { gaps.push({ case_id: c.id, reason: 'Historical room uses comparison context, outside normal tutor path' }); continue; }
    let input, room;
    try { input = await legacy.tutorInput(original, history, history.at(-1)); room = roomConfiguration(original, c.kps); }
    catch (error) { gaps.push({ case_id: c.id, reason: error.message }); continue; }
    for (const arm of runManifest.arms) for (let rep = 1; rep <= 3; rep++) {
      const receiptFile = path.join(path.dirname(classifierFile), arm, `rep${rep}`, c.id + '.json');
      if (!fs.existsSync(receiptFile)) { job_gaps.push({ case_id: c.id, arm, repetition: rep, reason: 'Missing classifier receipt', path: receiptFile }); continue; }
      const receipt = read(receiptFile), artifact = { path: receiptFile, sha256: sha(fs.readFileSync(receiptFile)) };
      classifier_receipts.push(artifact);
      // Identity drift is corruption. A completed classifier failure is an unevaluable paired job.
      if (receipt.fingerprint !== classifier.fingerprint || receipt.case_id !== c.id || receipt.arm !== arm || receipt.repetition !== rep || !receipt.complete) throw new Error('Classifier receipt identity mismatch');
      if (receipt.classification?.error) { job_gaps.push({ case_id: c.id, arm, repetition: rep, reason: 'Classifier failed: ' + receipt.classification.error, receipt: artifact }); continue; }
      const items = receiptFor(receipt, classifier, c, arm, rep);
      jobs.push({ case_id: c.id, arm, repetition: rep, input, room, items, receipt: artifact,
        evaluator_only: { expected: c.expected, kps: c.kps, history: c.history, message: c.message, role: c.role, partition: c.partition } });
    }
  }
  const dependencies = [...legacy.sourceManifest(legacy.edgeSnapshot()), ...[__filename, path.join(EXP, 'tutor-replay.test.cjs'), path.join(EXP, 'PLAN.md'), path.join(EXP, 'TUTOR-DIAGNOSTIC-PLAN.md'), path.join(EXP, 'TUTOR-DIAGNOSTIC-REVIEW.md'), path.join(ROOT, 'tutor-system/docs/ai-behaviors/tutor-behavior-specification.md'), path.join(ROOT, 'tutor-system/docs/ai-behaviors/constitution.md')].map(file => ({ path: path.relative(ROOT, file), sha256: sha(fs.readFileSync(file)) }))];
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version, classifier: { path: classifierFile, fingerprint: classifier.fingerprint, sha256: sha(fs.readFileSync(classifierFile)) },
    source: { path: sourceFile, sha256: sha(fs.readFileSync(sourceFile)) }, manifest: { path: manifestFile, sha256: sha(fs.readFileSync(manifestFile)) }, settings: classifier.settings, arm: { progress_format: 'production' },
    planned_jobs: classifier.cases.length * 6, jobs, gaps, job_gaps, classifier_receipts, dependencies,
    limitations: ['Normal tutor input with model-generated pending-snapshot progress; not chronological progress replay.', 'Recorded learner histories are fixed; generated tutor messages do not replace historical dialogue.', 'Counterfactual revised curriculum; original room communication settings retained.', 'Gold and arm identities stay outside target inputs. Semantic correctness requires independent blind evaluation.'] };
  frozen.fingerprint = sha(frozen); save(out, frozen);
  return { frozen: out, fingerprint: frozen.fingerprint, planned_jobs: frozen.planned_jobs, jobs: jobs.length, cases: new Set(jobs.map(job => job.case_id)).size, gaps, job_gaps };
}
function validateFrozen(frozen) {
  verifyFingerprint(frozen);
  if (process.version !== frozen.runtime) throw new Error('Runtime drift');
  for (const artifact of [frozen.source, frozen.classifier, frozen.manifest, ...frozen.classifier_receipts]) if (sha(fs.readFileSync(artifact.path)) !== artifact.sha256) throw new Error('Input artifact drift: ' + artifact.path);
  for (const gap of frozen.job_gaps) if (gap.path && fs.existsSync(gap.path)) throw new Error('Previously missing classifier receipt appeared: ' + gap.path);
  for (const dep of frozen.dependencies) if (sha(fs.readFileSync(path.join(ROOT, dep.path))) !== dep.sha256) throw new Error('Source dependency drift: ' + dep.path);
}
async function execute(frozen, job, call) {
  const started_at = new Date().toISOString();
  const generated = await legacy.tutor(job.room, job.input, job.items, frozen, async (messages, kind, settings) => {
    const result = await call(messages, kind, settings);
    if (result.request) {
      const expected = { model: settings.model, messages, temperature: settings.target_temperature, max_tokens: settings.target_max_tokens, enable_thinking: settings.target_enable_thinking, response_format: frozen.settings.tutor.response_format };
      if (sha(result.request) !== sha(expected)) return { ...result, error: 'Provider request differs from frozen production settings' };
    }
    return result;
  });
  return { fingerprint: frozen.fingerprint, case_id: job.case_id, arm: job.arm, repetition: job.repetition, started_at, completed_at: new Date().toISOString(), complete: true, ...generated };
}
async function run(options, call = providerCall, log = message => process.stderr.write(message + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && legacy.endpoint() !== frozen.settings.endpoint) throw new Error('Provider endpoint drift');
  const workers = Number(options['num-workers']);
  if (!Number.isInteger(workers) || workers < 1) throw new Error('Positive num-workers required');
  let cursor = 0, count = 0, reused = 0;
  await Promise.all(Array.from({ length: Math.min(workers, frozen.jobs.length) }, async () => {
    while (cursor < frozen.jobs.length) {
      const job = frozen.jobs[cursor++], output = path.join(path.dirname(file), job.arm, `rep${job.repetition}`, job.case_id + '.json');
      if (fs.existsSync(output)) {
        const old = read(output);
        if (old.fingerprint !== frozen.fingerprint || old.case_id !== job.case_id || old.arm !== job.arm || old.repetition !== job.repetition || !old.complete) throw new Error('Resume receipt mismatch');
        reused++;
      } else save(output, await execute(frozen, job, call));
      log(`[${++count}/${frozen.jobs.length}] ${job.case_id} ${job.arm} rep${job.repetition}`);
    }
  }));
  return { planned_jobs: frozen.planned_jobs, jobs: frozen.jobs.length, reused, unavailable_jobs: frozen.job_gaps.length + frozen.gaps.length * 6 };
}
function blind(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const publicRows = [], key = [], missing = [...frozen.job_gaps];
  const randomJobs = frozen.jobs.map(job => ({ job, shuffle: crypto.randomBytes(16).toString('hex') })).sort((a, b) => a.shuffle.localeCompare(b.shuffle));
  for (const { job } of randomJobs) {
    const receiptPath = path.join(path.dirname(file), job.arm, `rep${job.repetition}`, job.case_id + '.json');
    if (!fs.existsSync(receiptPath)) { missing.push({ case_id: job.case_id, arm: job.arm, repetition: job.repetition }); continue; }
    const receipt = read(receiptPath);
    if (receipt.fingerprint !== frozen.fingerprint || receipt.case_id !== job.case_id || receipt.arm !== job.arm || receipt.repetition !== job.repetition || !receipt.complete) throw new Error('Tutor receipt mismatch');
    const id = crypto.randomUUID();
    publicRows.push({ id, context: job.input, kps: job.evaluator_only.kps, response: receipt.parsed, error: receipt.error, learner_evidence: { history: job.evaluator_only.history, message: job.evaluator_only.message } });
    key.push({ id, case_id: job.case_id, arm: job.arm, repetition: job.repetition, receipt: receiptPath, sha256: sha(fs.readFileSync(receiptPath)) });
  }
  const out = rawPath(options.out), keyFile = rawPath(options.key);
  if (out === keyFile || fs.existsSync(out) || fs.existsSync(keyFile)) throw new Error('Blind outputs must be distinct new files');
  save(out, { fingerprint: frozen.fingerprint, total_jobs: frozen.planned_jobs, reconstructible_jobs: frozen.jobs.length + frozen.job_gaps.length,
    missing_count: missing.length, reconstruction_gap_jobs: frozen.gaps.length * 6, reconstruction_gaps: frozen.gaps, cases: publicRows });
  save(keyFile, { fingerprint: frozen.fingerprint, missing, key });
  return { blind_package: out, rows: publicRows.length, missing: missing.length, key: path.resolve(options.key) };
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) { if (!args[i].startsWith('--') || args[i + 1].startsWith('--')) throw new Error('Expected --name value pairs'); options[args[i].slice(2)] = args[i + 1]; }
  const actions = { freeze, run, blind }, allowed = { freeze: ['classifier', 'source', 'out'], run: ['frozen', 'num-workers'], blind: ['frozen', 'out', 'key'] };
  if (!actions[command] || Object.keys(options).some(key => !allowed[command].includes(key))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { freeze, run, blind, execute, receiptFor, roomConfiguration, sourceHistory, validateFrozen };
if (require.main === module) main().catch(error => { console.error(error.stack); process.exitCode = 1; });
