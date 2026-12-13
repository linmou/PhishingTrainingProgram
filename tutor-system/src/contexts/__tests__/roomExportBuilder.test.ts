/**
 * Test responsible for roomExportBuilder.ts and ensures room JSON exports merge chat, feedback, and tutor-only AI interaction snapshots without overlapping message shapes.
 */

import { buildRoomExportData, buildRoomTextExport, buildTutorInteractionText } from '../roomExportBuilder';
import { AIInteraction, Message, MessageFeedbackStats, Room, UserRole } from '../../types';
import fs from 'fs';
import path from 'path';

describe('buildRoomExportData', () => {
  const room: Room = {
    id: 'room-123',
    tutor_id: 'tutor-123',
    title: 'Nintendo Switch Deal Scam',
    description: 'Test room',
    image_url: null,
    op_id: null,
    op_display_name: null,
    op_avatar_url: null,
    password: null,
    is_active: true,
    ai_assistant_enabled: true,
    assessment_timing: 'exit',
    assessment_timing_locked: false,
    in_room_assessment_enabled: false,
    ai_assistant_model: 'gpt-4o-mini',
    ai_assistant_prompt: 'Stay focused on scam detection.',
    created_at: '2026-03-28T12:00:00Z',
    updated_at: '2026-03-28T12:10:00Z',
  };

  const messages: Message[] = [
    {
      id: 'msg-1',
      room_id: 'room-123',
      user_id: 'student-1',
      content: 'Is this giveaway real?',
      user_role: 'student' as UserRole,
      ai_model_used: null,
      ai_response_time_ms: null,
      parent_message_id: null,
      created_at: '2026-03-28T12:01:00Z',
      display_name: 'Student',
      response_mode: 'tutoring',
    },
    {
      id: 'msg-2',
      room_id: 'room-123',
      user_id: 'tutor-123',
      content: 'Look at the domain and the urgency language.',
      user_role: 'tutor' as UserRole,
      ai_model_used: 'gpt-4o-mini',
      ai_response_time_ms: 2100,
      parent_message_id: 'msg-1',
      created_at: '2026-03-28T12:02:00Z',
      display_name: 'Tutor',
      response_mode: 'tutoring',
      character: 'victim', persona_name: 'Dylan',
    },
  ];

  const messageFeedbackStats: Record<string, MessageFeedbackStats> = {
    'msg-2': {
      message_id: 'msg-2',
      like_count: 2,
      dislike_count: 0,
      overall_average_rating: 4.5,
      average_like_rating: 4.5,
      average_dislike_rating: null,
      total_feedback_count: 2,
      user_feedback: null,
    },
  };

  const aiInteractions: AIInteraction[] = [
    {
      timestamp: '2026-03-28T12:01:30Z',
      parent_message_id: 'msg-1',
      parent_message_content: 'Is this giveaway real?',
      ai_suggestion: 'Check whether the sender and link match Nintendo.',
      tutor_action: 'modified',
      tutor_final_response: 'Look at the domain and the urgency language.',
      response_time_ms: 5000,
      raw_guard_mode: false,
      raw_instruction: 'correction',
      guard_reason: 'The learner trusted an unsafe signal.',
      final_guard_mode: true,
      guard_rectified: true,
      ai_config_snapshot: {
        model_name: 'gpt-4o-mini',
        system_prompt: 'Stay focused on scam detection.',
        prompt_config: {
          role: { role: 'high' },
          communication_style: { teen_slang: 'low', conversational_markers: 'low', uncertainty_expression: 'low' },
          cognitive_parameters: { concept_density: 'low', perspective_taking: 'low', personal_examples: 'low', consequence_highlighting: 'low' },
          emotional_parameters: { enthusiasm_level: 'low', validation_frequency: 'low', mistake_normalization: 'low', confidence_building: 'low' },
          detection_areas: [],
          verification_steps: [],
        },
        temperature: 0.4,
        max_tokens: 150,
        is_active: true,
      },
    },
  ];

  const feedbackSummary = {
    total_feedback: 2,
    average_rating: 4.5,
    liked_messages: 1,
    disliked_messages: 0,
  };

  it('builds a tutor JSON export that merges feedback data into chat export and includes AI interaction snapshots', () => {
    const exportData = buildRoomExportData({
      room,
      messages,
      messageFeedbackStats,
      feedbackSummary,
      aiInteractions,
      userRole: 'tutor',
      userId: 'tutor-123',
    });

    expect(exportData.feedback_summary).toEqual(feedbackSummary);
    expect(exportData.room.ai_enabled).toBe(true);
    expect(exportData.room.ai_model).toBe('gpt-4o-mini');
    expect(exportData.ai_interactions).toEqual(aiInteractions);
    expect(exportData).not.toHaveProperty('ai_config_history');
    expect(exportData.export_metadata.total_ai_interactions).toBe(1);
    expect(exportData.messages).toEqual([
      expect.objectContaining({
        id: 'msg-1',
        feedback_stats: undefined,
        ai_model_used: null,
        response_mode: 'tutoring',
      }),
      expect.objectContaining({
        id: 'msg-2',
        feedback_stats: messageFeedbackStats['msg-2'],
        ai_model_used: 'gpt-4o-mini',
        response_mode: 'tutoring',
      character: 'victim', persona_name: 'Dylan',
      }),
    ]);
    expect(exportData.ai_interactions?.[0]).toEqual(
      expect.objectContaining({
        raw_guard_mode: false,
        raw_instruction: 'correction',
        guard_reason: 'The learner trusted an unsafe signal.',
        final_guard_mode: true,
        guard_rectified: true,
        ai_config_snapshot: {
          model_name: 'gpt-4o-mini',
          system_prompt: 'Stay focused on scam detection.',
          prompt_config: expect.objectContaining({
            role: { role: 'high' },
          }),
          temperature: 0.4,
          max_tokens: 150,
          is_active: true,
        },
      })
    );
  });

  it('omits tutor-only AI export data for non-tutor exports while keeping feedback summary merged', () => {
    const exportData = buildRoomExportData({
      room,
      messages,
      messageFeedbackStats,
      feedbackSummary,
      aiInteractions,
      userRole: 'student',
      userId: 'student-1',
    });

    expect(exportData.feedback_summary).toEqual(feedbackSummary);
    expect(exportData.room.ai_enabled).toBeUndefined();
    expect(exportData.room.ai_model).toBeUndefined();
    expect(exportData.ai_interactions).toBeUndefined();
    expect(exportData).not.toHaveProperty('ai_config_history');
    expect(exportData.export_metadata.total_ai_interactions).toBeUndefined();
    expect(exportData.messages[1]).toEqual(
      expect.objectContaining({
        id: 'msg-2',
        feedback_stats: messageFeedbackStats['msg-2'],
      })
    );
  });

  it('formats the complete raw and reviewed decision trail for tutor TXT exports', () => {
    const text = buildTutorInteractionText(aiInteractions[0], 0);

    expect(text).toContain('Raw Guard: false');
    expect(text).toContain('Raw Instruction: correction');
    expect(text).toContain('Guard Reason: The learner trusted an unsafe signal.');
    expect(text).toContain('Final Guard: true');
    expect(text).toContain('Guard Changed: yes');
  });

  it('formats a contract-valid Guard decision without inventing an instruction', () => {
    const text = buildTutorInteractionText(
      {
        ...aiInteractions[0],
        raw_guard_mode: true,
        raw_instruction: null,
        final_guard_mode: true,
        guard_rectified: false,
      },
      0
    );

    expect(text).toContain('Raw Instruction: none');
    expect(text).toContain('Guard Changed: no');
    expect(text).not.toContain('undefined');
  });

  it('does not print placeholder garbage for historical interactions with missing decision metadata', () => {
    const text = buildTutorInteractionText(
      {
        ...aiInteractions[0],
        raw_guard_mode: false,
        raw_instruction: null,
        guard_reason: undefined,
        final_guard_mode: undefined,
        guard_rectified: undefined,
      },
      0
    );

    expect(text).not.toMatch(/undefined|Raw Instruction: null/);
    expect(text).toContain('Raw Instruction: not recorded');
  });

  it('reports mode changes from the raw and final modes rather than a contradictory flag', () => {
    const text = buildTutorInteractionText(
      {
        ...aiInteractions[0],
        raw_guard_mode: true,
        final_guard_mode: true,
        guard_rectified: true,
      },
      0
    );

    expect(text).toContain('Guard Changed: no');

    const changedText = buildTutorInteractionText(
      {
        ...aiInteractions[0],
        raw_guard_mode: true,
        final_guard_mode: false,
        guard_rectified: false,
      },
      0
    );
    expect(changedText).toContain('Guard Changed: yes');
  });

  it('keeps the decision trail in the tutor TXT export and out of the student TXT export', () => {
    const args = { room, messages, messageFeedbackStats, aiInteractions, userId: 'tutor-123' };

    const tutorText = buildRoomTextExport({ ...args, userRole: 'tutor' });
    const studentText = buildRoomTextExport({ ...args, userRole: 'student', userId: 'student-1' });

    expect(tutorText).toContain('Raw Guard: false');
    expect(tutorText).toContain('Raw Instruction: correction');
    expect(tutorText).toContain('Guard Reason: The learner trusted an unsafe signal.');
    expect(tutorText).toContain('Final Guard: true');
    expect(tutorText).toContain('Guard Changed: yes');
    expect(studentText).not.toMatch(/Raw Guard:|Raw Instruction:|Guard Reason:|Final Guard:|Guard Changed:/);
  });

  it('wires the tested TXT export builder into the room download path', () => {
    const roomContext = fs.readFileSync(path.resolve(process.cwd(), 'src/contexts/RoomContext.tsx'), 'utf8');

    expect(roomContext).toMatch(
      /const downloadChatHistory[\s\S]*?if \(format === 'json' \|\| format === 'html'\)[\s\S]*?\} else \{[\s\S]*?const content = buildRoomTextExport\s*\(\s*\{[\s\S]*?userRole[\s\S]*?userId[\s\S]*?\}\s*\);[\s\S]*?new Blob\s*\(\s*\[content\]/
    );
  });
});
