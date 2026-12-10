#!/usr/bin/env node
// simulate.cjs: verify factorial requests, version provenance, closed-loop receipts and failure retention without network.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const s = require('./simulate.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
global.fetch = async () => { throw new Error('Network disabled in tests'); };
test('four arms freeze the requested factors, three votes, hashes and models', async () => {
  const options = { 'run-id': 'test-factors-' + crypto.randomUUID(), personas: 'P1', reps: 1, mode: 'dry-run' };
  const frozen = await s.freeze(options);
  assert.equal(legacy.jobsFor(frozen).length, 12); s.validateFrozen(frozen);
  assert.equal(frozen.settings.max_learner_turns, 14);
  const outputs = [];
  for (const arm of frozen.arms) {
    const job = legacy.jobsFor(frozen).find(j => j.arm.id === arm.id), seen = [];
    const result = await legacy.simulateSession({ ...frozen, edge_snapshot: arm.edge_snapshot }, job, async (...args) => { seen.push(args); return s.fakeCall(...args); }, () => {});
    assert.equal(result.termination.reason, 'consolidation'); assert.equal(result.provider_calls.length, 5);
    const classifier = result.learners[0].classification.calls;
    assert.equal(classifier.length, 3);
    assert.deepEqual(JSON.parse(classifier[0].request.messages[1].content).items.map(i => i.area_text), arm.arm.kps['Location Sharing']);
    assert.ok(seen.every(call => call[2].model === (call[1] === 'simulator' ? 'deepseek-v4.1-flash' : 'qwen3.8-flash')));
    assert.equal(arm.kp_version, arm.id.startsWith('v2') ? 'kp-v2-2026-12-07' : 'kp-v3-2026-12-10');
    assert.match(arm.prompt_hashes.classifier, /^[a-f0-9]{64}$/);
    const prompt = read(path.join(s.EXP, arm.arm.prompt_file));
    for (const edit of prompt.tutor_prompt_edits) assert.ok(result.tutors[0].calls[0].request.messages[0].content.includes(edit[1]));
    outputs.push({ arm: arm.id, classifier: classifier[0].request.messages[0].content });
  }
  assert.equal(outputs[0].classifier, outputs[1].classifier);
  assert.equal(outputs[2].classifier, outputs[3].classifier);
  assert.notEqual(outputs[0].classifier, outputs[2].classifier);
  const corrupt = structuredClone(frozen); corrupt.arms[0].kp_version = 'changed';
  assert.throws(() => s.validateFrozen(corrupt), /corruption/);
});
test('run preserves failed sessions, resumes without calls and records visible final response', async () => {
  const options = { 'run-id': 'test-resume-' + crypto.randomUUID(), personas: 'P1', reps: 1, mode: 'dry-run', 'num-workers': 2 };
  const frozen = await s.freeze(options); let calls = 0;
  const result = await s.run(options, async (...args) => { calls++; return s.fakeCall(...args); }, () => {});
  assert.equal(result.jobs, 12); assert.equal(result.errors, 0); assert.ok(result.peak_provider_concurrency <= 2); assert.equal(calls, 60);
  const resumed = await s.run(options, async () => assert.fail('completed resume must not call'), () => {});
  assert.equal(resumed.skipped, 12);
  const file = legacy.sessionFile(s.runDir(options['run-id']), legacy.jobsFor(frozen)[0]), receipt = read(file);
  assert.equal(receipt.kp_version, 'kp-v2-2026-12-07'); assert.equal(receipt.declared_consolidation, true);
  assert.equal(receipt.visible_final_action.text, receipt.transcript.at(-1).content);
  assert.equal(receipt.visible_final_action.annotation, null);
  receipt.completed = false; require('./transport.cjs').save(file, receipt);
  const recovered = await s.run(options, async () => assert.fail('durable per-call resume must not call'), () => {});
  assert.equal(recovered.skipped, 11); assert.equal(read(file).completed, true);
  const failures = { 'run-id': 'test-errors-' + crypto.randomUUID(), arms: 'v2-current', personas: 'P1', reps: 1, mode: 'dry-run' };
  await s.freeze(failures);
  const failed = await s.run(failures, async () => ({ error: 'HTTP 401', attempts: [{ status: 401 }] }), () => {});
  assert.equal(failed.jobs, 3); assert.equal(failed.errors, 3);
  const retained = await s.run(failures, async () => assert.fail('failed receipt must be retained'), () => {});
  assert.equal(retained.skipped, 3); assert.equal(retained.errors, 3);
});
test('run identifiers and selections reject unsafe or duplicate paths', async () => {
  assert.throws(() => s.runDir('../escape'), /Invalid/);
  await assert.rejects(s.freeze({ 'run-id': 'bad', arms: 'v2-current,v2-current' }), /Invalid arms/);
  await assert.rejects(s.freeze({ 'run-id': 'bad', personas: 'P6' }), /Invalid personas/);
  assert.equal(r.sha('provenance').length, 64);
});
