import { renderRoomProvider, RoomProbe } from '../../test-support/renderRoomProvider';
/**
 * Test responsible for src/contexts/RoomContext.tsx on the teacher transfer-review path:
 * preparation of a candidate, local refusal of an undeliverable turn, single reviewed delivery,
 * and no phantom learner message.
 *
 * Responsibility: prove the prepared focus identity survives to `sendReviewed`, that `itemId`
 * stays a real null (never the text "null"), and that a refused or repeated delivery changes
 * nothing in the room.
 */

import React from 'react';
import { act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useRoom } from '../RoomContext';
import { useAuth } from '../AuthContext';
import { supabase } from '../../services/supabase';
import { generateTutorSuggestion, getAIConfig } from '../../services/aiService';
import { ChecklistService } from '../../services/checklistService';
import { transferAssessmentService } from '../../services/transferAssessmentService';
import { CHECKLIST_ID, CHECKLIST_ITEM_ID, DELIVERED_QUESTION_ID, LEARNER_A_ID, LEARNER_A_MESSAGE_ID, LEARNER_B_MESSAGE_ID, LEARNER_B_ID, TRANSFER_ROOM_ID, learnerAMessageRow, learnerBMessageRow, preparedCandidate, preparedTurnResult, reviewedDelivery, transferChecklist, transferRoom, deliveredAnswerRow, deliveredQuestionRow,  } from '../../test-support/transferRoomFixtures';
import type { TransferAssessmentDraft } from '../../types/assessment';

jest.mock('../../services/supabase', () => ({
  supabase: { channel: jest.fn(), from: jest.fn(), storage: { from: jest.fn() } },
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



type RealtimeHandler = (payload: { new: Record<string, unknown> }) => void;

describe('RoomContext teacher transfer review lifecycle', () => {
  let prepareAssessment: jest.SpyInstance;
  let sendReviewed: jest.SpyInstance;
  let room: ReturnType<typeof useRoom> | null;
  let messageInsertHandler: RealtimeHandler | null;

  const roomRow = {
    ...transferRoom,
  };

  const mockTables = (messages: unknown[]) => {
    (supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'rooms') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({ single: jest.fn().mockResolvedValue({ data: roomRow, error: null }) }),
            }),
          }),
        };
      }
      if (table === 'messages') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnThis(), abortSignal: jest.fn().mockReturnThis(), gt: jest.fn().mockReturnThis(),
              order: jest.fn().mockResolvedValue({ data: messages, error: null }),
            }),
          }),
        };
      }
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnValue({
            in: jest.fn().mockResolvedValue({
              data: [
                { id: 'tutor-1', display_name: 'Tutor', current_role: 'tutor' },
                { id: LEARNER_A_ID, display_name: 'Learner A', current_role: 'student' },
              ],
              error: null,
            }),
          }),
        };
      }
      if (table === 'ai_suggestion_feedback') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnThis(), abortSignal: jest.fn().mockReturnThis(), gt: jest.fn().mockReturnThis(),
              order: jest.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table mock: ${table}`);
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    roomRow.assessment_timing = 'exit';
    roomRow.tutor_id = transferRoom.tutor_id;
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementation((roomId, _studentId, focusId) =>
      transferAssessmentService.analyzeMessage(focusId, roomId));
    room = null;
    messageInsertHandler = null;

    (useAuth as jest.Mock).mockReturnValue({
      user: {
        id: 'tutor-1',
        email: 'tutor@example.com',
        display_name: 'Tutor',
        current_role: 'tutor',
        status: 'active',
        created_at: '2026-09-12T08:00:00Z',
        updated_at: '2026-09-12T08:00:00Z',
      },
      loading: false,
    });

    (getAIConfig as jest.Mock).mockResolvedValue(null);
    (supabase.channel as jest.Mock).mockImplementation(() => {
      const channel: {
        on: jest.Mock;
        subscribe: jest.Mock;
        unsubscribe: jest.Mock;
      } = {
        on: jest.fn((event: string, filter: { table?: string; event?: string }, handler: RealtimeHandler) => {
          if (filter?.table === 'messages' && filter.event === 'INSERT') messageInsertHandler = handler;
          return channel;
        }),
        subscribe: jest.fn().mockReturnThis(),
        unsubscribe: jest.fn(),
      };
      return channel;
    });

    // Learner A's message is last in the fetched list, so it is the room's latest student message.
    mockTables([learnerBMessageRow, learnerAMessageRow]);

    (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(transferChecklist);
    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue(transferChecklist);

    jest.spyOn(transferAssessmentService, 'analyzeMessage').mockResolvedValue({ applied: [] });
    jest.spyOn(transferAssessmentService, 'readAssessmentHistory').mockResolvedValue({
      history_readiness:{ready:true,result_message_ids:['saved-result'],pending_answer_message_ids:[],unavailable_assessment_ids:[]},
    });
    prepareAssessment = jest.spyOn(transferAssessmentService, 'prepareAssessment').mockResolvedValue(preparedTurnResult);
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

  it('prepares the candidate from the focus student message and unwraps the decision', async () => {
    await mountRoom();

    await act(async () => {
      await room!.generateAIResponse();
    });

    expect(prepareAssessment).toHaveBeenCalledWith({
      roomId: TRANSFER_ROOM_ID,
      focusStudentMessageId: LEARNER_A_MESSAGE_ID,
      checklistId: CHECKLIST_ID,
    });
    expect(ChecklistService.analyzeStudentMessages).toHaveBeenCalledWith(TRANSFER_ROOM_ID, LEARNER_A_ID, LEARNER_A_MESSAGE_ID);
    expect((ChecklistService.analyzeStudentMessages as jest.Mock).mock.invocationCallOrder[0])
      .toBeLessThan(prepareAssessment.mock.invocationCallOrder[0]);
    expect(room!.transferDraft!.decision).toEqual(preparedCandidate);
    expect(room!.transferDraft!.studentId).toBe(LEARNER_A_ID);
    expect(room!.transferDraft!.checklistId).toBe(CHECKLIST_ID);
    expect(room!.transferDraft!.itemId).toBe(CHECKLIST_ITEM_ID);
    expect(room!.transferDraft!.itemLabel).toBe('Verify payment requests');
    expect(generateTutorSuggestion).not.toHaveBeenCalled();
    expect(transferAssessmentService.readAssessmentHistory).not.toHaveBeenCalled();
  });

  it('routes an explicit no-assessment result to the ordinary tutor', async () => {
    prepareAssessment.mockResolvedValue(null);
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true,
      suggestion: 'Verify the request through an official channel.',
      decision: { guard_mode: false, instruction: 'scaffolding', suggested_response: 'Verify the request through an official channel.' },
      contextMessages: [LEARNER_A_MESSAGE_ID],
    });
    await mountRoom();

    await act(async () => {
      await room!.generateAIResponse();
    });

    expect(room!.transferDraft).toBeNull();
    expect(generateTutorSuggestion).toHaveBeenCalledTimes(1);
  });

  // RoomContext.tsx: exit answers never become the AI focus; ordinary evidence still prepares drafts.
  it.each([
    { answer: 'B', resolution: 'passed', lifecycle: 'passed', attemptCount: 1, feedbackRequired: true },
    { answer: 'A', resolution: 'failed', lifecycle: 'failed', attemptCount: 2, feedbackRequired: true },
    { answer: 'A', resolution: 'open', lifecycle: 'delivered', attemptCount: 1, feedbackRequired: false },
    { answer: 'B or D', resolution: 'open', lifecycle: 'delivered', attemptCount: 0, feedbackRequired: false },
    { answer: 'Please help', resolution: 'open', lifecycle: 'cancelled', attemptCount: 0, feedbackRequired: false },
  ])('focuses ordinary conversation after persisted $resolution state and $attemptCount attempts', async ({
    answer, resolution, lifecycle, attemptCount, feedbackRequired,
  }) => {
    (transferAssessmentService.readAssessmentHistory as jest.Mock).mockResolvedValue({
      history_readiness:{ready:true,result_message_ids:['saved-result'],pending_answer_message_ids:[],unavailable_assessment_ids:[]},
      item_label: 'Verify payment requests', assessment: preparedCandidate.assessment,
      resolution, lifecycle, attempt_count: attemptCount, feedback_required: feedbackRequired,
    });
    mockTables([
      learnerAMessageRow,
      deliveredQuestionRow,
      { ...deliveredAnswerRow, content: answer },
    ]);
    prepareAssessment.mockResolvedValue(null);
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true,
      suggestion: 'Tutor feedback',
      decision: { guard_mode: false, instruction: 'correction', suggested_response: 'Tutor feedback' },
      contextMessages: [deliveredAnswerRow.id],
    });
    await mountRoom();

    await act(async () => { await room!.generateAIResponse(); });

    expect(ChecklistService.analyzeStudentMessages).toHaveBeenCalledWith(TRANSFER_ROOM_ID,
      learnerAMessageRow.user_id, learnerAMessageRow.id);
    expect(prepareAssessment).toHaveBeenCalledWith(expect.objectContaining({ focusStudentMessageId: learnerAMessageRow.id }));
    expect(room!.transferDraft).toBeNull();
    expect(room!.aiDecision?.instruction).toBe('correction');
    expect(generateTutorSuggestion).toHaveBeenCalledWith(
      TRANSFER_ROOM_ID, 'tutor-1', undefined, {
        focusStudentMessage: learnerAMessageRow.content,
        focusStudentId:learnerAMessageRow.user_id,
        expectedAssessmentResultIds:['saved-result'],
        assessmentTiming: 'exit',
      }
    );

    // Realtime replay of the persisted answer must retain its assessment identity.
    await act(async () => {
      messageInsertHandler!({ new: { ...deliveredAnswerRow, content: answer } });
      room!.clearAISuggestion();
    });
    await expect(act(async () => { await room!.generateAIResponse(undefined, deliveredAnswerRow.id); }))
      .rejects.toThrow('Selected learner message is no longer available');
    expect(room!.messages.filter(message => message.id === deliveredAnswerRow.id)).toHaveLength(1);
    expect(prepareAssessment).toHaveBeenCalledTimes(1);
    expect(generateTutorSuggestion).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(room!.messages)).not.toContain('correct_option_ids');
  });

  // RoomContext must not infer grading from answer text when the trusted read fails.
  it.each([{}, { resolution: 'unknown', attempt_count: 1, feedback_required: true },
    {history_readiness:{ready:false,result_message_ids:[],pending_answer_message_ids:[deliveredAnswerRow.id],unavailable_assessment_ids:[]}},
    {history_readiness:{ready:false,result_message_ids:[],pending_answer_message_ids:[],unavailable_assessment_ids:[deliveredQuestionRow.assessment_id]}},
  ])(
    'refuses tutor feedback without a verified lifecycle %j', async (lifecycle) => {
      mockTables([learnerAMessageRow, deliveredQuestionRow, deliveredAnswerRow]);
      (transferAssessmentService.readAssessmentHistory as jest.Mock).mockResolvedValue({
        item_label: 'Verify payment requests', assessment: preparedCandidate.assessment, ...lifecycle,
      });
      await mountRoom();
      await expect(act(async () => { await room!.generateAIResponse(); }))
        .rejects.toThrow('ASSESSMENT_RESULT_UNAVAILABLE');
      expect(generateTutorSuggestion).not.toHaveBeenCalled();
      expect(prepareAssessment).not.toHaveBeenCalled();
    }
  );

  // RoomContext.tsx: both timings preserve reviewed scope and edits at delivery.
  it.each(['exit', 'in_dialogue'] as const)('sends the edited %s decision with the prepared scope exactly once', async timing => {
    roomRow.assessment_timing = timing;
    roomRow.tutor_id = 'tutor-1';
    const callOrder: string[] = [];
    prepareAssessment.mockImplementation(async () => {
      callOrder.push('prepare');
      return preparedTurnResult;
    });
    sendReviewed.mockImplementation(async () => {
      callOrder.push('send');
      return reviewedDelivery;
    });
    await mountRoom();
    await act(async () => {
      await room!.generateAIResponse();
    });
    expect(callOrder).toEqual(['prepare']);
    expect(room!.transferDraft).toMatchObject({
      roomId: TRANSFER_ROOM_ID,
      studentId: LEARNER_A_ID,
      checklistId: CHECKLIST_ID,
      itemId: CHECKLIST_ITEM_ID,
      focusStudentMessageId: LEARNER_A_MESSAGE_ID,
    });

    await waitFor(() => expect(messageInsertHandler).not.toBeNull());
    await act(async () => {
      messageInsertHandler!({ new: {
        ...learnerBMessageRow,
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        content: 'A later message from another learner.',
        created_at: '2026-09-12T09:45:00Z',
      } });
    });

    const edited: TransferAssessmentDraft = {
      ...preparedCandidate,
      assessment: { ...preparedCandidate.assessment, stem: 'An edited stem asks for a first step.' },
    };

    await act(async () => {
      await room!.confirmTransferDraft(edited);
    });

    expect(sendReviewed).toHaveBeenCalledTimes(1);
    expect(callOrder).toEqual(['prepare', 'send']);
    expect(sendReviewed).toHaveBeenCalledWith({
      reviewedPayload: edited,
      roomId: TRANSFER_ROOM_ID,
      studentId: LEARNER_A_ID,
      checklistId: CHECKLIST_ID,
      itemId: CHECKLIST_ITEM_ID,
      focusStudentMessageId: LEARNER_A_MESSAGE_ID,
    });
    expect(room!.messages.map((message) => message.id)).toContain(DELIVERED_QUESTION_ID);
    expect(room!.messages.map((message) => message.id)).toContain('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
    expect(room!.currentRoom!.guard_mode).toBe(false);
    expect(Array.from(new Set((supabase.from as jest.Mock).mock.calls.map(([table]) => table))).sort())
      .toEqual(['ai_suggestion_feedback', 'messages', 'rooms', 'users']);
  });

  it('refuses an assessment turn with no checklist item before calling the service', async () => {
    prepareAssessment.mockResolvedValue({ ...preparedTurnResult, item_id: null });
    await mountRoom();
    await expect(act(async () => { await room!.generateAIResponse(); })).rejects.toThrow(/candidate/i);

    expect(sendReviewed).not.toHaveBeenCalled();
    expect(room!.messages.map((message) => message.id)).not.toContain(DELIVERED_QUESTION_ID);
    expect(room!.transferDraft).toBeNull();
  });

  it('does not deliver twice when a send is already in flight', async () => {
    let release: (value: unknown) => void = () => undefined;
    sendReviewed.mockImplementation(() => new Promise((resolve) => { release = resolve; }));
    await mountRoom();
    await act(async () => {
      await room!.generateAIResponse();
    });

    let first: Promise<void> = Promise.resolve();
    let second: Promise<void> = Promise.resolve();
    await act(async () => {
      first = room!.confirmTransferDraft(preparedCandidate);
      second = room!.confirmTransferDraft(preparedCandidate);
      release(reviewedDelivery);
      await Promise.allSettled([first, second]);
    });

    expect(sendReviewed).toHaveBeenCalledTimes(1);
  });

  // RoomContext.tsx: an in-dialogue second-item refusal retains the candidate and propagates the code.
  it.each(['exit', 'in_dialogue'] as const)('keeps the %s candidate and adds no phantom message on refusal', async timing => {
    roomRow.assessment_timing = timing;
    roomRow.tutor_id = 'tutor-1';
    sendReviewed.mockRejectedValue(new Error('ASSESSMENT_NOT_ELIGIBLE'));
    await mountRoom();
    await act(async () => {
      await room!.generateAIResponse();
    });

    const before = room!.messages.map((message) => message.id);

    await expect(act(async () => {
      await room!.confirmTransferDraft(preparedCandidate);
    })).rejects.toThrow('ASSESSMENT_NOT_ELIGIBLE');

    expect(room!.messages.map((message) => message.id)).toEqual(before);
    expect(room!.transferDraft).not.toBeNull();
  });

  it('retries a delivery whose response was lost as a new request (FR-36; server replay tracked in #117)', async () => {
    sendReviewed
      .mockRejectedValueOnce(new Error('Assessment API request failed: Failed to send a request to the Edge Function'))
      .mockResolvedValueOnce(reviewedDelivery);
    await mountRoom();
    await act(async () => {
      await room!.generateAIResponse();
    });

    let lost: Error | null = null;
    await act(async () => {
      await room!.confirmTransferDraft(preparedCandidate).catch((error: Error) => { lost = error; });
    });
    expect(lost).toEqual(expect.objectContaining({ message: expect.stringMatching(/Edge Function/) }));
    await act(async () => {
      await room!.confirmTransferDraft(preparedCandidate);
    });

    // The server rejects a retried delivery before its replay lookup, and a kept id would make a later
    // edited question replay the cancelled one, so each delivery call gets its own fresh id.
    expect(sendReviewed).toHaveBeenCalledTimes(2);
    expect(sendReviewed.mock.calls.map(([input]) => input.requestId)).toEqual([undefined, undefined]);
    expect(room!.messages.filter((message) => message.id === DELIVERED_QUESTION_ID)).toHaveLength(1);
  });

  it('merges a repeated delivery result into one visible message', async () => {
    await mountRoom();
    await act(async () => {
      await room!.generateAIResponse();
    });
    await act(async () => {
      await room!.confirmTransferDraft(preparedCandidate);
    });

    expect(room!.transferDraft).toBeNull();
    const delivered = room!.messages.filter((message) => message.id === DELIVERED_QUESTION_ID);
    expect(delivered).toHaveLength(1);
    expect(room!.messages.map((message) => message.id)).toContain(LEARNER_B_MESSAGE_ID);
    expect(room!.messages.map((message) => message.user_id)).toContain(LEARNER_B_ID);
  });
});
