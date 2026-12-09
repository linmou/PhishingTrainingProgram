# Intent

Record a bounded test of generic learner-requirement labels in the classifier input, including its historical reference, actual execution, and remaining acceptance work.

# Experiment: Explicit learner requirements in target input

## Metadata

- Log status: completed bounded experiment; candidate failed the development gate and remains unaccepted.
- Created: 2026-12-09T19:46:48Z
- Updated: 2026-12-09T19:57:04Z
- Author or agent: Codex experiment-log-writer, using the orchestrator's plan.
- Repository: PhishingTrainingProgram.
- Initial source commit: `08efde3351723ba0a37c31862f0c040a4a4d4105`; successor02/03 files are uncommitted at log creation.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`.
- Results address: [final engine result](../raw/autoscilab-03/engine/final_result.json). The earlier partial address was [label screen report](../raw/autoscilab-03/labels/report.json); all raw receipts remain under `../raw/autoscilab-03/labels/`.
- Configuration: [PLAN.md](PLAN.md), [input-screen.cjs](input-screen.cjs), retained attribution instruction in `../autoscilab-01/interventions.json`; independent [REVIEW.md](REVIEW.md) is required before freeze.

## Research Questions

### RQ1: Do generic learner-requirement labels in the full knowledge-point input eliminate the remaining false-credit votes while preserving the attribution-only prompt's correct majority judgments?

- Origin: Derived from [successor02 experiment log](../autoscilab-02/experiment_log.md).
- Prior result motivating this question: structured evidence fields scored 25/27 with four individual false credits; adding a consistency instruction scored 24/27 with four individual false credits. Saved movie votes repeatedly omitted the observation task despite the full target text.
- Answer criterion: one frozen input-label candidate is compared with saved attribution-only query 2 and the query 5 variation. The candidate screens in only with 27/27 correct majority decisions, zero individual false credits, zero handler errors, and unchanged controls. A passing screen still requires full production, ordinary, unseen, sequential, tutor, hosted, staging and production acceptance.

## Hypotheses

These parameter-free predictions address RQ1 and refer to individual false-credit rate on the fixed panel. They are preregistered screening predictions, not general laws.

### H1 (addresses RQ1): Labels leave the error rate unchanged

- Expected observation: candidate rate remains 3/162, the pooled historical attribution-only rate.
- Rejection observation: observed candidate rate differs from that prediction, while noting one 81-vote candidate batch cannot establish a stable rate.
- Status: preregistered.

### H2 (addresses RQ1): Labels completely repair false credit

- Expected observation: candidate rate is zero individual false credits.
- Rejection observation: any individual vote falsely Covers a reference-uncovered item.
- Status: preregistered.

### H3 (addresses RQ1): Labels regress to prior false-credit level

- Expected observation: candidate rate is 6/81 individual false credits.
- Rejection observation: observed candidate rate differs from 6/81.
- Status: preregistered.

## Experiment Design

- Independent factor changed: line-initial `Observation task:` becomes `Required learner demonstration — observation:` and `Behavior task:` becomes `Required learner demonstration — behavior:` in every full KP target shown to the classifier. Text after labels is identical.
- Factors held constant: complete six-case inventories, dialogue, 27 reference judgments, attribution-only prompt, qwen3.8-flash temperature 0/max tokens 2400/thinking off, three votes, up to two format attempts, and unchanged whole-item LLM event handler. Canonical KPs and runtime are untouched.
- Data or inputs: `../raw/model-01/frozen.json`; saved attribution-only query 2 is the paired historical reference (27/27 majority, one individual false credit), with query 5 retained for temporal variation (27/27, two individual false credits). Pooled reference: 3/162 individual false credits; zero new reference calls.
- Evaluation method: actual handler receipts and immutable screen report for majority agreement, false Covered, missed Covered, member votes, errors and controls; manual engine import of observed rates. No semantic comparison of response wording.
- Stopping rule: one new candidate query, 18 initial provider requests and at most 36 including repairs. The label candidate is frozen and independently reviewed before dispatch. User-requested `--num-workers 100` is bounded by the six-case adapter to six concurrent case jobs, permitting up to 18 initial LLM calls. Failure or partial execution stays in the denominator. This concurrency differs from the historical two-worker run and may affect provider load or timing.
- Known confounders: historical rather than concurrent reference, exposed development cases, and possible prompt attention changes from generic input labels. A one-batch screen cannot calibrate model confidence or establish generalization.

## Execution Commands

Commands 1–3 were executed by the orchestrator after this plan. Working directory is the repository worktree in Metadata. The exact provider environment-file reference is Unknown from the supplied execution record and should be confirmed from the operator's environment without disclosing secrets. The independent review existed before freeze and its hash is in the frozen artifact.

### Command 1: Freeze reviewed label candidate

- Status: Executed as written, 2026-12-09T19:49:22Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, no provider dispatch; exact environment-file reference Unknown. Output: `../raw/autoscilab-03/labels/frozen.json`, fingerprint `7e74892b357ca612e98ab405b9e2ed390967b7ebcd2f4bbed781b096b9f853ac`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/autoscilab-03/input-screen.cjs
```

### Command 2: Run label candidate

- Status: Executed as written with `--num-workers 100`, 2026-12-09T19:49:22Z–19:49:47Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, configured real qwen3.8-flash provider; exact environment-file reference Unknown. Output: `../raw/autoscilab-03/labels/candidate/` and `provider-attempts/`; 19 completed calls, one format repair, zero uncertain dispatches. One case produced `AI_OUTPUT_INVALID` after repair.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-03/labels/frozen.json --num-workers 100
```

### Command 3: Report label candidate

- Status: Executed as written, 2026-12-09T19:50:07Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, no provider dispatch. Output: `../raw/autoscilab-03/labels/report.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-03/labels/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-03/labels/report.json
```

The exact manual measurement-import and engine commands are Unknown until their entry points and run order are supplied. Append them with timestamps, environment, exit status and evidence paths after execution.

## Results

### Result 1: Historical attribution-only reference

- Informs: RQ1 and H1–H3. Run status: completed in AutoSciLab01; zero new reference calls.
- Input and configuration: same six cases and 27 KP judgments per query, attribution-only prompt, full canonical KP text, three votes; query 2 and query 5 were separate prior runs.
- Output and metric: query 2 scored 27/27 majority correct with one of 81 individual false-credit judgments; query 5 scored 27/27 with two of 81, pooled 3/162. This is a historical reference, not a simultaneous control. Evidence: [prior results](../autoscilab-01/RESULTS.md), `../raw/autoscilab-01/query-2/report.json`, `../raw/autoscilab-01/query-5/report.json`.

### Result 2: Input-label candidate screen

- Informs: RQ1 and H1–H3. Run status: completed screen with one invalid case; candidate rejected by the fixed gate.
- Input: frozen six-case panel fingerprint `7e74892b357ca612e98ab405b9e2ed390967b7ebcd2f4bbed781b096b9f853ac`, source commit `08efde3351723ba0a37c31862f0c040a4a4d4105` plus frozen uncommitted label adapter, plan and review. Configuration: two generic target labels changed across all full KPs, task bodies unchanged, attribution-only prompt, 100 requested workers bounded to six concurrent cases and 18 initial votes.
- Output: [report.json](../raw/autoscilab-03/labels/report.json), six candidate case receipts and 19 request/response pairs under `../raw/autoscilab-03/labels/`. All calls completed; one format repair ran and the photo case still ended `AI_OUTPUT_INVALID` because the output used `evidence_type: behavior` instead of allowed `action` in two attempts.
- Metric and value: 23/27 majority judgments correct, zero majority false Covered, one reported missed Covered, and four `error` judgments from the failed photo case. **All 23 available majority decisions matched the reference.** The reported missed Covered is the photo case's error against a Covered reference, not an observed semantic under-credit event. Individual votes include one false Covered out of 81 possible and four invalid judgments from the failed member response. No control regression was observed among available decisions; the failed case prevents full control verification.
- Observation: the movie and iTunes majority decisions matched their references. Two photo member votes matched all four references, while the invalid member and failed repair made the handler return `error` for all four photo KPs. The one individual false-credit vote prevents a zero-false-credit claim even apart from the handler failure.
- Interpretation: the input-label change did not pass the zero-error and zero-individual-false-credit screen. A valid decision on 23 items does not imply 27/27 agreement; the failed photo case must remain in the denominator. Higher concurrency than the historical reference may have affected timing or provider load, but the observed defect is invalid output shape and cannot be assigned to concurrency without a controlled comparison.
- Evidence and integrity: frozen SHA256 `5e0217c1cc6bb47ac51b3f789b410095ff197e4d31d7cc2e081d3df9f3523479` (2,080,598 bytes); report SHA256 `416611ddca9140e25dc09ee18a3400d0a01ffd023bcd8f7651f7c93ee65c2661` (6,533 bytes). The raw labels directory contains 47 files, 4,936,377 bytes, including 19 request/response pairs and all six case receipts. Provider-reported usage: 72,013 prompt tokens plus 6,930 completion tokens, 78,943 total; dollar cost Unknown without a verified rate. First call started 19:49:23.177Z; last ended 19:49:47.106Z, about 23.929 seconds.

## Iterations

### Iteration 1: 2026-12-09T19:50:07Z

- Hypothesis: H2 was the complete-repair prediction; Result 2 also informs H1 and H3.
- Source commit: `08efde3351723ba0a37c31862f0c040a4a4d4105`, plus frozen uncommitted adapter, plan and review files listed by hash in `frozen.json`.
- Files or configs changed: `autoscilab-03/input-screen.cjs` changes only two generic display labels in all full KP strings and retains the attribution-only prompt; `PLAN.md` records the 100-worker run and fixed gate.
- Commands: 1–3 above. Result: 2 above.
- Decision: reject. Four failed majority judgments and one individual false-credit vote fail the fixed gate. The available 23 majority decisions were correct, which remains a narrower observation.
- Revision note: no hypothesis or gate changed after seeing the result.

## Corrections And Deviations

- 2026-12-09: Before dispatch, the user requested 100 LLM workers. The earlier draft planned command used `--num-workers 2`; the planned command now uses `--num-workers 100`, matching [PLAN.md](PLAN.md). The adapter bounds concurrency to six cases, each with three initial votes. No provider call had been recorded in this log when this plan changed.
- 2026-12-09T19:51:29Z: The canonical Results address changed from `Not produced` to `../raw/autoscilab-03/labels/report.json` after the screen. Preserve this partial acceptance failure and append the final engine address after finalization.
- 2026-12-09T19:57:04Z: The canonical Results address moved to `../raw/autoscilab-03/engine/final_result.json` after engine finalization. The former screen report address remains above. Engine protocol audit passed at 19:51:38Z, while the stored final result marks development gate and production readiness false; no input label candidate was selected.

## Analysis Notes

- 2026-12-09T19:51:29Z: The handler's `error` event for all four photo points follows one member's invalid `evidence_type` in both initial and repair outputs. The report's missed-Covered count includes that error; it must not be described as a semantic under-credit. The one member false credit is a separate decision error.

- 2026-12-09 later evaluation direction: The user challenged the six-case perfect-majority and zero-individual-vote gate after repeated tuning. This label candidate's preregistered failure, four handler error judgments and one member false credit remain unchanged. Independently evaluate the frozen attribution-only package on broader production and ordinary cases using final majority updates and the existing macro F1 target above 0.90; individual votes remain diagnostics. Final acceptance criteria are under revision, and this result does not become a pass.

## Next Research Directions

### Direction 1: Does the label change repair component selection on the frozen panel?

- Motivating evidence: prior movie votes omitted its explicit observation requirement and two structured-output candidates did not repair false credit.
- Factor to change: generic labels in the complete KP input.
- Factors to hold constant: task bodies, histories, references, model and handler settings, attribution-only prompt.
- Evaluation: inspect all 27 majority and 81 member judgments against the frozen reference and strict screen. A passing candidate proceeds to full production and ordinary controls, independently labeled unseen cases, sequential progression, tutor integration and hosted acceptance.
- Priority: high because false credit is the unresolved product defect.
- Disposition 2026-12-09: this label-only candidate failed the bounded gate. Preserve failed raw responses and continue with a distinct evidence-backed repair; do not promote on available-case accuracy.
