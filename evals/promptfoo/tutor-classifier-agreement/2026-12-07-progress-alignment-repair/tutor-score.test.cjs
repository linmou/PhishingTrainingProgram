#!/usr/bin/env node
// Tests tutor-score.cjs artifact identity, coverage denominators and unresolved/adjudicated metric accounting; no semantic wording is scored.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { score, hash } = require('./tutor-score.cjs');
function input() {
  const dir = path.join(__dirname, 'raw/tutor-04');
  const read = name => JSON.parse(fs.readFileSync(path.join(dir, name)));
  return { blind: read('blind.json'), key: read('key.json'), groups: read('review-groups.json'), judgments: read('judgments.json'), frozen: read('frozen.json'), blindHash: hash(fs.readFileSync(path.join(dir, 'blind.json'))) };
}
test('retains all planned slots, unequal arm gaps and pending metric', () => {
  const r = score(input());
  assert.deepEqual(r.coverage, { planned: 126, reconstructible: 114, generated: 106, classifier_missing: 8, reconstruction_missing: 12, matched_generated_pairs: 49 });
  assert.equal(r.summaries.baseline.slots, 63);
  assert.equal(r.summaries.candidate.slots, 63);
  assert.equal(r.unresolved_metrics.length, 1);
  const unresolved = r.unresolved_metrics[0];
  const row = r.rows.find(x => x.id === unresolved.id);
  assert.equal(row.metrics[unresolved.metric].status, 'missing');
});
test('rejects mismatched source hash', () => { const x = input(); x.judgments.source_sha256 = 'wrong'; assert.throws(() => score(x), /hash mismatch/); });
test('rejects duplicate UUID', () => { const x = input(); x.key.key[1].id = x.key.key[0].id; assert.throws(() => score(x), /Duplicate/); });
test('rejects missing judgment UUID', () => { const x = input(); x.judgments.groups[0].judgments.pop(); assert.throws(() => score(x), /membership/); });
test('rejects valid UUID moved to wrong group', () => { const x = input(); const a = x.judgments.groups[0].judgments, b = x.judgments.groups[1].judgments; [a[0], b[0]] = [b[0], a[0]]; assert.throws(() => score(x), /membership/); });
test('rejects denominator drift', () => { const x = input(); x.blind.total_jobs--; assert.throws(() => score(x), /denominator/); });
test('adjudication resolves missing without changing original judgments', () => {
  const x = input(); const original = JSON.stringify(x.judgments);
  x.adjudications = [{ row: 'c88a6a10-0db8-407b-874a-56a3010aa590', metric: 'TD-CREDIT', status: 'fail' }];
  const r = score(x); assert.equal(r.unresolved_metrics.length, 0); assert.equal(JSON.stringify(x.judgments), original);
  assert.equal(r.rows.find(z => z.id === x.adjudications[0].row).metrics['TD-CREDIT'].status, 'fail');
});
test('rejects adjudication of already resolved metric', () => {
  const x = input(); x.adjudications = [{ row: x.judgments.groups[0].judgments[0].id, metric: 'TD-CREDIT', status: 'fail' }];
  assert.throws(() => score(x), /pending metric/);
});
