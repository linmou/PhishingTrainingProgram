# Bounded mixed-sample refinement

Intent: detect ordinary-case regression while refining difficult coverage judgments without rerunning the complete suite.

Updated: 2026-12-07. Documentation review baseline: `e632e4b4`. Source baseline: `cf136d40290f560810bb1e5fa3ff704d7da62dd7`. Selected prompt commit: `7b4ad03`.

## Audit conclusions

This table is the reading summary; linked records retain exact hashes and supporting details. Clear means the reviewed prompt, design or evidence is consistent with the experiment contract, not production acceptance.

| Review | Finding and resolution | Conclusion |
| --- | --- | --- |
| [Sampling](audit-sampling.json) | Verified 30 difficult and 20 ordinary targets, complete pairs/inventories/sequences, no overlap, and prior correctness of ordinary controls. | Clear; small selected sample, not representative production traffic. |
| [Candidate 06](audit-candidate06.json) | Ownership/scope rules and teaching examples grounded. Flagged output-length pressure and overfitting risk for measurement. | Clear to test; 24/30 difficult and 19/20 ordinary correct. |
| [Candidate 07](audit-candidate07.json) | Causal-completeness rule restricted to targets requesting a causal outcome; recognition/action-only tasks exempt. | Clear to test; added rule did not improve the balanced score. |
| [Candidate 08](audit-candidate08.json) | Caught blanket rejection of reported choices, which could reject learner endorsement. Qualified as **unendorsed** before execution. | Revised prompt clear to test; 23/30 difficult and 20/20 ordinary correct. |
| [Selection](audit-selection.json) | Highest balanced score chooses winner; separate one-point gain threshold governs plateau. | Selection and plateau follow declared rules; difficult-case F1 tradeoff remains visible. |
| [Final evidence](audit-final.json) | Recomputed 232 scores from 216 receipts without mismatches; verified 578 new calls and prompt-only runtime changes. Hash discrepancy was file bytes versus compact JSON. | Report verified. Unseen accuracy ties baseline at 14/16, with one new missed coverage; broad superiority not established. |

The [metrics](metrics.json) contain compact numerical results; the [experiment log](experiment_log.md) preserves chronology. Remaining sections explain design and interpretation without requiring every audit JSON to be opened.

The user replaced the previous zero-case-regression goal with a sampled comparison and plateau stopping rule. The only runtime factor is `TRANSFER_ANALYSIS_SYSTEM_PROMPT`; handler, schema, sampling settings and original reference labels are fixed.

The sample is fixed before new model results: 30 difficult targets across 26 jobs, plus 20 previously passing normal targets across 20 jobs. A deterministic hash order selects complete pair/inventory/sequence groups. Hard strata combine expected event with candidate05 error type; normal strata use expected event and require original baseline and candidate01 correctness. The normal pool excludes all 59 hard targets. Source and selected IDs are in `output/prompt-only-mixed-20261207-v2/sample.json`.

Selection maximizes the mean of hard accuracy and normal accuracy (each weighted 50%). Two successive candidates gaining less than one percentage point over the best score establish plateau. Individual regressions are permitted and reported. The initial-call budget is 600: candidate05 adds 60 calls, each new candidate adds 138, final untouched 16 cases add 96 for baseline and selected prompt. Expected total is 432 for two candidates, at most 570 for three. Bounded format-repair calls are reported separately. A budget stop is not claimed as plateau.

Original baseline and candidate05 hard receipts are reused only after snapshot/settings/job/score checks; the execution path also validates exact inputs and propagated sequence state. Historical gates emitted by the reused runner are descriptive only. The new manifests pin the mixed selection policy and adapter/sample hashes.

Normal and hard event accuracy, macro-F1, false coverage and missed coverage are reported separately. Original-label results remain primary; sensitivity to two disputed inventory labels is reported separately. The final 16 unseen cases are evaluated once after selecting the prompt and are not used for tuning. This small development sample cannot establish population-wide non-regression or production acceptance.

Commands use `mixed.cjs prepare`, `freeze NAME`, `seal NAME`, `run NAME`, and `summary NAME`; candidate05 freeze takes `--c05`, then `reuse candidate-05` before sealing. Tests: `node --test evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.test.cjs`.

See [experiment_log.md](experiment_log.md) for hypotheses, exact commands, results and iteration decisions.

Candidate06 improved the balanced development score from candidate05's 81.67% to 87.5% (hard 22/30 → 24/30, normal 18/20 → 19/20). Candidate07's extra final-check paragraph reduced it to 85.83%. Candidate08's explicit evidence mapping scored 88.33% (hard23/30, normal20/20), a 0.83-point gain over candidate06, below the predeclared one-point meaningful-gain threshold. These two successive subthreshold trials establish the stopping-rule plateau. Final winner selection and untouched validation are recorded in the log.

## Final result

Candidate08 was selected by the declared highest balanced accuracy. The one-point threshold determines when to stop, not which numerical winner to select. It retains all20 normal cases, but is not uniformly better than candidate06: both have43/50 correct overall; hard accuracy falls24/30→23/30 and hard macro-F1 falls0.810→0.706. Mixed false coverage falls4→1 while missed coverage rises2→3.

| Fixed sample | Original baseline | Candidate05 | Selected candidate08 |
| --- | ---: | ---: | ---: |
| Hard correct | 18/30 | 22/30 | 23/30 |
| Normal correct | 20/20 | 18/20 | 20/20 |
| Balanced accuracy | 80.00% | 81.67% | 88.33% |
| False covered | 6 | 4 | 1 |
| Missed covered | 5 | 3 | 3 |

The untouched final16 produce **14/16 correct for both original baseline and selected prompt**, macro-F1 0.878→0.904, false coverage1→1 and missed coverage0→1. The candidate fixes one repair/transfer error but regresses one valid alternative behavior to partial credit. Both still falsely credit a behavior-only reply when observation is required. This is no demonstrated unseen accuracy improvement, and the coverage bug is not eliminated. No further tuning used the holdout.

The phase used **578 new qwen3.5-flash calls:570 initial plus8 format repairs**, and zero new judge calls.81 historical candidate05 calls were reused separately. All final handler records were valid. Four mixed-harness tests, four existing refinement-harness tests and15 focused prompt/transition tests passed. The first focused Jest launch lacked `OAI_MODEL`; the successful rerun explicitly supplied the existing `qwen3.5-flash` setting.

Original reference labels remain primary. Changing only the two independently flagged inventory labels in an offline sensitivity check preserves the selected ordering: candidate08 balanced86.67%, candidate06 85.83%, baseline78.33%. Full raw inputs/outputs and frozen snapshots remain under `output/prompt-only-mixed-20261207-v2/`; [metrics.json](metrics.json) and the log preserve compact results and provenance. PR132 remains a draft; this experiment is complete, deployment acceptance is not established.
