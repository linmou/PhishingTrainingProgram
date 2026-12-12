#!/usr/bin/env node
/**
 * Mocked RoomPagePost integration test responsible for showing a tutor name normally and
 * the Security Supervisor profile only for tutors in persisted Guard Mode.
 */

import React from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RoomPagePost from '../pages/RoomPagePost';
import { useAuth } from '../contexts/AuthContext';
import { useRoom } from '../contexts/RoomContext';
import type { Room, User } from '../types';

jest.mock('../services/roomSeatService', () => require('../test-support/seatSignedInStudent'));
jest.mock('../contexts/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('../contexts/RoomContext', () => ({ useRoom: jest.fn() }));
jest.mock('../components/RoomPost', () => () => <div data-testid="room-post" />);
jest.mock('../components/PostComment', () => () => <div data-testid="post-comment" />);
jest.mock('../components/AIAssistantSettings', () => () => <div data-testid="ai-settings" />);
jest.mock('../components/StudentAIToneControl', () => () => <div data-testid="student-tone" />);
jest.mock('../components/ChecklistPanel', () => () => <div data-testid="checklist" />);

const tutor: User = {
  id: 'tutor-1',
  display_name: 'Taylor Tutor',
  current_role: 'tutor',
  email: 'taylor@example.test',
  avatar_url: 'https://example.test/taylor.png',
  status: 'active',
  created_at: '2026-09-01T00:00:00Z',
  updated_at: '2026-09-01T00:00:00Z'
};

const student: User = {
  id: 'student-1',
  display_name: 'Sam Student',
  current_role: 'student',
  email: 'sam@example.test',
  avatar_url: 'https://example.test/sam.png',
  status: 'active',
  created_at: '2026-09-01T00:00:00Z',
  updated_at: '2026-09-01T00:00:00Z'
};

const room = (guard_mode: boolean): Room => ({
  id: 'room-1',
  tutor_id: tutor.id,
  title: 'Guard composer room',
  description: 'Identity behavior test',
  image_url: null,
  is_active: true,
  ai_assistant_enabled: true,
  assessment_timing: 'exit',
  assessment_timing_locked: false,
  in_room_assessment_enabled: false,
  ai_assistant_model: 'qwen3.5-flash',
  ai_assistant_prompt: 'prompt',
  op_id: null,
  op_display_name: null,
  op_avatar_url: null,
  password: null,
  guard_mode,
  created_at: '2026-09-01T00:00:00Z',
  updated_at: '2026-09-01T00:00:00Z'
});

const renderRoom = (
  user: User,
  guard_mode: boolean,
  suggestion: string | null = null,
  finalGuardMode: boolean = guard_mode
) => {
  const setGuardMode = jest.fn();
  const updateFinalGuardMode = jest.fn();

  (useAuth as jest.Mock).mockReturnValue({ user, loading: false });
  (useRoom as jest.Mock).mockReturnValue({
    currentRoom: room(guard_mode),
    messages: [],
    participants: [tutor, student],
    loading: false,
    typingUsers: [],
    joinRoom: jest.fn(),
    leaveRoom: jest.fn(),
    sendMessage: jest.fn(),
    generateAIResponse: jest.fn(),
    regenerateAIResponse: jest.fn(),
    startTyping: jest.fn(),
    stopTyping: jest.fn(),
    aiConfig: null,
    loadingAI: false,
    downloadChatHistory: jest.fn(),
    clearChatHistory: jest.fn(),
    aiSuggestion: suggestion,
    aiDecision: null,
    finalGuardMode,
    updateFinalResponse: jest.fn(),
    updateFinalGuardMode,
    setGuardMode,
    clearAISuggestion: jest.fn(),
    recordAIFeedback: jest.fn(),
    currentSuggestionContext: null,
    submitMessageFeedback: jest.fn(),
    messageFeedbackStats: {}
  });

  const renderResult = render(
    <MemoryRouter initialEntries={['/room/room-1']}>
      <Routes>
        <Route path="/room/:roomId" element={<RoomPagePost />} />
      </Routes>
    </MemoryRouter>
  );

  return { ...renderResult, setGuardMode, updateFinalGuardMode };
};

describe('Guard Mode composer identity', () => {
  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
  });

  it('shows the tutor name beside the normal composer profile', () => {
    renderRoom(tutor, false);

    expect(screen.getByText('Taylor Tutor')).toBeInTheDocument();
    expect(screen.getByTitle('Taylor Tutor')).toBeInTheDocument();
    expect(screen.queryByText('Security Supervisor')).not.toBeInTheDocument();
  });

  it('shows Security Supervisor for a tutor after Guard activates', () => {
    renderRoom(tutor, true);

    expect(screen.getByText('Security Supervisor')).toBeInTheDocument();
    expect(screen.getByTitle('Security Supervisor')).toBeInTheDocument();
    expect(screen.queryByText('Taylor Tutor')).not.toBeInTheDocument();
  });

  it('keeps the student profile when Guard Mode is active', () => {
    renderRoom(student, true);

    expect(screen.getByText('Sam Student')).toBeInTheDocument();
    expect(screen.getByTitle('Sam Student')).toBeInTheDocument();
    expect(screen.queryByText('Security Supervisor')).not.toBeInTheDocument();
  });

  it('shows parsed Guard on the suggestion card and edits only the pending review mode', () => {
    const { setGuardMode, updateFinalGuardMode } = renderRoom(
      tutor,
      false,
      'Guard suggestion',
      true
    );
    const confirm = jest.spyOn(window, 'confirm');

    const suggestionCard = screen.getByText('Guard suggestion').closest('.ai-suggestion-box');
    expect(suggestionCard).not.toBeNull();
    fireEvent.click(within(suggestionCard as HTMLElement).getByRole('button', { name: 'Deactivate Guard' }));

    expect(updateFinalGuardMode).toHaveBeenCalledWith(false);
    expect(setGuardMode).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
  });

  it('shows parsed tutoring on the suggestion card even while the room remains in Guard', () => {
    const { setGuardMode, updateFinalGuardMode } = renderRoom(
      tutor,
      true,
      'Tutoring suggestion',
      false
    );

    const suggestionCard = screen.getByText('Tutoring suggestion').closest('.ai-suggestion-box');
    expect(suggestionCard).not.toBeNull();
    fireEvent.click(within(suggestionCard as HTMLElement).getByRole('button', { name: 'Activate Guard' }));

    expect(updateFinalGuardMode).toHaveBeenCalledWith(true);
    expect(setGuardMode).not.toHaveBeenCalled();
  });

  it('keeps the header toggle as the confirmed persisted room transition', () => {
    const { setGuardMode, updateFinalGuardMode } = renderRoom(tutor, false, 'Guard suggestion', true);
    jest.spyOn(window, 'confirm').mockReturnValue(true);

    fireEvent.click(screen.getByTitle('Manually change Guard Mode'));

    expect(window.confirm).toHaveBeenCalledWith('Activate Guard Mode?');
    expect(setGuardMode).toHaveBeenCalledWith(true);
    expect(updateFinalGuardMode).not.toHaveBeenCalled();
  });

  it('does not persist a header mode transition when confirmation is cancelled', () => {
    const { setGuardMode, updateFinalGuardMode } = renderRoom(tutor, false, null, false);
    jest.spyOn(window, 'confirm').mockReturnValue(false);

    fireEvent.click(screen.getByTitle('Manually change Guard Mode'));

    expect(window.confirm).toHaveBeenCalledWith('Activate Guard Mode?');
    expect(setGuardMode).not.toHaveBeenCalled();
    expect(updateFinalGuardMode).not.toHaveBeenCalled();
  });
});
