#!/usr/bin/env node
// Tests tutor-prompt-replay.cjs: exact paired production inputs, repair behavior, isolated blind exports and failure-aware resume.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const harness = require('./tutor-prompt-replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const decision = { reason: 'Fixture evidence.', decision: { guard_mode: false, instruction: 'scaffolding' }, response: 'Fixture question?' };
function response(text = JSON.stringify(decision), finish_reason = 'stop') { return { text, payload: { choices: [{ message: { content: text }, finish_reason }] } }; }
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value)); };
const source = read(path.join(__dirname, 'raw/tutor-04/frozen.json'));
const replacement = harness.planReplacement(fs.readFileSync(path.join(__dirname, 'TUTOR-CANDIDATE-01.md'), 'utf8'));
function smallSource() {
  const id = source.jobs.find(j => j.arm === 'candidate').case_id;
  const result = structuredClone(source); result.jobs = result.jobs.filter(j => j.case_id === id);
  for (const job of result.jobs) { job.evaluator_only.expected = 'GOLD_SENTINEL'; job.evaluator_only.partition = 'PARTITION_SENTINEL'; job.evaluator_only.history[0].gold = 'GOLD_SENTINEL'; }
  return result;
}
let built;
async function fixture() {
  built ||= harness.buildComparison(smallSource(), replacement, 1);
  const data = structuredClone(await built);
  const frozen = { runtime: process.version, settings: source.settings, replacement, artifacts: [], dependencies: [], source_receipts: [], ...data,
    executable_jobs: 6, reconstruction_gap_jobs: 12, planned_jobs: 18, reconstruction_gaps: source.gaps };
  frozen.fingerprint = legacy.sha(frozen); return frozen;
}
test('plan parsing and replacement require one exact section-5 edit and preserve all other bytes', () => {
  assert.throws(() => harness.planReplacement('No JSON'), /exactly one/);
  assert.throws(() => harness.planReplacement('```json\n{"old":"same","new":"same"}\n```'), /distinct/);
  const text = 'Prefix\n5. TARGET SELECTION AND CONTINUATION\nold paragraph\nOther paragraph\n6. EVIDENCE AND COMPLETION\nSuffix';
  assert.equal(harness.replacePolicy(text, { old: 'old paragraph', new: 'new paragraph' }), text.replace('old paragraph', 'new paragraph'));
  assert.throws(() => harness.replacePolicy(text, { old: 'Suffix', new: 'Changed' }), /section 5/);
  assert.throws(() => harness.replacePolicy(text + '\nold paragraph', { old: 'old paragraph', new: 'new' }), /exactly once/);
});
test('comparison selects exactly three candidate repetitions and rejects missing or duplicate source jobs', async () => {
  const bad = smallSource(); bad.jobs = bad.jobs.filter(j => !(j.arm === 'candidate' && j.repetition === 2));
  await assert.rejects(harness.buildComparison(bad, replacement, 1), /Incomplete/);
  const duplicate = smallSource(), jobs = duplicate.jobs.filter(j => j.arm === 'candidate'); jobs[2].repetition = jobs[1].repetition;
  await assert.rejects(harness.buildComparison(duplicate, replacement, 1), /repetition identity/);
  const gap = smallSource(); gap.job_gaps.push({ arm: 'candidate' });
  await assert.rejects(harness.buildComparison(gap, replacement, 1), /Incomplete/);
});
test('real normal tutor adapter changes only the frozen section-5 paragraph between paired requests', async () => {
  const f = await fixture(), baseline = f.jobs[0], candidate = f.jobs[1];
  assert.equal(baseline.arm, 'baseline'); assert.equal(candidate.arm, 'candidate');
  assert.equal(baseline.input_sha256, candidate.input_sha256);
  assert.deepEqual(baseline.room, candidate.room); assert.deepEqual(baseline.items, candidate.items);
  assert.equal(candidate.expected_messages[0].content, harness.replacePolicy(baseline.expected_messages[0].content, replacement));
  assert.deepEqual(candidate.expected_messages[1], baseline.expected_messages[1]);
  const seen = [];
  for (const job of [baseline, candidate]) {
    const result = await harness.execute(f, job, async (messages, kind, settings) => {
      seen.push(messages); assert.equal(kind, 'target'); assert.equal(settings.model, 'qwen3.8-flash');
      assert.equal(settings.target_temperature, 0.3); assert.equal(settings.target_max_tokens, 600); assert.equal(settings.target_enable_thinking, false);
      assert.equal(JSON.stringify(messages).includes('GOLD_SENTINEL'), false); assert.equal(JSON.stringify(messages).includes('PARTITION_SENTINEL'), false);
      return response();
    });
    assert.equal(result.error, null); assert.equal(result.request_fidelity, true); assert.deepEqual(result.parsed, decision);
    harness.validateReceipt(result, f, job);
  }
  assert.equal(seen[1][0].content, harness.replacePolicy(seen[0][0].content, replacement));
  assert.deepEqual(seen[1][1], seen[0][1]);
});
test('actual production format repairs preserve the candidate edit and retain both raw calls', async () => {
  const f = await fixture(), job = f.jobs[1];
  for (const invalid of [response('invalid'), response(JSON.stringify(decision), 'length')]) {
    let calls = 0;
    const result = await harness.execute(f, job, async messages => {
      assert.equal(messages[0].content, job.expected_messages[0].content);
      return ++calls === 1 ? invalid : response();
    });
    assert.equal(calls, 2); assert.equal(result.provider_io.length, 2); assert.equal(result.calls.length, 2);
    assert.equal(result.error, null); assert.deepEqual(result.parsed, decision);
  }
});
test('transport failures and altered exact requests remain failed receipts', async () => {
  const f = await fixture(), job = f.jobs[0];
  const failed = await harness.execute(f, job, async () => { throw new Error('Injected transport failure'); });
  assert.equal(failed.error, 'Injected transport failure'); assert.equal(failed.provider_io[0].error, 'Injected transport failure'); assert.equal(failed.parsed, null);
  const changed = structuredClone(job); changed.expected_messages[1].content += 'unexpected';
  let calls = 0;
  const mismatch = await harness.execute(f, changed, async () => { calls++; return response(); });
  assert.equal(calls, 0); assert.match(mismatch.error, /differs from frozen/);
  const settings = structuredClone(f); settings.settings.tutor.max_tokens = 333;
  const drift = await harness.execute(settings, job, async () => response());
  assert.equal(drift.request_fidelity, false); assert.equal(drift.error, 'TUTOR_REQUEST_SETTINGS_DRIFT');
});
test('blind export includes missing and failed slots while excluding labels, progress and source job identity', async () => {
  const f = await fixture(), job = f.jobs[0], receipt = await harness.execute(f, job, async () => ({ error: 'Outage' }));
  const result = harness.blindRows(f, new Map([[`${job.arm}/${job.repetition}/${job.case_id}`, receipt]]));
  assert.equal(result.rows.length, 6); assert.equal(result.missing_count, 5); assert.equal(result.failed_count, 1);
  assert.equal(new Set(result.rows.map(r => r.id)).size, 6);
  for (const row of result.rows) for (const key of ['case_id', 'arm', 'repetition', 'items', 'expected', 'expected_messages', 'system_prompt', 'evaluator_only']) assert.equal(Object.hasOwn(row, key), false);
  assert.ok(!JSON.stringify(result.rows).includes('GOLD_SENTINEL')); assert.ok(!JSON.stringify(result.rows).includes('PARTITION_SENTINEL'));
  assert.ok(!JSON.stringify(result.rows).includes(job.case_id));
  assert.equal(result.key.find(k => k.receipt_sha256).case_id, job.case_id);
});
test('disk run resumes failures with no new calls, verifies hashes, and preserves denominator gaps', async () => {
  const f = await fixture(), dir = fs.mkdtempSync(path.join(__dirname, 'raw/test-tutor-prompt-')), frozenFile = path.join(dir, 'frozen.json');
  write(frozenFile, f); let calls = 0;
  const options = { frozen: frozenFile, 'num-workers': '2' };
  const first = await harness.run(options, async () => { calls++; return { error: 'Outage' }; }, () => {});
  assert.equal(first.jobs, 6); assert.equal(calls, 6);
  const resumed = await harness.run(options, async () => { throw new Error('Must not call'); }, () => {});
  assert.equal(resumed.reused, 6);
  const out = path.join(dir, 'blind.json'), key = path.join(dir, 'key.json');
  harness.blind({ frozen: frozenFile, out, key });
  const blind = read(out); assert.equal(blind.planned_jobs, blind.cases.length + blind.reconstruction_gap_jobs);
  assert.equal(blind.failed_count, 6); assert.equal(blind.missing_count, 0);
  assert.throws(() => harness.blind({ frozen: frozenFile, out, key }), /distinct new files/);
  const job = f.jobs[0], file = path.join(dir, job.arm, `rep${job.repetition}`, job.case_id + '.json'), changed = read(file); changed.error = 'Altered'; write(file, changed);
  await assert.rejects(harness.run(options, async () => response(), () => {}), /Receipt hash mismatch/);
  assert.throws(() => harness.blind({ frozen: frozenFile, out: path.join(dir, 'another.json'), key: path.join(dir, 'another-key.json') }), /Receipt hash mismatch/);
});
