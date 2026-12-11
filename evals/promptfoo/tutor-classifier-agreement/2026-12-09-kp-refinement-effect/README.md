# Controlled KP refinement comparison

Intent: measure the effect of the current refined KPs using existing real cases, with the classifier prompt and settings fixed.

Updated: 2026-12-09. Execution worktree baseline: `fdce419962363b1dae9090b7e6701db9ce0ee6cc`. Frozen prompt source experiment baseline: `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d`.

## Result

**Mixed evidence: +3.1 percentage points in final-event accuracy, but worse complete-credit errors.** This single run does not establish a clear overall benefit from the KP refinement.

| Primary full-set metric | Original KPs | Refined KPs |
| --- | ---: | ---: |
| Correct final events, failures included | 85/98 (86.7%) | 88/98 (89.8%) |
| Macro F1 | 0.792 | 0.804 |
| False complete credits | 1 | 3 |
| Missed complete credits, failures included | 2 | 3 |
| Failed point decisions | 5 | 5 |
| Unchanged requirements and labels, strict subset | 33/36 | 32/36 |
| Unchanged reference events, broader subset | 81/92 | 85/92 |

The strict subset preserves observation/understanding and behavior text; first-line titles can differ. The surrounding inventories also change. Six reference events differ because the KP requirements change. Across those six points, original KPs get 4 correct and refined KPs get 3 correct; across the remaining 92 points, refined gains 4 correct. These are observed diagnostic differences, not an estimate of student learning improvement.

There are five corrections and one regression on points with unchanged reference events. Corrections: Movie private remedy KP4; phone wrong-object deletion KP4; iTunes verification KP4; Cyberbullying calm objection KP3 and KP4. Regression: Cyberbullying calm objection KP1 receives false complete credit. The changed-requirement points also produce a new false complete credit for Movie timing and missed complete credit for phone recognition. See the HTML's paired outcomes and [label notes](LABEL-NOTES.md).

## Design and coverage

Only the **KP inventory** changes in model input. All 21 existing production-derived turns across seven scenario families are used, with the full histories and complete relevant inventories: 33 distinct scenario targets and 98 scored decisions per arm. Cases span recognition, action, incomplete answers, acknowledgements, tutor-provided answers and accumulated learner evidence. This is the complete existing curated diagnostic sample, not a representative random production sample.

Controls: identical candidate08 prompt/handler bundle (`2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976`), qwen3.8-flash, temperature 0, maximum 2400 tokens, thinking disabled, JSON response format, three production votes, unchanged reducer, two maximum format attempts, one transport attempt, 90-second timeout, identical room/learner/turn/history, pending initial state. No tutor-generation or judge-model calls are made. Reference labels never enter provider input. One repetition per arm; individual-vote errors are diagnostics, not a perfect-member gate.

Full-set scoring uses version-specific references. Refined labels are reused unchanged; original labels are adapted to the original requirements using existing dialogue, before any new model outputs. The six differences and the ambiguous original Cyberbullying KP5 interpretation are documented in LABEL-NOTES.md. Excluding that one ambiguous point leaves 85/97 versus 88/97 and does not change the conclusion. Structured component-level judgments were not added; this experiment uses the existing whole-KP event classifier and final majority outputs.

## Execution and retained failures

The first pass (`raw/run-01`) used provider concurrency 100. It completed 42 receipts and 127 real calls, but 13 evaluations hit HTTP 429 and another had invalid output. Its apparent 51/98 versus 64/98 gain is unsuitable for a KP-effect conclusion. All evidence is retained.

The full comparison was repeated at provider concurrency 6 (`raw/run-02`), with no selective replacement of failures. It ran from **2026-12-09 16:29:53 to 16:31:13 EST**, approximately 80 seconds: 42 receipts, 128 real calls, no rate-limit errors, no missing or dispatch-uncertain calls. There was one original-arm truncated output and one refined-arm invalid output, both on `cyber-report-and-support`; each failed evaluation contributes five errors to the 98-decision denominator. These model output failures were retained; no extra calibration or third run was performed. Total across both passes: 255 provider calls.

The run is a counterfactual KP comparison under candidate08; it does not establish that candidate08 is deployed or better than production. No server behavior or deployment changed.

## Evidence and reproducibility

- [Readable results](results.html), [glossary](glossary.html), [compact machine results](results.json).
- [Experiment log](experiment_log.md), [label provenance](LABEL-NOTES.md), [raw evidence manifest](evidence-manifest.json).
- Raw requests, responses, references, full dialogues and hashed receipts stay in this worktree's ignored `raw/` directory. The compact manifest records location, aggregate SHA-256, bytes, file count and a link to the per-file hash manifest.
- `replay.test.cjs` verifies full paired coverage, rejection of changed histories/invalid labels, gold isolation, both real frozen handlers with mocked transport, three votes, identical settings, own-reference scoring and missing/error denominators. All three tests passed before target calls. These plumbing checks do not assess model semantic accuracy; the real calls above do.

Run from the worktree root with Node v22.12.0, existing `tutor-system/node_modules`, and configured `tutor-system/.env` (`OAI_API_KEY`, `OAI_BASE_URL`; credentials excluded). Raw source materials must be available at their recorded locations.

```sh
rtk proxy node --test evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/replay.test.cjs
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/replay.cjs freeze --source /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --cases evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/cases.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/frozen.json
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/frozen.json --num-workers 6
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/report.json
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/build-report.cjs
```

Freeze/report refuse to overwrite existing evidence. Use a fresh run directory for a new independent run. `run` resumes completed receipts under the same frozen identity without new calls for those receipts; every provider attempt is durably budgeted. No source prompt, judge, scoring rules or model settings were tuned after viewing results.
