#!/usr/bin/env node
/**
 * Test responsible for atomic reviewed-send parameters, returned state adoption, and manual room-mode changes.
 */

jest.mock('../supabase', () => ({
    supabase: {
        rpc: jest.fn(),
        from: jest.fn()
    }
}));

import { sendReviewedTutorResponse, setRoomGuardMode } from '../guardModeService';
import { supabase } from '../supabase';

describe('guardModeService', () => {
    beforeEach(() => jest.clearAllMocks());

    it('submits browser-reported original and final character metadata with no proposal identifier', async () => {
        (supabase.rpc as jest.Mock).mockResolvedValue({ data: { message: { id: 'reply' }, room: { id: 'room' } }, error: null });
        await sendReviewedTutorResponse({
            roomId: 'room', tutorId: 'tutor', parentMessageId: 'learner-message',
            rawDecision: { guard_mode: false, instruction: null, guard_reason: 'Support', suggested_response: 'Original' },
            finalGuardMode: true, finalResponse: 'Edited', tutorAction: 'modified', responseTimeMs: 10,
            contextMessages: ['saved context'], rawCharacter: 'victim', finalCharacter: 'educator', generationProvenance: { model: 'fixture' },
        });
        const args = (supabase.rpc as jest.Mock).mock.calls[0][1];
        expect(args).toMatchObject({ p_raw_character: 'victim', p_final_character: 'educator',
            p_ai_suggestion: 'Original', p_content: 'Edited', p_generation_provenance: { model: 'fixture' } });
        expect(args).not.toHaveProperty('p_suggestion_id');
    });

    it('uses one RPC for the message, feedback, and room-mode transaction', async () => {
        const response = {
            message: { id: 'message-1', response_mode: 'guard' },
            room: { id: 'room-1', guard_mode: true }
        };
        (supabase.rpc as jest.Mock).mockResolvedValue({ data: response, error: null });

        await expect(sendReviewedTutorResponse({
            roomId: 'room-1',
            tutorId: 'tutor-1',
            parentMessageId: 'student-message-1',
            rawDecision: {
                guard_mode: true,
                instruction: null,
                guard_reason: 'Deliberate unsafe repetition after correction.',
                suggested_response: 'Stop and verify the destination.'
            },
            finalGuardMode: true,
            finalResponse: 'Stop and verify the destination.',
            tutorAction: 'accepted',
            responseTimeMs: 321,
            contextMessages: ['student-message-1'], generationProvenance: { model: 'fixture', attempts: [] }
        })).resolves.toEqual(response);

        expect(supabase.rpc).toHaveBeenCalledWith('send_reviewed_tutor_response', expect.objectContaining({
            p_room_id: 'room-1',
            p_tutor_id: 'tutor-1',
            p_raw_guard_mode: true,
            p_raw_instruction: null,
            p_final_guard_mode: true,
            p_tutor_action: 'accepted'
        }));
    });

    it('keeps the draft failure visible when the atomic send fails', async () => {
        (supabase.rpc as jest.Mock).mockResolvedValue({
            data: null,
            error: { message: 'transaction failed' }
        });

        await expect(sendReviewedTutorResponse({
            roomId: 'room-1',
            tutorId: 'tutor-1',
            parentMessageId: null,
            rawDecision: {
                guard_mode: false,
                instruction: 'correction',
                guard_reason: 'The learner is asking for clarification.',
                suggested_response: 'Which part feels unclear?'
            },
            finalGuardMode: true,
            finalResponse: 'Please stop and verify first.',
            tutorAction: 'modified',
            responseTimeMs: 100,
            contextMessages: [], generationProvenance: { model: 'fixture', attempts: [] }
        })).rejects.toThrow('transaction failed');

        expect(supabase.rpc).toHaveBeenCalledWith('send_reviewed_tutor_response',
            expect.objectContaining({ p_raw_instruction: 'correction' })
        );
    });

    it('updates only the current room mode for a manual override', async () => {
        const chain: any = {
            eq: jest.fn(() => chain),
            select: jest.fn(() => chain),
            single: jest.fn().mockResolvedValue({
                data: { id: 'room-1', guard_mode: false, guard_mode_change_source: 'manual_override' },
                error: null
            })
        };
        (supabase.from as jest.Mock).mockReturnValue({ update: jest.fn(() => chain) });

        await expect(setRoomGuardMode('room-1', 'tutor-1', false)).resolves.toMatchObject({
            guard_mode: false,
            guard_mode_change_source: 'manual_override'
        });
        expect(supabase.from).toHaveBeenCalledWith('rooms');
    });
});
