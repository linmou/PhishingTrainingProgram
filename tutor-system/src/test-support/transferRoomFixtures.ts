#!/usr/bin/env node
/**
 * Fixtures for the transfer-assessment room UI tests: one room with two learners, persisted
 * public message rows, a deliberately contaminated response row, a prepared
 * review candidate, and the delivered/processed results component 102 returns.
 *
 * Responsibility: give every 103 test the same stable IDs and the same private material that
 * must never reach learner-facing state.
 */

import type { Message, Room, User } from '../types';
import type { AssessmentOptionId, TransferAssessmentDraft } from '../types/assessment';
import type {
  ProcessedMessageDTO,
  PublicAssessmentDTO,
  PublicMessageDTO,
  ReviewedDeliveryDTO,
} from '../services/transferAssessmentService';

export const TRANSFER_ROOM_ID = '11111111-1111-4111-8111-111111111111';
export const TUTOR_ID = '22222222-2222-4222-8222-222222222222';
export const LEARNER_A_ID = '33333333-3333-4333-8333-333333333333';
export const LEARNER_B_ID = '44444444-4444-4444-8444-444444444444';
export const OBSERVER_ID = '55555555-5555-4555-8555-555555555555';
export const LEARNER_A_MESSAGE_ID = '66666666-6666-4666-8666-666666666666';
export const LEARNER_B_MESSAGE_ID = '77777777-7777-4777-8777-777777777777';
export const DELIVERED_QUESTION_ID = '88888888-8888-4888-8888-888888888888';
export const DELIVERED_ANSWER_ID = '99999999-9999-4999-8999-999999999999';
export const SECOND_DELIVERED_ANSWER_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
export const CHECKLIST_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
export const CHECKLIST_ITEM_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

/** Private answer key used in drafts and simulated malformed browser responses. */
export const PRIVATE_ASSESSMENT_KEY = ['B'];

export const tutorUser: User = {
  id: TUTOR_ID,
  email: 'tutor@example.com',
  display_name: 'Tutor',
  current_role: 'tutor',
  status: 'active',
  created_at: '2026-09-12T08:00:00Z',
  updated_at: '2026-09-12T08:00:00Z',
};

export const learnerAUser: User = {
  id: LEARNER_A_ID,
  email: 'learner-a@example.com',
  display_name: 'Learner A',
  current_role: 'student',
  status: 'active',
  created_at: '2026-09-12T08:00:00Z',
  updated_at: '2026-09-12T08:00:00Z',
};

export const learnerBUser: User = {
  ...learnerAUser,
  id: LEARNER_B_ID,
  email: 'learner-b@example.com',
  display_name: 'Learner B',
};

export const observerUser: User = {
  ...learnerAUser,
  id: OBSERVER_ID,
  email: 'observer@example.com',
  display_name: 'Observer',
  current_role: 'observer',
};

export const transferRoom: Room = {
  id: TRANSFER_ROOM_ID,
  tutor_id: TUTOR_ID,
  title: 'Transfer room',
  description: 'Room with a transfer-policy checklist',
  image_url: null,
  is_active: true,
  ai_assistant_enabled: true,
  ai_assistant_model: 'qwen3.5-flash',
  ai_assistant_prompt: 'Scenario prompt',
  op_id: null,
  op_display_name: null,
  op_avatar_url: null,
  password: null,
  pre_populated_dialogue: null,
  guard_mode: false,
  transfer_learning_enabled: true,
  in_room_assessment_enabled: true,
  assessment_timing: 'exit',
  assessment_timing_locked: false,
  guard_mode_changed_at: '2026-09-12T08:00:00Z',
  guard_mode_change_source: 'reviewed_response',
  created_at: '2026-09-12T08:00:00Z',
  updated_at: '2026-09-12T08:00:00Z',
} as Room;

/** A learner message the teacher can focus on. */
export const learnerAMessageRow = {
  id: LEARNER_A_MESSAGE_ID,
  room_id: TRANSFER_ROOM_ID,
  user_id: LEARNER_A_ID,
  content: 'Someone asked me to pay with a gift card.',
  user_role: 'student',
  is_ai_generated: false,
  ai_model_used: null,
  ai_response_time_ms: null,
  parent_message_id: null,
  response_mode: null,
  // Later than learner B's message: the room's latest student message is learner A's.
  created_at: '2026-09-12T09:06:00Z',
};

export const learnerBMessageRow = {
  ...learnerAMessageRow,
  id: LEARNER_B_MESSAGE_ID,
  user_id: LEARNER_B_ID,
  content: 'My cousin sent me a link.',
  created_at: '2026-09-12T09:05:00Z',
};

/** Delivered question with public message fields and a public assessment projection. */
export const deliveredQuestionRow = {
  assessment_student_id:LEARNER_A_ID,
  assessment_id:DELIVERED_QUESTION_ID,
  id: DELIVERED_QUESTION_ID,
  room_id: TRANSFER_ROOM_ID,
  user_id: TUTOR_ID,
  content: 'A stranger asks you to pay a fee to release a prize. What is the safest first step?',
  user_role: 'tutor',
  is_ai_generated: true,
  ai_model_used: 'qwen3.5-flash',
  ai_response_time_ms: 1200,
  parent_message_id: LEARNER_A_MESSAGE_ID,
  response_mode: 'assessment',
  created_at: '2026-09-12T09:10:00Z',
  assessment_options: [
    { id: 'A', text: 'Pay the fee quickly.' },
    { id: 'B', text: 'Stop and verify the offer through an official channel.' },
    { id: 'C', text: 'Forward the offer to a friend.' },
    { id: 'D', text: 'Reply with your bank details.' },
  ],
  assessment_lifecycle: 'delivered',
  assessment_checklist_id: CHECKLIST_ID,
  assessment_item_id: CHECKLIST_ITEM_ID,
  // Persisted by migration 045. Null on rows delivered before it ran.
  assessment_selection_type: 'single',
  assessment: {
    id: DELIVERED_QUESTION_ID,
    student_id: LEARNER_A_ID,
    selection_type: 'single',
    stem: 'A stranger asks you to pay a fee to release a prize. What is the safest first step?',
    options: [
      { id: 'A', text: 'Pay the fee quickly.' },
      { id: 'B', text: 'Stop and verify the offer through an official channel.' },
      { id: 'C', text: 'Forward the offer to a friend.' },
      { id: 'D', text: 'Reply with your bank details.' },
    ],
  } satisfies PublicAssessmentDTO,
};

/** The same delivered row as a pre-045 assessment: the selection type column is null. */
export const deliveredQuestionRowWithoutSelectionType = {
  ...deliveredQuestionRow,
  assessment_selection_type: null,
};

export const deliveredPublicAssessment: PublicAssessmentDTO = {
  id: DELIVERED_QUESTION_ID,
  student_id: LEARNER_A_ID,
  selection_type: 'single',
  stem: deliveredQuestionRow.content,
  options: deliveredQuestionRow.assessment_options as PublicAssessmentDTO['options'],
};

export const deliveredMultiplePublicAssessment: PublicAssessmentDTO = {
  ...deliveredPublicAssessment,
  selection_type: 'multiple',
};

export const deliveredMultipleQuestionRow = {
  ...deliveredQuestionRow,
  assessment_selection_type: 'multiple',
  assessment: deliveredMultiplePublicAssessment,
};

export const deliveredPublicMessage: PublicMessageDTO = {
  id: DELIVERED_QUESTION_ID,
  room_id: TRANSFER_ROOM_ID,
  user_id: TUTOR_ID,
  content: deliveredQuestionRow.content,
  user_role: 'tutor',
  parent_message_id: LEARNER_A_MESSAGE_ID,
  response_mode: 'assessment',
  assessment: deliveredPublicAssessment,
  created_at: deliveredQuestionRow.created_at,
};

export const reviewedDelivery: ReviewedDeliveryDTO = {
  message: deliveredPublicMessage,
  room: { ...transferRoom, guard_mode: false },
};

/** Assessment draft returned for learner A, including the private key. */
export const preparedCandidate: TransferAssessmentDraft = {
  reason: 'The learner reports a payment request under pressure.',
  target_item_id: CHECKLIST_ITEM_ID,
  assessment: {
    stem: deliveredQuestionRow.content,
    rendered_text: [
      deliveredQuestionRow.content,
      'Choose one.',
      'A. Pay the fee quickly.',
      'B. Stop and verify the offer through an official channel.',
      'C. Forward the offer to a friend.',
      'D. Reply with your bank details.',
    ].join('\n'),
    selection_type: 'single',
    options: deliveredQuestionRow.assessment_options as TransferAssessmentDraft['assessment']['options'],
    correct_option_ids: ['B'],
    learner_safe_explanation: 'Pause and verify the request through an official channel before paying or sharing information.',
    transfer_basis: {
      concept_rule: 'Verify unexpected payment requests through an official channel.',
      source_context: 'Gift-card payment request',
      changed_context: 'Prize release fee',
      source_evidence_message_ids: [LEARNER_A_MESSAGE_ID],
    },
  },
};

/** The prepare_turn result record component 102 returns. */
export const preparedTurnResult = {
  assessment_draft: preparedCandidate,
  progress_snapshot_hash: 'snapshot-hash-abc',
  room_id: TRANSFER_ROOM_ID,
  student_id: LEARNER_A_ID,
  checklist_id: CHECKLIST_ID,
  item_id: CHECKLIST_ITEM_ID,
  focus_student_message_id: LEARNER_A_MESSAGE_ID,
};

/** An explicit no-assessment result routes to the shared tutor. */
export const preparedTutoringTurnResult = null;

export const transferChecklist = {
  id: CHECKLIST_ID,
  room_id: TRANSFER_ROOM_ID,
  student_id: LEARNER_A_ID,
  template_name: 'transfer',
  progress_policy_version: 'transfer_v1',
  is_active: true,
  created_at: '2026-09-12T08:30:00Z',
  updated_at: '2026-09-12T08:30:00Z',
  items: [
    {
      id: CHECKLIST_ITEM_ID,
      checklist_id: CHECKLIST_ID,
      area_text: 'Verify payment requests',
      priority: 'critical',
      status: 'partially_covered',
      understanding_level: 'basic',
      created_at: '2026-09-12T08:30:00Z',
      updated_at: '2026-09-12T08:30:00Z',
    },
  ],
  detection_areas: [{
    id: CHECKLIST_ITEM_ID,
    checklist_id: CHECKLIST_ID,
    area_text: 'Verify payment requests',
    item_type: 'detection_area',
    priority: 'critical',
    status: 'partially_covered',
    understanding_level: 'basic',
  }],
  verification_steps: [],
};

/** A stored learner answer row, as the server-authoritative processing path produced it. */
export const deliveredAnswerRow: Message & { assessment_id: string } = {
  id: DELIVERED_ANSWER_ID,
  room_id: TRANSFER_ROOM_ID,
  user_id: LEARNER_A_ID,
  content: 'B',
  user_role: 'student',
  is_ai_generated: false,
  ai_model_used: null,
  ai_response_time_ms: null,
  parent_message_id: DELIVERED_QUESTION_ID,
  assessment_id: DELIVERED_QUESTION_ID,
  created_at: '2026-09-12T09:15:00Z',
  response_mode: null,
};

export const deliveredSecondAnswerRow: Message = {
  ...deliveredAnswerRow,
  id: SECOND_DELIVERED_ANSWER_ID,
  content: 'A',
};

export const singleSelectionOptionIds: AssessmentOptionId[] = ['B'];
export const multipleSelectionOptionIds: AssessmentOptionId[] = ['B', 'D'];

/** A deterministic persisted result fixture, with the same public provenance as the SQL writer. */
export function assessmentResultMessage(outcome:'retry'|'passed'|'failed',attempt:1|2,answerId:string): PublicMessageDTO {
  return {
    id:`result-${answerId}`,room_id:TRANSFER_ROOM_ID,user_id:TUTOR_ID,user_role:'tutor',
    content:outcome==='passed' ? 'Correct.' : outcome==='retry' ? 'Incorrect. One attempt remaining.' : 'Incorrect. No attempts remaining. Correct option(s): B.\nVerify the request through an official channel.',
    parent_message_id:answerId,response_mode:null,assessment:null,created_at:deliveredAnswerRow.created_at,
    ai_model_used:null,ai_response_time_ms:null,assessment_id:null,assessment_lifecycle:null,assessment_selected_option_ids:null,
    assessment_event:{event_key:`assessment-result:${answerId}`,kind:'result',assessment_id:DELIVERED_QUESTION_ID,
      question_message_id:DELIVERED_QUESTION_ID,student_id:LEARNER_A_ID,answer_message_id:answerId,
      attempt_number:attempt,outcome,attempts_used:attempt,attempts_remaining:outcome==='retry' ? 1 : 0,
      terminal:outcome!=='retry',lifecycle:outcome==='retry' ? 'open' : outcome,progress_deferred:false,closure_reason:null},
  };
}

/** First incorrect answer: the server leaves one retry and discloses no answer material. */
export const processedFirstIncorrectRetry: ProcessedMessageDTO = {
  result_message:assessmentResultMessage('retry',1,DELIVERED_ANSWER_ID),
  message_id: DELIVERED_ANSWER_ID,
  assessment_id: DELIVERED_QUESTION_ID,
  processing_state: 'applied',
  answer_outcome: 'retry',
  attempt_number: 1,
  attempts_used: 1,
  attempts_remaining: 1,
  selected_option_ids: ['A'],
  terminal: false,
  transition: null,
  feedback_required: false,
  code: null,
  already_processed: false,
  terminal_failure_feedback: null,
};

/** Correct first answer: terminal success comes from the server before both attempts are used. */
export const processedCorrectTerminal: ProcessedMessageDTO = {
  ...processedFirstIncorrectRetry,
  result_message:assessmentResultMessage('passed',1,DELIVERED_ANSWER_ID),
  answer_outcome: 'passed',
  selected_option_ids: singleSelectionOptionIds,
  attempts_remaining: 0,
  terminal: true,
  transition: { status: 'covered' },
};

/** Second incorrect answer: terminal failure includes the server-authorized learner disclosure. */
export const processedSecondIncorrectTerminal: ProcessedMessageDTO = {
  ...processedFirstIncorrectRetry,
  result_message:assessmentResultMessage('failed',2,SECOND_DELIVERED_ANSWER_ID),
  message_id: SECOND_DELIVERED_ANSWER_ID,
  answer_outcome: 'failed',
  attempt_number: 2,
  attempts_used: 2,
  attempts_remaining: 0,
  terminal: true,
  transition: { status: 'needs_review' },
  feedback_required: true,
  terminal_failure_feedback: {
    correct_option_ids: ['B'],
    learner_safe_explanation: 'Verify the request through an official channel.',
  },
};

/** A committed terminal failure whose progress transition was deferred upstream. */
export const processedDeferredTerminalFailure: ProcessedMessageDTO = {
  ...processedSecondIncorrectTerminal,
  processing_state: 'deferred',
  transition: null,
};

/** Duplicate-tab replay returns the same terminal lifecycle without another attempt. */
export const processedAlreadyTerminalReplay: ProcessedMessageDTO = {
  ...processedSecondIncorrectTerminal,
  processing_state: 'duplicate',
  already_processed: true,
};

/** State re-read after reload: persisted answer and server lifecycle are restored together. */
export const reloadedFirstIncorrectState = {
  question: deliveredQuestionRow,
  answer: deliveredAnswerRow,
  processed: processedFirstIncorrectRetry,
};

/** Two tabs observe the same terminal answer; the second receives the idempotent replay. */
export const duplicateTabTerminalStates = {
  answer: deliveredSecondAnswerRow,
  firstTab: processedSecondIncorrectTerminal,
  secondTab: processedAlreadyTerminalReplay,
};

/**
 * A deliberately contaminated message response whose private fields the browser must drop.
 * Used by the privacy helper and by the projection tests.
 */
export const rowWithPrivateMaterial = {
  ...deliveredQuestionRow,
  assessment_key: PRIVATE_ASSESSMENT_KEY,
  transfer_basis: { concept_rule: 'secret' },
  private_payload: { correct_option_ids: ['B'] },
  private_payload_hash: 'private-hash',
  public_payload_hash: 'public-hash',
  raw_model_output: '{"decision":{"mode":"assessment"}}',
  reviewed_payload: { response: 'secret' },
  source_transfer_basis: 'secret',
  teacher_confirmation_id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
};
