#!/usr/bin/env node
// Tests holdout-replay.cjs: arm prompt identities, actual handler settings, minority diagnostics and missing-label denominators.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const holdout = require('./holdout-replay.cjs');
const model = require('./model-replay.cjs');
const screen = require('./screen-replay.cjs');
const broad = require('./broader-replay.cjs');
const { sha } = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw/model-01/frozen.json'), 'utf8'));
const rules = JSON.parse(fs.readFileSync(path.join(__dirname, 'autoscilab-01/interventions.json'), 'utf8'));
function fixture() {
  const arms = { baseline: source.arms.candidate, candidate: screen.patchSnapshot(source.arms.candidate, { anchor: rules.anchor, insert: rules.attribution }) };
  return { fingerprint: 'test', provider_call_cap: 72, cases: source.cases.slice(0, 6), arms,
    prompt_bundle_sha256: Object.fromEntries(Object.entries(arms).map(([arm, snapshot]) => [arm, sha(snapshot)])),
    arm_settings: { baseline: source.arm_settings.candidate, candidate: source.arm_settings.candidate } };
}
function response() { const text = JSON.stringify({ explanation: 'Fixture.', events: [] }); return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } }; }
function receiptsFor(f) {
  const result = new Map();
  for (const c of f.cases) for (const arm of ['baseline', 'candidate']) {
    const events = c.expected.map(e => e.event);
    const receipt = { fingerprint: f.fingerprint, case_id: c.id, arm, repetition: 1, complete: true,
      model: f.arm_settings[arm].classifier.model, settings_sha256: sha(f.arm_settings[arm]), prompt_bundle_sha256: f.prompt_bundle_sha256[arm], events, members: [events, events, events] };
    receipt.receipt_sha256 = sha(receipt); result.set(`${arm}/${c.id}`, receipt);
  }
  return result;
}
test('both real-handler arms use same settings and own prompt identity, within shared72-call cap', async () => {
  const f = fixture(), c = f.cases[0], dir = fs.mkdtempSync(path.join(__dirname, 'raw/test-holdout-'));
  const seen = [];
  const bounded = broad.limitCalls(broad.budgetCall(f, dir, async (messages, kind, settings) => { seen.push({ messages, settings }); return response(); }), 100);
  const receipts = await Promise.all(['baseline', 'candidate'].map(arm => model.execute(holdout.forArm(f, arm), c, arm, 1, bounded)));
  assert.equal(seen.length, 6); assert.ok(seen.every(s => s.settings.model === 'qwen3.8-flash'));
  assert.equal(new Set(seen.map(s => sha(s.settings))).size, 1);
  assert.equal(new Set(seen.map(s => sha(s.messages[0]))).size, 2);
  receipts.forEach((r, i) => { holdout.validateReceipt(r, f, c, ['baseline', 'candidate'][i]); assert.equal(r.request_fidelity, true); });
  assert.throws(() => holdout.validateReceipt(receipts[0], f, c, 'candidate'), /identity mismatch/);
  assert.equal(broad.budgetUsage(f, dir).remaining_provider_calls, 66);
});
test('majority gate does not impose perfect-member votes; absent receipts stay in denominators', () => {
  const f = fixture(), receipts = receiptsFor(f), c = f.cases[0], key = `candidate/${c.id}`, receipt = receipts.get(key);
  receipt.members = [receipt.events.map(() => 'error'), receipt.events, receipt.events];
  delete receipt.receipt_sha256; receipt.receipt_sha256 = sha(receipt);
  const result = holdout.summarize(f, receipts);
  assert.equal(result.candidate.macro_f1, 1); assert.equal(result.continuation_gate, true); assert.equal(result.formal_acceptance, false);
  assert.ok(result.member_diagnostics.candidate.errors > 0);
  receipts.delete(key);
  const missing = holdout.summarize(f, receipts);
  assert.equal(missing.candidate.total, result.candidate.total); assert.equal(missing.candidate.errors, c.kps.length); assert.equal(missing.continuation_gate, false);
});
