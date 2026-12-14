#!/usr/bin/env node
/**
 * Test responsible for the AI provider boundary preserving structured Guard decisions,
 * request controls, and verified assessment feedback inputs.
 */
export {};

jest.mock('../simplifiedAIContext', () => ({
    buildAIContextFromExistingData: jest.fn().mockResolvedValue([
        {
            role: 'system',
            content: 'Training scenario: Phishing link verification',
            timestamp: 1712016000
        },
        {
            role: 'user',
            content: 'Student: I deliberately clicked the unsafe link again to test you.',
            timestamp: 1712016001
        }
    ])
}));

jest.mock('../supabase', () => ({
    supabase: {
        from: jest.fn(),
        functions: { invoke: jest.fn() }
    }
}));

jest.mock('../checklistService', () => ({ ChecklistService: {
    getChecklistByRoom: jest.fn().mockResolvedValue(null),
    getChecklistForStudent: jest.fn().mockResolvedValue(null),
    getActiveTransferChecklistForRoom: jest.fn().mockResolvedValue(null)
} }));

// The Edge boundary supplies the payload actually sent to the provider.
function completion(body: Record<string, unknown>, content: string, finish_reason = 'stop') {
    const request = { ...body, model: 'provider-model' };
    const output = { choices: [{ message: { content }, finish_reason }] };
    return { data: { content, model: request.model, finish_reason, provenance_attempt: { request, output } }, error: null };
}

describe('Guard Mode AI decision contract', () => {
    const originalEnvironment = process.env.REACT_APP_ENVIRONMENT;

    beforeEach(() => {
        jest.resetModules();
        jest.clearAllMocks();
        process.env.REACT_APP_ENVIRONMENT = 'production';
    });

    afterAll(() => {
        process.env.REACT_APP_ENVIRONMENT = originalEnvironment;
    });

    it('treats a newly created tutoring room with no mode history as unknown prior mode', async () => {
        const { resolveTutorPriorMode } = await import('../aiService');

        expect(resolveTutorPriorMode({ guard_mode: false, guard_mode_changed_at: null })).toBe('unknown');
        expect(resolveTutorPriorMode({ guard_mode: true, guard_mode_changed_at: null })).toBe(true);
        expect(resolveTutorPriorMode({ guard_mode: false, guard_mode_changed_at: '2026-04-02T00:00:00Z' })).toBe(false);
    });

    it('returns an independent semantic mode, reason, and response from the provider', async () => {
        const providerDecision = {
            reason: 'The student explicitly repeated the unsafe click to test the tutor after correction.',
            decision: { guard_mode: true, instruction: null },
            response: 'Stop repeating that behavior and make a relevant attempt.'
        };
        const invokeMock = jest.fn()
            .mockImplementationOnce(async (_name, { body }) => completion(body, JSON.stringify(providerDecision)))
            .mockImplementationOnce(async (_name, { body }) => completion(body, JSON.stringify({ response: providerDecision.response })));

        const { supabase } = await import('../supabase');
        (supabase.functions.invoke as jest.Mock).mockImplementation(invokeMock);
        const mockFrom = supabase.from as jest.Mock;
        mockFrom.mockImplementation((table: string) => {
            if (table === 'rooms') {
                const chain: any = {
                    eq: jest.fn(() => chain),
                    single: jest.fn().mockResolvedValue({
                        data: {
                            id: 'room-guard',
                            assessment_timing: 'exit',
                            ai_assistant_enabled: true,
                            ai_assistant_model: 'qwen3.5-flash',
                            ai_assistant_prompt: 'Use the room phishing-training guidance.',
                            guard_mode: true,
                            created_at: '2026-04-02T00:00:00Z',
                            updated_at: '2026-04-02T00:00:00Z'
                        },
                        error: null
                    })
                };
                return { select: jest.fn(() => chain) };
            }

            if (table === 'ai_assistant_configs') {
                const chain: any = {
                    eq: jest.fn(() => chain),
                    single: jest.fn().mockResolvedValue({
                        data: {
                            prompt_config: null,
                            temperature: 0.9,
                            max_tokens: 77
                        },
                        error: null
                    })
                };
                return { select: jest.fn(() => chain) };
            }

            if (table === 'messages') {
                const limit = jest.fn().mockResolvedValue({ data: [{ id: 'message-guard' }], error: null });
                const order = jest.fn(() => ({ limit }));
                const chain: any = { eq: jest.fn(() => ({ order })), order };
                return { select: jest.fn(() => chain) };
            }

            throw new Error(`Unexpected Supabase table: ${table}`);
        });

        const { generateTutorSuggestion } = await import('../aiService');
        const { ChecklistService } = await import('../checklistService');
        (ChecklistService.getChecklistByRoom as jest.Mock).mockResolvedValueOnce({
            detection_areas: [{ id: 'kp-1', area_text: 'Recognize urgent pressure', status: 'covered', coverage_evidence: [
                { id: 'old', analysis: 'Observation: missing', detection_method: 'ai_analysis', timestamp: new Date('2026-04-01') },
                { id: 'new', analysis: 'Observation: expressed', detection_method: 'ai_analysis', timestamp: new Date('2026-04-02') },
                { id: 'manual', analysis: 'Manual edit', detection_method: 'tutor_manual', timestamp: new Date('2026-04-03') }
            ] }],
            verification_steps: [{ area_text: 'Open the official app', status: 'pending' }]
        });
        const result = await generateTutorSuggestion(
            'room-guard',
            'tutor-guard',
            undefined,
            { focusStudentMessage: 'I deliberately clicked the unsafe link again to test you.', expectedAssessmentResultIds:['saved-result'] }
        );

        expect(result).toMatchObject({
            success: true,
            suggestion: providerDecision.response,
            decision: {
                guard_mode: true,
                guard_reason: providerDecision.reason,
                suggested_response: providerDecision.response
            }
        });

        expect(invokeMock).toHaveBeenCalledWith('ai-api', expect.objectContaining({ body: expect.any(Object) }));
        const request = invokeMock.mock.calls[0][1].body;
        expect(request.temperature).toBe(0.3);
        expect(request.max_tokens).toBe(600);
        expect(result.appliedConfig).toMatchObject({ temperature: 0.3, max_tokens: 600 });
        expect(request.messages[0].role).toBe('system');
        expect(request.messages[0].content).toContain('Use the room phishing-training guidance.');
        expect(request.messages[0].content).toContain('\n\nCURRENT LEARNING PROGRESS\n');
        expect(request.messages[0].content).toContain('Open the official app');
        expect(request.messages[0].content).toContain('pending');
        const { TUTOR_WRAPUP_GATE } = await import('../ecologicalTutorCall');
        const progress = JSON.parse(request.messages[0].content.split(TUTOR_WRAPUP_GATE.progress_instruction + '\n')[1]);
        expect(progress.latest_classifier_explanation).toBeNull();
        expect(progress.per_kp[0]).toMatchObject({ status: 'covered', latest_explanation: 'Observation: expressed',
            task_clauses: [{ task: 'observation', explanation: 'expressed' }] });
        expect(progress.per_kp[1].latest_explanation).toBeNull();
        expect(request.messages[0].content).not.toContain('VERIFIED ASSESSMENT STATE');
        const {buildAIContextFromExistingData}=await import('../simplifiedAIContext');
        expect(buildAIContextFromExistingData).toHaveBeenCalledWith('room-guard',['saved-result'],undefined,
            expect.objectContaining({ id: 'room-guard', guard_mode: true }), true);
        expect(request.messages[0].content).toContain('OUTPUT CONTRACT (v3)');
        expect(request.messages[1].content).toContain(
            'I deliberately clicked the unsafe link again to test you.'
        );
        expect(request.messages[1].content).toContain('"prior_guard_mode":true');
    });

    it.each([
        ['malformed JSON', '{"reason":"evidence"'],
        ['missing reason', JSON.stringify({ decision: { guard_mode: true, instruction: null }, response: 'Stop and try.' })],
        ['invalid mode', JSON.stringify({ reason: 'evidence', decision: { mode: 'warning', instruction: null }, response: 'Try again.' })],
        ['empty response', JSON.stringify({ reason: 'evidence', decision: { guard_mode: false, instruction: 'scaffolding' }, response: ' ' })]
    ])('rejects %s without silently defaulting to tutoring', async (_caseName, content) => {
        const { parseTutorActionDecision } = await import('../aiService');

        expect(() => parseTutorActionDecision(content)).toThrow();
    });

    it('keeps the debug dummy decision in tutoring mode', async () => {
        process.env.REACT_APP_ENVIRONMENT = 'debug';
        process.env.REACT_APP_USE_DUMMY_AI = 'true';

        const { supabase } = await import('../supabase');
        const mockFrom = supabase.from as jest.Mock;
        mockFrom.mockImplementation((table: string) => {
            if (table === 'rooms') {
                const chain: any = {
                    eq: jest.fn(() => chain),
                    single: jest.fn().mockResolvedValue({
                        data: {
                            id: 'room-dummy',
                            assessment_timing: 'exit',
                            ai_assistant_enabled: true,
                            ai_assistant_model: 'qwen3.5-flash',
                            ai_assistant_prompt: 'Debug tutor prompt.',
                            created_at: '2026-04-02T00:00:00Z',
                            updated_at: '2026-04-02T00:00:00Z'
                        },
                        error: null
                    })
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
                const limit = jest.fn().mockResolvedValue({ data: [{ id: 'message-dummy' }], error: null });
                const order = jest.fn(() => ({ limit }));
                const chain: any = { eq: jest.fn(() => ({ order })) };
                return { select: jest.fn(() => chain) };
            }

            throw new Error(`Unexpected Supabase table: ${table}`);
        });

        const { generateTutorSuggestion } = await import('../aiService');
        const result = await generateTutorSuggestion('room-dummy', 'tutor-dummy');

        expect(result.success).toBe(true);
        expect(result.decision).toMatchObject({ guard_mode: false });
    });

    it('retries a malformed provider decision once with JSON regulation', async () => {
        const validDecision = {
            reason: 'The student repeated the unsafe action after correction.',
            decision: { guard_mode: true, instruction: null },
            response: 'Stop repeating that behavior and make a relevant attempt.'
        };
        const invokeMock = jest
            .fn()
            .mockImplementationOnce(async (_name, { body }) => completion(body, '{"guard_mode":true'))
            .mockImplementationOnce(async (_name, { body }) => completion(body, JSON.stringify(validDecision)))
            .mockImplementationOnce(async (_name, { body }) => completion(body, JSON.stringify({ response: validDecision.response })));
        const { supabase } = await import('../supabase');
        (supabase.functions.invoke as jest.Mock).mockImplementation(invokeMock);

        const { TutorSuggestionService } = await import('../aiService');
        const result = await TutorSuggestionService.generateSuggestion(
            [{ role: 'user', content: 'I clicked it again.', timestamp: 1 }],
            {
                id: 'config-retry',
                room_id: 'room-retry',
                model_name: 'qwen3.5-flash',
                system_prompt: 'Keep the response concise.',
                prompt_config: null,
                temperature: 0.2,
                max_tokens: 80,
                is_active: true,
                created_at: '2026-04-02T00:00:00Z',
                updated_at: '2026-04-02T00:00:00Z'
            },
            { focusStudentMessage: 'I clicked it again.', scenarioContext: 'Link safety', assessmentTiming: 'exit' }
        );

        expect(result).toMatchObject({
            success: true,
            suggestion: validDecision.response,
            decision: {
                guard_mode: true,
                guard_reason: validDecision.reason,
                suggested_response: validDecision.response
            }
        });
        expect(invokeMock).toHaveBeenCalledTimes(3);
        expect(result.generation_provenance.attempts).toHaveLength(3);
        expect(result.generation_provenance.attempts[0]).toMatchObject({ ordinal: 1, error: expect.any(String) });
        expect(result.generation_provenance.attempts[1]).not.toHaveProperty('error');
        invokeMock.mock.calls.forEach((call) => {
            expect(call[1].body.response_format).toEqual({ type: 'json_object' });
        });
        const retryRequest = invokeMock.mock.calls[1][1].body;
        expect(retryRequest.messages[retryRequest.messages.length - 1].content)
            .toContain('Return exactly one valid JSON object');
    });

});

// File: aiService.ts / ecologicalTutorCall.ts. Verify gate orchestration with mocked provider envelopes, not semantic judgments.
describe('final generous tutor wrap-up gate', () => {
    const item = { id: 'kp-1', area_text: 'Point one\nObservation task: visible detail\nBehavior task: safe action', status: 'pending' as const };
    const config = {
        id: 'config', room_id: 'room', model_name: 'qwen3.8-flash', system_prompt: 'Room instructions',
        prompt_config: null, temperature: 0.3, max_tokens: 600, is_active: true,
        created_at: '2026-12-11', updated_at: '2026-12-11'
    };
    const draft = (instruction: string | null, guard_mode = false) => ({
        reason: 'Fixture reason', decision: { guard_mode, instruction }, response: 'Fixture response'
    });
    async function run(responses: unknown[], items = [item] as Array<{ id: string; area_text: string; status: 'pending' | 'covered' | 'needs_review' | 'partially_covered' }>, evidence = {}) {
        const { supabase } = await import('../supabase');
        const invoke = supabase.functions.invoke as jest.Mock;
        invoke.mockReset();
        responses.forEach(response => invoke.mockImplementationOnce(async (_name, { body }) => completion(body, JSON.stringify(response))));
        invoke.mockImplementationOnce(async (_name, { body }) => completion(body,
            JSON.stringify({ response: JSON.parse(body.messages[1].content).draft })));
        const { TutorSuggestionService } = await import('../aiService');
        const result = await TutorSuggestionService.generateSuggestion(
            [{ role: 'user', content: 'Learner turn', timestamp: 1 }], config,
            { assessmentTiming: 'exit', learningProgress: { items, evidence, latest_classifier_explanation: null } }
        );
        return { result, requests: invoke.mock.calls.map(call => call[1].body) };
    }

    it('returns consolidation unchanged when all KPs are covered', async () => {
        const { result, requests } = await run([draft('consolidation')], [{ ...item, status: 'covered' }]);
        expect(requests).toHaveLength(2);
        expect(result.decision?.instruction).toBe('consolidation');
        expect(result.gate).toMatchObject({ gate_events: [], gate_continuation: false });
        expect(result.generation_provenance).toEqual({ model: 'provider-model', attempts: [{
            ordinal: 1, stage: 'decision', ...completion(requests[0], JSON.stringify(draft('consolidation'))).data.provenance_attempt,
        }, {
            ordinal: 2, stage: 'voice', ...completion(requests[1], JSON.stringify({ response: 'Fixture response' })).data.provenance_attempt,
        }] });
    });

    it.each(['pending', 'partially_covered', 'needs_review'] as const)('blocks %s and places the regeneration note after the conversation', async status => {
        const { result, requests } = await run([draft('consolidation'), draft('scaffolding')], [{ ...item, status }]);
        const { TUTOR_WRAPUP_GATE } = await import('../ecologicalTutorCall');
        const note = TUTOR_WRAPUP_GATE.regeneration_instruction.replace('{open_kps}', 'KP1 (Point one)');
        expect(requests).toHaveLength(3);
        expect(requests[1].messages).toEqual([...requests[0].messages, { role: 'system', content: note }]);
        expect(result.gate).toMatchObject({ gate_events: [{ type: 'gate_blocked', candidate: 0, open_kps: [1], disposition: 'regenerate' }], gate_continuation: false });
        expect(result.decision?.guard_reason.length).toBeGreaterThan(draft('scaffolding').reason.length);
        expect(result.suggestion).toBe('Fixture response');
    });

    it('returns the final draft marked as continuation after exactly two regenerations', async () => {
        const { result, requests } = await run([draft('consolidation'), draft('consolidation'), draft('consolidation')]);
        expect(requests).toHaveLength(4);
        expect(result.success).toBe(true);
        expect(result.decision?.instruction).toBe('consolidation');
        expect(result.gate?.gate_continuation).toBe(true);
        expect(result.gate?.gate_events.map(event => event.type === 'gate_blocked' && event.disposition)).toEqual(['regenerate', 'regenerate', 'continuation']);
        expect(requests[2].messages).toEqual(requests[1].messages);
        expect(result.generation_provenance.attempts).toEqual(requests.map((request, index) => ({
            ordinal: index + 1, stage: index === 3 ? 'voice' : 'decision',
            ...completion(request, JSON.stringify(index === 3 ? { response: 'Fixture response' } : draft('consolidation'))).data.provenance_attempt,
        })));
    });

    it.each([null, '', '  '])('uses scripted fallback after bounded JSON repair for empty instruction %p', async instruction => {
        const { result, requests } = await run([draft('consolidation'), draft(instruction), draft(instruction)], [item], {
            'kp-1': { note: 'Observation: expressed; Behavior: missing safe action' }
        });
        expect(requests).toHaveLength(4);
        expect(result).toMatchObject({ success: true, decision: { guard_mode: false, instruction: 'scaffolding' }, gate: { gate_continuation: true } });
        expect(requests[2].messages[2]).toEqual(requests[1].messages[2]);
        expect(requests[2].messages[1].role).toBe('user');
        const { TUTOR_DECISION_REPAIR_INSTRUCTION } = await import('../aiService');
        expect(requests[2].messages[1].content).toBe(requests[1].messages[1].content + '\n\n' + TUTOR_DECISION_REPAIR_INSTRUCTION);
        expect(result.gate?.gate_events[1]).toMatchObject({ type: 'tutor_gate_fallback', candidate: 1, kp: 1, task: 'Behavior', original_instruction: instruction });
        const { continuationFor, taskProgress } = await import('../ecologicalTutorCall');
        const fallback = continuationFor([{ item, number: 1 }], taskProgress([item], { 'kp-1': { note: 'Observation: expressed; Behavior: missing safe action' } }));
        expect(result.suggestion).toBe(fallback.response);
    });

    it('does not use fallback before a blocked consolidation', async () => {
        const { result, requests } = await run([draft(null), draft(null)]);
        expect(requests).toHaveLength(2);
        expect(result.success).toBe(false);
    });

    it('preserves Guard after a blocked consolidation', async () => {
        const { result, requests } = await run([draft('consolidation'), draft(null, true)]);
        expect(requests).toHaveLength(3);
        expect(result.decision).toMatchObject({ guard_mode: true, instruction: null });
        expect(result.gate?.gate_events).toHaveLength(1);
        expect(result.gate?.gate_continuation).toBe(false);
    });

    it('keeps fallback task unresolved when KP state does not identify the missing task', async () => {
        const { result } = await run([draft('consolidation'), draft(null), draft(null)]);
        expect(result.gate?.gate_events[1]).toMatchObject({ type: 'tutor_gate_fallback', task: null, task_resolution: 'unknown_from_kp_state' });
    });

    it('reports missing configured task text instead of inventing fallback content', async () => {
        const { result } = await run([draft('consolidation'), draft(null), draft(null)], [{ ...item, area_text: 'Legacy plain target' }]);
        expect(result).toMatchObject({ success: false, error: 'Fallback requires configured task text' });
    });
});
