#!/usr/bin/env node
// Tests replay.cjs: real handler routing, input isolation, majority transitions, errors and scorer arithmetic; no semantic model assertions.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
function fixture() {
  const message = { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', user_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', user_role: 'student', content: 'My answer.' };
  return { id: 'fixture', partition: 'regression', source: { test: true }, room: { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', practice_type: 'phishing', scenario_config: {} }, history: [message], message, kps: ['First target.', 'Second target.'], expected: [{ point_index: 0, event: 'demonstrated_understanding', reason: 'GOLD_SENTINEL' }, { point_index: 1, event: 'no_event', reason: 'GOLD_SENTINEL' }] };
}
function frozen() {
  return { fingerprint: 'test', arms: { candidate: legacy.edgeSnapshot() }, settings: legacy.mirroredSettings({ classifier_model: 'qwen3.5-flash', tutor_model: 'qwen3.8-flash' }) };
}
function response(text) {
  return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } };
}
test('case validator rejects incomplete labels, future history and unidentified learner turns', () => {
  assert.equal(harness.validateCases([fixture()]).length, 1);
  const duplicate = fixture(); duplicate.expected[1].point_index = 0;
  assert.throws(() => harness.validateCases([duplicate]), /inventory exactly/);
  const future = fixture(); future.history.push({ ...future.message, id: 'future' });
  assert.throws(() => harness.validateCases([future]), /History must end/);
  const unknown = fixture(); unknown.history.unshift({ id: 'prior', user_role: 'student', content: 'Earlier.' });
  assert.throws(() => harness.validateCases([unknown]), /history identity/);
});
test('scope allowlist excludes gold while retaining full inventory and learner ownership', () => {
  const c = fixture(); c.notes = 'GOLD_SENTINEL';
  const scope = harness.scopeFor(c);
  assert.equal(scope.items.length, 2);
  assert.equal(scope.dialogue_history[0].user_id, c.message.user_id);
  assert.equal(JSON.stringify(scope).includes('GOLD_SENTINEL'), false);
});
test('baseline swap changes only prompt literal, keeping production code identical', () => {
  const source = 'prefix\nexport const TRANSFER_ANALYSIS_SYSTEM_PROMPT = `candidate`;\nsuffix';
  const snapshot = { files: [{ name: 'src/services/learningAnalysisPrompt.ts', content: source }, { name: 'other', content: 'untouched' }] };
  const result = harness.promptSnapshot(snapshot, 'export const TRANSFER_ANALYSIS_SYSTEM_PROMPT = `baseline`;');
  assert.equal(result.files[0].content, 'prefix\nexport const TRANSFER_ANALYSIS_SYSTEM_PROMPT = `baseline`;\nsuffix');
  assert.equal(result.files[1].content, 'untouched');
  assert.equal(snapshot.files[0].content, source);
});
test('actual handler makes three votes, applies majority with actual transition reducer and leaves other KP pending', async () => {
  let calls = 0;
  const result = await harness.executeCase(frozen(), fixture(), 'candidate', 1, async (messages, kind, settings) => {
    const input = JSON.parse(messages[1].content);
    assert.equal(kind, 'target'); assert.equal(settings.model, 'qwen3.5-flash');
    assert.equal(settings.target_temperature, 0); assert.equal(settings.target_max_tokens, 2400);
    assert.equal(settings.target_enable_thinking, false);
    assert.equal(input.items.length, 2); assert.equal(JSON.stringify(messages).includes('GOLD_SENTINEL'), false);
    const event = { item_id: input.items[0].id, kind: ++calls <= 2 ? 'demonstrated_understanding' : 'initial_signal', evidence_type: 'explanation', evidence_message_id: input.evidence_message_id, evidence_quote: input.message.content, explanation: 'Fixture event.' };
    return response(JSON.stringify({ explanation: 'Fixture.', events: [event] }));
  });
  assert.equal(calls, 3);
  assert.equal(result.classification.error, null);
  assert.deepEqual(result.events, ['demonstrated_understanding', 'no_event']);
  assert.deepEqual(result.after.map(i => i.status), ['covered', 'pending']);
  assert.equal(result.members.length, 3);
});
test('invalid outputs use actual two-attempt format repair and remain errors, not no-event successes', async () => {
  let calls = 0;
  const result = await harness.executeCase(frozen(), fixture(), 'candidate', 1, async () => { calls++; return response('invalid'); });
  assert.equal(calls, 6);
  assert.equal(result.classification.error, 'AI_OUTPUT_INVALID');
  assert.deepEqual(result.events, ['error', 'error']);
  assert.deepEqual(result.after.map(i => i.status), ['pending', 'pending']);
});
test('scoring counts failed expected negatives as errors and false versus missed coverage separately', () => {
  const rows = [
    { expected: 'no_event', actual: 'error' },
    { expected: 'initial_signal', actual: 'demonstrated_understanding' },
    { expected: 'demonstrated_understanding', actual: 'no_event' },
    { expected: 'no_event', actual: 'no_event' },
  ];
  const score = harness.metrics(rows);
  assert.equal(score.total, 4); assert.equal(score.correct, 1); assert.equal(score.accuracy, 0.25);
  assert.equal(score.errors, 1); assert.equal(score.false_covered, 1); assert.equal(score.missed_covered, 1);
});
test('fixed ensemble ties abstain and missing members fail even when the remaining two agree', () => {
  assert.equal(harness.ensemble(['no_event', 'initial_signal']), 'abstain');
  assert.equal(harness.ensemble(['no_event', 'initial_signal', 'no_event']), 'no_event');
  assert.equal(harness.ensemble(['no_event', 'no_event', 'error']), 'error');
  const score = harness.metrics([{ expected: 'no_event', actual: 'abstain' }]);
  assert.equal(score.correct, 0); assert.equal(score.abstentions, 1);
});
test('report keeps missing receipts in all denominators and checks manifest and receipt identity', () => {
  const c = fixture(), frozen = { fingerprint: 'frozen', cases: [c] };
  const manifest = { fingerprint: 'frozen', repetitions: 3, arms: ['baseline', 'candidate'] };
  const report = harness.summarizeReceipts(frozen, manifest, new Map());
  assert.equal(report.missing.length, 6);
  const pooled = report.summaries['candidate/production_majority/all/pooled'];
  assert.equal(pooled.total, 6); assert.equal(pooled.errors, 6); assert.equal(pooled.status.total, 6);
  assert.equal(report.summaries['candidate/two_repetition_ensemble/all/ensemble'].total, 2);
  assert.equal(report.gates.complete_valid, false); assert.equal(report.diagnostic_gate_passed, false);
  assert.throws(() => harness.summarizeReceipts(frozen, { ...manifest, fingerprint: 'wrong' }, new Map()), /manifest identity/);
  assert.throws(() => harness.summarizeReceipts(frozen, manifest, new Map([['baseline/1/fixture', { fingerprint: 'frozen', complete: true, case_id: 'other', arm: 'baseline', repetition: 1 }]])), /Receipt identity/);
});
test('macro classes retain unsupported declared classes and predicted-only classes with confusion counts', () => {
  const score = harness.metrics([{ expected: 'no_event', actual: 'contradiction' }]);
  assert.equal(score.per_class.length, 4);
  assert.equal(score.per_class.find(c => c.label === 'contradiction').fp, 1);
  assert.deepEqual(score.unsupported_classes, ['initial_signal', 'demonstrated_understanding', 'contradiction']);
  assert.equal(score.confusion_matrix.no_event.contradiction, 1);
});
