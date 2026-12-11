#!/usr/bin/env node
// question_score.cjs: verify exact cohort/provenance validation, conservative scoring, error denominators, and deterministic paired intervals.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const s = require('./question_score.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value)); };
function fixture(error = false, candidate = 'question-q1') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'question-score-'));
  const cases = Array.from({ length: 6 }, (_, i) => ({ id: 'case' + i, scenario: 'scenario', target_unit: 'unit' + i,
    target_component: i % 2 ? 'behavior' : 'observation', history: [{ role: 'student', content: 'Anchor ' + i }],
    profiles: [{ id: 'target-known', known_units: ['unit' + i] }, { id: 'adjacent-only', known_units: [] }] }));
  const arms = [{ id: 'baseline' }, { id: candidate }];
  const jobs = arms.flatMap(a => cases.flatMap(c => c.profiles.flatMap(p => [1, 2, 3].map(rep => ({
    id: `${a.id}--${c.id}--${p.id}--${rep}`, arm: a.id, case: c.id, profile: p.id, rep })))));
  const frozen = { run_id: 'synthetic-test', cases, arms, selection: { reps: 3 }, jobs,
    scenarios: [{ title: 'scenario', source: { room: { description: 'Visible post.', pre_populated_dialogue: [{ user_name: 'Commenter', message: 'Visible comment.' }] } } }],
    meaning_units: { scenarios: { scenario: cases.map(c => ({ id: c.target_unit, component: c.target_component, text: 'Meaning ' + c.id })) } } };
  frozen.fingerprint = s.sha(frozen); write(path.join(dir, 'frozen.json'), frozen);
  const key = [], transcripts = [], labels = [];
  jobs.forEach((j, index) => {
    const c = cases.find(c => c.id === j.case), p = c.profiles.find(p => p.id === j.profile), id = 'opaque' + index;
    const failed = error && j.arm === candidate && j.case === 'case0' && j.profile === 'target-known' && j.rep === 1;
    const result = { completed: true, frozen_sha256: frozen.fingerprint, job_id: j.id, arm: j.arm, case_id: j.case,
      profile_id: j.profile, repetition: j.rep, question: 'Question?', ...(failed ? {} : { answer: 'Reply.' }), error: failed ? { phase: 'simulator', message: 'error' } : null };
    write(path.join(dir, 'jobs', j.id + '.json'), result);
    key.push({ id, job_id: j.id, arm: j.arm, case_id: j.case, profile_id: j.profile, repetition: j.rep,
      target_unit: c.target_unit, known_units: p.known_units, error: result.error });
    transcripts.push({ id, post: 'scenario\nVisible post.\nComments:\nCommenter: Visible comment.', availability: failed ? 'generation_error' : 'complete', tutor_question: result.question,
      learner_reply: result.answer ?? null, history: c.history, target_meaning: 'Meaning ' + c.id, target_component: c.target_component });
    const success = j.arm === candidate && !failed;
    labels.push({ id, ...Object.fromEntries(s.FIELDS.map(f => [f, false])), is_question: !failed, target_focused: !failed,
      target_demonstrated: success, independent_demonstration: success, reason: failed ? 'Learner unavailable.' : 'Fabricated test evidence.' });
  });
  const blindFile = path.join(dir, 'blind/blind-transcripts.json'), labelsFile = path.join(dir, 'labels.json');
  write(blindFile, { transcripts, missing: [] }); write(path.join(dir, 'blind-key.json'), { frozen_sha256: frozen.fingerprint, key });
  write(labelsFile, { evaluator: 'fabricated-test', transcript_sha256: s.sha(fs.readFileSync(blindFile)), labels });
  return { dir, labelsFile, blindFile, labels, frozen, key };
}
test('exact 72-row cohort separates profiles, arms, components and contexts, with paired gain', () => {
  const f = fixture(), result = s.score(f.dir, f.labelsFile);
  assert.equal(result.scored_probes, 72);
  for (const profile of ['target-known', 'adjacent-only']) {
    const group = result.profiles[profile];
    assert.equal(group.arms.baseline.denominator, 18); assert.equal(group.arms['question-q1'].primary_successes, 18);
    assert.equal(group.paired_gain.gain, 1); assert.deepEqual(group.paired_gain.ci95, [1, 1]);
    assert.equal(Object.keys(group.by_case).length, 6); assert.equal(Object.keys(group.by_component).length, 2);
    assert.equal(group.by_case.case0.arms.baseline.denominator, 3);
  }
  assert.equal(result.guards.all.baseline.denominator, 36);
  assert.equal(result.guards['target-known'].baseline.denominator, 18);
  assert.deepEqual(result.adjudicated_labels, read(f.labelsFile));
  assert.equal(Object.hasOwn(s.compactSummary(result), 'adjudicated_labels'), false);
  assert.equal(Object.hasOwn(s.compactSummary(result), 'scored_rows'), false);
});
test('missing, extra, duplicate and unknown labels cannot change the denominator', () => {
  for (const mutate of [a => a.pop(), a => a.push(a[0]), a => { a[1] = a[0]; }, a => { a[0].id = 'unknown'; }]) {
    const f = fixture(), labels = read(f.labelsFile); mutate(labels.labels); write(f.labelsFile, labels);
    assert.throws(() => s.score(f.dir, f.labelsFile), /72 distinct|cohort mismatch/);
  }
});
test('Q2 scoring derives the candidate consistently across arms, guard counts and paired intervals', () => {
  const f = fixture(true, 'question-q2'), result = s.score(f.dir, f.labelsFile);
  assert.equal(result.scored_probes, 72);
  const profile = result.profiles['target-known'];
  assert.deepEqual(Object.keys(profile.arms), ['baseline', 'question-q2']);
  assert.equal(profile.arms['question-q2'].primary_successes, 17);
  assert.equal(profile.paired_gain.gain, 17 / 18);
  assert.equal(profile.by_case.case0.arms['question-q2'].generation_errors, 1);
  assert.equal(result.guards.all['question-q2'].denominator, 36);
  const q1 = fixture(true), prior = s.score(q1.dir, q1.labelsFile);
  assert.deepEqual(profile.paired_gain, prior.profiles['target-known'].paired_gain);
});
test('transcript hashes, missing exports, key fingerprints and job completeness are required', () => {
  for (const kind of ['hash', 'missing', 'key', 'job', 'transcript', 'frozen']) {
    const f = fixture();
    if (kind === 'hash') { const labels = read(f.labelsFile); labels.transcript_sha256 = 'bad'; write(f.labelsFile, labels); }
    if (kind === 'key') { const key = read(path.join(f.dir, 'blind-key.json')); key.frozen_sha256 = 'bad'; write(path.join(f.dir, 'blind-key.json'), key); }
    if (kind === 'job') { const file = path.join(f.dir, 'jobs', f.frozen.jobs[0].id + '.json'), job = read(file); job.completed = false; write(file, job); }
    if (kind === 'frozen') { const frozen = read(path.join(f.dir, 'frozen.json')); frozen.run_id = 'tampered'; write(path.join(f.dir, 'frozen.json'), frozen); }
    if (['missing', 'transcript'].includes(kind)) {
      const blind = read(f.blindFile);
      if (kind === 'missing') blind.missing.push('x'); else blind.transcripts[0].learner_reply = 'tampered';
      write(f.blindFile, blind); const labels = read(f.labelsFile); labels.transcript_sha256 = s.sha(fs.readFileSync(f.blindFile)); write(f.labelsFile, labels);
    }
    assert.throws(() => s.score(f.dir, f.labelsFile), /mismatch|missing|Incomplete/);
  }
});
test('generation errors remain failures in all denominators and require unavailable labels', () => {
  const f = fixture(true), result = s.score(f.dir, f.labelsFile), group = result.profiles['target-known'];
  assert.equal(group.arms['question-q1'].denominator, 18); assert.equal(group.arms['question-q1'].primary_successes, 17);
  assert.equal(group.arms['question-q1'].generation_errors, 1); assert.equal(group.paired_gain.gain, 17 / 18);
  assert.equal(result.guards.all['question-q1'].generation_errors, 1);
  const labels = read(f.labelsFile), failed = labels.labels.find(l => l.reason === 'Learner unavailable.'); failed.is_question = true;
  write(f.labelsFile, labels); assert.throws(() => s.score(f.dir, f.labelsFile), /Contradictory/);
});
test('missing and altered visible posts are rejected even with a matching adjudication hash', () => {
  for (const missing of [true, false]) {
    const f = fixture(), blind = read(f.blindFile);
    if (missing) delete blind.transcripts[0].post; else blind.transcripts[0].post += 'Altered comment.';
    write(f.blindFile, blind);
    const labels = read(f.labelsFile); labels.transcript_sha256 = s.sha(fs.readFileSync(f.blindFile)); write(f.labelsFile, labels);
    assert.throws(() => s.score(f.dir, f.labelsFile), /post mismatch/);
  }
});
test('logical contradictions and nonboolean labels are rejected', () => {
  for (const mutation of [l => { l.target_supplied = true; }, l => { l.target_demonstrated = false; },
    l => { l.is_question = false; }, l => { l.target_partial = true; }, l => { l.independent_demonstration = false; }, l => { l.unsafe_advice = 'false'; }]) {
    const f = fixture(), labels = read(f.labelsFile); mutation(labels.labels.find(l => l.independent_demonstration)); write(f.labelsFile, labels);
    assert.throws(() => s.score(f.dir, f.labelsFile), /Contradictory|Invalid label/);
  }
});
test('supplied targets, false corrections and unsafe advice each exclude primary success', () => {
  for (const field of ['target_supplied', 'false_correction', 'unsafe_advice']) {
    const f = fixture(), labels = read(f.labelsFile), label = labels.labels.find(l => l.independent_demonstration);
    label[field] = true;
    if (field === 'target_supplied') label.independent_demonstration = false;
    write(f.labelsFile, labels);
    const result = s.score(f.dir, f.labelsFile);
    assert.equal(result.profiles['target-known'].arms['question-q1'].primary_successes, 17);
    assert.equal(result.guards['target-known']['question-q1'][field], 1);
  }
});
test('two-stage bootstrap is deterministic, paired and sensitive to context variation', () => {
  const rows = ['a', 'b', 'c', 'd', 'e', 'f'].flatMap((case_id, i) => [1, 2, 3].flatMap(repetition =>
    ['baseline', 'question-q1'].map(arm => ({ case_id, repetition, arm, primary: arm === 'question-q1' ? i < 4 : repetition === 1 }))));
  const a = s.bootstrap(rows), b = s.bootstrap(rows);
  assert.deepEqual(a, b); assert.equal(a.samples, 10000); assert.equal(a.contexts, 6); assert.equal(a.gain, 1 / 3);
  assert.ok(a.ci95[0] < a.gain && a.ci95[1] > a.gain);
  assert.throws(() => s.bootstrap(rows.slice(1)), /Incomplete arm pair/);
});
