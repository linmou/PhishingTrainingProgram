#!/usr/bin/env node
/**
 * File: src/pages/RoomPagePost.tsx
 * Purpose: verify rating saves before automatic posting, including failures and retries.
 */

import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { readFileSync } from 'fs';
import * as path from 'path';
import { MemoryRouter, Route, Routes, Link } from 'react-router-dom';
import RoomPagePost from '../pages/RoomPagePost';
import { useAuth } from '../contexts/AuthContext';
import { useRoom } from '../contexts/RoomContext';
import type { Message, MessageFeedbackStats, Room, User, UserRole } from '../types';
import { projectRoomMessage } from '../contexts/transferAssessmentUiAdapter';
import { deliveredQuestionRow, LEARNER_A_ID } from '../test-support/transferRoomFixtures';

jest.mock('../services/roomSeatService', () => require('../test-support/seatSignedInStudent'));
jest.mock('../contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../contexts/RoomContext', () => ({
  useRoom: jest.fn(),
}));

jest.mock('../components/RoomPost', () => () => <div data-testid="room-post">Room post</div>);
jest.mock('../components/PostComment', () => ({ message, onReply }: { message: Message; onReply: (id: string) => void }) => (
  <button data-testid="post-comment" onClick={() => onReply(message.id)}>Reply to {message.id}</button>
));
jest.mock('../components/StudentAIToneControl', () => () => null);
jest.mock('../components/ChecklistPanel', () => () => null);
jest.mock('../components/AISuggestionBox', () => () => null);
jest.mock('../components/AIAssistantSettings', () => () => null);

const buildUser = (role: UserRole): User => ({
  id: `${role}-1`,
  email: `${role}@test.com`,
  display_name: role === 'tutor' ? 'Tutor' : 'Student',
  current_role: role,
  status: 'active',
  avatar_url: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
});

const buildMessage = (
  id: string,
  role: UserRole,
  content: string,
  isAI = false,
  createdAt = '2026-01-01T00:00:00.000Z'
): Message => ({
  id,
  room_id: 'room-1',
  user_id: `${role}-${id}`,
  content,
  user_role: role,
  ai_model_used: isAI ? 'test-model' : null,
  ai_response_time_ms: isAI ? 250 : null,
  parent_message_id: null,
  response_mode: null,
  created_at: createdAt,
  display_name: role === 'tutor' ? 'Tutor' : 'Student',
});

const room = {
  assessment_timing: 'exit',
  id: 'room-1',
  tutor_id: 'tutor-1',
  title: 'Rating Gate Room',
  description: 'Test room',
  image_url: null,
  is_active: true,
  ai_assistant_enabled: false,
  ai_assistant_model: null,
  ai_assistant_prompt: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
} as Room;

const feedbackStats = (
  messageId: string,
  userFeedback: MessageFeedbackStats['user_feedback']
): MessageFeedbackStats => ({
  message_id: messageId,
  total_feedback_count: 4,
  like_count: 3,
  dislike_count: 1,
  average_like_rating: 4,
  average_dislike_rating: 2,
  overall_average_rating: 3.5,
  user_feedback: userFeedback,
});

describe('student Tutor-response rating gate', () => {
  let currentUser: User;
  let messages: Message[];
  let messageFeedbackStats: Record<string, MessageFeedbackStats>;
  let sendMessage: jest.Mock;
  let submitMessageFeedback: jest.Mock;

  const bindContext = () => {
    (useAuth as jest.Mock).mockReturnValue({ user: currentUser, loading: false });
    (useRoom as jest.Mock).mockReturnValue({
      currentRoom: room,
      messages,
      participants: [buildUser('tutor'), buildUser('student')],
      loading: false,
      typingUsers: [],
      joinRoom: jest.fn().mockResolvedValue(undefined),
      leaveRoom: jest.fn(),
      sendMessage,
      generateAIResponse: jest.fn(),
      regenerateAIResponse: jest.fn(),
      startTyping: jest.fn(),
      stopTyping: jest.fn(),
      aiConfig: null,
      loadingAI: false,
      downloadChatHistory: jest.fn(),
      clearChatHistory: jest.fn(),
      aiSuggestion: null,
      clearAISuggestion: jest.fn(),
      recordAIFeedback: jest.fn(),
      currentSuggestionContext: null,
      submitMessageFeedback,
      messageFeedbackStats,
    });
  };

  const renderRoom = () => {
    bindContext();
    return render(roomView());
  };

  const roomView = () => (
      <MemoryRouter initialEntries={['/room/room-1']}>
        <Link to="/room/room-2">Switch room</Link>
        <Routes>
          <Route path="/room/:roomId" element={<RoomPagePost />} />
        </Routes>
      </MemoryRouter>
  );

  const enterReplyAndSubmit = (reply: string) => {
    fireEvent.change(screen.getByPlaceholderText('Write a comment...'), {
      target: { value: reply },
    });
    fireEvent.click(screen.getByTitle('Send comment'));
  };

  beforeEach(() => {
    jest.clearAllMocks();
    currentUser = buildUser('student');
    messages = [];
    messageFeedbackStats = {};
    sendMessage = jest.fn().mockResolvedValue(undefined);
    submitMessageFeedback = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: jest.fn(),
    });
  });

  it('blocks the reply and sends it exactly once after feedback succeeds', async () => {
    messages = [
      buildMessage('ai-old', 'student', 'Earlier AI response', true, '2026-01-01T00:01:00.000Z'),
      buildMessage('student-mid', 'student', 'Student follow-up', false, '2026-01-01T00:02:00.000Z'),
      buildMessage('tutor-latest', 'tutor', 'Latest Tutor response', false, '2026-01-01T00:03:00.000Z'),
      buildMessage('student-trailing', 'student', 'Later nonqualifying message', false, '2026-01-01T00:04:00.000Z'),
    ];
    messageFeedbackStats = {
      'tutor-latest': feedbackStats('tutor-latest', null),
    };

    let resolveFeedback: (() => void) | undefined;
    submitMessageFeedback.mockImplementation(
      () => new Promise<void>((resolve) => {
        resolveFeedback = resolve;
      })
    );

    renderRoom();
    fireEvent.click(screen.getByRole('button', { name: 'Reply to tutor-latest' }));
    enterReplyAndSubmit('My preserved reply');

    expect(sendMessage).not.toHaveBeenCalled();
    expect(screen.getByDisplayValue('My preserved reply')).toBeInTheDocument();

    const dialog = screen.getByRole('alertdialog', { name: /rate the previous response/i });
    expect(dialog).toHaveClass('rating-reminder-animated');
    expect(within(dialog).getByText('Latest Tutor response')).toBeInTheDocument();
    expect(within(dialog).queryByText('Earlier AI response')).not.toBeInTheDocument();
    expect(within(dialog).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Helpful',
      'Not helpful',
    ]);

    const ratingStyles = readFileSync(
      path.resolve(__dirname, '../components/RoomPagePost.css'),
      'utf8'
    );
    expect(ratingStyles).toMatch(
      /\.rating-reminder-animated\s*\{[^}]*animation:\s*ratingReminderPop\s+(?=[\d.]*[1-9])(?:\d+(?:\.\d+)?|\.\d+)(?:ms|s)\b[^;}]*[;}]/s
    );
    expect(ratingStyles).toMatch(
      /@keyframes\s+ratingReminderPop\s*\{\s*(?:from|0%)\s*\{[^}]*opacity\s*:\s*0\s*;[^}]*\}\s*(?:to|100%)\s*\{[^}]*opacity\s*:\s*1\s*;[^}]*\}\s*\}/s
    );

    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('rating-reminder-backdrop'));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Helpful' }));
    fireEvent.mouseEnter(within(dialog).getByRole('button', { name: '5 stars' }));
    expect(within(dialog).getByText('How helpful was this?')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Submit rating and send' })).toBeDisabled();
    fireEvent.click(within(dialog).getByRole('button', { name: '5 stars' }));
    fireEvent.mouseLeave(within(dialog).getByRole('button', { name: '5 stars' }));
    expect(within(dialog).getByText('Extremely helpful')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Not helpful' }));
    fireEvent.mouseEnter(within(dialog).getByRole('button', { name: '1 star' }));
    expect(within(dialog).getByText('Slightly unhelpful')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: '1 star' }));
    fireEvent.mouseLeave(within(dialog).getByRole('button', { name: '1 star' }));
    expect(within(dialog).getByText('Slightly unhelpful')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Helpful' }));
    fireEvent.click(within(dialog).getByRole('button', { name: '5 stars' }));

    const feedbackRatingSource = readFileSync(
      path.resolve(__dirname, '../components/FeedbackRating.tsx'),
      'utf8'
    );
    const roomPageSource = readFileSync(
      path.resolve(__dirname, '../pages/RoomPagePost.tsx'),
      'utf8'
    );
    expect(feedbackRatingSource).toMatch(/feedbackRatingLabels/);
    expect(roomPageSource).toMatch(/feedbackRatingLabels/);
    expect(feedbackRatingSource).toMatch(/getRatingLabel\s*\(/);
    expect(roomPageSource).toMatch(/getRatingLabel\s*\(/);
    expect(
      within(dialog)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label') || button.textContent)
    ).toEqual([
      'Helpful',
      'Not helpful',
      '1 star',
      '2 stars',
      '3 stars',
      '4 stars',
      '5 stars',
      'Submit rating and send',
    ]);
    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('rating-reminder-backdrop'));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Submit rating and send' }));

    await waitFor(() => {
      expect(submitMessageFeedback).toHaveBeenCalledWith('tutor-latest', 'like', 5);
    });
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(
      within(dialog)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label') || button.textContent)
    ).toEqual([
      'Helpful',
      'Not helpful',
      '1 star',
      '2 stars',
      '3 stars',
      '4 stars',
      '5 stars',
      'Submit rating and send',
    ]);
    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('rating-reminder-backdrop'));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Send comment'));
    expect(sendMessage).not.toHaveBeenCalled();

    await act(async () => {
      resolveFeedback?.();
    });
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith('My preserved reply', { replyToMessageId: 'tutor-latest' });
    });
    expect(sendMessage).toHaveBeenCalledTimes(1);
    expect(screen.getByPlaceholderText('Write a comment...')).toHaveValue('');
  });

  it.each([
    ['Helpful', 'like', 'How helpful was this?', 'Slightly helpful', 1],
    ['Not helpful', 'dislike', 'How unhelpful was this?', 'Extremely unhelpful', 5],
  ] as const)('keeps %s neutral before a student clicks a star', async (choice, feedbackType, prompt, level, rating) => {
    messages = [buildMessage('tutor-latest', 'tutor', 'Tutor response')];
    renderRoom();
    enterReplyAndSubmit('Student reply');
    const dialog = screen.getByRole('alertdialog');

    fireEvent.click(within(dialog).getByRole('button', { name: choice }));
    const star = within(dialog).getByRole('button', { name: `${rating} star${rating === 1 ? '' : 's'}` });
    expect(within(dialog).getByText(prompt)).toBeInTheDocument();
    fireEvent.mouseEnter(star);
    expect(within(dialog).getByText(prompt)).toBeInTheDocument();
    expect(within(dialog).queryByText(level)).not.toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Submit rating and send' })).toBeDisabled();
    expect(submitMessageFeedback).not.toHaveBeenCalled();

    fireEvent.click(star);
    fireEvent.mouseLeave(star);
    expect(within(dialog).getByText(level)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Submit rating and send' }));
    await waitFor(() => expect(submitMessageFeedback).toHaveBeenCalledWith('tutor-latest', feedbackType, rating));
  });

  it('does not apply the student-only gate to a Tutor', async () => {
    currentUser = buildUser('tutor');
    messages = [buildMessage('tutor-latest', 'tutor', 'Unrated Tutor response')];
    messageFeedbackStats = { 'tutor-latest': feedbackStats('tutor-latest', null) };

    renderRoom();
    enterReplyAndSubmit('Tutor follow-up');

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith('Tutor follow-up', { replyToMessageId: undefined });
    });
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it.each(['response', 'assessment'] as const)('rechecks a new %s arriving while the rating saves', async (incoming) => {
    currentUser = { ...currentUser, id: LEARNER_A_ID };
    messages = [buildMessage('tutor-latest', 'tutor', 'Tutor response')];
    let resolveFeedback: (() => void) | undefined;
    submitMessageFeedback.mockImplementationOnce(() => new Promise<void>((resolve) => {
      resolveFeedback = resolve;
    }));
    const view = renderRoom();
    enterReplyAndSubmit('Wait for the latest gate');
    const dialog = screen.getByRole('alertdialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Helpful' }));
    fireEvent.click(within(dialog).getByRole('button', { name: '4 stars' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Submit rating and send' }));
    messages = [...messages, incoming === 'response'
      ? buildMessage('tutor-new', 'tutor', 'New response while saving')
      : projectRoomMessage(deliveredQuestionRow)];
    bindContext();
    view.rerender(roomView());
    await act(async () => { resolveFeedback?.(); });

    if (incoming === 'response') {
      expect(sendMessage).not.toHaveBeenCalled();
      expect(screen.getByDisplayValue('Wait for the latest gate')).toBeInTheDocument();
      const newDialog = screen.getByRole('alertdialog');
      expect(within(newDialog).getByText('New response while saving')).toBeInTheDocument();
      fireEvent.click(within(newDialog).getByRole('button', { name: 'Helpful' }));
      fireEvent.click(within(newDialog).getByRole('button', { name: '5 stars' }));
      fireEvent.click(within(newDialog).getByRole('button', { name: 'Submit rating and send' }));
      await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(1));
      expect(submitMessageFeedback).toHaveBeenLastCalledWith('tutor-new', 'like', 5);
    } else {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      expect(screen.getByRole('textbox')).toBeEnabled();
      expect(screen.getByRole('textbox')).toHaveValue('');
      expect(sendMessage).toHaveBeenCalledWith('Wait for the latest gate', { replyToMessageId: undefined });
      expect(submitMessageFeedback).toHaveBeenCalledTimes(1);
    }
  });

  it('preserves the draft and retries the rating before sending when saving fails', async () => {
    messages = [buildMessage('tutor-latest', 'tutor', 'Tutor response')];
    submitMessageFeedback.mockRejectedValueOnce(new Error('Rating unavailable'));
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      renderRoom();
      enterReplyAndSubmit('Retry my post');
      const dialog = screen.getByRole('alertdialog');
      fireEvent.click(within(dialog).getByRole('button', { name: 'Helpful' }));
      fireEvent.click(within(dialog).getByRole('button', { name: '4 stars' }));
      fireEvent.click(within(dialog).getByRole('button', { name: 'Submit rating and send' }));
      await waitFor(() => expect(alertSpy).toHaveBeenCalled());
      expect(sendMessage).not.toHaveBeenCalled();
      expect(screen.getByDisplayValue('Retry my post')).toBeInTheDocument();
      expect(dialog).toBeInTheDocument();

      fireEvent.click(within(dialog).getByRole('button', { name: 'Submit rating and send' }));
      await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(1));
      expect(submitMessageFeedback).toHaveBeenCalledTimes(2);
      expect(sendMessage).toHaveBeenCalledWith('Retry my post', { replyToMessageId: undefined });
    } finally {
      alertSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it.each(['unmount', 'room switch'] as const)('cancels automatic sending after %s during rating persistence', async (navigation) => {
    messages = [buildMessage('tutor-latest', 'tutor', 'Tutor response')];
    let resolveFeedback: (() => void) | undefined;
    submitMessageFeedback.mockImplementationOnce(() => new Promise<void>((resolve) => {
      resolveFeedback = resolve;
    }));
    const view = renderRoom();
    enterReplyAndSubmit('Draft for the original room');
    const dialog = screen.getByRole('alertdialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Helpful' }));
    fireEvent.click(within(dialog).getByRole('button', { name: '4 stars' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Submit rating and send' }));
    if (navigation === 'unmount') view.unmount();
    else {
      fireEvent.click(screen.getByRole('link', { name: 'Switch room' }));
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    }
    await act(async () => { resolveFeedback?.(); });
    expect(submitMessageFeedback).toHaveBeenCalledTimes(1);
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it('keeps the saved rating and draft if automatic sending fails, allowing a send retry', async () => {
    messages = [buildMessage('tutor-latest', 'tutor', 'Tutor response')];
    sendMessage.mockRejectedValueOnce(new Error('Send unavailable'));
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      renderRoom();
      enterReplyAndSubmit('Keep my post');
      const dialog = screen.getByRole('alertdialog');
      fireEvent.click(within(dialog).getByRole('button', { name: 'Not helpful' }));
      fireEvent.click(within(dialog).getByRole('button', { name: '2 stars' }));
      fireEvent.click(within(dialog).getByRole('button', { name: 'Submit rating and send' }));
      await waitFor(() => expect(alertSpy).toHaveBeenCalled());
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      expect(screen.getByDisplayValue('Keep my post')).toBeInTheDocument();

      fireEvent.click(screen.getByTitle('Send comment'));
      await waitFor(() => expect(screen.getByPlaceholderText('Write a comment...')).toHaveValue(''));
      expect(submitMessageFeedback).toHaveBeenCalledTimes(1);
      expect(sendMessage).toHaveBeenCalledTimes(2);
    } finally {
      alertSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it('ignores a failed old-room rating while the new room rating is saving', async () => {
    messages = [buildMessage('tutor-latest', 'tutor', 'Old room response')];
    let rejectOldRating: ((error: Error) => void) | undefined;
    let resolveNewRating: (() => void) | undefined;
    submitMessageFeedback
      .mockImplementationOnce(() => new Promise<void>((_resolve, reject) => { rejectOldRating = reject; }))
      .mockImplementationOnce(() => new Promise<void>((resolve) => { resolveNewRating = resolve; }));
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    try {
      const view = renderRoom();
      enterReplyAndSubmit('Old room draft');
      let dialog = screen.getByRole('alertdialog');
      fireEvent.click(within(dialog).getByRole('button', { name: 'Helpful' }));
      fireEvent.click(within(dialog).getByRole('button', { name: '4 stars' }));
      fireEvent.click(within(dialog).getByRole('button', { name: 'Submit rating and send' }));

      fireEvent.click(screen.getByRole('link', { name: 'Switch room' }));
      messages = [buildMessage('tutor-new-room', 'tutor', 'New room response')];
      bindContext();
      view.rerender(roomView());
      enterReplyAndSubmit('New room draft');
      dialog = screen.getByRole('alertdialog');
      fireEvent.click(within(dialog).getByRole('button', { name: 'Not helpful' }));
      fireEvent.click(within(dialog).getByRole('button', { name: '2 stars' }));
      const submit = within(dialog).getByRole('button', { name: 'Submit rating and send' });
      fireEvent.click(submit);

      await act(async () => { rejectOldRating?.(new Error('Old room request failed')); });
      expect(alertSpy).not.toHaveBeenCalled();
      expect(submit).toBeDisabled();
      expect(sendMessage).not.toHaveBeenCalled();
      await act(async () => { resolveNewRating?.(); });
      expect(sendMessage).toHaveBeenCalledTimes(1);
      expect(sendMessage).toHaveBeenCalledWith('New room draft', { replyToMessageId: undefined });
    } finally {
      alertSpy.mockRestore();
    }
  });

  it('does not gate a student-authored row based on model diagnostics', async () => {
    messages = [buildMessage('ai-only', 'student', 'Student-authored response with diagnostics', true)];
    messageFeedbackStats = { 'ai-only': feedbackStats('ai-only', null) };

    renderRoom();
    enterReplyAndSubmit('Student reply');

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith('Student reply', { replyToMessageId: undefined });
    });
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('lets a student send when that student already rated the latest response', async () => {
    messages = [buildMessage('tutor-rated', 'tutor', 'Already rated response')];
    messageFeedbackStats = {
      'tutor-rated': feedbackStats('tutor-rated', {
        feedback_type: 'dislike',
        rating: 2,
      }),
    };

    renderRoom();
    enterReplyAndSubmit('Reply after stored rating');

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith('Reply after stored rating', { replyToMessageId: undefined });
    });
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('lets a student send when no AI or Tutor response exists', async () => {
    messages = [buildMessage('student-only', 'student', 'Student started the discussion')];

    renderRoom();
    enterReplyAndSubmit('Another student message');

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith('Another student message', { replyToMessageId: undefined });
    });
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('lets a student send when the only Tutor turn is a pre-populated transcript line', async () => {
    messages = [buildMessage('prepop-room-1-1', 'tutor', 'Pre-populated Tutor line')];

    renderRoom();
    enterReplyAndSubmit('Student answer to the seeded discussion');

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledTimes(1);
    });
    expect(sendMessage.mock.calls[0][0]).toBe('Student answer to the seeded discussion');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('still gates on the latest persisted response when a pre-populated line coexists', () => {
    messages = [
      buildMessage('prepop-room-1-1', 'tutor', 'Pre-populated Tutor line', false, '2026-01-01T00:00:30.000Z'),
      buildMessage('tutor-persisted', 'tutor', 'Persisted Tutor response', false, '2026-01-01T00:03:00.000Z'),
    ];
    messageFeedbackStats = {
      'tutor-persisted': feedbackStats('tutor-persisted', null),
    };

    renderRoom();
    enterReplyAndSubmit('Student reply after the persisted turn');

    expect(sendMessage).not.toHaveBeenCalled();
    const dialog = screen.getByRole('alertdialog', { name: /rate the previous response/i });
    expect(within(dialog).getByText('Persisted Tutor response')).toBeInTheDocument();
    expect(within(dialog).queryByText('Pre-populated Tutor line')).not.toBeInTheDocument();
  });
});
