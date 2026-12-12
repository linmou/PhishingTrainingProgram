#!/usr/bin/env node
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  withinKpOutcome,
  strictAllTasksOutcome,
  cumulativeEvidence,
  detectTurnMismatch,
  scoreTargetedCase,
} = require('./scoring.cjs');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');

const DIR = __dirname;
const THREE_TASK_KP = {
  all_of: [
    { component: 'observation', any_of: ['O1'] },
    { component: 'understanding', any_of: ['U1'] },
    { component: 'behavior', any_of: ['B1'] },
  ],
};
const OBS_UND_KP = {
  all_of: [
    { component: 'observation', any_of: ['O1'] },
    { component: 'understanding', any_of: ['U1'] },
  ],
};
const OBS_BEH_KP = {
  all_of: [
    { component: 'observation', any_of: ['O1'] },
    { component: 'behavior', any_of: ['B1'] },
  ],
};

test('withinKpOutcome: downward entailment inside one KP (Behavior => Und => Obs)', () => {
  // Behavior satisfies Obs + Und in a 3-task KP
  assert.equal(withinKpOutcome(THREE_TASK_KP, new Set(['B1'])), 'covered');
  assert.equal(strictAllTasksOutcome(THREE_TASK_KP, new Set(['B1'])), 'partially_covered');

  // Behavior satisfies Obs in a 2-task (Obs + Beh) KP
  assert.equal(withinKpOutcome(OBS_BEH_KP, new Set(['B1'])), 'covered');

  // Understanding satisfies Obs in a 2-task (Obs + Und) KP
  assert.equal(withinKpOutcome(OBS_UND_KP, new Set(['U1'])), 'covered');
  assert.equal(strictAllTasksOutcome(OBS_UND_KP, new Set(['U1'])), 'partially_covered');
});

test('withinKpOutcome: upward non-entailment (shallow NEVER implies deep)', () => {
  assert.equal(withinKpOutcome(THREE_TASK_KP, new Set(['O1'])), 'partially_covered');
  assert.equal(withinKpOutcome(THREE_TASK_KP, new Set(['U1'])), 'partially_covered');
  assert.equal(withinKpOutcome(THREE_TASK_KP, new Set(['O1', 'U1'])), 'partially_covered');
  assert.equal(withinKpOutcome(OBS_UND_KP, new Set(['O1'])), 'partially_covered');
  assert.equal(withinKpOutcome(OBS_BEH_KP, new Set(['O1'])), 'partially_covered');
  assert.equal(withinKpOutcome(THREE_TASK_KP, new Set()), 'pending');
});

test('withinKpOutcome: cross-KP isolation (unrelated unit never credits this KP)', () => {
  assert.equal(withinKpOutcome(THREE_TASK_KP, new Set(['OTHER_KP_B'])), 'pending');
  assert.equal(withinKpOutcome(OBS_UND_KP, new Set(['A5b_app'])), 'pending');
});

test('withinKpOutcome: active contradiction blocks coverage even if deeper task shown, until repaired', () => {
  const tl = cumulativeEvidence([
    { message_id: 'L1', demonstrates: ['B1'], contradicts: [] },
    { message_id: 'L2', demonstrates: [], contradicts: ['U1'] },
    { message_id: 'L3', demonstrates: ['U1'], contradicts: [] },
  ]);
  assert.equal(withinKpOutcome(THREE_TASK_KP, tl[0].shown, tl[0].contradicted), 'covered');
  assert.equal(withinKpOutcome(THREE_TASK_KP, tl[1].shown, tl[1].contradicted), 'partially_covered');
  assert.equal(withinKpOutcome(THREE_TASK_KP, tl[2].shown, tl[2].contradicted), 'covered');
});

test('detectTurnMismatch catches premature claim on open KP and closed yes/no questions', () => {
  const items = [
    { status: 'covered' },
    { status: 'partially_covered' },
    { status: 'covered' },
    { status: 'pending' },
    { status: 'covered' },
  ];
  const m = detectTurnMismatch({
    instruction: 'scaffolding',
    guard_reason: 'Student confirmed KP2 is covered. Moving to KP3 next.',
    suggested_response: 'Does testdrive.info look like a real social media site?',
  }, items);
  assert.deepEqual(m.prematureClaimKps, [2]);
  assert.equal(m.redundantTargetKp, 3);
  assert.equal(m.yesNoQuestion, true);
});

test('scoreTargetedCase checks exact event kind and forbidden cross-KP spillover', () => {
  const tc = { id: 'T1', partition: 'guard', target_item_id: 'kp5', forbidden_other_item_ids: ['kp4'], expected_event: 'demonstrated_understanding' };
  assert.equal(scoreTargetedCase(tc, [{ item_id: 'kp5', kind: 'demonstrated_understanding' }], null).pass, true);
  assert.equal(scoreTargetedCase(tc, [{ item_id: 'kp5', kind: 'demonstrated_understanding' }, { item_id: 'kp4', kind: 'initial_signal' }], null).pass, false);
  assert.equal(scoreTargetedCase(tc, [{ item_id: 'kp5', kind: 'initial_signal' }], null).pass, false);
});

test('v3.4 prompt bundle compiles into Edge handler and removes stale contradictory rules', () => {
  const bundle = JSON.parse(fs.readFileSync(path.join(DIR, 'prompts/v34-within-kp-hierarchy.json'), 'utf8'));
  assert.ok(!bundle.classifier_source.includes('showing one task never implies another'));
  assert.ok(!bundle.classifier_source.includes('It cannot be counted as an implied explanation.'));
  assert.ok(bundle.classifier_source.includes('Observation task') && bundle.classifier_source.includes('deep => shallow'));
  assert.ok(bundle.classifier_source.includes('ONLY an Observation task'));
  assert.ok(bundle.classifier_source.includes('Watch the event-name trap'));
  assert.ok(bundle.classifier_source.includes('Generic verdict ≠ Understanding'));
  assert.ok(!bundle.classifier_source.includes('unofficial/fake/scam'));
  assert.ok(!bundle.tutor_source.includes('prioritize the dialogue history when it contains solid evidence that conflicts with a label'));
  assert.ok(bundle.tutor_source.includes('Do not drag the learner backward'));

  const snap = r.edgeSnapshot();
  const clsFile = snap.files.find(f => f.name === 'src/services/learningAnalysisPrompt.ts');
  clsFile.content = bundle.classifier_source;
  const edge = loadProduction(snap);
  assert.equal(typeof edge.createAssessmentApiHandler, 'function');
});
