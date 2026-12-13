# Assessment option shuffle — 2026-12-13

Intent: record why generated transfer-assessment options are shuffled, and the release evidence for both environments.

Updated: 2026-12-13. Candidate commit: `aaf8f2b6`, branch `fix/shuffle-assessment-options`. Status: **staging verified — awaiting production release**.

## Problem

In production `private.transfer_assessments`, 43 single-select items had correct answers 29×A, 13×B, 1×C and 0×D. The model places the key near the top of the list, and the prompt example showed `"correct_option_ids":["A"]`. Two explanations also referred to options by letter.

## Change

- `assessment-api` `prepare_turn`: after a model draft passes validation, `shuffleAssessmentOptions` runs a Fisher–Yates shuffle on the four options, relabels them A–D and remaps `correct_option_ids` before the provider attempt is recorded and the draft returned. Tutor-reviewed drafts (`send_reviewed`) and the frontend are unchanged.
- Generator prompt: the stem and explanation must refer to options by content, never by letter or position.
- Doc: `ai-behaviors/tutor-response-contract.md` (generator validation paragraph).
- Existing stored assessments are not migrated.

## Verification scope

Edge-only server behavior within the existing contract, plus a prompt change. The selected checks are the deterministic Deno tests and the real-provider staging/production `assessment-answer` browser workflow, whose cancellation step calls `prepare_turn`. No SQL changes.

## Evidence

| Check | Result |
| --- | --- |
| Local `deno test ... supabase/functions/assessment-api/` | 100 passed, 0 failed. New tests cover 1–3 correct answers, text permutation, no input mutation, all four positions reachable, and handler integration (provider A → served D, same text). |
| Staging deploy `ciubrzggdqesgvfkpolj` | `assessment-api` v94 → v95, ezbr `5e506117…c9b9c7b9`; source `index.ts` sha256 `aee16fef…4232b893`; lease held by run `696e57a0` and released after checks. |
| Staging `assessment-answer` (four runs) | All passed, with fixture cleanup passing for all rooms. A read-only poller captured one real provider output: raw `correct=["A"]` "Open the bank's official app directly" → served `correct=["C"]` with the same text at C. |
