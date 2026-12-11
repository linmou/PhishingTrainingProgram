# Independent paired-holdout readiness review

Intent: verify the matched-arm runner and independently calibrated references before the small frozen comparison.

Updated:2026-12-09. Source baseline:`9e50cf3b6041328f0d90152f8a5d7f941d95d253`.

**Ready to freeze and run36 initial requests, capped at72 including repairs.** Reviewed holdout-replay.cjs, its two tests, final PLAN.md and the holdout07 provenance/adjudication. No paid calls were made during review.

Both arms reuse identical qwen3.8 model-01 candidate settings and unchanged actual handler. Exact prompt hashes distinguish candidate08 from attribution-only; per-arm receipt validation prevents identity substitution. All28 references remain in each denominator, including invalid/missing outputs. The continuation gate uses final handler decisions, zero candidate errors, macro F1>0.90 and no regression against the same-run baseline in macro F1 or false/missed Covered. Member diagnostics do not impose a perfect-vote gate.

Inspected the two passing mocked tests reported by the implementation agent: distinct prompt identities with equal settings through the actual handler/shared budget, and final-outcome gating independent of minority diagnostics with missing receipts retained. The shared budget/resume and provider-call limiter reuse the five previously reviewed broader-runner tests. Twelve arm-case jobs can dispatch36 initial calls concurrently under the100-call limiter; total reservations remain capped at72 across resume.

Verified source hashes against adjudication.json and the final harness hash. Independent author/labeler agreement was27/28; the single cross-target disagreement was resolved from the specification with no unresolved labels. The reviewed contextual statement supports the adjudicated partial label for the additional target. The case schema validates and supports23 no_event,3 initial_signal and2 demonstrated_understanding references.

Author independence is supported by recorded exposure provenance, not independently observed complete execution history. The set is scripted synthetic dialogue with six cases in three inventories, not real learner behavior or a population sample. Two covered references make macro F1 coarse and cannot establish95% precision. Matched contemporaneous arms improve comparability but do not confer broad acceptance; keep the failed production-derived diagnostic visible alongside this result. Further prompt tuning after seeing these cases consumes their unseen status.

| Reviewed identity | SHA-256 |
| --- | --- |
| PLAN.md | `b654db353ab6f6e15910ba4806647fd1981c8f6515155db56f7d87ab197171af` |
| ../holdout-replay.cjs | `c8f3567885d8bb5fdfb3b0b66d6dd9bf630efc2e31f84912221f3e12df0e58c4` |
| ../holdout-replay.test.cjs | `b4fab55a4662442affd7212802c2ef5508e0568f674c20b59aefb8fc650a6248` |
| ../raw/holdout-07/cases.harness.json | `6977915e5a442afd8da03bb23789f393bede1caef6de1237db7f1c2d0b44c5c9` |
| ../raw/holdout-07/adjudication.json | `4bf2e7147e86a141fd3ad3cfb758c98f756724047456ce437b07196193272a0f` |
| Baseline bundle | `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976` |
| Candidate bundle | `747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6` |
