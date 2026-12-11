#!/usr/bin/env node
// Tests merge_sim_gold.cjs: complete cohort validation, disagreement accounting, and immutable adjudicated gold.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { collect, agreement, finalize } = require('./merge_sim_gold.cjs');
function fixture() {
  const run = fs.mkdtempSync(path.join(__dirname, 'raw/test-gold-'));
  for (const dir of ['blind', 'labels-A', 'labels-B']) fs.mkdirSync(path.join(run, dir));
  fs.writeFileSync(path.join(run, 'blind/opaque.md'), '# Meaning units\n- [U1] Behavior: first action\n- [U2] Behavior: second action\n# Conversation\n[LEARNER id=L001] first action\n');
  const make = demonstrates => ({ room_id: 'opaque', labels: [{ message_id: 'L001', demonstrates, contradicts: [], note: '' }] });
  fs.writeFileSync(path.join(run, 'labels-A/opaque.json'), JSON.stringify(make([{ unit: 'U1', evidence: 'first action', note: '' }])));
  fs.writeFileSync(path.join(run, 'labels-B/opaque.json'), JSON.stringify(make([])));
  fs.writeFileSync(path.join(run, 'frozen.json'), JSON.stringify({ run_id: path.basename(run), fingerprint: 'test-fingerprint' }));
  return run;
}
test('complete blind labels are required; unknown units and missing messages fail', () => {
  const run = fixture();
  assert.equal(collect(run).rooms.length, 1);
  const file = path.join(run, 'labels-B/opaque.json');
  fs.writeFileSync(file, JSON.stringify({ room_id: 'opaque', labels: [] }));
  assert.throws(() => collect(run), /Message inventory/);
  fs.writeFileSync(file, JSON.stringify({ room_id: 'opaque', labels: [{ message_id: 'L001', demonstrates: [{ unit: 'unknown' }], contradicts: [] }] }));
  assert.throws(() => collect(run), /unknown unit/);
});
test('adjudication must cover every disagreement and frozen gold cannot drift', () => {
  const run = fixture();
  const file = path.join(run, 'adjudication.json');
  fs.writeFileSync(file, '[]');
  assert.throws(() => finalize(run), /Incomplete adjudication/);
  const ruling = { room_id: 'opaque', message_id: 'L001', unit: 'U1', contradiction: false, ruling: true, reason: 'The learner states the action.' };
  fs.writeFileSync(file, JSON.stringify([ruling]));
  finalize(run);
  const gold = JSON.parse(fs.readFileSync(path.join(run, 'labels-gold/opaque.json')));
  assert.deepEqual(gold.labels[0].demonstrates.map(x => x.unit), ['U1']);
  finalize(run);
  fs.writeFileSync(file, JSON.stringify([{ ...ruling, ruling: false }]));
  assert.throws(() => finalize(run), /Refusing to replace frozen/);
  const comparison = fs.readFileSync(path.join(run, 'disagreements.json'), 'utf8');
  const labelFile = path.join(run, 'labels-A/opaque.json');
  const changed = JSON.parse(fs.readFileSync(labelFile));
  changed.labels[0].demonstrates = [];
  fs.writeFileSync(labelFile, JSON.stringify(changed));
  assert.throws(() => finalize(run), /Frozen label inputs changed/);
  assert.equal(fs.readFileSync(path.join(run, 'disagreements.json'), 'utf8'), comparison);
});
test('degenerate kappa is unavailable, disagreement denominator is exact', () => {
  assert.equal(agreement([[false, false]]).cohen_kappa, null);
  assert.equal(agreement([]).agreement, null);
  assert.equal(agreement([[true, true], [true, false], [false, false], [false, true]]).cohen_kappa, 0);
});
