/** Test responsible for RoomContext/useRoomMembership/roomExportBuilder export role filtering and private provenance load status through public provider actions. */

import React, { act } from 'react';
import { renderHook } from '@testing-library/react';
import { RoomProvider, useRoom } from '../RoomContext';
import { User, UserRole } from '../../types';
import { ChecklistService } from '../../services/checklistService';
import { resetApplicationIdentityForTests, setApplicationUserId } from '../../services/applicationIdentity';
import { generateTutorSuggestion, recordAISuggestionFeedback } from '../../services/aiService';
import {
    getMessagesFeedbackStats,
    getMessageFeedbackStats,
    getRoomFeedbackSummary,
    getUserMessageFeedback,
    supabase,
} from '../../services/supabase';

let mockAuthUser: User | null = null;
let mockRoomResponse: any;
let mockMessagesResponse: any[] = [];
let mockParticipantsResponse: User[] = [];
let mockFeedbackResponse: any[] = [];

jest.mock('../AuthContext', () => ({
    useAuth: () => ({ user: mockAuthUser, loading: false }),
}));

// Mock supabase
jest.mock('../../services/supabase', () => ({
    supabase: {
        from: jest.fn(),
        channel: jest.fn(),
        rpc: jest.fn(),
        functions: { invoke: jest.fn() },
    },
    validateRoomPassword: jest.fn(),
    submitMessageFeedback: jest.fn(),
    getMessagesFeedbackStats: jest.fn(),
    getMessageFeedbackStats: jest.fn().mockResolvedValue({
        like_count: 0,
        dislike_count: 0,
        overall_average_rating: 0,
        total_feedback_count: 0,
    }),
    getUserMessageFeedback: jest.fn().mockResolvedValue(null),
    getRoomFeedbackSummary: jest.fn().mockResolvedValue(null),
    clearChatHistory: jest.fn(),
}));

// Mock AI service
jest.mock('../../services/aiService', () => ({
    initializeAIAssistant: jest.fn(),
    getAIConfig: jest.fn(),
    updateAIConfig: jest.fn(),
    generateTutorSuggestion: jest.fn(),
    recordAISuggestionFeedback: jest.fn(),
}));

// Mock URL.createObjectURL and revokeObjectURL
global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock document methods
const mockClick = jest.fn();
const createElement = document.createElement.bind(document);
const mockDownloadDom = () => {
    jest.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
        const element = createElement(tagName);
        if (tagName.toLowerCase() === 'a') {
            element.click = mockClick;
        }
        return element;
    });
    jest.spyOn(document.body, 'appendChild').mockImplementation((element: Node) => element);
    jest.spyOn(document.body, 'removeChild').mockImplementation((element: Node) => element);
};

describe('RoomContext - Role-based Export Filtering', () => {
    const mockRoom = {
        id: 'room-123',
        tutor_id: 'tutor-123',
        title: 'Test Room',
        description: 'Test Description',
        image_url: null,
        is_active: true,
        in_room_assessment_enabled: false,
        assessment_timing: 'exit',
        assessment_timing_locked: false,
        ai_assistant_enabled: true,
        ai_assistant_model: 'GPT-3.5 Turbo',
        ai_assistant_prompt: null,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
    };

    const mockMessages = [
        {
            id: 'msg-1',
            room_id: 'room-123',
            user_id: 'student-123',
            content: 'What is phishing?',
            user_role: 'student' as UserRole,
            ai_model_used: null,
            ai_response_time_ms: null,
            parent_message_id: null,
            created_at: '2024-01-01T00:01:00Z',
            display_name: 'Student',
        },
        {
            id: 'msg-2',
            room_id: 'room-123',
            user_id: 'tutor-123',
            content: 'Phishing is a cybercrime...',
            user_role: 'tutor' as UserRole,
            ai_model_used: null,
            ai_response_time_ms: null,
            parent_message_id: null,
            created_at: '2024-01-01T00:02:00Z',
            display_name: 'Tutor',
        },
    ];

    const createWrapper = (user: User | null) => {
        mockAuthUser = user;
        return ({ children }: { children: React.ReactNode }) => (
            <RoomProvider>{children}</RoomProvider>
        );
    };

    const renderJoinedRoom = async (user: User, createAIInteraction = false, roomMessages = mockMessages, practiceType?: 'phishing' | 'cyberbullying') => {
        mockRoomResponse = { ...mockRoom, ...(practiceType ? { practice_type: practiceType } : {}) };
        mockMessagesResponse = roomMessages;
        const student: User = {
            id: 'student-123',
            display_name: 'Student',
            current_role: 'student',
            status: 'active',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
        };
        mockParticipantsResponse = user.id === student.id ? [user] : [user, student];

        const hook = renderHook(() => useRoom(), { wrapper: createWrapper(user) });
        await act(async () => {
            await hook.result.current.joinRoom(mockRoom.id);
        });

        if (createAIInteraction) {
            await act(async () => {
                await hook.result.current.generateAIResponse();
            });
            await act(async () => {
                await hook.result.current.recordAIFeedback('modified', 'Phishing is a cybercrime...');
            });
        }

        return hook;
    };

    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(ChecklistService, 'getLearningProgressHistory').mockResolvedValue({ checklists: [], coverage_evidence: [] });
        mockAuthUser = null;
        mockRoomResponse = null;
        mockMessagesResponse = [];
        mockParticipantsResponse = [];
        mockFeedbackResponse = [];
        (supabase.rpc as jest.Mock).mockReset().mockResolvedValue({ data: [], error: null });
        (supabase.from as jest.Mock).mockImplementation((table: string) => {
            const query: any = {};
            query.select = jest.fn().mockReturnValue(query);
            query.eq = jest.fn().mockReturnValue(query);
            query.single = jest.fn().mockResolvedValue({ data: mockRoomResponse, error: null });
            query.order = jest.fn().mockResolvedValue({
                data: table === 'messages' ? mockMessagesResponse : table === 'ai_suggestion_feedback' ? mockFeedbackResponse : [],
                error: null,
            });
            query.in = jest.fn().mockResolvedValue({ data: mockParticipantsResponse, error: null });
            query.limit = jest.fn().mockImplementation(() => table === 'messages' ? query : Promise.resolve({ data: [], error: null }));
            query.abortSignal = jest.fn().mockReturnValue(query);
            query.gt = jest.fn().mockReturnValue(query);
            query.insert = jest.fn().mockReturnValue(query);
            query.update = jest.fn().mockReturnValue(query);
            return query;
        });
        (supabase.channel as jest.Mock).mockImplementation(() => ({
            on: jest.fn().mockReturnThis(),
            subscribe: jest.fn(),
            unsubscribe: jest.fn(),
        }));
        (generateTutorSuggestion as jest.Mock).mockResolvedValue({
            success: true,
            suggestion: 'Phishing is a type of cyber attack where...',
            decision: {
                guard_mode: false,
                instruction: 'explanation',
                guard_reason: 'A direct explanation is appropriate.',
                suggested_response: 'Phishing is a type of cyber attack where...',
            },
            contextMessages: ['What is phishing?'],
        });
        (recordAISuggestionFeedback as jest.Mock).mockResolvedValue(undefined);
        (getMessageFeedbackStats as jest.Mock).mockResolvedValue({
            like_count: 0,
            dislike_count: 0,
            overall_average_rating: 0,
            total_feedback_count: 0,
        });
        (getUserMessageFeedback as jest.Mock).mockResolvedValue(null);
        (getMessagesFeedbackStats as jest.Mock).mockImplementation(async (_roomId, userId, ids: string[]) =>
            Object.fromEntries(await Promise.all(ids.map(async id => [id, {
                ...await getMessageFeedbackStats(id),
                message_id: id,
                user_feedback: await getUserMessageFeedback(id, userId)
            }]))));
        (getRoomFeedbackSummary as jest.Mock).mockResolvedValue(null);
        // Reset Blob mock to capture content
        global.Blob = jest.fn((content, options) => ({
            content: content[0],
            type: options?.type,
        })) as any;
    });

    afterEach(() => {
        jest.restoreAllMocks();
        resetApplicationIdentityForTests();
    });

    describe('JSON Export', () => {
        // RoomContext.tsx / export builders: all downloads expose the same evidence completeness status.
        it.each(['complete', 'incomplete', 'unavailable'])('downloads owner JSON, HTML and TXT with %s progress history', async status => {
            const tutor: User = {
                id: 'tutor-123', display_name: 'Tutor', current_role: 'tutor', status: 'active',
                created_at: mockRoom.created_at, updated_at: mockRoom.updated_at,
            };
            // Exercise the real checklist service and gateway through the download action.
            (ChecklistService.getLearningProgressHistory as jest.Mock).mockRestore();
            jest.spyOn(ChecklistService, 'getLearningProgressHistory');
            setApplicationUserId(tutor.id);
            const checklists = [
                { id: 'transfer', student_id: 'student-123', progress_policy_version: 'transfer_v1' },
                ...(status !== 'complete' ? [
                    { id: 'legacy-b', student_id: null, progress_policy_version: 'legacy_v1' },
                    { id: 'legacy-a', student_id: null, progress_policy_version: 'legacy_v1' },
                ] : []),
            ];
            const evidence = [{ id: 'evidence', item_id: 'item', evidence_text: 'Learner evidence', analysis: 'Classifier analysis',
                confidence_score: 90, detection_method: 'ai_analysis', message_id: 'msg-1', timestamp: mockMessages[0].created_at }];
            const from = (supabase.from as jest.Mock).getMockImplementation()!;
            (supabase.from as jest.Mock).mockImplementation((table: string) => {
                if (table !== 'session_checklists' && table !== 'checklist_items') return from(table);
                const query: any = { select: jest.fn(() => query), eq: jest.fn(() => query), order: jest.fn(() => query),
                    range: jest.fn(async (start: number) => ({ error: null, data: start ? [] : table === 'session_checklists' ? checklists : [] })) };
                return query;
            });
            (supabase.functions.invoke as jest.Mock).mockResolvedValue(status === 'unavailable'
                ? { data: { ok: false, error: { code: 'FORBIDDEN', message: 'Denied', retryable: false } }, error: null }
                : { data: { ok: true, data: evidence }, error: null });
            if (status === 'unavailable') jest.spyOn(console, 'warn').mockImplementation(() => {});
            const { result } = await renderJoinedRoom(tutor);
            mockDownloadDom();
            await act(async () => { await result.current.downloadChatHistory('json'); });
            const jsonCall = (global.Blob as unknown as jest.Mock).mock.calls.slice(-1)[0];
            const exported = JSON.parse(jsonCall[0][0]);
            expect(jsonCall[1].type).toBe('application/json');
            await act(async () => { await result.current.downloadChatHistory('html'); });
            const htmlCall = (global.Blob as unknown as jest.Mock).mock.calls.slice(-1)[0];
            expect(htmlCall[1].type).toBe('text/html');
            const html = new DOMParser().parseFromString(htmlCall[0][0], 'text/html');
            const htmlData = JSON.parse(html.getElementById('report-data')!.textContent!);
            expect(htmlData.messages).toEqual(exported.messages);
            expect(htmlData.learning_progress_history_status).toBe(status);
            expect(exported.learning_progress_history_status).toBe(status);
            expect(Array.from(html.querySelectorAll('main > p')).some(node => node.textContent?.includes(`Learning progress history: ${status}`))).toBe(true);
            if (status === 'complete') expect(htmlData.learning_progress_history).toEqual({ checklists: checklists.map(row => ({ ...row, items: [] })), coverage_evidence: evidence });
            else if (status === 'incomplete') {
                expect(htmlData.unread_checklist_ids).toEqual(['legacy-a', 'legacy-b']);
                expect(exported.unread_checklist_ids).toEqual(htmlData.unread_checklist_ids);
                expect(html.querySelector('main')!.textContent).toContain('Unread checklist IDs: legacy-a, legacy-b');
                expect(htmlData.learning_progress_history).toEqual(exported.learning_progress_history);
            } else {
                expect(htmlData.learning_progress_history_error_code).toBe('FORBIDDEN');
                expect(exported.learning_progress_history_error_code).toBe('FORBIDDEN');
                expect(html.querySelector('main')!.textContent).toContain('unavailable (FORBIDDEN)');
                expect(htmlData).not.toHaveProperty('learning_progress_history');
            }
            if (status !== 'incomplete') expect(htmlData).not.toHaveProperty('unread_checklist_ids');
            if (status !== 'unavailable') expect(htmlData).not.toHaveProperty('learning_progress_history_error_code');
            const anchor = (document.body.appendChild as jest.Mock).mock.calls.slice(-1)[0][0];
            expect(anchor.download).toMatch(/^Test_Room_visual_report_\d{4}-\d{2}-\d{2}\.html$/);
            await act(async () => { await result.current.downloadChatHistory('txt'); });
            const txtCall = (global.Blob as unknown as jest.Mock).mock.calls.slice(-1)[0];
            expect(txtCall[1].type).toBe('text/plain');
            expect(txtCall[0][0]).toContain(`Learning progress history: ${status}`);
            if (status === 'incomplete') expect(txtCall[0][0]).toContain('Unread checklist IDs: legacy-a, legacy-b');
            if (status === 'unavailable') expect(txtCall[0][0]).toContain('History error code: FORBIDDEN');
            expect(ChecklistService.getLearningProgressHistory).toHaveBeenCalledTimes(3);
            expect(supabase.functions.invoke).toHaveBeenCalledTimes(3);
            expect(supabase.functions.invoke).toHaveBeenCalledWith('assessment-api', {
                body: { operation: 'read_learning_evidence', request_id: expect.any(String), room_id: mockRoom.id, checklist_id: 'transfer' },
                headers: { 'x-application-user-id': tutor.id },
            });
            expect(mockClick).toHaveBeenCalledTimes(3);
            expect(URL.revokeObjectURL).toHaveBeenCalledTimes(3);
        });

        it.each(['student', 'observer', 'tutor'] as UserRole[])('does not fetch phishing history for a non-owner %s', async role => {
            const viewer: User = {
                id: 'other-viewer', display_name: 'Viewer', current_role: role, status: 'active',
                created_at: mockRoom.created_at, updated_at: mockRoom.updated_at,
            };
            const { result } = await renderJoinedRoom(viewer);
            mockDownloadDom();
            await act(async () => { await result.current.downloadChatHistory('html'); });
            expect(ChecklistService.getLearningProgressHistory).not.toHaveBeenCalled();
            const content = (global.Blob as unknown as jest.Mock).mock.calls.slice(-1)[0][0][0];
            const html = new DOMParser().parseFromString(content, 'text/html');
            const data = JSON.parse(html.getElementById('report-data')!.textContent!);
            expect(data).not.toHaveProperty('learning_progress_history');
            expect(data).not.toHaveProperty('learning_progress_history_status');
            await act(async () => { await result.current.downloadChatHistory('txt'); });
            expect(ChecklistService.getLearningProgressHistory).not.toHaveBeenCalled();
            const text = (global.Blob as unknown as jest.Mock).mock.calls.slice(-1)[0][0][0];
            expect(text).not.toContain('Learning progress history:');
            expect(supabase.functions.invoke).not.toHaveBeenCalled();
        });

        // RoomContext.tsx: cyberbullying keeps its existing progress projection for every participant.
        it.each(['student', 'observer', 'tutor'] as UserRole[])('preserves cyberbullying progress downloads for %s', async role => {
            const viewer: User = { id: role === 'tutor' ? mockRoom.tutor_id : 'viewer', display_name: 'Viewer',
                current_role: role, status: 'active', created_at: mockRoom.created_at, updated_at: mockRoom.updated_at };
            const progress = { id: 'cyber-checklist', room_id: mockRoom.id, student_id: 'viewer', template_name: 'Cyberbullying',
                session_start: new Date(mockRoom.created_at), detection_areas: [], verification_steps: [],
                total_items: 0, completed_items: 0, completion_percentage: 0, is_active: true,
                created_at: new Date(mockRoom.created_at), updated_at: new Date(mockRoom.updated_at) };
            jest.spyOn(ChecklistService, 'getChecklistForStudent').mockResolvedValue(progress);
            jest.spyOn(ChecklistService, 'getActiveTransferChecklistForRoom').mockResolvedValue(progress);
            const { result } = await renderJoinedRoom(viewer, false, mockMessages, 'cyberbullying');
            mockDownloadDom();
            for (const format of ['json', 'html', 'txt'] as const) {
                await act(async () => { await result.current.downloadChatHistory(format); });
                const content = (global.Blob as unknown as jest.Mock).mock.calls.slice(-1)[0][0][0];
                if (format === 'txt') {
                    // Empty checklist snapshots retain the existing transcript-only TXT output.
                    expect(content).toContain('Messages:');
                    expect(content).not.toContain('Learning progress history:');
                }
                else {
                    const data = JSON.parse(format === 'json' ? content : new DOMParser().parseFromString(content, 'text/html').getElementById('report-data')!.textContent!);
                    expect(data.learning_progress).toEqual(JSON.parse(JSON.stringify(progress)));
                    expect(data).not.toHaveProperty('learning_progress_history');
                    expect(data).not.toHaveProperty('learning_progress_history_status');
                }
            }
            expect(ChecklistService.getLearningProgressHistory).not.toHaveBeenCalled();
            expect(supabase.functions.invoke).not.toHaveBeenCalled();
            if (role === 'student') expect(ChecklistService.getChecklistForStudent).toHaveBeenCalledWith(mockRoom.id, viewer.id);
            else expect(ChecklistService.getActiveTransferChecklistForRoom).toHaveBeenCalledWith(mockRoom.id);
        });

        // useRoomMembership.ts / roomExportBuilder.ts: feedback failures must reach both export formats; empty successful reads remain complete.
        it.each([
            ['returned error', { code: '42501', message: 'permission denied' }, false, '42501'],
            ['returned error without code', { message: 'read failed' }, false, 'FEEDBACK_READ_FAILED'],
            ['thrown error', new Error('offline'), true, 'FEEDBACK_READ_FAILED'],
            ['thrown error with code', { code: 'FETCH_FAILED' }, true, 'FETCH_FAILED'],
            ['returned SDK network error with empty code', { code: '', message: 'TypeError: Failed to fetch' }, false, 'FEEDBACK_READ_FAILED'],
            ['empty successful read', null, false, null],
        ])('reports feedback %s in owner JSON and TXT downloads', async (_scenario, error, throws, code) => {
            const tutor: User = {
                id: 'tutor-123', display_name: 'Tutor', current_role: 'tutor', status: 'active',
                created_at: mockRoom.created_at, updated_at: mockRoom.updated_at,
            };
            const from = (supabase.from as jest.Mock).getMockImplementation()!;
            (supabase.from as jest.Mock).mockImplementation((table: string) => {
                const query = from(table);
                if (table === 'ai_suggestion_feedback') {
                    query.order = throws
                        ? jest.fn().mockRejectedValue(error)
                        : jest.fn().mockResolvedValue({ data: error ? null : [], error });
                }
                return query;
            });
            jest.spyOn(console, 'warn').mockImplementation(() => {});
            const { result } = await renderJoinedRoom(tutor);
            mockDownloadDom();
            const download = async (format: 'json' | 'txt') => {
                await act(async () => { await result.current.downloadChatHistory(format); });
                return (global.Blob as unknown as jest.Mock).mock.calls.slice(-1)[0][0][0];
            };
            const exported = JSON.parse(await download('json'));
            const text = await download('txt');
            expect(exported.messages).toHaveLength(2);
            expect(exported.ai_interactions).toEqual([]);
            expect(text).toContain(mockMessages[0].content);
            if (code) {
                expect(supabase.rpc).not.toHaveBeenCalled();
                expect(exported.generation_provenance_status).toBe('unavailable');
                expect(exported.generation_provenance_error_code).toBe(code);
                expect(text).toContain(`Generation provenance: unavailable (could not be loaded; error code: ${code}).`);
            } else {
                expect(supabase.rpc).toHaveBeenCalledWith('get_room_generation_provenance_v1', {
                    p_room_id: mockRoom.id, p_actor_id: tutor.id,
                });
                expect(exported.generation_provenance_status).toBe('complete');
                expect(exported).not.toHaveProperty('generation_provenance_error_code');
                expect(text).toContain('Generation provenance: complete.');
            }
        });

        it.each(['success', 'RPC error', 'RPC rejection', 'RPC network error'])('reports provenance %s in owner JSON and TXT downloads and retains history', async scenario => {
            const tutor: User = {
                id: 'tutor-123', display_name: 'Tutor', current_role: 'tutor', status: 'active',
                created_at: mockRoom.created_at, updated_at: mockRoom.updated_at,
            };
            const provenance = { model: 'fixture', attempts: [{ ordinal: 1, request: {}, output: {} }] };
            mockFeedbackResponse = [{ id: 'feedback-1', parent_message_id: 'msg-1', ai_suggestion: 'Saved draft',
                tutor_action: 'rejected', created_at: mockRoom.created_at, tutor_id: tutor.id }];
            const error = { code: '42501', message: 'permission denied' };
            const networkError = { code: '', message: 'TypeError: Failed to fetch' };
            if (scenario === 'RPC error') (supabase.rpc as jest.Mock).mockResolvedValue({ data: null, error });
            else if (scenario === 'RPC rejection') (supabase.rpc as jest.Mock).mockRejectedValue(new Error('offline'));
            else if (scenario === 'RPC network error') (supabase.rpc as jest.Mock).mockResolvedValue({ data: null, error: networkError });
            else (supabase.rpc as jest.Mock).mockResolvedValue({ data: [{ suggestion_feedback_id: 'feedback-1', provenance }], error: null });
            const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
            const { result } = await renderJoinedRoom(tutor);
            mockDownloadDom();
            const download = async (format: 'json' | 'txt') => {
                await act(async () => { await result.current.downloadChatHistory(format); });
                return (global.Blob as unknown as jest.Mock).mock.calls.slice(-1)[0][0][0];
            };
            const exported = JSON.parse(await download('json'));
            const text = await download('txt');
            expect(exported.messages).toHaveLength(2);
            expect(exported.ai_interactions).toHaveLength(1);
            expect(exported.ai_interactions[0].ai_suggestion).toBe('Saved draft');
            expect(text).toContain('Saved draft');
            expect(text).toContain(mockMessages[0].content);
            if (scenario === 'success') {
                expect(exported.generation_provenance_status).toBe('complete');
                expect(exported).not.toHaveProperty('generation_provenance_error_code');
                expect(exported.ai_interactions[0].generation_provenance).toEqual(provenance);
                expect(text).toContain('Generation provenance: complete.');
            } else {
                const code = scenario === 'RPC error' ? error.code : 'UNKNOWN_ERROR';
                expect(warning).toHaveBeenCalledWith('Could not restore private AI generation provenance:',
                    scenario === 'RPC error' ? error : scenario === 'RPC network error' ? networkError : expect.any(Error));
                expect(exported.generation_provenance_status).toBe('unavailable');
                expect(exported.generation_provenance_error_code).toBe(code);
                expect(exported.ai_interactions[0]).not.toHaveProperty('generation_provenance');
                expect(text).toContain(`Generation provenance: unavailable (could not be loaded; error code: ${code}).`);

                // A successful reload replaces the failed read's status along with its history.
                (supabase.rpc as jest.Mock).mockResolvedValue({ data: [{ suggestion_feedback_id: 'feedback-1', provenance }], error: null });
                await act(async () => { await result.current.joinRoom(mockRoom.id); });
                const reloaded = JSON.parse(await download('json'));
                expect(reloaded.generation_provenance_status).toBe('complete');
                expect(reloaded).not.toHaveProperty('generation_provenance_error_code');
                expect(reloaded.ai_interactions[0].generation_provenance).toEqual(provenance);
                expect(await download('txt')).toContain('Generation provenance: complete.');
            }
        });

        it('should include AI data for tutors', async () => {
            const tutorUser: User = {
                id: 'tutor-123',
                display_name: 'Test Tutor',
                current_role: 'tutor',
                status: 'active',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
            };

            const { result } = await renderJoinedRoom(tutorUser, true);

            mockDownloadDom();

            // Call downloadChatHistory
            await act(async () => {
                await result.current.downloadChatHistory('json');
            });

            // Get the blob content
            const blobCall = (global.Blob as jest.Mock).mock.calls[0];
            const exportedData = JSON.parse(blobCall[0]);

            // Verify AI data is included
            expect(exportedData.room.ai_enabled).toBe(true);
            expect(exportedData.room.ai_model).toBe('GPT-3.5 Turbo');
            expect(exportedData.ai_interactions).toHaveLength(1);
            expect(exportedData.ai_interactions[0]).toMatchObject({
                ai_suggestion: 'Phishing is a type of cyber attack where...',
                tutor_action: 'modified',
                tutor_final_response: 'Phishing is a cybercrime...',
            });
            expect(exportedData.export_metadata.total_ai_interactions).toBe(1);
            expect(exportedData.export_metadata.interaction_summary).toBeUndefined();
        });

        it('should exclude AI data for students', async () => {
            const studentUser: User = {
                id: 'student-123',
                display_name: 'Test Student',
                current_role: 'student',
                status: 'active',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
            };

            const { result } = await renderJoinedRoom(studentUser);

            mockDownloadDom();

            // Call downloadChatHistory
            await act(async () => {
                await result.current.downloadChatHistory('json');
            });

            // Get the blob content
            const blobCall = (global.Blob as jest.Mock).mock.calls[0];
            const exportedData = JSON.parse(blobCall[0]);

            // Verify AI data is excluded
            expect(exportedData.room.ai_enabled).toBeUndefined();
            expect(exportedData.room.ai_model).toBeUndefined();
            expect(exportedData.ai_interactions).toBeUndefined();
            expect(exportedData.export_metadata.total_ai_interactions).toBeUndefined();
            expect(exportedData.export_metadata.interaction_summary).toBeUndefined();
            
            // Verify basic data is still included
            expect(exportedData.room.title).toBe('Test Room');
            expect(exportedData.messages).toHaveLength(2);
        });

        it('should exclude AI data for observers', async () => {
            const observerUser: User = {
                id: 'observer-123',
                display_name: 'Test Observer',
                current_role: 'observer',
                status: 'active',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
            };

            const { result } = await renderJoinedRoom(observerUser);

            mockDownloadDom();

            // Call downloadChatHistory
            await act(async () => {
                await result.current.downloadChatHistory('json');
            });

            // Get the blob content
            const blobCall = (global.Blob as jest.Mock).mock.calls[0];
            const exportedData = JSON.parse(blobCall[0]);

            // Verify AI data is excluded
            expect(exportedData.room.ai_enabled).toBeUndefined();
            expect(exportedData.room.ai_model).toBeUndefined();
            expect(exportedData.ai_interactions).toBeUndefined();
        });
    });

    describe('TXT Export', () => {
        // RoomContext.tsx / roomExportBuilder.ts: exported feedback totals count rated messages, including zero/all-rated boundaries.
        it.each([0, 2, 6])('counts only %i rated messages in a six-message download', async (ratedCount) => {
            const tutorUser: User = {
                id: 'tutor-123',
                display_name: 'Test Tutor',
                current_role: 'tutor',
                status: 'active',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
            };
            const sixMessages = Array.from({ length: 6 }, (_, index) => ({
                ...mockMessages[index % 2],
                id: `msg-${index + 1}`,
            }));
            const feedbackEntryCount = ratedCount > 1 ? ratedCount + 1 : ratedCount;
            (getMessageFeedbackStats as jest.Mock).mockImplementation(async (messageId: string) => {
                const isRated = Number(messageId.replace('msg-', '')) <= ratedCount;
                const entryCount = isRated ? messageId === 'msg-2' ? 2 : 1 : 0;
                return {
                    message_id: messageId,
                    total_feedback_count: entryCount,
                    like_count: entryCount,
                    dislike_count: 0,
                    overall_average_rating: isRated ? 4 : null,
                };
            });
            (getRoomFeedbackSummary as jest.Mock).mockResolvedValue({
                total_messages_with_feedback: ratedCount,
                total_feedback_count: feedbackEntryCount,
            });

            const { result } = await renderJoinedRoom(tutorUser, false, sixMessages);
            expect(Object.keys(result.current.messageFeedbackStats)).toHaveLength(6);
            mockDownloadDom();
            await act(async () => {
                await result.current.downloadChatHistory('txt');
                await result.current.downloadChatHistory('json');
            });

            const blobCalls = (global.Blob as jest.Mock).mock.calls;
            const exportedText = blobCalls[0][0][0];
            const exportedJson = JSON.parse(blobCalls[1][0][0]);
            expect(exportedJson.messages).toHaveLength(6);
            expect(exportedJson.feedback_summary.total_messages_with_feedback).toBe(ratedCount);
            if (ratedCount > 0) {
                expect(exportedText).toContain(`Messages with feedback: ${ratedCount}`);
                expect(exportedText).toContain(`Total feedback entries: ${feedbackEntryCount}`);
            } else {
                expect(exportedText).not.toContain('Feedback Summary:');
                expect(exportedText).not.toContain('Messages with feedback:');
            }
        });

        it('should include AI summary for tutors', async () => {
            const tutorUser: User = {
                id: 'tutor-123',
                display_name: 'Test Tutor',
                current_role: 'tutor',
                status: 'active',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
            };

            const { result } = await renderJoinedRoom(tutorUser, true);

            mockDownloadDom();

            // Call downloadChatHistory
            await act(async () => {
                await result.current.downloadChatHistory('txt');
            });

            // Get the blob content
            const blobCall = (global.Blob as jest.Mock).mock.calls[0];
            const exportedContent = blobCall[0][0];

            // Verify AI data is included
            expect(exportedContent).toContain('AI Assistant: Enabled');
            expect(exportedContent).toContain('AI Model: GPT-3.5 Turbo');
            expect(exportedContent).toContain('AI Assistant Summary:');
            expect(exportedContent).toContain('Total AI suggestions: 1');
            expect(exportedContent).toContain('Modified: 1 (100.00%)');
            expect(exportedContent).toContain('AI Suggestion: "Phishing is a type of cyber attack where..."');
        });

        it('should exclude AI summary for students', async () => {
            const studentUser: User = {
                id: 'student-123',
                display_name: 'Test Student',
                current_role: 'student',
                status: 'active',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
            };

            const { result } = await renderJoinedRoom(studentUser);

            mockDownloadDom();

            // Call downloadChatHistory
            await act(async () => {
                await result.current.downloadChatHistory('txt');
            });

            // Get the blob content
            const blobCall = (global.Blob as jest.Mock).mock.calls[0];
            const exportedContent = blobCall[0][0];

            // Verify AI data is excluded
            expect(exportedContent).not.toContain('AI Assistant:');
            expect(exportedContent).not.toContain('AI Model:');
            expect(exportedContent).not.toContain('AI Assistant Summary:');
            expect(exportedContent).not.toContain('AI Suggestion:');
            
            // Verify basic data is still included
            expect(exportedContent).toContain('Room: Test Room');
            expect(exportedContent).toContain('What is phishing?');
            expect(exportedContent).toContain('Phishing is a cybercrime...');
        });
    });
});
