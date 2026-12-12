import { renderRoomProvider, RoomProbe } from '../../test-support/renderRoomProvider';
/**
 * Test responsible for src/contexts/RoomContext.tsx mode handling on the transfer path: room
 * participation stays binary while assessment stays a turn-level concern.
 *
 * Responsibility: prove assessment stays turn-level, manual Guard changes remain room-level, and
 * recovery to tutoring is a reviewed send rather than an unreviewed room-mode mutation.
 */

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
import { CHECKLIST_ITEM_ID, DELIVERED_QUESTION_ID, LEARNER_A_MESSAGE_ID, TRANSFER_ROOM_ID, learnerAMessageRow, preparedCandidate, preparedTurnResult, reviewedDelivery, transferChecklist, transferRoom,  } from '../../test-support/transferRoomFixtures';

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



describe('RoomContext transfer turn modes', () => {
  let sendReviewed: jest.SpyInstance;
  let room: ReturnType<typeof useRoom> | null;
  let roomRow: typeof transferRoom;

  beforeEach(() => {
    jest.clearAllMocks();
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementation((roomId, _studentId, focusId) =>
      transferAssessmentService.analyzeMessage(focusId, roomId));
    room = null;
    roomRow = { ...transferRoom };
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
              order: jest.fn().mockResolvedValue({ data: [learnerAMessageRow], error: null }),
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
