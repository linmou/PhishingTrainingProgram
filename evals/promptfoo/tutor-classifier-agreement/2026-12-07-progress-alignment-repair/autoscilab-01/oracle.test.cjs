#!/usr/bin/env node
// Tests oracle.cjs: full-handler compatibility, intervention isolation, invalid-result denominators and individual-vote gates.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const oracle = require('./oracle.cjs');
const model = require('../model-replay.cjs');
const { sha } = require('../../2026-12-07-kp-overlap-cooperation/replay.cjs');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, '../raw/model-01/frozen.json'), 'utf8'));
const rules = JSON.parse(fs.readFileSync(path.join(__dirname, 'interventions.json'), 'utf8'));
test('four arms change only prompt literal;00 exactly preserves baseline', () => {
  assert.deepEqual(oracle.snapshot(source.arms.candidate, { attribution: 0, requirements: 0 }, rules), source.arms.candidate);
  for (const attribution of [0, 1]) for (const requirements of [0, 1]) {
    const after = oracle.snapshot(source.arms.candidate, { attribution, requirements }, rules);
    for (let i = 0; i < after.files.length; i++) if (after.files[i].name !== 'src/services/learningAnalysisPrompt.ts') assert.deepEqual(after.files[i], source.arms.candidate.files[i]);
  }
  assert.throws(() => oracle.snapshot(source.arms.candidate, { attribution: 2, requirements: 0 }, rules));
});
test('actual handler accepts unchanged schema for all four interventions, with full inventories', async () => {
  for (const attribution of [0, 1]) for (const requirements of [0, 1]) {
    const candidate = oracle.snapshot(source.arms.candidate, { attribution, requirements }, rules);
    const f = { fingerprint: 'test', arms: { candidate }, arm_settings: { candidate: source.arm_settings.candidate }, prompt_bundle_sha256: sha(candidate) };
    let calls = 0;
    const c = source.cases[0];
    const receipt = await model.execute(f, c, 'candidate', 1, async messages => {
      calls++; assert.equal(JSON.parse(messages[1].content).items.length, c.kps.length);
      const text = JSON.stringify({ explanation: 'Mechanical fixture.', events: [] });
      return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } };
    });
    assert.equal(calls, 3); assert.equal(receipt.classification.error, null);
    model.validateReceipt(receipt, f, c, 'candidate', 1);
  }
});
test('missing jobs retain denominator and minority false-credit prevents passing', () => {
  const cases = [{ id: 'a', expected: [{ point_index: 0, event: 'no_event' }, { point_index: 1, event: 'demonstrated_understanding' }] }];
  const missing = oracle.summarize(cases, new Map());
  assert.equal(missing.invalid, 2); assert.equal(missing.missed_credit, 1); assert.equal(missing.observables.error_rate, 1);
  const receipt = { events: ['no_event', 'demonstrated_understanding'], members: [['demonstrated_understanding', 'demonstrated_understanding'], ['no_event', 'demonstrated_understanding'], ['no_event', 'demonstrated_understanding']] };
  const result = oracle.summarize(cases, new Map([['a', receipt]]));
  assert.equal(result.correct, 2); assert.equal(result.member_false_credit, 1); assert.equal(result.screen_passed, false);
});
