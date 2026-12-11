# Intent

Record the preregistered paired prompt comparison on new synthetic cases, exact execution and the evidence needed to interpret its final handler decisions.

# Experiment: Paired attribution comparison on new synthetic cases

## Metadata

- Log status: completed one-repetition diagnostic; H1's continuation criteria met on this small set, formal acceptance false.
- Created: 2026-12-09T20:40:33Z
- Updated: 2026-12-09T20:45:35Z
- Author or agent: Codex experiment-log-writer, using the orchestrator's design.
- Repository: PhishingTrainingProgram.
- Initial source commit: `9e50cf3b6041328f0d90152f8a5d7f941d95d253`; new holdout artifacts are uncommitted at plan creation.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`.
- Results address: [paired raw report](../raw/holdout-attribution-01/report.json), with frozen manifest, both arms' case receipts and 36 provider request/response pairs under `../raw/holdout-attribution-01/`.
- Configuration: [immutable PLAN.md](PLAN.md), `../holdout-replay.cjs`, source `../raw/model-01/frozen.json`, six cases `../raw/holdout-07/cases.harness.json`, and independent `REVIEW.md` required before freeze.

## Research Questions

### RQ1: On newly authored synthetic cases, does frozen attribution-only improve final three-vote handler decisions over candidate08 without worse false or missed Covered outcomes?

- Origin: Derived from [AutoSciLab01's experiment log](../autoscilab-01/experiment_log.md) and the [evaluation gate revision](../EVALUATION-GATE-REVISION.md).
- Prior result motivating this question: attribution-only scored 27/27 majority correct twice on six repeatedly used production-derived turns; that result does not establish generalization. The case author did not read target prompts or prior cases according to [metadata](../raw/holdout-07/metadata.json).
- Answer criterion: one fresh paired repetition over six cases and 28 KP judgments in each arm. Candidate macro F1 must be strictly above 0.90, with zero candidate error judgments and no regression versus the fresh candidate08 arm in macro F1, unsupported Covered or missed Covered. Missing cases/judgments forbid diagnostic advancement; consequential errors require disposition. This is not formal acceptance.

## Hypotheses

### H1 (addresses RQ1): Attribution-only improves the paired final decisions without regression

- Expected observation: candidate macro F1 strictly above 0.90, zero candidate error judgments, and no regression in macro F1, unsupported Covered or missed Covered versus the same-run candidate08 arm.
- Rejection observation: any criterion fails or a case/judgment is missing. A consequential mistake needs explicit disposition before release even if the aggregate metrics pass.
- Status: preregistered, diagnostic one-repetition prediction.

## Experiment Design

- Independent factor changed: candidate08 prompt versus attribution-only prompt, using fresh calls in both arms.
- Factors held constant: six new synthetic cases, 28 frozen KP references, complete inventories/histories, model-01 candidate qwen3.8 settings for both arms, actual three-vote handler and up to two format attempts.
- Data or inputs: `../raw/holdout-07/cases.harness.json`; six cases and 28 point judgments. Author exposure is recorded in `../raw/holdout-07/metadata.json`. Independent label review agreed on 27/28, one specification issue was adjudicated, and zero labels remain unresolved; see `../raw/holdout-07/adjudication.json`.
- Evaluation method: compare final handler events with the frozen references; report macro F1, class supports, confusion matrices, per-class precision/recall, unsupported Covered, missed Covered, errors/missing, member-vote diagnostics, repairs and provider usage for both arms.
- Stopping rule: one paired repetition, 36 initial provider calls and at most 72 including repairs. `--num-workers 100` permits 12 arm-case jobs and up to 36 initial calls concurrently, with the actual provider-call limiter set to 100. Preserve failed calls in denominators and all requests/responses.
- Known confounders: small synthetic set, one repetition, author and label review limitations. It is not a population estimate or a substitute for full production, ordinary, three-generation, journey or hosted acceptance.

## Execution Commands

All commands are Planned, not executed by this entry. Run from the worktree in Metadata using Node v22.12.0; record the actual provider environment-file reference without secrets at execution. The frozen artifact hashes [PLAN.md](PLAN.md) and independent review.

### Command 1: Freeze both prompts and cases

- Status: Executed as written, 2026-12-09T20:44:02Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, no provider dispatch; exact environment-file reference Unknown from operator record. Output: `../raw/holdout-attribution-01/frozen.json`, fingerprint `303dc8ddd7c7be90cc8a2da2ed58c007dc1d0113ccb67fb94cd2bec2722141f7`.

```bash
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-07/cases.harness.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-attribution-01/PLAN.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-attribution-01/REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/frozen.json
```

### Command 2: Run paired fresh arms

- Status: Executed as written with `--num-workers 100`, 2026-12-09T20:44:09Z–20:44:16Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0 and configured real provider; exact environment-file reference Unknown from operator record. Output: `../raw/holdout-attribution-01/{baseline,candidate}/` and `provider-attempts/`. Provider I/O window: 20:44:10.731Z–20:44:16.870Z, 6.139 seconds. Thirty-six completed calls, zero repairs or uncertain dispatches.

```bash
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/frozen.json --num-workers 100
```

### Command 3: Report paired final decisions

- Status: Executed as written, 2026-12-09T20:44:37Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0, no provider dispatch. Output: `../raw/holdout-attribution-01/report.json`.

```bash
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/report.json
```

## Results

### Result 1: Fresh paired synthetic-case diagnostic

- Informs: RQ1 and H1. Run status: completed one repetition in both arms; continuation criteria met on this set, formal acceptance false.
- Input: frozen six synthetic cases and 28 point references, fingerprint `303dc8ddd7c7be90cc8a2da2ed58c007dc1d0113ccb67fb94cd2bec2722141f7`. Labels have 23 no-event, three initial-signal and two demonstrated-understanding references. Independent review agreed on 27/28 and adjudicated one specification issue with none unresolved. Configuration: fresh candidate08 baseline and frozen attribution-only candidate, same model-01 candidate qwen3.8 settings, three-vote handler, `--num-workers 100`.
- Output: [report.json](../raw/holdout-attribution-01/report.json), six receipts per arm and 36 request/response pairs. No case or judgment is missing. Both arms have 27/28 correct final events, macro F1 0.926241134751773, zero unsupported Covered, zero missed Covered and zero errors. Both under-credited `h07-b` point 3 by returning no event for a reference initial signal; this is a non-Covered class error, so it is absent from the Covered-only missed metric.
- Observation: candidate meets this small set's macro F1 >0.90, zero-error and no-regression continuation criteria, but it does not improve on the fresh baseline. The same single initial-signal error appears in both arms. Individual member votes are retained for diagnostics; they are not a release veto or the reason for this verdict.
- Interpretation: H1's prespecified continuation criteria hold on this small paired set. The result does not overturn the failed broader production-derived panel, establish generalization, or satisfy formal acceptance. The combined verification remains failed because the 21-case broader run had macro F1 0.679 and nine errors. No prompt is accepted or deployed.
- Cost and provenance: 36 completed provider calls, 123,132 prompt plus 7,037 completion tokens, 130,169 total; verified dollar cost Unknown. Frozen manifest SHA256 `6cd98ddb419d10684cf42b4acc6769acee305013abf1eca1839255740d200b37` (276,232 bytes); report SHA256 `05a09c394d3c92f3ca1f258979131eb65a48feb39b2e49c62272cb82c26ef4bd` (10,697 bytes). Raw directory contains 87 files, 4,970,508 bytes, including all input-output pairs and hashes.

## Iterations

### Iteration 1: 2026-12-09T20:44:37Z

- Hypothesis: H1.
- Source commit: `9e50cf3b6041328f0d90152f8a5d7f941d95d253` at plan creation; the frozen artifact records the exact prompt, case, review and dependency hashes.
- Files or configs changed: prompt arm only, candidate08 baseline versus attribution-only candidate, with full case data held constant. No runtime prompt or canonical KP was changed by this replay.
- Commands: 1–3 above. Result: 1 above.
- Decision: diagnostic continuation criteria supported on this six-case set; formal acceptance remains false and the broader production-derived failure blocks combined advancement.
- Revision note: none; the planned gate was not changed after seeing the output.

## Corrections And Deviations

- 2026-12-09T20:45:35Z: The Results address changed from `Not produced` to `../raw/holdout-attribution-01/report.json` after the completed paired diagnostic. All 28 judgments per arm are present.
- 2026-12-09: Environment-source clarification for the execution entries above: `evals/promptfoo/v1/runner.js` reads the worktree's `tutor-system/.env` and applies `process.env` overrides. The operator record did not identify which individual provider settings, if any, were overridden; no secret values were inspected.

## Analysis Notes

- The one-repetition paired result will be diagnostic. Formal acceptance still requires broader panels, three generations per case, appropriate independently checked labels, sequential tutor/progress and hosted release checks.

## Next Research Directions

### Direction 1: Does a favorable paired diagnostic replicate on broader ordinary and hosted journeys?

- Motivating evidence: the prior gain was confined to six familiar turns; this new set has only six synthetic cases.
- Factor to change: larger ordinary and true unseen case coverage, then sequential and hosted conditions.
- Factors to hold constant: frozen prompts, labels, handler, metrics and inference settings.
- Evaluation: three independent generations per case, required partition macro F1, consequential-error review, learner progress and tutor behavior across turns, hosted persistence and release gates.
- Priority: high if the paired diagnostic meets its gate; no release inference follows directly from this run.
