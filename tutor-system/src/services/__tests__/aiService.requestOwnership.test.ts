/** Tests aiService.ts and simplifiedAIContext.ts: room/learner ownership controls provider progress and history inputs. */
import { OAI_MODEL } from '../aiModels';

import { generateTutorSuggestion, TutorSuggestionService } from '../aiService';
import { supabase } from '../supabase';
import { ChecklistService } from '../checklistService';
import * as packaging from '../ecologicalTutorCall';
import type { AIAssistantConfig, ConversationMessage } from '../../types';
import { transferAssessmentService } from '../transferAssessmentService';
import { assessmentResultMessage, deliveredAnswerRow, deliveredQuestionRow } from '../../test-support/transferRoomFixtures';

jest.mock('../supabase', () => ({ supabase: { from: jest.fn(), functions: { invoke: jest.fn() } } }));
jest.mock('../checklistService', () => ({ ChecklistService: {
  getChecklistByRoom: jest.fn(),
  getChecklistForStudent: jest.fn(),
  getActiveTransferChecklistForRoom: jest.fn()
} }));
jest.mock('../transferAssessmentService', () => ({ transferAssessmentService: { readAssessmentHistory: jest.fn() } }));

const room = {
  assessment_timing: 'exit' as const,
  id: 'room-request', ai_assistant_enabled: true, ai_assistant_model: OAI_MODEL,
  ai_assistant_prompt: 'Room prompt snapshot', guard_mode: false,
  guard_mode_changed_at: '2026-11-01T00:00:00Z', practice_type: 'phishing',
  title: 'Scenario title snapshot', description: 'Scenario description snapshot',
  pre_populated_dialogue: [{ user_name: 'Opening learner', role: 'student', message: 'Opening discussion' }],
  created_at: '2026-11-01T00:00:00Z', updated_at: '2026-11-02T00:00:00Z'
};
const config: AIAssistantConfig = {
  id: 'config-request', room_id: room.id, model_name: OAI_MODEL,
  system_prompt: 'Packaging prompt', prompt_config: null, temperature: 0.3,
  max_tokens: 600, is_active: true, created_at: room.created_at, updated_at: room.updated_at
};
const decision = { reason: 'Fixture evidence', decision: { guard_mode: false, instruction: 'scaffolding' }, response: 'Fixture response' };
const from = supabase.from as jest.Mock;
const invoke = supabase.functions.invoke as jest.Mock;

function completion(body: Record<string, unknown>, value: unknown) {
  const content = JSON.stringify(value);
  return { data: { content, provenance_attempt: {
    request: { ...body, model: OAI_MODEL }, output: { choices: [{ message: { content }, finish_reason: 'stop' }] },
  } }, error: null };
}

function configureQueries(roomData: object | null = room, roomError: object | null = null, messageRows: object[] = [
  { id: 'message-1', content: 'Latest learner turn', user_role: 'student', user_id: 'learner-1', created_at: room.updated_at }
]) {
  const projections: Array<{ table: string; columns: string }> = [];
  const messagePages = [
    messageRows,
    []
  ];
  from.mockImplementation((table: string) => {
    const query: any = {
      select: jest.fn((columns: string) => { projections.push({ table, columns }); return query; }),
      eq: jest.fn(() => query), order: jest.fn(() => query), or: jest.fn(() => query),
      single: jest.fn().mockResolvedValue(table === 'rooms'
        ? { data: roomData, error: roomError }
        : { data: { prompt_config: null, temperature: 0.6, max_tokens: 123 }, error: null }),
      range: jest.fn().mockImplementation(() => Promise.resolve({ data: messagePages.shift() ?? [], error: null })),
      limit: jest.fn().mockResolvedValue({ data: [{ id: 'message-1' }], error: null })
    };
    return query;
  });
  return projections;
}

beforeEach(() => {
  jest.clearAllMocks();
  (ChecklistService.getChecklistByRoom as jest.Mock).mockResolvedValue(null);
  (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue(null);
  (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(null);
  invoke.mockImplementation(async (_name, { body }) => {
    const userInput = body.messages.find((message: { role: string }) => message.role === 'user').content;
    const voiceDraft = userInput.startsWith('{') ? JSON.parse(userInput).draft : undefined;
    return completion(body, voiceDraft === undefined ? decision : { response: voiceDraft });
  });
});

afterEach(() => jest.restoreAllMocks());

describe('suggestion room ownership', () => {
  it('uses one projected room acquisition for config, scenario, history and prior mode', async () => {
    const projections = configureQueries();
    const result = await generateTutorSuggestion(room.id, 'tutor-1');

    expect(result.success).toBe(true);
    const roomQueries = projections.filter(query => query.table === 'rooms');
    expect(roomQueries).toHaveLength(1);
    expect(roomQueries[0].columns.split(', ')).toEqual([
      'id', 'ai_assistant_enabled', 'ai_assistant_model', 'ai_assistant_prompt', 'guard_mode',
      'guard_mode_changed_at', 'practice_type', 'title', 'description', 'pre_populated_dialogue', 'created_at', 'updated_at', 'assessment_timing'
    ]);
    expect(projections.filter(query => query.table === 'ai_assistant_configs')).toHaveLength(1);
    const request = invoke.mock.calls[0][1].body;
    expect(request.messages[0].content).toContain(room.ai_assistant_prompt);
    const payload = JSON.parse(request.messages[1].content.split('\n').pop());
    expect(payload).toMatchObject({
      scenario_context: `${room.title} — ${room.description}`,
      prior_guard_mode: false,
      student_message: 'Student: Latest learner turn'
    });
    expect(payload.conversation_history).toContain('Opening discussion');
    expect(payload.conversation_history).toContain('Latest learner turn');
    expect(result.appliedConfig).toMatchObject({ model_name: room.ai_assistant_model, system_prompt: room.ai_assistant_prompt });
    expect(result.contextMessages).toEqual(['message-1']);
  });

  it.each([
    ['disabled', { ...room, ai_assistant_enabled: false }, null],
    ['missing', null, null],
    ['failed read', null, { message: 'Room read unavailable' }]
  ])('stops a %s room before configuration, history or provider acquisition', async (_name, data, error) => {
    const projections = configureQueries(data, error);
    const result = await generateTutorSuggestion(room.id, 'tutor-1');
    expect(result).toMatchObject({ success: false, error: 'AI assistant is not enabled for this room', contextMessages: [] });
    expect(projections.map(query => query.table)).toEqual(['rooms']);
    expect(invoke).not.toHaveBeenCalled();
    expect(ChecklistService.getChecklistByRoom).not.toHaveBeenCalled();
  });

  it('keeps cyberbullying on its server-owned early-return path', async () => {
    const projections = configureQueries({ ...room, practice_type: 'cyberbullying' });
    const draft = {
      room_id: room.id, parent_message_id: 'student-message', raw_character: 'same_age_peer',
      raw_response: 'Draft fixture', raw_guard_mode: false, reason: 'Fixture reason',
      context_messages: ['student-message'], generation_provenance: { source: 'fixture' }
    };
    invoke.mockResolvedValue({ data: { data: draft }, error: null });
    const result = await generateTutorSuggestion(room.id, 'tutor-1', undefined, { parentMessageId: 'student-message' });
    expect(result).toMatchObject({ success: true, cyberbullyingDraft: draft });
    expect(projections.map(query => query.table)).toEqual(['rooms']);
    expect(ChecklistService.getChecklistByRoom).not.toHaveBeenCalled();
    expect(invoke).toHaveBeenCalledWith('ai-api', {
      body: { operation: 'cyberbullying_suggest', room_id: room.id, parent_message_id: 'student-message', character: null },
      headers: { 'x-application-user-id': 'tutor-1' }
    });
  });

  it('still blocks provider generation on focused learner assessment readiness with the shared snapshot', async () => {
    const projections = configureQueries(room, null, [deliveredQuestionRow, deliveredAnswerRow]);
    (transferAssessmentService.readAssessmentHistory as jest.Mock).mockResolvedValue({ history_readiness: {
      ready: false, result_message_ids: [], handled_answer_message_ids: [],
      pending_answer_message_ids: [deliveredAnswerRow.id], unavailable_assessment_ids: []
    } });
    const result = await generateTutorSuggestion(room.id, 'tutor-1', undefined, {
      focusStudentId: deliveredAnswerRow.user_id
    });
    expect(result).toMatchObject({ success: false, error: 'ASSESSMENT_RESULT_UNAVAILABLE: Assessment processing is incomplete.' });
    expect(transferAssessmentService.readAssessmentHistory).toHaveBeenCalledWith(room.id, deliveredAnswerRow.assessment_id);
    expect(projections.filter(query => query.table === 'rooms')).toHaveLength(1);
    expect(invoke).not.toHaveBeenCalled();
  });
});

describe('suggestion learning-progress ownership', () => {
  // File: aiService.ts / simplifiedAIContext.ts. Real context packaging and mocked transport prove result ownership and gate targeting.
  it.each([
    ['in_dialogue', true], ['in_dialogue', false], ['exit', true], ['exit', false]
  ] as const)('prioritizes the latest failed target only for stored timing=%s enabled=%s', async (timing, enabled) => {
    const resultMessage = assessmentResultMessage('failed', 2, deliveredAnswerRow.id);
    configureQueries({ ...room, assessment_timing: timing, in_room_assessment_enabled: enabled }, null, [
      { ...deliveredQuestionRow, assessment_item_id: 'B' }, deliveredAnswerRow, resultMessage
    ]);
    (transferAssessmentService.readAssessmentHistory as jest.Mock).mockResolvedValue({ history_readiness: {
      ready: true, result_message_ids: [resultMessage.id], handled_answer_message_ids: [],
      pending_answer_message_ids: [], unavailable_assessment_ids: []
    } });
    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue({
      student_id: deliveredAnswerRow.user_id,
      detection_areas: [
        { id: 'A', area_text: 'Target A\nBehavior task: task A', status: 'pending' },
        { id: 'B', area_text: 'Target B\nBehavior task: task B', status: 'needs_review' }
      ], verification_steps: []
    });
    for (const instruction of ['consolidation', null, null]) {
      invoke.mockImplementationOnce(async (_name, { body }) => completion(body, {
        reason: 'Fixture reason', decision: { guard_mode: false, instruction }, response: 'Fixture response'
      }));
    }
    const result = await generateTutorSuggestion(room.id, 'tutor-1', undefined, {
      focusStudentId: deliveredAnswerRow.user_id, assessmentTiming: timing
    });
    expect(result.success).toBe(true);
    const firstTarget = timing === 'in_dialogue' ? 2 : 1;
    expect(result.gate?.gate_events[0]).toMatchObject({ type: 'gate_blocked', open_kps: timing === 'in_dialogue' ? [2, 1] : [1, 2] });
    expect(result.gate?.gate_events[1]).toMatchObject({ type: 'tutor_gate_fallback', kp: firstTarget });
    const request = invoke.mock.calls[0][1].body;
    const payload = JSON.parse(request.messages[1].content.split('\n').pop());
    expect(payload.conversation_history).toContain(resultMessage.id);
    const progress = JSON.parse(request.messages[0].content.split(packaging.TUTOR_WRAPUP_GATE.progress_instruction + '\n')[1]);
    expect(progress.per_kp[1].status).toBe('needs_review');
    expect(progress.per_kp[1].latest_assessment).toEqual(timing === 'in_dialogue'
      ? expect.objectContaining({ targetItemId: 'B', outcome: 'failed' }) : undefined);
  });

  it('carries a passed result and covered target into the tutor payload and leaves only the next target open', async () => {
    const resultMessage = assessmentResultMessage('passed', 1, deliveredAnswerRow.id);
    configureQueries({ ...room, assessment_timing: 'in_dialogue' }, null, [
      { ...deliveredQuestionRow, assessment_item_id: 'B' }, deliveredAnswerRow, resultMessage
    ]);
    (transferAssessmentService.readAssessmentHistory as jest.Mock).mockResolvedValue({ history_readiness: {
      ready: true, result_message_ids: [resultMessage.id], handled_answer_message_ids: [],
      pending_answer_message_ids: [], unavailable_assessment_ids: []
    } });
    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue({
      student_id: deliveredAnswerRow.user_id,
      detection_areas: [
        { id: 'A', area_text: 'Target A\nBehavior task: task A', status: 'pending' },
        { id: 'B', area_text: 'Target B\nBehavior task: task B', status: 'covered' }
      ], verification_steps: []
    });
    invoke.mockImplementationOnce(async (_name, { body }) => completion(body, { ...decision, decision: { guard_mode: false, instruction: 'consolidation' } }));
    const result = await generateTutorSuggestion(room.id, 'tutor-1', undefined, {
      focusStudentId: deliveredAnswerRow.user_id, assessmentTiming: 'in_dialogue'
    });
    expect(result.success).toBe(true);
    expect(result.gate?.gate_events[0]).toMatchObject({ type: 'gate_blocked', open_kps: [1] });
    const request = invoke.mock.calls[0][1].body;
    const progress = JSON.parse(request.messages[0].content.split(packaging.TUTOR_WRAPUP_GATE.progress_instruction + '\n')[1]);
    expect(progress.per_kp[1]).toMatchObject({ status: 'covered', latest_assessment: { targetItemId: 'B', outcome: 'passed', terminal: true } });
    expect(request.messages[1].content).toContain(resultMessage.id);
  });

  it('refuses a stale caller timing before provider generation', async () => {
    configureQueries({ ...room, assessment_timing: 'in_dialogue' });
    const result = await generateTutorSuggestion(room.id, 'tutor-1', undefined, { assessmentTiming: 'exit' });
    expect(result.success).toBe(false);
    expect(result.error).toContain('ASSESSMENT_CONDITION_UNAVAILABLE');
    expect(invoke).not.toHaveBeenCalled();
  });
  const progressFor = (studentId: string) => ({
    student_id: studentId,
    progress_policy_version: 'transfer_v1',
    detection_areas: [{ area_text: `${studentId}-observation`, status: 'covered' }],
    verification_steps: [{ area_text: `${studentId}-behavior`, status: 'pending' }]
  });

  it('sends only the focused learner progress to the provider even when quizzes are disabled', async () => {
    configureQueries({ ...room, transfer_learning_enabled: false });
    (ChecklistService.getChecklistForStudent as jest.Mock).mockImplementation(async (_roomId, studentId) => progressFor(studentId));
    (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(progressFor('learner-2'));
    (ChecklistService.getChecklistByRoom as jest.Mock).mockResolvedValue(progressFor('legacy-owner'));

    const result = await generateTutorSuggestion(room.id, 'tutor-1', undefined, { focusStudentId: 'learner-1' });

    expect(result.success).toBe(true);
    expect(ChecklistService.getChecklistForStudent).toHaveBeenCalledWith(room.id, 'learner-1');
    expect(ChecklistService.getActiveTransferChecklistForRoom).not.toHaveBeenCalled();
    expect(ChecklistService.getChecklistByRoom).not.toHaveBeenCalled();
    const system = invoke.mock.calls[0][1].body.messages[0].content;
    expect(system).toContain('- learner-1-observation: covered');
    expect(system).toContain('- learner-1-behavior: pending');
    expect(system).not.toContain('learner-2');
    expect(system).not.toContain('legacy-owner');
  });

  it('uses the sole learner checklist when the caller has no explicit learner focus', async () => {
    configureQueries();
    (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(progressFor('sole-learner'));

    const result = await generateTutorSuggestion(room.id, 'tutor-1');

    expect(result.success).toBe(true);
    expect(ChecklistService.getActiveTransferChecklistForRoom).toHaveBeenCalledWith(room.id);
    expect(ChecklistService.getChecklistForStudent).not.toHaveBeenCalled();
    expect(ChecklistService.getChecklistByRoom).not.toHaveBeenCalled();
    expect(invoke.mock.calls[0][1].body.messages[0].content).toContain('- sole-learner-observation: covered');
  });

  it('uses legacy room progress only when no learner is selected and no transfer checklist exists', async () => {
    configureQueries();
    (ChecklistService.getChecklistByRoom as jest.Mock).mockResolvedValue(progressFor('legacy-owner'));

    const result = await generateTutorSuggestion(room.id, 'tutor-1');

    expect(result.success).toBe(true);
    expect(ChecklistService.getChecklistForStudent).not.toHaveBeenCalled();
    expect(ChecklistService.getActiveTransferChecklistForRoom).toHaveBeenCalledWith(room.id);
    expect(ChecklistService.getChecklistByRoom).toHaveBeenCalledWith(room.id);
    expect(invoke.mock.calls[0][1].body.messages[0].content).toContain('- legacy-owner-observation: covered');
  });

  it.each([
    ['focused read unavailable', 'learner-1', 'Progress read unavailable'],
    ['ambiguous room ownership', undefined, 'UNSUPPORTED_ROOM_SCOPE: transfer assessment requires one identified learner']
  ])('stops provider generation when %s', async (_label, focusStudentId, message) => {
    configureQueries();
    const reader = focusStudentId ? ChecklistService.getChecklistForStudent : ChecklistService.getActiveTransferChecklistForRoom;
    (reader as jest.Mock).mockRejectedValue(new Error(message));

    const result = await generateTutorSuggestion(room.id, 'tutor-1', undefined, { focusStudentId });

    expect(result).toMatchObject({ success: false, error: message });
    expect(ChecklistService.getChecklistByRoom).not.toHaveBeenCalled();
    expect(invoke).not.toHaveBeenCalled();
  });

  it('does not substitute another learner or legacy room progress when focused progress is absent', async () => {
    configureQueries();
    (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(progressFor('learner-2'));
    (ChecklistService.getChecklistByRoom as jest.Mock).mockResolvedValue(progressFor('legacy-owner'));

    const result = await generateTutorSuggestion(room.id, 'tutor-1', undefined, { focusStudentId: 'learner-1' });

    expect(result.success).toBe(true);
    expect(ChecklistService.getActiveTransferChecklistForRoom).not.toHaveBeenCalled();
    expect(ChecklistService.getChecklistByRoom).not.toHaveBeenCalled();
    expect(invoke.mock.calls[0][1].body.messages[0].content).not.toContain('learner-2');
    expect(invoke.mock.calls[0][1].body.messages[0].content).not.toContain('legacy-owner');
    expect(invoke.mock.calls[0][1].body.messages[0].content).not.toContain('\n\nCURRENT LEARNING PROGRESS\n');
  });
});

describe('suggestion history packaging', () => {
  // File: aiService.ts. Invalid timing rejects before either request builder can invoke transport.
  it.each(['phase0', 'ecological'] as const)('rejects missing/invalid %s timing before transport', async version => {
    for (const assessmentTiming of [undefined, null, '', 'off', 'EXIT']) {
      await expect(TutorSuggestionService.generateSuggestion([], {
        ...config, prompt_config: { prompt_comparison: { version } } as AIAssistantConfig['prompt_config']
      }, { assessmentTiming: assessmentTiming as any })).rejects.toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
    }
    await expect(TutorSuggestionService.generateSuggestion([], config, undefined as any))
      .rejects.toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
    expect(invoke).not.toHaveBeenCalled();
  });
  const mixedHistory: ConversationMessage[] = [
    { role: 'system', content: 'Scenario from history', timestamp: 1 },
    { role: 'user', content: 'First learner entry', timestamp: 2 },
    { role: 'assistant', content: 'Tutor history entry', timestamp: 3 },
    { role: 'user', content: 'Last learner entry', timestamp: 4 }
  ];

  it.each(['phase0', 'ecological'] as const)('preserves full history and branch format for %s', async version => {
    const history = mixedHistory.map(message => Object.freeze({ ...message }));
    Object.freeze(history);
    const ecologicalSerializer = jest.spyOn(packaging, 'conversationMessagesToHistoryText');
    const phase0Builder = jest.spyOn(packaging, 'buildPhase0ChatCompletionMessages');
    const ecologicalBuilder = jest.spyOn(packaging, 'buildEcologicalChatCompletionMessages');
    const result = await TutorSuggestionService.generateSuggestion(history, {
      ...config, prompt_config: { prompt_comparison: { version } } as AIAssistantConfig['prompt_config']
    }, { focusStudentMessage: 'Explicit focus', priorMode: true, assessmentTiming: 'exit' });

    expect(result.success).toBe(true);
    const request = invoke.mock.calls[0][1].body;
    expect(request.messages.map((message: {role: string}) => message.role)).toEqual(['system', 'user']);
    expect(history).toEqual(mixedHistory);
    if (version === 'phase0') {
      expect(phase0Builder).toHaveBeenCalledTimes(1);
      expect(ecologicalBuilder).not.toHaveBeenCalled();
      expect(ecologicalSerializer).not.toHaveBeenCalled();
      mixedHistory.forEach(message => expect(request.messages[1].content).toContain(`${message.role}: ${message.content}`));
    } else {
      expect(phase0Builder).not.toHaveBeenCalled();
      expect(ecologicalBuilder).toHaveBeenCalledTimes(1);
      expect(ecologicalSerializer).toHaveBeenCalledTimes(1);
      const payload = JSON.parse(request.messages[1].content.split('\n').pop());
      expect(payload).toMatchObject({ scenario_context: 'Scenario from history', student_message: 'Explicit focus', prior_guard_mode: true });
      expect(payload.conversation_history).toBe(packaging.conversationMessagesToHistoryText(mixedHistory));
      expect(payload.conversation_history).toContain('First learner entry');
      expect(payload.conversation_history).toContain('Tutor history entry');
      expect(payload.conversation_history).toContain('Last learner entry');
    }
  });

  it.each([
    ['inferred', mixedHistory, undefined, 'Last learner entry'],
    ['whitespace focus', mixedHistory, '  ', 'Last learner entry'],
    ['empty', [], undefined, 'What should I look for in this post?']
  ])('packages %s student focus without changing history', async (_name, history, focusStudentMessage, expectedFocus) => {
    await TutorSuggestionService.generateSuggestion(history, config, { focusStudentMessage, assessmentTiming: 'exit' });
    const payload = JSON.parse(invoke.mock.calls[0][1].body.messages[1].content.split('\n').pop());
    expect(payload.student_message).toBe(expectedFocus);
    expect(payload.conversation_history).toBe(history.length ? packaging.conversationMessagesToHistoryText(history) : '(no prior turns)');
  });

  it('packages an empty phase0 history with scenario only', async () => {
    await TutorSuggestionService.generateSuggestion([], {
      ...config, prompt_config: { prompt_comparison: { version: 'phase0' } } as AIAssistantConfig['prompt_config']
    }, { assessmentTiming: 'exit' });
    expect(invoke.mock.calls[0][1].body.messages[1].content).toContain('Recent conversation:\nScenario context: Phishing training room\n\n');
  });
});
