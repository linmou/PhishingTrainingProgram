// Covers aiService.ts: voice history, settings, role routing, retries, failures and staged provenance.
import { TutorSuggestionService } from '../aiService';
import { buildTutorVoiceMessages, TUTOR_VOICE_REPAIR_INSTRUCTION } from '../prompts/tutorVoicePrompt';
import { supabase } from '../supabase';
import { PRESET_CONFIGS } from '../systemPrompts';
import type { AIAssistantConfig } from '../../types';

jest.mock('../supabase', () => ({ supabase: { functions: { invoke: jest.fn() } } }));

const invoke = supabase.functions.invoke as jest.Mock;
const config: AIAssistantConfig = {
  id: 'config', room_id: 'room', model_name: 'client-model', system_prompt: 'Room policy.',
  prompt_config: null, temperature: 0.9, max_tokens: 80, is_active: true,
  created_at: '2026-12-14', updated_at: '2026-12-14',
};
const draft = { reason: 'Fixture evidence.', decision: { guard_mode: false, instruction: 'scaffolding' }, response: 'Draft response.' };
const learnerMessage = 'Latest learner message.';
const run = (selectedConfig = config, options: Partial<Parameters<typeof TutorSuggestionService.generateSuggestion>[2]> = {}) =>
  TutorSuggestionService.generateSuggestion([{ role: 'user', content: learnerMessage, timestamp: 1 }], selectedConfig, { assessmentTiming: 'exit', ...options });

function queue(content: string, finish_reason = 'stop') {
  invoke.mockImplementationOnce(async (_name, { body }) => ({ data: { content, finish_reason,
    provenance_attempt: { request: { ...body, model: 'provider-model' }, output: { choices: [{ message: { content }, finish_reason }] } },
  }, error: null }));
}

beforeEach(() => invoke.mockReset());

test('voices the successful decision once, preserves other fields and records both exact attempts', async () => {
  queue(JSON.stringify(draft));
  queue('{"response":"Voiced response."}');
  const result = await run();
  expect(result).toMatchObject({ success: true, suggestion: 'Voiced response.', decision: {
    guard_mode: false, instruction: 'scaffolding', guard_reason: draft.reason, suggested_response: 'Voiced response.',
  } });
  expect(invoke).toHaveBeenCalledTimes(2);
  const bodies = invoke.mock.calls.map(call => call[1].body);
  expect(bodies[1].messages).toEqual(buildTutorVoiceMessages({ draft: draft.response, guardMode: false,
    instruction: 'scaffolding', voice: 'adult', recentTutorReplies: [] }));
  expect(bodies.map(body => body.temperature)).toEqual([0.3, 0.5]);
  bodies.forEach(body => expect(body).toMatchObject({ max_tokens: 600,
    enable_thinking: false, response_format: { type: 'json_object' } }));
  expect(invoke.mock.calls.map(call => call[0])).toEqual(['ai-api', 'ai-api']);
  expect(result.generation_provenance).toEqual({ model: 'provider-model', attempts: bodies.map((body, index) => ({
    ordinal: index + 1, stage: index === 0 ? 'decision' : 'voice', request: { ...body, model: 'provider-model' },
    output: { choices: [{ message: { content: index === 0 ? JSON.stringify(draft) : '{"response":"Voiced response."}' }, finish_reason: 'stop' }] },
  })) });
});

test.each([
  { name: 'empty conversation', history: [], expected: [] },
  { name: 'no assistant replies', history: [
    { role: 'system', content: 'Scenario context.', timestamp: 1 },
    { role: 'user', content: learnerMessage, timestamp: 2 },
  ], expected: [] },
  { name: 'only blank assistant replies', history: [
    { role: 'assistant', content: '', timestamp: 1 },
    { role: 'assistant', content: ' \n\t ', timestamp: 2 },
  ], expected: [] },
  { name: 'one assistant reply', history: [
    { role: 'assistant', content: '  One reply.\n', timestamp: 1 },
    { role: 'user', content: learnerMessage, timestamp: 2 },
  ], expected: ['  One reply.\n'] },
  { name: 'last two non-empty assistant replies in conversation order', history: [
    { role: 'assistant', content: 'Oldest reply.', timestamp: 1 },
    { role: 'user', content: 'Earlier learner message.', timestamp: 2 },
    { role: 'assistant', content: '  Earlier retained reply.\n', timestamp: 3 },
    { role: 'assistant', content: '', timestamp: 4 },
    { role: 'system', content: 'Scenario context.', timestamp: 5 },
    { role: 'assistant', content: 'Latest retained reply.', timestamp: 6 },
    { role: 'assistant', content: ' \n\t ', timestamp: 7 },
    { role: 'user', content: learnerMessage, timestamp: 8 },
  ], expected: ['  Earlier retained reply.\n', 'Latest retained reply.'] },
] satisfies Array<{ name: string; history: Parameters<typeof TutorSuggestionService.generateSuggestion>[0]; expected: string[] }>)('passes only recent tutor replies for $name', async ({ history, expected }) => {
  queue(JSON.stringify(draft));
  queue('{"response":"Voiced response."}');
  const result = await TutorSuggestionService.generateSuggestion(history, config, {
    assessmentTiming: 'exit', focusStudentMessage: 'Explicit learner focus.', scenarioContext: 'Explicit scenario.',
  });
  expect(result.success).toBe(true);
  expect(invoke).toHaveBeenCalledTimes(2);
  expect(JSON.parse(invoke.mock.calls[1][1].body.messages[1].content)).toEqual({
    draft: draft.response, guard_mode: false, instruction: 'scaffolding', recent_tutor_replies: expected,
  });
});

test.each([
  ['low', 'peer'], ['high', 'adult'], [undefined, 'adult'],
] as const)('routes role %p to %s and accepts an unchanged draft', async (role, voice) => {
  queue(JSON.stringify(draft));
  queue(JSON.stringify({ response: draft.response }));
  const promptConfig = { ...PRESET_CONFIGS.supportive_adult, detection_areas: [], verification_steps: [], role: { role: role ?? 'high' } };
  // Stored legacy data can omit role even though the current config type requires it.
  if (role === undefined) Reflect.deleteProperty(promptConfig, 'role');
  const selectedConfig = { ...config, prompt_config: promptConfig };
  const result = await run(selectedConfig);
  expect(result).toMatchObject({ success: true, suggestion: draft.response });
  expect(invoke.mock.calls[1][1].body.messages).toEqual(buildTutorVoiceMessages({ draft: draft.response,
    guardMode: false, instruction: 'scaffolding', voice, recentTutorReplies: [] }));
});

test.each(['low', 'high'] as const)('Guard overrides role %s', async role => {
  queue(JSON.stringify({ ...draft, decision: { guard_mode: true, instruction: null } }));
  queue('{"response":"Guard fixture."}');
  const result = await run({ ...config, prompt_config: { ...PRESET_CONFIGS.supportive_adult, detection_areas: [], verification_steps: [], role: { role } } });
  expect(result.success).toBe(true);
  expect(invoke.mock.calls[1][1].body.messages).toEqual(buildTutorVoiceMessages({ draft: draft.response,
    guardMode: true, instruction: null, voice: 'adult', recentTutorReplies: [] }));
});

test.each(['not JSON', '{"response":"ok","extra":true}', 'truncated', 'AI_OUTPUT_INVALID'])('repairs voice format failure %s once', async failure => {
  queue(JSON.stringify(draft));
  if (failure === 'AI_OUTPUT_INVALID') {
    invoke.mockImplementationOnce(async (_name, { body }) => ({ data: { error: { code: failure }, data: {
      provenance_attempt: { request: { ...body, model: 'provider-model' }, output: 'bad output', error: failure },
    } }, error: null }));
  } else {
    queue(failure, failure === 'truncated' ? 'length' : 'stop');
  }
  queue('{"response":"Repaired response."}');
  const result = await run();
  expect(result).toMatchObject({ success: true, suggestion: 'Repaired response.' });
  expect(invoke).toHaveBeenCalledTimes(3);
  expect(invoke.mock.calls.map(call => call[1].body.temperature)).toEqual([0.3, 0.5, 0.5]);
  const first = invoke.mock.calls[1][1].body.messages;
  const repaired = invoke.mock.calls[2][1].body.messages;
  expect(repaired).toEqual([first[0], { ...first[1], content: first[1].content + '\n\n' + TUTOR_VOICE_REPAIR_INSTRUCTION }]);
  expect(result.generation_provenance.attempts.map(attempt => attempt.stage)).toEqual(['decision', 'voice', 'voice']);
  expect(result.generation_provenance.attempts[1].error).toEqual(expect.any(String));
  expect(result.generation_provenance.attempts[2].error).toBeUndefined();
});

test('exhausted voice repairs fail the suggestion', async () => {
  queue(JSON.stringify(draft));
  queue('{}');
  queue('{"response":" "}');
  const result = await run();
  expect(result).toMatchObject({ success: false, suggestion: '', error: expect.stringContaining('AI response voice format invalid') });
  expect(result.decision).toBeUndefined();
  expect(invoke).toHaveBeenCalledTimes(3);
  expect(result.generation_provenance.attempts.map(attempt => attempt.stage)).toEqual(['decision', 'voice', 'voice']);
});

test.each(['provider', 'network', 'missing provenance'])('propagates %s voice failure through the existing failure result without retry', async failure => {
  queue(JSON.stringify(draft));
  if (failure === 'network') invoke.mockRejectedValueOnce(new Error('Network offline'));
  else if (failure === 'missing provenance') invoke.mockResolvedValueOnce({ data: { content: '{"response":"ok"}' }, error: null });
  else invoke.mockImplementationOnce(async (_name, { body }) => ({ data: { error: { code: 'AI_PROVIDER_ERROR' }, data: {
    provenance_attempt: { request: { ...body, model: 'provider-model' }, error: 'AI_PROVIDER_ERROR' },
  } }, error: null }));
  const result = await run();
  expect(result).toMatchObject({ success: false, suggestion: '', error: failure === 'network' ? 'Network offline'
    : failure === 'provider' ? 'AI_PROVIDER_ERROR' : expect.stringContaining('provenance is missing') });
  expect(invoke).toHaveBeenCalledTimes(2);
  expect(result.generation_provenance.attempts[0].error).toBeUndefined();
  expect(result.generation_provenance.attempts[1]).toEqual(failure === 'provider'
    ? expect.objectContaining({ stage: 'voice', error: 'AI_PROVIDER_ERROR' }) : undefined);
});

test.each(['consolidation', null])('voices only the final gate-continuation draft for instruction %p', async instruction => {
  queue(JSON.stringify({ ...draft, decision: { guard_mode: false, instruction: 'consolidation' } }));
  for (let index = 0; index < 2; index += 1) queue(JSON.stringify({ ...draft, decision: { guard_mode: false, instruction } }));
  queue('{"response":"Voiced continuation."}');
  const result = await run(config, { learningProgress: { items: [{ id: 'kp-1',
    area_text: 'Point one\nObservation task: visible detail\nBehavior task: safe action', status: 'pending' }],
    evidence: {}, latest_classifier_explanation: null } });
  expect(result).toMatchObject({ success: true, suggestion: 'Voiced continuation.',
    decision: { suggested_response: 'Voiced continuation.' }, gate: { gate_continuation: true } });
  expect(invoke).toHaveBeenCalledTimes(4);
  const input = JSON.parse(invoke.mock.calls[3][1].body.messages[1].content);
  expect(input.instruction).toBe(instruction === null ? 'scaffolding' : 'consolidation');
  expect(input.draft).toEqual(instruction === 'consolidation' ? draft.response : expect.any(String));
  expect(result.generation_provenance.attempts.map(attempt => attempt.stage)).toEqual(['decision', 'decision', 'decision', 'voice']);
});
