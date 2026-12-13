import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { selectMajorityLearningEvents, TRANSFER_ANALYSIS_SYSTEM_PROMPT } from '../learningAnalysisPrompt';
import { ACTIVE_TUTOR_AGENT_PROMPT } from '../prompts/activeTutorAgentPrompt';

const sha256 = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');

test('majority votes on both item identity and event kind, preserving a real supporting event', () => {
  const a = { item_id: 'a', kind: 'initial_signal', evidence_quote: 'actual evidence' };
  const b = { item_id: 'b', kind: 'initial_signal' };
  expect(selectMajorityLearningEvents([{ events: [a,b] }, { events: [a] }, { events: [] }])).toEqual([a]);
  expect(selectMajorityLearningEvents([{ events: [a] }, { events: [{ ...a, kind: 'demonstrated_understanding' }] }, { events: [] }])).toEqual([]);
  expect(() => selectMajorityLearningEvents([{ events: [a] }])).toThrow('ANALYSIS_INCOMPLETE');
  expect(() => selectMajorityLearningEvents([{ events: [a,a] }, { events: [] }, { events: [] }])).toThrow('AI_OUTPUT_INVALID');
});

test('classifier and tutor prompt sources match the validated v3.4.2 within-KP hierarchy bundle', () => {
  const bundle = JSON.parse(readFileSync(resolve(__dirname,
    '../../../../evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/prompts/v34-within-kp-hierarchy.json'), 'utf8'));
  const classifierSource = readFileSync(resolve(__dirname, '../learningAnalysisPrompt.ts'), 'utf8');
  const tutorSource = readFileSync(resolve(__dirname, '../prompts/activeTutorAgentPrompt.ts'), 'utf8');

  expect(sha256(classifierSource)).toBe(bundle.classifier_source_sha256);
  expect(sha256(tutorSource)).toBe(bundle.tutor_source_sha256);
  expect(TRANSFER_ANALYSIS_SYSTEM_PROMPT).toContain('Entailment is strictly ONE-WAY (deep => shallow) and strictly WITHIN ONE point');
  expect(TRANSFER_ANALYSIS_SYSTEM_PROMPT).toContain('Generic verdict ≠ Understanding');
  expect(TRANSFER_ANALYSIS_SYSTEM_PROMPT).toContain('Watch the event-name trap');
  expect(ACTIVE_TUTOR_AGENT_PROMPT).toContain('Do not drag the learner backward to repeat an Observation or Understanding task');
  expect(ACTIVE_TUTOR_AGENT_PROMPT).toContain('CURRENT LEARNING PROGRESS and CLASSIFIER PROGRESS labels are authoritative for closing points');
});
