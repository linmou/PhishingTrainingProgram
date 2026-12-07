#!/usr/bin/env -S npx jest
// Covers learningFieldCoverage.ts: all-field evidence, quote/revision validation, and field-specific consensus.
import {
  hasCompleteFieldEvidence, isValidFieldEvent, isValidKnowledgeFields, selectMajorityFieldEvents,
} from '../learningFieldCoverage';
import { selectMajorityLearningEvents } from '../learningAnalysisPrompt';

const fields = { observation: 'Recognize a public invitation.', behavior: 'Invite trusted friends privately.' };
const proof = { verdict: 'demonstrated', evidence_quote: 'Strangers can see it.', explanation: 'Public visibility.', source_message_id: 'm', target_revision: 2 };
const item = { id: 'item', learning_fields: fields, learning_fields_version: 2 };
const assessment = (field: string, verdict = 'demonstrated') => ({ field, verdict, evidence_quote: 'Strangers can see it.', explanation: 'Current evidence.' });
const event = (assessments: any[], revision = 2) => ({
  item_id: 'item', target_revision: revision, kind: 'component_signal', evidence_message_id: 'm',
  evidence_type: 'recognition', evidence_quote: 'Strangers can see it.', explanation: 'Current evidence.',
  field_assessments: assessments,
});

test('coverage requires attributed demonstrations of both configured fields', () => {
  expect(hasCompleteFieldEvidence(fields, { observation: proof }, 2)).toBe(false);
  expect(hasCompleteFieldEvidence(fields, { behavior: proof }, 2)).toBe(false);
  expect(hasCompleteFieldEvidence(fields, { observation: proof, behavior: { ...proof, verdict: 'partial' } }, 2)).toBe(false);
  expect(hasCompleteFieldEvidence(fields, { observation: proof, behavior: { ...proof, verdict: 'contradiction' } }, 2)).toBe(false);
  expect(hasCompleteFieldEvidence(fields, { observation: proof, behavior: { ...proof, source_message_id: 'm2' } }, 2)).toBe(true);
  expect(hasCompleteFieldEvidence(fields, { observation: proof, behavior: { ...proof, evidence_quote: '' } }, 2)).toBe(false);
  expect(hasCompleteFieldEvidence({ understanding: 'Explain impact.', behavior: 'Support privately.' }, { observation: proof, behavior: proof }, 2)).toBe(false);
  for (const revision of [undefined, null, 0, -1, 1, '2']) {
    expect(hasCompleteFieldEvidence(fields, { observation: proof, behavior: proof }, revision)).toBe(false);
  }
  expect(hasCompleteFieldEvidence(fields, { observation: proof, behavior: { ...proof, target_revision: 1 } }, 2)).toBe(false);
  expect(hasCompleteFieldEvidence(fields, { observation: proof, behavior: { ...proof, target_revision: undefined } }, 2)).toBe(false);
});

test('new definitions require one recognition field and behavior, with no extra implicit requirements', () => {
  expect(isValidKnowledgeFields(fields)).toBe(true);
  expect(isValidKnowledgeFields({ understanding: 'Explain impact.', behavior: 'Support privately.' })).toBe(true);
  for (const value of [null, [], {}, { observation: 'Only recognition' }, { ...fields, behavior: ' ' },
    { ...fields, title: 'metadata' }, { ...fields, understanding: 'extra' }]) expect(isValidKnowledgeFields(value)).toBe(false);
});

test('a field judgment must match the current definition and a real current quote', () => {
  const valid = event([assessment('observation')]);
  expect(isValidFieldEvent(valid, item, 'Strangers can see it.')).toBe(true);
  expect(isValidFieldEvent({ ...valid, target_revision: 1 }, item, 'Strangers can see it.')).toBe(false);
  expect(isValidFieldEvent(valid, item, 'A different message.')).toBe(false);
  expect(isValidFieldEvent(event([assessment('unknown')]), item, 'Strangers can see it.')).toBe(false);
  expect(isValidFieldEvent(event([assessment('observation'), assessment('observation')]), item, 'Strangers can see it.')).toBe(false);
  expect(isValidFieldEvent(event([assessment('observation', 'missing')]), item, 'Strangers can see it.')).toBe(false);
  expect(isValidFieldEvent({ ...valid, kind: 'demonstrated_understanding' }, item, 'Strangers can see it.')).toBe(false);
  expect(isValidFieldEvent(event([]), item, 'Strangers can see it.')).toBe(false);
});

test('agreement about the item cannot award an unsupported field', () => {
  const observation = assessment('observation');
  const behavior = assessment('behavior');
  const result = selectMajorityLearningEvents([
    { events: [event([observation, behavior])] },
    { events: [event([observation])] },
    { events: [event([assessment('behavior', 'partial')])] },
  ]);
  expect(result).toHaveLength(1);
  expect(result[0].kind).toBe('component_signal');
  expect(result[0].field_assessments).toEqual([observation]);
});

test('field abstentions, conflicting verdicts, and different revisions do not create consensus', () => {
  expect(selectMajorityFieldEvents([
    { events: [event([assessment('behavior')])] },
    { events: [event([assessment('behavior', 'partial')])] },
    { events: [] },
  ])).toEqual([]);
  expect(selectMajorityFieldEvents([
    { events: [event([assessment('observation')], 1)] },
    { events: [event([assessment('observation')], 2)] },
    { events: [] },
  ])).toEqual([]);
  expect(() => selectMajorityFieldEvents([{ events: [] }])).toThrow('ANALYSIS_INCOMPLETE');
});

test('transfer needs its own consensus and cannot outrank a field contradiction', () => {
  const transfer = { ...event([assessment('observation'), assessment('behavior')]), kind: 'spontaneous_transfer' };
  const local = { ...transfer, kind: 'component_signal' };
  expect(selectMajorityFieldEvents([{ events: [transfer] }, { events: [local] }, { events: [] }])[0].kind).toBe('component_signal');
  expect(selectMajorityFieldEvents([{ events: [transfer] }, { events: [transfer] }, { events: [] }])[0].kind).toBe('spontaneous_transfer');
  const contradiction = { ...transfer, field_assessments: [assessment('behavior', 'contradiction')] };
  expect(selectMajorityFieldEvents([{ events: [contradiction] }, { events: [contradiction] }, { events: [] }])[0].kind).toBe('component_signal');
});
