#!/usr/bin/env node
// Covers structured-status-events.js: persisted field, revision, source, learner and recovery oracles; no live requests.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { assertFieldState, STEPS } = require('./workflows/structured-status-events');

const owner = { checklist_id: 'checklist', student_id: 'learner', expected_student_id: 'learner' };
const messages = Object.fromEntries(STEPS.map(step => [step.id, { id: step.id, user_id: 'learner', content: step.content }]));
const snapshot = step => ({ checklist_id: 'checklist', status: step.status,
  understanding_level: step.status === 'covered' ? 'good' : 'basic', learning_fields_version: 3,
  field_evidence: Object.fromEntries(Object.entries(step.proofs).map(([field, [verdict, source]]) => [field, {
    verdict, source_message_id: source, target_revision: 3, evidence_quote: messages[source].content, explanation: 'Recorded judgment',
  }])) });

test('oracle accepts the complete recorded partial, covered, contradiction and recovery sequence', () => {
  for (const step of STEPS) assert.doesNotThrow(() => assertFieldState(snapshot(step), step, messages, owner));
});

test('observation-only and partial behavior cannot satisfy the all-field completion oracle', () => {
  const step = STEPS[1];
  const missing = snapshot(step); delete missing.field_evidence.behavior;
  assert.throws(() => assertFieldState(missing, step, messages, owner), /Missing or unexpected/);
  const partial = snapshot(step); partial.field_evidence.behavior.verdict = 'partial';
  assert.throws(() => assertFieldState(partial, step, messages, owner), /behavior verdict/);
});

test('oracle rejects stale revisions, invented quotes and missing rationales', () => {
  for (const [change, error] of [
    [{ target_revision: 2 }, /stale revision/],
    [{ source_message_id: 'another-message' }, /wrong source/],
    [{ evidence_quote: 'invented' }, /quote absent/],
    [{ explanation: '' }, /missing rationale/],
  ]) {
    const row = snapshot(STEPS[1]); Object.assign(row.field_evidence.behavior, change);
    assert.throws(() => assertFieldState(row, STEPS[1], messages, owner), error);
  }
});

test('oracle rejects another learner, another checklist and restored pre-contradiction proofs', () => {
  const step = STEPS[4];
  assert.throws(() => assertFieldState(snapshot(step), step, messages, { ...owner, student_id: 'other' }), /another learner/);
  assert.throws(() => assertFieldState({ ...snapshot(step), checklist_id: 'other' }, step, messages, owner), /another checklist/);
  const wrongLearner = { ...messages, 'repair-behavior': { ...messages['repair-behavior'], user_id: 'other' } };
  assert.throws(() => assertFieldState(snapshot(step), step, wrongLearner, owner), /wrong learner evidence/);
  const oldProof = snapshot(step); oldProof.field_evidence.observation.source_message_id = 'observation';
  assert.throws(() => assertFieldState(oldProof, step, messages, owner), /wrong source/);
});
