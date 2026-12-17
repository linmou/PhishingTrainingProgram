#!/usr/bin/env node
// Purpose: freeze each voice iteration and verify reuse of every c2 baseline draft, call and score.
'use strict';
const assert = require('node:assert/strict');
const { fs, path, DIR, ROOT, sha, read, save, JUDGE } = require('./common.cjs');
const p = require('./production.cjs');
const calibrationPath = path.join(__dirname, '../peer-authenticity-calibration-result.json');
assert.ok(fs.existsSync(calibrationPath), 'needs_input: peer authenticity calibration result missing');
const calibration = read(calibrationPath);
assert.equal(calibration.summary.errors, 0, 'Peer authenticity calibration contains execution errors');
const OLD = path.join(__dirname, '../2026-12-14-voice-stage-eval-c2');
const inventory = read(path.join(OLD, 'raw/inventory-final.json'));
const hashes = new Map(inventory.files.map(f => [f.path, f.sha256]));
const verified = [];
function verify(file) {
  const bytes = fs.readFileSync(path.join(OLD, file));
  assert.equal(sha(bytes), hashes.get(file), 'C2 artifact mismatch: ' + file);
  verified.push({ file, sha256: sha(bytes), size_bytes: bytes.length });
  return JSON.parse(bytes);
}
function link(file) {
  verify(file);
  const dest = path.join(DIR, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.symlinkSync(path.join(OLD, file), dest);
}
const cases = ['raw/cases-development-ecological.json', 'raw/cases-holdout.json'].flatMap(verify);
assert.equal(cases.length, 120);
save(path.join(DIR, 'raw/cases-development-ecological.json'), cases);
let count = 0;
for (const c of cases) for (const role of ['peer', 'adult']) for (const rep of [1, 2, 3]) {
  const id = `${c.partition}--${c.id}--${role}--r${rep}`;
  const file = `raw/outputs/${id}-baseline.json`;
  const baseline = verify(file);
  assert.equal(baseline.status, 'ok');
  link(file);
  link(`raw/scores/${id}-baseline.json`);
  for (const call of baseline.calls) link(call);
  count++;
}
for (const c of cases) for (const rep of [1, 2, 3]) link(`raw/pairs/${c.partition}--${c.id}--r${rep}-baseline.json`);
const prompts = Object.fromEntries(['peer', 'adult', 'guard'].map(voice => {
  const text = p.voice.buildTutorVoiceMessages({ draft: 'Test.', guardMode: voice === 'guard', instruction: null, voice: voice === 'guard' ? 'peer' : voice, recentTutorReplies: [] })[0].content;
  const words = text.trim().split(/\s+/).length;
  assert.ok(words <= 400, `${voice}: ${words} words exceeds budget`);
  return [voice, { words, text }];
}));
const dependencies = ['tutor-system/src/services/prompts/tutorVoicePrompt.ts', 'tutor-system/src/services/aiService.ts', 'tutor-system/src/services/systemPrompts.ts', 'tutor-system/src/services/ecologicalTutorCall.ts', 'tutor-system/src/services/prompts/activeTutorAgentPrompt.ts', 'evals/promptfoo/voice-stage/rubrics.v2.json', 'evals/promptfoo/voice-stage/rubrics.json', 'evals/promptfoo/v1/evaluator.js', 'evals/promptfoo/v1/runner.js', 'evals/promptfoo/rubrics/v0/response-length-rubric.js', ...['common.cjs', 'production.cjs', 'run.cjs'].map(f => path.relative(ROOT, path.join(__dirname, f)))];
const rubric = read(path.join(__dirname, '../rubrics.v2.json')).rubrics;
dependencies.push(...['manifest.json', 'guard_tone_safety.md', 'disruption_correction.md', 'learner_dignity.md'].map(f => 'evals/promptfoo/rubrics/v1/' + f));
dependencies.push(...['prepare.cjs', 'summarize.cjs', 'harness.test.cjs'].map(f => path.relative(ROOT, path.join(__dirname, f))));
dependencies.push('evals/promptfoo/voice-stage/rubrics.peer-authenticity.json', 'evals/promptfoo/voice-stage/peer-authenticity-calibration-result.json');
dependencies.push(...['constitution.md', 'tutor-behavior-specification.md', 'tutor-response-contract.md'].map(f => 'tutor-system/docs/ai-behaviors/' + f));
dependencies.push(...['restructured.py', 'test_restructured.py'].map(f => path.relative(ROOT, path.join(__dirname, f))));
dependencies.push(path.relative(ROOT, path.join(__dirname, 'runner-repair.test.cjs')));
assert.deepEqual(rubric.voice_pair_discrimination, read(path.join(__dirname, '../rubrics.json')).rubrics.voice_pair_discrimination);
const sourceCommit = require('node:child_process').execFileSync('rtk', ['proxy', 'git', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
const supplementPath = path.join(__dirname, '../2026-12-14-voice-iterations/raw/baseline-guard-supplement.json');
dependencies.push(path.relative(ROOT, supplementPath));
for (const metrics of Object.values(read(supplementPath))) for (const metric of metrics) {
  dependencies.push(path.relative(ROOT, path.join(__dirname, '../2026-12-14-voice-iterations', metric.evidence)));
}
const freeze = { iteration: process.env.VOICE_ITERATION, timestamp: new Date().toISOString(), source_commit: sourceCommit, baseline_source: path.relative(ROOT, OLD), baseline_count: count, baseline_inventory_sha256: sha(fs.readFileSync(path.join(OLD, 'raw/inventory-final.json'))), baseline_supplement_sha256: sha(fs.readFileSync(supplementPath)), peer_calibration_summary: calibration.summary, verified, service_extraction_sha256: p.extraction_sha256, target: p.TARGET, voice_settings: p.VOICE_SETTINGS, judge: JUDGE, prompts, hashes: dependencies.map(file => ({ file, sha256: sha(fs.readFileSync(path.join(ROOT, file))) })), cases: cases.map(c => ({ id: c.id, partition: c.partition, case_sha256: sha(c) })) };
save(path.join(DIR, 'freeze.json'), freeze);
console.log(JSON.stringify({ baseline_count: count, verified_files: verified.length, prompt_words: Object.fromEntries(Object.entries(prompts).map(([k,v]) => [k,v.words])), voice_settings: p.VOICE_SETTINGS }));
