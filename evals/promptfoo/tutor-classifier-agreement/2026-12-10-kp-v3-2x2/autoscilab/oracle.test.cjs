#!/usr/bin/env node
// autoscilab/oracle.cjs: verify factorial selection, complete-result validation, finite metrics and inert repetition requests.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { armFor, observe, repetitionRequest } = require('./oracle.cjs');
const inputs = { kp_version: 'v3', prompt_alignment: 'aligned' };
function fixture() {
  return { schema: 'kp-v3-scores/1', frozen_sha256: 'a'.repeat(64), gold_freeze_sha256: 'b'.repeat(64),
    sessions: [{ arm: 'v3-aligned' }, { arm: 'v3-aligned' }], by_arm: { 'v3-aligned': {
      sessions: 2, error_sessions: 1, classifier: { state_accuracy: .5, macro_f1: .4, false_covered: 1, missed_covered: 2, denominator: 10 },
      tutor: { state_accuracy: .4, macro_f1: .3, claim_coverage: .6 }, agreement: { disagreement_rate: .2, coverage: .6 },
      d1_per_consolidation: 1, premature_per_consolidation: 2, unit_coverage_fraction: .7, mean_turns: 8 } } };
}
test('all factor levels map to their arm and undeclared inputs fail', () => {
  for (const kp_version of ['v2', 'v3']) for (const prompt_alignment of ['current', 'aligned']) {
    assert.equal(armFor({ kp_version, prompt_alignment }), `${kp_version}-${prompt_alignment}`);
  }
  for (const value of [{}, { ...inputs, extra: true }, { ...inputs, kp_version: 'v1' }]) assert.throws(() => armFor(value));
});
test('the oracle exposes exactly the declared finite observables from completed gold', () => {
  const result = observe(fixture(), inputs);
  const environment = JSON.parse(fs.readFileSync(path.join(__dirname, 'environment.json')));
  assert.deepEqual(Object.keys(result.observables).sort(), environment.observables.map(o => o.name).sort());
  assert.equal(result.observables.failure_rate, .5);
  assert.equal(result.observables.classifier_false_covered, .1);
  assert.equal(result.observables.classifier_missed_covered, .2);
  assert.equal(result.observables.tutor_claim_coverage, .6);
});
test('missing, unadjudicated, empty and undefined outcomes fail without filling values', () => {
  const report = fixture(); report.gold_freeze_sha256 = null;
  assert.throws(() => observe(report, inputs), /adjudicated/);
  const empty = fixture(); empty.sessions = [];
  assert.throws(() => observe(empty, inputs), /Incomplete/);
  for (const value of [null, NaN, Infinity, undefined]) {
    const missing = fixture(); missing.by_arm['v3-aligned'].d1_per_consolidation = value;
    assert.throws(() => observe(missing, inputs), /Observable unavailable/);
  }
});
test('extra repetition requests are a pending plan with no runner invocation', () => {
  const request = repetitionRequest(inputs, 2, 'c'.repeat(64));
  assert.equal(request.arm, 'v3-aligned'); assert.equal(request.additional_sessions, 30);
  assert.equal(request.status, 'pending_owner_run');
  for (const n of [0, -1, 1.5, NaN]) assert.throws(() => repetitionRequest(inputs, n, null));
});
