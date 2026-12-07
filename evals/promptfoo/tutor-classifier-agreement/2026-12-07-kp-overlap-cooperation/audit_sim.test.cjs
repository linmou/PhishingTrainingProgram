#!/usr/bin/env node
// Tests audit_sim.cjs: malformed provider outputs remain auditable and exact quote failures are classified structurally.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { invalidReasons } = require('./audit_sim.cjs');
const audit = output => ({ p_request_payload: { provider_request: { messages: [{}, { content: JSON.stringify({ items: [{ id: 'i' }], evidence_message_id: 'm', message: { content: 'one two three' } }) }] } }, p_raw_response: { choices: [{ message: { content: JSON.stringify(output) } }] } });
test('null output and malformed events produce diagnostics without crashing', () => {
  assert.deepEqual(invalidReasons(audit(null)), ['invalid_output_shape']);
  assert.ok(invalidReasons(audit({ explanation: 'x', events: [null] })).includes('invalid_event_shape'));
});
test('fabricated evidence quote is distinct from invented item and empty fields', () => {
  const event = { item_id: 'i', kind: 'initial_signal', evidence_type: 'action', evidence_message_id: 'm', evidence_quote: 'one ... three', explanation: 'x' };
  assert.deepEqual(invalidReasons(audit({ explanation: 'x', events: [event] })), ['noncontiguous_quote']);
  const reasons = invalidReasons(audit({ explanation: 'x', events: [{ ...event, item_id: 'invented', evidence_quote: '' }] }));
  assert.deepEqual(reasons, ['empty_quote', 'unknown_item']);
});
