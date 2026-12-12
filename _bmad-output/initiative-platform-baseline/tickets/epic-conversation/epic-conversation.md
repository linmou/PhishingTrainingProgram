---
type: epic
title: "Live conversation and ratings"
parent: initiative-platform-baseline
covers: [R5]
refined: true
risk: low
---

# Live conversation and ratings

Intent: state conversation, composer and rating rules with their guards.

Updated: 2026-12-12. OQ-23 source commits: `df98bc94..de0eb8b2` (local implementation).

## Description

Participants see live conversation within about 2 seconds, with typing indicators. The learner rates ordinary tutor replies before writing again. Stored assessment timing selects inline answering with a composer lock or hidden open questions answered at exit.

Implementation update: 2026-11-03; production release `4bb5b1b` / PR #54. Exit-assessment acceptance passed on staging and production; evidence and cleanup are tracked in `tutor-system/docs/doc_update_record/documentation_update_record_v2026_10_31_exit_time_assessment.md`.

## Outcome

For anyone changing messaging or ratings: the shared-conversation and rating-gate rules are written once, with the requirement each comes from and the test that guards it.

## Requirements

Test paths are from the repository root.

- R1 (parent R5; prd FR-14, NFR-8): The room owner and the learner can exchange messages, and every participant sees new messages without refreshing. A sent message appears for every participant within about 2 seconds. Leaving and re-entering shows the full history in order, and messages sent while a participant was offline appear when they reconnect. Room lists and ratings update without refresh. Reply starts the composer with `@<name> ` using the name participants see on that message (persona, "Security Supervisor" under Guard, otherwise the display name); a mention-only message cannot be sent. Guard: `tutor-system/src/__tests__/real_time_chat.bdd.test.tsx` ("Messages appear immediately without page refresh"); `tutor-system/src/__tests__/replyMentionComposer.integration.test.tsx`; `tutor-system/src/__tests__/room_discovery.test.tsx` ("should show new rooms without refreshing").
- R2 (parent R5; prd FR-15): The room owner and the learner can see when the other is typing; the indicator clears when typing stops or after 3 seconds without input. Guard: `tutor-system/src/__tests__/real_time_chat.bdd.test.tsx` ("Typing indicators are shown between tutor and student").
- R3 (parent R5; prd FR-16; R8): The learner must rate the most recent tutor reply before sending their next message. The gate applies to the learner only; tutors and observers are never gated. It covers every tutor reply in both practice types, including character replies and replies written without the AI assistant. Pre-populated dialogue and result messages are never rated. A learner has one rating per message, and changing it replaces it. The room owner and observers see rating counts update live. If saving the rating fails, the learner is told and their unsent message is kept. Once the rating is saved, the unsent message is sent once without a second click, after the room's sending rules are checked again; if that send fails, the rating stays saved and the message is kept; leaving the room cancels the pending send. Guard: `tutor-system/src/__tests__/tutor_response_rating_gate.integration.test.tsx` ("blocks the reply and sends it exactly once after feedback succeeds"; "preserves the draft and retries the rating before sending when saving fails"; "keeps the saved rating and draft if automatic sending fails, allowing a send retry").

- R4 (parent R5; prd FR-31, FR-37, FR-54; AD-7): With stored `in_dialogue` timing, an open assessment locks the learner's composer and Reply with an explanation; only option answers to that question are accepted, and the server refuses ordinary posts with `ASSESSMENT_ANSWER_REQUIRED`. A first wrong answer or pending grading keeps the lock; closure releases it. Turning new assessments off preserves the lock for an existing question. Inline answering does not intercept navigation. With stored `exit` timing, open questions stay hidden and ordinary posting, including rating auto-send, remains available. Guard: `tutor-system/src/pages/__tests__/RoomPagePost.transferLifecycle.test.tsx`; `tutor-system/src/contexts/__tests__/RoomContext.transferAnswer.test.tsx`; `tutor-system/supabase/tests/in_dialogue_assessment.sql`; `tutor-system/supabase/functions/assessment-api/index.test.ts`; `tutor-system/scripts/browser-e2e/workflows/in-dialogue-assessment.js`.

## Constraints

- Collecting feedback wins over the learner's burden: the learner rates every tutor reply before writing again, and the rating stays one quick step (constitution priority rule R8).
- Result and closure messages are inserted only by database functions; the answer key reaches a public message only inside the result message at its publication point (AD-12).
- Every mutating operation is repeatable: a message send repeated by a retry or a second tab creates no duplicate (AD-7).

## Done when

- Every invariant names its PRD requirement, its spine decision where one governs it, and its guard.
- Every touch point below is also listed in the epic it names.

## Boundaries

- Touch point: server authority, repeatable requests and persistence — owner: epic-platform-guarantees
- Touch point: the learner seat and observer read-only rule — owner: epic-identity-and-access
- Touch point: judging of saved learner messages — owner: epic-learning-progress
- Touch point: the content of tutor replies — owner: epic-ai-suggestions
- Touch point: character replies that the rating gate covers — owner: epic-cyberbullying-rooms
- Touch point: assessment visibility, answer/composer gates and result messages, which are never rated — owner: epic-transfer-assessment
- Not here: Clear Chat History behavior; its preservation of the durable assessment timing lock is owned by epic-transfer-assessment R12.

## References

- parent — `_bmad-output/initiative-platform-baseline/initiative-platform-baseline.md`, Requirements R5
- architecture — `_bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md`, AD-7, AD-12
- prd — `_bmad-output/initiative-platform-baseline/prd-tutor-platform/prd-tutor-platform.md`, section 4.3

## Notes

- Exit assessment (issue #46; PRD FR-16, FR-54): transfer assessment questions, whether open and hidden or ended and shown again, are excluded from R3's rating gate. In exit rooms, required-rating auto-send continues the ordinary drafted post even while an exit question is open. Guard: `tutor-system/src/pages/__tests__/RoomPagePost.transferLifecycle.test.tsx`. Production acceptance passed on 2026-11-03 in release `4bb5b1b`; see the dated release record.
- Approved extension 2026-11-18 (#107): reply mentions refine R1; frontend only, no hosted Supabase acceptance required.

- OQ-23 (2026-12-12): R4 records the inline composer lock; `addendum.md` §E links its new guards and local evidence. Hosted acceptance remains pending.
