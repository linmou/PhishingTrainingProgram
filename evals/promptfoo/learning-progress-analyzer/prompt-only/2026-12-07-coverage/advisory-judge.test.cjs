#!/usr/bin/env node
// Tests advisory-judge.cjs request isolation and response validation; does not test semantic wording.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { request, parse } = require('./advisory-judge.cjs');
const valid = { coverage_complete: false, observation_evidence: 'present', behavior_evidence: 'absent', missing_requirement: 'action', rationale: 'Missing learner action' };
const response = value => ({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(value) }] }] });
test('request includes only supplied blinded input and explicit provider settings', () => {
  const input = { knowledge_point: 'point', current_message: 'answer', dialogue_history: [] };
  const result = request(input, { model: 'judge' });
  assert.deepEqual(JSON.parse(result.input[1].content), input);
  assert.equal(result.model, 'judge');
  assert.equal(result.store, false);
  assert.equal(result.text.format.strict, true);
});
test('accept valid schema and reject incomplete, missing, extra, and wrongly typed fields', () => {
  assert.deepEqual(parse(response(valid)), valid);
  assert.throws(() => parse({ ...response(valid), status: 'incomplete' }));
  assert.throws(() => parse(response({ ...valid, coverage_complete: 'false' })));
  assert.throws(() => parse(response({ ...valid, surprise: true })));
  const missing = { ...valid }; delete missing.behavior_evidence;
  assert.throws(() => parse(response(missing)));
  assert.throws(() => parse(response({ ...valid, rationale: '' })));
});
