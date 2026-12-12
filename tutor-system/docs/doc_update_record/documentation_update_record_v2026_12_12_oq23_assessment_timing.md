# OQ-23 assessment timing: Step 6.1 documentation

Intent: reconcile the requirement hierarchy and operating guides with the implemented timing experiment and preserve its evidence boundaries.

Updated: 2026-12-12. Reviewed source range: `df98bc94..de0eb8b2`, including the PRD draft at `df98bc94`. Scope: Step 6.1 of the [published plan](../../../plan/oq23-assessment-timing/final_plan.md#step-6-docs-reviews-release), in worktree `in-dialogue-assessment-design-test`.

## Source commits and decisions

| Commit | Implemented slice |
| --- | --- |
| `df98bc94` | Reviewed OQ-23 PRD draft. |
| `cc70cd78` | Owner condition setting, stored timing and durable first-post lock. |
| `610d919b` | In-dialogue due-event consumption, one-open delivery and race guards. |
| `9d666d4e` | Inline answering, stored-timing context/prompt and one-result AI follow-up. |
| `de0eb8b2` | Evaluated in-dialogue prompt and owner-authorized open-question suggestion refusal. |

The [owner decisions](../../../plan/oq23-assessment-timing/run_status.md) establish: `assessment_timing_locked` is set on the first successful learner post and survives Clear Chat History; off stops only new assessments and preserves stored timing for existing questions; one successful AI follow-up per newest terminal result precedes further preparation unless a tutor already replied; generation/regeneration refuse `ASSESSMENT_ANSWER_PENDING` while an inline question remains open. Follow-up consumption is component state, so reload may permit another follow-up.

## Documentation changes

| Documents | Reconciliation |
| --- | --- |
| [PRD](../../../_bmad-output/initiative-platform-baseline/prd-tutor-platform/prd-tutor-platform.md) and [addendum §H](../../../_bmad-output/initiative-platform-baseline/prd-tutor-platform/addendum.md#h-oq-23-implemented-timing-experiment-2026-12-12) | UJ-1, Complete/Due/Exit assessment/Tutor feedback, FR-31/32/36/37/40/41/43, exit-scoped consequences and FR-54 runtime condition; dated decision/source entry. |
| [Transfer-assessment epic](../../../_bmad-output/initiative-platform-baseline/tickets/epic-transfer-assessment/epic-transfer-assessment.md) and [guard addendum](../../../_bmad-output/initiative-platform-baseline/tickets/epic-transfer-assessment/addendum.md#e-oq-23-timing-guards-2026-12-12) | R1/R6/R9/R10/R11/R15 per timing, R12 condition/lock and R2 follow-up exception; named SQL, race, integration, UI and browser guards. |
| [Conversation epic](../../../_bmad-output/initiative-platform-baseline/tickets/epic-conversation/epic-conversation.md) and [guard addendum](../../../_bmad-output/initiative-platform-baseline/tickets/epic-conversation/addendum.md#e-oq-23-timing-guards-2026-12-12) | Inline composer/Reply lock and server `ASSESSMENT_ANSWER_REQUIRED`, including off and unresolved-answer states. |
| [AI-suggestions epic](../../../_bmad-output/initiative-platform-baseline/tickets/epic-ai-suggestions/epic-ai-suggestions.md) and [guard addendum](../../../_bmad-output/initiative-platform-baseline/tickets/epic-ai-suggestions/addendum.md#e-oq-23-timing-guards-2026-12-12) | Stored-timing context/policy, refusal on both request paths, follow-up consumption and real-model limits. |
| [Initiative R9](../../../_bmad-output/initiative-platform-baseline/initiative-platform-baseline.md) and [architecture capability table](../../../_bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md#capability--governing-decisions) | Per-room condition; AD-8 binds the transfer-assessment row's owner-only SQL setting. |
| [Tutor behavior specification T09](../ai-behaviors/tutor-behavior-specification.md#t09-transfer-assessment-and-verification-lifecycle) | Result follow-up, deterministic refusal and completed model-evaluation evidence; historical baseline distinguished from OQ-23. |
| [Exit guide](../exit-time-assessment.md) and [browser guide](../browser-e2e-testing.md) | Exit lifecycle limited to stored exit timing; current condition comparison, inline workflow, valid `--condition` usage, cleanup and pending hosted coverage. |

Edited document headers identify 2026-12-12 and the implementation source commits. This record consolidates the current status by reference to the historical [Slices 2–3 record](documentation_update_record_v2026_12_12_oq23_slices2_3.md) and [Slices 4–5 record](documentation_update_record_v2026_12_12_oq23_slices4_5.md): their then-uncommitted work is now in `610d919b` and `9d666d4e`, and Slice 6 evidence is now in `de0eb8b2`.

## Evidence and remaining acceptance

Changed experimental factors reflected in the docs: assessment timing and event/visit eligibility; inline visibility and ordinary-post gating; AI history/prompt selection; failed-target priority; one-generation follow-up; and refusal of AI requests while inline assessment is open. These factors affect the experimental mechanism; the records do not establish comparative learning or satisfaction outcomes.

| Saved evidence | Observed result and limit |
| --- | --- |
| [Slices 2–3 validation](../../../plan/oq23-assessment-timing/validation/slices2-3-validation.md) and [command results](../../../plan/oq23-assessment-timing/validation/slices2-3-results.json) | Six SQL suites including a real concurrent-send lock wait; 49 affected Jest and 38 harness tests passed. Exit body preserved byte-for-byte; three known SQL failures reproduced before/after. |
| [Slices 4–5 integrated validation](../../../plan/oq23-assessment-timing/validation/slices4-5-validation.md) | Setting/inline/exit SQL and race passed; Edge 71/71, browser harness 39/39, full frontend 1812 passed with one pre-existing failure and 62 skipped. RoomContext tests use the real context/prompt/request builder with mocked database and transport ports; tests verify sequencing, not model wording. |
| [Slice 6 model receipts and judgments](../../../evals/promptfoo/oq23-in-dialogue-followup/2026-12-12/experiment_log.md) | Real `qwen3.8-flash`, three runs per constructed case and two saved judges. Revised round: failed-target follow-up 2/3, passed-target move-on 3/3, exit regression 3/3; open-question no-hint 0/3. Original four-case gate failed; owner replaced the open-question case with deterministic refusal. These are exposed fixtures, not a generalization result. |
| [Refusal integration/UI verification](../../../evals/promptfoo/oq23-in-dialogue-followup/2026-12-12/experiment_log.md#execution-commands-addendum--2026-12-12-local-refusal-verification) | Focused 43/43; full frontend 1819 passed, one pre-existing `aiService.roomSourceOfTruth` failure and 62 skipped; harness 39/39. TypeScript remains at 437 baseline diagnostics, none in changed files. Exact commands and initial-run failures are retained. |

Step 6.1 verification passed: commit log/diff review, 40 added relative document links and 82 guard/source paths resolved, `git diff --check` clean, and architecture decision-section comparison against HEAD identical. All 14 changed files are Markdown. The execution counts above are historical evidence, not reruns during this documentation update.

Hosted browser acceptance remains pending. The controlled `in-dialogue-assessment.js` workflow currently stops after pass/retry/fail and navigation checks; the planned Slice 6 assertion of a persisted AI follow-up request containing the result-message ID is absent. The delivery workflow exercises follow-up sequencing, and local provider integration tests check result context. Step 6.2 reviews and Step 6.3–6.5 hosted verification/release remain separate acceptance work.
