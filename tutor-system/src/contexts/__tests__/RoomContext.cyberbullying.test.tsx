// Test responsibility: RoomContext.tsx drafts and review persistence; RoomPagePost.tsx/AISuggestionBox.tsx failure notices and retry.
import { renderRoomProvider } from '../../test-support/renderRoomProvider';
import React from 'react';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RoomPagePost from '../../pages/RoomPagePost';
import { useRoom } from '../RoomContext';
import { useAuth } from '../AuthContext';
import { supabase } from '../../services/supabase';
import { generateTutorSuggestion, recordAISuggestionFeedback, getAIConfig } from '../../services/aiService';
import { ChecklistService } from '../../services/checklistService';
import { transferAssessmentService } from '../../services/transferAssessmentService';
import { sendReviewedTutorResponse } from '../../services/guardModeService';
import { transferRoom, tutorUser, learnerAUser, learnerAMessageRow } from '../../test-support/transferRoomFixtures';
import type { CyberbullyingSuggestion, Room } from '../../types';
import { resolveMessagePresentation } from '../../utils/messagePresentation';
import { projectRoomMessage } from '../transferAssessmentUiAdapter';

jest.mock('../../services/supabase', () => ({
  supabase: { channel: jest.fn(), removeChannel: jest.fn(), from: jest.fn(), rpc: jest.fn(), functions: { invoke: jest.fn() } }, validateRoomPassword: jest.fn(),
  getMessageFeedbackStats: jest.fn(), getUserMessageFeedback: jest.fn(), getRoomFeedbackSummary: jest.fn(),
}));
jest.mock('../../services/aiService', () => ({
  generateTutorSuggestion: jest.fn(), getAIConfig: jest.fn(),
  recordAISuggestionFeedback: jest.fn(), OAI_MODEL: 'qwen3.8-flash',
}));
jest.mock('../../services/checklistService', () => ({
  ChecklistService: { analyzeStudentMessages: jest.fn(), getActiveTransferChecklistForRoom: jest.fn(), getChecklistForStudent: jest.fn() },
}));
jest.mock('../../services/guardModeService', () => ({ sendReviewedTutorResponse: jest.fn(), setRoomGuardMode: jest.fn() }));
jest.mock('../AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('../../components/ChecklistPanel', () => () => null);
jest.mock('../../components/AIAssistantSettings', () => () => null);
jest.mock('../../components/StudentAIToneControl', () => () => null);
jest.mock('../../components/RoomPost', () => () => null);
jest.mock('../../components/CommentInput', () => () => null);

const cyberRoom: Room = { ...transferRoom, practice_type: 'cyberbullying', transfer_learning_enabled: false };
let fixtureRoom = cyberRoom;
const insertFeedback = jest.fn();
const learnerMessage = { ...learnerAMessageRow, content: 'I can check how Dylan feels.' };
const draft: CyberbullyingSuggestion = {
  room_id: cyberRoom.id, parent_message_id: learnerMessage.id,
  raw_character: 'victim', raw_response: 'A role reply.',
  raw_guard_mode: false, reason: 'Constructive upstanders',
  context_messages: [learnerMessage.id], generation_provenance: { model: 'fixture' },
};
let room: ReturnType<typeof useRoom>;
function Probe() {
  room = useRoom();
  return null;
}
const response = (proposal = draft) => ({
  success: true, suggestion: proposal.raw_response, contextMessages: [learnerMessage.id],
  decision: { guard_mode: false, instruction: null, guard_reason: proposal.reason, suggested_response: proposal.raw_response },
  cyberbullyingDraft: proposal,
});

const realAnalyzeStudentMessages = jest.requireActual('../../services/checklistService').ChecklistService.analyzeStudentMessages;

beforeEach(() => {
  jest.clearAllMocks();
  fixtureRoom = cyberRoom;
  window.localStorage.clear();
  window.sessionStorage.clear();
  (useAuth as jest.Mock).mockReturnValue({ user: tutorUser, loading: false });
  (getAIConfig as jest.Mock).mockResolvedValue(null);
  (supabase.channel as jest.Mock).mockReturnValue({ on: jest.fn().mockReturnThis(), subscribe: jest.fn().mockReturnThis(), unsubscribe: jest.fn() });
  (supabase.from as jest.Mock).mockImplementation((table: string) => {
    if (table === 'ai_suggestion_feedback') return { insert: insertFeedback };
    const result = table === 'rooms' ? fixtureRoom : table === 'messages' ? [learnerMessage] : table === 'users' ? [tutorUser, learnerAUser] : [];
    const query: any = {
      select: jest.fn(() => query), eq: jest.fn(() => query), in: jest.fn(() => query), order: jest.fn(() => query),
      limit: jest.fn(() => query), abortSignal: jest.fn(() => query), gt: jest.fn(() => query),
      is: jest.fn(() => query), range: jest.fn(() => query),
      single: jest.fn(async () => ({ data: result, error: null })),
      then: (resolve: (value: unknown) => void) => Promise.resolve({ data: result, error: null }).then(resolve),
    };
    return query;
  });
  (generateTutorSuggestion as jest.Mock).mockResolvedValue(response());
  (ChecklistService.analyzeStudentMessages as jest.Mock).mockResolvedValue(undefined);
  (ChecklistService.getActiveTransferChecklistForRoom as jest.Mock).mockResolvedValue(null);
  (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue(null);
  (recordAISuggestionFeedback as jest.Mock).mockResolvedValue(undefined);
});
afterEach(() => jest.restoreAllMocks());

async function mount() {
  renderRoomProvider(<Probe />);
  await act(async () => { await room.joinRoom(cyberRoom.id); });
  await waitFor(() => expect(room.currentRoom?.id).toBe(cyberRoom.id));
}

// Real page, suggestion controls and provider: a failed write must remain retryable in either practice.
test.each(['phishing', 'cyberbullying'].flatMap(practice =>
  ['Reject', 'Dismiss', 'Generate', 'Regenerate'].map(action => [practice, action])
))('%s %s keeps the draft and shows a failure until retry succeeds', async (practice, action) => {
  fixtureRoom = { ...cyberRoom, practice_type: practice as Room['practice_type'],
    assessment_timing: 'exit', in_room_assessment_enabled: false };
  if (practice === 'phishing') {
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      ...response(), cyberbullyingDraft: undefined, generation_provenance: { model: 'fixture' },
    });
  }
  Object.defineProperty(window.HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: jest.fn() });
  jest.spyOn(window, 'alert').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  renderRoomProvider(<MemoryRouter initialEntries={[`/room/${cyberRoom.id}`]}>
    <Probe />
    <Routes><Route path="/room/:roomId" element={<RoomPagePost />} /></Routes>
  </MemoryRouter>);
  await waitFor(() => expect(room.currentRoom?.id).toBe(cyberRoom.id));
  await act(async () => { await room.generateAIResponse(); });
  if (practice === 'cyberbullying') await act(async () => { room.updateFinalCharacter('educator'); });
  const savedDraft = room.cyberbullyingDraft;
  const savedDecision = room.aiDecision;
  (recordAISuggestionFeedback as jest.Mock).mockRejectedValueOnce(new Error('write failed'));
  const control = () => action === 'Dismiss' ? screen.getByTitle('Dismiss suggestion')
    : action === 'Generate' ? screen.getByTitle(/Generate AI Response/)
    : screen.getByRole('button', { name: action });

  fireEvent.click(control());
  await waitFor(() => expect(document.querySelector('.transfer-turn-status [role="status"]')).toBeVisible());
  expect(room.aiSuggestion).toBe(draft.raw_response);
  expect(room.aiDecision).toEqual(savedDecision);
  expect(room.cyberbullyingDraft).toEqual(savedDraft);
  if (practice === 'cyberbullying') expect(room.finalCharacter).toBe('educator');
  expect(room.loadingAI).toBe(false);
  expect(generateTutorSuggestion).toHaveBeenCalledTimes(1);
  expect(recordAISuggestionFeedback).toHaveBeenCalledTimes(1);

  fireEvent.click(control());
  await waitFor(() => expect(recordAISuggestionFeedback).toHaveBeenCalledTimes(2));
  if (action === 'Reject' || action === 'Dismiss') {
    await waitFor(() => expect(room.aiSuggestion).toBeNull());
    expect(screen.queryByRole('button', { name: 'Reject' })).not.toBeInTheDocument();
  } else {
    await waitFor(() => expect(generateTutorSuggestion).toHaveBeenCalledTimes(2));
    expect(room.aiSuggestion).toBe(draft.raw_response);
  }
  expect(document.querySelector('.transfer-turn-status [role="status"]')).not.toBeInTheDocument();
});

test.each(['missing', 'another user', 'unreadable'])('generates with the active tutor identity when browser storage is %s', async (storageState) => {
  await mount();
  if (storageState === 'another user') window.localStorage.setItem('tutor_system_user', JSON.stringify(learnerAUser));
  if (storageState === 'unreadable') jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage unavailable'); });
  (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementation(realAnalyzeStudentMessages);
  (supabase.functions.invoke as jest.Mock).mockImplementation(async (_name, options) =>
    options.headers?.['x-application-user-id'] === tutorUser.id
      ? { data: { ok: true, data: { already_processed: true } }, error: null }
      : { data: { ok: false, error: { code: 'UNAUTHORIZED', message: 'UNAUTHORIZED', retryable: false } }, error: null });

  await act(async () => { await room.generateAIResponse(); });

  expect(supabase.functions.invoke).toHaveBeenCalledWith('assessment-api', expect.objectContaining({
    body: expect.objectContaining({ operation: 'analyze_message', message_id: learnerMessage.id, room_id: cyberRoom.id }),
    headers: { 'x-application-user-id': tutorUser.id },
  }));
  expect(generateTutorSuggestion).toHaveBeenCalledWith(cyberRoom.id, tutorUser.id, undefined, expect.any(Object));
  expect(room.cyberbullyingDraft).toEqual(draft);
});

test('stops generation when the server rejects the active tutor identity', async () => {
  await mount();
  (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementation(realAnalyzeStudentMessages);
  (supabase.functions.invoke as jest.Mock).mockResolvedValue({
    data: { ok: false, error: { code: 'UNAUTHORIZED', message: 'UNAUTHORIZED', retryable: false } }, error: null,
  });
  await act(async () => { await expect(room.generateAIResponse()).rejects.toMatchObject({ code: 'UNAUTHORIZED' }); });
  expect(generateTutorSuggestion).not.toHaveBeenCalled();
  expect(room.cyberbullyingDraft).toBeNull();
  expect(room.loadingAI).toBe(false);
});

test('analyzes saved evidence and publishes the edited character through shared tutor approval', async () => {
  const prepare = jest.spyOn(transferAssessmentService, 'prepareAssessment');
  await mount();
  await act(async () => { await room.generateAIResponse(); });
  expect(ChecklistService.analyzeStudentMessages).toHaveBeenCalledWith(cyberRoom.id, learnerAUser.id, learnerMessage.id);
  expect(prepare).not.toHaveBeenCalled();
  expect(room.cyberbullyingDraft).toEqual(draft);
  expect(room.messages).toHaveLength(1);
  await act(async () => { room.updateFinalCharacter('older_peer'); });
  const stored = { ...learnerMessage, id: 'reply-1', user_id: tutorUser.id, user_role: 'tutor',
    content: 'Reviewed reply', character: 'older_peer', persona_id: 'copilot:tom', persona_name: 'Tom', persona_avatar: '/images/profile_2.png', guard_mode: false };
  (sendReviewedTutorResponse as jest.Mock).mockResolvedValue({ message: stored, room: cyberRoom });
  await act(async () => { await room.sendMessage('Reviewed reply'); });
  expect(sendReviewedTutorResponse).toHaveBeenCalledWith(expect.objectContaining({
    rawCharacter: 'victim', finalCharacter: 'older_peer', tutorId: tutorUser.id, tutorAction: 'modified',
    rawDecision: expect.objectContaining({ suggested_response: draft.raw_response }),
    generationProvenance: draft.generation_provenance,
  }));
  expect(room.messages.find(message => message.id === 'reply-1')).toMatchObject({
    user_id: tutorUser.id, character: 'older_peer', display_name: 'Tom', avatar_url: '/images/profile_2.png',
  });
  expect(room.cyberbullyingDraft).toBeNull();
});

test('logs regeneration and rejection through shared feedback and lets a new draft choose its role', async () => {
  await mount();
  await act(async () => { await room.generateAIResponse(); });
  await act(async () => { room.updateFinalCharacter('educator'); });
  (generateTutorSuggestion as jest.Mock).mockResolvedValue(response({ ...draft, raw_character: 'educator' }));
  await act(async () => { await room.regenerateAIResponse({}); });
  expect(generateTutorSuggestion).toHaveBeenLastCalledWith(cyberRoom.id, tutorUser.id, undefined,
    expect.objectContaining({ parentMessageId: learnerMessage.id, character: 'educator' }));
  expect((recordAISuggestionFeedback as jest.Mock).mock.calls[0]).toEqual([
    cyberRoom.id, tutorUser.id, learnerMessage.id, draft.raw_response, 'modified', draft.raw_response,
    undefined, expect.any(Number), [learnerMessage.id], false, null, draft.reason, false,
    { rawCharacter: 'victim', finalCharacter: 'educator', generationProvenance: draft.generation_provenance },
  ]);
  await act(async () => { await room.recordAIFeedback('rejected'); room.clearAISuggestion(); });
  expect((recordAISuggestionFeedback as jest.Mock).mock.calls[1][4]).toBe('rejected');
  await act(async () => { await room.generateAIResponse(); });
  expect(generateTutorSuggestion).toHaveBeenLastCalledWith(cyberRoom.id, tutorUser.id, undefined,
    expect.objectContaining({ parentMessageId: learnerMessage.id, character: null }));
});

test('stores a learner comment before analysis and leaves it available when analysis fails', async () => {
  (useAuth as jest.Mock).mockReturnValue({ user: learnerAUser, loading: false });
  const post = jest.spyOn(transferAssessmentService, 'postMessage').mockResolvedValue({ message: { ...learnerMessage, id: 'new-comment' } });
  (ChecklistService.analyzeStudentMessages as jest.Mock).mockRejectedValue(new Error('provider unavailable'));
  await mount();
  await act(async () => {
    await room.sendMessage('A new comment');
  });
  expect(post).toHaveBeenCalledTimes(1);
  expect(room.messages.some(message => message.id === 'new-comment')).toBe(true);
  expect(ChecklistService.analyzeStudentMessages).toHaveBeenCalledWith(cyberRoom.id, learnerAUser.id, 'new-comment');
});

test('realtime/reload projection keeps stored character identity for every viewer', () => {
  const stored = { ...learnerMessage, user_id: tutorUser.id, user_role: 'tutor',
    character: 'victim', persona_id: 'copilot:dylan', persona_name: 'Dylan',
    persona_avatar: '/images/victim_profile.jpeg', guard_mode: true, response_mode: 'guard' };
  const projected = projectRoomMessage(stored);
  for (const viewer of ['student', 'observer', 'tutor']) {
    expect(resolveMessagePresentation(projected, viewer)).toMatchObject({
      displayName: 'Dylan', avatarUrl: '/images/victim_profile.jpeg', body: stored.content,
    });
  }
  expect(projected.user_id).toBe(tutorUser.id);
});

test('retains the browser draft and character when regeneration fails, following ordinary reply behavior', async () => {
  await mount();
  await act(async () => { await room.generateAIResponse(); });
  await act(async () => { room.updateFinalCharacter('educator'); });
  (generateTutorSuggestion as jest.Mock).mockResolvedValueOnce({ success: false, error: 'Provider unavailable' });
  await act(async () => {
    await expect(room.regenerateAIResponse({})).rejects.toThrow('Provider unavailable');
  });
  expect(room.cyberbullyingDraft).toEqual(draft);
  expect(room.finalCharacter).toBe('educator');
  await act(async () => { await room.regenerateAIResponse({}); });
  expect(generateTutorSuggestion).toHaveBeenLastCalledWith(cyberRoom.id, tutorUser.id, undefined,
    expect.objectContaining({ parentMessageId: learnerMessage.id, character: 'educator' }));
});

test('records replacement as ignored with original text and edited character, then discard clears the draft', async () => {
  await mount();
  await act(async () => { await room.generateAIResponse(); });
  await act(async () => { room.updateFinalResponse('Edited browser text'); room.updateFinalCharacter('educator'); });
  await act(async () => { await room.generateAIResponse(); });
  const review = (recordAISuggestionFeedback as jest.Mock).mock.calls[0];
  expect(review[3]).toBe(draft.raw_response);
  expect(review[4]).toBe('ignored');
  expect(review[5]).toBe('Edited browser text');
  expect(review[13]).toMatchObject({ rawCharacter: 'victim', finalCharacter: 'educator' });
  await act(async () => { room.clearAISuggestion(); });
  expect(room.cyberbullyingDraft).toBeNull();
  expect(room.aiSuggestion).toBeNull();
  expect(sendReviewedTutorResponse).not.toHaveBeenCalled();
});

test('Guard-only override is accepted and carries independent raw/final Guard values', async () => {
  await mount();
  await act(async () => { await room.generateAIResponse(); });
  await act(async () => { room.updateFinalGuardMode(true); });
  (sendReviewedTutorResponse as jest.Mock).mockResolvedValue({
    message: { ...learnerMessage, id: 'guard-reply', user_role: 'tutor', user_id: tutorUser.id }, room: cyberRoom,
  });
  await act(async () => { await room.sendMessage(draft.raw_response); });
  expect(sendReviewedTutorResponse).toHaveBeenCalledWith(expect.objectContaining({
    tutorAction: 'accepted', rawCharacter: 'victim', finalCharacter: 'victim',
    rawDecision: expect.objectContaining({ guard_mode: false }), finalGuardMode: true,
  }));
});

test('a character-only edit is modified even when the original text and Guard are unchanged', async () => {
  await mount();
  await act(async () => { await room.generateAIResponse(); });
  await act(async () => { room.updateFinalCharacter('older_peer'); });
  (sendReviewedTutorResponse as jest.Mock).mockResolvedValue({
    message: { ...learnerMessage, id: 'character-reply', user_role: 'tutor', user_id: tutorUser.id }, room: cyberRoom,
  });
  await act(async () => { await room.sendMessage(draft.raw_response); });
  expect(sendReviewedTutorResponse).toHaveBeenCalledWith(expect.objectContaining({
    tutorAction: 'modified', rawCharacter: 'victim', finalCharacter: 'older_peer',
    finalResponse: draft.raw_response, finalGuardMode: false,
  }));
});

test('discard invalidates a late generation result without publishing or restoring the draft', async () => {
  await mount();
  let resolve!: (value: ReturnType<typeof response>) => void;
  (generateTutorSuggestion as jest.Mock).mockReturnValue(new Promise(done => { resolve = done; }));
  let pending!: Promise<void>;
  await act(async () => { pending = room.generateAIResponse(); });
  await waitFor(() => expect(generateTutorSuggestion).toHaveBeenCalled());
  await act(async () => { room.clearAISuggestion(); });
  await act(async () => { resolve(response()); await pending; });
  expect(room.cyberbullyingDraft).toBeNull();
  expect(room.aiSuggestion).toBeNull();
  expect(sendReviewedTutorResponse).not.toHaveBeenCalled();
});

// Covers RoomContext.tsx -> guardModeService.ts / aiService.ts: real persistence adapters keep phishing provenance for every review action.
describe('phishing review provenance', () => {
  const provenance = {
    model: 'provider-model', attempts: [{ ordinal: 1,
      request: { model: 'provider-model', messages: [{ role: 'user', content: 'Check this link.' }], max_tokens: 600 },
      output: { choices: [{ message: { content: 'Raw provider response' }, finish_reason: 'stop' }] },
    }],
  };
  beforeEach(() => {
    fixtureRoom = { ...cyberRoom, practice_type: 'phishing', assessment_timing: 'exit', in_room_assessment_enabled: false };
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({
      success: true, suggestion: 'Check the sender.', contextMessages: [learnerMessage.id], generation_provenance: provenance,
      decision: { guard_mode: false, instruction: 'scaffolding', guard_reason: 'Fixture', suggested_response: 'Check the sender.' },
    });
    (sendReviewedTutorResponse as jest.Mock).mockImplementation(jest.requireActual('../../services/guardModeService').sendReviewedTutorResponse);
    (recordAISuggestionFeedback as jest.Mock).mockImplementation(jest.requireActual('../../services/aiService').recordAISuggestionFeedback);
    (supabase.rpc as jest.Mock).mockResolvedValue({ data: {
      message: { ...learnerMessage, id: 'reviewed', user_id: tutorUser.id, user_role: 'tutor' }, room: fixtureRoom,
    }, error: null });
    insertFeedback.mockResolvedValue({ error: null });
  });

  test.each(['accepted', 'modified', 'rejected', 'ignored'])('%s persists the original provenance', async action => {
    await mount();
    await act(async () => { await room.generateAIResponse(); });
    await act(async () => {
      if (action === 'accepted' || action === 'modified') await room.sendMessage(action === 'accepted' ? 'Check the sender.' : 'Edited reply.');
      else await room.recordAIFeedback(action as 'rejected' | 'ignored');
    });
    if (action === 'accepted' || action === 'modified') {
      expect(supabase.rpc).toHaveBeenCalledWith('send_reviewed_tutor_response', expect.objectContaining({
        p_tutor_action: action, p_generation_provenance: provenance, p_raw_character: null, p_final_character: null,
      }));
    } else {
      expect(insertFeedback).toHaveBeenCalledWith(expect.objectContaining({ tutor_action: action, generation_provenance: provenance }));
      expect(insertFeedback.mock.calls[0][0]).not.toHaveProperty('contract_version', 'cyberbullying_v1');
    }
  });

  test.each(['accepted', 'rejected'])('missing provenance blocks %s persistence and retains the draft', async action => {
    const result = await (generateTutorSuggestion as jest.Mock)();
    (generateTutorSuggestion as jest.Mock).mockResolvedValue({ ...result, generation_provenance: undefined });
    await mount();
    await act(async () => { await room.generateAIResponse(); });
    await act(async () => {
      await expect(action === 'accepted' ? room.sendMessage('Check the sender.') : room.recordAIFeedback('rejected'))
        .rejects.toThrow('provenance is required');
    });
    expect(supabase.rpc).not.toHaveBeenCalled();
    expect(insertFeedback).not.toHaveBeenCalled();
    expect(room.aiSuggestion).toBe('Check the sender.');
  });

  test('a failed rejection write surfaces the error and retains the suggestion', async () => {
    insertFeedback.mockResolvedValue({ error: { message: 'write failed' } });
    await mount();
    await act(async () => { await room.generateAIResponse(); });
    await act(async () => { await expect(room.recordAIFeedback('rejected')).rejects.toThrow('write failed'); });
    expect(room.aiSuggestion).toBe('Check the sender.');
  });
});
