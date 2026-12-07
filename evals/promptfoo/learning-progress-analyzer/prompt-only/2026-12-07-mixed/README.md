# Bounded mixed-sample refinement

Intent: detect ordinary-case regression while refining difficult coverage judgments without rerunning the complete suite.

Updated: 2026-12-07. Source baseline: `cf136d40290f560810bb1e5fa3ff704d7da62dd7`.

The user replaced the previous zero-case-regression goal with a sampled comparison and plateau stopping rule. The only runtime factor is `TRANSFER_ANALYSIS_SYSTEM_PROMPT`; handler, schema, sampling settings and original reference labels are fixed.

The sample is fixed before new model results: 30 difficult targets across 26 jobs, plus 20 previously passing normal targets across 20 jobs. A deterministic hash order selects complete pair/inventory/sequence groups. Hard strata combine expected event with candidate05 error type; normal strata use expected event and require original baseline and candidate01 correctness. The normal pool excludes all 59 hard targets. Source and selected IDs are in `output/prompt-only-mixed-20261207-v2/sample.json`.

Selection maximizes the mean of hard accuracy and normal accuracy (each weighted 50%). Two successive candidates gaining less than one percentage point over the best score establish plateau. Individual regressions are permitted and reported. The initial-call budget is 600: candidate05 adds 60 calls, each new candidate adds 138, final untouched 16 cases add 96 for baseline and selected prompt. Expected total is 432 for two candidates, at most 570 for three. Bounded format-repair calls are reported separately. A budget stop is not claimed as plateau.

Original baseline and candidate05 hard receipts are reused only after snapshot/settings/job/score checks; the execution path also validates exact inputs and propagated sequence state. Historical gates emitted by the reused runner are descriptive only. The new manifests pin the mixed selection policy and adapter/sample hashes.

Normal and hard event accuracy, macro-F1, false coverage and missed coverage are reported separately. Original-label results remain primary; sensitivity to two disputed inventory labels is reported separately. The final 16 unseen cases are evaluated once after selecting the prompt and are not used for tuning. This small development sample cannot establish population-wide non-regression or production acceptance.

Commands use `mixed.cjs prepare`, `freeze NAME`, `seal NAME`, `run NAME`, and `summary NAME`; candidate05 freeze takes `--c05`, then `reuse candidate-05` before sealing. Tests: `node --test evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.test.cjs`.

See [experiment_log.md](experiment_log.md) for hypotheses, exact commands, results and iteration decisions.

Candidate06 improved the balanced development score from candidate05's 81.67% to 87.5% (hard 22/30 → 24/30, normal 18/20 → 19/20). Candidate07's extra final-check paragraph reduced it to 85.83%. Candidate08's explicit evidence mapping scored 88.33% (hard23/30, normal20/20), a 0.83-point gain over candidate06, below the predeclared one-point meaningful-gain threshold. These two successive subthreshold trials establish the stopping-rule plateau. Final winner selection and untouched validation are recorded in the log.
