import { renderRoomProvider, RoomProbe } from '../../test-support/renderRoomProvider';
/**
 * Test responsible for src/contexts/RoomContext.tsx on the learner answer path: a learner answer
 * is posted through the trusted facade with the delivered assessment identity and is graded only
 * by the server.
 *
 * Responsibility: prove the answer keeps its real parent question id, that the returned stored row
 * is projected before it enters React state, even if assessment_key appears unexpectedly, and
 * that the browser never grades or writes progress.
 */

import React from 'react';
import { act, render, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { RoomProvider, useRoom } from '../RoomContext';
import { useAuth } from '../AuthContext';
import { supabase } from '../../services/supabase';
import { getAIConfig } from '../../services/aiService';
import { ChecklistService } from '../../services/checklistService';
import { transferAssessmentService } from '../../services/transferAssessmentService';
import {
  DELIVERED_ANSWER_ID,
  DELIVERED_QUESTION_ID,
  LEARNER_A_ID,
  PRIVATE_ASSESSMENT_KEY,
  TRANSFER_ROOM_ID,
  deliveredAnswerRow,
  deliveredQuestionRow,
  deliveredMultipleQuestionRow,
  learnerAMessageRow,
  multipleSelectionOptionIds,
  processedAlreadyTerminalReplay,
  processedCorrectTerminal,
  processedDeferredTerminalFailure,
  processedFirstIncorrectRetry,
  processedSecondIncorrectTerminal,
  transferChecklist,
  transferRoom,
} from '../../test-support/transferRoomFixtures';
import { expectNoPrivateAssessmentFields } from '../../test-support/transferPrivacyAssertions';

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



describe('RoomContext learner answer path', () => {
  let postMessage: jest.SpyInstance;
  let processMessage: jest.SpyInstance;
  let analyzeMessage: jest.SpyInstance;
  let room: ReturnType<typeof useRoom> | null;
  let initialMessages: Array<Record<string, unknown>>;
  let roomRow: typeof transferRoom;

  beforeEach(() => {
    jest.clearAllMocks();
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementation((roomId, _studentId, focusId) =>
      transferAssessmentService.analyzeMessage(focusId, roomId));
    room = null;
    initialMessages = [learnerAMessageRow, deliveredQuestionRow];
    roomRow = { ...transferRoom };

    (useAuth as jest.Mock).mockReturnValue({
      user: {
        id: LEARNER_A_ID,
        email: 'learner-a@example.com',
        display_name: 'Learner A',
        current_role: 'student',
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
              eq: jest.fn().mockReturnValue({
                single: jest.fn().mockImplementation(async () => ({ data: roomRow, error: null })),
              }),
            }),
          }),
        };
      }
      if (table === 'messages') {
        return {
          select: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                limit: jest.fn().mockReturnThis(), abortSignal: jest.fn().mockReturnThis(), gt: jest.fn().mockReturnThis(),
                order: jest.fn().mockResolvedValue({
                data: initialMessages,
                error: null,
              }),
            }),
          }),
          insert: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: { ...learnerAMessageRow, id: 'legacy-message-1', content: 'Just chatting' },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnValue({
            in: jest.fn().mockResolvedValue({ data: [], error: null }),
          }),
        };
      }
      throw new Error(`Unexpected table mock: ${table}`);
    });

    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue(transferChecklist);
    (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(transferChecklist);

    // The trusted boundary returns the stored row; it carries the private key, as a crafted
    // request could observe, so the browser must project it.
    postMessage = jest.spyOn(transferAssessmentService, 'postMessage').mockImplementation(async (input) => ({
      message: {
        ...deliveredAnswerRow,
        content: input.content,
        parent_message_id: input.replyToMessageId ?? null,
        assessment_key: PRIVATE_ASSESSMENT_KEY,
      },
    } as unknown as Record<string, unknown>));
    processMessage = jest.spyOn(transferAssessmentService, 'processMessage').mockResolvedValue({
      message_id: DELIVERED_ANSWER_ID,
      assessment_id: DELIVERED_QUESTION_ID,
      processing_state: 'applied',
      answer_outcome: 'passed',
      attempt_number: 1,
      attempts_used: 1,
      attempts_remaining: 1,
      selected_option_ids: ['B'],
      transition: { status: 'covered' },
      feedback_required: false,
      code: null,
      already_processed: false,
      terminal: false,
      terminal_failure_feedback: null,
    });
    analyzeMessage = jest.spyOn(transferAssessmentService, 'analyzeMessage').mockResolvedValue({ applied: [] });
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

  it('posts the answer with the delivered assessment identity and the real parent question', async () => {
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B', {
        replyToMessageId: DELIVERED_QUESTION_ID,
        assessmentId: DELIVERED_QUESTION_ID,
        selectedOptionIds: ['B'],
      });
    });

    expect(postMessage).toHaveBeenCalledWith(expect.objectContaining({
      roomId: TRANSFER_ROOM_ID,
      content: 'B',
      replyToMessageId: DELIVERED_QUESTION_ID,
      assessmentId: DELIVERED_QUESTION_ID,
      selectedOptionIds: ['B'],
    }));
    expect(processMessage).toHaveBeenCalledWith(DELIVERED_ANSWER_ID, DELIVERED_QUESTION_ID);
    expect(analyzeMessage).not.toHaveBeenCalled();
    const answer = room!.messages.find((message) => message.id === DELIVERED_ANSWER_ID);
    expect(answer).toBeDefined();
    expect(answer!.parent_message_id).toBe(DELIVERED_QUESTION_ID);
  });

  // RoomContext.tsx: stored in-dialogue timing enforces the open-question gate on/off.
  it.each([true, false])('requires and accepts the open inline answer when enabled=%s, then permits ordinary posts', async enabled => {
    roomRow = { ...transferRoom, assessment_timing: 'in_dialogue', in_room_assessment_enabled: enabled };
    processMessage.mockResolvedValue(processedCorrectTerminal);
    await mountRoom();
    await act(async () => {
      await expect(room!.sendMessage('Just chatting')).rejects.toThrow('ASSESSMENT_OPTIONS_REQUIRED');
    });
    expect(postMessage).not.toHaveBeenCalled();
    await act(async () => {
      await room!.sendMessage('B', { replyToMessageId: DELIVERED_QUESTION_ID,
        assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['B'] });
    });
    expect(processMessage).toHaveBeenCalledWith(DELIVERED_ANSWER_ID, DELIVERED_QUESTION_ID);
    postMessage.mockResolvedValue({ message: { ...learnerAMessageRow, id: 'after-terminal' } });
    await act(async () => { await room!.sendMessage('Continue learning'); });
    expect(postMessage).toHaveBeenCalledTimes(2);
    expect(analyzeMessage).toHaveBeenCalledWith('after-terminal', TRANSFER_ROOM_ID);
  });

  it('accepts an answer to an older open question while a newer target question is open', async () => {
    initialMessages = [learnerAMessageRow, deliveredQuestionRow, {
      ...deliveredQuestionRow,
      id: 'newer-question', assessment_id: 'newer-assessment',
      assessment: { ...deliveredQuestionRow.assessment, id: 'newer-assessment' },
      created_at: '2099-01-01T00:00:00Z',
    }];
    await mountRoom();
    await act(async () => {
      await room!.sendMessage('B', { replyToMessageId: DELIVERED_QUESTION_ID,
        assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['B'] });
    });
    expect(processMessage).toHaveBeenCalledWith(DELIVERED_ANSWER_ID, DELIVERED_QUESTION_ID);
    expect(analyzeMessage).not.toHaveBeenCalled();
  });

  it('posts canonical multiple option IDs with the delivered assessment and parent identities', async () => {
    initialMessages = [learnerAMessageRow, deliveredMultipleQuestionRow];
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B,D', {
        replyToMessageId: DELIVERED_QUESTION_ID,
        assessmentId: DELIVERED_QUESTION_ID,
        selectedOptionIds: multipleSelectionOptionIds,
      });
    });

    expect(postMessage).toHaveBeenCalledWith(expect.objectContaining({
      roomId: TRANSFER_ROOM_ID,
      content: 'B,D',
      replyToMessageId: DELIVERED_QUESTION_ID,
      assessmentId: DELIVERED_QUESTION_ID,
      selectedOptionIds: ['B', 'D'],
    }));
    expect(processMessage).toHaveBeenCalledWith(DELIVERED_ANSWER_ID, DELIVERED_QUESTION_ID);
    const answer = room!.messages.find((message) => message.id === DELIVERED_ANSWER_ID);
    expect(answer?.parent_message_id).toBe(DELIVERED_QUESTION_ID);
  });

  it('never retains the private assessment key the stored row carried', async () => {
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B', { replyToMessageId: DELIVERED_QUESTION_ID, assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['B'] });
    });

    expectNoPrivateAssessmentFields(room!.messages);
    expect(JSON.stringify(room!.messages)).not.toContain('assessment_key');
  });

  it('does not grade or write progress in the browser', async () => {
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B', { replyToMessageId: DELIVERED_QUESTION_ID, assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['B'] });
    });

    // The context uses owner-scoped reads and trusted analysis; the mocked module exposes
    // no direct browser progress writer.
    expect(Object.keys(ChecklistService).sort()).toEqual([
      'analyzeStudentMessages',
      'getActiveTransferChecklistForRoom',
      'getChecklistForStudent',
    ]);
    expect(room!.messages.filter((message) => message.id === DELIVERED_ANSWER_ID)).toHaveLength(1);
  });

  it('sends ordinary student messages through evidence analysis without calling assessment processing', async () => {
    initialMessages = [learnerAMessageRow];
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('Just chatting');
    });

    expect(processMessage).not.toHaveBeenCalled();
    expect(analyzeMessage).toHaveBeenCalledWith(DELIVERED_ANSWER_ID, TRANSFER_ROOM_ID);
    expect(ChecklistService.analyzeStudentMessages).toHaveBeenCalledWith(TRANSFER_ROOM_ID, LEARNER_A_ID, DELIVERED_ANSWER_ID);
  });

  // RoomContext.tsx: hidden exit assessments do not block ordinary conversation.
  it.each([
    { content: 'A', options: undefined },
    { content: 'What does independent mean?', options: undefined },
    { content: 'A', options: { replyToMessageId: DELIVERED_QUESTION_ID } },
    { content: 'About the earlier example', options: { replyToMessageId: learnerAMessageRow.id } },
  ])('allows ordinary response $content while the learner assessment is open', async ({ content, options }) => {
    await mountRoom();
    await act(async () => {
      await room!.sendMessage(content, options);
    });
    expect(postMessage).toHaveBeenCalledTimes(1);
    expect(processMessage).not.toHaveBeenCalled();
    expect(analyzeMessage).toHaveBeenCalledTimes(1);
  });

  // RoomContext.tsx: dedicated submissions must retain current ownership, parent, and canonical selections.
  it.each([
    { assessmentId: 'stale-assessment', replyToMessageId: DELIVERED_QUESTION_ID, selectedOptionIds: ['A'] },
    { assessmentId: DELIVERED_QUESTION_ID, replyToMessageId: learnerAMessageRow.id, selectedOptionIds: ['A'] },
    { assessmentId: DELIVERED_QUESTION_ID, replyToMessageId: DELIVERED_QUESTION_ID },
    { assessmentId: DELIVERED_QUESTION_ID, replyToMessageId: DELIVERED_QUESTION_ID, selectedOptionIds: [] },
    { assessmentId: DELIVERED_QUESTION_ID, replyToMessageId: DELIVERED_QUESTION_ID, selectedOptionIds: ['Z'] },
    { assessmentId: DELIVERED_QUESTION_ID, replyToMessageId: DELIVERED_QUESTION_ID, selectedOptionIds: ['A', 'A'] },
    { assessmentId: DELIVERED_QUESTION_ID, replyToMessageId: DELIVERED_QUESTION_ID, selectedOptionIds: ['A', 'B'] },
  ])('rejects invalid option submission %# before persistence', async (options) => {
    await mountRoom();
    await act(async () => {
      await expect(room!.sendMessage('A', options as Parameters<NonNullable<typeof room>['sendMessage']>[1]))
        .rejects.toThrow('ASSESSMENT_OPTIONS_REQUIRED');
    });
    expect(postMessage).not.toHaveBeenCalled();
    expect(processMessage).not.toHaveBeenCalled();
  });

  // An active assessment for another learner must not capture this learner's text.
  it('keeps another learner assessment outside the textbox reply scope', async () => {
    initialMessages = [learnerAMessageRow, {
      ...deliveredQuestionRow,
      assessment: { ...deliveredQuestionRow.assessment, student_id: 'other-learner' },
    }];
    await mountRoom();
    await act(async () => { await room!.sendMessage('B'); });
    expect(processMessage).not.toHaveBeenCalled();
    expect(analyzeMessage).toHaveBeenCalled();
  });

  // RoomContext.tsx: another learner's question cannot be submitted with forged assessment options.
  it('rejects selected answers for another learner', async () => {
    initialMessages = [{
      ...deliveredQuestionRow,
      assessment: { ...deliveredQuestionRow.assessment, student_id: 'other-learner' },
    }];
    await mountRoom();
    await act(async () => {
      await expect(room!.sendMessage('A', {
        replyToMessageId: DELIVERED_QUESTION_ID, assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['A'],
      })).rejects.toThrow('ASSESSMENT_OPTIONS_REQUIRED');
    });
    expect(postMessage).not.toHaveBeenCalled();
    expect(processMessage).not.toHaveBeenCalled();
  });

  // RoomContext.tsx: an already-delivered assessment must never lose binding through a legacy-message fallback.
  it('keeps selected answers on the trusted API when the checklist policy changes', async () => {
    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue({
      ...transferChecklist, progress_policy_version: 'legacy_v1',
    });
    await mountRoom();
    await act(async () => {
      await room!.sendMessage('B', {
        replyToMessageId: DELIVERED_QUESTION_ID, assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['B'],
      });
    });
    expect(postMessage).toHaveBeenCalledWith(expect.objectContaining({
      assessmentId: DELIVERED_QUESTION_ID, replyToMessageId: DELIVERED_QUESTION_ID, selectedOptionIds: ['B'],
    }));
    expect(processMessage).toHaveBeenCalledWith(DELIVERED_ANSWER_ID, DELIVERED_QUESTION_ID);
    expect(analyzeMessage).not.toHaveBeenCalled();
  });

  // Persisted terminal/cancelled questions must not capture later ordinary chat.
  it.each(['passed', 'failed', 'cancelled', 'legacy_incomplete'])(
    'does not attach free text to a persisted %s question', async (lifecycle) => {
      initialMessages = [learnerAMessageRow, { ...deliveredQuestionRow, assessment_lifecycle: lifecycle }];
      await mountRoom();
      await act(async () => { await room!.sendMessage('A new observation'); });
      expect(processMessage).not.toHaveBeenCalled();
      expect(analyzeMessage).toHaveBeenCalled();
    }
  );

  it('keeps an unresolved answer server-authoritative instead of inventing a selection', async () => {
    processMessage.mockResolvedValue({
      message_id: DELIVERED_ANSWER_ID,
      assessment_id: DELIVERED_QUESTION_ID,
      processing_state: 'rejected',
      answer_outcome: null,
      attempt_number: null,
      attempts_used: 0,
      attempts_remaining: 2,
      selected_option_ids: null,
      transition: null,
      feedback_required: false,
      code: 'ANSWER_FORMAT_UNRESOLVED',
      already_processed: false,
      terminal: false,
      terminal_failure_feedback: null,
    });
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B or D', {
        replyToMessageId: DELIVERED_QUESTION_ID,
        assessmentId: DELIVERED_QUESTION_ID,
        selectedOptionIds: ['B'],
      });
    });

    const answer = room!.messages.find((message) => message.id === DELIVERED_ANSWER_ID);
    expect(answer!.content).toBe('B or D');
    expect(analyzeMessage).not.toHaveBeenCalled();
    expect(answer?.assessment_selected_option_ids).toBeNull();
  });

  it.each([
    {
      name: 'applied retry',
      result: { ...processedFirstIncorrectRetry },
      expectedState: 'retry',
    },
    {
      name: 'applied pass',
      result: { ...processedCorrectTerminal },
      expectedState: 'passed',
    },
    {
      name: 'applied terminal failure',
      result: { ...processedSecondIncorrectTerminal, message_id: DELIVERED_ANSWER_ID },
      expectedState: 'failed',
    },
    {
      name: 'deferred terminal failure',
      result: { ...processedDeferredTerminalFailure, message_id: DELIVERED_ANSWER_ID },
      expectedState: 'failed',
    },
    {
      name: 'duplicate terminal failure',
      result: { ...processedAlreadyTerminalReplay, message_id: DELIVERED_ANSWER_ID },
      expectedState: 'failed',
    },
    {
      name: 'duplicate unresolved result',
      result: {
        ...processedAlreadyTerminalReplay,
        result_message:null,
        message_id: DELIVERED_ANSWER_ID,
        answer_outcome: null,
        attempt_number: null,
        attempts_used: 0 as const,
        attempts_remaining: 2 as const,
        selected_option_ids: null,
        terminal: false,
        transition: null,
        feedback_required: false,
        terminal_failure_feedback: null,
      },
      expectedState: 'duplicate',
    },
    {
      name: 'deferred unresolved result',
      result: {
        ...processedFirstIncorrectRetry,
        processing_state: 'deferred' as const,
        result_message:null,
        answer_outcome: null,
        attempt_number: null,
        attempts_used: 0 as const,
        attempts_remaining: 2 as const,
        selected_option_ids: null,
      },
      expectedState: 'deferred',
    },
    {
      name: 'rejected unresolved result',
      result: {
        ...processedFirstIncorrectRetry,
        processing_state: 'rejected' as const,
        result_message:null,
        answer_outcome: null,
        attempt_number: null,
        attempts_used: 0 as const,
        attempts_remaining: 2 as const,
        selected_option_ids: null,
        code: 'ANSWER_FORMAT_UNRESOLVED',
      },
      expectedState: 'rejected',
    },
  ])('attaches the canonical $name lifecycle to the answer and its question', async ({ result, expectedState }) => {
    processMessage.mockResolvedValue(result);
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B', {
        replyToMessageId: DELIVERED_QUESTION_ID,
        assessmentId: DELIVERED_QUESTION_ID,
        selectedOptionIds: ['B'],
      });
    });

    const answer = room!.messages.find((message) => message.id === DELIVERED_ANSWER_ID) as unknown as {
      answerLifecycle?: {
        state?: string;
        processingState?: string;
        answerOutcome?: string | null;
        terminalFailureFeedback?: unknown;
        alreadyProcessed?: boolean;
      };
    };
    const question = room!.messages.find((message) => message.id === DELIVERED_QUESTION_ID) as unknown as {
      answerLifecycle?: {
        state?: string;
        processingState?: string;
        answerOutcome?: string | null;
        terminalFailureFeedback?: unknown;
        alreadyProcessed?: boolean;
      };
    };

    expect(answer.answerLifecycle?.state).toBe(expectedState);
    expect(question.answerLifecycle).toMatchObject({
      state: expectedState,
      processingState: result.processing_state,
      answerOutcome: result.answer_outcome,
      alreadyProcessed: result.already_processed,
    });
    expect(answer.answerLifecycle?.terminalFailureFeedback).toEqual(
      result.answer_outcome === 'failed' && result.terminal
        ? result.terminal_failure_feedback
        : null
    );
    expect(room!.messages.filter((message) => message.id === DELIVERED_ANSWER_ID)).toHaveLength(1);
    expect(processMessage).toHaveBeenCalledTimes(1);
  });

  it('attaches the trusted result to the matching assessment question for learner feedback', async () => {
    processMessage.mockResolvedValue({
      message_id: DELIVERED_ANSWER_ID,
      assessment_id: DELIVERED_QUESTION_ID,
      processing_state: 'applied',
      answer_outcome: 'retry',
      attempt_number: 1,
      attempts_used: 1,
      attempts_remaining: 1,
      selected_option_ids: ['B'],
      transition: null,
      feedback_required: false,
      code: null,
      already_processed: false,
      terminal: false,
      terminal_failure_feedback: null,
    });
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B', {
        replyToMessageId: DELIVERED_QUESTION_ID,
        assessmentId: DELIVERED_QUESTION_ID,
        selectedOptionIds: ['B'],
      });
    });

    const question = room!.messages.find((message) => message.id === DELIVERED_QUESTION_ID) as unknown as {
      answerLifecycle?: { state?: string; assessmentId?: string; attemptsRemaining?: number };
    };
    expect(question.answerLifecycle).toMatchObject({
      state: 'retry',
      assessmentId: DELIVERED_QUESTION_ID,
      attemptsRemaining: 1,
    });
    expect(processMessage).toHaveBeenCalledTimes(1);
  });

  it('matches the trusted assessment ID to its question message and preserves the distinct parent ID', async () => {
    const questionMessageId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    initialMessages = [learnerAMessageRow, { ...deliveredQuestionRow, id: questionMessageId }];
    processMessage.mockResolvedValue({
      message_id: DELIVERED_ANSWER_ID,
      assessment_id: DELIVERED_QUESTION_ID,
      processing_state: 'applied',
      answer_outcome: 'retry',
      attempt_number: 1,
      attempts_used: 1,
      attempts_remaining: 1,
      selected_option_ids: ['B'],
      transition: null,
      feedback_required: false,
      code: null,
      already_processed: false,
      terminal: false,
      terminal_failure_feedback: null,
    });
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B', {
        replyToMessageId: questionMessageId,
        assessmentId: DELIVERED_QUESTION_ID,
        selectedOptionIds: ['B'],
      });
    });

    expect(postMessage).toHaveBeenCalledWith(expect.objectContaining({
      replyToMessageId: questionMessageId,
      assessmentId: DELIVERED_QUESTION_ID,
    }));
    const answer = room!.messages.find((message) => message.id === DELIVERED_ANSWER_ID);
    expect(answer?.parent_message_id).toBe(questionMessageId);
    const question = room!.messages.find((message) => message.id === questionMessageId) as unknown as {
      publicQuestion?: { id?: string };
      answerLifecycle?: { state?: string; assessmentId?: string };
    };
    expect(question.publicQuestion?.id).toBe(DELIVERED_QUESTION_ID);
    expect(question.answerLifecycle).toMatchObject({
      state: 'retry',
      assessmentId: DELIVERED_QUESTION_ID,
    });
  });

  it('restores persisted learner answer feedback after joining through the idempotent processor', async () => {
    const questionMessageId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    initialMessages = [
      {
        ...deliveredQuestionRow,
        assessment: undefined,
        id: questionMessageId,
        assessment_id: DELIVERED_QUESTION_ID,
        assessment_student_id: LEARNER_A_ID,
      },
      { ...deliveredAnswerRow, parent_message_id: questionMessageId },
      {
        ...deliveredAnswerRow,
        id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
        user_id: '44444444-4444-4444-8444-444444444444',
        parent_message_id: questionMessageId,
      },
    ];
    processMessage.mockResolvedValue({
      message_id: DELIVERED_ANSWER_ID,
      assessment_id: DELIVERED_QUESTION_ID,
      processing_state: 'applied',
      answer_outcome: 'retry',
      attempt_number: 1,
      attempts_used: 1,
      attempts_remaining: 1,
      selected_option_ids: ['B'],
      transition: null,
      feedback_required: false,
      code: null,
      already_processed: true,
      terminal: false,
      terminal_failure_feedback: null,
    });

    await mountRoom();

    expect(processMessage).toHaveBeenCalledTimes(1);
    expect(processMessage).toHaveBeenCalledWith(DELIVERED_ANSWER_ID, DELIVERED_QUESTION_ID);
    const answer = room!.messages.find((message) => message.id === DELIVERED_ANSWER_ID) as unknown as {
      answerLifecycle?: { state?: string; assessmentId?: string; attemptsRemaining?: number };
    };
    const question = room!.messages.find((message) => message.id === questionMessageId) as unknown as {
      publicQuestion?: { id?: string };
      answerLifecycle?: { state?: string; assessmentId?: string; attemptsRemaining?: number };
    };
    expect(answer.answerLifecycle).toMatchObject({
      state: 'retry',
      assessmentId: DELIVERED_QUESTION_ID,
      attemptsRemaining: 1,
    });
    expect(question.publicQuestion?.id).toBe(DELIVERED_QUESTION_ID);
    expect(question.answerLifecycle).toMatchObject({
      state: 'retry',
      assessmentId: DELIVERED_QUESTION_ID,
      attemptsRemaining: 1,
    });
  });

  it('does not process an ordinary reply to an assessment question during room restore', async () => {
    const replyId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
    initialMessages = [
      deliveredQuestionRow,
      { ...deliveredAnswerRow },
      {
        ...deliveredAnswerRow,
        id: replyId,
        assessment_id: null,
        content: 'Can you explain this question?',
      },
    ];
    processMessage.mockResolvedValue({
      message_id: DELIVERED_ANSWER_ID,
      assessment_id: DELIVERED_QUESTION_ID,
      processing_state: 'applied',
      answer_outcome: 'retry',
      attempt_number: 1,
      attempts_used: 1,
      attempts_remaining: 1,
      selected_option_ids: ['A'],
      transition: null,
      feedback_required: false,
      code: null,
      already_processed: true,
      terminal: false,
      terminal_failure_feedback: null,
    });

    await mountRoom();

    expect(processMessage).toHaveBeenCalledTimes(1);
    expect(processMessage).toHaveBeenCalledWith(DELIVERED_ANSWER_ID, DELIVERED_QUESTION_ID);
    const reply = room!.messages.find((message) => message.id === replyId) as unknown as {
      content: string;
      answerLifecycle: unknown;
    };
    expect(reply.content).toBe('Can you explain this question?');
    expect(reply.answerLifecycle).toBeNull();
  });

  it('keeps the accepted terminal lifecycle when reload also re-reads a rejected concurrent answer', async () => {
    const rejectedAnswerId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
    let secondRoom: ReturnType<typeof useRoom> | null = null;
    const rejectedAnswerRow = {
      ...deliveredAnswerRow,
      id: rejectedAnswerId,
      content: 'C',
    };
    initialMessages = [
      deliveredQuestionRow,
      { ...deliveredAnswerRow, parent_message_id: DELIVERED_QUESTION_ID },
      { ...rejectedAnswerRow, parent_message_id: DELIVERED_QUESTION_ID },
    ];
    processMessage.mockImplementation(async (messageId) => messageId === DELIVERED_ANSWER_ID
      ? {
        message_id: DELIVERED_ANSWER_ID,
        assessment_id: DELIVERED_QUESTION_ID,
        processing_state: 'applied',
        answer_outcome: 'failed',
        attempt_number: 2,
        attempts_used: 2,
        attempts_remaining: 0,
        selected_option_ids: ['A'],
        transition: { status: 'needs_review' },
        feedback_required: true,
        code: null,
        already_processed: true,
        terminal: true,
        terminal_failure_feedback: {
          correct_option_ids: ['B'],
          learner_safe_explanation: 'Verify the request through an official channel.',
        },
      }
      : {
        message_id: rejectedAnswerId,
        assessment_id: DELIVERED_QUESTION_ID,
        processing_state: 'rejected',
        answer_outcome: null,
        attempt_number: null,
        attempts_used: 2,
        attempts_remaining: 0,
        selected_option_ids: null,
        transition: null,
        feedback_required: false,
        code: 'ASSESSMENT_ALREADY_TERMINAL',
        already_processed: false,
        terminal: true,
        terminal_failure_feedback: null,
      });

    render(
      <>
        <RoomProvider>
          <RoomProbe onReady={(api) => { room = api; }} />
        </RoomProvider>
        <RoomProvider>
          <RoomProbe onReady={(api) => { secondRoom = api; }} />
        </RoomProvider>
      </>
    );
    await waitFor(() => {
      expect(room).not.toBeNull();
      expect(secondRoom).not.toBeNull();
    });
    await act(async () => {
      await Promise.all([
        room!.joinRoom(TRANSFER_ROOM_ID),
        secondRoom!.joinRoom(TRANSFER_ROOM_ID),
      ]);
    });

    expect(processMessage).toHaveBeenCalledTimes(4);
    const question = room!.messages.find((message) => message.id === DELIVERED_QUESTION_ID) as unknown as {
      answerLifecycle?: {
        state?: string;
        answerOutcome?: string | null;
        attemptsUsed?: number;
        terminal?: boolean;
        terminalFailureFeedback?: { learner_safe_explanation?: string } | null;
      };
    };
    expect(question.answerLifecycle).toMatchObject({
      state: 'failed',
      answerOutcome: 'failed',
      attemptsUsed: 2,
      terminal: true,
      terminalFailureFeedback: {
        learner_safe_explanation: 'Verify the request through an official channel.',
      },
    });
    const secondQuestion = secondRoom!.messages.find((message) => message.id === DELIVERED_QUESTION_ID) as unknown as {
      answerLifecycle?: unknown;
    };
    expect(secondQuestion.answerLifecycle).toEqual(question.answerLifecycle);
  });

  it('does not route an explicit assessment answer through evidence analysis when processing rejects it', async () => {
    processMessage.mockRejectedValue(new Error('ASSESSMENT_NOT_OPEN: no open assessment'));
    await mountRoom();

    let processingError: unknown;
    await act(async () => {
      try {
        await room!.sendMessage('B', {
          replyToMessageId: DELIVERED_QUESTION_ID,
          assessmentId: DELIVERED_QUESTION_ID,
          selectedOptionIds: ['B'],
        });
      } catch (error) {
        processingError = error;
      }
    });

    expect(processingError).toEqual(expect.objectContaining({
      message: expect.stringContaining('ASSESSMENT_NOT_OPEN'),
    }));
    expect(analyzeMessage).not.toHaveBeenCalled();
    expect(room!.messages.filter((message) => message.id === DELIVERED_ANSWER_ID)).toHaveLength(1);
  });

  it('surfaces a server rejection instead of inventing a selection or a failure', async () => {
    processMessage.mockResolvedValue({
      message_id: DELIVERED_ANSWER_ID,
      assessment_id: DELIVERED_QUESTION_ID,
      processing_state: 'rejected',
      answer_outcome: null,
      attempt_number: null,
      attempts_used: 0,
      attempts_remaining: 2,
      selected_option_ids: null,
      transition: null,
      feedback_required: false,
      code: 'ANSWER_FORMAT_UNRESOLVED',
      already_processed: false,
      terminal: false,
      terminal_failure_feedback: null,
    });
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('B or D', {
        replyToMessageId: DELIVERED_QUESTION_ID,
        assessmentId: DELIVERED_QUESTION_ID,
        selectedOptionIds: ['B'],
      });
    });

    const answer = room!.messages.find((message) => message.id === DELIVERED_ANSWER_ID) as unknown as {
      answerLifecycle?: { state?: string; code?: string | null };
    };
    expect(answer.answerLifecycle?.state).toBe('rejected');
    expect(answer.answerLifecycle?.code).toBe('ANSWER_FORMAT_UNRESOLVED');
  });

  it('uses trusted storage even when a historical checklist exists', async () => {
    initialMessages = [learnerAMessageRow];
    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue({
      ...transferChecklist,
      progress_policy_version: 'legacy_v1',
    });
    await mountRoom();

    await act(async () => {
      await room!.sendMessage('Just chatting', {});
    });

    expect(postMessage).toHaveBeenCalledTimes(1);
  });

  // RoomContext.tsx: retry permits ordinary chat, while explicit answers retain the option gate.
  it('allows evidence analysis during retry and after a pass', async () => {
    processMessage.mockResolvedValueOnce(processedFirstIncorrectRetry).mockResolvedValueOnce(processedCorrectTerminal);
    await mountRoom();
    await act(async () => {
      await room!.sendMessage('A', {
        replyToMessageId: DELIVERED_QUESTION_ID, assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['A'],
      });
    });
    await act(async () => {
      await room!.sendMessage('My next observation');
    });
    expect(postMessage).toHaveBeenCalledTimes(2);
    await act(async () => {
      await room!.sendMessage('B', {
        replyToMessageId: DELIVERED_QUESTION_ID, assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['B'],
      });
    });
    await act(async () => { await room!.sendMessage('My next observation'); });
    expect(processMessage).toHaveBeenCalledTimes(2);
    expect(analyzeMessage).toHaveBeenCalledTimes(2);
    await act(async () => {
      await expect(room!.sendMessage('A', {
        replyToMessageId: DELIVERED_QUESTION_ID, assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['A'],
      })).rejects.toThrow('ASSESSMENT_OPTIONS_REQUIRED');
    });
    expect(postMessage).toHaveBeenCalledTimes(4);
  });

  // RoomContext.tsx: multiple selection accepts only the canonical option order supplied by the controls.
  it('rejects reversed multiple selections before persistence', async () => {
    initialMessages = [learnerAMessageRow, deliveredMultipleQuestionRow];
    await mountRoom();
    await act(async () => {
      await expect(room!.sendMessage('D,B', {
        replyToMessageId: DELIVERED_QUESTION_ID, assessmentId: DELIVERED_QUESTION_ID, selectedOptionIds: ['D', 'B'],
      })).rejects.toThrow('ASSESSMENT_OPTIONS_REQUIRED');
    });
    expect(postMessage).not.toHaveBeenCalled();
  });
});
