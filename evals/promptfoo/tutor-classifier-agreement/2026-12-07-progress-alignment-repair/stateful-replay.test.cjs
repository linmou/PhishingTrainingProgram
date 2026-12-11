#!/usr/bin/env node
// Tests stateful-replay.cjs: real handler/reducer integration, chronological state, input isolation and failure denominators.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const harness = require('./stateful-replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
function fixture() {
  const actors = { student: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', peer: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', tutor: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd' };
  const messages = ['first', 'second', 'third', 'fourth'].map((text, i) => ({ id: `turn-${i + 1}`, actor_id: actors.student, role: 'user', text }));
  return { id: 'fixture', assessed_student_id: actors.student, actors, scenario_name: 'Fixture scenario', scenario_post: 'Visible synthetic scenario.',
    inventory: [{ id: 1, text: 'First target.' }, { id: 2, text: 'Second target.' }],
    initial_progress: [1, 2].map(item_id => ({ item_id, status: 'pending', understanding_level: 'none' })), messages,
    turns: messages.map((m, i) => ({ source_message_id: m.id, visible_message_ids: messages.slice(0, i + 1).map(m => m.id), rationale: 'GOLD_SENTINEL',
      expected_events: [1, 2].map(item_id => ({ item_id, kind: 'no_change', source_evidence_message_ids: [] })),
      expected_progress: [1, 2].map(item_id => ({ item_id, status: 'pending', understanding_level: 'none' })) })) };
}
function frozen(c = fixture()) {
  return { fingerprint: 'fixture', arms: { candidate: legacy.edgeSnapshot() }, failure_policy: 'skip_dependent_after_failed_turn',
    settings: legacy.mirroredSettings({ classifier_model: 'qwen3.5-flash', tutor_model: 'qwen3.8-flash' }),
    cases: [harness.inputCase(c)], gold: [{ id: c.id, turns: c.turns }] };
}
function response(events) { const text = JSON.stringify({ explanation: 'Fixture event.', events }); return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } }; }
function event(input, kind) { return { item_id: input.items[0].id, kind, evidence_type: 'explanation', evidence_message_id: input.evidence_message_id, evidence_quote: input.message.content, explanation: 'Fixture evidence.' }; }
test('structural validation requires complete inventory, chronology, attributed evidence and all learner turns', () => {
  const c = fixture(), revisions = { scenarios: [{ name: c.scenario_name, points: c.inventory.map(i => ({ id: i.id, after: i.text })) }] };
  assert.equal(harness.validateCases({ cases: [c] }, revisions).length, 1);
  const incomplete = structuredClone(c); incomplete.inventory.pop();
  assert.throws(() => harness.validateCases({ cases: [incomplete] }, revisions), /inventory mismatch/);
  const future = structuredClone(c); future.turns[0].visible_message_ids.push('turn-2');
  assert.throws(() => harness.validateCases({ cases: [future] }, revisions), /chronological/);
  const skipped = structuredClone(c); skipped.turns.pop();
  assert.throws(() => harness.validateCases({ cases: [skipped] }, revisions), /Every assessed/);
  const labels = structuredClone(c); labels.turns[0].expected_events[1].item_id = 1;
  assert.throws(() => harness.validateCases({ cases: [labels] }, revisions), /gold labels/);
  const actor = structuredClone(c); actor.messages[0].actor_id = 'unknown';
  assert.throws(() => harness.validateCases({ cases: [actor] }, revisions), /attribution/);
});
test('actual handler runs three votes per turn and propagates contradiction and repair through production reducer', async () => {
  const c = fixture(), f = frozen(c), events = ['demonstrated_understanding', 'contradiction', 'post_repair_signal', 'demonstrated_understanding'];
  const before = ['pending', 'covered', 'needs_review', 'partially_covered'];
  let calls = 0;
  const results = await harness.executeSequence(f, f.cases[0], 'candidate', 1, async (messages, kind, settings) => {
    const input = JSON.parse(messages[1].content), index = c.messages.findIndex(m => m.id === input.evidence_message_id);
    calls++;
    assert.equal(kind, 'target'); assert.equal(settings.model, 'qwen3.5-flash');
    assert.equal(input.items.length, 2); assert.equal(input.items[0].status, before[index]);
    assert.equal(JSON.stringify(messages).includes('GOLD_SENTINEL'), false);
    assert.ok(JSON.stringify(input).includes(c.scenario_post));
    return response([event(input, events[index])]);
  });
  assert.equal(calls, 12);
  assert.deepEqual(results.map(r => r.status), ['ok', 'ok', 'ok', 'ok']);
  assert.deepEqual(results.map(r => r.after[0].status), ['covered', 'needs_review', 'partially_covered', 'covered']);
  assert.ok(results.every(r => r.after[1].status === 'pending' && r.members.length === 3 && r.provider_io.length === 3));
  assert.equal(results[1].before[0].status, 'covered');
  assert.equal(results[1].after[0].understanding_level, 'basic');
  assert.equal(harness.initialItems(c)[0].status, 'pending');
  assert.ok(results.every(r => r.request_fidelity));
  const report = harness.summarizeReceipts(f, harness.manifestFor(f), new Map(results.map(r => [`candidate/1/fixture/${r.source_message_id}`, r])));
  assert.equal(report.rows.find(r => r.arm === 'candidate' && r.repetition === 1 && r.source_message_id === 'turn-2' && r.item_id === 1).prior_state_diverged, true);
});
test('allowlisted inputs preserve peer and tutor identity but exclude gold and evaluator fields', () => {
  const c = fixture(); c.notes = 'GOLD_SENTINEL'; c.inventory[0].gold_reason = 'GOLD_SENTINEL'; c.messages[0].gold = 'GOLD_SENTINEL';
  c.messages.splice(1, 0, { id: 'peer', actor_id: c.actors.peer, role: 'user', text: 'Peer words.' }, { id: 'tutor', actor_id: c.actors.tutor, role: 'assistant', text: 'Tutor words.' });
  const input = harness.inputCase(c), turn = { source_message_id: 'turn-2', visible_message_ids: ['turn-1', 'peer', 'tutor', 'turn-2'] };
  const scope = harness.scopeFor(input, turn, harness.initialItems(input));
  assert.equal(JSON.stringify(input).includes('GOLD_SENTINEL'), false);
  assert.equal(JSON.stringify(scope).includes('GOLD_SENTINEL'), false);
  assert.equal(scope.dialogue_history.find(m => m.id === 'peer').user_id, c.actors.peer);
  assert.equal(scope.dialogue_history.find(m => m.id === 'tutor').user_role, 'ai');
  assert.equal(scope.message.user_id, c.assessed_student_id);
});
test('wrong no-op events stay classification failures even when the actual state remains correct', async () => {
  const c = fixture(); c.initial_progress[0] = { item_id: 1, status: 'covered', understanding_level: 'good' };
  c.turns = c.turns.slice(0, 1); c.messages = c.messages.slice(0, 1);
  c.turns[0].expected_progress[0] = { item_id: 1, status: 'covered', understanding_level: 'good' };
  const f = frozen(c);
  const [receipt] = await harness.executeSequence(f, f.cases[0], 'candidate', 1, async messages => response([event(JSON.parse(messages[1].content), 'initial_signal')]));
  assert.equal(receipt.events[0], 'initial_signal'); assert.equal(receipt.transitions[0].disposition, 'no_change');
  const report = harness.summarizeReceipts(f, harness.manifestFor(f), new Map([['candidate/1/fixture/turn-1', receipt]]));
  const row = report.rows.find(r => r.arm === 'candidate' && r.repetition === 1 && r.item_id === 1);
  assert.equal(row.event_correct, false); assert.equal(row.state_correct, true);
});
test('failed calls preserve raw attempts, skip dependent turns and never substitute gold state', async () => {
  const f = frozen(); let calls = 0;
  const results = await harness.executeSequence(f, f.cases[0], 'candidate', 1, async () => { calls++; throw new Error('Injected transport failure'); });
  assert.ok(calls > 0); assert.equal(results[0].status, 'failed');
  assert.equal(results[0].provider_io.length, calls); assert.equal(results[0].provider_io[0].error, 'Injected transport failure');
  assert.ok(results.slice(1).every(r => r.status === 'skipped_dependency' && r.state_uncertain && r.blocked_by === 'turn-1' && r.provider_io.length === 0));
  assert.ok(results.every(r => r.after[0].status === 'pending'));
});
test('resume continues from preserved actual state and rejects a changed state chain', async () => {
  const f = frozen(); const stored = new Map(); let calls = 0;
  const call = async messages => { calls++; return response([event(JSON.parse(messages[1].content), 'demonstrated_understanding')]); };
  await assert.rejects(harness.executeSequence(f, f.cases[0], 'candidate', 1, call, { save: (t, r) => { stored.set(t.source_message_id, r); if (stored.size === 2) throw new Error('Interrupted'); } }), /Interrupted/);
  assert.equal(calls, 6);
  const resumed = await harness.executeSequence(f, f.cases[0], 'candidate', 1, call, { load: t => stored.get(t.source_message_id) });
  assert.equal(calls, 12); assert.equal(resumed[2].before[0].status, 'covered');
  stored.get('turn-2').before[0].status = 'pending';
  await assert.rejects(harness.executeSequence(f, f.cases[0], 'candidate', 1, call, { load: t => stored.get(t.source_message_id) }), /state chain mismatch/);
});
test('missing receipts and skipped dependencies stay in planned item denominators', () => {
  const f = frozen(); f.gold[0].turns[0].expected_progress[0] = { item_id: 1, status: 'covered', understanding_level: 'good' };
  const report = harness.summarizeReceipts(f, harness.manifestFor(f), new Map());
  assert.equal(report.missing.length, 24);
  assert.equal(report.summaries['candidate/pooled'].planned_items, 24);
  assert.equal(report.summaries['candidate/pooled'].unavailable_items, 24);
  assert.equal(report.summaries['candidate/pooled'].event_accuracy, 0);
  assert.equal(report.summaries['candidate/pooled'].missed_covered, 0);
  assert.equal(report.diagnostic_gate_passed, false); assert.equal(report.production_acceptance, false);
  assert.throws(() => harness.summarizeReceipts(f, { ...harness.manifestFor(f), repetitions: 2 }, new Map()), /manifest identity/);
});
test('actual handler request drift fails the turn and skips future dependencies', async () => {
  const f = frozen(); f.settings.classifier.max_tokens = 777;
  const results = await harness.executeSequence(f, f.cases[0], 'candidate', 1, async () => response([]));
  assert.equal(results[0].request_fidelity, false);
  assert.equal(results[0].error, 'HANDLER_REQUEST_SETTINGS_DRIFT');
  assert.ok(results.slice(1).every(r => r.status === 'skipped_dependency'));
});
