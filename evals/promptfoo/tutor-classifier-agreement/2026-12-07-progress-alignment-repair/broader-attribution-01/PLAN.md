# Broader diagnostic of frozen attribution-only classifier

Intent: test whether the attribution-only gain on six repeatedly used turns extends to the complete existing production-derived panel.

Updated: 2026-12-09. Source baseline: `c665938956a05e4ac1e7bee70a411070ad1fc74b`. Frozen attribution-only prompt SHA256: `747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6`.

## Question, hypothesis and gate

RQ1: Does the frozen attribution-only prompt improve final progress decisions on the full 21-case, 98-KP production-derived panel without regression against saved model-01 qwen3.8 candidate repetition 1?

H1: The improvement extends beyond the six-case tuning screen. Expected: final three-vote handler events have macro F1 strictly above 0.90, zero candidate error judgments, and no regression versus that saved comparator in macro F1, unsupported Covered or missed Covered on the same panel. Reject diagnostic advancement if a criterion fails or a case/judgment is missing. Consequential errors require disposition before release even if aggregate metrics pass.

The comparator is historical, not simultaneous. This exposed panel is not a strict unseen holdout. Individual votes diagnose stability; one wrong member vote is not a universal veto on the final delivered decision. A single repetition cannot establish formal acceptance.

## Fixed design and budget

Use the unchanged actual three-vote handler, complete histories, revised KPs, frozen references and qwen3.8 settings from the source. Run one new repetition: 21 cases × three initial votes = 63 initial provider calls, at most 126 including format repairs. Request `--num-workers 100`; the adapter bounds case jobs to 21 and may dispatch up to 63 initial provider calls concurrently. Preserve every request, response, repair and failed call. Do not edit the candidate after freeze.

Report macro F1, class supports, confusion matrix, per-class precision/recall, unsupported Covered, missed Covered, missing/error judgments, member-vote diagnostics and provider usage. Compare the same cases/settings/definitions with saved repetition 1. Formal acceptance requires three independent generations per case, partition scores, truly unseen independent labels, sequential progress, tutor behavior, hosted persistence and release verification under [the revised gate](../EVALUATION-GATE-REVISION.md).

## Planned commands

Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`. Node v22.12.0. Record the exact provider environment-file reference at execution without secrets. Independent `REVIEW.md` and this plan are hashed at freeze.

```bash
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-attribution-01/PLAN.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-attribution-01/REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/broader-attribution-01/frozen.json
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/broader-attribution-01/frozen.json --num-workers 100
rtk proxy /Users/admin/.nvm/versions/node/v22.12.0/bin/node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/broader-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/broader-attribution-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/broader-attribution-01/report.json
```

Freeze before paid dispatch. Record exact outcomes and hashes in [experiment_log.md](experiment_log.md). No provider result is claimed here.
