# Addendum: Conversation epic

Intent: hold the volatile facts about how well this epic's rules are guarded by tests, so the epic itself stays stable. Each row links up to a rule in `_bmad-output/initiative-platform-baseline/tickets/epic-conversation/epic-conversation.md`.

Updated: 2026-12-12. OQ-23 source commits: `df98bc94..de0eb8b2`; current guards are in §E. Historical audit provenance: 2026-11-02 (R3 guard follows the rating auto-send change). Earlier: 2026-10-27. Sources: the guard audit and the P6 triage audit in the git-ignored `audits/` folder (`guard_conversation_*`, `guardp6_conversation_*`). Tests were read, not run; the 'Why the guard fails' column comes from criteria c2 and c3 of the guard audit.

## A. Test debt needed for the pilot

| Rule | Guard | Why the guard fails | Basis | Harm if the clause breaks |
| --- | --- | --- | --- | --- |
| R3 | `tutor-system/src/__tests__/tutor_response_rating_gate.integration.test.tsx` (blocks the reply and sends it exactly once after feedback succeeds; preserves the draft and retries the rating before sending when saving fails) | Re-audited 2026-11-02 (`guard_changed_20261102`): the real room page gates the send, keeps the draft on a failed save and sends once, but rating storage stays mocked, so durable recording and one rating per message are unchecked. | P8, OQ-20 | Missing or wrong ratings leave the pilot's research data incomplete, and it cannot be recollected. |

## B. Guards that can wait under P6

The owner deferred these on 2026-10-24 under the open question named in `_bmad-output/initiative-platform-baseline/prd-tutor-platform/addendum.md` §F: the limitation is accepted for the pilot, and the tests wait for the formal product.

| Rule | Guard | Why the guard fails | Accepted limitation | Open question |
| --- | --- | --- | --- | --- |
| R1 | `tutor-system/src/__tests__/real_time_chat.bdd.test.tsx` (Messages appear immediately without page refresh); `tutor-system/src/__tests__/room_discovery.test.tsx` (should show new rooms without refreshing) | real_time_chat.bdd.test.tsx fakes delivery before timing it; room_discovery.test.tsx checks only room cards, leaving message history and rating updates untested (disputed). | Delivery or room cards may be late; saved messages are kept. | OQ-19 |
| R2 | `tutor-system/src/__tests__/real_time_chat.bdd.test.tsx` (Typing indicators are shown between tutor and student) | Clears input explicitly instead of checking that typing indicators expire after three seconds without input. | A stale typing indicator is a usability limitation. | OQ-19 |

## C. Clauses with no guard

| Former ID | Rule | Missing guard |
| --- | --- | --- |
| G-65 | R3 | No test that result messages are never rated, or that one rating per message holds in the database; the gate for character replies is covered only by the cyberbullying browser test (FR-16). |

## D. Released changes

| Rule | Change | Source | Status |
| --- | --- | --- | --- |
| R3 | While the temporary exit assessment is in force, transfer assessment questions, open and hidden or ended and shown again, are not rating targets. The epic's notes record the change and its guard. | PRD FR-16, FR-54; issue #46 | Released and production verified on 2026-11-03, release `4bb5b1b` / PR #54; G-78 closed |

## E. OQ-23 timing guards (2026-12-12)

Local implementation through `de0eb8b2`; these guard files were checked against the commit diff. Execution results below are carried from the saved validation records, not a new test run. Hosted browser acceptance remains pending. Earlier audit/release sections are historical snapshots; this section governs OQ-23's changed clauses.

| Rule | Current guard | Coverage |
| --- | --- | --- |
| R4 | `tutor-system/src/pages/__tests__/RoomPagePost.transferLifecycle.test.tsx` | Inline question/option visibility, composer and Reply locking with explanation, retry/closure, free navigation, off-room timing and unchanged exit rating resume. |
| R4 | `tutor-system/src/contexts/__tests__/RoomContext.transferAnswer.test.tsx`; `tutor-system/supabase/tests/in_dialogue_assessment.sql`; `tutor-system/supabase/functions/assessment-api/index.test.ts` | Matching learner answer controls, server refusal of ordinary posts with `ASSESSMENT_ANSWER_REQUIRED`, and non-retryable 409 error mapping. |
| R4 | `tutor-system/scripts/browser-e2e/workflows/in-dialogue-assessment.js`; `tutor-system/scripts/browser-e2e.test.js` | Browser inline pass/retry/failure and unlock journey; harness registration passes locally, hosted execution pending. |

Evidence: [OQ-23 documentation and validation record](../../../../tutor-system/docs/doc_update_record/documentation_update_record_v2026_12_12_oq23_assessment_timing.md); [owner decisions](../../../../plan/oq23-assessment-timing/run_status.md#owner-decision-refuse-suggestions-during-open-inline-assessments-2026-12-12).
