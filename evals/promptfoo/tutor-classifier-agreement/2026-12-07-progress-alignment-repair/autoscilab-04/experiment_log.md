# Intent

Record a bounded test of a plain attribution prompt with an added decision-consistency instruction, preserving exact inputs, commands, outcomes and remaining acceptance work.

# Experiment: Consistency instruction with plain output

## Metadata

- Log status: completed bounded experiment; candidate failed the development gate and remains unaccepted.
- Created: 2026-12-09T19:52:57Z
- Updated: 2026-12-09T19:58:00Z
- Author or agent: Codex experiment-log-writer, using the orchestrator's plan.
- Repository: PhishingTrainingProgram.
- Initial source commit: `b5e5efb7b7992eb944f78061dc6f6d27926eaada`; successor04 files are uncommitted at log creation. The fixed candidate08 experiment source is `../raw/model-01/frozen.json`.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`.
- Results address: [final engine result](../raw/autoscilab-04/engine/final_result.json). The earlier partial address was [candidate screen report](../raw/autoscilab-04/consistency/report.json); full receipts remain under `../raw/autoscilab-04/consistency/`.
- Configuration: [PLAN.md](PLAN.md), [PATCH.json](PATCH.json), saved attribution-only instructions in `../autoscilab-01/interventions.json`, and independent `REVIEW.md` required before freeze.

## Research Questions

### RQ1: Does a decision-consistency instruction repair the remaining false-credit votes when the classifier retains the plain attribution-only output contract?

- Origin: Derived from [successor02 experiment log](../autoscilab-02/experiment_log.md) and [successor03 experiment log](../autoscilab-03/experiment_log.md).
- Prior result motivating this question: successor02 combined consistency with a lengthy structured output contract and scored 24/27 with four individual false-credit votes. Successor03's input labels produced one individual false credit and four handler error judgments. The consistency instruction's effect with the plain attribution output remains untested.
- Answer criterion: measure one frozen six-case candidate against the saved attribution-only queries 2 and 5. Pass the development screen only with 27/27 correct majority judgments, zero individual false credits, zero handler errors, and unchanged ordinary controls. A passing screen still needs repetition, full production and ordinary panel, independent holdout, sequential tutor/classifier, hosted and release acceptance.

## Hypotheses

These preregistered parameter-free predictions address RQ1 for individual false-credit rate on this fixed panel. They are not claims of a general mechanism.

### H1 (addresses RQ1): No change

- Expected observation: candidate individual false-credit rate remains 3/162, the pooled historical attribution-only rate.
- Rejection observation: the observed one-batch candidate rate differs from that prediction, subject to sampling and historical-comparison limits.
- Status: preregistered.

### H2 (addresses RQ1): Complete false-credit repair

- Expected observation: zero individual false-credit votes.
- Rejection observation: any vote falsely Covers a reference-uncovered item.
- Status: preregistered.

### H3 (addresses RQ1): Regression

- Expected observation: six of 81 individual judgments falsely Cover a point, matching the previous larger-error screen rate.
- Rejection observation: the observed rate differs from 6/81.
- Status: preregistered.

## Experiment Design

- Independent factor changed: add one generic decision-consistency instruction package to the retained attribution-only prompt. It asks the LLM to keep assent from becoming new progress, require learner-owned evidence for every actual task, and match the specified observation relationship. It names no particular case or answer. Its wording and placement also differ from successor02, including an explicit reminder that a factual Observation statement is a learner task.
- Factors held constant: original complete KP text and labels, all six histories and inventories, 27 reference judgments, attribution-only instructions, plain explanation/events output contract, qwen3.8-flash temperature 0/max tokens 2400/thinking off, three-vote handler, two format attempts. No structured evidence fields or runtime parser changes are introduced.
- Data or inputs: candidate08 frozen source `../raw/model-01/frozen.json`; historical attribution-only AutoSciLab01 queries 2 and 5 supply 54/54 majority correct and 3/162 individual false credits, with zero new reference calls. The screen's embedded candidate08 baseline is secondary and must not be called the historical attribution comparator.
- Evaluation method: preserve actual handler receipts, all three votes, majority judgments, provider errors and repairs; compare to frozen reference. The engine imports immutable measurements and evaluates the three numerical predictions with relative loss; its ranking does not establish mechanism or product readiness.
- Stopping rule: one new candidate query, 18 initial real provider requests, maximum 36 including repair attempts. User-requested `--num-workers 100` is bounded by six cases to at most 18 concurrent initial LLM calls. Failed judgments stay in the denominator.
- Known confounders: the reference was measured earlier with different provider timing/concurrency; six cases are exposed development cases; even a prompt-only delta can change attention. This is an added package versus historical attribution-only, not a clean ablation of successor02's structured fields because consistency wording and placement also changed. One new batch cannot establish repeatability.

## Execution Commands

Commands 1–3 were executed by the orchestrator after log creation, from the worktree in Metadata. Environment: Node v22.12.0 and existing provider configuration; exact environment-file reference is Unknown from the supplied operator record and should be confirmed without disclosing secrets. Independent `REVIEW.md` existed before freeze and is hashed in the frozen artifact.

### Command 1: Freeze the reviewed plain-consistency candidate

- Status: Executed as written, 2026-12-09T19:54:32Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, no provider dispatch; exact environment-file reference Unknown. Output: `../raw/autoscilab-04/consistency/frozen.json`, fingerprint `a9f467b49e9a7f049948e6795be83b1f5646dcd47c5dd42ef7e3ff6d9a81491b`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --patch evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-04/PATCH.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-04/PLAN.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-04/REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-04/consistency/frozen.json
```

### Command 2: Run the candidate with 100 requested workers

- Status: Executed as written with `--num-workers 100`, 2026-12-09T19:54:55Z–19:55:01Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0 and configured real provider; exact environment-file reference Unknown. Output: `../raw/autoscilab-04/consistency/candidate/` and `provider-attempts/`; 18 completed calls, zero repair or handler failures, zero uncertain dispatches. Provider window: 19:54:55.728Z–19:55:01.336Z, 5.608 seconds.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-04/consistency/frozen.json --num-workers 100
```

### Command 3: Report all candidate judgments and failures

- Status: Executed as written, 2026-12-09T19:55:24Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, no provider dispatch. Output: `../raw/autoscilab-04/consistency/report.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-04/consistency/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-04/consistency/report.json
```

Exact engine measurement, fit and finalization commands are Unknown until their entry points and execution records are supplied; append actual command lines and evidence paths after the run.

## Results

### Result 1: Historical attribution-only comparator

- Informs: RQ1 and H1–H3. Run status: completed in AutoSciLab01; zero new comparator calls.
- Input and configuration: the same six full histories and canonical KPs, attribution-only plain output, three votes. Queries 2 and 5 each scored 27/27 majority correct, with one and two individual false-credit votes respectively, pooled 3/162. These are historical observations; see [prior results](../autoscilab-01/RESULTS.md), `../raw/autoscilab-01/query-2/report.json`, and `query-5/report.json`.

### Result 2: Plain attribution plus consistency package

- Informs: RQ1 and H1–H3, especially H2. Run status: completed screen; candidate rejected by the strict gate.
- Input: frozen six-case, 27-KP panel fingerprint `a9f467b49e9a7f049948e6795be83b1f5646dcd47c5dd42ef7e3ff6d9a81491b`; fixed candidate08 source and [PATCH.json](PATCH.json), with original KP input labels, full inventories and histories. Configuration: qwen3.8-flash, temperature 0, max tokens 2400, thinking off, three votes, plain explanation/events output and 100 requested workers bounded by six cases.
- Output: [report.json](../raw/autoscilab-04/consistency/report.json), six complete candidate receipts, and 18 request/response pairs under `../raw/autoscilab-04/consistency/`.
- Metric and value: 26/27 majority events matched the reference, one false Covered, zero missed Covered, zero handler errors. Three of 81 individual votes falsely Covered an item, all on movie KP2; one private-invitation member vote under-credited a point. All 18 provider calls completed without format repair. Provider-reported usage: 70,200 prompt plus 4,955 completion tokens, 75,155 total; dollar cost Unknown without a verified rate.
- Observation: iTunes KP1 and photo KP2 majority decisions matched the reference, while movie KP2 was still falsely Covered. The embedded candidate08 screen baseline is 24/27 and is distinct from the historical attribution-only comparator at 27/27 twice.
- Interpretation: this instruction package failed the zero-false-credit gate, so H2's zero prediction is rejected on this panel. The comparison does not isolate removal of successor02's structured fields, since instruction wording and placement changed too. A 5.608-second high-concurrency provider window differs from the historical reference and does not establish stable latency or accuracy.
- Evidence and integrity: frozen SHA256 `893210cd4fdb80ca9cf0e03104af5a21dd2beaf6fd7527d79be48373cf5fc715` (2,062,783 bytes); report SHA256 `0881a766e750c4ab8912907089d932d9381905424c42cea45494de4642795eb9` (6,683 bytes). The raw consistency directory contains 45 files, 4,755,840 bytes, including six case receipts and 18 request/response pairs preserving input-output evidence.

## Iterations

### Iteration 1: 2026-12-09T19:55:24Z

- Hypothesis: H2 was the complete-repair prediction; Result 2 also informs H1 and H3.
- Source commit: `b5e5efb7b7992eb944f78061dc6f6d27926eaada`, with the fixed candidate08 source and uncommitted [PATCH.json](PATCH.json), plan and independent review hashed in `frozen.json`.
- Files or configs changed: `autoscilab-04/PATCH.json` adds one generic consistency paragraph to the retained attribution-only plain output prompt; canonical KPs, output schema and runtime remain untouched.
- Commands: 1–3 above. Result: 2 above.
- Decision: reject. One majority movie false Covered and three movie member false-credit votes violate the strict gate, despite 26/27 majority correctness and no handler failure.
- Revision note: no hypothesis or gate changed after seeing the result.

## Corrections And Deviations

- 2026-12-09T19:57:04Z: The canonical Results address changed from `Not produced` to `../raw/autoscilab-04/consistency/report.json` after the screen. Engine finalization remains pending; preserve this address when an engine index replaces it.
- 2026-12-09T19:58:00Z: The canonical Results address moved to `../raw/autoscilab-04/engine/final_result.json` after finalization at 19:57:25Z; the earlier screen report remains linked above. The engine audit passed, while the final record explicitly sets `development_gate_passed` and `production_ready` false and selects no candidate. Its relative null ranking is not a validated mechanism.

## Analysis Notes

- 2026-12-09T19:57:04Z: The added plain-output consistency package repaired the iTunes and photo majority errors seen against the embedded candidate08 baseline, but left movie false credit. No candidate promotion follows from average correctness on six exposed turns.

- 2026-12-09 later evaluation direction: The user challenged the repeatedly tuned six-case screen and zero-individual-vote gate. Preserve this package's preregistered 26/27 and three false-credit-vote failure. The attribution-only package's two 27/27 final-majority results are development evidence, not broad validation. Independently evaluate frozen final-majority updates on production and ordinary cases with the existing macro F1 target above 0.90, treating member votes as diagnostics. Final acceptance criteria are under revision; no candidate is retroactively accepted.

## Next Research Directions

### Direction 1: Does plain-output consistency remove false credit on the frozen panel?

- Motivating evidence: structured-output consistency did not pass, but output representation changed with the instruction; the plain-output effect is unresolved.
- Factor to change: one generic consistency paragraph in the retained attribution prompt.
- Factors to hold constant: full KP text, plain output contract, complete inputs, model settings, reference labels and handler.
- Evaluation: one immutable six-case screen with all 27 majority and 81 member judgments; if it passes, repeat and expand to full production and ordinary panels, independent holdout, sequential tutor integration and hosted acceptance.
- Priority: high because individual false credit remains the blocking defect.
- Disposition 2026-12-09: the measured package failed the screen. Preserve movie votes for the next distinct repair rather than treating the package as accepted.
