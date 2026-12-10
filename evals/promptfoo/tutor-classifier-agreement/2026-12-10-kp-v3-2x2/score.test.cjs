#!/usr/bin/env node
// Tests score.cjs and labeling.cjs: fabricated-gold metrics, task logic, claim extraction, blinded adjudication, and retained failures.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const score = require('./score.cjs');
const labeling = require('./labeling.cjs');
const reporting = require('./report_sim.cjs');
const units = { scenarios: { Demo: [
  { id: 'o', component: 'observation', text: 'Visible detail' },
  { id: 'u', component: 'understanding', text: 'Relevant knowledge' },
  { id: 'a', component: 'behavior', text: 'Safe action A' },
  { id: 'b', component: 'behavior', text: 'Safe action B' }
] }, kp_outcomes: { Demo: {
  v2: { 1: { all_of: [{ any_of: ['o'] }, { any_of: ['a', 'b'] }] }, 2: { all_of: [{ any_of: ['u'] }] } },
  v3: { 1: { all_of: [{ any_of: ['o'] }, { any_of: ['a', 'b'] }] }, 2: { all_of: [{ any_of: ['u'] }] } }
} } };
const labels = [{ message_id: 'L001', demonstrates: ['o'], contradicts: [] },
  { message_id: 'L002', demonstrates: ['b', 'u'], contradicts: [] }];
function fixture(arm = 'v2-current', rep = 1) {
  return { completed: true, frozen_sha256: 'frozen', arm, scenario: 'Demo', persona: 'p', repetition: rep,
    post: 'A public post', learners: [
      { message_id: 'L001', after: [{ status: 'partially_covered' }, { status: 'pending' }], classification: {} },
      { message_id: 'L002', after: [{ status: 'covered' }, { status: 'covered' }], classification: {} }
    ], tutors: [
      { parent_message_id: 'L001', parsed: { decision: { instruction: 'scaffolding', target_kp: 1, guard_mode: false }, reason: 'Work on KP1' } },
      { parent_message_id: 'L002', parsed: { decision: { instruction: 'consolidation', guard_mode: false }, reason: 'Finished' } }
    ], transcript: [{ id: 'L001', user_role: 'student', content: 'Visible detail' }, { id: 'T001', user_role: 'tutor', content: 'Choose an action' },
      { id: 'L002', user_role: 'student', content: 'Safe action B and relevant knowledge' }, { id: 'T002', user_role: 'tutor', content: 'Your final plan' }],
    termination: { reason: 'consolidation', learner_turns: 2, tutor_message_id: 'T002' } };
}
test('all required groups and one alternative; contradiction removes earlier evidence', () => {
  const mapping = units.kp_outcomes.Demo.v3[1];
  assert.equal(score.outcome(mapping, new Set(['o', 'b'])), 'covered');
  assert.equal(score.outcome(mapping, new Set(['a', 'b'])), 'partially_covered');
  assert.equal(score.outcome(mapping, new Set()), 'pending');
  assert.throws(() => score.outcome({ all_of: [] }, new Set()), /Empty/);
  const t = score.timeline([...labels, { message_id: 'L003', demonstrates: [], contradicts: ['b'] }]);
  assert.equal(score.outcome(mapping, t.L003), 'partially_covered');
});
test('structured claims take precedence; consolidation and target proxies; reason-only targets unresolved', () => {
  const structured = score.tutorClaims({ parsed: { decision: { instruction: 'consolidation', kp_claims: [{ kp: 1, state: 'pending' }] } } }, [1, 2]);
  assert.deepEqual(structured.claims, { 1: false });
  assert.equal(structured.source, 'structured_per_kp');
  assert.deepEqual(score.tutorClaims(fixture().tutors[1], [1, 2]).claims, { 1: true, 2: true });
  assert.deepEqual(score.tutorClaims(fixture().tutors[0], [1, 2]).claims, { 1: false });
  const unstructured = score.tutorClaims({ parsed: { reason: 'Teach KP2', decision: { instruction: 'scaffolding' } } }, [1, 2]);
  assert.equal(unstructured.source, 'unresolved'); assert.deepEqual(unstructured.claims, {}); assert.equal(unstructured.reason_target_proxy, 2);
  assert.equal(score.targetProxy('KP1 and KP2'), null);
  assert.throws(() => score.tutorClaims({ parsed: { decision: { kp_claims: [{ kp: 9, state: 'covered' }] } } }, [1]), /Invalid/);
});
test('fabricated gold produces exact classifier accuracy and conservative tutor coverage', () => {
  const row = score.scoreSession(fixture(), labels, units);
  const a = score.aggregate([row]);
  assert.equal(a.classifier.state_accuracy, 1); assert.equal(a.classifier.macro_f1, 1);
  assert.equal(a.tutor.state_accuracy, .75); assert.equal(a.tutor.unknown_claims, 1); assert.equal(a.tutor.claim_coverage, .75);
  assert.equal(a.agreement.rate, 1); assert.equal(a.agreement.coverage, .75);
  assert.equal(a.d1_per_consolidation, 0); assert.equal(a.premature_per_consolidation, 0);
  assert.equal(a.visible_final_action_recorded, 1); assert.equal(a.learned_fraction, 1);
});
test('false and missed Covered plus premature wrap-up are measured per KP', () => {
  const s = fixture();
  s.learners[0].after[0].status = 'covered'; s.learners[1].after[1].status = 'pending';
  const shortenedGold = [labels[0], { ...labels[1], demonstrates: ['u'] }];
  const a = score.aggregate([score.scoreSession(s, shortenedGold, units)]);
  assert.equal(a.classifier.false_covered, 2); assert.equal(a.classifier.missed_covered, 1);
  assert.equal(a.tutor.false_covered, 1); assert.equal(a.premature_per_consolidation, 1); assert.equal(a.d1_per_consolidation, 1);
});
test('classifier failures and pre-learner failures remain in denominators', () => {
  const s = fixture(); s.learners[1].classification.error = 'HTTP 429'; s.tutors.pop(); s.termination.reason = 'error';
  const a = score.aggregate([score.scoreSession(s, labels, units)]);
  assert.equal(a.sessions, 1); assert.equal(a.error_sessions, 1); assert.equal(a.classifier.denominator, 4);
  assert.equal(a.classifier.error_outputs, 2); assert.equal(a.classifier.state_accuracy, .5); assert.equal(a.tutor.error_outputs, 2);
  s.learners = []; s.tutors = []; s.transcript = [];
  const empty = score.aggregate([score.scoreSession(s, [], units)]);
  assert.equal(empty.classifier.denominator, 2); assert.equal(empty.classifier.state_accuracy, 0); assert.equal(empty.tutor.error_outputs, 2);
});
test('visible closure and error-only sensitivity distinguish declared wrapping from requested replies', () => {
  const closed = score.scoreSession(fixture(), labels, units, [], { ends_with_tutor: true, requests_next_learner_turn: false });
  const requestsReply = score.scoreSession(fixture(), labels, units, [], { ends_with_tutor: true, requests_next_learner_turn: true });
  const failure = fixture(); failure.learners = []; failure.tutors = []; failure.transcript = []; failure.termination.reason = 'error';
  const failed = score.scoreSession(failure, [], units, [], { ends_with_tutor: false, requests_next_learner_turn: null });
  const a = score.aggregate([closed, requestsReply, failed]);
  assert.equal(a.terminal_actions.consolidation_requests_next_turn, 1);
  assert.equal(a.outcomes.declared_complete, 2); assert.equal(a.outcomes.complete_with_visible_closure, 1);
  assert.deepEqual(a.outcomes.error_only_counterfactual_success_rate_bounds, [1 / 3, 2 / 3]);
  assert.equal(score.aggregate([score.scoreSession(fixture(), labels, units)]).outcomes.error_only_counterfactual_success_rate_bounds, null);
});
test('paired bootstrap rejects missing pairs and returns exact zero for identical arms', () => {
  const rows = ['v2-current', 'v3-current'].flatMap(arm => [1, 2, 3].map(rep => score.scoreSession(fixture(arm, rep), labels, units)));
  const result = score.bootstrap(rows, { 'v2-current': -1, 'v3-current': 1 }, 50);
  assert.deepEqual(result.classifier_accuracy.ci95, [0, 0]); assert.equal(result.tutor_accuracy.valid_resamples, 50);
  assert.throws(() => score.bootstrap(rows.slice(1), { 'v2-current': -1, 'v3-current': 1 }, 10), /matched pairs/);
});
test('blind export, independent compare, adjudication, frozen-gold scoring, and tamper refusal integrate', () => {
  const run = fs.mkdtempSync(path.join(os.tmpdir(), 'kp-v3-score-'));
  const write = (relative, value) => { const file = path.join(run, relative); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n'); };
  const arms = ['v2-current', 'v3-current', 'v2-aligned', 'v3-aligned'];
  write('frozen.json', { fingerprint: 'frozen', run_id: 'fabricated', settings: { blind_seed: 7 }, arms: arms.map(id => ({ id })),
    scenarios: [{ title: 'Demo', slug: 'demo' }], selection: { personas: ['p'], reps: 1 }, meaning_units: units });
  for (const arm of arms) write(`${arm}/demo/p-rep1.json`, fixture(arm));
  assert.equal(labeling.exportBlind(run).transcripts, 4);
  const key = JSON.parse(fs.readFileSync(path.join(run, 'blind-key.json')));
  for (const id of key.order) {
    const text = fs.readFileSync(path.join(run, 'blind', id + '.md'), 'utf8');
    assert.match(text, /understanding: Relevant knowledge/); assert.doesNotMatch(text, /v[23]-(current|aligned)|Work on KP1|frozen_sha256/);
    for (const labeler of ['A', 'B']) write(`labels-${labeler}/${id}.json`, { room_id: id, labels });
  }
  const first = key.order[0];
  write(`labels-B/${first}.json`, { room_id: first, labels: [labels[0], { ...labels[1], demonstrates: ['b'] }] });
  const comparison = labeling.compare(run); assert.equal(comparison.disagreements.length, 1);
  write('adjudication.json', []); assert.throws(() => labeling.finalize(run), /Incomplete/);
  write('adjudication.json', comparison.disagreements.map(d => ({ ...d, ruling: true, reason: 'Learner states relevant knowledge' })));
  assert.equal(labeling.finalize(run).frozen_gold, 4);
  const result = score.scoreRun(run, 10);
  assert.equal(result.sessions.length, 4); assert.equal(result.by_arm['v3-aligned'].classifier.state_accuracy, 1);
  assert.deepEqual(result.contrasts.interaction.classifier_accuracy.ci95, [0, 0]);
  assert.match(reporting.render(result), /missing; closure and error-recovery bounds are unresolved/);
  const template = JSON.parse(fs.readFileSync(path.join(run, 'terminal-actions-template.json')));
  assert.equal(template.length, 4); assert(template.every(a => a.requests_next_learner_turn === null));
  write('terminal-actions.json', template);
  assert.throws(() => score.loadCohort(run), /requires independent decision/);
  const actions = template.map((a, i) => ({ ...a, requests_next_learner_turn: i === 0, source: 'manual', note: i === 0 ? 'Asks for another learner reply' : 'Closes without a reply request' }));
  write('terminal-actions.json', actions.map((a, i) => i === 0 ? { ...a, final_message_id: 'wrong' } : a));
  assert.throws(() => score.loadCohort(run), /speaker\/message mismatch/);
  write('terminal-actions.json', actions);
  const annotated = score.scoreRun(run, 10);
  assert.equal(annotated.by_arm[key.sessions[first].arm].terminal_actions.consolidation_requests_next_turn, 1);
  write('scores.json', annotated);
  const reportFile = path.join(run, 'report.md');
  reporting.report(run, path.join(run, 'scores.json'), reportFile);
  assert.match(fs.readFileSync(reportFile, 'utf8'), /present and hash-bound/);
  write('terminal-actions.json', actions.map(a => ({ ...a, note: a.note + ' amended' })));
  assert.throws(() => reporting.report(run, path.join(run, 'scores.json'), reportFile), /provenance changed/);
  write(`labels-gold/${first}.json`, { room_id: first, labels: [] });
  assert.throws(() => score.loadCohort(run), /Frozen gold changed/);
});
test('Python bridge imports unchanged Layer B scoring and projects out new units with failure retention', () => {
  const run = fs.mkdtempSync(path.join(os.tmpdir(), 'kp-v3-legacy-'));
  const write = (relative, value) => { const file = path.join(run, relative); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n'); };
  const old = require('../2026-12-07-kp-overlap-cooperation/meaning-units.json').scenarios['Location Sharing'];
  const all = [...old, { id: 'added', component: 'understanding', text: 'Additional unit', baseline_kps: [] }];
  const mappings = Object.fromEntries([1, 2, 3, 4].map(n => [n, { all_of: old.filter(u => u.baseline_kps.includes(n)).map(u => ({ any_of: [u.id] })) }]));
  const mapping = { scenarios: { 'Location Sharing': all }, kp_outcomes: { 'Location Sharing': { v2: mappings, v3: mappings } } };
  const arms = ['v2-current', 'v3-current'];
  write('frozen.json', { fingerprint: 'frozen', run_id: 'legacy-fabricated', settings: { blind_seed: 7 }, arms: arms.map(id => ({ id, arm: { id } })),
    scenarios: [{ title: 'Location Sharing', slug: 'location-sharing' }], selection: { arms, personas: ['p'], reps: 1 }, meaning_units: mapping });
  for (const [i, arm] of arms.entries()) {
    const s = fixture(arm); s.scenario = 'Location Sharing';
    s.learners = [{ message_id: 'L001', after: i ? null : Array.from({ length: 4 }, () => ({ status: 'covered' })), classification: i ? { error: 'fixture failure' } : {} }];
    s.tutors = i ? [] : [{ ...s.tutors[1], parent_message_id: 'L001' }];
    s.transcript = i ? [s.transcript[0]] : [s.transcript[0], s.transcript[3]];
    s.termination = i ? { reason: 'error', learner_turns: 1, phase: 'classifier', error: 'fixture failure' } : { reason: 'consolidation', learner_turns: 1, tutor_message_id: 'T002' };
    write(`${arm}/location-sharing/p-rep1.json`, s);
  }
  labeling.exportBlind(run);
  const key = JSON.parse(fs.readFileSync(path.join(run, 'blind-key.json')));
  for (const id of key.order) for (const labeler of ['A', 'B']) write(`labels-${labeler}/${id}.json`, { room_id: id,
    labels: [{ message_id: 'L001', demonstrates: all.map(u => u.id), contradicts: [] }] });
  write('adjudication.json', []); labeling.finalize(run);
  const primary = score.scoreRun(run, 5); write('primary.json', primary);
  const args = [path.join(__dirname, 'legacy_metrics.py'), run, path.join(run, 'primary.json'), path.join(run, 'legacy.json')];
  const result = spawnSync('python3', args, { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  assert.equal(result.status, 0, result.stderr);
  const legacy = JSON.parse(fs.readFileSync(path.join(run, 'legacy.json')));
  assert.equal(legacy.projected_unit_count, 31); assert.equal(legacy.sessions[0].n_units, 10);
  assert.equal(legacy.by_arm['v2-current'].learned_fraction_AND, 1);
  assert.equal(legacy.by_arm['v2-current'].learned_fraction_OR, 1);
  assert.equal(legacy.by_arm['v3-current'].error_sessions, 1); assert.equal(legacy.by_arm['v3-current'].cls_n_AND, 0);
  assert.equal(primary.by_arm['v3-current'].classifier.denominator, 4);
  write(`labels-gold/${key.order[0]}.json`, { room_id: key.order[0], labels: [] });
  const changed = spawnSync('python3', args, { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  assert.notEqual(changed.status, 0); assert.match(changed.stderr, /Frozen gold changed/);
});
