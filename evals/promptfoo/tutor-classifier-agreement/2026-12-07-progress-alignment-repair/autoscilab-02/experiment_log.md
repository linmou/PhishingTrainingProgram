# Intent

Record the planned structured-evidence repair, fixed comparison, commands, and later evidence without treating a development screen as product acceptance.

# Experiment: Structured evidence and decision consistency

## Metadata

- Log status: completed bounded experiment; both new candidates rejected, product repair unresolved.
- Created: 2026-12-09T19:37:35Z
- Updated: 2026-12-09T19:45:10Z
- Author or agent: Codex experiment-log-writer, using the orchestrator's plan.
- Repository: PhishingTrainingProgram.
- Initial source commit: `08efde3351723ba0a37c31862f0c040a4a4d4105`; successor plan and patches are uncommitted at log creation.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`.
- Results address: [engine/final_result.json](../raw/autoscilab-02/engine/final_result.json), under `evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/`. The earlier partial address was [structured/measurement.json](../raw/autoscilab-02/structured/measurement.json); both candidate measurements remain linked below.
- Configuration: [PLAN.md](PLAN.md), [environment.json](environment.json), [STRUCTURED-PATCH.json](STRUCTURED-PATCH.json), [CONSISTENCY-PATCH.json](CONSISTENCY-PATCH.json), and [models/](models/).
- Inputs: frozen six-turn, 27-point panel in `../raw/model-01/frozen.json`. Historical attribution-only reference is saved AutoSciLab01 queries 2 and 5, with no new reference calls.

## Research Questions

### RQ1: Do structured evidence fields, or an added decision-consistency instruction, remove the remaining individual false-credit votes while preserving correct majority decisions?

- Origin: Derived from [the preceding AutoSciLab experiment log](../autoscilab-01/experiment_log.md).
- Prior result motivating this question: attribution-only reached 27/27 majority correct in both repeats, yet three of 162 individual judgments falsely credited a point. The prior requirements package did not consistently produce the requested task records.
- Answer criterion: compare the historical format-0 reference with two frozen candidate formats using real handler receipts. A candidate screens in only with 27/27 correct majority decisions, zero individual false credits, zero handler failures, unchanged controls, and 18/18 final responses with valid `evidence_checks` structure. Passing this screen does not answer generalization or release readiness.

## Hypotheses

All models are preregistered, parameter-free predictions about individual false-credit rate on this fixed panel. They can all fail.

### H1 (addresses RQ1): Null response model

- Expected observation: formats 0, 1, and 2 each have individual false-credit rate 3/162.
- Rejection observation: a measured candidate rate differs from the constant prediction, subject to the small sample and historical reference limitation.
- Status: preregistered. Model: [models/null.py](models/null.py).

### H2 (addresses RQ1): Structured output is sufficient

- Expected observation: format 0 has rate 3/162; formats 1 and 2 have zero individual false credits.
- Rejection observation: either new format has any individual false credit.
- Status: preregistered. Model: [models/structured.py](models/structured.py).

### H3 (addresses RQ1): Added consistency instruction is required

- Expected observation: formats 0 and 1 have rate 3/162; format 2 has zero individual false credits.
- Rejection observation: format 2 has any false credit, or format 1 reaches zero under this panel.
- Status: preregistered. Model: [models/consistency.py](models/consistency.py).

## Experiment Design

- Independent factor changed: output representation, from attribution-only explanation text (format 0) to JSON `evidence_checks` (format 1); format 2 adds an LLM decision-consistency instruction. Instruction packaging and length change with representation.
- Factors held constant: six complete case histories and inventories, revised KPs and references, candidate08 source, qwen3.8-flash temperature 0/max tokens 2400/thinking off, three votes, unchanged event handler and up to two format attempts.
- Data or inputs: `../raw/model-01/frozen.json`; historical format 0 uses AutoSciLab01 query 2 and 5 receipts. Each candidate has six turns, 27 majority judgments and 81 member judgments.
- Evaluation method: import immutable handler reports and receipts; verify hashes, majority correctness, member false-credit rate, handler failures, control correctness, and 18 final responses' declared schema shape and selected-event consistency. Schema checks do not grade semantic adequacy.
- Stopping rule: at most two new candidate queries and 72 new provider dispatches, including repairs; each candidate reserves up to 36 slots. Report failures and partial runs.
- Known confounders: historical reference versus new calls, exposed development cases, and output length/attention changes. The two new formats may be measured in acquisition order rather than randomized order.

## Execution Commands

Commands 1–7 were executed by the orchestrator after the plan. All commands use the repository worktree above. The provider environment is the existing `tutor-system/.env` or equivalent variables; its exact loaded file is Unknown from the supplied execution record and should be confirmed from the run operator's environment before final reproduction claims. An independent review file existed before each freeze and its hash is in the frozen artifact.

### Command 1: Freeze structured candidate

- Status: Executed as written, 2026-12-09T19:40:43Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0; provider configuration present, exact environment-file reference Unknown and to be confirmed from operator record. Output: `../raw/autoscilab-02/structured/frozen.json`, fingerprint `b23c1c3ce32e67b8247edd770e2c27981c76ce2d0de8f35848aa6dfaa1a33038`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --patch evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-02/STRUCTURED-PATCH.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-02/PLAN.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-02/REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/structured/frozen.json
```

### Command 2: Run structured candidate

- Status: Executed as written, 2026-12-09T19:40:43Z–19:41:14Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0 and configured real provider; exact environment-file reference Unknown and to be confirmed from operator record. Output: `../raw/autoscilab-02/structured/candidate/` and `provider-attempts/`; 18 completed provider calls, zero dispatch-uncertain calls.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/structured/frozen.json --num-workers 2
```

### Command 3: Report structured candidate

- Status: Executed as written, 2026-12-09T19:41:34Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0; no provider call. Output: `../raw/autoscilab-02/structured/report.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/structured/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/structured/report.json
```

### Command 4: Freeze consistency candidate

- Status: Executed as written, 2026-12-09T19:42:09Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0; provider configuration present, exact environment-file reference Unknown and to be confirmed from operator record. Output: `../raw/autoscilab-02/consistency/frozen.json`, fingerprint `3c956d5f55bd1490baffdc28ddec469377881a2cff9447e7ed5dc72cd81f0cde`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --patch evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-02/CONSISTENCY-PATCH.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-02/PLAN.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-02/REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/consistency/frozen.json
```

### Command 5: Run consistency candidate

- Status: Executed as written, 2026-12-09T19:42:09Z–19:42:47Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0 and configured real provider; exact environment-file reference Unknown and to be confirmed from operator record. Output: `../raw/autoscilab-02/consistency/candidate/` and `provider-attempts/`; 18 completed provider calls, zero dispatch-uncertain calls.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/consistency/frozen.json --num-workers 2
```

### Command 6: Report consistency candidate

- Status: Executed as written, 2026-12-09T19:43:12Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0; no provider call. Output: `../raw/autoscilab-02/consistency/report.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/consistency/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/consistency/report.json
```

### Command 7: Import and check structured measurements

- Status: Executed, 2026-12-09T19:41:34Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0; no provider call. Output: `../raw/autoscilab-02/structured/measurement.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-02/measurement.cjs 1 evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/structured/measurement.json
```

### Command 8: Import and check consistency measurements

- Status: Executed, 2026-12-09T19:43:12Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0; no provider call. Output: `../raw/autoscilab-02/consistency/measurement.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-02/measurement.cjs 2 evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-02/consistency/measurement.json
```

The exact engine commands are still Unknown from the supplied operator record. The command-launch deviation and corrected engine history are recorded below; add exact command lines and execution environment when the orchestrator supplies them.

## Results

### Result 1: Historical format-0 reference

- Informs: RQ1, H1–H3. Run status: completed in the prior experiment, reused here with zero new calls.
- Input and configuration: six fixed turns, 27 KPs per query, attribution-only format 0, qwen3.8-flash, three votes; AutoSciLab01 queries 2 and 5.
- Output and metric: 54/54 majority correct across both queries and 3/162 individual votes falsely Covered an item. These are historical observations, not a simultaneous control for format 1 or 2.
- Evidence: [prior results](../autoscilab-01/RESULTS.md), `../raw/autoscilab-01/query-2/report.json`, and `../raw/autoscilab-01/query-5/report.json`.

### Result 2: Structured format-1 screen

- Informs: RQ1, especially H2. Run status: completed small screen; candidate rejected by preregistered gates.
- Input: frozen six-case panel, fingerprint `b23c1c3ce32e67b8247edd770e2c27981c76ce2d0de8f35848aa6dfaa1a33038`; source baseline `08efde3351723ba0a37c31862f0c040a4a4d4105` plus uncommitted successor plan, review, patch and measurement files. Configuration: [STRUCTURED-PATCH.json](STRUCTURED-PATCH.json), three votes per turn, 18 actual calls, no handler failure or uncertain dispatch.
- Output: [report.json](../raw/autoscilab-02/structured/report.json), [measurement.json](../raw/autoscilab-02/structured/measurement.json), and six complete case receipts with provider requests/responses under `../raw/autoscilab-02/structured/`.
- Metric and value: 25/27 majority events matched the reference; one majority false Covered and zero majority missed Covered. Four of 81 member judgments falsely Covered an item. Three of 18 final responses passed declared evidence-check structure, with 15 invalid: 14 responses had a nonempty unrelated component and one lacked or duplicated an item record. Schema checks grade declared structure, not semantic soundness. All 18 calls completed, with zero format repairs or handler failures.
- Observation: the contextual photo answer improved from the reused screen baseline, but iTunes KP1 still received an initial signal and movie KP2 still received full credit against its initial-signal reference. The old `screen-replay` report baseline is its saved model-01 candidate repetition, 24/27; the experiment's historical format-0 reference is the later attribution-only pair at 27/27 twice. These distinct baselines must not be pooled or relabeled.
- Interpretation: format 1 fails the no-false-credit and 18/18 structure gates. It does not support H2's zero-false-credit prediction on this panel. The comparison does not isolate the effect of JSON structure from prompt packaging or time.
- Evidence path and integrity: frozen file SHA256 `40b491b27d23cd3d681d1b79c0fa40cd31d2361a389cac4095f2477c8ea4c185` (2,063,696 bytes); report SHA256 `45e5e6450ff150ce4ccae548f420cdae73877ca7ffd6c2f9b8d0891e53b13afd` (6,694 bytes); measurement SHA256 `2a31c70d15f1885dbad1d8cbc0f454539fc89f5dfe86d3380fd6b72d40b93eb8` (13,695 bytes). The raw structured directory currently contains 47 files, 5,180,712 bytes; its six case receipts and 36 request/response attempt files preserve input-output pairs and hashes.
- Provider-reported usage: 67,410 prompt tokens and 19,545 completion tokens, 86,955 total; dollar cost Unknown without a verified price.

### Result 3: Consistency format-2 screen and final engine result

- Informs: RQ1, especially H3. Run status: completed small screen; candidate rejected by preregistered gates. Engine protocol completed separately.
- Input: the same six-case panel and source baseline as Result 2; frozen consistency fingerprint `3c956d5f55bd1490baffdc28ddec469377881a2cff9447e7ed5dc72cd81f0cde`. Configuration: [CONSISTENCY-PATCH.json](CONSISTENCY-PATCH.json) adds a decision-consistency instruction to the structured output format. Three votes per turn; 18 real provider calls, no handler failure or uncertain dispatch.
- Output: [report.json](../raw/autoscilab-02/consistency/report.json), [measurement.json](../raw/autoscilab-02/consistency/measurement.json), six case receipts and 36 request/response attempt files under `../raw/autoscilab-02/consistency/`; [final engine result](../raw/autoscilab-02/engine/final_result.json).
- Metric and value: 24/27 majority events matched reference; one majority false Covered and one missed Covered. Four of 81 member judgments falsely Covered an item. Six of 18 final responses passed declared evidence-check structure; 12 failed. All 18 calls completed without format repair or handler failure. Provider-reported usage: 69,552 prompt tokens plus 19,522 completion tokens, 89,074 total; dollar cost Unknown.
- Observation: iTunes KP1 received an initial signal against no event; movie KP2 received demonstrated understanding against initial signal; photo KP2 received initial signal against demonstrated understanding. The prior saved model-01 baseline shown in the screen report is 24/27; the separate historical attribution-only reference was 27/27 twice. The two new candidates used 36 calls and 176,029 provider-reported tokens combined.
- Interpretation: format 2 fails both semantic and schema gates. It does not support H3's zero-false-credit prediction on this panel. The final engine audit passed its protocol checks, but `development_gate_passed` and `production_ready` are both false. The null model's bootstrap selection frequency of 1.0 is a relative ranking within three misspecified predictions: all predicted individual false-credit rates differ from the new 4/81 observations. This is not mechanism validation or an adoption decision.
- Evidence path and integrity: frozen SHA256 `0bfe83cd94da7b02d93339a9fa011e1ce918607564007b3b01818bf9d58e04a3` (2,065,053 bytes); report SHA256 `06b5ac8c89ecf0ec0382f0fdce0fa9a4d42d836e5d084736fb066c3e9de81cc8` (6,669 bytes); measurement SHA256 `1d680f869379d988f07ed60b49c3967b6af2232d593c138aa0184c0d6e5acf7f` (13,163 bytes). Consistency raw directory contains 47 files, 5,268,086 bytes. Its receipts preserve all input-output pairs and receipt hashes.

## Iterations

### Iteration 1: 2026-12-09T19:41:34Z

- Hypothesis: H2; the format-1 screen also informs H1 and H3.
- Source commit: `08efde3351723ba0a37c31862f0c040a4a4d4105`, plus frozen uncommitted successor files listed in `frozen.json` with hashes.
- Files or configs changed: `autoscilab-02/STRUCTURED-PATCH.json` changes output representation to evidence-check fields while retaining attribution; `autoscilab-02/PLAN.md`, `REVIEW.md`, `environment.json`, models and measurement importer document and measure this candidate. No deployed source was changed by the run.
- Commands: 1–3 and 7 above. Result: 2 above.
- Decision: reject. Four individual false credits, one majority false Covered, and only 3/18 structurally valid final responses fail the fixed screen gates.
- Revision note: none; format 2 was already frozen in the plan as the remaining candidate.

### Iteration 2: 2026-12-09T19:43:12Z

- Hypothesis: H3; the final comparison also informs H1 and H2.
- Source commit: `08efde3351723ba0a37c31862f0c040a4a4d4105`, plus frozen uncommitted successor files and hashes in `frozen.json`.
- Files or configs changed: `autoscilab-02/CONSISTENCY-PATCH.json` adds an LLM decision-consistency instruction to the structured candidate; the frozen files and importer preserve its exact candidate and measurement. No deployed source was changed by the run.
- Commands: 4–6 and 8 above; engine history records subsequent manual observation, fit, memory update and finalize. Result: 3 above.
- Decision: reject. One majority false Covered, one missed Covered, four individual false credits and only 6/18 structurally valid responses fail the fixed screen gates. The engine audit passed but the product development gate did not.
- Revision note: no hypothesis was rewritten; all three numerical models remain unvalidated for the observed new rates.

## Corrections And Deviations

- 2026-12-09: The orchestrator accidentally invoked the AutoSciLab engine script directly without Python for `observe`, `fit`, and `acquire`; all three failed with permission denied and exit 1. The same three operations were retried successfully using `/Users/admin/anaconda3/bin/python` while the consistency candidate was running. Those failures used no provider calls. Exact shell command lines and timestamps of the failed/retried invocations remain Unknown from the supplied record; the engine's successful observation/fit/acquire events are in `../raw/autoscilab-02/engine/history.jsonl`.
- 2026-12-09: The consistency candidate was launched before the repaired acquisition. Format 2 was the sole remaining candidate predetermined in [PLAN.md](PLAN.md), but its dispatch must not be described as prospectively selected by that later acquisition. The later engine history records an acquisition selection of format 2 at 19:42:24Z.
- 2026-12-09T19:45:10Z: The canonical Results address moved from `../raw/autoscilab-02/structured/measurement.json` to `../raw/autoscilab-02/engine/final_result.json` after the final audit. The earlier path remains the format-1 measurement. No candidate was selected for adoption.

## Analysis Notes

- 2026-12-09T19:42:52Z: Structured candidate measurement was complete; consistency output was pending at that time. The complete format-1 receipt set is preserved, including false-credit cases and schema errors. Schema invalidity is not a substitute for semantic error analysis, and the reverse is also true.
- 2026-12-09T19:44:03Z: The engine finalized with all seven protocol audit checks passing. The final file explicitly marks the development gate and production readiness false. Its selected null model has bootstrap frequency 1.0 among the three candidate predictions, while every candidate prediction misses the observed new false-credit rate. It is a constrained comparison result, not a validated explanation.

- 2026-12-09 later evaluation direction: The user challenged repeated tuning against the 27-point panel and the zero-individual-vote gate. Preserve H1–H3, the fixed gate and the failed candidate verdicts above. The attribution-only package remains the strongest repeated final-majority result on this exposed panel, but it has not been broadly validated. Next freeze it for independent production and ordinary-case final-majority evaluation with the existing macro F1 target above 0.90; treat individual votes as diagnostics. Final acceptance criteria are under revision; no historical screen is retroactively passed.

## Next Research Directions

### Direction 1: Does a candidate with valid evidence records also make semantically sound decisions?

- Motivating evidence: prior attribution-only majority success retained minority false credit, and requested task records were inconsistently emitted.
- Factor to change: output representation and then decision-consistency wording, measured as two separately frozen formats.
- Factors to hold constant: panel, references, model settings, handler, attribution instruction, and vote count.
- Evaluation: inspect immutable case-level votes and declared evidence checks; apply all development gates. A passing small screen requires independent unseen, ordinary, sequential, tutor and hosted acceptance later.
- Priority: high because residual false credit is the blocking defect.
- Disposition 2026-12-09: both frozen formats were measured and rejected on this panel. Continue with evidence-backed repair and a separate full acceptance sequence; do not promote either structured output candidate.
