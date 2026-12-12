---
type: epic
title: "AI suggestions and tutor review"
parent: initiative-platform-baseline
covers: [R8]
refined: true
risk: medium
---

# AI suggestions and tutor review

Intent: state AI request, review and assessment-context contracts with their guards.

## Description

The room owner requests an AI suggestion for a learner message, reviews, edits and sends it, and sets the AI role. A change of AI model or prompt is re-evaluated before release. This epic lists the invariants that exist today.

Updated: 2026-12-12. OQ-23 source commits: `df98bc94..de0eb8b2` (local implementation); historical exit production release: `4bb5b1b` / PR #54.

## Outcome

For anyone changing AI drafts or the review flow: the input, output, audience and review rules are written once, with the requirement each comes from and the test or evaluation that guards it.

## Requirements

Test paths are from the repository root.

- R1 (parent R8; prd FR-24): The room owner can turn the AI assistant on or off for a room and set its AI role and style parameters; settings persist, and reopening settings shows the saved values. In phishing rooms the settings also keep the chosen scenario preset or Custom; switching to Custom keeps the current text, and an unknown preset is refused. With the AI assistant off, no AI draft can be requested. Guard: `tutor-system/src/__tests__/ai_assistant.bdd.test.tsx` ("Tutor disables AI assistant"; "AI configuration persistence"); `tutor-system/src/components/__tests__/AIAssistantSettings.test.tsx` ("hydrates modular controls from aiConfig prompt_config instead of default values"; "keeps targets when switching to Custom and retains Custom after saving and reopening").
- R2 (parent R8; prd FR-25, FR-43, FR-54; C1; AD-11): The owner requests a suggestion for an ordinary learner message or the latest one. Inputs are the scenario, saved conversation, learner progress and Guard state. Stored exit timing filters open questions, their answers and non-final results; stored in-dialogue timing keeps questions, answers and attributed results in order. Stored timing selects context and prompt even when new assessments are off, and focus remains an ordinary learner message. Output is suggested text, a reason, an instruction label and a Guard recommendation, visible only to the owner and never sent automatically. Missing conversation/result history or an absent ordinary learner message prevents generation. Guard: `tutor-system/src/services/__tests__/simplifiedAIContext.test.ts`; `tutor-system/src/services/__tests__/ecologicalTutorCall.test.ts`; `tutor-system/src/contexts/__tests__/RoomContext.transferDraftLifecycle.test.tsx`; `tutor-system/src/services/__tests__/aiService.guardMode.test.ts`; `tutor-system/src/contexts/__tests__/RoomContext.aiGenerationFailure.test.tsx`; `tutor-system/src/__tests__/ai_assistant.bdd.test.tsx`.
- R3 (parent R8; prd FR-26, NFR-9, NFR-10): The content of AI suggestions is governed by the tutor behavior specification (T01 to T09, G01 to G03) under the tutoring constitution and verified by its evaluation suite, not by code tests. The quality of every AI job's output is governed by an AI behavior constitution and specification, each child principle naming its parent in the product constitution; the tutoring constitution governs phishing only, and AI jobs without a constitution fall directly under the product constitution until one exists. Changing an AI model, a shared prompt or the learning-event judge changes behavior for every practice type that uses it, and must be re-evaluated for each; a change to the prompt or model behind AI suggestions is released only after its evaluation suite has been run. Constitutions change only through an explicit human decision; passing evaluations cannot authorize a change. Guard: `evals/promptfoo/v1/development-with-guard-scenario-rich.json` (case deliberate_repeated_click); `tutor-system/scripts/check-promptfoo-quality-gate.test.js` ("a failed assertion cannot become a pass by disappearing").
- R4 (parent R8; prd FR-27): Every AI suggestion carries a reason and an instruction label, for the room owner only. Reasons and instruction labels are never shown to learners and are kept in the room owner's export. AI output that does not fit the output contract is not shown; after one repair attempt the room owner gets an error instead. Guard: `tutor-system/src/contexts/__tests__/roomExportBuilder.test.ts` ("keeps the decision trail in the tutor TXT export and out of the student TXT export"); `tutor-system/supabase/functions/ai-api/index.test.ts` ("cyberbullying retries malformed role output and records both attempts without publishing").
- R5 (parent R8; prd FR-28; C1; constitution rule R4; AD-13): The room owner can copy, edit, reject or regenerate an AI suggestion, and only the room owner's explicit send publishes a tutor reply. Sent unchanged records `accepted`; sent after edits records `modified`; rejected records `rejected`; replaced by a new request records `ignored`. An empty tutor reply cannot be sent, and if sending fails the edited text is kept. Guard: `tutor-system/src/__tests__/ai_assistant.bdd.test.tsx` ("Tutor accepts AI suggestion"; "Tutor modifies AI suggestion"; "Tutor rejects AI suggestion"); `tutor-system/src/__tests__/ai_suggestion_tracking.bdd.test.tsx` ("Track ignored suggestions").
- R6 (parent R8; prd FR-29): The room owner can choose the AI role and its style parameters, including through Quick Adjust. In a room with one student and the AI assistant on, the learner can choose the AI role instead, which then locks it. The learner's choice is offered only when the AI assistant is on and the room has exactly one student, and never to observers. Once the learner chooses, the room owner sees the AI role as locked, and regeneration uses it. Guard: `tutor-system/src/__tests__/student_ai_tone.integration.test.tsx` ("Student selects Peer role updates room AI role and locks tutor control"); `tutor-system/src/components/__tests__/AISuggestionBox.test.tsx` ("disables the student-locked %s role and regenerates with that role").

- R7 (parent R8; prd FR-41, FR-43): With stored in-dialogue timing, generation and regeneration refuse `ASSESSMENT_ANSWER_PENDING` while an assessment is open, before analysis, assessment preparation or AI generation. Unresolved submissions and nonterminal retries remain blocked, including when new assessments are off; the owner sees a waiting message. Once the newest terminal result is saved, one ordinary suggestion precedes another due draft unless a tutor has already posted after it. Successful generation consumes the follow-up even if discarded or unsent; failed generation permits retry, and reload may permit an extra follow-up because consumption is component state. Failure prioritizes reteaching that Needs review target; pass moves to another open target. Neither timing requires a posted-feedback gate. Guard: `tutor-system/src/contexts/__tests__/RoomContext.transferModes.test.tsx`; `tutor-system/src/pages/__tests__/RoomPagePost.transferDraft.test.tsx`; `tutor-system/src/services/__tests__/aiService.requestOwnership.test.ts`. Model behavior evidence: `evals/promptfoo/oq23-in-dialogue-followup/2026-12-12/experiment_log.md` (R3).

## Constraints

- No AI-generated text reaches a learner unless the room owner sends it (constitution C1).
- Supervision wins over speed: every AI draft is reviewed by the room owner, who may reject it and write their own reply, even when that is slower (constitution priority rule R4).
- Every LLM call is made by an Edge Function with server-side secrets; no gateway operation that spends the provider key runs without an identified, authorized caller (AD-11).
- AI text becomes a learner-visible message only through the reviewed-send function, which checks the actor is the room's owner (AD-13); AI model identifiers live once and no Edge Function hardcodes one (AD-10).

## Done when

- Every invariant names its PRD requirement, its spine decision where one governs it, and its guard.
- Every touch point below is also listed in the epic it names.

## Boundaries

- Touch point: server authority, request ids and the version handshake — owner: epic-platform-guarantees
- Touch point: the saved conversation, tutor replies and ratings — owner: epic-conversation
- Touch point: the learner's progress that suggestions read — owner: epic-learning-progress
- Touch point: owner-only controls and Guard — owner: epic-supervision-and-guard
- Touch point: assessment drafts that replace the suggestion when one is due — owner: epic-transfer-assessment
- Touch point: character drafts in cyberbullying rooms — owner: epic-cyberbullying-rooms
- Touch point: review records and the decision trail in exports — owner: epic-exports-and-records
- Not here: the quality of AI output, which the AI behavior specifications govern; AI that speaks to learners on its own.

## References

- parent — `_bmad-output/initiative-platform-baseline/initiative-platform-baseline.md`, Requirements R8
- architecture — `_bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md`, AD-10, AD-11, AD-13
- architecture seed — `_bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-seed-tutor-platform.md`, roles and their names today
- prd — `_bmad-output/initiative-platform-baseline/prd-tutor-platform/prd-tutor-platform.md`, section 5.2 and section 7

## Notes

- Source conflict: R2 — prd FR-25 allows only the room owner to request a suggestion; for phishing rooms this is a role check in the browser, with no server check.
- Released change (issue #46; PRD FR-43, FR-54; addendum EA-20, EA-21): In exit rooms, R2 excludes unfinished assessment dialogue, and the shared assessment instructions remove open-question invitations and the tutor-feedback gate. Real-provider tutor focus, cancellation replacement and full target delivery passed on staging and production in release `4bb5b1b`. See `tutor-system/docs/doc_update_record/documentation_update_record_v2026_10_31_exit_time_assessment.md` for current evidence and the limits of historical evaluation cases; R3 continues to govern semantic quality.

- OQ-23 (2026-12-12): R2/R7 distinguish stored timing, result follow-up and open-question refusal. `addendum.md` §E names the new guards and records the model evaluation's limits; hosted acceptance remains pending.
- Issue #148 (2026-12-12, PR #150): every phishing suggestion keeps the exact provider request and raw output of each attempt, including consolidation-gate redrafts and repairs, as generation provenance. The record rule is epic-exports-and-records R3, and storage is private (AD-12). Staging- and production-verified on 2026-12-12 (release commit `2245e17c`; evidence in `tutor-system/docs/doc_update_record/documentation_update_record_v2026_12_12_phishing_provenance.md`).
