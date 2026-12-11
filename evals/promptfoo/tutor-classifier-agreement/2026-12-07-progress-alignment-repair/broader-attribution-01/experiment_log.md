# Intent

Record the first broader diagnostic continuation of the frozen attribution-only classifier, preserving its historical comparator, real outputs, cost cap and limits on acceptance claims.

# Experiment: Broader attribution-only progress decisions

## Metadata

- Log status: completed diagnostic run; H1 unsupported and continuation gate failed.
- Created: 2026-12-09T20:20:35Z
- Updated: 2026-12-09T20:41:00Z
- Author or agent: Codex experiment-log-writer, using the orchestrator's supplied plan facts.
- Repository: PhishingTrainingProgram.
- Initial source commit: `c665938956a05e4ac1e7bee70a411070ad1fc74b`; new broader-evaluation artifacts are uncommitted at log creation.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`.
- Results address: [raw report](../raw/broader-attribution-01/report.json), with frozen manifest, 21 case receipts and 67 request/response pairs under `../raw/broader-attribution-01/`.
- Configuration: [immutable PLAN.md](PLAN.md), `../broader-replay.cjs`, and independent `REVIEW.md` required before freeze.
- Candidate identity: attribution-only prompt SHA256 `747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6`.
- Comparator: saved model-01 qwen3.8 candidate repetition 1, historical and not a simultaneous control.

## Research Questions

### RQ1: On the broader exposed production-derived panel, does the frozen attribution-only candidate improve final progress decisions without regression against the saved qwen3.8 candidate comparator?

- Origin: Derived from [AutoSciLab01's experiment log](../autoscilab-01/experiment_log.md) and the [evaluation gate revision](../EVALUATION-GATE-REVISION.md).
- Prior result motivating this question: attribution-only reached 27/27 final majority decisions in two repetitions of six exposed turns, with three false-credit member votes among 162. Repeated tuning on those turns creates overfitting risk; the candidate has not been broadly validated.
- Answer criterion: one diagnostic run over 21 production-derived cases and 98 KP judgments. Check final delivered majority events for macro F1 strictly above 0.90, zero candidate error judgments, and no regression versus the saved comparator on the same cases in macro F1, unsupported Covered or missed Covered. Missing cases or judgments forbid advancement. Record consequential errors for disposition before release. One repetition cannot establish formal acceptance.

## Hypotheses

### H1 (addresses RQ1): Attribution-only improvement extends to the full production-derived panel

- Expected observation: final three-vote handler events have macro F1 strictly above 0.90, zero candidate error judgments, and no regression versus saved model-01 candidate repetition 1 in macro F1, unsupported Covered or missed Covered on the same 21 cases and 98 references.
- Rejection observation: any diagnostic criterion fails, or a case or judgment is missing. Consequential errors require disposition before release even if aggregate metrics pass.
- Status: preregistered. This is a one-repetition diagnostic prediction, not formal acceptance or release approval.

## Experiment Design

- Independent factor changed: the frozen attribution-only prompt versus the saved qwen3.8 candidate prompt.
- Factors held constant: 21 production-derived cases, 98 point references, qwen3.8 target model and relevant inference settings, unchanged three-vote handler, event selection and scoring. Exact frozen configuration and hashes will be recorded after freeze.
- Data or inputs: the complete existing production-derived panel, 21 cases and 98 KP judgments; prior model-01 candidate repetition 1 receipts provide the saved temporal comparator. Frozen manifest path: `../raw/broader-attribution-01/frozen.json`; fingerprint pending freeze.
- Evaluation method: score the actual handler's final majority events against reviewed references with macro F1, class supports and confusion matrix; count unsupported Covered, missed Covered, invalid/error judgments, repairs and provider usage. Compare the same 21 cases and 98 judgments with the saved comparator. Zero candidate error judgments and no missing case/judgment are required for diagnostic advancement. Inspect individual votes diagnostically; an isolated wrong member vote is not a universal veto.
- Stopping rule: one new candidate repetition, 63 initial real provider calls and at most 126 including format repairs. User-requested concurrency is 100 case workers, bounded by 21 cases and allowing up to 63 initial provider calls concurrently. Reserve the full repair allowance before dispatch. No additional prompt tuning is part of this plan.
- Known confounders: the comparator was run earlier, so temporal provider variation remains; the panel is production-derived but exposed during development and not a truly unseen holdout. One repetition cannot satisfy formal acceptance's three independent generations per case or hosted journey gates.

## Execution Commands

All commands below are Planned, not executed by this entry. Working directory is the worktree in Metadata; Node v22.12.0 and configured provider environment are expected. Record the actual environment-file reference without secrets at execution. The frozen artifact hashes [PLAN.md](PLAN.md) and independent review.

### Command 1: Freeze candidate and comparator

- Status: Executed as written, 2026-12-09T20:26:21Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0; no provider dispatch; exact environment-file reference Unknown from operator record. Output: `../raw/broader-attribution-01/frozen.json`, fingerprint `86e779990200758bc2e69f33b6c03ce8e6cb0cf25c226fddba078c7eca300428`.

```bash
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-attribution-01/PLAN.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-attribution-01/REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/broader-attribution-01/frozen.json
```

### Command 2: Run one repetition with 100 requested workers

- Status: Executed as written with `--num-workers 100`, 2026-12-09T20:39:11Z–20:39:40Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0 and configured real provider; exact environment-file reference Unknown from operator record. Output: `../raw/broader-attribution-01/candidate/` and `provider-attempts/`. Provider I/O window: 20:39:12.802Z–20:39:40.505Z, 27.703 seconds; 67 completed calls including four format repairs, zero uncertain dispatches.

```bash
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/broader-attribution-01/frozen.json --num-workers 100
```

### Command 3: Report final decisions and errors

- Status: Executed as written, 2026-12-09T20:39:49Z, exit 0. Working directory: repository worktree in Metadata. Environment: Node v22.12.0; no provider dispatch. Output: `../raw/broader-attribution-01/report.json`.

```bash
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/broader-attribution-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/broader-attribution-01/report.json
```

Any separate score/audit command remains Unknown until its exact entry point is supplied; do not infer it.

## Results

### Result 1: Broader exposed-panel diagnostic

- Informs: RQ1 and H1. Run status: completed one repetition; continuation gate failed. Input: frozen 21 production-derived cases and 98 KP references, fingerprint `86e779990200758bc2e69f33b6c03ce8e6cb0cf25c226fddba078c7eca300428`. Configuration: frozen attribution-only prompt SHA256 `747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6`, qwen3.8 and unchanged three-vote handler; comparator is saved model-01 candidate repetition 1, not a simultaneous run.
- Output: [report.json](../raw/broader-attribution-01/report.json), 21 case receipts and 67 request/response pairs. All 21 cases are present, but two case jobs ended with handler errors: photo-check and cyber-report-support. Nine of 98 final judgments are `error`, retained in the denominator. There were four format repairs, no uncertain dispatches.
- Metric and value: candidate 82/98 correct, macro F1 0.6787624140565317, four unsupported Covered, three missed Covered, nine errors; saved comparator 92/98 correct, macro F1 0.8238541793529005, four unsupported Covered, two missed Covered, zero errors. Candidate fails macro F1 >0.90, no-regression in macro F1/missed Covered, and zero-error conditions. Class supports are 81 no-event, nine initial-signal and eight demonstrated-understanding judgments. Full confusion matrices and per-class precision/recall are in the raw report.
- Observation: broad replay did not extend the six-case attribution-only gain. In particular, handler failures make nine decisions unavailable. This is an actual real-provider run, not a mocked semantic test. It does not change the earlier 27/27 small-panel observation.
- Interpretation: H1 is unsupported by this diagnostic result; the candidate is not advanced on this exposed panel. The temporal comparator and one repetition limit causal attribution and do not establish formal acceptance or generalization. Individual member votes are diagnostic, not the basis of this failed continuation decision.
- Cost and provenance: 67 completed provider calls, with 267,993 prompt and 22,242 completion tokens, 290,235 total; verified dollar cost Unknown. Frozen manifest SHA256 `7ba38624bbf714df0fa3ca231dcec34758b71686d909dadee97f0204f87c3159` (6,974,514 bytes); report SHA256 `4287796f92ac0df47542eae42332896644847b5db8c0bfea6598e8543114424e` (24,532 bytes). The raw directory contains 158 files, 17,114,771 bytes. Provider requests/responses and case receipts preserve full input-output pairs and hashes.

## Iterations

### Iteration 1: 2026-12-09T20:39:49Z

- Hypothesis: H1.
- Source commit: `9e50cf3b6041328f0d90152f8a5d7f941d95d253` as the worktree baseline at dispatch; exact frozen prompt, cases, review and dependency hashes are in `frozen.json`.
- Files or configs changed: attribution-only prompt versus saved model-01 candidate repetition 1; no runtime prompt or canonical KP mutation by this replay.
- Commands: 1–3 above. Result: 1 above.
- Decision: reject diagnostic advancement because macro F1 0.679 is below 0.90 and below comparator 0.824, missed Covered rose 2→3, and nine errors violate the zero-error gate.
- Revision note: none; no threshold was changed after seeing the result.

## Corrections And Deviations

- 2026-12-09T20:41:00Z: The Results address changed from `Not produced` to `../raw/broader-attribution-01/report.json` after the diagnostic run. No case was omitted; nine error judgments remain explicit.
- 2026-12-09: Environment-source clarification for the execution entries above: `evals/promptfoo/v1/runner.js` reads the worktree's `tutor-system/.env` and applies `process.env` overrides. The operator record did not identify which individual provider settings, if any, were overridden; no secret values were inspected.

## Analysis Notes

- The earlier perfect small-screen gate and failed verdicts remain historical records. This continuation evaluates delivered majority decisions on a broader exposed panel; it cannot retrospectively pass those screens or establish release readiness.

## Next Research Directions

### Direction 1: Does a promising exposed-panel result generalize to genuinely unseen learners?

- Motivating evidence: the attribution-only gain was measured on six repeatedly used turns, and the planned 21-case panel is still exposed production-derived material.
- Factor to change: independent case source and labels, authored by someone who has not seen target prompts or development dialogues.
- Factors to hold constant: freeze the prompt, handler, scoring definitions and inference settings before holdout review.
- Evaluation: three independent generations per case for formal acceptance; macro F1 strictly above 0.90 overall and in required partitions, consequential-error disposition, then sequential tutor/progress and hosted checks.
- Priority: high if this diagnostic continuation meets its prespecified gate; it is needed before any release claim.
