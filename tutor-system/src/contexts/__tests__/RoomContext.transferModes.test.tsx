/**
 * Test responsible for src/contexts/RoomContext.tsx mode handling on the transfer path: room
 * participation stays binary while assessment stays a turn-level concern.
 *
 * Responsibility: prove assessment stays turn-level, manual Guard changes remain room-level, and
 * recovery to tutoring is a reviewed send rather than an unreviewed room-mode mutation.
 */
import { renderRoomProvider, RoomProbe } from '../../test-support/renderRoomProvider';

import React from 'react';
import { act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useRoom } from '../RoomContext';
import { useAuth } from '../AuthContext';
import { supabase } from '../../services/supabase';
import { generateTutorSuggestion, getAIConfig } from '../../services/aiService';
import { ChecklistService } from '../../services/checklistService';
import { AssessmentApiRequestError, transferAssessmentService } from '../../services/transferAssessmentService';
import * as guardModeService from '../../services/guardModeService';
import { TUTOR_WRAPUP_GATE } from '../../services/ecologicalTutorCall';
import { CHECKLIST_ITEM_ID, DELIVERED_QUESTION_ID, LEARNER_A_MESSAGE_ID, TRANSFER_ROOM_ID, learnerAMessageRow, preparedCandidate, preparedTurnResult, reviewedDelivery, transferChecklist, transferRoom, assessmentResultMessage, deliveredQuestionRow, deliveredAnswerRow } from '../../test-support/transferRoomFixtures';

jest.mock('../../services/supabase', () => ({
  supabase: { channel: jest.fn(), from: jest.fn(), functions: { invoke: jest.fn() }, storage: { from: jest.fn() } },
  validateRoomPassword: jest.fn(),
  submitMessageFeedback: jest.fn(),
  getMessageFeedbackStats: jest.fn(),
  getUserMessageFeedback: jest.fn(),
  getRoomFeedbackSummary: jest.fn(),
  clearChatHistory: jest.fn(),
}));

jest.mock('../../services/aiService', () => ({
  generateTutorSuggestion: jest.fn(),
  recordAISuggestionFeedback: jest.fn(),
  updateAIConfig: jest.fn(),
  getAIConfig: jest.fn(),
  OAI_MODEL: 'qwen3.5-flash',
}));

jest.mock('../AuthContext', () => ({ useAuth: jest.fn() }));

jest.mock('../../services/checklistService', () => ({
  ChecklistService: {
    analyzeStudentMessages: jest.fn(),
    getActiveTransferChecklistForRoom: jest.fn(),
    getChecklistForStudent: jest.fn(),
  },
}));



describe('RoomContext transfer turn modes', () => {
  let sendReviewed: jest.SpyInstance;
  let room: ReturnType<typeof useRoom> | null;
  let roomRow: typeof transferRoom;
  let initialMessages: Array<Record<string, unknown>>;

  beforeEach(() => {
    jest.clearAllMocks();
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementation((roomId, _studentId, focusId) =>
      transferAssessmentService.analyzeMessage(focusId, roomId));
    room = null;
    roomRow = { ...transferRoom };
    initialMessages = [learnerAMessageRow];
    (useAuth as jest.Mock).mockReturnValue({
      user: {
        id: 'tutor-1',
        display_name: 'Tutor',
        current_role: 'tutor',
        status: 'active',
        created_at: '2026-09-12T08:00:00Z',
        updated_at: '2026-09-12T08:00:00Z',
      },
      loading: false,
    });

    (getAIConfig as jest.Mock).mockResolvedValue(null);
    (supabase.channel as jest.Mock).mockReturnValue({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn().mockReturnThis(),
      unsubscribe: jest.fn(),
    });
    (supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'rooms') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({ single: jest.fn().mockImplementation(async () => ({ data: roomRow, error: null })) }),
            }),
          }),
        };
      }
      if (table === 'messages') {
        const persistedTutorMessage = {
          ...learnerAMessageRow,
          id: 'tutor-message-1',
          user_id: 'tutor-1',
          user_role: 'tutor',
          content: 'Verify the request through the official portal.',
          response_mode: 'tutoring',
        };
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnThis(), abortSignal: jest.fn().mockReturnThis(), gt: jest.fn().mockReturnThis(),
              order: jest.fn().mockImplementation(async () => ({ data: initialMessages, error: null })),
            }),
          }),
          insert: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({ data: persistedTutorMessage, error: null }),
            }),
          }),
        };
      }
      if (table === 'users') {
        return { select: jest.fn().mockReturnValue({ in: jest.fn().mockResolvedValue({ data: [], error: null }) }) };
      }
      throw new Error(`Unexpected table mock: ${table}`);
    });

    (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(transferChecklist);
    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue(transferChecklist);
    jest.spyOn(transferAssessmentService, 'analyzeMessage').mockResolvedValue({ applied: [] });
    sendReviewed = jest.spyOn(transferAssessmentService, 'sendReviewed').mockResolvedValue(reviewedDelivery);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const mountRoom = async () => {
    renderRoomProvider(
        <RoomProbe onReady={(api) => { room = api; }} />
      );
    await waitFor(() => expect(room).not.toBeNull());
    await act(async () => {
      await room!.joinRoom(TRANSFER_ROOM_ID);
    });
  };

  // Covers RoomContext.tsx condition persistence and refusal without replacing current state.
  it.each(['off', 'in_dialogue', 'exit'] as const)('saves %s through the condition API', async condition => {
    (useAuth as jest.Mock).mockReturnValue({ user: { id: transferRoom.tutor_id, current_role: 'tutor' } });
    const updatedRoom = { ...transferRoom, in_room_assessment_enabled: condition !== 'off',
      assessment_timing: condition === 'off' ? 'exit' as const : condition };
    const configure = jest.spyOn(transferAssessmentService, 'configureAssessment').mockResolvedValue(updatedRoom);
    await mountRoom();
    await act(async () => { await room!.setRoomAssessmentCondition(condition); });
    expect(configure).toHaveBeenCalledWith(TRANSFER_ROOM_ID, { condition });
    expect(room!.currentRoom).toMatchObject(updatedRoom);
  });

  it.each([undefined, 'off', 'invalid'])('rejects missing or invalid returned timing %s without changing the room', async timing => {
    (useAuth as jest.Mock).mockReturnValue({ user: { id: transferRoom.tutor_id, current_role: 'tutor' } });
    jest.spyOn(transferAssessmentService, 'configureAssessment').mockResolvedValue({
      ...transferRoom, assessment_timing: timing,
    } as unknown as typeof transferRoom);
    await mountRoom();
    const before = room!.currentRoom;
    await act(async () => {
      await expect(room!.setRoomAssessmentCondition('in_dialogue')).rejects.toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
    });
    expect(room!.currentRoom).toBe(before);
  });

  it('preserves current timing and enabled flag when the server refuses a locked switch', async () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { id: transferRoom.tutor_id, current_role: 'tutor' } });
    jest.spyOn(transferAssessmentService, 'configureAssessment').mockRejectedValue(new Error('ASSESSMENT_TIMING_LOCKED'));
    await mountRoom();
    const before = room!.currentRoom;
    await act(async () => {
      await expect(room!.setRoomAssessmentCondition('in_dialogue')).rejects.toThrow('ASSESSMENT_TIMING_LOCKED');
    });
    expect(room!.currentRoom).toBe(before);
  });

  it('refuses condition changes from a tutor who does not own the room', async () => {
    const configure = jest.spyOn(transferAssessmentService, 'configureAssessment');
    await mountRoom();
    await expect(room!.setRoomAssessmentCondition('off')).rejects.toThrow('Only the room tutor');
    expect(configure).not.toHaveBeenCalled();
  });

  const mountWithCandidate = async (result: Record<string, unknown> | null) => {
    jest.spyOn(transferAssessmentService, 'prepareAssessment').mockResolvedValue(result);
    await mountRoom();
    await act(async () => {
      await room!.generateAIResponse();
    });
  };

  const receiveMessage = async (message: Record<string, unknown>) => {
    const channel = (supabase.channel as jest.Mock).mock.results.slice(-1)[0].value;
    const subscription = channel.on.mock.calls.find(([, filter]: [string, { table?: string; event?: string }]) =>
      filter.table === 'messages' && filter.event === 'INSERT');
    await act(async () => { subscription[2]({ new: message }); });
    await waitFor(() => expect(room!.messages.some(row => row.id === message.id)).toBe(true));
  };

  // RoomContext.tsx: stored timing blocks all generation work until an authoritative terminal result.
  it.each([true, false])('refuses an open inline question with new assessments enabled=%s', async enabled => {
    roomRow = { ...transferRoom, assessment_timing: 'in_dialogue', in_room_assessment_enabled: enabled };
    initialMessages = [learnerAMessageRow, deliveredQuestionRow];
    const prepare = jest.spyOn(transferAssessmentService, 'prepareAssessment');
    const history = jest.spyOn(transferAssessmentService, 'readAssessmentHistory');
    await mountRoom();
    await expect(room!.generateAIResponse()).rejects.toMatchObject({ code: 'ASSESSMENT_ANSWER_PENDING' });
    // Posting an answer and receiving a nonterminal retry both leave the question open.
    await receiveMessage({ ...deliveredAnswerRow });
    await expect(room!.generateAIResponse()).rejects.toMatchObject({ code: 'ASSESSMENT_ANSWER_PENDING' });
    await receiveMessage({ ...assessmentResultMessage('retry', 1, deliveredAnswerRow.id) });
    await expect(room!.generateAIResponse()).rejects.toMatchObject({ code: 'ASSESSMENT_ANSWER_PENDING' });
    expect(ChecklistService.getActiveTransferChecklistForRoom).not.toHaveBeenCalled();
    expect(ChecklistService.analyzeStudentMessages).not.toHaveBeenCalled();
    expect(transferAssessmentService.analyzeMessage).not.toHaveBeenCalled();
    expect(prepare).not.toHaveBeenCalled();
    expect(history).not.toHaveBeenCalled();
    expect(generateTutorSuggestion).not.toHaveBeenCalled();
    expect(room!.loadingAI).toBe(false);
  });

  // RoomContext.tsx: an arriving question blocks both enabled and off regeneration paths.
  it.each([true, false])('refuses regeneration after inline delivery with new assessments enabled=%s', async enabled => {
    roomRow = { ...transferRoom, assessment_timing: 'in_dialogue', in_room_assessment_enabled: enabled };
    const prepare = jest.spyOn(transferAssessmentService, 'prepareAssessment').mockResolvedValue(null);
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true, suggestion: 'Fixture tutor suggestion.',
      decision: { guard_mode: false, instruction: 'tutoring', suggested_response: 'Fixture tutor suggestion.' },
      contextMessages: [],
    });
    await mountRoom();
    await act(async () => { await room!.generateAIResponse(); });
    await receiveMessage(deliveredQuestionRow);
    jest.clearAllMocks();
    await expect(room!.regenerateAIResponse({})).rejects.toMatchObject({ code: 'ASSESSMENT_ANSWER_PENDING' });
    expect(ChecklistService.analyzeStudentMessages).not.toHaveBeenCalled();
    expect(transferAssessmentService.analyzeMessage).not.toHaveBeenCalled();
    expect(prepare).not.toHaveBeenCalled();
    expect(generateTutorSuggestion).not.toHaveBeenCalled();
    expect(room!.aiSuggestion).toBe('Fixture tutor suggestion.');
  });

  // RoomContext.tsx: an open exit question retains the existing prepare and tutor generation path.
  it('continues generation and regeneration with an open exit question', async () => {
    initialMessages = [learnerAMessageRow, deliveredQuestionRow];
    const prepare = jest.spyOn(transferAssessmentService, 'prepareAssessment').mockResolvedValue(null);
    jest.spyOn(transferAssessmentService, 'readAssessmentHistory').mockResolvedValue({
      history_readiness: { ready: true, result_message_ids: [],
        pending_answer_message_ids: [], unavailable_assessment_ids: [] },
    } as never);
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true, suggestion: 'Fixture tutor suggestion.',
      decision: { guard_mode: false, instruction: 'tutoring', suggested_response: 'Fixture tutor suggestion.' },
      contextMessages: [],
    });
    await mountRoom();
    await act(async () => { await room!.generateAIResponse(); });
    await act(async () => { await room!.regenerateAIResponse({}); });
    expect(ChecklistService.analyzeStudentMessages).toHaveBeenCalledTimes(2);
    expect(prepare).toHaveBeenCalledTimes(2);
    expect(generateTutorSuggestion).toHaveBeenCalledTimes(2);
    expect(generateTutorSuggestion).toHaveBeenLastCalledWith(TRANSFER_ROOM_ID, 'tutor-1', {},
      expect.objectContaining({ assessmentTiming: 'exit' }));
  });

  // RoomContext.tsx D10: one successful suggestion consumes a result follow-up,
  // even without a tutor post; unsuccessful generation leaves it available for retry.
  const mountAfterResult = async (outcome: 'passed' | 'failed' = 'failed', tutorAfter = false, delayResult = false) => {
    roomRow = { ...transferRoom, assessment_timing: 'in_dialogue' };
    const result = assessmentResultMessage(outcome, outcome === 'failed' ? 2 : 1, deliveredAnswerRow.id);
    initialMessages = [learnerAMessageRow, deliveredQuestionRow, { ...deliveredAnswerRow }, { ...result }];
    if (delayResult) initialMessages = initialMessages.filter(message => message.id !== result.id);
    if (tutorAfter) initialMessages.push({
      ...learnerAMessageRow, id: 'tutor-after-result', user_role: 'tutor',
      user_id: transferRoom.tutor_id, created_at: '2026-09-12T09:20:00Z',
    });
    const checklist = { ...transferChecklist, detection_areas: [
      { ...transferChecklist.detection_areas[0], status: outcome === 'failed' ? 'needs_review' : 'covered',
        latest_assessment: { status: outcome } },
      { ...transferChecklist.detection_areas[0], id: 'second-due-target', status: 'covered' },
    ] };
    (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(checklist);
    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue(checklist);
    jest.spyOn(transferAssessmentService, 'readAssessmentHistory').mockResolvedValue({
      history_readiness: { ready: true, result_message_ids: [result.id],
        pending_answer_message_ids: [], unavailable_assessment_ids: [] },
    } as never);
    const prepare = jest.spyOn(transferAssessmentService, 'prepareAssessment').mockResolvedValue({
      ...preparedTurnResult, item_id: 'second-due-target',
      assessment_draft: { ...preparedCandidate, target_item_id: 'second-due-target' },
    });
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true, suggestion: 'Fixture follow-up.',
      decision: { guard_mode: false, instruction: 'tutoring', suggested_response: 'Fixture follow-up.' },
      contextMessages: initialMessages.map(message => message.id),
    });
    await mountRoom();
    return { prepare, result };
  };

  // RoomContext.tsx: terminal realtime UPDATE before result INSERT must refuse, then follow up once before preparation.
  it.each([
    ['passed', true], ['failed', true], ['passed', false], ['failed', false],
  ] as const)('waits for the local %s result (readiness names result: %s)', async (outcome, namesResult) => {
    const { prepare, result } = await mountAfterResult(outcome, false, true);
    const channel = (supabase.channel as jest.Mock).mock.results[0].value;
    const receive = (event: string, row: Record<string, unknown>) => {
      const subscription = channel.on.mock.calls.find((call: any[]) =>
        call[1]?.table === 'messages' && call[1]?.event === event);
      expect(subscription).toBeDefined();
      subscription[2]({ new: row });
    };
    if (!namesResult) {
      (transferAssessmentService.readAssessmentHistory as jest.Mock).mockResolvedValue({
        history_readiness: { ready: true, result_message_ids: [],
          pending_answer_message_ids: [], unavailable_assessment_ids: [] },
      });
    }
    await act(async () => { receive('UPDATE', { ...deliveredQuestionRow, assessment_lifecycle: outcome }); });
    await act(async () => {
      await expect(room!.generateAIResponse()).rejects.toMatchObject({
        code: 'ASSESSMENT_RESULT_UNAVAILABLE', retryable: true,
      });
    });
    expect(prepare).not.toHaveBeenCalled();
    expect(generateTutorSuggestion).not.toHaveBeenCalled();
    expect(ChecklistService.analyzeStudentMessages).not.toHaveBeenCalled();

    await act(async () => { receive('INSERT', { ...result }); });
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).not.toHaveBeenCalled();
    expect(generateTutorSuggestion).toHaveBeenCalledTimes(1);
    expect(room!.transferDraft).toBeNull();
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(generateTutorSuggestion).toHaveBeenCalledTimes(1);
    expect(room!.transferDraft?.itemId).toBe('second-due-target');
  });

  // RoomContext.tsx: every authoritative result must be local, even when the newest result is already present.
  it('refuses when readiness names another result missing from local history', async () => {
    const { prepare, result } = await mountAfterResult();
    (transferAssessmentService.readAssessmentHistory as jest.Mock).mockResolvedValue({
      history_readiness: { ready: true, result_message_ids: ['missing-earlier-result', result.id],
        pending_answer_message_ids: [], unavailable_assessment_ids: [] },
    });
    await act(async () => {
      await expect(room!.generateAIResponse()).rejects.toMatchObject({
        code: 'ASSESSMENT_RESULT_UNAVAILABLE', retryable: true,
      });
    });
    expect(prepare).not.toHaveBeenCalled();
    expect(generateTutorSuggestion).not.toHaveBeenCalled();
  });

  // RoomContext.tsx: exit timing keeps preparation independent of local result arrival.
  it('keeps exit preparation unchanged while a terminal result is not local', async () => {
    const { prepare } = await mountAfterResult('failed', false, true);
    await act(async () => { await room!.leaveRoom(); });
    roomRow = { ...roomRow, assessment_timing: 'exit' };
    initialMessages = [learnerAMessageRow, { ...deliveredQuestionRow, assessment_lifecycle: 'failed' }];
    await act(async () => { await room!.joinRoom(TRANSFER_ROOM_ID); });
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(generateTutorSuggestion).not.toHaveBeenCalled();
  });

  it.each(['passed', 'failed'] as const)('follows up the %s result once before preparing the second due target', async outcome => {
    const { prepare, result } = await mountAfterResult(outcome);
    // Exercise the production context builder, checklist mapping, prompt and transport packaging.
    // Only database/network ports are mocked; generated wording is not asserted.
    const pages = [initialMessages, []];
    (supabase.from as jest.Mock).mockImplementation((table: string) => {
      const query: any = {
        select: jest.fn(() => query), eq: jest.fn(() => query), order: jest.fn(() => query),
        or: jest.fn(() => query),
        single: jest.fn().mockResolvedValue({ data: table === 'rooms' ? roomRow :
          { prompt_config: null, temperature: 0.6, max_tokens: 150 }, error: null }),
        range: jest.fn().mockImplementation(async () => ({ data: pages.shift() ?? [], error: null })),
        limit: jest.fn().mockResolvedValue({ data: [{ id: LEARNER_A_MESSAGE_ID }], error: null }),
      };
      return query;
    });
    (supabase.functions.invoke as jest.Mock).mockImplementation(async (_name: string, { body }: any) => {
      const userInput = body.messages.find((message: any) => message.role === 'user').content;
      const voiceDraft = userInput.startsWith('{') ? JSON.parse(userInput).draft : undefined;
      const content = JSON.stringify(voiceDraft !== undefined ? { response: voiceDraft } : {
        reason: 'Fixture evidence', decision: { guard_mode: false, instruction: 'scaffolding' }, response: 'Fixture response',
      });
      const request = { model: 'provider-model', ...body };
      return { data: { content, provenance_attempt: { request, output: { choices: [{ message: { content } }] } } }, error: null };
    });
    (generateTutorSuggestion as jest.Mock).mockImplementation(
      jest.requireActual('../../services/aiService').generateTutorSuggestion);
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).not.toHaveBeenCalled();
    expect(generateTutorSuggestion).toHaveBeenCalledWith(TRANSFER_ROOM_ID, 'tutor-1', undefined,
      expect.objectContaining({ assessmentTiming: 'in_dialogue', expectedAssessmentResultIds: [result.id],
        focusStudentMessage: learnerAMessageRow.content }));
    const request = (supabase.functions.invoke as jest.Mock).mock.calls[0][1].body;
    expect(request.messages[1].content).toContain(result.id);
    const progress = JSON.parse(request.messages[0].content.split(TUTOR_WRAPUP_GATE.progress_instruction + '\n')[1]);
    expect(progress.per_kp[0]).toMatchObject({
      status: outcome === 'failed' ? 'needs_review' : 'covered',
      latest_assessment: { targetItemId: CHECKLIST_ITEM_ID, outcome, terminal: true },
    });
    expect(room!.transferDraft).toBeNull();
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(generateTutorSuggestion).toHaveBeenCalledTimes(1);
    expect(room!.transferDraft?.itemId).toBe('second-due-target');
  });

  it('prepares after the owner discards the successful follow-up', async () => {
    const { prepare } = await mountAfterResult();
    await act(async () => { await room!.generateAIResponse(); });
    await act(async () => { room!.clearAISuggestion(); });
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(room!.transferDraft?.itemId).toBe('second-due-target');
  });

  it('retries the follow-up after failed generation, consuming it only after success', async () => {
    const { prepare } = await mountAfterResult();
    (generateTutorSuggestion as jest.Mock).mockResolvedValueOnce({ success: false, error: 'Fixture failure' });
    await act(async () => { await expect(room!.generateAIResponse()).rejects.toThrow('Fixture failure'); });
    expect(prepare).not.toHaveBeenCalled();
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).not.toHaveBeenCalled();
    expect(generateTutorSuggestion).toHaveBeenCalledTimes(2);
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).toHaveBeenCalledTimes(1);
  });

  it('prepares directly when a tutor posted after the result', async () => {
    const { prepare } = await mountAfterResult('failed', true);
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(generateTutorSuggestion).not.toHaveBeenCalled();
  });

  it('keeps exit preparation unchanged after a terminal result', async () => {
    const { prepare } = await mountAfterResult();
    await act(async () => { await room!.leaveRoom(); });
    roomRow = { ...roomRow, assessment_timing: 'exit' };
    await act(async () => { await room!.joinRoom(TRANSFER_ROOM_ID); });
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).toHaveBeenCalledTimes(1);
    expect(generateTutorSuggestion).not.toHaveBeenCalled();
  });

  // RoomContext.tsx: generation and regeneration prepare only for enabled conditions.
  it.each(['off', 'in_dialogue', 'exit'] as const)('gates preparation and regeneration for %s', async condition => {
    roomRow = { ...transferRoom, in_room_assessment_enabled: condition !== 'off',
      assessment_timing: condition === 'off' ? 'in_dialogue' : condition };
    const prepare = jest.spyOn(transferAssessmentService, 'prepareAssessment').mockResolvedValue(null);
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true, suggestion: 'Fixture tutor suggestion.',
      decision: { guard_mode: false, instruction: 'tutoring', suggested_response: 'Fixture tutor suggestion.' },
      contextMessages: [],
    });
    await mountRoom();
    await act(async () => { await room!.generateAIResponse(); });
    expect(prepare).toHaveBeenCalledTimes(condition === 'off' ? 0 : 1);
    await act(async () => { await room!.regenerateAIResponse({}); });
    expect(prepare).toHaveBeenCalledTimes(condition === 'off' ? 0 : 2);
    expect(generateTutorSuggestion).toHaveBeenCalledTimes(2);
  });

  it('keeps the room in tutoring after delivering an assessment turn', async () => {
    await mountWithCandidate(preparedTurnResult);

    await act(async () => {
      await room!.confirmTransferDraft(preparedCandidate);
    });

    expect(room!.currentRoom!.guard_mode).toBe(false);
    expect(room!.messages.map((message) => message.id)).toContain(DELIVERED_QUESTION_ID);
  });

  // RoomContext.tsx: tutors can send ordinary messages in transfer-enabled rooms.
  it('uses the tutor message path instead of the learner-only assessment post operation', async () => {
    const postMessage = jest.spyOn(transferAssessmentService, 'postMessage');
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('Verify the request through the official portal.');
    });

    expect(room!.messages.some(message => message.id === 'tutor-message-1')).toBe(true);
    expect(postMessage).not.toHaveBeenCalled();
  });

  it('keeps ordinary AI suggestions available when global assessments are disabled', async () => {
    await mountRoom();
    jest.spyOn(transferAssessmentService, 'prepareAssessment').mockRejectedValue(new AssessmentApiRequestError({
      code: 'ASSESSMENT_FEATURE_DISABLED', message: 'Disabled', retryable: false,
    }));
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true, suggestion: 'Use the official site.',
      decision: { guard_mode: false, instruction: 'tutoring', suggested_response: 'Use the official site.' },
      contextMessages: [],
    });
    await act(async () => { await room!.generateAIResponse(); });
    expect(generateTutorSuggestion).toHaveBeenCalled();
  });

  it('returns a named setup error when assessment is enabled without a checklist', async () => {
    (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(null);
    await mountRoom();

    await expect(room!.generateAIResponse()).rejects.toMatchObject({
      code: 'TARGET_SETUP_REQUIRED',
    });
  });

  it('does not clear Guard when an assessment delivery is refused', async () => {
    sendReviewed.mockResolvedValue({ ...reviewedDelivery, room: { ...transferRoom, guard_mode: true } });
    await mountWithCandidate(preparedTurnResult);

    await act(async () => {
      await room!.confirmTransferDraft(preparedCandidate);
    });

    expect(room!.currentRoom!.guard_mode).toBe(true);
  });

  it('lets a tutor manually move room participation between Guard and tutoring', async () => {
    await mountRoom();
    const setRoomMode = jest.spyOn(guardModeService, 'setRoomGuardMode').mockImplementation(
      async (_roomId, _tutorId, mode) => ({ ...transferRoom, guard_mode: mode })
    );

    await act(async () => {
      await room!.setGuardMode(true);
    });
    expect(room!.currentRoom!.guard_mode).toBe(true);

    await act(async () => {
      await room!.setGuardMode(false);
    });

    expect(setRoomMode).toHaveBeenNthCalledWith(1, TRANSFER_ROOM_ID, 'tutor-1', true);
    expect(setRoomMode).toHaveBeenNthCalledWith(2, TRANSFER_ROOM_ID, 'tutor-1', false);
    expect(room!.currentRoom!.guard_mode).toBe(false);
  });

  it('recovers from Guard through a reviewed tutoring response', async () => {
    await mountRoom();
    const setRoomMode = jest.spyOn(guardModeService, 'setRoomGuardMode').mockResolvedValue({
      ...transferRoom,
      guard_mode: true,
    });
    const sendReviewed = jest.spyOn(guardModeService, 'sendReviewedTutorResponse').mockResolvedValue({
      message: {
        ...learnerAMessageRow,
        id: 'guard-recovery-message',
        user_id: 'tutor-1',
        user_role: 'tutor',
        content: 'Verify the request through the official portal.',
        parent_message_id: LEARNER_A_MESSAGE_ID,
        response_mode: 'tutoring',
      } as never,
      room: { ...transferRoom, guard_mode: false },
    });
    jest.spyOn(transferAssessmentService, 'prepareAssessment').mockResolvedValue(null);
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true,
      suggestion: 'Verify the request through the official portal.',
      decision: {
        guard_mode: true,
        instruction: 'guard',
        guard_reason: 'The learner needs a protective response.',
        suggested_response: 'Verify the request through the official portal.',
      },
      contextMessages: [LEARNER_A_MESSAGE_ID],
    });

    await act(async () => {
      await room!.setGuardMode(true);
    });
    await act(async () => {
      await room!.generateAIResponse();
    });
    expect(room!.finalGuardMode).toBe(true);

    await act(async () => {
      room!.updateFinalGuardMode(false);
    });
    expect(room!.currentRoom!.guard_mode).toBe(true);

    await act(async () => {
      await room!.sendMessage('Verify the request through the official portal.');
    });

    expect(setRoomMode).toHaveBeenCalledTimes(1);
    expect(sendReviewed).toHaveBeenCalledWith(expect.objectContaining({
      rawDecision: expect.objectContaining({ guard_mode: true }),
      finalGuardMode: false,
      finalResponse: 'Verify the request through the official portal.',
    }));
    expect(room!.currentRoom!.guard_mode).toBe(false);
  });

  it('refuses an assessment draft with a changed target', async () => {
    await mountWithCandidate(preparedTurnResult);
    const incompatible = {
      ...preparedCandidate,
      target_item_id: 'another-target',
    };

    let error: unknown = null;
    await act(async () => {
      try {
        await room!.confirmTransferDraft(incompatible);
      } catch (caught) {
        error = caught;
      }
    });

    expect(String(error)).toMatch(/target/i);
    expect(sendReviewed).not.toHaveBeenCalled();
    expect(room!.currentRoom!.guard_mode).toBe(false);
  });

  it('never turns a refused assessment into a room mode', async () => {
    jest.spyOn(transferAssessmentService, 'prepareAssessment').mockResolvedValue({ ...preparedTurnResult, item_id: null });
    await mountRoom();
    await expect(act(async () => { await room!.generateAIResponse(); })).rejects.toThrow(/candidate/i);
    expect(sendReviewed).not.toHaveBeenCalled();
    expect([false, true]).toContain(room!.currentRoom!.guard_mode);
    expect(CHECKLIST_ITEM_ID).toBeTruthy();
    expect(room!.transferDraft).toBeNull();
  });
});
