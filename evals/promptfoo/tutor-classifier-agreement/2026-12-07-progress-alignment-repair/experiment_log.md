# Intent

Preserve the plan, source identities, execution evidence and interpretation limits for the production-case tutor progress diagnostic.

# Experiment: Production-case tutor progress repair with revised KPs

## Metadata

- Log status: iteration 4 complete; H4 rejected; candidate11 not promoted; tutor diagnostic planned
- Created: 2026-12-08T02:39:57Z
- Updated: 2026-12-08T19:05:16Z
- Author or agent: Codex experiment-log-writer, recording the orchestrator's supplied plan
- Repository: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Initial source commit: 34877bdc745f5623c984decbb1b53a2d5f1659d6
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair
- Results address: [raw/manifest.json](raw/manifest.json), indexing comparison-01 through comparison-04 immutable evidence; readable reports include [RESULTS.md](RESULTS.md), [COMPARISON-02.md](COMPARISON-02.md), [COMPARISON-03.md](COMPARISON-03.md) and [COMPARISON-04.md](COMPARISON-04.md)
- Timestamp note: the experiment directory retains its supplied 2026-12-07 name; the creation timestamp above is the writer's observed UTC clock.

## Research Questions

### RQ4: Does assessing current-turn scope before history reduce unsupported updates and invalid historical anchors?

- Origin: Derived from [Result 5](experiment_log.md#result-5--candidate10-semantic-instruction-comparison-local-h3rq3) and [CANDIDATE-11.md](CANDIDATE-11.md). Repeated unrelated-history updates and historical evidence IDs motivate a procedure-order clarification; candidate09 and candidate10 remain rejected.
- Answer criterion: test H4 against concurrent candidate08, preserving all diagnostic and broader acceptance gates.

### RQ3: Does item-specific interpretation of contextual learner evidence improve candidate08's semantic assessment?

- Origin: Derived from [this log's Result 4](experiment_log.md#result-4--candidate09-output-only-comparison-h2rq2) and the case review in [COMPARISON-02.md](COMPARISON-02.md). Candidate09 reduced invalidity but increased false coverage; candidate08 retains contextual, attribution and required-component errors.
- Answer criterion: test H3 on corrected cases with a concurrent candidate08 comparator, retaining every strict diagnostic gate and broader acceptance requirement. This is a new semantic-instruction comparison, not continuation with candidate09 as an accepted parent.

### RQ2: Does changing only candidate08's output-instruction paragraph improve response validity while preserving whole-KP assessment?

- Origin: Derived from [this experiment log, Iteration 1](experiment_log.md#iteration-1--2026-12-08-completed-comparison-and-corrected-scoring).
- Prior result: candidate08 produced 10/63 failed final executions and 46/294 point errors, including invalid evidence identifiers and truncation; its corrected pooled false coverage was 7/294 and three-repetition ensemble macro-F1 was 0.483345.
- Answer criterion: test H2 using the paired comparison below. Diagnostic acceptance still requires three-repetition ensemble macro-F1 > 0.90 in each required partition, zero false covered across all cases, no baseline-correct positive-control regression and all outputs valid. Full ecological, holdout, stateful, tutor and release acceptance remain separate.

### RQ1: Does the latest PR132 classifier prompt correctly assess learner-owned evidence with the revised 33 KPs and produce progress usable by the normal tutor without false completion?

- Origin: New question
- Prior result motivating this question: Not applicable as a formally supplied prior-log result; known production failures are planned regression inputs.
- Answer criterion: majority-vote macro-F1 > 0.90 in every required partition; zero false coverage on known production failures; no ordinary correct-to-wrong regression; all calls valid. Required partition definitions and label schema are Unknown until the harness and independently labeled dataset are supplied and frozen before execution.
- Scope: a bounded paired diagnostic. Passing these criteria does not establish final release readiness or full-holdout acceptance. Usability by the normal tutor also requires the later ecological, stateful and tutor gates.

## Hypotheses

### H4 (addresses RQ4): Current-turn-first assessment reduces history-only invalid events without semantic regression

- Prediction: candidate11 produces fewer invalid events anchored only in history and fewer unsupported current updates than concurrent candidate08, without increased false coverage or baseline-correct positive-control regression.
- Expected observation: fewer historical-ID/quote validation failures in retained provider audits and fewer source-reviewed updates unsupported by the current message, with no worse false coverage or positive-control preservation. Review actual receipts for semantic history-only attribution; total invalid counts alone cannot establish that mechanism.
- Rejection observation: the predicted failure type does not decrease, false coverage increases, or baseline-correct positive controls regress. Any invalid final output or other strict-gate failure still blocks acceptance.
- Status: preregistered 2026-12-08T16:14:06Z before comparison-04 calls; independent final review pending.

### H3 (addresses RQ3): Contextual and item-specific evidence instructions reduce semantic errors without false-coverage or positive-control regression

- Prediction: candidate10 has fewer wrong event predictions among valid final outputs than the concurrent candidate08 baseline, with no increase in false-covered judgments and no baseline-correct positive-control regression.
- Expected observation: lower valid-output semantic-error count and rate, alongside unchanged or better full-denominator macro-F1/accuracy and false coverage. Report valid-output denominator explicitly because invalidity can otherwise change the apparent semantic-error count.
- Rejection observation: semantic errors do not fall, false coverage rises, or a baseline-correct positive control regresses. Zero invalid final outputs and all other strict diagnostic gates remain mandatory for acceptance, even if semantic errors improve.
- Status: preregistered on 2026-12-08T16:04:34Z before comparison-03 calls. This hypothesis follows observed H1/H2 failures; it is not an isolated causal claim about a single sentence.

### H2 (addresses RQ2): Shorter output instructions reduce invalid final responses without semantic regression against candidate08

- Prediction: candidate09 produces fewer than candidate08's observed 10/63 invalid/truncated final handler responses and fewer than its concurrently rerun paired baseline, without increasing false-covered judgments or losing baseline-correct positive-control decisions. Historical corrected candidate08 false coverage is 7/294 pooled predictions; the paired comparator is assessed separately rather than pooled with that historical run.
- Expected observation: fewer failed final responses, no more than 7/294 false-covered judgments and no increase against the concurrent candidate08 arm, and no paired baseline-correct positive-control regression. All original strict acceptance gates remain unchanged; satisfying this directional prediction alone is insufficient for acceptance.
- Rejection observation: no reduction in invalid final responses, increased false coverage, or positive-control regression. Any remaining invalid output blocks promotion under the unchanged complete-valid gate, even if its frequency falls.
- Status: preregistered for comparison-02 on 2026-12-08T15:55:50Z, before any comparison-02 provider calls. H2 is motivated by observed H1 results; it is not a preregistered explanation of comparison-01.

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

### Comparison-04 plan — H4 (2026-12-08T16:14:06Z)

Iteration 3 commit is `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d`, verified with git. Comparison-04 source is that commit plus the uncommitted prompt addition in `tutor-system/src/services/learningAnalysisPrompt.ts`. [CANDIDATE-11.md](CANDIDATE-11.md) contains the exact text: restore candidate08 completely, then add only CURRENT-TURN SCOPE before ASSESS MEANING. The changed factor combines procedure order, current evidence anchors and an explanation/event consistency reminder. It is not an isolated test of one sentence. Final independent review and exact candidate prompt hash remain pending; complete them and freeze before calls.

Baseline remains candidate08 at `34877bdc745f5623c984decbb1b53a2d5f1659d6`. Both arms use cases-v2 SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`, the same 21 cases/98 targets, revised KPs, histories, corrected labels and fixed positive-control memberships. Hold all other candidate08 source, examples, output mapping, builders, handler, response schema and scorer fixed. Provider/settings remain qwen3.5-flash, temperature 0, max_tokens 2400, thinking disabled, JSON output, three internal votes, two format attempts, one transport attempt, 90-second timeout, three repetitions and two workers. Tutor model configuration remains unused by the classifier comparison.

Evaluate whole-point metrics, unchanged ensembles, false/missed coverage, paired positive-control regressions and final validity with all errors retained; inspect historical-anchor errors and unsupported-current-update receipts for H4's proposed mechanism. Stop after one frozen paired run for review. Strict gates remain ensemble macro-F1 > 0.90, zero false coverage, no positive-control regression and zero invalid output. Exposed-case, pending-state, intercepted-persistence, holdout, covered-movie-control, sequential and normal-tutor limitations remain. A result may reject H4 without resolving which part of the added paragraph caused it.

Commands 11–13 are **Planned**; timestamps, exit statuses and actual output receipts are **Not executed**. Working directory is repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment is unchanged Node v22.12.0 and tutor-system/.env symlink/provider configuration. Intended evidence is `raw/comparison-04/`; current canonical manifest still indexes completed comparisons only. No calls before independent review clears.

#### Command 11 — freeze candidate08/candidate11

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases-v2.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 34877bdc745f5623c984decbb1b53a2d5f1659d6
```

#### Command 12 — paired classifier execution

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --reps 3 --num-workers 2
```

#### Command 13 — score comparison-04

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/report.json
```

### Comparison-03 plan — H3 (2026-12-08T16:04:34Z)

Iteration 2 is committed as `73200c122f9400c127f4b3f6cc38b073ae7c5027`. Comparison-03 source is that commit plus the uncommitted runtime prompt edit in `tutor-system/src/services/learningAnalysisPrompt.ts`. [CANDIDATE-10.md](CANDIDATE-10.md) defines the exact proposal; the orchestrator reports two reviewer corrections applied, final review clear, and 15 focused tests passing. No comparison-03 calls have occurred. Candidate10 prompt-literal SHA-256 is `4e8e103fc873422fef67d91608eb6e8aecc4e470e394093bfb0d07f6c55f3e3a`, supplied as applied and verified by the orchestrator. The freeze must retain exact prompt/source hashes before execution. Supporting test process timestamps/output paths were not supplied and are not inferred here.

The baseline is candidate08 at `34877bdc745f5623c984decbb1b53a2d5f1659d6`, prompt literal SHA-256 `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`. Candidate10 restores candidate08's explicit output mapping and replaces its third ASSESS MEANING paragraph with two paragraphs on contextual answers and item-specific learner evidence. The changed factor bundles related clarifications: contextual fragments versus questions, learner ownership, prior evidence, exact object/property/consequence matching, independent item requirements, recognition-only sufficiency and partial components. Results cannot identify the effect of any one clarification. Candidate09 remains rejected; its exact bytes stay archived in comparison-02/frozen.json.

Both arms use `raw/cases-v2.json`, SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`: the same 21 cases, 98 targets, corrected movie label, 81/9/8 class distribution and fixed nine positive-control case memberships. Hold candidate08 examples/output mapping/event selection, response schema, message builders, revised KPs, histories, handler and all provider/scorer settings fixed: qwen3.5-flash, temperature 0, max_tokens 2400, thinking disabled, JSON output, three internal votes, up to two format attempts, one transport attempt, 90-second timeout, three repetitions, two workers. qwen3.8-flash remains configured for later tutor work only.

Evaluate valid-output semantic errors separately, and retain every invalid point in full-denominator metrics. Preserve per-class/partition metrics, fixed two-/three-repetition ensembles, false/missed covered, validity audits and paired positive-control regressions. Strict gates remain three-repetition macro-F1 > 0.90, zero false coverage, no positive-control regression and zero invalid outputs. Stop after this frozen paired run for evidence-directed review; no mid-run prompt changes. Exposed historical inputs, pending-state initialization, intercepted persistence, missing covered movie control, unseen holdout and normal-tutor/stateful limitations remain unchanged.

Commands 8–10 are **Planned**; execution timestamps, exit statuses and actual outputs are **Not executed**. Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0 and the same existing tutor-system/.env symlink/provider configuration. Intended outputs are `raw/comparison-03/`; the current results manifest continues to index only completed runs.

#### Command 8 — freeze candidate08/candidate10 and corrected cases

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases-v2.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-03/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 34877bdc745f5623c984decbb1b53a2d5f1659d6
```

#### Command 9 — run three repetitions per arm

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-03/frozen.json --reps 3 --num-workers 2
```

#### Command 10 — score comparison-03

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-03/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-03/report.json
```

### Comparison-02 plan — H2 (recorded 2026-12-08T15:55:50Z)

- Source: iteration 1 committed as `609027fe3e0f2c8b2ede7a4f16968688891ca4e9`; candidate09 runtime has the uncommitted output-instruction paragraph change in `tutor-system/src/services/learningAnalysisPrompt.ts`. The source base alone does not include that candidate edit.
- Independent factor: only the final output-instruction paragraph in [CANDIDATE-09.md](CANDIDATE-09.md). Candidate prompt-literal SHA-256 supplied by the orchestrator: `465ce8e6bd6ac2f6acbc0b40ae57266dd040e4f75c07fb3048cbb9dcaf9af895`. The orchestrator reports independent review clear and the exact proposal applied; the proposal document's earlier pending status is historical. Freeze verifies exact executed artifacts before calls.
- Comparator: PR132 candidate08 prompt at `34877bdc745f5623c984decbb1b53a2d5f1659d6`, prompt-literal SHA-256 `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`. This differs from comparison-01's pre-PR132 baseline; do not pool these arm identities.
- Inputs: `raw/cases-v2.json`, SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`, same 21 cases and 98 point targets, with corrected movie reference applied equally to both arms. Distribution 81 no-event / 9 initial-signal / 8 demonstrated. Nine positive-control memberships remain fixed, including the corrected partial movie control.
- Controls: same revised 33 KPs, learner histories/messages, semantic evidence rules, contrast examples, event selection, request builders, actual classifier handler, response schema, qwen3.5-flash, temperature 0, max_tokens 2400, thinking off, JSON output, three internal votes, at most two format attempts, one transport attempt, 90-second timeout, three repetitions and two workers. qwen3.8-flash remains frozen for later tutor work but is not called by this comparison.
- Evaluation: original deterministic scorer and ensemble invalid/tie policies; compare final-invalid and truncated counts, fixed-label macro-F1, false/missed covered, and paired positive-control regressions. Preserve full requests, responses, provider audit trails, source/config hashes and scores. No thresholds or semantic labels change after results.
- Stopping rule: one frozen paired diagnostic, then evidence-directed decision; do not change the candidate during execution. Any failed strict gate blocks advancement.
- Known confounders: output instructions can also influence semantic reasoning, so fewer invalid outputs do not establish causation by length alone. Historical failures are exposed regression cases, not holdout evidence. Same pending-state/counterfactual/database-interception/tutor limits as Iteration 1 apply. Independently reviewed covered movie control remains a later coverage gap.
- All three commands below: **Planned**, not executed. Timestamps, exit status and output receipts: **Not executed**. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`. Planned environment: Node v22.12.0, existing `tutor-system/.env` symlink and unchanged provider settings. Intended evidence: `raw/comparison-02/`; current canonical results address still refers to completed comparison-01 until comparison-02 produces evidence.

#### Command 5 — freeze corrected cases and candidate08/candidate09 prompts

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases-v2.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-02/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 34877bdc745f5623c984decbb1b53a2d5f1659d6
```

#### Command 6 — execute three repetitions per arm

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-02/frozen.json --reps 3 --num-workers 2
```

#### Command 7 — score comparison-02 with the corrected reference

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-02/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-02/report.json
```

At initial plan creation: commands were not supplied and harness construction was pending. The original planned records below retain that chronology; their completed receipts appear under Iteration 1. Secrets are represented only by variable or environment-file references.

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

### Result 6 — Candidate11 current-turn-scope comparison (H4/RQ4)

Comparison-04 completed all 126 handler jobs with no missing receipts. Inputs are the preregistered corrected 21 cases/98 targets, cases-v2 SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`; configuration and exact sources are frozen under fingerprint `0cdd374789a8596517cc5d4e8de1f819703c00be6697aec8f45b0d6ecce2dcfc`. Full metrics, confusion matrices and paired rows are in [raw/comparison-04/report.json](raw/comparison-04/report.json); input-output pairs, audits and final events are retained in both arm receipt directories.

| Metric | Concurrent candidate08 | Candidate11 |
| --- | ---: | ---: |
| Real provider calls | 217 | 193 |
| Failed final jobs / 63 | 11 | 1 |
| Provider audit outcomes marked invalid | 44 | 5 |
| Correct pooled points / 294 | 218 | 254 |
| Pooled event/resulting-status accuracy | 74.15% | 86.39% |
| Pooled macro-F1 | 0.619425 | 0.619586 |
| False covered / missed covered | 4 / 13 | 18 / 11 |
| Execution-error points | 52 | 5 |
| Semantic errors / valid-output points | 24 / 242 | 35 / 289 |
| Three-repetition ensemble macro-F1 | 0.569444 | 0.579167 |

Error points remain in the acceptance denominator; provider attempts, failed jobs and error points are distinct units. Candidate11's sole failed job is `cyber-report-and-support` repetition 1, `AI_OUTPUT_TRUNCATED`. Baseline has nine `AI_OUTPUT_INVALID` and two `AI_OUTPUT_TRUNCATED` failed jobs. The reduced invalidity does not resolve correctness: false coverage increases by 14 and nine baseline-correct positive-control point decisions regress (four execution errors and five semantic errors). Conditional semantic rates are 9.92% baseline and 12.11% candidate on different valid subsets; those rates do not isolate a causal effect.

All four behavioral/validity gates fail: three-repetition ensemble macro-F1 > 0.90, zero false coverage, complete validity and preservation of baseline-correct positive controls. Labeled controls are present. **Reject H4's joint prediction** because its no-false-coverage-regression condition fails, irrespective of whether later receipt review supports a specific historical-anchor mechanism. Candidate11 is not promoted. The output-only explanation remains unresolved; this semantic/order/anchor clarification is not a pure output-only experiment.

Representative durable pairs include `raw/comparison-04/candidate/rep1/cyber-report-and-support.json` (truncated final failure), `candidate/rep2/account-sender-check.json` (covered reference under-credited to initial_signal), and `candidate/rep2/phone-trusted-help-partial.json` (retained paired input/output for partial-evidence review). See [COMPARISON-04.md](COMPARISON-04.md) for compact evidence. Tutor behavior, hosted persistence, longitudinal progress, complete production coverage and unseen-case accuracy are not measured by these classifier calls.

### Result 5 — Candidate10 semantic-instruction comparison (local H3/RQ3)

- Run status: completed 126/126 fresh jobs, no reuse, run and report exits 0 supplied by the orchestrator; no missing receipts. Input is the same corrected cases-v2 SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`, with identical labels/configuration in both arms. Baseline is candidate08; candidate is candidate10.
- Evidence: [frozen source/input/configuration](raw/comparison-03/frozen.json), fingerprint `fad8d84cb96b6f7ce747892a71f00bc6656c960589ec51667cc78f8a6ad0eacb`; [complete report](raw/comparison-03/report.json); 126 complete input-output/audit/state receipts under `raw/comparison-03/{baseline,candidate}/rep{1,2,3}/`. These preserve real model calls and the preregistered bundled semantic clarification, without claiming attribution to an individual sentence.

| View | Arm | Correct / total | Macro-F1 | False covered | Missed covered | Error point predictions |
| --- | --- | --- | --- | --- | --- | --- |
| Pooled | Candidate08 baseline | 232/294 | 0.567222 | 8 | 15 | 28 |
| Pooled | Candidate10 | 213/294 | 0.580796 | 9 | 14 | 55 |
| Three-repetition ensemble | Candidate08 baseline | 61/98 | 0.469504 | 2 | 6 | 28 |
| Three-repetition ensemble | Candidate10 | 56/98 | 0.485140 | 3 | 6 | 35 |

Metrics use the unchanged definitions and all-error denominators from Result 1. Conditional semantic errors, defined as wrong event predictions after excluding invalid final executions, are baseline `294 - 28 - 232 = 34/266` valid point predictions (12.78%) versus candidate `294 - 55 - 213 = 26/239` (10.88%). This conditional improvement does not offset lost valid outputs or establish improvement on the same subset of points: the valid subsets differ by arm.

Baseline made 217 provider calls and had six invalid final executions, all `AI_OUTPUT_INVALID`, with zero truncated provider outputs. Candidate10 made 208 calls and had 11 failed final executions: eight `AI_OUTPUT_INVALID`, three `AI_OUTPUT_TRUNCATED`, with four provider outputs ending in `length`. The failed candidate jobs produce 55 pooled point errors. Full classifier accuracy drops from 232/294 to 213/294 while false-covered judgments rise from eight to nine. All four strict gates fail again (macro-F1, zero false coverage, complete valid outputs, no positive-control regression); positive-control-label presence alone passes.

Interpretation: the local H3 joint no-regression prediction is **rejected**, despite fewer conditional semantic errors. Candidate10 is not promoted. This verdict concerns H3 defined in this log, not a differently named hypothesis in another experiment. Historical candidate08 runs vary; concurrent comparison remains the primary comparator. Tutor, sequential, holdout and hosted-persistence acceptance remain open.

The new `comparison_03` manifest section contains 129 files, 29,005,578 bytes, inventory SHA-256 `edf4d563b8dec99337f3721e2f25c20d53dc3046d6e3c8b5b8b9e1d3a1c0110b`, using the existing sorted line specification. Frozen file SHA-256: `0f8dc2ddec7e68419370561d85b3ea307a3ef578cf69ef17c47090d0a1b55818`; report SHA-256: `7f329ac0d72758cf2732785daecb47077e444881250c08864ee24531c179b88b`. Prior inventories remain intact.

### Result 4 — Candidate09 output-only comparison (H2/RQ2)

- Run status: completed 126/126 jobs, no reuse, process exit 0; report process exit 0, supplied by the orchestrator. Missing receipts: none. This is a real-provider diagnostic.
- Input/configuration: comparison-02 fingerprint `145b96b80fe274eb565a046718bcc8925947ddb5faac5f8b91e36d96b6d16f44`, corrected cases-v2 hash `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`; 21 cases, 98 points, same corrected labels in both arms. Comparator is candidate08, candidate is the candidate09 output-paragraph revision; other factors and scoring definitions are those preregistered for H2.
- Evidence and full input-output pairs: [frozen source/config/input bundle](raw/comparison-02/frozen.json), [report](raw/comparison-02/report.json), and all 126 `raw/comparison-02/{baseline,candidate}/rep{1,2,3}/` receipts. [COMPARISON-02.md](COMPARISON-02.md) provides the detailed review. Metrics retain errors in their denominators and use the same fixed three-label macro-F1 and false/missed-covered definitions as Result 1.

| View | Arm | Correct / total | Macro-F1 | False covered | Missed covered | Error point predictions |
| --- | --- | --- | --- | --- | --- | --- |
| Pooled | Candidate08 baseline | 246/294 | 0.700848 | 4 | 11 | 24 |
| Pooled | Candidate09 | 253/294 | 0.566011 | 25 | 7 | 5 |
| Three-repetition ensemble | Candidate08 baseline | 76/98 | 0.660237 | 1 | 4 | 14 |
| Three-repetition ensemble | Candidate09 | 81/98 | 0.525542 | 9 | 3 | 5 |

Candidate08 made 221 provider calls and had five invalid final handler executions. Candidate09 made 190 provider calls and had one invalid final execution (`cyber-report-and-support`, repetition 1). Both arms had zero provider outputs with `finish_reason: length`; all six failed final executions were `AI_OUTPUT_INVALID`. Fewer candidate09 failed jobs yield fewer point errors, but do not compensate for the increase from 4 to 25 false-covered predictions. Candidate09 fails macro-F1, zero-false-covered, complete-valid and no-positive-control-regression gates; only positive-control-label presence passes.

Observation: output validity and raw accuracy improve, while false completion increases and macro-F1 falls against the concurrent comparator. Interpretation: **H2 rejected; do not promote candidate09**. Historical candidate08 from comparison-01 had 10 failed jobs and 7 false-covered predictions; its concurrent rerun has five and four despite temperature zero. Preserve this variation rather than treating historical and concurrent outcomes as identical. No tutor, longitudinal, holdout or hosted persistence acceptance is established.

The added `comparison_02` section in [raw/manifest.json](raw/manifest.json) inventories 129 files, 26,601,505 bytes; inventory SHA-256 `c69ab642e77841c85fde7f5e858c5a871cb8bbe92588d437399c898953539585`, using the previously specified line format. It preserves the original comparison-01 inventory. Frozen file SHA-256 is `15bd1b83b1e5f8af3ec45d8afbe3375c1c0fbd11b828e9ba0cf1e02792687a48`; report SHA-256 is `d3cb52759096fc9d1bf2a15a58195d2ec9e60c381059dc6fd8ef62128d58d677`.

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

### Iteration 4 — 2026-12-08T19:05:16Z; H4 rejected

- Hypothesis/question: H4/RQ4. Source base: `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d` plus the uncommitted candidate11 insertion in `tutor-system/src/services/learningAnalysisPrompt.ts`. Changed factor: candidate08 restored plus the CURRENT-TURN SCOPE ordering, evidence-anchor and explanation/event-consistency paragraph; exact full-file and declaration hashes are recorded in the audit-clear analysis.
- Commands 11–13 executed exactly as preregistered; all exit 0 supplied by the orchestrator, with 126 completed jobs for session `90589`. Exact commands remain in Execution Commands. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0, `login=false`, unchanged tutor-system/.env symlink and frozen provider settings.
- Command 11 output/time: `raw/comparison-04/frozen.json`, created `2026-12-08T19:00:41.131Z`, SHA-256 `f04beef2f06663fc2b2d2d77e72215b7a0edaa341dce0ae0b34a09b97e1dfd51`.
- Command 12 output/time: run.json and 126 arm receipts. First job start `2026-12-08T19:00:41.471Z`; last job completion `2026-12-08T19:04:02.002Z`. Run-manifest SHA-256 `9f9316f1f4849859d030ec50f8c5045b6ac847be34fba9ff48b47cc3a6d9cd44`.
- Command 13 output/time: report generated `2026-12-08T19:04:17.867Z`, SHA-256 `1f785a191f5efe194e87fc83f970d1c6c7321fe7fefbf6771d9955b750d74910`. Exact process launch/exit times remain Unknown; listed times are observed artifact/receipt fields.
- Result: Result 6. Decision: **reject**, because false coverage rises from 4 to 18, positive controls regress and all behavioral/validity gates fail despite fewer failed jobs.
- Evidence inventory: `raw/manifest.json` comparison_04 lists 129 files, 27,670,511 bytes, inventory SHA-256 `5ff6c94986c59747438270ddd51712fe35cc3364059f85d48cac4098d56f2d9e`, using the original sorted SHA-256/size/path line definition. Raw generation commands are Commands 11–13; the manifest's absolute location preserves retrieval context.
- Revision note: next normal-tutor diagnostic will use the same comparison-04 statuses, with exact tutor sources/settings frozen before calls. That diagnostic is planned, not a promotion or an acceptance result. Runtime is to remain unchanged until its freeze. This iteration's later commit is not yet supplied.

### Iteration 3 — 2026-12-08T16:11:10Z; local H3 rejected

- Source: `73200c122f9400c127f4b3f6cc38b073ae7c5027` plus uncommitted candidate10 semantic paragraphs in `tutor-system/src/services/learningAnalysisPrompt.ts`. Changed factor: the related contextual/item-specific evidence clarifications in `CANDIDATE-10.md`, with candidate08 output mapping restored. Log/manifest record evidence; no other runtime factor changes between arms are reported.
- Commands 8–10 executed exactly as preregistered, all exit 0 supplied by the orchestrator. Exact shell commands remain above. Working directory/environment unchanged: repository root, Node v22.12.0, existing tutor-system/.env symlink and frozen provider settings.
- Command 8 output/time: `raw/comparison-03/frozen.json`, created `2026-12-08T16:05:50.286Z`.
- Command 9 output/time: run.json plus 126 new receipts. First job start `2026-12-08T16:05:50.584Z`; last completion `2026-12-08T16:10:02.460Z`. Provider receipt bounds `2026-12-08T16:05:50.800Z`–`2026-12-08T16:10:02.459Z`.
- Command 10 output/time: `raw/comparison-03/report.json`, generated `2026-12-08T16:10:33.365Z`. Exact process launch/exit timestamps remain Unknown; recorded times are observed artifact/receipt fields.
- Results: Result 5. Decision: **reject** local H3's joint prediction, because false coverage and invalidity worsen and positive-control preservation fails. Conditional semantic improvement alone is insufficient. Candidate10 is not promoted.
- Revision note: archive candidate10's exact frozen bytes before any next change. This entry does not claim that the runtime was restored, that a next candidate exists, or that release acceptance passed. Iteration commit pending.

### Iteration 2 — 2026-12-08T16:01:01Z; H2 rejected

- Source used: `609027fe3e0f2c8b2ede7a4f16968688891ca4e9` plus the uncommitted candidate09 output-paragraph edit in `tutor-system/src/services/learningAnalysisPrompt.ts`. Exact runtime bytes and both prompts are archived in comparison-02 frozen.json; comparator candidate08 comes from `34877bdc745f5623c984decbb1b53a2d5f1659d6`.
- Changed factors/files: only the runtime prompt's final output paragraph changes between arms, as specified in `CANDIDATE-09.md`; cases-v2 corrected labels apply equally. The log, raw manifest and `COMPARISON-02.md` record the outcome. No mid-run changes are reported.
- Commands: 5–7 executed exactly as preregistered; all exit 0, supplied by the orchestrator. Their exact commands are preserved above. Working directory and environment remain the repository root, Node v22.12.0 and existing tutor-system/.env symlink recorded for H2; model/configuration are frozen unchanged.
- Command 5 timestamp/output: frozen `created_at` `2026-12-08T15:57:00.579Z`, `raw/comparison-02/frozen.json`.
- Command 6 timestamp/output: first job starts `2026-12-08T15:57:00.875Z`; last job completes `2026-12-08T15:59:58.409Z`. Provider attempt bounds are `2026-12-08T15:57:01.088Z` to `2026-12-08T15:59:58.408Z`; output is run.json and 126 receipts, all newly produced.
- Command 7 timestamp/output: report `generated_at` `2026-12-08T16:00:15.076Z`, `raw/comparison-02/report.json`. These artifact and receipt timestamps are not process-launch/exit timestamps; exact process times remain Unknown and would require the orchestrator transcript.
- Results: Result 4. Decision: **reject**. Reduced invalidity meets only part of H2; false coverage rises, positive-control regressions remain, and every behavioral/validity gate fails. Candidate09 is not promoted.
- Revision note: preserve frozen candidate09 for review before any runtime restoration or further candidate. Restoring candidate08 or editing a next candidate is not claimed as completed by this log entry. The iteration commit will be recorded when supplied.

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

### 2026-12-08T16:11:10Z — Candidate10 hash scope correction

The H3 plan labeled `4e8e103fc873422fef67d91608eb6e8aecc4e470e394093bfb0d07f6c55f3e3a` as a prompt-literal hash. Frozen sources show this is the SHA-256 of the **entire learningAnalysisPrompt.ts source file**. The system-prompt declaration SHA-256 is `d280c415dd75cb7fb3a0d45673fcef2f80ad9d342c89fb3668493e600ad33234`, supplied by the orchestrator and recorded in CANDIDATE-10-REVIEW.md. Preserve the earlier statement as a corrected provenance error; this changes hash interpretation, not executed bytes, predictions or scores.

### 2026-12-08T16:01:01Z — Comparison-02 results address

Prior canonical index [RESULTS.md](RESULTS.md) remains the comparison-01 report. Canonical address is now [raw/manifest.json](raw/manifest.json), with a separate comparison-02 inventory and [COMPARISON-02.md](COMPARISON-02.md). All historical score versions, source snapshots and reference corrections remain preserved.

### 2026-12-08T15:54:39Z — Completed-run provenance and reference correction

The previous canonical address `raw/comparison-01/` remains the original raw evidence location. The canonical index is now [RESULTS.md](RESULTS.md), with per-file provenance in [raw/manifest.json](raw/manifest.json). Earlier pending statements remain readable as historical records. The provider environment reference previously marked Unknown is now supplied and recorded in the completed command receipts.

The source-only movie reference correction was recorded during the run at `2026-12-08T04:02:36Z`; the corrected report was produced after completion without new provider calls. It changes the evaluator label and associated future-input reason, not the original frozen input, requests, provider responses, prompt, model, token budget or scoring formulas. Original and corrected scores are separately retained above. This correction changes baseline pooled correctness by three and reference-covered support by three pooled predictions; candidate correctness stays fixed because those three final executions were invalid. The correction does not resolve the candidate's failed gates.

### 2026-12-08T02:39:57Z — Authorized evaluator model substitution

The intended Claude Opus 5.5 evaluator is replaced by GPT-6 Astra under explicit user authorization. Independent whole-KP labeling remains pending. Record the actual labeling agents, effort, blinding, adjudication procedure and label hashes when supplied; these details are currently Unknown. The substitution changes the evaluator, not the qwen3.5-flash classifier under test. Preserve this evaluator identity in subsequent reports rather than attributing the labels to Opus.

## Analysis Notes

No execution observations yet. The plan identifies a prompt comparison under fixed revised KPs; any later inventory, gold, input, model or handler change must be recorded as a changed factor before interpreting differences.

### 2026-12-08T19:01:35Z — H4 audit cleared and comparison-04 started

[CANDIDATE-11-REVIEW.md](CANDIDATE-11-REVIEW.md) records independent audit **clear** for the exact current-turn-scope candidate and bounded diagnostic. Candidate11's complete runtime file SHA-256 is `9dae3b0f300058ba4dc8f1ee4f6fb5c05c60e2d4319921d5f4afadb6a171d9ff`; its system-prompt declaration SHA-256 is `e704266d5cc9310917e9e1adf7d7c6a36fc1b826a2d8fae7b23425b34a362ed5`. These are distinct hash scopes. The audit confirms that removing the insertion reproduces candidate08 byte-for-byte, and retains the disclosed combined change to ordering, current evidence anchors and explanation/event consistency. It does not establish the candidate's empirical correctness.

The orchestrator reports that the frozen comparison is now running in session `90589` under the exact planned Commands 11 and 12 above. The writer inspected `raw/comparison-04/frozen.json`: its `created_at` is `2026-12-08T19:00:41.131Z` and its fingerprint is `0cdd374789a8596517cc5d4e8de1f819703c00be6697aec8f45b0d6ecce2dcfc`, matching the supplied identity. The source base is Iteration 3 commit `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d` plus the candidate11 prompt change. Working directory remains the repository root stated above; environment remains Node v22.12.0, `login=false`, the existing tutor-system/.env symlink and frozen provider settings. Exact process start/exit timestamps and completed exit statuses are not yet supplied; the frozen artifact timestamp is not a process-start claim. Completed command receipts and Iteration 4 await the orchestrator's completion evidence. Command 13 remains planned.

The accumulating evidence location is [raw/comparison-04/](raw/comparison-04/); the canonical [raw/manifest.json](raw/manifest.json) currently indexes completed comparisons 01–03 and will need its comparison-04 inventory after execution. No metric or H4 verdict is recorded here. The objective remains correct classifier assessments and resulting normal-tutor behavior: the unchanged diagnostic gates and subsequent ecological, unseen-case, stateful, tutor and release checks remain open.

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

### Direction 5: Do the observed classifier errors affect the normal tutor's response?

- Motivating evidence: comparison-04 reduces failed jobs but increases false coverage to 18, leaving the classifier correctness gate failed; classifier receipts alone do not show downstream tutor behavior.
- Proposed question: how does the normal tutor respond to the retained comparison-04 progress states, especially false covered and missed covered items?
- Factor to change: evaluation context, adding a separately frozen tutor-response diagnostic. Hold comparison-04 inputs, classifier outputs/statuses and runtime fixed until that freeze; disclose tutor model, prompt, selection and judgment procedure before execution.
- Evaluation: actual tutor input-output pairs and source-grounded judgments of progression, unsupported completion and ordinary valid completion. A diagnostic can locate errors without granting candidate11 promotion or replacing the open sequential, holdout and release gates.
- Priority: next diagnostic, planned by the orchestrator; commands and results not yet supplied.

### Direction 4: Can validity improve without losing candidate10's conditional semantic gains?

- Motivating evidence: candidate10 reduces conditional semantic errors to 26/239 but raises failed jobs to 11/63, false coverage to nine and loses positive controls. Differing valid subsets limit the conditional comparison.
- Proposed question: which remaining semantic and output-validity failure mechanisms account for the full-denominator regression, and can a bounded revision improve both jointly?
- Factor to change: not yet selected; first inspect paired failed receipts and component-evidence decisions. Hold corrected data, model/settings, handler, scoring and a concurrent candidate08 comparator constant in any subsequent preregistered test.
- Evaluation: report matched-valid-subset diagnostics alongside unchanged all-output gates, false coverage, positive-control preservation and invalidity; follow with broader stateful/tutor/holdout acceptance only after gates pass.
- Priority: next investigation. No new repair or run is authorized by this research-direction record alone.

### Direction 3: Can compact output retain explicit evidence sufficiency without increasing false completion?

- Motivating evidence: H2 lowered invalid final jobs from five to one but raised pooled false coverage from four to 25. This distinguishes output validity from assessment quality; it does not identify which changed output clause caused the regression.
- Proposed question: can a separately specified prompt retain short valid output while explicitly assessing each item's required learner-owned evidence and preserving contextual positive controls?
- Factor to change: one bounded evidence-sufficiency/output formulation after reviewing comparison-02 receipts; freeze the exact change before calls. Hold corrected cases, KPs, handler, model, budget, repetitions and scorer constant.
- Evaluation: concurrent candidate08 comparator, all strict diagnostic gates, false/missed coverage, provider validity and paired positive controls; broader tutor/stateful evaluation only after diagnostic acceptance.
- Priority: next prompt investigation. Candidate09 remains rejected; this direction is not an accepted repair.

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
