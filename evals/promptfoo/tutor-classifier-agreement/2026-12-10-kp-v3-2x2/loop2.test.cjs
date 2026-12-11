#!/usr/bin/env node
// Tests score.cjs, round2.cjs, jev.cjs, simulate.cjs and calibrate-jev-v32.cjs: v3.2 maps, mocked state/retry/fallback paths, calibration and frozen artifacts.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const score = require('./score.cjs');
const adapter = require('./round2.cjs');
const jev = require('./jev.cjs');
const sim = require('./simulate.cjs');
const calibration = require('./calibrate-jev-v32.cjs');
const labeling = require('./labeling.cjs');
const { save } = require('./transport.cjs');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
global.fetch = async () => { throw new Error('Network disabled in loop-2 tests'); };
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const response = value => { const text = JSON.stringify(value); return { text, payload: { choices: [{ finish_reason: 'stop', message: { content: text } }] }, attempts: [{ status: 200, mocked: true }] }; };
const learner = { id: 'L001', room_id: 'room', user_id: 'learner', user_role: 'student', content: 'My answer.' };
const items = r.canonicalItems('room', 'learner', ['Observation task: Identify a detail.\nBehavior task: Choose an action.', 'Understanding task: Explain a risk.']);
const scope = r.classifierScope({ room: { id: 'room', practice_type: 'phishing', pre_populated_dialogue: [] } }, [learner], learner, items);
const settings = { classifier: { model: 'mock', trials: 3 }, transport: { timeout_ms: 1000 } };
const base = r.edgeSnapshot(), edge = loadProduction(base), retried = loadProduction(adapter.voteRetrySnapshot(base));
const thresholds = { T_cov: .8, T_part: .3, jev_model_version: 'mock', endpoint: 'https://mock.invalid/v1/systemone' };
const context = { scenario: 'Demo', post: 'Post', history: [learner] };
const probabilities = ps => ({ payload: { model: 'mock', answers: Object.fromEntries(ps.map((p, i) => ['kp_' + i, { noul: p }])) }, attempts: [{ status: 200, mocked: true }] });
const valid = { explanation: 'Mock learner evidence.', events: [] }, invalid = { explanation: 'Mock malformed vote.', events: 'invalid' };

test('v3.2 has exactly one group per mapped task for every v2/v3 simulation KP', () => {
  const units = require('./meaning-units-v3.json'), maps = require('./meaning-units-v3.2.json').kp_outcomes_v32;
  for (const [scenario, versions] of Object.entries(units.kp_outcomes)) for (const [version, kps] of Object.entries(versions)) {
    assert.deepEqual(Object.keys(maps[scenario][version]), Object.keys(kps));
    for (const kp of Object.keys(kps)) {
      const groups = maps[scenario][version][kp].all_of;
      const mapped = units.scenarios[scenario].filter(u => u[version + '_kps'].includes(+kp));
      assert.equal(groups.length, new Set(mapped.map(u => u.component)).size);
      for (const group of groups) assert.deepEqual(group.any_of, mapped.filter(u => u.component === group.component).map(u => u.id));
      const onePerTask = groups.map(g => g.any_of[0]);
      assert.equal(score.outcome(maps[scenario][version][kp], new Set(onePerTask)), 'covered');
      if (groups.length > 1) assert.equal(score.outcome(maps[scenario][version][kp], new Set(onePerTask.slice(1))), 'partially_covered');
    }
  }
});

test('standard selection preserves v3.1 and changes within-task completeness only', () => {
  const units = require('./meaning-units-v3.json'), shown = new Set(['L2o2', 'L2u1', 'L2b']);
  assert.equal(score.outcome(score.mappingsFor(units, 'Location Sharing', 'v3-aligned')[2], shown), 'partially_covered');
  assert.equal(score.outcome(score.mappingsFor(units, 'Location Sharing', 'v3-aligned', 'v3.2')[2], shown), 'covered');
  assert.throws(() => score.mappingsFor(units, 'Location Sharing', 'v3-aligned', 'unknown'), /standard/);
  const old = jev.buildRequest({ ...context, message: learner, items }, 'mock');
  const next = jev.buildRequest({ ...context, message: learner, items, jev_rules: 'v3.2' }, 'mock');
  assert.equal(old.questions.kp_0.instructions.statement, jev.RULES);
  assert.equal(next.questions.kp_0.instructions.statement, jev.RULES_V32);
  assert.deepEqual(old.state, next.state);
  assert.throws(() => jev.buildRequest({ ...context, message: learner, items, jev_rules: 'invalid' }, 'mock'), /rules/);
});

test('Jev-only makes one call, records every probability and reduces all upward/downward boundary states', async () => {
  for (const [status, level] of [['pending', 'none'], ['partially_covered', 'basic'], ['covered', 'good'], ['needs_review', 'basic']]) {
    const extended = { ...scope, items: [0, 1, 2, 3].map(i => ({ ...items[0], id: 'item-' + i, status, understanding_level: level })) };
    let calls = 0;
    const result = await adapter.classify(edge, extended, { arm: { classifier_mode: 'jev', jev_rules: 'v3.2' }, settings, hybrid_thresholds: thresholds }, async (_body, kind) => {
      assert.equal(kind, 'jev'); calls++; return probabilities([.8, .3, .299, 1]);
    }, context);
    assert.equal(calls, 1); assert.equal(result.calls.length, 0);
    assert.deepEqual(result.routes.map(r => r.probability), [.8, .3, .299, 1]);
    assert.deepEqual(structuredClone(result.applied.events.map((e, i) => adapter.reduceEvent(edge, extended.items[i], e).next)), [
      { status: 'covered', understanding_level: 'good' }, { status: 'partially_covered', understanding_level: 'basic' },
      { status: 'pending', understanding_level: 'none' }, { status: 'covered', understanding_level: 'good' },
    ]);
  }
  for (const bad of [NaN, -.1, 1.1]) assert.throws(() => adapter.jevState(bad, thresholds), /Invalid/);
  assert.throws(() => adapter.jevState(.5, { T_cov: null, T_part: null }), /Invalid/);
  const failed = await adapter.classify(edge, scope, { arm: { classifier_mode: 'jev', jev_rules: 'v3.2' }, settings, hybrid_thresholds: thresholds }, async () => probabilities([.9]), context);
  assert.ok(failed.error); assert.equal(failed.applied, null);
});

test('v3.2 hybrid shares calibrated boundaries and routes the middle band through qwen', async () => {
  const extended = { ...scope, items: [0, 1, 2].map(i => ({ ...items[0], id: 'item-' + i })) };
  let qwen = 0;
  const result = await adapter.classify(edge, extended, { arm: { classifier_mode: 'hybrid', jev_rules: 'v3.2' }, settings, hybrid_thresholds: thresholds }, async (body, kind) => {
    if (kind === 'jev') return probabilities([.8, .3, .299]);
    qwen++; assert.deepEqual(JSON.parse(body[1].content).items.map(i => i.id), ['item-1']); return response(valid);
  }, context);
  assert.equal(qwen, 3); assert.deepEqual(result.routes.map(r => r.route), ['jev_high', 'qwen', 'jev_low']);
  assert.deepEqual(Array.from(result.applied.events, e => e.target_status), ['covered', 'pending']);
});

test('only an invalid member after format repair is retried once with its original request', async () => {
  const requests = [];
  const result = await r.classify(retried, scope, settings.classifier, settings.transport, async messages => {
    requests.push(messages); return response([invalid, valid, valid, invalid, valid][requests.length - 1]);
  });
  assert.equal(result.error, null); assert.equal(requests.length, 5);
  assert.deepEqual(requests[4], requests[0]); assert.notDeepEqual(requests[3], requests[0]);
  assert.equal(result.applied.vote_retries.length, 1);
  assert.equal(result.audits.filter(a => a.p_request_payload.vote_retry).length, 1);
  assert.equal(new Set(result.audits.filter(a => a.p_request_payload.vote_retry).map(a => a.p_request_payload.member)).size, 1);
  const failure = await r.classify(retried, scope, settings.classifier, settings.transport, async () => response(invalid));
  assert.ok(failure.error); assert.equal(failure.calls.length, 9); assert.equal(failure.applied, null);
  const strict = await r.classify(edge, scope, settings.classifier, settings.transport, async () => response(invalid));
  assert.equal(strict.calls.length, 6);
  const auth = await r.classify(retried, scope, settings.classifier, settings.transport, async () => ({ error: 'HTTP 401' }));
  assert.equal(auth.calls.length, 3); assert.ok(auth.error);
});

test('failed fresh member retry precedes quorum repair and keeps every invalid audit', async () => {
  const combined = loadProduction(adapter.voteRetrySnapshot(adapter.quorumSnapshot(base)));
  let n = 0;
  const result = await r.classify(combined, scope, settings.classifier, settings.transport, async () => response([invalid, valid, valid, invalid, invalid][n++]));
  assert.equal(n, 5); assert.equal(result.error, null); assert.equal(result.applied.quorum_repaired.type, 'quorum_repaired');
  assert.equal(result.applied.vote_retries.length, 1); assert.equal(result.audits.filter(a => a.p_validation_outcome === 'invalid').length, 3);
});

let frozen;
async function mockFreeze() {
  frozen ||= await sim.freeze({ 'run-id': 'test-loop2-' + crypto.randomUUID(), arms: 'l2-qwen-v32,l2-jev-v32,l2-hybrid-v32', personas: 'P1', reps: 1, mode: 'dry-run' });
  return frozen;
}
test('all loop-2 arms freeze exact prompt hashes, switches and mocked calibration, while live Jev remains blocked', async () => {
  const f = await mockFreeze(); sim.validateFrozen(f);
  assert.equal(f.arms.length, 3);
  const bundle = read(path.join(sim.EXP, 'prompts/aligned-v32.json'));
  for (const key of ['classifier', 'tutor']) assert.equal(r.sha(bundle[key + '_source']), bundle[key + '_source_sha256']);
  for (const arm of f.arms) {
    assert.equal(arm.arm.vote_retry, 'on'); assert.equal(arm.arm.tutor_gate_fallback, 'on'); assert.equal(arm.arm.wrapup_gate, 'on');
    assert.equal(arm.kp_version, 'kp-v3-2026-12-10'); assert.equal(arm.prompt_variant, 'aligned-v32');
    // Dry-run thresholds are mocked until a real v3.2 calibration exists; afterwards the calibrated values are frozen.
    const calibrated = read(path.join(sim.EXP, 'jev-thresholds-v32.json')).status === 'calibrated';
    if (arm.arm.classifier_mode !== 'qwen') assert.equal(Boolean(arm.hybrid_thresholds.mocked), !calibrated);
  }
  for (const id of ['c2-v2-current', 'c2-l2-qwen-v32', 'c2-l2-jev-v32', 'c2-l2-hybrid-v32']) assert.ok(sim.R2_ARMS.includes(id));
  if (read(path.join(sim.EXP, 'jev-thresholds-v32.json')).status === 'blocked') await assert.rejects(sim.freeze({ 'run-id': 'test-loop2-blocked-' + crypto.randomUUID(), arms: 'l2-jev-v32' }), /calibration blocked/);
});

test('gate fallback repairs null/empty instructions only after a block, preserving original attempts', async () => {
  const f = await mockFreeze(), job = legacy.jobsFor(f)[0], input = await r.tutorInput(job.scenario.source, [learner], learner);
  for (const instruction of [null, '', '  ']) {
    let n = 0;
    const result = await adapter.tutorWithGate(job.room, input, items, job.arm, async () => response({ reason: 'Mock decision.',
      decision: { guard_mode: false, instruction: ++n === 1 ? 'consolidation' : instruction }, response: 'Mock response.' }),
    { [items[0].id]: { note: 'Observation: detail; Behavior: missing' } }, f.gate);
    assert.equal(result.error, null); assert.equal(result.parsed.decision.instruction, 'scaffolding');
    const fallback = result.gate_events.find(e => e.type === 'tutor_gate_fallback');
    assert.equal(fallback.kp, 1); assert.equal(fallback.task, 'Behavior'); assert.equal(fallback.original_instruction, instruction);
    assert.equal(JSON.parse(result.calls.at(-1).result.text).decision.instruction, instruction);
    assert.equal(result.visible_response, result.parsed.response);
  }
  const invoke = async () => response({ reason: 'Mock decision.', decision: { guard_mode: false, instruction: null }, response: 'Mock response.' });
  const noBlock = await adapter.tutorWithGate(job.room, input, items, job.arm, invoke, {}, f.gate);
  assert.ok(noBlock.error); assert.equal(noBlock.gate_events.length, 0);
  const priorBlock = await adapter.tutorWithGate(job.room, input, items, job.arm, invoke, {}, f.gate, null, true);
  assert.equal(priorBlock.error, null); assert.equal(priorBlock.gate_events[0].task, null);
  assert.equal(priorBlock.gate_events[0].task_resolution, 'unknown_from_kp_state');
  const off = { ...job.arm, arm: { ...job.arm.arm, tutor_gate_fallback: 'off' } };
  assert.ok((await adapter.tutorWithGate(job.room, input, items, off, invoke, {}, f.gate, null, true)).error);
  const guard = await adapter.tutorWithGate(job.room, input, items, job.arm, async () => response({ reason: 'Guard.', decision: { guard_mode: true, instruction: null }, response: 'Guard response.' }), {}, f.gate, null, true);
  assert.equal(guard.error, null); assert.equal(guard.gate_events.length, 0); assert.equal(guard.parsed.decision.guard_mode, true);
});

test('mocked session persists fallback response and probability state in tutor/gate inputs', async () => {
  const f = await mockFreeze(), job = legacy.jobsFor(f).find(j => j.arm.id === 'l2-jev-v32');
  let tutors = 0;
  const session = await adapter.simulateSession({ ...f, settings: { ...f.settings, max_learner_turns: 1 } }, job, async (messages, kind) => {
    if (kind === 'simulator') return { text: learner.content, payload: { choices: [{ finish_reason: 'stop' }] } };
    if (kind === 'jev') return probabilities(job.room.prompt_config.detection_areas.map(() => .5));
    assert.equal(messages[1].content.startsWith('{'), false);
    return response({ reason: 'Mock decision.', decision: { guard_mode: false, instruction: ++tutors === 1 ? 'consolidation' : null }, response: 'Raw tutor response.' });
  });
  assert.equal(session.termination.reason, 'truncation');
  assert.ok(session.learners[0].after.every(i => i.status === 'partially_covered' && i.understanding_level === 'basic'));
  assert.equal(session.transcript.at(-1).content, session.tutors[0].visible_response);
  assert.equal(session.provider_calls.filter(c => c.kind === 'jev').length, 1);
  assert.equal(session.events.filter(e => e.type === 'tutor_gate_fallback').length, 1);
});

test('calibration sweeps every attainable partition, maximizes accuracy under baseline false-Covered, and blocks infeasible data', () => {
  const rows = [{ p: .1, expected: 'pending', baseline: 'pending' }, { p: .5, expected: 'partially_covered', baseline: 'covered' }, { p: .9, expected: 'covered', baseline: 'pending' }];
  const selected = calibration.selectThresholds(rows);
  assert.equal(selected.sweep.length, 15); assert.equal(selected.accuracy, 1);
  for (const pair of selected.sweep) assert.equal(pair.correct, rows.filter(row => adapter.jevState(row.p, pair) === row.expected).length);
  assert.ok(selected.false_covered <= selected.baseline.false_covered);
  assert.equal(selected.correct, Math.max(...selected.sweep.filter(r => r.feasible).map(r => r.correct)));
  assert.equal(selected.T_cov, .9); assert.equal(selected.T_part, .5);
  assert.equal(calibration.selectThresholds([{ p: 1, expected: 'pending', baseline: 'pending' }]).status, 'blocked');
  assert.throws(() => calibration.selectThresholds([]), /Invalid/);
});

function calibrationFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'loop2-calibration-'));
  const units = { scenarios: { Demo: [{ id: 'u', component: 'understanding', text: 'A detail.' }] },
    kp_outcomes: { Demo: { v3: { 1: { all_of: [{ any_of: ['u'] }] } } } },
    kp_outcomes_v32: { Demo: { v3: { 1: { all_of: [{ component: 'understanding', any_of: ['u'] }] } } } } };
  save(path.join(dir, 'frozen.json'), { fingerprint: 'mock', run_id: 'mock', settings: { blind_seed: 1 }, arms: [{ id: 'v3-aligned', arm: { kps: { Demo: ['Understanding task: A detail.'] } } }],
    scenarios: [{ title: 'Demo', slug: 'demo' }], selection: { personas: ['P1'], reps: 1 }, meaning_units: units });
  save(path.join(dir, 'v3-aligned/demo/P1-rep1.json'), { frozen_sha256: 'mock', arm: 'v3-aligned', scenario: 'Demo', persona: 'P1', repetition: 1, post: 'Post', completed: true,
    learners: [1, 2].map(n => ({ message_id: 'L00' + n, after: [{ status: 'covered' }], classification: n === 2 ? { error: 'mock failure' } : {} })),
    tutors: [], transcript: [1, 2].map(n => ({ ...learner, id: 'L00' + n })), termination: { reason: 'error', learner_turns: 2 } });
  labeling.exportBlind(dir); const key = read(path.join(dir, 'blind-key.json'));
  for (const id of key.order) for (const labeler of ['A', 'B']) save(path.join(dir, 'labels-' + labeler, id + '.json'), {
    room_id: id, labels: [1, 2].map(n => ({ message_id: 'L00' + n, demonstrates: n === 1 ? ['u'] : [], contradicts: n === 2 ? ['u'] : [] })) });
  save(path.join(dir, 'adjudication.json'), []); labeling.finalize(dir);
  return dir;
}
test('calibration prepares with zero calls, includes failed classifier turns, resumes receipts, rejects drift and excessive concurrency', async () => {
  const dir = calibrationFixture(), options = { run: dir, arm: 'v3-aligned', model: 'mock', endpoint: 'https://mock.invalid/v1/systemone',
    raw: path.join(dir, 'calibration'), output: path.join(dir, 'thresholds.json'), log: () => {} };
  const data = calibration.dataset(options); assert.equal(data.jobs.length, 2);
  assert.deepEqual(data.jobs.map(j => j.gold), [['covered'], ['pending']]); assert.equal(data.jobs[1].baseline[0], 'error');
  assert.deepEqual(data.jobs.map(j => j.request.state.conversation.length), [0, 1]);
  assert.ok(data.jobs.every(j => j.request.questions.kp_0.instructions.statement === jev.RULES_V32));
  const prepared = await calibration.calibrate(options); assert.equal(prepared.provider_calls, 0); assert.equal(prepared.requests, 2);
  let calls = 0;
  const invoke = async () => { calls++; return probabilities([.5]); };
  const offline = await calibration.calibrate({ ...options, command: 'run', invoke });
  assert.equal(calls, 0); assert.equal(offline.status, 'incomplete'); assert.equal(fs.existsSync(options.output), false);
  const calibrated = await calibration.calibrate({ ...options, command: 'run', live: true, invoke, workers: 2 });
  assert.equal(calls, 2); assert.equal(calibrated.status, 'calibrated'); assert.equal(read(options.output).sweep.length, 6);
  const resumed = await calibration.calibrate({ ...options, command: 'run', invoke });
  assert.equal(calls, 2); assert.equal(resumed.status, 'calibrated');
  await assert.rejects(calibration.calibrate({ ...options, workers: 26 }), /1..25/);
  await assert.rejects(calibration.calibrate({ ...options, model: 'changed' }), /drift/);
});

// round2.cjs unanimous gate (H8): wrap-up stays blocked until all three votes credited the item at some turn.
test('unanimousItems requires all three valid votes to credit the item', () => {
  const vote = ids => ({ parsed: { events: ids.map(id => ({ item_id: id, kind: 'demonstrated_understanding' })) } });
  assert.deepEqual(adapter.unanimousItems({ calls: [vote(['a', 'b']), vote(['a']), vote(['a', 'b'])] }), ['a']);
  assert.deepEqual(adapter.unanimousItems({ calls: [vote(['a']), vote(['a'])] }), []);
  assert.deepEqual(adapter.unanimousItems({ calls: [vote(['a']), vote(['a']), { parsed: null }] }), []);
  assert.deepEqual(adapter.unanimousItems(null), []);
});
test('unanimous gate keeps a covered-but-unconfirmed KP open at wrap-up', async () => {
  const f = await mockFreeze(), job = legacy.jobsFor(f)[0], input = await r.tutorInput(job.scenario.source, [learner], learner);
  const arm = { ...job.arm, arm: { ...job.arm.arm, wrapup_gate: 'unanimous', tutor_gate_fallback: 'on' } };
  const covered = items.map(i => ({ ...i, status: 'covered' }));
  const consolidate = async () => response({ reason: 'Mock.', decision: { guard_mode: false, instruction: 'consolidation' }, response: 'Done.' });
  const blocked = await adapter.tutorWithGate(job.room, input, covered, arm, consolidate, {}, f.gate, null, false, new Set());
  assert.ok(blocked.gate_events.some(e => e.type === 'gate_blocked'));
  const allowed = await adapter.tutorWithGate(job.room, input, covered, arm, consolidate, {}, f.gate, null, false, new Set(covered.map(i => i.id)));
  assert.equal(allowed.gate_events.length, 0); assert.equal(allowed.parsed.decision.instruction, 'consolidation');
});

// round2.cjs gate_note: the CONSOLIDATION GATE note goes either into the system prompt (frozen default) or as a final system message after the conversation.
test('gate_note places the regeneration note at the configured position', async () => {
  const f = await mockFreeze(), job = legacy.jobsFor(f)[0], input = await r.tutorInput(job.scenario.source, [learner], learner);
  const open = items.map((i, n) => ({ ...i, status: n ? 'pending' : 'covered' }));
  const run = async gate_note => {
    const seen = [];
    const consolidate = async messages => { seen.push(messages); return response({ reason: 'Mock.', decision: { guard_mode: false, instruction: 'consolidation' }, response: 'Done.' }); };
    const arm = { ...job.arm, arm: { ...job.arm.arm, wrapup_gate: 'on', tutor_gate_fallback: 'off', ...(gate_note ? { gate_note } : {}) } };
    await adapter.tutorWithGate(job.room, input, open, arm, consolidate, {}, f.gate, null, false, null);
    return seen;
  };
  const last = await run('final_system_message');
  assert.equal(last.length, 3);
  assert.ok(!last[0].some(m => m.content.includes('CONSOLIDATION GATE')), 'first draft has no gate note');
  for (const messages of last.slice(1)) {
    assert.deepEqual(messages.at(-1).role, 'system');
    assert.match(messages.at(-1).content, /^CONSOLIDATION GATE/);
    assert.ok(!messages[0].content.includes('CONSOLIDATION GATE'), 'note not duplicated in the system prompt');
    assert.equal(messages.length, last[0].length + 1);
  }
  const frozen = await run(undefined);
  for (const messages of frozen.slice(1)) {
    assert.ok(messages[0].content.includes('CONSOLIDATION GATE'));
    assert.equal(messages.length, frozen[0].length);
  }
  assert.throws(() => adapter.switches({ gate_note: 'user_message' }), /Invalid arm switch: gate_note/);
});

// score.cjs and labeling.cjs v3.3: scoring reuses the v3.2 unit map; the v3.3 blind guide is the v3 guide plus the v3.3 addendum, recorded in the key.
test('v3.3 scores with the v3.2 map and rejects unknown standards', () => {
  const units = JSON.parse(fs.readFileSync(path.join(__dirname, 'meaning-units-v3.json'), 'utf8'));
  assert.deepEqual(score.mappingsFor(units, 'Location Sharing', 'f-generous', 'v3.3'), score.mappingsFor(units, 'Location Sharing', 'f-generous', 'v3.2'));
  assert.throws(() => score.mappingsFor(units, 'Location Sharing', 'f-generous', 'v3.4'), /standard/);
});
test('v3.3 blind export appends the v3.3 rules and records the standard', () => {
  const dir = calibrationFixture(), v33 = fs.mkdtempSync(path.join(os.tmpdir(), 'loop2-v33-'));
  for (const file of ['frozen.json', 'v3-aligned']) fs.cpSync(path.join(dir, file), path.join(v33, file), { recursive: true });
  require('./labeling.cjs').exportBlind(v33, 'v3.3');
  const guide = fs.readFileSync(path.join(v33, 'blind', 'gold-labeling-guide-v3.txt'), 'utf8'), key = read(path.join(v33, 'blind-key.json'));
  assert.match(guide, /# Gold labeling guide v3\n/); assert.match(guide, /# Gold labeling guide v3\.3/); assert.match(guide, /When unsure, credit/);
  assert.equal(key.evidence_standard, 'v3.3');
  assert.equal(read(path.join(dir, 'blind-key.json')).evidence_standard, 'v3.2');
  assert.throws(() => require('./labeling.cjs').exportBlind(v33, 'v3.9'), /Unknown labeling standard/);
});
