# Comparison 01 results

Intent: report the completed baseline/candidate comparison, preserve the original reference results, and identify the next minimal repair.

Updated: 2026-12-08. Experiment integration baseline: `34877bd`; frozen artifact identity below governs the actual evaluated sources.

## Outcome and evidence

Candidate08 fails the diagnostic gate. It reduces false coverage but loses correct contextual answers and produces invalid final outputs. This is a completed diagnostic run, not classifier, tutor, or release acceptance.

All 126 execution receipts exist: 21 cases × two arms × three repetitions, covering 98 points per repetition. Actual classifier provider calls total **406**: baseline 189, candidate 217. Corrected scoring makes **zero additional calls**. Provider settings, runtime and prompts remain those in `raw/comparison-01/frozen.json`. Raw files contain the complete private inputs, outputs, votes, repairs and source snapshot.

The [post-freeze correction](REFERENCE-CORRECTION.md) changes only `movie-publish-afterwards`, zero-based point 1, from demonstrated understanding to initial signal. Both arms use the identical immutable predictions. Corrected reference support is 81 no-event / 9 initial-signal / 8 demonstrated-understanding. Nine positive-control case memberships remain fixed, although this movie case is now a partial control.

| Reference / arm | Pooled correct / 294 | Macro-F1 | False covered | Missed covered | Error points |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original / baseline | 268 | 0.674327 | 20 | 1 | 0 |
| Original / candidate08 | 222 | 0.585970 | 7 | 17 | 46 |
| Corrected / baseline | 265 | 0.645831 | 23 | 1 | 0 |
| Corrected / candidate08 | 222 | 0.588352 | 7 | 14 | 46 |

Event and resulting-status accuracy coincide in this pending-state diagnostic. Corrected pooled accuracy is 90.14% baseline versus 75.51% candidate. Error points stay in all denominators.

## Corrected repetition and ensemble results

| Arm / view | Correct / 98 | Macro-F1 | False covered | Missed covered | Errors | Abstentions |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline / repetition 1 | 87 | 0.595836 | 7 | 1 | 0 | 0 |
| Baseline / repetition 2 | 89 | 0.670556 | 8 | 0 | 0 | 0 |
| Baseline / repetition 3 | 89 | 0.670556 | 8 | 0 | 0 | 0 |
| Candidate / repetition 1 | 67 | 0.485473 | 3 | 6 | 23 | 0 |
| Candidate / repetition 2 | 75 | 0.649082 | 1 | 4 | 14 | 0 |
| Candidate / repetition 3 | 80 | 0.621090 | 3 | 4 | 9 | 0 |
| Baseline / fixed two-repetition ensemble | 87 | 0.605910 | 7 | 1 | 0 | 3 |
| Candidate / fixed two-repetition ensemble | 61 | 0.487879 | 1 | 6 | 28 | 3 |
| Baseline / fixed three-repetition ensemble | 89 | 0.670556 | 8 | 0 | 0 | 0 |
| Candidate / fixed three-repetition ensemble | 63 | 0.483345 | 2 | 6 | 28 | 0 |

The preregistered ensemble requires every selected execution to be valid; an invalid execution propagates an error rather than being discarded. Handler member votes are separate diagnostics. The full report preserves per-class precision/recall/F1, confusion matrices, status metrics, partitions, individual rows and paired regressions for every view.

Candidate gates: macro-F1 > 0.90 **fail**; zero false covered **fail**; complete valid final outputs **fail**; positive controls present **pass**; no baseline-correct positive-control regression **fail**. Original and corrected gate decisions are identical. Baseline-correct contextual controls that candidate consistently loses include `location-photo-check`, `location-private-invitation` and `phone-exposed-information`.

## Failure audit and next repair

The **46 error points are produced by ten failed candidate executions**, not 46 failed requests. Eight executions end `AI_OUTPUT_INVALID`; two end `AI_OUTPUT_TRUNCATED`. Across candidate's 217 provider attempts, 175 validate, 38 are invalid with `stop`, and four are truncated with `length`. Baseline has zero failed executions. Candidate final failures: `location-invitation-observation` rep1; `movie-publish-afterwards` reps1–3; `account-sender-check` rep1; `account-safe-check` rep2; `cyber-calm-objection` reps1–3; `cyber-report-and-support` rep1. No execution receipt is missing.

The remaining **26 candidate point errors are semantic misclassifications in valid final outputs**. Representative observed explanations:

- `location-photo-check` point1, all repetitions: calls “any defining charecteristics” a vague question, despite its contextual role as an answer about what to check.
- `location-private-invitation` point2, all repetitions: misses the learner's earlier “criminals or random people” observation when assessing the private-message remedy.
- `phone-exposed-information` point0, all repetitions: credits only partial understanding for a complete recognition-only target; explanations also import behavior tasks from other items.
- `movie-private-remedy` point3, all repetitions: uses home-location risk as evidence of the distinct public-invitation audience risk and incorrectly covers the point.
- `phone-trusted-help-partial` point3 and `account-safe-check` point4: uses a safe action to fill a missing required observation.
- `switch-urgency-recognition` point1, all repetitions: rejects an understood contextual explanation because behavior is missing, instead of awarding initial signal for the demonstrated component.
- `itunes-bare-no` point0, all repetitions: turns bare agreement into substantive recognition. `phone-delete-wrong-object` rep2 credits two unrelated targets; `cyber-report-and-support` point1 reps2–3 misses a real partial support component.

Minimal proposed refinement: shorten the explanation instructions while preserving the output contract; make exact current-message evidence IDs explicit; assess each item's own requirements independently; interpret short answers using their question; combine only same-learner history that demonstrates the exact same required meaning; award a demonstrated component without inventing a missing requirement or filling it from another target. This proposal needs a separately frozen comparison with identical model/settings. It is not established as a fix by these results.

## Reproduction and provenance

Run with Node `v22.12.0`, login shell disabled, from the worktree:

```sh
rtk node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/rescore.cjs
rtk node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/rescore.cjs --test
```

Both commands exited 0. The first creates the report exclusively and refuses overwrite; rerun verification with `--test`. Checks reproduce every original scoring field, verify all 126 receipts and original input bytes remain unchanged, constrain the correction to one label, reject malformed correction targets, reproduce the corrected report deterministically, and verify write-once output. This tests scoring/provenance, not LLM semantic wording.

| Artifact | SHA-256 / identity |
| --- | --- |
| Original frozen fingerprint | `c33f102ee1ad567cba4e871e64cc24f373ee28d813d29191d9066b4cca58715b` |
| Original `raw/comparison-01/report.json` | `b31bfb21d27afe9cf2486256fec15b31c8ac5e4869bc2ebab1d5c8f997dca0ab` |
| Corrected `raw/comparison-01/corrected-report.json` | `b5495481ca9fa7d1425e617a7e5859a9a8f7737b2f24956091833cb45a4e9d68` |
| `REFERENCE-CORRECTION.md` | `c9efc5978bafd114c2873f56da0d9743a813e59d2eb7fca00cdc4f968df8b212` |
| Original `raw/cases.json` | `f0af11bf69b632455730044ce1ac28348819e745b2b1fc2b9a184459a4d23443` |
| Next-run `raw/cases-v2.json` | `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d` |

The corrected report embeds the correction document hash, original report hash, original fingerprint, scorer hash and each receipt hash. `cases-v2.json` is a separate next-run input whose only changes are the adjudicated label and its reason; restoring those two fields reproduces the original object exactly. The corrected sensitivity report itself changes only the event label, preserving original explanatory metadata.

Sequential state propagation, independently judged tutor behavior, a covered movie control, unseen holdouts and production release acceptance remain open. The first comparison tests historical learner messages counterfactually against revised KPs; it does not establish population accuracy or live persisted behavior.
