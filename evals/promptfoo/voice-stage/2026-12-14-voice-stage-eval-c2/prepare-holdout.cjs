#!/usr/bin/env node
// Purpose: unseal and package v2 holdouts only after scored development, ecological and regression partitions.
'use strict';
const assert = require('node:assert/strict');
const { fs, path, DIR, ROOT, sha, read, save } = require('./common.cjs');
const p = require('./production.cjs');
const { annotate } = require('./prepare.cjs');
const summaryFile = path.join(DIR, 'summary-development-ecological.json');
const summary = read(summaryFile);
assert.equal(summary.unresolved_errors.length, 0);
assert.equal(summary.observed_outputs, 1152);
assert.deepEqual(summary.cases_by_partition, { development: 61, ecological: 11, regression: 24 });
const freeze = read(path.join(DIR, 'freeze.json'));
assert.equal(sha(fs.readFileSync(path.join(ROOT, 'tutor-system/src/services/prompts/tutorVoicePrompt.ts'))), freeze.candidate_sha256);
assert.equal(read(path.join(DIR, 'integrity-audit.json')).verdict, 'clear');
save(path.join(DIR, 'holdout-unseal.json'), {
  timestamp: new Date().toISOString(), candidate_sha256: freeze.candidate_sha256,
  development_ecological_regression_results: sha(fs.readFileSync(summaryFile)),
  gate_failures_before_unseal: summary.gate_failures.length,
  reason: 'All first-phase results scored; fixed candidate frozen. Behavioral failure does not prevent the requested independent validation.',
  eligibility: 'tutor-v2-voice-sealed only; tutor-v1-sealed is exposed regression.'
});
const base = 'evals/promptfoo/holdouts/tutor-v2-voice-sealed/';
const source = read(path.join(ROOT, base + 'cases.json'));
assert.equal(source.length, 24);
const cases = source.map(c => {
  const config = p.configFor(c, c.role);
  return annotate({ ...c, baseline_system: p.prompts.generateSystemPrompt(config), baseline_messages: p.messagesFor(c, c.role) }, 'holdout');
});
save(path.join(DIR, 'raw/packaged-cases-v2.json'), cases);
save(path.join(DIR, 'raw/cases-holdout.json'), cases);
const hashes = fs.readdirSync(path.join(ROOT, base)).sort().map(name => ({ file: base + name, sha256: sha(fs.readFileSync(path.join(ROOT, base + name))) }));
save(path.join(DIR, 'holdout-freeze.json'), {
  frozen_at: new Date().toISOString(), candidate_sha256: freeze.candidate_sha256,
  cases: cases.map(c => ({ id: c.id, partition: c.partition, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, checks: c.evaluation_checks, case_sha256: sha(c) })),
  hashes, packaged_sha256: sha(fs.readFileSync(path.join(DIR, 'raw/packaged-cases-v2.json'))), expected_generations_per_arm: 144,
  packaging: 'Same source-case plus baseline_system/baseline_messages fields as v1 packaging; regenerated with current production generateSystemPrompt, configFor, buildEcologicalChatCompletionMessages. run.cjs uses production service for both roles, not stale packaged prompts.',
  provenance: read(path.join(ROOT, base + 'provenance.json')),
  recent_replies: cases.map(c => ({ id: c.id, replies: p.recentReplies(c.input.conversation_history) }))
});
console.log(JSON.stringify({ cases: cases.length, generations_per_arm: 144, status: 'unsealed after first-phase scoring and candidate freeze' }));
