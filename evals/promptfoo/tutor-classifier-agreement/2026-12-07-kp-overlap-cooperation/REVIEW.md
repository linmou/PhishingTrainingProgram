# Independent review of the resumed experiment

Intent: preserve the validity findings that limit interpretation of the completed simulation batch and the repairs to its analysis code.

Updated: 2026-12-07. Reviewed source baseline: `1d15ab18`, plus the resumed analysis changes. Reviewer: fresh GPT-6 Astra agent, high effort. The reviewer read the design, logs, code and aggregate audit; it did not see raw conversations or gold labels.

## Findings that govern interpretation

1. **Correctness remains provisional.** AND versus OR treatment of behavior alternatives, the three must-keep case judgments, owner calibration, and individual KP clause moves still require curriculum decisions. Report both scoring interpretations. A confidence interval containing zero does not establish non-inferiority; an acceptance margin must be decided before a confirmatory run.
2. **Declared consolidation is the measured stop.** The simulator stops on the instruction field, even when the visible response might request another learner answer. Independently code final visible actions. A new stop policy requires a new frozen run; the missing learner reply cannot be reconstructed from this batch.
3. **Retain failures in the cohort.** The 27 errors vary by arm. Conditional D1 and accuracy can change because different conversations reach consolidation. Report all scheduled outcomes, complete/premature consolidations and errors together, with failure sensitivity bounds.
4. **This is a synthetic stress test.** The persona cards specify styles and response tendencies; they do not implement the per-unit knowledge profiles promised by the original design. Concrete questions are partly favored by the simulator instructions. Low n-gram overlap does not validate learner realism or establish learning gains.
5. **H3 remains untested.** This batch compares baseline, K, C1 and C3. It has no isolated Q intervention or independent question-target labels. Reason-based target extraction is a teaching-intent proxy, and newly demonstrated units do not capture every repeated relevant answer.
6. **Uncertainty is exploratory.** There are three scenarios, five persona prompts, and three stochastic repetitions per arm. Matching repetition indices does not make generated histories identical-input pairs. Current matched, stratified bootstrap intervals describe this analysis convention; they do not establish generalization to other learners or scenarios.
7. **Keep evaluator cohorts distinct.** Layer A used Opus gold; Layer B uses owner-approved Astra gold. Same-family inter-rater agreement measures consistency, not external validity. The reviewer and scorer constructor also share a model family.

## Analysis repairs verified

- Scorer: corrected nested arm/key formats; strict cohort and message completeness; explicit failed-call denominators; null rates for unavailable measurements; separate actual-question annotations from reason proxies; arm-invariant unit coverage; paired exploratory bootstrap.
- Gold provenance: scorer now verifies the frozen gold inventory and every file hash, and records input hashes for A/B sensitivity reports. Merger preflights immutable outputs before writing; a rejected finalization cannot replace comparison artifacts.
- Audit: malformed provider output produces diagnostics instead of a crash. Blind exports require unique IDs and exact session-path coverage.

Classifier/tutor error and agreement rates are **KP-level outcomes against unit-derived gold**. The separate unit-coverage fraction uses individual meaning units. Neither should be mislabeled as a direct measure of learning.

## Acceptance still requires

Owner calibration and curriculum decisions; completed adjudication; failure-aware outcomes and final-action analysis; a prespecified uncertainty and non-inferiority rule; relevant behavior regressions and approved KP moves; then an untouched frozen holdout evaluation. The present screening batch cannot itself satisfy these conditions.
