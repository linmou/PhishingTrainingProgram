---
type: epic
title: "Exports and review records"
parent: initiative-platform-baseline
covers: [R11]
refined: true
risk: low
---

# Exports and review records

<!-- Intent: connect export and review invariants to their verification guards. Updated: 2026-12-12; visual HTML attribution and mixed-timestamp fixes based on fd3ba5b5. -->

## Description

Every participant can download the room's export as TXT, JSON or self-contained HTML, with content that depends on their role. The room owner's reviews of AI drafts are recorded for later analysis. This epic lists the export invariants.

## Outcome

For anyone adding data to exports or records: what is exported, to whom, and what is recorded is written once, with the requirement each comes from and the test that guards it.

## Requirements

Test paths are from the repository root.

- R1 (parent R11; prd FR-50; R3): Any participant can download TXT, JSON or self-contained visual HTML. HTML renders the same role-filtered object as JSON. The room owner's export additionally includes tutor-review records and a summary of suggestion actions. Phishing owner JSON/HTML carry evidence-only history: active checklist/item snapshots read directly, and evidence read once per active `transfer_v1` checklist through `read_learning_evidence` with the owner application actor, globally sorted by `timestamp` then `id`. Anon RLS hides direct evidence/update rows because `auth.uid()` is null; the export uses the existing authorized gateway. Checklist/item pagination advances by received row count until an empty page. JSON, TXT and the HTML header show `learning_progress_history_status`: `complete` when every active checklist's gateway evidence read succeeds, including empty history; `incomplete` with `unread_checklist_ids` for unsupported legacy checklists and the available history; or `unavailable` with `learning_progress_history_error_code` and no partial history on any read failure. HTML labels each event from `detection_method`: classifier for `ai_analysis`, tutor for `tutor_manual`, learner self-assessment for `student_self_assessment`, otherwise the raw method. It shows cumulative evidence per dated turn separately from current final status/understanding, and compares gate findings against only `ai_analysis` evidence strictly before the parent learner message. Invalid timestamps sort after dated records in a labelled "Time unavailable" position and are excluded from cumulative evidence and time-based findings. The report labels: "Progress events come from evidence records (classifier, tutor or learner, as labelled); status transitions and manual status edits without an evidence record are not included in this export". The learner's export includes their own transfer-assessment attempts. Cyberbullying exports retain their existing learning progress for every participant, observers included. No export contains private transfer-assessment material beyond what result messages publish. Guards: `tutor-system/src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx` (real gateway path, all three history statuses across formats and owner read boundary); `tutor-system/src/contexts/__tests__/roomHtmlReport.test.ts` (offline/inert payload, mixed evidence sources and timestamps, evidence timeline/grid, parent-message gate timing and interactive filters); `tutor-system/src/services/__tests__/checklistService.exportHistory.test.ts` (owner actor per active checklist, server caps, merged evidence chronology, legacy and failed reads); `tutor-system/src/pages/__tests__/RoomPagePost.learnerSeat.test.tsx` (three modal formats and annotation); `tutor-system/src/contexts/__tests__/roomExportBuilder.transfer.test.ts` (learner retry and assessment privacy); `tutor-system/src/services/__tests__/cyberbullyingProgress.test.ts` (existing progress projection).
- R2 (parent R11; prd FR-51): The system records, for every AI suggestion, assessment draft and character draft, the suggestion action, the original and final text, the response time, the context messages, the original and final Guard state, and the instruction label or character. No IP address or browser information is recorded, and the records are kept with the room after use. Guard: `tutor-system/src/__tests__/ai_suggestion_tracking.bdd.test.tsx` ("Track response time metrics"; "Contextual message tracking"); `tutor-system/supabase/tests/cyberbullying_browser_draft.sql`; `tutor-system/src/services/__tests__/aiService.feedbackInstruction.test.ts` ("records an unsent character review with separate originals and edits through the shared table").
- R3 (parent R11; prd FR-51; issue #148): For every AI suggestion and character draft, the system records the generation provenance: the model and every provider attempt in order, each with the exact request and the raw output or error. It is recorded for accepted, edited, rejected and ignored drafts, and the current client never writes a suggestion record without it (a tab left open across a release is the accepted exception, PRD addendum OQ-24). It is stored only in the private schema and readable only by the room owner through `get_room_generation_provenance_v1`. Guard: `tutor-system/supabase/tests/private_generation_provenance.sql` (private storage, owner read, cascades); `tutor-system/src/services/__tests__/aiService.provenance.test.ts`; `tutor-system/src/contexts/__tests__/RoomContext.cyberbullying.test.tsx` ("phishing review provenance"); `tutor-system/src/contexts/__tests__/roomOwnershipHooks.test.tsx` (owner reads through the RPC); `tutor-system/scripts/browser-e2e/workflows/tutor-response.js` (live, staging and production).

## Constraints

- Collecting data for refinement is part of the product (constitution P8); before a transfer assessment ends its answer stays private (constitution priority rule R3; AD-12).
- Data is deleted only by an owner's confirmed room deletion; records are kept with the room (constitution C4).
- Nothing secret is stored in a public table; raw AI output lives in the private schema (AD-12).

## Done when

- Every invariant names its PRD requirement, its spine decision where one governs it, and its guard.
- Every touch point below is also listed in the epic it names.

## Boundaries

- Touch point: persistence and server authority — owner: epic-platform-guarantees
- Touch point: roles that decide export content — owner: epic-identity-and-access
- Touch point: the learner's progress in exports — owner: epic-learning-progress
- Touch point: review actions that are recorded — owner: epic-ai-suggestions
- Touch point: assessment attempts and result messages — owner: epic-transfer-assessment
- Touch point: character replies and every participant's progress — owner: epic-cyberbullying-rooms
- Not here: IP addresses or browser information, which are never recorded.

## References

- parent — `_bmad-output/initiative-platform-baseline/initiative-platform-baseline.md`, Requirements R11
- architecture — `_bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md`, AD-8, AD-12
- architecture seed — `_bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-seed-tutor-platform.md`, roles and their names today
- prd — `_bmad-output/initiative-platform-baseline/prd-tutor-platform/prd-tutor-platform.md`, section 4.6

## Notes

- Source conflict: R1 — prd FR-50 puts a summary of suggestion actions in the room owner's export; the JSON owner export has none (a test asserts it is undefined), and cyberbullying exports carry one learner's progress, not every participant's.
- Issue #148 (2026-12-12, PR #150; PRD FR-51, NFR-3; architecture AD-12): R3 added. Phishing suggestions now record their generation provenance like cyberbullying character drafts, and the provenance for both practice types moves to the private schema. Staging- and production-verified on 2026-12-12 (release commit `2245e17c`).
