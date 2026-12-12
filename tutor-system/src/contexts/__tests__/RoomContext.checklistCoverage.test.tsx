import { renderRoomProvider } from '../../test-support/renderRoomProvider';
/** Test responsible for RoomContext.tsx analyzing persisted ordinary learner messages. */
import React from 'react';
import { act, waitFor } from '@testing-library/react';
import { useRoom } from '../RoomContext';
import { useAuth } from '../AuthContext';
import { supabase } from '../../services/supabase';
import { transferAssessmentService } from '../../services/transferAssessmentService';
import { ChecklistService } from '../../services/checklistService';

jest.mock('../AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('../../services/supabase', () => ({
  supabase: { channel: jest.fn(), from: jest.fn() },
  validateRoomPassword: jest.fn(), submitMessageFeedback: jest.fn(),
  getMessageFeedbackStats: jest.fn(), getUserMessageFeedback: jest.fn(),
  getRoomFeedbackSummary: jest.fn(), clearChatHistory: jest.fn(),
}));
jest.mock('../../services/aiService', () => ({
  getAIConfig: jest.fn().mockResolvedValue(null), OAI_MODEL: 'qwen3.5-flash',
}));
jest.mock('../../services/checklistService', () => ({ ChecklistService: {
  getChecklistForStudent: jest.fn().mockResolvedValue(null),
  analyzeStudentMessages: jest.fn(),
} }));

jest.mock('../../services/transferAssessmentService', () => ({ ...jest.requireActual('../../services/transferAssessmentService'), transferAssessmentService: { postMessage: jest.fn() } }));

const Probe = ({ onChange }: { onChange: (value: ReturnType<typeof useRoom>) => void }) => {
  const value = useRoom();
  React.useEffect(() => onChange(value), [value, onChange]);
  return null;
};

describe('ordinary learner checklist coverage', () => {
  let api: ReturnType<typeof useRoom>;
  let insertResult: { data: any; error: any };
  let roomRecord: any;
  const room = { assessment_timing: 'exit', assessment_timing_locked: false, id: 'room-1', tutor_id: 'tutor-1', is_active: true, ai_assistant_enabled: false,
    transfer_learning_enabled: false, created_at: '2026-01-01', updated_at: '2026-01-01' };

  beforeEach(() => {
    jest.clearAllMocks();
    (ChecklistService.getChecklistForStudent as jest.Mock).mockResolvedValue(null);
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockResolvedValue(undefined);
    (transferAssessmentService.postMessage as jest.Mock).mockImplementation(async () => {
      if (insertResult.error) throw insertResult.error;
      return { message: insertResult.data };
    });
    roomRecord = room;
    (useAuth as jest.Mock).mockReturnValue({ user: { id: 'student-1', current_role: 'student', display_name: 'Learner' } });
    insertResult = { data: { id: 'stored-1', room_id: room.id, user_id: 'student-1',
      user_role: 'student', content: 'I would open the official app.', created_at: '2026-01-01' }, error: null };
    (supabase.channel as jest.Mock).mockReturnValue({ on: jest.fn().mockReturnThis(),
      subscribe: jest.fn().mockReturnThis(), unsubscribe: jest.fn() });
    (supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'rooms') return { select: () => ({ eq: () => ({ eq: () => ({
        single: async () => ({ data: roomRecord, error: null }) }) }) }) };
      if (table === 'messages') return {
        select: () => ({ eq: () => ({ limit() { return this; }, abortSignal() { return this; }, order: async () => ({ data: [], error: null }) }) }),
        insert: () => ({ select: () => ({ single: async () => insertResult }) }),
      };
      if (table === 'users') return { select: () => ({ in: async () => ({ data: [], error: null }) }) };
      throw new Error(`Unexpected table: ${table}`);
    });
  });

  async function mount() {
    const view = renderRoomProvider(<Probe onChange={value => { api = value; }} />);
    await waitFor(() => expect(api).toBeDefined());
    await act(async () => { await api.joinRoom(room.id); });
    return view;
  }

  it.each([false, true])('uses trusted storage and judging with assessments enabled=%s', async enabled => {
    roomRecord = { ...room, transfer_learning_enabled: enabled, in_room_assessment_enabled: enabled };
    await mount();
    await act(async () => { await api.sendMessage('I would open the official app.'); });
    expect(transferAssessmentService.postMessage).toHaveBeenCalledWith(expect.objectContaining({ roomId: room.id }));
    expect(ChecklistService.analyzeStudentMessages).toHaveBeenCalledWith(room.id, 'student-1', 'stored-1');
    expect(api.messages.some(message => message.id === 'stored-1')).toBe(true);
  });

  it('does not judge a message that was not stored', async () => {
    await mount();
    insertResult = { data: null, error: new Error('insert failed') };
    await expect(act(async () => { await api.sendMessage('Hello'); })).rejects.toThrow('insert failed');
    expect(ChecklistService.analyzeStudentMessages).not.toHaveBeenCalled();
  });

  it('reports a separate tracking warning while completing the successful send', async () => {
    await mount();
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockRejectedValueOnce(new Error('provider failed'));
    await act(async () => {
      await api.sendMessage('Hello');
    });
    expect(api.messages.some(message => message.id === 'stored-1')).toBe(true);
    expect(transferAssessmentService.postMessage).toHaveBeenCalledTimes(1);
    expect(api.learningProgressError).toMatch(/message was saved.*progress could not be updated/i);
  });
  it('ignores an old-room analysis failure after navigation', async () => {
    let rejectAnalysis!: (error: Error) => void;
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectAnalysis = reject; }));
    await mount();
    let pending!: Promise<void>;
    await act(async () => { pending = api.sendMessage('Hello'); });
    await waitFor(() => expect(rejectAnalysis).toBeDefined());
    roomRecord = { ...room, id: 'room-2' };
    await act(async () => { await api.joinRoom('room-2'); });
    await act(async () => { rejectAnalysis(new Error('late failure')); await pending; });
    expect(api.currentRoom?.id).toBe('room-2');
    expect(api.learningProgressError).toBeNull();
  });

  it('does not replace a newer successful send status with an older analysis failure', async () => {
    let rejectAnalysis!: (error: Error) => void;
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectAnalysis = reject; }));
    await mount();
    let pending!: Promise<void>;
    await act(async () => { pending = api.sendMessage('First'); });
    await waitFor(() => expect(rejectAnalysis).toBeDefined());
    await act(async () => { await api.sendMessage('Second'); });
    await act(async () => { rejectAnalysis(new Error('old failure')); await pending; });
    expect(api.learningProgressError).toBeNull();
  });

  it('ignores an old learner analysis failure after the viewer identity changes', async () => {
    let rejectAnalysis!: (error: Error) => void;
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectAnalysis = reject; }));
    const view = await mount();
    let pending!: Promise<void>;
    await act(async () => { pending = api.sendMessage('Hello'); });
    await waitFor(() => expect(rejectAnalysis).toBeDefined());
    (useAuth as jest.Mock).mockReturnValue({ user: { id: 'other-student', current_role: 'student' } });
    view.rerenderRoomProvider(<Probe onChange={value => { api = value; }} />);
    await act(async () => { rejectAnalysis(new Error('old viewer failure')); await pending; });
    expect(api.learningProgressError).toBeNull();
  });

  it('ignores a learner analysis failure after the same user changes role', async () => {
    let rejectAnalysis!: (error: Error) => void;
    (ChecklistService.analyzeStudentMessages as jest.Mock).mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectAnalysis = reject; }));
    const view = await mount();
    let pending!: Promise<void>;
    await act(async () => { pending = api.sendMessage('Hello'); });
    await waitFor(() => expect(rejectAnalysis).toBeDefined());
    (useAuth as jest.Mock).mockReturnValue({ user: { id: 'student-1', current_role: 'tutor' } });
    view.rerenderRoomProvider(<Probe onChange={value => { api = value; }} />);
    await act(async () => { rejectAnalysis(new Error('old role failure')); await pending; });
    expect(api.learningProgressError).toBeNull();
  });

});
