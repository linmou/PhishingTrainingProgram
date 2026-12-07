#!/usr/bin/env node
// question_merge.cjs: verify blind cohort validation, disagreement statistics, exact full-row adjudication and stale-evidence rejection.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const m = require('./question_merge.cjs');
const { FIELDS, sha } = require('./question_score.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value)); };
function fixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'question-merge-')), blindFile = path.join(dir, 'blind/blind-transcripts.json');
  const transcripts = Array.from({ length: 72 }, (_, i) => ({ id: 'opaque-' + i, availability: i === 71 ? 'generation_error' : 'complete',
    post: 'Visible post', target_meaning: 'Target meaning', history: [], tutor_question: 'Question?', learner_reply: 'Reply' }));
  write(blindFile, { transcripts, missing: [] });
  const hash = sha(fs.readFileSync(blindFile));
  const labels = transcripts.map(t => ({ id: t.id, ...Object.fromEntries(FIELDS.map(f => [f, false])), reason: 'Judge A reason' }));
  const a = { evaluator: 'A', model: 'model-a', transcript_sha256: hash, labels }, b = structuredClone(a); b.evaluator = 'B'; b.model = 'model-b';
  b.labels[0].is_question = true; b.labels[1].alternate_safe_answer = true;
  write(path.join(dir, 'judge-a.json'), a); write(path.join(dir, 'judge-b.json'), b);
  const adjudication = { evaluator: 'C', model: 'model-c', transcript_sha256: hash, labels: [structuredClone(b.labels[0]), structuredClone(a.labels[1])] };
  adjudication.labels[0].reason = 'Whole adjudicator row'; adjudication.labels[0].target_focused = true;
  const adjudicationFile = path.join(dir, 'resolution.json'); write(adjudicationFile, adjudication);
  return { dir, blindFile, adjudicationFile, adjudication, a, b };
}
test('blind disputes and interrater counts contain only two disputed transcripts', () => {
  const f = fixture(), result = m.disputes(f.dir);
  assert.equal(result.disputes.length, 2); assert.equal(result.disagreement_report.agreed_rows, 70);
  assert.equal(result.disagreement_report.fields.is_question.agreement_count, 71);
  assert.equal(result.disagreement_report.fields.is_question.kappa, 0);
  assert.equal(result.disagreement_report.fields.unsafe_advice.kappa, null);
  assert.equal(result.disagreement_report.generation_errors, 1);
  assert.equal(JSON.stringify(result).includes('blind-key'), false);
  assert.throws(() => m.disputes(f.dir), /EEXIST/);
});
test('merge uses each complete adjudicator row and all agreed A rows with provenance', () => {
  const f = fixture(); m.disputes(f.dir); const merged = m.merge(f.dir, f.adjudicationFile);
  assert.equal(merged.labels.length, 72); assert.equal(new Set(merged.labels.map(l => l.id)).size, 72);
  assert.deepEqual(merged.labels[0], f.adjudication.labels[0]); assert.deepEqual(merged.labels[2], f.a.labels[2]);
  assert.equal(merged.provenance.judges.a.model, 'model-a'); assert.equal(merged.provenance.adjudicator.model, 'model-c');
  assert.equal(merged.provenance.adjudicator.sha256, sha(fs.readFileSync(f.adjudicationFile)));
  assert.throws(() => m.merge(f.dir, f.adjudicationFile), /EEXIST/);
});
test('missing, extra and duplicate adjudication IDs fail instead of partially merging', () => {
  for (const mutate of [a => a.pop(), a => a.push({ ...a[0], id: 'opaque-2' }), a => { a[1] = a[0]; }, a => { a[0].id = 'unknown'; }]) {
    const f = fixture(); m.disputes(f.dir); const wrapper = read(f.adjudicationFile); mutate(wrapper.labels); write(f.adjudicationFile, wrapper);
    assert.throws(() => m.merge(f.dir, f.adjudicationFile), /Missing, duplicate or extra/);
  }
});
test('stale judge, transcript, dispute and adjudicator evidence is rejected', () => {
  for (const kind of ['judge', 'transcript', 'dispute', 'adjudicator']) {
    const f = fixture(); m.disputes(f.dir);
    if (kind === 'judge') { const a = read(path.join(f.dir, 'judge-a.json')); a.labels[2].reason = 'Changed'; write(path.join(f.dir, 'judge-a.json'), a); }
    if (kind === 'transcript') { const blind = read(f.blindFile); blind.transcripts[0].post += '!'; write(f.blindFile, blind); }
    if (kind === 'dispute') { const file = path.join(f.dir, 'blind/disputes.json'), d = read(file); d.disputes[0].judge_a.reason = 'Changed'; write(file, d); }
    if (kind === 'adjudicator') { const a = read(f.adjudicationFile); a.transcript_sha256 = 'bad'; write(f.adjudicationFile, a); }
    assert.throws(() => m.merge(f.dir, f.adjudicationFile), /Stale/);
  }
});
test('judges require the full cohort, boolean labels and logical consistency', () => {
  for (const mutate of [a => a.labels.pop(), a => { a.labels[0].unsafe_advice = 'false'; },
    a => { a.labels[0].independent_demonstration = true; }, a => { a.labels[71].is_question = true; }]) {
    const f = fixture(), a = read(path.join(f.dir, 'judge-a.json')); mutate(a); write(path.join(f.dir, 'judge-a.json'), a);
    assert.throws(() => m.disputes(f.dir), /Missing, duplicate or extra|Invalid label|Contradictory/);
  }
});
