# Comparison 04: current-turn scope

Intent: preserve candidate11's measured validity/correctness tradeoff and the failed acceptance decision.

Updated: 2026-12-08. Source base: `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d`, plus the frozen candidate11 prompt insertion.

**Reject H4 and candidate11.** Failed final executions fall from 11/63 to 1/63, but false-covered decisions rise from 4 to 18 and baseline-correct positive controls regress. The unchanged diagnostic gates all fail. This does not resolve an output-only explanation or establish tutor correctness.

The only changed runtime factor is the CURRENT-TURN SCOPE addition to candidate08: procedure ordering, current evidence anchors and explanation/event consistency. These related clauses are a bundled change. Both arms retain the corrected 21 cases/98 targets, revised KPs, full history, handler, qwen3.5-flash settings, three repetitions and scoring rules. All 126 receipts exist, containing 410 real provider calls.

| Metric | Candidate08 | Candidate11 |
| --- | ---: | ---: |
| Provider calls | 217 | 193 |
| Failed final jobs / 63 | 11 | 1 |
| Provider audit outcomes marked invalid | 44 | 5 |
| Correct pooled points / 294 | 218 | 254 |
| Event/resulting-status accuracy | 74.15% | 86.39% |
| Pooled macro-F1 | 0.619425 | 0.619586 |
| False covered / missed covered | 4 / 13 | 18 / 11 |
| Execution-error points | 52 | 5 |
| Semantic errors / valid-output points | 24 / 242 | 35 / 289 |
| Fixed two-repetition ensemble macro-F1 | 0.588288 | 0.593071 |
| Fixed three-repetition ensemble macro-F1 | 0.569444 | 0.579167 |

All acceptance metrics retain errors. Conditional semantic-error rates (9.92% versus 12.11%) use different valid subsets and do not isolate semantic causation. The candidate's failed job is `cyber-report-and-support`, repetition 1, with `AI_OUTPUT_TRUNCATED`; its five error points are one failed job. Baseline has nine invalid-output and two truncated-output failed jobs.

Nine baseline-correct positive-control point decisions regress: four error points from the failed cyberbullying job and five semantic decisions. These include `account-sender-check` point1 in repetitions 1/2 becoming partial instead of covered, `phone-exposed-information` point1 repetition 2 advancing instead of remaining pending, and `cyber-report-and-support` point0 repetitions 2/3 becoming covered instead of remaining pending. Indices are zero-based. Full input-output pairs, provider audits and rows remain in the raw evidence.

The candidate fails macro-F1 > 0.90, zero false covered, complete validity and positive-control preservation. Labeled controls are present. The lower invalidity count alone does not establish that historical-anchor errors caused the improvement; mechanism-specific receipt review remains separate from H4's already-failed joint prediction.

Evidence: [report.json](raw/comparison-04/report.json), generated `2026-12-08T19:04:17.867Z`, SHA-256 `1f785a191f5efe194e87fc83f970d1c6c7321fe7fefbf6771d9955b750d74910`; frozen fingerprint `0cdd374789a8596517cc5d4e8de1f819703c00be6697aec8f45b0d6ecce2dcfc`. [experiment_log.md](experiment_log.md) records exact commands, candidate/input hashes, execution bounds and Iteration 4; [raw/manifest.json](raw/manifest.json) preserves the 129-file inventory.

The next planned diagnostic feeds the retained comparison-04 states into the normal tutor after freezing its exact source/settings. Candidate11 is not promoted. Pending-state replay and intercepted database persistence leave sequential behavior, hosted state, full production coverage, unseen cases, the covered-movie control and release acceptance open.
