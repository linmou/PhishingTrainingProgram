# Assessment option shuffle — 2026-12-13

Intent: record why generated transfer-assessment options are shuffled, and the release evidence for both environments.

Updated: 2026-12-14. Candidate commit: `cb598ae7` (earlier candidate `aaf8f2b6`), branch `fix/shuffle-assessment-options` (PR #156). Status: **released and production-verified** — merge commit `819f4ac8`.

## Problem

In production `private.transfer_assessments`, 43 single-select items had correct answers 29×A, 13×B, 1×C and 0×D. The model places the key near the top of the list, and the prompt example showed `"correct_option_ids":["A"]`. Two explanations also referred to options by letter.

## Change

- `assessment-api` `prepare_turn`: after a model draft passes validation, `shuffleAssessmentOptions` runs a Fisher–Yates shuffle on the four options, relabels them A–D and remaps `correct_option_ids`, and rebuilds `rendered_text` with the same `renderAssessment` used by validation (`cb598ae7`; review found the first candidate kept the pre-shuffle rendering) before the provider attempt is recorded and the draft returned. Tutor-reviewed drafts (`send_reviewed`) and the frontend are unchanged.
- Generator prompt: the stem and explanation must refer to options by content, never by letter or position.
- Doc: `ai-behaviors/tutor-response-contract.md` (generator validation paragraph).
- Existing stored assessments are not migrated.

## Verification scope

Edge-only server behavior within the existing contract, plus a prompt change. The selected checks are the deterministic Deno tests and the real-provider staging/production `assessment-answer` browser workflow, whose cancellation step calls `prepare_turn`. No SQL changes.

## Evidence

| Check | Result |
| --- | --- |
| Local `deno test ... supabase/functions/assessment-api/` | 100 passed, 0 failed. New tests cover 1–3 correct answers, text permutation, no input mutation, all four positions reachable, and handler integration (provider A → served D, same text). |
| Review gates (`cb598ae7`) | Code-smell monitor `edge-functions` scope with full shared toolchain: only `behavioral_redundancy` partial (recorded Deno-import gap); one finding on changed lines, a `require-await` test mock matching 125 existing ones, accepted. Multi-debate review (3 Codex `gpt-6-astra` reviewers, audits in git-ignored `audits/`): blocking c1–c4 converged pass, phase gate accepted; non-blocking c5 (this record omitted `cb598ae7` and its staging check) fixed here. |
| Staging deploy `cb598ae7` | `assessment-api` v95 → v96, ezbr `b7c2577c…ec18a225`; source `index.ts` sha256 `1c1510e1…5cdbaf`; lease taken for `cb598ae7` and released after checks. |
| Staging `assessment-answer` on `cb598ae7` | Passed, cleanup passed for all rooms. Raw provider `correct=["A"]` "Open the bank's official app directly to check for alerts." → served `correct=["B"]`, same text; `rendered_text` line `B.` shows that text. |
| Merge gate | PR #156 merged as `819f4ac8`; `tutor-system/supabase/functions` and `tutor-system/src` identical to staged `cb598ae7`; `index.ts` sha256 `1c1510e1…5cdbaf` matches staging. No SQL or frontend change. |
| Production deploy `zgbufaxooqxeabewktzd` from `819f4ac8` | `assessment-api` v32 → v33, ezbr `589afaea…eff0c672`, status ACTIVE. |
| Production `assessment-answer` on `819f4ac8` | Passed, cleanup passed for all rooms. Raw provider `correct=["A"]` "Open the bank's official app directly." → served `correct=["C"]`, same text; `rendered_text` line `C.` shows that text. A first attempt aborted before touching fixtures because a leftover staging dev server held the app port (runner's cross-project guard); rerun on a fresh port passed. |
| Superseded: staging deploy `aaf8f2b6` | `assessment-api` v94 → v95, ezbr `5e506117…c9b9c7b9`; source `index.ts` sha256 `aee16fef…4232b893`; lease held by run `696e57a0` and released after checks. |
| Superseded: staging `assessment-answer` on `aaf8f2b6` (four runs) | All passed, with fixture cleanup passing for all rooms. A read-only poller captured one real provider output: raw `correct=["A"]` "Open the bank's official app directly" → served `correct=["C"]` with the same text at C. |
