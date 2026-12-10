#!/usr/bin/env node
// audit_sim.cjs: verify journal/session provenance, mock-vs-HTTP counts, retained failures and blind exports on fabricated evidence.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { audit, auditJournal } = require('./audit_sim.cjs');
const { fingerprint, runDir } = require('./simulate.cjs');
const { exportBlind } = require('./labeling.cjs');
const { save } = require('./transport.cjs');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
function receipt(mode = 'dry-run') {
  const frozen = { fingerprint: 'a'.repeat(64), mode };
  const job = { arm: { id: 'v3-aligned' }, scenario: { title: 'Scenario' }, persona: 'P1', rep: 1 };
  const request = { messages: [{ role: 'user', content: 'alpha beta gamma' }], kind: 'simulator', settings: { model: 'mock' } };
  const result = { text: 'alpha beta gamma', attempts: [{ status: 200, mocked: true }] };
  const session = { provider_calls: [{ ...request, result }] };
  const journal = { identity: { frozen: frozen.fingerprint, arm: job.arm.id, scenario: job.scenario.title, persona: job.persona, repetition: job.rep },
    calls: [{ completed: true, request, request_sha256: sha(JSON.stringify(request)), result,
      attempts: [{ number: 1, completed_at: '2026-12-10T00:00:00Z', result }] }] };
  return { frozen, job, session, journal };
}
test('completed mocked journals prove zero HTTP attempts and preserve request/result identity', () => {
  const { frozen, job, session, journal } = receipt();
  assert.deepEqual(auditJournal(journal, session, frozen, job), { logical_calls: 1, transport_attempts: 1,
    mocked_transport_attempts: 1, recorded_http_attempts: 0, unknown_transport_attempts: 0, retry_attempts: 0 });
  const badIdentity = structuredClone(journal); badIdentity.identity.repetition = 2;
  assert.throws(() => auditJournal(badIdentity, session, frozen, job), /identity/);
  const badRequest = structuredClone(journal); badRequest.calls[0].request.messages[0].content = 'changed';
  assert.throws(() => auditJournal(badRequest, session, frozen, job), /receipt mismatch/);
  const missing = structuredClone(journal); missing.calls = [];
  assert.throws(() => auditJournal(missing, session, frozen, job), /count mismatch/);
});
test('dry-run rejects non-mock and unknown attempts while live audit records retries and uncertainty', () => {
  const { frozen, job, session, journal } = receipt();
  journal.calls[0].attempts.unshift({ number: 1, completed_at: '2026-12-10T00:00:00Z', result: { error: 'HTTP 429', attempts: [{ status: 429 }] } });
  journal.calls[0].attempts[1].number = 2;
  assert.throws(() => auditJournal(journal, session, frozen, job), /non-mock/);
  frozen.mode = 'live';
  const counts = auditJournal(journal, session, frozen, job);
  assert.equal(counts.recorded_http_attempts, 1); assert.equal(counts.retry_attempts, 1);
  journal.calls[0].attempts[0] = { number: 1, interrupted: true };
  assert.equal(auditJournal(journal, session, frozen, job).unknown_transport_attempts, 1);
  frozen.mode = 'dry-run'; assert.throws(() => auditJournal(journal, session, frozen, job), /unverified/);
});
test('reordered repair receipts match by request and result with one consumed occurrence each', () => {
  const { frozen, job, session, journal } = receipt();
  const second = structuredClone(journal.calls[0]);
  second.result.text = 'another mocked result';
  second.attempts[0].result = second.result;
  journal.calls.push(second);
  session.provider_calls.unshift({ ...structuredClone(second.request), result: structuredClone(second.result) });
  assert.equal(auditJournal(journal, session, frozen, job).logical_calls, 2);
  session.provider_calls[1] = structuredClone(session.provider_calls[0]);
  assert.throws(() => auditJournal(journal, session, frozen, job), /receipt mismatch/);
  session.provider_calls[1] = { ...structuredClone(journal.calls[0].request), result: structuredClone(journal.calls[0].result) };
  session.provider_calls[0].messages[0].content = 'changed request';
  assert.throws(() => auditJournal(journal, session, frozen, job), /receipt mismatch/);
});
function cohort() {
  const id = 'test-audit-' + crypto.randomUUID(), run = runDir(id);
  const arms = ['v2-current', 'v3-current', 'v2-aligned', 'v3-aligned'].map(id => ({ id,
    kp_version: id.startsWith('v2') ? 'kp-v2-2026-12-07' : 'kp-v3-2026-12-10', prompt_variant: id.split('-')[1],
    prompt_hashes: { classifier: 'b'.repeat(64), tutor_source: 'c'.repeat(64) }, rooms: [{}] }));
  const frozen = { run_id: id, mode: 'dry-run', runtime: { node: process.version }, artifacts: [], sources: [],
    arms, scenarios: [{ title: 'Scenario', slug: 'scenario' }], selection: { personas: ['P1'], reps: 1 },
    settings: { blind_seed: 7 }, meaning_units: { scenarios: { Scenario: [{ id: 'U1', component: 'understanding', text: 'alpha beta gamma' }] } } };
  frozen.fingerprint = fingerprint(frozen); save(path.join(run, 'frozen.json'), frozen);
  for (const arm of arms) {
    const data = receipt(); data.journal.identity.frozen = frozen.fingerprint; data.journal.identity.arm = arm.id;
    const isError = arm.id === 'v2-current';
    const session = { ...data.session, mode: frozen.mode, frozen_sha256: frozen.fingerprint, arm: arm.id,
      scenario: 'Scenario', persona: 'P1', repetition: 1, kp_version: arm.kp_version, prompt_variant: arm.prompt_variant,
      prompt_hashes: arm.prompt_hashes, completed: true, started_at: '2026-12-10T00:00:00Z', completed_at: '2026-12-10T00:00:01Z',
      post: 'Public post', learners: [{ message_id: 'L001' }], tutors: [], final_items: [{ status: 'pending' }],
      transcript: [{ id: 'L001', user_role: 'student', content: 'alpha beta gamma' }],
      termination: isError ? { reason: 'error', phase: 'tutor', error: 'fabricated failure' } : { reason: 'truncation' } };
    const file = path.join(run, arm.id, 'scenario/P1-rep1.json'); save(file, session); save(file + '.calls.json', data.journal);
  }
  exportBlind(run);
  return { run, frozen };
}
test('whole-cohort audit retains failures, writes local hash evidence and detects blind/session tampering', () => {
  const { run } = cohort();
  const result = audit(run);
  assert.equal(result.scheduled_sessions, 4); assert.equal(result.verified_sessions, 4);
  assert.equal(result.by_arm['v2-current'].error, 1);
  assert.equal(result.transport.mocked_transport_attempts, 4); assert.equal(result.transport.recorded_http_attempts, 0);
  assert.equal(result.ngram_overlap['v3-aligned'][3].fraction, 1);
  const manifest = JSON.parse(fs.readFileSync(path.join(run, 'audit-manifest.json')));
  assert.equal(manifest.files.filter(f => f.path.endsWith('.calls.json')).length, 4);
  const key = JSON.parse(fs.readFileSync(path.join(run, 'blind-key.json')));
  fs.appendFileSync(path.join(run, 'blind', key.order[0] + '.md'), 'changed');
  assert.throws(() => audit(run), /hash mismatch/);
});
