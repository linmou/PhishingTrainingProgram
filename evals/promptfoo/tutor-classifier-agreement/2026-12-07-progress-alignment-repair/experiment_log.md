# Intent

Preserve the plan, source identities, execution evidence and interpretation limits for the production-case tutor progress diagnostic.

# Experiment: Production-case tutor progress repair with revised KPs

## Metadata

- Log status: iteration 1 completed; diagnostic gates failed; decision revise
- Created: 2026-12-08T02:39:57Z
- Updated: 2026-12-08T15:54:39Z
- Author or agent: Codex experiment-log-writer, recording the orchestrator's supplied plan
- Repository: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Initial source commit: 34877bdc745f5623c984decbb1b53a2d5f1659d6
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair
- Results address: [RESULTS.md](RESULTS.md), indexing original and corrected scores and [raw/manifest.json](raw/manifest.json)
- Timestamp note: the experiment directory retains its supplied 2026-12-07 name; the creation timestamp above is the writer's observed UTC clock.

## Research Questions

### RQ1: Does the latest PR132 classifier prompt correctly assess learner-owned evidence with the revised 33 KPs and produce progress usable by the normal tutor without false completion?

- Origin: New question
- Prior result motivating this question: Not applicable as a formally supplied prior-log result; known production failures are planned regression inputs.
- Answer criterion: majority-vote macro-F1 > 0.90 in every required partition; zero false coverage on known production failures; no ordinary correct-to-wrong regression; all calls valid. Required partition definitions and label schema are Unknown until the harness and independently labeled dataset are supplied and frozen before execution.
- Scope: a bounded paired diagnostic. Passing these criteria does not establish final release readiness or full-holdout acceptance. Usability by the normal tutor also requires the later ecological, stateful and tutor gates.

## Hypotheses

### H1 (addresses RQ1): The selected PR132 prompt reduces false coverage relative to the pre-PR132 production prompt while the revised KP inventory and learner inputs are held fixed.

- Expected observation: fewer false-covered cases with no loss of valid completion on positive controls, together with the stated partition, regression and valid-call criteria.
- Rejection observation: false coverage persists or a positive control loses valid completion; failure of the answer criteria prevents diagnostic acceptance.
- Status: preregistered

## Experiment Design

- Independent factor changed: classifier prompt, pre-PR132 production baseline versus selected candidate08 at exact PR132 head 6cd46daa9aea75042ef74db99b5896b5b78d322a. The baseline prompt's exact source revision and both prompt artifact hashes are Unknown; resolve and freeze them before calls.
- Factors held constant: revised 33-KP inventory, histories and learner inputs; qwen3.5-flash through the actual handler with three votes, temperature 0, max_tokens 2400, thinking off and JSON output. This comparison changes the classifier prompt, not the revised curriculum between arms.
- Data or inputs: production exports identified by SHA-256 5d3d7368e9f20f84e5c12b805cd939ec51795b1b9af438a6a12d364faef4de74 and 94b2f5728cf055c31d3e7f1a8c0096dc4d4b7c31b1f29611428a327624c84687. Exact local paths, selected-case manifest, revised inventory hash and partition assignments are Unknown; the harness freeze must supply them before execution. Independent GPT-6 Astra whole-KP labels are pending.
- Evaluation method: deterministic scoring against independent whole-KP gold, three repetitions; retain individual-call results and the supplied two-/three-vote ensemble views, with errors explicit. Exact ensemble aggregation, ties and invalid-call handling are Unknown pending the frozen scorer specification. Compute macro-F1 by required partition, false coverage on known failures, valid-completion positive controls and paired ordinary-case regressions. Preserve full model input-output pairs, votes and diagnostic errors with source/configuration hashes.
- Stopping rule: one paired diagnostic followed by evidence-directed refinement. No acceptance until full ecological, holdout, stateful and normal-tutor gates pass. Exact commands, run IDs, execution environment and artifact destinations remain to be supplied with the harness.
- Known confounders: revised curriculum makes historical replay counterfactual; an initial pending progress snapshot is not a longitudinal trajectory; selected exposed production cases are regression cases, not holdout evidence. Classifier-level correctness alone does not establish downstream tutor behavior.

## Execution Commands

Not supplied. Harness construction is pending. No experiment command has executed under this plan; exact commands, working directory, environment references and planned output paths must be recorded before running. Secrets will be represented only by variable or environment-file references.

### Command 1: Freeze the paired production regression diagnostic

- Status: Planned (added 2026-12-08T03:12:40Z)
- Timestamp: Not executed
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Environment: Not executed; planned existing provider configuration, actual classifier handler settings frozen as specified in PLAN.md. Exact runtime/environment-file reference remains to be recorded at execution.
- Exit status: Not executed
- Output or log: Not executed; intended raw/comparison-01/frozen.json beneath this experiment directory

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 63d01e5a1f8899193bb129812888627cc3904a04
```

### Command 2: Execute three repetitions per arm

- Status: Planned (added 2026-12-08T03:12:40Z)
- Timestamp: Not executed
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Environment: Not executed; frozen configuration from Command 1, without changing provider settings on failures
- Exit status: Not executed
- Output or log: Not executed; intended raw/comparison-01/ beneath this experiment directory

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --reps 3 --num-workers 2
```

### Command 3: Report whole-point diagnostic scores and errors

- Status: Planned (added 2026-12-08T03:12:40Z)
- Timestamp: Not executed
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Environment: Not executed; frozen inputs and deterministic scorer
- Exit status: Not executed
- Output or log: Not executed; intended raw/comparison-01/report.json beneath this experiment directory

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/report.json
```

## Results

At plan creation: not produced. Completed iteration 1 results are recorded below; downstream tutor evidence remains pending.

### Result 1 — Original frozen-reference diagnostic (H1/RQ1)

- Run status: completed, 126/126 jobs, no receipt reuse; run process exit 0 and original report process exit 0, supplied by the orchestrator. Process success does not mean valid classifier output or passing gates.
- Input: 21 production cases, 98 whole-KP targets, frozen input SHA-256 `f0af11bf69b632455730044ce1ac28348819e745b2b1fc2b9a184459a4d23443`; original distribution 81 no-event, 8 partial, 9 demonstrated.
- Configuration: `comparison-01`, fingerprint `c33f102ee1ad567cba4e871e64cc24f373ee28d813d29191d9066b4cca58715b`; both prompt arms, three repetitions, actual handler with three internal votes, fixed settings recorded above.
- Output and evidence: [original report](raw/comparison-01/report.json), [frozen input/configuration/source bundle](raw/comparison-01/frozen.json), and 126 per-case arm receipts under `raw/comparison-01/{baseline,candidate}/rep{1,2,3}/`. Each receipt retains complete requests, raw responses, parsed events, internal votes, handler outcome, before/after states and timestamps. These paths are the durable input-output pairs.
- Metrics: exact whole-point event accuracy; macro-F1 over the fixed three labels with invalid output retained in the denominator; false covered = predicted demonstrated when reference is not demonstrated; missed covered = reference demonstrated without a demonstrated prediction. Pooled denominators are 98 targets × 3 repetitions. The fixed three-repetition ensemble, rather than pooled F1, is the preregistered F1 gate view.

| Original reference view | Arm | Correct / total | Macro-F1 | False covered | Missed covered | Error point predictions |
| --- | --- | --- | --- | --- | --- | --- |
| Pooled | Baseline | 268/294 | 0.674327 | 20 | 1 | 0 |
| Pooled | Candidate | 222/294 | 0.585970 | 7 | 17 | 46 |
| Three-repetition ensemble | Baseline | 90/98 | 0.700455 | 7 | 0 | 0 |
| Three-repetition ensemble | Candidate | 63/98 | 0.482124 | 2 | 7 | 28 |

Observation: the candidate reduces false coverage but loses correct positive evidence and introduces invalid final outputs. Interpretation: H1's full prediction is not supported; fewer false-covered predictions alone cannot establish improved progress assessment. The original label defect described in Result 2 prevents relying on this reference version for acceptance.

### Result 2 — Corrected-reference sensitivity analysis (H1/RQ1)

- Run status: completed deterministic rescoring, no additional provider calls. [REFERENCE-CORRECTION.md](REFERENCE-CORRECTION.md) changes only `movie-publish-afterwards`, point index 1, from demonstrated understanding to initial signal. The source-only recheck was recorded at `2026-12-08T04:02:36Z`, after execution started and before it completed; the corrected analysis occurred after the run. It is not preregistered.
- Input/configuration: the same frozen requests, same 126 receipts and same predictions as Result 1; corrected reference distribution 81 no-event, 9 partial, 8 demonstrated. Existing nine positive-control case memberships are fixed, but the movie case is now a partial control. Corrected label-vector SHA-256 `457488b85662f34252be7b6f2d82eb58f976e42412a83d921262d76c019b87ec`.
- Output: [corrected report](raw/comparison-01/corrected-report.json), SHA-256 `b5495481ca9fa7d1425e617a7e5859a9a8f7737b2f24956091833cb45a4e9d68`. Metric definitions and input-output pair paths are unchanged from Result 1. The report retains individual receipt hashes, scorer hash, original-report hash, confusion matrices, per-class metrics, repetition scores, two-/three-repetition views and paired regressions.

| Corrected reference view | Arm | Correct / total | Macro-F1 | False covered | Missed covered | Error point predictions |
| --- | --- | --- | --- | --- | --- | --- |
| Pooled | Baseline | 265/294 | 0.645831 | 23 | 1 | 0 |
| Pooled | Candidate | 222/294 | 0.588352 | 7 | 14 | 46 |
| Three-repetition ensemble | Baseline | 89/98 | 0.670556 | 8 | 0 | 0 |
| Three-repetition ensemble | Candidate | 63/98 | 0.483345 | 2 | 6 | 28 |

Observation: corrected scoring preserves the failed verdict. Macro-F1 > 0.90, zero false covered, complete-valid-output and no-positive-control-regression gates all fail; `positive_controls_labeled` alone passes. For example, the `location-photo-check` positive point is baseline-correct but candidate `no_event` in all three repetitions; see `raw/comparison-01/candidate/rep1/location-photo-check.json` and corresponding baseline/rep2/rep3 receipts. Interpretation: revise the prompt and investigate output validity before advancing to broader acceptance. Corrected-reference rescoring reproduces the original report exactly when the original reference is restored, according to the executed scorer self-check.

### Result 3 — Execution validity and evidence inventory (H1/RQ1)

All 126 jobs completed and produced receipts. Baseline made 189 provider calls and had 0 failed final handler executions. Candidate made 217 provider calls including format retries and had 10 failed final handler executions: 8 `AI_OUTPUT_INVALID` and 2 `AI_OUTPUT_TRUNCATED`, all handler HTTP 502. Candidate provider audits contain 175 valid outputs, 38 invalid outputs ending with `stop`, and 4 truncated outputs ending with `length`. Four truncated provider outputs are distinct from two final truncated jobs. The ten failed jobs propagate to 46 pooled point errors; ensemble policy retains errors and produces 28 ensemble point errors. The report's errors are not a count of provider requests.

The raw evidence inventory is [raw/manifest.json](raw/manifest.json): 133 files, 25,228,205 bytes, inventory SHA-256 `e7ad59082b7bf79b1bb2bbbba8df2c0e20bd0adbc0d89353088b217e005c1329`. The hash covers sorted lines of each file's SHA-256, two spaces, decimal byte count, two spaces, relative path, and LF. Scope is the 130 comparison files plus original cases, corrected cases and label specification; disposable test folders and the manifest itself are excluded. The manifest records per-file hashes, local storage location, generation commands and run identifier. Original comparison evidence remains preserved; corrected cases `raw/cases-v2.json` (SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`) are an explicit future-run input, not a change to this run's frozen input.

Interpretation limits: these are real provider calls on counterfactual revised KPs and historical dialogue, with initially pending state. Database RPC was intercepted and resulting states came from the production reducer. Hosted persistence, full longitudinal learner trajectories, holdout accuracy and normal tutor responses were not measured by this diagnostic.

## Iterations

### Iteration 1 — 2026-12-08 completed comparison and corrected scoring

- Recorded: 2026-12-08T15:54:39Z. Hypothesis: H1; research question: RQ1.
- Source revision used: base `34877bdc745f5623c984decbb1b53a2d5f1659d6` plus then-uncommitted experiment files. The frozen source manifest identifies exact executed bytes, including `replay.cjs` SHA-256 `ca250addb4ad26db07c3efaf1e21951a60250f0c72219c48fbf97e3ad226bfb0`; this base commit alone is not a complete executable-source identity. The later commit containing this iteration is not yet known.
- Changed files/factors: experiment-local `replay.cjs`, `replay.test.cjs`, `cases.json`, `PLAN.md` and prepared `raw/cases.json` establish the bounded paired harness and reviewed dataset; the causal comparison changes only the prompt literal between baseline and candidate while revised KPs, requests and provider settings remain fixed. `rescore.cjs` and `REFERENCE-CORRECTION.md` introduce the disclosed post-run evaluation-label correction only. `RESULTS.md`, this log and the raw manifest record outcomes. Experiment-local `tutor-replay.cjs` and its tests prepare later evaluation and did not generate these classifier results.
- Commands: executed receipts for planned Commands 1–3 and additional Command 4 below. Results: 1–3 above.
- Decision: **revise**. The candidate lowers false coverage but fails all four behavioral/validity acceptance gates, including positive-control preservation, under both reference versions. H1 is not accepted.
- Revision note: preserve original frozen evidence and score versions; use corrected references explicitly in any next iteration. Separate semantic prompt repair from output-format validity and avoid attributing a reference correction to model improvement. Broader ecological, holdout, stateful, tutor and release gates remain open.

### Completed command receipts for Iteration 1

These append the executed facts to the earlier planned commands without changing their historical status at planning time. All commands use repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`, Node `v22.12.0`, and provider configuration loaded from the existing `tutor-system/.env` symlink to `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env`. Secret values are not recorded. The frozen endpoint/settings above apply to execution; scoring is local and makes no provider requests.

#### Command 1 execution — freeze inputs and runtime

- Status: Executed exactly as planned; exit 0, reported by the orchestrator.
- Timestamp evidence: frozen artifact `created_at` is `2026-12-08T03:59:43.838Z`; exact process start/end were not captured and are Unknown, recoverable only from the orchestrator's original execution transcript. Artifact creation is not a process-start claim.
- Output: `raw/comparison-01/frozen.json`, SHA-256 `1af9f1d9fa66d45420266382b4b5e0cec2008aac96d0b98c3d33e701419232b4`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 63d01e5a1f8899193bb129812888627cc3904a04
```

#### Command 2 execution — paired real classifier calls

- Status: Executed exactly as planned; exit 0, 126 completed jobs and no reuse, supplied by the orchestrator for session `84663`.
- Timestamp evidence: first job `started_at` `2026-12-08T03:59:52.566Z`; last job `completed_at` `2026-12-08T04:03:10.865Z`. First/last provider attempt timestamps are `2026-12-08T03:59:52.858Z` and `2026-12-08T04:03:10.864Z`. Exact process launch/exit timestamps are Unknown; these are observed receipt bounds.
- Output: `raw/comparison-01/run.json` and 63 receipts per arm under `baseline/` and `candidate/`; run-manifest SHA-256 `35fd468f95b30718eb0375ab158e70241e303be2ddf6bbc693a860cb2110beaf`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --reps 3 --num-workers 2
```

#### Command 3 execution — original reference report

- Status: Executed exactly as planned; exit 0, supplied by the orchestrator.
- Timestamp evidence: report `generated_at` `2026-12-08T04:03:27.660Z`; exact process start/end are Unknown and are not inferred from artifact time.
- Output: `raw/comparison-01/report.json`, SHA-256 `b31bfb21d27afe9cf2486256fec15b31c8ac5e4869bc2ebab1d5c8f997dca0ab`; missing receipts `[]`, diagnostic gate false.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/report.json
```

#### Command 4 — corrected-reference sensitivity report and scorer self-check

- Status: Executed; both commands exit 0, supplied by the scoring agent.
- Timestamp: scoring agent reports approximately `2026-12-08T15:50Z`–`2026-12-08T15:52Z`; exact process timestamps were not persisted and remain Unknown. The deterministic corrected report intentionally contains no inferred generation time.
- Purpose: score the same immutable predictions with the single adjudicated reference correction and verify reproduction of original scores. Source: `rescore.cjs`, SHA-256 `10dc84b4b3c1abb776f8c68e938c82f9c0d662088e2898e3367bc11b6717c1e9`.
- Outputs: `raw/comparison-01/corrected-report.json`, `raw/cases-v2.json`, and executed `--test` checks reported in [RESULTS.md](RESULTS.md). Provider calls: 0.

```bash
rtk node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/rescore.cjs
rtk node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/rescore.cjs --test
```

## Corrections And Deviations

### 2026-12-08T15:54:39Z — Completed-run provenance and reference correction

The previous canonical address `raw/comparison-01/` remains the original raw evidence location. The canonical index is now [RESULTS.md](RESULTS.md), with per-file provenance in [raw/manifest.json](raw/manifest.json). Earlier pending statements remain readable as historical records. The provider environment reference previously marked Unknown is now supplied and recorded in the completed command receipts.

The source-only movie reference correction was recorded during the run at `2026-12-08T04:02:36Z`; the corrected report was produced after completion without new provider calls. It changes the evaluator label and associated future-input reason, not the original frozen input, requests, provider responses, prompt, model, token budget or scoring formulas. Original and corrected scores are separately retained above. This correction changes baseline pooled correctness by three and reference-covered support by three pooled predictions; candidate correctness stays fixed because those three final executions were invalid. The correction does not resolve the candidate's failed gates.

### 2026-12-08T02:39:57Z — Authorized evaluator model substitution

The intended Claude Opus 5.5 evaluator is replaced by GPT-6 Astra under explicit user authorization. Independent whole-KP labeling remains pending. Record the actual labeling agents, effort, blinding, adjudication procedure and label hashes when supplied; these details are currently Unknown. The substitution changes the evaluator, not the qwen3.5-flash classifier under test. Preserve this evaluator identity in subsequent reports rather than attributing the labels to Opus.

## Analysis Notes

No execution observations yet. The plan identifies a prompt comparison under fixed revised KPs; any later inventory, gold, input, model or handler change must be recorded as a changed factor before interpreting differences.

### 2026-12-08T03:12:40Z — Pre-call specification and supporting verification

[PLAN.md](PLAN.md) now resolves the baseline and scoring definitions that were Unknown at plan creation. Baseline source is `63d01e5a1f8899193bb129812888627cc3904a04`; only that source's system-prompt literal replaces the candidate literal, with both arms using the same current runtime and evidence-message builders. Twenty-one production cases spanning all seven revised inventories have been prepared; independent labeling review is still ongoing. No live experiment calls have run.

For the pending-state diagnostic, the fixed macro-F1 class set is `no_event`, `initial_signal`, `demonstrated_understanding`. Required partition: `production_regression`, including positive controls. Report confusion matrices, per-class precision/recall/F1, macro-F1, false/missed covered and resulting-status accuracy using the production reducer. Zero-denominator scores are zero; disclose unsupported classes. Unexpected predictions and missing/invalid final outputs remain failures in the denominator.

Report each repetition, pooled results, and fixed two-/three-member ensembles across repetitions 1/2 and 1/2/3. Ties abstain and count as missed reference labels. These ensembles are distinct from each handler call's internal three votes, which remain separately recorded diagnostics. Strict gates are macro-F1 > 0.90, zero false covered across **all** cases, no baseline-correct positive-control regression, and no missing/invalid final outputs. This clarifies the initial plan's known-failure coverage wording before observing results; it does not relax a threshold.

Supporting checks reported by the orchestrator: 15/15 prompt/transition Jest checks passed and 4/4 mixed harness tests passed. Four legacy refinement tests are blocked by missing original `output/prompt-only-coverage-20261207/summary-reference.json`, despite a local link to historical refinement artifacts. Those four are not counted as passes. Exact check commands, timestamps and output logs were not supplied for a formal execution record; recover them from the orchestrator's execution evidence when recording an iteration. These supporting checks do not complete the diagnostic or final acceptance gates.

Three independent agents temporarily received 503 errors. At the user's request, the orchestrator retried by resuming the same agents without changing their models. Labeling/review remains pending; an availability retry is not an experiment result or evaluator substitution. The earlier historical notes and pending statuses are retained as recorded; this entry supplies the current pre-call specification.

### 2026-12-08T04:00:44Z — Frozen diagnostic started after independent review

The orchestrator reports that Command 1 completed exactly as planned, followed by Command 2 with three repetitions and two workers. The frozen artifact records its creation at `2026-12-08T03:59:43.838Z`, source base `34877bdc745f5623c984decbb1b53a2d5f1659d6`, and fingerprint `c33f102ee1ad567cba4e871e64cc24f373ee28d813d29191d9066b4cca58715b`. This artifact timestamp is not an inferred process start time. Execution working directory is the repository root stated for Commands 1 and 2; Node is `v22.12.0`. The run is ongoing in orchestrator session `84663`; exit status and exact process start time are not yet supplied. Formal completed-command and iteration records await the execution receipts and results.

The frozen input is `raw/cases.json`, SHA-256 `f0af11bf69b632455730044ce1ac28348819e745b2b1fc2b9a184459a4d23443`: 21 cases and 98 whole-KP targets. [REVIEW.md](REVIEW.md) clears this first diagnostic and records 9 passing harness tests using mocked provider responses. It confirms 81 `no_event`, 8 `initial_signal` and 9 `demonstrated_understanding` reference labels; nine positive controls span the seven inventories. The review identifies no remaining pre-run blocker. Its exact test execution timestamp and persisted process output remain Unknown; recover them from the reviewer if needed for a formal command record.

The real experiment uses `qwen3.5-flash` with the actual classifier handler, temperature 0, max_tokens 2400, thinking disabled, JSON output, three internal votes and at most two format attempts. Frozen transport settings are one transport attempt and a 90,000 ms timeout against `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`. The provider credential/environment-file reference remains Unknown pending the orchestrator's execution evidence. `qwen3.8-flash` is frozen for later tutor work; this run is the classifier comparison. Baseline source remains `63d01e5a1f8899193bb129812888627cc3904a04`. The independently checked prompt-literal SHA-256 values are baseline `7947df7f80cba5046dde8b3c849496ea64ba88fb22293256b2e2e7fe2933cf31` and candidate `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`.

The review clarifies that the macro-F1 acceptance threshold applies to the fixed three-repetition ensemble in each required partition. Individual repetitions, pooled predictions and the two-repetition ensemble are reported separately; an ensemble pass would not show that each standalone handler execution exceeded 0.90. This distinction must remain explicit when interpreting H1/RQ1. No score, acceptance decision or hypothesis verdict is recorded at this stage.

The canonical evidence address changes from `Not produced` to `raw/comparison-01/`, which contains [frozen.json](raw/comparison-01/frozen.json), [run.json](raw/comparison-01/run.json) and accumulating arm receipts. Historical statements above describe their recorded times; labeling and review are now complete for this diagnostic, while model execution and scoring remain in progress.

## Next Research Directions

### Direction 2: Can a shorter output instruction prevent invalid responses without changing evidence judgments?

- Motivating evidence: Result 3 finds 38 invalid and 4 truncated candidate provider outputs, yielding 10 failed final jobs; baseline has no invalid final jobs under the same token budget. This does not isolate explanation length as the cause.
- Proposed question: does an output-instruction-only candidate reduce invalid final executions while preserving or improving corrected-reference point judgments against candidate08?
- Factor to change: output explanation and exact evidence-ID instructions in one separately frozen prompt revision. This is a post-hoc research direction, not a demonstrated remedy or H1 support.
- Factors to hold constant: corrected 21-case input, revised KPs, semantic evidence rules, handler, qwen3.5-flash, token limit, temperature, transport, internal votes, repetitions and score definitions.
- Evaluation: paired real calls, final-invalid and provider truncation counts, corrected-reference macro-F1, false/missed covered, paired positive-control regressions, and unchanged strict gates. Freeze the exact proposal and commands before execution; no such new run is recorded here.
- Priority: first follow-up, to distinguish output-format failure from semantic assessment failure.

### Direction 1: Does measured classifier correctness yield usable progress in normal tutor trajectories?

- Motivating evidence: unresolved scope boundary of the planned diagnostic; initial pending snapshots do not establish stateful or tutor behavior.
- Factor to change: evaluation context, from bounded historical cases to ecological and stateful tutor journeys after diagnostic results justify advancement.
- Factors to hold constant: selected prompt artifact, revised curriculum, model and handler settings, and frozen interpretation of learner-owned evidence.
- Evaluation: full ecological, holdout, stateful and tutor gates, including false completion and preservation of ordinary valid completion. Exact gates must be specified before that evaluation.
- Priority: high after the paired diagnostic; necessary before acceptance, not evidence of success already obtained.
