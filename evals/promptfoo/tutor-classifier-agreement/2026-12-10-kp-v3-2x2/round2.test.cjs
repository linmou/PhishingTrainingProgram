#!/usr/bin/env node
// Tests round2.cjs, jev.cjs, calibrate-jev.cjs and score.cjs: mocked handler persistence, gating, routing, calibration and frozen provenance.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const adapter = require('./round2.cjs');
const sim = require('./simulate.cjs');
const jev = require('./jev.cjs');
const calibration = require('./calibrate-jev.cjs');
const score = require('./score.cjs');
// The four round-2 arms these tests were written for; later switch arms are tested separately.
const ROUND2_ARMS = 'r2-al-gate,r2-cur-gate,r2-al-hybrid,r2-al-quorum';
const transport = require('./transport.cjs');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
global.fetch = async () => { throw new Error('Network disabled in tests'); };
const response = value => { const text = JSON.stringify(value); return { text, payload: { choices: [{ finish_reason: 'stop', message: { content: text } }] }, attempts: [{ status: 200, mocked: true }] }; };
const base = r.edgeSnapshot(), repaired = adapter.quorumSnapshot(base);
const strict = loadProduction(base), repair = loadProduction(repaired);
const items = r.canonicalItems('room', 'learner', ['Observation task: Notice a detail.\nBehavior task: Choose an action.', 'Understanding task: Explain a risk.']);
const learner = { id: 'L001', room_id: 'room', user_id: 'learner', user_role: 'student', content: 'A detail and an action.' };
const source = { room: { id: 'room', practice_type: 'phishing', pre_populated_dialogue: [] } };
const scope = r.classifierScope(source, [learner], learner, items);
const settings = { classifier: { model: 'qwen3.8-flash', trials: 3 }, transport: { timeout_ms: 1000 } };
const event = (index = 0, kind = 'demonstrated_understanding', changes = {}) => ({ item_id: items[index].id, kind,
  evidence_type: 'explanation', evidence_message_id: learner.id, evidence_quote: learner.content, explanation: 'Observation: detail; Behavior: action', ...changes });
const valid = events => ({ explanation: 'Observed learner evidence.', events });
const invalid = { explanation: 'Invalid member.', events: 'wrong type' };
function votes(values) { let n = 0; return async () => response(values[n++] ?? invalid); }
async function classifyVotes(edge, values, input = scope) { return r.classify(edge, structuredClone(input), settings.classifier, settings.transport, votes(values)); }

test('strict defaults and unchanged three-valid-member majority retain fixed two-vote threshold', async () => {
  assert.deepEqual(adapter.switches({}), { wrapup_gate: 'off', quorum: 'strict', classifier_mode: 'qwen' });
  assert.throws(() => adapter.switches({ quorum: 'other' }), /Invalid/);
  const inputs = [valid([event()]), valid([]), valid([event()])];
  for (const edge of [strict, repair]) {
    const result = await classifyVotes(edge, inputs);
    assert.equal(result.error, null); assert.equal(result.applied.events.length, 1);
    assert.equal(result.applied.quorum_repaired, undefined); assert.equal(result.calls.length, 3);
  }
  assert.equal((await classifyVotes(repair, [valid([event()]), valid([]), valid([])])).applied.events.length, 0);
});
test('one invalid member is retained after format repair; agreeing valid members persist and reduce to Covered', async () => {
  const inputs = [valid([event()]), valid([event()]), invalid, invalid];
  const result = await classifyVotes(repair, inputs);
  assert.equal(result.error, null); assert.equal(result.calls.length, 4); assert.equal(result.audits.length, 4);
  assert.equal(result.audits.filter(a => a.p_validation_outcome === 'invalid').length, 2);
  assert.equal(result.applied.quorum_repaired.valid_members, 2); assert.equal(result.applied.quorum_repaired.threshold, 2);
  assert.equal(result.applied.events[0].item_id, items[0].id);
  assert.equal(repair.applyLearningEvent(items[0], result.applied.events[0].kind).next.status, 'covered');
  assert.notEqual((await classifyVotes(strict, inputs)).error, null);
});
test('degraded omissions agree, while omission versus event, different kinds and fewer than two valid fail atomically', async () => {
  assert.equal((await classifyVotes(repair, [valid([]), valid([]), invalid, invalid])).applied.events.length, 0);
  for (const inputs of [
    [valid([event()]), valid([]), invalid, invalid],
    [valid([event()]), valid([event(0, 'initial_signal')]), invalid, invalid],
    [valid([event()]), invalid, invalid, invalid, invalid],
    [invalid, invalid, invalid, invalid, invalid, invalid],
  ]) { const result = await classifyVotes(repair, inputs); assert.notEqual(result.error, null); assert.equal(result.applied, null); }
});
test('invalid identities and quotes invalidate whole members; authoritative state and scope cannot be quorum-repaired', async () => {
  for (const changes of [{ item_id: 'unknown' }, { evidence_message_id: 'other' }, { evidence_quote: 'not learner text' }]) {
    const malformed = valid([event(0), event(1, 'demonstrated_understanding', changes)]);
    const result = await classifyVotes(repair, [valid([]), valid([]), malformed, malformed]);
    assert.equal(result.error, null); assert.equal(result.applied.events.length, 0); assert.equal(result.audits.filter(a => a.p_validation_outcome === 'invalid').length, 2);
  }
  const badState = structuredClone(scope); badState.items[0].understanding_level = 'good';
  assert.equal((await classifyVotes(repair, [valid([]), valid([]), valid([])], badState)).error, 'INVALID_SCOPE');
  const badScope = structuredClone(scope); badScope.message.user_id = 'other';
  assert.equal((await classifyVotes(repair, [valid([]), valid([]), valid([])], badScope)).error, 'INVALID_SCOPE');
});
test('audit failure and transport/auth errors are never recovered as output quorum', async () => {
  let persisted = false;
  const handler = repair.createAssessmentApiHandler({ featureEnabled: async () => true,
    verifier: { verify: async () => ({ principal_id: 'test', application_user_id: 'learner', allowed_room_ids: ['room'], can_review_assessment: false }) },
    env: key => ({ OAI_API_KEY: 'mock', OAI_BASE_URL: 'https://mock.invalid', OAI_MODEL: 'mock' })[key],
    fetch: async () => new Response(JSON.stringify(response(valid([])).payload), { status: 200 }),
    rpc: async name => {
      if (name === 'get_transfer_message_analysis_context_v1') return { data: scope, error: null };
      if (name === 'record_transfer_provider_attempt_v1') throw new Error('AI_OUTPUT_INVALID');
      if (name === 'apply_transfer_message_analysis_v1') { persisted = true; return { data: {}, error: null }; }
      throw new Error(name);
    }, resolveAnswer: () => { throw new Error('Unused'); } });
  const result = await handler(new Request('https://mock.invalid', { method: 'POST', headers: { 'content-type': 'application/json', 'x-practice-contract': 'cyberbullying-v2' },
    body: JSON.stringify({ operation: 'analyze_message', request_id: crypto.randomUUID(), room_id: 'room', message_id: 'L001' }) }));
  assert.notEqual(result.status, 200); assert.equal(persisted, false);
  let n = 0;
  const auth = await r.classify(repair, scope, settings.classifier, settings.transport, async () => ++n === 3 ? { error: 'HTTP 401' } : response(valid([])));
  assert.notEqual(auth.error, null); assert.equal(auth.applied, null);
});

test('Jev questions cut at focus and preserve speaker ownership and cumulative context', () => {
  const history = [{ ...learner, id: 'earlier' }, { ...learner, user_id: 'other', id: 'other' },
    { ...learner, id: 'tutor', user_id: 'tutor', user_role: 'tutor' }, learner, { ...learner, id: 'future' }];
  const request = jev.buildRequest({ scenario: 'Demo', post: 'Post', history, message: learner, items }, 'mock');
  assert.equal(Object.keys(request.questions).length, 2); assert.equal(request.questions.kp_0.type, 'noul');
  assert.deepEqual(request.state.conversation.map(m => m.speaker), ['assessed learner', 'other learner', 'tutor']);
  assert.equal(request.state.latest_message.text, learner.content);
  assert.throws(() => jev.buildRequest({ scenario: 'Demo', post: '', history: [], message: learner, items }, 'mock'), /focus/);
});
test('hybrid inclusive bands route only deferred KPs to three qwen votes and leave low states unchanged', async () => {
  const extended = { ...scope, items: [...items, { ...items[0], id: 'third' }] };
  const arm = { arm: { classifier_mode: 'hybrid' }, settings, hybrid_thresholds: { T_low: 0.1, T_high: 0.9, jev_model_version: 'mock' } };
  const calls = [], input = { scenario: 'Demo', post: 'Post', history: [learner] };
  const result = await adapter.classify(strict, extended, arm, async (messages, kind) => {
    calls.push({ messages, kind });
    if (kind === 'jev') return { payload: { answers: { kp_0: { noul: 0.9 }, kp_1: { noul: 0.1 }, kp_2: { noul: 0.5 } } } };
    const payload = JSON.parse(messages[1].content);
    assert.deepEqual(payload.items.map(i => i.id), ['third']);
    return response(valid([{ ...event(), item_id: 'third' }]));
  }, input);
  assert.equal(calls.length, 4); assert.equal(calls.filter(c => c.kind === 'jev').length, 1);
  assert.deepEqual(result.routes.map(route => route.route), ['jev_high', 'jev_low', 'qwen']);
  assert.equal(result.applied.events.length, 2);
  const after = extended.items.map(item => {
    const e = result.applied.events.find(e => e.item_id === item.id); return e ? strict.applyLearningEvent(item, e.kind).next.status : item.status;
  });
  assert.deepEqual(after, ['covered', 'pending', 'covered']);
  let onlyJev = 0;
  const noDeferred = await adapter.classify(strict, scope, arm, async (_body, kind) => {
    assert.equal(kind, 'jev'); onlyJev++; return { payload: { answers: { kp_0: { noul: 0.99 }, kp_1: { noul: 0.01 } } } };
  }, input);
  assert.equal(onlyJev, 1); assert.equal(noDeferred.calls.length, 0);
  for (const broken of [{ error: 'HTTP 401' }, { payload: { answers: { kp_0: { noul: NaN } } } }]) {
    const failed = await adapter.classify(strict, scope, arm, async () => broken, input);
    assert.ok(failed.error); assert.equal(failed.applied, null);
  }
});
test('hybrid failure in deferred qwen does not partially apply Jev high decisions', async () => {
  const arm = { arm: { classifier_mode: 'hybrid' }, settings, hybrid_thresholds: { T_low: 0.1, T_high: 0.9, jev_model_version: 'mock' } };
  const result = await adapter.classify(strict, scope, arm, async (_body, kind) => kind === 'jev'
    ? { payload: { answers: { kp_0: { noul: 0.99 }, kp_1: { noul: 0.5 } } } } : response(invalid),
  { scenario: 'Demo', post: 'Post', history: [learner] });
  assert.ok(result.error); assert.equal(result.applied, null);
});
test('threshold selection chooses extreme qualifying bands, includes boundaries, and reports fallback precision honestly', () => {
  const rows = [{ p: 0.1, complete: false }, { p: 0.2, complete: false }, { p: 0.4, complete: true }, { p: 0.6, complete: false }, { p: 0.8, complete: true }, { p: 0.9, complete: true }];
  const selected = calibration.selectThresholds(rows);
  assert.equal(selected.high.threshold, 0.8); assert.equal(selected.low.threshold, 0.2);
  assert.equal(selected.high.precision, 1); assert.equal(selected.low.coverage, 2 / 6);
  const impossible = calibration.selectThresholds([{ p: 0.5, complete: true }, { p: 0.5, complete: false }]);
  assert.equal(impossible.high.threshold, 0.99); assert.equal(impossible.low.threshold, 0.01);
  assert.equal(impossible.high.precision, null); assert.equal(impossible.low.n, 0);
  assert.equal(impossible.fallback_high, true); assert.equal(impossible.fallback_low, true);
  assert.throws(() => calibration.selectThresholds([]), /Invalid/);
});
test('calibration dataset uses every scored round-1 aligned turn and no future messages or other arm', () => {
  const run = fs.mkdtempSync(path.join(os.tmpdir(), 'r2-calibration-'));
  const arms = ['v3-aligned', 'v3-current'];
  const units = { scenarios: { Demo: [{ id: 'u', text: 'A detail', component: 'understanding' }] },
    kp_outcomes: { Demo: { v3: { 1: { all_of: [{ any_of: ['u'] }] } } } } };
  transport.save(path.join(run, 'frozen.json'), { fingerprint: 'mock', run_id: 'mock', settings: { blind_seed: 1 },
    arms: arms.map(id => ({ id, arm: { kps: { Demo: ['Understanding task: A detail'] } } })),
    scenarios: [{ title: 'Demo', slug: 'demo' }], selection: { personas: ['P1'], reps: 1 }, meaning_units: units });
  for (const arm of arms) transport.save(path.join(run, arm, 'demo/P1-rep1.json'), {
    frozen_sha256: 'mock', arm, scenario: 'Demo', persona: 'P1', repetition: 1, post: 'A post', completed: true,
    learners: [1, 2, 3].map(n => ({ message_id: 'L00' + n, after: [{ status: 'covered' }], classification: n === 3 ? { error: 'mock failure' } : {} })),
    tutors: [], transcript: [1, 2, 3].map(n => ({ ...learner, id: 'L00' + n })), termination: { reason: 'error', learner_turns: 3 } });
  const labeling = require('./labeling.cjs'); labeling.exportBlind(run);
  const key = read(path.join(run, 'blind-key.json'));
  for (const id of key.order) for (const labeler of ['A', 'B']) transport.save(path.join(run, 'labels-' + labeler, id + '.json'), {
    room_id: id, labels: [1, 2, 3].map(n => ({ message_id: 'L00' + n, demonstrates: n === 1 ? ['u'] : [], contradicts: n === 2 ? ['u'] : [] })) });
  transport.save(path.join(run, 'adjudication.json'), []); labeling.finalize(run);
  const data = calibration.dataset('mock', run);
  const round1 = score.loadCohort(run);
  const expected = round1.rows.filter(row => row.arm === 'v3-aligned').reduce((n, row) => n + row.classifier_scored_turns, 0);
  assert.equal(data.jobs.length, expected); assert.equal(data.sessions, 1); assert.equal(data.jobs.length, 2);
  assert.deepEqual(data.jobs.map(job => job.gold), [[true], [false]]);
  for (const job of data.jobs) {
    assert.ok(job.session.startsWith('v3-aligned/'));
    const session = read(path.join(run, job.session));
    assert.equal(job.request.state.conversation.length, session.transcript.findIndex(m => m.id === job.message_id));
    assert.equal(Object.keys(job.request.questions).length, job.gold.length);
  }
});
test('Jev uses transport retry and durable replay without additional HTTP calls', async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'r2-jev-')), 'calls.json');
  let calls = 0;
  const call = transport.journalCall(file, { test: 'jev' }, async (_body, kind) => {
    assert.equal(kind, 'jev'); return ++calls === 1 ? { error: 'HTTP 429', attempts: [{ status: 429 }] }
      : { payload: { answers: { kp_0: { noul: 0.99 } } }, attempts: [{ status: 200, mocked: true }] };
  }, transport.limiter(1), { sleep: async () => {}, random: () => 0 });
  assert.deepEqual(jev.probabilities(await call({ model: 'mock' }, 'jev', {}), 1), [0.99]); assert.equal(calls, 2);
  const resume = transport.journalCall(file, { test: 'jev' }, async () => assert.fail('No new HTTP'), transport.limiter(1));
  await resume({ model: 'mock' }, 'jev', {}); assert.equal(read(file).calls[0].attempts.length, 2);
});

test('round-2 freeze binds all four factors, gate, adapter and distinct seeds; live hybrid requires calibration', async () => {
  const frozen = await sim.freeze({ 'run-id': 'test-r2-freeze-' + crypto.randomUUID(), arms: ROUND2_ARMS, personas: 'P1', reps: 3, mode: 'dry-run' });
  assert.equal(frozen.round, 2); assert.equal(frozen.settings.max_learner_turns, 14); assert.equal(legacy.jobsFor(frozen).length, 36);
  assert.equal(new Set(frozen.repetition_seeds).size, 3); assert.ok(frozen.repetition_seeds.every(seed => seed > 20261210));
  assert.deepEqual(frozen.arms.map(a => [a.id, a.prompt_variant, a.arm.classifier_mode, a.arm.wrapup_gate, a.arm.quorum]), [
    ['r2-al-gate', 'aligned', 'qwen', 'on', 'strict'], ['r2-cur-gate', 'current', 'qwen', 'on', 'strict'],
    ['r2-al-hybrid', 'aligned', 'hybrid', 'off', 'strict'], ['r2-al-quorum', 'aligned', 'qwen', 'off', 'repair'],
  ]);
  for (const arm of frozen.arms) { assert.equal(arm.kp_version, 'kp-v3-2026-12-10'); assert.equal(arm.switches_sha256, r.sha(adapter.switches(arm.arm))); assert.equal(arm.adapter_snapshot_sha256, r.sha(arm.edge_snapshot)); }
  sim.validateFrozen(frozen);
  if (read(path.join(sim.EXP, 'hybrid-thresholds.json')).status === 'blocked') await assert.rejects(sim.freeze({ 'run-id': 'test-r2-live-' + crypto.randomUUID(), arms: ROUND2_ARMS }), /calibration blocked/);
});
test('gate caps regeneration at two, retains blocked consolidation as continuation through turn 14, and scores counts', async () => {
  const frozen = await sim.freeze({ 'run-id': 'test-r2-gate-' + crypto.randomUUID(), arms: 'r2-al-gate', personas: 'P1', reps: 1, mode: 'dry-run' });
  const job = legacy.jobsFor(frozen)[0], requests = [];
  const result = await adapter.simulateSession(frozen, job, async (messages, kind, settings) => {
    requests.push({ messages, kind, settings });
    if (kind === 'simulator') return { text: learner.content, payload: { choices: [{ finish_reason: 'stop' }] } };
    if (messages[1].content.startsWith('{')) return response(valid([]));
    return sim.fakeCall(messages, kind);
  });
  assert.equal(result.termination.reason, 'truncation'); assert.equal(result.learners.length, 14);
  assert.equal(result.events.filter(e => e.type === 'gate_blocked').length, 42);
  assert.equal(result.tutors.length, 14); assert.ok(result.tutors.every(t => t.candidates.length === 3 && t.gate_continuation));
  assert.equal(result.transcript.filter(m => m.user_role === 'tutor').length, 14);
  assert.equal(result.provider_calls.length, 98);
  assert.ok(requests.filter(c => c.kind === 'simulator').every((c, i) => c.settings.seed === frozen.repetition_seeds[0] + i));
  const tutorRequests = requests.filter(c => c.kind !== 'simulator' && !c.messages[1].content.startsWith('{'));
  assert.ok(tutorRequests[0].messages[0].content.includes(JSON.stringify(result.tutors[0].classifier_progress)));
  assert.ok(tutorRequests[1].messages[0].content.endsWith(result.events[0].instruction));
  const labels = result.learners.map(step => ({ message_id: step.message_id, demonstrates: [], contradicts: [] }));
  const aggregate = score.aggregate([score.scoreSession(result, labels, frozen.meaning_units)]);
  assert.equal(aggregate.round2.gate_blocked, 42); assert.equal(aggregate.round2.quorum_repaired, 0); assert.equal(aggregate.consolidated, 0);
});
test('gate stops regenerating on continuation or complete classifier state and extracts only explicit task clauses', async () => {
  const frozen = await sim.freeze({ 'run-id': 'test-r2-continue-' + crypto.randomUUID(), arms: 'r2-al-gate', personas: 'P1', reps: 1, mode: 'dry-run' });
  const job = legacy.jobsFor(frozen)[0], input = await r.tutorInput({ ...job.scenario.source }, [learner], learner);
  let n = 0;
  const generated = await adapter.tutorWithGate(job.room, input, items, job.arm, async () => response({ reason: 'Mock decision.',
    decision: { guard_mode: false, instruction: ++n === 1 ? 'consolidation' : 'scaffolding' }, response: 'A response.' }), {}, frozen.gate);
  assert.equal(n, 2); assert.equal(generated.gate_events.length, 1); assert.equal(generated.gate_continuation, undefined);
  const covered = items.map(item => ({ ...item, status: 'covered', understanding_level: 'good' }));
  const done = await adapter.tutorWithGate(job.room, input, covered, job.arm, sim.fakeCall, {}, frozen.gate);
  assert.equal(done.candidates.length, 1); assert.equal(done.gate_events.length, 0);
  const progress = adapter.taskProgress(items, { [items[0].id]: { note: 'Observation: detail; Behavior: missing' } });
  assert.equal(progress[0].task_clauses.length, 2); assert.equal(progress[0].status, 'pending'); assert.equal(progress[1].granularity, 'kp_state_only');
});
test('mocked r2 run resumes without new calls and preserves route shares and session switches', async () => {
  const options = { 'run-id': 'test-r2-run-' + crypto.randomUUID(), arms: ROUND2_ARMS, personas: 'P1', reps: 1, mode: 'dry-run', 'num-workers': 4 };
  const frozen = await sim.freeze(options);
  const result = await sim.run(options, sim.fakeCall, () => {}); assert.equal(result.errors, 0); assert.equal(result.jobs, 12);
  assert.equal((await sim.run(options, async () => assert.fail('No new calls on resume'), () => {})).skipped, 12);
  const job = legacy.jobsFor(frozen).find(job => job.arm.id === 'r2-al-hybrid');
  const session = read(legacy.sessionFile(sim.runDir(options['run-id']), job));
  assert.equal(session.classifier_mode, 'hybrid'); assert.equal(session.wrapup_gate, 'off'); assert.equal(session.quorum, 'strict');
  const labels = session.learners.map(step => ({ message_id: step.message_id, demonstrates: [], contradicts: [] }));
  const metric = score.aggregate([score.scoreSession(session, labels, frozen.meaning_units)]).round2;
  assert.equal(metric.hybrid_route_denominator, session.final_items.length);
  assert.equal(Object.values(metric.hybrid_routes).reduce((sum, band) => sum + band.share, 0), 1);
});
test('seeded simulator and Jev HTTP adapters serialize configured requests through mocked fetch', async () => {
  const oldFetch = global.fetch, seen = [];
  global.fetch = async (url, init) => {
    seen.push({ url, body: JSON.parse(init.body) });
    return new Response(JSON.stringify(url.endsWith('/v1/systemone') ? { answers: { kp_0: { noul: 0.5 } } }
      : { choices: [{ message: { content: 'mock learner' }, finish_reason: 'stop' }] }), { status: 200 });
  };
  try {
    const generated = await transport.seededSimulatorCall([{ role: 'user', content: 'fixture' }], 'simulator', {
      model: 'mock', seed: 2026121100, target_temperature: 0.9, target_max_tokens: 300, target_enable_thinking: false, timeout_ms: 1000 });
    assert.equal(generated.text, 'mock learner'); assert.equal(seen[0].body.seed, 2026121100); assert.equal(seen[0].body.response_format, undefined);
    const env = jev.loadEnv(), body = jev.buildRequest({ scenario: 'Demo', post: 'Post', history: [learner], message: learner, items: items.slice(0, 1) }, env.JEV_MODEL);
    const result = await jev.callJev(body, 'jev', { model: env.JEV_MODEL, timeout_ms: 1000 });
    assert.deepEqual(jev.probabilities(result, 1), [0.5]); assert.ok(seen[1].url.endsWith('/v1/systemone')); assert.deepEqual(seen[1].body, body);
  } finally { global.fetch = oldFetch; }
});
test('quorum recovery survives the session reducer and contributes exactly one scoring event', async () => {
  const frozen = await sim.freeze({ 'run-id': 'test-r2-quorum-' + crypto.randomUUID(), arms: 'r2-al-quorum', personas: 'P1', reps: 1, mode: 'dry-run' });
  const job = legacy.jobsFor(frozen)[0]; let classifierCalls = 0;
  const session = await adapter.simulateSession(frozen, job, async (messages, kind) => {
    if (kind === 'simulator' || !messages[1].content.startsWith('{')) return sim.fakeCall(messages, kind);
    const request = JSON.parse(messages[1].content);
    if (++classifierCalls >= 3) return response(invalid);
    return response(valid([{ ...event(), item_id: request.items[0].id, evidence_message_id: request.evidence_message_id, evidence_quote: request.message.content }]));
  });
  assert.equal(session.termination.reason, 'consolidation'); assert.equal(session.final_items[0].status, 'covered');
  assert.equal(session.events.filter(e => e.type === 'quorum_repaired').length, 1);
  const labels = session.learners.map(step => ({ message_id: step.message_id, demonstrates: [], contradicts: [] }));
  assert.equal(score.aggregate([score.scoreSession(session, labels, frozen.meaning_units)]).round2.quorum_repaired, 1);
});
test('round-3 combined arm freezes hybrid+gate+repair switches and --seed-base gives fresh seeds', async () => {
  const frozen = await sim.freeze({ 'run-id': 'test-r3-' + crypto.randomUUID(), arms: 'r3-al-hybrid-gate', personas: 'P1', reps: 2, mode: 'dry-run', 'seed-base': 2026121900 });
  const arm = frozen.arms[0].arm;
  assert.equal(arm.classifier_mode, 'hybrid'); assert.equal(arm.wrapup_gate, 'on'); assert.equal(arm.quorum, 'repair');
  assert.deepEqual(frozen.repetition_seeds, [2026121900, 2026122000]);
  await assert.rejects(sim.freeze({ 'run-id': 'test-r3-bad-' + crypto.randomUUID(), arms: 'r3-al-hybrid-gate', 'seed-base': -1, mode: 'dry-run' }));
});
