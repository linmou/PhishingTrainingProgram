#!/usr/bin/env node
// question_probe.cjs: verify product context, the single changed factor, fixed horizon, blind transport, checkpoints, cohort, resume, and exports without network.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const q = require('./question_probe.cjs');
const r = require('./replay.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const reply = (text, finish = 'stop') => ({ text, payload: { choices: [{ finish_reason: finish, message: { content: text } }] } });
const quiet = () => {};
const output = (instruction = 'scaffolding', response = 'What would you do?  ') => ({ reason: 'PRIVATE_REASON_SENTINEL', decision: { guard_mode: false, instruction }, response });
let fixturePromise;
function fixture() {
  fixturePromise ||= (async () => {
    const options = { 'run-id': 'test-question-' + crypto.randomUUID(), 'num-workers': '6' };
    const frozen = await q.freeze(options);
    return { options, frozen, dir: q.runDir(options), jobs: q.jobsFor(frozen) };
  })();
  return fixturePromise;
}
function fakeCall(instruction, text) {
  const seen = [];
  return { seen, invoke: async (messages, kind, settings) => {
    seen.push({ messages: structuredClone(messages), kind, settings });
    return kind === 'simulator' ? reply('I would ask first.') : reply(JSON.stringify(output(instruction, text)));
  } };
}
test('freeze has the exact paired cohort, refuses replacement, and catches corruption and source drift', async () => {
  const { options, frozen, jobs } = await fixture();
  assert.equal(jobs.length, 72); assert.equal(new Set(jobs.map(j => j.id)).size, 72);
  for (const c of frozen.cases) for (const p of c.profiles) for (const a of frozen.arms)
    assert.equal(jobs.filter(j => j.case.id === c.id && j.profile.id === p.id && j.arm.id === a.id).length, 3);
  q.validateFrozen(frozen);
  await assert.rejects(q.freeze(options), /overwrite/);
  const corrupt = structuredClone(frozen); corrupt.cases[0].history[0].content += 'changed';
  assert.throws(() => q.validateFrozen(corrupt), /corruption/);
  const drift = structuredClone(frozen); drift.sources[0].sha256 = 'bad'; delete drift.fingerprint; drift.fingerprint = r.sha(drift);
  assert.throws(() => q.validateFrozen(drift), /source drift/);
  const cohort = structuredClone(frozen); cohort.jobs.pop(); delete cohort.fingerprint; cohort.fingerprint = r.sha(cohort);
  assert.throws(() => q.validateFrozen(cohort), /cohort drift/);
});
test('Q2 freezes a fresh 72-job baseline pair plus its design and rejects candidate drift', async () => {
  const options = { 'run-id': 'test-question-q2-' + crypto.randomUUID(), candidate: 'question-q2' };
  const frozen = await q.freeze(options); q.validateFrozen(frozen);
  assert.deepEqual(frozen.selection.arms, ['baseline', 'question-q2']);
  assert.equal(frozen.jobs.length, 72);
  assert.equal(frozen.jobs.filter(j => j.arm === 'baseline').length, 36);
  assert.ok(frozen.sources.some(s => s.path.endsWith('/QUESTION-PROBE-Q2.md')));
  assert.ok(frozen.sources.some(s => s.path.endsWith('/QUESTION-PROBE.md')));
  assert.ok(frozen.sources.some(s => s.path.endsWith('/QUESTION-JUDGING.md')));
  await assert.rejects(q.run({ ...options, candidate: 'question-q1' }, fakeCall().invoke, quiet), /candidate drift/);
  const jobs = q.jobsFor(frozen), a = fakeCall(), b = fakeCall();
  await q.probe(frozen, jobs[0], a.invoke);
  await q.probe(frozen, jobs.find(j => j.arm.id === 'question-q2'), b.invoke);
  const [before, after] = frozen.arms[1].arm.tutor_prompt_edits[0];
  assert.deepEqual(a.seen[0].messages.map((m, i) => i === 0 ? { ...m, content: m.content.replace(before, after) } : m), b.seen[0].messages);
  await assert.rejects(q.freeze({ 'run-id': 'test-invalid-' + crypto.randomUUID(), candidate: 'other' }), /candidate must/);
});
test('production tutor sees full post, anchor, baseline KPs and shared target; only one prompt span differs', async () => {
  const { frozen, jobs } = await fixture(), baseline = jobs[0];
  const candidate = jobs.find(j => j.arm.id !== baseline.arm.id && j.case.id === baseline.case.id && j.profile.id === baseline.profile.id && j.rep === baseline.rep);
  const a = fakeCall(), b = fakeCall();
  const first = await q.probe(frozen, baseline, a.invoke), second = await q.probe(frozen, candidate, b.invoke);
  assert.equal(first.error, null); assert.equal(second.error, null);
  assert.deepEqual(a.seen.map(x => x.kind), ['target', 'simulator']);
  assert.equal(a.seen[0].settings.model, 'qwen3.8-flash');
  assert.equal(a.seen[0].settings.target_temperature, baseline.arm.settings.tutor.temperature);
  const tutorText = a.seen[0].messages.map(m => m.content).join('\n');
  assert.ok(tutorText.includes(baseline.case.selected_task));
  for (const kp of baseline.arm.arm.kps[baseline.case.scenario]) assert.ok(tutorText.includes(kp));
  for (const turn of baseline.case.history) assert.ok(tutorText.includes(turn.content));
  assert.ok(tutorText.includes(frozen.scenarios.find(s => s.title === baseline.case.scenario).source.room.description));
  const [old, replacement] = candidate.arm.arm.tutor_prompt_edits[0];
  assert.equal(a.seen[0].messages[0].content.split(old).length, 2);
  assert.deepEqual(a.seen[0].messages.map((m, i) => i === 0 ? { ...m, content: m.content.replace(old, replacement) } : m), b.seen[0].messages);
  assert.deepEqual(first.items, second.items);
  for (const item of first.items) assert.equal(item.understanding_level, item.status === 'partially_covered' ? 'basic' : 'none');
  assert.equal(first.question, 'What would you do?  ');
});
test('simulator gets only lay facts and visible text and remains blind to target and tutor decision', async () => {
  const { frozen, jobs } = await fixture(), job = jobs[0], fake = fakeCall();
  const result = await q.probe(frozen, job, fake.invoke);
  const simulator = fake.seen[1], text = JSON.stringify(simulator.messages);
  assert.ok(text.includes(job.profile.card));
  assert.doesNotMatch(text, /PRIVATE_REASON_SENTINEL|known_units|selected_task|partially_covered|question-q1|baseline_kps/);
  for (const kp of job.arm.arm.kps[job.case.scenario]) assert.ok(simulator.messages.every(m => !m.content.includes(kp)));
  assert.ok(simulator.messages.every(m => !m.content.includes(job.case.selected_task)));
  assert.equal(simulator.settings.model, 'deepseek-v4.1-flash');
  assert.equal(simulator.settings.target_temperature, 0.9); assert.equal(simulator.settings.target_max_tokens, 300);
  assert.equal(simulator.messages[1].content, [...job.case.history.map(m => `${m.role === 'student' ? 'You' : 'Tutor'}: ${m.content}`), 'Tutor: ' + result.question].join('\n'));
});
test('consolidation and question-free tutor responses still receive exactly one learner reply', async () => {
  const { frozen, jobs } = await fixture();
  for (const instruction of ['consolidation', 'scaffolding']) {
    const fake = fakeCall(instruction, 'Thanks for sharing that.');
    const result = await q.probe(frozen, jobs[0], fake.invoke);
    assert.equal(result.error, null); assert.equal(result.tutor.parsed.decision.instruction, instruction);
    assert.equal(result.question, 'Thanks for sharing that.'); assert.equal(result.answer, 'I would ask first.');
    assert.deepEqual(fake.seen.map(c => c.kind), ['target', 'simulator']);
  }
});
test('failed and truncated transports retain all input/output checkpoints without fabricating replies', async () => {
  const { frozen, jobs } = await fixture();
  for (const mode of ['throw', 'truncated', 'empty']) {
    const snapshots = [], fake = fakeCall();
    const result = await q.probe(frozen, jobs[0], async (...args) => {
      if (args[1] !== 'simulator') return fake.invoke(...args);
      if (mode === 'throw') throw new Error('network failure');
      return mode === 'truncated' ? reply('partial', 'length') : reply('');
    }, current => snapshots.push(structuredClone(current)));
    assert.equal(result.completed, true); assert.equal(result.error.phase, 'simulator');
    assert.equal(result.answer, undefined); assert.equal(result.calls.length, 2);
    assert.ok(result.calls.every(c => c.messages.length && c.result && c.completed_at));
    assert.ok(snapshots.some(s => s.calls.at(-1)?.result === undefined));
    assert.equal(snapshots.at(-1).completed, true);
  }
});
test('concurrent jobs resume interrupted evidence, retain failures, and export exactly the blind cohort', async () => {
  const { options, frozen, jobs, dir } = await fixture();
  const jobFile = path.join(dir, 'jobs', jobs[0].id + '.json'); fs.mkdirSync(path.dirname(jobFile), { recursive: true });
  await q.probe(frozen, jobs[0], fakeCall().invoke, current => {
    if (!current.completed) fs.writeFileSync(jobFile, JSON.stringify(current));
  });
  let calls = 0, active = 0, maxActive = 0;
  const fake = fakeCall();
  const first = await q.run(options, async (...args) => {
    const ordinal = ++calls; active++; maxActive = Math.max(maxActive, active);
    await new Promise(resolve => setImmediate(resolve)); active--;
    if (ordinal === 1) throw new Error('retained error');
    return fake.invoke(...args);
  }, quiet);
  assert.equal(first.jobs, 72); assert.equal(first.errors, 1); assert.ok(maxActive > 1 && maxActive <= 6);
  assert.ok(fs.readdirSync(path.dirname(jobFile)).some(name => name.includes('.interrupted-')));
  const beforeResume = calls;
  const second = await q.run(options, async () => { calls++; throw new Error('must not call'); }, quiet);
  assert.equal(second.skipped, 72); assert.equal(second.errors, 1); assert.equal(calls, beforeResume);
  const exported = q.exportTranscripts(options); assert.equal(exported.exported, 72); assert.equal(exported.missing, 0);
  assert.equal(exported.output, path.join(dir, 'blind'));
  const blind = read(path.join(exported.output, 'blind-transcripts.json')), key = read(path.join(dir, 'blind-key.json'));
  assert.equal(new Set(blind.transcripts.map(t => t.id)).size, 72); assert.equal(key.key.length, 72);
  assert.doesNotMatch(JSON.stringify(blind), /PRIVATE_REASON_SENTINEL|known_units|profile_id|job_id|baseline_kps|question-q1/);
  assert.ok(blind.transcripts.every(t => t.target_meaning && t.history.length && Object.hasOwn(t, 'learner_reply')));
  const firstOrder = blind.transcripts.map(t => t.id); q.exportTranscripts(options);
  assert.deepEqual(read(path.join(exported.output, 'blind-transcripts.json')).transcripts.map(t => t.id), firstOrder);
  const damaged = read(jobFile); damaged.job_id = 'wrong'; fs.writeFileSync(jobFile, JSON.stringify(damaged));
  await assert.rejects(q.run(options, fake.invoke, quiet), /resume evidence/);
});
