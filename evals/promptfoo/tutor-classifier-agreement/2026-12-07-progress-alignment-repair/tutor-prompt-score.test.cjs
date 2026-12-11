#!/usr/bin/env node
// Tests tutor-prompt-score.cjs paired identity, denominators, unavailable/error handling and H7 arithmetic using synthetic structural fixtures.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { adapt } = require('./tutor-prompt-score.cjs');
const { hash } = require('./tutor-score.cjs');
const metrics = () => Object.fromEntries(['TD-CREDIT', 'TD-CONTINUE', 'TD-CONSOLIDATE'].map(n => [n, { applicable: true, status: 'pass' }]));
function fixture() {
  const cases = [], keys = [], jobs = [], groups = [], judged = [];
  let serial = 0;
  for (let c = 0; c < 19; c++) {
    const context = { number: c }, kps = ['configured'], learner_evidence = {}, responses = [], judgments = [];
    for (const arm of ['baseline', 'candidate']) for (const repetition of [1, 2, 3]) {
      const id = `00000000-0000-4000-8000-${String(++serial).padStart(12, '0')}`;
      const response = { response: 'structural fixture' };
      cases.push({ id, context, kps, learner_evidence, response, error: null, available: true });
      keys.push({ id, case_id: `case-${c}`, arm, repetition }); jobs.push({ case_id: `case-${c}`, arm, repetition });
      responses.push({ id, response, error: null }); judgments.push({ id, metrics: metrics() });
    }
    groups.push({ id: `group-${c}`, context, kps, learner_evidence, responses });
    judged.push({ id: `group-${c}`, judgments });
  }
  return { blindHash: 'source', groupsHash: 'group-source', blind: { fingerprint: 'fixed', planned_jobs: 126, executable_jobs: 114, reconstruction_gap_jobs: 12, missing_count: 0, failed_count: 0, cases },
    key: { fingerprint: 'fixed', key: keys, reconstruction_gaps: [{ case_id: 'gap-1' }, { case_id: 'gap-2' }] },
    frozen: { fingerprint: 'fixed', executable_jobs: 114, planned_jobs: 126, reconstruction_gap_jobs: 12, jobs },
    groups: { source_sha256: 'source', rubric: 'rubric', groups }, judgments: { source_sha256: 'group-source', rubric: 'rubric', model: {}, groups: judged } };
}
test('preserves 126 slots and 57 matched pairs; no improvement is not H7 support', () => {
  const r = adapt(fixture()); assert.equal(r.coverage.planned, 126); assert.equal(r.coverage.matched_generated_pairs, 57);
  assert.equal(r.summaries.baseline.all_applicable_pass, 57); assert.equal(r.h7.supported, false);
});
test('counts continuation improvement and rejects any credit regression', () => {
  const x = fixture(); x.judgments.groups[0].judgments[0].metrics['TD-CONTINUE'].status = 'fail';
  assert.equal(adapt(x).h7.supported, true);
  x.judgments.groups[0].judgments[3].metrics['TD-CREDIT'].status = 'fail';
  const r = adapt(x); assert.equal(r.h7.credit_regressions, 1); assert.equal(r.h7.supported, false);
});
test('pending applicable judgment never supports H7', () => {
  const x = fixture(); x.judgments.groups[0].judgments[0].metrics['TD-CONTINUE'].status = 'fail';
  x.judgments.groups[1].judgments[0].metrics['TD-CREDIT'].status = 'missing';
  assert.equal(adapt(x).h7.supported, false);
});
test('inapplicable metrics count as NA', () => {
  const x = fixture(); for (const j of x.judgments.groups[0].judgments) j.metrics['TD-CONTINUE'] = { applicable: false, status: null };
  assert.equal(adapt(x).summaries.pooled.metrics['TD-CONTINUE'].not_applicable, 6);
});
test('rejects source mismatch and duplicate key', () => {
  const x = fixture(); x.groups.source_sha256 = 'wrong'; assert.throws(() => adapt(x), /hash mismatch/);
  const y = fixture(); y.key.key[1].id = y.key.key[0].id; assert.throws(() => adapt(y), /Duplicate/);
});
test('target failures remain in denominator and cannot receive semantic passes', () => {
  const x = fixture(); x.blind.failed_count = 1; x.blind.cases[0].error = 'INVALID';
  x.groups.groups[0].responses[0].error = 'INVALID';
  assert.throws(() => adapt(x), /Invalid target/);
  for (const m of Object.values(x.judgments.groups[0].judgments[0].metrics)) m.status = 'error';
  const r = adapt(x); assert.equal(r.coverage.generated, 114); assert.equal(r.summaries.pooled.metrics['TD-CREDIT'].error, 1); assert.equal(r.h7.supported, false);
});
test('judge error on a valid response blocks H7 even with net continuation gains', () => {
  const x = fixture(); x.judgments.groups[0].judgments[0].metrics['TD-CONTINUE'].status = 'fail';
  x.judgments.groups[1].judgments[0].metrics['TD-CREDIT'].status = 'error';
  const r = adapt(x); assert.equal(r.h7.all_semantics_resolved, false); assert.equal(r.h7.supported, false);
  assert.equal(r.unresolved_metrics[0].status, 'error');
});
test('rejects group error metadata mismatch', () => {
  const x = fixture(); x.groups.groups[0].responses[0].error = 'invented';
  assert.throws(() => adapt(x), /Group error/);
});
test('incomplete generation fails explicitly instead of dropping slots', () => {
  const x = fixture(); x.blind.missing_count = 1; assert.throws(() => adapt(x), /Incomplete generation/);
});
test('verifies two-stage byte hashes while preserving original judgment source', () => {
  const x = fixture();
  const blindBytes = Buffer.from(JSON.stringify(x.blind)); x.blindHash = hash(blindBytes);
  x.groups.source_sha256 = x.blindHash;
  const groupBytes = Buffer.from(JSON.stringify(x.groups)); x.groupsHash = hash(groupBytes);
  x.judgments.source_sha256 = x.groupsHash;
  const original = JSON.stringify(x.judgments);
  const r = adapt(x);
  assert.equal(r.judgment_source_translation.recorded_group_package_sha256, hash(groupBytes));
  assert.equal(JSON.stringify(x.judgments), original);
  x.groupsHash = hash(Buffer.concat([groupBytes, Buffer.from(' ')]));
  assert.throws(() => adapt(x), /grouped-package hash/);
});
