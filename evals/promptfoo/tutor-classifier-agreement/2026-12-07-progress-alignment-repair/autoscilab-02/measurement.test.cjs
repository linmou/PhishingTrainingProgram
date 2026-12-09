#!/usr/bin/env node
// Tests measurement.cjs: evidence schema/identity, event agreement and last-attempt selection; no semantic wording assertions.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { checkSchema, lastAudits } = require('./measurement.cjs');
const input = { items: [{ id: 'a' }], focus_student_id: 'learner', dialogue_history: [], message: { id: 'm', user_id: 'learner', content: 'sample content' } };
function valid() { return { evidence_checks: [{ item_id: 'a', current_contribution: 'learner_content', contextual_meaning: 'fixture', components: [{ requirement: 'fixture', evidence: [{ message_id: 'm', user_id: 'learner', quote: 'sample' }], assessment: 'met' }], selected_event: 'demonstrated_understanding' }], events: [{ item_id: 'a', kind: 'demonstrated_understanding' }] }; }
test('accepts explicit field shape without computing coverage', () => {
  const v = valid(); assert.deepEqual(checkSchema(v, input), []);
  v.evidence_checks[0].components[0].assessment = 'missing';
  assert.deepEqual(checkSchema(v, input), []); // Semantic contradiction is for the LLM/evaluator, not this structural checker.
});
test('rejects missing, duplicate, unknown items and mismatched final event', () => {
  assert.ok(checkSchema({}, input).length);
  const duplicate = valid(); duplicate.evidence_checks.push(duplicate.evidence_checks[0]); assert.ok(checkSchema(duplicate, input).length);
  const unknown = valid(); unknown.evidence_checks[0].item_id = 'other'; assert.ok(checkSchema(unknown, input).includes('unknown_item'));
  const mismatch = valid(); mismatch.evidence_checks[0].selected_event = 'no_event'; assert.ok(checkSchema(mismatch, input).includes('selected_event_mismatch'));
});
test('rejects invalid contribution and references to missing or non-owned quoted evidence', () => {
  for (const edit of [v => { v.evidence_checks[0].current_contribution = 'bogus'; }, v => { v.evidence_checks[0].components[0].evidence[0].user_id = 'tutor'; }, v => { v.evidence_checks[0].components[0].evidence[0].quote = 'absent'; }]) { const v = valid(); edit(v); assert.ok(checkSchema(v, input).length); }
});
test('selects final retry independently for each classifier member', () => {
  const a = { p_request_id: 'a', p_attempt_ordinal: 1 }, b = { p_request_id: 'b', p_attempt_ordinal: 1 }, a2 = { p_request_id: 'a', p_attempt_ordinal: 2 };
  assert.deepEqual(lastAudits({ classification: { audits: [a, b, a2] } }), [a2, b]);
});
