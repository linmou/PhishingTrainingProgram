#!/usr/bin/env node
// Tests model-replay.cjs: model-only input parity, real handler vote/repair behavior, request fidelity and complete failure denominators.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const harness = require('./model-replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw/comparison-04/frozen.json'), 'utf8'));
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value)); };
function fixture() {
  const message = { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', user_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', user_role: 'student', content: 'Fixture contribution.' };
  const c = { id: 'fixture', partition: 'positive_control', source: { test: true }, room: { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', practice_type: 'phishing', scenario_config: {} },
    message, history: [message], kps: ['First target.', 'Second target.'], expected: [{ point_index: 0, event: 'no_event', reason: 'GOLD_SENTINEL' }, { point_index: 1, event: 'no_event', reason: 'GOLD_SENTINEL' }] };
  const f = { ...harness.comparisonDefinition(source), runtime: process.version, artifacts: [], dependencies: [], cases: [c], cases_sha256: legacy.sha([c]), planned_jobs: 6, limitations: [] };
  f.fingerprint = legacy.sha(f); return f;
}
function response(text = JSON.stringify({ explanation: 'Fixture response.', events: [] })) { return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } }; }
test('comparison copies corrected21 cases and identical candidate08 bundle while varying only the model', () => {
  const f = harness.comparisonDefinition(source);
  assert.equal(f.cases.length, 21); assert.equal(legacy.sha(f.cases), legacy.sha(source.cases));
  assert.equal(f.source_label_sha256, source.input.sha256);
  assert.equal(legacy.sha(f.arms.baseline), legacy.sha(source.arms.baseline)); assert.deepEqual(f.arms.baseline, f.arms.candidate);
  const candidate = structuredClone(f.arm_settings.candidate); candidate.classifier.model = f.arm_settings.baseline.classifier.model;
  assert.deepEqual(candidate, f.arm_settings.baseline);
  assert.equal(f.arm_settings.candidate.classifier.model, 'qwen3.8-flash'); assert.equal(f.arm_settings.baseline.classifier.model, 'qwen3.5-flash');
  const corrupt = structuredClone(source); corrupt.settings.classifier.temperature = 0.5; delete corrupt.fingerprint; corrupt.fingerprint = legacy.sha(corrupt);
  assert.throws(() => harness.comparisonDefinition(corrupt), /settings changed/);
});
test('actual production handler sends three identical-input votes under each intended model and retains requests', async () => {
  const f = fixture(), observed = {};
  for (const arm of ['baseline', 'candidate']) {
    const receipt = await harness.execute(f, f.cases[0], arm, 1, async (messages, kind, settings) => {
      (observed[arm] ||= []).push(messages);
      assert.equal(kind, 'target'); assert.equal(settings.model, f.arm_settings[arm].classifier.model);
      assert.equal(settings.target_temperature, 0); assert.equal(settings.target_max_tokens, 2400); assert.equal(settings.target_enable_thinking, false);
      assert.equal(JSON.stringify(messages).includes('GOLD_SENTINEL'), false);
      return response();
    });
    assert.equal(receipt.classification.error, null); assert.equal(receipt.request_fidelity, true);
    assert.equal(receipt.classification.calls.length, 3); assert.equal(receipt.provider_io.length, 3); assert.equal(receipt.members.length, 3);
    assert.ok(receipt.classification.calls.every(c => c.request.model === f.arm_settings[arm].classifier.model));
    assert.deepEqual(receipt.events, ['no_event', 'no_event']); assert.ok(receipt.after.every(i => i.status === 'pending'));
    harness.validateReceipt(receipt, f, f.cases[0], arm, 1);
  }
  assert.deepEqual(observed.baseline, observed.candidate);
});
test('two format attempts for each of three votes remain errors and retain all raw invalid outputs', async () => {
  const f = fixture(); let calls = 0;
  const receipt = await harness.execute(f, f.cases[0], 'candidate', 1, async () => { calls++; return response('invalid'); });
  assert.equal(calls, 6); assert.equal(receipt.provider_io.length, 6); assert.equal(receipt.classification.calls.length, 6);
  assert.equal(receipt.classification.error, 'AI_OUTPUT_INVALID'); assert.deepEqual(receipt.events, ['error', 'error']);
  assert.ok(receipt.provider_io.every(io => io.result.text === 'invalid'));
});
test('transport and actual handler-setting drift fail without successful negative labels', async () => {
  const f = fixture();
  const failed = await harness.execute(f, f.cases[0], 'baseline', 1, async () => { throw new Error('Transport fixture'); });
  assert.ok(failed.classification.error); assert.equal(failed.provider_io.length, 3); assert.ok(failed.provider_io.every(io => io.error === 'Transport fixture'));
  assert.deepEqual(failed.events, ['error', 'error']);
  f.arm_settings.candidate.classifier.max_tokens = 777;
  const drift = await harness.execute(f, f.cases[0], 'candidate', 1, async () => response());
  assert.equal(drift.request_fidelity, false); assert.equal(drift.classification.error, 'HANDLER_MODEL_OR_SETTINGS_DRIFT');
  assert.deepEqual(drift.events, ['error', 'error']); assert.deepEqual(drift.handler_events, ['no_event', 'no_event']);
  assert.ok(drift.after.every(item => item.status === 'pending'));
});
test('existing scorer and every gate retain missing/failed items in planned denominators', async () => {
  const f = fixture(), empty = harness.summarize(f, harness.manifestFor(f), new Map());
  assert.equal(empty.missing.length, 6); assert.equal(empty.summaries['candidate/production_majority/all/pooled'].total, 6);
  assert.equal(empty.summaries['candidate/production_majority/all/pooled'].errors, 6); assert.equal(empty.gates.complete_valid, false);
  assert.deepEqual(Object.keys(empty.gates).sort(), ['complete_valid', 'macro_f1', 'no_positive_control_regression', 'positive_controls_labeled', 'zero_false_covered']);
  const failed = await harness.execute(f, f.cases[0], 'candidate', 1, async () => response('invalid'));
  const partial = harness.summarize(f, harness.manifestFor(f), new Map([['candidate/1/fixture', failed]]));
  assert.equal(partial.missing.length, 5); assert.equal(partial.summaries['candidate/production_majority/all/pooled'].total, 6);
  assert.equal(partial.summaries['candidate/production_majority/all/pooled'].errors, 6); assert.equal(partial.diagnostic_gate_passed, false); assert.equal(partial.production_acceptance, false);
});
test('frozen validation rejects source changes, swapped model identity and extra inference factors', () => {
  const f = fixture(); harness.validateFrozen(f);
  const edited = structuredClone(f); edited.arms.candidate.files[0].content += '\n'; delete edited.fingerprint; edited.fingerprint = legacy.sha(edited);
  assert.throws(() => harness.validateFrozen(edited), /prompt or case identity/);
  const model = structuredClone(f); model.arm_settings.candidate.classifier.model = 'other'; delete model.fingerprint; model.fingerprint = legacy.sha(model);
  assert.throws(() => harness.validateFrozen(model), /Model arm identity/);
  const extra = structuredClone(f); extra.arm_settings.candidate.transport.timeout_ms = 1; delete extra.fingerprint; extra.fingerprint = legacy.sha(extra);
  assert.throws(() => harness.validateFrozen(extra), /Non-model/);
});
test('disk run resumes immutable receipts and report validates model identity plus content hashes', async () => {
  const f = fixture(), dir = fs.mkdtempSync(path.join(__dirname, 'raw/test-model-')), frozenFile = path.join(dir, 'frozen.json'); write(frozenFile, f);
  const options = { frozen: frozenFile, reps: '3', 'num-workers': '2' }; let calls = 0;
  const first = await harness.run(options, async () => { calls++; return response(); }, () => {});
  assert.equal(calls, 18); assert.equal(first.jobs, 6); assert.equal(first.provider_calls, 18);
  const resumed = await harness.run(options, async () => { throw new Error('Must not call'); }, () => {}); assert.equal(resumed.reused, 6);
  const report = harness.report({ frozen: frozenFile, out: path.join(dir, 'report.json') }); assert.equal(report.missing, 0); assert.equal(report.gates.complete_valid, true);
  const p = path.join(dir, 'candidate/rep1/fixture.json'), corrupt = read(p); corrupt.model = 'qwen3.5-flash'; write(p, corrupt);
  await assert.rejects(harness.run(options, async () => response(), () => {}), /identity mismatch/);
  assert.throws(() => harness.report({ frozen: frozenFile, out: path.join(dir, 'report2.json') }), /identity mismatch/);
});
