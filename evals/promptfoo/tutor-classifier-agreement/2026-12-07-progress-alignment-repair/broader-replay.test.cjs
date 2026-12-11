#!/usr/bin/env node
// Tests broader-replay.cjs: actual handler repairs, persistent call budgets, provider concurrency and full-panel error denominators.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const broad = require('./broader-replay.cjs');
const model = require('./model-replay.cjs');
const screen = require('./screen-replay.cjs');
const { sha } = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw/model-01/frozen.json'), 'utf8'));
const rules = JSON.parse(fs.readFileSync(path.join(__dirname, 'autoscilab-01/interventions.json'), 'utf8'));
const makeDir = () => fs.mkdtempSync(path.join(__dirname, 'raw/test-broader-'));
function response(text = JSON.stringify({ explanation: 'Fixture.', events: [] })) { return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } }; }
function fixture() {
  const candidate = screen.patchSnapshot(source.arms.candidate, { anchor: rules.anchor, insert: rules.attribution });
  return { fingerprint: 'test', provider_call_cap: 126, cases: source.cases,
    baseline: source.cases.map(c => ({ case_id: c.id, receipt: { events: c.expected.map(e => e.event) } })),
    arms: { candidate }, prompt_bundle_sha256: sha(candidate), arm_settings: { candidate: source.arm_settings.candidate } };
}
test('provider concurrency limit bounds actual calls including overlapping jobs', async () => {
  let active = 0, peak = 0;
  const limited = broad.limitCalls(async () => { peak = Math.max(peak, ++active); await new Promise(resolve => setImmediate(resolve)); active--; return response(); }, 7);
  await Promise.all(Array.from({ length: 131 }, () => limited()));
  assert.equal(peak, 7); assert.equal(limited.peak(), 7); assert.equal(active, 0);
  assert.throws(() => broad.limitCalls(async () => {}, 101), /1..100/);
});
test('126 reservations bound dispatch across concurrency and resume; transport failures are retained', async () => {
  const f = fixture(), dir = makeDir(); let calls = 0;
  const provider = async () => { calls++; throw new Error('Mock transport failure'); };
  const limited = broad.limitCalls(broad.budgetCall(f, dir, provider), 100);
  const results = await Promise.all(Array.from({ length: 130 }, () => limited([], 'target', {})));
  assert.equal(calls, 126); assert.equal(results.filter(r => r.error === 'BROAD_PROVIDER_CALL_CAP_EXHAUSTED').length, 4);
  assert.equal(results.filter(r => r.error === 'Mock transport failure').length, 126);
  await broad.budgetCall(f, dir, provider)([], 'target', {}); assert.equal(calls, 126);
  assert.deepEqual(broad.budgetUsage(f, dir), { reserved_provider_calls: 126, completed_provider_calls: 126, dispatch_uncertain_calls: 0, remaining_provider_calls: 0 });
});
test('interrupted reservation is charged on resume and response integrity is checked', async () => {
  const f = fixture(), dir = makeDir(); let release;
  const pending = broad.budgetCall(f, dir, () => new Promise(resolve => { release = resolve; }))([], 'target', {});
  assert.equal(broad.budgetUsage(f, dir).dispatch_uncertain_calls, 1);
  await broad.budgetCall(f, dir, async () => response())([], 'target', {});
  assert.equal(broad.budgetUsage(f, dir).reserved_provider_calls, 2);
  release(response()); await pending;
  const file = path.join(dir, 'provider-attempts/1.response.json'), changed = JSON.parse(fs.readFileSync(file, 'utf8'));
  changed.result.text = 'tampered'; fs.writeFileSync(file, JSON.stringify(changed));
  assert.throws(() => broad.budgetUsage(f, dir), /response drift/);
});
test('actual handler preserves settings and inventory; invalid repairs retain all98 judgments', async () => {
  const f = fixture(), dir = makeDir(), c = f.cases[0]; let calls = 0;
  const receipt = await model.execute(f, c, 'candidate', 1, broad.budgetCall(f, dir, async (messages, kind, settings) => {
    calls++; assert.equal(kind, 'target'); assert.equal(settings.model, 'qwen3.8-flash');
    assert.equal(JSON.parse(messages[1].content).items.length, c.kps.length);
    return response('invalid');
  }));
  assert.equal(calls, 6); assert.equal(receipt.classification.error, 'AI_OUTPUT_INVALID'); assert.equal(receipt.request_fidelity, true);
  model.validateReceipt(receipt, f, c, 'candidate', 1);
  const report = broad.summarize(f, new Map([[c.id, receipt]]));
  assert.equal(report.candidate.total, 98); assert.equal(report.candidate.errors, 98); assert.equal(report.baseline.correct, 98);
  assert.equal(report.missing_cases.length, 20); assert.equal(report.continuation_gate, false); assert.equal(report.formal_acceptance, false);
  assert.deepEqual(report.candidate.per_class.map(p => p.support), [81, 9, 8]);
});
test('even one shared error prevents continuation despite high equal macroF1', () => {
  const f = fixture(), receipts = new Map(); let first = true;
  for (const c of f.cases) {
    const events = c.expected.map(e => e.event);
    if (first) { events[0] = 'error'; first = false; }
    f.baseline.find(b => b.case_id === c.id).receipt.events = events;
    const receipt = { fingerprint: f.fingerprint, case_id: c.id, arm: 'candidate', repetition: 1, complete: true,
      model: f.arm_settings.candidate.classifier.model, settings_sha256: sha(f.arm_settings.candidate), prompt_bundle_sha256: f.prompt_bundle_sha256, events };
    receipt.receipt_sha256 = sha(receipt); receipts.set(c.id, receipt);
  }
  const result = broad.summarize(f, receipts);
  assert.ok(result.candidate.macro_f1 > 0.90); assert.equal(result.candidate.macro_f1, result.baseline.macro_f1);
  assert.equal(result.candidate.errors, 1); assert.equal(result.missing_cases.length, 0); assert.equal(result.continuation_gate, false);
});
