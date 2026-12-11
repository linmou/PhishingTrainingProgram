# Pre-run independent review

Intent: decide whether the interrupted production-case diagnostic can proceed with its corrected references and frozen comparison.

Updated: 2026-12-07. Reviewer: independent retry-review agent. Verdict: **clear to run the first diagnostic; no remaining pre-run blocker found**. This clearance concerns the 21-turn pending-state classifier comparison, not final behavior acceptance or release.

## Reviewed evidence

- Read `PLAN.md`, `CASE-REVIEW.md`, `replay.cjs`, `replay.test.cjs`, both case manifests, and the reused classifier scope/settings/handler adapter.
- Re-ran `node --test evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.test.cjs`: **9 passed, 0 failed**. These use the real local handler and mocked provider responses; no model API was called by this review.
- Validated 21 cases and 98 labels: 81 `no_event`, 8 `initial_signal`, 9 `demonstrated_understanding`. Compact and raw labels/reasons match. All nonempty evidence quotes occur in assessed-learner-owned messages. Histories end at the selected learner turn. Nine positive controls cover the seven inventories.
- Inspected the learner histories and revised targets supporting the reference decisions. Confirmed the corrected account-safe-check and movie-private-remedy partial labels and phone-delete-wrong-object no-event label. No further consequential labeling disagreement identified for this diagnostic.
- The current system-prompt literal exactly matches PR132 commit `6cd46daa9aea75042ef74db99b5896b5b78d322a` and differs from baseline `63d01e5a1f8899193bb129812888627cc3904a04`. Literal SHA-256: candidate `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`; baseline `7947df7f80cba5046dde8b3c849496ea64ba88fb22293256b2e2e7fe2933cf31`.

## Execution and scoring findings

The baseline swaps only the system-prompt literal into the same current runtime. Both arms receive full inventories, learner identity and dialogue through the current turn; the explicit scope allowlist excludes expected labels and adjudication notes. The actual classifier handler supplies its three votes, format repair and transition reducer. Settings and source hashes are frozen and checked on resume.

Three repetitions per arm produce 126 case executions and 588 final point predictions. Missing and invalid results stay in scoring as errors. Macro-F1 retains the three declared classes; additional predicted classes are disclosed. Repetition ensembles use fixed members, count ties as abstentions and reject missing members. The zero-false-covered gate checks all candidate production-majority predictions, and positive-control regressions compare matched baseline/candidate repetitions.

The implemented macro-F1 acceptance check uses the three-repetition ensemble in each required partition; individual repetitions, pooled predictions and two-repetition ensembles are reported separately. Preserve this distinction in the result: an ensemble pass does not establish that each standalone handler execution exceeded 0.90 macro-F1.

## Acceptance boundary

Freeze the corrected inputs and exact sources before model execution. Preserve failures and all provider input/output receipts. This selected counterfactual regression set can identify prompt weaknesses under revised KPs; it cannot establish unseen accuracy, sequential progress correctness, tutor correctness or hosted persistence. The plan already keeps those later acceptance steps open.
