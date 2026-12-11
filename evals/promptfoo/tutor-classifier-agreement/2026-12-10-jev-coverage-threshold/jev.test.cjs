#!/usr/bin/env node
// Tests jev.cjs: request anonymisation/speaker roles, error-in-denominator scoring, threshold selection ties and leave-one-case-out isolation.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { buildRequest, confusion, selectThreshold, looByCase, atThreshold } = require('./jev.cjs');

const kase = {
  id: 'c1',
  room: { scenario: 'S', description: 'post' },
  message: { id: 'm3', user_id: 'L', user_role: 'student', content: 'afterwards' },
  history: [
    { id: 'm1', user_id: 'T', user_role: 'tutor', content: 'when?' },
    { id: 'm2', user_id: 'O', user_role: 'student', content: 'other says' },
    { id: 'm3', user_id: 'L', user_role: 'student', content: 'afterwards' },
  ],
  kps: ['KP A', 'KP B'],
};

test('request labels speakers, drops ids, excludes latest message from history, one noul per KP', () => {
  const req = buildRequest(kase, 'jev-latest');
  assert.deepStrictEqual(req.state.conversation.map((m) => m.speaker), ['tutor', 'other learner']);
  assert.strictEqual(req.state.latest_message.text, 'afterwards');
  assert.deepStrictEqual(Object.keys(req.questions), ['kp_0', 'kp_1']);
  assert.strictEqual(req.questions.kp_1.type, 'noul');
  assert.ok(!JSON.stringify(req).includes('"L"') && !JSON.stringify(req).includes('user_id'));
});

const row = (id, ref, mean) => ({ case_id: id, ref_covered: ref, mean });

test('errors stay in the denominator and count as missed when reference is covered', () => {
  const c = confusion([row('a', true, null), row('b', false, null), row('c', false, 0.9)], atThreshold(0.5));
  assert.deepStrictEqual(
    { correct: c.correct, errors: c.errors, missed: c.missed_covered, fc: c.false_covered, n: c.n },
    { correct: 0, errors: 2, missed: 1, fc: 1, n: 3 },
  );
});

test('threshold equal to probability counts as covered', () => {
  assert.strictEqual(atThreshold(0.85)(row('a', true, 0.85)), true);
  assert.strictEqual(atThreshold(0.85)(row('a', true, 0.849)), false);
});

test('selection minimises errors and breaks ties toward the higher threshold', () => {
  const rows = [row('a', true, 0.9), row('b', false, 0.3)];
  const best = selectThreshold(rows);
  assert.strictEqual(best.errs, 0);
  assert.strictEqual(best.t, 0.9);
});

test('all-negative or degenerate data still returns a threshold', () => {
  assert.strictEqual(selectThreshold([row('a', false, 0.99)]).errs, 1);
  assert.strictEqual(selectThreshold([row('a', false, null)]).errs, 0);
});

test('leave-one-case-out never uses the held-out case to pick its threshold', () => {
  const rows = [row('a', true, 0.95), row('b', false, 0.2), row('c', true, 0.4)];
  const out = looByCase(rows);
  const c = out.find((r) => r.case_id === 'c');
  assert.strictEqual(c.loo_t, 0.95);
  assert.strictEqual(c.loo_decision, false);
});
