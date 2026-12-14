import { OAI_MODEL } from '../aiModels';
/** Purpose: verify visible Qwen provider failures and strict structured-decision parsing. */

jest.mock('../simplifiedAIContext', () => ({
    buildAIContextFromExistingData: jest.fn()
}));

jest.mock('../supabase', () => ({
    supabase: {
        from: jest.fn(),
        functions: { invoke: jest.fn() }
    }
}));

import { generateTutorSuggestion } from '../aiService';
import { buildAIContextFromExistingData } from '../simplifiedAIContext';
import { supabase } from '../supabase';

const mockBuildAIContext = buildAIContextFromExistingData as jest.MockedFunction<typeof buildAIContextFromExistingData>;
const mockSupabaseFrom = supabase.from as jest.Mock;
const mockSupabaseInvoke = supabase.functions.invoke as jest.Mock;

function configureSupabaseMocks() {
    mockSupabaseFrom.mockImplementation((table: string) => {
        if (table === 'rooms') {
            const roomResult = {
                id: 'room-123',
                ai_assistant_enabled: true,
                assessment_timing: 'exit',
                ai_assistant_model: 'gpt-4o-mini',
                ai_assistant_prompt: 'Use room-level tutor guidance.',
                created_at: '2026-03-20T00:00:00Z',
                updated_at: '2026-03-26T00:00:00Z'
            };
            const chain: any = {
                eq: jest.fn(() => chain),
                single: jest.fn().mockResolvedValue({ data: roomResult, error: null })
            };
            return { select: jest.fn(() => chain) };
        }
        if (table === 'ai_assistant_configs') {
            const chain: any = {
                eq: jest.fn(() => chain),
                single: jest.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } })
            };
            return { select: jest.fn(() => chain) };
        }
        if (table === 'messages') {
            const limit = jest.fn().mockResolvedValue({ data: [{ id: 'message-1' }, { id: 'message-2' }] });
            const order = jest.fn(() => ({ limit }));
            return { select: jest.fn(() => ({ eq: jest.fn(() => ({ order })) })) };
        }
        if (table === 'session_checklists') {
            const chain: any = {
                eq: jest.fn(() => chain),
                limit: jest.fn().mockResolvedValue({ data: [], error: null }),
                single: jest.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } })
            };
            return { select: jest.fn(() => chain) };
        }
        throw new Error(`Unexpected Supabase table: ${table}`);
    });
}

describe('AI Service provider failure behavior', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockBuildAIContext.mockResolvedValue([
            { role: 'system', content: 'You are helping a tutor guide a phishing discussion.', timestamp: 1 },
            { role: 'user', content: 'Student: This Nintendo Switch offer looks suspicious.', timestamp: 2 }
        ]);
        configureSupabaseMocks();
        mockSupabaseInvoke.mockResolvedValue({
            data: null,
            error: { message: 'AI provider returned HTTP 401' }
        });
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('returns the Qwen provider error instead of a dummy suggestion when the API responds with 401', async () => {
        const result = await generateTutorSuggestion('room-123', 'tutor-123');
        expect(result.success).toBe(false);
        expect(result.error).toContain('401');
        expect(result.suggestion).toBe('');
        expect(result.contextMessages).toEqual(['message-1', 'message-2']);
    });

    it('accepts a successful structured Qwen decision', async () => {
        const decisionContent = JSON.stringify({
            reason: 'The student is examining the sender address.',
            decision: { guard_mode: false, instruction: 'scaffolding' },
            response: 'What makes the sender address look suspicious to you?'
        });
        mockSupabaseInvoke.mockImplementation(async (_name, { body }) => {
            const content = mockSupabaseInvoke.mock.calls.length === 1 ? decisionContent
                : JSON.stringify({ response: JSON.parse(body.messages[1].content).draft });
            return {
            data: { content, provenance_attempt: {
                request: { ...body, model: OAI_MODEL }, output: { choices: [{ message: { content }, finish_reason: 'stop' }] },
            } }, error: null
            };
        });

        const result = await generateTutorSuggestion('room-123', 'tutor-123');
        expect(result.success).toBe(true);
        expect(result.suggestion).toBe('What makes the sender address look suspicious to you?');
        expect(result.appliedConfig).toMatchObject({
            model_name: OAI_MODEL,
            system_prompt: 'Use room-level tutor guidance.'
        });
    });
});
