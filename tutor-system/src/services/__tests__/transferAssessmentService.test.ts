// Test responsibility: verify exact facade projections for delivery and persisted two-attempt outcomes.

import { TransferAssessmentService, type TransferAssessmentApi } from '../transferAssessmentService';
import { assessmentResultMessage, transferRoom } from '../../test-support/transferRoomFixtures';

function serviceWith(data: unknown): TransferAssessmentService {
  const source = data as Record<string,any>;
  if (source.answer_outcome) {
    const message = assessmentResultMessage(source.answer_outcome,source.attempt_number,source.message_id);
    source.result_message={...message,assessment_event:{...message.assessment_event,assessment_id:source.assessment_id}};
  }
  const api: TransferAssessmentApi = { invoke: async () => ({ data: { ok: true, data }, error: null }) };
  return new TransferAssessmentService({ getApplicationUserId: () => 'teacher-1', api, requestId: () => 'request-1' });
}

const assessment = {
  id: 'assessment-1', student_id: 'learner-1', selection_type: 'single', stem: 'Safest action?',
  options: [{ id: 'A', text: 'Click' }, { id: 'B', text: 'Verify' }, { id: 'C', text: 'Reply' }, { id: 'D', text: 'Forward' }],
};

describe('transfer assessment DTO projections', () => {
  it.each(['off', 'in_dialogue', 'exit'] as const)('configures the %s condition through the trusted API', async condition => {
    const room = { ...transferRoom, in_room_assessment_enabled: condition !== 'off',
      assessment_timing: condition === 'off' ? 'exit' : condition };
    const invoke = jest.fn().mockResolvedValue({ data: { ok: true, data: { room } }, error: null });
    const service = new TransferAssessmentService({ getApplicationUserId: () => 'teacher-1', api: { invoke }, requestId: () => 'request-1' });
    await expect(service.configureAssessment(room.id, { condition })).resolves.toEqual(room);
    expect(invoke).toHaveBeenCalledWith({ operation: 'configure_assessment', request_id: 'request-1',
      room_id: room.id, condition }, 'teacher-1');
  });

  it.each([undefined, null, 'off', 'invalid'])('rejects a returned invalid timing %s', async timing => {
    await expect(serviceWith({ room: { ...transferRoom, assessment_timing: timing } })
      .configureAssessment(transferRoom.id, { condition: 'exit' }))
      .rejects.toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
  });

  it('rejects a missing durable lock in the returned room', async () => {
    await expect(serviceWith({ room: { ...transferRoom, assessment_timing_locked: undefined } })
      .configureAssessment(transferRoom.id, { condition: 'exit' }))
      .rejects.toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
  });
  it('rejects malformed evidence envelopes instead of treating them as empty evidence', async () => {
    await expect(serviceWith({ evidence: [] }).readLearningEvidence('room-1', 'checklist-1'))
      .rejects.toThrow('Invalid learning evidence response');
  });

  it('surfaces evidence transport failures', async () => {
    const service = new TransferAssessmentService({ getApplicationUserId: () => 'teacher-1', api: { invoke: async () => ({ data: null, error: { message: 'network unavailable' } }) } });
    await expect(service.readLearningEvidence('room-1', 'checklist-1')).rejects.toThrow('network unavailable');
  });

  it('uses keyless history readiness for ordinary tutoring context', async () => {
    const history_readiness = { ready: true, result_message_ids: ['result-1'] };
    const invoke = jest.fn().mockResolvedValue({ data: { ok: true, data: { history_readiness } }, error: null });
    const service = new TransferAssessmentService({ getApplicationUserId: () => 'teacher-1', api: { invoke }, requestId: () => 'request-1' });
    await expect(service.readAssessmentHistory('room-1', 'assessment-1')).resolves.toEqual({ history_readiness });
    expect(invoke).toHaveBeenCalledWith({ operation: 'read_history_readiness', request_id: 'request-1', room_id: 'room-1', assessment_id: 'assessment-1' }, 'teacher-1');
  });

  it('sends the caller-owned request id for a post, and mints one otherwise and for every delivery', async () => {
    const invoke = jest.fn().mockResolvedValue({ data: { ok: true, data: { message: {} } }, error: null });
    let minted = 0;
    const service = new TransferAssessmentService({ getApplicationUserId: () => 'teacher-1', api: { invoke }, requestId: () => `minted-${++minted}` });
    const post = { roomId: 'room-1', content: 'A', replyToMessageId: 'q-1', assessmentId: 'a-1', selectedOptionIds: ['A'] as const };

    await service.postMessage({ ...post, requestId: 'action-1' });
    await service.postMessage({ ...post, requestId: 'action-1' });
    await service.postMessage(post);
    const delivery = { reviewedPayload: {} as never, roomId: 'room-1', studentId: 's-1',
      checklistId: 'c-1', itemId: 'i-1', focusStudentMessageId: 'm-1' };
    await service.sendReviewed(delivery).catch(() => undefined);
    await service.sendReviewed(delivery).catch(() => undefined);

    expect(invoke.mock.calls.map(([body]) => [body.operation, body.request_id])).toEqual([
      ['post_message', 'action-1'],
      ['post_message', 'action-1'],
      ['post_message', 'minted-1'],
      ['send_reviewed', 'minted-2'],
      ['send_reviewed', 'minted-3'],
    ]);
  });

  it('records page visits with the same supplied key and leaves pre-navigation joins unkeyed', async () => {
    const invoke = jest.fn().mockResolvedValue({ data: { ok: true, data: { room_role: 'student' } }, error: null });
    const service = new TransferAssessmentService({ getApplicationUserId: () => 'teacher-1', api: { invoke }, requestId: () => 'request-1' });
    await service.joinRoom('room-1');
    await service.joinRoom('room-1', 'visit-1');
    await service.joinRoom('room-1', 'visit-1');
    expect(invoke.mock.calls.map(call => call[0])).toEqual([
      { operation: 'join_room', request_id: 'request-1', room_id: 'room-1' },
      { operation: 'join_room', request_id: 'request-1', room_id: 'room-1', visit_key: 'visit-1' },
      { operation: 'join_room', request_id: 'request-1', room_id: 'room-1', visit_key: 'visit-1' },
    ]);
  });
  it('preserves retryability from a non-2xx error envelope', async () => {
    const service = new TransferAssessmentService({ getApplicationUserId: () => 'teacher-1', api: { invoke: async () => ({ data: null, error: {
      message: 'Edge Function returned a non-2xx status code',
      context: { json: async () => ({ ok: false, error: { code: 'PERSISTENCE_FAILED', message: 'Persistence failed', retryable: true } }) },
    } }) } });
    await expect(service.readReview('room', 'assessment')).rejects.toMatchObject({ code: 'PERSISTENCE_FAILED', retryable: true });
  });

  it('retains transport failures when the HTTP body is not JSON', async () => {
    const service = new TransferAssessmentService({ getApplicationUserId: () => 'teacher-1', api: { invoke: async () => ({ data: null, error: {
      message: 'Bad gateway', context: { json: async () => { throw new Error('Unexpected token'); } },
    } }) } });
    await expect(service.readReview('room', 'assessment')).rejects.toThrow('Assessment API request failed: Bad gateway');
  });
  it('returns a stem-only public delivery with exact target metadata', async () => {
    const result = await serviceWith({
      message: {
        id: 'question-1', room_id: 'room-1', user_id: 'teacher-1', content: assessment.stem,
        user_role: 'tutor', parent_message_id: 'focus-1', response_mode: 'assessment',
        assessment, created_at: '2026-09-22T00:00:00Z', assessment_key: ['B'],
      },
      room: { id: 'room-1' },
    }).sendReviewed({
      reviewedPayload: {} as never, roomId: 'room-1', studentId: 'learner-1', checklistId: 'checklist-1',
      itemId: 'item-1', focusStudentMessageId: 'focus-1',
    });
    expect(result.message.content).toBe(assessment.stem);
    expect(result.message.assessment).toEqual(assessment);
    expect(Object.keys(result.message.assessment || {})).toEqual(['id', 'student_id', 'selection_type', 'stem', 'options']);
    expect(JSON.stringify(result)).not.toContain('assessment_key');
  });

  it.each([
    ['first wrong', 'retry', 1, 1, false],
    ['first pass', 'passed', 1, 0, true],
    ['second pass', 'passed', 2, 0, true],
  ])('keeps private feedback absent for %s', async (_name, outcome, used, remaining, terminal) => {
    const result = await serviceWith({
      message_id: 'answer-1', assessment_id: 'assessment-1', processing_state: 'applied',
      answer_outcome: outcome, attempt_number: used, attempts_used: used, attempts_remaining: remaining,
      selected_option_ids: ['A'], terminal, transition: terminal ? { disposition: 'applied' } : null,
      feedback_required: terminal, code: null, already_processed: false, terminal_failure_feedback: null,
      correct_option_ids: ['B'], learner_safe_explanation: 'must not leak',
    }).processMessage('answer-1', 'assessment-1');
    expect(result.terminal_failure_feedback).toBeNull();
    expect(JSON.stringify(result)).not.toContain('must not leak');
  });

  it('returns role-safe key and explanation only for committed terminal failure', async () => {
    const result = await serviceWith({
      message_id: 'answer-2', assessment_id: 'assessment-1', processing_state: 'applied',
      answer_outcome: 'failed', attempt_number: 2, attempts_used: 2, attempts_remaining: 0,
      selected_option_ids: ['A'], terminal: true, transition: { disposition: 'applied' },
      feedback_required: true, code: null, already_processed: false,
      terminal_failure_feedback: { correct_option_ids: ['B'], learner_safe_explanation: 'Verify independently.' },
    }).processMessage('answer-2', 'assessment-1');
    expect(result.terminal_failure_feedback).toEqual({
      correct_option_ids: ['B'], learner_safe_explanation: 'Verify independently.',
    });
  });

  it('preserves authoritative duplicate and terminal counts', async () => {
    const result = await serviceWith({
      message_id: 'answer-2', assessment_id: 'assessment-1', processing_state: 'duplicate',
      answer_outcome: 'failed', attempt_number: 2, attempts_used: 2, attempts_remaining: 0,
      selected_option_ids: ['A'], terminal: true, transition: { disposition: 'applied' },
      feedback_required: true, code: null, already_processed: true,
      terminal_failure_feedback: { correct_option_ids: ['B'], learner_safe_explanation: 'Verify independently.' },
    }).processMessage('answer-2', 'assessment-1');
    expect(result).toMatchObject({ processing_state: 'duplicate', attempts_used: 2, attempts_remaining: 0, already_processed: true });
  });
});
