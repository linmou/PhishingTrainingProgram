# Layer B simulation and scoring

Intent: reproduce and inspect the closed-loop experiment while preserving failed sessions and independent labeling evidence.

Updated: 2026-12-07. Implementation source baseline: `1d15ab18`; each run freezes exact source and configuration hashes.

## Completed batch

`raw/sim/layer-b-dev-01/` contains four arms × three scenarios × five personas × three repetitions: 180 sessions. Its fingerprint is `c5489449d2cfde8d0d30f3c54553cb41bc12193343759681ab9a0e07c80ebe83`. Raw requests, responses, status transitions and failures remain local under `raw/`. Compact results live under `results/`.

The model settings are frozen: qwen3.8-flash tutor/classifier, deepseek-v4.1-flash simulator, 14-turn cap. Terminal errors are retained and skipped on resume, rather than rerun until successful. The owner approved two independent GPT-6 Astra labelers and a third adjudicator after Opus reached its usage limit. Owner calibration remains pending.

## Commands

Run from this directory. These commands read the completed batch; they make no new tutor or learner calls.

```sh
rtk proxy node simulate.cjs export-transcripts --run-id layer-b-dev-01
rtk proxy node audit_sim.cjs raw/sim/layer-b-dev-01
rtk proxy node merge_sim_gold.cjs compare raw/sim/layer-b-dev-01
rtk proxy node merge_sim_gold.cjs finalize raw/sim/layer-b-dev-01
rtk proxy python3 score_sim.py raw/sim/layer-b-dev-01 --labeler gold
rtk proxy python3 score_sim.py raw/sim/layer-b-dev-01 --labeler A
rtk proxy python3 score_sim.py raw/sim/layer-b-dev-01 --labeler B
rtk proxy node report_sim.cjs raw/sim/layer-b-dev-01
```

`compare` requires both labelers to cover every visible learner message. It writes disagreement records for independent adjudication. `finalize` requires one boolean ruling and reason for every disagreement and freezes the resulting `labels-gold/` plus hashes in `gold-freeze.json`. The scorer rejects missing, extra, stale or edited gold evidence. A/B sensitivity reports have separate filenames.

The audit writes a local per-file hash manifest and aggregate counts. Its invalid-output diagnostics check structural contract violations; they do not assign semantic correctness. Multiple violation categories can apply to the same attempt.

## Interpretation

Read [the independent review](REVIEW.md) before comparing arms. D1 measures open KPs per declared consolidation. Accuracy and agreement use KP outcomes derived from meaning-unit labels, reported under both AND and OR rules. Unit coverage is independent of KP remapping. Error sessions stay in the cohort; failed classifier outputs are excluded only from classification-accuracy denominators and counted explicitly.

The bootstrap matches scenario/persona/repetition indices and resamples within scenario/persona strata. Generated histories differ across arms, so these are exploratory comparisons of whole trajectories. No real-learner benefit follows from this synthetic sample.

Actual question-target metrics require independent annotations in `question-targets.json`; absent annotations produce null metrics and explicit missing coverage. Reason-based proxies are separate. This batch does not isolate the Q hypothesis.

## Verification

```sh
rtk proxy node --test replay.test.cjs simulate.test.cjs audit_sim.test.cjs merge_sim_gold.test.cjs
rtk proxy python3 -m unittest test_score_sim.py
rtk mypy --follow-imports=silent score_sim.py test_score_sim.py
```

The scripts are evaluation tooling. Test files validate fabricated contracts and complete-cohort analysis. Raw session/label files are retained evidence, and `results/test-*` plus Python caches are temporary diagnostics excluded from Git.
