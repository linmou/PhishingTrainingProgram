#!/usr/bin/env node
// Tests screen-replay.cjs: literal patch boundaries, actual three-vote calls, persistent call caps and paired error denominators.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const screen = require('./screen-replay.cjs');
const model = require('./model-replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw/model-01/frozen.json'), 'utf8'));
const patch = JSON.parse(fs.readFileSync(path.join(__dirname, 'CANDIDATE-12-PATCH.json'), 'utf8'));
const makeDir = () => fs.mkdtempSync(path.join(__dirname, 'raw/test-screen-'));
function response(text = JSON.stringify({ explanation: 'Fixture.', events: [] })) { return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } }; }
function fixture() {
  const cases = screen.IDS.map(id => source.cases.find(c => c.id === id)), candidate = screen.patchSnapshot(source.arms.candidate, patch);
  return { fingerprint: 'test', provider_call_cap: 36, cases, baseline: cases.map(c => ({ case_id: c.id, receipt: { events: c.expected.map(e => e.event) } })),
    arms: { candidate }, prompt_bundle_sha256: legacy.sha(candidate), arm_settings: { candidate: source.arm_settings.candidate } };
}
test('patch changes only one frozen prompt literal and leaves every other source byte fixed', () => {
  const before = source.arms.candidate, after = screen.patchSnapshot(before, patch);
  assert.equal(before.files.length, after.files.length);
  for (let i = 0; i < before.files.length; i++) {
    const original = before.files[i];
    assert.equal(after.files[i].content, original.name === 'src/services/learningAnalysisPrompt.ts' ? original.content.replace(patch.anchor, patch.insert + patch.anchor) : original.content);
  }
  assert.throws(() => screen.patchSnapshot(before, { anchor: 'not present', insert: 'New' }), /uniquely/);
  assert.throws(() => screen.patchSnapshot(before, { old: 'ASSESS MEANING\n', new: '${untrusted}' }), /uniquely/);
});
test('actual handler makes only candidate three votes and preserves full case inventory and history', async () => {
  const f = fixture(), dir = makeDir(), c = f.cases[0]; let calls = 0;
  const bounded = screen.budgetCall(f, dir, async (messages, kind, settings) => {
    calls++; const input = JSON.parse(messages[1].content);
    assert.equal(settings.model, 'qwen3.8-flash'); assert.equal(input.items.length, c.kps.length);
    assert.ok(messages[0].content.includes(patch.insert.trim()));
    return response();
  });
  const receipt = await model.execute(f, c, 'candidate', 1, bounded);
  assert.equal(calls, 3); assert.equal(receipt.classification.error, null); assert.equal(receipt.request_fidelity, true);
  model.validateReceipt(receipt, f, c, 'candidate', 1);
  assert.deepEqual(screen.budgetUsage(f, dir), { reserved_provider_calls: 3, completed_provider_calls: 3, dispatch_uncertain_calls: 0, remaining_provider_calls: 33 });
});
test('persisted36-call cap survives concurrent attempts and resume with no extra provider dispatch', async () => {
  const f = fixture(), dir = makeDir(); let calls = 0;
  const call = async () => { calls++; return response(); }, bounded = screen.budgetCall(f, dir, call);
  const results = await Promise.all(Array.from({ length: 40 }, () => bounded([], 'target', { model: 'fixture' })));
  assert.equal(calls, 36); assert.equal(results.filter(r => r.error === 'SCREEN_PROVIDER_CALL_CAP_EXHAUSTED').length, 4);
  const resumed = screen.budgetCall(f, dir, call); await resumed([], 'target', { model: 'fixture' });
  assert.equal(calls, 36); assert.equal(screen.budgetUsage(f, dir).remaining_provider_calls, 0);
});
test('interrupted reservation remains counted and complete responses are immutable hash-checked', async () => {
  const f = fixture(), dir = makeDir(); let release;
  const pending = screen.budgetCall(f, dir, () => new Promise(resolve => { release = resolve; }))([], 'target', { model: 'fixture' });
  assert.equal(screen.budgetUsage(f, dir).dispatch_uncertain_calls, 1);
  let resumedCalls = 0; await screen.budgetCall(f, dir, async () => { resumedCalls++; return response(); })([], 'target', { model: 'fixture' });
  assert.equal(resumedCalls, 1); assert.equal(screen.budgetUsage(f, dir).reserved_provider_calls, 2);
  release(response()); await pending;
  assert.equal(screen.budgetUsage(f, dir).dispatch_uncertain_calls, 0);
  const p = path.join(dir, 'provider-attempts/1.response.json'), changed = JSON.parse(fs.readFileSync(p, 'utf8')); changed.result.text = 'changed'; fs.writeFileSync(p, JSON.stringify(changed));
  assert.throws(() => screen.budgetUsage(f, dir), /response drift/);
});
test('normal format repairs consume the same persistent budget and failed cases retain all items', async () => {
  const f = fixture(), dir = makeDir(), c = f.cases[0]; let calls = 0;
  const receipt = await model.execute(f, c, 'candidate', 1, screen.budgetCall(f, dir, async () => { calls++; return response('invalid'); }));
  assert.equal(calls, 6); assert.equal(screen.budgetUsage(f, dir).reserved_provider_calls, 6);
  assert.equal(receipt.classification.error, 'AI_OUTPUT_INVALID');
  const report = screen.summarize(f, new Map([[c.id, receipt]]));
  const total = f.cases.reduce((n, c) => n + c.kps.length, 0);
  assert.equal(report.candidate.total, total); assert.equal(report.candidate.errors, total); assert.equal(report.baseline.correct, total);
  assert.equal(report.missing_cases.length, 5); assert.equal(report.formal_acceptance, false);
  assert.ok(report.paired_errors.every(e => e.change === 'regression'));
});
