# Classifier model diagnostic results

Intent: distinguish improved response validity from reliable semantic credit under a controlled model-only comparison.

Updated: 2026-12-08. Source base: `b48d0f4ee97a64df685ffc604013166ac0c09495` plus the frozen model diagnostic harness. Prompt: identical candidate08 bundle in both arms.

**Reject H8.** qwen3.8-flash improves pooled event accuracy and reduces failed final jobs from 11 to two, but produces ten false-covered judgments versus seven for qwen3.5-flash. Its fixed three-repetition ensemble macro-F1 is 0.819583, below the unchanged >0.90 gate. Positive controls regress and final invalid outputs remain. No model promotion follows.

## Controlled comparison

Only model identifier changes: qwen3.5-flash versus qwen3.8-flash. Both use candidate08 from the comparison-04 baseline snapshot, corrected 21 cases/98 targets, identical revised KPs and full histories, initial pending state, actual three-vote handler, temperature 0, max_tokens 2400, thinking disabled, JSON output, two format attempts and unchanged transport policy. All 126 handler jobs completed with receipts; actual provider requests total 416, including repairs. Reference labels and the authorized GPT-6 Astra evaluator identity are unchanged.

| Metric | qwen3.5-flash | qwen3.8-flash |
| --- | ---: | ---: |
| Provider requests | 222 | 194 |
| Failed final jobs /63 | 11 | 2 |
| Correct pooled points /294 | 217 (73.81%) | 268 (91.16%) |
| Pooled macro-F1 | 0.586487 | 0.796123 |
| Execution-error points | 53 | 10 |
| False covered / missed covered | 7 /15 | 10 /8 |
| Semantic errors /valid-output points | 24 /241 | 16 /284 |
| Fixed three-repetition ensemble correct /98 | 62 | 89 |
| Fixed three-repetition ensemble macro-F1 | 0.480581 | 0.819583 |

The full denominators retain invalid outputs. Conditional semantic-error rates are 9.96% versus 5.63% on different valid subsets; this comparison does not isolate semantic improvement independently from validity. All 13 failed final jobs have AI_OUTPUT_INVALID. The two candidate failures are cyber-report-and-support repetitions 2/3, each producing five error points.

| View | Baseline/candidate correct | Baseline/candidate macro-F1 | Baseline/candidate false covered |
| --- | ---: | ---: | ---: |
| Repetition1 | 71 /92 | 0.578007 /0.823854 | 2 /4 |
| Repetition2 | 74 /87 | 0.566103 /0.741152 | 3 /4 |
| Repetition3 | 72 /89 | 0.615297 /0.819583 | 2 /2 |
| Fixed two-repetition ensemble | 70 /87 | 0.575468 /0.783169 | 2 /2 |
| Fixed three-repetition ensemble | 62 /89 | 0.480581 /0.819583 | 2 /2 |

Each row contains 98 targets per arm. Acceptance zero-false-coverage applies to individual handler judgments, not merely ensemble summaries.

## Failure evidence and next decision

Seven baseline-correct positive-control point decisions regress: four execution-error points in cyber-report-and-support repetition2 and three semantic decisions. The semantic regressions are movie-publish-afterwards point1 repetition3 falsely becoming covered, cyber-report-and-support point0 repetition1 falsely becoming covered, and its point4 repetition1 becoming partial instead of covered. Indices are zero-based. Full quotations, selected events, member votes and repairs remain in the raw receipts.

The result supports model sensitivity of this fixed prompt's output validity and measured scores. It does not solve false credit. Any next repair should address the retained whole-point evidence errors and validate ordinary correct completion while retaining exact-ID/quote validity checks. Changing model alone is not a verified product fix; selecting an untested combination of model and rejected prompt would require a new frozen comparison.

## Provenance and scope

Commands23–25 in [experiment_log.md](experiment_log.md) ran as preregistered, exit0. Frozen created_at is `2026-12-08T19:36:13.518Z`; receipt bounds are `2026-12-08T19:36:22.490Z`–`2026-12-08T19:40:07.138Z`; report generated_at is `2026-12-08T19:41:08.095Z`. These are artifact/receipt times, not inferred process timestamps.

- Frozen fingerprint: `1bd6a2a7f798fe7b965d89786c73679a42a841c91119ba19b7627bffe5c85b0c`.
- Shared prompt-bundle SHA-256: `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976`.
- Frozen cases hash: `442387799124b4e2839f6d1e7fe99f8501c19b322216a67ce87c97c1ea999e90`; original corrected-input file hash: `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d` (different serialization scopes).
- Report SHA-256: `2c15d13b7fea3df3066c3aa25b0151c601ab6fee93d3667b437e0696e17cd57a` at `raw/model-01/report.json`.

This is exposed counterfactual pending-state evidence. Sequential progression, normal tutor interaction with this classifier model, independent unseen coverage, all-production failures, specification alignment and staging/production acceptance remain open.
