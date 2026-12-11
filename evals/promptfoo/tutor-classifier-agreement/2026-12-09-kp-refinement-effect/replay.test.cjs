#!/usr/bin/env node
// Tests replay.cjs: paired inputs, real handler integration, reference isolation and error denominators.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const kp = require('./replay.cjs');
const model = require('../2026-12-07-progress-alignment-repair/model-replay.cjs');
const { scopeFor } = require('../2026-12-07-progress-alignment-repair/replay.cjs');
const { sha } = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw/cases.json')));
const root = path.resolve(__dirname, '../../../..');
const sourcePath = process.env.KP_SOURCE_FROZEN || path.resolve(root, '../tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json');
const source = JSON.parse(fs.readFileSync(sourcePath));
function fixture() { return { fingerprint: 'test', cases, arms: { original: source.arms.candidate, refined: source.arms.candidate }, arm_settings: { original: source.arm_settings.candidate, refined: source.arm_settings.candidate }, prompt_bundle_sha256: sha(source.arms.candidate), strict_comparable: [] }; }
function receiptsFor(f) {
  const receipts = new Map();
  for (const arm of ['original', 'refined']) for (const c of f.cases[arm]) {
    const events = c.expected.map(e => e.event);
    const r = { fingerprint: f.fingerprint, case_id: c.id, arm, repetition: 1, complete: true, model: f.arm_settings[arm].classifier.model, settings_sha256: sha(f.arm_settings[arm]), prompt_bundle_sha256: f.prompt_bundle_sha256, events, members: [events, events, events] };
    r.receipt_sha256 = sha(r); receipts.set(`${arm}/${c.id}`, r);
  }
  return receipts;
}
test('full paired dataset rejects hidden history changes, missing cases and duplicate indices', () => {
  kp.validatePairs(cases);
  const changed = structuredClone(cases); changed.original[0].history[0].content += ' altered';
  assert.throws(() => kp.validatePairs(changed), /Non-KP/);
  const reduced = structuredClone(cases); reduced.original.pop(); assert.throws(() => kp.validatePairs(reduced), /all21/);
  const invalid = structuredClone(cases); invalid.original[0].expected[0].point_index = 1; assert.throws(() => kp.validatePairs(invalid), /inventory exactly/);
  const c = structuredClone(cases.original[0]), before = sha(scopeFor(c)); c.expected.forEach(e => { e.reason = 'GOLD_SECRET'; e.event = 'no_event'; });
  assert.equal(sha(scopeFor(c)), before);
});
test('real frozen handler uses same model/settings with KP-dependent input and three votes per arm', async () => {
  const f = fixture(), seen = [];
  const results = await Promise.all(['original', 'refined'].map(arm => model.execute(f, cases[arm][0], arm, 1, async (messages, kind, settings) => {
    seen.push({ messages, kind, settings }); const text = JSON.stringify({ explanation: 'Fixture', events: [] });
    return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } };
  })));
  assert.equal(seen.length, 6); assert.equal(new Set(seen.map(s => sha(s.settings))).size, 1);
  assert.equal(new Set(seen.map(s => sha(s.messages))).size, 2);
  assert.ok(results.every(r => r.request_fidelity && !r.classification.error));
  results.forEach((r, i) => model.validateReceipt(r, f, cases[['original', 'refined'][i]][0], ['original', 'refined'][i], 1));
});
test('own-version labels score correctly, individual errors do not veto majority, missing jobs stay counted', () => {
  const f = fixture(), receipts = receiptsFor(f), r = receipts.get('refined/' + cases.refined[0].id);
  r.members[0] = r.events.map(() => 'error'); delete r.receipt_sha256; r.receipt_sha256 = sha(r);
  const result = kp.summarize(f, receipts);
  assert.equal(result.scores.original.correct, 98); assert.equal(result.scores.refined.correct, 98);
  assert.equal(result.changed_references.length, 6); assert.ok(result.member_diagnostics.refined.errors > 0);
  receipts.delete('refined/' + cases.refined[0].id);
  const missing = kp.summarize(f, receipts); assert.equal(missing.scores.refined.total, 98); assert.equal(missing.scores.refined.errors, cases.refined[0].kps.length);
  assert.equal(missing.missing.length, 1);
});
