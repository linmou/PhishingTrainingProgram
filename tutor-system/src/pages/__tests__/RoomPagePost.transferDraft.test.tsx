#!/usr/bin/env node
/**
 * Test responsible for src/pages/RoomPagePost.tsx on the teacher transfer-review path: the review
 * surface is wired to the room context, can be discarded, and surfaces an authoritative refusal
 * without leaving a phantom learner message.
 *
 * Responsibility: prove the page-level review contract for US1 (review, direct send, discard, and retry
 * failure) rather than only the editor's internal state.
 */

import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RoomPagePost from '../RoomPagePost';
import { useAuth } from '../../contexts/AuthContext';
import { useRoom } from '../../contexts/RoomContext';
import { supabase } from '../../services/supabase';
import {
  LEARNER_A_MESSAGE_ID,
  TRANSFER_ROOM_ID,
  learnerAMessageRow,
  preparedCandidate,
  transferRoom,
} from '../../test-support/transferRoomFixtures';
import type { Message } from '../../types';

jest.mock('../../contexts/AuthContext');
jest.mock('../../contexts/RoomContext');
jest.mock('../../components/ChecklistPanel', () => function MockChecklistPanel({ studentId }: { studentId: string | null }) {
  return <div data-testid="checklist-panel" data-student-id={studentId || ''} />;
});
jest.mock('../../components/AIAssistantSettings', () => function MockAIAssistantSettings() {
  return <div data-testid="ai-settings-modal" />;
});
jest.mock('../../components/StudentAIToneControl', () => function MockStudentAIToneControl() {
  return <div data-testid="student-ai-tone" />;
});
jest.mock('../../components/RoomPost', () => function MockRoomPost() {
  return <div data-testid="room-post" />;
});
jest.mock('../../components/CommentInput', () => function MockCommentInput() {
  return <div data-testid="comment-input" />;
});
jest.mock('../../components/AISuggestionBox', () => function MockAISuggestionBox({ onRegenerate }: { onRegenerate: (parameters: {}) => void }) {
  return <div data-testid="ai-suggestion-box"><button onClick={() => onRegenerate({})}>Regenerate</button></div>;
});

const learnerMessage: Message = {
  id: LEARNER_A_MESSAGE_ID,
  room_id: TRANSFER_ROOM_ID,
  user_id: 'learner-a',
  content: learnerAMessageRow.content,
  user_role: 'student',
  is_ai_generated: false,
  ai_model_used: null,
  ai_response_time_ms: null,
  parent_message_id: null,
  created_at: learnerAMessageRow.created_at,
  display_name: 'Learner A',
};

describe('RoomPagePost transfer review surface', () => {
  let confirmTransferDraft: jest.Mock;
  let clearAISuggestion: jest.Mock;
  let visibleMessages: Message[];

  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(window.HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: jest.fn() });

    confirmTransferDraft = jest.fn().mockResolvedValue(undefined);
    clearAISuggestion = jest.fn();
    visibleMessages = [learnerMessage];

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

    (useRoom as jest.Mock).mockReturnValue({
      currentRoom: { ...transferRoom, ai_assistant_enabled: true },
      messages: visibleMessages,
      participants: [],
      loading: false,
      loadingAI: false,
      typingUsers: [],
      joinRoom: jest.fn().mockResolvedValue(undefined),
      leaveRoom: jest.fn(),
      sendMessage: jest.fn().mockResolvedValue(undefined),
      generateAIResponse: jest.fn().mockResolvedValue(undefined),
      regenerateAIResponse: jest.fn(),
      startTyping: jest.fn(),
      stopTyping: jest.fn(),
      aiConfig: { model_name: 'qwen3.5-flash', prompt_config: null },
      downloadChatHistory: jest.fn(),
      clearChatHistory: jest.fn(),
      transferDraft: {
        decision: preparedCandidate,
        progressSnapshotHash: 'snapshot-hash-abc',
        roomId: TRANSFER_ROOM_ID,
        studentId: 'learner-a',
        checklistId: 'checklist-1',
        itemId: 'item-1',
        focusStudentMessageId: LEARNER_A_MESSAGE_ID,
      },
      confirmTransferDraft,
      clearAISuggestion,
      aiSuggestion: null,
      finalGuardMode: false,
      messageFeedbackStats: {},
    });
  });

  const renderPage = () => render(
    <MemoryRouter initialEntries={[`/room/${TRANSFER_ROOM_ID}`]}>
      <Routes>
        <Route path="/room/:roomId" element={<RoomPagePost />} />
      </Routes>
    </MemoryRouter>
  );

  // RoomPagePost.tsx: owner generation and AISuggestionBox regeneration show the pending-answer reason.
  it.each(['generate', 'regenerate'])('shows the waiting message when %s is refused for an open assessment', async action => {
    const value = (useRoom as jest.Mock)();
    value.currentRoom = { ...value.currentRoom, tutor_id: 'tutor-1', assessment_timing: 'in_dialogue' };
    value.transferDraft = null;
    value.aiSuggestion = action === 'regenerate' ? 'Existing suggestion' : null;
    const request = action === 'generate' ? value.generateAIResponse : value.regenerateAIResponse;
    request.mockRejectedValue(Object.assign(new Error('Internal detail'), { code: 'ASSESSMENT_ANSWER_PENDING' }));
    const alert = jest.spyOn(window, 'alert').mockImplementation(() => undefined);
    try {
      renderPage();
      fireEvent.click(action === 'generate'
        ? screen.getByTitle(/Generate AI Response/)
        : screen.getByRole('button', { name: 'Regenerate' }));
      const message = "Waiting for the learner's answer to the open assessment.";
      expect(await screen.findByText(message)).toHaveAttribute('role', 'status');
      expect(alert).toHaveBeenCalledWith(message);
      expect(request).toHaveBeenCalledTimes(1);
      expect(screen.queryByText('Internal detail')).not.toBeInTheDocument();
    } finally {
      alert.mockRestore();
    }
  });

  it('resolves joined learner membership while assessments are off before any learner message', async () => {
    const value = (useRoom as jest.Mock)();
    value.currentRoom = { ...value.currentRoom, tutor_id: 'tutor-1', transfer_learning_enabled: false };
    value.messages = [];
    const query = { select: jest.fn().mockReturnThis(), eq: jest.fn().mockReturnThis(),
      not: jest.fn().mockResolvedValue({ data: [{ student_id: 'joined-learner' }], error: null }) };
    const from = jest.spyOn(supabase, 'from').mockReturnValue(query as any);
    renderPage();
    await waitFor(() => expect(screen.getByTestId('checklist-panel')).toHaveAttribute('data-student-id', 'joined-learner'));
    expect(query.not).toHaveBeenCalledWith('student_id', 'is', null);
    from.mockRestore();
  });

  it('shows a tracking warning separately from successful message delivery', () => {
    const value = (useRoom as jest.Mock)();
    value.learningProgressError = 'Your message was saved, but learning progress could not be updated.';
    renderPage();
    expect(screen.getByRole('alert')).toHaveTextContent('Your message was saved');
    expect(screen.queryByText(/Failed to send message/)).not.toBeInTheDocument();
  });

  it('shows the structured review surface for a prepared candidate', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Review transfer assessment' })).toBeInTheDocument();
    expect(screen.queryByTestId('ai-suggestion-box')).not.toBeInTheDocument();

    const editor = screen.getByRole('region', { name: 'Transfer assessment review' });
    expect(editor).toHaveClass('assessment-draft-editor');
    expect(editor.querySelector('.assessment-draft-editor__header')).toBeInTheDocument();
    expect(editor.querySelector('.assessment-draft-editor__badge')).toHaveTextContent('Draft');
    expect(editor.querySelector('.assessment-draft-editor__body')).toBeInTheDocument();
    expect(editor.querySelectorAll('.assessment-draft-editor__field')).toHaveLength(3);
    expect(editor.querySelector('.assessment-draft-editor__select')).toBeInTheDocument();
    expect(screen.getByLabelText('Answer type')).toHaveValue('single');
    expect(screen.getByLabelText('Question')).toHaveValue(preparedCandidate.assessment!.stem);
    expect(screen.getByLabelText('Learner-safe explanation')).toBeInTheDocument();
    expect(editor.querySelector('.assessment-draft-editor__options')).toBeInTheDocument();
    expect(editor.querySelectorAll('.assessment-draft-editor__option')).toHaveLength(4);
    expect(screen.getByLabelText('Option B')).toHaveValue(
      'Stop and verify the offer through an official channel.'
    );
    expect(editor.querySelector('.assessment-draft-editor__answer-key')).toHaveTextContent(
      /B.*Stop and verify the offer through an official channel\./
    );
    expect(editor.querySelector('.assessment-draft-editor__preview')).not.toBeInTheDocument();
    expect(editor.querySelector('.assessment-draft-editor__confirmation')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/I confirm the concept/)).not.toBeInTheDocument();
    expect(editor.querySelector('.assessment-draft-editor__footer')).toBeInTheDocument();
    expect(editor.querySelector('.assessment-draft-editor__footer [role="status"]')).toHaveAttribute(
      'data-review-status',
      'ready'
    );
    expect(editor.querySelector('.assessment-draft-editor__actions')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send assessment' })).toHaveClass(
      'assessment-draft-editor__send'
    );
    expect(screen.getByRole('button', { name: 'Discard candidate' })).toHaveClass(
      'assessment-draft-editor__discard'
    );
  });

  it('keeps a prepared candidate hidden from learner roles', () => {
    (useAuth as jest.Mock).mockReturnValue({
      user: {
        id: 'learner-a',
        display_name: 'Learner A',
        current_role: 'student',
        status: 'active',
        created_at: '2026-09-12T08:00:00Z',
        updated_at: '2026-09-12T08:00:00Z',
      },
      loading: false,
    });
    renderPage();

    expect(screen.queryByRole('heading', { name: 'Review transfer assessment' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send assessment' })).not.toBeInTheDocument();
  });

  it('discards the candidate through the room context without delivering anything', () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'Discard candidate' }));

    expect(clearAISuggestion).toHaveBeenCalledTimes(1);
    expect(confirmTransferDraft).not.toHaveBeenCalled();
  });

  // RoomPagePost.tsx: show delivery refusal explicitly for either assessment timing.
  it.each(['exit', 'in_dialogue'] as const)('surfaces an authoritative %s refusal and retains the candidate', async timing => {
    (useRoom as jest.Mock)().currentRoom.assessment_timing = timing;
    (useRoom as jest.Mock)().currentRoom.tutor_id = 'tutor-1';
    confirmTransferDraft.mockRejectedValue(new Error('ASSESSMENT_NOT_ELIGIBLE'));
    renderPage();

    const originalMessageIds = visibleMessages.map((message) => message.id);

    fireEvent.click(screen.getByRole('button', { name: 'Send assessment' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('ASSESSMENT_NOT_ELIGIBLE');
    });
    expect(screen.getByRole('button', { name: 'Send assessment' })).toBeInTheDocument();
    expect(confirmTransferDraft).toHaveBeenCalledTimes(1);
    expect(visibleMessages.map((message) => message.id)).toEqual(originalMessageIds);
  });

  // RoomPagePost.tsx: owners see, edit and send drafts in either timing.
  it.each(['exit', 'in_dialogue'] as const)('sends a valid edited %s candidate directly from the room', async timing => {
    (useRoom as jest.Mock)().currentRoom.assessment_timing = timing;
    (useRoom as jest.Mock)().currentRoom.tutor_id = 'tutor-1';
    renderPage();

    const editedQuestion = 'A revised question for the selected learner.';
    fireEvent.change(screen.getByLabelText('Question'), {
      target: { value: editedQuestion },
    });

    expect(screen.getByTestId('assessment-review-status')).toHaveAttribute('data-review-status', 'dirty');
    fireEvent.click(screen.getByRole('button', { name: 'Send assessment' }));
    await waitFor(() => expect(confirmTransferDraft).toHaveBeenCalledTimes(1));
    expect(confirmTransferDraft.mock.calls[0][0].assessment.stem).toBe(editedQuestion);
  });

  it('keeps the candidate unsent and retries an edited candidate after a retryable send failure', async () => {
    const retryableError = new Error('AI_PROVIDER_ERROR: raw provider response should not be rendered');
    confirmTransferDraft.mockRejectedValueOnce(retryableError).mockResolvedValueOnce(undefined);
    renderPage();
    const originalMessageIds = visibleMessages.map((message) => message.id);

    fireEvent.click(screen.getByRole('button', { name: 'Send assessment' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('AI_PROVIDER_ERROR');
    expect(screen.getByRole('alert')).not.toHaveTextContent('raw provider response');
    expect(screen.getByTestId('assessment-review-status')).toHaveAttribute('data-review-status', 'retryable');
    expect(screen.getByRole('heading', { name: 'Review transfer assessment' })).toBeInTheDocument();
    expect(visibleMessages.map((message) => message.id)).toEqual(originalMessageIds);

    const editedQuestion = 'A revised question before retrying the assessment.';
    fireEvent.change(screen.getByLabelText('Question'), {
      target: { value: editedQuestion },
    });

    expect(screen.getByTestId('assessment-review-status')).toHaveAttribute('data-review-status', 'dirty');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Send assessment' }));
    await waitFor(() => expect(confirmTransferDraft).toHaveBeenCalledTimes(2));
    expect(confirmTransferDraft.mock.calls[0][0].assessment.stem).toBe(preparedCandidate.assessment.stem);
    expect(confirmTransferDraft.mock.calls[1][0].assessment.stem).toBe(editedQuestion);
    expect(visibleMessages.map((message) => message.id)).toEqual(originalMessageIds);
  });
});
