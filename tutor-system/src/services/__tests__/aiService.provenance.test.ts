#!/usr/bin/env node
// Covers aiService.ts: retain exact Edge attempts across repairs and failures, and fail closed without provenance.
import { TutorSuggestionService } from '../aiService';
import { supabase } from '../supabase';

jest.mock('../supabase', () => ({ supabase: { functions: { invoke: jest.fn() } } }));

const config = {
  id: 'config', room_id: 'room', model_name: 'client-model', system_prompt: 'Be concise.',
  prompt_config: null, temperature: 0.3, max_tokens: 600, is_active: true,
  created_at: '2026-12-12', updated_at: '2026-12-12',
};
const content = '{"reason":"fixture","decision":{"guard_mode":false,"instruction":"scaffolding"},"response":"Check the sender."}';
const request = {
  model: 'provider-model', messages: [{ role: 'system', content: 'Be concise.' }, { role: 'user', content: 'Check this link.' }],
  temperature: 0.3, max_tokens: 600, response_format: { type: 'json_object' }, enable_thinking: false,
};
const output = { choices: [{ finish_reason: 'stop', message: { content } }] };
const success = { data: { ok: true, data: { content, model: 'provider-model', finish_reason: 'stop',
  provenance_attempt: { request, output } } }, error: null };
const voiceContent = '{"response":"Check the sender."}';
const voiceOutput = { choices: [{ finish_reason: 'stop', message: { content: voiceContent } }] };
const voiceSuccess = { data: { content: voiceContent, provenance_attempt: { request, output: voiceOutput } }, error: null };
const run = () => TutorSuggestionService.generateSuggestion(
  [{ role: 'user', content: 'Check this link.', timestamp: 1 }], config, { assessmentTiming: 'exit' },
);

beforeEach(() => jest.resetAllMocks());

test('single draft uses the exact Edge request and raw output, not client configuration', async () => {
  (supabase.functions.invoke as jest.Mock).mockResolvedValueOnce(success).mockResolvedValueOnce(voiceSuccess);
  const result = await run();
  expect(result.success).toBe(true);
  expect(result.generation_provenance).toEqual({ model: 'provider-model', attempts: [
    { ordinal: 1, stage: 'decision', request, output }, { ordinal: 2, stage: 'voice', request, output: voiceOutput },
  ] });
  expect(result.generation_provenance.attempts[0].request).toBe(request);
  expect(result.generation_provenance.attempts[0].output).toBe(output);
});

test('provider failure retains its exact request from the non-2xx Edge response', async () => {
  const envelope = { error: { code: 'AI_PROVIDER_ERROR' }, data: { provenance_attempt: { request, error: 'AI_PROVIDER_ERROR' } } };
  (supabase.functions.invoke as jest.Mock).mockResolvedValue({ data: null,
    error: { message: 'Edge returned non-2xx', context: new Response(JSON.stringify(envelope), { status: 502 }) } });
  const result = await run();
  expect(result).toMatchObject({ success: false, suggestion: '', error: 'AI_PROVIDER_ERROR' });
  expect(result.generation_provenance).toEqual({ model: 'provider-model', attempts: [{ ordinal: 1, stage: 'decision', request, error: 'AI_PROVIDER_ERROR' }] });
  expect(supabase.functions.invoke).toHaveBeenCalledTimes(1);
});

test.each(['AI_OUTPUT_INVALID', 'length'])('retains %s output and its error before the successful repair', async failure => {
  const failedOutput = failure === 'length' ? { choices: [{ finish_reason: 'length', message: { content: '{' } }] } : 'invalid provider JSON';
  const failed = failure === 'length'
    ? { data: { content: '{', finish_reason: 'length', provenance_attempt: { request, output: failedOutput } }, error: null }
    : { data: { error: { code: failure }, data: { provenance_attempt: { request, output: failedOutput, error: failure } } }, error: null };
  (supabase.functions.invoke as jest.Mock).mockResolvedValueOnce(failed).mockResolvedValueOnce(success).mockResolvedValueOnce(voiceSuccess);
  const result = await run();
  expect(result.success).toBe(true);
  expect(result.generation_provenance.attempts).toEqual([
    { ordinal: 1, stage: 'decision', request, output: failedOutput, error: expect.any(String) },
    { ordinal: 2, stage: 'decision', request, output },
    { ordinal: 3, stage: 'voice', request, output: voiceOutput },
  ]);
});

test('a failed later redraft retains earlier attempts', async () => {
  const invalidContent = '{}';
  (supabase.functions.invoke as jest.Mock)
    .mockResolvedValueOnce({ data: { content: invalidContent, provenance_attempt: { request, output: invalidContent } }, error: null })
    .mockResolvedValueOnce({ data: { error: { code: 'AI_PROVIDER_ERROR' }, data: { provenance_attempt: { request, error: 'AI_PROVIDER_ERROR' } } }, error: null });
  const result = await run();
  expect(result.success).toBe(false);
  expect(result.generation_provenance.attempts).toEqual([
    { ordinal: 1, stage: 'decision', request, output: invalidContent, error: expect.any(String) },
    { ordinal: 2, stage: 'decision', request, error: 'AI_PROVIDER_ERROR' },
  ]);
});

test.each([undefined, { request }, { request: { model: 'provider-model' }, output }])('does not offer a suggestion with incomplete provenance: %p', async provenance_attempt => {
  (supabase.functions.invoke as jest.Mock).mockResolvedValue({ data: { content, provenance_attempt }, error: null });
  const result = await run();
  expect(result).toMatchObject({ success: false, suggestion: '' });
  expect(result.error).toContain('provenance is missing');
});
