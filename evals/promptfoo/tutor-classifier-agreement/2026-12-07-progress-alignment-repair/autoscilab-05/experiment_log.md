# Intent

Record a bounded test of a generic semantic-boundary contrast in the attribution-only classifier prompt, including fixed inputs, real outputs and acceptance limits.

# Experiment: Distinguishing required and related observations

## Metadata

- Log status: completed bounded experiment; candidate failed its preregistered development screen.
- Created: 2026-12-09T19:57:04Z
- Updated: 2026-12-09T20:06:00Z
- Author or agent: Codex experiment-log-writer, using the orchestrator's plan.
- Repository: PhishingTrainingProgram.
- Initial source commit: `c49198038aa47ff9e5c4c852961cc3793f75f32a`; successor05 plan and patch are uncommitted at log creation. Frozen candidate08 source is `../raw/model-01/frozen.json`.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`.
- Results address: [final engine result](../raw/autoscilab-05/engine/final_result.json). The earlier partial address was [contrast screen report](../raw/autoscilab-05/contrast/report.json); full receipts remain under `../raw/autoscilab-05/contrast/`.
- Configuration: [PLAN.md](PLAN.md), [PATCH.json](PATCH.json), [environment.json](environment.json), [models/](models/), and independent [REVIEW.md](REVIEW.md).

## Research Questions

### RQ1: Does a generic contrast between a required observation and a related risk remove residual false credit while preserving the plain attribution prompt's correct decisions?

- Origin: Derived from [successor04 experiment log](../autoscilab-04/experiment_log.md).
- Prior result motivating this question: plain attribution plus a consistency paragraph scored 26/27 but falsely Covered movie KP2 in the majority and all three votes. Its learner evidence described destination exposure while the required observation concerned home absence. The earlier attribution-only prompt also retained minority false-credit votes.
- Answer criterion: compare one frozen contrast candidate with historical attribution-only queries 2 and 5. It screens in only with 27/27 correct majority judgments, zero individual false-credit votes, zero handler errors and no ordinary-control regression. Full production, ordinary, independent, sequential, tutor, hosted and release checks remain separate.

## Hypotheses

All three preregistered predictions address RQ1 and concern individual false-credit rate on the fixed six-case panel. They are narrow screening models, not general mechanisms.

### H1 (addresses RQ1): No change

- Expected observation: candidate rate remains the historical 3/162.
- Rejection observation: its measured batch rate differs from the predicted rate, subject to the one-batch/historical-reference limitation.
- Status: preregistered.

### H2 (addresses RQ1): Complete false-credit repair

- Expected observation: zero individual false-credit votes.
- Rejection observation: any vote falsely Covers a reference-uncovered point.
- Status: preregistered.

### H3 (addresses RQ1): Regression

- Expected observation: six of 81 individual votes falsely Cover a reference-uncovered point.
- Rejection observation: the observed rate differs from 6/81.
- Status: preregistered.

## Experiment Design

- Independent factor changed: add a matched positive/negative example pair in an unrelated clinic/privacy setting to the retained attribution-only prompt. The negative example distinguishes location exposure from required health-information disclosure; the positive example uses an ordinary paraphrase of the required disclosure. The remedial action is the same in both. This tests an illustrative boundary and may teach a nearby failure pattern.
- Factors held constant: original full KP targets, labels, histories, reference judgments, plain explanation/events output contract, attribution instructions, qwen3.8-flash temperature 0/max tokens 2400/thinking off, three-vote handler, up to two format attempts, and unchanged runtime whole-item semantic decisions.
- Data or inputs: six exposed production-derived turns, 27 KP judgments and 81 possible member votes per query from `../raw/model-01/frozen.json`; historical attribution-only AutoSciLab01 queries 2 and 5 supply 54/54 majority correct and 3/162 individual false credits, at zero new comparator calls. Embedded candidate08 baseline is secondary.
- Evaluation method: immutable actual-handler case receipts and reports, retaining all 27 majority judgments, three member votes per KP, errors, repairs and provider usage. AutoSciLab manual import compares the three parameter-free predictions; engine ranking is not product acceptance.
- Stopping rule: one new candidate query, 18 initial provider requests and at most 36 including repairs, with user-requested `--num-workers 100` bounded by six concurrent case jobs. A failed call remains in the denominator.
- Known confounders: historical comparator, differing provider load/timing, exposed cases, and added example length/attention. A case-analogous contrast can overfit the nearby development failure; one batch cannot establish repeatability.

## Execution Commands

Commands 1–3 were executed by the orchestrator after log creation. Working directory is the repository worktree above. Runtime is Node v22.12.0 with existing provider configuration; exact environment-file reference is Unknown from the supplied operator record and should be confirmed without exposing secrets. Freeze hashed the independent review and all artifacts before dispatch.

### Command 1: Freeze reviewed contrast candidate

- Status: Executed as written, 2026-12-09T19:58:58Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, no provider dispatch; exact environment-file reference Unknown. Output: `../raw/autoscilab-05/contrast/frozen.json`, fingerprint `d71eaa4468a0384a231e261b40b38d5d791d6b6c7c5e2ae84186ccaf39e30391`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --patch evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-05/PATCH.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-05/PLAN.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-05/REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-05/contrast/frozen.json
```

### Command 2: Run 100 requested workers

- Status: Executed as written with `--num-workers 100`, 2026-12-09T19:59:39Z–19:59:50Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0 and configured real provider; exact environment-file reference Unknown. Output: `../raw/autoscilab-05/contrast/candidate/` and `provider-attempts/`; 18 completed calls, zero format repair or handler failure, zero uncertain dispatches. Provider window: 19:59:40.477Z–19:59:50.136Z, 9.659 seconds.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-05/contrast/frozen.json --num-workers 100
```

### Command 3: Report candidate judgments and failures

- Status: Executed as written, 2026-12-09T20:00:24Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, no provider dispatch. Output: `../raw/autoscilab-05/contrast/report.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-05/contrast/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-05/contrast/report.json
```

The exact measurement import and engine commands are Unknown until their entry points and run record are supplied; append actual timestamps, environments, exits and evidence paths after execution.

## Results

### Result 1: Historical attribution-only comparator

- Informs: RQ1 and H1–H3. Run status: completed in AutoSciLab01; zero new comparator calls.
- Input and configuration: unchanged complete histories and canonical KPs, attribution-only plain output, three votes. Queries 2 and 5 each scored 27/27 majority correct, with one and two individual false-credit votes respectively, pooled 3/162. These are historical observations; see [prior results](../autoscilab-01/RESULTS.md), `../raw/autoscilab-01/query-2/report.json`, and `query-5/report.json`.

### Result 2: Generic matched contrast candidate

- Informs: RQ1 and H1–H3, especially H2. Run status: completed screen; candidate rejected.
- Input: frozen six-case, 27-KP panel fingerprint `d71eaa4468a0384a231e261b40b38d5d791d6b6c7c5e2ae84186ccaf39e30391`; fixed candidate08 source and [PATCH.json](PATCH.json) retaining attribution-only plain output and original full KP input. Configuration: qwen3.8-flash temperature 0/max tokens 2400/thinking off, three votes, 100 requested workers bounded by six cases.
- Output: [report.json](../raw/autoscilab-05/contrast/report.json), six complete case receipts and 18 provider request/response pairs under `../raw/autoscilab-05/contrast/`.
- Metric and value: 24/27 majority judgments matched the reference, two majority false Covered, one missed Covered on the phone case, zero handler errors. Four of 81 member votes falsely Covered a point. All 18 provider calls completed without format repair. Provider-reported usage: 70,578 prompt plus 5,730 completion tokens, 76,308 total; dollar cost Unknown without a verified rate.
- Observation: iTunes KP1 and movie KP2 were falsely Covered; photo KP2 was correctly Covered; phone KP1 was under-credited with no event. The embedded candidate08 baseline is 24/27, while the separate historical attribution-only comparator scored 27/27 twice. The matched example did not preserve the earlier attribution benefit on this panel.
- Interpretation: H2's zero-false-credit prediction is rejected. The candidate fails the fixed majority, individual false-credit and control gates. The examples may have introduced attention or analogy effects, but this single exposed-case run cannot establish a cause. It cannot be promoted from a relative model ranking.
- Evidence and integrity: frozen SHA256 `59fb8ef110526b38c717c15ece61fc3814405dcb308e433c297fbe6a7ba7e718` (2,062,999 bytes); report SHA256 `a09a946311ca44cf94ed6c68cef4de48495dce9401922d871c2cd60bf3f263d8` (6,939 bytes). Raw contrast directory contains 45 files, 4,810,025 bytes, including all six case receipts and 18 request/response pairs that preserve input-output evidence.

## Iterations

### Iteration 1: 2026-12-09T20:00:24Z

- Hypothesis: H2 was the complete-repair prediction; Result 2 also informs H1 and H3.
- Source commit: `c49198038aa47ff9e5c4c852961cc3793f75f32a`, with frozen candidate08 source and uncommitted [PATCH.json](PATCH.json), plan and independent review hashed in `frozen.json`.
- Files or configs changed: `autoscilab-05/PATCH.json` adds the generic matched clinic/privacy contrast to the retained attribution-only prompt; KP content, output schema and runtime remain unchanged.
- Commands: 1–3 above. Result: 2 above.
- Decision: reject. Two majority false credits, one missed Covered and four individual false-credit votes fail the strict screen and ordinary-control requirement.
- Revision note: no hypothesis or gate changed after seeing the result.

## Corrections And Deviations

- 2026-12-09T20:02:03Z: The canonical Results address changed from `Not produced` to `../raw/autoscilab-05/contrast/report.json` after the screen. Preserve this address if the final engine index supersedes it.
- 2026-12-09T20:06:00Z: The canonical Results address moved to `../raw/autoscilab-05/engine/final_result.json` after finalization at 20:04:57Z. The earlier screen report remains linked above. Engine audit passed; the final result marks development gate and production readiness false and selects no candidate. Its regression-model ranking is relative to the narrow prediction family, not a validated mechanism.

## Analysis Notes

- 2026-12-09T20:02:03Z: This prompt-only intervention made the iTunes false credit return and under-credited the phone control. The comparison concerns a complete added example package; its effect cannot be attributed to one internal reasoning step.

- 2026-12-09 later evaluation direction: The user challenged continued tuning on the same six cases and the zero-individual-vote gate. Preserve this contrast candidate's preregistered 24/27, two false credits, one missed credit and four member false-credit votes as a failed screen. Freeze the earlier attribution-only package for independent production and ordinary-case evaluation of final majority updates, with the existing macro F1 target above 0.90 and member votes used diagnostically. Final acceptance criteria are under revision; this note does not retroactively pass any screen or approve release.

## Next Research Directions

### Direction 1: Does the generic contrast correct the remaining evidence-to-requirement mismatch?

- Motivating evidence: successor04's repeated movie false credit when destination exposure replaced the required home-absence observation.
- Factor to change: a matched positive/negative example pair in the attribution-only prompt.
- Factors to hold constant: original full KP input, histories, references, model/handler settings and plain output contract.
- Evaluation: inspect all 27 majority and 81 member judgments, errors and controls. If the strict small screen passes, repeat and expand to full production, ordinary and independently authored cases, sequential tutor progress and hosted acceptance.
- Priority: high because false credit remains the blocking product defect.
- Disposition 2026-12-09: candidate rejected. Preserve the exact failed votes and consider a distinct repair with stronger evidence before further paid calls.
