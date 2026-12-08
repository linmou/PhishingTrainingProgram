# Intent

Record a fixed mixed-sample prompt experiment, its cost limits, evidence, and plateau decision without requiring perfect case retention.

# Experiment: Coverage refinement with normal-case retention

## Metadata

- Log status: completed sampled experiment; development plateau reached, untouched validation inconclusive for generalization.
- Created: 2026-12-07T23:43:39Z.
- Updated: 2026-12-07T23:55:10Z.
- Author or agent: Codex mixed-refinement runner; experiment-log-writer owns this log.
- Repository and working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`.
- Initial source commit: `cf136d40290f560810bb1e5fa3ff704d7da62dd7`.
- Branch: `fix/classifier-covered-prompt`.
- Results address: `output/prompt-only-mixed-20261207-v2/`; candidate directories contain frozen inputs, full generation receipts, execution records, and summaries. Prior planned address: Not produced.

## Research Questions

### RQ1: Does prompt refinement improve difficult cases while retaining normal-case accuracy, stopping at measured plateau?

- Origin: Derived from [the previous refinement log](../2026-12-07-refinement/experiment_log.md).
- Prior result motivating this question: Candidate 05 achieved 48/59 correct difficult-set events, with five false-covered and four missed-covered decisions. Repeated failure-focused tuning may regress previously passing cases. The user now permits individual regressions, requests a small ordinary-case sample to limit costs, and asks to stop at plateau.
- Answer criterion: Compare fixed difficult and normal strata under the same classifier settings; report accuracy, macro-F1, false coverage, and missed coverage separately. Select by equal-weight stratum accuracy and validate the frozen winner once on 16 untouched cases. This sampled experiment does not establish full release acceptance.

## Hypotheses

### H1 (addresses RQ1): General scope and evidence-ownership distinctions improve difficult decisions without broad loss on normal examples.

- Expected observation: At least 0.01 improvement over the best prior candidate in equal-weight hard/normal event accuracy, with transparent per-stratum error counts.
- Rejection observation: The candidate fails to improve that balanced score; ordinary-case deterioration remains visible even if difficult performance improves.
- Status: preregistered for the new mixed runs; earlier development results informed prompt design and sample strata.

## Experiment Design

- Independent factor changed: Only `TRANSFER_ANALYSIS_SYSTEM_PROMPT` in `tutor-system/src/services/learningAnalysisPrompt.ts`. Candidate 06 prompt-file SHA256: `ba6fc84fda1171b05955157f31fa2e08e43e8a4f3bc58054fc11a138ad47b899`. Candidate 05 is the measured comparator.
- Factors held constant: Actual handler and three-member majority, existing bounded format repair, `qwen3.5-flash`, temperature 0, `max_tokens` 2400, thinking disabled, JSON-object output, four workers, and original reference labels. Credentials come from the main checkout's `tutor-system/.env`; no secret values are recorded.
- Data or inputs: Original frozen inputs at `output/prompt-only-coverage-20261207/frozen.json`. Fixed selection at `output/prompt-only-mixed-20261207-v2/sample.json`: 30 difficult targets in 26 message jobs and 20 normal targets in 20 jobs. Seed: `mixed-normal-v1`.
- Difficult selection: Deterministic hash ordering, stratified by expected event and Candidate 05 error class, capped at 30 targets while retaining complete paired, inventory, and sequence groups.
- Normal selection: Deterministic hash ordering by expected-event strata, capped at 20 targets; all selected cases were valid and event/state/route correct for original baseline and Candidate 01. They exclude the entire original 59-target difficult set. Complete dependent groups remain intact.
- Reuse policy: Immutable original baseline receipts; compatible Candidate 05 difficult receipts reused after input, prompt, configuration, and score verification. Candidate 05 needs 60 new normal-case calls. Each new mixed candidate needs 138 initial calls. Final untouched 16 cases receive both baseline and winner, requiring 96 initial calls.
- Evaluation method: Equal-weight mean of hard and normal exact-event accuracy, with separate stratum macro-F1, false-covered and missed-covered counts and case-level changes. Original labels remain primary; an offline sensitivity analysis may report the two known inventory-label defects separately without rewriting original scores.
- Stopping rule: Two consecutive candidate trials without at least 0.01 improvement over the best balanced accuracy constitute plateau. Stop after at most 600 initial provider calls for this phase; report budget exhaustion separately if plateau is not reached. Two candidate trials plus comparator and holdout calls total 432; a third totals 570. Existing bounded format-repair calls are additional and reported separately. Stop repeated provider failures. Freeze the winner before the untouched holdout run; do not tune after inspecting holdout results.
- Known confounders: Agent-authored reference labels, reused stochastic baseline and comparator draws, small normal sample, dependent inventory cases, and prior development exposure. A small sample cannot guarantee absence of regression or population-level generalization.

## Execution Commands

### Command 1: Fill missing Candidate 05 normal comparator receipts

- Status: Planned.
- Timestamp, exit status, and output: Not executed.
- Working directory: repository above.
- Environment: existing main-checkout `tutor-system/.env`, frozen model settings above.

```bash
rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.cjs run candidate-05
```

### Command 2: Evaluate Candidate 06 on the frozen mixed sample

- Status: Planned.
- Timestamp, exit status, and output: Not executed.
- Working directory and environment: same as Command 1.

```bash
rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.cjs run candidate-06
```

## Results

### Result 1: Candidate 06 improves the balanced development score

- Informs: RQ1/H1.
- Run status: completed; all records valid in both runs.
- Input: Fixed 30 hard and 20 normal targets from `output/prompt-only-mixed-20261207-v2/sample.json`; 46 jobs per complete candidate.
- Configuration: Candidate 05 comparator and Candidate 06 prompt; original baseline and reference labels unchanged. Actual three-member handler and settings from the design above.
- Output: `candidate-05/mixed-summary.json` and `candidate-06/mixed-summary.json` under the results address.
- Metric definition: Exact-event accuracy per stratum; balanced score is the arithmetic mean of the two stratum accuracies. Macro-F1 applies to classification-eligible rows, excluding propagated sequence steps. False and missed coverage are distinct counts.

| Arm | Hard correct | Normal correct | Balanced accuracy | Hard / normal macro-F1 | Hard / normal false coverage | Hard / normal missed coverage |
| --- | --- | --- | --- | --- | --- | --- |
| Original baseline | 18/30 | 20/20 | 0.800000 | 0.415271 / 1.000000 | 6 / 0 | 5 / 0 |
| Candidate 05 | 22/30 | 18/20 | 0.816667 | 0.495370 / 0.887302 | 3 / 1 | 3 / 0 |
| Candidate 06 | 24/30 | 19/20 | 0.875000 | 0.809954 / 0.953846 | 3 / 1 | 2 / 0 |

- Observation: Candidate 06 improves the equal-weight score by 0.058333 over Candidate 05, improving both sampled strata. One normal-case false coverage remains (`D03`), and `focused_F06` regresses from Candidate 05. Remaining difficult errors are `E08`, `E11`, `af86353_N05`, `af86353_NH03`, `focused_F06`, and `inventory_REAL-9-KP4` under original labels.
- Interpretation: Supports H1 on this development sample, without establishing generalization or zero regression. Plateau counter resets to zero.
- Calls: 198 new provider calls (60 comparator normal calls plus 138 Candidate 06 calls), with no new repairs. Candidate 05 also reused 81 historical calls, including three historical repair calls; these are not new spending.
- Representative input/output evidence: Each candidate's `generations/` retains all inputs, provider responses, and applied events. `candidate--D03.json` and `candidate--focused_F06.json` preserve regression evidence; `candidate--D08.json` and `candidate--propagated_S05.json` preserve transfer-decision differences.
- Summary SHA256: Candidate 05 `1fce673221afbdf99850904837b5fe0772508189c142f5160905be871823fc91`; Candidate 06 `c33c9d7becd3484a0888ed6da9ab434e714e5d585aa4c89d79d32469aa1438ff`.
- Raw artifact inventory at logging: Candidate 05 has 50 files, 6,505,927 bytes; Candidate 06 has 50 files, 6,972,478 bytes. SHA256 of JSON-serialized sorted `{path,bytes,sha256}` inventories: `c0cff3b41f8f3328259ee62e7c6cc33a2fc75156934a69091a63a16bcb6b7375` and `8e7c6c8c18a51b6f58f5345458edd342f081199d5da8ebc630e76184bca4aa6a`, respectively. Generation commands are Commands 1 and 2; run IDs are `candidate-05` and `candidate-06`.

## Iterations

### Iteration 4: 2026-12-07T23:55:10Z — frozen winner validation

- Hypothesis: H1. Candidate 08 winner selection was frozen at 2026-12-07T23:54:02.453Z before holdout calls; source commit `7b4ad03d7b738a7d2010b71d396dd416a9c0d395`. Prompt unchanged; only final validation inputs changed to the 16 untouched cases.
- Executed command: `rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/final-validation.cjs run`, 2026-12-07T23:54:02.895Z to 23:54:18.707Z, exit 0. Same working directory and model environment. Evidence: `output/prompt-only-mixed-20261207-v2/final-holdout/` execution record and generation receipts.
- Result 4 (H1): all final records valid; baseline and winner each 14/16 exact events. Macro-F1 0.877949 → 0.904444; false coverage 1 → 1; missed coverage 0 → 1. `FH2_12` improves repair-versus-transfer classification; `FH2_06` regresses from complete coverage to initial signal for an allowed alternative behavior. Both arms falsely cover `FH2_08`, where behavior lacks the required observation. Full input/output pairs remain in `final-holdout/generations/`; compact metrics in [metrics.json](metrics.json), full report `output/prompt-only-mixed-20261207-v2/final-report.json` (file SHA256 `ea159e7f17f23e1b1b934b32c0507da9dd9bac544ac13cce6b1443a6cd6c740f`).
- Decision: inconclusive for generalization; experiment complete at development plateau, with no post-holdout tuning. Untouched accuracy does not improve and the false-coverage defect remains. This is evidence for a draft PR, not merge or deployment acceptance.
- Costs: 96 new holdout calls with no repairs. Complete phase: 578 new calls = 570 initial + eight format repairs; zero new judge calls. The 81 historical Candidate 05 calls reused earlier are counted separately.
- Offline label sensitivity: changing only inventory REAL-9 KP3/KP4 to initial signal yields balanced scores baseline 0.783333, Candidate 06 0.858333, Candidate 08 0.866667. Winner ranking remains unchanged. Original labels and primary scores are preserved.
- Validation reported by runner: selection/cache tests 4/4, reused refinement tests 4/4, focused Jest 15/15. The first Jest invocation failed because `OAI_MODEL` was missing; the explicit `OAI_MODEL=qwen3.5-flash` rerun passed. Exact commands/timestamps for these verification runs are not supplied here; use the runner's validation artifacts to reproduce them.
- Raw final validation artifacts: run `final-holdout`, 35 files, 3,977,260 bytes; SHA256 of sorted `{path,bytes,sha256}` inventory JSON `b4cb1226cba6b792aca3857fc2d369ee592477797a625b996b1bb0ed0e0eba36`. Generation command is above.

### Iteration 3: 2026-12-07T23:53:06Z

- Hypothesis: H1; Candidate 08 preregistration and audit correction are preserved below.
- Source commit: `249201a67303ded8319b75eb232eba554d7e54a6`, with revised output evidence mapping. Prompt-file SHA256 `5a7596212b168e2a61d431e5b4c5d653b475da1f912d53c141e098b2d3c613fe`.
- Command: modified during execution from the original `candidate-08` suffix to the preregistered reviewed variant: `rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.cjs run candidate-08-reviewed`. Reason: independent pre-call audit added the qualifier “unendorsed”; original uncalled freeze preserved. Executed 2026-12-07T23:51:58.188Z to 23:52:30.236Z, exit 0, same working directory and environment. Execution record: `candidate-08-reviewed/execution-1796687550236.json` under Results address.
- Result 3 (H1): complete and all records valid on unchanged fixed inputs and original labels. Hard 23/30, normal 20/20; balanced accuracy 0.883333 versus Candidate 06 at 0.875000. Gain 0.008333 is below the preregistered 0.01 threshold. Hard/normal macro-F1 0.706232493/1.000000; false coverage 1/0; missed coverage 3/0. Metrics and complete input/output evidence: `candidate-08-reviewed/mixed-summary.json` and `generations/`.
- Observation: Both Candidates 06 and 08 have 43/50 exact events; Candidate 08 trades one difficult correct decision for one normal correct decision. Its numerical balanced score is slightly higher, but the second consecutive subthreshold trial meets the declared plateau rule.
- Calls: 140 new = 138 initial plus two format repairs; no truncation. Cumulative new calls: 482.
- Decision: inconclusive for meaningful improvement; end development at measured plateau. Select Candidate 08 under the frozen rule to maximize balanced accuracy; the 0.01 threshold governs resetting the plateau counter, not selecting the numerical best. Earlier shorthand about retaining Candidate 06 was imprecise, not a change to the frozen criterion. No holdout result is claimed yet.
- Selection tradeoff versus Candidate 06: both 43/50 exact events; hard macro-F1 declines from 0.809954 to 0.706232, normal correct rises from 19 to 20, total false coverage declines from four to one, and total missed coverage rises from two to three. Selection does not mean every metric improved.
- Artifacts: run `candidate-08-reviewed`, 50 files, 7,136,566 bytes. SHA256 of sorted `{path,bytes,sha256}` inventory JSON: `9681a7e0cb8fde917f99efbd0e650d89a8373ba69af238c0b8d8d0a73db0d39b`. Generation command is above.

### Iteration 2: 2026-12-07T23:49:24Z

- Hypothesis: H1; Candidate 07 pre-run rationale is preserved in Analysis Notes.
- Source commit: `7b5e747bf438a6e046ffe801e9ec8c5569e9624a`, with the single pre-OUTPUT paragraph described below. Prompt SHA256: `d390e48f49ca41ae478ef80c78ce219beaa7afad1f1c1042bf8b6cdc8641c7cd`.
- Command executed as planned: `rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.cjs run candidate-07`; 2026-12-07T23:48:14.077Z to 23:48:46.535Z; exit 0. Same working directory, environment, model settings, and 46 jobs as Iteration 1. Execution evidence is in `candidate-07/execution-1796687326535.json` under Results address.
- Result 2 (informs H1): complete and all final records valid. Fixed inputs and original labels unchanged. Hard 23/30, normal 19/20; balanced accuracy 0.858333 versus best Candidate 06 at 0.875000. Hard/normal macro-F1 0.780357/0.953846; false coverage 2/1; missed coverage 4/0. Full metrics and input/output pairs: `candidate-07/mixed-summary.json` and `candidate-07/generations/`.
- Observation: The quoted-choice error `af86353_NH03` is corrected, but `E05` and `propagated_S05` regress. Under original labels, inventory KP3 is now missed while KP4 is correct, the reverse of Candidate 06. These outcomes do not change the primary labels.
- Calls: 144 new = 138 initial plus six bounded format repairs on `S03` and `propagated_S03`. All finish reasons were stop; no token truncation was reported. Cumulative new calls: 342.
- Decision: reject Candidate 07 as the winner; retain Candidate 06. Its lower balanced score produces the first consecutive non-improvement.
- Artifacts: run ID `candidate-07`, 50 files and 7,425,267 bytes under `output/prompt-only-mixed-20261207-v2/candidate-07/`. SHA256 of the sorted `{path,bytes,sha256}` inventory JSON: `2bd0a8419bee9bf2a72aae223feef0925e93a738eeef24d9d00cc3b313f05457`. Generation command is the executed command above.
- Next hypothesis, not yet executed: Candidate 08 will remove the ineffective added paragraph and tighten the existing output evidence mapping instead. Explicit requirement-to-owned-quote-or-missing mapping may apply the evidence rules more reliably than redundant broad reminders. Other factors remain fixed.

### Iteration 1: 2026-12-07T23:46:11Z

- Hypothesis: H1.
- Source commit: `cf136d40290f560810bb1e5fa3ff704d7da62dd7`, with uncommitted Candidate 06 prompt and mixed adapter.
- Changed files and factors: `learningAnalysisPrompt.ts` prompt literal clarifies that tutor questions cannot add tasks, evidence ownership follows `user_id`, and analogies distinguish observation/action and transfer. `2026-12-07-mixed/mixed.cjs` introduces fixed sampled evaluation and verified receipt reuse; these are experiment factors, not deployed classifier logic.
- Command 1 executed as planned: 2026-12-07T23:44:39.348Z to 23:44:51.347Z, exit 0. Environment and working directory as above; Node 25.9.0, four workers. Evidence: `candidate-05/execution-1796687091347.json`; frozen manifest object SHA256 `9dac783ee48724461f2d54befb126d80ad4763a0155c795f423f3638c0fc79f9`.
- Command 2 executed as planned: 2026-12-07T23:44:40.609Z to 23:45:11.553Z, exit 0. Same environment. Evidence: `candidate-06/execution-1796687111553.json`; frozen manifest object SHA256 `73fa24c89d2d248b221298d04ae63a421a56d3c83a00d4ab65195f1381644961`.
- Results: Result 1.
- Decision: support; Candidate 06 exceeds Candidate 05 by 5.833 percentage points in the declared balanced score and improves both strata.
- Verification reported by runner: four adapter tests passed with `rtk proxy node --test evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.test.cjs`. Exact test timestamp and durable output path were not supplied; recover from runner verification records before treating this as a fully reproducible test-command record.
- Revision note: Next planned Candidate 07 adds a minimal final check for evidence ownership and completeness of explicitly required causal explanations, without adding requirements to recognition-only targets. This next candidate is not yet a measured result.

## Corrections And Deviations

- Candidate 08 pre-call audit correction: the independent auditor identified that blanket exclusion of quoted choices could reject an explicitly endorsed choice. The prompt now excludes **unendorsed** quoted choices. Revised prompt-file SHA256: `5a7596212b168e2a61d431e5b4c5d653b475da1f912d53c141e098b2d3c613fe`; final frozen manifest hash: `3be8c054fb9ea6b264b6388341b7212a2a7009eee5b75d2a8c1ed6f0a670e997`. The original `candidate-08` freeze remains preserved and uncalled. Planned command changes to `rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.cjs run candidate-08-reviewed`, for the new run directory. No outcomes were available when this correction was recorded; revised audit is pending before launch.
- 2026-12-07T23:43:39Z: An offline selection retaining all 59 difficult targets was superseded before any new candidate calls by the 30-target difficult sample to reduce cost. The superseded preparation is preserved at `output/prompt-only-mixed-20261207/`; active selection is the `-v2` directory.
- The user's latest direction supersedes the earlier zero-case-regression and mandatory-full-suite research criteria. Prior results and their historical verdicts remain unchanged.

## Analysis Notes

- 2026-12-07T23:50:36Z: Candidate 07 committed as `249201a67303ded8319b75eb232eba554d7e54a6`. Candidate 08 is preregistered under H1 before outcomes: revert Candidate 07's paragraph and minimally revise existing OUTPUT guidance to map each requirement to an owned learner quote or missing evidence, then select the event. Observation and behavior remain separate; tutor statements and another person's choice cannot supply learner evidence. Schema and 150-word total explanation cap remain fixed. Hypothesis: short explicit evidence extraction mitigates misattribution more effectively than an extra checklist. Prompt-file SHA256 `5f62cdb2eff1c14580d2c60ae6378105d41cd5b5ee2a0dd85d22a53f7aadb568`. Planned command: `rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.cjs run candidate-08`; same environment and working directory, 138 initial calls, not executed at this entry. Independent audit is pending. This is the last candidate within the 600-initial-call budget: no gain of at least 0.01 over 0.875 means two consecutive non-improvements and plateau; a gain means a budget stop rather than a plateau claim.
- 2026-12-07T23:47:53Z: Iteration 1 is committed as `7b5e747bf438a6e046ffe801e9ec8c5569e9624a`.
- Candidate 07 preregistered continuation of H1: the hypothesis is that remaining Candidate 06 errors reflect failure to apply the evidence distinctions when selecting the final event. One paragraph before OUTPUT checks learner ownership of each required component, rejects status itself and tutor statements as evidence, distinguishes unendorsed quotations and related-but-different actions, and checks causal outcomes only when explicitly requested. Recognition/action-only targets acquire no added explanation requirement; complete pending evidence remains eligible for demonstrated understanding.
- Candidate 07 source commit: `7b5e747bf438a6e046ffe801e9ec8c5569e9624a`, with this prompt change. Prompt-file SHA256: `d390e48f49ca41ae478ef80c78ce219beaa7afad1f1c1042bf8b6cdc8641c7cd`. Frozen manifest at `output/prompt-only-mixed-20261207-v2/candidate-07/frozen.json`, supplied manifest hash `84d613235a03e1318cce440a739121b63d491b76980fbfe4b276f4fcbab0a8e0`.
- Candidate 07 planned command: `rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-mixed/mixed.cjs run candidate-07`. Same working directory, environment, inputs, labels, and settings; 138 initial calls. Timestamp, exit status, and output: Not executed. Launch follows independent audit; no Candidate 07 outcomes were available when this hypothesis was recorded.

## Next Research Directions

### Direction 2: Can a future independently designed evaluation distinguish genuine all-field coverage improvements from development-set fitting?

- Motivating evidence: Result 4 shows equal untouched accuracy, one shared false-coverage failure, and one new missed-coverage decision despite improved mixed development performance.
- Factor to change: Future evaluation inputs and independently reviewed labels; do not tune on the now-exposed holdout.
- Factors to hold constant: Selected prompt, model settings, actual majority handler, and evidence ownership policy when measuring it.
- Evaluation: A separately authorized fresh sample contrasting behavior-only evidence with complete observation/behavior evidence and explicit alternative actions. Report both error directions and ordinary-case retention.
- Priority: High for any later generalization claim; no further experiment is launched by this record.

### Direction 1: Does the frozen best prompt retain gains on untouched examples?

- Motivating evidence: Failure-focused development can overfit; the new normal sample is also development data once inspected.
- Factor to change: Evaluation inputs only, after winner selection.
- Factors to hold constant: Frozen winner and original baseline prompts, classifier configuration, handler, and reference policy.
- Evaluation: One final paired baseline/winner run on the 16 independently authored, previously unviewed cases; no subsequent tuning against these results.
- Priority: Completed once in Result 4; accuracy gain was not established, and sample limitations remain explicit.
