# Paired attribution comparison on new synthetic cases

Intent: compare frozen candidate08 and attribution-only classifier prompts on newly authored cases using fresh calls in both arms and final three-vote decisions.

Updated: 2026-12-09. Source baseline: `9e50cf3b6041328f0d90152f8a5d7f941d95d253`. Input: `../raw/holdout-07/cases.harness.json`, six synthetic cases and 28 KP judgments. The case author did not read target prompts, existing cases or prior results according to [metadata](../raw/holdout-07/metadata.json). Independent label review agreed on 27/28 judgments; one specification issue was adjudicated, with zero unresolved labels in [adjudication.json](../raw/holdout-07/adjudication.json). This small set is not a population estimate.

## Question and hypothesis

RQ1: On these new cases, does frozen attribution-only improve final handler decisions over candidate08 without worse false or missed Covered outcomes?

H1: The attribution-only candidate yields macro F1 strictly above 0.90, zero candidate error judgments and no regression versus the fresh same-run candidate08 arm in macro F1, unsupported Covered or missed Covered. Reject diagnostic advancement if any criterion fails or a case/judgment is missing. Report consequential mistakes for disposition even if aggregate metrics pass.

The primary unit is the final event delivered by the actual three-vote handler. Individual member votes are stability diagnostics, not a universal veto. This one-repetition diagnostic cannot establish formal acceptance or release readiness.

## Fixed design and budget

Freeze both prompts and the six-case, 28-KP reference set before dispatch. Run candidate08 baseline and attribution-only candidate with identical model-01 candidate qwen3.8 settings, complete inventories/histories, unchanged handler, three votes and up to two format attempts. Two arms × six cases × three initial votes = 36 initial provider calls; at most 72 including repairs. Request `--num-workers 100`; the adapter has 12 arm-case jobs, may dispatch all 36 initial calls concurrently, and the provider limiter bounds actual concurrent calls at 100. Preserve all raw requests, responses, repairs, failed calls and case receipts. No prompt edits or case selection after seeing results.

Report macro F1, class supports, confusion matrices, per-class precision/recall, unsupported Covered, missed Covered, missing/error judgments and provider usage for both arms. A formal claim still needs three independent generations per case, broader production and ordinary panels, independently checked labels, consequential-error disposition, sequential progress, tutor behavior, hosted persistence and staging/production verification under [the revised gate](../EVALUATION-GATE-REVISION.md).

## Planned commands

Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`. Node v22.12.0. Record the provider environment-file reference without secrets. This plan and independent `REVIEW.md` are hashed at freeze.

```bash
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-07/cases.harness.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-attribution-01/PLAN.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-attribution-01/REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/frozen.json
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/frozen.json --num-workers 100
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/holdout-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/holdout-attribution-01/report.json
```

No provider call or result is claimed by this plan. Record exact execution, hashes, actual outputs and limitations in [experiment_log.md](experiment_log.md).
