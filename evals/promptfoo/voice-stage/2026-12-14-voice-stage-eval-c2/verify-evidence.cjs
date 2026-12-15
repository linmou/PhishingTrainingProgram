#!/usr/bin/env node
// Purpose: validate full experiment coverage, paired replay, request roles, frozen inputs and local raw evidence.
'use strict';
const assert = require('node:assert/strict');
const { fs, path, DIR, ROOT, read, sha, save } = require('./common.cjs');
const p = require('./production.cjs');
function main() {
  const summary = read(path.join(DIR, 'summary-all.json'));
  assert.equal(summary.expected_cases, 120);
  assert.equal(summary.observed_outputs, 1440);
  assert.equal(summary.unresolved_errors.length, 0);
  const sources = read(path.join(DIR, 'freeze.json')).hashes.concat(read(path.join(DIR, 'holdout-freeze.json')).hashes);
  for (const item of sources) assert.equal(sha(fs.readFileSync(path.join(ROOT, item.file))), item.sha256, item.file);
  const cases = [...read(path.join(DIR, 'raw/cases-development-ecological.json')), ...read(path.join(DIR, 'raw/cases-holdout.json'))];
  let pairs = 0;
  for (const c of cases) for (const role of ['peer', 'adult']) for (const rep of [1, 2, 3]) {
    const id = `${c.partition}--${c.id}--${role}--r${rep}`;
    const baseline = read(path.join(DIR, 'raw/outputs', id + '-baseline.json'));
    const candidate = read(path.join(DIR, 'raw/outputs', id + '-candidate.json'));
    assert.equal(candidate.draft, baseline.suggested_response, id);
    assert.deepEqual(candidate.decision, baseline.decision, id);
    assert.equal(candidate.baseline_calls_replayed, baseline.calls.length, id);
    assert.equal(candidate.generation_id, baseline.generation_id);
    assert.equal(candidate.repetition_id, rep);
    assert.equal(baseline.status, 'ok');
    assert.equal(candidate.status, 'ok');
    const original = read(path.join(DIR, baseline.calls[0]));
    assert.equal(sha(original.request.messages), sha(p.messagesFor(c, role)), id);
    const voiced = read(path.join(DIR, candidate.calls[0]));
    const expected = p.voice.buildTutorVoiceMessages({ draft: baseline.suggested_response, guardMode: baseline.decision.guard_mode, instruction: baseline.decision.instruction, voice: role, recentTutorReplies: p.recentReplies(c.input.conversation_history) });
    assert.equal(sha(voiced.request.messages), sha(expected), id);
    assert.equal(voiced.request.temperature, p.VOICE_SETTINGS.temperature);
    assert.equal(voiced.request.max_tokens, p.VOICE_SETTINGS.max_tokens);
    assert.equal(voiced.request.enable_thinking, p.VOICE_SETTINGS.enable_thinking);
    assert.equal(p.voice.parseTutorVoiceResponse(read(path.join(DIR, candidate.calls.at(-1))).text), candidate.suggested_response);
    pairs++;
  }
  const models = {};
  let calls = 0;
  for (const name of fs.readdirSync(path.join(DIR, 'raw/calls'))) {
    const call = read(path.join(DIR, 'raw/calls', name));
    assert.ok(['qwen3.8-flash', 'deepseek-v4.1-flash'].includes(call.request.model));
    assert.equal(call.payload.model, call.request.model);
    assert.ok(call.request.messages.length >= 2);
    assert.equal(call.request.response_format.type, 'json_object');
    assert.equal(call.request.enable_thinking, false);
    assert.equal(call.request.temperature, call.request.model === 'qwen3.8-flash' ? call.stage === 'voice' ? .8 : .3 : 0);
    assert.ok(Number.isFinite(call.latency_ms));
    assert.ok(call.generation_id && call.repetition_id);
    assert.ok(call.attempts.length);
    models[call.request.model] = (models[call.request.model] || 0) + 1;
    calls++;
  }
  const result = { status: 'pass', timestamp: new Date().toISOString(), verified_case_count: cases.length, verified_generation_pairs: pairs, verified_model_calls: calls, model_calls: models, frozen_source_hashes_verified: sources.length, production_request_parity: 'all 720 baseline and candidate initial requests', original_rubric_calibration: read(path.join(DIR, 'calibration-rubrics.v2.json')).passed + '/32', errors: 0, limits: 'Structural evidence verification does not override semantic rubric judgments or establish product deployment.' };
  const firstFreeze = read(path.join(DIR, 'freeze.json'));
  const holdoutFreeze = read(path.join(DIR, 'holdout-freeze.json'));
  const expectedCases = [...firstFreeze.cases, ...holdoutFreeze.cases];
  assert.equal(cases.length, expectedCases.length);
  for (let i = 0; i < cases.length; i++) assert.equal(sha(cases[i]), expectedCases[i].case_sha256);
  const unseal = read(path.join(DIR, 'holdout-unseal.json'));
  assert.equal(unseal.development_ecological_regression_results, sha(fs.readFileSync(path.join(DIR, 'summary-development-ecological.json'))));
  assert.ok(Date.parse(firstFreeze.frozen_at) < Date.parse(unseal.timestamp));
  assert.ok(Date.parse(read(path.join(DIR, 'summary-development-ecological.json')).timestamp) <= Date.parse(unseal.timestamp));
  result.holdout_sequence_verified = true;
  result.baseline_reuse_manifest = 'baseline-reuse.json';
  result.candidate_meaning_rubric = 'meaning_preservation.v2';
  result.input_boundary = 'Exact production builder/settings for requested prefix-free reconstructed reply content; raw product context adapters retain nested speaker labels. See input-boundary.json.';
  save(path.join(DIR, 'evidence-verification.json'), result);
  console.log(JSON.stringify(result));
}
main();
