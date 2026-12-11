#!/usr/bin/env node
// simulate.cjs: verify the closed loop, production call fidelity, simulator isolation, frozen resume, and blind exports without network.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const s = require('./simulate.cjs');
const r = require('./replay.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const quiet = () => {};
const reply = (text, finish = 'stop') => ({ text, payload: { choices: [{ finish_reason: finish, message: { content: text } }] } });
const tutorOutput = instruction => ({ reason: 'PRIVATE_REASON_SENTINEL', decision: { guard_mode: false, instruction }, response: 'Which detail caught your eye?  ' });
async function fixture(extra = {}) {
  const options = { 'run-id': 'test-sim-' + crypto.randomUUID(), arms: 'baseline', scenarios: 'dev', personas: 'P1', reps: '1', ...extra };
  const frozen = await s.freeze(options);
  const dir = path.join(r.EXP, 'raw/sim', options['run-id']);
  return { options, frozen, dir, job: s.jobsFor(frozen)[0] };
}
function fakeCall({ stopAt = 1, events = false } = {}) {
  let tutorTurns = 0, classifierTrials = 0;
  const seen = [];
  const call = async (messages, kind, settings) => {
    seen.push({ messages: structuredClone(messages), kind, settings });
    if (kind === 'simulator') return reply('looks weird to me');
    if (messages[1].content.startsWith('{')) {
      const input = JSON.parse(messages[1].content);
      classifierTrials++;
      return reply(JSON.stringify({ explanation: 'Private classifier note.', events: events && classifierTrials % 3 !== 0 ? [{
        item_id: input.items[0].id, kind: input.items[0].status === 'pending' ? 'initial_signal' : 'demonstrated_understanding',
        evidence_type: 'recognition', evidence_message_id: input.evidence_message_id,
        evidence_quote: input.message.content, explanation: 'PRIVATE_EVIDENCE_SENTINEL'
      }] : [] }));
    }
    return reply(JSON.stringify(tutorOutput(++tutorTurns >= stopAt ? 'consolidation' : 'scaffolding')));
  };
  return { call, seen };
}
test('learner starts; consolidation stops loop; three-trial majority and production history propagate', async () => {
  const { frozen, job } = await fixture();
  const fake = fakeCall({ stopAt: 2, events: true });
  const result = await s.simulateSession(frozen, job, fake.call, quiet);
  assert.equal(result.termination.reason, 'consolidation');
  assert.equal(result.termination.learner_turns, 2);
  assert.equal(result.completed, true);
  assert.deepEqual(result.transcript.map(m => m.user_role), ['student', 'tutor', 'student', 'tutor']);
  assert.equal(result.transcript[1].content, tutorOutput('scaffolding').response);
  assert.deepEqual(result.simulator.map(c => c.turn), [0, 1]);
  assert.equal(result.simulator[0].request.messages[1].content, '');
  assert.equal(result.simulator[1].request.messages[1].content, 'You: looks weird to me\nTutor: ' + tutorOutput('scaffolding').response);
  assert.equal(result.learners[0].before[0].status, 'pending');
  assert.equal(result.learners[0].after[0].status, 'partially_covered');
  assert.equal(result.learners[1].before[0].status, 'partially_covered');
  assert.equal(result.learners[1].after[0].status, 'covered');
  for (const step of result.learners) assert.equal(step.classification.calls.length, 3);
  const classifierInput = JSON.parse(result.learners[1].classification.calls[0].request.messages[1].content);
  assert.equal(classifierInput.items[0].status, 'partially_covered');
  assert.ok(!JSON.stringify(classifierInput).includes('PRIVATE_EVIDENCE_SENTINEL'));
  assert.ok(!JSON.stringify(classifierInput).includes('PRIVATE_REASON_SENTINEL'));
  assert.equal(classifierInput.dialogue_history.at(-2).content, tutorOutput('scaffolding').response);
  assert.ok(result.tutors[1].input.conversation_history.includes('Tutor/AI: Tutor: ' + JSON.stringify({
    ...tutorOutput('scaffolding'), response: tutorOutput('scaffolding').response.trim()
  })));
  assert.equal(result.tutors[1].input.prior_guard_mode, false);
  assert.equal(result.provider_calls.length, 10);
  for (const record of result.provider_calls) assert.ok(record.result && record.completed_at);
});
test('turn cap truncates after the final tutor response without another simulator call', async () => {
  const { frozen, job } = await fixture(); frozen.settings.max_learner_turns = 2;
  const result = await s.simulateSession(frozen, job, fakeCall({ stopAt: 100 }).call, quiet);
  assert.equal(result.termination.reason, 'truncation');
  assert.equal(result.termination.max_learner_turns, 2);
  assert.equal(result.learners.length, 2); assert.equal(result.tutors.length, 2); assert.equal(result.simulator.length, 2);
  assert.equal(result.transcript.length, 4);
});
test('simulator receives only the persona, post and visible chat, without private KP/status/reason evidence', async () => {
  const { frozen, job } = await fixture();
  const fake = fakeCall({ stopAt: 2, events: true });
  const result = await s.simulateSession(frozen, job, fake.call, quiet);
  const simulator = fake.seen.filter(c => c.kind === 'simulator');
  assert.equal(simulator.length, 2);
  for (const record of simulator) {
    const text = JSON.stringify(record.messages);
    for (const kp of job.room.prompt_config.detection_areas) assert.ok(record.messages.every(m => !m.content.includes(kp)));
    assert.doesNotMatch(text, /pending|partially_covered|covered|PRIVATE_REASON_SENTINEL|PRIVATE_EVIDENCE_SENTINEL|meaning_units|eligible_event_kinds/);
    assert.ok(record.messages[0].content.includes(frozen.personas.common));
    assert.ok(record.messages[0].content.includes(frozen.personas.personas[0].card));
    assert.ok(record.messages[0].content.includes(job.scenario.source.room.description));
    assert.equal(record.settings.model, frozen.personas.simulator_model);
    assert.equal(record.settings.target_temperature, 0.9); assert.equal(record.settings.target_enable_thinking, false);
  }
  for (const record of result.simulator) assert.equal(record.request.response_format, undefined);
});
test('unrecoverable simulator, classifier and tutor failures retain requests and terminate without further turns', async () => {
  const { frozen, job } = await fixture();
  for (const phase of ['simulator', 'classifier', 'tutor']) {
    const base = fakeCall();
    const result = await s.simulateSession(frozen, job, async (messages, kind, settings) => {
      const current = kind === 'simulator' ? 'simulator' : messages[1].content.startsWith('{') ? 'classifier' : 'tutor';
      if (phase === current) throw new Error('Endpoint unavailable');
      return base.call(messages, kind, settings);
    }, quiet);
    assert.equal(result.termination.reason, 'error'); assert.equal(result.termination.phase, phase);
    assert.equal(result.completed, true);
    assert.ok(result.provider_calls.some(c => c.result.error === 'Endpoint unavailable'));
    assert.equal(result.transcript.filter(m => m.user_role === 'tutor').length, 0);
    if (phase === 'classifier') {
      assert.equal(result.learners[0].classification.calls.length, 3);
      assert.deepEqual(result.learners[0].before, result.learners[0].after);
    }
  }
  for (const response of [reply(''), reply('unfinished', 'length')]) {
    const result = await s.simulateSession(frozen, job, async () => response, quiet);
    assert.equal(result.termination.reason, 'error'); assert.equal(result.transcript.length, 0);
    assert.equal(result.simulator.length, 1);
  }
});
test('freeze refuses overwrite and detects snapshot, source/arm, selection, and runtime drift', async () => {
  const { options, frozen } = await fixture();
  assert.equal(frozen.personas_sha256, r.sha(fs.readFileSync(path.join(r.EXP, 'personas.json'))));
  assert.ok(frozen.sources.some(entry => entry.path.endsWith('/simulate.cjs')));
  assert.ok(frozen.sources.some(entry => entry.path.endsWith('/replay.cjs')));
  assert.equal(frozen.arms[0].settings.classifier.trials, 3);
  await assert.rejects(s.freeze(options), /overwrite/);
  const corrupt = structuredClone(frozen); corrupt.settings.simulator.temperature = 0;
  assert.throws(() => s.validateFrozen(corrupt), /corruption/);
  const drift = structuredClone(frozen); drift.arms[0].sha256 = 'changed'; delete drift.fingerprint; drift.fingerprint = r.sha(drift);
  assert.throws(() => s.validateFrozen(drift), /drift/);
  await assert.rejects(s.run({ ...options, reps: '2' }, fakeCall().call, quiet), /selection drift/);
  await assert.rejects(s.run({ ...options, 'num-workers': '0' }, fakeCall().call, quiet), /positive integer/);
  await assert.rejects(s.freeze({ ...options, 'run-id': '../escape' }), /identifier/);
  await assert.rejects(s.freeze({ ...options, 'run-id': options['run-id'] + '-bad', personas: 'P6' }), /Unknown persona/);
});
test('parallel run resumes completed sessions, and preserves interrupted checkpoints before restart', async () => {
  const { options, frozen, dir, job } = await fixture({ reps: '2' });
  const fake = fakeCall();
  let active = 0, peak = 0;
  const first = await s.run({ ...options, 'num-workers': '2' }, async (...args) => {
    active++; peak = Math.max(peak, active);
    await new Promise(resolve => setImmediate(resolve));
    try { return await fake.call(...args); } finally { active--; }
  }, quiet);
  assert.equal(first.jobs, 6); assert.equal(first.skipped, 0); assert.equal(first.errors, 0); assert.ok(peak > 1);
  const resumed = await s.run({ 'run-id': options['run-id'] }, async () => { assert.fail('Resume called model'); }, quiet);
  assert.equal(resumed.skipped, 6);
  const file = s.sessionFile(dir, job), partial = read(file); partial.completed = false;
  fs.writeFileSync(file, JSON.stringify(partial));
  const restarted = await s.run(options, fakeCall().call, quiet);
  assert.equal(restarted.skipped, 5); assert.equal(read(file).completed, true);
  assert.equal(fs.readdirSync(path.dirname(file)).filter(name => name.startsWith(path.basename(file) + '.interrupted-')).length, 1);
  assert.equal(read(file).frozen_sha256, frozen.fingerprint);
});
test('scenarios use the first structured-template room (else the first match) with unchanged holdout KPs; units are deterministic verbatim copies', async () => {
  const { frozen } = await fixture({ scenarios: 'all', arms: 'baseline,coop-c1' });
  const production = read(path.join(r.EXP, 'raw/production-nov-phishing.json'));
  for (const [index, scenario] of frozen.scenarios.entries()) {
    const matches = production.rooms.filter(s => s.room.title.startsWith(scenario.title));
    const original = matches.find(s => s.ai_config.prompt_config.detection_areas.some(k => k.includes('Observation task:'))) || matches[0];
    assert.ok(original.ai_config.prompt_config.detection_areas.some(k => k.includes('Observation task:')), 'every scenario has a structured room');
    assert.equal(scenario.source.room.id, original.room.id);
    assert.deepEqual(scenario.source.room.pre_populated_dialogue, original.room.pre_populated_dialogue);
    if (!scenario.holdout) continue;
    for (const arm of frozen.arms) assert.deepEqual(arm.rooms[index].prompt_config.detection_areas, original.ai_config.prompt_config.detection_areas);
    const units = s.unitsFor(frozen, scenario);
    assert.deepEqual(units, s.unitsFor(frozen, scenario));
    assert.equal(units.length, original.ai_config.prompt_config.detection_areas.length * 2);
    for (const [i, unit] of units.entries()) {
      assert.equal(unit.id, `X${Math.floor(i / 2) + 1}${i % 2 ? 'b' : 'o'}`);
      assert.ok(original.ai_config.prompt_config.detection_areas[Math.floor(i / 2)].includes(unit.text));
      assert.ok(unit.text.length);
    }
  }
});
test('cooperation arms reuse evidence outside classifier items and apply their exact tutor prompt edit', async () => {
  const { frozen, job } = await fixture({ arms: 'coop-c2' });
  const result = await s.simulateSession(frozen, job, fakeCall({ events: true, stopAt: 2 }).call, quiet);
  assert.equal(result.termination.reason, 'consolidation');
  for (const [index, tutor] of result.tutors.entries()) {
    const system = tutor.calls[0].request.messages[0].content;
    assert.ok(system.includes(r.progressFormats.evidence_v1(result.learners[index].after, result.learners[index].evidence)));
    assert.ok(system.includes('PRIVATE_EVIDENCE_SENTINEL'));
    assert.ok(system.includes(job.arm.arm.tutor_prompt_edits[0][1]));
  }
  for (const step of result.learners) for (const call of step.classification.calls) {
    const items = JSON.parse(call.request.messages[1].content).items;
    assert.ok(items.every(item => !('quote' in item) && !('note' in item) && !('evidence' in item)));
  }
});
test('blind export hides arm/persona/internals, shuffles deterministically, and includes units and learner IDs', async () => {
  const { options, dir, frozen } = await fixture({ scenarios: 'all', personas: 'P1,P2' });
  assert.throws(() => s.exportTranscripts(options), /Incomplete run/);
  await s.run({ ...options, 'num-workers': '2' }, fakeCall().call, quiet);
  const exported = s.exportTranscripts(options), key = read(exported.key);
  assert.equal(exported.transcripts, 10);
  assert.deepEqual(s.exportTranscripts(options), exported);
  const ordinaryOrder = s.jobsFor(frozen).map(job => path.relative(dir, s.sessionFile(dir, job)));
  assert.notDeepEqual(key.order.map(id => key.sessions[id].session), ordinaryOrder);
  for (const id of key.order) {
    assert.match(id, /^[0-9a-f]{16}$/);
    const text = fs.readFileSync(path.join(dir, 'blind', id + '.md'), 'utf8');
    assert.doesNotMatch(text, /baseline|coop-c1|P1|P2|PRIVATE_REASON_SENTINEL|PRIVATE_EVIDENCE_SENTINEL|pending|partially_covered/);
    assert.match(text, /\[LEARNER id=L001\]/); assert.match(text, /\[TUTOR\]/);
    assert.match(text, /What to notice:/); assert.match(text, /Behavior:/);
  }
  const holdouts = read(path.join(dir, 'holdout-units.json'));
  assert.deepEqual(Object.keys(holdouts), frozen.personas.holdout_scenarios);
  assert.ok(read(path.join(dir, 'ngram-overlap.json')).arms.baseline[3].total > 0);
  const file = path.join(dir, 'blind', key.order[0] + '.md');
  fs.writeFileSync(file, 'Previously distributed transcript');
  assert.throws(() => s.exportTranscripts(options), /Blind export drift/);
});
test('ngram overlap counts learner occurrences only, without crossing message or unit boundaries', () => {
  const result = s.ngramOverlap([
    { user_role: 'student', content: 'ALPHA beta gamma.' }, { user_role: 'student', content: 'alpha beta gamma' },
    { user_role: 'tutor', content: 'alpha beta gamma delta' }
  ], [{ text: 'alpha beta gamma' }, { text: 'delta' }]);
  assert.deepEqual(result[3], { matched: 2, total: 2, fraction: 1 });
  assert.deepEqual(result[4], { matched: 0, total: 0, fraction: null });
});
test('plain simulator transport omits JSON format and preserves raw HTTP failures', async () => {
  const originalFetch = global.fetch, originalKey = process.env.OAI_API_KEY, originalEndpoint = process.env.OAI_BASE_URL;
  process.env.OAI_API_KEY = 'test-only'; process.env.OAI_BASE_URL = 'https://example.invalid/v1/';
  try {
    let captured;
    global.fetch = async (url, options) => {
      captured = { url, request: JSON.parse(options.body) };
      return new Response('upstream unavailable', { status: 503 });
    };
    const result = await s.plainCall([{ role: 'user', content: 'hello' }], 'simulator', {
      model: 'different-model', target_temperature: 0.9, target_max_tokens: 300, target_enable_thinking: false, timeout_ms: 1000
    });
    assert.equal(captured.url, 'https://example.invalid/v1/chat/completions');
    assert.equal(captured.request.response_format, undefined);
    assert.equal(captured.request.temperature, 0.9); assert.equal(captured.request.enable_thinking, false);
    assert.equal(result.error, 'HTTP 503'); assert.equal(result.attempts[0].raw, 'upstream unavailable');
  } finally {
    global.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OAI_API_KEY; else process.env.OAI_API_KEY = originalKey;
    if (originalEndpoint === undefined) delete process.env.OAI_BASE_URL; else process.env.OAI_BASE_URL = originalEndpoint;
  }
});
